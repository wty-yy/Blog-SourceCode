---
title: Fundamentals and C++ Implementation of the BP Neural Network Algorithm
hide: true
lang: en
math: true
abbrlink: 2534-en
date: 2022-01-29 10:48:27
index_img:
banner_img:
category:
 - Machine Learning
tags:
 - Neural Networks
---

> After three days of tinkering, I finally finished writing the C++ code for a neural network (I chose C++ purely because I am more familiar with it—even though almost all AI algorithms nowadays are written in Python, C++ is fast! 😆 Honestly, I'm just not fluent in Python yet; I should rewrite it in Python when I have time). The code is around 270 lines long (a nice coding workout for myself as well), implementing a BP (Back Propagation) neural network trained with Stochastic Gradient Descent.

> It supports multithreaded training (guaranteed to max out the CPU; I haven't looked into GPU acceleration yet), as well as pausing and resuming training (you can close the program halfway through—the current network parameters are already saved and can serve as the starting point for the next training run).

> As a first application, I tested it on handwritten digit recognition.

My introduction to and understanding of neural networks came from the [3B1B - Deep Learning Video Series](https://space.bilibili.com/88461692/channel/seriesdetail?sid=1528929), and many of the figures in this post are screenshots from those videos (his visualizations are just too good 😍). There is no fundamental difference between a BP neural network and deep learning—it is essentially just a different name. "BP" stands for Back Propagation, the method used to optimize all parameters of the network so that its final outputs get closer to our target values. (Backpropagation will be explained in detail below.)

This post focuses mainly on the mathematical computation—corresponding to [Part3 - P2](https://www.bilibili.com/video/BV16x411V7Qg?p=2) of the video series above—deriving the formulas behind the core of the entire algorithm: "Gradient Descent".

### Fundamentals of Neural Networks

A neural network consists of multiple layers, each containing many nodes (neurons). Every node in one layer is connected to every node in the adjacent layer (like axons), forming a neural network as illustrated below:

Let $L$ denote the number of layers in a neural network.

![A simple neural network](https://s4.ax1x.com/2022/01/29/HSuMcT.png)

> For example, this neural network has $L = 4$, meaning it consists of 4 layers denoted $net_1,net_2,net_3,net_4$, with $N_1,N_2,N_3,N_4$ nodes in each layer respectively.

The first layer $net_1$ is called the **input layer**, and the last layer $net_L$ is called the **output layer**.

#### Network Architecture

Input layer: Determined by the input data. For instance, an image of a handwritten digit is a $28\times 28$ pixel matrix, where each entry is a grayscale value in $0\sim 255$. Flattening this matrix into a single row gives $28\cdot 28 = 784$ values, so for this image recognition task, the input layer requires $784$ nodes, i.e., $N_1 = 784$.

Output layer: Determined by the desired output. Since each handwritten digit corresponds to a digit in $0\sim 9$, the output layer must choose among $0\sim 9$, so it needs $10$ nodes, i.e., $N_L = 10$.

Hidden layers: Excluding the first and last layers, the number of nodes in layers $2\sim L-1$ is entirely up to you—there is no mandatory requirement, except that there must be at least one hidden layer, i.e., $L \geqslant 3$.

Below is an example network architecture for handwritten digit recognition:

![Neural network for handwritten digit recognition](https://s4.ax1x.com/2022/01/29/HSKC5R.png)

> In this neural network, $L = 4,\ N_1=784,\ N_2 = 16,\ N_3 = 16,\ N_4 = 10$.

#### Tunable Parameters

Now that we have determined the network architecture, the next step is to define all the parameters.

Assign a node value $a_i^{(l)}$ to the $i$-th node (from top to bottom) of layer $l$, called its **activation** (corresponding to the strength of an electrical signal between neurons).

Assign a node value $b_i^{(l)}$ to the $i$-th node (from top to bottom) of layer $l$, called its **bias** (corresponding to the threshold for a neuron to fire an electrical signal).

Assign an edge weight $w_{ij}^{(l)}$ to the edge connecting the $j$-th node of layer $l-1$ and the $i$-th node of layer $l$, called its **weight** (corresponding to the connection strength between two neurons: a larger weight means stronger excitation, and a smaller weight means stronger inhibition).

Of these three quantities, only the **biases** and **weights** are tunable parameters (i.e., the parameters the neural network needs to adjust), while the **activations** are computed recursively from the input data (explained in detail below).

Let us do a quick calculation of the total number of parameters to tune:

$$
\sum_{l=2}^{L}N_{l-1}\cdot N_l + N_l = \sum_{l=2}^{L}(N_{l-1}+1)\cdot N_l
$$

For the handwritten digit recognition network designed above, the number of parameters to tune is:

$$
(784+1)\cdot 16+(16+1)\cdot 16+(16+1)\cdot 10 = 13002
$$

> That parameter count is genuinely intimidating 😢, and it is why training takes so long; **Gradient Descent** is an algorithm for adjusting all $13002$ of these parameters (explained in detail below).

![Example illustration](https://s4.ax1x.com/2022/01/29/HSQEHe.png)

> Look closely and you might wonder whether the indices $ij$ in $w_{ij}^{(l)}$ are written backward (right-to-left instead of left-to-right). In fact, they are not: when we write the variables above layer by layer in matrix form, the indices line up directly with the matrix entries.

$$
a^{(l)} = \left[\begin{matrix}
\ a_1^{(l)}&\cdots&a_{N_l}^{(l)}\ 
\end{matrix}\right]^{T}
$$
$$
b^{(l)} = \left[\begin{matrix}
\ b_1^{(l)}&\cdots&b_{N_l}^{(l)}\ 
\end{matrix}\right]^{T}
$$
$$
w^{(l)} = \left[\begin{matrix}
w_{11}^{(l)}&w_{12}^{(l)}&\cdots&w_{1,N_{l-1}}^{(l)}\\
w_{21}^{(l)}&w_{22}^{(l)}&\cdots&w_{2,N_{l-1}}^{(l)}\\
\vdots&\vdots&\ddots&\vdots\\
w_{N_l,1}^{(l)}&w_{N_l,2}^{(l)}&\cdots&w_{N_l,N_{l-1}}^{(l)}\\
\end{matrix}\right]_{(N_l\times N_{l-1})}
$$

Writing them in matrix form naturally makes the subsequent layer-to-layer transition operations much more convenient~

$$

$$

#### Activation Functions

Next, we introduce an activation function for computing activations. A commonly used choice is the $\text{Sigmoid}$ function, i.e., an $\text{S}$-shaped curve:

$$
f(x) = \frac{1}{1+e^{-x}}
$$

![Graph of the Sigmoid function](https://s4.ax1x.com/2022/01/29/HSa8tf.png)

Nowadays, the more widely used activation function is $\text{ReLU}$ (Rectified Linear Unit):

$$
\text{ReLU}(x) = \max(0,a)
$$

![Graph of the ReLU function](https://s4.ax1x.com/2022/01/29/HSdPgg.png)

In the handwritten digit recognition application below, however, I still use the $\text{Sigmoid}$ function~

We define applying a function to a matrix as applying it element-wise to every entry of the matrix:

$$
\begin{aligned}
&Let\ A = \left[\begin{matrix}
a_{11}&\cdots&a_{1m}\\
\vdots&\ddots&\vdots\\
a_{n1}&\cdots&a_{nm}
\end{matrix}\right]\\
&Denote\ f(A) := \left[\begin{matrix}
f(a_{11})&\cdots&f(a_{1m})\\
\vdots&\ddots&\vdots\\
f(a_{n1})&\cdots&f(a_{nm})
\end{matrix}\right]
\end{aligned}
$$

#### Computing Activations Recursively

Because every activation in layer $l$ depends on all activations in layer $l-1$, computing the $i$-th activation of layer $l$ simply means taking the weighted sum of all activations in layer $l-1$ over the edges connected to this node, adding the node's bias, and finally applying the activation function. The figure below illustrates this process intuitively and shows its connection to matrix operations.

> Analogous to whether a neuron fires, the current neuron receives signals from all neurons connected to it, aggregates that information, offsets it by its own threshold, and passes it through an activation function to determine whether it should activate.

![How activations are computed](https://s4.ax1x.com/2022/01/29/HSdfxg.png)

From the definition above, we can readily write the recurrence relation for the activations of the remaining $L-1$ layers:

$$
a^{(l)} = f(w^{(l)}a^{(l-1)}+b^{(l)})\quad (2\leqslant l\leqslant L)
$$

#### Computing the Cost (Error) of a Single Sample

We can now compute the activations of every subsequent layer from the activations of the first layer (the input layer). Once we reach the final layer (the output layer), forward propagation is complete.

For the current network and a given sample, we take the index of the output-layer node with the largest activation as the network's predicted output for that sample.

Initially, the output layer will very likely produce chaotic values completely unrelated to the target. This leads to the next and most crucial part—parameter optimization: adjusting the $w, b$ parameters so that the output layer approaches the target values, enabling the network to produce correct results even on completely unseen samples, which is the goal of deep learning.

First, we must quantify the error between the output layer and the target values. Let the target vector be

$$
y = \left[\begin{matrix}
\ y_1&\cdots&y_{N_L}\ 
\end{matrix}\right]^{T}
$$

> For example, in digit recognition, each image corresponds to a digit that serves as the target. Let this digit be $m$. Because the output layer uses the node with the largest activation as its prediction, the target vector can be set to
$$
\begin{aligned}
y =&\ \left[\begin{matrix}\ 0&\cdots&0&1&0&\cdots&0\ \end{matrix}\right]^{T}& \text{the }m\text{-th entry is }1,\text{ all others are }0\\
=&\ \left[a_{ij}\right]_{(N_L\times 1)},&\text{where }a_{ij} = \delta_{im}
\end{aligned}
$$

where
$$
\delta_{ij} = \begin{cases}
1,&i=j\\
0,&i\neq j
\end{cases}
$$

Next, we define the error between the output-layer activations and the target vector, referred to here as the **Cost** (also commonly called Loss). We use a simple sum of squared differences (since it is nonlinear, it cannot be written as a single linear matrix product):

$$
C = \sum_{i=1}^{N_L}(a_{i}^{(L)}-y_i)^2
$$

#### Gradient Descent

> This is the very core of the entire BP neural network algorithm.

Let us consider how to reduce $C$. Because each parameter $w,b$ affects $C$ differently (a tiny change in some $w$ can cause a huge shift in $C$, while changing another barely moves it, so each parameter clearly requires a different step size), and because updating parameters too aggressively for a single sample can make performance worse on another sample, finding balanced parameter adjustments that minimize the cost across all samples is precisely the problem solved by Gradient Descent.

We can view $C$ as a dependent variable and $w, b$ as independent variables:

$$
C = C(w_{11}^{(2)},w_{12}^{(2)},\cdots,b_1^{(2)}\cdots,w_{11}^{(L)},w_{12}^{(L)},\cdots,b_1^{(L)},\cdots)
$$

Then $C$ can be viewed as an $n$-dimensional function. Because the intermediate operations are linear and the $\text{Sigmoid}$ function is continuous and smooth (while $\text{ReLU}$ is piecewise smooth), $C$ is a continuously differentiable function. We ask how to vary these independent variables so that the dependent variable $C$ decreases as rapidly as possible.

Just as a single-variable function increases fastest in the direction of its derivative, an $n$-dimensional function increases fastest in the direction of its gradient. Thus we consider the gradient of $C$:

$$
\nabla C = \left[\begin{matrix}
\ \dfrac{\partial C}{\partial w_{11}^{(2)}}&\dfrac{\partial C}{\partial w_{12}^{(2)}}&\cdots&\dfrac{\partial C}{b_1^{(2)}}\cdots&\dfrac{\partial C}{w_{11}^{(L)}}&\dfrac{\partial C}{w_{12}^{(L)}}&\cdots&\dfrac{\partial C}{\partial b_1^{(L)}}&\cdots\ 
\end{matrix}\right]^{T}
$$

Since we want $C$ to decrease as rapidly as possible, the opposite direction of the gradient gives the update direction for every independent variable. The problem now reduces to computing $\nabla C$, which is a recursive process:

For convenience, we make the following definitions.

> The definitions and derivations below were all worked out on my own, so I cannot guarantee their correctness—I recommend trying to derive them yourself first (though after implementing them in code, the training results turned out quite well 😉).

Let $z^{(l)} = w^{(l)}a^{(l-1)}+b^{(l)}$, so that $a^{(l)} = f(z^{(l)})$.

Let $f:\mathbb R^n\rightarrow \mathbb R$ be a continuously differentiable function whose arguments include the entries of $A$. We define the partial derivative with respect to a matrix element-wise, and we also define the element-wise ("dot" / Hadamard) product $\odot$ between two matrices of the same dimensions, which multiplies corresponding entries (all of these notations will be used below to simplify calculations):

$$
\begin{aligned}
&Let\ A = \left[\begin{matrix}
a_{11}&\cdots&a_{1m}\\
\vdots&\ddots&\vdots\\
a_{n1}&\cdots&a_{nm}
\end{matrix}\right], \ 
B = \left[\begin{matrix}
b_{11}&\cdots&b_{1m}\\
\vdots&\ddots&\vdots\\
b_{n1}&\cdots&a_{nm}
\end{matrix}\right]\\
&Denote\ \frac{\partial f}{\partial A} := \left[\begin{matrix}
\frac{\partial f}{\partial a_{11}}&\cdots&\frac{\partial f}{\partial a_{1m}}\\
\vdots&\ddots&\vdots\\
\frac{\partial f}{\partial a_{n1}}&\cdots&\frac{\partial f}{\partial a_{nm}}
\end{matrix}\right]\\
& Denote\ A\odot B := \left[\begin{matrix}
a_{11}b_{11}&\cdots&a_{1m}b_{1m}\\
\vdots&\ddots&\vdots\\
a_{n1}b_{n1}&\cdots&a_{nm}b_{nm}
\end{matrix}\right]
\end{aligned}
$$

First, let us organize all the equations in scalar (non-matrix) form in order to compute partial derivatives:

$$
\begin{cases}
\displaystyle C = \sum_{i=1}^{N_L}(a_{i}^{(L)}-y_i)^2\\
\displaystyle z_i^{(l)} = \sum_{j=1}^{N_{l-1}}w_{ij}^{(l)}a_j^{(l-1)}+b_i^{(l)}\\
\displaystyle a_i^{(l)} = f(z_i^{(l)})
\end{cases}
$$

Now we begin computing the partial derivatives; the core idea is to apply the **chain rule**.

First, derive the partial derivatives at layer $L$:

$$
\frac{\partial C}{\partial a_i^{(L)}} = 2(a_i^{(L)} - y_i)
$$

$$
\begin{aligned}
\frac{\partial C}{\partial b_i^{(L)}} =&\  \frac{\partial C}{\partial a_i^{(L)}}\cdot\frac{\partial a_i^{(L)}}{\partial z_i^{(L)}}\cdot\frac{\partial z_i^{(L)}}{\partial b_i^{(L)}}\\
=&\ 2(a_i^{(L)}-y_i)\cdot f'(z_i^{(L)})\cdot 1
\end{aligned}
$$

$$
\begin{aligned}
\frac{\partial C}{\partial w_{ij}^{(L)}} =&\  \frac{\partial C}{\partial a_i^{(L)}}\cdot\frac{\partial a_i^{(L)}}{\partial z_i^{(L)}}\cdot\frac{\partial z_i^{(L)}}{\partial w_{ij}^{(L)}}\\
=&\ 2(a_i^{(L)}-y_i)\cdot f'(z_i^{(L)})\cdot a_j^{(L-1)}
\end{aligned}
$$

$$
\begin{aligned}
\frac{\partial C}{\partial a_j^{(L-1)}} =&\ \sum_{i=1}^{N_L} \frac{\partial C}{\partial a_i^{(L)}}\cdot\frac{\partial a_i^{(L)}}{\partial z_i^{(L)}}\cdot\frac{\partial z_i^{(L)}}{\partial a_j^{(L-1)}}\\
=&\ \sum_{i=1}^{N_L}2(a_i^{(L)}-y_i)\cdot f'(z_i^{(L)})\cdot w_{ij}^{(L)}
\end{aligned}
$$

In equivalent matrix form:

$$
\begin{aligned}
\frac{\partial C}{\partial b^{(L)}} =&\ 2(a^{(L)}-y)\odot f'(z^{(L)})\\
\frac{\partial C}{\partial w^{(L)}} =&\ \left(2(a^{(L)}-y)\odot f'(z^{(L)})\right)\cdot\left(a^{(L-1)}\right)^T\\
\frac{\partial C}{\partial a^{(L-1)}} =& \left(w^{(L)}\right)^T\cdot\left(2(a^{(L)}-y)\odot f'(z^{(L)})\right)
\end{aligned}
$$

Upon closer inspection, the last two equations both contain the first expression (quite neat!), so:

$$
\begin{aligned}
\frac{\partial C}{\partial b^{(L)}} =&\ 2(a^{(L)}-y)\odot f'(z^{(L)})\\
\frac{\partial C}{\partial w^{(L)}} =&\ \frac{\partial C}{\partial b^{(L)}}\cdot\left(a^{(L-1)}\right)^T\\
\frac{\partial C}{\partial a^{(L-1)}} =& \left(w^{(L)}\right)^T\cdot\frac{\partial C}{\partial b^{(L)}}
\end{aligned}
$$

Similarly, once we have $\displaystyle\frac{\partial C}{\partial a^{(L-1)}}$, all preceding layers follow by exact analogy. Thus the complete backpropagation recurrence relations are:

$$
\begin{aligned}
\frac{\partial C}{\partial b^{(l)}} =&\ \frac{\partial C}{\partial a^{(l)}}\odot f'(z^{(l)})\\
\frac{\partial C}{\partial w^{(l)}} =&\ \frac{\partial C}{\partial b^{(l)}}\cdot\left(a^{(l-1)}\right)^T\\
\frac{\partial C}{\partial a^{(l-1)}} =& \left(w^{(l)}\right)^T\cdot\frac{\partial C}{\partial b^{(l)}}
\end{aligned}\quad (2\leqslant l\leqslant L)
$$

Base case of the recurrence: $\displaystyle\frac{\partial C}{\partial a^{(L)}} = 2\left(a^{(L)}-y\right)$

And now we can happily propagate backward through every layer! 🎉 (End of the core derivation.)

#### Stochastic Mini-Batch Updates

With the gradient computed, we know how much each sample wants to adjust each parameter. However, updating the parameters for every single sample requires too many updates and may cause the parameters to drop prematurely onto a suboptimal point, preventing us from finding the global optimum.

Instead, we can randomly partition the samples into small groups, treat each group as a unit, compute the average gradient over the group, and then update the network parameters once. This is the idea behind Stochastic Gradient Descent.

We first shuffle the dataset and set a $\text{Mini-batch}$ size. Using each $\text{Mini-batch}$ as one step of gradient descent to update the network parameters, we iterate repeatedly until the cost function converges to a local minimum.

#### Parameter Initialization

> Choosing good initial values is crucial—both convergence speed and final accuracy depend heavily on initialization. Because of poor initialization, my accuracy couldn't get past `90%` for the first few days; after fixing it, accuracy reached `94%` in under 20 minutes of training.

When a network is first created, it has no trained parameters, so $w$ and $b$ are initialized randomly. When using the $\text{Sigmoid}$ activation function, the derivative is large near $0$ and nearly $0$ far from $0$. Therefore, initializing parameters in $[-1,1]$ (key!) produces the fastest convergence and strong results.

### C++ Implementation of the Neural Network

> Theory established—time to implement!

I like to call a complete run of **Gradient Descent** a **training session** 😜, and the current network parameters (primarily the values of $b$ and $w$) the current **learning result**.

#### Preprocessing the Dataset

Taking handwritten digit recognition as our example, ready-made training datasets are available online—such as [MNIST](http://yann.lecun.com/exdb/mnist/), a classic dataset containing $60000$ training samples and $10000$ test samples.

Because these datasets are usually distributed for Python, to process them in C++ we first need to unpack them using Python ([unpacking tutorial](https://blog.csdn.net/simple_the_best/article/details/75267863)).

I first exported the training data into two files: `train.in` stores a $60000\times 784$ pixel matrix where each row is a flattened $28\times 28$ image with entries in $[0,255]$ representing grayscale intensities, and `train.out` is a $60000\times 1$ label vector giving the digit for each corresponding row in `train.in`.

`test.in` is a $10000\times 784$ pixel matrix with the same value range as `train.in`, and `test.out` is a $10000\times 1$ label vector with the same meaning as `train.out`. This dataset is used to evaluate the trained network; because none of these samples appear in `train.in`, testing on them lets us gauge how well the network recognizes unseen digits.

#### Saving Trained Parameters

Because the learning result at every step can serve as the starting point for the next training session, we need to save it during training. Below is the file format I designed:

```c++
L // 网络层数
N[0] N[1] ... N[L-1] // 每一层的结点个数
net[1].w // 网络第1层的w矩阵(N[1]*N[0])
net[1].b // 网络第1层的b矩阵(N[1]*1)
...
net[L-1].w // 网络最后一层的w矩阵(N[L-1]*N[L-2])
net[L-1].b // 网络最后一层的b矩阵(N[L-1]*1)
```

Because indices in the code are $0$-based, `N[i]` corresponds to the constant $N_{i+1}$ above, `net[i].w` corresponds to the matrix $w^{(i+1)}$, and `net[i].b` corresponds to the matrix $b^{(i+1)}$.

#### Matrix Implementation

Our matrix type needs to support six operations: matrix multiplication, matrix addition, scalar multiplication, element-wise (dot) multiplication, matrix transpose, and matrix printing. Implemented as a `struct`, the code is as follows:

```c++
struct mat{ // Matrix Data Struct
	int n, m; // Size of Matrix : n * m
	vdd M;
	mat() {}
	mat(int n, int m, int num = 0) : n(n), m(m) { M = vdd(n, vd(m, num)); }
	mat operator * (const mat &y) const & { // multiply of Matrix
		assert(m == y.n);
		mat z(n, y.m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < y.m; j++)
				for (int k = 0; k < m; k++)
					z.M[i][j] += M[i][k] * y.M[k][j];
		return z;
	}
	mat operator + (const mat &y) const & { // addition of Matrix
		assert(n == y.n && m == y.m);
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] + y.M[i][j];
		return z;
	}
	mat operator * (const double &y) const & { // multiply Matrix and Const
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] * y;
		return z;
	}
	mat dot(mat &x, mat &y) { // dot multiplay of Matrix
		assert(x.n == y.n && x.m == y.m);
		int n = x.n, m = x.m;
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = x.M[i][j] * y.M[i][j];
		return z;
	}
	mat operator ~ () const & { // transpose the Matrix
		mat z(m, n);
		for (int i = 0; i < m; i++)
			for (int j = 0; j < n; j++)
				z.M[i][j] = M[j][i];
		return z;
	}
	void print() { // print the Matrix
		for (int i = 0; i < n; i++) {
			for (int j = 0; j < m; j++) {
				printf("%.2lf ", M[i][j]);
			}
			putchar('\n');
		}
		putchar('\n');
	}
}MAT;
```

#### Code Implementation

All source code and test data have been uploaded to [GitHub - ANN---Writing-Number](https://github.com/wty-yy/ANN---Writing-Number).

The code is "a bit" long (a real test of patience and accuracy—treat it like solving a massive competitive-programming simulation problem 🤣). Most of the complexity comes from the matrix implementation and file I/O; the core algorithm is only around 50 lines.

Here are the constants used in the code—to adapt the network to other tasks later, you only need to modify these values 🙌:

```c++
const int T = 60000; // 总的样例数目
const int L = 4; // 网络的层数
const int IN = 784; // 输入层的结点个数，即N[0]
const int OUT = 10; // 输出层的结点个数，即N[L-1]
const int N[L] = {IN, 16, 16, OUT}; // 每一层的结点个数
db image[T][IN]; // 图像数据（输入数据）
int ans[T]; // 图像对应的数字（答案数据）
const int GROUP = 100; // 学习小组的大小（每个 Mini-batch 的大小）
const int NUM = 600; // 学习小组的个数（这里要求 NUM * GROUP = T）
const int TOT = 1500; // 对所有样例进行训练的次数（这里多线程下大概算一次60000个样例，需要1.5s）
const int THR = 20; // 线程数目
```

The code contains plenty of English comments to aid understanding.

Here is the first version of the code, `ANN.cpp`, which supports single-threaded training only:

```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
#define vi vector<int>
#define vii vector<vi >
#define vd vector<db>
#define vdd vector<vd >
#define pii pair<int, int>
#define pdd pair<db, db>
#define vpd vector<pdd >
#define vipd vector<vpd >
#define vp vector<pii >
#define vip vector<vp >
#define mkp make_pair
#define pb push_back
using namespace std;
const int INF = 0x3f3f3f3f;
const int T = 60000; // Number of Total training Data
const int L = 4; // Number of Layers (contains Input layer and Output layer)
const int IN = 784; // Number of Nodes in Layer 1 (Input Layer)
const int OUT = 10; // Number of Nodes in Layer L-1 (Output Layer)
const int N[L] = {IN, 16, 16, OUT}; // Number of Nodes in each Layer
//vd N(L); 
db image[T][IN]; // Image Data
int ans[T]; // Label of Image Data (Answer)
const int GROUP = 100; // Learning Group (Upgrade the network by GROUP numbers of Learning Data)
const int NUM = 600; // Number of Learning Group
const int TOT = 1; // Number of ANN
struct mat{ // Matrix Data Struct
	int n, m; // Size of Matrix : n * m
	vdd M;
	mat() {}
	mat(int n, int m, int num = 0) : n(n), m(m) { M = vdd(n, vd(m, num)); }
	mat operator * (const mat &y) const & { // multiply of Matrix
		assert(m == y.n);
		mat z(n, y.m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < y.m; j++)
				for (int k = 0; k < m; k++)
					z.M[i][j] += M[i][k] * y.M[k][j];
		return z;
	}
	mat operator + (const mat &y) const & { // addition of Matrix
		assert(n == y.n && m == y.m);
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] + y.M[i][j];
		return z;
	}
	mat operator * (const double &y) const & { // multiply Matrix and Const
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] * y;
		return z;
	}
	mat dot(mat &x, mat &y) { // dot multiplay of Matrix
		assert(x.n == y.n && x.m == y.m);
		int n = x.n, m = x.m;
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = x.M[i][j] * y.M[i][j];
		return z;
	}
	mat operator ~ () const & { // transpose the Matrix
		mat z(m, n);
		for (int i = 0; i < m; i++)
			for (int j = 0; j < n; j++)
				z.M[i][j] = M[j][i];
		return z;
	}
	void print() { // print the Matrix
		for (int i = 0; i < n; i++) {
			for (int j = 0; j < m; j++) {
				printf("%.2lf ", M[i][j]);
			}
			putchar('\n');
		}
		putchar('\n');
	}
}MAT;
struct layer { // Layer of the Network
	mat a, w, b, z;
	int id;
	layer() {}
	layer(int id) : id(id) {
		a = mat(N[id], 1);
		if (id) {
			w = mat(N[id], N[id-1]);
			b = mat(N[id], 1);
		}
	}
}baseNet[L]; // basic network
db getrand() { return 1.0 * rand() / RAND_MAX; }
void init() { // initialize Training Data
	freopen("train.in", "r", stdin);
	for (int i = 0; i < T; i++) {
		for (int j = 0; j < IN; j++) {
			scanf("%lf", &image[i][j]);
			image[i][j] /= 255;
		}
	}
	fclose(stdin);
	freopen("train.out", "r", stdin);
	for (int i = 0; i < T; i++) scanf("%d", &ans[i]);
	fclose(stdin);
	printf("Reading complete!\n");
	// image Input TEST
	//for (int i = 0; i < 784; i++) {
	//	printf("%d ", (int)(image[0][i] * 255));
	//	if ((i+1) % 28 == 0) {
	//		putchar('\n');
	//	}
	//}
	freopen("diary.out", "w", stdout);
	fclose(stdout);
}
void Save(int num) { // Print Learning Result
	string s = string("Result") + to_string(num) + string(".out");
	freopen(s.c_str(), "w", stdout);
	printf("%d\n", L);
	for (int i = 0; i < L; i++) printf("%d ", N[i]);
	putchar('\n');
	for (int l = 1; l < L; l++) {
		baseNet[l].w.print();
		baseNet[l].b.print();
	}
	fclose(stdout);
}
// Back Propagation (Learning)
mat f(mat &x) { // activate function (sigmoid)
	mat z(x.n, x.m);
	for (int i = 0; i < x.n; i++) {
		for (int j = 0; j < x.m; j++) {
			db t = x.M[i][j];
			z.M[i][j] = 1.0 / (1 + exp(-t));
		}
	}
	return z;
}
mat _f(mat &x) { // Derivative of activate function 
	mat z(x.n, x.m);
	for (int i = 0; i < x.n; i++) {
		for (int j = 0; j < x.m; j++) {
			db t = x.M[i][j];
			z.M[i][j] = 1.0 / (exp(t) + exp(-t) + 2);
		}
	}
	return z;
}
// Id of Learning Data and Total gradient
db BP(int id, layer grad[]) { // return Cost
	layer net[L];
	mat y(OUT, 1); // Desired result (Answer)
	for (int i = 0; i < L; i++) net[i] = baseNet[i];
	// initialize Input & Desired Data
	for (int i = 0; i < IN; i++) net[0].a.M[i][0] = image[id][i];
	for (int i = 0; i < OUT; i++)
		if (i == ans[id]) y.M[i][0] = 1;
	// Forward
	for (int l = 1; l < L; l++) {
		net[l].z = net[l].w * net[l-1].a + net[l].b;
		net[l].a = f(net[l].z);
	}
	// Backward
	mat dc_da = (net[L-1].a + (y * (-1))) * 2;
	for (int l = L-1; l >= 1; l--) {
		mat _fz = _f(net[l].z);
		mat dc_db = MAT.dot(dc_da, _fz);
		grad[l].b = grad[l].b + dc_db;
		grad[l].w = grad[l].w + (dc_db * (~net[l-1].a));
		dc_da = (~net[l].w) * dc_db;
	}
	// Cost
	db cost = 0;
	for (int i = 0; i < OUT; i++) cost += pow(net[L-1].a.M[i][0] - y.M[i][0], 2);
	return cost;
}
void ANN() { // Artificial Neural Network
	// initialize the struct of Network
	for (int i = 0; i < L; i++) baseNet[i] = layer(i);
	if (freopen("Result.in", "r", stdin) == NULL) { // initialize w and b randomly
		freopen("/dev/tty", "w", stdout);
		printf("Randomly initialization\n");
		for (int l = 1; l < L; l++) {
			for (int i = 0; i < N[l]; i++) {
				for (int j = 0; j < N[l-1]; j++)
					baseNet[l].w.M[i][j] = getrand() * 10 - 5;
				baseNet[l].b.M[i][0] = getrand() * 40 - 20;
			}
		}
	} else { // Using last Learning Data
		freopen("/dev/tty", "w", stdout);
		printf("Get Result.in\n");
		int rL;
		scanf("%d", &rL);
		assert(L == rL);
		vi rN(L);
		for (int i = 0; i < L; i++) {
			scanf("%d", &rN[i]);
			assert(rN[i] == N[i]);
		}
		for (int l = 1; l < L; l++) {
			for (int i = 0; i < N[l]; i++)
				for (int j = 0; j < N[l-1]; j++)
					scanf("%lf", &baseNet[l].w.M[i][j]);
			for (int i = 0; i < N[l]; i++)
				scanf("%lf", &baseNet[l].b.M[i][0]);
		}
		fclose(stdin);
	}
	vi perm(T);
	for (int i = 0; i < T; i++) perm[i] = i;
	int fg = 0; // id of Save data
	for (int _i = 0; _i < TOT; _i++) {
		random_shuffle(perm.begin(), perm.end());
		for (int i = 0; i < GROUP * NUM; i += GROUP) {
			layer grad[L]; // average gradient of a group
			for (int l = 0; l < L; l++) grad[l] = layer(l);
			db cost = 0; // average cost of a group
			for (int j = i; j < i + GROUP; j++) { // assign Learning tasks
				cost += BP(perm[j], grad);
			}
			for (int i = 1; i < L; i++) { // Upgrade Network
				baseNet[i].w = baseNet[i].w + grad[i].w * (-1.0 / GROUP);
				baseNet[i].b = baseNet[i].b + grad[i].b * (-1.0 / GROUP);
			}
			freopen("diary.out", "a", stdout);
			printf("%lf\n", cost / GROUP);
			fclose(stdout);
			Save(fg);
			fg ^= 1;
		}
		freopen("/dev/tty", "w", stdout);
		printf("complete turn: %d\n", _i+1);
	}
}
signed main() {
	srand(time(NULL));
	init();
	clock_t st = clock(), en;
	ANN();
	en = clock();
	freopen("diary.out", "a", stdout);
	printf("Learning time: %lf s\n", 1.0 * (en - st) / CLOCKS_PER_SEC);
	fclose(stdout);
	return 0;
}
```

Here is the second version of the code, `ANN_Parallel.cpp`, with multithreading support (this code runs on `Linux`; if you want to run it on `Windows`, your toolchain needs C++11 `thread` support—see this blog post for instructions: [CSDN - Installing mingw-w64 with C++11 thread support on Windows](https://blog.csdn.net/name_z/article/details/43818593)):

```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
#define vi vector<int>
#define vii vector<vi >
#define vd vector<db>
#define vdd vector<vd >
#define pii pair<int, int>
#define pdd pair<db, db>
#define vpd vector<pdd >
#define vipd vector<vpd >
#define vp vector<pii >
#define vip vector<vp >
#define mkp make_pair
#define pb push_back
using namespace std;
const int INF = 0x3f3f3f3f;
const int T = 60000; // Number of Total training Data
const int L = 4; // Number of Layers (contains Input layer and Output layer)
const int IN = 784; // Number of Nodes in Layer 1 (Input Layer)
const int OUT = 10; // Number of Nodes in Layer L-1 (Output Layer)
const int N[L] = {IN, 16, 16, OUT}; // Number of Nodes in each Layer
//vd N(L); 
db image[T][IN]; // Image Data
int ans[T]; // Label of Image Data (Answer)
const int GROUP = 100; // Learning Group (Upgrade the network by GROUP numbers of Learning Data)
const int TOT = 100000; // Number of ANN, 1 7s
const int THR = 8; // Number of Threads
struct mat{ // Matrix Data Struct
	int n, m; // Size of Matrix : n * m
	vdd M;
	mat() {}
	mat(int n, int m, int num = 0) : n(n), m(m) { M = vdd(n, vd(m, num)); }
	mat operator * (const mat &y) const & { // multiply of Matrix
		assert(m == y.n);
		mat z(n, y.m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < y.m; j++)
				for (int k = 0; k < m; k++)
					z.M[i][j] += M[i][k] * y.M[k][j];
		return z;
	}
	mat operator + (const mat &y) const & { // addition of Matrix
		assert(n == y.n && m == y.m);
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] + y.M[i][j];
		return z;
	}
	mat operator * (const double &y) const & { // multiply Matrix and Const
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] * y;
		return z;
	}
	mat dot(mat &x, mat &y) { // dot multiplay of Matrix
		assert(x.n == y.n && x.m == y.m);
		int n = x.n, m = x.m;
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = x.M[i][j] * y.M[i][j];
		return z;
	}
	mat operator ~ () const & { // transpose the Matrix
		mat z(m, n);
		for (int i = 0; i < m; i++)
			for (int j = 0; j < n; j++)
				z.M[i][j] = M[j][i];
		return z;
	}
	void print() { // print the Matrix
		for (int i = 0; i < n; i++) {
			for (int j = 0; j < m; j++) {
				printf("%.2lf ", M[i][j]);
			}
			putchar('\n');
		}
		putchar('\n');
	}
}MAT;
struct layer { // Layer of the Network
	mat a, w, b, z;
	int id;
	layer() {}
	layer(int id) : id(id) {
		a = mat(N[id], 1);
		if (id) {
			w = mat(N[id], N[id-1]);
			b = mat(N[id], 1);
		}
	}
}baseNet[L]; // basic network
db getrand() { return 1.0 * rand() / RAND_MAX; }
void init() { // initialize Training Data
	freopen("train.in", "r", stdin);
	for (int i = 0; i < T; i++) {
		for (int j = 0; j < IN; j++) {
			scanf("%lf", &image[i][j]);
			image[i][j] /= 255;
		}
	}
	fclose(stdin);
	freopen("train.out", "r", stdin);
	for (int i = 0; i < T; i++) scanf("%d", &ans[i]);
	fclose(stdin);
	printf("Reading complete!\n");
	// image Input TEST
	//for (int i = 0; i < 784; i++) {
	//	printf("%d ", (int)(image[0][i] * 255));
	//	if ((i+1) % 28 == 0) {
	//		putchar('\n');
	//	}
	//}
	freopen("diary.out", "w", stdout);
	fclose(stdout);
}
void Save(int num) { // Print Learning Result
	string s = string("Result") + to_string(num) + string(".out");
	freopen(s.c_str(), "w", stdout);
	printf("%d\n", L);
	for (int i = 0; i < L; i++) printf("%d ", N[i]);
	putchar('\n');
	for (int l = 1; l < L; l++) {
		baseNet[l].w.print();
		baseNet[l].b.print();
	}
	fclose(stdout);
}
// Back Propagation (Learning)
mat f(mat &x) { // activate function (sigmoid)
	mat z(x.n, x.m);
	for (int i = 0; i < x.n; i++) {
		for (int j = 0; j < x.m; j++) {
			db t = x.M[i][j];
			z.M[i][j] = 1.0 / (1 + exp(-t));
		}
	}
	return z;
}
mat _f(mat &x) { // Derivative of activate function 
	mat z(x.n, x.m);
	for (int i = 0; i < x.n; i++) {
		for (int j = 0; j < x.m; j++) {
			db t = x.M[i][j];
			z.M[i][j] = 1.0 / (exp(t) + exp(-t) + 2);
		}
	}
	return z;
}
// Id of Learning Data and Total gradient and cost
db BP(int id, layer grad[]) { // return Cost
	layer net[L];
	mat y(OUT, 1); // Desired result (Answer)
	for (int i = 0; i < L; i++) net[i] = baseNet[i];
	// initialize Input & Desired Data
	for (int i = 0; i < IN; i++) net[0].a.M[i][0] = image[id][i];
	for (int i = 0; i < OUT; i++)
		if (i == ans[id]) y.M[i][0] = 1;
	// Forward
	for (int l = 1; l < L; l++) {
		net[l].z = net[l].w * net[l-1].a + net[l].b;
		net[l].a = f(net[l].z);
	}
	// Backward
	mat dc_da = (net[L-1].a + (y * (-1))) * 2;
	for (int l = L-1; l >= 1; l--) {
		mat _fz = _f(net[l].z);
		mat dc_db = MAT.dot(dc_da, _fz);
		grad[l].b = grad[l].b + dc_db;
		grad[l].w = grad[l].w + (dc_db * (~net[l-1].a));
		dc_da = (~net[l].w) * dc_db;
	}
	// Cost
	db cost = 0;
	for (int i = 0; i < OUT; i++) cost += pow(net[L-1].a.M[i][0] - y.M[i][0], 2);
	return cost;
}
void GroupLearn(int st, vi *perm, layer grad[], db *cost) { // Thread of Group Learning with start id
	for (int j = st; j < st + GROUP; j++) { // assign Learning tasks
		*cost += BP((*perm)[j], grad);
	}
}
void ANN() { // Artificial Neural Network
	// initialize the struct of Network
	for (int i = 0; i < L; i++) baseNet[i] = layer(i);
	if (freopen("Result.in", "r", stdin) == NULL) { // initialize w and b randomly
		freopen("/dev/tty", "w", stdout);
		printf("Randomly initialization\n");
		for (int l = 1; l < L; l++) {
			for (int i = 0; i < N[l]; i++) {
				for (int j = 0; j < N[l-1]; j++)
					baseNet[l].w.M[i][j] = getrand() * 2 - 1; // rand in [-1,1] is better
				baseNet[l].b.M[i][0] = getrand() * 2 - 1;
			}
		}
	} else { // Using last Learning Data
		freopen("/dev/tty", "w", stdout);
		printf("Get Result.in\n");
		int rL;
		scanf("%d", &rL);
		assert(L == rL);
		vi rN(L);
		for (int i = 0; i < L; i++) {
			scanf("%d", &rN[i]);
			assert(rN[i] == N[i]);
		}
		for (int l = 1; l < L; l++) {
			for (int i = 0; i < N[l]; i++)
				for (int j = 0; j < N[l-1]; j++)
					scanf("%lf", &baseNet[l].w.M[i][j]);
			for (int i = 0; i < N[l]; i++)
				scanf("%lf", &baseNet[l].b.M[i][0]);
		}
		fclose(stdin);
	}
	vi perm(T);
	for (int i = 0; i < T; i++) perm[i] = i;
	int fg = 0; // id of Save data
	for (int _i = 0; _i < TOT; _i++) {
		random_shuffle(perm.begin(), perm.end());
		db Cost = 0;
		for (int i = 0; i < T; i += GROUP * THR) {
			layer grad[THR][L]; // average gradient of a group for each thread
			db cost[THR] = {0}; // average cost of a group
			thread th[THR];
			for (int t = 0; t < THR; t++)
				for (int l = 0; l < L; l++)
					grad[t][l] = layer(l);
			for (int t = 0; t < THR; t++) {
				th[t] = thread(GroupLearn, i + t * GROUP, &perm, grad[t], &cost[t]);
			}
			for (int t = 0; t < THR; t++) {
				th[t].join();
			}
			for (int i = 1; i < L; i++) { // Upgrade Network
				for (int t = 1; t < THR; t++) {
					grad[0][i].w = grad[0][i].w + grad[t][i].w;
					grad[0][i].b = grad[0][i].b + grad[t][i].b;
				}
			}
			for (int i = 1; i < L; i++) {
				baseNet[i].w = baseNet[i].w + grad[0][i].w * (-1.0 / (GROUP * THR));
				baseNet[i].b = baseNet[i].b + grad[0][i].b * (-1.0 / (GROUP * THR));
			}
			for (int t = 0; t < THR; t++) {
				Cost += cost[t] / GROUP;
			}
		}
		Save(fg);
		fg ^= 1;
		freopen("diary.out", "a", stdout);
		printf("%lf\n", Cost / (T / GROUP));
		fclose(stdout);
		freopen("/dev/tty", "w", stdout);
		printf("complete turn: %d\n", _i+1);
	}
}
signed main() {
	srand(time(NULL));
	init();
	clock_t st = clock(), en;
	ANN();
	en = clock();
	freopen("diary.out", "a", stdout);
	printf("Learning time: %lf s\n", 1.0 * (en - st) / CLOCKS_PER_SEC);
	fclose(stdout);
	return 0;
}
```

Finally, here is `ANN_Check.cpp`, which evaluates training performance by checking the current network's accuracy on the test dataset:

```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
#define vi vector<int>
#define vii vector<vi >
#define vd vector<db>
#define vdd vector<vd >
#define pii pair<int, int>
#define pdd pair<db, db>
#define vpd vector<pdd >
#define vipd vector<vpd >
#define vp vector<pii >
#define vip vector<vp >
#define mkp make_pair
#define pb push_back
using namespace std;
const int INF = 0x3f3f3f3f;
const int T = 10000; // Number of Total training Data
const int L = 4; // Number of Layers (contains Input layer and Output layer)
const int IN = 784; // Number of Nodes in Layer 1 (Input Layer)
const int OUT = 10; // Number of Nodes in Layer L-1 (Output Layer)
const int N[L] = {IN, 16, 16, OUT}; // Number of Nodes in each Layer
//vd N(L); 
db image[T][IN]; // Image Data
int ans[T]; // Label of Image Data (Answer)
struct mat{ // Matrix Data Struct
	int n, m; // Size of Matrix : n * m
	vdd M;
	mat() {}
	mat(int n, int m, int num = 0) : n(n), m(m) { M = vdd(n, vd(m, num)); }
	mat operator * (const mat &y) const & { // multiply of Matrix
		assert(m == y.n);
		mat z(n, y.m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < y.m; j++)
				for (int k = 0; k < m; k++)
					z.M[i][j] += M[i][k] * y.M[k][j];
		return z;
	}
	mat operator + (const mat &y) const & { // addition of Matrix
		assert(n == y.n && m == y.m);
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] + y.M[i][j];
		return z;
	}
	mat operator * (const double &y) const & { // multiply Matrix and Const
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = M[i][j] * y;
		return z;
	}
	mat dot(mat &x, mat &y) { // dot multiplay of Matrix
		assert(x.n == y.n && x.m == y.m);
		int n = x.n, m = x.m;
		mat z(n, m);
		for (int i = 0; i < n; i++)
			for (int j = 0; j < m; j++)
				z.M[i][j] = x.M[i][j] * y.M[i][j];
		return z;
	}
	mat operator ~ () const & { // transpose the Matrix
		mat z(m, n);
		for (int i = 0; i < m; i++)
			for (int j = 0; j < n; j++)
				z.M[i][j] = M[j][i];
		return z;
	}
	void print() { // print the Matrix
		for (int i = 0; i < n; i++) {
			for (int j = 0; j < m; j++) {
				printf("%.2lf ", M[i][j]);
			}
			putchar('\n');
		}
		putchar('\n');
	}
}MAT;
struct layer { // Layer of the Network
	mat a, w, b, z;
	int id;
	layer() {}
	layer(int id) : id(id) {
		a = mat(N[id], 1);
		if (id) {
			w = mat(N[id], N[id-1]);
			b = mat(N[id], 1);
		}
	}
}baseNet[L]; // basic network
db getrand() { return 1.0 * rand() / RAND_MAX; }
void init() { // initialize Training Data
	freopen("test.in", "r", stdin);
	for (int i = 0; i < T; i++) {
		for (int j = 0; j < IN; j++) {
			scanf("%lf", &image[i][j]);
			image[i][j] /= 255;
		}
	}
	fclose(stdin);
	freopen("test.out", "r", stdin);
	for (int i = 0; i < T; i++) scanf("%d", &ans[i]);
	fclose(stdin);
	printf("Reading complete!\n");
	// image Input TEST
	//for (int i = 0; i < 784; i++) {
	//	printf("%d ", (int)(image[0][i] * 255));
	//	if ((i+1) % 28 == 0) {
	//		putchar('\n');
	//	}
	//}
}
mat f(mat &x) { // activate function (sigmoid)
	mat z(x.n, x.m);
	for (int i = 0; i < x.n; i++) {
		for (int j = 0; j < x.m; j++) {
			db t = x.M[i][j];
			z.M[i][j] = 1.0 / (1 + exp(-t));
		}
	}
	return z;
}
mat _f(mat &x) { // Derivative of activate function 
	mat z(x.n, x.m);
	for (int i = 0; i < x.n; i++) {
		for (int j = 0; j < x.m; j++) {
			db t = x.M[i][j];
			z.M[i][j] = 1.0 / (exp(t) + exp(-t) + 2);
		}
	}
	return z;
}
// Id of Checking Data
int CK(int id) { // return Output
	layer net[L];
	for (int i = 0; i < L; i++) net[i] = baseNet[i];
	// initialize Input & Desired Data
	for (int i = 0; i < IN; i++) net[0].a.M[i][0] = image[id][i];
	// Forward
	for (int l = 1; l < L; l++) {
		net[l].z = net[l].w * net[l-1].a + net[l].b;
		net[l].a = f(net[l].z);
	}
	double mx = 0;
	int out;
	for (int i = 0; i < OUT; i++) {
		if (net[L-1].a.M[i][0] > mx) {
			mx = net[L-1].a.M[i][0];
			out = i;
		}
	}
	return out;
}
void ANN() { // Artificial Neural Network
	// initialize the struct of Network
	for (int i = 0; i < L; i++) baseNet[i] = layer(i);
	if (freopen("Result.in", "r", stdin) == NULL) { // initialize w and b randomly
		freopen("/dev/tty", "w", stdout);
		printf("Randomly initialization\n");
		for (int l = 1; l < L; l++) {
			for (int i = 0; i < N[l]; i++) {
				for (int j = 0; j < N[l-1]; j++)
					baseNet[l].w.M[i][j] = getrand() * 10 - 5;
				baseNet[l].b.M[i][0] = getrand() * 40 - 20;
			}
		}
	} else { // Using last Learning Data
		freopen("/dev/tty", "w", stdout);
		printf("Get Result.in\n");
		int rL;
		scanf("%d", &rL);
		assert(L == rL);
		vi rN(L);
		for (int i = 0; i < L; i++) {
			scanf("%d", &rN[i]);
			assert(rN[i] == N[i]);
		}
		for (int l = 1; l < L; l++) {
			for (int i = 0; i < N[l]; i++)
				for (int j = 0; j < N[l-1]; j++)
					scanf("%lf", &baseNet[l].w.M[i][j]);
			for (int i = 0; i < N[l]; i++)
				scanf("%lf", &baseNet[l].b.M[i][0]);
		}
		fclose(stdin);
	}
	int yes = 0;
	vi perm(T);
	for (int i = 0; i < T; i++) perm[i] = i;
	random_shuffle(perm.begin(), perm.end());
	for (int i = 0; i < T; i++) {
		if (CK(i) == ans[i]) yes++;
	}
	freopen("/dev/tty", "w", stdout);
	printf("%lf", 1.0 * yes / T);
}
signed main() {
	srand(time(NULL));
	init();
	ANN();
	return 0;
}
```

(My code-folding plugin broke, so this will have to do for now 😢)

#### Training Results

With multithreaded computation, the first run roughly converged after 5 hours, reaching a final accuracy of `81%` (honestly, for a first try I think that's pretty decent), whereas other implementations can reach over `90%`. I've still been running experiments over the past few days, hoping to improve it further.

Finally, after continuous tweaking (I spent ages modifying the multithreading logic with zero effect on convergence), I found the real reason lay in parameter initialization. Once I initialized the parameters in $[-1,1]$, the final accuracy reached `94%` (taking less than 20 minutes and only 200 epochs to reach this accuracy)—finally verifying that my implementation has no bugs! 🎉
