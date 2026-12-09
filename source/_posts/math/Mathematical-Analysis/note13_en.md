---
title: Cesàro Sums and the Fejér Integral
hide: true
lang: en
math: true
abbrlink: 9996-en
date: 2021-12-14 21:30:26
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
---

Last week we proved that if $f:\mathbb R\rightarrow \mathbb R$ is $2\pi$-periodic with $f\biggl|_{[-\pi,\pi]}\in L^1([-\pi,\pi])$, $f(x_0^+)$ and $f(x_0^-)$ exist, and $f$ satisfies the $Lipschitz$ condition at $x_0$, then
$$
f_n(x_0)\rightarrow \dfrac{f(x_0^+)+f(x_0^-)}{2}
$$

This week we prove $\text{Fejér}$'s theorem: if the $Fourier$ series of $f$ converges at $x_0$, then it must converge to $f(x_0)$. Before proving $\text{Fejér}$'s theorem, we first introduce the $\text{Cesàro}$ sum.

## Definition 1 (Cesàro Sum)

Let $\{a_n\}$ be a numerical series, and let $S_n = \sum\limits_{i=1}^na_i$ be its partial sums. Define

$$
\sigma_{n}=\frac{1}{n}(S_1+S_2+\cdots+S_n)
$$

Then $\sigma_n$ is called the $\text{Cesàro}$ sum of the series $\sum\limits_{k=1}^{\infty}a_k$.

## Proposition 2 (Cesàro Sum Converges to the Series)

If $\sum\limits_{k=1}^{\infty}a_k$ converges, then $\{\sigma_n\}$ converges, and

$$
\lim_{n\rightarrow \infty}\sigma_n= \sum_{k=1}^{\infty}a_k
$$

---

**Proof**: By the $Stolz$ theorem,

$$
\lim_{n\rightarrow \infty}\sigma_n =\lim_{n\rightarrow \infty}\frac{S_1+\cdots+S_n}{n}= \lim_{n\rightarrow \infty}\frac{S_n}{n - (n-1)} = \lim_{n\rightarrow \infty}S_n = \sum_{k=1}^{\infty} a_k
$$

**Remark**: The converse does not hold. Let $a_n = (-1)^{n-1}$, so $\sum a_n = 1-1+1-1+\cdots$. Then

$$
S_n=\begin{cases}
0,&n=2k\\
1,&n=2k-1
\end{cases}
\quad \sigma_n=\begin{cases}
\frac{1}{2},&n=2k\\
\frac{k}{2k-1}\rightarrow\frac{1}{2},&n=2k-1
\end{cases}
$$

## Proposition 3 (A Trigonometric Series Identity)

$$
\sum_{k=0}^{n-1}\sin(k+\frac{1}{2})t = \frac{\sin^2\frac{n}{2}t}{\sin\frac{1}{2}t}
$$

---

**Proof**: (Method 1: Product-to-sum formula)

When $t\neq 2m\pi$,

$$
\begin{aligned}
\sin\frac{1}{2}t\sum_{k=0}^{n-1}\sin(k+\frac{1}{2})t=&\ \frac{1}{2}\sum_{k=0}^{n-1}(\cos kt-\cos(k+1)t)\\
=&\ \frac{1}{2}(1-\cos nt)\\
=&\ \frac{1}{2}(1-(1-2\sin^2\frac{n}{2}t))\\
=&\ \sin^2\frac{n}{2}t

\end{aligned}
$$

When $t = 2m\pi$,

$$
\text{RHS} = \lim_{t\rightarrow 2m\pi}\frac{\sin^2\frac{n}{2}t}{\sin\frac{1}{2}t}=\lim_{t\rightarrow 0}\frac{(\frac{n}{2}t)^2}{\frac{1}{2}t} = 0 = \text{LHS}
$$

(Method 2: Complex exponential summation)

Since $\sin x = i\dfrac{e^{-ix}-e^{ix}}{2}$, we have

$$
\begin{aligned}
\sum_{k=0}^{n-1}\sin(k+\frac{1}{2})t=&\ \sum_{k=0}^{n-1}i\frac{e^{-i(k+\frac{1}{2})t}-e^{i(k+\frac{1}{2})t}}{2}\\
=&\ \frac{i}{2}\left(e^{-\frac{i}{2}t}\sum_{k=0}^{n-1}e^{-ikt}-e^{\frac{i}{2}t}\sum_{k=0}^{n-1}e^{ikt}\right)\\
=&\ \frac{i}{2}\left(e^{-\frac{i}{2}t}\frac{1-e^{-int}}{1-e^{-it}}-e^{\frac{i}{2}t}\frac{1-e^{int}}{1-e^{it}}\right)\\
=&\ \frac{i}{2}\cdot\frac{2-e^{-int}-e^{int}}{e^{\frac{i}{2}t}-e^{-\frac{i}{2}t}}\\
=&\ \frac{i}{2}\cdot\frac{2-2\cos nt}{i\cdot 2\sin\frac{t}{2}}\\
=&\ \frac{1-\cos nt}{2\sin\frac{t}{2}}\\
=&\ \frac{2\sin^2\frac{n}{2}t}{2\sin\frac{t}{2}}\\
=&\ \frac{\sin^2\frac{n}{2}t}{\sin\frac{t}{2}}
\end{aligned}
$$

## Computing the Cesàro Sum of a Fourier Series

Let $f:\mathbb R\rightarrow \mathbb R$ be $2\pi$-periodic with $f\biggl|_{[-\pi,\pi]}\in L^1([-\pi,\pi])$. Then

$$
f_n(x)=\int_0^{\pi}\frac{f(x+t)+f(x-t)}{2}D_n(t)\,dt
$$

where $D_n(t)=\dfrac{\sin(n+\frac{1}{2})t}{\pi\sin(\frac{1}{2}t)}$.

$$
\sigma_n(x) = \frac{1}{n}\sum_{k=0}^{n-1}f_k = \int_0^{\pi}\frac{f(x+t)+f(x-t)}{2}\cdot \frac{1}{n}\sum_{k=0}^{n-1}D_k(t)\,dt
$$

Define $E_n(t)$ as follows:

$$
\frac{1}{n}\sum_{k=0}^{n-1}D_k(t)=\frac{1}{n}\sum_{k=0}^{n-1}\frac{\sin(k+\frac{1}{2})t}{\pi\sin\frac{1}{2}t}=\frac{\sin^2\frac{n}{2}t}{n\pi\sin^2\frac{1}{2}t}=:E_n(t)
$$

Then the $\text{Cesàro}$ sum of the $Fourier$ series is

$$
\sigma_n = \int_0^{\pi}\frac{f(x+t)+f(x-t)}{2}E_n(t)\,dt
$$

## Proposition 4 (Properties of En)

(1). $E_n\geqslant 0$

(2). $E_n\in C^{\infty}$, $\int_0^{\pi}E_n = 1$

(3).
$$
\begin{aligned}
&E_n(0)=\frac{n}{\pi}\Rightarrow \lim_{n\rightarrow \infty}E_n(0) = +\infty\\
&E_n(t) \leqslant \frac{C}{n\delta^2}\quad (0 < \delta \leqslant t < \pi)
\end{aligned}
$$

---

**Proof**: (1). This follows directly from the definition.

(2). Since $D_n$ can be written in the [trigonometric series summation form](/posts/41316-en/), we have $D_n\in C^{\infty}$, and hence $E_n\in C^{\infty}$.

(3). Let $0 < \delta\leqslant t < \pi$. From the graph of $\sin x$ on $[0,\dfrac{\pi}{2}]$, we see that $\sin x\geqslant \dfrac{2}{\pi}x$.

$$
E_n(t)\leqslant \frac{1}{n\pi\sin^2\frac{1}{2}\delta}\leqslant \frac{\pi}{n\delta^2}
$$

## Theorem 5 (Fejér)

Let $f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function with $f\biggl|_{[-\pi,\pi]}\in L^1([-\pi,\pi])$, and let $x\in\mathbb R$ such that $f(x^+)$ and $f(x^-)$ exist. If the $Fourier$ series of $f$ converges at $x$, then its value at $x$ must equal $\dfrac{f(x^+)+f(x^-)}{2}$.

---

**Proof**: To prove that the $Fourier$ series of $f$ converges to $\dfrac{f(x^+)+f(x^-)}{2}$, it suffices to show that the $\text{Cesàro}$ sum of the $Fourier$ series of $f$ converges to $\dfrac{f(x^+)+f(x^-)}{2}$. Thus we estimate $\sigma_n(x)$ against $\dfrac{f(x^+)+f(x^-)}{2}$:

$$
\begin{aligned}
\left|\sigma_n(x)-\dfrac{f(x^+)+f(x^-)}{2}\right| =&\ \left|\int_0^{\pi}\dfrac{f(x+t)+f(x-t)}{2}E_n(t)\,dt-\dfrac{f(x^+)+f(x^-)}{2}\right|\\
=&\ \left|\int_0^{\pi}\frac{f(x+t)-f(x^+)+f(x-t)-f(x^-)}{2}E_n(t)\,dt\right|
\end{aligned}
$$

Let $0 < \delta \leqslant 1 < \pi$. Since $E_n(t)$ approaches $0$ on $[\delta, \pi]$ as $n\rightarrow \infty$, and the fraction on the left approaches $0$ on $[0,\delta]$ as $\delta\rightarrow 0$, we split the domain of integration into two parts and estimate each separately:

$$
\begin{aligned}
&\ \left|\int_0^{\delta}\frac{f(x+t)-f(x^+)+f(x-t)-f(x^-)}{2}E_n(t)\,dt\right|\\
\leqslant&\int_0^{\delta}|f(x+t)-f(x^+)+f(x-t)-f(x^-)|\cdot E_n(t)\,dt\\
\leqslant&\int_0^{\delta}(|f(x+t)-f(x^+)|+|f(x-t)-f(x^-)|)\,dt&(\text{Property 2 of } E_n)\\
\leqslant&\sup_{0 < t \leqslant \delta}|f(x+t)-f(x^+)|+\sup_{0 < t \leqslant\delta}|f(x-t)-f(x^-)|&(\delta\leqslant 1)
\end{aligned}
$$

$$
\begin{aligned}
&\ \left|\int_{\delta}^{\pi}\frac{f(x+t)-f(x^+)+f(x-t)-f(x^-)}{2}E_n(t)\,dt\right|\\
\leqslant&\int_{\delta}^{\pi}|f(x+t)-f(x^+)+f(x-t)-f(x^-)|\cdot E_n(t)\,dt\\
\leqslant&\left(2\int_{-\pi}^{\pi}f(t)\,dt+\pi|f(x^+)|+\pi|f(x^-)|\right)\cdot \frac{C}{n\delta^2}&(\text{periodicity of } f(x), \text{ Property 3 of } E_n)\\
\leqslant&\ \frac{CM}{n\delta^2}
\end{aligned}
$$

Hence,

$$
\left |\sigma_n(x)-\dfrac{f(x^+)+f(x^-)}{2}\right|\leqslant \frac{CM}{n\delta^2}+ \sup_{0 < t \leqslant \delta}|f(x+t)-f(x^+)|+\sup_{0 < t \leqslant\delta}|f(x-t)-f(x^-)|
$$

Taking the limit superior,

$$
\mathop{\overline{\lim}}\limits_{n\rightarrow \infty}\left |\sigma_n(x)-\dfrac{f(x^+)+f(x^-)}{2}\right|\leqslant \sup_{0 < t \leqslant \delta}|f(x+t)-f(x^+)|+\sup_{0 < t \leqslant\delta}|f(x-t)-f(x^-)|
$$

Letting $\delta\rightarrow 0$, we obtain

$$
0\leqslant\mathop{\underline{\lim}}\limits_{n\rightarrow \infty}\left |\sigma_n(x)-\dfrac{f(x^+)+f(x^-)}{2}\right|\leqslant \mathop{\overline{\lim}}\limits_{n\rightarrow \infty}\left |\sigma_n(x)-\dfrac{f(x^+)+f(x^-)}{2}\right|\leqslant 0
$$

Therefore,

$$
\lim_{n\rightarrow \infty}\left |\sigma_n(x)-\dfrac{f(x^+)+f(x^-)}{2}\right| = 0
$$
