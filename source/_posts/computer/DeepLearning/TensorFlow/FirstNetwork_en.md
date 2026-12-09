---
title: TensorFlow - Why GradientTape and Overriding fit() Yield Different Training Results
hide: true
lang: en
math: true
abbrlink: 4237-en
date: 2022-11-23 12:52:47
index_img:
banner_img:
category:
 - Neural Network Frameworks
 - TensorFlow2
tags:
 - MNIST
---

> I encountered this issue while training on the MNIST dataset using `GradientTape`. I tried three training approaches: training directly with `GradientTape`, calling `fit()` directly, and overriding `fit()`. Surprisingly, the `GradientTape` training reached 96% accuracy, whereas the other two did not even reach 90%. That piqued my curiosity, so after digging through extensive documentation and reading the TensorFlow source code, I isolated the problem step by step and finally tracked down the root cause.

The simplest dataset, MNIST, is used for training. The overridden `fit()` implementation takes reference from: [Keyird - 1. Handwritten Digit Recognition](https://github.com/Keyird/DeepLearning-TensorFlow2/blob/master/1.%20%E6%89%8B%E5%86%99%E6%95%B0%E5%AD%97%E8%AF%86%E5%88%AB/FirstNet.py).

# Three Basic Model Training Methods

Across all three approaches, the batch size is set to $32$, the number of epochs is $10$, the optimizer is `keras.optimizers.SGD(lr=0.01)` (learning rate of 0.01), and the loss function is Mean Squared Error (MSE). The network architecture is as follows:

```python
dense_network = Sequential([
    layers.Flatten(),
    layers.Dense(256, activation='relu'),
    layers.Dense(128, activation='relu'),
    layers.Dense(10)
])
dense_network.build(input_shape=(None, 28*28))
```

## Training with GradientTape

First, let's follow Keyird's approach of training with `GradientTape`:

Here, we use functions from the `tf` module wherever possible because most of them are well optimized. Some new techniques I learned from this implementation include:

1. Using `tf.constant` or `tf.convert_to_tensor` to convert data into the `tf.tensor` type, which is similar to `np.ndarray` and can largely serve as a drop-in replacement.

2. Calling `dense_network.build(input_shape=(None, 28*28))` to specify an input feature size of 28\*28, instead of passing `input_shape` into the first layer of `Sequential` as before.

3. The validation set can also be split into batches, evaluating accuracy over one batch at a time. Moreover, the larger the batch size, the faster the preprocessing/inference, so we can put the entire validation set into a single batch to cut down on data-loading overhead: `test_ds = test_ds.batch(len(test_ds))`.

4. Using TensorFlow's built-in metric tracker makes it easier to evaluate accuracy: [`tf.metrics.Accuracy()`](https://tensorflow.google.cn/api_docs/python/tf/keras/metrics/Accuracy?hl=en) is the simplest accuracy metric for comparing whether predicted and true labels match. **It is convenient, but you must use it correctly—the accuracy discrepancy between the two implementations stems right from here, and we will cover metric usage in detail below.**

{% spoiler "Full GradientTape Code" %}
```python
# coding: utf-8
import tensorflow as tf
from tensorflow.keras import layers, optimizers, datasets, Sequential, metrics  # 导入子库
from tqdm import tqdm

# 数据集读入
(x, y), (x_val, y_val) = datasets.mnist.load_data()
x = tf.constant(x, dtype=tf.float32)/255.  # 转化为tensor，图像特征缩放为0~1
y = tf.constant(y, dtype=tf.int32)  # 转化为tensor，标签
x_val = tf.constant(x_val, dtype=tf.float32)/255.  # 转化为tensor，图像特征缩放为0~1
y_val = tf.constant(y_val, dtype=tf.int32)  # 转化为tensor，标签

train_ds = tf.data.Dataset.from_tensor_slices((x, y))  # 构建数据对象
test_ds = tf.data.Dataset.from_tensor_slices((x_val, y_val))  # 构建数据对象
test_ds = test_ds.batch(len(test_ds))  # 将验证集打包为一个batch，预测速度大大增加
train_ds = train_ds.shuffle(1000).batch(32).repeat(10)  # 打乱数据集，设置训练batch为32，重复10遍
batch_N = len(train_ds)

# 2. 网络搭建
dense_network = Sequential([
    layers.Flatten(),
    layers.Dense(256, activation='relu'),
    layers.Dense(128, activation='relu'),
    layers.Dense(10)
])
dense_network.build(input_shape=(None, 28*28))  # 设置输入特征为28*28

# 3.模型训练
optimizer = optimizers.SGD(lr=0.01)  # 使用随机梯度下降法，学习率=0.01
acc_meter = metrics.Accuracy()  # 准确率测量器，累计记录器
for step, (x, y) in enumerate(train_ds):  # 输入一个batch数据进行训练
    with tf.GradientTape() as tape:  # 构建梯度记录环境
        out = dense_network(x)  # 输出 [b,10]
        y_onehot = tf.one_hot(y, depth=10)  # one-hot编码
        loss = tf.reduce_sum(tf.square(out - y_onehot))/32.  # 均方损失函数
    grads = tape.gradient(loss, dense_network.trainable_variables)  # 求loss关于网络中所有可训练参数的梯度
    optimizer.apply_gradients(zip(grads, dense_network.trainable_variables))  # 更新网络参数
    acc_meter.update_state(y_true=y, y_pred=tf.argmax(out, axis=1))  # 比较预测值与标签，更新准确率
    if step % 200 == 0:  # 每200个step输出一次结果
        print(f"{'step='+str(step)+'/'+str(batch_N):<20} loss={loss.numpy():.4f}\
                 Accuracy={acc_meter.result().numpy():.4f}")
        acc_meter.reset_states()  # 准确率清空

# 4.验证集预测
pred_meter = metrics.Accuracy()  # 准确率测量器
for x, y in tqdm(test_ds):
    out = dense_network(x)  # 输出 [b,10]
    pred = tf.argmax(out, axis=1)  # 预测结果[b,]
    pred_meter(y, pred)
print('验证集准确率', pred_meter.result().numpy())
```
{% endspoiler %}

With this implementation, training accuracy reaches 96.86% and validation accuracy reaches 96.61% (choosing a smaller learning rate can push this further up to 98%).

## Calling fit() Directly

This version mainly adjusts the label format by converting the labels to one-hot encoding:

```python
y = tf.one_hot(y, depth=10)  # 转化为one-hot编码
y_evl = tf.one_hot(y_evl, depth=10)  # 转化为one-hot编码
```

The rest is straightforward hyperparameter configuration and training directly via `fit()`. See the full code below for details:

{% spoiler "Direct fit() Code" %}
```python
# coding: utf-8
import tensorflow as tf
import tensorflow.keras as keras
from tensorflow.keras import layers, optimizers, datasets, Sequential, metrics  # 导入子库

(x, y), (x_evl, y_evl) = datasets.mnist.load_data()

# 训练集
x = tf.constant(x, dtype=tf.float32)/255.  # 转化为tensor，图像特征缩放为0~1
y = tf.constant(y, dtype=tf.int32)  # 转化为tensor，标签
y = tf.one_hot(y, depth=10)  # 转化为one-hot编码
train_ds = tf.data.Dataset.from_tensor_slices((x, y))  # 构建数据对象
train_ds = train_ds.shuffle(1000).batch(32)  # 打乱数据集，设置训练batch为32

# 验证集
x_evl = tf.constant(x_evl, dtype=tf.float32)/255.  # 转化为tensor，图像特征缩放为0~1
y_evl = tf.constant(y_evl, dtype=tf.int32)  # 转化为tensor，标签
y_evl = tf.one_hot(y_evl, depth=10)  # 转化为one-hot编码
evl_ds = tf.data.Dataset.from_tensor_slices((x_evl, y_evl)).batch(32)  # 构建数据对象

# 构建网络框架
dense_network = Sequential([
    layers.Reshape(target_shape=(28*28,), input_shape=(28, 28)),
    layers.Dense(256, activation='relu'),
    layers.Dense(128, activation='relu'),
    layers.Dense(10)
])
dense_network.build(input_shape=(None, 28*28))  # 设置输入特征为28*28

# 设定超参数进行训练
optimizer = optimizers.SGD(lr=0.01)  # 使用随机梯度下降法，学习率=0.01
dense_network.compile(optimizer=optimizer, loss='MSE', metrics=['accuracy'])
dense_network.fit(x, y, epochs=10, validation_data=evl_ds)

print(dense_network.evaluate(evl_ds))  # 直接调用评估函数

# 手写验证集预测
meter = metrics.Accuracy()
for x, y in evl_ds:
    out = dense_network(x)  # 输出 [b,10]
    pred = tf.argmax(out, axis=1)
    y = tf.argmax(y, axis=1)
    meter.update_state(y, pred)
print('验证集准确率', meter.result())
```
{% endspoiler %}

Running this code gives a training accuracy of 92% and a validation accuracy of 93%.

### Identifying the Problem

The code that calls `fit()` directly looks very simple, yet there is a huge issue: both the resulting accuracy and the loss values are completely different! Not only is the accuracy much lower than with the direct `GradientTape` approach, the loss values differ by an order of magnitude as well. **When calling `fit()` directly, the loss stays around `0.01`, whereas in `GradientTape` the loss is around `0.1`.**

Furthermore, the accuracy computed manually on the validation set matches the accuracy returned by `evaluate()`, which confirms that the accuracy calculation itself is not the culprit here.

So the first question is: is TensorFlow's built-in `MSE` loss function causing the issue?

---

### Resolving the Issue

Let's examine how `MSE` works directly. Testing the equivalence below and checking the official documentation shows:

```python
a = tf.keras.losses.MSE([1,2,3],[0.5,1,1]).numpy()
b = (0.5**2+1**2+2**2) / 3
loss = mean(square(y_true - y_pred), axis=-1)  # 官方文档
```

That is, assuming two vectors $\boldsymbol{y},\hat{\boldsymbol{y}}$ both have dimension $N$, we have (where $||\cdot||_2$ denotes the Euclidean norm):

$$
MSE(\boldsymbol{y},\hat{\boldsymbol{y}}) = \frac{1}{N}||\boldsymbol{y}-\hat{\boldsymbol{y}}||_2^2
$$

Because the loss function operates only along the last dimension of the output tensor—which has shape `[b,10]` (`b` being `batch_size`)—`MSE` returns a vector of shape `[b,]` rather than a scalar. However, the final loss we need is a scalar: the expectation of this loss, i.e., the **expected risk**, defined as:

$$
\mathcal{R}(\boldsymbol{y}, \hat{\boldsymbol{y}}) = \frac{1}{b}\sum_{i=1}^b(\boldsymbol{y}_i-\hat{\boldsymbol{y}}_i)^2 = \frac{1}{b}\sum_{i=1}^bMSE(\boldsymbol{y},\hat{\boldsymbol{y}})\times 10
$$

The factor of $10$ here compensates for `MSE` dividing by 10 when taking the mean along the last dimension.

Let's verify this hypothesis by modifying line 35 of the `GradientTape` code:

```python
loss1 = tf.reduce_sum(tf.square(out - y_onehot))/32.  # 均方损失函数
loss2 = tf.keras.losses.MSE(y_true=y_onehot, y_pred=out)  # 或者直接使用keras的MSE
loss2 = tf.reduce_sum(loss2) / 32. * 10.
print(loss1, loss2)  # 结果一致
```

The root cause of the discrepancy is this: the final output layer produces a 10-dimensional vector, whereas `MSE` assumes a 1-dimensional scalar target per sample to compute the squared error without dividing across classes. Of course, predicting a single scalar digit label directly is very inefficient (the target variance/scale is large and the network trains very slowly), so converting labels to one-hot encoding is standard. However, `MSE` averages along the last axis of the one-hot vectors, making direct use of `'MSE'` inside `fit()` problematic—its computed loss is 10 times smaller than the sum-of-squares loss used in `GradientTape`.

There are two simple ways to fix this:

1. Since the loss is 10 times smaller, every gradient update is also 10 times smaller. Simply increasing the learning rate by 10×—changing it to `optimizer = optimizers.SGD(lr=0.1)`—and retraining yields 96% accuracy and resolves the issue.

2. Override the loss function, which also achieves the proper 96% accuracy (recommended):

```python
def my_MSE(y_true=None, y_pred=None):  # 重写训练函数
    return tf.reduce_sum(tf.square(y_true - y_pred)) / 32.

dense_network.compile(optimizer=optimizer, loss=my_MSE, metrics=['accuracy'])  # 避免使用'MSE'
```

To confirm what `fit()` actually does when `MSE` returns a vector, it takes the mean over the batch. Writing that equivalent form in `GradientTape`:

```python
loss = tf.keras.losses.MSE(y_true=y_onehot, y_pred=out)  # 仅修改第一个代码的35行
loss = tf.reduce_mean(loss)
```

This yields 93% accuracy—matching the result of calling `fit()` directly.

---

### Source Code Analysis

Reading the [source code](https://github.com/keras-team/keras/blob/v2.11.0/keras/engine/training.py#L1024) for how `fit()` computes the loss reveals that training runs through `train_step`, where `compute_loss` calculates the loss. By default it calls `compiled_loss`, which wraps the loss specified in `Model.compile` inside the `LossesContainer` class. [Line 113](https://github.com/keras-team/keras/blob/e6784e4302c7b8cd116b74a784f4b78d60e83c26/keras/engine/compile_utils.py#L113) of that wrapper shows that after computing the per-sample loss vector, it averages the result using `keras.metrics.Mean`, confirming our hypothesis above.

```python
# 直接调用fit计算loss的调用关系
Model.fit -> train_step -> compute_loss -> compiled_loss -> compile_utils.LossContainer(loss均值处理) -> ...
# 所以我们想要重写loss函数可以直接重载model.compute_loss函数即可
```

## Overriding fit()

The advantage of overriding `fit()` is that we can still take advantage of Keras's built-in callbacks—such as TensorBoard—to visualize training metrics and the model graph conveniently.

Following the [TF Guide - Customizing what happens in fit()](https://tensorflow.google.cn/guide/keras/customizing_what_happens_in_fit), we only need to override `train_step` and `test_step`, which correspond to `Model.fit` (training) and `Model.evaluate` (evaluation), respectively. Inside `train_step`, we run the `GradientTape` logic and return the loss and accuracy metrics.

For initialization, we keep the same setup as the first `GradientTape` script without converting the dataset labels to one-hot vectors beforehand.


{% spoiler "Overridden fit() Training Code" %}
```python
# coding: utf-8
import tensorflow as tf
import tensorflow.keras as keras
from tensorflow.keras import layers, optimizers, datasets, Sequential, metrics  # 导入子库
from tqdm import tqdm

(x, y), (x_val, y_val) = datasets.mnist.load_data()
# 训练集
x = tf.constant(x, dtype=tf.float32)/255.  # 转化为tensor，图像特征缩放为0~1
y = tf.constant(y, dtype=tf.int32)  # 转化为tensor，标签
train_ds = tf.data.Dataset.from_tensor_slices((x, y))  # 构建数据对象
train_ds = train_ds.shuffle(1000).batch(32)  # 打乱数据集，设置训练batch为32，重复10遍

# 验证集
x_evl = tf.constant(x_val, dtype=tf.float32)/255.  # 转化为tensor，图像特征缩放为0~1
y_evl = tf.constant(y_val, dtype=tf.int32)  # 转化为tensor，标签
evl_ds = tf.data.Dataset.from_tensor_slices((x_evl, y_evl)).batch(32)  # 构建数据对象

optimizer = optimizers.SGD(lr=0.01)  # 使用随机梯度下降法，学习率=0.01
def my_loss(y_true=None, y_pred=None):  # 自定义损失函数
    return tf.reduce_sum(tf.square(y_true - y_pred))/32.

class my_Sequential(keras.Sequential):
    def __init__(self, layers=None, name='mySeq'):
        super().__init__(layers=layers, name=name)

    def train_step(self, data):
        x, y = data
        with tf.GradientTape() as tape:
            out = self(x, training=True)
            y_onehot = tf.one_hot(y, depth=10)
            loss = self.compiled_loss(y_onehot, out)  # 使用Model.compile()中的损失函数
        grads = tape.gradient(loss, self.trainable_variables)
        self.optimizer.apply_gradients(zip(grads, self.trainable_variables))  # 更新梯度
        self.compiled_metrics.update_state(y, out)  # 使用Model.metrics()中的测量器，更新正确率
        return {m.name: m.result() for m in self.metrics}  # 将返回的测量值用map打包

    def test_step(self, data):  # 与train_step部分完全类似，只是少了梯度更新，不用计算loss和grads
        x, y = data
        out = self(x, training=False)
        y_onehot = tf.one_hot(y, depth=10)
        loss = self.compiled_loss(y_onehot, out)
        self.compiled_metrics.update_state(y, out)
        return {m.name: m.result() for m in self.metrics}

dense_network = my_Sequential([
    layers.Flatten(input_shape=(28,28), name='Input'),
    layers.Dense(256, activation='relu', name='Dense1'),
    layers.Dense(128, activation='relu', name='Dense2'),
    layers.Dense(10, name='Output')
])

tb_callback = tf.keras.callbacks.TensorBoard(log_dir=r"logs/sgd/", histogram_freq=1)  # 使用tensorboard记录回调信息
dense_network.compile(optimizer=optimizer, loss=my_loss, metrics=['accuracy'])
dense_network.fit(train_ds, epochs=10, validation_data=evl_ds, callbacks=[tb_callback])  # 在callbacks中加入tb_callback

dense_network.evaluate(evl_ds, return_dict=True)  # 验证集预测
```
{% endspoiler %}

Training accuracy reaches 97.05% and validation accuracy reaches 96.76%.

### Issues Encountered

The code above works cleanly, though while writing it I ran into two subtle bugs:

#### Incorrect Accuracy Calculation

What metric class does `'accuracy'` in `Model.compile`'s `metrics` argument actually resolve to?

- According to the `metrics` section of the [official Model.compile documentation](https://tensorflow.google.cn/api_docs/python/tf/keras/Model#compile), TensorFlow automatically selects among three accuracy metrics based on the dataset labels and model outputs: `tf.keras.metrics.BinaryAccuracy`, `tf.keras.metrics.CategoricalAccuracy`, and `tf.keras.metrics.SparseCategoricalAccuracy`. Since this is multi-class classification, we only care about the second and third ones. In practice, this **automatic selection** is determined the first time `compiled_metrics` is called, as follows (by default, classifiers compare along dimensions after the first axis of `[b, *]`, assuming the first axis is `batch_size`):
- `CategoricalAccuracy` (one-hot vs. probabilities): compares whether the `argmax` of two **probability distributions** match, selected when the last dimension of both `y_true` and `y_pred` is a **vector**.
- `SparseCategoricalAccuracy` (integer label vs. probabilities): checks whether a scalar index matches the `argmax` of a **probability distribution**, selected when `y_true` is a **scalar** (last dimension) and `y_pred` is a **vector**.

If you mistakenly use `CategoricalAccuracy` on integer labels directly, the computed accuracy drops dramatically because it treats the entire batch of labels as a single vector, resulting in only 1 comparison per batch—completely different from `Accuracy`:

```python
m = tf.keras.metrics.CategoricalAccuracy()
m.update_state([1,2,3], [1,2,2])
print(f"准确率: {m.result().numpy():.2f}, 总样本数目: {m.count.numpy()}")
# 准确率: 0.00, 总样本数目: 1.0
acc = tf.keras.metrics.Accuracy()
acc.update_state([1,2,3], [1,2,2])
print(f"准确率: {acc.result().numpy():.2f}, 总样本数目: {acc.count.numpy()}")
# 准确率: 0.67, 总样本数目: 3.0
```

As shown above, the first calculation gives a much lower result than the second. Looking at the two calls we could write:

- `self.compiled_metrics.update_state(y, tf.argmax(out, axis=-1))` resolves to `CategoricalAccuracy`. The reported accuracy was only 91.79%, whereas evaluating the trained model manually with the proper metric gave 96%, proving that the wrong metric was being used. Since `CategoricalAccuracy` expects probability distributions (or one-hot vectors), the right call for it would be `self.compiled_metrics.update_state(y_onehot, out)`, where `y_true` and `y_pred` both have shape `[b,10]`.
- `self.compiled_metrics.update_state(y, out)` resolves to `SparseCategoricalAccuracy`, with shapes `[b,]` and `[b,10]`. This reports 96.73% accuracy with no issues.

The reason for this mistake was assuming that `metrics=['accuracy']` in `model.compile` maps to `Accuracy`, when in fact it selected `CategoricalAccuracy`. That is worth keeping in mind: because the final layer of a classification network typically outputs logits or a probability distribution, Keras metrics handle the `argmax` internally—you do not need to manually compute `tf.argmax(out, axis=-1)`.

> Note: When debugging inside `fit()`, use `tf.print()` instead of Python's built-in `print()`, since the execution runs inside a TensorFlow computation graph where standard `print` statements cannot inspect tensor values at runtime.

---

#### Loss Output Discrepancy

The second issue occurred when I tried returning a manually computed `loss` directly in the output dictionary instead of calling `compiled_loss`:

```python
def test_step(self, data):
    x, y = data
    out = self(x, training=False)
    y_onehot = tf.one_hot(y, depth=10)
    loss = tf.reduce_sum(tf.square(y_true - y_pred))/32.  # 自己计算loss
    self.compiled_metrics.update_state(y, out)
    matrics = {m.name: m.result() for m in self.metrics}
    matrics['loss'] = loss  # 在返回的输出中加上loss
    return matrics
```

When doing this, the logged validation loss was always smaller than the training loss—and not even by a consistent multiple.

Oddly enough, the loss printed during `evaluate()` looked right, yet the validation loss in the final returned `fit()` history dictionary was wrong.

Checking how `validation_data` loss is computed at [line 1694 of training.py](https://github.com/keras-team/keras/blob/e6784e4302c7b8cd116b74a784f4b78d60e83c26/keras/engine/training.py#L1694), we see that the validation loss comes directly from the log dictionary returned by `evaluate()`. The mismatch happens because the returned logs differ from a proper tracked loss metric (my guess is that without calling `compiled_loss`, TensorFlow's built-in loss tracker wasn't updated properly or fell back to a default mean tracker, producing an abnormally small average loss).

This likely stems from not having a custom `Mean` metric tracker registered for the custom loss. Because Keras's built-in `loss` metric tracker automatically averages batch losses, the simplest solution is to define a custom loss function, pass it into `Model.compile`, and still invoke `self.compiled_loss`—which eliminates the need to manually inject `'loss'` into the return dict of `train_step` or `test_step`, giving us the clean implementation shown above.

### Model Visualization

Our main goal in overriding `fit()` was to use TensorBoard for visualization. Setup is straightforward—following the [TF Guide - Get started with TensorBoard](https://tensorflow.google.cn/tensorboard/get_started), simply add `tf.keras.callbacks.TensorBoard(log_dir=dir_path, histogram_freq=1)` to the `callbacks` argument in `Model.fit`. TensorFlow will write the event logs to `dir_path`, and running `tensorboard --logdir dir_path` in the terminal starts the TensorBoard server and prints a URL you can open in your browser.

Here, we created two `log_dir` paths, `"logs/sgd/"` and `"logs/adam/"`, to compare the training curves of `SGD(lr=0.01)` and `Adam(lr=0.001)`.

![Accuracy](https://s1.ax1x.com/2022/11/24/zGBYE6.png)

![loss](https://s1.ax1x.com/2022/11/24/zGBtUK.png)

As shown, `Adam` trains much faster—under the same number of epochs, the validation set is almost starting to overfit 🤣, and the loss drops far more quickly.

In the **Graphs** tab at the top, we can also inspect the model's computation graph visually:

![Graphs](https://s1.ax1x.com/2022/11/24/zGBN4O.png)

Expanding `mySeq`—the core neural network block—gives a clear view of the network architecture we built:

![Network Structure](https://s1.ax1x.com/2022/11/24/zGBGHx.png)

In the **Histograms** tab, we can visualize the distributions of the model's trainable parameters over time:

![Histograms](https://s1.ax1x.com/2022/11/24/zGB6VP.png)

All in all, troubleshooting this issue taught me a lot about TensorFlow's customization hooks, which will be very helpful when building custom models going forward. From now on, I will stick to this third approach—overriding `fit()`—to customize training loops while keeping built-in visualization support effortless!
