---
title: Simple Music Generation Using Recurrent Neural Networks (RNN)
hide: true
lang: en
math: true
abbrlink: 42812-en
date: 2022-08-24 08:50:41
index_img:
banner_img:
category:
 - Machine Learning
tags:
 - RNN
---

# Recurrent Neural Networks

## Introduction

Recurrent Neural Networks (RNNs) are an improvement over feedforward fully connected neural networks. In a fully connected neural network, the input dimension is fixed once the network architecture is determined, and it cannot capture potential dependencies between features. Recurrent neural networks support inputs of arbitrary length and can model relationships across features, which is also referred to as the memory of a neural network.

A standard RNN has short-term memory. Using a gating mechanism enables longer memory—as in LSTM and GRU—which helps address the vanishing and exploding gradient problems over long sequences, also known as the **long-range dependency problem**.

## RNN

To overcome the inability of feedforward fully connected neural networks to handle order-dependent feature inputs, short-term memory can be introduced: using neurons **with self-feedback** to process **sequential data** of arbitrary length.

Sequential data: data with temporal correlations, where $x_1,x_2,\cdots,x_t$ are sequentially correlated in time—meaning that at each time step $t$, the neural network only has access to data up to time $t$, namely the feature inputs $x_t, x_{t-1}, \cdots, x_1$.
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKU00.png" alt="Simplified RNN structure" style="zoom:60%;" />
</p>


The figure above shows the general structure of an RNN, which looks very simple. We can express it using mathematical notation and unfold it as shown below:
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKwkT.png" alt="General RNN structure" style="zoom:60%;" />
</p>


The activation $h_t$ of the neurons in the hidden layer is called the hidden state, defined as
$$
h_t = \begin{cases}f(h_{t-1}, x_t),&\quad t\geqslant1,\\0,&\quad t=0.\end{cases}
$$
where $f(\cdot)$ is a nonlinear function, which can be a complex feedforward network or a simple sigmoid function. Different choices of $f(\cdot)$ yield different variants of RNNs.

## Simple Recurrent Network

Simple Recurrent Network (SRN). Let $x_t\in\mathbb{R}^M$ be the input at time step $t$ and $h_t\in \mathbb{R}^D$ be the hidden state (activation). Then
$$
\begin{cases}
y_t = Vh_t\\
z_t=Uh_{t-1}+Wx_t+b\\
h_t = f(z_t)
\end{cases}
$$
where $U\in\mathbb{R}^{D\times D}$ and $W\in\mathbb{R}^{D\times M}$ are weight matrices—the former is also called the state-to-state matrix and the latter the state-to-input matrix—$b\in\mathbb{R}^D$ is the bias vector, and $f(\cdot)$ is a nonlinear function (sigmoid or tanh). This is illustrated below (the boxes denote nonlinear transformations):
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKgn1.png" alt="Simple recurrent neural network structure" style="zoom:60%;" />
</p>


Below are two theorems related to RNNs (see the relevant papers for proofs). Roughly speaking, they mean that an RNN can describe how all points in a given space evolve over time (a dynamical system).

> Theorem 1 (Universal Approximation Theorem for RNNs, Haykin): A fully connected RNN can approximate any nonlinear dynamical system to an arbitrary degree of accuracy.
>
> Theorem 2 (Turing Completeness): A fully connected RNN using sigmoid-type activation functions can simulate any Turing machine (solving all computable problems).

## Applications of RNNs

### 1. Text Classification (Sequence-to-Class)

Sample features: a time series $\boldsymbol{x}=(x_1,\cdots,x_T)\in\mathbb{R}^T$ of length $T$; label: class $y\in\{1, 2,\cdots, c\}$. Text data can be fed as input, and the output of the RNN is connected to a fully connected neural network for classification. Two possible network architectures are shown below:
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKJ6s.png" alt="Sequence-to-class model" style="zoom:60%;" />
</p>


Code implementation: [Sentiment Analysis - Using an RNN to Classify Movie Reviews as Positive or Negative](https://github.com/wty-yy/DeepLearing-Summer/blob/master/TensorFlow/Part4%20Recurrent%20Neural%20Networks/Text%20Classification.ipynb).

### 2. Part-of-Speech Tagging (Sequence-to-Sequence, Synchronous)

There is a one-to-one correspondence between the number of input variables and output variables. Sample features: a time series $\boldsymbol{x} = (x_1, \cdots, x_T)\in\mathbb{R}^T$ of length $T$; labels: $\boldsymbol{y} =(y_1,\cdots,y_T) \in \mathbb{R}^T$. The network architecture is shown below:
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKGlj.png" alt="Synchronous sequence-to-sequence model" style="zoom:60%;" />
</p>


### 3. Machine Translation (Sequence-to-Sequence, Asynchronous)

This sequence-to-sequence architecture is also called Encoder–Decoder. There is no strict one-to-one alignment and the input and output do not need to have the same length. Sample features: a time series $\boldsymbol{x} = (x_1,\cdots,x_T)\in\mathbb{R}^T$ of length $T$; labels: $\boldsymbol{y} = (y_1, \cdots, y_M)\in \mathbb{R}^M$. The network architecture is shown below:
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkK8pQ.png" alt="Asynchronous sequence-to-sequence model" style="zoom:60%;" />
</p>


$$
\begin{cases}
h_t = f_1(h_{t-1}, x_t),&\quad t\in[1, T],\\
h_{T+t}=f_2(h_{T+t-1}, \hat{y}_{t-1}),&\quad t\in[1, M],\\
\hat{y}_t=g(h_{T+t})&\quad t\in[1,M],\\
h_0=\hat{y}_0=0.
\end{cases}
$$

## Long Short-Term Memory Network

The Long Short-Term Memory Network (LSTM) is a variant of the simple RNN with a longer memory span. Because a simple RNN shares the same weight matrix $U$ across the entire network and follows $h_t = f(Uh_{t-1}+Wx_t + b)$, when $||U||_2 < 1$, the hidden state $h_t\to 0\ (t\to\infty)$ (vanishing gradient), whereas when $||U||_2 > 1$, the hidden state $h_t\to\infty\ (t\to\infty)$ (exploding gradient). Consequently, a simple RNN cannot capture dependencies between hidden states separated by long time intervals. To solve this problem, the LSTM algorithm was introduced.

LSTM introduces a gating mechanism consisting of a forget gate $f_t$, an input gate $i_t$, an output gate $o_t$, a new internal state $c_t\in\mathbb{R}^D$ for linear recurrent information propagation, an external state $h_t\in\mathbb{R}^D$ for output, and a candidate state $\tilde{c}_t\in\mathbb{R}^D$. They satisfy the following equations:
$$
\left\{\begin{aligned}
\tilde{c}_t =&\ \tanh(W_cx_t+U_ch_{t-1}+b_c),\\
f_t =&\ \sigma(W_fx_t+U_fh_{t-1}+b_f),\\
i_t =&\ \sigma(W_ix_t+U_ih_{t-1}+b_i),\\
o_t =&\ \sigma(W_ox_t+U_oh_{t-1}+b_o),\\
c_t =&\ f_t\odot c_{t-1}+i_t\odot\tilde{c}_t,\\
h_t =&\ o_t\odot \tanh(c_t).
\end{aligned}\right.\iff
\left\{\begin{aligned}
\left[\begin{matrix}\tilde{c}_t\\f_t\\i_t\\o_t\end{matrix}\right]=&\ \left[\begin{matrix}\tanh\\\sigma\\\sigma\\\sigma\end{matrix}\right]\left(W\left[\begin{matrix}x_t\\h_{t-1}\end{matrix}\right]+b\right)\\
c_t =&\ f_t\odot c_{t-1}+i_t\odot\tilde{c}_t,\\
h_t =&\ o_t\odot \tanh(c_t).
\end{aligned}\right.
$$
<p style="text-align: center;">
<img src="https://s1.ax1x.com/2022/11/13/zkKa7V.png" alt="LSTM" style="zoom:15%;" />
</p>


The gating mechanism here is not a traditional binary 0–1 gate, but rather a "soft" gate taking values in $(0,1)$ to filter information. Each gate has a specific role:

- The forget gate $f_t$ controls how much information from the previous internal state $c_{t-1}$ should be forgotten. When $f_t=0$, historical information is completely cleared.
- The input gate $i_t$ controls how much information from the current candidate state $\tilde{c}_t$ should be preserved. When $f_t=1$ and $i_t=0$, information from the previous time step is copied verbatim.
- The output gate $o_t$ controls how much information from the current internal state $c_t$ should be output to the external state $h_t$.

This algorithm only extends short-term memory by lengthening the update horizon of $h_t$: rather than updating $h_t$ directly, it slows down the update rate through the intermediate memory cell $c_t$. However, it still cannot achieve true long-term memory (retaining information over extremely long horizons), which is why it is called a Long Short-Term Memory network.

## Code Implementation

Full code: [Music Generation - Using an RNN to Compose Music from Irish Folk Tunes](https://github.com/wty-yy/DeepLearing-Summer/blob/master/MIT%206S191/Lab1/Part2_Music_Generation.ipynb).

The specific process can be divided into the following steps:

1. Preprocess the dataset:
- Build a vocabulary `vacab`, assigning indices sorted by frequency and converting strings into numbers.
- Construct training batches with two parameters: `sequence_length` and `batch_size`. The starting index `start` of each sample sequence in a batch is randomly sampled from `[0,n-len-1]`, where `n=vacab_size` is the vocabulary size. Each sample's input features are the substring `[start, start+len-1]`, and its target labels are the substring `[start+1, start+len]`.

2. Build the model: Embedding layer with parameter `embedding_dimensionality` $\to$ LSTM layer with parameter `rnn_units` $\to$ Dense layer with parameter `units=vacab_size`.

3. Define the loss function using cross-entropy. Configure hyperparameters: `training_iterations` and `learning_rate`. Build the training function:
- Use `tf.GradientTap` to watch the variables and compute $\mathcal{L}(y, \hat{y})$.
- Compute $\frac{\partial\mathcal{L}}{\partial W}$, where $W$ represents all trainable parameters `model.trainable_variables`.
- Update the gradients using `optimizer`.
- Start training: run the training function for `training_iterations` iterations, visualize progress with `tqdm`, and save the model at checkpoints.

4. Generate music: starting from a seed string `start_text` as the beginning of the predicted sequence, use `tf.random.categorical` to sample a predicted value from the output probability distribution, and feed it as the input for the next prediction step.