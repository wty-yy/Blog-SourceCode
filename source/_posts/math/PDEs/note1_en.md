---
title: Partial Differential Equations - Preliminaries, Variational Problems, and the Minimal Surface Problem
hide: true
lang: en
math: true
category:
  - Math
  - Partial Differential Equations
abbrlink: 51678-en
date: 2022-09-11 20:55:27
index_img:
banner_img:
tags:
---

## Preliminaries

### Definition 1 (Function Norms)

Let $u: \mathbb{R}^n\supset \Omega\to \mathbb{R}$ be a scalar function, and let $C(\Omega)$ denote the linear space of continuous scalar functions on $\Omega$. For $u\in C(\Omega)$, define
$$
||u||_{C(\Omega} = \sup_{x\in\Omega}|u(x)|,\quad\text{(supremum of the range)}
$$
$C^k(\Omega)$ denotes the linear space of $k$-times continuously differentiable functions on $\Omega$; in particular, $\displaystyle C^{\infty}(\Omega):=\bigcup_{k=1}^\infty C^k(\Omega)$.

For $u\in C^k(\Omega)$, define
$$
||u||_{C^k(\Omega)} = \sup_{x\in\Omega}|u(x)|+\sum_{|\alpha|=1}^k\sup_{x\in\Omega}|D^\alpha u(x)|
$$
where $\alpha = (\alpha_1,\alpha_2,\cdots, \alpha_2n)$ denotes a multi-index, and
$$
|\alpha|=\alpha_1+\alpha_2+\cdots+\alpha_n,\ D^\alpha u=\nabla^\alpha u=\displaystyle \frac{\partial^{|\alpha|}u}{\partial x_1^{\alpha_1}\cdots\partial x_n^{\alpha_n}}.
$$

### Definition 2 (Support)
For any $u\in C(\Omega)$, the support of $u$ is denoted by
$$
\text{supp}(u):= \{x\in\Omega:u(x)\neq 0\}.
$$

### Definition 3 (Compactly Supported Functions)
The class of all $k$-times continuously differentiable functions with compact support is denoted by
$$
C_0^k(\Omega):=\{u\in C^k(\Omega):\text{supp}(u)\text{ is compact}\}.
$$

### Definition 4 (Gradient)
Let $u:\mathbb{R}^n\to\mathbb{R}$ with $u\in C^1$. Then the gradient of $u$ is denoted by
$$
D_u = \nabla u = \left(\frac{\partial u}{\partial x_1},\cdots,\frac{\partial u}{\partial x_n}\right)^T.
$$

### Definition 5 (Divergence)
Let $U:\mathbb{R}^n\to\mathbb{R}^n$ with $U=(u_1,u_2,\cdots,u_n)^T,\ u_i:\mathbb{R}^n\to\mathbb{R},\ (i=1,2,\cdots,n)$. Then the divergence of $U$ is denoted by
$$
\begin{aligned}
\text{div }u = \nabla\cdot u :=&\ \left(\frac{\partial}{\partial x_1},\frac{\partial}{\partial x_2},\cdots,\frac{\partial}{\partial x_n}\right)^T\cdot (u_1,\cdots, u_n)^T\\
=&\ \frac{\partial u_1}{\partial x_1}+\frac{\partial u_2}{\partial x_2}+\cdots+\frac{\partial u_n}{\partial x_n} = \sum_{i=1}^n\frac{\partial u_i}{\partial x_i}.
\end{aligned}
$$

### Theorem 6 (Green's Theorem)
Let $D\subset \mathbb{R}^2$ be a bounded domain with a piecewise smooth boundary $\partial D$, and let $P, Q\in C^1(D)$. Then
$$
\int_{\partial D}P\,d x+Q\,d y = \iint_D\left(\frac{\partial Q}{\partial x}-\frac{\partial P}{\partial y}\right)\,d x\,d y,
$$
where $\partial D$ is positively oriented (counterclockwise).

### Corollary 7
Let $D\subset \mathbb{R}^2$ be a bounded domain with a piecewise smooth boundary $\partial D$, and let $P, Q\in C^1(D)$. Then
$$
\int_{\partial D}(P,Q)^T\cdot \boldsymbol{n}\,ds = \iint_D\left(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}\right)\,dx\,dy\iff
\int_{\partial D}U\cdot \vec{n}\,ds = \iint_D\nabla\cdot U\,dx\,dy,
$$
where $\vec{n}$ is the outward unit normal vector on $\partial D$ and $U=(P, Q)^T$.

---

For proofs of **Theorem 6** and **Corollary 7**, see [Proof of Green's Theorem under Restricted Conditions and Gauss's Theorem](/posts/64854-en/).

### Theorem 8 (Gauss's Theorem / Divergence Theorem)
Let $V\subset \mathbb{R}^3$ be a bounded domain with a piecewise smooth boundary $\partial V$, and let $P, Q, R\in C^1(\bar{V})$. Then
$$
\iiint_V\left(\frac{\partial P}{\partial x}+\frac{\partial Q}{\partial y}+\frac{\partial R}{\partial z}\right)\,dx\,dy\,dz = 
\iint_{\partial V}P\,dy\,dz + Q\,dz\,dx + R\,dx\,dy,
$$
Writing $U = (P, Q, R)^T$, we have
$$
\iiint_V\nabla\cdot U\,dx\,dy\,dz = \iint_{\partial V} U\cdot \vec{n}\,ds.
$$

---

For the definition of piecewise smooth surfaces and the proof of this theorem, see [Gauss's Theorem (Divergence Theorem)](/posts/34494-en/).

### Theorem 9 (Gauss-Green Formula) Let $\Omega\in\mathbb{R}^n$ be a bounded open set with $\partial \Omega \in C^1$. If $U=(u_1,\cdots,u_n)^T:\bar{\Omega}\to\mathbb{R}^n$ and $u\in C^1(\Omega)\cap C(\bar{\Omega})$, then
$$
\int_{\Omega}\nabla\cdot U\,d x = \int_{\partial \Omega} U\cdot \vec{n}\,d s,
$$
where $\vec{n}$ is the outward unit normal vector to $\partial \Omega$.

### Corollary 10
(1). If $u, v\in C^1(\Omega)\cap C(\bar{\Omega})$, then
$$
\int_{\Omega}u_{x_i}v\,d x = -\int_{\Omega}uv_{x_i}\,d x+\int_{\partial \Omega}uvn_i\,d s.
$$

(2). If $u\in C^2(\Omega)\cap C^1(\bar{\Omega})$, then
$$
\int_{\Omega}\Delta u\,d x=\int_{\partial \Omega}\frac{\partial u}{\partial \vec{n}}\,d s,
$$
where $\displaystyle \Delta u=\nabla\cdot(\nabla u) = \sum_{i=1}^n\frac{\partial^2 u}{\partial x_i^2}$ and $\frac{\partial u}{\partial \vec{n}}=\nabla u\cdot \vec{n}$.

(3). If $u, v\in C^2(\Omega)\cap C^1(\bar{\Omega})$, then
$$
\int_{\Omega}\nabla u\cdot \nabla v\,d x=-\int_{\Omega} u\nabla v\,d x+\int{\partial \Omega}u\frac{\partial v}{\partial \vec{n}}\,d s.
$$

(4). If $u,v\in C^2(\Omega)\cap C^1(\bar{\Omega})$, then
$$
\int_{\Omega}(u\Delta v-v\Delta u)\,d x=\int_{\partial \Omega}\left(u\frac{\partial v}{\partial\vec{n}}-v\frac{\partial u}{\partial \vec{n}}\right)\,d s.
$$

---

**Theorem 9** is a generalization of Gauss's theorem and Green's theorem; its proof is omitted (it requires a fairly involved argument).

**Proof of Corollary 10**:
(1). Let $U = (0,\cdots, 0, uv, 0,\cdots, 0)^T$, i.e., $U_j = \begin{cases}uv,&\quad j=i,\\ 0,&\quad j\neq i.\end{cases}$ Then
$$
\begin{aligned}
&\ \begin{aligned}
\int_{\Omega}\nabla\cdot U\,d x =&\ \int_{\Omega}\frac{\partial uv}{\partial x_i}\,d x=\int_{\Omega}u_{x_i}v\,d x+\int_{\Omega}uv_{x_{i}}\,d x
\xlongequal{\text{Gauss-Green}}&\ \int_{\partial \Omega}U\cdot \vec{n}\,d s=\int_{\partial \Omega}uvn_i\,d s\\
\end{aligned}\\
\Rightarrow&\ \int_{\Omega}u_{x_i}v\,d x=-\int_{\Omega}uv_{x_i}\,d x+\int_{\partial\Omega}uvn_i\,d s.
\end{aligned}
$$

(2). 
$$
\int_{\Omega}\Delta u\,d x=\int_{\Omega}\nabla\cdot(\nabla u)\,d x \xlongequal{\text{Gauss-Green}}\int_{\partial \Omega}\nabla u\cdot \vec{n}\,d s = \int_{\partial \Omega}\frac{\partial u}{\partial \vec{n}}\,d s.
$$

(3). From $(1)$, setting $\displaystyle v=\frac{\partial v}{\partial x_i}$ yields
$$
\int_{\Omega}\frac{\partial u}{\partial x_i}\frac{\partial v}{\partial x_i}\,d x =-\int_{\Omega}u\frac{\partial^2 v}{\partial x_i^2}\,d x+\int_{\partial \Omega}u\frac{\partial v}{\partial x_i}n_i\,d s,\quad(i=1,2,\cdots, n),
$$
Summing both sides over $i=1,2,\cdots, n$ gives
$$
\int_{\Omega}\nabla u\cdot \nabla v\,d x = -\int_{\Omega}u\Delta v\,d x+\int_{\partial \Omega}u\frac{\partial v}{\partial \vec{n}}\,d s.
$$

(4). From $(3)$, interchanging $u$ and $v$ yields
$$
\int_{\Omega}\nabla u\cdot \nabla v\,d x = -\int_{\Omega}u\Delta v\,d x+\int_{\partial \Omega}u\frac{\partial v}{\partial \vec{n}}\,d s=-\int_{\Omega}v\Delta u\,d x+\int_{\partial \Omega}v\frac{\partial u}{\partial \vec{n}}\,d s,
$$
hence
$$
\int_{\Omega}(u\Delta v-v\Delta u)\,d x =\int_{\partial \Omega}\left(u\frac{\partial v}{\partial \vec{n}}-v\frac{\partial u}{\partial \vec{n}}\right)\,d s.
$$

## Three Classical Partial Differential Equations

### The Wave Equation

**Vibrating String Equation (1D Wave Equation)**

$$
\frac{\partial^2 u}{\partial t^2}-a^2\frac{\partial^2u}{\partial x^2} = f,\quad (0 < x < l, t > 0)
$$

**Higher-Dimensional Wave Equation**: For $u=u(x_1,x_2,\cdots, x_n, t)$, the higher-dimensional wave equation is
$$
\frac{\partial^2 u}{\partial t^2}-a^2\frac{\partial^2u}{\partial x^2} = f,
$$
where $\Delta u = \sum_{i=1}^n\frac{\partial^2 u}{\partial x_i^2}$ is the Laplace operator and $n$ is the dimension of the physical space.

### The Heat Equation
Let $u = u(x, y, z, t)$. Then the heat equation is
$$
\frac{\partial u}{\partial t}-a^2\Delta u=f.
$$

### The Continuity Equation
Let $\rho = \rho(x, y, z, t)$. Then the continuity equation is
$$
\frac{\partial \rho}{\partial t} + \nabla\cdot(\rho\vec{v}) = 0,\quad (x, y, z)\in\Omega\times (0,\infty).
$$

## Variational Problems

### Definition 1 ($C_0^{\infty}$)
Let $\Omega$ be a domain in $\mathbb{R}^2$. The space of all infinitely differentiable functions defined on $\Omega$ that vanish near the boundary of $\Omega$ is denoted by $C_0^{\infty}(\Omega)$.

### Example 1 (A Kernel Function in $C_0^{\infty}$)

Let $\rho(x, y) = \left\{\begin{aligned} k\cdot \text{exp}\left(-\frac{1}{1-(x^2+y^2)}\right),&\quad x^2+y^2 < 1,\\ 0,&\quad x^2+y^2 \geqslant 1.\end{aligned}\right.$ Then $\rho(x, y)\in C_0^{\infty(\mathbb{R}^2)}$. We can choose $k$ such that $\displaystyle \int_{\mathbb{R}^2}\rho(x, y)\,dx\,dy = 1$, and define
$$
\rho_n(x, y) = n^2\rho(nx, ny),\quad(n > 0)
$$
Then $\displaystyle \int_{\mathbb{R}^2}\rho_n(x, y)\,dx\,dy = 1$, and whenever $\sqrt{x^2+y^2}\geqslant \frac{1}{n}$, we have $\rho_n(x, y)=0$, i.e., $\text{supp}(\rho_n) = B_{1/n}$, where $B_{1/n}=\{x\in\mathbb{R}^2:||x||_2 < \frac{1}{n}\}$ is the open disk of radius $\frac{1}{n}$ centered at the origin.

**Using $\rho_n$ allows us to shrink the domain of integration to $B_{1/n}$, thereby simplifying calculations.**

### Lemma 2.1
Let $\Omega$ be a bounded domain in $\mathbb{R}^2$, and let $f(x, y)$ be continuous on $\Omega$. If for every $\varphi(x, y)\in C_0^\infty(\Omega)$,
$$
\iint_{\Omega}f(x, y)\varphi(x, y)\,dx\,dy = 0,
$$
then $f(x, y) \equiv 0$ on $\Omega$.

---

**Proof**: (By contradiction, using the continuity of $f$ and replacing $\varphi$ with $\rho_n$ from the example above)

Suppose for contradiction that $\exists (x_0,y_0)\in\Omega$ such that $f(x_0, y_0)\neq 0$. Without loss of generality, assume $f(x_0, y_0) > 0$. Since $f$ is continuous on $\Omega$, there exists $\delta > 0$ such that $f(x, y) > 0,\ \forall x\in B_{\delta}(x_0, y_0)$, where $B_{\delta}(x_0,y_0$ denotes the open disk of radius $\delta$ centered at $(x_0, y_0$.

For this $\delta$, choose $n$ sufficiently large so that $\frac{1}{n}\leqslant \delta$, and set $\varphi(x, y)=\rho_n(x-x_0,y-y_0)\in C_0^\infty(\Omega)$. Then
$$
0=\iint_{\Omega}f(x, y)\varphi(x, y)\,dx\,dy = \iint_{B_{1/n}}(x_0,y_0)f(x, y)\rho_n(x-x_0,y-y_0)\,dx\,dy > 0
$$
which is a contradiction.

## The Minimal Surface Problem

Minimal surface problem: Consider a bounded domain $\Omega$ in $\mathbb{R}^2$ with a sufficiently smooth boundary $\partial\Omega$, and let the parametric equation of $\partial \Omega$ be
$$
l: \alpha(s) = (x(s),y(s),\varphi(s)),\quad(0\leqslant s\leqslant s_0)
$$
where $x(0) = x(s_0), y(0)=y(s_0), \varphi(0)=\varphi(s_0)$ (a closed curve).

Find a surface $S$ over $\bar{\Omega}$ satisfying:

1. $S$ has $l$ as its boundary ($\partial S = l$).

2. $S$ has the minimum surface area.

---

Let the parametric equation of a surface satisfying the conditions above be $S:\tau = (x, y, v(x, y))$. Then the surface area of $S$ is (for more details, see [Surface Integrals of 2D Graphs](/posts/64854-en/))
$$
\begin{aligned}
J(v) =&\ \iint_{\Omega}\left|\frac{\partial \tau}{\partial x}\times\frac{\partial \tau}{\partial y}\right|\,dx\,dy = \iint_\Omega|(1, 0, v_x)\times(0,1,v_y)|\,dx\,dy\\
=&\ \iint_\Omega\sqrt{(1+v_x^2)(1+v_y^2)-v_x^2v_y^2}\,dx\,dy = \iint_{\Omega}\sqrt{1+v_x^2+v_y^2}\,dx\,dy
\end{aligned}
$$

Let the set of all admissible functions satisfying the boundary condition be
$$
M_\varphi = \{v(x, y):v\in C^1(\bar{\Omega}),\ v|_{\partial\Omega}=\varphi\},
$$
Then the problem reduces to solving the following minimization problem:
$$
\min_{v\in M_{\varphi}} J(v).
$$
Suppose the solution to this problem is $u$; then
$$
J(u) = \min_{v\in M_{\varphi}} J(v)\iff u = \argmin_{v\in M_{\varphi}}J(v).\tag{1}
$$
Here $J(v)$ is a **functional** defined on the function space $M_\varphi$.

### Variational Problems

A **variational problem** is a problem of **finding extrema of a functional**, as in $(1)$ above.

### Solving the Problem

> Consider applying a perturbation to the optimal solution and showing that the optimal solution gives an extremum under the perturbation.

Let $M_0 = \{v(x, y):v\in C^1(\bar{\Omega}),\ v|_{\partial\Omega} = 0\}$. For all $\varepsilon \in\mathbb{R}$ and all $v\in M_0$,

we have $u+\varepsilon v\in M_{\varphi}$ and $J(u+\varepsilon v)\geqslant J(u)$.

Let $j(\varepsilon) = J(u + \varepsilon v)$. Then $j(\varepsilon) \geqslant j(0)$, so $j'(\varepsilon)|_{\varepsilon=0} = j'(0) = 0$ (necessary condition).

$$
\begin{aligned}
j'(\varepsilon) = \frac{\partial J(u+\varepsilon v)}{\partial \varepsilon} = \int_{\Omega}\frac{(u_x+\varepsilon v_x)v_x+(u_y+\varepsilon v_y)v_y}{\sqrt{1+(u_x+\varepsilon v_x)^2+(u_y+\varepsilon v_y)^2}}\,dx\,dy.
\end{aligned}
$$

Hence $j'(0) = \int_\Omega\left(\frac{u_x}{\sqrt{1+u_x^2+u_y^2}}v_x+\frac{u_y}{\sqrt{1+u_x^2+u_y^2}}v_y\right)\,dx\,dy = \int_{\Omega}\frac{1}{\sqrt{1+u_x^2+u_y^2}}\nabla u\cdot \nabla v\,dx\,dy=0$

If $u\in C^2(\bar{\Omega})$, by Green's formula (integration by parts)
$$
\int_{\Omega}\nabla u\cdot \nabla v\, dx\, dy = -\int_{\Omega}v\Delta u\,dx\,dy + \int_{\partial \Omega}v\frac{\partial u}{\partial\vec{n}}\,ds
$$
it follows that
$$
j'(0) = -\int_{\Omega}\left(\nabla\cdot \left(\frac{1}{\sqrt{1+u_x^2+u_y^2}}\nabla u\right)\right)v\,dx\,dy + \int_{\partial \Omega}\frac{v}{\sqrt{1+u_x^2+u_y^2}}\frac{\partial u}{\partial \vec{n}}\, ds=0
$$
Since $v|_{\partial \Omega} = 0$ (the second term on the right-hand side vanishes) and $u\in C^2(\bar{\Omega})$ (the integrand of the first term on the right-hand side vanishes), we obtain
$$
\nabla\cdot \left(\frac{1}{\sqrt{1+u_x^2+u_y^2}}\nabla u\right)=\frac{\partial}{\partial x}\left(\frac{u_x}{\sqrt{1+u_x^2+u_y^2}}\right)+\frac{\partial}{\partial y}\left(\frac{u_y}{\sqrt{1+u_x^2+u_y^2}}\right) = 0
$$

#### Euler Equation
The equation above together with the boundary condition is called the **Euler equation** of the variational problem $(1)$:
$$
\begin{cases}
 \displaystyle \nabla\cdot \left(\frac{1}{\sqrt{1+u_x^2+u_y^2}}\nabla u\right)=\frac{\partial}{\partial x}\left(\frac{u_x}{\sqrt{1+u_x^2+u_y^2}}\right)+\frac{\partial}{\partial y}\left(\frac{u_y}{\sqrt{1+u_x^2+u_y^2}}\right) = 0,\\
u(x,y)|_{\partial \Omega} = \varphi(x, y).
\end{cases}
$$

---

The derivation above gives a necessary condition; for sufficiency we need to examine $j''(\varepsilon)$. Since
$$
j''(\varepsilon) = \int_{\Omega}\frac{v_x^2+v_y^2+((u_y+\varepsilon v_y)^2v_x-(u_x+\varepsilon v_x)^2v_y)}{(1+(u_x+\varepsilon v_x)^2+(u_y+\varepsilon u_y)^2)^{3/2}} > 0
$$
the condition $j'(0)=0$ is also a sufficient condition for the variational problem $(1)$.
