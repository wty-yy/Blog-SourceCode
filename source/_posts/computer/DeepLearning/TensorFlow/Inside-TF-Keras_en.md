---
title: Inside TensorFlow - tf.keras Notes
hide: true
lang: en
math: true
abbrlink: 2554-en
date: 2023-07-23 08:47:24
index_img:
banner_img:
category:
 - Neural Network Frameworks
 - TensorFlow2
tags:
 - TensorFlow
---

Video tutorials: [YouTube - Inside TensorFlow: tf.Keras (Part 1)](https://www.youtube.com/watch?v=UYRBHFAvLSs&t=1328s) and [YouTube - Inside TensorFlow: tf.Keras (Part 1)](https://www.youtube.com/watch?v=uhzGTijaw8A&t=2055s), which introduce the fundamental implementation principles of Keras and how to customize each class.

Imports:
```python
import tensorflow as tf
import tensorflow.experimental.numpy as tnp
keras = tf.keras
layers = keras.layers
```

## keras.layers.Layer

### Properties

`Layer` is essentially a container for computation—for example, traditional layers (such as fully connected layers or convolutional layers) or blocks built by stacking layers (such as ResNet blocks or Inception blocks). It has the following characteristics:
- Transforms a batch of inputs into a batch of outputs: an $N\times\cdots$-dimensional input maps to an $N\times\cdots$-dimensional output, and within the layer's computation each sample is processed independently so that two samples cannot interact with each other (for example, Batch Normalization vs. how Layer Normalization is implemented?).
    - Supports both eager execution and graph execution (are user-defined custom layers eager-only?).
    - Supports two modes: training mode and inference mode (the former is used during training, and the latter is typically used for evaluation or prediction).
    - Supports masking (for padded time series?).
- Holds trainable variables (updated during backpropagation) and non-trainable variables (`trainable=True/False`).
- Can track losses and metrics.
- Performs automatic type and shape checking (static model inference checks, such as inferring output shapes and parameter counts).
- Can be frozen and unfrozen (freezing a layer prevents its parameters from being updated during gradient updates), which is useful for fine-tuning, transfer learning, or GANs.
- Can be serialized and deserialized (via the layer's configuration parameters?).
- Can be saved and loaded (weight information).
- Can be used as a building block in DAGs (Directed Acyclic Graphs) for neural networks.
- Supports mixed precision (`tf.keras.mixed_precision.set_global_policy('mixed_float16')`).

### Examples
#### 1. Fully Connected Layer

Below is an example of a fully connected layer that tracks losses on `outputs` and `self.b` (returning a list in the order values are added via `self.add_loss()`):
```python
class Linear(layers.Layer):
    
    def __init__(self, units=32, init_random=True, **kwargs):
        super().__init__(**kwargs)
        self.units = units  # 输出的神经元个数
        self.init_random = init_random  # 是否进行随机初始化，使用特定的初值可用于调试该层的输出
        
    def build(self, input_shape):
        if self.init_random:  # 用标准正态分布初始化权重
            self.w = self.add_weight(shape=(input_shape[-1], self.units), initializer='random_normal', trainable=True, name='w')
            self.b = self.add_weight(shape=(self.units,), initializer='random_normal', trainable=True, name='b')
        else:  # w初始化为全1，b初始化为全0
            self.w = tf.Variable(tf.ones(shape=(input_shape[-1], self.units), dtype='float32'), trainable=True, name='w')
            self.b = tf.Variable(tf.zeros(shape=(self.units,), dtype='float32'), trainable=True, name='b')
        
    def call(self, inputs):  # 在调用__call__时会调用自定义的call
        outputs = tf.matmul(inputs, self.w) + self.b
        self.add_loss(tf.reduce_sum(outputs))  # 记录当前层的loss，在第二次call时候会重置
        self.add_loss(tf.reduce_sum(self.b))
        return outputs

linear_layer = Linear(8, init_random=False, name='MyLinear')
x = tnp.ones(shape=(1,3))
y = linear_layer(x)
print(y)  # tf.Tensor([[3. 3. 3. 3. 3. 3. 3. 3.]], shape=(1, 8), dtype=float32)

tf.print(linear_layer.losses)  # [24, 0]
y = linear_layer(x)
tf.print(linear_layer.losses)  # [24, 0]
```

Losses in a `Layer` are recursively collected by every parent `Layer` when layers are stacked, as shown in the last line of output in [Example 3. Layer Stacking](./#3-layer-stacking). Because a model tracks the losses of all layers inside it, you can compute `sum(model.losses)` before computing the loss inside `GradientTape` (see [Example 4. End-to-End Application](./#4-end-to-end-application)) to obtain $\sum_{w\in \text{model}} |w|$ as a regularization term; see [Model Example 1. Layer Stacking](./#1-layer-stacking) for usage. (Other uses include weight regularization and KL divergence computation.)

> Note: If you call `add_loss` inside a custom layer, fitting with `fit` will add those intermediate-layer `add_loss` terms into the final reported `loss`. (Important)
> Every variable in a custom layer must be given a `name`, otherwise saving the model with `model.save()` or `model.save_weight()` will fail.

After instantiation, the execution order is: first `__init__` initializes the instance; when `linear_layer` is called for the first time, `build` is invoked to initialize the weights based on the input shape; finally `call` runs and returns the layer output.

You can inspect all trainable parameters of the layer as a list via `linear_layer.trainable_weights`, which are only populated after `build` has run (`linear_layer.trainable_variables` returns the same result).

{% spoiler 'Output when init_random=False after one call' %}
```python
[<tf.Variable 'MyLinear/Variable:0' shape=(3, 32) dtype=float32, numpy=
 array([[1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1.,
         1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1.],
        [1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1.,
         1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1.],
        [1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1.,
         1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1., 1.]],
       dtype=float32)>,
 <tf.Variable 'MyLinear/Variable:0' shape=(32,) dtype=float32, numpy=
 array([0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0.,
        0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0., 0.],
       dtype=float32)>]
```
{% endspoiler %}

#### 2. Layer Sum and Layer Mean
Below is an example of a layer that contains non-trainable variables:

```python
# 用于记录当前输入的层参数和total，层均值mean（对样本本进行平均），输出与输入相同
# 类似层归一化 layer normalize
class ComputeSum(layers.Layer):

    def __init__(self, input_dim, **kwargs):  # 也可以不写build方法，直接在init中初始化参数
        super().__init__(**kwargs)
        self.input_dim = input_dim
        self.total = tf.Variable(tf.zeros(self.input_dim), dtype='float32', trainable=False)
        self.mean = tf.Variable(tf.zeros(self.input_dim), dtype='float32', trainable=False)
        self.count = tf.Variable(0, dtype='int32', trainable=False)  # 记录总样本

    def call(self, inputs):
        self.total.assign_add(tf.reduce_sum(inputs, axis=0))
        # 这个写法在模型中是不可取得，因为batch size不能直接通过shape[0]获取，具体写法还待研究
        self.count.assign_add(tf.shape(inputs)[0])
        self.mean.assign(self.total / tf.cast(self.count, dtype='float32'))
        return inputs

x = tf.ones(shape=(2, 3), dtype='float32')
sum_layer = ComputeSum(3, name='SumLayer')
y = sum_layer(x)
tf.print(sum_layer.total, sum_layer.mean)  # [2 2 2] [1 1 1]
y = sum_layer(x)
tf.print(sum_layer.total, sum_layer.mean)  # [4 4 4] [1 1 1]
```

#### 3. Layer Stacking
Nested `Layer` instances—for example, convolutional blocks or a Multi-Layer Perceptron block (`MLPBlock`):

```python
class MLPBlock(layers.Layer):  # 多层感知机模块

    def __init__(self, init_random=True, **kwargs):
        super().__init__(**kwargs)
        self.linear_1 = Linear(32, init_random=init_random)
        self.linear_2 = Linear(32, init_random=init_random)
        self.linear_3 = Linear(1, init_random=init_random)

    def call(self, inputs):
        x = self.linear_1(inputs); x = tf.nn.relu(x)
        x = self.linear_2(x); x = tf.nn.relu(x)
        return self.linear_3(x)

mlp = MLPBlock(init_random=False)
y = mlp(tf.ones(shape=(1, 3)))
print(y)  # 3072 = 3  * 32 * 32

tf.print(mlp.losses)  # [96, 0, 3072, 0, 3072, 0] 返回了每个内部的层中的loss记录值
```

#### 4. End-to-End Application

A quick test on the Boston Housing dataset:

```python
(train_X, train_y), (eval_X, eval_y) = tf.keras.datasets.boston_housing.load_data()
std_scaler = StandardScaler()  # 数据集标准化
train_X = std_scaler.fit_transform(train_X)
eval_X = std_scaler.transform(eval_X)

model = MLPBlock(init_random=True)  # 用多层感知机
loss_fn = tf.keras.losses.MeanSquaredError()  # MSE损失函数
optimizer = tf.keras.optimizers.Adam()  # 优化器
metric = tf.metrics.Mean()  # 对loss的均值度量器，每个epoch计算显示一次结果

for epoch in range(5):
    metric.reset_state()
    for x, y in tqdm(zip(train_X, train_y)):
        with tf.GradientTape() as tape:
            logits = model(tf.expand_dims(x, axis=0))
            loss = loss_fn(y, logits)
            # 这里可以得到全部层的loss，如果我们每个层输出是self.w，那么就可以做正则化操作
            weight_regular = sum(model.losses)
        grads = tape.gradient(loss, model.trainable_weights)
        optimizer.apply_gradients(zip(grads, model.trainable_weights))
        metric.update_state(loss)
    print(f"epoch: {epoch}, loss: {metric.result()}")
```

#### 5. Serialization (Serializable)
Model serialization converts an object into a storable or transmittable format so the instance can be reconstructed later from its serialized representation (serialization does not store weights—only each layer's configuration, such as unit counts and hyperparameters).

Building on [Example 1. Fully Connected Layer](./#1-fully-connected-layer), add a `get_config()` method that returns a `config` dictionary containing the custom hyperparameters:
```python
class Linear(layers.Layer):

    def __init__(self, units=32, init_random=True, **kwargs):
        super().__init__(**kwargs)
        self.units = units
        self.init_random = init_random

    def build(self, input_shape):
        ...

    def call(self, inputs):
        ...

    def get_config(self):
        config = super().get_config()
        config.update({'units': self.units, 'init_random': self.init_random})  # 加入在__init__中加入的超参数
        return config

linear_layer = Linear(8, init_random=False, name='MyLinear')
config = linear_layer.get_config()
print(config)  # {'name': 'MyLinear', 'trainable': True, 'dtype': 'float32', 'units': 8, 'init_randdom': False}
new_layer = Linear.from_config(config)
print(new_layer.get_config())  # same as linear_layer
```

As shown above, `config` is simply a dictionary; you just add the custom initialization arguments defined in `__init__`.

#### 6. Batch Normalization
In Batch Normalization, the layer needs to know which phase it is currently in (`training` mode vs. `inference` mode), which can be controlled via the `training` argument in `call`:
```python
class BatchNormalization(layers.Layer):
    
    def build(self, input_shape):
        dim = input_shape[-1]
        self.gamma = tf.Variable(tf.ones(shape=(dim,)), trainable=True)
        self.beta = tf.Variable(tf.zeros(shape=(dim,)), trainable=True)
        self.var = tf.Variable(tf.ones(shape=(dim,)), trainable=False)
        self.mean = tf.Variable(tf.zeros(shape=(dim,)), trainable=False)
        self.EPS = tf.constant(1e-9)
    
    def call(self, inputs, training=False):
        if training:
            # 如果是NxD维，则均值方差维度为1xD
            # 如果是NxHxWxC维，则均值方差维度为1x1x1xC=1xC
            mean, var = tf.nn.moments(inputs, axes=[i for i in range(inputs.shape.rank-1)])
            normalized = (inputs - mean) / (var + self.EPS)
            # 加入动量信息，alpha=0.9，并将当前速度缩放0.1倍
            self.var.assign(self.var * 0.9 + var * 0.1)
            self.mean.assign(self.mean * 0.9 + mean * 0.1)
        else:
            normalized = (inputs - self.mean) / (self.var + self.EPS)
        return self.gamma * normalized + self.beta

batch_normal = BatchNormalization()
x = tf.Variable([[1,2,3],[3,2,1]], dtype='float32')
y = batch_normal(x, training=True)
tf.print(y) # [[-1 0 1], [1 0 -1]]
tf.print(batch_normal.mean, batch_normal.var)  # [0.2 0.2 0.2] [1 0.9 1]
x = tf.Variable([[1,2,3],[3,2,1]], dtype='float32')
y = batch_normal(x, training=False)  # 默认training=False
tf.print(y)  # [[0.8 2 2.8], [2.8 2 0.8]]
```

## keras.Model

`keras.Model` includes all the capabilities of `Layer`, and adds methods such as `.fit`, `.predict`, `.evaluate`, and `.compile`. Before calling `model.fit`, you configure the model's training hyperparameters via `model.compile`, including the optimizer, loss function, metrics, etc.

### Properties

`Model` generally corresponds to what the literature refers to as a *model* or *network*. It inherits all features of `Layer` and provides the following additional capabilities:

- Training: `.compile()`, `.fit()`, `.evaluate()`, `.predict()`
- Saving: `.save()` stores the network topology, model state (weights), and optimizer along with its state
- Model summary and visualization: `.summary()`, `keras.utils.plot_model()`

#### Graph Execution & Eager Execution

In TF2, calling `model.compile()` and `model.fit()` builds and trains the model using graph execution by default (for better performance). If you want to run the model eagerly (like regular Python code executed step by step for easier debugging), pass `model.compile(..., run_eagerly=True)`.

If you implement your own TensorFlow gradient descent loop instead, you can use `@tf.function` to compile it into a graph.

### Examples

#### 1. Layer Stacking

Here is a simple adaptation of [Layer Example 3: Layer Stacking](./#3-layer-stacking) into a `Model` subclass:

```python
class Linear(layers.Layer):

    def __init__(self, units=32, init_random=True, **kwargs):
        ...

    def build(self, input_shape):
        ...

    def call(self, inputs):
        outputs = tf.matmul(inputs, self.w) + self.b
        self.add_loss(tf.reduce_sum(self.w) * 1e-2)  # 加上L1正则项
        return outputs

class MLP(keras.Model):  # 只需将layers.Layer改成keras.Model即可

    def __init__(self, init_random=True, **kwargs):
        super().__init__(**kwargs)
        self.linear_1 = Linear(32, init_random=init_random)
        self.linear_2 = Linear(32, init_random=init_random)
        self.linear_3 = Linear(1, init_random=init_random)

    def call(self, inputs):
        x = self.linear_1(inputs); x = tf.nn.relu(x)
        x = self.linear_2(x); x = tf.nn.relu(x)
        return self.linear_3(x)

train_ds = tf.data.Dataset.from_tensor_slices((train_X, train_y)).batch(1)
mlp = MLP(name='MLP', init_random=True)
mlp.compile(optimizer=keras.optimizers.Adam(), loss=keras.losses.MeanSquaredError())
mlp.fit(train_ds, epochs=10)
```

Here, the `Linear` class adds an $L_1$ regularization term $|w|$, which helps reduce overfitting.

> Writing a manual gradient descent loop over the same data is much slower, largely because the Python `for` loop fetching batches from `train_ds` on every step is slow.

#### 2. Model Saving and Loading

Once all **parameters in the model are named**, you can save the model in two ways:

- `model.save(path)`: saves the entire model to the directory specified by `path`, preserving all parameters including the optimizer state ([details on what gets saved](https://www.tensorflow.org/guide/keras/serialization_and_saving#saving)).

- `load_model = tf.keras.models.load_model(path)`: loads the saved model.

- `model.save_weight(fname)`: saves only the model weights under `fname`, producing three files:
    1. `checkpoint`: records which checkpoint holds the latest weights
    2. `*.data-00000-of-00001`: the weight data file
    3. `*.index`: the index file
    The first file is overwritten on each weight update, while the latter two are the essential weight files. (Later you can use `callbacks` in `fit` to save the latest weights at the end of each `epoch`.)

### Functional API: Building Models Functionally

This approach lets you construct models whose architecture can be plotted as a graph: calling one layer on the output of another is equivalent to adding a directed edge between two modules, forming a Directed Acyclic Graph (DAG). It also automatically generates serialization configuration, which can be retrieved via `model.get_config()`.

#### Properties

- An API for building and visualizing layer connectivity graphs (DAGs)
- Makes relationships between layers easy to understand (though developers are not required to use this construction style)
- Requires writing no custom methods—you simply chain API calls, with all computation handled internally
- Less error-prone, because layer compatibility is validated automatically while building the graph, and you can plot the model diagram for quick debugging

Key benefits: easy validation (errors are caught during graph construction), plottable (via `keras.utils.plot_model()`), and directly serializable (via `model.get_config()`).

Each node in the DAG is represented by a 3-tuple: `(layer, node_index, tensor_index)`, where:
- `layer`: the layer instance/class
- `node_index`: the index of this specific invocation node of the layer
- `tensor_index`: metadata for the input and output tensors (such as `shape`)

#### Example 1

```python
inputs = layers.Input(shape=(784,), name='Image')
x = layers.Dense(64, activation='relu', name='Dense1')(inputs)
x = layers.Dense(64, activation='relu', name='Dense2')(x)
outputs = layers.Dense(10, activation='softmax', name='Output')(x)
model = keras.Model(inputs, outputs, name='Test Model')
save_json("test.json", model.get_config())  # 模型序列化结果为dir，可转成json文件保存下来
keras.utils.plot_model(model, show_shapes=True)  # 并且可以绘制模型结构图

rebuild_model = keras.Model.from_config(model.get_config())  # 可通过Model.from_config重建，类似Layer.from_config进行重建
```

![Model architecture diagram](/figures/computer/DeepLearning/TensorFlow/Inside-TF-Keras/functional_api_model1.png)

#### Example 2

A slightly more complex example is shown below (a U-Net-like structure with an added classification branch):
```python
class Conv(layers.Conv2D):
    def __init__(self, idx, **kwargs):
        kwargs.update({'name': f"Conv{idx}", 'activation': 'relu'})
        super().__init__(**kwargs)
        
class ConvT(layers.Conv2DTranspose):
    def __init__(self, idx, **kwargs):
        kwargs.update({'name': f"ConvT{idx}", 'activation': 'relu'})
        super().__init__(**kwargs)
        
inputs = layers.Input(shape=(28,28,1), name='Image')
x = Conv(idx=1, filters=128, kernel_size=2, strides=2)(inputs)
x = Conv(idx=2, filters=256, kernel_size=2, strides=2)(x)
x = layers.Flatten(name='Flatten')(x)
outputs1 = layers.Dense(units=4, activation='softmax', name='CLF')(x)
feature = layers.Dense(units=1024, activation='relu', name='Feature')(x)
x = layers.Dense(units=7*7*256, activation='relu', name='Dense')(feature)
x = layers.Reshape(target_shape=(7,7,256), name='Reshape')(x)
x = ConvT(idx=1, filters=128, kernel_size=2, strides=2)(x)
img = ConvT(idx=2, filters=1, kernel_size=2, strides=2)(x)
model = keras.Model(inputs, (x, outputs1))
keras.utils.plot_model(model, show_shapes=True)
```

![Model architecture diagram](/figures/computer/DeepLearning/TensorFlow/Inside-TF-Keras/functional_api_model2.png)
