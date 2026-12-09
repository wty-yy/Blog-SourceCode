---
title: Gauss's Theorem and Stokes' Theorem
hide: true
lang: en
math: true
category:
  - Math
  - Mathematical Analysis
tags:
  - Integration
abbrlink: 34494-en
date: 2021-11-19 19:01:05
index_img:
banner_img:
---

Last week, we covered the definitions and evaluation methods for surface integrals of the first and second kinds. This week introduces two theorems (generalizations of the Newton-Leibniz formula) that, under suitable conditions, can greatly reduce computational complexity. Gauss's theorem converts a **surface integral of the second kind** into a **volume integral**, while Stokes' theorem converts a **line integral of the second kind** into a **surface integral of the second kind**. Their proofs follow directly from, or closely parallel, [the proof of Green's theorem](/posts/64854-en/).

## Gauss's Theorem (Divergence Theorem)

### Definition 1 (Piecewise Smooth)

Let $\Omega\subset \mathbb R^3$ be an open set with $\partial\Omega = \bigcup_{i=1}^NS_i$, where:

1. $S_i,\quad i=1\sim N$ are smooth surfaces with mutually disjoint interiors.

2. $\forall P\subset S_i^\circ$, $\partial \Omega$ is **smooth at $P$**.

Then $\partial \Omega$ is said to be **piecewise smooth**.

---

Here, the definition of an open set being smooth at a point can be found in [Green's Theorem - Definition 1 (Smoothness at a Point)](/posts/51465-en/), and $S_i^\circ$ denotes the interior of $S_i$.

### Definition 2 (Unit Outward Normal)

Let $\Omega\subset \mathbb R^3$ be an open set such that $\partial \Omega$ is piecewise smooth. If $\forall p\in \partial \Omega$, $\partial \Omega$ is smooth at $P$, then $\partial \Omega$ is said to be smooth. Let $\vec{n}:\partial \Omega\rightarrow \mathbb R^3$, where $\vec{n}(P)$ is the unit outward normal of $\partial \Omega$ at $P$. If $\vec{n}$ is continuous, then $\vec{n}$ is called the unit outward normal (vector field) of $\partial \Omega$.

---

Here, the definition of the unit outward normal of an open set at a point can be found in [Green's Theorem - Definition 1 (Unit Outward Normal Vector)](/posts/51465-en/).

### Proposition 3 (Uniqueness of the Unit Outward Normal)

$\exists !\ $ an orientation $\vec{n}$ of $S_i$ such that $\forall p\in S_i^\circ$, $\vec{n}(P)$ is the unit outward normal of $\partial \Omega$ at $P$. We call $\vec{n}$ the positive orientation of $S_i$.

---

The unit outward normal at each point is unique, so $\vec{n}$ is also unique.

### Theorem 4 (Gauss's Theorem)

Let $\Omega\subset \mathbb R^3$ be a bounded region with piecewise smooth boundary $\partial \Omega$, and let $P,Q,R:\overline{\Omega}\rightarrow \mathbb R$ be continuously differentiable. Then

$$
\int_{\Omega}\left(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}+\frac{\partial R}{\partial z}\right)\,dx\,dy\,dz=\int_{\partial \Omega}P\,dy\,dz+Q\,dz\,dx+R\,dx\,dy
$$

When $\partial \Omega$ is smooth, let $\vec{n}:\partial \Omega\rightarrow\mathbb R^3$ be the **unit outward normal** on $\partial \Omega$, and let $\vec{F} = (P,Q,R),\ \text{div }\vec{F}=\dfrac{\partial P}{\partial x}+\dfrac{\partial Q}{\partial y}+\dfrac{\partial R}{\partial z}$, where $\text{div }\vec{F}$ is called the divergence of $\vec{F}$ (which is why it is also known as the **Divergence Theorem**). The equation above is then equivalent to

$$
\int_{\Omega}\text{div }\vec{F}\,dx\,dy\,dz=\int_{\partial\Omega}\vec{F}\cdot\vec{n}\,d\sigma
$$

---

Note: In Gauss's theorem, the orientation of the surface integral of the second kind is the unit outward normal of $\partial \Omega$, which depends on the choice of $\Omega$.

Similar to [the proof of Green's theorem under special conditions](/posts/64854-en/), we also present a proof of Gauss's theorem under special restrictions. Make the following assumption:

**AS1**: $\exists\varphi_1,\varphi_2:\overline{D}\rightarrow \mathbb R$, where $D\subset\mathbb R^2$ is a bounded domain with piecewise smooth boundary $\partial D$, $\varphi_1,\varphi_2\in C^1$, and for $\forall (x, y)\in D$, $\varphi_1(x,y)<\varphi_2(x,y)$. Let
$$
\Omega=\{(x, y, z):(x, y)\in D,\varphi_1(x,y)< z< \varphi_2(x, y)\}
$$
If $\exists (x, y)\in \partial D$ such that $\varphi_1(x, y) < \varphi_2(x, y)$, denote

$$
\sum=\{(x, y, z):(x, y)\in \partial D,\ \varphi_1(x, y)\leqslant z\leqslant \varphi_2(x, y)\}
$$

Then $\sum=\bigcup_{i=1}^NS_i$, where $S_i,\ i=1\sim N$ are smooth surfaces with mutually disjoint interiors.

**Intuition**: Refer to the figure below:

![Gauss's theorem restriction conditions](https://s4.ax1x.com/2022/02/25/bALqjP.png)

In the figure above, $\sum$ (the lateral surface) can be partitioned into a union of $4$ smooth surfaces $S_i,\ i=1\sim 4$ with mutually disjoint interiors. It is easy to see that this partitions $\Omega$ with respect to the $Oxy$-plane, with $\sum$ parallel to the $z$-axis (which can also be viewed as a "top-and-bottom" partition). Analogously, we have **AS2**: parallel to the $y$-axis (left-and-right partition), and **AS3**: parallel to the $x$-axis (front-and-back partition), which we omit listing individually here.

**Proof:** Split Gauss's theorem into three parts:
$$
\begin{aligned}
\text{(1)}\int_{\Omega}\frac{\partial P}{\partial x} = \int_{\partial\Omega}P\,dy\,dz\quad
\text{(2)}\int_{\Omega}\frac{\partial Q}{\partial y} = \int_{\partial\Omega}Q\,dz\,dx\quad
\text{(3)}\int_{\Omega}\frac{\partial R}{\partial z} = \int_{\partial\Omega}R\,dx\,dy
\end{aligned}
$$
Assumptions **AS3, AS2, AS1** can be used to prove $\text{(1), (2), (3)}$ respectively. Below we use **AS1** to prove $\text{(3)}$.

Let the bottom surface be $\Omega_1$, and let $\vec{r}(x,y)=(x,y,\varphi_2(x,y))$ be the parametric equation of $\Omega_1$. Then the positive orientation of $\Omega_1$ determined by $\vec{r}$ is:

$$
\begin{aligned}
\vec{n}=&\frac{\vec{r}_x\times\vec{r}_y}{|\vec{r}_x\times\vec{r}_y|}\\
=&\frac{1}{|\vec{r}_x\times\vec{r}_y|}(-\frac{\partial\varphi_2}{\partial x},-\frac{\partial\varphi_2}{\partial y}, 1)
\end{aligned}
$$

It is easy to see that the angle between $\vec{n}$ and the positive $z$-axis is necessarily acute, so $\vec{n}$ always points obliquely upward. However, this is opposite to the downward outward normal $\vec{n}$ of $\varphi_1$ in the figure, so remember to include a minus sign in the calculation.

$$
\begin{aligned}
\text{RHS}=&\int_{\partial \Omega}R(x,y,z)\,dx\,dy\\
=&\int_{\text{graph }\varphi_2}R(x,y,z)\,dx\,dy+\int_{\text{graph }\varphi_1}R(x,y,z)\,dx\,dy+\int_{\sum}R(x,y,z)\,dx\,dy\\
\xlongequal{\text{note orientation; }\varphi_2\text{ takes a minus sign}}&\int_DR(x,y,\varphi_2(x,y))\,dx\,dy-\int_DR(x,y,\varphi_1(x,y))\,dx\,dy+\int_{\sum}(0,0,R)\cdot\vec{n}\,d\sigma\\
\xlongequal{\text{from the figure, }\vec{n}\perp (0,0,R)}&\int_DR(x,y,\varphi_2(x,y))\,dx\,dy-\int_DR(x,y,\varphi_1(x,y))\,dx\,dy\\
\text{LHS}=&\int_{\Omega}\frac{\partial R}{\partial z}\,dx\,dy\,dz\\
=&\int_D\left\{\int_{\varphi_1(x,y)}^{\varphi_2(x,y)}\frac{\partial R}{\partial z}\,dz\right\}\,dx\,dy\\
=&\int_D R(x,y,\varphi_2(x,y))\,dx\,dy-\int_DR(x,y,\varphi_1(x,y))\,dx\,dy\\
\text{Therefore, }\text{LHS}=\ &\text{RHS}
\end{aligned}
$$

### Example 1

Let $S=\{(x,y,z)\in\mathbb R^3:(x-a)^2+(y-b)^2+(z-c)^2= R^2\}$, with the positive orientation of $S$ given by the unit outward normal. Evaluate

$$
I=\int_Sx^2\,dy\,dz+y^2\,dz\,dx+z^2\,dx\,dy
$$

**Solution:** Let $A=(a,b,c)$. Then

$$
\begin{aligned}
I =& \int_{\partial B_R(A)}(x^2,y^2,z^2)\cdot\vec{n}\,d\sigma\\
\xlongequal{\text{Gauss}}& \int_{B_R(A)}(2x+2y+2z)\,dx\,dy\,dz\\
=& 2\int_{B_R}(x+y+z+a+b+c)\,dx\,dy\,dz\\
=&\frac{8}{3}\pi R^3(a+b+c)
\end{aligned}
$$

## Stokes' Theorem (Curl Theorem)

Stokes' theorem establishes a relationship between a **surface integral of the second kind** and a **line integral of the second kind**. Therefore, we first need to establish the relationship between the **positive orientation of a surface** and the **positive orientation of the surface's boundary (a curve)**. Below, we define their relationship and provide a geometric method to determine it.

In what follows, let $S\subset \mathbb R^3$ be an oriented surface with positive orientation $\vec{n}$, and let $\vec{r}:\overline{D}\rightarrow S$ be a parameterization of $S$, where $D\subset \mathbb R^2$ has piecewise smooth boundary $\partial D$. Then $\partial D=\bigcup_{i=1}^NC_i$, where $C_i$ are mutually disjoint smooth curves, and the orientation of $\partial D$ is determined according to the orientation in [Green's theorem](/posts/64854-en/):
$$
\partial S=\bigcup_{i=1}^N\vec{r}(C_i)=:\bigcup_{i=1}^N\widetilde{C_i}
$$
where $\widetilde{C_i}:= \vec{r}(C_i)$, i.e., the boundary of the 3D figure $\Omega$ determined by the 2D curve $C_i$.

Denote $\vec{r}_s = D_1\vec{r}$; then the positive orientation of the surface $S$ is written as:

$$
\vec{n}=\frac{\vec{r}_s\times\vec{r}_t}{|\vec{r}_s\times\vec{r}_t|}=\frac{D_1\vec{r}\times D_2\vec{r}}{|D_1\vec{r}\times D_2\vec{r}|}
$$

### Definition 1 (Orientation of a Surface Boundary)

Let $\alpha:[a,b]\rightarrow C_i$ be a parameterization of $C_i$, and let the positive orientation of $C_i$ be $\widehat{\alpha'}\circ\alpha^{-1}$. Then $\beta=\vec{r}\circ\alpha$ is a parameterization of $\widetilde{C_i}$. If

$$
\vec{n}=\frac{D_1\vec{r}\times D_2\vec{r}}{|D_1\vec{r}\times D_2\vec{r}|}
$$

we define the positive orientation of $\widetilde{C_i}$ as $\widehat{\beta'}\circ\beta^{-1}$; if

$$
\vec{n}=-\frac{D_1\vec{r}\times D_2\vec{r}}{|D_1\vec{r}\times D_2\vec{r}|}
$$

we define the positive orientation of $\widetilde{C_i}$ as $-\widehat{\beta'}\circ\beta^{-1}$.

#### Geometric Determination Method

Let $P$ be a point on the boundary of the surface. Then the following three vectors satisfy the **right-hand rule**: the positive tangent orientation of the curve $\vec{\tau}_P$, the inward normal of the surface at $P$, $\vec{m}_P$, and the positive orientation of the surface at $P$, $\vec{n}$, as illustrated in the figure below:

![Positive orientation of a surface determines positive orientation of its boundary](https://s4.ax1x.com/2022/02/25/bAqeqU.png)

### Theorem 2 (Stokes' Theorem)

Let $S\subset \mathbb R^3$ be an oriented surface, and let $P,Q,R:S\rightarrow \mathbb R$ with $P,Q,R\in C^1(S)$. Then
$$
\begin{aligned}
\int_{\partial S}P\,dx\ +\ &Q\,dy+R\,dz\\
=&\int_S\left(\frac{\partial R}{\partial y}-\frac{\partial Q}{\partial z}\right)\,dy\,dz+\left(\frac{\partial P}{\partial z}-\frac{\partial R}{\partial x}\right)\,dz\,dx+\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)\,dx\,dy
\end{aligned}
$$

Let $\vec{F}=(P,Q,R)$ and define the **curl** as:
$$
\begin{aligned}
\text{rot }\vec{F}=\ &\nabla\times\vec{F}\\
=&\left|\begin{matrix}
i&j&k\\
\frac{\partial}{\partial x}&\frac{\partial}{\partial y}&\frac{\partial}{\partial z}\\
P&Q&R
\end{matrix}\right|\\
=&\left(\frac{\partial R}{\partial y}-\frac{\partial Q}{\partial z},\frac{\partial P}{\partial z}-\frac{\partial R}{\partial x},\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)
\end{aligned}
$$

where $\nabla = (\dfrac{\partial}{\partial x},\dfrac{\partial}{\partial y},\dfrac{\partial}{\partial z})$. Then Stokes' theorem has the following compact form:

$$
\int_{\partial S}\vec{F}\cdot d\vec{s}=\int_S\text{rot}\vec{F}\cdot d\vec{\sigma}
$$

To avoid mistakes during computation, you can use this compact formula.

---

The proof is left to the next note (however, the lecturer jumped straight to Fourier series, so this proof got skipped 😢). Here is a computational example—the problem is the same as [Line Integrals of the Second Kind - Example 1](/posts/51465-en/), and for the diagram you can refer to the figure drawn in [Line Integrals of the Second Kind - Example 1](/posts/51465-en/).

### Example 1

Let $C=\{(x,y,z)\in \mathbb R^3:x^2+y^2+z^2=R^2,x+y+z=0\}$, with the positive orientation of $C$ taken counterclockwise. Evaluate:
$$
I=\int_Cz\,dx+x\,dy+y\,dz
$$

**Solution:** Let $S=\{(x,y,z)\in\mathbb R^3:x^2+y^2+z^2\leqslant R^2,x+y+z=0\}$, with the positive orientation of $S$ being $\vec{n}=(1,1,1)/\sqrt{3}$ (for how to determine the positive orientation, see [Geometric Determination Method](./#geometric-determination-method)). Then

$$
\begin{aligned}
I=\int_{\partial S}z\,dx+x\,dy+y\,dz =& \int_{\partial S}(z,x,y)\cdot d\vec{s}\\
=&\int_S\text{rot}(z,x,y)\cdot d\vec{\sigma}\\
=&\int_S\text{rot}(z,x,y)\cdot(1,1,1)/\sqrt{3}\,d\sigma\\
=&\ \frac{1}{\sqrt{3}}\int_S\left|\begin{matrix}
1&1&1\\\frac{\partial}{\partial x}&\frac{\partial}{\partial y}&\frac{\partial}{\partial z}\\z&x&y
\end{matrix}\right|\,d\sigma\\
=&\frac{1}{\sqrt{3}}\int_S3\,d\sigma\\
=&\sqrt{3}\,\sigma(S)\\
=&\sqrt{3}\,\pi R^2
\end{aligned}
$$
