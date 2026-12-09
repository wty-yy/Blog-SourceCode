---
title: Volume Formula for the n-Dimensional Ball
hide: true
lang: en
math: true
abbrlink: 32003-en
date: 2021-10-10 17:54:09
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Integration
 - Sequences
---

Once we have studied [Fubini's Theorem](/posts/54113-en/) and [change of variables in integration](), we are basically ready to solve this problem.

### Problem

Let

$$
\begin{aligned}
B_1 &= \{x\in\mathbb R^n: |x| < 1\},\quad \text{n-dimensional unit ball}\\
B_R &= \{x\in\mathbb R^n: |x| < R\},\quad \text{n-dimensional ball of radius R}\\
\omega_n &= V(B_1) = \int_{B_1} 1\, dx,\quad \text{volume of the n-dimensional ball}\\
I_n &= \int_0^{\frac{\pi}{2}} \cos^n\theta\,d\theta,\quad \text{auxiliary quantity}
\end{aligned}
$$

Find an explicit expression for $\omega_n$.

### Steps

Following Prof. Zhou's proof, we divide the derivation into three steps:

1. $\omega_{n+1} = 2\omega_nI_{n+1}$, by Fubini's theorem

2. $\displaystyle I_{n+1} = \frac{n}{n+1}I_{n-1}$, by integration by parts

3. $\displaystyle \omega_n = \frac{2\pi^{\frac{n}{2}}}{n\Gamma(\frac{n}{2})}$, by sequence recurrence relations

where $\Gamma(\cdot)$ denotes the [Gamma function](https://zhuanlan.zhihu.com/p/114041258).

### Proof

#### Step 1

By [change of variables in integration](), in $n$-dimensional space we have $B_R = R^nB_1$.

Using Fubini's theorem, we reduce the $(n+1)$-dimensional integral into an $n$-dimensional integral and a $1$-dimensional integral:

$$
\begin{aligned}
\omega_{n+1} &= \int\limits_{x_1^2+x_2^2+\cdots+x_{n+1}^2\leqslant 1}1\,dx_1dx_2\cdots dx_{n+1}\\
&= \int^1_{-1}\left\{\int_{x_1^2+x_2^2+\cdots+x_n^2\leqslant 1-x_{n+1}^2}1\,dx_1\cdots dx_n\right\}dx_{n+1}\\
&= 2\int^1_0B_{\sqrt{1-x_{n+1}^2}}\,dx_{n+1}\\
&= 2\omega_n\int^1_0(1-x_{n+1}^2)^{\frac{n}{2}}\,dx_{n+1}\\
&\xlongequal{x_{n+1} = \sin\theta} 2\omega_n\int_0^{\frac{\pi}{2}}(\cos^2\theta)^{\frac{n}{2}}\,d\sin\theta\\
&= 2\omega_n\int_0^{\frac{\pi}{2}}\cos^{n+1}\theta\,d\theta\\
&= 2\omega_nI_{n+1}
\end{aligned}
$$

#### Step 2

$$
\begin{aligned}
I_{n+1} &= \int_0^{\frac{\pi}{2}}\cos^{n+1}\theta\,d\theta\\
&= \int_0^{\frac{\pi}{2}}\cos^n\theta\,d\sin\theta\\
&= \cos^n\theta \sin\theta\bigg|_0^{\frac{\pi}{2}}-\int_0^{\frac{\pi}{2}}\sin\theta\cdot n\cos^{n-1}\theta\cdot(-\sin\theta)\,d\theta\\
&= n\int_0^{\frac{\pi}{2}}\sin^2\theta\cos^{n-1}\theta\,d\theta\\
&= n\int_0^{\frac{\pi}{2}}(1-\cos^2\theta)\cos^{n-1}\theta\,d\theta\\
&= n\int_0^{\frac{\pi}{2}}\cos^{n-1}\,d\theta - n\int_0^{\frac{\pi}{2}}\cos^{n+1}\theta\,d\theta\\
&= nI_{n-1} - nI_{n+1}\\
\Rightarrow I_{n+1} &= \frac{n}{n+1}I_{n-1}
\end{aligned}
$$

#### Step 3

From the result of Step 2, $\displaystyle I_{n+1} = \frac{n}{n+1}I_{n-1}$, we consider the odd and even cases for $n$:

$$
\begin{aligned}
I_{2n+1} &= \frac{2n}{2n+1}\cdot\frac{2n-2}{2n-1}\cdots\frac{2}{3}I_1 = \frac{(2n)!!}{(2n+1)!!}\\
I_{2n} &= \frac{2n-1}{2n}\cdot\frac{2n-3}{2n-2}\cdots\frac{1}{2}I_0 = \frac{(2n-1)!!}{(2n)!!}\cdot\frac{\pi}{2}
\end{aligned}
$$

Hence, from the result of Step 1, $\omega_{n+1} = 2\omega_nI_{n+1}$, we obtain

$$
\begin{aligned}
\omega_{2n+1} &= 2\omega_{2n}I_{2n+1}\\
&= 2^2\cdot I_{2n+1}I_{2n}\omega_{2n-1}\\
&= 2^3\cdot I_{2n+1}I_{2n}I_{2n-1}\omega_{2n-2}\\
&\ \ \vdots\\
&= 2^{2n}I_{2n+1}I_{2n}\cdots I_2\omega_1
\end{aligned}
$$

Here $\omega_1$ is the volume of the $1$-dimensional unit ball. Since $1$-dimensional space is a line, $B_1$ is a line segment of length $2$, so $\omega_1 = 2$. Thus,

$$
\begin{aligned}
\frac{\omega_{2n+1}}{2^{2n+1}} &= I_{2n+1}I_{2n}\cdots I_2\\
&= (I_{2n+1}I_{2n-1}\cdots I_3)(I_{2n}I_{2n-2}\cdots I_2)\\
&= \left(\frac{(2n)!!}{(2n+1)!!}\cdot\frac{(2n-2)!!}{(2n-1)!!}\cdots\frac{4!!}{5!!}\cdot\frac{2!!}{3!!}\right)\left(\frac{(2n-1)!!}{(2n)!!}\cdot\frac{(2n-3)!!}{(2n-2)!!}\cdots\frac{3!!}{4!!}\cdot\frac{1!!}{2!!}\right)\left(\frac{\pi}{2}\right)^n\\
&= \frac{1}{(2n+1)!!}\cdot\left(\frac{\pi}{2}\right)^n
\end{aligned}
$$

Therefore,

$$
\omega_{2n+1} = \frac{2(2\pi)^n}{(2n+1)!!}
$$

Again using $\omega_n = 2\omega_{n-1}I_{n}$, we get

$$
\begin{aligned}
\omega_{2n} &= 2\omega_{2n-1}I_{2n}\\
&= 2\cdot \frac{2(2\pi)^{n-1}}{(2n-1)!!}\cdot\frac{(2n-1)!!}{(2n)!!}\cdot\frac{\pi}{2}\\
&= \frac{(2\pi)^n}{2n(2n-2)(2n-4)\cdots4\cdot2}\\
&= \frac{(2\pi)^n}{2^n\cdot n!}\\
&= \frac{\pi^n}{n!}
\end{aligned}
$$

Summarizing,

$$
\begin{cases}
\omega_{2n} = \dfrac{\pi^n}{n!}\\
\omega_{2n+1} = \dfrac{2(2\pi)^n}{(2n+1)!!}
\end{cases}
$$

Now we verify the target formula $\displaystyle \omega_n = \frac{2\pi^{\frac{n}{2}}}{n\Gamma(\frac{n}{2})}$.

Substituting $2n$ gives

$$
\begin{aligned}
\omega_{2n} &= \frac{2\pi^n}{2n\Gamma(n)}\\
&=\frac{\pi^n}{n\cdot(n-1)!}\\
&=\frac{\pi^n}{n!}
\end{aligned}
$$

This holds!

Substituting $2n+1$ gives

$$
\begin{aligned}
\omega_{2n+1} &= \frac{2\pi^{\frac{2n+1}{2}}}{(2n+1)\Gamma(\frac{2n+1}{2})}\\
&= \frac{2\pi^{n}\sqrt{\pi}}{(2n+1)\Gamma(n+\frac{1}{2})}
\end{aligned}
$$

Using the identity $\Gamma(x+1)=x\Gamma(x)$, we obtain

$$
\begin{aligned} \Gamma\left(n + \frac{1}{2}\right) & =\left(n-1+\frac{1}{2}\right)\Gamma\left(n-1+\frac{1}{2}\right) \\ & =\left(n-1+\frac{1}{2}\right)\left(n-2+\frac{1}{2}\right)\Gamma\left(n-2+\frac{1}{2}\right) \\ & = \ldots = \left(n-\frac{1}{2}\right)\left(n-\frac{3}{2}\right)\dots \ \frac{1}{2}\ \Gamma\left(\frac{1}{2}\right) \\ & = \frac{(2n-1)(2n-3)\cdots1}{2^n} \cdot \Gamma\left( \frac{1}{2}\right) \\
&= \frac{(2n-1)!!}{2^n}\cdot \Gamma\left(\frac{1}{2}\right)\\
&= \frac{(2n-1)!!}{2^n} \sqrt{\pi}\\
\end{aligned}
$$

Thus,

$$
\begin{aligned}
\omega_{2n+1} &= \frac{2\pi^{n}\sqrt{\pi}}{(2n+1)\frac{(2n-1)!!}{2^n} \sqrt{\pi}}\\
&= \frac{2(2\pi)^n}{(2n+1)!!}
\end{aligned}
$$

This holds!!

In conclusion, the proposition is proved, and the volume formula for the $n$-dimensional unit ball is

$$
\omega_n = \frac{2\pi^{\frac{n}{2}}}{n\Gamma(\frac{n}{2})}
$$

Explicit formulas:

$$
\begin{cases}
\omega_{2n} = \dfrac{\pi^n}{n!}\\
\omega_{2n+1} = \dfrac{2(2\pi)^n}{(2n+1)!!}
\end{cases}
$$

### References

[1]. For the recurrence on $\omega_n$, see [Zhihu - Volume of the n-Dimensional Ball](https://zhuanlan.zhihu.com/p/195437770)

[2]. For the recurrence on the Gamma function, see [Math.StackExchange - Proving that $\Gamma \left(n+ \frac{1}{2}\right) = \frac{(2n)!\sqrt{\pi}}{2^{2n}n!}$](https://math.stackexchange.com/questions/1444967/proving-that-gamma-leftn-frac12-right-frac2n-sqrt-pi22n/1445004#1445004)
