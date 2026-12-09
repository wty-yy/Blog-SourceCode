---
title: Line Integrals of the Second Kind and Green's Theorem
hide: true
lang: en
math: true
category:
  - Math
  - Mathematical Analysis
abbrlink: 51465-en
date: 2021-10-30 15:08:26
index_img:
banner_img:
tags:
---

Week 7 introduced line integrals of the second kind (physically interpreted as the work done by a variable force) along with their evaluation methods, and essentially completed the setup for Green's theorem.

## Line Integrals of the Second Kind

Let $\mathop{AB}\limits^{-\rightarrow}$ be a vector in $n$-dimensional space. Its unit vector is defined as

$$
\widehat{\mathop{AB}\limits^{\rightarrow}}=\frac{\mathop{AB}\limits^{-\rightarrow}}{|\mathop{AB}\limits^{-\rightarrow}|}
$$

A mapping $\vec{F}:A\subset \mathbb R^n\rightarrow \mathbb R^n$ is called a vector field (analogous to a gravitational field or magnetic field in physics).

Let $C\subset \mathbb R^n$ be a smooth curve, and let $\vec{\tau}:C\rightarrow \mathbb R^n,\ |\vec{\tau}| = 1$, where $\vec{\tau}(P)$ is a unit tangent vector to $C$ at $P$. Then $\vec{\tau}$ is called a unit tangent vector field on $C$.

### Definition 1 (Orientation)

If $\vec{\tau}$ is a **continuous** **unit tangent vector field** on $C$, then $\vec{\tau}$ is called an **orientation** of $C$.

---

Because the tangent vector at each point on $C$ has **two** possible directions, **continuity** requires that two adjacent points cannot point in completely opposite directions—that is, points in a neighborhood must all point in a consistent direction.

### Proposition 2 (Existence of Exactly Two Orientations)

Let $C\subset \mathbb R^n$ be a smooth curve. Then $C$ has exactly two orientations.

---

**Idea:** Use a parametric representation of $C$ to construct two orientations, paying attention to whether their domains match (parameter vs. coordinates), and then use the inner product and continuity to prove that there are only two.

**Proof:**

1. Existence: Let $\alpha:[a, b]\rightarrow C$ be a parametrization of $C$. Then $C$ has two orientations, namely $\vec{\tau} = \widehat{\alpha'}\circ\alpha^{-1}$ and $-\vec{\tau}$.

2. Uniqueness (at most two): Suppose $\vec{\lambda}$ is also an orientation of $C$. Then $\forall P\in C$, taking the inner product of the two orientations $\vec{\lambda}$ and $\vec{\tau}$ at $P$ gives

$$
\begin{aligned}
(\vec{\lambda}\cdot\vec{\tau})(P) = \pm 1\mathop{=======\Rightarrow}\limits_{\text{so }\vec{\lambda}\cdot\vec{\tau}\text{ is also continuous}}^{\text{since }\vec{\lambda},\vec{\tau}\text{ are continuous}}\vec{\lambda}\cdot\vec{\tau}\equiv 1\text{ or }\vec{\lambda}\cdot\vec{\tau}\equiv -1
\end{aligned}
$$

### Proposition 3 (Oriented Curves)

Let $\vec{\tau}$ be an orientation of $C$. Then the pair $\{C,\vec{\tau}\}$ is called an **oriented curve**.

Abbreviated as $C$, an oriented curve $C$ has $\vec{\tau}$ as its positive orientation, while the opposite orientation is denoted by $-C = \{C, -\vec{\tau}\}$.

---

### Definition 4 (Line Integral of the Second Kind)

Let $C\subset \mathbb R^n$ be an oriented curve with positive orientation $\vec{\tau}$, and let $\vec{F}:C\rightarrow \mathbb R^n$.

Let $\alpha : [a, b]\rightarrow C$ be a parametrization of $C$ such that $\vec{\tau} = \widehat{\alpha'}\circ\alpha^{-1}$, pointing in the direction of increasing parameter $\alpha$.

Take a partition $\pi : a =t_0 < t_1 < \cdots < t_N = b$ of $[a, b]$, and consider the sum:

$$
S = \sum_{i=1}^N\vec{F}(\xi_i)\cdot\vec{\tau}(\xi_i)L(C_i)
$$

where $C_i = \alpha([t_{i-1}, t_i])$ and $\xi_i\in C_i$.

If there exists $I\in \mathbb R$ such that $\forall \varepsilon > 0$, $|I - S| \leqslant \varepsilon$ (for sufficiently fine $\Delta\pi$), then we say that the limit $\lim\limits_{\Delta\pi\rightarrow 0}S$ exists and $\lim\limits_{\Delta\pi\rightarrow 0} S  = I$.

When $\lim\limits_{\Delta\pi\rightarrow 0} S$ exists, we define

$$
\int_C\vec{F}\cdot d\vec{s} = \lim_{\Delta\pi\rightarrow 0} S
$$

and call it the line integral of the vector field $\vec{F}$ along the oriented curve $C$.

### Theorem 5 (Properties and Evaluation Methods)

Let $C\subset \mathbb R^n$ be an oriented curve with positive orientation $\vec{\tau}$, and let $\alpha:[a, b]\rightarrow C$ be a parametrization of $C$ whose direction of increasing parameter agrees with the positive orientation of $C$. Suppose $\vec{F},\vec{G}:C\rightarrow \mathbb R^n$ are continuous. Then:

1. $\displaystyle \int_C\vec{F}\cdot d\vec{s} = \int_C\vec{F}\cdot\vec{\tau}\,ds$ (reduction to a line integral of the first kind)

2. $\displaystyle \int_C\vec{F}\cdot d\vec{s} = \int_a^b\vec{F}(\alpha(t))\cdot\alpha'(t)\,dt$

3. For $k, l\in \mathbb R$, $\displaystyle \int_C\{k\vec{F} + l\vec{G}\}\cdot d\vec{s} = k\int_C\vec{F}\cdot d\vec{s}+l\int_C\vec{G}\cdot d\vec{s}$ (linearity)

4. $\displaystyle \int_{-C}\vec{F}\cdot d\vec{s} = -\int_C\vec{F}\cdot d\vec{s}$

---

**Idea:** $(1)$ Convert the Riemann-type sum of a line integral of the first kind directly into that of a line integral of the second kind.

$(2)$ Substitute the parametric expression of $\vec{\tau}$ to convert to parametric form. Once reduced to a one-dimensional integral, $(3)$ and $(4)$ follow easily from the properties of one-dimensional integrals.

**Proof:** (Let us prove $(2)$.)

$$
\begin{aligned}
\int_C\vec{F}\cdot d\vec{s} = \int_C\vec{F}\cdot \vec{\tau}\,ds &= \int_C\vec{F}\cdot (\frac{\alpha'}{|\alpha'|}\circ\alpha^{-1})\,ds\\
&= \int_a^b\vec{F}(\alpha(t))\cdot\frac{\alpha'}{|\alpha'|}(t)\cdot|\alpha'(t)|\,dt\\
&= \int_a^b\vec{F}(\alpha(t))\cdot\alpha'(t)\,dt
\end{aligned}
$$

---

Understanding $d\vec{s}$:

$$
\begin{aligned}
d\vec{s} &= \vec{\tau}\,ds &\vec{\tau}:\text{unit tangent direction of the curve},\ ds:\text{differential of arc length}\\
&= \alpha'(t)\,dt &\text{displacement} = \text{velocity}\times\text{time}
\end{aligned}
$$

---

More generally, computing a line integral of the second kind in a specific coordinate system:

Let $OX$ be a Cartesian coordinate system with $x=(x_1,x_2,\cdots, x_n)$, and write $d\vec{s} = (dx_1,dx_2,\cdots,dx_n)$.

For a vector field $\vec{F} = (F_1(x), F_2(x),\cdots, F_n(x))$, we have

$$
\int_C\vec{F}\cdot d\vec{s} = \int_CF_1(x)\,dx_1+\cdots+F_n(x)\,dx_n
$$

If the smooth curve $C$ has parametrization $\alpha(t) = (x_1(t),x_2(t),\cdots,x_n(t)) = x(t)$, then

$$
\begin{aligned}
\int_CF_1(x)\,dx_1+\cdots+F_n(x)\,dx_n &= \int_a^b\vec{F}(\alpha(t))\cdot\vec{\alpha}'(t)\,dt \\
&= \int_a^b(F_1(x(t))x_1'(t)+\cdots+F_n(x(t))x_n'(t))\,dt\\
\end{aligned}
$$

Formally, this looks just like making the substitution $dx_1(t) = x_1'(t)\,dt$.

### Definition 6 (Line Integrals of the Second Kind Along Piecewise Smooth Curves)

Let $C = \bigcup\limits_{i=1}^NC_i$, where each $C_i$ is an oriented curve with pairwise disjoint interiors, and let $F:C\rightarrow \mathbb R^n$ be continuous. Then

$$
\int_C\vec{F}\cdot d\vec{s} = \sum_{i=1}^n\int_{C_i}\vec{F}\cdot d\vec{s}
$$

Suppose $C$ is piecewise smooth with parametrization $\alpha:[a, b]\rightarrow C$, $\vec{F}:C\rightarrow \mathbb R^n$ is continuous, $C = C_1+C_2+\cdots+C_N$, and the positive orientation of every $C_i$ is the direction of increasing parameter $\alpha$. Then

$$
\int_C\vec{F}\cdot d\vec{s} = \int_a^b\vec{F}(\alpha(t))\cdot\vec{\alpha}'(t)\,dt
$$

### Example 1

Let $\Gamma = \{(x, y, z)\in \mathbb R^3:x^2+y^2+z^2 = a^2, x+y+z = 0\}$, with the positive orientation of $\Gamma$ being counterclockwise (when viewed from the first octant).

Evaluate: (1) $\displaystyle \int_\Gamma x\,dx+y\,dy+z\,dz$, and (2) $\displaystyle \int_\Gamma z\,dx+x\,dy+y\,dz$.

---

**Idea:** This problem is best solved geometrically. (1) $(x, y, z)$ is orthogonal to $\vec{\tau}$, so $\int_\Gamma (x, y, z)\cdot \vec{\tau}\,dt = \int_\Gamma 0\,dt = 0$.

(2) Use the cross product to find $\vec{\tau} = \frac{1}{\sqrt{3}a}(1,1,1)\times(x, y, z)$, substitute it into $\int_\Gamma(z, x, y)\cdot\vec{\tau}\,ds$, and use the scalar triple product together with $xy+xz+yz = \frac{1}{2}((x+y+z)^2-x^2-y^2-z^2) = -\frac{a^2}{2}$ to obtain the result $\sqrt{3}\pi a^2$.

Reference diagram:

![Example 1](https://img10.360buyimg.com/ddimg/jfs/t1/213002/9/2467/133525/617d34faE7f75bbc1/19bc2dc78bbbf09e.png)

P.S. This problem can also be solved using Stokes' theorem; see [Stokes' Theorem - Example 1](/posts/34494-en/).

## Green's Theorem

Green's theorem converts a two-dimensional line integral of the second kind (along a closed curve) into a double integral (over the region enclosed by the closed curve). Therefore, we must be able to determine the orientation of the closed curve from the region it encloses—the closed curve serves as the **boundary** of the region, and its orientation is determined from the **outward normal** (rotating the outward normal counterclockwise). Below, we define this process rigorously.

### Definition 1 (Smoothness at a Point and Unit Outward Normal Vector)

Let $\Omega\subset \mathbb R^n$ be an open set and $P\in \partial \Omega$. If there exist a neighborhood $U$ of $P$, an open set $D\subset \mathbb R^{n-1}$, and a function $f:D\rightarrow \mathbb R,\ f\in C^k,\ (1\leqslant k\leqslant +\infty)$ such that, in an **appropriate coordinate system**, we have $P = (x_0, f(x_0)),\ x_0\in D$, and

$$
\begin{aligned}
\partial\Omega\cap U &= \{(x, y):x\in D, y = f(x)\}\\
\Omega\cap U&=\{(x, y):x\in D, y > f(x)\}\cap U
\end{aligned}
$$

then $\partial \Omega$ is said to be $C^k\text{-smooth}$ (or simply **smooth**) at $P$, matching the smoothness of $f$.

The **unit outward normal vector** (also called the unit outward normal) at $x_0$ is $\vec{n} = \dfrac{(\nabla f(x_0), -1)}{\sqrt{1+|\nabla f(x_0)|^2}}$, where $\nabla f(x_0)$ is the gradient of $f$ at $x_0$.

The unit inward normal vector is $\vec{n} = \dfrac{(-\nabla f(x_0), 1)}{\sqrt{1+|\nabla f(x_0)|^2}}$. Derivation:

Let $P = (x_0,f(x_0))$. In this coordinate system, the tangent line (hyperplane) equation at $P$ is
$$
l:0 = f(x_0)+\triangledown f(x_0)(x-x_0)-y
$$

Take $(x_1,y_1),(x_2,y_2)\in l$; then
$$
\left.\begin{aligned}
0=&\ f(x_0)+\triangledown f(x_0)(x_1-x_0)-y_1\\
0=&\ f(x_0)+\triangledown f(x_0)(x_2-x_0)-y_2\\
\end{aligned}\right\}\Rightarrow
(\triangledown f(x_0), -1)\cdot(x_1-x_2,y_1-y_2)=0
$$

Looking at the last component, $-1$ points downward (away from $\Omega$), which is the outward normal, whereas $(-\triangledown f(x_0),1)$ is the inward normal.

![Unit outward normal vector field](https://img14.360buyimg.com/ddimg/jfs/t1/212661/30/2483/74198/617d2d99Ebcd19f2f/15d30f9c98bb5f68.png)

---

By using the graph of a function of $(n-1)$ variables (1D in the planar case) to represent the curve near a point, the smoothness of the curve at that point can be characterized by the smoothness of that function.

### Definition 2 (Piecewise Smoothness in the Plane)

Let $\Omega\subset \mathbb R^2$ be a bounded domain whose boundary $\partial \Omega$ consists of finitely many piecewise smooth closed curves with pairwise disjoint interiors, say $\partial \Omega = \bigcup\limits_{i=1}^NC_i$, where the $C_i$ satisfy:

1. Each $C_i$ is a smooth curve.

2. The interiors $C_i^\circ$ of the $C_i$ are pairwise disjoint.

3. $\forall P\in C_i^\circ$, $\partial \Omega$ is smooth at $P$.

Then $\partial \Omega$ is said to be piecewise smooth.

### Definition 3 (Unit Outward/Inward Normal Vector Field on a Plane Boundary and Positive Orientation)

Let $\Omega\subset \mathbb R^2$ be a bounded domain with piecewise smooth boundary $\partial \Omega$. If $\partial\Omega$ is smooth at every $P\in\partial \Omega$, then $\partial\Omega$ is said to be smooth.

The map $\vec{n}:\partial \Omega\rightarrow \mathbb R^2$, where $\vec{n}(P):=(n_1(P),n_2(P))$ is the unit outward normal to $\partial \Omega$ at $P$, is called the unit outward normal field of $\partial\Omega$ (which is continuous).

Let $\Omega\subset \mathbb R^2$ be a bounded domain with piecewise smooth boundary $\partial\Omega = \bigcup\limits_{i=1}^NC_i$.

Let $\vec{\tau}$ be an orientation of $C_i$ and $P\in C_i^\circ$. Then

$$
\begin{aligned}
\vec{\tau}(P) &= (-n_2(P), n_1(P)),\ \vec{\tau} = (-n_2, n_1),\ \text{counterclockwise}\\
\vec{\tau}(P) &= (n_2(P), -n_1(P)),\ \vec{\tau} = (n_2, -n_1),\ \text{clockwise}
\end{aligned}
$$

We call $\vec{\tau} = (-n_2, n_1)$ the positive orientation of $C_i$.

### Theorem 4 (Green's Theorem)

Let $\Omega\subset\mathbb R^2$ be a bounded domain with piecewise smooth boundary $\partial \Omega$, and let $P, Q\in C^1(\bar{\Omega})$. Then

$$
\int_{\partial\Omega}P\,dx+Q\,dy = \int_{\Omega}\left\{\frac{\partial Q}{\partial x} - \frac{\partial P}{\partial y}\right\}\,dxdy
$$

---

The proof is left for the next [note](/posts/64854-en/).
