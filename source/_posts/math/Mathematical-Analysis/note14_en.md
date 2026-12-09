---
title: Properties of the 2-Norm in L2 and Convergence of Fourier Series
hide: true
lang: en
math: true
abbrlink: 1149-en
date: 2021-12-20 19:54:30
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
---

Trigonometric polynomial:

$$
P_n = \frac{a_0}{2}+\sum_{k=1}^n\left\{a_k\cos kx+b_k\sin kx\right\}
$$

is called a trigonometric polynomial. If $a_n\ \text{or}\ b_n\neq 0$, then $\text{degree}(P_n) = n$, and $P_n$ can be viewed as a polynomial in $(e^{ix})^k$.

## Theorem (Weierstrass Theorem)

Let $f\in C(\mathbb R)$ be a $2\pi$-periodic function. Then there exist trigonometric polynomials $P_n,\ \text{degree}(P_n)\leqslant n,\ n=1,2,\cdots$, such that $P_n\Rightarrow f$ (uniform convergence).

---

**Idea**: Prove that this holds when $P_n$ is taken to be $\sigma_n$ ($\sigma_n$ was defined in the previous [note](/posts/9996-en/) as the $\text{Cesàro}$ sum of the $Fourier$ series of $f$), and then estimate the difference between them; the method is similar to the proof strategy of [$\text{Fejér}$'s Theorem](/posts/9996-en/).

**Proof**: Since $f$ is a continuous periodic function, we have $|f|\leqslant M$ and $f$ is uniformly continuous, i.e., $\lim\limits_{\delta\rightarrow 0}\sup\limits_{|x_1-x_2|\leqslant \delta}|f(x_1)-f(x_2)| = 0$. Take
$$
P_n=\sigma_n = \frac{1}{n}(f_1+\cdots+f_n)
$$

We now prove $\sigma_n\Rightarrow f$:

$$
\begin{aligned}
\sigma_n-f=&\int_0^{\pi}\frac{f(x+t)-f(x)+f(x-t)-f(x)}{2}E_n(t)\,dt&\text{taking }0 < \delta < \pi\\
\leqslant &\int_0^{\delta}\frac{f(x+t)-f(x)+f(x-t)-f(x)}{2}\,dt+\int_{\delta}^{\pi}4ME_n(t)\,dt\\
=&\ I_1+I_2
\end{aligned}
$$
Estimate $I_1$ and $I_2$ separately:
$$
\begin{gathered}
|I_1|\leqslant 2\sup_{|x_1-x_2|\leqslant\delta}|f(x_1)-f(x_2)|\\
|I_2|\leqslant 4M\frac{C}{n\delta^2}
\end{gathered}
$$

For $\forall \varepsilon > 0$, $\exists 0 < \delta < \pi$ such that $|I_1|\leqslant \dfrac{\varepsilon}{2}$. To ensure $4M\dfrac{C}{n\delta^2} \leqslant \dfrac{\varepsilon}{2}$, we need $n\geqslant \dfrac{8MC}{\delta^2\varepsilon}$, so let $N = \left[\dfrac{8MC}{\delta^2\varepsilon}\right]+1$. Thus, when $n\geqslant N$, we have

$$
\begin{aligned}
&\ |\sigma_n(x)-f(x)|\leqslant \varepsilon\\
\Rightarrow &\ \sigma_n\Rightarrow f(x)\\
\Rightarrow &\ P_n\Rightarrow f(x)
\end{aligned}
$$

**QED**

This shows that any continuous function can be approximated by **trigonometric polynomials**.

Previously, $f\in L^1([a,b])$, $f:[a,b]\rightarrow \mathbb R$, meant that $f\ \text{is Riemann integrable}$ or $f$ has finitely many singularities and $\int_a^b|f|$ converges, and we wrote

$$
||f||_1=\int_a^b|f|
$$

called the **1-norm** of $f$. Analogously, we give the definition of the 2-norm.

## The 2-Norm

### Definition 1 (2-Norm)

Let $f:[a,b]\rightarrow \mathbb R$. If $f$ is $\text{Riemann integrable}$ or $f$ has finitely many singularities and $\int_a^b|f|^2$ converges, then $f$ is said to be integrable or square-integrable, denoted $f\in L^2([a,b])$. When $\int_a^bf^2 < +\infty$, $f$ is square-integrable, and

$$
||f||_2=\left(\int_a^bf^2\right)^\frac{1}{2}
$$

is called the **2-norm** of $f$.

---

The 2-norm is very special, because $L^2([-\pi,\pi])$ has a basis, so it is a linear space and can be likened to the vector space (Euclidean space) $R^n$, with analogous definitions of **inner product** and **orthogonality**.

### Proposition 2 (L2 is Contained in L1)

Let $f\in L^2([a,b])$; then $f\in L^1([a,b])$.

---

**Proof**: When $f$ is $\text{Riemann integrable}$, clearly $f\in L^1([a,b])$. Below we discuss the case with singularities:

$$
\begin{aligned}
\int_a^b|f|=&\int_a^b|f|\cdot 1\\
\leqslant&\ \frac{1}{2}\int_a^b(|f|^2+1)\\
=&\ \frac{1}{2}\int_a^b|f|^2+\frac{1}{2}(b-a) < +\infty
\end{aligned}
$$

Thus $\int_a^b|f|$ converges, so $f\in L^1([a,b])$.

**QED**

### Proposition 3 (Functions in L2 Can Be Approximated by Smooth Functions)

Let $f\in L^2([a,b])$. Then $\forall \varepsilon > 0,\ \exists g\in C^{\infty}([a,b])$ such that

$$
||f-g||_2\leqslant \varepsilon
$$

---

**Proof**: By **Proposition 2**, $f\in L^2([a,b])\Rightarrow f\in L^1([a,b])$. Furthermore, since every function in $L_1$ can be approximated by smooth functions (see [note11 - Proposition 2 (Smooth Function Approximation)](/posts/41316-en/)), there exists a smooth function $g$ such that
$$
|f-g|\leqslant \varepsilon
$$

Then

$$
||f-g||_2 = \left(\int_a^b(f-g)^2\right)^{\frac{1}{2}}\leqslant \left(\int_a^b\varepsilon^2\right)^{\frac{1}{2}}=\sqrt{b-a}\cdot\varepsilon
$$

**QED**

### Proposition 4 (Linearity)

Let $f, g\in L^2([a,b]),\ \alpha,\beta\in \mathbb R$; then $\alpha f+\beta g\in L^2([a,b])$.

---

**Proof**: We only discuss the case with singularities:

$$
\begin{aligned}
\int_a^b(\alpha f+\beta g)^2 =&\int_a^b\{\alpha^2f^2+\beta^2g^2+2\alpha\beta\cdot f\cdot g\}\\
\leqslant&\int_a^b\{\alpha^2f^2+\beta^2g^2+\alpha^2f^2+\beta^2g^2\}\\
=&\ 2\alpha^2\int_a^bf^2+2\beta^2\int_a^bg^2 < +\infty
\end{aligned}
$$

**QED**

### Proposition 5 (Cauchy - Schwarz)

Let $f, g\in L^2([a,b])$; then $fg\in L^1([a,b])$, and

$$
\left|\int_a^bfg\right|\leqslant ||f||_2\cdot||g||_2
$$

---

**Proof**: By the $Cauchy-Scharz$ inequality, we know

$$
\begin{aligned}
&\ \left(\int_a^bfg\right)^2\leqslant\int_a^bf^2\cdot\int_a^bg^2\\
&\left|\int_a^bfg\right|\leqslant\left(\int_a^bf^2\right)^{\frac{1}{2}}\cdot\left(\int_a^bg^2\right)^{\frac{1}{2}}=||f||_2\cdot||g||_2<+\infty
\end{aligned}
$$

**QED**

### Definition 6 (Inner Product)

Let $f,g\in L^2([a,b])$. Define

$$
\langle f, g\rangle =\int_a^b fg
$$

Then $\langle f, g\rangle$ is called the inner product of $f$ and $g$.

### Proposition 7 (Properties of the Inner Product)

Let $f,g,h\in L^2([a,b]),\ \alpha,\beta\in\mathbb R$; then

1. $\langle f, g\rangle=\langle g,f\rangle$ (commutativity)

2. $\langle \alpha f+\beta g, h\rangle = \alpha\langle f,h \rangle+\beta\langle g,h \rangle$ (distributivity, linearity of integration)

3. $|\langle f,g \rangle|\leqslant ||f||_2\cdot||g||_2$ (Proposition 5: the inner product is at most the product of lengths)

4. $||f||_2 = \sqrt{\langle f,f \rangle}$ (length of a function)

### Proposition 8 (Properties of Length)

Let $f, g\in L^2([a,b]),\ k\in \mathbb R$; then

1. $||f||_2\geqslant 0$

2. $||kf||_2=|k|\cdot||f||_2$

3. (Triangle inequality)

$$
\biggl| ||f||_2-||g||_2\biggl|\leqslant ||f\pm g||_2\leqslant ||f||_2+||g||_2
$$

---

**Proof**: We only prove the third property. Since

$$
||f\pm g||_2^2=\langle f\pm g,f\pm g \rangle=||f||_2^2+||g||_2^2\pm2\langle f,g \rangle
$$

using **Proposition 7(3)**, we obtain

$$
\begin{aligned}
||f||_2^2-2||f||_2\cdot||g||_2+||g||_2^2\leqslant&\ ||f\pm g||_2\leqslant ||f||_2^2+2||f||_2\cdot||g||_2+||g||_2^2\\
\Rightarrow\ (||f||_2-||g||_2)^2\leqslant &\ ||f\pm g||_2\leqslant (||f||_2+||g||_2)^2\\
\Rightarrow\ \biggl|||f||_2-||g||_2\biggl|\leqslant &\ ||f\pm g||_2\leqslant ||f||_2+||g||_2
\end{aligned}
$$

**QED**

### Definition 9 (Orthogonality)

Let $f,g\in L^2([a,b])$. If $\langle f,g \rangle=0$, then $f$ and $g$ are said to be orthogonal, denoted $f\perp g$.

The goal of the second part is to prove that $L^2([-\pi,\pi])$ is a **linear space**, and that one of its **orthogonal bases** is

$$
\left\{\frac{1}{2},\sin kx,\cos kx:k=1,2,\cdots\right\}
$$

### Proposition 10 (Pythagorean Theorem)

Let $f,g\in L^2([a,b])$. If $f\perp g$, then

$$
||f+g||_2^2=||f||_2^2+||g||_2^2
$$

---

This can be proved by expanding $||f+g||_2^2=\langle f+g,f+g \rangle$.

### Definition 11 (Convergence in the 2-Norm)

Let $f_n,f\in L^2([a,b]), n=1,2,\cdots$. If $||f_n-f||_2\rightarrow 0\ (n\rightarrow +\infty)$, then $f_n$ is said to converge to $f$ in the 2-norm, denoted

$$
f_n\mathop\longrightarrow\limits^{L^2} f
$$

---

It is easy to see that the convergence modes of function series satisfy the following relationships:

$f_n\Rightarrow f$ (uniform convergence) implies $f_n\rightarrow f$ (pointwise convergence) and $\mathop\longrightarrow\limits^{L^2}$, because

$$
\left(\int_a^b(f_n-f)^2\right)^{\frac{1}{2}}\leqslant\sqrt{b-a}\cdot\sup_{[a,b]}|f_n-f|\leqslant \sqrt{b-a}\cdot \varepsilon
$$

whereas pointwise convergence and $L^2$ convergence do not imply each other.

### Proposition 12 (Convergence of Vectors Implies Convergence of Lengths)

Let $f, f_n\in L^2([a,b]),\ n=1,2,\cdots$. If $f_n\mathop\longrightarrow\limits^{L^2}f\quad (n\rightarrow +\infty)$, then

$$
||f_n||_2\rightarrow ||f||_2\quad(n\rightarrow +\infty)
$$

---

**Proof**: By **Proposition 8 (Triangle Inequality)**,

$$
\biggl| ||f_n||_2-||f||_2\biggl|\leqslant ||f_n- f||_2\rightarrow 0
$$

**QED**

### Proposition 13 (Convergence of Vectors Implies Convergence of Inner Products)

Let $f_n,g_n,f,g\in L^2([a,b]),\ n=1,2,\cdots$. If $f_n\mathop\longrightarrow\limits^{L^2}f,g_n\mathop\longrightarrow\limits^{L^2}g$, then

$$
\langle f_n,g_n \rangle\mathop\longrightarrow\limits^{L^2}\langle f,g \rangle
$$

---

**Proof**:

$$
\begin{aligned}
|\langle f,g \rangle-\langle f_n,g_n \rangle| =&\ |\langle f,g \rangle-\langle f_n,g \rangle+\langle f_n,g \rangle-\langle f_n,g_n \rangle|\\
=&\ |\langle f-f_n,g \rangle+\langle f_n,g-g_n \rangle|\\
\leqslant&\ ||f-f_n||_2\cdot||g||_2+||f_n||_2\cdot||g-g_n||_2\rightarrow 0
\end{aligned}
$$

**QED**

## L2 Convergence of Fourier Series

If $f:\mathbb R\rightarrow \mathbb R,\ f\biggl|_{[-\pi,\pi]}\in L^1([-\pi,\pi])$ is $2\pi$-periodic and $Lipschitz$ continuous, then $f_n\rightarrow f$ pointwise, i.e.,

$$
f(x) = \frac{a_0}{2}+\sum_{k=1}^{\infty}\{a_k\cos kx+b_k\sin kx\}
$$

Analogously, if $f\biggl|_{[-\pi,\pi]}\in L^2([-\pi,\pi])$, does $f_n\mathop\longrightarrow\limits^{L^2}f$ hold—that is, does the $Fourier$ series of $f$ converge to $f$ in $L^2$,

$$
f(x)\xlongequal{L^2}\frac{a_0}{2}+\sum_{k=1}^{\infty}\{a_k\cos kx+b_k\sin kx\}
$$

The answer is yes, which we state below as a theorem.

### Theorem 1 (L2 Convergence of Fourier Series)

Let $f\in L^2([-\pi,\pi])$, and define

$$
\begin{aligned}
&a_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos kx\,dx\quad (k=0,1,2,\cdots)\\
&b_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin kx\,dx\quad (k=1,2,\cdots)\\
&f_n=\frac{a_0}{2}+\sum_{k=1}^n\{a_k\cos kx+b_k\sin kx\}
\end{aligned}
$$

Then $||f_n-f||_2\rightarrow 0\quad(n\rightarrow +\infty)$.

---

From this it follows that

$$
\left\{\frac{1}{2},\cos kx,\sin kx:k\in \mathbb Z_{\geqslant 1}\right\}
$$

is an **orthogonal basis** on $L^2([-\pi,\pi])$.

The proof of this theorem is much more geometric than the earlier proof of pointwise convergence of $f_n$ and does not require heavy computation; it mainly uses the vector properties of functions.

Below we define some notation. Let $f,g\in L^2([-\pi,\pi])$, and let $f_n$ be the partial sum of the first $n+1$ terms of the $Fourier$ series of $f$; by definition we have

$$
(f-g)_n=f_n-g_n
$$

Denote

$$
\mathcal{A}_n = \text{span}\left\{\frac{1}{2},\cos mx, \sin kx:m, k = 1,2,\cdots, n\right\}
$$

where $\text{span}$ denotes the **linear span of the basis**; then $f_n\in \mathcal{A}_n$.

### Lemma 1 ($f_n$ as the Projection of $f$ onto $\mathcal{A}_n$)

1. (Orthogonality) $\langle f-f_n,p \rangle=0\quad \forall p\in \mathcal{A}_n$

2. ($Bessel$'s inequality) $||f_n||_2\leqslant ||f||_2$

3. (Best $L^2$ approximation) $||f-f_n||_2\leqslant ||f-p||_2\quad \forall p\in \mathcal{A}_n$

---

**Motivation**:

Since $\mathcal{A}_n$ is spanned by an **orthogonal basis**, examining the defining formula for $f_n$ closely shows that

$$
\begin{aligned}
&a_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cos kx\,dx=\frac{1}{\pi}\langle f(x),\cos kx \rangle\\
&b_k=\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\sin kx\,dx=\frac{1}{\pi}\langle f(x),\sin kx \rangle
\end{aligned}
$$
and hence
$$
\begin{aligned}
f_n=&\ \frac{a_0}{2}+\sum_{k=1}^n\{a_k\cos kx+b_k\sin kx\}\\
=&\ \frac{2}{\pi}\langle f(x),\frac{1}{2} \rangle\cdot\frac{1}{2}+\sum_{k=1}^n\left\{\frac{1}{\pi}\langle f(x),\cos kx \rangle\cos kx+\frac{1}{\pi}\langle f(x),\sin kx \rangle\sin kx\right\}
\end{aligned}
$$

Consider how a vector in a vector space is **projected** onto a subspace (plane).

Let $x \in \mathbb R^{n+1}$. Given an **orthogonal basis** for a **plane** in $\mathbb R^{n+1}$,

$$
\{e_1,e_2,\cdots,e_n\}
$$

the projection of $x$ onto this plane can be written in the form

$$
\begin{aligned}
x = \frac{\langle x, e_1\rangle}{\langle e_1,e_1 \rangle} e_1+\frac{\langle x,e_2 \rangle}{\langle e_2,e_2 \rangle} e_2+\cdots+\frac{\langle x,e_n \rangle}{\langle e_n,e_n \rangle} e_n=\sum_{k=1}^n\frac{\langle x,e_k \rangle }{\langle e_k,e_k \rangle}e_k
\end{aligned}
$$

The expression for $f_n$ satisfies this exact formula, so $f_n$ can be understood as the projection of $f$ onto $\mathcal{A}_n$. We give the rigorous proof below.

**Proof**:

1. 
$$
\begin{aligned}
&\ \langle f_n,\frac{1}{2} \rangle = \int_{-\pi}^{\pi}\frac{a_0}{2}\cdot \frac{1}{2}=2\pi\frac{a_0}{4}=\frac{\pi}{2}\cdot\frac{1}{\pi}\int_{-\pi}^{\pi}f=\int_{-\pi}^{\pi}f\cdot\frac{1}{2}=\langle f,\frac{1}{2} \rangle\\
&\ \langle f_n,\cos kx \rangle=\int_{-\pi}^{\pi}a_k\cos^2 kx=\pi a_k=\pi\cdot\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cdot kx\,dx=\int_{-\pi}^{\pi}f(x)\cos kx\,dx=\langle f,\cos kx \rangle\\
&\ \langle f_n,\sin kx \rangle=\int_{-\pi}^{\pi}a_k\sin^2 kx=\pi a_k=\pi\cdot\frac{1}{\pi}\int_{-\pi}^{\pi}f(x)\cdot kx\,dx=\int_{-\pi}^{\pi}f(x)\sin kx\,dx=\langle f,\sin kx \rangle
\end{aligned}
$$

Thus, for every basis element $e_k$ of $\mathcal{A}_n$, we have $\langle f-f_n,e_k \rangle = 0$. Since $\forall p\in\mathcal{A}_n$, $p = \sum_{k=0}^na_ke_k\ (a_k\in \mathbb R)$, it follows that

$$
\langle f-f_n,p \rangle = \sum_{k=0}^na_k\langle f-f_n,e_k \rangle = 0
$$

2. Since $f_n\in \mathcal{A}_n$, by conclusion 1, $\langle f-f_n,f_n \rangle=0$. By the Pythagorean theorem, we obtain

$$
\begin{aligned}
&\ ||f||_2^2=||f-f_n||_2^2+||f_n||^2\\
\Rightarrow &\ ||f||_2^2\geqslant ||f_n||_2^2\\
\Rightarrow &\ ||f||_2\geqslant||f_n||_2
\end{aligned}
$$

3. 
$$
\begin{aligned}
&||f-p||_2^2 = ||f-f_n+f_n-p||_2^2=||f-f_n||_2^2+||f_n-p||_2^2\\
\Rightarrow&||f-p||_2^2\geqslant||f-f_n||_2^2\\
\Rightarrow&||f-p||_2\geqslant||f-f_n||_2
\end{aligned}
$$

### Lemma 2 (L2 Convergence of Fourier Series for Continuous Functions)

Let $f\in C([-\pi,\pi]),\ f(-\pi)=f(\pi)$; then $f_n\mathop\longrightarrow\limits^{L^2}f$.

---

**Proof**: Let $\tilde f:\mathbb R\rightarrow \mathbb R$ be a $2\pi$-periodic function with $\tilde f\biggl|_{[\pi,\pi]}=f$; then $\tilde f\in C(\mathbb R)$. By the [$Weierstrass$ Theorem](./#theorem-weierstrass-theorem), there exists $P_n\in\mathcal{A}_n$ such that $P_n\Rightarrow \tilde f$, and hence $P_n\mathop\longrightarrow\limits^{L^2}\tilde f$. Therefore,

$$
\begin{aligned}
&\int_{-\pi}^{\pi}|P_n-\tilde f|^2 \rightarrow 0\\
\Rightarrow &\int_{-\pi}^{\pi}|P_n- f|^2\rightarrow 0\\
\Rightarrow\ &||P_n-f||_2^2\rightarrow 0\\
\Rightarrow\ &||P_n-f||_2\rightarrow 0
\end{aligned}
$$

Also, by best $L^2$ approximation, we have

$$
\begin{aligned}
&\ ||P_n-f||_2\geqslant ||f_n-f||_2\\
\Rightarrow &\ ||f_n-f||_2\rightarrow 0
\end{aligned}
$$

**QED**

### Lemma 3 (Functions in L2 Can Be Approximated in L2 by Continuous Functions)

Let $f\in L^2([-\pi,\pi])$. For $\forall \varepsilon > 0$, $\exists h\in C([-\pi,\pi])$ with $h(-\pi)=h(\pi)$ such that $||f-h||_2\leqslant \varepsilon$.

---

**Proof**: By [Proposition 3 - Functions in L2 Can Be Approximated by Smooth Functions](./#proposition-3-functions-in-l2-can-be-approximated-by-smooth-functions), $f$ can be approximated by smooth functions, so $\exists g\in C([-\pi,\pi])$ such that $||g-f||_2\leqslant \dfrac{\varepsilon}{2}$. Let $|g|\leqslant M$, and set

$$
h(x) = \begin{cases}
\dfrac{g(-\pi+\delta)}{\delta}(x+\pi),&[-\pi,-\pi+\delta];\\
g(x),&(-\pi+\delta,\pi-\delta);\\
\dfrac{g(\pi-\delta)}{\delta}(x-\pi),&[\pi-\delta,\pi].
\end{cases}
$$

Then

$$
||h-g||_2^2=\int_{-\pi}^{\pi}(g-h)^2\leqslant 2\int_{-\pi}^{-\pi+\delta}(2M)^2 = 8\delta M^2
$$

To ensure $\sqrt{8\delta}M\leqslant\dfrac{\varepsilon}{2}$, taking $\delta\leqslant\dfrac{\varepsilon^2}{32M^2}$ gives $||h-g||_2\leqslant\dfrac{\varepsilon}{2}$.

In summary,
$$
||f-h||_2\leqslant||f-g||_2+||g-h||_2\leqslant \varepsilon
$$

**QED**

The construction of $h(x)$ is illustrated in the figure below:

![Construction of a function with equal endpoint values for approximation](https://s4.ax1x.com/2022/02/27/bmLyss.png)

### Proof of the Theorem

**Idea**: By **Lemma 2**, a continuous periodic function $g$ (requiring equal endpoint values) satisfies $g_n\mathop\longrightarrow\limits^{L^2}g$. By **Lemma 3**, $f\in L^2$ can be approximated by a continuous periodic function $g$, and an estimate then proves the theorem.

**Proof**: For $\forall \varepsilon > 0$, by **Lemma 3**, $\exists h \in C([-\pi,\pi]),\ h(-\pi)=h(\pi)$ such that $||f-h||_2\leqslant\dfrac{\varepsilon}{4}$. Then

$$
||f_n-f||_2\leqslant||h_n-h||_2+||h_n-f_n||_2+||f-h||_2
$$

where $||h_n-f_n||_2 = ||(h-f)_n||_2\leqslant||h-f||_2$ ($Bessel$'s inequality).

Therefore,

$$
||f_n-f||_2\leqslant||h_n-h||_2+\frac{\varepsilon}{2}
$$

By **Lemma 2**, $h_n\mathop\longrightarrow\limits^{L^2}h$, so $\exists N\in \mathbb Z_{ > 0}$ such that $\forall n\geqslant N$, $||h_n-h||_2\leqslant\dfrac{\varepsilon}{2}$.

Combining these gives

$$
||f_n-f||_2\leqslant ||h_n-h||_2+\frac{\varepsilon}{2}\leqslant \varepsilon
$$

**QED**

### Theorem 2 (Expression for the L2 Inner Product of Two Functions)

Let $f, g\in L^2([-\pi,\pi])$,

$$
\begin{aligned}
&f\sim \frac{a_0}{2}+\sum_{k=1}^{\infty}\{a_k\cos kx+b_k\sin kx\}\\
&g\sim \frac{c_0}{2}+\sum_{k=1}^{\infty}\{c_k\cos kx+d_k\sin kx\}
\end{aligned}
$$

Then

$$
\begin{aligned}
\frac{1}{\pi}\int_{-\pi}^{\pi}fg=&\ \frac{a_0c_0}{2}+\sum_{k=1}^{\infty}\{a_kc_k+b_kd_k\}\\
\frac{1}{\pi}\int_{-\pi}^{\pi}f^2=&\ \frac{a_0^2}{2}+\sum_{k=1}^{\infty}\{a_k^2+b_k^2\}&\text{Parseval's identity}\\
\end{aligned}
$$

---

**Proof**: By **Theorem 1**, $f_n\mathop\longrightarrow\limits^{L^2}f,\ g_n\mathop\longrightarrow\limits^{L^2}g$. By **Proposition 13** and the fact that $\mathcal{A}_n$ is spanned by an orthogonal basis,

$$
\begin{aligned}
\langle f,g \rangle=\lim_{n\rightarrow \infty}\langle f_n,g_n \rangle=&\ \lim_{n\rightarrow \infty}\left\{\langle \frac{a_0}{2},\frac{c_0}{2} \rangle+\sum_{k=1}^n\{\langle a_k\cos kx, c_k\cos kx \rangle+\langle b_k\sin kx, d_k\sin kx \rangle\}\right\}\\
=&\ \lim_{n\rightarrow \infty}\left\{\pi\frac{a_0c_0}{2}+\sum_{k=1}^n\{\pi a_kc_k+\pi b_kd_k\}\right\}\\
=&\ \pi\left\{\frac{a_0c_0}{2}+\sum_{k=1}^{\infty}\{a_kc_k+b_kd_k\}\right\}
\end{aligned}
$$

Setting $g = f$ yields the second identity.

**QED**

### Theorem 3 (Integration of Trigonometric Polynomials)

Let $f\in L^2([-\pi,\pi])$ with

$$
f\sim \frac{a_0}{2}+\sum_{k=1}^{\infty}\{a_k\cos kx+b_k\sin kx\}
$$

and let $[a, b]\subset [-\pi,\pi]$; then

$$
\int_a^bf = \int_a^b\frac{a_0}{2}\,dx+\sum_{k=1}^{\infty}\left\{\int_a^ba_k\cos kx+\int_a^bb_k\sin kx\right\}
$$

---

**Proof**: Since

$$
\int_a^bf_n = \int_a^b\frac{a_0}{2}\,dx+\sum_{k=1}^{n}\left\{\int_a^ba_k\cos kx+\int_a^bb_k\sin kx\right\}
$$

and moreover

$$
\begin{aligned}
\left|\int_a^bf_n-\int_a^bf\right| =&\ \left|\int_a^b(f_n-f)\right|\\
\leqslant&\ \int_a^b|f_n-f|\cdot 1\\
\leqslant&\ \left(\int_a^b|f_n-f|^2\right)^{\frac{1}{2}}\left(\int_a^b1\right)^{\frac{1}{2}}\\
\leqslant&\ \sqrt{b-a}\cdot\varepsilon
\end{aligned}
$$

it follows that

$$
\begin{aligned}
&\int_a^bf_n\rightarrow \int_a^bf\quad(n\rightarrow \infty)\\
\Rightarrow &\int_a^bf = \int_a^b\frac{a_0}{2}\,dx+\lim_{n\rightarrow \infty}\sum_{k=1}^{n}\left\{\int_a^ba_k\cos kx+\int_a^bb_k\sin kx\right\}\\
\Rightarrow &\int_a^bf = \int_a^b\frac{a_0}{2}\,dx+\sum_{k=1}^{\infty}\left\{\int_a^ba_k\cos kx+\int_a^bb_k\sin kx\right\}
\end{aligned}
$$

**QED**

### Theorem 4

Let $f, g\in C([-\pi,\pi])$,

$$
\begin{aligned}
&f\sim \frac{a_0}{2}+\sum_{k=1}^{\infty}\{a_k\cos kx+b_k\sin kx\}\\
&g\sim \frac{c_0}{2}+\sum_{k=1}^{\infty}\{c_k\cos kx+d_k\sin kx\}
\end{aligned}
$$

(1). If $a_k=0,\  k=0,1,2,\cdots,\ b_k = 0,\ k=1,2,\cdots$, then $f\equiv 0$

(2). If $a_k=c_k,\ k=0,1,2,\cdots,\ b_k=d_k,\ k = 1,2,\cdots$, then $f\equiv g$

---

**Proof**:

(1). By **Theorem 2**,

$$
\begin{aligned}
\int_{-\pi}^{\pi}f^2=\pi\left\{\frac{a_0^2}{2}+\sum_{k=1}^{\infty}\{a_k^2+b_k^2\}\right\} = 0
\end{aligned}
$$

Since $f$ is continuous, $f\equiv 0$.

(2). Since $(f-g)_n = f_n-g_n$ (i.e., subtracting the coefficients of the trigonometric polynomials), all coefficients of $f_n-g_n$ are $0$. By (1),
$$
f-g\equiv 0\Rightarrow f\equiv g
$$

**QED**
