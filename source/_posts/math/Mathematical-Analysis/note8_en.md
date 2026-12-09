---
title: Surface Integrals of the First and Second Kind
hide: true
lang: en
math: true
category:
  - Math
  - Mathematical Analysis
tags:
  - Surface Integrals
abbrlink: 29775-en
date: 2021-11-14 12:39:53
index_img:
banner_img:
---

## Surface Integrals of the First Kind

### Definition 1 (Surface Integral of the First Kind)

Let $S\subset \mathbb R^3$ be a smooth surface, $f:S\rightarrow \mathbb R$, and let $\vec{r}:[a,b]\times[c,d]\rightarrow S$ be a parametric equation of $S$. Let
$$
\begin{aligned}
\pi : a=&s_0<s_1<\cdots<s_{N_1} = b\\
c=&t_0<t_1<\cdots<t_{N_2} = d
\end{aligned}
$$
be a partition of $[a,b]\times[c,d]$, and consider the sum
$$
\sum = \sum_{i,j}f(\xi_{ij})\sigma(S_{ij})
$$
where $S_{ij} = \vec{r}([s_{i-1},s_i]\times[t_{j-1},t_j]),\ \xi_{ij}\in S_{ij}$.
If $\lim\limits_{\triangle\pi\rightarrow 0}\sum$ exists, we write
$$
\int_Sf\,d\sigma = \lim_{\triangle\pi\rightarrow 0}\sum
$$
and call $\int_Sf\,d\sigma$ the integral of $f$ over the surface $S$.

---

If we set $f(x) = 1$, combining **Theorem 2** with the definition of [surface area](/posts/64854-en/) from the previous section gives $\sigma(S) = \int_S 1\, d\sigma$.

### Theorem 2 (Computation Formula for Surface Integrals of the First Kind)

Let $S\subset\mathbb R^3$ be a smooth surface, and let $\vec{r}:[a,b]\times[c,d]\rightarrow S$ be a parametric equation of $S$. If $f:S\rightarrow \mathbb R$ is continuous, then

$$
\int_Sf\,d\sigma = \int_{[a,b]\times[c,d]}f\circ \vec{r}\ |\vec{r_s}\times\vec{r_t}|\,ds\,dt
$$

---

The proof method is similar to [the proof method for line integrals of the first kind](/posts/30251-en/) (estimating the difference between the two; it is recommended to understand the line integral proof first), though it is somewhat more involved.

**Proof:** (Here $\sum$ and the partition $\pi$ are defined as in [Definition 1](./#definition-1-surface-integral-of-the-first-kind).)

$$
\begin{aligned}
&\left|\sum - \int_{[a,b]\times[c,d]}f(\vec{r}(s,t))\ |\vec{r_s}\times\vec{r_t}|\,ds\,dt\right|\\
\leqslant &\left|\sum_{i=1}^{N_1}\sum_{j=1}^{N_2}f(\vec{r}(s_{i},t_{j}))\sigma(S_{ij})- \sum_{i=1}^{N_1}\sum_{j=1}^{N_2}\int_{s_{i-1}}^{s_i}\int_{t_{j-1}}^{t_j}f(\vec{r}(s,t))|\vec{r}_s\times\vec{r}_t|\,ds\,dt\right|\\
\leqslant &\sum_{i=1}^{N_1}\sum_{j=1}^{N_2}\left|f(\vec{r}(s_{i},t_{j}))\int_{s_{i-1}}^{s_i}\int_{t_{j-1}}^{t_j}|\vec{r}_s\times\vec{r}_t|\,ds\,dt-\int_{s_{i-1}}^{s_i}\int_{t_{j-1}}^{t_j}f(\vec{r}(s,t))|\vec{r}_s\times\vec{r}_t|\,ds\,dt\right|\\
= &\sum_{i=1}^{N_1}\sum_{j=1}^{N_2}\left|\int_{s_{i-1}}^{s_i}\int_{t_{j-1}}^{t_j}(f(\vec{r}(s_{i},t_{j}))-f(\vec{r}(s,t)))|\vec{r}_s\times\vec{r}_t|\,ds\,dt\right|\\
\leqslant &\sum_{i=1}^{N_1}\sum_{j=1}^{N_2}\int_{s_{i-1}}^{s_i}\int_{t_{j-1}}^{t_j}|f(\vec{r}(s_{i},t_{j}))-f(\vec{r}(s,t))|\cdot|\vec{r}_s\times\vec{r}_t|\,ds\,dt\\
\leqslant &\ \sigma(S)\cdot \omega(\Delta \pi)\rightarrow 0
\end{aligned}
$$

where $\omega(\Delta\pi) = \sup\limits_{|(u,v)-(s,t)|\leqslant\Delta\pi}|f(\vec{r}(u,v))-f(\vec{r}(s,t))|$, and as $\Delta\pi\rightarrow 0$, $\omega(\Delta\pi)\rightarrow 0$.

**QED**

### Definition 3 (Non-Closed-Rectangle Integration Domains)

Let $S\subset \mathbb R^3$ be a smooth surface, and let $\vec{r}:\overline{D}\rightarrow S$ be a parametric equation of $S$. If $f:S\rightarrow \mathbb R$ is continuous, we define

$$
\int_Sf\,d\sigma = \int_Df\circ \vec{r}\ |\vec{r}_s\times\vec{r}_t|\,ds\,dt
$$

---

To ensure that this definition is well-defined, one also needs to prove that the integral takes the same value for different parameterizations (however, I don't know how to prove it 😢).

### Theorem 4 (Properties of Surface Integrals of the First Kind)

Let $S\subset \mathbb R^3$ be a smooth surface, and let $f, g:S\rightarrow \mathbb R$ be continuous.

1. If $f\geqslant 0$, then $\int_Sf\,d\sigma \geqslant 0$, with equality "$=$" holding if and only if $f\equiv 0$.

2. If $k, l\in \mathbb R$, then $\int_S\{kf+lg\}\,d\sigma = k\int_Sf\,d\sigma+l\int_S\,d\sigma$.

3. If $f \leqslant g$, then $\int_Sf\,d\sigma\leqslant \int_Sg\,d\sigma$.

4. $|\int_Sf\,d\sigma|\leqslant\int_S|f|\,d\sigma$.

---

All of these properties follow directly from the definition.

Denote $B_R(x_0) = \{x\in \mathbb R^3:|x-x_0|\leqslant R\}$, and in particular $B_R = \{x\in\mathbb R^3:|x|\leqslant R\}$.

### Theorem 5 (Integrals over a Sphere)

Let $f\in C(\partial B_R)$. Then

$$
\int_{\partial B_R}f\,d\sigma = \int_0^{2\pi}\int_0^{\pi}f(R\sin\varphi\cos\theta,R\sin\varphi\sin\theta,R\cos\varphi)R^2\sin\varphi\,d\varphi\,d\theta
$$

---

**Idea:** A parametric equation of $\partial B_R$ is $\vec{r} = (R\sin\varphi\cos\theta,R\sin\varphi\sin\theta,R\cos\varphi)$, with $|\vec{r}_{\theta}\times\vec{r}_{\varphi}| = R^2\sin\varphi$, so substituting into the [computation formula](./#theorem-2-computation-formula-for-surface-integrals-of-the-first-kind) yields the result.

#### Corollary 1

Let $f\in C(\partial B_{R})$. Then

$$
\int_{\partial B_R} f(x)\,d\sigma = R^2\int_{\partial B_1}f(Rx)\,d\sigma
$$

**Note:** This scaling applies only to spheres, not to ellipsoids. (Because spheres possess good symmetry?)

#### Corollary 2

Let $f\in C(\overline{B}_R)$. Then

$$
\int_{B_R}f = \int_0^R\left\{\int_{\partial B_r}f\,d\sigma\right\}\,dr
$$

#### Corollary 3 (Surface Area Formula of a Sphere)

Setting $f = 1$, we get

$$
\sigma(\partial B_R) = \int_{\partial B_R}1\,d\sigma = \int_0^{2\pi}\int_0^{\pi}R^2\sin\varphi\,d\varphi\,d\theta=4\pi R^2
$$


### Definition 6 (Piecewise Surface Integrals)

Let $S\subset \mathbb R^3,\ S = \bigcup\limits_{i=1}^NS_i$, where $S_i \ (i=1\sim N)$ are smooth surfaces with pairwise disjoint interiors, and let $f:S\rightarrow \mathbb R$ be continuous. We define

$$
\int_Sf\,d\sigma = \sum_{i=1}^N\int_{S_i}f\,d\sigma
$$

---

Notice that the surface integrals of the first kind and line integrals defined so far are independent of the coordinate system, so we can choose a coordinate system at a different position, which corresponds to applying **translations and orthogonal transformations** to the original points, for example

$$
\int_{\partial B_R(x_0)}f(x)\,d\sigma = \int_{\partial B_R}f(x+x_0)\,d\sigma
$$

Poisson's formula:

$$
\int_{ \partial B_1}f(ax+by+cz)\,d\sigma = 2\pi\int_{-1}^1f(u\sqrt{a^2+b^2+c^2})\,du
$$

### Example

Let $S = \{(x, y, z): (x-a)^2+(y-b)^2+(z-c)^2 = R^2\text{ and }z\geqslant c\}$. Evaluate $\int_S(x+y+z)\,d\sigma$.

**Solution:** Let $(\partial B_R)^+ = \{(x, y, z):x^2+y^2+z^2 = R\text{ and }z\geqslant 0\}$.

$$
\begin{aligned}
\int_S(x+y+z)\,d\sigma =& \int_{(\partial B_R)^+}(x+y+z+a+b+c)\,d\sigma\\
 = &\ 2\pi R^2(a+b+c)+\int_{(\partial B_R)^+}(x+y+z)\,d\sigma\\
\xlongequal[\text{they cancel out}]{\text{by symmetry of }x,y\text{ on the surface}}&\ 2\pi R^2(a+b+c)+\int_{(\partial B_R)^+}z\,d\sigma\\
= &\ 2\pi R^2(a+b+c)+\frac{1}{2}\int_{\partial B_R}|z|\,d\sigma\\
= &\ 2\pi R^2(a+b+c)+\frac{1}{2}\int_0^{2\pi}\int_0^{\pi}|R\cos\varphi|R^2\sin\varphi\,d\varphi\,d\theta\\
= &\ 2\pi R^2(a+b+c)+\pi R^3\cdot2\int_0^{\frac{\pi}{2}}\cos\varphi\sin\varphi\,d\varphi\\
= &\ 2\pi R^2(a+b+c)+\pi R^3
\end{aligned}
$$

## Surface Integrals of the Second Kind

Let $S\subset \mathbb R^3$ be a smooth surface, and let $\vec{r}:\overline{D}\rightarrow S$ be a parametric equation of $S$.

### Definition 1 (Orientation of a Surface)

A **continuous** **unit normal vector field** on $S$ is called an **orientation** of $S$.

### Proposition 2 (There Are Exactly Two Orientations)

$S$ has exactly two orientations, namely

$$
\vec{n} = \frac{\vec{r}_s\times\vec{r}_t}{|\vec{r_s}\times\vec{r}_t|}\circ(\vec{r})^{-1}\quad\text{and}\quad -\vec{n}
$$

### Definition 3 (Oriented Surface)

Let $\vec{n}$ be an **orientation** of $S$. The pair $\{S,\vec{n}\}$, abbreviated as $S$, is called an oriented surface, $\vec{n}$ is called the positive orientation of $S$, and $-S=\{S,-\vec{n}\}$.

### Definition 4 (Surface Integral of the Second Kind)

Let $S\subset \mathbb R^3$ be an oriented surface with positive orientation $\vec{n}$, $\vec{F}:S\rightarrow \mathbb R^3$, and let $\vec{r}:[a, b]\times[c,d]$ be a parametric equation of $S$. Let

$$
\begin{aligned}
\pi : a =& s_0<s_1<\cdots<s_{N_1} = b\\
c =& t_0<t_1<\cdots<t_{N_2} = d
\end{aligned}
$$

be a partition of $[a, b]\times[c, d]$, and consider the sum

$$
\sum = \sum_{i,j}(\vec{F}\cdot\vec{n})(\xi_{ij})\sigma(S_{ij})
$$
where $S_{ij} = \vec{r}([s_{i-1},s_i]\times[t_{j-1},t_j]),\ \xi_{ij}\in S_{ij}$.
If $\lim\limits_{\triangle\pi\rightarrow 0}\sum$ exists, we write
$$
\int_S\vec{F}\cdot d\vec{\sigma} = \lim_{\triangle\pi\rightarrow 0}\sum
$$
and call $\int_S\vec{F}\cdot d\vec{\sigma}$ the integral of the vector field $\vec{F}$ over the surface $S$.

---

It is easy to see that the only difference between the defining expression for a surface integral of the second kind and that for a [surface integral of the first kind](./#definition-1-surface-integral-of-the-first-kind) is replacing $f$ with $\vec{F}\cdot \vec{n}$, which gives the following theorem.

### Theorem 5 (Conversion Between Surface Integrals of the Second and First Kind)

Let $S\subset \mathbb R^3$ be an oriented surface with positive orientation $\vec{n}$, let $\vec{r}:[a,b]\times [c,d]\rightarrow S$ be a parametric equation of $S$, and let $\vec{F}:S\rightarrow \mathbb R^3$ be continuous. Then

$$
\int_S\vec{F}\cdot d\vec{\sigma} = \int_S\vec{F}\cdot\vec{n}\,d\sigma
$$

### Definition 6 (Non-Closed-Rectangle Integration Domains)

Let $S\subset \mathbb R^3$ be an oriented surface with positive orientation $\vec{n}$, and let $\vec{F}:S\rightarrow \mathbb R^3$ be continuous. We define

$$
\int_S\vec{F}\cdot d\vec{\sigma} = \int_S\vec{F}\cdot\vec{n}\,d\sigma
$$

### Theorem 7 (Properties of Surface Integrals of the Second Kind)

Let $S\subset \mathbb R^3$ be an oriented surface, and let $\vec{F},\vec{G}:S\rightarrow \mathbb R^3$ be continuous.

1. For $k, l\in \mathbb R$, $\int_S(k\vec{F}+l\vec{G})\cdot d\vec{\sigma} = k\int_S\vec{F}\cdot d\vec{\sigma}+l\int_S\vec{G}\cdot d\vec{\sigma}$.

2. $\int_S \vec{F}\cdot d\vec{\sigma} = -\int_{-S}\vec{F}\cdot d\vec{\sigma}$.

3. Let $\vec{r}:\overline{D}\rightarrow  S$ be a parametric equation of $S$ such that $\vec{n} = \dfrac{\vec{r}_s\times\vec{r}_t}{|\vec{r_s}\times\vec{r}_t|}\circ(\vec{r})^{-1}$. Then

$$
\int_S\vec{F}\,d\vec{\sigma} = \int_D(\vec{F}\circ\vec{r})\cdot(\vec{r}_s\times\vec{r}_t)\,ds\,dt
$$

---

Let us prove the third property using [Definition 6](./#definition-6-non-closed-rectangle-integration-domains):

$$
\begin{aligned}
\int_S\vec{F}\,d\vec{\sigma} =& \int_S\vec{F}\cdot\vec{n}\,ds = \int_D(\vec{F}\cdot\vec{n})\circ\vec{r}\,|\vec{r}_s\times\vec{r}_t|\,ds\,dt \\
=& \int_D(\vec{F}\circ\vec{r})\cdot(\vec{n}\circ\vec{r})\ |\vec{r}_s\times\vec{r}_t|\,ds\,dt\\
\xlongequal{\text{substituting the expression for }\vec{n}}&\int_D(\vec{F}\circ\vec{r})\cdot(\vec{r}_s\times\vec{r}_t)\,ds\,dt

\end{aligned}
$$

### Definition 8 (Piecewise Surface Integrals)

Let $S=\bigcup\limits_{i=1}^NS_i$, where $S_i\ (i=1\sim N)$ are oriented surfaces with pairwise disjoint interiors, and let $\vec{F}:S\rightarrow \mathbb R^3$ be continuous. We define

$$
\int_S\vec{F}\cdot d\vec{\sigma} = \sum_{i=1}^N\int_{S_i}\vec{F}\cdot\,d\vec{\sigma}
$$

---

Thus we have $d\vec{\sigma} = \vec{n}\,d\sigma = (\vec{r}_s\times\vec{r}_t)\,ds\,dt$.

### Computation Formula for Surface Integrals of the Second Kind in Coordinates

Set up a Cartesian coordinate system $Oxyz$, so that $\vec{n} = (\cos\alpha, \cos\beta, \cos\gamma)$.

$d\vec{\sigma} = \vec{n}d\sigma = (\cos\alpha\,d\sigma,\cos\beta\,d\sigma,\cos\gamma\,d\sigma) \xlongequal{\text{denote}} (dy\,dz,dz\,dx,dx\,dy)$. (This can be understood as the projection of the surface along the normal vector directions.)

Let $\vec{F} = (F_1(x, y, z),F_2(x, y, z), F_3(x, y, z))$. Then

$$
\int_S\vec{F}\cdot d\vec{\sigma} = \int_SF_1(x, y, z)\,dy\,dz+F_2(x, y, z)\,dz\,dx+F_3(x, y, z)\,dx\,dy
$$

Let $\vec{r} = (x(s, t), y(s, t), z(s, t))$, with positive orientation $\vec{n} = \dfrac{\vec{r}_s\times\vec{r}_t}{|\vec{r}_s\times\vec{r}_t|}\circ (\vec{r})^{-1}$. Then

$$
\begin{aligned}
(\vec{F}\circ \vec{r})\cdot (\vec{r}_s\times\vec{r}_t) =&\ [\vec{F}\circ \vec{r},\vec{r}_s,\vec{r}_t]&(\text{scalar triple product})\\
=&
\left | \begin{matrix}
F_1\circ\vec{r}&F_2\circ\vec{r}&F_3\circ\vec{r}\\
x_s&y_s&z_s\\
x_t&y_t&z_t
\end{matrix}\right |\\
=&\ (F_1\circ\vec{r})\frac{\partial(y,z)}{\partial(s,t)}+(F_2\circ\vec{r})\frac{\partial(z,x)}{\partial(s,t)}+(F_3\circ\vec{r})\frac{\partial(x,y)}{\partial(s,t)}\\
\end{aligned}
$$

where $\dfrac{\partial (y,z)}{\partial (s,t)} = \left|\begin{matrix}y_s&y_t\\z_s&z_t\end{matrix}\right| = \left|\begin{matrix}y_s&z_s\\y_t&z_t\end{matrix}\right|$ is the Jacobian determinant.

Expanding via the formula in [Theorem 7](./#theorem-7-properties-of-surface-integrals-of-the-second-kind), we obtain

$$
\begin{aligned}
\int_S\vec{F}\cdot d\vec{\sigma} =& \int_SF_1\,dy\,dz + F_2\,dz\,dx + F_3\,dx\,dy\\
 =& \int_D\left((F_1\circ\vec{r})\frac{\partial(y,z)}{\partial(s,t)}+(F_2\circ\vec{r})\frac{\partial(z,x)}{\partial(s,t)}+(F_3\circ\vec{r})\frac{\partial(x,y)}{\partial(s,t)}\right)\,ds\,dt
\end{aligned}
$$

Hence we have the following correspondences:

$$
\begin{aligned}
\int_SR\,dx\,dy =& \int_D(R\circ\vec{r})\frac{\partial(x,y)}{\partial(s,t)}\,ds\,dt\\
\int_SQ\,dz\,dx =& \int_D(Q\circ\vec{r})\frac{\partial(z,x)}{\partial(s,t)}\,ds\,dt\\
\int_SP\,dy\,dz =& \int_D(P\circ\vec{r})\frac{\partial(y,z)}{\partial(s,t)}\,ds\,dt
\end{aligned}
$$
