---
title: Reproducing a Transformer-Based miniGPT Model in JAX
hide: true
lang: en
math: true
abbrlink: 9164-en
date: 2024-03-17 19:20:37
index_img:
banner_img:
category:
tags:
---

> References: [Attention Is All You Need$^{[1]}$](https://arxiv.org/abs/1706.03762), [On Layer Normalization in the Transformer Architecture$^{[2]}$](https://arxiv.org/abs/2002.04745), [Improving Language Understanding by Generative Pre-Training$^{[3]}$](https://s3-us-west-2.amazonaws.com/openai-assets/research-covers/language-unsupervised/language_understanding_paper.pdf)
> Reference Blog: [The Illustrated Transformer - Jay Alammar](http://jalammar.github.io/illustrated-transformer/)
> Reference Code: [minGPT-pytorch](https://github.com/karpathy/minGPT/blob/master/mingpt/model.py), [decision-transformer](https://github.com/kzl/decision-transformer), [tinyGPT-jax](https://github.com/Kingfish404/tinyGPT-jax)

## Overview

The Transformer was proposed in paper [1]. Its core framework is the Self-Attention and Multi-Head Attention architecture. Based on Multi-Head Attention, the paper introduces an Encoder-Decoder architecture for the Transformer, whereas popular GPT models today use only the Decoder part. We will first analyze the Attention mechanism, then examine the GPT-1 model architecture, and finally train it on a small text dataset to perform simple sentence completion.

## Model Architecture
### Preliminaries

Let us first briefly introduce the preliminaries for NLP tasks. A `Token` represents a **$D$-dimensional encoding of text**. What a `Token` corresponds to varies across languages: in Chinese it is typically a single character, while in English it can be a word or a single alphabetic letter, each mapped to its corresponding $D$-dimensional encoding. In NLP tasks, the input tensor generally has shape $\mathbb{R}^{B\times T\times D}$, where $B$ denotes the Batch Size, $T$ denotes the number of `Tokens`, and $D$ denotes the encoded dimension of each `Token`. (Without loss of generality, we omit the first dimension $B$ in the discussion below.)

> Encoding characters (Embedding) into $D$-dimensional `Tokens` is essentially a `hash` lookup process. Suppose our vocabulary size is $N$; by creating a matrix $W = \{w_1,w_2,\cdots,w_N\}^T \in \mathbb{R}^{N\times D}$, the `Token` corresponding to the $i$-th character in the vocabulary is $W_i$. In machine learning, this embedding matrix $W$ is automatically updated via gradient descent without manual tuning.

### Self-Attention Mechanism

Self-Attention is a self-supervised mechanism (also referred to here as **Cross-Attention**), which is essentially **a weighted average over another vector based on a covariance matrix**. It is defined as follows (by convention, $w_i$ denotes the $i$-th element along the first dimension of matrix $W$):

Let $Q, K \in \mathbb{R}^{T\times d_k}$ and $V\in\mathbb{R}^{T\times d_v}$ denote the **Query** $q_i$, **Key** $k_i$, and **Value** $v_i$ of the $i$-th `Token`, respectively. We use $\langle q_i, k_j\rangle$ to measure the relevance between the $i$-th Query and the $j$-th Key. For each Query, we normalize its scores across all Keys and take a weighted sum of the Values, which can be written as:

$$
z_i = \sum_{j=1}^{T}\text{softmax}(\{\langle q_i, k_l\rangle\}_{l=1}^{T})_j\cdot v_j
$$

In matrix form, this becomes:

$$
Z = \text{softmax}\left(\frac{QK^T}{\sqrt{d_k}}\right)V,\qquad \text{where softmax is applied along the last dimension}
$$

The reason for scaling by $1/\sqrt{d_k}$ is as follows: $\forall i\in \{1,\cdots, T\}$, if $q_{ij},k_{ij}\sim \mathcal{N}(0,\sigma^2)$ $(j = 1,\cdots, d_k)$, then $\sum_{j=1}^{d_k}q_{ij}k_{ij}\sim \mathcal{N}(0,d_k\sigma^4)$. Since $\sigma\approx 1$, the factor $1/\sqrt{d_k}$ keeps the output variance around $1$ and prevents divergence.

![Self-Attention](/figures/computer/NLP/Transformer/scaled_dot_product_attn.svg)

#### Modifying the Attention Matrix

**Causal Self-Attention**: Here $\Sigma:=QK^T$ is the covariance matrix (attention matrix), which can be used to measure the correlation between two sets of random variables, where $\Sigma_{ij}$ represents the relevance between the $i$-th Query and the $j$-th Key. If we want **each `token` to attend only to itself and preceding tokens**, we simply set $\Sigma_{ij}=0, (i>j)$ (retaining only the lower-triangular part and replacing the rest with $0$). Applying this transformed covariance matrix to $V$ yields the output of Causal Self-Attention.

**Text Continuation**: During text generation, the number of input `Tokens` is usually smaller than the maximum sequence length $T$, so we pad the input with $0$s, i.e., $x = \{x_1,\cdots, x_t, 0,\cdots, 0\}^T$. When computing the covariance matrix, we should avoid computing correlations for the padded positions by setting $\Sigma_{ij} = 0, (i>t, j>t)$.

---

Where does the **self** in Self-Attention come from? We have not yet explained how $Q,K,V$ are obtained. Suppose our input sample has shape $x\in\mathbb{R}^{T\times D}$. Interestingly, the three components are produced by passing $x$ through three linear layers $W^{Q},W^{K}\in\mathbb{R}^{T\times d_k}$ and $W^{V}\in\mathbb{R}^{T\times d_v}$, namely $Q = xW^{Q}, K = xW^{K}, V = xW^{V}$. Putting it all together, the Self-Attention mechanism is expressed as:

$$
\text{Attn}(x; W^{Q},W^{K},W^{V}) = \text{softmax}\left(\frac{xW^Q(W^K)^Tx^T}{\sqrt{d_k}}\right)(xW^V)
$$

> Thus, we cannot truly know how the model interprets the real meanings of $Q, K, V$; Query, Key, and Value are simply conceptual labels we assign to them.

#### Permutation Equivariance

Let $T: X\in\mathbb{R}^{N}\to Y\in\mathbb{R}^{N}$ be a transformation. $\forall x\in X$, for any permutation $p: \mathcal{I}_{n}\to\mathcal{I}_{n}$, where $\mathcal{I}_n$ denotes an index set of size $n$ (a permutation satisfies $p(x) = p(x_1,x_2,\cdots,x_N) = (x_{i_1},x_{i_2},\cdots,x_{i_N}), (i_j\neq i_k, i_j,i_k\in\{1,\cdots, N\})$), if $T(p(x)) = p(T(x))$, then the transformation $T$ is said to be **permutation-equivariant**. (In simple terms, reordering the indices of input $x$ and then applying $T$ to get $T(p(x))$ produces the same result as applying $T$ to $x$ first and then applying the same reordering $p(T(x))$.)

Below we prove $\text{Attn}(p(x)) = p(\text{Attn}(x))$. Let $X\in \mathbb{R}^{L\times d} = (x_1,\cdots,x_L)^T$. Ignoring `softmax` and the $1/\sqrt{d_k}$ factor, the self-attention transformation becomes $XW^Q(W^K)^TX^TXW^V$. Since the trailing $W^V$ transforms only the second dimension and preserves permutation equivariance along the first dimension, this simplifies to $f(X) = XAX^TXB$, and it suffices to prove that $f$ is permutation-equivariant. Since

$$
f(X) = XAX^TXB = \begin{bmatrix}x_1^T\\\vdots\\x_L^T\end{bmatrix}A\begin{bmatrix}x_1&\cdots&x_T\end{bmatrix}\begin{bmatrix}x_1^T\\\vdots\\x_L^T\end{bmatrix}
= \begin{bmatrix}
x_1^T\\\vdots\\x_L^T
\end{bmatrix}A\sum_{i=1}^Lx_ix_i^T
$$

note that $A\sum_{i=1}^Lx_ix_i^T$ is a constant independent of permutation. When we swap rows $i$ and $j$ in the input $X$, rows $i$ and $j$ of the output are swapped accordingly. Therefore, the transformation $f$ is permutation-equivariant. **QED**

> Intuitive understanding: Since self-attention queries over the Query vectors, when the positions of the Queries change, the output positions change accordingly. As seen in the equation above, the leftmost $x$ uniquely determines the row ordering of the output, and that same $x$ also determines the positions of the Queries.

#### Position Embedding

Precisely because the self-attention mechanism is invariant to permutations—meaning **the positional information of each `Token` cannot be captured by the model**—when feeding an input sample $x$, we need to add a positional encoding $\text{PE}\in\mathbb{R}^{T\times D}$, where $\text{PE}_{i}$ represents the positional encoding of the $i$-th `Token` in the current input. We add it directly to the input sample: $x\gets x + \text{PE}$, thereby injecting positional information.

In paper [1], $\text{PE}$ is a fixed matrix formed by alternating $\sin$ and $\cos$ functions (depending on position and frequency), whereas a more common approach is to treat $\text{PE}$ as a learnable parameter (initialized to all zeros) so that the model learns it on its own.

### Multihead-Attention

Multihead-Attention is obtained by stacking multiple Self-Attention heads. Denoting the self-attention operation above concisely as $\text{Attn}(x)$ and letting the number of attention heads be $h\in \mathbb{N}_{+}$, the Multihead-Attention operation is expressed as:

$$
\text{Multi}(x) = \left[\overset{h}{\underset{i=1}\text{Concate}}(\text{Attn}_i(x))\right]W^0\in \mathbb{R}^{T\times d_e}
$$

where $\text{Concate}(W_1,W_2,\cdots,W_n)$ denotes concatenating matrices $W_i$ along the last dimension, $W^0\in \mathbb{R}^{(hd_v)\times d_e}$, and $d_e$ denotes the final output embedding dimension of each `Token` from Multihead-Attention.

![Multihead-Attention](/figures/computer/NLP/Transformer/multihead_attention.svg)

### Implementation

When implementing Multihead-Attention in code, keep the following details in mind:

- Typically $h$ divides $d_e$, i.e., $h \mid d_e$, and $d_v = d_k = d_e / h$, so we do not need to define $d_v$ and $d_k$ separately.
- The three neural network layers computing $Q, V, K$ can be combined into a single large linear layer with output dimension $3d_e$. We first split the output across the $h$ heads, and then evenly split the last feature dimension into three tensors $Q, K, V$, each of dimension $d_e / h$.
- After computing the self-attention matrix, we apply `Dropout` to prevent overfitting.

```python
# JAX 实现的 Causal Self-Attention 的多头注意力模型
class CausalSelfAttention(nn.Module):
  n_embd: int  # 表示 d_e NOTE: n_embd % n_head == 0
  n_head: int  # 表示 h
  p_drop_attn: float

  @nn.compact
  def __call__(self, x: jnp.ndarray, train: bool, mask_len: int = None):
    D = self.n_embd // self.n_head  # d_k = d_v
    B, L, _ = x.shape  # Bachsize, Token长度, Token特征维度
    mask = jnp.tri(L)  # Causal Self-Attention 中每个 Query 只考虑在其位置之前的 Key
    if mask_len is not None:  # 将大于 mask_len 的相关性设置为 0
      mask = jnp.where(jnp.arange(L).reshape(L, 1) >= mask_len, 0, mask)

    x = nn.Dense(3 * self.n_embd)(x)  # 统一计算 Q, K, V
    q, k, v = jnp.array_split(x.reshape(B, L, self.n_head, -1).transpose(0, 2, 1, 3), 3, -1)  # (B, h, L, D)
    attn = q @ jnp.swapaxes(k, -1, -2) / jnp.sqrt(D)  # (B, h, L, L)
    attn = jnp.where(mask == 0, -1e18, attn)  # 基于mask重置相关性矩阵，由于要作用softmax所以给的是-inf
    attn = jax.nn.softmax(attn)
    attn = nn.Dropout(self.p_drop_attn)(attn, deterministic=not train)
    y = (attn @ v).transpose(0, 2, 1, 3).reshape(B, L, self.n_embd)  # (B, L, n_embd)
    y = nn.Dense(self.n_embd)(y)  # (B, L, n_embd)
    return y
```

## Transformer Block (Transformer Layer)

A Transformer Block (Transformer Layer) is an Attention architecture equipped with residual connections and Layer Normalization. Two ways of placing Layer Norm are introduced in the paper, as shown below:

![Transformer Layer](/figures/computer/NLP/Transformer/transformer_layer.png)

The left figure shows the original Transformer Layer structure proposed in paper [1], and the right figure shows the Pre-Layer Norm structure introduced in paper [2], whose experiments demonstrate that Pre-LN outperforms Post-LN. The residual connections here follow the same idea as ResNet: because a Transformer model stacks many Transformer Blocks (Transformer Layers), residual connections preserve original features as network depth increases.

The JAX implementation of Post-Layer Norm is as follows:
```python
# 定义一个 GPT 模型所需的参数配置
class GPTConfig(MainCLS):
  n_embd = 768
  n_head = 12  # Multihead个数
  n_block = 12  # Attention Block个数
  p_drop_embd = 0.1  # Embedding 后的 Dropout 比率
  p_drop_resid = 0.1  # 每次残差连接前的 Dropout 比率
  p_drop_attn = 0.1  # Attention计算完Softmax后的 Dropout 比率

  def __init__(self, n_vocab, n_token, **kwargs):
    self.n_vocab = n_vocab  # 词库大小（用于对输入的x进行Embedding）
    self.n_token = n_token  # Token的最大数目（训练时填满，预测时未填满时补零，并令 mask_len 为输入字符长度）
    for k, v in kwargs.items():
      setattr(self, k, v)
    assert self.n_embd % self.n_head == 0, "n_embd must be devided by n_head"

class TransformerBlock(nn.Module):
  cfg: GPTConfig

  @nn.compact
  def __call__(self, x: jnp.ndarray, train: bool, mask_len: int = None):
    attn_cfg = {key: getattr(self.cfg, key) for key in ['n_embd', 'n_head', 'p_drop_attn']}
    # 第一个残差连接 Multihead-Attention
    z = nn.LayerNorm()(x)
    z = CausalSelfAttention(**attn_cfg)(z, train, mask_len)
    x = x + nn.Dropout(self.cfg.p_drop_resid)(z, deterministic=not train)
    # 第二个残差连接 MLP 两层全连接: n_e -> 4n_e -> n_e
    z = nn.Sequential([
      nn.LayerNorm(),
      nn.Dense(4*self.cfg.n_embd), nn.selu,
      nn.Dense(self.cfg.n_embd),
    ])(x)
    x = x + nn.Dropout(self.cfg.p_drop_resid)(z, deterministic=not train)
    return x
```

## The GPT Model

Paper [1] originally proposed an Encoder-Decoder architecture, whereas the GPT-1 model in paper [3] uses only the Decoder. The approach is straightforward: stack multiple Transformer Blocks, and attach a final linear layer followed by Softmax to predict the next `Token` for each `Token`. For example, if the training set contains the sentence `"I am fine."`, the input $x$ can be the encoding of `"I am fine"` with shape $\mathbb{R}^{3\times d_e}$, and the model's prediction target is `"am fine."`. However, the model needs to output a probability distribution over the entire vocabulary for the next `Token` at each position, giving an output shape of $\mathbb{R}^{3\times n_v}$, where $n_v$ is the vocabulary size.

This is very easy to see in code:
```python
class GPT(nn.Module):
  cfg: GPTConfig

  @nn.compact  # x: (B, L, Nv)
  def __call__(self, x: jnp.ndarray, train: bool, mask_len: int = None):
    cfg = self.cfg
    # 为位置编码 pos_embd 创建一个可学习变量，下面两种创建方法结果一致
    pos_embd = self.param('pos_embd', lambda _, shape: jnp.zeros(shape), (1, cfg.n_token, cfg.n_embd))  # 直接声明新的变量
    # 或者 pos_embd = jnp.expand_dims(nn.Embed(cfg.n_token, cfg.n_embd)(jnp.arange(cfg.n_token)), 0)  # 通过 nn.Embed 创建相同的变量，注意需要在Batch维度扩展
    x = pos_embd + nn.Embed(cfg.n_vocab, cfg.n_embd)(x)  # (B, L, n_e)
    x = nn.Dropout(cfg.p_drop_embd)(x, deterministic=not train)
    for _ in range(cfg.n_block):
      x = TransformerBlock(cfg)(x, train, mask_len)
    x = nn.LayerNorm()(x)
    x = nn.Dense(cfg.n_vocab)(x)  # 预测的对数概率形式
    return x
```

The training and prediction code can be seen below (implemented in JAX; a PyTorch implementation is similar).

{% spoiler "Model Training" %}
```python
def model_step(state: TrainState, x: jnp.ndarray, y: jnp.ndarray, train: bool):
  dropout_rng, base_rng = jax.random.split(state.dropout_rng)  # 创建 dropout 随机种子
  def loss_fn(params):
    logits = state.apply_fn({'params': params}, x, train=train, rngs={'dropout': dropout_rng})  # (B, L, n_vocab)
    tmp = -jax.nn.log_softmax(logits).reshape(-1, logits.shape[-1])  # 计算对数概率 (BxL, n_vocab)
    loss = tmp[jnp.arange(tmp.shape[0]), y.reshape(-1)].mean()  # 根据target计算cross-softmax损失
    acc = (jnp.argmax(logits, -1).reshape(-1) == y.reshape(-1)).mean()  # 计算准确率
    return loss, acc
  (loss, acc), grads = jax.value_and_grad(loss_fn, has_aux=True)(state.params)  # 求导
  state = state.apply_gradients(grads=grads)  # 更新梯度
  state = state.replace(dropout_rng=base_rng)  # 更新随机种子
  return state, (loss, acc)
```
{% endspoiler %}

{% spoiler "Model Inference" %}
```python
def predict(state: TrainState, x: jnp.ndarray, rng: jax.Array, mask_len: int = None):
  logits = state.apply_fn({'params': state.params}, x, train=False, mask_len=mask_len)
  if mask_len is not None:  # 之取出最后一个我们所关心的预测值
    logits = logits[jnp.arange(logits.shape[0]), mask_len-1, :]  # (B, n_vocab)
  pred = jax.random.categorical(rng, logits, -1)  # 使用 gumbel 概率进行离散采样
  return pred
```
{% endspoiler %}

## Training on a Simple Text Dataset
### Dataset Construction

The training dataset comes from [tinyGPT-jax](https://github.com/Kingfish404/tinyGPT-jax), containing the Four Great Classical Novels of Chinese literature as well as several works by Shakespeare. Here I use `torch.utils.data.Dataset` for data loading. Notably, the dataset splitting strategy matters: unlike image datasets where random sampling suffices, text datasets require preserving character continuity within each sample. Because the dataset is very small, we can load the entire text into memory as a string `text`. For simplicity, we define each `token` as a single Chinese character or an individual alphabetic letter (rather than an English word).

Suppose the total text length is $N$, and the train-to-validation ratio is $(1-r):r$. We first divide the text evenly into $n_d$ blocks, each of size $n_c = \left\lfloor\frac{N}{n_d}\right\rfloor$, and then assign the first $(1-r)n_c$ characters of each block to the training set and the remaining characters to the validation set.

```python
text = ...  # 全部文本数据
data = self.encode(text)  # 将文本对应为非负整数索引
block_size = len(data) // n_divide  # 块大小
train_block_size = int(block_size * (1 - val_ratio))  # 每个块中的训练集大小
self.data = {  # 划分数据集
  'train': np.concatenate([data[i:i+train_block_size] for i in range(0, len(data), block_size)]),
  'val': np.concatenate([data[i+train_block_size:i+block_size] for i in range(0, len(data), block_size)])
}
```

Our dataset has a total size of $8650026$ and a vocabulary size of $5840$, split into $6920026$ tokens for training and $1730000$ tokens for validation. If we trained on a sequence starting at every single character, one epoch would take roughly $(6920026-128)/64 \times 0.37 \approx 11 \text{hours}$ (training one batch of `batch_size=64, n_token=128` takes `0.37s` on an RTX 4060 Laptop GPU).

Therefore, to shorten training time, I set each training epoch size to $512\times 128$ `Tokens`, which takes $512\times 0.37\approx 3 \text{mins}$, and the validation size to $32\times 128$ `Tokens`, which takes around $10 \text{seconds}$, where the starting position of each `Token` sequence is randomly sampled from the corresponding split. The implementation is as follows:

```python
class TextDataset(Dataset):
  def __init__(self, data, n_token, datasize):
    # 文本数据集（以转为非负整数索引），一个样本的Token数量，随机采样的数据集大小
    self.data, self.n_token, self.datasize = data, n_token, datasize
  
  def __len__(self):
    return self.datasize
  
  def __getitem__(self, idx):
    idx = random.randint(0, len(self.data) - 2 - self.n_token)  # 随机获取一个Token开始的采样点
    d = self.data[idx:idx+self.n_token+1]  # 获取一个长度为n_token的样本
    x, y = d[:self.n_token], d[1:]  # 构建input与target
    return x, y
```

### Code Structure

The [source code](https://github.com/wty-yy/KataCV/tree/master/katanlp/miniGPT) contains 5 files:
```bash
ckpt_manager.py  # 使用orbax对模型参数进行管理
dataset.py  # 使用torch.utils.data.Dataset和DataLoader读取数据集
miniGPT.py  # 使用flax搭建GPT-1模型
predict.py  # 模型预测，通过读取模型参数进行文本续写
train.py  # 模型训练（支持Tensorboard记录训练曲线，wandb上传）
```

Usage: simply run `train.py` and wait for training to complete (RTX 4060 Laptop). [WandB training results](https://wandb.ai/wty-yy/mini-NLP/reports/Mini-GPT-by-JAX--Vmlldzo3MTk0MTQ2).

Output of `predict.py`:

![miniGPT Predict](/figures/computer/NLP/Transformer/minigpt_chat.gif)

Sample generated text:

![miniGPT Predict](/figures/computer/NLP/Transformer/minigpt_chat.png)
