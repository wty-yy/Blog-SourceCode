---
title: Riemann–Lebesgue Theorem
hide: true
lang: en
math: true
abbrlink: 41316-en
date: 2021-12-02 22:21:33
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Fourier
---

## Proposition 1 (Piecewise Constant Approximation)

Let $f\in L^1([a,b])$. Then $\forall \varepsilon > 0,\ \exists g : [a, b]\rightarrow \mathbb R$ such that $g$ is **piecewise constant** and

$$
\int_a^b|f-g| < \varepsilon
$$

**Piecewise constant**: There exists a partition $a=a_0\leqslant a_1\leqslant a_2\leqslant\cdots\leqslant a_N = b$ of $[a,b]$ such that $g\biggl|_{(a_{i-1},a_i)} = C_i$.

---

**Idea**: For a $\text{Riemann integrable}$ function, it is easy to construct a piecewise constant function $g$. For an absolutely integrable function, setting it to $0$ near singularities while leaving it unchanged elsewhere allows us to approximate it by a $\text{Riemann integrable}$ function; since a $\text{Riemann integrable}$ function can in turn be approximated by a piecewise constant function, an absolutely integrable function can also be approximated by a piecewise constant function.

**Proof**:

$(1).$ $f$ is $\text{Riemann integrable}$. For any $\varepsilon > 0$, there exists a partition of $[a,b]$,

$$
a = a_0 < a_1 < \cdots < a_N =  b
$$

such that

$$
\sum_{i=1}^N\omega_i(a_i-a_{i-1}) \leqslant \frac{\varepsilon}{2}
$$

where $\omega_i = \sup\limits_{x,y\in[a_{i-1},a_i]}|f(x)-f(y)|$. Define $g:[a, b]\rightarrow \mathbb R$ by

$$
\begin{aligned}
g(x) =&\  f(a_{i-1}),\quad x\in [a_{i-1},a_i)\quad 1\leqslant i \leqslant N-1\\
g(x) = &\ f(a_N),\quad x\in [a_{N-1}, a_N]
\end{aligned}
$$

Then

$$
\int_a^b|f-g|=\sum_{i=1}^N\int_{a_{i-1}}^{a_i}|f-g|\leqslant \sum_{i=1}^N\int_{a_{i-1}}^{a_i}\omega_i\leqslant \frac{\varepsilon}{2}
$$

$(2):$ Suppose $f$ has finitely many singularities, with $c\in (a, b)$ (not at an endpoint). Then $\lim\limits_{\delta\rightarrow 0^+}\int_{c-\delta}^{c+\delta}|f|\rightarrow 0$, so there exists $\delta >0$ such that

$$
\int_{c-\delta}^{c+\delta}|f|\leqslant \frac{\varepsilon}{2}
$$

Define $h:[a, b]\rightarrow \mathbb R$ by

$$
h(x)=\begin{cases}
f(x),&x\in[a,b]\backslash[c-\delta,c+\delta]\\
0,&x\in[c-\delta,c+\delta]
\end{cases}
$$

Then $h$ is $\text{Riemann integrable}$ and

$$
\int_a^b|h-f|=\int_{c-\delta}^{c+\delta}|f|\leqslant \frac{\varepsilon}{2}
$$

By $(1)$, there exists a piecewise constant function $g$ such that

$$
\int_a^b|g-h|\leqslant\frac{\varepsilon}{2}\Rightarrow \int_a^b|g-f|\leqslant \varepsilon
$$

**QED**

## Proposition 2 (Smooth Function Approximation)

Let $f\in L^1([a,b])$. Then $\forall \varepsilon > 0$, $\exists g:[a, b]\rightarrow \mathbb R$ with $g\in C^{\infty}$ such that

$$
\int_a^b|f-g|\leqslant \varepsilon
$$

---

**Idea**: Similar to the proof of **Proposition 1**, we first show that a $\text{Riemann integrable}$ function can be approximated by a smooth function (using the $\text{Weierstrass}$ theorem), and then approximate functions with singularities by $\text{Riemann integrable}$ functions.

**Proof**: Assume $f$ is $\text{Riemann integrable}$. Construct a partition similarly to **Proposition 1**. To ensure smoothness of $g$, on the subinterval $[a_{i-1}, a_i]$, take $g$ to be the line segment connecting $(a_{i-1}, f(a_{i-1})$ and $(a_i, f(a_i))$, namely

$$
g(x) = \frac{x - a_{i-1}}{a_i-a_{i-1}}f(a_i)+\frac{a_i-x}{a_i-a_{i-1}}f(a_{i-1})
$$

Then

$$
\begin{aligned}
|f(x)-g(x)| = & \left|\frac{x - a_{i-1}}{a_i-a_{i-1}}(f(x)-f(a_i))+\frac{a_i-x}{a_i-a_{i-1}}(f(x)-f(a_{i-1}))\right|\\

\leqslant &\ \frac{x - a_{i-1}}{a_i-a_{i-1}}|f(x)-f(a_i)|+\frac{a_i-x}{a_i-a_{i-1}}|f(x)-f(a_{i-1})|\\
\leqslant &\ \frac{x - a_{i-1}}{a_i-a_{i-1}}\omega_i+\frac{a_i-x}{a_i-a_{i-1}}\omega_i\\
\leqslant &\ \omega_i\\
\end{aligned}
$$

Hence

$$
\int_a^b|f-g|=\sum_{i=1}^N\int_{a_{i-1}}^{a_i}|f-g|\leqslant\sum_{i=1}^N\omega_i(a_i-a_{i-1})\leqslant\frac{\varepsilon}{2}
$$

By the $\text{Weierstrass}$ theorem, there exists a polynomial $P$ such that $\displaystyle \sum\limits_{x\in[a,b]}|P(x)-g(x)|\leqslant \dfrac{\varepsilon}{2(b-a)}$, so

$$
\int_{a}^b|P-g|\leqslant \frac{\varepsilon}{2(b-a)}(b-a) = \frac{\varepsilon}{2}
$$

Thus

$$
\int_a^b|P-f|\leqslant \varepsilon
$$

The case where $f$ has singularities follows by the exact same argument as in **Proposition 1**.

**QED**

## Theorem 3 (Riemann–Lebesgue Theorem)

Let $f\in L^1([a,b])$. Then 
$$
\begin{gathered}
\lim\limits_{\lambda\rightarrow +\infty}\int_a^bf(x)\sin\lambda x\,dx = 0\\
\lim\limits_{\lambda\rightarrow +\infty}\int_a^bf(x)\cos\lambda x\,dx = 0
\end{gathered}
$$

---

**Idea**: There are three proof approaches: approximating by piecewise constant functions (where each subinterval is directly integrable), approximating by continuous functions (shifting by half a period to obtain cancellation in the trigonometric function, then applying uniform continuity), and approximating by differentiable functions (via integration by parts).

**Proof**: (All three approaches consist of two steps: Step 1 proves that the theorem holds for a class of well-behaved functions, and Step 2 proves that $f$ can be approximated by such a well-behaved function.)

**Method 1**: 

**Step 1**. Let $f$ be a piecewise constant function with $f\biggl|_{[a_{i-1},a_i]} = C_i,\ a = a_0< a_1 < \cdots < a_N = b$.

$$
\int_a^bf(x)\sin\lambda x\,dx = \sum_{i=1}^N\int_{a_{i-1}}^{a_i}C_i\sin\lambda x \,dx = \frac{1}{\lambda}\sum_{i=1}^NC_i(\cos\lambda a_{i-1}-\cos\lambda a_i)
$$

Then

$$
\begin{aligned}
\left|\int_a^bf(x)\sin\lambda x\,dx\right|\leqslant \frac{1}{\lambda}\sum_{i=1}^N2C_i\leqslant \frac{2NC}{\lambda}\rightarrow 0
\end{aligned}
$$

where $C = \max\limits_{x\in[a, b]}f(x)$.

**Step 2**. Let $f\in L^1([a,b])$. By **Proposition 1**, there exists a piecewise constant function $g:[a, b]\rightarrow \mathbb R$ such that

$$
\int_a^b|f-g|\leqslant \frac{\varepsilon}{2}
$$

By **Step 1**, $\int_a^bg(x)\sin\lambda x\,dx\rightarrow 0\quad (\lambda \rightarrow +\infty)$.

Then $\exists M > 0$ such that $\forall \lambda \geqslant M$,

$$
\left|\int_a^bg(x)\sin\lambda x\,dx\right|\leqslant \frac{\varepsilon}{2}
$$

Hence

$$
\left|\int_a^bf(x)\sin\lambda x\,dx - \int_a^bg(x)\sin\lambda x\,dx\right|\leqslant \int_a^b|f-g|\,dx\leqslant \frac{\varepsilon}{2}
$$

Therefore, when $\lambda \geqslant M$,

$$
\left|\int_a^bf(x)\sin\lambda x\,dx\right|\leqslant \varepsilon
$$

**QED**

**Method 2**:

**Step 1**. Let $f\in C([a,b])$. Then

$$
\begin{aligned}
I = \int_a^bf(x)\sin\lambda x\,dx\xlongequal{x = y+\frac{\pi}{\lambda}}&\int_{a-\frac{\pi}{\lambda}}^{b-\frac{\pi}{\lambda}}f(y+\frac{\pi}{\lambda})\sin\lambda(y+\frac{\pi}{\lambda})\,dy\\
=&-\int_{a-\frac{\pi}{\lambda}}^{b-\frac{\pi}{\lambda}}f(y+\frac{\pi}{\lambda})\sin\lambda y\,dy
\end{aligned}
$$

Then

$$
\begin{aligned}
I =& \ \frac{1}{2}\left(\int_a^bf(x)\sin\lambda x\,dx - \int_{a-\frac{\pi}{\lambda}}^{b-\frac{\pi}{\lambda}}f(x+\frac{\pi}{\lambda})\sin\lambda x\,dx\right)\\
=& \ \frac{1}{2}\left(-\int_{a-\frac{\pi}{\lambda}}^af(x+\frac{\pi}{\lambda})\sin\lambda x\,dx+\int_{b-\frac{\pi}{\lambda}}^bf(x)\sin\lambda x\,dx+\int_a^{b-\frac{\pi}{\lambda}}(f(x)-f(x+\frac{\pi}{\lambda}))\sin\lambda x\,dx\right)\\
=&\ \frac{1}{2}(I_1+I_2+I_3)
\end{aligned}
$$

where $I_1$ and $I_2$ are bounded using the length of the integration intervals, and $I_3$ is bounded using the uniform continuity of $f$.

Let $|f|\leqslant M$. Then

$$
\begin{aligned}
I_1 \leqslant & \ \frac{M\pi}{\lambda}\rightarrow 0\\
I_2 \leqslant & \ \frac{M\pi}{\lambda}\rightarrow 0\\
I_3\leqslant &\ \sup_{|x-y|\leqslant \frac{\pi}{\lambda}}|f(x)-f(y)|(b-a)\rightarrow 0
\end{aligned}
$$

**Step 2**. Apply **Proposition 2**; the remainder of the argument is identical to **Method 1**.

**QED**

**Method 3**: Let $f\in C^{\infty}([a,b])$. Then

$$
\begin{aligned}
I = \int_a^bf(x)\sin\lambda x\,dx =& -\int_a^bf(x)\,d\frac{\cos\lambda x}{\lambda}\\
=& -\frac{1}{\lambda}f(x)\cos\lambda x\biggl|_a^b+\frac{1}{\lambda}\int_a^b(\cos\lambda x)f'(x)\,dx\\
=& \ \frac{1}{\lambda}\left(f(a)\cos\lambda a - f(b)\cos\lambda b + \int_a^b(\cos\lambda x)f'(x)\,dx\right)
\end{aligned}
$$

Since a continuous function on a closed interval is bounded, $|f|\leqslant M_1$ and $|f'|\leqslant M_2$, so

$$
|I|\leqslant \frac{1}{\lambda}(2M_1+(b-a)M_2)\rightarrow 0
$$

**Step 2**. Apply **Proposition 2**; the remainder of the argument is identical to **Method 1**.

**QED**

## Proposition 4 (A Trigonometric Summation Identity)

Let $n\in \mathbb Z_{\geqslant 1}$. Then

$$
\frac{1}{2} + \sum_{k=1}^n\cos k\theta = \frac{\sin(n+\frac{1}{2})\theta}{2\sin\frac{\theta}{2}}\quad \theta\in \mathbb R
$$

---

**Proof**: 

The value at $\theta = 2k\pi$ is

$$
\lim\limits_{\theta\rightarrow 2k\pi}\frac{\sin(n+\frac{1}{2})\theta}{2\sin\frac{\theta}{2}}\xlongequal{\text{periodicity}}\lim_{\theta\rightarrow 0}\frac{\sin(n+\frac{1}{2})\theta}{2\sin\frac{\theta}{2}}=\frac{(n+\frac{1}{2})\theta}{\theta} = n+\frac{1}{2}
$$

When $\theta\neq 2k\pi$,

$$
\begin{aligned}
2\sin\frac{\theta}{2}\left(\frac{1}{2}+\sum_{k=1}^n\cos k\theta\right)=&\ \sin\frac{\theta}{2}+2\sum_{k=1}^n\sin\frac{\theta}{2}\cos k\theta\\
=&\ \sin\frac{\theta}{2}+\sum_{k=1}^n(\sin(k+\frac{1}{2})\theta-\sin(k-\frac{1}{2})\theta)\\
=&\ \sin\frac{\theta}{2}+\sin\frac{3}{2}\theta-\sin\frac{\theta}{2}+\sin\frac{5}{2}\theta-\sin\frac{3}{2}\theta+\cdots+\sin(n+\frac{1}{2})\theta-\sin(n-\frac{1}{2})\theta\\
=& \sin(n+\frac{1}{2})\theta
\end{aligned}
$$

**QED**

## Deriving the Partial Sums of a Fourier Series

The $Fourier$ series of $f(x)$ is:

$$
\frac{1}{2}a_0+\sum_{k=1}^{+\infty}\{a_k\cos kx+b_k\sin kx\}
$$

where $a_k = \frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos kx\,dx,\ b_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin kx\,dx$.

Since $f$ is absolutely integrable, 

$$
\int_{-\pi}^{\pi}|f\sin kx|\,dx\leqslant \int_{-\pi}^{\pi}|f|\,dx  < +\infty
$$

so $a_k$ and $b_k$ are well-defined.

Next, we compute the $n$-th partial sum of the $Fourier$ series:

$$
\begin{aligned}
f_n(x)=&\ \frac{1}{2}a_0+\sum_{k=1}^n\{a_k\cos kx+b_k\sin kx\}\\
=&\ \frac{1}{2\pi}\int_{-\pi}^{\pi}f(t)\,dt+\sum_{k=1}^n\left\{\frac{1}{\pi}\int_{-\pi}^{\pi}f(t)\cos kt\,dt\cos kx+\frac{1}{\pi}\int_{-\pi}^{\pi}f(t)\sin kt\,dt \sin kx\right\}\\
=&\ \frac{1}{\pi}\int_{-\pi}^{\pi}f(t)\left\{\frac{1}{2}+\sum_{k=1}^n(\cos kt\cos kx+\sin kt\sin kx)\right\}\,dt\\
=&\ \frac{1}{\pi}\int_{-\pi}^{\pi}f(t)\left\{\frac{1}{2}+\sum_{k=1}^n\cos k(t-x)\right\}\,dt\\
=&\ \frac{1}{\pi}\int_{-\pi}^{\pi}f(t)\frac{\sin(n+\frac{1}{2})(t-x)}{2\sin\frac{1}{2}(t-x)}\,dt\\
\xlongequal{t-x\rightarrow t}&\ \frac{1}{\pi}\int_{-\pi-x}^{\pi-x}f(t+x)\frac{\sin(n+\frac{1}{2})t}{2\sin\frac{1}{2}t}\,dt\\
\xlongequal{\text{periodicity}}&\ \frac{1}{\pi}\int_{-\pi}^{\pi}f(t+x)\frac{\sin(n+\frac{1}{2})t}{2\sin\frac{1}{2}t}\,dt\\
=&\ \frac{1}{\pi}\int_0^{\pi}f(t+x)\frac{\sin(n+\frac{1}{2})t}{2\sin\frac{1}{2}t}\,dt+\frac{1}{\pi}\int_{-\pi}^{0}f(t+x)\frac{\sin(n+\frac{1}{2})t}{2\sin\frac{1}{2}t}\,dt\\
\xlongequal[t\rightarrow -t]{\text{second term}}&\ \frac{1}{\pi}\int_0^{\pi}\frac{f(x+t)+f(x-t)}{2}\cdot\frac{\sin(n+\frac{1}{2})t}{\sin\frac{1}{2}t}\,dt
\end{aligned}
$$

Assuming $f$ is continuous, let 

$$
D_n(x) = \frac{\sin(n+\frac{1}{2})x}{\pi\sin\frac{1}{2}x}
$$

Then

$$
f_n(x) = \int_0^{\pi}\frac{f(x+t)+f(x-t)}{2}D_n(t)\,dt
$$

We call $D_n(x)$ the **kernel** of the integral for $f_n(x)$, which is the key component in evaluating this integral.

## Proposition 5 (Properties of $D_n$)

With $D_n$ defined as above, we have

1. $\int_0^{\pi}D_n(t)\,dt = 1$ (weight function)

2. $\lim\limits_{n\rightarrow +\infty}D_n(0)= +\infty$ (weight concentrates at the origin)

---

**Proof**: 

1. 

$$
\begin{aligned}
\int_0^{\pi}D_n(t)\,dt=&\ \frac{2}{\pi}\int_0^{\pi}\frac{\sin(\frac{1}{2}+n)t}{2\sin\frac{1}{2}t}\,dt
=&\ \frac{2}{\pi}\int_0^{\pi}\left(\frac{1}{2}+\sum_{k=1}^n\cos kx\right)\,dx\\
=&\ \frac{2}{\pi}\int_0^{\pi}\frac{1}{2}\,dx\\
=&\ 1
\end{aligned}
$$

2. As $n\rightarrow +\infty$,

$$
D_n(0) = \frac{2n+1}{\pi}\rightarrow +\infty
$$
