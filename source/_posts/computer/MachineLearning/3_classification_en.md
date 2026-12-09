---
title: "Hands-On Machine Learning Chapter 3: Classification"
hide: true
lang: en
math: true
abbrlink: 64618-en
date: 2023-01-02 21:26:32
index_img:
banner_img:
category:
 - Machine Learning
 - Hands-On Machine Learning
tags:
 - scikit-learn
---

# Classification on the MNIST Dataset

Notes on Chapter 3 of *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow*. For the original English code, see [GitHub - handson-ml2/03_classification.ipynb](https://github.com/ageron/handson-ml2/blob/master/03_classification.ipynb).

The Jupyter Notebook corresponding to the content below is hosted on GitHub: [3.classification.ipynb](https://github.com/wty-yy/ml-scikit-keras-tf2/blob/main/3.classification.ipynb).

## Importing the Dataset

Use `sklearn.datasets.fetch_openml` from Scikit-Learn to load the dataset. Available datasets can be browsed on the OpenML website at www.openml.org.

Downloaded datasets are stored in `~/scikit_learn_data` and loaded with a dictionary-like structure. If downloading via `fetch_openml` is too slow, you can load a local copy instead (recommended):

Download the dataset directly from [OpenML - mnist_784](https://www.openml.org/search?type=data&status=active&id=554). You will find that the downloaded file is in `.arff` format, which can be opened using `scipy.io.arff.loadarff`. Wrapping the 0-th element of the returned tuple in a `DataFrame` lets you inspect the dataset.

```python
# from sklearn.datasets import fetch_openml
# mnist = fetch_openml('mnist_784', version=1)
# mnist.keys()
```


```python
from scipy.io.arff import loadarff
import pandas as pd

mnist = loadarff('C:/Users/yy/scikit_learn_data/openml/mnist_784.arff')
df = pd.DataFrame(mnist[0])
df
```

<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>pixel1</th>
      <th>pixel2</th>
      <th>pixel3</th>
      <th>pixel4</th>
      <th>pixel5</th>
      <th>pixel6</th>
      <th>pixel7</th>
      <th>pixel8</th>
      <th>pixel9</th>
      <th>pixel10</th>
      <th>...</th>
      <th>pixel776</th>
      <th>pixel777</th>
      <th>pixel778</th>
      <th>pixel779</th>
      <th>pixel780</th>
      <th>pixel781</th>
      <th>pixel782</th>
      <th>pixel783</th>
      <th>pixel784</th>
      <th>class</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'5'</td>
    </tr>
    <tr>
      <th>1</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'0'</td>
    </tr>
    <tr>
      <th>2</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'4'</td>
    </tr>
    <tr>
      <th>3</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'1'</td>
    </tr>
    <tr>
      <th>4</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'9'</td>
    </tr>
    <tr>
      <th>...</th>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
      <td>...</td>
    </tr>
    <tr>
      <th>69995</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'2'</td>
    </tr>
    <tr>
      <th>69996</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'3'</td>
    </tr>
    <tr>
      <th>69997</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'4'</td>
    </tr>
    <tr>
      <th>69998</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'5'</td>
    </tr>
    <tr>
      <th>69999</th>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>...</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>0.0</td>
      <td>b'6'</td>
    </tr>
  </tbody>
</table>
<p>70000 rows × 785 columns</p>

Next, convert the dataset and split the table above into training and test sets. Note that since the labels are stored as strings, the converted result requires an additional data type conversion.


```python
import numpy as np
x, y = df.values[:, :-1].astype(np.float32) / 255, df.values[:, -1].astype(np.uint8)
train_x, test_x, train_y, test_y = x[:60000], x[60000:], y[:60000], y[60000:]
print(train_x.shape, test_x.shape, train_y.shape, test_y.shape)
```

    (60000, 784) (10000, 784) (60000,) (10000,)

```python
# 显示一张图片
import matplotlib as mpl
import matplotlib.pyplot as plt

sample_x, sample_y = x[0], y[0]
sample_x_figure = sample_x.reshape((28, 28))

plt.imshow(sample_x_figure, cmap='binary')
plt.axis('off')
plt.show()
print("标签:", sample_y)
```


![Sample digit image](https://s1.ax1x.com/2023/01/02/pSPR9Yj.png)


    标签: 5

```python
def plot_figures(instances, images_per_row=10, **options):
    # 图像大小
    size = 28
    # 每行显示的图像，取图像总数和每行预设值的较小值
    image_per_row = min(len(instances), images_per_row)
    # 总共的行数，下行等价于 ceil(len(instances) / image_per_row)
    n_rows = (len(instances) - 1) // image_per_row + 1
    # 如果有空余位置没有填充，用空白进行填充
    n_empty = n_rows * image_per_row - len(instances)
    padded_instances = np.concatenate([instances, np.zeros([n_empty, size * size])], axis=0)
    # 将图像排列成网格
    image_grid = padded_instances.reshape([n_rows, images_per_row, size, size])
    # 使用np.transpose对图像网格进行重新排序，并拉伸成一张大图像用于绘制
    big_image = image_grid.transpose([0, 2, 1, 3]).reshape([n_rows * size, images_per_row * size])
    plt.imshow(big_image, cmap='binary', **options)
    plt.axis('off')
    plt.tight_layout()
plt.figure(figsize=(6, 6))
plot_figures(train_x[:100])
plt.savefig('figure/MNIST前100张图像')
plt.show()
```


![First 100 images from the MNIST dataset](https://s1.ax1x.com/2023/01/03/pSiceaQ.png)

## Training a Binary Classifier

Let's start with a simpler problem: classifying whether an image is the digit 5 or not-5. We can use `SGDClassifier`, a linear classifier optimized with Stochastic Gradient Descent.


```python
from sklearn.linear_model import SGDClassifier

train_y_5 = (train_y == 5)
test_y_5 = (test_y == 5)
sgd_clf = SGDClassifier(random_state=42)
sgd_clf.fit(train_x, train_y_5)
```


```python
print("简单预测一个样例:", sgd_clf.predict([sample_x]))
```

    简单预测一个样例: [ True]


## Performance Measures

### K-Fold Cross-Validation

Below we implement custom cross-validation using `sklearn.model_selection.StratifiedKFold`. Its usage is similar to `cross_val_score()`, except that the number-of-folds parameter is named `n_splits` (which defaults to 5).


```python
from sklearn.model_selection import StratifiedKFold
from sklearn.base import clone

skfolds = StratifiedKFold(n_splits=3, random_state=42, shuffle=True)

for train_idx, test_idx in skfolds.split(train_x, train_y_5):
    clone_clf = clone(sgd_clf)  # 每次新创建一个模型
    train_x_folds = train_x[train_idx]
    train_y_folds = train_y_5[train_idx]
    test_x_folds = train_x[test_idx]
    test_y_folds = train_y_5[test_idx]
    
    clone_clf.fit(train_x_folds, train_y_folds)
    pred = clone_clf.predict(test_x_folds)
    accuracy = sum(pred == test_y_folds)
    print(accuracy / len(pred))  # 输出准确率
```

    0.97305
    0.97465
    0.9731

```python
from sklearn.model_selection import cross_val_score
cross_val_score(sgd_clf, train_x, train_y_5, cv=3, scoring='accuracy')
```


    array([0.9748, 0.9657, 0.9692])


```python
print("全部非5图像的占比:", sum(~train_y_5) / len(train_y))
```

    全部非5图像的占比: 0.90965


The cross-validation scores look impressive at first glance, yet a naive classifier that simply predicts every image as "not-5" would already achieve 90.9% accuracy. Therefore, accuracy alone is not very convincing here. Let's use a confusion matrix to examine the results more closely.

### Confusion Matrix

Each row in a confusion matrix represents an actual class and each column represents a predicted class, so the entry at $(i,j)$ gives the number of instances whose actual label is $i$ and whose predicted label is $j$.

You can easily compute the confusion matrix with `sklearn.metrics.confusion_matrix(true_y, pred_y)`. A good way to obtain the predictions is via cross-validation using `sklearn.model_selection.cross_val_predict`. Since we only touch the training set, cross-validation splits it into smaller training and validation folds, ensuring clean predictions (the predicted instances were never seen during training).


```python
from sklearn.model_selection import cross_val_predict
from sklearn.metrics import confusion_matrix

train_y_pred = cross_val_predict(sgd_clf, train_x, train_y_5, cv=3)
confusion_matrix(train_y_5, train_y_pred)
```


    array([[53613,   966],
           [  840,  4581]], dtype=int64)

#### Definitions

Each entry in a binary confusion matrix has a dedicated name. Assuming both the actual labels and the predicted labels are ordered as `[False, True]`, the entries are named as follows:

- `(1,1)` denotes True Negatives (TN).
- `(1,2)` denotes False Positives (FP).
- `(2,1)` denotes False Negatives (FN).
- `(2,2)` denotes True Positives (TP).

> There is an easy mnemonic for this: the first word ("True" or "False") indicates whether the prediction is correct, and the second word ("Positive" or "Negative") indicates the predicted class.

Two commonly used metrics are:
$$
\text{Precision} = \frac{TP}{TP+FP}\qquad \text{Recall} = \frac{TP}{TP+FN}
$$

- **Precision**: When the model predicts positive, how likely is it to be correct?
- **Recall**: When the true label is positive, how likely is the model to predict it correctly? (Interpreted in terms of Type I error in hypothesis testing: if the null hypothesis is that the sample's true label is positive, then "1 - Recall" corresponds to the Type I error rate.)

One way to combine precision and recall into a single metric is the $F_1$ score (their harmonic mean):
$$
F_1 = \frac{2}{\frac{1}{\text{Precision}}+\frac{1}{\text{Recall}}}
$$

Usage: The $F_1$ score is typically used when you want both precision and recall to be high. However, for certain applications you may primarily care about maximizing just one of them. For instance, in shoplifter detection, you want recall to be as high as possible—better to trigger false alarms than let a thief slip through. Conversely, when filtering safe videos for kids, you want precision to be as high as possible: it is fine to reject many good videos as long as every video that gets kept is safe.

**Precision-Recall (PR) Curve**: A model decides which class an instance belongs to by comparing its decision score against a threshold. Varying the threshold yields different precision and recall pairs, and plotting them produces the PR curve. Model quality is also commonly evaluated using the Area Under the Curve (AUC) between the PR curve and the x-axis (higher is better), which can be computed with `sklearn.metrics.auc`.

#### Implementation

Scikit-Learn makes it easy to compute precision, recall, and the $F_1$ score using `precision_score`, `recall_score`, and `f1_score` from `sklearn.metrics`—simply pass in the true labels and the predictions.


```python
from sklearn.metrics import precision_score, recall_score, f1_score
print("精度:", precision_score(train_y_5, train_y_pred))
print("召回率:", recall_score(train_y_5, train_y_pred))
print("F1:", f1_score(train_y_5, train_y_pred))
```

    精度: 0.8258518117901569
    召回率: 0.8450470392916436
    F1: 0.8353391684901532


##### Precision-Recall (PR) Curve

The `SGD` model outputs a decision score for each instance and determines its predicted class by comparing that score against a threshold (which defaults to `0`). In binary classification, the threshold is negatively correlated with recall (if you predict everything as positive, recall is guaranteed to be high). By varying the threshold, we obtain different predictions—effectively different decision rules—and can plot the relationship between precision and recall.

First, we need to obtain the model's decision score for every instance. We can again use `cross_val_predict`, but this time we ask it to return scores from the model's `decision_function` instead of final class predictions. The `method` parameter specifies which method to call on the estimator (it defaults to `method='predict'`).

Next, use [`sklearn.metrics.precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html) to compute precision and recall across different thresholds:

- `precision_recall_curve(y_true, probas_pred)`: the first argument is the true labels, and the second is the decision scores (or predicted probabilities). Thresholds are evaluated across all scores in ascending order to compute the corresponding precision and recall values. Return values: precisions, recalls, thresholds.

> Note: The shapes of `precisions` and `recalls` are `(n_thresholds + 1,)`, one element longer than `thresholds`, with the last precision entry equal to `1` and the last recall entry equal to `0`. Remember to drop the last element when plotting against `thresholds`.


```python
# 使用decision_function获得样本的打分
sgd_clf.decision_function(train_x[:10])
```


    array([ 0.49010364, -5.79399718, -8.1066338 , -4.37994204, -4.7884292 ,
           -4.57067767, -4.47894354, -5.7897907 , -2.49371734, -3.34911346])


```python
from sklearn.metrics import precision_recall_curve

train_y_scores = cross_val_predict(sgd_clf, train_x, train_y_5, cv=3, method='decision_function')
precisions, recalls, thresholds = precision_recall_curve(train_y_5, train_y_scores)
```


```python
def plot_precision_recall_vs_threshold(precisions, recalls, thresholds):
    plt.figure(figsize=(10, 5))
    plt.plot(thresholds, precisions[:-1], "b--", label="精度")
    plt.plot(thresholds, recalls[:-1], "g-", label="召回率")
    plt.legend()
    plt.xlabel("阈值")
    plt.axis([thresholds.min(), thresholds.max(), 0, 1.05])
plot_precision_recall_vs_threshold(precisions, recalls, thresholds)
plt.show()
```


![Precision and recall versus threshold](https://s1.ax1x.com/2023/01/02/pSPRFlq.png)

```python
recall_for_90_precision = recalls[np.argmax(precisions >= 0.90)]  # 利用np.argmax可以找到第一个true的下标
```


```python
from sklearn.metrics import auc

def plot_precision_vs_recall(precisions, recalls):
    plt.figure(figsize=(6, 6))
    plt.plot(recalls, precisions, 'b-', lw=2)
    plt.xlabel('召回率(Recall)')
    plt.ylabel('精度(Precision)')
    plt.axis([0, 1, 0, 1])
    plt.title('P-R曲线')
plot_precision_vs_recall(precisions, recalls)
plt.plot([recall_for_90_precision, recall_for_90_precision], [0, 0.9], 'r--')
plt.plot([0, recall_for_90_precision], [0.9, 0.9], 'r--')
plt.plot([recall_for_90_precision], [0.9], 'ro')
print("曲线下面积为:", auc(recalls, precisions))
```

    曲线下面积为: 0.8907556859354993


![PR curve](https://s1.ax1x.com/2023/01/02/pSPRe7F.png)

> The red dot marks the recall corresponding to 90% precision, which we will reuse below.

##### ROC Curve

Another commonly used curve is the **Receiver Operating Characteristic (ROC) curve**, which plots the True Positive Rate (TPR, i.e., recall) against the False Positive Rate (FPR). FPR and True Negative Rate (TNR) are defined as follows:
$$
\text{False Positive Rate (FPR)} = \frac{FP}{TN+FP},\qquad \textbf{True Negative Rate, TNR (Specificity)} = 1-FPR = \frac{TN}{TN+FP}
$$
Notice that these rates are defined as row-wise proportions of the confusion matrix. For example, FPR and TNR represent the proportion of **all negative instances** that are misclassified and correctly classified, respectively; in particular, TNR is also known as **specificity**.

In practice, we plot the ROC curve and evaluate model quality using the Area Under the Curve (AUC).

Use [`sklearn.metrics.roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve) to obtain `fpr, tpr, thresholds` (similar to the return values of `precision_recall_curve`).

> Note: Because `drop_intermediate=True` is enabled by default, suboptimal thresholds are automatically dropped to produce a cleaner curve. As a result, the number of returned thresholds may be much smaller than the number of input samples.


```python
from sklearn.metrics import roc_curve
from sklearn.metrics import roc_auc_score

fpr, tpr, thresholds = roc_curve(train_y_5, train_y_scores)
print("ROC得分:", roc_auc_score(train_y_5, train_y_scores))
```

    ROC得分: 0.970452271342763

```python
def plot_roc_curve(fpr, tpr, label=None):
    plt.plot(fpr, tpr, lw=2, label=label)
    plt.plot([0, 1], [0, 1], 'k--')
    plt.axis([0, 1, 0, 1])
    plt.xlabel('FPR（1-特异度）')
    plt.ylabel('TPR（召回率）')
plt.figure(figsize=(8, 6))
plot_roc_curve(fpr, tpr, label='SGD')
plt.savefig("./figure/ROC曲线")
plt.show()
print("ROC得分:", auc(fpr, tpr))
```


![ROC curve](https://s1.ax1x.com/2023/01/02/pSPRnk4.png)


    ROC得分: 0.970452271342763


Let's compare `RandomForestClassifier` against `SGDClassifier`. In a random forest model, scores are derived from predicted class probabilities: calling `.predict_proba()` returns the class probability distribution for each sample, and slicing the positive-class column yields the positive-class scores.


```python
from sklearn.ensemble import RandomForestClassifier

forest_clf = RandomForestClassifier(random_state=42)
y_probas_forest = cross_val_predict(forest_clf, train_x, train_y_5, cv=3, method='predict_proba')
```


```python
y_scores_forest = y_probas_forest[:, 1]
fpr_forest, tpr_forest, thresholds_forest = roc_curve(train_y_5, y_scores_forest)
print("随机森林ROC评分:", roc_auc_score(train_y_5, y_scores_forest))  # 从得分可以明显看出，随机森林的二分类效果好于SGD
```

    随机森林ROC评分: 0.9983400347444625

```python
plt.figure(figsize=(8, 6))
plot_roc_curve(fpr, tpr, label='SGD')
plot_roc_curve(fpr_forest, tpr_forest, label='随机森林')
fpr_for_90_percision_sgd = fpr[np.argmax(tpr >= recall_for_90_precision)]
tpr_for_sgd_fpr_forest = tpr_forest[np.argmax(fpr_forest >= fpr_for_90_percision_sgd)]
plt.plot([fpr_for_90_percision_sgd, fpr_for_90_percision_sgd], [0, recall_for_90_precision], 'r--', lw=2)
plt.plot([0, fpr_for_90_percision_sgd], [recall_for_90_precision, recall_for_90_precision], 'r--', lw=2)
plt.plot([fpr_for_90_percision_sgd], [recall_for_90_precision], 'ro', label='SGD 90%精度对应点')
plt.plot([fpr_for_90_percision_sgd, fpr_for_90_percision_sgd], [0, tpr_for_sgd_fpr_forest], 'r--', lw=2)
plt.plot([0, fpr_for_90_percision_sgd], [tpr_for_sgd_fpr_forest, tpr_for_sgd_fpr_forest], 'r--', lw=2)
plt.plot([fpr_for_90_percision_sgd], [tpr_for_sgd_fpr_forest], 'yo', label='随机森林同FPR对应点')
plt.legend()
plt.show()
```


![ROC curve comparison between SGD and Random Forest](https://s1.ax1x.com/2023/01/02/pSPRKh9.png)

## Multiclass Classifiers

Strictly binary classifiers (such as SVMs and linear classifiers) can also be used for multiclass classification. There are two main strategies for combining multiple binary classifiers into a multiclass classifier (for instance, classifying digit images into 0 through 9):

1. One-versus-Rest (OvR): Train 10 binary classifiers—one for each digit—to distinguish whether an image belongs to that digit or not (e.g., a 0-detector that distinguishes 0 from non-0). When classifying an image, take the decision score from each classifier and pick the class whose classifier outputs the highest score.

2. One-versus-One (OvO): Train $\binom{10}{2}=45$ binary classifiers, one for every pair of digits (e.g., 0 vs. 1, 0 vs. 2, 1 vs. 2, and so on). Each classifier produces a prediction, and the class that wins the most pairwise duels becomes the final prediction.


```python
# SVM二分类器默认为OvO多分类策略
from sklearn.svm import SVC

svm_clf = SVC()
svm_clf.fit(train_x, train_y)
```


```python
# 使用OvR策略22.8min
from sklearn.multiclass import OneVsRestClassifier
svm_clf_ovr = OneVsRestClassifier(SVC(), verbose=2)
svm_clf_ovr.fit(train_x, train_y)
```


```python
# SGD多分类默认使用OvR策略
sgd_clf = SGDClassifier()
sgd_clf.fit(train_x, train_y)
```


```python
cross_val_score(sgd_clf, train_x, train_y, cv=3, scoring='accuracy')
```


    array([0.9069 , 0.9061 , 0.90995])


```python
# 使用SVM在测试集上的正确率竟然有98%！！！
from sklearn.metrics import accuracy_score
accuracy_score(test_y, svm_clf_ovr.predict(test_x))
```


    0.98


```python
accuracy_score(test_y, svm_clf.predict(test_x))
```


    0.9792


```python
# 保存一下模型
import joblib
joblib.dump(svm_clf_ovr, 'svm_ovr_mnist.pkl')
```


    ['svm_ovr_mnist.pkl']

## Error Analysis

We can use the confusion matrix to perform error analysis for multiclass classification. Visualizing it with `plt.matshow()`, dividing each row by the total number of instances in the corresponding true class, and setting the diagonal entries to 0 reveals the misclassification rate for each class.


```python
train_y_pred = cross_val_predict(sgd_clf, train_x, train_y, cv=3)
confuse_matrix = confusion_matrix(train_y, train_y_pred)
confuse_matrix
```


    array([[5743,    2,   20,   12,   16,   44,   39,   10,   32,    5],
           [   2, 6463,   53,   22,    9,   43,   15,   18,  103,   14],
           [  49,   33, 5328,   93,   87,   47,   88,   73,  136,   24],
           [  35,   16,  185, 5325,   12,  288,   28,   62,  110,   70],
           [  19,   16,   28,   14, 5413,   14,   49,   18,   67,  204],
           [  61,   13,   42,  173,   68, 4792,   85,   30,   98,   59],
           [  47,   12,   50,    4,   45,  125, 5599,    4,   28,    4],
           [  23,   22,   68,   29,   77,   20,    4, 5830,   23,  169],
           [  60,   92,   98,  186,   67,  340,   53,   33, 4832,   90],
           [  42,   16,   24,  113,  222,   84,    2,  215,   66, 5165]],
          dtype=int64)


```python
plt.matshow(confuse_matrix, cmap='gray')
plt.show()
```


![Confusion matrix](https://s1.ax1x.com/2023/01/03/pSi2m3n.png)

```python
row_sums = conf_mx.sum(axis=1)
norm_confuse_matrix = confuse_matrix / row_sums
np.fill_diagonal(norm_confuse_matrix, 0)
plt.matshow(norm_confuse_matrix, cmap='gray')
plt.show()  # 可以看出，3很容易被分类成5
```


![Error rate matrix](https://s1.ax1x.com/2023/01/03/pSi2du6.png)


From the error matrix above, we can see that 3s are frequently misclassified as 5s. Let's inspect some sample images from the 3-vs-5 submatrix of the confusion matrix.


```python
cl_a, cl_b = 3, 5  # class a and class b
aa_x = train_x[(train_y == cl_a) & (train_y_pred == cl_a)]
ab_x = train_x[(train_y == cl_a) & (train_y_pred == cl_b)]
ba_x = train_x[(train_y == cl_b) & (train_y_pred == cl_a)]
bb_x = train_x[(train_y == cl_b) & (train_y_pred == cl_b)]
plt.figure(figsize=(6, 6))
plt.subplot(221); plot_figures(aa_x[:25], images_per_row=5)
plt.subplot(222); plot_figures(ab_x[:25], images_per_row=5)
plt.subplot(223); plot_figures(ba_x[:25], images_per_row=5)
plt.subplot(224); plot_figures(bb_x[:25], images_per_row=5)
plt.savefig('figure/混淆矩阵实例图')
plt.show()
```


![Sample images of 3s and 5s from the confusion matrix](https://s1.ax1x.com/2023/01/03/pSigvhd.png)

## Multioutput Classification

Here we use K-Nearest Neighbors to denoise images.


```python
# 生成随机噪声图像
import numpy as np
np.random.seed(42)
noise = np.random.randint(0, 100, (len(train_x), 784)) / 255
train_x_modify = train_x + noise
noise = np.random.randint(0, 100, (len(test_x), 784)) / 255
test_x_modify = test_x + noise
train_y_modify = train_x
test_y_modify = test_x
```


```python
plot_figures([test_x_modify[0], test_y_modify[0]])
```


![Noisy image and original image](https://s1.ax1x.com/2023/01/04/pSFB3m4.png)

```python
from sklearn.neighbors import KNeighborsRegressor

knn_reg = KNeighborsRegressor()
knn_reg.fit(train_x_modify, train_y_modify)
```


```python
some_idx = [0, 6, 10]
sample_x_modify = test_x_modify[some_idx]
sample_y_modify = test_y_modify[some_idx]

plt.figure(figsize=(4, 4))
clean_image = knn_reg.predict(sample_x_modify)
plot_figures(np.concatenate([(sample_x_modify[i], sample_y_modify[i], clean_image[i]) for i in range(len(some_idx))]), images_per_row=3)
plt.savefig('figure/MNIST降噪效果')
plt.show()
```


![Image denoising results comparison](https://s1.ax1x.com/2023/01/04/pSFB80J.png)


# Exercises

## 1. Achieving 97% Accuracy on the Test Set

Use `sklearn.neighbors.KNeighborsClassifier` to achieve over $97\%$ accuracy on the MNIST test set by running a grid search over `weights` and `n_neighbors`.

- `n_neighbors` defaults to $5$ and specifies the number of neighbors used for classification.
- `weights` controls how points are weighted relative to the query point: `uniform` assigns an equal weight of 1 to every neighbor, whereas `distance` weights neighbors inversely proportional to their distance.


```python
from sklearn.model_selection import GridSearchCV
from sklearn.neighbors import KNeighborsClassifier
params_grid = [
    {'weights': ['uniform', 'distance'], 'n_neighbors': list(range(5, 11))},
]
knn_clf = KNeighborsClassifier()
grid_search = GridSearchCV(knn_clf, params_grid, cv=5, scoring='accuracy', verbose=2, error_score='raise')
grid_search.fit(train_x, train_y)
```

    Fitting 5 folds for each of 12 candidates, totalling 60 fits
    [CV] END .....................n_neighbors=5, weights=uniform; total time=  22.4s
    [CV] END .....................n_neighbors=5, weights=uniform; total time=  21.2s
    [CV] END .....................n_neighbors=5, weights=uniform; total time=  22.0s
    ...
    [CV] END ...................n_neighbors=10, weights=distance; total time=  20.4s
    [CV] END ...................n_neighbors=10, weights=distance; total time=  22.8s
    [CV] END ...................n_neighbors=10, weights=distance; total time=  21.0s


```python
from sklearn.metrics import accuracy_score
print("最佳参数:", grid_search.best_params_)
print("最佳准确率:", grid_search.best_score_)
best_knn_clf = grid_search.best_estimator_
test_predict = best_knn_clf.predict(test_x)
print("测试集准确率:", accuracy_score(test_y, test_predict))
```

    最佳参数: {'n_neighbors': 6, 'weights': 'distance'}
    最佳准确率: 0.9712333333333334
    测试集准确率: 0.9709


## 2. Data Augmentation

Shift every image in the original training set by one pixel up, down, left, and right to expand the dataset, then retrain the model.


```python
from scipy.ndimage.interpolation import shift

def shift_image(image_vector, direction):
    image = image_vector.reshape(28, 28)
    shift_image = shift(image, direction, cval=0)
    return shift_image.reshape(-1)

sample_x_shifted = shift_image(train_x[0], [0, 10])
plot_figures([train_x[0], sample_x_shifted])
```


![Shifted image](https://s1.ax1x.com/2023/01/04/pSFBlXF.png)

```python
def shift_image_dataset(dataset, direction):
    dataset_shifted = np.apply_along_axis(func1d=shift_image, axis=1, arr=dataset, direction=direction)
    return dataset_shifted

train_x_shifted = train_x.copy()
train_y_shifted = train_y.copy()
for direction in ([0, 1], [0, -1], [1, 0], [-1, 0]):
    train_x_shifted = np.concatenate([train_x_shifted, shift_image_dataset(train_x, direction)], axis=0)
    train_y_shifted = np.concatenate([train_y_shifted, train_y], axis=0)
print(train_x_shifted.shape, train_y_shifted.shape)
```

    (300000, 784) (300000,)

```python
# 用时约为2min，可以看到正确率提高了0.7%
from sklearn.model_selection import cross_val_score
knn_clf= KNeighborsClassifier(**grid_search.best_params_)
knn_clf.fit(train_x_shifted, train_y_shifted)
print('测试集准确率:', accuracy_score(test_y, knn_clf.predict(test_x)))
```

    测试集准确率: 0.9772

> For the remaining two exercises, please refer to the GitHub notebook: Exercise 3 is complete, while Exercise 4 is more challenging and was not fully implemented.
