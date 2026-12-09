---
title: Proof of Green's Theorem under Restricted Conditions, Gauss's Theorem, and Surface Area
hide: true
lang: en
math: true
abbrlink: 64854-en
date: 2021-11-07 15:08:22
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
---

This week we essentially wrapped up line integrals, proved Green's theorem under assumptions where the geometry is relatively easy to characterize, and began surface integrals. Surface integrals can be viewed as a two-dimensional parametric form. Although the definition of surface area is not yet completely rigorous (a complete definition requires measure theory), by passing to differentials we reduce the problem to finding the area of a parallelogram and summing over them, thereby arriving at the definition of surface integrals.

## Green's Theorem (Generalization of the Newton-Leibniz Formula)

Let $\Omega\subset \mathbb R^2$ be a bounded domain with a piecewise smooth boundary $\partial \Omega$, and let $P,Q\in C^1(\bar{\Omega})$. Then

$$
\int_{\partial\Omega}P\,dx+Q\,dy=\int_{\Omega}\left\{\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right\}\,dxdy
$$

---

Since a completely rigorous proof of Green's theorem is overly involved, we consider adding restrictive conditions.

Suppose $\Omega$ simultaneously satisfies:

1. $\exists\varphi_1,\varphi_2:[a, b]\rightarrow \mathbb R,\ \varphi_1,\varphi_2\in C^1,\ \varphi_1(x)<\varphi_2(x),\ \forall a < x < b$, such that

$$
\Omega=\{(x, y):a < x < b,\ \varphi_1(x) < y < \varphi_2(x)\}
$$

2. $\exists\psi_1, \psi_2:[c, d]\rightarrow \mathbb R, \psi_1,\psi_2\in C^1,\ \psi_1(y) < \psi_2(y),\ \forall c < y < d$, such that

$$
\Omega = \{(x, y):c < y < d,\ \psi_1(y) < x < \psi_2(y)\}
$$

These two conditions mean that from each of the two coordinate directions, $\Omega$ is bounded between two curves.

**Proof:** (We prove $\int_{\partial\Omega}P\,dx=-\int_{\Omega}\frac{\partial P}{\partial y}\,dxdy$ and $\int_{\partial\Omega}Q\,dy=\int_{\Omega}\frac{\partial Q}{\partial x}\,dxdy$ separately.)

Below we prove the first identity, $\int_{\partial\Omega}P\,dx=-\int_{\Omega}\frac{\partial P}{\partial y}\,dxdy$; the second follows analogously.

$$
\begin{aligned}
\int_\Omega\frac{\partial P}{\partial y}\,dx\,dy\xlongequal{\text{Fubini}}&\int_a^b\left\{\int_{\varphi_2(x)}^{\varphi_2(x)}\frac{\partial P}{\partial y}(x, y)\,dy\right\}\,dx\\
\xlongequal{\text{Newton-Leibniz formula}}&\int_a^bP(x, \varphi_2(x))\,dx - \int_a^bP(x, \varphi_1(x))\,dx\\
\xlongequal[\text{can be understood as applying "change of variables" in reverse}]{\text{note the orientation}}&-\int_{\text{graph }\varphi_2}P\,dx-\int_{\text{graph }\varphi_1}P\,dx\\
=& -\int_{\partial \Omega}P\,dx
\end{aligned}
$$

![Proof of Green's Theorem](https://img13.360buyimg.com/ddimg/jfs/t1/170781/31/23258/25405/618782eaE3f49349e/fba56295d02bac3f.png)

### Example 1

Evaluate $\displaystyle \int_C\frac{y\,dx-x\,dy}{x^2+y^2},\ C=\{(x, y)\in\mathbb R^2:\frac{x^2}{a^2}+\frac{y^2}{b^2} = 1\}$.

**Solution:** (Note that Green's theorem cannot be applied directly because the integrand is undefined at $(0,0)$, so we consider excising a neighborhood of the origin first and then applying Green's theorem.)

![Green's Theorem Example 1](https://img11.360buyimg.com/ddimg/jfs/t1/198138/21/16152/48572/61878952E1c80d142/6a418f6f2efcf09b.png)

Let $\displaystyle D_{\varepsilon} = \{(x, y): x^2 + y^2 > \varepsilon^2\text{ and } \frac{x^2}{a^2}+\frac{y^2}{b^2}< 1\}$ (the shaded region in the figure), and let $C_{\varepsilon}=\{(x, y):x^2+y^2 = \varepsilon^2\}$. Then

$$
\begin{aligned}
\int_C\frac{y\,dx-x\,dy}{x^2+y^2}+\int_{C_{\varepsilon}}\frac{y\,dx-x\,dy}{x^2+y^2}=&\int_{\partial D_{\varepsilon}}\frac{y\,dx-x\,dy}{x^2+y^2}\\
\xlongequal{\text{Green}}&-\int_D\frac{(x^2+y^2-2y^2)+(x^2+y^2-2x^2)}{(x^2+y^2)^2}\,dxdy\\
=&\ 0\\
\text{Then }\int_C\frac{y\,dx-x\,dy}{x^2+y^2}=&-\int_{C_{\varepsilon}}\frac{y\,dx-x\,dy}{x^2+y^2}\\
=&\int_{-C_{\varepsilon}}\frac{y\,dx-x\,dy}{x^2+y^2}\\
=&\ \frac{1}{\varepsilon^2}\int_{-C_{\varepsilon}}y\,dx-x\,dy\\
\xlongequal{\text{Green}}&\ \frac{1}{\varepsilon^2}\int_{x^2+y^2\leqslant \varepsilon}-2\,dx\,dy\\
=&\ -\frac{2}{\varepsilon^2}\int_{x^2+y^2\leqslant \varepsilon}1\,dx\,dy\\
=&\ -\frac{2}{\varepsilon^2}\pi\varepsilon^2\\
=&-2\pi
\end{aligned}
$$

## Gauss's Theorem

Let $\vec{F}:A\subset \mathbb R^2\rightarrow \mathbb R^2$, $\vec{F}\in C^1$, $\vec{F} = (F_1,F_2)$. Define

$$
\text{div}\vec{F} = \frac{\partial F_1}{\partial x}+\frac{\partial F_2}{\partial y}
$$

as the **divergence** (which can be understood as the amount of fluid generated per unit time at each point, i.e., the source strength).

Let $\Omega\subset \mathbb R^2$ be a bounded domain with a smooth boundary $\partial \Omega$, and let $\vec{F} :\bar{\Omega}\rightarrow \mathbb R^2$ with $\vec{F}\in C^1$. Then

$$
\int_{\Omega}\text{div}\vec{F}\,dxdy=\int_{\partial \Omega}\vec{F}\cdot\vec{n}\,ds
$$

where $\vec{n}$ is the outward unit normal vector.

---

**Proof:** (Note the conversion using $\tau = (-n_2, n_1)$, where $\tau$ is the unit tangent vector.)

$$
\begin{aligned}
\int_{\Omega}\text{div}\vec{F}\,dxdy=&\int_{\Omega}\left(\frac{\partial F_1}{\partial x}+\frac{\partial F_2}{\partial y}\right)\,dxdy\\
=&\int_{\partial\Omega}F_1\,dy-F_2\,dx\\
=&\sum_i\int_{C_i}(-F_2,F_1)\,d\vec{s}\\
=&\sum_i\int_{C_i}(-F_2,F_1)\vec{\tau}\,ds\\
=&\sum_i\int_{C_i}(-F_2,F_1)(-n_2,n_1)\,ds\\
=&\sum_i\int_{C_i}(n_1F_1+n_2F_2)\,ds\\
=&\sum_i\int_{C_i}\vec{F}\cdot\vec{n}\,ds
\end{aligned}
$$

Proving Gauss's theorem in this way is not fully rigorous, because Green's theorem has only been proved under nice geometric conditions; the instructor noted that Gauss's theorem also has other, more rigorous proofs.

The proof ideas for the three examples below are all direct corollaries of Gauss's theorem, or can be obtained via the relation $\tau=(-n_2,n_1)$.

### Examples

1. Let $u:\bar{\Omega}\rightarrow \mathbb R,\ u=u(x_1,x_2),\, u\in C^1$. Prove:

$$
\int_{\Omega}\frac{\partial u}{\partial x_i}\,dx_1dx_2=\int_{\partial\Omega}un_i\,ds\quad(i=1,2)
$$

2. Let $u, v:\bar{\Omega}\rightarrow \mathbb R$, $u,v\in C^1$. Prove:

$$
\int_{\Omega}u\frac{\partial v}{\partial x_i}\,dx_1dx_2=-\int_{\Omega}v\frac{\partial u}{\partial x_i}\,dx_1dx_2+\int_{\partial\Omega}uvn_i\,ds\quad(i=1,2)
$$

3. Let $u\in C^2(\bar{\Omega})$ and $\displaystyle\Delta u=\frac{\partial^2u}{\partial x_1^2}+\frac{\partial^2u}{\partial x_2^2}$ ($\Delta$: Laplace operator). Prove:

$$
\int_{\Omega}\Delta u\,dx_1dx_2=\int_{\partial\Omega}\frac{\partial u}{\partial\vec{n}}\,ds
$$

where $\dfrac{\partial u}{\partial\vec{n}}$ is the directional derivative of $u$ along $\vec{n}$, and $\vec{n}$ is a unit vector, so $\dfrac{\partial u}{\partial\vec{n}}=(u_x,u_y)\vec{n}$.

## Surface Area

### Definition 1 (Surface)

Let $S\subset \mathbb R^3$, let $D\subset \mathbb R^2$ be a bounded domain with piecewise smooth boundary $\partial D$, and suppose $\vec{r}:\bar{D}\rightarrow S$ satisfies:

1. $\vec{r}$ is a bijection.

2. $\vec{r},\vec{r}^{-1}$ are continuous.

Then $S$ is called a simple surface, and $\vec{r}$ is called a parametric equation of $S$.

---

P.S. The condition that $\partial D$ is piecewise smooth will be used in proving Stokes' theorem.

### Definition 2 (Smooth Surface)

Let $S\subset \mathbb R^3$, let $D\subset\mathbb R^2$ be a bounded domain with piecewise smooth boundary $\partial D$, and suppose $\vec{r}:\bar{D}\rightarrow S$, $\vec{r}=\vec{r}(s,t)$ satisfies:

1. $\vec{r}$ is a bijection, and $\vec{r},\vec{r}^{-1}$ are continuous. (Definition of a surface)

2. $\vec{r}\in C^k,\ 1\leqslant k\leqslant +\infty$. (Smoothness)

3. $(\vec{r}_s \times\vec{r}_t)(s, t)\neq 0\quad \forall(s, t)\in\bar{D}$. (Regularity)

Then $S$ is called a $C^k$-smooth regular surface (or simply a smooth surface), and $\vec{r}$ is called a parametric equation of $S$.

---

$\vec{r}(s,t)$ can be viewed as inducing a **two-dimensional coordinate system** on the surface (analogous to lines of latitude and longitude on a globe). If we take $P\in S$ with $P = \vec{r}(s_0,t_0)$, fixing $s_0$ yields the tangent line $\displaystyle \vec{l_1}:\frac{\partial\vec{r}}{\partial t}(s_0,t_0):=\frac{\partial\vec{r}}{\partial t}\bigg|_{(s_0,t_0)}$, and fixing $t_0$ yields the tangent line $\displaystyle \vec{l_2}:\frac{\partial\vec{r}}{\partial s}(s_0,t_0):=\frac{\partial\vec{r}}{\partial s}\bigg|_{(s_0,t_0)}$. By regularity, $l_1$ and $l_2$ do not coincide.

Therefore, the tangent plane at $P$ is:

$$
\begin{aligned}
T=\left\{\vec{r}(s_0,t_0)+\frac{\partial\vec{r}}{\partial s}(s_0,t_0)(x-s_0)+\frac{\partial\vec{r}}{\partial t}(s_0,t_0)(y-t_0):x, y\in \mathbb R\right\}
\end{aligned}
$$

Normal vector: $\displaystyle \vec{n}_p = \pm\frac{\vec{r}_s\times\vec{r}_t}{|\vec{r}_s\times\vec{r}_t|}(s_0,t_0)$.

### Example 1 (Area of a Parallelogram)

$u,v\in\mathbb R^3$, $u\times v\neq 0$, $S=\{su+tv:0\leqslant s,t\leqslant 1\}$. Find $\sigma(S)$ (where $\sigma$ denotes the area function).

$$
\begin{aligned}
\sigma(S)=|u\times v|=|u||v|\sin\theta=\sqrt{|u|^2|v|^2-(u\cdot v)^2}
\end{aligned}
$$

### Definition 3 (Area Differential)

Denote $d\sigma=|\vec{r}_s\times\vec{r}_t|\,ds\,dt$ as the area differential.

### Definition 4 (Surface Area)

Let $S\subset \mathbb R^3$ be a smooth surface with parametric equation $\vec{r}:\bar{D}\rightarrow S$. Define

$$
\sigma(S) = \int_D|\vec{r}_s\times\vec{r}_t|\,ds\,dt
$$

$\sigma(S)$ is called the area of $S$.

### Definition 5 (Area of a Piecewise Smooth Surface)

Let $S\subset \mathbb R^3$, $\displaystyle S=\bigcup_{i=1}^NS_i$, where $S_i,\ i=1\sim N$ are smooth surfaces with mutually disjoint interiors. Define

$$
\sigma(S) = \int_{i=1}^N\sigma(S_i)
$$

### Example 1 (Surface Area of a 2D Graph)

Let $D\subset \mathbb R^2$ be a bounded domain, $\varphi:\bar{D}\rightarrow \mathbb R$, $\varphi\in C^1$, and $S=\text{graph }\varphi=\{(x,y,\varphi(x,y)):(x,y)\in\bar{D}\}$. Find $\sigma(S)$.

---

**Solution:** A parametric equation for $S$ is $\vec{r} = (x, y, \varphi(x,y))$, so $\vec{r}_x = (1,0,\varphi_x),\ \vec{r}_y=(0,1,\varphi_y)$. Then
$$
\begin{aligned}
\sigma(S) =& \int_D|\vec{r}_x\times\vec{r}_y|\,dx\,dy \\
=&\int_D\sqrt{(1+\varphi_x^2)\cdot(1+\varphi_y^2)-\varphi_x^2\varphi_y^2}\,dx\,dy\\
=&\int_D\sqrt{1+|\nabla\varphi|^2}\,dx\,dy
\end{aligned}
$$
