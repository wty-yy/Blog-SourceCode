---
title: Common APIs in JAX, Flax, and Optax
hide: true
lang: en
math: true
abbrlink: 56847-en
date: 2023-09-03 09:49:08
index_img:
banner_img:
category:
 - Neural Network Frameworks
 - Jax
tags:
 - Jax
---

## Common APIs in JAX, Flax, and Optax

> Test environment for the code below: CPU R7-4800U, no GPU.

### JAX

#### jax.jit

[`jax.jit(func, static_argnums=None, static_argnames=None) -> jit_func`](https://jax.readthedocs.io/en/latest/_autosummary/jax.jit.html) compiles a pure function `func` whose **input arguments are array-like** and returns a wrapped function `jit_func`. The parameters `static_argnums` and `static_argnames` take `int/list[int]` and `str/list[str]`, specifying the zero-based argument indices and parameter names to treat as static constants, respectively. Both serve the same purpose of marking certain inputs as compile-time constants.

> How calling `jit_func` works: it first checks whether a compiled version for the **same input specification** already exists in the cache. If found, it directly invokes the cached compiled function with the input values. Otherwise, using the current inputs, it lowers the Python code into JAX's specialized lower-level `jaxpr` representation (inspectable via `print(jax.make_jaxpr(func)(*args))`). Generating `jaxpr` requires tracing through the Python code once while **ignoring** any **functions with side effects** (such as `print()` or operations that mutate external state). The resulting `jaxpr` contains no side effects—functions satisfying this property are called **pure functions**. Once `jaxpr` is generated, it is compiled with `XLA`, and the inputs are passed into the compiled function.
>
> Therefore, code with side effects can be thought of as executing only once at compile time, and not on subsequent calls with matching argument shapes/dtypes.
>
> **Inputs do not have to be single arrays—they can also be `pytree`s**: in `JAX`, inputs are abstracted as `ShapedArray`s, meaning only each array's `shape` and `dtype` are checked to determine whether a cached compiled function can be reused. These arrays can be leaf nodes inside a `pytree`, which typically refers to containers such as `dict`, `list`, `tuple`, `NamedTuple`, etc.

##### Using Static Arguments

A common place where static arguments are needed is class methods (functions defined inside a class), because the first argument passed to a method is `self` by default rather than an **array-like** object. Thus, you must specify `static_argnums` or `static_argnames`. In the code below, I implement a simple MLP using the `apply` method and reference instance attributes `self.a` and `self.b`, which are baked directly into the compiled computation as the constants `1.0, 2.0`. Comparing execution speed with and without `jax.jit`, running `1e5` iterations takes `1s` with compilation versus `24.4s` without it.

```python
import jax, time
import jax.numpy as jnp
from functools import partial

N = int(1e5)
class Foo:
    def __init__(self) -> None:
        self.a = 1
        self.b = 2

    @partial(jax.jit, static_argnums=0)  # let `self` be static const
    # @partial(jax.jit, static_argnames='self')  # same as above line
    def apply(self, params, x):
        *layers, output = params
        for layer in layers:
            x = jax.nn.relu(x @ layer['w'] + layer['b']) + self.a
        return x @ output['w'] + output['b'] + self.b
    
shapes = [10, 32, 32, 2]
params = [{'w': jnp.ones((i,j)), 'b': jnp.zeros((j,))} for i, j in zip(shapes, shapes[1:])]
x = jnp.ones(shape=(1, 10))

foo = Foo()
foo.apply(params, x)  # convert to jaxpr and compile in XLA
st = time.time()
for _ in range(N):
    foo.apply(params, x)  # use compiled func in cache
print("time:", time.time() - st)  # 1s
# without jax.jit: 24.4s
```

To verify that `self.a` and `self.b` are indeed treated as static constants, we can modify one of them before each call: if the runtime increases, it means recompilation is triggered every time. In the test below, total execution time increases from `1s` to `2s`, confirming that recompilation occurred (you can also inspect the generated `jaxpr` directly with `jax.make_jaxpr` for an even clearer view).

```python
for i in range(N):
    foo.a = i  # change the static const
    foo.apply(params, x)  # recompile the func
print("time:", time.time() - st)  # 2s
```

##### Using `for` Loops with Caution

Using a `for` loop inside `jax.jit` is allowed, but the loop length should not be too large (generally under 100 iterations). Because `jax.jit` unrolls every step of a Python `for` loop during tracing, too many iterations will make compilation extremely slow and is not recommended. The standard practice is that using `for` for forward passes across layers (as shown above) is fine, whereas looping over thousands of `batch`es during model training should not be placed inside `jit`. Instead, you `jit`-compile the single-batch gradient update function—commonly named `train_step` (a convention from TF2)—and pass each `batch` into `train_step` to obtain the updated parameters. A simple example is shown below:

```python
def train_step(params, batch):
    def loss_fn(params, x, y):
        ... calc loss ...
        return loss
    params = params - lr * jax.grad(loss_fn)(batch.x, batch.y)
    return params

dataset = ...
for batch in dataset:
    params = jax.jit(train_step(params, batch))
```

> To achieve better speedups, split large `for` loops into smaller loop segments whenever possible during training.

##### Data-Dependent `if` and `while` Statements Are Not Supported

Because code compiled in `XLA` must be straight-line (static) computation, all branch conditions must resolve to compile-time constants to produce a unique compiled graph. In the example below, the function checks whether `x` is a vector or a matrix: if it is a vector, it expands a dimension before matrix multiplication; if it is a matrix, it multiplies directly. As you can see, the two **calls with different input shapes** produce different `jaxpr` programs, and neither `jaxpr` contains any `if` conditional statement.

{% spoiler "jaxpr Code Generation" %}

```python
import jax
import jax.numpy as jnp

@jax.jit
def foo(x, w):
    if x.ndim == 1:  # since input variables are default ShapedArray, x.shape, x.ndim is ok
        x = x.reshape(1, -1)
    return x @ w

x1, w = jnp.ones((10,)), jnp.ones((10, 8))
print(jax.make_jaxpr(foo)(x1, w))
"""
{ lambda ; a:f32[10] b:f32[10,8]. let
    c:f32[1,8] = pjit[
      jaxpr={ lambda ; d:f32[10] e:f32[10,8]. let
          f:f32[1,10] = reshape[dimensions=None new_sizes=(1, 10)] d
          g:f32[1,8] = dot_general[dimension_numbers=(([1], [0]), ([], []))] f e
        in (g,) }
      name=foo
    ] a b
  in (c,) }
"""
x2, w = jnp.ones((1, 10)), jnp.ones((10, 8))
print(jax.make_jaxpr(foo)(x2, w))
"""
{ lambda ; a:f32[1,10] b:f32[10,8]. let
    c:f32[1,8] = pjit[
      jaxpr={ lambda ; d:f32[1,10] e:f32[10,8]. let
          f:f32[1,8] = dot_general[dimension_numbers=(([1], [0]), ([], []))] d e
        in (f,) }
      name=foo
    ] a b
  in (c,) }
"""
```

{% endspoiler %}

#### jax.grad

[`jax.grad(func, argnums=0, has_aux=False) -> grad_func`](https://jax.readthedocs.io/en/latest/_autosummary/jax.grad.html) computes the derivative values (via the chain rule) of a pure function `func` with respect to the argument(s) specified by `argnums`. `has_aux` indicates whether the function output includes auxiliary data.

Denote the inputs to `func` as $x_1,x_2,\cdots$. If `func` has a single scalar output $y$, then `grad_func` returns $\nabla_{x_1}y$. To differentiate with respect to multiple variables, such as $x_1,x_2$, set `argnums=[0, 1]`, and the output will be $(\nabla_{x_1}y, \nabla_{x_2}y)$, as shown below:

```python
import jax

def foo(x1, x2, a):
    return 0.5 * ((x1 - a) ** 2 + (x2 - a) ** 2)

grad_foo_x1 = jax.jit(jax.grad(foo))
print(grad_foo_x1(5., 4., 1.))  # 4.0
grad_foo_x1_x2 = jax.jit(jax.grad(foo, argnums=[0,1]))
print(jax.device_get(grad_foo_x1_x2(5., 4., 1.)))
# (array(4., dtype=float32), array(3., dtype=float32))
```

If `func` returns multiple outputs $y_1,y_2,\cdots$, since `grad` only differentiates a single scalar output at a time, you need to set `has_aux=True`. This differentiates only with respect to the first output and treats the remaining outputs as auxiliary values returned directly without differentiation.

#### jax.value_and_grad

The usage is identical to `jax.grad`, except it returns a `tuple` containing both the **function return value** and the **gradients**:

```python
import jax

def foo(x1, x2, a):
    loss1 = (x1 - a) ** 2 / 2
    loss2 = (x2 - a) ** 2 / 2
    return loss1 + loss2, (loss1, loss2)

grad_foo = jax.jit(jax.value_and_grad(foo, has_aux=True))
(loss, (loss1, loss2)), grads = grad_foo(5., 4., 1.)
print(loss, loss1, loss2, grads)  # 12.5 8.0 4.5 4.0
```

#### jax.random

- [`jax.random.PRNGKey(seed) -> KeyArray`](https://jax.readthedocs.io/en/latest/_autosummary/jax.random.PRNGKey.html): creates a `jax.random.KeyArray` (similar to a length-2 array) from a random seed for random number generation in `JAX`. All random number generation functions in `JAX` require passing this key.
- [`jax.random.normal(key, shape)`](https://jax.readthedocs.io/en/latest/_autosummary/jax.random.normal.html): generates an array of shape `shape` sampled from $\mathcal{N}(0,1)$ using the PRNG key `key`.
- [`jax.random.uniform(key, shape, minval=0.0, maxval=1.0)`](https://jax.readthedocs.io/en/latest/_autosummary/jax.random.uniform.html): generates an array of shape `shape` sampled from $U(\text{minval}, \text{maxval})$ using the PRNG key `key`.

#### pytree

In `JAX`, any nested hierarchical data structure built from `list`, `dict`, `namedtuple`, etc. is treated as a `pytree`. The most common `pytree` is a neural network parameter dictionary—for example, `params = {'Dense1': {'w': ..., 'b': ...}, 'Dense2': {'w': ..., 'b': ...}}` is a classic `pytree`. During gradient descent, we typically obtain gradients `grads` with the exact same tree structure as `params` and apply updates across the tree.

[`jax.tree_map(func, trees = pytree | list[pytree])`](https://jax.readthedocs.io/en/latest/_autosummary/jax.tree_util.tree_map.html): the number of arguments accepted by `func` matches the number of trees in `trees` (all trees in `trees` must share the exact same tree structure). It applies `func` to the corresponding leaf nodes across each tree and returns a new `pytree` with the same structure, where each leaf holds the result returned by `func`.

```python
import jax, jax.numpy as jnp
from typing import NamedTuple

class Foo(NamedTuple):
    a: int
    b: float

tree = [1, 2, Foo(a=123, b=1.23), {'w': jnp.ones((3, 2)), 'b': jnp.zeros((2,))}]
print(jax.tree_map(lambda x: x * 2 + 1, tree))  # 作用于每个叶子节点上
tree2 = [3, 4, Foo(a=321, b=3.21), {'w': jnp.ones((3, 2)), 'b': jnp.zeros((2,))}]
print(jax.tree_map(lambda x, y: x + y, tree, tree2))  # 将两颗子树对应节点直接求和
```

### Flax

> Common import alias: `import flax.linen as nn`

Common functions in `flax.linen`: `nn.relu(x)`, `nn.max_pool(x, windows_shape, strides)`, `nn.softmax(x)`.

#### flax.linen.initializers

Functions/subclasses in `flax.linen.initializers` return parameter initializer generators (`flax.linen.initializers.Initializer`). Commonly used initializers include:

- `nn.initializers.constant(value)`: initializes parameters with the fixed constant `value`.
- `nn.initializers.orthogonal(scale=1.0, column_axis=-1)`: generates an orthogonal matrix scaled by `scale` (originally sampled from $U(-\text{scale},\text{scale})$ before orthogonalization), where vectors along the last axis (`column_axis`) are pairwise orthogonal.

#### flax.linen.Module

`flax.linen.Module` is the base class for all deep learning layers. Commonly used layers include:

- [`nn.Dense(features, kernel_init=None, bias_init=None)`](https://flax.readthedocs.io/en/latest/api_reference/flax.linen/_autosummary/flax.linen.Dense.html): `features` is the number of output units, while `kernel_init` and `bias_init` are the initializers for the weight matrix and bias vector, respectively.
- [`nn.Conv(features, kernel_size, strides=1, padding='SAME', kernel_init=None, bias_init=None)`](https://flax.readthedocs.io/en/latest/api_reference/flax.linen/_autosummary/flax.linen.Conv.html): `features` is the number of output channels (filters), `kernel_size` is the convolution kernel size, `strides` is the stride, and `padding` can be `SAME`, `VALID`, or a `Sequence`—corresponding to same-size padding, no padding, or explicit zero-padding per dimension specified by the `Sequence`.

When building models by subclassing `nn.Module`, there is both a PyTorch-like approach and a TensorFlow-style functional API approach; see [JAX Notes - MNIST Training (Model Building)](/posts/8349-en/) for details. Assuming the constructed model is `model`, it provides the following APIs:

- `params = model.init(rng_key, inputs)`: initializes all required model parameters using sample `inputs` and random key `rng_key`. Note that only the shape (and dtype) of `inputs` is used here—the actual values do not matter.
- `y_pred = model.apply(params, X)`: passes model parameters `params` and input features `X` to compute the model predictions `y_pred`.
- `print(model.tabulate(rng_key, inputs))`: prints the model architecture, parameter counts, and memory footprint.

A simple example using the APIs above:

```python
import jax, jax.numpy as jnp
import flax.linen as nn
from flax.linen.initializers import constant, orthogonal

class Model(nn.Module):

    @nn.compact
    def __call__(self, inputs):
        x = nn.relu(
            nn.Conv(
                64,
                kernel_size=(3, 3),
                kernel_init=orthogonal(jnp.sqrt(2)),
                bias_init=constant(0.0)
            )(inputs)
        )
        x = nn.max_pool(x, window_shape=(2, 2), strides=(2, 2))
        x = nn.relu(nn.Conv(128, kernel_size=(3, 3))(x))
        x = nn.max_pool(x, window_shape=(2, 2), strides=(2, 2))
        x = x.reshape(x.shape[0], -1)
        x = nn.relu(nn.Dense(64)(x))
        return nn.Dense(10)(x)
    
model = Model()
batch_size, img_shape = 32, (84, 84, 3)
key, X_key, m_key = jax.random.split(jax.random.PRNGKey(42), 3)
jax.random.KeyArray
X = jax.random.normal(X_key, (batch_size, *img_shape))
print(X.shape)
params = model.init(jax.random.PRNGKey(42), jnp.empty((batch_size, *img_shape)))
print(jax.tree_map(lambda x: x.shape, params))
print(model.tabulate(jax.random.PRNGKey(42), jnp.empty((batch_size, *img_shape))))
```

### Optax

Optax mainly provides [optimizers](https://optax.readthedocs.io/en/latest/api.html). Using an optimizer is similar to `flax.nn.Module`: you first instantiate it, then initialize its internal optimizer state (such as first- and second-order gradient moments for each parameter).

#### Optimizer Update Method 1

- `tx = optax.adam(learning_rate)`: creates an `adam` optimizer with learning rate `learning_rate`.
- `opt_state = tx.init(params: pytree)`: initializes the optimizer state with zeros matching the **network model parameters** `params`; each pytree inside `opt_state` has the same tree structure as `params`.
- `updates, opt_state = tx.update(grads, opt_state)`: updates `opt_state` using the gradients `grads`, returning the new optimizer state `opt_state` and the parameter updates `updates`.
- `params = optax.apply_updates(params, updates)`: equivalent to `params = jax.tree_map(lambda p, q: p + q, params, updates)`, adding `updates` element-wise to `params`.

Below is a linear regression example demonstrating how to update parameters with an optimizer:

```python
import numpy as np
import matplotlib.pyplot as plt
import jax, jax.numpy as jnp
import flax.linen as nn
import optax

np.random.seed(42)
model = nn.Sequential([nn.Dense(128), nn.Dense(1)])
params = model.init(jax.random.PRNGKey(42), jnp.empty((1,)))
tx = optax.adam(learning_rate=1e-3)
opt_state = tx.init(params)
x = np.random.normal(size=(100, 1))
y = x * 2 + 1 + np.random.normal(scale=0.2, size=(100, 1))

@jax.jit
def train_step(params, opt_state, x, y):
    loss, grads = jax.value_and_grad(lambda params, x, y: ((model.apply(params, x) - y) ** 2).mean(-1).sum())(params, x, y)
    updates, opt_state = tx.update(grads, opt_state)
    params = optax.apply_updates(params, updates)
    return params, opt_state, loss

for epoch in range(200):
    params, opt_state, loss = train_step(params, opt_state, x, y)
    if epoch % 20 == 0: print("loss:", loss)

plt.scatter(x, y, label='data')
plt.plot(x, model.apply(params, x), 'r', label='predict')
plt.legend(); plt.show()
```

#### Optimizer Update Method 2

Managing optimizer updates manually as above can be tedious and repetitive. `from flax.training.train_state import TrainState` provides a much cleaner way to manage model updates:

- `state = TrainState.create(apply_fn, params, tx)`: initializes `TrainState` with three arguments—the model's forward function `apply_fn` (this can be `None` if unspecified, in which case you can call `model.apply` directly), the model parameters `params`, and the optimizer `tx`. The returned object is a `NamedTuple` subclass, so you can access its stored fields directly via `state.apply_fn`, `state.params`, and `state.tx`.

  > `TrainState` automatically initializes the optimizer state `opt_state` from `params` and `tx`, which you can access via `state.opt_state`.

- `state = state.apply_gradients(grads=grads)`: passing `grads` directly returns an updated `TrainState` with the new parameters and optimizer state, eliminating the need to manually compute `updates` and apply them separately.

Here is the same linear regression example implemented with `TrainState`:

```python
import numpy as np
import matplotlib.pyplot as plt
import jax, jax.numpy as jnp
import flax.linen as nn
import optax
from flax.training.train_state import TrainState

np.random.seed(42)
model = nn.Sequential([nn.Dense(128), nn.Dense(1)])
state = TrainState.create(
    apply_fn=model.apply,
    params=model.init(jax.random.PRNGKey(42), jnp.empty((1,))),
    tx = optax.adam(learning_rate=1e-3)
)
x = np.random.normal(size=(100, 1))
y = x * 2 + 1 + np.random.normal(scale=0.2, size=(100, 1))

@jax.jit
def train_step(state: TrainState, x, y):
    def loss_fn(params, x, y):
        return ((state.apply_fn(params, x) - y) ** 2).mean(-1).sum()
    loss, grads = jax.value_and_grad(loss_fn)(state.params, x, y)
    state = state.apply_gradients(grads=grads)
    return state, loss

for epoch in range(200):
    state, loss = train_step(state, x, y)
    if epoch % 20 == 0: print("loss:", loss)

plt.scatter(x, y, label='data')
plt.plot(x, model.apply(state.params, x), 'r', label='predict')
plt.legend(); plt.show()
```

#### Saving and Loading Model Parameters

To cleanly save all parameters, you can simply serialize `TrainState` into binary bytes and write it out using `file.write`:

- `flax.serialization.to_bytes(state)`: serializes `state` into a binary byte string for saving.
- `state = flax.serialization.from_bytes(state, bytes)`: deserializes the binary data `bytes` back into `state`. Note that `state` must have the exact same tree structure as the serialized data.

{% spoiler "An Example" %}

```python
import jax
import jax.numpy as jnp
import flax
from flax.training.train_state import TrainState
import flax.linen as nn
import optax
from pathlib import Path

class Model(nn.Module):
    
    @nn.compact
    def __call__(self, inputs):
        x = nn.Dense(128)(inputs)
        x = nn.relu(x)
        x = nn.Dense(128)(inputs)
        x = nn.relu(x)
        return nn.Dense(10)(x)

model = Model()
x = jnp.ones(shape=(10, 16))

state = TrainState.create(
    apply_fn=model.apply,
    params=model.init(jax.random.PRNGKey(42), x),
    tx=optax.adam(learning_rate=1e-4)
)

path = Path(__file__).parent.joinpath('model-0001')
with open(path, 'wb') as file:
    file.write(flax.serialization.to_bytes(state))  # save the state

state_ = TrainState.create(
    apply_fn=model.apply,
    params=model.init(jax.random.PRNGKey(1), x),
    tx=optax.adam(learning_rate=1e-4)
)

print(state_.params)

with open(path, 'rb') as file:
    state_ = flax.serialization.from_bytes(state_, file.read())  # load the state

print(state.params)
print(state_.params)
```

{% endspoiler %}
