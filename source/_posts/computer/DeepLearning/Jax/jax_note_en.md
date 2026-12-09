---
title: JAX + Flax + Optax Study Notes
hide: true
lang: en
math: true
abbrlink: 8349-en
date: 2023-08-21 23:38:24
index_img:
banner_img:
category:
 - Neural Network Frameworks
 - Jax
tags:
 - Jax
---

## As Accelerated NumPy

First, JAX provides a `numpy`-like library with a largely identical API:

```python
import jax.numpy as jnp
x = jnp.aranga(int(1e8))
%timeit jnp.dot(x, x)  # 比 np.dot() 要快, gpu上更快
```

### First Transformation `grad`

Just as in calculus, JAX can automatically differentiate pure Python **scalar-valued** functions. By default, it differentiates with respect to the first positional argument, and you can also specify target arguments via `jax.grad(func, argnums=(0,1,...))`:

```python
def mse(x, y):
    return jnp.sum((x-y)**2)
x = jnp.arange(5)  # [0, 1, 2, 3, 4]
y = x + jnp.full(5, 0.1)  # x + 0.1
print(jax.grad(mse)(x, y)  # 对x求导得到2*(x-y)
print(jax.grad(mse, argnums=(0, 1))(x, y))  # 分别对x, y进行求导得到2-tuple
```

The function being differentiated must return a scalar rather than a vector—that is, it can only differentiate a differentiable function $f$ of the form:
$$
f:\mathbb{R}^n\to \mathbb{R},\quad (\nabla f)(x)_i = \frac{\partial{f}}{\partial{x_i}}(x), \quad (i=1,2,\cdots,n)
$$
It cannot be applied directly to $f:\mathbb{R}^n\to \mathbb{R}^m$, whose derivative $\nabla f$ is an $m\times n$ Jacobian matrix.

Therefore, for a loss function in machine learning, we can simply write:

```python
def loss_fn(params, data):
    ...
grads = jax.grad(loss_fn)(params, data_batch)
```

Calling `jax.grad(...)` directly here will not recompile the function repeatedly; if a version for the same input specification has already been compiled, JAX reuses it from the cache.

#### An Example

```python
def loss_fn(params, X, y):
  output = jnp.matmul(X, params['w']) + params['b']
  return jnp.sum((output - y) ** 2)
key = jax.random.key(1)
X = jax.random.normal(key, shape=(32, 764))
y = jnp.zeros(shape=(10,))
params = {'w': jax.random.normal(key, shape=(764, 10)), 'b': jnp.zeros(shape=(10,))}
print("loss:", loss_fn(params, X, y))
print("loss_dw_db:", jax.grad(loss_fn)(params, X, y))
```

#### `grad` with Auxiliary Outputs

Differentiation as described above requires the function to return a single scalar. If we also want to return intermediate values computed during evaluation (such as the loss value), we can use the `has_aux` argument as follows:

- `jax.grad(func, has_aux=True)`: requires the function to return a 2-tuple, where the first element is the scalar output to differentiate and the second is auxiliary data of any type (for example, a dictionary) produced during computation.

```python
def mse_aux(x, y):
  return mse(x, y), {'add': x+y, 'del': x-y}
x = jnp.arange(5.)                 # [0. 1. 2. 3. 4.]
y = x + jnp.ones(shape=(5)) * 0.1  # [0.1 1.1 2.1 3.1 4.1]
jax.grad(mse_aux, has_aux=True)(x, y)  # (grad, aux: {...})  2-tuple
```

#### Differences from NumPy

A defining characteristic of JAX is functional programming: avoid code with **side effects** inside functions—that is, **any operation unrelated to producing the function's return value**.

```python
x = np.array([1, 2, 3])
def in_place_modify(x):
  x[0] = 123  # side-effect
  return None
```

In JAX, updating an array element is done via `x.at[0].set(new_value)`. However, this returns a new array and leaves the original array unchanged:

```python
def jax_in_place_modify(x):
  return x.at[0].set(123)

y = jnp.array([1, 2, 3])
print(jax_in_place_modify(y))  # [123   2   3]
print(y)                       # [1 2 3]
```

Because JAX compiles functions before executing them, if an old array inside a compiled function is never used again after being updated, the compiler can perform the update in place rather than allocating a new array. We can verify this on a free Colab GPU with 11 GB of VRAM by creating three arrays whose combined size is just under 11 GB (if the first two updates allocated new arrays, the GPU would run out of memory):

```python
import jax
import jax.numpy as jnp
n = int(984263338)  # 984263338 × 4 ÷ 1024^3 × 3 = 10.99 Gb
key = jax.random.key(seed=1)
def memory_func():
  a = jnp.zeros(shape=(n,))
  b = a.at[0].set(jax.random.normal(key, shape=(1,))[0])  # inplace
  c = a.at[2].set(1)  # inplace
  d = jax.random.normal(key, shape=(n,))
  return jnp.dot(c, d)  # OK, use 11GiB
  # return jnp.dot(jnp.dot(c, d), b)  # wrong, need 12.83GiB
jit_func = jax.jit(memory_func)
import timeit
%timeit -r 1 -n 1 jit_func()  # 163 ms
```

#### Linear Regression

Let's implement simple linear regression in JAX with a dataset of size $N=10^6$.

1. Generate the data:

$$
y = wx + b + \varepsilon,\quad \varepsilon \sim \mathcal{N}(0,1)
$$

2. Define the model and loss function:

$$
\begin{gathered}
\hat{y}(x;\theta) = \hat{y}(x:w,b) = wx+b\\
\mathcal{L}(x, y;\theta) = |y - \hat{y}(x;\theta)|^2
\end{gathered}
$$

3. Update the parameters:

$$
\theta\gets \theta - \alpha \nabla_\theta \mathcal{L}(\theta)
$$

```python
%%timeit -r 5 -n 1  # 测试5次计算平均用时
import jax
import jax.numpy as jnp
import numpy as np
N = int(1e6)
key = jax.random.key(seed=1)  # 数据生成
X = jax.random.uniform(key, shape=(N,))
y = 4 * X + 1 + jax.random.normal(key, shape=(N,))
theta = {'w': jnp.array(1.), 'b': jnp.array(0.)}  # 初始化参数
lr = 0.01

def model(theta):
  return X * theta['w'] + theta['b']

def loss_fn(theta):
  return jnp.mean((model(theta) - y) ** 2)

def update(theta):
  grads = jax.grad(loss_fn)(theta)
  for key in theta.keys():
    theta[key] = theta[key] - lr * grads[key]
  return theta

for _ in range(1000):
  # theta = update(theta)  # 9.95 s, with out jax.jit, too slow!
  theta = jax.jit(update)(theta)  # 468 ms
```

## JIT

#### Lowering to `jaxpr`

Under the hood, JAX shares the same foundation as TensorFlow: both use XLA to accelerate parallel computation, and JAX offers graph-like execution similar to `@tf.function` via `@jit` (just-in-time compilation). It lowers the side-effect-free portion of a function into `jaxpr` and then compiles it with XLA, enabling deployment on CPUs, GPUs, or TPUs.

> Note: Tracing and lowering only happen when the function is called for the first time, based on the arguments passed in.

You can use `jax.make_jaxpr()` to create a function that inspects the lowered `jaxpr` representation, then pass in arguments to view the generated `jaxpr`:

```python
def log2_with_print(x):
  print("printed x:", x)  # side-effect
  ln_x = jnp.log(x)
  ln_2 = jnp.log(2.0)
  return ln_x / ln_2

print(jax.make_jaxpr(log2_with_print)(3.))
"""
printed x: Traced<ShapedArray(float32[], weak_type=True)>with<DynamicJaxprTrace(level=1/0)>
{ lambda ; a:f32[]. let
    b:f32[] = log a
    c:f32[] = log 2.0
    d:f32[] = div b c
  in (d,) }
"""
```

Printing `jaxpr` is useful for debugging. Although side-effectful code inside a function is not compiled into XLA, it is still executed once while generating the `jaxpr`. Therefore, you can think of all side effects as running only once during compilation.

JAX wraps (traces) each argument with a `tracer` object to reconstruct the `jaxpr` representation, which is why `x` appears wrapped in `Traced` in the output above.

> This guide explains how to understand `jaxpr`: [Understanding Jaxprs](https://jax.readthedocs.io/en/latest/jaxpr.html)

#### When `jit` Cannot Be Used

Any function whose execution depends on concrete input values cannot be compiled directly with `jit`, because tracing into `jaxpr` cannot depend on runtime array values. If an argument only takes a finite set of possible values, you can mark it as a static constant:

```python
from functools import partial

@partial(jax.jit, static_argnames=['normal'])  # 例如normal是传入的常量
def f(x, normal=True):
  if normal:
    return (x - jnp.mean(x)) / jnp.std(x)  # 默认只编译改行
  return x  # 只有将normal设置为常量，才能编译改行
f(jnp.arange(5), False)
# 如果没有static_argnames，那么上面代码就会报错，因为normal换了一个参数，需要重新编译
```

Inside a `jit`-compiled function, any `if` or `while` condition that depends on concrete runtime input values raises an error. Compilation succeeds only if the variables involved in the condition are marked as static constants or can be determined at trace time. Since JAX treats inputs as `ShapedArray` objects by default (i.e., typed, shaped arrays), shape- and dimension-related metadata can safely be used in conditions:

```python
@jax.jit
def func(x):  # .shape and .ndim is OK
  return 1 if x.shape == (1, 1) else 2 if x.ndim == 1 else x
print(func(jnp.array([[10]])), func(jnp.array([10])), func(10))  # 1 2 10
# 这样就会根据输入的不同，编译三次
```

## PyTree

JAX refers to Python dictionaries and recursively nested data structures collectively as PyTrees. Each dictionary `key` or `list` index corresponds to a branch in the tree. For example:

```python
example_trees = [
    {'biases': jnp.zeros(64), 'weights', jnp.ones(5, 64)},
    {'biases': jnp.zeros(128), 'weights', jnp.ones(64, 128)},
    {'biases': jnp.zeros(1), 'weights', jnp.ones(128, 1)},
]
```

This represents a tree with 6 leaf nodes. Common PyTree operations in JAX include:

1. `jax.tree_map(func, pytree1, pytree2, ...)`: applies `func` to every leaf node in a `pytree`. It can also apply a multi-argument `func` element-wise across multiple `pytree`s with the same structure.
2. `jax.tree_util.tree_leaves(pytree)`: returns all leaf nodes of a `pytree`.

`jax.tree_map` is commonly used to apply gradient updates:

```python
grads = jax.grad(loss_fn(params, X, y))  # 求出梯度
params = jax.tree_map(lambda p, g: p - learning_rate * g, params, grads)  # 梯度下降
```

## Vectorization

In JAX, applying a function to every sample in a batch—such as converting class labels into one-hot vectors—using a Python `for` loop is far too slow. JAX solves this with `jax.vmap` (vectorized map), a fast and convenient transformation; wrapping `jax.vmap` inside `jax.jit` compiles and executes the vectorized operation in parallel:

`jax.vmap(func, in_axes=0 | Sequence[int], out_axes=0)`: returns a vectorized version of `func`. Each input is mapped along the axis specified by `in_axes`, where the `i`-th value in `in_axes` gives the mapped axis for the `i`-th input argument; setting an entry to `None` passes that argument through directly without mapping over it. `out_axes` specifies the axis along which outputs of `func` are stacked (defaulting to `0`).

```python
def one_hot(y, deep):  # 将单个样本的特征转化为one-hot向量
  ret = jnp.zeros(deep, dtype='float32')
  return ret.at[y].set(1)
batch_one_hot = jax.jit(lambda y: jax.vmap(one_hot, in_axes=[0, None])(y, 10))
# 这里in_axes=[0,None]表示第一个输入y按照第0个维度展开，第二个输入10不进行展开，直接传入到deep中
y_train, y_test = batch_one_hot(y_train), batch_one_hot(y_test)
```

## PRNGKey (Pseudo-Random Number Generator Key)

In JAX, all pseudo-random numbers (PRNs) are generated from a 2-element key, created as follows:

```python
key = jax.random.PRNGKey(seed=42)  # 给定随机种子
```

Every random operation consumes a key. To guarantee reproducibility, you must split the key before each use (into at least two keys): keep one for subsequent splits and pass the other to generate random numbers. Never reuse a key that has already been consumed—always split from the fresh key next time:

```python
# 注意以下这两种方法都可以保证随机结果固定的，但两种方法的数值是不一样的
key = random.PRNGKey(42)
key, subkey = random.split(key, num=2)
x = random.normal(subkey, (5,))
key, subkey = random.split(key, num=2)
y = random.normal(subkey, (5,))
"""
x = Array([-0.55338794,  0.944283  , -0.74176395, -0.5769758 ,  1.1251862 ],
y = Array([-0.32761317, -0.4066346 ,  1.2469071 ,  1.1900425 ,  1.100263  ],
"""
key, x_key, y_key = random.split(key, num=3)
x = random.normal(x_key, (5,))
y = random.normal(y_key, (5,))
"""
x = Array([-1.8231415, -0.472541 ,  0.7561724, -1.598711 ,  1.1073328],
y = Array([ 0.25185442,  0.8842529 ,  1.6303467 ,  0.01147595, -1.1791474 ],
"""
```

## Training on the MNIST Dataset

### JAX + Flax + Optax

#### Building the Model

Flax handles building deep neural network models by subclassing `nn.Module`. There are two main ways to define a module ([Official Guide - setup vs. compact](https://flax.readthedocs.io/en/latest/guides/setup_or_nncompact.html)):

1. `@nn.compact`: Similar to TensorFlow 2's functional style. You only need to override `__call__(self, inputs)` and invoke layers directly inside it (e.g., `nn.Dense`, `nn.relu`), where the parameterized layers are subclasses of `nn.Module`.

```python
import flax.linen as nn
class Model(nn.Module):

  @nn.compact
  def __call__(self, inputs):
    inputs = inputs.reshape(inputs.shape[0], -1) / 255.
    x = nn.Dense(128, name='Dense1')(inputs)
    x = nn.relu(x)
    x = nn.Dense(128, name='Dense2')(x)
    x = nn.relu(x)
    outputs = nn.Dense(10, name='Output')(x)
    return outputs
```

2. `setup`: Similar to PyTorch's style. You override `setup(self)` to initialize the model's parameterized layers (such as fully connected layers) up front, and then define the forward pass connecting them in `__call__(self, inputs)`.

```python
class Model_setup(nn.Module):

  def setup(self):
    self.dense1 = nn.Dense(128, name='Dense1')
    self.dense2 = nn.Dense(128, name='Dense2')
    self.output = nn.Dense(10, name='Output')
  
  def __call__(self, inputs):
    inputs = inputs.reshape(inputs.shape[0], -1) / 255.
    x = self.dense1(inputs)
    x = nn.relu(x)
    x = self.dense2(x)
    x = nn.relu(x)
    outputs = self.output(x)
    return outputs
```

#### Model Initialization and Parameter Overview

After building the model, initialize its parameters by passing an initialization `key` and a sample input, and inspect the parameter layout using `clu.parameter_overview` from [clu](https://github.com/google/CommonLoopUtils):

```python
model = Model()
key, m_key = random.split(key, 2)
params = model.init(m_key, X_train[0:1])  # 初始化模型参数
from clu.parameter_overview import get_parameter_overview
print(get_parameter_overview(params))
""" 效果如下
+----------------------+------------+---------+-----------+--------+
| Name                 | Shape      | Size    | Mean      | Std    |
+----------------------+------------+---------+-----------+--------+
| params/Dense1/bias   | (128,)     | 128     | 0.0       | 0.0    |
| params/Dense1/kernel | (784, 128) | 100,352 | -3.18e-05 | 0.0357 |
| params/Dense2/bias   | (128,)     | 128     | 0.0       | 0.0    |
| params/Dense2/kernel | (128, 128) | 16,384  | -3.94e-06 | 0.0894 |
| params/Output/bias   | (10,)      | 10      | 0.0       | 0.0    |
| params/Output/kernel | (128, 10)  | 1,280   | -0.000669 | 0.0911 |
+----------------------+------------+---------+-----------+--------+
Total: 118,282
"""
```

#### Optimizer

The `optax` package provides many [common optimizers](https://optax.readthedocs.io/en/latest/api.html) (of course, you can also implement them yourself in `jax`—for example, implementing `Adam` only requires tracking the first- and second-moment estimates for each parameter along with the current update count). Here is how to create an optimizer and apply gradient updates directly:

```python
import optax
tx = optax.adam(learning_rate=1e-3)  # 创建优化器
opt_state = tx.init(params)  # 初始化优化器，这里无需随机种子，因为动量全部初始化为0

@jax.jit
def train_step(params, opt_state, X, y, idxs):
  X, y = X[idxs], y[idxs]
  def loss_fn(params, x, y):
    logits = model.apply(params, x)
    loss_val = -jnp.sum(y * jax.nn.log_softmax(logits, axis=-1), axis=-1)  # 交叉熵
    return jnp.mean(loss_val)
  loss_grad_fn = jax.value_and_grad(loss_fn)

  loss_val, grads = loss_grad_fn(params, X, y)  # 计算梯度 grads
  updates, opt_state = tx.update(grads, opt_state)  # 通过 tx.update 求出用于梯度更新的updates
  params = optax.apply_updates(params, updates)  # 等价于 jax.tree_map(lambda p, u: p+u, params, updates) 更新梯度
  return params, opt_state, loss_val
```

Since `tx.update()` and `optax.apply_updates()` can update parameters directly given `grads` and `params`, the `TrainState` class in `flax.training.train_state` encapsulates this so you can update parameters in a single step:

```python
from flax.training.train_state import TrainState
state = TrainState.create(  # 通过 create 方法初始化训练状态
    apply_fn=model.apply,  # 这个并不重要，也可以为None，只要能够计算出loss即可
    params=model.init(m_key, X_train[0:1]),  # 只需params和tx就可以一步求梯度了
    tx=optax.adam(learning_rate=1e-3),
)
```

Adding extra fields such as `metrics` to `TrainState` is somewhat more involved—see [Flax - Quick Start](https://flax.readthedocs.io/en/latest/getting_started.html#create-a-trainstate). In practice, you can simply compute `metrics` yourself from the function outputs instead of using `clu.metrics` (which is relatively complex).

The `TrainState` class contains the following fields:

1. `step`: the number of model update steps.
2. `apply_fn`: typically stores the model's prediction/forward function, such as `model.apply(params, X)`, though it may be omitted.
3. `params`: the model weights, stored as a `pytree`.
4. `tx`: the optimizer used by the model, a subclass of `optax.GradientTransformation`.
5. `opt_state`: the optimizer state, automatically created once `tx` is specified.

```python
def train_step(state, X, y):
    def loss_fn(params, X, y):  # 构建损失函数
        ...
        return loss
   	grad_fn = jax.grad(loss_fn)  # 梯度函数
    grads = grad_fn(state.params)  # 计算梯度
    state = state.apply_gradient(grads=grads)  # 更新状态，注意这里一定要写明 grads=...（这是python中函数传入参数是以*开头的要求，必须通过关键字传递参数，称之为"星号参数"或"解包参数"）
```

Taking `Adam` as an example, you can inspect the first-moment parameters via `opt_state[0].mu['params']`, and similarly the second-moment parameters via `opt_state[0].nu['params']`:

```python
jax.tree_map(lambda x, y: (x.shape, y.shape), state.opt_state[0].mu['params'], state.opt_state[0].nu['params'])
"""
{'Dense1': {'bias': ((128,), (128,)), 'kernel': ((784, 128), (784, 128))},
 'Dense2': {'bias': ((128,), (128,)), 'kernel': ((128, 128), (128, 128))},
 'Output': {'bias': ((10,), (10,)), 'kernel': ((128, 10), (128, 10))}}
"""
```

### Speed Benchmark

Here we compare the training speed of JAX and TensorFlow on CPU (AMD Ryzen 7 4800U): each epoch takes 2–3 seconds in JAX versus 5 seconds in TensorFlow.

#### JAX

The steps to train on the MNIST dataset are as follows:

1. Load the dataset via `(X_train, y_train), (X_test, y_test) = keras.datasets.mnist.load_data()`.
2. Convert labels to `one_hot` vectors using `jax.vmap`.
3. Build a custom `nn.Module` model with `flax` and define a `TrainState` instance to track the parameters.
4. Define a `train_step` function that takes the sliced `batch_idxs` for each batch, defines `loss_fn` inside, computes both the loss value and its gradients via `jax.value_and_grad()`, and updates the state with `state.apply_gradients(grads=grads)`.
5. Implement the outer `epoch` loop and shuffle `batch` indices via random permutation.

I also added an `accuracy(params, X, y)` function to evaluate model accuracy on the training and test sets. Full code:

```python
import tensorflow as tf
from tensorflow import keras
(X_train, y_train), (X_test, y_test) = keras.datasets.mnist.load_data()
import jax
import jax.numpy as jnp
from jax import random
import optax
import flax.linen as nn
from flax.training.train_state import TrainState
from tqdm import tqdm

def one_hot(y, deep):
  ret = jnp.zeros(deep, dtype='float32')
  return ret.at[y].set(1)
batch_one_hot = jax.jit(lambda y: jax.vmap(one_hot, in_axes=[0, None])(y, 10))
X_train, X_test = jnp.array(X_train), jnp.array(X_test)
y_train, y_test = batch_one_hot(y_train), batch_one_hot(y_test)

N = X_train.shape[0]
epochs = 3
batch_size = 32

class Model(nn.Module):

  @nn.compact
  def __call__(self, inputs):
    inputs = inputs.reshape(inputs.shape[0], -1) / 255.
    x = nn.Dense(128, name='Dense1')(inputs)
    x = nn.relu(x)
    x = nn.Dense(128, name='Dense2')(x)
    x = nn.relu(x)
    outputs = nn.Dense(10, name='Output')(x)
    return outputs

model = Model()
key, m_key = random.split(random.PRNGKey(42), 2)

state = TrainState.create(
    apply_fn=model.apply,
    params=model.init(m_key, X_train[0:1]),
    tx=optax.adam(learning_rate=1e-3),  # not need opt_state
)
@jax.jit
def train_step(state, idxs):

  def loss_fn(params, X, y):
    logits = state.apply_fn(params, X)
    loss_val = -jnp.sum(y * jax.nn.log_softmax(logits, axis=-1), axis=-1)
    
    return jnp.mean(loss_val)
  
  loss_grad_fn = jax.value_and_grad(loss_fn)
  
  X_batch, y_batch = X_train[idxs], y_train[idxs]
  loss_val, grads = loss_grad_fn(state.params, X_batch, y_batch)
  state = state.apply_gradients(grads=grads)
  
  return state, loss_val

@jax.jit
def accuracy(params, X, y):
  logits = model.apply(params, X)
  y_pred = jnp.argmax(logits, axis=-1)
  y_true = jnp.argmax(y, axis=-1)
  return jnp.mean(y_pred == y_true)
show_acc = lambda params, X, y: round(float(accuracy(params, X, y)), 2)

for epoch in range(epochs):
  key, p_key = random.split(key)
  idxs = random.permutation(p_key, N)
  loss_mean = 0.
  for i in tqdm(range(0, N, batch_size)):
    batch_idxs = idxs[i:i+batch_size]
    state, loss_val = train_step(state, batch_idxs)
    loss_mean += (loss_val - loss_mean) / (i + 1)
  print(f"Epoch {epoch+1}/{epochs} loss", loss_mean, "acc train/test:",
        f"{show_acc(state.params, X_train, y_train)}/{show_acc(state.params, X_test, y_test)}")
```

Training output:

```txt
100%|██████████████████████████████████████| 1875/1875 [00:03<00:00, 514.70it/s]
Epoch 1/3 loss 2.0387044 acc train/test: 0.97/0.96
100%|██████████████████████████████████████| 1875/1875 [00:02<00:00, 762.39it/s]
Epoch 2/3 loss 0.057492483 acc train/test: 0.98/0.97
100%|██████████████████████████████████████| 1875/1875 [00:02<00:00, 780.67it/s]
Epoch 3/3 loss 0.17737485 acc train/test: 0.98/0.97
```

#### TensorFlow

The implementation is noticeably simpler, but the speed falls short of JAX.

```python
import tensorflow as tf
from tensorflow import keras
layers = keras.layers

(X_train, y_train), (X_test, y_test) = keras.datasets.mnist.load_data()

def convert_sample(x, y):
    x = tf.cast(x, 'float32')
    return x / 255., tf.one_hot(y, depth=10)
ds_train = tf.data.Dataset.from_tensor_slices((X_train, y_train)).map(convert_sample).batch(32)
ds_test = tf.data.Dataset.from_tensor_slices((X_test, y_test)).map(convert_sample).batch(32)

def build_model():
  inputs = layers.Input(shape=(28,28))
  x = layers.Reshape((784,))(inputs)
  x = layers.Dense(128, activation='relu', name='Dense1')(x)
  x = layers.Dense(128, activation='relu', name='Dense2')(x)
  outputs = layers.Dense(10)(x)
  return keras.Model(inputs, outputs)
model = build_model()
model.compile(
    loss=keras.losses.CategoricalCrossentropy(from_logits=True),
    optimizer=keras.optimizers.Adam(learning_rate=1e-3),
    metrics=['acc']
)
model.fit(ds_train, validation_data=ds_test, epochs=3)
```

Training output:

```txt
1875/1875 [==============================] - 5s 3ms/step - loss: 0.2367 - acc: 0.9311 - val_loss: 0.1358 - val_acc: 0.9568
Epoch 2/3
1875/1875 [==============================] - 5s 3ms/step - loss: 0.1009 - acc: 0.9696 - val_loss: 0.1117 - val_acc: 0.9654
Epoch 3/3
1875/1875 [==============================] - 5s 3ms/step - loss: 0.0667 - acc: 0.9793 - val_loss: 0.1513 - val_acc: 0.9543
```

## Visualizing Training with TensorBoard and W&B

Here we use `tensorboardX` to log plots to `tensorboard` while using `wandb`'s cloud storage to record training runs with cleaner visualizations. Here is how to use `tensorboardX` together with `wandb`:

```python
from tensorboardX import SummaryWriter
import wandb

wandb.init(
    project="project_name",  # 项目名称
    sync_tensorboard=True,  # 同步当前tenorboard
    config=dict(args),  # args为当前参数字典，记录当前训练的全部参数配置（会显示在info界面上）
    name="run_name",  # 当前实验名称
    save_code=True  # 保存当前代码，可以在网页中查看
)
writer = SummaryWriter("log_save_path")  # 用SummaryWriter创建实例，并确定日志保存目录
writer.add_text("text_name", "text_content")  # 添加文本
for epoch in range(args.total_epochs):
    # training... 完成后记录参数
	writer.add_scalar("metrics/loss", value, global_step)  # 在metrics分类中的名称为loss图像中设置第global_step对应的值为value
writer.close()  # 完成全部记录后关闭
```

Training curves: [wandb - mnist_test__42__20230822_175254](https://wandb.ai/wty-yy/wandb_test/runs/nists3jd/workspace), [Full code](https://wandb.ai/wty-yy/wandb_test/runs/nists3jd/code)
