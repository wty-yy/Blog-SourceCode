---
title: Introduction to Fourier Series
hide: true
lang: en
math: true
category:
  - Math
  - Mathematical Analysis
tags:
  - Fourier
abbrlink: 35053-en
date: 2021-11-26 23:07:46
index_img:
banner_img:
---

Had the midterm in Week 11 and felt completely wrecked (I'm way too weak at this). Any function with period $2\pi$ can be represented as a Fourier series (a type of trigonometric series), which turns functions that are difficult to integrate or differentiate into trigonometric series that are easy to integrate.

### Definition 1 (Trigonometric Series)

Let $a_k\in \mathbb R,\ k=0,1,\cdots,$ and $b_k\in\mathbb R,\ k=1,2,\cdots$. The series

$$
\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx)
$$

is called a trigonometric series.

---

By Euler's formula, $e^{i\theta} = \cos \theta+i\sin\theta$, so

$$
\begin{aligned}
\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx) = &\ \frac{a_0}{2}e^{i\cdot 0x}+\sum_{k=1}^{+\infty}\left(a_k\frac{e^{ikx}+e^{-ikx}}{2}+ib_k\frac{e^{-ikx}-e^{ikx}}{2}\right)\\
= &\ \frac{a_0}{2}e^{i\cdot 0x}+\sum_{k=1}^{+\infty}\frac{a_k-ib_k}{2}e^{ikx}+\sum_{k=1}^{+\infty}\frac{a_k+ib_k}{2}e^{-ikx}
\end{aligned}
$$

Therefore, a trigonometric series can also be written in exponential form.

### Definition 2 ($f$ Expandable as a Trigonometric Series)

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function. If $\exists a_k, \ k=0,1,\cdots,$ and $b_k,\ k = 1, 2, \cdots$ such that the series
$$
\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx)
$$

converges and

$$
f=\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx)
$$

then $f$ is said to be expandable as a trigonometric series.

---

To prove that every $2\pi$-periodic function can be represented in the form of a trigonometric series, we first derive these coefficients and then carry out a detailed proof; once these coefficients are determined, the trigonometric series becomes a Fourier series.

Below we first impose restrictions on $f$ to facilitate the following **non-rigorous** derivation.

Let $f:[a,b]\rightarrow \mathbb R$. If $f$ is Riemann integrable, or if $f$ has finitely many singularities and is absolutely convergent (integrable), then $f$ is said to be integrable or absolutely integrable, denoted $f\in L^1([a,b])$ (here $L$ stands for Lebesgue integrable).

Let $f:\mathbb R\rightarrow \mathbb R$ be $2\pi$-periodic such that $f\biggl|_{[-\pi,\pi]}$ is integrable or absolutely integrable, and suppose

$$
f=\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx)
$$

We now derive the values of $a_0, a_k, b_k$ (a formal derivation), starting by evaluating a few integrals:

$$
\begin{aligned}
&\int_{-\pi}^{\pi}\sin kx\,dx = \int_{-\pi}^{\pi}\cos kx\,dx = 0&k = 1, 2,\cdots\\
&\int_{-\pi}^{\pi}\sin kx\cos mx\,dx = 0\\
&\int_{-\pi}^{\pi}\sin^2kx\,dx = \int_{-\pi}^{\pi}\cos^2kx\,dx = \pi&k = 1, 2,\cdots\\
&\int_{-\pi}^{\pi}\cos kx\cos mx\,dx = \int_{-\pi}^{\pi}\sin kx\sin mx\,dx = 0& k,m\neq 0
\end{aligned}
$$

The fourth identity can be understood as the **orthogonality** of a basis.

$$
\begin{aligned}
&\int_{-\pi}^{\pi}f = \pi a_0\Rightarrow a_0 = \frac{1}{\pi}\int_{-\pi}^{\pi}f\,dx\\
&\int_{-\pi}^{\pi}f(x)\cos nx\,dx = \int_{-\pi}^{\pi}a_n\cos^2nx\,dx = \pi a_n\Rightarrow a_n = \int_{-\pi}^{\pi}f(x)\cos nx\,dx\\
&\text{Similarly, } b_n = \frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin nx \,dx\\
\end{aligned}
$$

### Definition 3 (Fourier Series)

Let $f:\mathbb  R\rightarrow \mathbb R$ be $2\pi$-periodic with $f\biggl|_{[-\pi,\pi]}\in L^1([a,b])$. Define

$$
\begin{aligned}
&a_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos kx \,dx &k=0,1,2,\cdots\\
&b_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin kx \,dx &k=1,2,\cdots
\end{aligned}
$$

Then the series

$$
\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx)
$$

is called the Fourier series of $f$, and $a_k,\ k = 0, 1, 2,\cdots,$ and $b_k,\ k = 1, 2,\cdots$ are called the Fourier coefficients of $f$, written

$$
f\sim\frac{a_0}{2}+\sum_{k=1}^{+\infty}(a_k\cos kx+b_k\sin kx)
$$

---

### Example 1

Let $f(x):\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function given by $f(x) = \cos \alpha x,\ x \in [-\pi,\pi],\ \alpha \notin\mathbb Z$. Then

$$
\begin{aligned}
a_k =&\ \frac{2}{\pi}\int^{\pi}_0f(x)\cos kx\,dx = \frac{1}{\pi}\int_{0}^{\pi}\{\cos(\alpha+k)x+\cos(\alpha -k)x\}\,dx\\
=&\ \frac{1}{\pi}\left\{\frac{\sin(\alpha+k)\pi}{\alpha + k}+\frac{\sin(\alpha - k)\pi}{\alpha -k}\right\}=\frac{1}{\pi}\left(\frac{\sin\alpha\pi}{\alpha+k}+\frac{\sin\alpha\pi}{\alpha -k}\right)(-1)^k\\
=&\ \frac{2\alpha(-1)^k\sin\alpha\pi}{\pi(\alpha^2-k^2)}\\
b_k =&\ \frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin kx\,dx = \frac{1}{\pi}\int_{-\pi}^{\pi}\cos \alpha x\sin kx\,dx=0
\end{aligned}
$$
