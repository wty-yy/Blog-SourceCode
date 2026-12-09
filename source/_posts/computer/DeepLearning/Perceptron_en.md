---
title: Perceptron Learning Algorithm - Foundations of Neural Networks
hide: true
lang: en
math: true
abbrlink: 62139-en
date: 2022-04-03 19:50:48
index_img:
banner_img:
category:
 - Machine Learning
tags:
 - Neural Networks
---

The **Perceptron** is an artificial neural network invented in 1957 by Frank Rosenblatt at the Cornell Aeronautical Laboratory. It can be viewed as the simplest form of a feedforward neural network and is a **binary linear classifier**. (From: [Wikipedia - Perceptron](https://zh.wikipedia.org/zh-cn/%E6%84%9F%E7%9F%A5%E5%99%A8))

A **perceptron** can be thought of as a single "neuron" in a neural network. Here we study the simplest neural network scenario—with only one perceptron—whereas full neural networks are composed of large numbers of perceptrons arranged in layers, making the problem much more complex. Once we understand how perceptron learning works, we can circle back to see how it relates to neural networks as a whole.

## Problem Statement

Problem: In $\mathbb{R}^n$ space, we are given $n$ discrete points $\{x_1,x_2,\cdots,x_{n}\}$, divided into two classes—each point has either Property 1 or Property 2. We want to find a **hyperplane** that separates the two classes so that as many points of the same class as possible lie on the same side.

Let us build intuition for this problem with a two-dimensional example.

Consider a classification problem in $\mathbb{R}^2$, such as predicting **whether a student will pass a course** based on **lecture hours** and **self-study hours**, as shown below:
<img src="https://s1.ax1x.com/2022/04/03/q7OS2t.jpg" alt="Example" width="60%" />
We want to find a line (a hyperplane is a line in 2D and a plane in 3D) that separates the two types of points so that all crosses lie below the line and all triangles lie above it. For example:
<img src="https://s1.ax1x.com/2022/04/03/q7OpxP.jpg" alt="A solution" width="60%" />

> The optimal solution can be computed directly using the **method of least squares**, though we will not discuss that approach here.

A straightforward idea is to start with an arbitrary line and iteratively adjust and improve its position until the condition is met. For instance, suppose we start with a random line as shown below:
<img src="https://s1.ax1x.com/2022/04/03/q7Lz8I.jpg" alt="A misclassified position" width="60%" />

Clearly, there is a triangle below the line in the figure. How should we adjust the line so that this triangle ends up above it?

## Mathematical Model

> For ease of understanding, all definitions are first developed in two-dimensional space and then generalized to higher dimensions.

### Notation

Let us formalize this classification problem mathematically. Suppose there are $n$ points in total, forming the set
$$
X = \{\boldsymbol{x_1},\boldsymbol{x_2},\cdots,\boldsymbol{x_n}\}
$$
Each point belongs to one of two classes. Consider the $i$-th point and denote its class label by $d_i$, which we interpret as:
$$
d_i=
\begin{cases}
\ 1, &\quad \text{the point should be above the line},\\
-1, &\quad \text{the point should be below the line}.
\end{cases}
$$

Next, we define the line. In two dimensions, a line can be parameterized by three parameters:
$$
l:\ w_0+w_1x_1+w_2x_2=0
$$

We introduce the following definitions:

$$
\begin{aligned}
\text{Weight vector:}\quad&\boldsymbol{w} = \left[\begin{matrix}w_0& w_1& w_2\end{matrix}\right]^T\\
\text{Coordinate vector:}\quad&\boldsymbol{x} = \left[\begin{matrix}1&x_1&x_2\end{matrix}\right]^T
\end{aligned}
$$

The line can then be written as a vector inner product:

$$
l:\ w_0+w_1x_1+w_2x_2=\boldsymbol{w}^T\boldsymbol{x}=0
$$

Substituting a point $\boldsymbol{x_i}\in X$ into the current line equation $f(\boldsymbol{x})$ gives the following interpretation:

$$
f(\boldsymbol{x}):=\boldsymbol{w}^T\boldsymbol{x_i}=
\begin{cases}
>0&\text{above the line}\\
\leqslant 0&\text{on or below the line}
\end{cases}
$$

Notice that if $f(\boldsymbol{x_i})$ and $d_i$ have the same sign, the point is correctly classified; otherwise, the line needs to be adjusted.

Moreover, the weight of the current point's error can be measured by the point-to-line distance. From geometry, the signed distance from a point $\boldsymbol{x}$ to the line $l$ is:

$$
\text{dis}(\boldsymbol{x}) = \frac{w_0+w_1x_1+w_2x_2}{\sqrt{w_0^2+w_1^2+w_2^2}} =\frac{\boldsymbol{w}^T\boldsymbol{x}}{|\boldsymbol{w}|} = \frac{f(\boldsymbol{x})}{|\boldsymbol{w}|}
$$

### Problem Formulation

For this problem, we can formulate the following optimization problem:
$$
\min\quad J(\boldsymbol{w})=\sum_{\boldsymbol{x_i}\in M}- d_i\cdot \text{dis}(\boldsymbol{x_i}) = \frac{1}{|\boldsymbol{w}|}\sum_{\boldsymbol{x_i}\in M}-d_i\cdot f(\boldsymbol{x_i})
$$

where $M$ is the set of all misclassified points, i.e., $M :=\{\boldsymbol{x_i}\in X: \text{sgn}(f(\boldsymbol{x_i}))\neq d_i\}$.

The intuition is as follows: consider all currently misclassified points. Since $d_i\cdot f(\boldsymbol{x_i})\leqslant 0$ indicates that $\boldsymbol{x_i}$ is misclassified and the boundary needs adjustment, we negate it so that larger errors contribute a larger positive cost to $J$, turning this into a minimization problem. Here, $\text{dis}(\boldsymbol{x_i})$ scales each point's contribution to $J$. Because $|\omega|$ is always positive and acts as a constant scaling factor during a single update step, we can set it to $1$, simplifying the optimization problem to:

$$
\min\quad J(\boldsymbol{w}) = \sum_{\boldsymbol{x_i}\in M}-d_i\cdot f(\boldsymbol{x_i})
$$

### Stochastic Gradient Descent

Minimizing $J(\boldsymbol{w})$ means minimizing $g(\boldsymbol{w})=-d_i\cdot f(\boldsymbol{x_i})$ for each misclassified point. Consider a single misclassified point $\boldsymbol{x}\in M$, written as $\boldsymbol{x} = (x_1, x_2)$. Using steepest descent, we reduce $g(\boldsymbol{w})$ by updating $\boldsymbol{w}$ along the negative gradient direction—the direction in which $g(\boldsymbol{w})$ decreases most rapidly for the current point $\boldsymbol{x}$. Specifically, the function to minimize is:

$$
g(\boldsymbol{w})=-d\cdot f(\boldsymbol{x}) = -d\cdot (w_0+w_1x_1+w_2x_2)
$$

where $d$ is the label of the misclassified point, so

$$
\begin{aligned}
\nabla g(\boldsymbol{w})=&\ \left[\begin{matrix}
\frac{\partial g}{\partial w_0}& \frac{\partial g}{\partial w_1}& \frac{\partial g}{\partial w_2}\end{matrix}\right]^T\\
=&\ \left[\begin{matrix}-d&-dx_1&-dx_2\end{matrix}\right]^T = -d\cdot\boldsymbol{x}
\end{aligned}
$$

Thus, the update rule for the weight vector $\boldsymbol{w}$ is:

$$
\boldsymbol{w}'=\boldsymbol{w}-\eta\cdot \nabla g(\boldsymbol{w})=\boldsymbol{w}+\eta d\cdot \boldsymbol{x}
$$

where $\boldsymbol{w}'$ is the updated weight vector and $\eta$ is the **learning rate**. A larger $\eta$ gives each update a stronger impact on $\boldsymbol{w}$ and changes it faster, whereas a smaller $\eta$ yields slower changes. Although $\eta$ can depend on various factors, we will not go into detail here and simply set $\eta = 1$. Therefore:

$$
\boldsymbol{w}'=\boldsymbol{w}+d\cdot \boldsymbol{x}
$$

Adjusting $\boldsymbol{w}$ based on a single misclassified point could cause other previously well-classified points to become misclassified. To balance the influence of each point on the weight vector, we randomly pick one point from $M$ at each step to update $\boldsymbol{w}$.

### Generalization

It is easy to see that this method generalizes directly to $\mathbb{R}^N$. The equations remain identical to the 2D case, with the vectors simply extended to $N$ dimensions:

$$
\begin{aligned}
\text{Weight vector:}\quad&\boldsymbol{w} = \left[\begin{matrix}w_0& w_1& w_2&\cdots&w_N\end{matrix}\right]^T\\
\text{Coordinate vector:}\quad&\boldsymbol{x} = \left[\begin{matrix}1&x_1&x_2&\cdots&x_N\end{matrix}\right]^T
\end{aligned}
$$

For each misclassified point $\boldsymbol{x_i}$, we simply update $\boldsymbol{w}$ as follows:

$$
\boldsymbol{w}'=\boldsymbol{w}+d_i\cdot \boldsymbol{x_i}
$$

## Code Implementation

Implemented in a Jupyter Notebook; you can <a href="/file/Perceptron.ipynb" download='Perceptron.ipynb'>download</a> the source file and open it directly in VS Code, or view it on GitHub via this [GitHub link](https://github.com/wty-yy/Deep-Learning/blob/master/Perceptron%20%E6%84%9F%E7%9F%A5%E5%99%A8%E7%AE%97%E6%B3%95/%E6%84%9F%E7%9F%A5%E5%99%A8%E7%AE%97%E6%B3%95.ipynb).

```python
import numpy as np
import numpy.random as nr
import matplotlib.pyplot as plt

plt.rcParams['figure.figsize'] = (12, 12) #固定图像大小
plt.rcParams['font.sans-serif']=['SimHei'] #用来正常显示中文标签
plt.rcParams['axes.unicode_minus']=False #用来正常显示负号
```

```python
# 生成随机点
N = 100
xn = nr.rand(N, 2) # 第一列为横轴，第二列为纵轴
x = np.linspace(0, 1) # 选取[0,10]上的线性分布

# 选取一线性函数
# a, b = nr.rand(), nr.rand()
a, b = 0.8, 0.2
f = lambda x : a*x + b

#fig = plt.figure() # 创建图层
#figa = plt.gca() # get current axes 获取当前的坐标轴，处理坐标轴相关信息

plt.plot(x, f(x), 'tab:red')
dn = np.zeros([N, 1]) # 点在分割线上方为1，反之为-1

def print_base(xn, dn):
    plt.plot(xn[:,0], xn[:,1],  'o', color='tab:blue') # 蓝色，圆点
    for i in range(N):
        if (f(xn[i, 0]) > xn[i, 1]): # 分割线下方
            dn[i] = 1
            plt.plot(xn[i, 0], xn[i, 1], 'o', color='tab:green')
        else:
            dn[i] = -1 # 分割线上方


print_base(xn, dn)
plt.legend(['上方', '分割线', '下方'])
plt.title('根据分割线选择点')
plt.show()
```


![Initial decision boundary](https://s1.ax1x.com/2022/04/03/qH8QCF.png)


Now suppose we do not know this separating line and only have the positions of these points and their two class labels. Finding a line that splits them into two halves is the simplest classification algorithm. Below is a walkthrough of this 2D classification example.

Given a point $(x_1,x_2)$, we represent it as $\mathbf{x} = [1,x_1,x_2]^T$ so that the line equation can be written cleanly in vector form. Letting $\mathbf{w}=[w_0,w_1,w_2]^T$, the current line is $l:w_0+w_1x_1+w_2x_2=\mathbf{x}^T\mathbf{w}$. Suppose a point's true label disagrees with $l$—for example, it should be below $l$ but currently lies above $l$. We want to rotate or translate $l$ by adjusting $\mathbf{w}$ so that the point is classified properly. This leads to the optimization problem:
$$\min\quad J(\mathbf{w})=\sum_{\mathbf{x_i}\in M}-d_i\cdot f(\mathbf{x_i})$$
As explained above, using steepest descent (updating $\mathbf{w}$ along the gradient direction) gives the update rule:
$$\mathbf{w}'=\mathbf{w}-\eta d\cdot\mathbf{x}$$
where $\eta$ is the learning rate controlling the step size of each update. In the code below, we set $\eta=1$ directly to observe how the decision boundary evolves across iterations.


```python
def print_per(xn, dn, w): # 打印图像
    if (w[2] == 0):
        return
    y = lambda x: -w[0]/w[2] - w[1]/w[2]*x
    x = np.linspace(0, 1)
    plt.plot(x, y(x), 'tab:blue')
    print_base(xn, dn)
    

def perceptron(xn, dn, max_iter=10000, w=np.zeros(3)):
    '''
    二维分类问题
    Input:
        xn: 数据点，Nx2矩阵
        dn: 分类标准，Nx1矩阵
        max_iter: 最大迭代次数
        w: 初始化参数矩阵
    Output:
        w: 迭代结果，最优分类曲线
    '''
    f = lambda x: np.sign(w[0] + w[1] * x[0] + w[2] * x[1]) #当前点x在f的上方则返回正数
    now = 1
    plt.figure(figsize=(10, 60))
    chk = [10, 100, 500, 1000, 5000, 9999] #打印迭代过程中的图像
    for _ in range(max_iter):
        i = nr.randint(N) #随机取出一个点
        if (_ in chk):
            plt.subplot(6, 1, now)
            plt.title('当前迭代次数'+str(_))
            now += 1
            print_per(xn, dn, w)
        if (dn[i] != f(xn[i,:])): # 如果分类错误，则进行修正曲线
            w[0] += dn[i]
            w[1] += dn[i] * xn[i,0]
            w[2] += dn[i] * xn[i,1]
    plt.show()
    return w

w = perceptron(xn, dn)
```


![Iteration process](https://s1.ax1x.com/2022/04/03/qH81gJ.png)


```python
plt.figure();

print_base(xn, dn)
y = lambda x: -w[0]/w[2] - w[1]/w[2]*x
plt.plot(x,y(x),'b--',label='感知器求出的解')
plt.plot(x,f(x),'r',label='原始分割线')
plt.legend()

plt.title('比较原始分割线和求出的解')
plt.show()
```


![Comparison of the final solution and the original separating line](https://s1.ax1x.com/2022/04/03/qH8l34.png)

## Overfitting

If we set the maximum number of iterations `max_iter` too high—such as `10000` here—overfitting can occur: the resulting line may classify the training dataset perfectly, yet fail to generalize well to unseen data. Therefore, the maximum iteration count should not be set too large. Looking at the intermediate plots, we can see that by around `1000` iterations, the classifier has already achieved a fairly good separation.

More advanced neural networks use additional techniques to address overfitting, which we will cover in future posts.

## Algorithm Recap

The diagram below gives a clear overview of the perceptron algorithm:

![Perceptron algorithm diagram](https://s1.ax1x.com/2022/04/04/qHT3kR.jpg)

Here, **bias** is a standard term used throughout neural networks. The computation follows the four steps shown above: randomly sample a data point, compute the weighted sum, pass it through an activation/normalization function (here $\text{sgn}$) to produce the output, and update $\boldsymbol{w}$ along the negative gradient of the loss function $J(\boldsymbol{w})$. This captures the core working principle of neural networks.

To handle more complex classification tasks, we can stack perceptrons together into deeper neural networks. While the computations grow more intricate, the underlying principle remains identical to that of a single perceptron—making a solid grasp of how one perceptron works invaluable for learning neural networks.

> The Python code and Markdown file from this post can be viewed and downloaded directly on GitHub: [GitHub link](https://github.com/wty-yy/Deep-Learning/tree/master/Perceptron%20%E6%84%9F%E7%9F%A5%E5%99%A8%E7%AE%97%E6%B3%95)
> The algorithm above was not adapted from a specific neural networks textbook; it is my own summary based on video lectures and other code examples. Please feel free to point out any errors `(*>﹏<*)′`

## References

1. [YouTube - MIT 6.S191 (2021): Introduction to Deep Learning](https://www.youtube.com/watch?v=5tvmMX8r_OM&list=PLtBw6njQRU-rwp5__7C0oIVt26ZgjG9NI&index=5)

2. [YouTube - Perceptron](https://www.youtube.com/watch?v=4Gac5I64LM4)

3. [Github - mit-deep-learning/tutorials_previous/1_python_perceptron.ipynb](https://github.com/lexfridman/mit-deep-learning/blob/master/tutorials_previous/1_python_perceptron.ipynb)
