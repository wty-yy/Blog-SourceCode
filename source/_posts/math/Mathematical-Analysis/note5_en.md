---
title: Curves, Arc Length, and Line Integrals of the First Kind
hide: true
lang: en
math: true
abbrlink: 30251-en
date: 2021-10-24 15:11:03
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Line Integrals
---

In Week 6, we finished multiple integrals (it seems improper multiple integrals weren't covered) and moved on to the next chapter on line integrals. There are quite a few definitions at the start, so understanding them carefully is important. I also still need to catch up on the exercise session from the previous chapter.

## (Piecewise) Smooth Curves and Arc Length

### Definition 1 (Simple Curves)

Let $C\subset \mathbb R^n$ and $\alpha:[a, b]\rightarrow C$ satisfy:

1. $\alpha$ is a bijection.

2. Both $\alpha$ and $\alpha^{-1}$ are continuous.

Then $C$ is called a **simple curve** in $\mathbb R^n$, and $\alpha$ is called a parameterization (or parametric equation) of $C$.

For $P\in C$ with $P=\alpha(t_0)$, $t_0$ is called the **parameter or coordinate** of $P$.

If $t_0\in\{a, b\}$, then $P$ is an **endpoint**; if $a < t_0 < b$, then $P$ is an **interior point**, and the set of all interior points is called the **interior**.

---

It is easy to see that requiring $\alpha$ to be a bijection ensures $C$ has no self-intersections, and requiring continuity ensures $C$ has no discontinuities.

### Definition 2 (Smooth Curves)

Let $C\subset \mathbb R^n$ and $\alpha:[a, b]\rightarrow C$ satisfy:

1. $\alpha$ is a bijection, and $\alpha, \alpha^{-1}$ are continuous (simple curve).

2. $\alpha \in C^k,\ (1\leqslant k\leqslant +\infty)$ (smoothness).

3. $\alpha'(t)\neq \vec{0},\ \forall t\in[a, b]$ (regularity).

Then $C$ is called a $C^k\text{-smooth regular curve}$ (or simply a **smooth curve**), and $\alpha$ is called a parameterization of $C$.

---

The **regularity** of a smooth curve guarantees that **tangent lines exist** everywhere (which means polygonal lines are not smooth curves).

Let $\alpha$ be a parameterization of a smooth curve $C$. For any $t\in[a,b]$, the tangent vector at $\alpha(t)$ is $\alpha'(t)$, the unit tangent vector is $\tau=\dfrac{\alpha'(t)}{|\alpha'(t)|}$, and the tangent line at $\alpha(t_0)$ is:

$$
l = \{\alpha(t_0) + \alpha'(t_0)(t-t_0):t\in\mathbb R\}
$$

For example, take $\alpha(t) = (t^2, t^3)$ for $t\in[-1,1]$, with $C=\alpha([-1, 1])$. Its graph is shown below:

![Non-smooth curve](https://img11.360buyimg.com/ddimg/jfs/t1/212844/26/1793/34052/617511f5Ef389b5b5/4a3ff9734bc9891c.png)

Here $\alpha'(0) = 0$, so $C$ is not smooth at $(0, 0)$.

### Definition 3 (Curve Length & Arc Length)

Let $C\subset \mathbb R^n$ be a smooth curve and $\alpha:[a, b]\rightarrow C$ be a parameterization of $C$. Let $\pi:a=t_0 < t_1 < \cdots < t_N = b$ be a partition of $[a, b]$, and set

$$
S =\sum_{i=1}^N|\mathop{\alpha(t_{i-1})\alpha(t_i)}\limits^{--------\rightarrow}|
$$

If $\lim\limits_{\Delta\pi\rightarrow 0}S$ exists, we denote it by $L(C) = \lim\limits_{\Delta\pi\rightarrow 0}S$ and call it the length (or arc length) of the curve $C$.

Here $\mathop{AB}\limits^{--\rightarrow}$ denotes the vector with initial point $A$ and terminal point $B$ (written without vector subtraction so that no coordinate system is needed).

---

Intuitively, this definition partitions the curve into many small segments and sums their lengths to obtain the total arc length.

I couldn't find a long arrow in $\KaTeX$, so I had to use $\mathop{\ }\limits^{--\rightarrow}$ instead.

### Theorem 4 (Integral Form of Arc Length)

Let $C\subset \mathbb R^n$ be a smooth curve and $\alpha:[a, b]\rightarrow C$ be a parameterization of $C$. Then

$$
L(C) = \int_{a}^b|\alpha'(t)|\,dt
$$

---

**Idea:** Expand $\int_a^b|\alpha'(t)|\,dt$ into a Riemann sum and estimate the difference between the two expressions.

**Proof:**

As $\Delta\pi\rightarrow 0$, $\int_a^b|\alpha'(t)|\,dt = \lim\limits_{\Delta\pi\rightarrow 0}\sum\limits_{i=1}^N|\alpha'(t_{i-1})|(t_i-t_{i-1})$, and

$$
\begin{aligned}
&\left|\sum_{i=1}^N|\mathop{\alpha(t_{i-1})\alpha(t_i)}\limits^{--------\rightarrow}|-\sum_{i=1}^N|\alpha'(t_{i-1})|(t_i-t_{i-1})\right|\\
\text{(applying the triangle inequality twice) }\leqslant&\sum_{i=1}^N|\mathop{\alpha(t_{i-1})\alpha(t_i)}\limits^{--------\rightarrow}-\alpha'(t_{i-1})(t_i-t_{i-1})|\\
=&\sum_{i=1}^N\left|\int_{t_{i-1}}^{t_i}\alpha'(t)\,dt-\int_{t_{i-1}}^{t_i}\alpha'(t_{i-1})\,dt\right|\\
\leqslant&\sum_{i=1}^N\int_{t_{i-1}}^{t_i}|\alpha'(t)-\alpha'(t_{i-1})|\,dt\\
\text{Let }\omega(\Delta\pi)=\sup_{|t-s|\leqslant\Delta\pi}|\alpha'(t)-&\alpha'(s)|\text{; by uniform continuity of }\alpha',\ \omega(\Delta\pi)\rightarrow 0\\
\text{LHS}\leqslant&(b-a)\cdot\omega(\Delta\pi)\rightarrow 0
\end{aligned}
$$

**QED**

With this, we can happily compute the circumference of a circle.

#### Example 1 (Circumference of a Circle)

Let $C = \{(x, y):x^2+y^2=1, y\geqslant 0\}$. Compute $L(C)$.

**Solution:** A parameterization of $C$ is $\alpha(\theta)=(\cos\theta,\sin\theta),\ \theta\in[0,\pi]$, so

$$
L(C) = \int_0^{\pi}1\,d\theta=\pi
$$

#### Example 2 (Length of a 2D Function Graph)

Let $f\in C^1([a,b])$ and $C = \text{graph } f=\{(x, f(x)): x\in[a, b]\}$. Find $L(C)$.

**Solution:** A parameterization of $C$ is $\alpha(x) = (x, f(x)),\ x\in[a, b]$, so

$$
L(C) = \int_a^b\sqrt{1+|f'(x)|^2}\,dx
$$

### Definition 5 (Piecewise Smooth Curves)

Let $C\subset \mathbb R^n$ and let $\alpha:[a, b]\rightarrow C$ be **continuous**. Suppose $a=a_0 < a_1 < \cdots < a_N = b$,

and set $\alpha_i = \alpha\bigg|_{[a_{i-1}, a_i]}$ and $C_i = \alpha_i([a_{i-1}, a_i])$. If the following hold:

1. Each $C_i$ is a smooth curve with parameterization $\alpha_i$ ($i=1, \dots, N$).

2. The interiors of the $C_i$ are pairwise disjoint.

Then $C$ is called a **piecewise smooth curve**, $\alpha$ is called a parameterization of $C$, and we write $C=C_1+C_2+\cdots+C_N$.

We define $\alpha'(t) = \alpha_i'(t)$ for $t\in(a_{i-1}, a_i)$, while the values of $\alpha'(a_i)$ can be chosen arbitrarily. Since $\alpha'$ has only finitely many discontinuities, we have

$$
L(C_i) = \int_{a_{i-1}}^{a_i}|\alpha_i'|\,dt=\int_{a_{i-1}}^{a_i}|\alpha'|\,dt
$$

---

Since a polygonal line can be decomposed into finitely many smooth segments, every polygonal line is a piecewise smooth curve, which means we will also be able to evaluate integrals along polygonal lines.

### Definition 6 (Length of a Piecewise Smooth Curve)

Let $C\subset \mathbb R^n$ be a piecewise smooth curve decomposed as $C=C_1+C_2+\cdots+C_N$. We define

$$
L(C) = \sum_{i=1}^NL(C_i)
$$

### Theorem 7 (Integral Form of the Length of a Piecewise Smooth Curve)

Let $C\subset \mathbb R^n$ be a piecewise smooth curve and $\alpha:[a, b]\rightarrow C$ be a parameterization of $C$. Then

$$
L(C) = \int_a^b|\alpha'|\,dt
$$

---

This follows directly from the additivity of one-dimensional integrals.

## Line Integrals of the First Kind

This definition arises from physical problems and is also known as the integral of $f$ along a curve.

### Definition 1 (Line Integrals of the First Kind)

Let $C\subset \mathbb R^n$ be a smooth curve and $\alpha:[a, b]\rightarrow C$ be a parameterization of $C$.

Let $f:C\rightarrow \mathbb R$, and let $\pi:a=t_0 < t_1 < \cdots < t_N = b$ be a partition of $[a, b]$. Consider the sum

$$
S = \sum\limits_{i=1}^Nf(\xi_i)L(C_i)
$$

where $C_i = \alpha([t_{i-1}, t_i])$ and $\xi_i\in C_i$.

If $\exists I \in\mathbb R$ such that $\forall \varepsilon > 0, \exists\delta > 0$ for which $\Delta\pi\leqslant \delta \implies |S-I|\leqslant \varepsilon$ ($\forall \xi_i\in C_i$), then we say that $\lim\limits_{\Delta\pi\rightarrow 0}S$ exists and define $\lim\limits_{\Delta\pi\rightarrow 0}S = I$. When $\lim\limits_{\Delta\pi\rightarrow 0}S$ exists, we write
$$
\int_{C}f\,ds = \lim_{\Delta\pi\rightarrow 0}S
$$

and call it the line integral of $f$ along the curve $C$. It can also be written as $\int_Cf(x)\,ds$, where $x$ is an $n$-dimensional vector.

---

**Note:** Here $ds$ is a formal notation representing the arc-length element. If we view the curve as a thin wire and $f(x)$ as its linear density (mass per unit length), then $\int_{C}f\,ds$ is the total mass of the wire.

### Theorem 2 (Computing Line Integrals of the First Kind)

Let $C\subset\mathbb R^n$ be a smooth curve with parameterization $\alpha:[a,b]\rightarrow C$, and let $f:C\rightarrow \mathbb R$ be continuous. Then

$$
\int_Cf\,ds=\int_a^bf(\alpha(t))|\alpha'(t)|\,dt
$$

---

**Idea:** The proof is similar to that of [Theorem 4 (Integral Form of Arc Length)](./#theorem-4-integral-form-of-arc-length): split into pieces, take the difference, and bound using the triangle inequality.

**Proof:**

$$
\begin{aligned}
&\left|S - \int_a^bf(\alpha(t))|\alpha'(t)|\,dt\right|\\
=&\left|\sum_{i=1}^Nf(\alpha(t_i))\int_{t_{i-1}}^{t_i}|\alpha'(t)|\,dt-\sum_{i=1}^N\int_{t_{i-1}}^{t_i}f(\alpha(t))|\alpha'(t)|\,dt\right|\\
\leqslant&\sum_{i=1}^N\left|\int_{t_{i-1}}^{t_i}(f(\alpha(t_i))-f(\alpha(t)))|\alpha'(t)|\,dt\right|\\
\leqslant&\sum_{i=1}^N\int_{t_{i-1}}^{t_i}|f(\alpha(t_i))-f(\alpha(t))|\cdot|\alpha'(t)|\,dt\\
\leqslant& L(C)\cdot\omega(\Delta\pi)\rightarrow 0
\end{aligned}
$$

where $\displaystyle \omega(\Delta\pi) = \sup_{|t-s|\leqslant\Delta\pi}|f(\alpha(t))-f(\alpha(s))|$, and $\omega(\Delta\pi)\rightarrow 0$ as $\Delta\pi\rightarrow 0$.

**QED**

#### Example 1 (Integrals over a 2D Function Graph)

Using the same function graph setup as in [Example 2 (Length of a 2D Function Graph)](./#example-2-length-of-a-2d-function-graph), let $g:C\rightarrow \mathbb R$ be continuous. Then

$$
\int_Cg\,ds = \int_a^bg(x, f(x))\sqrt{1+|f'(x)|^2}\,dx
$$

Notice that setting $g=1$ gives $\displaystyle \int_C\,ds = L(C)$.

Because a line integral of the first kind reduces to a single-variable integral, it inherits many standard properties of integrals, such as:

### Theorem 3 (Sign Preservation and Linearity)

Let $C\subset \mathbb R^n$ be a smooth curve, and let $f, g:C\rightarrow \mathbb R$ be continuous.

1. If $f\geqslant 0$, then $\int_Cf\,ds\geqslant 0$, with equality "$=$" holding if and only if $f\equiv 0$.

2. If $k, l\in \mathbb R$, then $\int_C(kf+lg)\,ds= k\int_Cf\,ds+l\int_Cg\,ds$.

---

The integral of $f$ can likewise be defined over piecewise smooth curves.

### Definition 4 (Integrals over Piecewise Smooth Curves)

Let $C$ be a piecewise smooth curve decomposed as $C=C_1+C_2+\cdots+C_N$, and let $f:C\rightarrow \mathbb R$ be continuous. Define

$$
\int_Cf\,ds = \sum_{i=1}^N\int_{C_i}f\,ds
$$

---

Since $f\circ\alpha$ has only finitely many discontinuities on $[a, b]$, we still have

$$
\int_Cf\,ds = \int_a^bf(\alpha(t))|\alpha'(t)|\,dt
$$

### Theorem 5 (Three Transformations)

Let $Q\in\mathbb R^{n\times n}$ be an orthogonal matrix, $r>0$, and $v\in\mathbb R^n$. Define $T:\mathbb R^n\rightarrow \mathbb R^n$ by $Tx=rQx+v$. Then

$$
\int_{T(C)}f(x)\,ds = r\int_{C}f(Tx)\,ds
$$

---

$Q$ represents an orthogonal transformation (rotations and reflections);

$r$ represents a scaling transformation (**Note:** this must be uniform scaling across all dimensions, not scaling along a single coordinate);

$v$ represents a translation.

**Idea:** First write down a parameterization $\beta$ for $T(C)$, evaluate the integral in terms of $\beta$, and then convert back to $\alpha$ to return to the curve $C$.

**Proof:** Let $\alpha:[a, b]\rightarrow C$ be a parameterization of $C$. Then $T(C) = \{rQ\alpha(t)+v:t\in[a, b]\}$.

Define $\beta(t)=rQ\alpha(t)+v,\ (t\in[a, b])$; then $\beta$ is a parameterization of $T(C)$, so

$$
\begin{aligned}
\int_{T(C)}f(x)\,ds =& \int_a^bf(\beta(t))|\beta'(t)|\,dt\\
=&\ r\int_a^bf(rQ\alpha(t)+v)|\alpha'(t)|\,dt\\
\xlongequal{\text{applying Theorem 2 in reverse}}&\ r\int_Cf(rQx+v)\,ds\\
=&\ r\int_Cf(T(x))\,ds
\end{aligned}
$$

**QED**

#### Example 1

Let $\partial B_r(x_0)=\{x\in\mathbb R^2:|x-x_0|=r\}$. Then

$$
\begin{aligned}
&\int_{\partial B_r(x_0)}f(y)\,ds\\
\xlongequal{y=x+x_0}&\ \int_{\partial B_r}f(x+x_0)\,ds\\
\xlongequal{x=rz}&\ r\int_{\partial B_1}f(rz+x_0)\,ds
\end{aligned}
$$

#### Example 2

Let $C = \{(x, y, z)\in\mathbb R^3:x^2+y^2+z^2=a^2, x+y+z=0\}$. Compute the following integrals:

1. $\int_Cx^2\,ds$

2. $\int_Cxy\,ds$

3. $\int_Cxyz\,ds$

**Solution:**

$$
\begin{aligned}
&1. \begin{aligned}\displaystyle \int_Cx^2\,ds=\int_Cy^2\,ds=\int_Cz^2\,ds=\frac{1}{3}\int_C(x^2+y^2+z^2)\,ds=\frac{a^2}{3}L(C)=\frac{2\pi a^3}{3}\end{aligned}\\

&2. \begin{aligned}\displaystyle \int_Cxy\,ds=\int_Cxz\,ds=\int_Cyz\,ds=\frac{1}{6}\int_C((x+y+z)^2-x^2-y^2-z^2)\,ds=-\frac{a^2}{6}L(C)=-\frac{\pi a^3}{3}\end{aligned}\\

&3. \begin{aligned}\int_Cxyz\,ds\xlongequal[\begin{aligned}x&=-x\\y&=-y\\z&=-z\end{aligned}]{\text{symmetry transformation}}-\int_Cxyz\,ds\Rightarrow \int_Cxyz\,ds=0\end{aligned}\\
\end{aligned}
$$

Looking back at the polar coordinate change of variables in multivariable integration in [note4 - Reflections on Coordinate Transformations](/posts/4080-en/), it is easy to see that this part is essentially

$$
\int_0^{2\pi}f(r\cos\theta, r\sin\theta)r\,d\theta = \int_{\partial B_r} f \,ds
$$

Hence the integral over a disk can also be written as:

$$
\int_{B_R(x_0)}f\,dx = \int_0^R\left\{\int_{\partial B_r(x_0)}f\,ds\right\}\,dr
$$

Together with the animation below, the reason becomes much clearer.

![Polar coordinate integral transformation](https://img14.360buyimg.com/ddimg/jfs/t1/214852/40/1510/2826918/6172664dEda7e7a8e/cb417039972f70c8.gif)
