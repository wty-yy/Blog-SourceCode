---
title: Common Scikit-Learn Functions and Model Usage
hide: true
lang: en
math: true
abbrlink: 65380-en
date: 2022-12-29 15:19:13
index_img:
banner_img:
category:
 - Machine Learning
tags:
 - scikit-learn
---

Installing Scikit-Learn:

```shell
pip install scikit-learn  # 基础包安装
pip install scikit-image  # 图像处理包
```

## Scikit-Learn Design Principles

Following the paper [API design for machine learning software: experiences from the scikit-learn project](https://arxiv.org/abs/1309.0238), Scikit-Learn's estimator interfaces share a consistent set of design principles:

1. **Estimation**: Any object that can estimate parameters based on a dataset is called an **estimator**. Estimation is performed via the `fit()` method, which takes a dataset as input (one argument, or two arguments where the second provides the labels). Any other parameters that guide the estimation process are called **hyperparameters** (inspectable via attributes such as `*.strategy`), and they are typically set when instantiating the estimator.

2. **Transformation**: Some estimators can also transform a dataset; these are called **transformers** (for example, [`imputer`](./#simple-missing-value-imputation)). Transformation is performed by the `transform()` method, which takes the dataset to transform and returns the transformed dataset. All transformers also provide a convenient `fit_transform()` method, which is equivalent to calling `fit()` followed by `transform()`.

3. **Prediction**: Some estimators can make predictions given a dataset; these are called **predictors** (for example, `LinearRegression`). Prediction is performed via `predict()`, which takes a dataset of new instances and returns the corresponding predictions. Predictors also provide a `score()` method to measure the quality of predictions on a given test set (taking features and their corresponding labels as inputs).

4. **Inspection**: All of an estimator's hyperparameters are accessible directly via public instance variables (such as `*.strategy`), and all learned parameters are accessible via public instance variables with a trailing underscore (for example, `*.statistics_`).

5. **Data types**: Datasets in Scikit-Learn are represented as `NumPy` arrays or `SciPy` sparse matrices, while hyperparameters are regular Python strings or numbers.

6. **Composition**: Existing building blocks can be composed by chaining transformers followed by a predictor into a `Pipeline` estimator.

## Data Processing

### Splitting the Dataset

Sampling performed with a fixed random seed.

#### Uniform Sampling

Perform a uniform random split with a fixed random seed using `train_test_split(df, test_size=0.2, random_state=42)`, where `df` is the dataset, `test_size` is the proportion of the test set, and `random_state` is the random seed.

```python
from sklearn.model_selection import train_test_split

train, test = train_test_split(df, test_size=0.2, random_state=42)
```

#### Stratified Sampling

In stratified splitting, because the test set should be representative of the overall dataset, we first divide a key feature into homogeneous strata so that each stratum contains enough instances to properly reflect its importance in the population.

1. First, partition the feature into strata using `pd.cut()`, for example into $5$ bins defined by $[0, 1.5, 3, 4.5, 6, \infty]$.

2. Next, instantiate Scikit-Learn's splitter with `split=StratifiedShuffleSplit(n_splits=1, test_size=0.2, random_state=42)`, where `n_splits` is the number of re-shuffling & splitting iterations, `test_size` is the test set proportion, and `random_state` is the random seed.

3. Finally, generate the training and test sets by iterating over the splitter: `train_idx, test_idx = next(split.split(df, df['income_cat']))` (since only a single split is generated, `next()` directly retrieves the first result).

```python
from sklearn.model_selection import StratifiedShuffleSplit

df['income_cat'] = pd.cut(df['median_income'], bins=[0., 1.5, 3., 4.5, 6., np.inf], labels=[1,2,3,4,5])  # 根据需要划分出层


split = StratifiedShuffleSplit(n_splits=1, test_size=0.2, random_state=42)
train_idx, test_idx = next(split.split(df, df['income_cat']))
strat_train = df.loc[train_idx]  # 分层抽样得到的训练集
strat_test = df.loc[test_idx]  # 分层抽样得到的训练集
for ds in (strat_train, strat_test):  # 最后删除用于分层的列income_cat
    ds.drop('income_cat', axis=1, inplace=True)
```

Below is a comparison of sampling bias between stratified sampling and uniform random sampling across categories (where sampling bias is computed as $(sample - base) / base * 100$). Here, median income is binned into $5$ categories, shown on the left. In the table on the right, the first three columns give the category proportions for the overall dataset, the stratified split, and the uniform random split, while the rightmost two columns show the sampling error percentages for stratified and random sampling.

![Sampling bias comparison between stratified and uniform sampling](https://s1.ax1x.com/2022/12/29/pSSvD6e.png)

{% spoiler "Code for plotting the histogram and computing the bias table" %}
```python
df['income_cat'].hist()  # 绘制直方图
plt.show()

base_income_ratio = df['income_cat'].value_counts() / len(df)  # 计算总体每层占比
strat_income_ratio = strat_test['income_cat'].value_counts() / len(strat_test)  # 计算分层抽样每层占比
test_income_cate = pd.cut(test['median_income'], bins=[0., 1.5, 3., 4.5, 6., np.inf], labels=[1,2,3,4,5])  # 计算均匀抽样的分层后标签
random_income_ratio = test_income_cate.value_counts() / len(test)  # 计算均匀抽样每层占比

# 计算误差表格
def calc_error(base, x):
    return (x - base) / base * 100
diff_test_sample = pd.concat([base_income_ratio, strat_income_ratio, random_income_ratio,
                              calc_error(base_income_ratio, strat_income_ratio),
                              calc_error(base_income_ratio, random_income_ratio)], axis=1)
diff_test_sample.columns = ['Overall', 'Stratified', 'Random', 'Strated error %', 'Random error %']
diff_test_sample = diff_test_sample.sort_index()
diff_test_sample  # 显示表格
```
{% endspoiler %}

### Transformers

This section covers using Scikit-Learn transformers to transform datasets. For an overview of transformers, see [Scikit-Learn Design Principles](./#scikit-learn-design-principles).

#### Simple Missing Value Imputation

Use the `SimpleImputer` class to fill in missing values in a dataset (applying the same imputation strategy to every column). Available options for `strategy` are `mean`, `median`, `most_frequent`, and `constant` (defaulting to `mean`). When `strategy='constant'`, an additional `fill_value` parameter specifies the value used for imputation.

```python
# 使用Scikit-Learn中的方式进行填补
from sklearn.impute import SimpleImputer
imputer = SimpleImputer(strategy='median')  # 利用每列的中位数进行填补
df_num = df.drop('ocean_proximity', axis=1)  # 仅导入纯数字列
train_x = imputer.fit_transform(df_num)

print('填补策略:', imputer.strategy, '学习参数:', imputer.statistics_)
```

#### Feature Scaling

Feature scaling classes in Scikit-Learn live in `sklearn.preprocessing`. Two commonly used scaling methods are:

1. **Normalization (`MinMaxScaler`)**: subtracts the minimum value from the dataset and divides by the maximum value, `X = (X - np.min(X)) / np.max(X)`.

2. **Standardization (`StandardScaler`)**: subtracts the mean from the dataset and divides by the standard deviation, `X = (X - np.mean(X)) / np.std(X)`.

Both follow the standard transformer interface: instantiate the scaler first, then transform the data via `.fit_transform(X)`.

{% spoiler "Usage of feature scaling classes" %}
```python
from sklearn.preprocessing import StandardScaler
from sklearn.preprocessing import MinMaxScaler
std_scaler = StandardScaler()
mm_scaler = MinMaxScaler()
X = np.array(df_x[['housing_median_age']])

scale1 = std_scaler.fit_transform(X)  # 归一化
scale2 = mm_scaler.fit_transform(X)  # 标准化
```
{% endspoiler %}

#### Custom Transformers

To integrate seamlessly with Scikit-Learn features (such as building a `Pipeline`), a custom transformer generally needs to implement three methods: `fit()`, `transform()`, and `fit_transform()`, where `fit()` can simply return `self`.

You can also inherit from `sklearn.base.BaseEstimator` to store hyperparameters passed at instantiation (the constructor must declare explicit named parameters without `*args` or `**kwargs`), making them easy to inspect with `get_params()` or update with `set_params()`. Inheriting from `sklearn.base.TransformerMixin` automatically provides `fit_transform()`, so you do not need to write it manually.

---

As an example, let's add new derived attributes to the dataset:

1. Average number of rooms per household: `rooms_per_households`.

2. Average population per household: `population_per_households`.

3. Average number of bedrooms per room: `bedrooms_per_rooms` (optional).

Because the original `DataFrame` loses its column names once converted to a NumPy array, we first build a mapping from column names to column indices for the required columns: `total_rooms`, `total_bedrooms`, `population`, and `households`.

```python
from sklearn.base import BaseEstimator, TransformerMixin

class CombinesAttributersAdder(BaseEstimator, TransformerMixin):
    def __init__(self, idxs, add_bedrooms_per_rooms=True):
        self.idxs = idxs
        self.add_bedrooms_per_rooms = add_bedrooms_per_rooms
    def fit(self, X, y=None):
        return self
    def transform(self, X):
        rooms_per_households = (X[:, self.idxs['total_rooms']] / X[:, self.idxs['households']]).reshape([-1,1])
        population_per_households = (X[:, self.idxs['population']] / X[:, self.idxs['households']]).reshape([-1,1])
        ret = [X, rooms_per_households, population_per_households]
        if self.add_bedrooms_per_rooms:
            ret.append((X[:, self.idxs['total_bedrooms']] / X[:, self.idxs['total_rooms']]).reshape([-1,1]))
        return np.concatenate(ret, axis=1)

idxs = dict([(col, i) for i, col in enumerate(df_x.columns)])  # 获取列名与索引的对应关系
attr_adder = CombinesAttributersAdder(idxs, add_bedrooms_per_rooms=False)
df_extra_attribs = attr_adder.fit_transform(df_x.values)

# 可以通过set_params()和get_params() 修改、查看超参数
attr_adder.set_params(add_bedrooms_per_rooms=False)
attr_adder.get_params()
```

### Encoders

#### Text to Numbers

The `sklearn.preprocessing.OrdinalEncoder` transformer converts each unique string category into a distinct integer starting from 0. Usage is shown below:

```python
from sklearn.preprocessing import OrdinalEncoder
df_cat = df_x[['ocean_proximity']]  # 数据集中 ocean_proximity 列为字符数据，注意使用切片，要使得结果为矩阵而不是向量
ordinal_encoder = OrdinalEncoder()
df_cat_encoded = ordinal_encoder.fit_transform(df_cat)  # df_cat为字符串数据集
# 注: df_cat.shape 应该为 (-1, 1) 的形式（即是矩阵而不是向量）

print(ordinal_encoder.categories_)  # 显示转换器转化的类别名称
```

Representing categories with integers can mislead a machine learning algorithm into assuming that two nearby numbers represent more similar categories than two distant ones, which is often not the case. To address this, we use one-hot encoding.

#### Text to One-Hot Vectors

A one-hot vector represents a category using a binary vector containing only `0`s and `1`s. For example, if there are 5 categories in total and a sample belongs to category 0, its corresponding one-hot vector is `[1,0,0,0,0]`—with `1` at the corresponding category index and `0` everywhere else.

The `sklearn.preprocessing.OneHotEncoder` transformer handles this easily. Its output is a `SciPy` sparse matrix: because most entries are `0`, storing only the positions of the `1`s saves a great deal of memory. You can convert it to a dense NumPy array using `.toarray()`.

> Use `.categories_` to inspect the list of learned category names.

> Setting `handle_unknown='ignore'` prevents errors when `transform()` encounters categories not seen during `fit()` (which can happen when using `OneHotEncoder` inside K-fold cross-validation).

```python
from sklearn.preprocessing import OneHotEncoder
onehot_encoder = OneHotEncoder(handle_unknown='ignore')
df_cat_onehot = onehot_encoder.fit_transform(df_cat)

df_cat_onehot[:10].toarray()  # 显示前10行内容
```

{% spoiler "Mapping between ordinal encoding and one-hot encoding" %}
```python
# 数字 <-> 稀疏矩阵
[[1.],     [[0., 1., 0., 0., 0.],
 [4.],      [0., 0., 0., 0., 1.],
 [1.],      [0., 1., 0., 0., 0.],
 [4.],      [0., 0., 0., 0., 1.],
 [0.],      [1., 0., 0., 0., 0.],
 [3.],      [0., 0., 0., 1., 0.],
 [0.],      [1., 0., 0., 0., 0.],
 [0.],      [1., 0., 0., 0., 0.],
 [0.],      [1., 0., 0., 0., 0.],
 [0.]]      [1., 0., 0., 0., 0.]]
```
{% endspoiler %}

### Transformation Pipelines

The most convenient approach to data preprocessing is to chain all of the transformers above together into a single sequential workflow called a `Pipeline`.

In Scikit-Learn, a `Pipeline` consists of a sequence of transformers (meaning every intermediate step must implement `fit_transform()`), while the final step only needs to be an estimator (meaning it only needs `fit()`). The pipeline exposes the same interface as its final estimator: if the last estimator implements `transform()`, then the pipeline also provides `fit_transform()`; if the last estimator implements `predict()`, then the pipeline also supports `fit_predict()`.

> Use `.named_steps` to access the individual steps inside the pipeline and inspect their parameters.

---

The pipeline constructed below performs three operations:

1. Missing value imputation (median imputation).

2. Derived attribute creation (custom transformer).

3. Feature scaling (standardization transformer).

The `Pipeline` constructor takes a list of `(name, transformer)` tuples. The first element is a custom name for the step (must be unique and cannot contain double underscores), and the second element is the transformer instance.

```python
from sklearn.pipeline import Pipeline

num_pipeline = Pipeline([
    ('imputer', SimpleImputer(strategy="median")),  # 转化器
    ('attribs_adder', CombinedAttributersAdder(idxs)),  # 转化器
    ('std_scaler', StandardScaler()),  # 仅需为估计器
])
df_num_tr = num_pipeline.fit_transform(df_num)
```

---

#### Applying Separate Transformations to Different Columns

Because the original dataset contains both numerical and categorical text features, they need to be preprocessed separately. `sklearn.compose.ColumnTransformer` is ideal for this task: it works seamlessly with pandas `DataFrame` objects, selects columns by name or index, and decides whether to return a sparse or dense matrix based on the density of the resulting matrix (density is defined as the ratio of non-zero entries, with a default threshold of `sparse_threshold=0.3`).

Its constructor accepts a list of `(name, transformer, columns)` tuples. Step names follow the same rules as `Pipeline` (custom, unique, no double underscores), and the column list can directly use `DataFrame` column names.

> Use `.named_transformers_` to access the internal transformers and inspect their parameters.

```python
from sklearn.compose import ColumnTransformer

# 从分层抽样后的训练数据中划分出特征与标签
df_x = strat_train.drop('median_house_value', axis=1)
df_num = df_x.drop('ocean_proximity', axis=1)  # 划分出纯数字特征，便于预处理
train_y = np.array(strat_train['median_house_value']).copy()  # 注意不要破坏原始数据集

num_attribs = list(df_num)  # numeral
cat_attribs = ['ocean_proximity']  # category

full_pipline = ColumnTransformer([
    ('num', num_pipeline, num_attribs),  # 将数字使用之前的pipline进行转化
    ('cat', OneHotEncoder(), cat_attribs),  # 将字符串转化为one-hot类别
])

train_x = full_pipline.fit_transform(df_x)
```

## Model Training and Evaluation

If a model trains slowly and you want to monitor progress, you can pass `verbose=1` when setting the model's hyperparameters—the larger the `verbose` value, the more detailed the log output.

### Common Models

#### Multiclass Classification Models

Strictly binary classifiers (such as SVMs and linear classifiers) can still be used for multiclass classification via two standard strategies (for example, classifying handwritten digit images from 0 to 9):

1. **One-versus-Rest (OvR)**: Train 10 binary classifiers—one for each digit—to distinguish whether an image is that digit or not (e.g., a 0-detector vs. not-0). At prediction time, select the class whose classifier outputs the highest decision score.

2. **One-versus-One (OvO)**: Train $\binom{2}{10}=45$ binary classifiers, one for every pair of digits (e.g., 0 vs. 1, 0 vs. 2, 1 vs. 2, etc.). Each classifier casts a vote, and the class that wins the most duels is chosen as the final prediction.

> Consult the official documentation to see which multiclass strategy each classifier uses by default.

#### Linear Models

##### Linear Regression

1. `sklearn.linear_model.LinearRegression` solves linear regression using Singular Value Decomposition (SVD), making it suitable for smaller datasets (with complexity around $\mathcal{O}(n^2)$). `lin_reg.intercept_` returns the intercept (bias term), and `lin_reg.coef_` returns the learned coefficients for each feature.

```python
from sklearn.linear_model import LinearRegression

lin_reg = LinearRegression()
lin_reg.fit(train_x, train_y)  # 模型估计

x = train_x[:5]  # 测试部分训练数据
y = train_y[:5]
print("Predictions:", lin_reg.predict(x))  # 预测结果
print("Labels", list(y))  # 真实结果
```

2. `sklearn.linear_model.SGDRegressor(max_iter=1000, loss='squared_error', penalty='l2', alpha=0.0001, learning_rate, eta0, random_state, l1_ratio)` fits a linear regression model using Stochastic Gradient Descent (well suited for large datasets). It uses the squared error loss and defaults to an $\ell_2$ penalty with regularization strength `alpha`. Here `eta0` is the initial learning rate (which by default decreases dynamically over iterations according to the schedule specified by `learning_rate`), `max_iter` is the maximum number of iterations, `random_state` sets the random seed, and when using Elastic Net regularization, `l1_ratio` controls the proportion of the `l1` penalty.

```python
from sklearn.linear_model import SGDRegressor

sgd_reg = SGDRegressor(max_iter=1000, penalty=None, eta0=0.1, random_state=42)
sgd_reg.fit(X, y)
```

##### Polynomial Regression

```python
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import PolynomialFeatures

polynomial_pipeline = Pipeline([
    ("poly_features", PolynomialFeatures(degree=2, include_bias=False)),  # 使用最高为二次多项式，构造特征之间的关系
    ("std_scaler", StandardScaler()),  # 记得标准化特征
    ("lin_reg", LinearRegression())  # 最后用线性回归训练
])
polynomial_pipeline.fit(X, y)
```

##### Logistic Regression

Implement Logistic Regression with `sklearn.linear_model.LogisticRegression(C)`. It applies $l_2$ regularization by default with a regularization strength of $1/C$; to effectively disable regularization, set $C$ to a large value.

```python
from sklearn.linear_model import LogisticRegression

log_reg = LogisticRegression(random_state=42)
log_reg.fit(X, y)
```

##### Softmax Regression

Softmax Regression is also implemented via `sklearn.linear_model.LogisticRegression(multi_class='multinomial')`. Simply set `multi_class` to `'multinomial'` to use Softmax Regression for multiclass classification (otherwise it may default to a One-vs-Rest (OvR) strategy).

```python
from sklearn.linear_model import LogisticRegression

log_reg = LogisticRegression(multi_class='multinomial', C=10, random_state=42)
log_reg.fit(X, y)
```

##### Optimizing SVM with Stochastic Gradient Descent

Well suited for training on large datasets. The default parameters are `loss='hinge', max_iter=1000`, and a random seed can be set via `random_state`.

```python
from sklearn.linear_model import SGDClassifier

sgd_clf = SGDClassifier(random_state=42)
sgd_clf.fit(train_x, train_y)
```

###### Plotting the PR Curve

> For definitions of the confusion matrix, precision, and recall, see [Confusion Matrix - Definition](./#definition).

An `SGD` classifier outputs a decision score for each instance and assigns a class by comparing that score against a threshold (which defaults to `0`). In binary classification, the threshold is negatively correlated with recall (if every instance is predicted as positive, recall is trivially maximal). By varying the threshold, we obtain different sets of predictions—effectively corresponding to different operating points—and can plot precision against recall.

First, we compute the decision score for every sample using `cross_val_predict`. Rather than returning the final predicted labels (the default `method='predict'`), we pass `method='decision_function'` to obtain raw decision scores.

Next, use [`sklearn.metrics.precision_recall_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.precision_recall_curve.html) to compute precision and recall across thresholds:

- `precision_recall_curve(y_true, probas_pred)` takes the true labels as its first argument and the decision scores as its second. It evaluates thresholds in ascending order across all score values and returns `(precisions, recalls, thresholds)`.

> Note: `precisions` and `recalls` have shape `(n_thresholds + 1,)`—one element longer than `thresholds`—with the last precision element equal to `1` and the last recall element equal to `0`. Remember to slice off this trailing entry when plotting against `thresholds`.

```python
from sklearn.metrics import precision_recall_curve
from sklearn.metrics import auc

train_y_scores = cross_val_predict(sgd_clf, train_x, train_y_5, cv=3, method='decision_function')
precisions, recalls, thresholds = precision_recall_curve(train_y_5, train_y_scores)

def plot_precision_recall_vs_threshold(precisions, recalls, thresholds):
    plt.figure(figsize=(10, 5))
    plt.plot(thresholds, precisions[:-1], "b--", label="精度")
    plt.plot(thresholds, recalls[:-1], "g-", label="召回率")
    plt.legend()
    plt.xlabel("阈值")
    plt.axis([thresholds.min(), thresholds.max(), 0, 1.05])
plot_precision_recall_vs_threshold(precisions, recalls, thresholds)
plt.show()

def plot_precision_vs_recall(precisions, recalls):
    plt.figure(figsize=(6, 6))
    plt.plot(recalls, precisions, 'r-', lw=2)
    plt.xlabel('召回率(Recall)')
    plt.ylabel('精度(Precision)')
    plt.axis([0, 1, 0, 1])
    plt.title('P-R曲线')
plot_precision_vs_recall(precisions, recalls)
plt.show()
print("曲线下面积为:", auc(recalls, precisions))
```

![Precision/Recall vs. threshold curve and PR curve](https://s1.ax1x.com/2023/01/02/pSPuuJP.png)

###### Plotting the ROC Curve

For the definition of the ROC curve, see [PR Curve and ROC Curve](./#pr-curve-and-roc-curve).

Use [`sklearn.metrics.roc_curve`](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.roc_curve.html#sklearn.metrics.roc_curve) to obtain `fpr, tpr, thresholds` (mirroring the return structure of `precision_recall_curve`).

> Note: Because `drop_intermediate=True` is enabled by default, suboptimal intermediate thresholds are automatically dropped to produce a cleaner curve (effectively keeping points along the envelope), so the number of returned thresholds may be much smaller than the number of input samples.

You can also conveniently compute the Area Under the ROC Curve (AUC) using `sklearn.metrics.roc_auc_score`.

```python
from sklearn.metrics import roc_curve
from sklearn.metrics import roc_auc_score

fpr, tpr, thresholds = roc_curve(train_y_5, train_y_scores)
print("ROC得分:", roc_auc_score(train_y_5, train_y_scores))

def plot_roc_curve(fpr, tpr, label=None):
    plt.figure(figsize=(8, 6))
    plt.plot(fpr, tpr, lw=2)
    plt.plot([0, 1], [0, 1], 'k--')
    plt.axis([0, 1, 0, 1])
    plt.xlabel('FPR（1-特异度）')
    plt.ylabel('TPR（召回率）')
plot_roc_curve(fpr, tpr, label='SGD')
plt.show()
print("ROC得分:", auc(fpr, tpr))
```

![ROC curve](https://s1.ax1x.com/2023/01/02/pSPdkyd.png)

#### Decision Trees

```python
from sklearn.tree import DecisionTreeRegressor

tree_reg = DecisionTreeRegressor()
tree_reg.fit(train_x, train_y)
```

#### K-Nearest Neighbors

##### Regression

A practical application of KNN regression is image denoising, illustrated below using the MNIST dataset.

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

Use `sklearn.neighbors.KNeighborsRegressor` to fit a K-Nearest Neighbors regression model and run predictions on a few sample images. For the `plot_figures` helper function used to display the images, see [Common Commands - Plotting Multiple Images with Matplotlib](/posts/64648-en/).

```python
from sklearn.neighbors import KNeighborsRegressor

knn_reg = KNeighborsRegressor()
knn_reg.fit(train_x_modify, train_y_modify)

some_idx = [0, 4, 6, 10]
sample_x_modify = test_x_modify[some_idx]
sample_y_modify = test_y_modify[some_idx]

clean_image = knn_reg.predict(sample_x_modify)
plot_figures(np.concatenate([(sample_x_modify[i], sample_y_modify[i], clean_image[i]) for i in range(len(some_idx))]), images_per_row=3)
```

> In the figure below, the first column shows the noisy images, the second column shows the original images, and the third column shows the denoised outputs.

![Image denoising results](https://s1.ax1x.com/2023/01/04/pSFpIXt.png)

#### Random Forests

##### Regression Models

```python
from sklearn.ensemble import RandomForestRegressor

# 可以设定随机种子；训练速度比较慢，有些时候可以查看训练进度
forest_reg = RandomForestRegressor(random_state=42, verbose=1)
forest_reg.fit(train_x, train_y)

# 随机森林模型还有每种类别的重要性分数
feature_importances = rand_search.best_estimator_.feature_importances_
# 进一步我们可以获得每种类别的重要度排名
extra_attribs = ['rooms_per_households', 'popultion_per_households', 'bedrooms_per_rooms']  # 额外加入的属性
cat_encoder = full_pipline.named_transformers_['cat']  # 获取字符串编码器的类别名
cat_attribs = list(cat_encoder.categories_[0])  # 字符串类别名
attributes = list(df_num) + extra_attribs + cat_attribs
sorted(zip(feature_importances, attributes), reverse=True)  # 对每种类别与对应的名称一并进行排名
```

##### Classification Models

Use `.predict_proba` to obtain predicted class probability distributions.

Obtaining prediction scores: for binary classification, retrieve the predicted probability matrix via `cross_val_predict`, and slice out the positive-class column as the decision scores.

> These scores can then be used to plot ROC curves—see [Plotting the ROC Curve with SGD](./#plotting-the-roc-curve) and [ROC Curve Comparison Between Random Forest and SGD](/posts/64618-en/).

```python
from sklearn.ensemble import RandomForestClassifier

forest_clf = RandomForestClassifier(random_state=42)
forest_clf.fit(train_x, train_y)

# 获取预测概率分布
y_probas_forest = cross_val_predict(forest_clf, train_x, train_y, cv=3, method='predict_proba')
# 做正例切片作为得分
y_scores_forest = y_probas_forest[:, 1]
# 可以绘制ROC曲线图，计算ROC评分
fpr_forest, tpr_forest, thresholds_forest = roc_curve(train_y, y_scores_forest)
print("随机森林ROC评分:", roc_auc_score(train_y, y_scores_forest))
```

### Model Evaluation

#### Cross-Validation

A simple approach is to split the training set further into a smaller training set and a validation set using `train_test_split`, then train on the smaller subset and evaluate on the validation set.

A more convenient and robust approach is Scikit-Learn's K-fold cross-validation via `sklearn.model_selection.cross_val_score`. For $K=10$, it randomly partitions the training set into 10 distinct subsets called folds, then trains and evaluates the model 10 times—picking a different fold for evaluation each time and training on the remaining 9 folds. The result is an array containing the 10 evaluation scores, calculated according to the metric specified in `scoring`.

In `cross_val_score(model, train_x, train_y, scoring=make_scorer(mean_squared_error), cv=10)`: `model` is the estimator to evaluate, `train_x` are the training features, `train_y` are the training labels, `scoring` specifies the evaluation metric (here `mean_squared_error` wrapped with a scorer factory; alternatively you can pass `'neg_mean_squared_error'`, which returns negative MSE), and `cv` is the number of folds.

If training is slow, pass the `verbose` parameter when constructing the model—the higher the value, the more detailed the progress output.

```python
from sklearn.model_selection import cross_val_score
from sklearn.metrics import make_scorer, mean_squared_error

scores = cross_val_score(model, train_x, train_y, scoring=make_scorer(mean_squared_error), cv=10)
```

{% spoiler "Custom K-fold cross-validation" %}
You can implement custom K-fold cross-validation using [`sklearn.model_selection.StratifiedKFold`](https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.StratifiedKFold.html). Its usage is similar to `cross_val_score()`, except the number of folds is controlled by `n_splits` (defaulting to 5). To reproduce identical splits, set a fixed `random_state` together with `shuffle=True`.

Below is an example with a binary classifier:
```python
from sklearn.model_selection import StratifiedKFold
from sklearn.base import clone

skfolds = StratifiedKFold(n_splits=3, random_state=42, shuffle=True)

for train_idx, test_idx in skfolds.split(train_x, train_y):
    clone_clf = clone(sgd_clf)  # 每次新创建一个模型
    train_x_folds = train_x[train_idx]
    train_y_folds = train_y[train_idx]
    test_x_folds = train_x[test_idx]
    test_y_folds = train_y[test_idx]

    clone_clf.fit(train_x_folds, train_y_folds)
    pred = clone_clf.predict(test_x_folds)
    accuracy = sum(pred == test_y_folds)
    print(accuracy / len(pred))  # 输出准确率
```
{% endspoiler %}

#### Mean Squared Error

For regression tasks, `sklearn.metrics.mean_squared_error` computes the Mean Squared Error (MSE) on the dataset, and taking its square root gives another commonly used metric, RMSE.

```python
from sklearn.metrics import mean_squared_error

mse = mean_squared_error(train_y, model.predict(train_x))
rmse = np.sqrt(mse)
# 可用 mean_squared_error(train_y, model.predict(train_x), squared=False) 直接计算RMSE
```

#### Confusion Matrix

##### Definition

In a confusion matrix, each row represents an actual class and each column represents a predicted class: the entry at $(i,j)$ gives the count of instances with actual class $i$ that were predicted as class $j$.

In binary classification, each entry of the confusion matrix has a dedicated name. Assuming both the actual and predicted labels are ordered as `[False, True]`, the four positions correspond to:

- `(1,1)`: True Negative (TN).
- `(1,2)`: False Positive (FP).
- `(2,1)`: False Negative (FN).
- `(2,2)`: True Positive (TP).

![Confusion matrix](https://s1.ax1x.com/2023/01/02/pSPJqte.png)

> There is an easy way to remember these terms: the first word ("True" or "False") indicates whether the prediction was correct, and the second word ("Positive" or "Negative") indicates the predicted class.

Two widely used metrics are:
$$
\text{Precision} = \frac{TP}{TP+FP},\qquad \text{Recall} = \frac{TP}{TP+FN}
$$

- **Precision**: given that the model predicts positive, the probability that the prediction is actually correct.
- **Recall**: given that the true label is positive, the probability that the model correctly identifies it. (Viewed through hypothesis testing, if the null hypothesis is that a sample's true label is positive, then "1 - Recall" corresponds to the Type I error rate.)

A combined metric for precision and recall is the $F_1$ score (their harmonic mean):
$$
F_1 = \frac{2}{\frac{1}{\text{Precision}}+\frac{1}{\text{Recall}}}
$$

When to use which: the $F_1$ score is suitable when you want both precision and recall to be high simultaneously, whereas specific applications may prioritize one over the other. For instance, in shoplifter detection, high recall is critical ("better to raise a thousand false alarms than let a single thief slip through"). Conversely, in video filtering for safe content, high precision matters more: it is acceptable to filter out many good videos as long as the ones kept are genuinely good.

##### PR Curve and ROC Curve

**Precision–Recall (PR) Curve**: A classifier assigns labels by checking whether an instance's decision score exceeds a threshold. Varying this threshold yields different precision–recall pairs that trace out the PR curve. Model quality is often summarized by the Area Under the Curve (AUC)—the larger the better—which can be computed via `sklearn.metrics.auc`. For a full implementation, see [Plotting the PR Curve with SGD](./#plotting-the-pr-curve).

---

Another widely used tool is the **Receiver Operating Characteristic (ROC) Curve**, which plots the True Positive Rate (TPR, i.e., recall) against the False Positive Rate (FPR). TPR is simply recall as defined above, while FPR is directly related to the True Negative Rate (TNR, also known as specificity):
$$
\begin{gathered}
\text{False Positive Rate (FPR)} = \frac{FP}{TN+FP},\\ \textbf{True Negative Rate (TNR / Specificity)} = 1-FPR = \frac{TN}{TN+FP}
\end{gathered}
$$
> Notice that these rates are simply row-wise proportions of the confusion matrix: FPR and TNR represent, respectively, the probability of misclassifying and the probability of correctly classifying **all negative instances**, with TNR specifically termed **specificity**.

In practice, we plot the ROC curve and evaluate model performance using its Area Under the Curve (AUC). For a full implementation, see [Plotting the ROC Curve with SGD](./#plotting-the-roc-curve).

##### Implementation

Use `sklearn.metrics.confusion_matrix(true_y, pred_y)` to compute the confusion matrix. A solid way to generate the predictions is via `sklearn.model_selection.cross_val_predict`. Because it operates strictly on the training set by splitting it into folds for training and validation, it produces clean out-of-fold predictions (each predicted instance was never seen during training).

```python
from sklearn.model_selection import cross_val_predict
from sklearn.metrics import confusion_matrix

train_y_pred = cross_val_predict(sgd_clf, train_x, train_y, cv=3)
confusion_matrix(train_y, train_y_pred)
```

Scikit-Learn also makes it straightforward to compute precision, recall, and the $F_1$ score via `precision_score`, `recall_score`, and `f1_score` in `sklearn.metrics`, simply by passing the true and predicted labels.

```python
from sklearn.metrics import precision_score, recall_score, f1_score
print("精度:", precision_score(train_y, train_y_pred))
print("召回率:", recall_score(train_y, train_y_pred))
print("F1:", f1_score(train_y, train_y_pred))
```

##### Visualization

Using the MNIST dataset and `SGDClassifier` as an example, we can plot the confusion matrix with `plt.matshow` and then visualize the per-class error rates.

```python
train_y_pred = cross_val_predict(sgd_clf, train_x, train_y, cv=3)
confuse_matrix = confusion_matrix(train_y, train_y_pred)
plt.matshow(confuse_matrix, cmap='gray')
plt.show()

row_sums = conf_mx.sum(axis=1)
norm_confuse_matrix = confuse_matrix / row_sums
np.fill_diagonal(norm_confuse_matrix, 0)
plt.matshow(norm_confuse_matrix, cmap='gray')
plt.show()  # 可以看出，3很容易被分类成5
```

![Confusion matrix and error rate matrix](https://s1.ax1x.com/2023/01/03/pSigL7D.png)

Using `plot_figures` from [Common Commands - Plotting Multiple Images with Matplotlib](/posts/64648-en/), we can inspect actual sample images for pairs of classes with high confusion rates (digits 3 and 5).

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
plt.show()
```

![Sample images from the confusion matrix](https://s1.ax1x.com/2023/01/03/pSigvhd.png)

### Model Fine-Tuning

Once cross-validation identifies promising candidate models, the next step is to fine-tune their hyperparameters.

#### Grid Search

`sklearn.model_selection.GridSearchCV` makes it easy to evaluate specified combinations of hyperparameters using cross-validation (configured with `cv`). Because Scikit-Learn's cross-validation utilities follow a "greater is better" convention, the scoring metric for MSE is negated (`neg_mean_squared_error`).

- `return_train_score=True`: returns scores on the training folds as well (useful for diagnosing overfitting).
- `verbose=2`: prints progress down to the individual fold being evaluated.

> Automatic hyperparameter tuning with `GridSearchCV`: using `complete_pipline` and double underscores (`__`), you can tune hyperparameters of nested estimators inside a pipeline—which is why step names cannot contain double underscores.

> It is good practice to set `error_score='raise'` so that an exception is immediately raised instead of silently returning `nan`, making it much easier to debug misconfigured estimators (very helpful in practice).

Here is an example of running grid search on a Random Forest regressor:

```python
from sklearn.model_selection import GridSearchCV
from sklearn.ensemble import RandomForestRegressor

params_grid = [  # 总共进行12+6=18次评估
    {'n_estimators': [3, 10, 30], 'max_features': [2, 4, 6, 8]},  # 第一个评估组合，3x4=12
    {'bootstrap': [False], 'n_estimators': [3, 10], 'max_features': [2, 3, 4]},  # 第二个评估组合，2x3=6
]
forest_reg = RandomForestRegressor(random_state=42)

grid_search = GridSearchCV(forest_reg, params_grid, cv=5, scoring='neg_mean_squared_error', return_train_score=True, verbose=2, error_score='raise')
grid_search.fit(train_x, train_y)  # 进行搜索

# 输出搜索到的最好参数组合
print(grid_search.best_params_)

# 输出不同参数对应的均值RMSE
cvres = grid_search.cv_results_
for mean_score, params in zip(cvres['mean_test_score'], cvres['params']):
    print(np.sqrt(-mean_score), params)

# 显示交叉验证全部结果（数据较多，用表格方便查看）
pd.DataFrame(grid_search.cv_results_)
```

#### Randomized Search

`sklearn.model_selection.RandomizedSearchCV` evaluates randomly sampled hyperparameter combinations. Its usage mirrors `GridSearchCV`, with two additional key parameters: the number of search iterations `n_iter` and the random seed `random_state`.

Using `scipy.stats.randint`, you can sample random integers over a range to explore diverse parameter settings (a common strategy is to run grid search first to narrow down promising ranges, then use randomized search to find better combinations).

```python
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import randint

params_distri = [  # 参数分布
    {'n_estimators': randint(3, 30), 'max_features': randint(2, 8)},
]
forest_reg = RandomForestRegressor(random_state=42)

rand_search = RandomizedSearchCV(forest_reg, params_distri, cv=5, n_iter=20, random_state=42,  # 随机搜索20次
                                 scoring='neg_mean_squared_error', return_train_score=True, verbose=2)
rand_search.fit(train_x, train_y)  # 进行搜索

# 输出最好的组合及得分
print("参数组合:", rand_search.best_params_)
print("得分:", np.sqrt(-rand_search.best_score_))

# 尝试过的组合及对应的打分
cvres = rand_search.cv_results_
for mean_score, params in zip(cvres['mean_test_score'], cvres['params']):
    print(np.sqrt(-mean_score), params)
```

### Saving Models

Trained Scikit-Learn models can be saved conveniently with `joblib.dump(model, 'model_name.pkl')` and loaded back using `joblib.load('model_name.pkl')`.

{% spoiler "Saving and loading models" %}
```python
import joblib

joblib.dump(model, "model.pkl")
model_loaded = joblib.load("model.pkl")
```
{% endspoiler %}
