---
title: A Simple Face Recognition Model Based on CNN and Debiasing Variational Autoencoder (DB-VAE)
hide: true
lang: en
math: true
abbrlink: 52484-en
date: 2022-08-24 09:03:24
index_img:
banner_img:
category:
 - Machine Learning
tags:
 - RNN
 - VAE
---

# Convolutional Neural Networks

## Introduction

**Convolutional Neural Networks** (CNN, ConvNet) are characterized structurally by local connectivity, weight sharing, and spatial pooling. Primarily designed for image processing, CNNs draw inspiration from the biological concept of the **receptive field**—visual neurons respond only to stimuli within a localized region, effectively computing a weighted average over that region. Mathematically, this operation corresponds to convolution.

## Convolution

Here, convolution refers to the **discrete** form of convolution.

### 1D Convolution

Let $\{w_i\}$ and $\{x_i\}$ be two sequences, with $k\in\mathbb{R}$. The finite convolution of $\{w_i\}$ and $\{x_i\}$ is defined as the sequence
$$
y_t = \sum_{k=1}^Kw_kx_{t-k+1},\quad(t\geqslant K)
$$
where $\{w_i\}$ is called the **filter** or **convolution kernel**, $\{x_i\}$ is the **signal sequence**, and $K$ is the **filter length**.

If we represent the sequences as functions: $w(i) = w_i\ (1\leqslant i\leqslant K),\ x(i) = x_i\ (1\leqslant i),\ y(t) = y_t\ (K\leqslant t)$, then the definition above can be viewed as zero-padding $\{w_i\}$ and $\{x_i\}$ over $\mathbb{R}$, i.e., $w(i) = \begin{cases}w_i,&\quad1\leqslant i\leqslant K,\\0,&\quad\texttt{otherwise}.\end{cases}$ This can be illustrated more intuitively as follows:
$$
\begin{matrix}
i=&\cdots,&-1,&0,&1,&2,&\cdots,&K,&K+1,&K+2,&\cdots\\
w(i)=&\cdots,&0,&w_1,&w_2,&w_3,&\cdots,&w_K,&0,&0,&\cdots\\
x(i)=&\cdots,&0,&x_1,&x_2,&x_3,&\cdots,&x_K,&x_{K+1},&x_{K+2},&\cdots\\
\end{matrix}
$$
The convolution of two discrete sequences $\{w_i\}$ and $\{x_i\}$ is defined as:
$$
\begin{aligned}
w*x :=&\ \sum_{i=-\infty}^\infty w_ix_{t-i+1}\xlongequal{i = t-j+1}\sum_{j=-\infty}^\infty x_jw_{t-j+1}=x * w\\
=&\ \sum_{i=1}^Kw_ix_{t-i+1}
\end{aligned}
$$
From Equation $(3)$, we see that convolution is commutative, and Equation $(4)$ shows that the finite convolution defined in Equation $(1)$ is simply the convolution under zero-extension of the sequences, truncated to the segment $t\geqslant K$.

Convolution is highly effective in signal processing, as different convolution kernels can extract different features from a signal. Below are a few simple examples:

1. Simple moving average: $w = [1/k,\ 1/k,\ \cdots,\ 1/k]$ (used to smooth out random fluctuations in time-series data).

2. Second-order derivative approximation: $w=[1,\ -2,\ 1]$. From numerical analysis, for a twice-differentiable continuous function $x(t)$, we have the approximation
   $$
   x''(t) \approx \frac{x(t-h)-2x(t)+x(t+h)}{h^2}\xlongequal{\text{let }h=1}x(t-1)-2x(t)+x(t+1)
   $$

### 2D Convolution

Commonly used in image processing. Suppose an image is $x\in\mathbb{R}^{M\times N}$ and a convolution kernel is $w\in\mathbb{R}^{U\times V}$, typically with $U\ll M, V\ll N$. By analogy with 1D convolution, 2D convolution is defined as:
$$
y_{st} = \sum_{i=1}^U\sum_{j=1}^Vw_{ij}x_{s-i+1,t-j+1}=\sum_{i=-\infty}^\infty\sum_{j=-\infty}^\infty w'_{ij}x'_{s-i+1,t-j+1}=:w*x
$$
where $w'_{ij}$ and $x'_{ij}$ denote the zero-extensions of $w_{ij}$ and $x_{ij}$, respectively, and we write $y=w * x\in\mathbb{R}$. The figure below shows the effects of applying several different convolution kernels to an image:

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKbnI.png" alt="Effects of different convolution kernels" style="zoom:60%;" />
</p>

### Cross-Correlation

In machine learning and image processing, convolution primarily works by sliding a kernel across an image to produce a new feature map. Computing standard mathematical convolution requires flipping the kernel—i.e., rotating it by $\pi$. Since this flip is redundant when kernel weights are learned, computers typically implement convolution as **cross-correlation**, which directly computes the element-wise dot product between the kernel and the input patch.

Given an image $x\in\mathbb{R}^{M\times N}$ and a convolution kernel $w\in\mathbb{R}^{U\times V}$, their cross-correlation is:
$$
y_{st} = \sum_{i=1}^U\sum_{j=1}^Vw_{ij}x_{s+i-1,t+j-1} = \sum_{i=-\infty}^\infty\sum_{j=-\infty}^\infty w'_{ij}x'_{s+i-1,t+j-1}=:w\otimes x
$$
Comparing with Equation $(6)$, the only difference between cross-correlation and convolution is whether the kernel is flipped—that is, $w\otimes x = \text{rot}(w)*x$, where $\text{rot}(w)$ denotes rotating the matrix $w$ by $\pi$. For this reason, cross-correlation is also referred to as unflipped convolution.

### Variants of Convolution

Building on basic convolution, we can introduce **stride** and **zero padding** to increase flexibility when extracting image features.

- **Stride** refers to the step size at which the convolution kernel slides across the input.
- **Zero Padding** refers to padding the borders of the input matrix with zeros.

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKTcd.png" alt="Stride and zero padding" style="zoom:15%;" />
</p>

Suppose the input vector to a convolutional layer has dimension $M$, the kernel size is $K$, the stride is $S$, and $P$ zeros are padded on both ends of the input. Then the output vector dimension is $(M-K+2P)/S+1$.

There are three common types of convolution:

1. **Narrow Convolution**: $S=1, P=0$, giving an output dimension of $M-K+1$ (standard unpadded convolution).
2. **Wide Convolution**: $S=1, P=K-1$, giving an output dimension of $M+K-1$.
3. **Equal-Width Convolution**: $S=1, P=(K-1)/2$, giving an output dimension of $K$. Panel $(b)$ above illustrates an equal-width convolution.

## Convolutional Neural Network Architecture

### Convolutional Layer

The purpose of a convolutional layer is to extract local features. The matrix fed into a convolutional layer is called the **input feature**, and the resulting output is called the **output feature**, or **feature map**.

In a typical color image, each pixel consists of three primary color channels (RGB, so $3$ channels). Assuming an image has width $N$, height $M$, and $D$ color channels, we have $x\in\mathbb{R}^{N\times M\times D}$. Because pixel values are usually unsigned $8$-bit integers ($x_{ijk}\in[0,255]$), we also have $x\in[0,255]^{N\times M\times D}$. After **normalization**, i.e., $x\leftarrow x / 256$, we obtain $x\in[0, 1)^{N\times M\times D}$.

In a convolutional layer, suppose each kernel has spatial size $U\times V$, and there are $P$ kernels associated with each input channel. Then the kernel tensor is $w\in\mathbb{R}^{U\times V\times P\times D}$, where $w_{d,p}$ denotes the $p$-th kernel on the $d$-th channel. Since each set of kernels across the $D$ channels produces an output feature map $y_p$, there are $P$ output feature maps in total, yielding $y\in\mathbb{R}^{N'\times M'\times P}$, where $N'\times M'$ are the spatial dimensions after convolving the $N\times M$ input with a $U\times V$ kernel. See the diagram below for intuition.

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkK7jA.png" alt="3D structure of a convolutional layer" style="zoom:15%;" />
</p>

### Pooling Layer

The **pooling layer**, also known as the **subsampling layer**, further selects and aggregates features from the feature maps output by a convolutional layer, reducing both feature dimensionality and parameter count.

Let the input to the pooling layer be $x\in\mathbb{R}^{N\times M\times D}$. For the 2D feature map $x^d$ of each channel, we partition it into a collection of regions $\{R_{ij}^d\}$ satisfying $\bigcup_{ij} R_{ij}^d\subset\{x_{ij}\}$, which may be disjoint or overlapping. **Pooling** refers to summarizing each region via a **downsampling** operation.

Two common pooling operations are:

1. **Maximum Pooling (Max Pooling)**: For a region $R^d_{ij}$, select the maximum activation value within the region as its representation:
   $$
   y^d_{ij} = \max_{x\in R^d_{ij}}x
   $$

2. **Mean Pooling (Average Pooling)**: Take the average of all activation values within the region as its representation:
   $$
   y_{ij}^d=\frac{1}{|R_{ij}^d|}\sum_{x\in R_{ij}^d}x
   $$
   where $|R_{ij}^d|$ denotes the cardinality of the set $R_{ij}^d$, i.e., the number of elements in that region.

### General Architecture of CNNs

A classic CNN is constructed by stacking convolutional layers, pooling layers, and fully connected layers, as shown below. A **convolutional block** consists of $M$ consecutive convolutional layers followed by $b$ pooling layers ($M$ is typically $2\sim 5$, with kernel sizes or channel counts increasing across layers, and $b$ is usually $0$ or $1$). A CNN stacks $N$ consecutive convolutional blocks and then connects to $K$ fully connected layers ($N$ is typically $1\sim 100$ or more, and $K$ is usually $0\sim 2$).

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKo1H.png" alt="Classic convolutional neural network architecture" style="zoom:15%;" />
</p>

Convolutional kernels in CNNs are typically $2\times 2$ or $3\times 3$, with larger channel counts such as $32$ or more. Since setting a larger stride in convolution can directly reduce the spatial size of the output feature maps, pooling layers have become less critical and can often be replaced by strided convolutions.

## Code Implementation

Full code: 1. [Digit Recognition Based on a Feedforward Fully Connected Neural Network](https://github.com/wty-yy/DeepLearing-Summer/blob/master/TensorFlow/Part2%20Neural%20Networks/Neural%20Networks%20writing%20number.ipynb); 2. [Digit Recognition Based on RNN (with Data Augmentation)](https://github.com/wty-yy/DeepLearing-Summer/blob/master/TensorFlow/Part2%20Neural%20Networks/Neural%20Networks%20writing%20number%20improved.ipynb).

The first version is a minimal fully connected neural network. It is simple to implement and already achieves over $95\%$ accuracy on the dataset, but it performs poorly on custom handwritten digit inputs. Therefore, in the second version, alongside incorporating an RNN, we applied **data augmentation**.

Put simply, data augmentation adds noise and slight random perturbations to existing dataset images before feeding them into the training set, thereby improving model robustness. Common perturbations include rotation, translation, stretching, and scaling. The figure below shows several examples, with the original image on the far left and transformed variants to the right.

![Data Augmentation](https://s1.ax1x.com/2022/11/13/zkKI9e.png)

After optimization, the model reaches $98\%$ accuracy or higher and performs remarkably well on custom digit inputs.

![Custom Digit Recognition Results](https://s1.ax1x.com/2022/11/13/zkKqBt.png)

# Unsupervised Learning

## Variational Autoencoder

The **Variational AutoEncoder** (VAE) is a model that learns latent feature representations of images in a completely unsupervised manner.

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkMV4U.jpg" alt="VAE architecture" style="zoom:50%;" />
</p>

As illustrated above and covered in MIT 6.S191 Lecture 4, a VAE learns latent representations of input data via an **Encoder-Decoder** architecture. In computer vision, the **encoder network** takes input images and encodes them into a **mean** $\mu$ and a **standard deviation** $\sigma$. Together, these two parameters define a **latent space** (a probability distribution, typically a **Gaussian distribution**). We then **sample** randomly from this distribution to obtain a vector of **latent variables**, which the **decoder network** decodes to reconstruct the input image. Our goal is for the reconstructed output to match the original input image as closely as possible.

Let the input image be $x$. The encoding process computes the posterior distribution $q_\phi(z|x)$ (the latent space), samples a latent code $z$ from $q_\phi(z|x)$, and decodes $z$ to produce $\hat{x}$; the decoder can likewise be abstracted as a probabilistic model $p_\theta(x|z)$. We want the reconstructed image to differ as little as possible from the input image—meaning $||x-\hat{x}||^2$ (or the chosen reconstruction loss) should be as small as possible—while also encouraging the latent distribution $q_\phi(z|x)$ to approximate a prior distribution $p(z)$ by minimizing $D\big(q_\phi(z|x)||p(z)\big)$, where $D(q||p)$ measures the divergence between two probability distributions, usually chosen as the KL divergence.

During training, a VAE helps identify which latent variables are most informative for representing the data. Below, we examine the two key components of the VAE loss function and discuss how gradients are backpropagated to update its parameters.

### VAE Loss Function

The latent space is a probability distribution over latent variables from which we sample $z$. To keep the latent variables continuous and prevent their distribution from scattering excessively, we regularize the learned latent distribution $\mathcal{N}(\mu,\sigma^2I)$ toward a standard Gaussian distribution $\mathcal{N}(0, I)$. This requires a first loss term to update the learnable parameters. In addition, after reconstructing the image from these latent samples, the VAE must measure how well the reconstruction matches the original input, which requires a second loss term. Consequently, the VAE loss function consists of two terms:

1. **Latent Loss** $L_{KL}$: Measures how closely the latent distribution matches the **standard Gaussian distribution**, defined via the Kullback–Leibler (KL) divergence.

2. **Reconstruction Loss** $L_{x}(x, \hat{x})$: Measures how closely the reconstructed image matches the input image, defined here using the $L^1$ norm.

Expression for the latent loss (KL divergence, where $\mu$ and $\sigma$ are the encoded mean and standard deviation):

$$
L_{KL}(\mu, \sigma) = \frac{1}{2}\sum_{j=0}^{k-1}(\sigma_j + \mu_j^2-1-\log\sigma_j)
$$

Expression for the reconstruction loss ($L^1$ norm, where $x$ is the input feature and $\hat{x}$ is the reconstructed output):

$$
L_x(x,\hat{x}) = ||x-\hat{x}||_1
$$

Combining both terms, the total VAE loss is:

$$
L_{VAE} = c\cdot L_{KL} + L_x(x, \hat{x})
$$

where $c$ is a weighting coefficient on the latent loss that controls the strength of regularization.

### Reparameterization Trick

A VAE relies on the **Reparameterization Trick** to sample latent variables. Because $z\sim q(z|x)$ is stochastic, backpropagation cannot directly differentiate through a random sampling node. The reparameterization trick decouples the stochasticity from the network parameters so that gradients can flow during gradient descent. Since $q(z|x)$ is modeled as a Gaussian distribution with predicted mean $\mu$ and standard deviation $\sigma$, a latent variable $z\sim \mathcal{N}(\mu, \sigma^2I)$ can be obtained by shifting and scaling a multivariate standard normal distribution $\varepsilon\sim \mathcal{N}(\mu,I)$:

$$
z = \mu + \text{e}^{\frac{1}{2}\log\sum}\circ \varepsilon
$$

where $\sum = \sigma^2 I$ is the covariance matrix of the random variable $z$.

## Debiasing Variational Autoencoder

The **Debiasing Variational AutoEncoder** (DB-VAE) is an enhanced variant of the traditional VAE that adds **debiasing** via **adaptive resampling**—automatically selecting under-represented samples for repeated training to mitigate latent biases in the training set. For example, in a face recognition dataset, most images may be frontal faces while profile faces are scarce. If all images are trained uniformly, the resulting model will perform better on frontal faces than on profile faces; this is **data bias**. There are two ways to address such bias: manually curating and oversampling under-represented data, which is tedious and relies on knowing which attributes are biased in advance; or letting the model automatically identify under-represented examples and adjust their sampling frequency, which is the core contribution of DB-VAE. The architecture of DB-VAE is shown below (image source: [Uncovering and Mitigating Algorithmic Bias through Learned Latent Structure](http://introtodeeplearning.com/AAAI_MitigatingAlgorithmicBias.pdf)).

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkMm34.png" alt="DB-VAE architecture" style="zoom:35%;" />
</p>

Notice that the encoder in DB-VAE outputs a dedicated **supervised variable** $z_0$—for instance, indicating whether an input image contains a face. A standard VAE has no such supervised output, which is the key architectural distinction between DB-VAE and a conventional VAE.

When a dataset contains both face and non-face images, we only want to learn latent variables related to faces (to debias the face distribution) while simultaneously solving the binary classification task. Therefore, we ensure that the model learns the unsupervised latent representation $q_{\phi}(z|x)$ **only for face images** alongside the supervised classification output $z_0$, whereas for non-face images it only outputs the supervised prediction $z_0$.

### DB-VAE Loss Function

We modify the DB-VAE loss function so that it depends on whether an input image is a face.

For face images, the loss consists of two terms:

1. Standard VAE loss $L_{VAE}$: combining the latent loss and the reconstruction loss.

2. Classification loss $L_y(y, \hat{y})$: standard binary cross-entropy loss.

In contrast, for non-face images, the loss contains only the classification term. Thus, the overall DB-VAE loss is:

$$
L_{total}=  L_y(y, \hat{y}) + \chi_{image}(y)\cdot L_{VAE}
$$

where $\chi_{image}(y) = \begin{cases}1, &\quad y=1,\ \text{training sample is a face image},\\ 0, &\quad y=0,\ \text{training sample is a non-face image.}\end{cases}$

### Adaptive Resampling

Recall the DB-VAE architecture: as images pass through the network, the encoder learns an estimate of the latent space $q_\phi(z|x)$. We want to increase the relative training frequency of rare samples by sampling more heavily from under-represented regions of the latent space. We can approximate the marginal distribution of each learned latent variable using its empirical frequency histogram; by the **Central Limit Theorem** (which states that normalized sums of random variables converge toward a Gaussian distribution), this empirical distribution approximates the underlying latent distribution. From these estimated frequencies, we invert the probability of each sample (boosting the resampling weight of low-frequency samples) and normalize across the dataset to obtain the adaptive resampling distribution.

## Code Implementation

[Full Code & Walkthrough - Face Detection VAE](https://github.com/wty-yy/DeepLearing-Summer/blob/master/MIT%206S191/Lab2/Part2_Face_Detection_VAE.ipynb).

The goal is to classify whether an input photograph contains a human face. Two datasets are used:

1. Positive training set: [CelebA Dataset](http://mmlab.ie.cuhk.edu.hk/projects/CelebA.html), containing over 200,000 celebrity face images.

2. Negative training set: [ImageNet](http://www.image-net.org/), which offers a wide variety of object categories from which we draw non-face negative samples. Skin tones are categorized via the [Fitzpatrick scale](https://zhuanlan.zhihu.com/p/283280052) to label face images as "Lighter" or "Darker".

We then evaluate both a standard CNN and DB-VAE on face detection; the figure below illustrates the performance improvement after debiasing.

<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkMeCF.png" alt="Comparison between CNN and DB-VAE" style="zoom:40%;" />
</p>

The images below demonstrate the VAE's smooth image interpolation capability (face morphing): the sharp images on the far left and right are the input faces, while the blurrier intermediate images are reconstructions generated by the VAE.

![Latent Space Interpolation Results](https://s1.ax1x.com/2022/11/13/zkuDsI.png)
