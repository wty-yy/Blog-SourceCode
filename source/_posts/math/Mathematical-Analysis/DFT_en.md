---
title: Discrete Fourier Transform and Inverse Discrete Fourier Transform
hide: true
lang: en
math: true
abbrlink: 5758-en
date: 2022-01-02 15:04:00
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
---

These notes are based on pages 218 to 223 of [Stein Shakarchi 1 Fourier Analysis](http://kryakin.site/am2/Stein-Shakarchi-1-Fourier_Analysis.pdf). The following only proves the Fourier transform on $Z_N$; for the more general Fourier transform on $\text{Abelian}$ groups, please refer to that book.

## DFT and IDFT

> DFT: Discrete Fourier Transform
IDFT: Inverse Discrete Fourier Transform

Let $F:\mathbb Z_N\rightarrow \mathbb C$ ($\mathbb Z_N$ is the additive group of integers modulo $N$, isomorphic to an $\text{Abelian}$ group of order $N$). Define

$$
\begin{aligned}
\hat{F}(n) =&\ \frac{1}{N}\sum_{k=0}^{N-1}F(k)e^{\frac{-2\pi i}{N}nk}&\text{Discrete Fourier Transform (DFT)}\\
F(k) =&\ \sum_{n=0}^{N-1}\hat{F}(n)e^{\frac{2\pi i}{N}nk}&\text{Inverse Discrete Fourier Transform (IDFT)}
\end{aligned}
$$

---

**Remark**: This form of the definition is made by analogy with the general form of Fourier coefficients. Suppose $f :\mathbb R\rightarrow \mathbb C$, $f$ has period $L$, and $f\in L^1([0,L])$; then the $n$-th Fourier coefficient of $f$ is

$$
\hat{f}(n) = \frac{1}{L}\int_0^Lf(x)e^{-\frac{2\pi i}{L}nx}
$$

and

$$
f(x)\sim \sum_{n=-\infty}^{+\infty}\hat{f}(n)e^{\frac{2\pi i}{L}nx}
$$

Then $F:\mathbb Z_n\rightarrow \mathbb C$ can be viewed as a complex-valued function of period $N$, so the two definitions are analogous.

**Proof**: Let $V := \{F:\mathbb Z_N\rightarrow \mathbb C\}$, which is a vector space. Let $\xi = e^{\frac{2\pi i}{N}}$, and denote

$$
e_l(k) = \xi^{lk} = e^{\frac{2\pi i}{N}lk}
$$

Then $e_l$ is a discrete function with period $N$, and $e_l\in V$.

Define the $\text{Hermitian}$ inner product: for $F, G\in V$, let

$$
\langle F, G\rangle = \sum_{k = 0}^{N-1}F(k)\overline{G(k)}
$$

The corresponding norm is

$$
||F||^2 = \langle F, F\rangle = \sum_{k = 0}^{N-1}|F(k)|^2
$$


We now show that $\{e_0, e_1, \cdots, e_{N-1}\}$ is orthogonal under the $\text{Hermitian}$ inner product.

For any $m, l\in \{0, 1, \cdots, N-1\}$, we have

$$
\begin{aligned}
\langle e_m, e_l\rangle = \sum_{k=0}^{N-1}e_m(k)\overline{e_l(k)} = \sum_{k= 0}^{N-1}\xi^{mk}\xi^{-lk} = \sum_{k=0}^{N-1}\xi^{(m-l)k}
\end{aligned}
$$

When $m=l$, $\langle e_m, e_m \rangle = N\Rightarrow |e_m| = \sqrt{N}$.

When $m \neq l$, let $\xi^{(m-l)} = q$, so $q^N = 1$, and

$$
\langle e_m, e_l \rangle = \sum_{k=0}^{N-1}q^k = \frac{1-q^N}{1-q} = 0
$$

Since $V$ is an $n$-dimensional space, $\{e_0, e_1,\cdots, e_{N-1}\}$ forms an orthogonal basis for $V$.

Let

$$
e_i^* = \frac{1}{\sqrt{N}}e_i\quad(0\leqslant i\leqslant N-1)
$$

Then $\{e_0^*, e_1^*, \cdots, e_{N-1}^*\}$ is an **orthonormal** basis for $V$, so

$$
F = \sum_{ k =0}^{N-1}\langle F,e_k^* \rangle e_k^*
$$

Deriving the conclusion:

$$
\begin{aligned}
\hat{F}(n) =&\ \frac{1}{N}\sum_{k=0}^{N-1}F(k)e^{\frac{-2\pi i}{N}nk}&\text{Discrete Fourier Transform (DFT)}\\
=&\ \frac{1}{N}\sum_{k=0}^{N-1}F(k)\overline{e_n(k)}\\
=&\ \frac{1}{N}\langle F, e_n \rangle\\
=&\ \frac{1}{\sqrt{N}}\langle F,e_n^* \rangle\\
\sum_{n=0}^{N-1}\hat{F}(n)e^{\frac{2\pi i}{N}nk}=&\ \sum_{n=0}^{N-1}\hat{F}(n)e_n(k)&\text{Inverse Discrete Fourier Transform (IDFT)}\\
=&\ \sum_{n=0}^{N-1}\frac{1}{\sqrt{N}}\langle F,e_n^* \rangle\sqrt{N}e_n^*(k)\\
=&\ \sum_{n=0}^{N-1}\langle F,e_n^*\rangle e_n^*(k)\\
=&\ \langle F,e_n^* \rangle e_n^*(k)\\
=&\ F(k)
\end{aligned}
$$

Of course, if we reverse the two definitions, the above derivation still holds, so we can also define them as follows:

$$
\begin{aligned}
\hat{F}(k) =&\ \sum_{n=0}^{N-1}\hat{F}(n)e^{\frac{2\pi i}{N}nk}&\text{Discrete Fourier Transform (DFT)}\\
F(n) =&\ \frac{1}{N}\sum_{k=0}^{N-1}F(k)e^{\frac{-2\pi i}{N}nk}&\text{Inverse Discrete Fourier Transform (IDFT)}
\end{aligned}
$$

Since computing the $DFT$ this way is simpler, we will adopt this definition below.

## Computing Convolution Using the Discrete Fourier Transform

Let $F, G:\mathbb Z_n\rightarrow \mathbb C$. Define the convolution of $F$ and $G$ as

$$
F * G(n) = \sum_{k=0}^{N-1}F(k)G(n-k)
$$

Then convolution and the discrete Fourier transform satisfy the following relation:

$$
\widehat{F * G}(n) = \hat{F}(n)\hat{G}(n)
$$

---

**Application**: A very important application of this form of convolution is **polynomial multiplication**. Let $P_n(x), Q_n(x)$ be two polynomials:

$$
\begin{aligned}
P_n(x) = a_0+a_1x+\cdots+a_nx^n\\
Q_n(x) = b_0+b_1x+\cdots+b_nx^n
\end{aligned}
$$

Then

$$
P_n(x)Q_n(x) = \sum_{m=0}^{2n}\left(\sum_{k=0}^ma_kb_{m-k}\right)x^m
$$

where

$$
\sum_{k=0}^ma_kb_{m-k}
$$

is precisely the convolution of the corresponding coefficients of $P_n(x)$ and $Q_n(x)$.

**Proof**: By direct computation,

$$
\begin{aligned}
\widehat{F*G}(n)=&\ \sum_{m=0}^{N-1}F*G(m)e_n(m)\\
=&\ \sum_{m = 0}^{N-1}\sum_{k=0}^{N-1}F(k)G(m-k)e_n(m)\\
=&\ \sum_{k=0}F(k)e_n(k)\sum_{m=0}^{N-1}G(m-k)e_n(m-k)\\
\xlongequal{\text{since } G\text{ has period } N}&\ \sum_{k=0}F(k)e_n(k)\sum_{m=0}^{N-1}G(m)e_n(m)\\
=&\ \hat{F}(n)\hat{G}(n)
\end{aligned}
$$

Thus, the problem of computing $F*G$ can be reduced to first computing the discrete Fourier transforms $\hat{F}$ and $\hat{G}$ of $F$ and $G$, multiplying them pointwise to obtain $\widehat{F*G}$, and then applying the inverse discrete Fourier transform to recover $F*G$.

If the discrete Fourier transform can be computed in $O(N\log N)$ time (similarly, the inverse discrete Fourier transform can also be computed by flipping the sign in the exponent and multiplying by $\frac{1}{N}$), and pointwise multiplication takes $O(N)$ time, then the convolution $F*G$ of $F$ and $G$ can be computed in $O(N\log N)$ time.

The algorithm that computes the discrete Fourier transform in $O(N\log N)$ time is called the **Fast Fourier Transform** (FFT). Its core idea is **divide and conquer**, splitting and merging by odd and even indices and accelerating via bit-reversal permutation, along with many other details. For full code and step-by-step explanations, see [Algorithm Summary - Fast Fourier Transform](/posts/57899-en/) (when I first learned FFT, my understanding of the Fourier transform was still quite vague because it was proved using algebraic methods (matrices) rather than defined analytically; this post serves as an analytic explanation of the principles behind DFT and IDFT).
