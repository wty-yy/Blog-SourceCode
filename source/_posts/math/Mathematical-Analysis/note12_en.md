---
title: Lipschitz Criterion
hide: true
lang: en
math: true
abbrlink: 50687-en
date: 2021-12-08 10:40:20
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Integration
---

## Definition 1 (Lipschitz Condition)

Let $f:(a, b)\rightarrow \mathbb R$ and $x_0\in (a, b)$. If

1. $f(x_0^+)$ and $f(x_0^-)$ exist, and

2. $\exists\ 0 < \delta < \min\{b-x_0,x_0-a\}$ and $0 < \alpha \leqslant 1$ such that

$$
\begin{gathered}
|f(x) - f(x_0^+)|\leqslant M|x-x_0|^{\alpha}\quad x\in(x_0,x_0+\delta)\\
|f(x) - f(x_0^-)|\leqslant M|x-x_0|^{\alpha}\quad x\in(x_0-\delta,x_0)
\end{gathered}
$$

where $M$ is a constant, then $f$ is said to satisfy the $Lipschitz$ condition at $x_0$.

---

The figure below helps illustrate what it means for $f(x)$ to satisfy the $Lipschitz$ condition, where the black curve represents $f(x)$.

![Lipschitz condition](https://s4.ax1x.com/2022/02/26/bZx25V.png)

## Theorem 2 (Lipschitz Criterion)

Let $f:\mathbb R\rightarrow \mathbb R$ be a periodic function with $f\biggl|_{[-\pi,\pi]}\in L^1([-\pi,\pi])$, and let $x\in \mathbb R$. If $f$ satisfies the $Lipschitz$ condition at $x$, then the $Fourier$ series of $f$ converges at $x$ to $\dfrac{(f(x^-)+f(x^+))}{2}$.

---

**Idea**: Estimate the difference between the [partial sums of the $Fourier$ series](/posts/41316-en/) of $f$ and the target limit, and apply the [$Riemann - Lebesgue$ lemma](/posts/41316-en/) to show that the difference converges to zero (positive and negative parts cancel out). (The "derivation of partial sums" and the "proof of the $Riemann\text{-}Lebesgue$ lemma" are part of the previous [note](/posts/41316-en/).)

**Proof**:

$$
\begin{aligned}
&\ f_n(x)-\frac{(f(x^-)+f(x^+))}{2}\\
=&\  \frac{1}{\pi}\int_0^{\pi}\frac{f(x+t)+f(x-t)}{2}\cdot\frac{\sin(n+\frac{1}{2})t}{\sin\frac{1}{2}t}\,dt - \frac{f(x^+)+f(x^-)}{2}\\
=&\ \frac{1}{\pi}\int_0^{\pi}\frac{(f(x+t)-f(x^+))+(f(x-t)-f(x^-))}{2}\cdot\frac{\sin(n+\frac{1}{2})t}{\sin\frac{1}{2}t}\,dt\quad(\text{since }\int_0^\pi D_n = 1)\\
=&\ \frac{1}{\pi}\int_0^{\pi}\frac{(f(x+t)-f(x^+))+(f(x-t)-f(x^-))}{2\sin\frac{1}{2}t}\cdot\sin(n+\frac{1}{2})t\,dt
\end{aligned}
$$

Let $g_1(t)=\dfrac{f(x+t)-f(x^+)}{2\sin\frac{1}{2}t}$ and $g_2(t) = \dfrac{f(x-t)-f(x^-)}{2\sin\frac{1}{2}t}$. Since $f$ satisfies the $Lipschitz$ condition,

(we want to apply the $Riemann\text{-}Lebesgue$ lemma, so we show below that $g_1(t), g_2(t)\in L^1([-\pi,\pi])$)

then $\exists\ 0 < \delta < \dfrac{\pi}{2}$ and $0 < \alpha < 1$ such that $|f(x+t)-f(x^+)|\leqslant Mt^\alpha$ for $0 < t < \delta$.

Since

$$
\int_0^{\pi}|g_1| = \int_0^{\delta}|g_1| + \int_{\delta}^{\pi}|g_1| = I_1+I_2
$$

we show separately that $I_1$ and $I_2$ are finite.

$$
\begin{aligned}
I_1 = \int_0^{\delta}\frac{|f(x+t) - f(x^+)|}{2\sin\frac{t}{2}}\,dt\leqslant &\ \int_0^{\delta}\frac{Mt^{\alpha}}{2\sin\frac{t}{2}}\,dt\\
=&\ \int_0^{\delta}\frac{Mt^{\alpha}}{t}\cdot\frac{t}{2\sin\frac{t}{2}}\,dt\\
\leqslant &\ cM\int_0^1t^{\alpha-1}\,dt\\
= &\ \frac{CM}{\alpha}
\end{aligned}
$$

$$
\begin{aligned}
I_2 = \int_{\delta}^{\pi}\frac{|f(x+t)-f(x^+)|}{2\sin\frac{t}{2}}\,dt\leqslant &\ \frac{1}{2\sin\frac{\delta}{2}}\left\{\int_0^{\pi}|f(x+t)|\,dt+|f(x^+)|\pi\right\}\\
\leqslant &\ \frac{1}{2\sin\frac{\delta}{2}}\left\{\int_0^{2\pi}|f(t)|\,dt+|f(x^+)|\pi\right\}\quad (\text{periodicity})\\
< &\ +\infty
\end{aligned}
$$

Hence $g_1(t)\in L^1([-\pi,\pi])$. Similarly, $g_2(t)\in L^1([-\pi,\pi])$, so $g_1(t)+g_2(t)\in L^1([-\pi,\pi])$. By the $Riemann\text{-}Lebesgue$ lemma, as $n\rightarrow +\infty$, we have

$$
f_n(x) = \frac{f(x^+)+f(x^-)}{2}
$$

**QED**

## Definition 3 (Hölder Continuity)

Let $f:(a, b)\rightarrow \mathbb R$ and $x_0\in (a, b)$. If $\exists\ 0 < \alpha < 1$ and $0 < \delta < \min\{b-x_0,x_0-a\}$ such that
$$
|f(x)-f(x_0)|\leqslant M|x-x_0|^{\alpha}\quad \forall x\in (x_0 - \delta,x_0+\delta)
$$

where $M$ is a constant, then $f$ is said to be $\text{Hölder}$ continuous at $x_0$.

## Corollary 4 (Convergence of Fourier Series for Hölder Continuous Functions)

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function with $f\biggl|_{[-\pi,\pi]}\in L^1([-\pi,\pi])$. If $x\in\mathbb R$ and $f$ is $\text{Hölder}$ continuous at $x$, then the $Fourier$ series of $f$ converges to $f(x)$ at $x$.

## Definition 5 (Lipschitz Continuity at a Point)

Let $f:(a, b)\rightarrow \mathbb R$ and $x_0\in (a,b)$. If $\exists\ 0 < \delta < \max\{b-x_0,x_0-a\}$ such that

$$
|f(x)-f(x_0)|\leqslant M|x-x_0|\quad \forall x\in (x_0-\delta,x_0+\delta)
$$

where $M$ is a constant, then $f$ is said to be $Lipschitz$ continuous at $x_0$.

## Definition 6 (Lipschitz Continuity of $f$)

Let $f:\mathbb R\rightarrow \mathbb R$. If $\exists M > 0$ such that

$$
|f(x)-  f(y)|\leqslant M|x-y|\quad \forall x, y\in\mathbb R
$$

then $f$ is said to be $Lipschitz$ continuous.

## Theorem 7 (Convergence of Fourier Series for Lipschitz Continuous Functions)

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function. If $f$ is $Lipschitz$ continuous, then the $Fourier$ series of $f$ converges (pointwise) to $f$.

## Theorem 8 (Convergence of Fourier Series for Continuously Differentiable Functions)

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function. If $f\in C^1(\mathbb R)$, then the $Fourier$ series of $f$ converges to $f$.

---

By the Mean Value Theorem, if $f\in C^1$, then $f$ is $Lipschitz$ continuous.

We have the following chain of implications:

$$
f\in C^1\Rightarrow f\text{ is Lipschitz continuous}\Rightarrow f\text{ is Hölder continuous}\Rightarrow f\text{ is uniformly continuous}\Rightarrow f\text{ is continuous}
$$

## Definition 9 (Piecewise Differentiable Function)

Let $f:[a,b]\rightarrow \mathbb R$. If there exists a partition of $[a,b]$

$$
a = a_0 < a_1 < \cdots < a_N = b
$$

satisfying:

1. $f(a_0^+),\cdots,f(a_i^-),f(a_i^+),\cdots,f(a_N^-)$ exist;

2. defining $f_i:[a_{i-1},a_i] \rightarrow \mathbb R$ by

$$
f_i(x) = \begin{cases}
f(a_{i-1}^+),& x = a_{i-1}\\
f(x),& a_{i-1} < x < a_i\\
f(a_i^-),& x = a_i
\end{cases}
$$

we have $f_i\in C^1([a_{i-1},a_i])$ for $1\leqslant i \leqslant N$, then $f$ is called a piecewise differentiable function.

Next, we use $Fourier$ series to evaluate several infinite series.

## Examples

### Example 1 (Sign Function)

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function (the sign function restricted to $[-\pi,\pi]$):

$$sgn(x) = f(x) = \begin{cases}
-1,&x\in[-\pi,0)\\
0,&x=0\\
1,&x\in(0,\pi]
\end{cases}
$$

By computing its trigonometric series, we obtain

$$
sgn(x) = \sum_{n=1}^{+\infty}\frac{4}{(2n-1)\pi}\sin(2n-1)x,\quad x\in(-\pi,\pi)
$$

Setting $x=\dfrac{\pi}{2}$ gives

$$
\frac{\pi}{4} = 1-\frac{1}{3}+\frac{1}{5}-\frac{1}{7}+\cdots
$$

### Example 2

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function with $f(x) = x^2$ for $x\in[-\pi,\pi]$. Computing its Fourier series gives

$$
x^2 = \frac{1}{3}\pi^2+\sum_{k=1}^{+\infty}(-1)^k\frac{4}{k^2}\cos kx,\quad x\in[-\pi,\pi]
$$

Setting $x = 0$ gives

$$
\frac{\pi^2}{12} = 1-\frac{1}{2^2}+\frac{1}{3^2}-\frac{1}{4^2}+\cdots
$$

### Example 3

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function with $f(x) = \cos \alpha x$ for $x\in[-\pi,\pi]$ and $0 < \alpha < 1$. Computing its Fourier series gives

$$
\cos \alpha x = \frac{2\alpha\sin\alpha\pi}{\pi}\left(\frac{1}{2\alpha^2}+\sum_{n=1}^{+\infty}\frac{(-1)^n}{\alpha^2-n^2}\cos nx\right),\quad x\in (-\pi, \pi)
$$

Setting $x=0$ gives

$$
\frac{\pi}{\sin\alpha\pi} = \frac{1}{\alpha}+\sum_{n=1}^{+\infty}(-1)^n\frac{2\alpha}{\alpha^2-n^2}
$$

### Example 4

For $\alpha\in(0,1)$, evaluate the improper integral

$$
\int_0^{+\infty}\frac{x^{\alpha-1}}{1+x}\,dx
$$

**Solution**: Convergence:

$$
\begin{aligned}
\int_1^{+\infty}\frac{x^{\alpha-1}}{1+x}\,dx\leqslant& \int_1^{+\infty}x^{\alpha-2}\,dx=\frac{1}{1-\alpha} < +\infty\\
\int_0^1\frac{x^{\alpha-1}}{1+x}\,dx\leqslant& \int_0^1x^{\alpha-1}\,dx=\frac{1}{\alpha} < +\infty
\end{aligned}
$$

Geometric series:

$$
\frac{1}{1+x} = 1+(-x)+(-x)^2+\cdots\quad 0 < x < 1
$$

Now consider the integral over $(0,1)$:

$$
\begin{aligned}
&\ \frac{x^{\alpha-1}}{1+x}=\sum_{k=0}^{+\infty}(-1)^kx^{k+\alpha-1}\\
\Rightarrow &\int_0^1\frac{x^{\alpha-1}}{1+x}\,dx=\int_0^1\sum_{k=0}^{+\infty}(-1)^kx^{k+\alpha-1}\,dx=\int_0^1\lim_{N\rightarrow +\infty}\sum_{k=0}^{N}(-1)^kx^{k+\alpha-1}\,dx\\
\end{aligned}
$$

We wish to interchange the limit and the integral, i.e., we prove below that

$$
\int_0^1\frac{x^{\alpha-1}}{1+x}\,dx = \lim_{N\rightarrow +\infty}\int_0^1\sum_{k=0}^N(-1)^kx^{k+\alpha-1}\,dx
$$

Estimating the difference:

$$
\begin{aligned}
\left|\int_0^1\frac{x^{\alpha-1}}{1+x}\,dx-\int_0^1\sum_{k=0}^N(-1)^kx^{k+\alpha-1}\,dx\right|=&\ \left|\int_0^1x^{\alpha-1}\left(\frac{1}{1+x}-\sum_{k=0}^N(-1)^kx^k\right)\,dx\right|\\
=&\ \left|\int_0^1x^{\alpha-1}\left(\frac{1}{1+x}-\frac{1-(-x)^{N+1}}{1+x}\right)\,dx\right|\\
=&\ \left|\int_0^1(-1)^{N+1}\frac{x^{N+\alpha}}{1+x}\,dx\right|\\
\leqslant &\ \int_0^1\frac{x^{N+\alpha}}{1+x}\,dx\\
\leqslant &\ \int_0^1x^{N+\alpha}\,dx\\
=&\ \frac{1}{N+\alpha+1}\rightarrow 0
\end{aligned}
$$

Therefore,

$$
\begin{aligned}
\int_0^1\frac{x^{\alpha-1}}{1+x}\,dx =&\ \lim_{N\rightarrow +\infty}\int_0^1\sum_{k=0}^N(-1)^kx^{k+\alpha-1}\,dx\\
=&\ \lim_{N\rightarrow +\infty}\sum_{k=0}^N(-1)^k\frac{1}{k+\alpha}\\
=&\ \sum_{k=0}^{+\infty}(-1)^k\frac{1}{k+\alpha}&\text{(1)}
\end{aligned}
$$

Furthermore,

$$
\begin{aligned}
\int_1^{+\infty}\frac{x^{\alpha-1}}{1+x}\,dx\xlongequal{x=\frac{1}{t}}&\int_0^1\frac{t^{1-\alpha}}{1+\frac{1}{t}}\cdot\frac{1}{t^2}\,dt\\
=&\int_0^1\frac{t^{-\alpha}}{1+t}\,dt\\
\xlongequal[\text{setting }\alpha\rightarrow 1-\alpha]{\text{by (1)}}&\ \sum_{k=0}^{+\infty}(-1)^k\frac{1}{k+1-\alpha}\\
=&\ \sum_{k=1}^{+\infty}(-1)^{k-1}\frac{1}{k-\alpha}
\end{aligned}
$$

Hence, the original integral equals

$$
\begin{aligned}
\int_0^{+\infty}\frac{x^{\alpha-1}}{1+x} =&\ \frac{1}{\alpha}+\sum_{k=1}^{+\infty}(-1)^k\left(\frac{1}{k+\alpha}-\frac{1}{k-\alpha}\right)\\
=&\ \frac{1}{\alpha}+\sum_{k=1}^{+\infty}(-1)^k\frac{2\alpha}{k^2-\alpha^2}\\
\xlongequal{\text{Example 3}}&\ \frac{\pi}{\sin\alpha\pi}
\end{aligned}
$$
