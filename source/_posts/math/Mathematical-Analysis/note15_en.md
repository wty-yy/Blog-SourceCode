---
title: Fourier Transform and Schwartz Space
hide: true
lang: en
math: true
category:
  - Math
  - Mathematical Analysis
abbrlink: 1783-en
date: 2021-12-29 21:10:37
index_img:
banner_img:
tags:
---

Let $f:A\subset \mathbb R\rightarrow \mathbb C$ be a mapping from the real numbers to the complex numbers, so that $f(x) = u(x) + i\cot v(x)$, where $u, v:A\rightarrow \mathbb R$. Define

$$
\int_A f := \int_Au+i\int_Av
$$

If $u, v\in C^k(A)$, we say that $f\in C^k(A)$.

## Definition 1 (1-Norm)

Let $f:\mathbb R\rightarrow \mathbb C$ have at most finitely many singularities. If

$$
\int_{\mathbb R}|f| < +\infty
$$

then we say $f\in L^1(\mathbb R)$, and denote $||f||_1=\int_{\mathbb R}|f|$ as the **1-norm** of $f$.

## Definition 2 (2-Norm)

Let $f:\mathbb R\rightarrow \mathbb C$. If

$$
\int_{\mathbb R}|f|^2 < +\infty
$$

then we say $f\in L^2(\mathbb R)$, and denote $||f||_2=\left(\int_{\mathbb R}|f|^2\right )^{\frac{1}{2}}$ as the **2-norm** of $f$.

## Definition 3 (Fourier Transform)

Let $f\in L^1(\mathbb R)$,

$$
\hat{f}(x) = \int_{\mathbb R}f(y)e^{-2\pi ixy}\,dy\quad (x\in \mathbb R)
$$

We call $\hat{f}$ the Fourier transform of $f$, also denoted as $\hat{f} = \mathcal{F}(f)$.

---

Physical application:

Let $f:\mathbb R\rightarrow \mathbb C$ be a wave function. Suppose $f = \sum_{\omega}A_{\omega}e^{2\pi i\omega x}$, where $A_{\omega}\in\mathbb R$ is the complex amplitude corresponding to $\omega$. Then

$$
A = \hat{f}(\omega)
$$

In this way, a complex wave function $f$ can be decomposed into a sum of many simple wave functions, which is equivalent to finding its Fourier series (in a generalized sense).

## Definition 4 (Inverse Fourier Transform)

Let $f\in L^1(\mathbb R)$,

$$
\check{f}(x) = \int_{\mathbb R}f(y)e^{2\pi i xy}\,dy\quad (x\in\mathbb R)
$$

We call $\check{f}$ the inverse Fourier transform of $f$, also denoted as $\check{f} = \mathcal{F}^{-1}(f)$.

## Schwartz Space and Rapidly Decreasing Functions

Denote
$$
S(\mathbb R) := \{f:\mathbb R \rightarrow \mathbb C,\ f\in C^{\infty}(\mathbb R):\forall\ k, l\in \mathbb N,\  x^kf^{(l)}(x)\text{ is bounded}\}
$$

We call $S(\mathbb R)$ the Schwartz space. If $f\in S(\mathbb R)$, then $f$ is called a **rapidly decreasing function**.

### Example

Let $f(x) = e^{-ax^2}$ with $a > 0$; then $f\in S(\mathbb R)$.

---

**Proof**: Since

$$
\begin{aligned}
f' =&\ -2axe^{-ax^2}\\
f'' =&\ (-2ax)^2e^{-ax^2}-2ae^{-ax^2}\\
f'''=&\ (-2ax)^3e^{-ax^2}+\cdots\\
&\vdots\\
f^{(l)} =&\ P_l(x)e^{-ax^2}&P_l(x)\text{ is a polynomial of degree }l
\end{aligned}
$$

it follows that

$$
|x^kf^{(l)}(x)| = |P_{l+k}(x)e^{-ax^2}| \leqslant C\quad (C\text{ is a constant})
$$

(the exponential order dominates the polynomial order).

### Proposition 1 (Properties of Rapidly Decreasing Functions)

(1). $S(\mathbb R)$ is a linear space.

(2). If $f\in S(\mathbb R)$, then $f^{(k)}\in S(\mathbb R)$.

(3). If $f\in S(\mathbb R)$ and $P:\mathbb R\rightarrow \mathbb C$ is a polynomial, then $P(x)f(x)\in S(\mathbb R)$.

(4). If $f\in S(\mathbb R)$, then $f\in L^1(\mathbb R)$.

---

**Proof**: (1), (2). These follow from the linearity of differentiation and repeated differentiation.

(3). By (1), it suffices to show that $x^kf(x)\in S(\mathbb R)$, and by induction, it suffices to show that $xf(x)\in S(\mathbb R)$.

By the Leibniz rule (the product rule for higher-order derivatives),

$$
\begin{aligned}
x^k(xf(x))^{(l)} =&\ x^k\{xf^{(l)}(x)+\binom{l}{1}f^{(l-1)}(x)\}\\
=&\ x^{k+1}f^{(l)}(x)+lx^kf^{(l-1)}(x)\leqslant C
\end{aligned}
$$

Hence $x^k(xf(x))^{(l)}$ is bounded, so $xf(x)\in S(\mathbb R)$.

(4). Since $|f(x)|\leqslant C_1$ and $|x^2f(x)|\leqslant C_2 \Rightarrow |(1+x^2)f(x)|\leqslant C_1+C_2 \Rightarrow |f(x)|\leqslant\dfrac{C_3}{1+x^2}$,

we have

$$
\int_{\mathbb R}|f|\leqslant \int_{\mathbb R}\frac{C_3}{1+x^2}\,dx = C_3\arctan x\biggl|_{-\infty}^{+\infty}=\pi C_3
$$

### Proposition 2 (Properties of the Fourier Transform of Rapidly Decreasing Functions)

Let $f\in S(\mathbb R)$; then

(1). $\widehat{f^{(k)}}=(2\pi i x)^k\hat{f}(x)$

(2). $\hat{f}^{(k)}(x) = \widehat{(-2\pi ix)^kf(x)}(x)$

P.S.: This shows that the Fourier transform converts differentiation of a function into multiplication by a polynomial!

---

**Proof**:

(1). First prove the case $k=1$. By integration by parts,

$$
\begin{aligned}
\widehat{f'}(x)=&\ \lim_{N\rightarrow +\infty}\int_{-N}^{N}f'(y)e^{-2\pi ixy}\,dy\\
=&\ \lim_{N\rightarrow +\infty}\left\{f(y)e^{-2\pi ixy}\biggl|_{y=-N}^{y=N}+2\pi ix\int_{-N}^{N}f(y)e^{-2\pi ixy}\,dy\right\}
\end{aligned}
$$

Since $|f(y)|\leqslant\dfrac{C}{1+y^2}$, by the comparison test, $\lim\limits_{N\rightarrow +\infty}f(y)e^{-2\pi ixy}\biggl|_{y=-N}^{y=N} = 0$.

Therefore,

$$
\widehat{f'}(x) = \lim_{N\rightarrow +\infty}2\pi ix\int_{-N}^{N}f(y)e^{-2\pi ixy}\,dy = 2\pi ix\hat{f}(x)
$$

By induction, $\widehat{f^{(k)}}=(2\pi i x)^k\hat{f}(x)$.

(2). Since

$$
\hat{f}(x)=\int_{\mathbb R}f(y)e^{-2\pi ixy}\,dy\ \text{and}\ |f(y)e^{-2\pi ixy}|\leqslant|f(y)|
$$

and $f\in L^1(\mathbb R)$ so $\int_{\mathbb R}|f|$ converges, the integral $\int_{\mathbb R}f(y)e^{-2\pi ixy}\,dy$ converges uniformly. Thus differentiation and integration commute, giving

$$
\begin{aligned}
\hat{f}'(x) =&\int_{\mathbb R}(-2\pi iy)f(y)e^{-2\pi ixy}\,dy\\
=&\ \widehat{-2\pi ixf(x)}(x)
\end{aligned}
$$

By induction, $\hat{f}^{(k)}(x) = \widehat{(-2\pi ix)^kf(x)}(x)$.

### Theorem 3 (The Fourier Transform Maps Schwartz Space to Itself)

Let $f\in S(\mathbb R)$; then $\hat{f}\in S(\mathbb R)$.

---

**Idea**: First estimate an arbitrary derivative-weighted term (Proposition 2) by rewriting it as the Fourier transform of another rapidly decreasing function, then use the boundedness of the Fourier transform of a rapidly decreasing function (Proposition 1).

**Proof**: Let $k,l\in \mathbb N$, and denote $\mathcal{F}(f) = \hat{f}(x)$. By **Proposition 2**,

$$
\begin{aligned}
x^k\hat{f}^{(l)}(x) =&\ x^k\mathcal{F}((-2\pi ix)^lf(x))\\
=&\ (2\pi i)^{-k}(2\pi ix)^k\mathcal{F}((-2\pi ix)^lf(x))\\
=&\ (2\pi i)^{-k}\mathcal{F}\left(\frac{d^k}{dx^k}\left((-2\pi ix)^lf(x)\right)\right)
\end{aligned}
$$

Let $F(x) = \dfrac{d^k}{dx^k}\left((-2\pi ix)^lf(x)\right)$. By **Proposition 1**, $F(x)$ is a rapidly decreasing function and hence belongs to $L^1$. Thus

$$
\begin{aligned}
|\mathcal{F}(F)|\leqslant&\ \left|\int_{\mathbb R}F(y)e^{-2\pi ixy}\,dy\right|\\
\leqslant&\ \left|\int_{\mathbb{R}}F(y)\,dy\right|\\
\leqslant&\ \int_{\mathbb R}|F(y)|\,dy < +\infty
\end{aligned}
$$

Hence

$$
\begin{gathered}
\left|x^k\hat{f}^{(l)}(x)\right|=\left|(2\pi i)^{-k}\mathcal{F}(F)\right| < +\infty\\
\Rightarrow\hat{f}\in S(\mathbb R)
\end{gathered}
$$

## Fourier Inversion Formula

### Generalized Fubini's Theorem

Let $f:I\times J\rightarrow \mathbb C$, where $I, J\subset \mathbb R$ are intervals (finite or infinite), and suppose $f\geqslant 0$ or $\int_{I\times J}|f| < +\infty$. Then

$$
\begin{aligned}
\int_{I\times J}f(x, y)\,dx\,dy = \int_I\left\{\int_J f(x, y)\,dy\right\}\,dx = \int_J\left\{\int_I f(x, y)\,dx\right\}\,dy
\end{aligned}
$$

(This is proved in *Real Analysis*.)

### Theorem 1 (Fourier Multiplication Formula)

Let $f, g\in S(\mathbb R)$; then

$$
\int_{\mathbb R}\hat{f}g = \int_{\mathbb R}f\hat{g}
$$

---

**Proof**: Let $F(x, y) = f(x)g(y)e^{-2\pi ixy}$. Since

$$
\begin{aligned}
\int_{\mathbb{R}^2}|F| =&\int_{\mathbb{R}^2}|f(x)g(y)|\,dx\,dy\\
\leqslant&\int_{\mathbb{R}^2}|f(x)||g(y)|\,dx\,dy\\
\xlongequal{\text{Fubini}}&\int_{\mathbb R}|f(x)|\,dx\int_{\mathbb R}|g(y)|\,dy\\
=&||f||_1\cdot||g||_1 < +\infty
\end{aligned}
$$

we may apply Fubini's theorem to $F$:

$$
\begin{aligned}
\int_{\mathbb{R}^2}F =& \int_{\mathbb{R}}\left\{\int_{\mathbb R}f(x)g(y)e^{-2\pi ixy}\,dx\right\}\,dy = \int_{\mathbb R}\left\{\int_{\mathbb R}f(x)g(y)e^{-2\pi ixy}\,dy\right\}\,dx\\
=&\int_{\mathbb R}\left\{\int_{\mathbb{R}}f(x)e^{-2\pi ixy}\,dx\right\}g(y)\,dy = \int_{\mathbb R}f(x)\left\{\int_{\mathbb R}g(y)e^{-2\pi ixy}\,dy\right\}\,dx\\
=&\int_{\mathbb R}\hat{f}(y)g(y)\,dy=\int_{\mathbb R}f(x)\hat{g}(x)\,dx
\end{aligned}
$$

### Theorem 2 (Fourier Transform Inversion Formula)

Let $f\in S(\mathbb R)$; then $\hat{f}\in S(\mathbb R)$. Define the map

$$
\begin{aligned}
\mathcal{F}:S(\mathbb R)&\rightarrow S(\mathbb R)\\
f(x)&\mapsto \hat{f}(x)
\end{aligned}
$$

Then $\mathcal{F}$ is the Fourier transform on $S(\mathbb R)$. Let $\check{f}(x) = \int_{\mathbb R}f(y)e^{2\pi ixy}\,dy$, so $\check{f}(x) = \hat{f}(x)$; since $\hat{f}(x)\in S(\mathbb R)$, we have $\check{f}(x)\in S(\mathbb R)$. Define the map

$$
\begin{aligned}
\mathcal{F}^*:S(\mathbb R)&\rightarrow S(\mathbb R)\\
&f(x)&\mapsto \check{f}(x)
\end{aligned}
$$

Then $\mathcal{F}^*$ is the inverse of $\mathcal{F}$, i.e., $\mathcal{F}^* = \mathcal{F}^{-1}$.

---

To prove that the Fourier transform is an isomorphism on $S(\mathbb R)$ and to establish the Fourier inversion formula, we introduce the Gaussian function.

### Gaussian Function

Let $G:\mathbb R\rightarrow \mathbb R$ be defined by

$$
G(x) = e^{-\pi} x^2
$$

We call $G$ the Gaussian function (bell-shaped function).

The Gaussian function is an important kernel function with many remarkable properties under the Fourier transform, playing a central role.

#### Properties

(1). $\int_{\mathbb R}G = 1$

(2). $G\in S(\mathbb R)$

(3). $\hat{G} = G$

---

**Proof**: (1). First prove an important identity:

$$
I = \int_{\mathbb R}e^{-x^2}\,dx = \sqrt{\pi}
$$
Computing directly yields
$$
\begin{aligned}
I^2=&\int_{-\infty}^{+\infty}e^{-x^2}\,dx\cdot\int_{-\infty}^{+\infty}e^{-y^2}\,dy\\
\xlongequal{\text{Fubini}}&\int_{\mathbb{R}^2}e^{-(x^2+y^2)}\,dx\,dy\\
\xlongequal{\text{polar coordinates}}&\int_{0}^{+\infty}\left\{\int_{\partial B_r}e^{-r^2}\,ds\right\}\,dr\\
=&\int_0^{+\infty}e^{-r^2}\left\{\int_{\partial B_r}1\,ds\right\}\,dr\\
=&\ \pi\int_0^{+\infty}2re^{-r^2}\,dr\\
=&\ \pi\int_{0}^{+\infty}e^{-r^2}\,dr^2\\
=&\ \pi\\
\Rightarrow I=&\ \sqrt{\pi}
\end{aligned}
$$

Then

$$
\begin{aligned}
\int_{\mathbb R}G = \int_{\mathbb R}e^{-\pi x^2}\,dx\xlongequal{x = y/\sqrt{x}}\frac{1}{\sqrt{\pi}}\int_{\mathbb R}e^{-y^2}\,dy = \frac{1}{\sqrt{\pi}}\cdot I = 1
\end{aligned}
$$

(2). This follows directly from [Schwartz Space - Example](./#example) by taking $a = \pi$.

(3). (Reducing to solving a differential equation)

$$
\begin{aligned}
\hat{G} =& \int_{\mathbb R}e^{-\pi y^2}e^{-2\pi ixy}\,dy\\
\text{By the comparison test, }G&\text{ is continuous and uniformly convergent, so differentiation and integration commute}\\
\frac{d}{dx}\hat{G}=&\ \int_{\mathbb R}(-2\pi iy)e^{-\pi y^2}e^{-2\pi ixy}\,dy\\
=&\ i\int_{\mathbb R}\frac{d}{dy}(e^{-\pi y^2})e^{-2\pi ixy}\,dy\\
=&\ i\left(e^{-\pi y^2}e^{-2\pi ixy}\biggl|_{-\infty}^{+\infty}+(2\pi ix)\int_{\mathbb R}e^{-\pi y^2}e^{-2\pi ixy}\,dy\right)\\
=&\ -2\pi x\hat{G}
\end{aligned}
$$

Moreover, $\hat{G}(0) = \int_{\mathbb R}e^{-\pi y^2}\,dy = 1$. This reduces to solving an **initial value problem for a linear differential equation**, whose solution is

$$
\hat{G} = G
$$

---

To prove **Theorem 2**, we also need to apply scaling to the Gaussian function. Let $0 < \delta < 1$, and define

$$
\begin{aligned}
G_{\delta}(x) =&\ e^{-\pi\delta x^2} & x\in \mathbb R\\
K_{\delta}(x) =&\ \delta^{-\frac{1}{2}}e^{-\pi x^2/\delta} & x\in \mathbb R
\end{aligned}
$$

$G_{\delta}$ stretches $G$ along the $x$-axis by a factor of $\frac{1}{\sqrt{\delta}}$, while $K_{\delta}$ compresses $G$ along the $x$-axis by $\sqrt{\delta}$ and stretches it along the $y$-axis by $\frac{1}{\sqrt{\delta}}$. Thus

$$
\begin{aligned}
\int_{\mathbb R}K_{\delta}(x) =\int_{\mathbb R}\delta^{-\frac{1}{2}}e^{-\pi x^2/\delta}\,dx\xlongequal{x = \sqrt{\delta}y}\int_{\mathbb R}e^{-\pi y^2}\,dy = 1
\end{aligned}
$$

![Gδ](https://s4.ax1x.com/2022/01/03/THDyXn.png)

![Kδ](https://s4.ax1x.com/2022/01/03/THDs6s.png)

### Lemma 1 (Relationship Between $G_{\delta}$ and $K_{\delta}$)

$$
\widehat{G_{\delta}} = K_{\delta}
$$

---

**Proof**: Computing directly gives

$$
\begin{aligned}
\widehat{G_{\delta}}(x) =& \int_{\mathbb R} e^{-\pi \delta y^2}e^{-\pi ixy}\,dy\\
\xlongequal{z=\sqrt{\delta}y}&\ \delta^{-\frac{1}{2}}\int_{\mathbb R}e^{-\pi z^2}e^{-\pi ix\delta^{-\frac{1}{2}}z}\,dz\\
=&\ \delta^{-\frac{1}{2}}\hat{G}(x/\sqrt{\delta})\\
=&\ \delta^{-\frac{1}{2}}G(x/\sqrt{\delta})\\
=&\ \delta^{-\frac{1}{2}}e^{-\pi x^2/\delta}\\
=&\ K_{\delta}(x)
\end{aligned}
$$

### Lemma 2 (Integrals of Products of $G_{\delta}$ and $K_{\delta}$ with $f$)

Let $f\in S(\mathbb R)$. As $\delta\rightarrow 0^+$, we have

(1). $\int_{\mathbb R}G_{\delta}f\rightarrow \int_{\mathbb R}f$

(2). $\int_{\mathbb R}K_{\delta}f\rightarrow f(0)$

---

**Proof**: (1). Let $I(\delta)\int_{\mathbb R}e^{-\pi\delta x^2}f(x)\,dx$ for $\delta\geqslant 0$. By the comparison test, $I(\delta)$ converges uniformly with respect to $\delta$ on $[0,+\infty)$, so $I\in C\left([0,+\infty)\right)$, and

$$
\lim_{\delta\rightarrow 0^+}\int_{\mathbb R}G_{\delta}f = \lim_{\delta\rightarrow 0^+}I(\delta) = I(0) = \int_{\mathbb R}f
$$

(2).

$$
\int_{\mathbb R}K_{\delta}f = \int_{\mathbb R}\delta^{-\frac{1}{2}}e^{-\pi x^2/\delta}f(x)\,dx\xlongequal{x=\sqrt{\delta}y}\int_{\mathbb R}e^{-\pi y^2}f(\sqrt{\delta}y)\,dy
$$

Let $I(\delta) = \int_{\mathbb R}e^{-\pi y^2}f(\sqrt{\delta}y)$. Since $\left|e^{-\pi y^2}f(\sqrt{\delta}y)\right|\leqslant M\cdot e^{-pi y^2}$, by the comparison test, $I(\delta)$ converges uniformly in $\delta$, so $I\in C([0,+\infty))$ and

$$
\begin{aligned}
\lim_{\delta\rightarrow 0^+}\int_{\mathbb R}K_{\delta}f = \lim_{\delta\rightarrow 0^+}I(\delta)=I(0)=f(0)\int_{\mathbb R}e^{-\pi y^2}\,dy = f(0) \int_{\mathbb R} G = f(0)
\end{aligned}
$$

### Lemma 3 (Fourier Inversion at $x=0$)

Let $f\in S(\mathbb R)$; then

$$
\int_{\mathbb R}\hat{f} = f(0)
$$

---

**Proof**: By [Theorem 1 - Fourier Multiplication Formula](./#theorem-1-fourier-multiplication-formula),

$$
\int_{\mathbb R}G_{\delta}\hat{f} = \int_{\mathbb R}\widehat{G_{\delta}}f = \int_{\mathbb R}K_{\delta}f
$$

Letting $\delta\rightarrow )$ gives

$$
\int_{\mathbb R}\hat{f} = f(0)
$$

### Lemma 4 (Translation Invariance of the Fourier Transform, Injectivity)

Let $f\in S(\mathbb R)$; then

$$
\mathcal{F}^*(\hat{f})(a) = f(a)
$$

that is,

$$
\mathcal{F}^*(\mathcal{F}(f)) = f
$$

---

**Proof**: Let $F(x) = f(x+a)$ for $x\in \mathbb R$; then $F\in S(\mathbb R)$, and

$$
\begin{aligned}
f(a) = F(0)=\int_{\mathbb R}\hat{F}=&\int_{\mathbb R}\left\{\int_{\mathbb R}f(y+a)e^{-2\pi ixy}\,dy\right\}\,dx\\
\xlongequal{z = y+a}&\int_{\mathbb R}\left\{\int_{\mathbb R}f(z)e^{-2\pi ix(z-a)}\,dz\right\}\,dx\\
=&\int_{\mathbb R}\left\{\int_{\mathbb R}f(z)e^{-2\pi ixz}\,dz\right\}e^{2\pi ixa}\,dx\\
=&\int_{\mathbb R}\hat{f}(x)e^{2\pi iax}\,dx\\
=&\ \mathcal{F}^*(\hat{f}(a))
\end{aligned}
$$

### Lemma 5 (Surjectivity)

Let $f\in S(\mathbb R)$; then

$$
\mathcal{F}(\mathcal{F}^*(f)) = f
$$

---

**Proof**:

$$
\begin{aligned}
\mathcal{F}(\mathcal{F}^*(f)) =&\ \mathcal{F}\left(\int_{\mathbb R}f(y)e^{2\pi ixy}\,dy\right)\\
=&\int_{\mathbb R}\left\{\int_{\mathbb R}f(y)e^{2\pi izy}\,dy\right\}e^{-2\pi ixz}\, dz\\
\xlongequal{z\rightarrow -z}&\int_{\mathbb R}\left\{\int_{\mathbb R}f(y)e^{-2\pi izy}\,dy\right\}e^{2\pi ixy}\,dz\\
=&\ \mathcal{F}^*(\mathcal{F}(f))(x) = f(x)
\end{aligned}
$$

### Proof of Theorem 2 (Fourier Inversion Formula)

By **Lemma 4** and **Lemma 5**, for $f\in S(\mathbb R)$,

$$
\mathcal{F}^*(\mathcal{F}(f)) = \mathcal{F}(\mathcal{F}^*(f)) = f
$$

Proof that $\mathcal{F}$ is a bijection:

Injectivity: Suppose $\mathcal{F}(f) = \mathcal{g}$; then

$$
\begin{aligned}
\mathcal{F}^*(\mathcal{F}(f)) =&\ \mathcal{F}^*(\mathcal{F}(g))\\
\Rightarrow \quad\quad\quad\quad f =&\ g
\end{aligned}
$$

Surjectivity: For any $f\in S(\mathbb R)$, there exists $\mathcal{F}^*(f)\in S(\mathbb R)$ such that

$$
\mathcal{F}(\mathcal{F}^*(f)) = f
$$

In summary, $\mathcal{F}^* = \mathcal{F}^{-1}$.
