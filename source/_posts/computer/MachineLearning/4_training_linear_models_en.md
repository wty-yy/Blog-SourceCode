---
title: "Hands-On Machine Learning Chapter 4: Training Linear Models"
hide: true
lang: en
math: true
abbrlink: 24285-en
date: 2023-01-07 15:47:56
index_img:
banner_img:
category:
 - Machine Learning
 - Hands-On Machine Learning
tags:
 - scikit-learn
 - matplotlib
---

# Linear Models in Machine Learning

> The following notes summarize Chapter 4 of *Hands-On Machine Learning with Scikit-Learn, Keras, and TensorFlow*.

## Model Theory

### Basic Definitions

> By convention, all vectors are column vectors; **lowercase** letters denote vectors, and **uppercase** letters denote matrices.

Suppose the training set contains $m$ instances in total. The feature vector and label of the $i$-th instance are denoted by $(\boldsymbol{x}^{(i)}, y^{(i)})$, or simply $(\boldsymbol{x}, y)$ when no specific instance is indicated. The features and labels follow these conventions:

- Depending on the equation, the dimension of $\boldsymbol{x}$ varies slightly. Assuming each instance has $n$ feature attributes $x_1,x_2,\cdots,x_n$:
    1. $\boldsymbol{x}\in \R^{n}$: the standard feature vector, $\boldsymbol{x} = (x_1,x_2,\cdots,x_n)^T$.
    2. $\boldsymbol{x}\in \R^{n+1}$: the augmented feature vector with a bias term, $\boldsymbol{x} = (1,x_1,\cdots, x_n)^T$, used to simplify equations.
    Which convention is used will be specified beneath the relevant equation; unless stated otherwise, the first convention is assumed by default.
- The form of the label depends on the task:
    1. Regression: $y\in \R$;
    2. Binary classification: $y\in \{0, 1\}$;
    3. Multiclass classification: $\boldsymbol{y}\in \{0, 1\}^K$, where $K$ is the total number of classes and $\boldsymbol{y}$ is the one-hot vector representing the class.

> One-hot vector: For example, with $K=5$ and class label $3$, the corresponding one-hot vector is $[0\ 0\ 0\ 1\ 0]^T$ (using $0$-based class indexing).

The following symbols carry specific meanings:

- $\hat{y}$ denotes the model's predicted value.
- $\theta$ denotes the parameters contained in the model.
- $\mathcal{L}(y;\boldsymbol{x},\theta)$ denotes the loss function, abbreviated as $\mathcal{L}(\theta)$ (denoted $c(\theta)$ in the book).
- $\mathcal{J}(y;\boldsymbol{x}, \theta)$ denotes the cost function, also known as the risk function, abbreviated as $\mathcal{J}(\theta)$.
- Throughout these notes, partial derivatives of a function with respect to a vector or matrix follow **denominator layout**, meaning the derivative has the same dimensions as the variable being differentiated with respect to.
    For example, given $\boldsymbol{\theta} = (\theta_1,\theta_2,\cdots,\theta_n)^T\in\R^n$ and a function $\mathcal{J}(\boldsymbol{\theta}):\R^n\to \R$, we have
    $$
    \frac{\partial \mathcal{J}(\boldsymbol{\theta})}{\partial \boldsymbol{\theta}} = \left(\frac{\partial \mathcal{J}}{\partial \theta_1}, \frac{\partial \mathcal{J}}{\partial \theta_2}, \cdots, \frac{\partial \mathcal{J}}{\partial \theta_n} \right)^T
    $$
- The expression above can also be written as $\nabla_{\boldsymbol{\theta}}\mathcal{J}(\boldsymbol{\theta})$, representing the gradient of $\mathcal{J}(\boldsymbol{\theta})$ with respect to the vector $\boldsymbol{\theta}$.

> For more on vector and matrix calculus, refer to the *Derivatives* section of [The Matrix Cookbook](https://www.math.uwaterloo.ca/~hwolkowi/matrixcookbook.pdf).

### 1. Linear Regression

Here the label $\boldsymbol{y}\in \R$ is a scalar numeric value. Let the parameter vector be $\boldsymbol{\theta} = (\theta_0,\theta_1,\cdots,\theta_n)^T$; then the linear model's prediction is

$$
\hat{y} = \theta_0+\theta_1x_1+\theta_2x_2+\cdots+\theta_nx_n = \boldsymbol{\theta}^T\boldsymbol{x}
$$

where $\boldsymbol{x}$ is the augmented feature vector including the bias term.

#### MSE Loss Function

Linear regression commonly uses the Mean Squared Error (MSE) as its loss function. The per-instance loss and the corresponding MSE cost function are defined as:

$$
\mathcal{L}(\boldsymbol{\theta}) = (\boldsymbol{\theta}^T\boldsymbol{x} - y)^2,\qquad \mathcal{J}(\boldsymbol{\theta}) = MSE(\boldsymbol{\theta})= \frac{1}{m}\sum_{i=1}^m(\boldsymbol{\theta}^T\boldsymbol{x} - y)^2
$$

#### Closed-Form Solution via the Normal Equation

We stack all instance features and labels into a feature matrix and a label vector:

$$
\boldsymbol{X} = \left[\begin{matrix}
1&x^{(1)}_1&x^{(1)}_2&\cdots&x^{(1)}_n\\
1&x^{(2)}_1&x^{(2)}_2&\cdots&x^{(2)}_n\\
\vdots&\ddots&\vdots&\vdots\\
1&x^{(m)}_1&x^{(m)}_2&\cdots&x^{(m)}_n\\
\end{matrix}\right],\qquad \boldsymbol{y} = \left[\begin{matrix}
y^{(1)}\\
y^{(2)}\\
\vdots\\
y^{(m)}
\end{matrix}\right]
$$

The MSE cost function can then be rewritten in matrix form:

$$
MSE(\theta) = \frac{1}{m}(\boldsymbol{X}\boldsymbol{\theta}-\boldsymbol{y})^{T}(\boldsymbol{X}\boldsymbol{\theta}-\boldsymbol{y})
$$

Differentiating with respect to $\boldsymbol{\theta}$ gives:

$$
\frac{\partial MSE(\boldsymbol{\theta})}{\partial \boldsymbol{\theta}} = \frac{2}{m}\boldsymbol{X}^T(\boldsymbol{X}\boldsymbol{\theta}-\boldsymbol{y})
$$

Setting this derivative to $\boldsymbol{0}$ yields

$$
\hat{\boldsymbol{\theta}} = (\boldsymbol{X}^T\boldsymbol{X})^{-1}\boldsymbol{X}^T\boldsymbol{y}\tag{1.1}
$$

Since the matrix norm of $\frac{\partial MSE(\boldsymbol{\theta})}{\partial \boldsymbol{\theta}\partial \boldsymbol{\theta}^T} = \boldsymbol{X}\boldsymbol{X}^T$ is always $\geqslant 0$ (for any choice of matrix norm), $MSE(\boldsymbol{\theta})$ is convex with respect to $\boldsymbol{\theta}$, so the $\hat{\boldsymbol{\theta}}$ given by Equation $(1.1)$ is indeed the parameter vector that minimizes the cost function.

Note: $\boldsymbol{X}^T\boldsymbol{X}$ is not always full-rank and therefore may not be invertible. In such cases, we can use Singular Value Decomposition (SVD) to compute the **pseudoinverse** $X^+$ (the Moore–Penrose pseudoinverse) in place of $(\boldsymbol{X}^T\boldsymbol{X})^{-1}\boldsymbol{X}^T$.

> Computing a matrix inverse typically takes between $\mathcal{O}(n^{2.4})$ and $\mathcal{O}(n^3)$ time, whereas Scikit-Learn's SVD-based approach has a complexity of about $\mathcal{O}(n^2)$. Neither is well suited when the **number of features** is very large.

#### Gradient Descent

The partial derivative of the cost function with respect to each component of $\boldsymbol{\theta}$ is:

$$
\frac{\partial MSE(\boldsymbol{\theta})}{\partial \theta_j} = \frac{2}{m}\sum_{i=1}^m(\hat{y}^{(i)}-y^{(i)})x_{j}^{(i)}\tag{1.2}
$$

where $\hat{y}^{(i)} = \boldsymbol{\theta}^T\boldsymbol{x}^{(i)}$. Expressed in gradient vector form:

$$
\nabla_{\boldsymbol{\theta}}MSE(\boldsymbol{\theta}) = \frac{2}{m}\boldsymbol{X}^T(\boldsymbol{X}\boldsymbol{\theta}-\boldsymbol{y})
$$

Using $\nabla_{\boldsymbol{\theta}}MSE(\boldsymbol{\theta})$ as the descent direction at each step with learning rate $\eta$, the parameter update rule for $\boldsymbol{\theta}$ is:

$$
\boldsymbol{\theta}^{(\text{next step})} = \boldsymbol{\theta} - \eta\nabla_{\boldsymbol{\theta}}MSE(\boldsymbol{\theta})
$$

There are three variants of Gradient Descent—Batch Gradient Descent, Stochastic Gradient Descent, and Mini-Batch Gradient Descent—which differ solely in how much of the training set is used to compute the gradient at each step:

- Batch Gradient Descent (BGD): computes the gradient over the entire training set at every step to update the parameters.
- Stochastic Gradient Descent (SGD): randomly picks a single instance from the training set at each step to compute the gradient and update the parameters.
- Mini-Batch Gradient Descent (Mini-BGD): sets a `batch_size`, partitions the shuffled training set into multiple `batch`es of size `batch_size`, and computes the gradient over one `batch` at a time to update the parameters (advantage: leverages GPU parallelism to speed up updates).

> Note: When using Gradient Descent, all features should be on a similar scale; otherwise, features with much larger magnitudes create elongated "narrow valleys" in the cost surface and slow down convergence. Therefore, **normalization** or **standardization** (feature scaling) is required.

#### Summary

| Algorithm       | Large $m$ | Large $n$ | Parallelizable | Hyperparameters | Scaling Required | Scikit-Learn API   |
| --------------- | --------- | --------- | -------------- | --------------- | ---------------- | ------------------ |
| Normal Equation | Fast      | Slow      | No             | 0               | No               | N/A                |
| SVD             | Fast      | Slow      | No             | 0               | No               | `LinearRegression` |
| BGD             | Slow      | Fast      | No             | 2               | Yes              | `SGDRegressor`     |
| SGD             | Fast      | Fast      | Yes            | $\geqslant 2$   | Yes              | `SGDRegressor`     |
| Mini-BGD        | Fast      | Fast      | Yes            | $\geqslant 2$   | Yes              | `SGDRegressor`     |

### 2. Polynomial Regression

> Note: This is not polynomial interpolation.

First, consider the case with a single feature attribute. In a simple linear model, our prediction is $\hat{y} = \theta_0 + \theta_1x$, whereas in degree-$d$ polynomial regression, the model becomes

$$
\hat{y}= \theta_0+\theta_1x+\theta_2x^2+\cdots\theta_dx^d
$$

This is equivalent to expanding the original feature $x$ with new features $x^2,\, x^3,\, \cdots,\, x^d$.

When there are $n=2$ features and degree $d=3$, we must also **account for interaction terms between different features**, giving all features $x_1^3,\, x_1^2x_2,\, x_1x_2^2,\, x_2^3,\ x_1^2,\, x_1x_2,\, x_2^2,\, x_1,\, x_2,\, 1$—a total of $10 = \binom{2+3}{2}$ terms.

Similarly, when $n=3,\ d=2$, the full set of features is $x_1^2, x_1x_2, x_1x_3, x_2^2, x_2x_3, x_3^2, x_1, x_2, x_3, 1$, again $10 = \binom{3+2}{3}$ terms in total.

In general, for polynomial regression with $n$ original features and maximum degree $d$, one can prove that the total number of expanded features is $\binom{n+d}{n}=\frac{(n+d)!}{n!d!}$.

{% spoiler "Deriving the Number of Expanded Polynomial Features" %}

First, count how many homogeneous terms of exact degree $m$ can be formed from $n$ features. We can reformulate this as a ball-coloring problem: there are $m$ identical balls to be painted using $n$ colors, where some colors may not be used at all.

This is a stars-and-bars problem allowing empty bins: $n-1$ dividers partition the balls into $n$ bins, where the number of balls in each bin gives the exponent of the corresponding feature in order. Because bins may be empty, we first add $n$ extra balls to reduce it to the non-empty stars-and-bars case, yielding $\binom{m+n-1}{n-1}$ combinations.

Since degree-$d$ polynomial regression includes all homogeneous terms from degree $0$ through $d$, the total count is

$$
\sum_{m=0}^d\binom{m+n-1}{n-1} = \binom{d+n}{n} = \frac{(n+d)!}{n!d!}
$$

The first equality applies the [Hockey-Stick Identity](https://codeforces.com/blog/entry/104172). Proof idea: fix **one chosen element** as the largest element in the subset, then choose the remaining elements from the preceding prefix, summing as the prefix grows.

{% endspoiler %}

### Regularized Linear Models

Adding different regularization terms to a standard linear model produces different regularized models. Let $\boldsymbol{w} = (\theta_1,\theta_2,\cdots,\theta_n)^T$ (excluding the bias term). The three regularized models below correspond to the $l_2$ norm of $\boldsymbol{w}$, the $l_1$ norm, and a linear combination of the two.

| Regularized Model | Regularization Term                                                                                       |
| ----------------- | --------------------------------------------------------------------------------------------------------- |
| Ridge Regression  | $l_2$ norm: $\frac{1}{2}\sum_{i=1}^n\theta_i^2=\frac{1}{2}\|\boldsymbol{w}\|_2^2$                         |
| Lasso Regression  | $l_1$ norm: $\sum_{i=1}^n\|\theta_i\| = \|\boldsymbol{w}\|_1$                                             |
| Elastic Net       | Linear combination of $l_1$ and $l_2$ norms: $r\|\boldsymbol{w}\|_1+\frac{1-r}{2}\|\boldsymbol{w}\|_2^2$ |

The coefficient $\alpha$ in front of the regularization term is the regularization strength (hyperparameter), controlling how heavily the model is regularized.

> Because regularized linear models are sensitive to the scale of the input features—larger feature magnitudes can affect the scale of their corresponding weights and hence the regularization penalty—most regularized models require feature scaling.

#### Ridge Regression

The cost function of Ridge Regression is

$$
\mathcal{J}(\boldsymbol{\theta}) = MSE(\boldsymbol{\theta}) + \alpha\frac{1}{2}\sum_{i=1}^n\theta_i^2 = MSE(\boldsymbol{\theta}) + \frac{\alpha}{2}||\boldsymbol{w}||_2^2
$$

Computing the gradient allows us to optimize Ridge Regression with **Gradient Descent**:

$$
\nabla_{\boldsymbol{\theta}}\mathcal{J}(\boldsymbol{\theta}) = \nabla_{\boldsymbol{\theta}}MSE(\boldsymbol{\theta}) + \alpha \boldsymbol{w}
$$

Ridge Regression also admits a **closed-form solution**:

$$
\hat{\boldsymbol{\theta}} = (\boldsymbol{X}^T\boldsymbol{X}+\alpha\boldsymbol{A})^{-1}\boldsymbol{X}^T\boldsymbol{y}\tag{2.1}
$$

where $\boldsymbol{A} = \left[\begin{matrix}
0&0&\cdots&0\\
0&1&\cdots&0\\
\vdots&\vdots&\ddots&\vdots\\
0&0&\cdots&1
\end{matrix}\right]$ is the $(n+1)\times (n+1)$ identity matrix with a $0$ in the top-left cell.

#### Lasso Regression

The cost function of Lasso Regression is
$$
\mathcal{J}(\boldsymbol{\theta}) = MSE(\boldsymbol{\theta}) + \alpha\sum_{i=1}^n|\theta_i| = MSE(\boldsymbol{\theta}) + \alpha ||\boldsymbol{w}||_1
$$

> Difference between Lasso and Ridge Regression: Because the $l_1$ norm penalizes small weights more strongly than the $l_2$ norm, Lasso Regression tends to completely eliminate the weights of the least important features (i.e., set them to zero).

Although the absolute value function $|w|$ is not classically differentiable at $0$, we can define its derivative via generalized derivatives: in the sense of generalized functions (distributions), $|x|' = \text{sign}(x)$, where $\text{sign}(x) = \begin{cases} -1,&\quad x < 0,\\ 0,&\quad x = 0,\\ 1,&\quad x > 0.\end{cases}$

{% spoiler "Deriving the Generalized Derivative of |x|" %}
Let $f(x) = |x| = \begin{cases}-x,&\quad x < 0,\\ x,&\quad x > 0.\end{cases}$. For any test function $\varphi\in \mathcal{D}(\R)$, we have

$$
\begin{aligned}
\langle f',\varphi\rangle =&\ -\langle f,\varphi'\rangle = -\int_{\R}f\varphi'\,\textrm{d} x = -\int_0^\infty x\varphi'\,\textrm{d}x+\int_{-\infty}^0 x\varphi'\,\textrm{d}x\\
=&\ \int_0^\infty\varphi\,\textrm{d}x - \int_{-\infty}^0\varphi\,\textrm{d}x = \langle H(x)-H(-x),\varphi\rangle = \langle \text{sign}(x),\varphi\rangle
\end{aligned}
$$

Therefore, in the sense of generalized functions, $|x|' = \text{sign}(x)$.
{% endspoiler %}

Hence, the gradient of Lasso Regression is:

$$
\nabla_{\boldsymbol{\theta}}\mathcal{J}(\boldsymbol{\theta}) = \nabla_{\boldsymbol{\theta}}MSE(\boldsymbol{\theta}) + \alpha\left[\begin{matrix}0\\\text{sign}(\theta_1)\\\text{sign}(\theta_2)\\\vdots\\\text{sign}(\theta_n)\\\end{matrix}\right]
$$

Because the $\text{sign}$ function cannot be inverted algebraically, Lasso Regression has no closed-form solution.

> Note: Because the $\sign$ function appears in Lasso's gradient, the gradient norm remains relatively large even near the minimum, which can cause Gradient Descent to bounce around the optimum. Therefore, the learning rate $\eta$ should be gradually reduced to ensure convergence.

#### Elastic Net

The cost function of Elastic Net is

$$
\mathcal{J}(\boldsymbol{\theta}) = MSE(\boldsymbol{\theta}) + r\alpha||\boldsymbol{\theta}||_1 + \frac{1-r}{2}\alpha||\boldsymbol{\theta}||_2^2
$$

where $r$ is called the mix ratio.
- When $r=0$, Elastic Net is equivalent to Ridge Regression.
- When $r=1$, Elastic Net is equivalent to Lasso Regression.

#### Summary

It is almost always preferable to have at least a little bit of regularization, so plain Linear Regression should generally be avoided. Ridge Regression is a good default, while if you suspect that only a few features are actually useful, you should prefer Lasso or Elastic Net since they tend to shrink useless feature weights down to $0$.

In general, Elastic Net is preferred over Lasso because Lasso may behave erratically (or diverge) when the number of features exceeds the number of training instances or when several features are strongly correlated (causing the gradient norm to stay large).

### 3. Logistic Regression

Logistic Regression builds on a linear regression model by passing its output through the logistic function to convert the score into a probability, making it suitable for **binary classification**. We refer to instances labeled $1$ as the positive class and instances labeled $0$ as the negative class.

> In what follows, $\boldsymbol{x}$ denotes the augmented feature vector including the bias term.

Let $\sigma(\cdot)$ denote the logistic function, also known as the sigmoid (S-shaped) function, defined as
$$
logistic(t) = \sigma(t) = \frac{1}{1+e^{-t}}
$$

Denoting the linear model's output score by $t$, the estimated probability of the positive class $P(y=1|\boldsymbol{x},\boldsymbol{\theta})$ is
$$
\hat{p} = \sigma(t) = \sigma(\boldsymbol{\theta}^T\boldsymbol{x})
$$
The model's predicted class is
$$
\hat{y} = \begin{cases}0,&\quad \hat{p} < 0.5\text{ or }t < 0,\\ 1,&\quad \hat{p} \geqslant 0.5\text{ or } t \geqslant 0.\end{cases}
$$

> Why the linear score $t$ is called the logit: since $\sigma(t) = \hat{p}$, the inverse of $\sigma$ is precisely the **log-odds** (you can verify this by direct substitution):
> $$\sigma^{-1}(p) = logistic^{-1}(p) = logit(p) = \log\left(\frac{p}{1-p}\right) = t$$
> **Logit (log-odds)**: the logarithm of the ratio of the estimated probability of the positive class to that of the negative class.

The Logistic Regression cost function for a single training instance is defined as the negative log-likelihood of the estimated probability:

$$
\mathcal{J}(\boldsymbol{\theta}) = \begin{cases}-\log(\hat{p}),&\quad y=1,\\ -\log(1-\hat{p}),&\quad y=0.\end{cases}
$$

Across the entire training set, the Logistic Regression cost function is

$$
\mathcal{J}(\boldsymbol{\theta}) = -\frac{1}{m}\sum_{i=1}^m\left[y^{(i)}\log(\hat{p}^{(i)})+(1-y^{(i)})\log(1-\hat{p}^{(i)})\right]
$$

This cost function is derived via Maximum Log-Likelihood Estimation by treating the posterior probability estimate $\hat{y}$ as the probability of $y=1$, as shown below.

---

Since we use $\hat{p}$ as our posterior probability estimate—i.e., $P(y=1|\boldsymbol{x},\boldsymbol{\theta}) = \hat{p}$ and thus $P(y=1|\boldsymbol{x},\boldsymbol{\theta}) = 1-\hat{p}$—the log-likelihood over a training set of size $m$ is

$$
l(\boldsymbol{\theta}) = \sum_{i=1}^m\log P(y^{(i)}|\boldsymbol{x^{(i)}},\boldsymbol{\theta})\tag{3.1}
$$

Consider a single instance to analyze the log-likelihood function. Since $y\in\{0,1\}$, we have

$$
P(y|\boldsymbol{x},\boldsymbol{\theta}) = yP(y=1|\boldsymbol{x},\boldsymbol{\theta}) + (1-y)P(y=0|\boldsymbol{x},\boldsymbol{\theta}) = y\hat{p} + (1-y)(1-\hat{p})
$$

Substituting $y = \frac{e^{t}}{1+e^{t}}$ gives $P(y|\boldsymbol{x},\boldsymbol{\theta}) = \frac{y\cdot e^t + (1-y)}{1+e^t}$, so the log-likelihood becomes

$$
\begin{aligned}\tag{3.2}
\log P(y|\boldsymbol{x},\boldsymbol{\theta}) =&\ \log(y\cdot e^t + (1-y)) - \log(1+e^t)\\
\xlongequal{y\in\{0,1\}}&\ \textcolor{red}{yt - \log(1+e^t)}\\
=&\ y\log \hat{p} - y\log (1-\hat{p}) + \log(1-\hat{p})\\
=&\ \textcolor{green}{y\log\hat{p} + (1-y)\log (1-\hat{p})}
\end{aligned}
$$

Substituting this back into Equation $(3.1)$, negating it to turn maximization into minimization, and averaging over all instances yields the Logistic Regression cost function.

> In Equation $(3.2)$, the red expression is convenient for differentiating further with respect to $\boldsymbol{\theta}$, while the green expression is easier to remember.

---

We optimize the Logistic Regression cost function using Gradient Descent and show that the optimization problem is convex. Substituting $t = \boldsymbol{\theta}^T\boldsymbol{x}$ into the red expression in Equation $(3.2)$ gives

$$
\begin{aligned}
\frac{\partial}{\partial \boldsymbol{\theta}}P(y|\boldsymbol{x},\boldsymbol{\theta}) =&\ \frac{\partial}{\partial \theta}\left[y\boldsymbol{\theta}^T\boldsymbol{x}-\log(1+e^{\boldsymbol{\theta}^T\boldsymbol{x}})\right]\\
=&\ y\boldsymbol{x} - \frac{e^{\boldsymbol{\theta}^T\boldsymbol{x}}}{1+e^{\boldsymbol{\theta}^T\boldsymbol{x}}}\boldsymbol{x}\\
=&\ (y-\hat{p})\boldsymbol{x}
\end{aligned}
$$

Therefore, the gradient of the Logistic Regression cost function with respect to $\boldsymbol{\theta}$ is

$$
\frac{\partial \mathcal{J}(\boldsymbol{\theta})}{\partial \boldsymbol{\theta}} = \frac{1}{m}\sum_{i=1}^m(\hat{p}^{(i)}-y^{(i)})\boldsymbol{x^{(i)}}\tag{3.3}
$$

> Notice that the gradient of the Logistic Regression cost function with respect to $\boldsymbol{\theta}$ has essentially the same form as the MSE gradient $(1.2)$ in Linear Regression.

---

Next, we prove that Logistic Regression is a convex optimization problem (i.e., the cost function is convex with respect to $\boldsymbol{\theta}$) by showing that the second-order partial derivative of $\mathcal{J}(\boldsymbol{\theta})$ is non-negative:

$$
\begin{aligned}
-\frac{\partial^2}{\partial\boldsymbol{\theta}\partial\boldsymbol{\theta}^T}\log P(y|\boldsymbol{x},\boldsymbol{\theta}) =&\ -\frac{\partial}{\partial \theta^T}\left[y\boldsymbol{x}-\frac{\boldsymbol{x}}{1+e^{-\boldsymbol{\theta}^T\boldsymbol{x}}}\right]\\
=&\ \frac{e^{-\boldsymbol{\theta}^T\boldsymbol{x}}}{(1+e^{-\boldsymbol{\theta}^T\boldsymbol{x}})^2}\boldsymbol{x}\boldsymbol{x}^T\\
=&\ \hat{p}(1-\hat{p})\boldsymbol{x}\boldsymbol{x}^T\geqslant 0
\end{aligned}
$$

### 4. Softmax Regression

We generalize Logistic Regression to multiclass classification with $K$ classes in total.

In multiclass classification, if we encode labels using integer indices such as $0,1,2,...,K-1$, the model would assume that classes with numerically closer labels are more similar, which is generally untrue (similarity depends on the features). Therefore, multiclass labels are typically represented using one-hot vectors.

**One-hot encoding**: specifically, if an instance belongs to class $k$ (with $0$-based indexing), its corresponding one-hot vector is

$$
\boldsymbol{y} = (\underbrace{0,\cdots,0}_{k\text{ zeros}},1,\underbrace{0,\cdots, 0}_{K-k-1\text{ zeros}})^T
$$

> As before, $\boldsymbol{x}$ below denotes the augmented feature vector with the bias term included.

We still use a linear model to compute class scores, except now we must predict $k$ scores and therefore maintain $k$ parameter vectors, which can be stacked into a parameter matrix $\Theta = (\boldsymbol{\theta}^{(1)},\boldsymbol{\theta}^{(2)},\cdots,\boldsymbol{\theta}^{(K)})^T\in \R^{K\times (n+1)}$. The predicted score for class $k$ is

$$
t_k(\boldsymbol{x}) = (\boldsymbol{\theta}^{(k)})^T\boldsymbol{x} = [\Theta\boldsymbol{x}]_k
$$

> Here $[\Theta\boldsymbol{x}]_k$ denotes computing $\Theta\boldsymbol{x}$ and then taking its $k$-th entry.

Once the score for every class is computed, the Softmax function maps the score vector (in $\R^{K}$) to the estimated probability $\hat{p}_k$ of belonging to class $k$:

$$
\hat{p}_k = \sigma(t(\boldsymbol{x}))_k = \frac{\exp(t_k(\boldsymbol{x}))}{\sum_{j=1}^K\exp(t_j(\boldsymbol{x}))}
$$

> The logistic function is equivalent to a special case of the softmax function (if we set the softmax score vector to $(t, 0)^T$, where $t$ is the Logistic Regression score, then softmax reduces directly to the logistic function). Hence, Softmax Regression is the multiclass generalization of Logistic Regression, and its cost function and parameter gradients share the same form as those of Logistic Regression.
> Accordingly, both the softmax and logistic functions are denoted by $\sigma$: acting on a scalar it is the logistic function, and acting on a vector it is the softmax function.

We output the class with the highest estimated probability as the prediction:

$$
\hat{y} = \argmax_{k}\sigma(t(\boldsymbol{x}))_k = \argmax_{k}t_k(\boldsymbol{x}) = \argmax_{k}((\boldsymbol{\theta}^{(k)})^T\boldsymbol{x})
$$

The cost function of Softmax Regression is the cross-entropy loss:

$$
\mathcal{J}(\Theta) = -\frac{1}{m}\sum_{i=1}^m\sum_{k=1}^Ky_k^{(i)}log(\hat{p}_k^{(i)}) = -\frac{1}{m}\sum_{i=1}^m\log(\hat{p}_{k_i}^{(i)})
$$

where $k_i$ denotes the true class of the $i$-th instance—that is, the one-hot label $y^{(i)}$ has $1$ at entry $k_i$ and $0$ everywhere else. Substituting this one-hot structure directly yields the second equality.

---

To optimize the Softmax cost function with Gradient Descent and show that the problem is convex, we again examine a single instance first. Let the cross-entropy loss be $\mathcal{L}(\Theta) = \sum_{i=1}^K\boldsymbol{y}_i\log \hat{p}_k$. To keep the derivation clean, first assume feature dimension $n=1$ and write $\theta_k$ for $\boldsymbol{\theta}^{(k)}$; then


$$
\begin{aligned}
\frac{\partial \mathcal{L}(\Theta)}{\partial\theta_k} =&\ \frac{\partial}{\partial \theta_k}\sum_{i=1}^Ky_i\log\frac{e^{\theta_kx}}{\sum_{j=1}^Ke^{\theta_jx}}\\
=&\ y_k\frac{\textcolor{red}{\sum_{j=1}^Ke^{\theta_jx}}}{\textcolor{green}{e^{\theta_kx}}}\frac{\textcolor{green}{e^{\theta_kx}}\sum_{j=1}^Ke^{\theta_jx}-e^{\textcolor{green}{2}\theta_kx}}{\left(\sum_{j=1}^Ke^{\theta_jx}\right)^\textcolor{red}{2}}x + \sum_{i\neq k}y_i\frac{\textcolor{red}{\sum_{j=1}^Ke^{\theta_jx}}}{\textcolor{green}{e^{\theta_ix}}}\frac{-\textcolor{green}{e^{\theta_ix}}e^{\theta_kx}}{\left(\sum_{j=1}^Ke^{\theta_jx}\right)^\textcolor{red}{2}}x\\
=&\ y_kx - y_k\frac{e^{\theta_kx}}{\sum_{j=1}^Ke^{\theta_jx}}x - \sum_{i\neq k}y_i\frac{e^{\theta_kx}}{\sum_{j=1}^Ke^{\theta_jx}} x\\
\xlongequal{\sum_{i=1}^Ky_i=1}&\ y_kx - \frac{e^{\theta_kx}}{\sum_{j=1}^Ke^{\theta_jx}} x = (y_k - \hat{p}_k)x
\end{aligned}
$$

For a general feature dimension $n$, the gradient with respect to the parameter vector follows analogously (simply replacing scalar $x$ with the vector $\boldsymbol{x}$):

$$
\nabla_{\boldsymbol{\theta}^{(k)}}\mathcal{L}(\Theta) = (y_k-\hat{p}_k)\boldsymbol{x}
$$

> Tip: It helps to work out the simple cases $n=1, K=2,3$ first, and then generalize the expression by analogy.

Thus, the gradient of the Softmax cost function with respect to each class parameter vector is

$$
\nabla_{\boldsymbol{\theta}^{(k)}}\mathcal{J}(\Theta) = \frac{1}{m}\sum_{i=1}^m(\hat{p}_k^{(i)} - y_k^{(i)})\boldsymbol{x}^{(i)}
$$

> Notice that the gradient of the Softmax cost function with respect to $\boldsymbol{\theta}$ is identical in form to that of Logistic Regression $(3.3)$, and essentially the same as that of Linear Regression $(1.2)$.

---

Taking the second derivative of $\mathcal{L}(\Theta)$ with respect to $\boldsymbol{\theta}$ proves that Softmax Regression is also a convex optimization problem:

$$
\begin{aligned}
-\frac{\partial \mathcal{L}(\Theta)}{\partial\boldsymbol{\theta}^{(k)}\partial\boldsymbol{\theta}^{(k)^T}} =&\ \frac{e^{\boldsymbol{\theta}^{(k)^T}\boldsymbol{x}}\left(\sum_{j=1}^ke^{\boldsymbol{\theta}^{(j)^T}\boldsymbol{x}}\right)-e^{2\boldsymbol{\theta}^{(k)^T}\boldsymbol{x}}}{\left(\sum_{j=1}^ke^{\boldsymbol{\theta}^{(j)^T}\boldsymbol{x}}\right)^2}\boldsymbol{x}\boldsymbol{x}^T\\
=&\ (\hat{p}-\hat{p}^2)\boldsymbol{x}\boldsymbol{x}^T\\
=&\ \hat{p}(1-\hat{p})\boldsymbol{x}\boldsymbol{x}^T \geqslant 0
\end{aligned}
$$

## Code Implementation

The original English code is based on [GitHub - handson-ml2/04_training_linear_models.ipynb](https://github.com/ageron/handson-ml2/blob/master/04_training_linear_models.ipynb). The code below is my re-implemented Jupyter Notebook, available at [GitHub - 4.linear_models.ipynb](https://github.com/wty-yy/ml-scikit-keras-tf2/blob/main/4.linear_models.ipynb). Because I customized my Jupyter theme, the generated plots use a dark theme; see my [blog post](https://wty-yy.github.io/posts/18857-en/#jupyter-notebook) for how to configure Jupyter.

```python
# Python version: 3.9.12
import numpy as np
import matplotlib as mpl
import matplotlib.pyplot as plt
from pathlib import Path

IMAGES_PATH = Path("./figure/linear_models")  # 设置图像保存路径
IMAGES_PATH.mkdir(parents=True, exist_ok=True)  # 创建文件夹

def save_fig(fname, tight_layout=True, fig_extension='png', resolution=300):
    path = IMAGES_PATH.joinpath(fname + '.' + fig_extension)
    print(f"Save figure in '{path}'")
    if tight_layout:
        plt.tight_layout()
    plt.savefig(path, format=fig_extension, dpi=resolution)
```

### 1. Linear Regression

#### Closed-Form Solution via the Normal Equation

After constructing the augmented feature matrix $X$ with the bias term, compute the optimal parameter vector via the closed-form equation: $\hat{\boldsymbol{\theta}} = (\boldsymbol{X}^T\boldsymbol{X})^{-1}\boldsymbol{X}^T\boldsymbol{y}$.

- `np.ones((n, m))` creates an all-ones matrix of shape `(n, m)`.
- `np.c_[a, b]` concatenates matrices `a` and `b` side by side along columns.
- `np.linalg.inv()` computes the matrix inverse.


```python
np.random.seed(42)
X = 2 * np.random.rand(100, 1)  # 在[0,2)之间均匀生成100个样本
np.random.seed(42)
y = 2 + 4 * X + np.random.randn(100, 1)  # 在线性函数2+4x的基础上加入高斯噪声

plt.plot(X, y, 'b.')
plt.xlabel("$x_1$")
plt.ylabel("$y$", rotation=0)
plt.axis([0, 2, 0, 12])
save_fig("generated_linear_data")
plt.show()
```


![generated linear data](https://s1.ax1x.com/2023/01/10/pSmBWwV.png)

```python
X_b = np.c_[np.ones((100, 1)), X]  # 对每个样本加入偏置项, x0=1
theta_best = np.linalg.inv(X_b.T @ X_b) @ X_b.T @ y
print(theta_best)  # [[2.21509616] [3.77011339]] 与创建数据所用的 2+4x 比较接近
```

```python
X_line = np.array([[0], [2]])
X_line_b = np.c_[np.ones((2, 1)), X_line]
y_predict = X_line_b @ theta_best

plt.plot(X_line, y_predict, 'r-', lw=2, label='预测值')
plt.plot(X, y, 'b.')
plt.axis([0, 2, 0, 12])
plt.xlabel("$x_1$")
plt.ylabel("$y$", rotation=0)
plt.legend()
save_fig("linear_model_predictions")
plt.show()
```


![linear model predictions](https://s1.ax1x.com/2023/01/10/pSmBTSJ.png)


Alternatively, use `sklearn.linear_model.LinearRegression` in `sklearn`, which uses SVD to compute the pseudoinverse of $\boldsymbol{X}^T\boldsymbol{X}$.

Access `intercept_` for the intercept (bias term) and `coef_` for the feature weights.

Under the hood, `sklearn.linear_model.LinearRegression` is based on the least-squares function `np.linalg.lstsq()`; you can also compute the pseudoinverse directly with `np.linalg.pinv()`.


```python
from sklearn.linear_model import LinearRegression

line_reg = LinearRegression()
line_reg.fit(X, y)
print(line_reg.intercept_, line_reg.coef_)  # [2.21509616] [[3.77011339]]
theta_best_svd, residuals, rank, s = np.linalg.lstsq(X_b, y)
print(theta_best_svd)  # [[2.21509616] [3.77011339]]
print(np.linalg.pinv(X_b) @ y)  # [[2.21509616] [3.77011339]]
```


#### Gradient Descent

$$
\nabla_{\theta_j}MSE(\boldsymbol{\theta}) = \frac{2}{m}\sum_{i=1}^m(\hat{y}^{(i)}-y^{(i)})x_{j}^{(i)} = \frac{2}{m}\boldsymbol{X}^T(\hat{\boldsymbol{y}}-\boldsymbol{y})
$$

##### Batch Gradient Descent (BGD)


```python
eta = 0.1  # 学习率
n_iterations = 1000  # 迭代次数
m = 100  # 训练集大小

np.random.seed(42)
theta = np.random.rand(2, 1)  # 随机初始化

for iteration in range(n_iterations):
    gradients = 2/m * X_b.T @ (X_b @ theta - y)
    theta = theta - eta * gradients
print(theta)  # [[2.21509616] [3.77011339]] 与闭解相同
```

```python
theta_path_bgd = []  # 存储BGD的theta变化
def plot_gradient_descent(theta, eta, theta_path=None):
    plt.plot(X, y, 'b.')
    for iteration in range(n_iterations):
        if theta_path is not None:
            theta_path.append(theta)
        if iteration < 10:
            y_line_predict = X_line_b @ theta
            linestyle = 'r--' if iteration == 0 else 'b-'
            label = '初始状态' if iteration == 0 else None
            plt.plot(X_line, y_line_predict, linestyle, label=label)
        gradients = 2/m * X_b.T @ (X_b @ theta - y)
        theta = theta - eta * gradients
    plt.xlabel("$x_1$")
    plt.axis([0, 2, 0, 12])
    plt.title(f"$\eta={eta}$")

np.random.seed(42)
theta = np.random.rand(2, 1)
plt.figure(figsize=(12, 4))
plt.subplot(131); plot_gradient_descent(theta, eta=0.01); plt.legend()
plt.ylabel("y", rotation=0)
plt.subplot(132); plot_gradient_descent(theta, eta=0.1, theta_path=theta_path_bgd)
plt.subplot(133); plot_gradient_descent(theta, eta=0.5)
save_fig("bgd")
plt.show()  # 可以看出不同的学习率的曲线收敛速度不同，当学习率太大会导致算法发散
```


![bgd](https://s1.ax1x.com/2023/01/10/pSmBvFO.png)


##### Stochastic Gradient Descent (SGD)

Computing the gradient and updating parameters using a single instance at each step requires gradually reducing the learning rate as the iteration $t$ increases, using the following learning schedule:
$$
\eta(t) = \frac{t_0}{t_1+t}
$$
You can conveniently achieve the same effect with [`sklearn.linear_model.SGDRegressor`](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.SGDRegressor.html), where the learning rate decay strategy is controlled by `learning_rate`. Since no regularization is used here, we set `penalty=None`.


```python
theta_path_sgd = []
n_epoch = 10
np.random.seed(42)
theta = np.random.rand(2, 1)
t0, t1 = 5, 50
def learning_schedule(t):
    return t0 / (t1 + t)

for epoch in range(n_epoch):
    for i in range(m):
        theta_path_sgd.append(theta)
        if epoch == 0 and i < 10:
            y_line_predict = X_line_b @ theta
            linestyle = 'r--' if i == 0 else 'b-'
            label = '初始状态' if i == 0 else None
            plt.plot(X_line, y_line_predict, linestyle, label=label)
        random_index = np.random.randint(m)
        xi = X_b[random_index:random_index+1]
        yi = y[random_index:random_index+1]
        gradients = 2 * xi.T @ (xi @ theta - yi)
        eta = learning_schedule(epoch * m + i)
        theta = theta - eta * gradients
print("参数:", theta.reshape(-1))  # [2.19377016 3.87214289]

plt.plot(X, y, "b.")
plt.xlabel("$x_1$")
plt.ylabel("$y$", rotation=0)
plt.axis([0, 2, 0, 12])
plt.legend()
save_fig("sgd")
plt.show()
```


![sgd](https://s1.ax1x.com/2023/01/10/pSmBXTK.png)

```python
from sklearn.linear_model import SGDRegressor

sgd_reg = SGDRegressor(max_iter=1000, penalty=None, eta0=0.1, random_state=42)
sgd_reg.fit(X, y)
print(sgd_reg.intercept_, sgd_reg.coef_)  # [2.26548882] [3.80567955]
```


##### Mini-Batch Gradient Descent (Mini-BGD)


```python
theta_path_mbgd = []
n_epoch = 200
batch_size = 20
np.random.seed(42)
theta = np.random.rand(2, 1)
t0, t1 = 200, 1000
def learning_schedule(t):
    return t0 / (t1 + t)

for epoch in range(n_epoch):
    shuffled_indices = np.random.permutation(m)
    X_b_shuffled = X_b[shuffled_indices]
    y_shuffled = y[shuffled_indices]
    for i in range(0, m, batch_size):
        theta_path_mbgd.append(theta)
        xi = X_b[i:i+batch_size+1]
        yi = y[i:i+batch_size+1]
        gradients = 2/batch_size * xi.T @ (xi @ theta - yi)
        eta = learning_schedule(epoch * (m // batch_size) + i)
        theta = theta - eta * gradients
print("参数:", theta.reshape(-1))  # [2.21497588 3.89786208]
```

```python
theta_path_bgd = np.array(theta_path_bgd)
theta_path_sgd = np.array(theta_path_sgd)
theta_path_mbgd = np.array(theta_path_mbgd)
```


```python
plt.figure(figsize=(8, 5))
plt.plot(theta_path_sgd[:, 0], theta_path_bgd[:, 1], 'r-s', markersize='6', lw=1, label="SGD")
plt.plot(theta_path_mbgd[:, 0], theta_path_bgd[:, 1], 'g-*', lw=2, label="Mini-BGD")
plt.plot(theta_path_bgd[:, 0], theta_path_bgd[:, 1], 'b-o', markersize='8',lw=3, label="BGD")
# plt.axis([1.5, 3.2, 2.4, 3.9])
plt.legend()
plt.xlabel(r"$\theta_0$")
plt.ylabel(r"$\theta_1$", rotation=0)
save_fig("gradient_descent_paths")
plt.show()  # 从下图可以看出BGD的方差是最小的最稳定，而SGD最不稳定
```


![gradient descent paths](https://s1.ax1x.com/2023/01/10/pSmB4FU.png)


### 2. Polynomial Regression


```python
m = 100
np.random.seed(42)
X = 4 * np.random.rand(m, 1) - 2
np.random.seed(42)
y = 8 + 2* X - X**2 + np.random.randn(m, 1)
```


```python
plt.plot(X, y, 'b.')
plt.xlabel("$x_1$")
plt.ylabel("$y$", rotation=0)
plt.axis([-2, 2, 0, 11])
save_fig("generated_quadratic_data")
plt.show()
```

![generated quadratic data](https://s1.ax1x.com/2023/01/10/pSmBRe0.png)

Use `sklearn.preprocessing.PolynomialFeatures(degree, include_bias=False)` to generate all polynomial feature combinations up to maximum degree `degree`. Setting `include_bias=False` omits the bias column since `LinearRegression` fits an intercept by default.


```python
from sklearn.preprocessing import PolynomialFeatures
poly_features = PolynomialFeatures(degree=2, include_bias=False)
X_poly = poly_features.fit_transform(X)
print(f"{X[0]} -> {X_poly[0]}")  # [-0.50183952] -> [-0.50183952  0.25184291]
lin_reg = LinearRegression()
lin_reg.fit(X_poly, y)
print(lin_reg.intercept_, lin_reg.coef_)  # [7.96332948] [[ 2.09663123 -1.03929909]] 与真实值 8 2 -1 相差很小
```

```python
X_new = np.linspace(-2, 2, 100).reshape(100, 1)  # 在[-2,2]上等距取100个点
X_new_poly = poly_features.transform(X_new)
y_new = lin_reg.predict(X_new_poly)
plt.plot(X, y, 'b.')
plt.plot(X_new, y_new, 'r-', lw=2, label="预测值")
plt.xlabel("$x_1$")
plt.ylabel("$y$", rotation=0)
plt.axis([-2, 2, 0, 11])
plt.legend()
save_fig("quadratic_predictions")
plt.show()
```

![quadratic predictions](https://s1.ax1x.com/2023/01/10/pSmBbO1.png)

Use `sklearn.preprocessing.StandardScaler` for standardization and `sklearn.pipeline.Pipeline` to chain data preprocessing and model training into a single pipeline.


```python
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

for style, linewidth, degree in (('g-', 1, 300), ('b--', 2, 2), ('r-', 2, 1)):
    polynomial_pipeline = Pipeline([
        ("poly_features", PolynomialFeatures(degree=degree, include_bias=False)),
        ("std_scaler", StandardScaler()),
        ("lin_reg", LinearRegression())
    ])
    polynomial_pipeline.fit(X, y)
    y_new = polynomial_pipeline.predict(X_new)
    plt.plot(X_new, y_new, style, lw=linewidth, label=str(degree))
    
plt.plot(X, y, 'b.')
plt.legend(loc="upper left")
plt.xlabel("$x_1$")
plt.ylabel("$y$", rotation=0)
plt.axis([-2, 2, 0, 11])
save_fig("high_degree_polynoimals")
plt.show()
```

![high degree polynomials](https://s1.ax1x.com/2023/01/10/pSmBfoT.png)

### Regularized Linear Models

#### Ridge Regression

Use `sklearn.linear_model.Ridge(alpha)` to perform Ridge Regression with an $l_2$ penalty, where `alpha` is the regularization strength.


```python
m = 20
np.random.seed(42)
X = 3 * np.random.rand(m, 1)
np.random.seed(42)
y = 1 + 0.5 * X + np.random.randn(m, 1) / 1.5
X_new = np.linspace(0, 3, 100).reshape(100, 1)
```


```python
from sklearn.linear_model import Ridge

def plot_model_curve(model_class, polynomial, alphas, **model_kargs):
    for alpha, style in zip(alphas, ('b-', 'g--', 'r:')):
        model = model_class(alpha, **model_kargs) if alpha > 0 else LinearRegression()
        if polynomial:
            model = Pipeline([
                ("poly_features", PolynomialFeatures(degree=10, include_bias=False)),
                ("std_scaler", StandardScaler()),
                ("regular_reg", model)
            ])
        model.fit(X, y)
        y_new = model.predict(X_new)
        linewidth = 2 if alpha == 0 else 3
        plt.plot(X_new, y_new, style, lw=linewidth, label=f"$\\alpha={alpha}$")
    plt.plot(X, y, 'b.')
    plt.legend(loc="lower right")
    plt.xlabel("$x_1$")
    plt.axis([0, 3, 0, 3])
plt.figure(figsize=(10, 4))
plt.subplot(121)
plot_model_curve(Ridge, polynomial=False, alphas=(0, 10, 100), random_state=42)
plt.ylabel("$y$", rotation=0)
plt.subplot(122)
plot_model_curve(Ridge, polynomial=True, alphas=(0, 1e-5, 1), random_state=42)
save_fig("ridge_regression")
plt.show()  # 从下图中可以看出，正则项越大，曲线斜率越小，更加平缓
```

![ridge regression](https://s1.ax1x.com/2023/01/10/pSmBOw6.png)

#### Lasso Regression

Use `sklearn.linear_model.Lasso` to perform Lasso Regression with an $l_1$ penalty; its usage mirrors `Ridge`.


```python
from sklearn.linear_model import Lasso

plt.figure(figsize=(10, 4))
plt.subplot(121)
plot_model_curve(Lasso, polynomial=False, alphas=(0, 0.3, 1), random_state=42)
plt.ylabel("$y$", rotation=0)
plt.subplot(122)
plot_model_curve(Lasso, polynomial=True, alphas=(0, 1e-5, 1), random_state=42)
save_fig("lasso_regression")
plt.show()  # 与岭回归进行对比，可以发现相同的正则系数下，Lasso回归的曲线更加平缓，对参数抑制更强
# 而且alpha不能太大，否则模型参数全部抑制为0了
```

![lasso regression](https://s1.ax1x.com/2023/01/10/pSmBIW4.png)

#### Elastic Net

Use `sklearn.linear_model.ElasticNet(l1_ratio)` to perform Elastic Net regression, where `l1_ratio` specifies the weight assigned to the $l_1$ norm. The regularization term takes the form:
$$
\alpha \left(l_{1_{ratio}} ||w||_1 + \frac{1}{2} (1 - l_{1_{ratio}})||w||^2_2\right)
$$


```python
from sklearn.linear_model import ElasticNet

plt.figure(figsize=(10, 4))
plt.subplot(121)
plot_model_curve(ElasticNet, polynomial=False, alphas=(0, 0.3, 1), l1_ratio=0.2, random_state=42)
plt.ylabel("$y$", rotation=0)
plt.subplot(122)
plot_model_curve(ElasticNet, polynomial=True, alphas=(0, 1e-5, 1), l1_ratio=0.2, random_state=42)
save_fig("elasticnet_regression")
plt.show()  # 而弹性网络则是对上述两者的综合
```

![elasticnet regression](https://s1.ax1x.com/2023/01/10/pSmB5YF.png)


```python
theta1_a, theta1_b, theta2_a, theta2_b = -1, 3, -1.5, 1.5  # 设定参数的取值范围
theta1_linspace = np.linspace(theta1_a, theta1_b, 500)  # 获取theta1的均匀插值点
theta2_linspace = np.linspace(theta2_a, theta2_b, 500)  # 获取theta2的均匀插值点
theta1, theta2 = np.meshgrid(theta1_linspace, theta2_linspace)  # 网格化对应(theta1, theta2)，得到参数向量
Theta = np.c_[theta1.ravel(), theta2.ravel()]  # 构造参数矩阵Theta

X = np.array([[1, -1], [1, 0.5], [1, 1]])  # 构造训练样本特征
y = 2 * X[:, :1] + 1 * X[:, 1:]  # 以函数y=2+x生成对应标签
m = len(X)  # 训练集大小

# 求解每个(theta1,theta2)对应的不带正则项的成本函数值
J = (1/m * np.sum((X @ Theta.T - y) ** 2, axis=0)).reshape(theta1.shape)

N1 = np.linalg.norm(Theta, ord=1, axis=1).reshape(theta1.shape)  # 求解每个(theta1,theta2)对应的l1范数
N2 = np.linalg.norm(Theta, ord=2, axis=1).reshape(theta1.shape)  # 求解每个(theta1,theta2)对应的l2范数

theta_min_index = np.unravel_index(np.argmin(J), J.shape)  # 求最小值对应的下标
theta1_min, theta2_min = theta1[theta_min_index], theta2[theta_min_index]  # 最优参数[1.998, 0.502]
theta_init = np.array([[0], [-1]])  # 初始参数向量
```


```python
# 使用批量梯度下降BGD，并用list返回参数变化，l1，l2分别表示l1和l2正则化系数，core=0表示最小化参数范数(原点处最小)
def bgd_path(theta, X, y, l1, l2, core=1, eta=0.05, n_iterations=200):
    theta_path = [theta]  # 先存储theta初始值
    for i in range(n_iterations):
        gradients = core * 2/m * X.T @ (X @ theta - y) + l1 * np.sign(theta) + l2 * theta
        theta = theta - eta * gradients
        theta_path.append(theta)
    return np.array(theta_path)

fig, axes = plt.subplots(2, 2, sharex=True, sharey=True, figsize=(10, 8))  # 构造2x2的画板，共享x,y轴
for i, N, l1, l2, title in ((0, N1, 2, 0, "Lasso"), (1, N2, 0, 2, "Ridge")):  # 按行绘制图像，分别绘制l1范数和l2范数对应轨迹
    JR = J + l1 * N1 + l2 * 0.5 * N2**2  # 计算带有正则项的成本函数
    
    theta_regular_index = np.unravel_index(np.argmin(JR), JR.shape)  # 求出在正则化之后最小值对应下标
    theta1_regular_min, theta2_regular_min = theta1[theta_regular_index], theta2[theta_regular_index]
    
    levelsJ = (np.exp(np.linspace(0, 1, 20)) - 1) * (np.max(J) - np.min(J)) + np.min(J) # 构造J的等高线，使用指数分布采样
    levelsJR = (np.exp(np.linspace(0, 1, 20)) - 1) * (np.max(JR) - np.min(JR)) + np.min(JR) # 构造JR的等高线，使用指数分布采样
    levelsN = np.linspace(0, np.max(N), 10)  # 构造参数范数的等高线，均匀采样

    path_J = bgd_path(theta_init, X, y, l1=0, l2=0)  # 不使用正则化项
    path_JR = bgd_path(theta_init, X, y, l1, l2)  # 使用对应正则化项
    path_N = bgd_path(np.array([[2], [1]]), X, y, l1/6, l2, core=0)  # 从(2,0.5)开始，最小化范数
    
    ax = axes[i, 0]
    ax.axhline(y=0, color='k')  # 绘制y轴
    ax.axvline(x=0, color='k')  # 绘制x轴
    ax.contourf(theta1, theta2, N/2., levels=levelsN)
    ax.plot(path_N[:, 0], path_N[:, 1], 'y--')
    ax.plot(0, 0, 'rs', label='最优点')
    ax.plot([2], [1], "gs", label='起始点')
    ax.set_title(f"$\\ell_{i+1}$")
    ax.axis([theta1_a, theta1_b, theta2_a, theta2_b])
    if i == 1:
        ax.set_xlabel(r"$\theta_1$")
    ax.set_ylabel(r"$\theta_2$", rotation=0)
    ax.legend()
    
    ax = axes[i, 1]
    ax.axhline(y=0, color='k')  # 绘制y轴
    ax.axvline(x=0, color='k')  # 绘制x轴
    ax.contourf(theta1, theta2, JR, levels=levelsJR, alpha=0.8)
    ax.plot(path_JR[:, 0], path_JR[:, 1], 'y-o')
    ax.plot(theta1_regular_min, theta2_regular_min, 'ro', label=f'$\\ell_{i+1}$最优点')
    ax.plot(theta_init[0], theta_init[1], "go", label='起始点')
    ax.set_title(title)
    ax.axis([theta1_a, theta1_b, theta2_a, theta2_b])
    if i == 1:
        ax.set_xlabel(r"$\theta_1$")
    ax.plot(theta1_min, theta2_min, 'bo', label='原问题最优点')
    ax.legend()
save_fig("lasso_vs_ridge")
plt.show()  # 从下图中可以看出Lasso回归中theta2几乎为0
# 由于原始最优解theta2<theta1，所以x1相对x0权重较低，Lasso回归中直接将其置为0
```

![lasso vs ridge](https://s1.ax1x.com/2023/01/10/pSmRaeH.png)

```python
plt.axhline(y=0, color='k')  # 绘制y轴
plt.axvline(x=0, color='k')  # 绘制x轴
plt.contourf(theta1, theta2, J, levels=levelsJ, alpha=0.8)
plt.plot(path_J[:, 0], path_J[:, 1], 'y-o')
plt.plot(theta1_min, theta2_min, 'bo', label='原问题最优点')
plt.plot(theta_init[0], theta_init[1], "go", label='起始点')
plt.title("BGD无正则化")
plt.axis([theta1_a, theta1_b, theta2_a, theta2_b])
plt.xlabel(r"$\theta_1$")
plt.ylabel(r"$\theta_2$", rotation=0)
plt.legend()
save_fig("BGD_without_regular")
plt.show()
```

![BGD without regularization](https://s1.ax1x.com/2023/01/10/pSmBzfe.png)

### 3. Logistic Regression

We use the classic Iris dataset, which contains 150 iris flowers belonging to three species (*Iris setosa*, *Iris versicolor*, and *Iris virginica*), with 4 features in total: sepal length, sepal width, petal length, and petal width.

First, we predict whether a flower is *Iris virginica* using only the petal width feature; next, we use both petal width and petal length, plotting the decision boundaries and data points for each case.

Use `sklearn.linear_model.LogisticRegression(C)` to fit a Logistic Regression model. By default, it applies an $l_2$ penalty with regularization strength $1/C$; to effectively disable regularization, set $C$ to a very large value.


```python
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression

iris = load_iris()
print(iris.DESCR)  # 查看该数据集的相关信息
print(iris.keys())  # 通过关键词索引可以获取数据集中的信息
X = iris['data'][:, 3:]  # 花瓣宽度
y = (iris['target']==2).astype(np.int)  # 弗吉尼亚鸢尾
log_reg = LogisticRegression(random_state=42)
log_reg.fit(X, y)
```


```python
X_new = np.linspace(0, 3, 1000).reshape(-1, 1)
y_new_proba = log_reg.predict_proba(X_new)
decision_boundary = X_new[y_new_proba[:, 1] >= 0.5][0]  # 决策边界

plt.figure(figsize=(9, 4))
plt.plot(X[y==1], y[y==1], 'g^', label='弗吉尼亚鸢尾')
plt.plot([decision_boundary, decision_boundary], [-1, 2], 'w:', lw=2)
plt.plot(X_new, y_new_proba[:, 1], 'g-', label='弗吉尼亚鸢尾')
plt.plot(X[y==0], y[y==0], 'bs', label='非弗吉尼亚鸢尾')
plt.plot(X_new, y_new_proba[:, 0], 'b--', label='非弗吉尼亚鸢尾')
plt.text(decision_boundary, 0.15, '决策边界', fontsize=16, ha='center')
plt.arrow(decision_boundary, 0.1, -0.3, 0, head_width=0.05, head_length=0.08, width=0.01, fc='b', ec='b')
plt.arrow(decision_boundary, 0.9, 0.3, 0, head_width=0.05, head_length=0.08, width=0.01, fc='g', ec='g')
plt.xlabel("花瓣宽度(cm)")
plt.ylabel("概率")
plt.axis([0, 3, -0.03, 1.03])
plt.legend(loc='center left')
save_fig('logistic_regression')
plt.show()
```

![logistic regression](https://s1.ax1x.com/2023/01/10/pSmBHyR.png)

```python
X = iris['data'][:, (2,3)]  # 获取花瓣的长度和宽度
y = (iris['target'] == 2).astype(np.int)  # 判断是否为弗吉尼亚鸢尾

log_reg = LogisticRegression(C=1e10, random_state=42)  # 不使用正则化
log_reg.fit(X, y)

x0, x1 = np.meshgrid(  # 网格化
    np.linspace(2.9, 7, 500),
    np.linspace(0.8, 2.7, 200)
)
X_new = np.c_[x0.ravel(), x1.ravel()]  # 网格化数据集
y_new_proba = log_reg.predict_proba(X_new)  # 计算网格点概率

plt.figure(figsize=(10, 4))
plt.plot(X[y==1, 0], X[y==1, 1], 'g^', label='弗吉尼亚鸢尾')
plt.plot(X[y==0, 0], X[y==0, 1], 'bs', label='非弗吉尼亚鸢尾')
z = y_new_proba[:, 1].reshape(x0.shape)  # 每个网格点预测为真的概率
contour = plt.contour(x0, x1, z, cmap='autumn')  # 绘制等高线(等概率线)
plt.clabel(contour, inline=1)  # 在等高线上写对应概率
plt.axis([2.9, 7, 0.8, 2.7])
plt.xlabel("花瓣长度(cm)")
plt.ylabel("花瓣宽度(cm)")
plt.legend(loc='center left')
save_fig("logistic_regression_contour")
plt.show()
```

![logistic regression contour](https://s1.ax1x.com/2023/01/10/pSmBLex.png)

### 4. Softmax Regression

Softmax Regression also uses `sklearn.linear_model.LogisticRegression(multi_class='multinomial')`: simply setting `multi_class` to `multinomial` switches to Softmax Regression for multiclass classification (otherwise it may default to a One-versus-Rest (OvR) strategy).

Again, we select two features—petal length and petal width—to classify all three iris species, and plot the equal-probability contours for predicting *Iris versicolor*.


```python
X = iris['data'][:, (2,3)]  # 获取花瓣的长度和宽度
y = iris['target']

log_reg = LogisticRegression(multi_class='multinomial', C=10, random_state=42)
log_reg.fit(X, y)

x0, x1 = np.meshgrid(  # 网格化
    np.linspace(0, 8, 500),
    np.linspace(0, 3.5, 200)
)
X_new = np.c_[x0.ravel(), x1.ravel()]  # 网格化数据集
y_new_prob = log_reg.predict_proba(X_new)  # 计算网格点概率
y_new_pred = log_reg.predict(X_new)  # 计算网格点预测结果

plt.figure(figsize=(10, 4))
plt.plot(X[y==2, 0], X[y==2, 1], 'g^', markersize=8, label='弗吉尼亚鸢尾')
plt.plot(X[y==1, 0], X[y==1, 1], 'bs', markersize=8, label='变色鸢尾')
plt.plot(X[y==0, 0], X[y==0, 1], 'yo', markersize=8, label='山鸢尾')
z_prob = y_new_prob[:, 1].reshape(x0.shape)  # 获取预测为"变色鸢尾"的概率
z_cate = y_new_pred.reshape(x0.shape)  # 用于绘制区块颜色

custom_cmap = mpl.colors.ListedColormap(['#EF6C00', '#0D47A1', '#33691E'])  # 自定义cmap颜色谱
plt.contourf(x0, x1, z_cate, cmap=custom_cmap)

contour = plt.contour(x0, x1, z_prob, cmap='jet')
plt.clabel(contour, inline=1, fontsize=14)
plt.xlabel('花瓣长度(cm)')
plt.ylabel('花瓣宽度(cm)')
plt.legend()
plt.axis([0, 7, 0, 3.5])
save_fig("softmax_regression_contour")
plt.show()
```

![softmax regression contour](https://s1.ax1x.com/2023/01/10/pSmBxYD.png)
