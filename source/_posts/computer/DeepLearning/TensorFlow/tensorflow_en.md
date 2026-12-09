---
title: Common TensorFlow Functions and Model Patterns
hide: true
lang: en
math: true
category:
 - Neural Network Frameworks
 - TensorFlow2
abbrlink: 48334-en
date: 2022-11-20 10:16:38
index_img:
banner_img:
tags:
 - TensorFlow
---

> [Inside TensorFlow - tf.Keras Notes](/posts/2554-en/)

Check whether GPU support is available:

```python
tf.test.is_gpu_available()
tf.test.is_built_with_cuda()
```

---

To enable VS Code to recognize Keras functions, append the following code to the end of `.\Anaconda3\envs\your_env_name\Lib\site-packages\tensorflow\__init__.py` (see [Stack Overflow - Vscode keras intellisense(suggestion) not working properly](https://stackoverflow.com/questions/68860879/vscode-keras-intellisensesuggestion-not-working-properly)):

{% spoiler "Toggle Code" %}
```python
# Explicitly import lazy-loaded modules to support autocompletion.
# pylint: disable=g-import-not-at-top
if _typing.TYPE_CHECKING:
  from tensorflow_estimator.python.estimator.api._v2 import estimator as estimator
  from keras.api._v2 import keras
  from keras.api._v2.keras import losses
  from keras.api._v2.keras import metrics
  from keras.api._v2.keras import optimizers
  from keras.api._v2.keras import initializers
# pylint: enable=g-import-not-at-top
```
{% endspoiler %}

## Dataset

[Reference Docs - Building TensorFlow Input Pipelines with tf.data](https://tensorflow.google.cn/guide/data), [Reference Tutorial - YouTube codebasics](https://www.youtube.com/watch?v=VFEOskzhhbc).

### Loading and Inspecting Data

Loading methods:

- `tf.data.Dataset.from_tensor_slices(data)`: loads NumPy-style data by slicing along its first dimension.

- `tf.data.Dataset.from_tensor_slices((x, y))`: directly loads features and their corresponding labels, storing them as tuples.

- `tf.data.Dataset.list_files(path, shuffle=True)`: loads file paths matching `path` (requiring further processing afterward); `shuffle` controls whether the dataset is shuffled.

Inspection methods:

1. Iterate directly with a `for` loop
2. `ds.as_numpy_iterator()` to inspect elements as NumPy outputs
3. `ds.take(n)` to take and inspect the first $n$ elements
4. `len(ds)` to check the dataset size

```python
data = [1, 2, -1, 5, -2, 6, 2, 3]
ds = tf.data.Dataset.from_tensor_slices(data)
len(ds)  # 查看数据集大小

for x in ds:
    x.numpy()  # 以numpy格式输出
    x  # 以tensor数据类型输出

for x in ds.as_numpy_iterator():
    x  # 以numpy格式输出

for x in ds.take(3):  # 遍历输出前3个数据
```

#### Processing File Paths

The directory tree here is as follows:

```tree
├─data_pipeline.ipynb
└─data
    ├─256_ObjectCategories
    │  ├─001.ak47
    │  ├─002.american-flag
    │  ├─003.backpack
    │  ├─004.baseball-bat
    │  ├─005.baseball-glove
    │  ├─006.basketball-hoop
    │  ├─...
```

Load file paths:

```
ds = tf.data.Dataset.list_files(r'data/256_ObjectCategories/*/*', shuffle=False)
# b'data\\256_ObjectCategories\\001.ak47\\001_0001.jpg'
# b'data\\256_ObjectCategories\\001.ak47\\001_0002.jpg'
# b'data\\256_ObjectCategories\\001.ak47\\001_0003.jpg'
```

Retrieve subdirectory class names:

```
from pathlib import Path
path = Path.cwd()
path = path.joinpath(r'data/256_ObjectCategories/')
class_names = [p.name for p in path.iterdir()]
# ['001.ak47',
#  '002.american-flag',
#  '003.backpack', ... 
```

Split into training and test sets (note that you must not apply `shuffle` to `ds`, otherwise duplicate elements may be sampled):

```
train_size = int(len(ds) * 0.8)
train_ds = ds.take(train_size)
test_ds = ds.skip(train_size)
```

Convert file paths into corresponding features and labels. When manipulating strings, they must be processed as tensor types—likely because this type is backed by C++—which, combined with TensorFlow's I/O operations, makes reading files very fast.

[Reference Docs - tf.strings](https://tensorflow.google.cn/api_docs/python/tf/strings), [Reference Docs - tf.io](https://tensorflow.google.cn/api_docs/python/tf/io)

```
import os
def get_label(path):
    fname = tf.strings.split(path, os.path.sep)[-2]  # 将路径分隔出文件名称部分，用os.path.sep进行分隔，可以避免系统的问题
    fname = tf.strings.split(fname, '.')[-1]  # 将文件名进一步分隔
    return fname
def process_image(path):
    label = get_label(path)
    
    img = tf.io.read_file(path)  # 读取为16进制文件
    img = tf.io.decode_jpeg(img)  # 解码为jpeg文件
    img = tf.image.resize(img, [128, 128])  # 将图像缩放为统一大小
    img /= 255  # 归一化处理
    
    return img, label
```

![Processed result](https://s1.ax1x.com/2022/11/20/zMYHG8.png)

### Data Processing

Data processing generally follows these steps (`map` and `filter` may appear in the reverse order).

- `Dataset.filter(func)`: retains elements for which `func` returns `True`.
- `Dataset.map(func)`: replaces each element with the return value of `func`.
- `Dataset.shuffle(buffer)`: shuffles the dataset using a buffer of size `buffer`, randomly sampling elements only as data is fetched; see [StackOverflow - How TensorFlow Dataset shuffling works](https://stackoverflow.com/questions/53514495/what-does-batch-repeat-and-shuffle-do-with-tensorflow-dataset) for the underlying mechanism.
- `Dataset.batch(batch_size)`: groups elements into batches of size `batch_size`.

```python
ds = ds.filter(lambda x : x > 0)  # 将x>0的元素留下
# 1 2 5 6 2 3
ds = ds.map(lambda x: x * 72)   # 将每个元素均乘以72
# 72 144 360 432 144 216
ds = ds.shuffle(3)  # 随机数据
# 72 360 144 216 144 432
ds = ds.batch(4)
# [ 72 432 360 144] [216 144]

# 整合为一行
ds = ds.filter(lambda x: x > 0).map(lambda y: y * 72).shuffle(3).batch(4)
```

[An Exercise](https://github.com/codebasics/deep-learning-keras-tf-tutorial/blob/master/44_tf_data_pipeline/Exercise/tf_data_pipeline_exercise.md)

{% spoiler "Exercise Solution" %}
```python
import tensorflow as tf
import numpy as np

ds = tf.data.Dataset.list_files(r'data/reviews/*/*', shuffle=False)
def get_label(path):
    import os
    return tf.strings.split(path, os.path.sep)[-2]
def process_data(path):
    label = get_label(path)
    text = tf.io.read_file(path)
    return text, label
def text_filter(x, y):
    return tf.strings.length(x) != 0

train_ds = ds.map(process_data).filter(text_filter).shuffle(10)
for x, y in train_ds:
    print(f'data:{x.numpy()[:30]}\nlabel:{y.numpy()}', end='\n\n')
```

Output:
```
data:b"Basically there's a family whe"
label:b'negative'

data:b'One of the other reviewers has'
label:b'positive'

data:b'A wonderful little production.'
label:b'positive'

data:b'This show was an amazing, fres'
label:b'negative'
```
{% endspoiler %}

## Data Augmentation

By applying operations such as rotation, translation, and scaling to an image, we can obtain additional similar images. TensorFlow allows preprocessing data by adding data augmentation layers, primarily using the following 6 operations:

Most of the APIs below take a `factor` parameter representing the magnitude of the operation, which has two input forms:

1. A single floating-point number `x`, meaning the transformation ratio is sampled randomly from `[-x, x]`. For example, in rotation, the rotation angle is sampled from $[-x\cdot 2\pi, x\cdot 2\pi]$.

2. A tuple of two floats `(x, y)`, meaning the transformation ratio is sampled randomly from `[x, y]`. For example, in rotation, the rotation angle is sampled from $[x\cdot 2\pi, y\cdot 2\pi]$.

The last two APIs include a `fill_mode` parameter specifying how blank regions are filled, with $4$ methods:

- `reflect`: fills by reflecting across the border pixels. E.g.: `(d c b a | a b c d | d c b a)`

- `constant`: fills with zeros. E.g.: `(k k k k | a b c d | k k k k)`, where `k=0`

- `wrap`: fills by wrapping around to the opposite edge. E.g.: `(a b c d | a b c d | a b c d)`

- `nearest`: fills using the nearest pixel. E.g.: `(a a a a | a b c d | d d d d)`

Note: for some operations, `factor` can only take positive values; the APIs below also accept a `seed` argument for setting the random seed.

- `tf.keras.layers.RandomRotation(factor)`: rotation operation; a positive `factor` rotates counter-clockwise, and a negative one rotates clockwise.

- `tf.keras.layers.RandomHeight(factor)`: vertically resizes the image; a positive `factor` stretches and a negative one compresses. This operation modifies the image dimensions.

- `tf.keras.layers.RandomWidth(factor)`: horizontally resizes the image; a positive `factor` stretches and a negative one compresses. This operation modifies the image dimensions.

- `tf.keras.layers.RandomFlip(mode='horizontal_and_vertical')`: flips the image horizontally and/or vertically. `mode` sets the flip mode with three options: `horizontal`, `vertical`, and `horizontal_and_vertical`, meaning horizontal-only flipping, vertical-only flipping, or either (the default).

- `tf.keras.layers.RandomZoom(height_factor, width_factor=None, fill_mode='reflect')`: zoom operation; a positive `factor` zooms out and a negative one zooms in. If only the first argument `height_factor` is set, zooming preserves the aspect ratio; if `width_factor` is also set, zooming alters the aspect ratio.

- `tf.keras.layers.RandomTranslation(height_factor, width_factor, fill_mode='reflect')`: translation operation; a positive `factor` shifts downward and rightward, while a negative one shifts upward and leftward (corresponding to `height_factor` and `width_factor`, respectively).


Here, we augment the data through rotation and horizontal flipping—applying different transformations to a single image to enrich the dataset.

```python
augmentation = keras.Sequential([
    layers.RandomZoom(0.3, 0.3, input_shape=(28, 28, 1)),  # 压缩图像
    layers.RandomTranslation(0.15, 0.15, fill_mode='constant', input_shape=(28, 28, 1))  # 平移图像
])
augmentation(img)  # 将增强操作作用在图像上
```
