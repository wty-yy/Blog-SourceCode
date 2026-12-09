---
title: tf.function Notes
hide: true
lang: en
math: true
abbrlink: 53297-en
date: 2023-07-25 12:02:17
index_img:
banner_img:
category:
 - Neural Network Frameworks
 - TensorFlow2
tags:
 - TensorFlow
---

## tf.function

> References:
>
> 1. [YouTube - tf.function and Autograph (TF Dev Summit ‘19)](https://www.youtube.com/watch?v=Up9CvRLIIIw)
>
> 2. [tensorflow.org - tf.function](https://tensorflow.google.cn/api_docs/python/tf/function?hl=en)
>
> 3. [CSDN - TensorFlow Tutorial Notes: Common Module tf.function (Graph Execution Mode)](https://blog.csdn.net/nanke_4869/article/details/114220354)

```python
import tensorflow as tf
```

Functions decorated with `tf.function` convert their operations into graph execution, which is more efficient than eager execution (step-by-step direct computation).


```python
v = tf.Variable(1.)
@tf.function
def f(x):
    return v.assign_add(x)
```

### Speed: Graph Execution > Eager Execution


```python
# lstm_cell = tf.keras.layers.LSTMCell(10)
dense_layer = tf.keras.layers.Dense(4096, activation='relu')
@tf.function
def fn(input):
    return dense_layer(input)

input = tf.ones((128,1024)); state = [tf.zeros([10, 10])] * 2

from timeit import timeit
# slow 0.8845837010001105
print(timeit(lambda: dense_layer(input), number=100))
# fast 0.616030851000005
print(timeit(lambda: fn(input), number=100))
```


### Reusing and Rebuilding Computation Graphs

A function decorated with `@tf.function` is called a `GenericFunction`. Each time it is invoked, it is instantiated into a corresponding `ConcreteFunction` based on the properties of the passed arguments. Calling `fn.get_concrete_function()` converts a `GenericFunction` into a `ConcreteFunction`, which exposes a computation graph that can be modified (in a manner similar to TF 1.x):

- `fn.get_concrete_function(args/tf.TensorSpec())`: passes **concrete arguments** or specifies the expected `Tensor` signature for function concretization.


```python
@tf.function
def add_double(a):
    return a + a
a = add_double(tf.ones([2, 2], dtype='float32'))  # [[2. 2.], [2. 2.]]
b = add_double(tf.ones([2, 2], dtype='int32'))  # [[2 2], [2 2]]
c = add_double('a')  # b'aa'
print(a, b, c, sep='\n')
print(type(add_double))  # polymorphic_function.Function
print(type(fn))  # monomorphic_function.ConcreteFunction
print(type(fn.graph))  # func_graph.FuncGraph
```


Avoid passing Python scalars or lists to `tf.function`, as doing so causes the computation graph to be rebuilt repeatedly and reduces efficiency.


```python
@tf.function
def f(x):
  return tf.abs(x)
f1 = f.get_concrete_function(1)
f2 = f.get_concrete_function(2)  # Slow - compiles new graph
print(f1 is f2)  # false

f1 = f.get_concrete_function(tf.constant(1))
f2 = f.get_concrete_function(tf.constant(2))  # Fast - reuses f1
print(f1 is f2)  # true
```


When a computation graph is created repeatedly (more than 5 times), TensorFlow emits a warning:


```python
f(1)
f(2)
f(3)
f(4)
f(5)
f(6)
"""
WARNING:tensorflow:5 out of the last 6 calls to <function f at 0x7fef69992b60> triggered tf.function retracing. Tracing is expensive and the excessive number of tracings could be due to (1) creating @tf.function repeatedly in a loop, (2) passing tensors with different shapes, (3) passing Python objects instead of tensors. For (1), please define your @tf.function outside of the loop. For (2), @tf.function has reduce_retracing=True option that can avoid unnecessary retracing. For (3), please refer to https://www.tensorflow.org/guide/function#controlling_retracing and https://www.tensorflow.org/api_docs/python/tf/function for  more details.
"""
```

### Input Constraints for Computation Graphs

Input arguments to a computation graph can be constrained in two places:

1. `fn.get_concrete_function(tf.TensorSpec(), tf.TensorSpec(), ...)`: adds constraints during function concretization, returning a `ConcreteFunction`.
2. `@tf.function(input_signature=[tf.TensorSpec(), tf.TensorSpec(), ...])`: constrains inputs via the `input_signature` parameter when constructing the `tf.function`, returning a `GenericFunction`.

In both methods, provide one `tf.TensorSpec()` for each input variable.


```python
# 加入函数的输入变量形式的限制，利用tf.TensorSpec，tensor specific
fn = add_double.get_concrete_function(tf.TensorSpec(shape=None, dtype='string'))
print(fn(tf.constant('a')))  # b'aa'
print(fn(tf.constant(1)))  # error
```

```python
# one input
@tf.function(
    input_signature=[tf.TensorSpec(shape=None, dtype='string')])
def add_double(a):
    return a + a
print(add_double('a'))  # b'aa'
try: add_double(tf.constant(1))  # error!
except: print("error!!!")
```

```python
# two input
@tf.function(
    input_signature=[tf.TensorSpec(shape=None, dtype='int32'),
                     tf.TensorSpec(shape=None, dtype='float32')])
def add(a, b):
    a = tf.cast(a, 'float32')
    return a + b
add(tf.constant(1), tf.constant(2.))  # 3.0
```

While preserving the original code logic, parallel computation is used whenever possible to improve speed:


```python
a = tf.Variable(1.)
b = tf.Variable(2.)
@tf.function
def f(x, y):  # (a,b), (x,y) -> (b*y, b+a*x)
    a.assign(y * b)
    b.assign_add(x * a)
    return a + b
f(1, 2)
```

### Creating and Deleting tf.Variable?

The code below raises an error because `tf.function` does not know whether the internally defined variable `v` should create a new computation graph each time or reuse the previously created variable `v`:

- In `tf 1.x`, it is created only once (graph execution).
- In eager execution, `v` is created on each call and deleted when the function returns, repeatedly deleting and recreating it.
  Solutions:

1. Create the variable outside the graph-executed function.
2. Write a class and create the variable on the first call, similar to the `build()` method in `Layer`.


```python
@tf.function
def f(x):
    v = tf.Variable(1.)
    v.assign_add(x)
    return v
f(2)  # error
```


```python
# build class' variable once
class C: pass
obj = C(); obj.v = None
@tf.function
def g(x):
    if obj.v is None:
        obj.v = tf.Variable(1.)
    return obj.v.assign_add(x)
g(2)  # 3.0
```

### Constraints on Automatically Generated Computation Graphs

`tf.function` supports native Python control flow (`if`, `while`), where `if` is automatically converted to `tf.cond` and `while` is automatically converted to `tf.while_loop`.

It also provides a C++-array-like `tf.TensorArray(dtype, size)` (initialized inside `tf.function` as an array in the computation graph, and finally returned via `ta.stack()`):

- Dynamic: `ta = tf.TensorArray(dtype, size, dynamic_size=True)`
- Static: `dynamic_size` defaults to `False`, and `size` is the fixed size of the array
- Append/write element: `ta = ta.write(pos, val)` is analogous to `ta[pos] = val`; for static arrays, `pos < ta.size()` is required
- Reset array: `ta = ta.unstack([...])` resets `ta` to the list `[...]`; for static arrays, `len([...]) <= ta.size()` must hold
- Convert array: `ta.stack()` converts `ta` into a `tf.Tensor`


```python
# tf.TensorArray使用方法
@tf.function
def f(x):
    ta = tf.TensorArray('int32', size=0, dynamic_size=True)
    for i in tf.range(3):
        ta = ta.write(i, x[i])
    return ta.stack()
f(tf.constant([1, 2, 3]))  # [1,2,3]
```


```python
# while循环的结果
@tf.function
def fn(x):
    while tf.reduce_sum(x) > 0.7:
        x.assign(tf.tanh(x))
        tf.print(x)
    return x
fn(tf.Variable(2.))  # 0.964027584 0.746068 0.632797241
```

### Python Built-in Functions Execute Only Once in a Computation Graph


```python
@tf.function
def fn(a, b):
    print(f"now {a=} {b=}")
    return a, b
fn(1, tf.constant(2))  # print (build new graph)
```


```python
fn(1, tf.constant(2))  # no print
```


```python
fn(2, tf.constant(2))  # print (build new graph)
```


```python
fn(2, tf.constant(2))  # no print
```

### Gradient Descent Example


```python
from sklearn.preprocessing import StandardScaler
from tqdm import tqdm

(train_X, train_y), (eval_X, eval_y) = tf.keras.datasets.boston_housing.load_data()
std_scaler = StandardScaler()  # 数据集标准化
train_X = std_scaler.fit_transform(train_X)
eval_X = std_scaler.transform(eval_X)

model = tf.keras.Sequential([
    tf.keras.layers.Dense(32, activation='relu'),
    tf.keras.layers.Dense(32, activation='relu'),
    tf.keras.layers.Dense(1),
])  # 用多层感知机
loss_fn = tf.keras.losses.MeanSquaredError()  # MSE损失函数
optimizer = tf.keras.optimizers.Adam()  # 优化器
metric = tf.metrics.Mean()  # 对loss的均值度量器，每个epoch计算显示一次结果

@tf.function
def train_step(x, y):
    with tf.GradientTape() as tape:
        logits = model(tf.expand_dims(x, axis=0))
        loss = loss_fn(y, logits)
    grads = tape.gradient(loss, model.trainable_weights)
    optimizer.apply_gradients(zip(grads, model.trainable_weights))
    metric.update_state(loss)
    
def train_step_no(x, y):
    with tf.GradientTape() as tape:
        logits = model(tf.expand_dims(x, axis=0))
        loss = loss_fn(y, logits)
    grads = tape.gradient(loss, model.trainable_weights)
    optimizer.apply_gradients(zip(grads, model.trainable_weights))
    metric.update_state(loss)

for epoch in range(5):
    metric.reset_state()
    for x, y in tqdm(zip(train_X, train_y)):
        train_step(x, y)
        # train_step_no(x, y)
    print(f"epoch: {epoch}, loss: {metric.result()}")
# use tf.function: 00:00, 960.08it/s Amazing!
# no tf.function: 00:05, 76.84it/s  slow!
```
