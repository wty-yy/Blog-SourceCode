---
title: CTC Loss and CRNN Implementation for OCR
hide: true
lang: en
math: true
abbrlink: 62694-en
date: 2023-10-13 20:27:06
index_img:
banner_img:
category:
  - CVPR
tags:
---

> Here we perform OCR (image text recognition) using a deep neural network with CNN + CTC loss. While the classic CRNN architecture can be used, I opted for a fully convolutional network here—since the text sequences are relatively short, I chose not to model sequential dependencies and omitted the LSTM layers.

References:

1. [(CTC loss) Connectionist Temporal Classification: Labelling Unsegmented Sequence Data with Recurrent Neural Networks](https://www.cs.toronto.edu/~graves/icml_2006.pdf)
2. [(CRNN) An End-to-End Trainable Neural Network for Image-based Sequence Recognition and Its Application to Scene Text Recognition](https://arxiv.org/pdf/1507.05717.pdf)
3. [YC Note - OCR: CRNN+CTC Open-Source Implementation and Detailed Analysis](https://ycc.idv.tw/crnn-ctc.html)
4. [Zhihu - jax: CTC Loss Implementation and Optimization](https://zhuanlan.zhihu.com/p/556393593)

# OCR Detection

In the OCR detection problem, let the dataset be $D=\{(x_i, l_i)\}_{i=1}^M$, where $x_i$ denotes an input image and $l_i$ denotes its corresponding text string. Assume all input images are grayscale images of fixed width and height $W\times H$.

> Note: Here $x_i$ represents a cropped image bounding box containing a single line of text (as shown below) obtained from an object detector—that is, the image is guaranteed to contain text. Object detection models such as YOLO, R-CNN, SSD, etc. can be used for this stage.

<div style="display: flex;">
  <div style="flex: 16.66%; padding: 5px; display: flex; justify-content: center; align-items: center;">
    <img src="/figures/computer/CVPR/ctc_loss/1_pontifically.jpg" alt="1_pontifically">
  </div>
  <div style="flex: 16.66%; padding: 5px; display: flex; justify-content: center; align-items: center;">
    <img src="/figures/computer/CVPR/ctc_loss/2_Senoritas.jpg" alt="2_Senoritas">
  </div>
  <div style="flex: 16.66%; padding: 5px; display: flex; justify-content: center; align-items: center;">
    <img src="/figures/computer/CVPR/ctc_loss/3_JERKIER.jpg" alt="3_JERKIER">
  </div>
  <div style="flex: 16.66%; padding: 5px; display: flex; justify-content: center; align-items: center;">
    <img src="/figures/computer/CVPR/ctc_loss/4_underbellies.jpg" alt="4_underbellies">
  </div>
  <div style="flex: 16.66%; padding: 5px; display: flex; justify-content: center; align-items: center;">
    <img src="/figures/computer/CVPR/ctc_loss/5_minion.jpg" alt="5_minion">
  </div>
  <div style="flex: 16.66%; padding: 5px; display: flex; justify-content: center; align-items: center;">
    <img src="/figures/computer/CVPR/ctc_loss/6_embracing.jpg" alt="6_embracing">
  </div>
</div>

Let the total character set size in the dataset be $C$ (including a blank token used as a placeholder). Consider a sample $(x,l)$ where the text string $l$ has length $N$, and let the deep neural network be $f(x,\theta)$. Leveraging the translation equivariance of convolutions, we compress the output of $f$ into $C$-dimensional features of height $1$ and width $T$. Thus, the $i$-th column of the output corresponds to the information from the $i$-th slice when the original $W\times H$ image is evenly divided into $W'$ horizontal regions (the spatial extent of each slice is known as the convolutional receptive field):
$$
f:\R^{W\times H}\to \R^{T\times 1\times C}
$$
In other words, if the text in our image is arranged horizontally in a single line and $T$ divides the image finely enough, then for the $i$-th character in the original image, $\exists t_i\in \{1,\cdots,T\}$ such that the feature vector $f(x;\theta)_{t,1}$ corresponds to that character. In the diagram below, the Feature Sequence represents $f(x;\theta)$, and the receptive field of each feature vector corresponds to the region in the image indicated by the dashed lines:
<div style="text-align: center;">
    <img src="/figures/computer/CVPR/ctc_loss/receptive_field.png" alt="receptive field" style="height: 200px">
</div>

Moreover, since the network output is $f(x;\theta)_{t}\in\R^{C}$, applying $softmax$ directly yields the character probability distribution at that position. However, an obvious issue arises here: the number of predicted feature steps $T$ is guaranteed to be larger than the text length $N$, which leads to many blank tokens and repeated characters (adjacent receptive fields may recognize the same character). For example:

Denote the blank token by $\varepsilon$. Suppose the ground-truth label is $l = \text{CAT}$, so $N=3$. A well-trained model might output
$$
f(x;\theta) = \varepsilon\varepsilon\text{CCAA}\varepsilon\text{T}\text{ or }\varepsilon\varepsilon\text{C}\varepsilon\text{AA}\varepsilon\text{T}\varepsilon\varepsilon\cdots
$$
If the spacing between two characters is too wide, the model may predict multiple blank tokens $\varepsilon$; if the font is large or text features are very prominent, it may predict repeated characters such as $\text{AA}$. We therefore need to handle both issues: **first collapse consecutive identical characters into a single character, and then remove all remaining $\varepsilon$ tokens**. Let $\Pi$ denote the set of all strings over the character set of size $C$, with elements denoted by $\pi$, and denote this collapsing operator by $B:\Pi\to\Pi$.

> A subtle edge case is easy to spot: how do we recognize $\text{CAAT}$? In such cases, a blank token must be predicted between the repeated characters, e.g., $\text{CA}\varepsilon\text{AT}$.

## Model Prediction

Theoretically, lexicon-free decoding is straightforward: enumerate all possible target strings $l$ and all possible predicted paths $\pi$, compute the probability of obtaining $l$ via the collapsing operator, and pick the one with the highest probability:
$$
l_{pred} = \arg\max_{l\in\Pi}\sum_{\pi:B(\pi) = l}P(\pi|f(x;\theta))
$$
In practice, however, it is impossible to enumerate all $l$ and $\pi$. Instead, we can use greedy decoding or greedy tree search (beam search), which achieves comparable results. Greedy decoding simply selects the most probable character at each time step $t$ and applies the collapsing operator to obtain the final prediction.

## Training

### CTC Loss

The challenge lies in training. Simply put, we optimize the probabilities via maximum likelihood:
$$
\max_{\theta}L(w) = -\sum_{(x,l)\in D}\log P(l|f(x;\theta)) = -\sum_{(x,l)\in D}\log\sum_{\pi:B(\pi)=l}P(\pi|f(x;\theta))
$$
The difficulty is computing $\sum_{\pi:B(\pi)=l}P(\pi|f(x;\theta))$, which is a dynamic programming (DP) problem:

First, we interleave $\varepsilon$ between the characters of $l$ to form $l'$; for example, `CAT` becomes `-C-A-T-`, where `-` represents $\varepsilon$. Suppose the predicted sequence length is $T$. Then all sequences that yield $l$ under the collapsing operator $B$ correspond to paths in the table below starting from the red dots: from position $(i,j)$, one can only move right to $(i,j+1)$ or $(i+1,j+1)$, or to $(i+2,j+1)$ when $l'_i\neq l'_{i+2}$, eventually reaching one of the blue dots. Every such path produces `CAT` under $B$. Since each path carries an associated probability, summing the probabilities over all paths gives the exact value of $\sum_{\pi:B(\pi)=l}P(\pi|f(x;\theta))$.

![Image source: https://ycc.idv.tw/crnn-ctc.html](/figures/computer/CVPR/ctc_loss/ctc_example.png)

Let the probability at cell $(i,j)$ in the table be $a_{ij}$, and let the state $f(i,j)$ denote the sum of probabilities of all paths reaching $(i,j)$ from any valid starting point, i.e.,
$$
f(i,j) = \sum_{\substack{\pi:B(\pi)=l'_{1\sim i}\\|\pi|=j}}\prod_{k=1}^ja_{\pi_k,k}
$$
Since the state $f(i,j)$ can only transition from $f(i,j-1)$, $f(i-1,j-1)$, or from $f(i-2,j-1)$ when $l'_i\neq \varepsilon$ and $l'_i\neq l'_{i-2}$, the state transition equation is
$$
\begin{aligned}
f(i,j) =&\ \begin{cases}
\big(f(i,j-1)+f(i-1,j-1)\big)a_{ij},&\quad l'_i = \varepsilon\text{ or }l'_i = l'_{i-2},\\
\big(f(i,j-1)+f(i-1,j-1)+f(i-2,j-1)\big)a_{ij},&\quad \text{otherwise}.
\end{cases}\\
=&\ \big(f(i,j-1)+f(i-1,j-1)+f(i-2,j-1)[l_k\neq l_{k-1},i=2k]\big)a_{ij}
\end{aligned}
$$
where $[\text{condition}]$ evaluates to $1$ when the condition is true and $0$ otherwise.

Initialization: $f(1,1) = a_{11}, f(2,1) = a_{21}, f(i,1) = 0, (i =3,4,\cdots,2N+1)$.

Time complexity: $\mathcal{O}(NT)$, and the final CTC loss function is
$$
\mathcal{L}_{CTC} = -\log \big(f(2N+1,T) + f(2N, T)\big)
$$

### JAX Implementation

However, we are not writing raw C++ here—we need not only to compute the loss in the forward pass, but also to compute gradients in the backward pass. Both the [paper$^2$](https://www.cs.toronto.edu/~graves/icml_2006.pdf) and [YC Note$^3$](https://ycc.idv.tw/crnn-ctc.html) explain how to compute backward gradients using a similar DP approach.

With modern automatic differentiation and GPU acceleration, we do not want to go through that hassle manually. Below, we implement GPU-accelerated CTC loss computation in JAX:

First, some JAX basics: you cannot directly use Python `if` or `for` in JAX without making the code extremely slow. Standard idioms are replacing `if` with masks or `jax.lax.cond`, and replacing `for` with `jax.lax.scan`. Referring to the code design of [`optax.ctc_loss`](https://optax.readthedocs.io/en/latest/api.html?highlight=ctc%20loss#optax.ctc_loss_with_forward_probs) (in practice, calling `optax.ctc_loss` directly is recommended), I also reimplemented it myself, achieving slightly higher speed than `optax.ctc_loss` on small data. Here is a detailed explanation of the underlying math:

We first convert probabilities to $\log$-space via the transformation $f(i,j)\gets \log f(i,j)$ and $a_{ij}\gets \log a_{ij}$ to avoid floating-point precision issues. In numerical computation, we also need a small $\varepsilon = 0^+$ to represent zero probability (set to $\log\varepsilon = -10^5$ in the code). The original transition equation becomes:
$$
f(i,j) = \log\left[e^{f(i,j-1)}+e^{f(i-1,j-1)}+e^{f(i-2,j-1) + \log([l_k'\neq l'_{k-1},i=2k]+\varepsilon)}\right] + a_{ij}
$$
Separating the odd and even rows of $f$: let $g(i,j) = g_{ij} = (g_1,g_2,\cdots,g_N)$ and $h(i,j) = h_{ij} = (h_1,h_2,\cdots,h_N,h_{N+1})$, where
$$
\begin{aligned}
g_i^T =&\ \big(f(2i,1), f(2i,2),\cdots,f(2i,T)\big),\\
h_i^T =&\ \big(f(2i-1,1), f(2i-1,2),\cdots,f(2i-1,T)\big)
\end{aligned}
$$
Then $g$ represents the probabilities of reaching characters in the original string $l$, and $h$ represents the probabilities of reaching **blank tokens**. We can therefore solve for them separately:
$$
\begin{aligned}
g(i,j) =&\ \log\left[{\color{red}e^{g(i,j-1)}}+e^{h(i,j-1)} + {\color{red}e^{g(i-1,j-1) + \log([l_i\neq l_{i-1}]+\varepsilon)}}\right]+a_{ij}^{char},\\
h(i,j) =&\ \log\left[{\color{red}e^{h(i,j-1)} + e^{g(i-1,j-1)}}\right] + a_{ij}^{blank}
\end{aligned}
$$
where $a_{ij}^{char} = a_{2i,j}$ and $a_{ij}^{blank} = a_{2i-1,j}$.

Notice that the terms highlighted in red are shared between both equations, except that $g(i,j)$ excludes transitions from repeated consecutive characters. Thus, we can first compute the red terms in $g(i,j)$ and then restore the excluded terms to obtain $h(i,j)$. Part of the code is shown below:
```python
def update_h(h, delta):  # 错位加和
    return jnp.logaddexp(
        h,
        jnp.pad(delta, ((0,0),(1,0)), constant_values=log_eps)
    )

tmp = update_h(pre_log_h, pre_log_g + repeat * log_eps)  # 上式中红色部分
log_g = jnp.logaddexp(pre_log_g, tmp[:,:-1]) + logprob_char
log_h = update_h(
    tmp,
    pre_log_g + (1.0 - repeat) * log_eps  # 补全去除掉的部分
) + logprob_blank
```
Finally, we iterate along the $T$ dimension using `jax.lax.scan`, initialized with $h(1,0) = \log 1 = 0$ and $h(i,0) = g(j,0) = \log \varepsilon,\quad(i\geqslant 2,j\geqslant 1)$.

There are also a few helpful tricks, such as using Einstein summation (`jnp.einsum`) to compute $a_{ij}^{char}$:
```python
logprobs = jax.nn.log_softmax(logits)
B, T, C = logits.shape
B, N = labels.shape
one_hot = jax.nn.one_hot(labels, C)  # (B,N,C)
logprobs_char = jnp.einsum('btc,bnc->tbn', logprobs, one_hot)  # (T,B,N)
```

{% spoiler "Complete CTC Loss Code" %}
```python
@jax.jit
def ctc_loss(logits, labels, blank_id=0, log_eps=-1e5):
    logprobs = jax.nn.log_softmax(logits)
    B, T, C = logits.shape
    B, N = labels.shape
    lens = jnp.max(jnp.where(labels!=0, jnp.arange(N)+1, 0), axis=-1)  # (B,)
    one_hot = jax.nn.one_hot(labels, C)  # (B,N,C)
    logprobs_char = jnp.einsum('btc,bnc->tbn', logprobs, one_hot)  # (T,B,N)
    logprobs_blank = jnp.transpose(logprobs[..., blank_id:blank_id+1], (1,0,2))  # (T,B,1)
    pre_log_g = jnp.ones((B,N)) * log_eps
    pre_log_h = jnp.ones((B,N+1)) * log_eps
    pre_log_h = pre_log_h.at[:,0].set(0.0)
    repeat = jnp.pad(labels[:,:-1] == labels[:,1:], ((0,0),(0,1))).astype(jnp.float32)

    def update_h(h, delta):
        return jnp.logaddexp(
            h,
            jnp.pad(delta, ((0,0),(1,0)), constant_values=log_eps)
        )

    def loop_func(pre, x):
        pre_log_g, pre_log_h = pre
        logprob_char, logprob_blank = x
        tmp = update_h(pre_log_h, pre_log_g + repeat * log_eps)
        log_g = jnp.logaddexp(pre_log_g, tmp[:,:-1]) + logprob_char
        log_h = update_h(
            tmp,
            pre_log_g + (1.0 - repeat) * log_eps
        ) + logprob_blank
        ret = (log_g, log_h)
        return ret, ret

    init = (pre_log_g, pre_log_h)
    xs = (logprobs_char, logprobs_blank)
    _, (log_g, log_h) = jax.lax.scan(loop_func, init, xs)  # (T,B,N)
    ans = update_h(log_h[-1], log_g[-1])
    ans_mask = jax.nn.one_hot(lens, N+1)  # (B,N+1)
    per_loss = -jnp.einsum('bn,bn->b', ans, ans_mask)
    return per_loss
```
{% endspoiler %}

The only difference between this implementation and `optax.ctc_loss` is the method used to update $h$: here I use `jnp.pad` followed by addition, whereas `optax.ctc_loss` uses `jnp.concatenate` to join `[h[:,:1], jnp.logaddexp(h[:,1:], delta)]`. Using `jnp.pad` is nearly twice as fast on CPU and still yields a minor speedup on GPU.

In [`ctc_loss.py`](https://github.com/wty-yy/KataCV/blob/master/katacv/OCR_ctc/ctc_loss/ctc_loss.py), I benchmarked four implementations: `optax.ctc_loss`, my `ctc_loss`, the two versions from Zhihu ([jax: CTC Loss Implementation and Optimization](https://zhuanlan.zhihu.com/p/556393593)), and PyTorch's official `torch.ctc_loss`. On CPU, JAX shows no advantage and runs nearly twice as slowly; on GPU, however, JAX is up to twice as fast as PyTorch, which should lead to faster training in practice:

![GPU benchmark results](/figures/computer/CVPR/ctc_loss/test_result.png)

## Network Architecture
As the name implies, CRNN splits the network into CNN and RNN components:
- The CNN serves as the backbone for image feature extraction. Since our input images are only $100\times 32$, we use a VGG-style model ($3\times 3$ convolutions + $2\times 2$ max pooling), which keeps the parameter count relatively small.
- The RNN is a BiLSTM. Suppose our input has shape $(B,T,N)$, representing batch size, sequence length $T$, and feature dimension $N$. Two LSTMs process $(B,T,N)$ along the $T$ dimension in the forward and backward directions to produce $(B,T,N_{forward})$ and $(B,T,N_{backward})$, respectively. Concatenating them along the last dimension at each step $T$ yields the BiLSTM output $(B,T,N_{forward}+N_{backward})$. In short, two LSTMs are created to extract sequential features in both the forward and backward directions.

The network architecture is largely identical to the one in the [paper$^2$](https://arxiv.org/pdf/1507.05717.pdf), as shown below:
![Network Struct](/figures/computer/CVPR/ctc_loss/network_struct.png)

The **Shape** column on the right was added by me to show the output width, height, or feature dimension of each layer on the left. The input images are **grayscale**, and their width must be a multiple of $4$ (commonly $100$), giving an input shape of $(B,32,100,1)$ and an output shape of $(B,24,C)$, where $C$ is the number of character classes. One improvement I made was replacing all activation functions with [Mish](https://github.com/digantamisra98/Mish) and following every convolution with BatchNormalization.

## Code Implementation
I used the [MJSynth dataset](https://www.robots.ox.ac.uk/~vgg/data/text/#sec-synth), which contains 8,919,273 samples in total (though 29 images were corrupted after extraction). All samples are generated from printed fonts with data augmentation to mimic real-world text, covering $62$ character classes in total ($52$ uppercase and lowercase English letters plus $10$ digits). The codebase consists of two parts:

- Dataset TFRecord conversion and preprocessing: [katacv/utils/ocr](https://github.com/wty-yy/KataCV/tree/master/katacv/utils/ocr):
- Core code: [katacv/ocr](https://github.com/wty-yy/KataCV/tree/master/katacv/ocr)
```shell
cd KataCV
python katacv/utils/ocr/translate_tfrecord.py --path-dataset "your/mjsynth_path"  # 创建tfreocrd文件到数据集同级目录下
python katacv/ocr/ocr_ctc.py --train --path-dataset-tfrecord "your/mjsynth_path/tfrecord"  # 开始训练
```
You can pass the `--wandb-track` flag to `ocr_ctc.py` to monitor training online with `wandb`. Training hyperparameters can be modified in `katacv/ocr/constant.py`, or configured via `ocr_ctc.py`.

## Training Results

Training used a cosine learning rate schedule with an initial learning rate of $5\times 10^{-4}$ for 20 epochs, a batch size of $128$, and no $\ell^2$ regularization: [Training Results: wandb - OCR CRNN](https://api.wandb.ai/links/wty-yy/ue59nadg)

Using greedy decoding for character prediction, the exact whole-string accuracies are:

- Validation accuracy: $91.23\%$.
- Training accuracy: $96.9\%$.
