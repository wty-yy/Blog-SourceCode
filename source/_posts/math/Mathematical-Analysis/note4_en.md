---
title: Change of Variables in Multiple Integrals and Its Applications
hide: true
lang: en
math: true
abbrlink: 4080-en
date: 2021-10-17 15:56:53
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
---

To evaluate multiple integrals further, Fubini's theorem alone is not always enough. Combined with a change of variables, however, we can apply a variety of coordinate transformations to compute integrals effectively.

## Change of Variables in Multiple Integrals

### Proposition 1 (Volume Scaling Factor = Absolute Value of the Jacobian Determinant)

Let $\varphi:U\rightarrow V$ be a bijection, where $U, V\subset \mathbb R^n$ are open sets, $\varphi\in C^1$, and $\forall x \in U, \text{det }(D\varphi(x))\neq 0$.

Then the volume scaling factor is $\dfrac{d\varphi}{dx}(x) = |\text{det }D\varphi(x)|$.

---

**Idea:** Use the first three terms of the $Taylor$ expansion and estimate each one separately. Since volume changes arise from length changes, we study the change in length first.

**Proof:** For any $x_0\in U$, it suffices to prove $\dfrac{d\varphi}{dx}(x_0) = |\text{det }D\varphi(x_0)|$.

Expanding $\varphi(x)$ in a $Taylor$ series at $x_0$ gives

$$
\begin{aligned}
\varphi(x) &= \varphi(x_0) + D\varphi(x_0)(x-x_0)+R(x)\\
&= D\varphi(x_0)x+R(x)+\varphi(x_0)-D\varphi(x_0)x_0
\end{aligned}
$$

Hence $\varphi(x)$ decomposes into three parts: $D\varphi(x_0)x$, $R(x)$ (higher-order term), and $\varphi(x_0)-D\varphi(x_0)x_0$ (constant term).

Since **changes in length** induce **changes in volume**, we first consider the rate of change of length:

1. As $x\rightarrow x_0$, $\begin{cases}R(x_0) = 0\\\dfrac{R(x)}{|x-x_0|}\rightarrow 0\end{cases}\Rightarrow \dfrac{|R(x)-R(x_0)|}{|x-x_0|}\rightarrow 0$.

2. The constant term is a translation, which leaves lengths unchanged.

Therefore, neither the higher-order term nor the constant term affects the volume scaling factor.

Thus, $\dfrac{d\varphi}{dx}(x_0) = \text{the volume scaling factor under the linear transformation ``}T(x)=D\varphi(x_0)x\text{''}$.

Let $D\varphi(x_0) = M$, so $\text{det }M\neq 0$.

For the linear transformation $T(x) = Mx$ and $u\in\mathbb R^n$, we have

$$
|T(u)| = \sqrt{<T(u), T(u)>} = \sqrt{u^TM^TMu}
$$

Since $M^TM$ is a symmetric positive-definite matrix, let $\lambda_1, \lambda_2, \cdots, \lambda_n$ be its eigenvalues and $e_1,e_2,\cdots,e_n$ be the corresponding unit eigenvectors, which are mutually orthogonal ($\lambda_i>0, |e_i| = 1, e_ie_j = \delta_{ij}$).

Then $M^TMe_i = \lambda_ie_i\Rightarrow |T(e_i)| = \sqrt{e_i^T\lambda_ie_i} = \sqrt{\lambda_i}$.

The scaling factor of unit volume is $|T(e_1)|\cdot|T(e_2)|\cdots|T(e_n)| = \sqrt{\lambda_1\cdots\lambda_n} = \sqrt{\text{det }M^TM} = |\text{det }M|$.

Hence, in a neighborhood of $x_0$, we have $\dfrac{d\varphi}{dx}(x) = |\text{det }D\varphi(x)|$.

Since $x_0$ is arbitrary, the proposition is proved.

**QED**

### Definition 2 (Diffeomorphism)

Let $U, V\subset \mathbb R^n$ be open sets. A map $\varphi:U\rightarrow V$ is called a $C^k\text{-diffeomorphism}$ if:

1. $\varphi$ is bijective.

2. $\varphi, \varphi^{-1}\in C^k,\ (1\leqslant k\leqslant +\infty)$.

---

Further reading on **diffeomorphisms**: [Zhihu - How to Understand the Concept of a Diffeomorphism?](https://www.zhihu.com/question/27551225?sort=created#:~:text=%E8%A6%81%E7%90%86%E8%A7%A3%E5%BE%AE%E5%88%86%E5%90%8C%E8%83%9A%EF%BC%8C,%E4%B8%80%E5%BC%A0%E6%A9%A1%E7%9A%AE%E8%86%9C%E9%82%A3%E6%A0%B7%E3%80%82)

### Theorem 3 (Change of Variables)

Let $U, V\subset\mathbb R^n$ be open sets, $\varphi:U\rightarrow V$ be a $C^1\text{-diffeomorphism}$, $K\subset U$ be a compact set with $m^*(\partial K) = 0$, and $f\in C(\varphi(k))$. Then

$$
\int_{\varphi(K)}f(y)\,dy \xlongequal{y=\varphi(x)} \int_{K}f(\varphi(x))|\text{det }D\varphi(x)|\,dx
$$

---

We have the following observations on this theorem:

- The integral on the left-hand side is well-defined:

Using the properties of a **diffeomorphism**, we have $\partial\varphi(K) = \varphi(\partial K)$.

**Proof:** (By contradiction)

Suppose for contradiction that $\exists a\in\partial K$ such that $\varphi(a)\in\varphi(K)^\circ$.

Since $K$ is compact and $\varphi$ is continuous on $K$, $\varphi$ is **uniformly continuous** on $K$.

Thus, $\forall \varepsilon > 0, \exists\delta > 0$ such that for all $x\in \mathbb R^n$ satisfying $|a-x|\leqslant\delta$, we have $|\varphi(a)-\varphi(x)|\leqslant \varepsilon$.

Since $a\in\partial K$, there exists $b\in U-K$ with $|a-b|\leqslant \delta$, so $|\varphi(a)-\varphi(b)|\leqslant\varepsilon$.

Since $\varepsilon$ is arbitrary, we get $\varphi(b) \in \varphi(K)$. Because $\varphi$ is a bijection, $b\in K$, which **contradicts** $b\in U-K$.

Therefore, $\varphi(a)\not\in\varphi(K)^\circ\Rightarrow \varphi(a)\in\partial\varphi(K)\Rightarrow \varphi(\partial K)\subset\partial\varphi(K)$.

By the **diffeomorphism** property of $\varphi$, the same argument applied to $\varphi^{-1}$ shows that $\forall a\in\partial\varphi(K)$, $\varphi^{-1}(a)\in\partial K\Rightarrow \partial\varphi(K)\subset\varphi(\partial K)$.

Hence, $\varphi(\partial K) = \partial\varphi(K)$.

Consequently, $m^*(\partial\varphi(K)) = m^*(\varphi(\partial K)) = 0$ (proved via the definition of $Lebesgue$ outer measure).

- For the $Jacobian$ determinant appearing on the right-hand side, by **Proposition 1**, we can intuitively interpret it as $dy = \dfrac{dy}{dx}\,dx = |\text{det }D\varphi(x)|\,dx$.

- From the **diffeomorphism** property, it also follows that $\text{det }D\varphi(x)\neq 0$, because (differentiating both sides with respect to $x$)

$$
\begin{aligned}
\varphi^{-1}(\varphi(x))=x\Rightarrow D\varphi^{-1}(\varphi(x))\cdot D\varphi(x) = E_n
\end{aligned}
$$

Thus $D\varphi(x)$ is invertible, so $|D\varphi(x)|\neq 0$.

The instructor noted that the full proof is too involved and skipped it~ For details, see [Zhihu - Proof of the Change of Variables Formula for Multiple Integrals](https://zhuanlan.zhihu.com/p/261966606).

## Applications

First, we introduce three common linear/affine transformations.

### Translation

Let $b\in\mathbb R^n$, and define $T:\mathbb R^n\rightarrow \mathbb R^n,\ T(x) = x+b$.

Then $\text{det }DT = \text{det }E_n = 1$.

$$
\begin{aligned}
\int_{K}f(y)\,dy\xlongequal{y=x+b}\int_{K-b}f(x+b)\,dx\quad(K-b = \{x-b:x\in K\})
\end{aligned}
$$

**Example:** Translating the center of a ball to the origin gives $V(B_R(x_0)) = V(B_R)$.

### Scaling Transformation

Let $\lambda_1,\ldots,\lambda_n > 0$, and define $T=\mathbb R^n\rightarrow \mathbb R^n,\ T(x) = \begin{pmatrix}\lambda_1&&\\&\ddots&\\&&\lambda_n\end{pmatrix}x$.

Then $\text{det }DT = \lambda_1\cdots\lambda_n$.

$$
\begin{aligned}
\int_{K}f(y)\,dy\xlongequal{y=Tx}\lambda_1\cdots\lambda_n\int_{\widetilde{K}}f(Tx)\,dx\quad(\widetilde{K} = \{T^{-1}x:x\in K\})
\end{aligned}
$$

**Example:** Find the volume of the ellipsoid $E = \{(x, y, z):\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}+\dfrac{z^2}{c^2}<1\}$, which gives $V(E) = \dfrac{4}{3}\pi\cdot abc$.

### Orthogonal Transformation

Let $Q$ be an orthogonal matrix, and define $T:\mathbb R^n\rightarrow \mathbb R^n,\ T(x) = Qx$.

Then $|\text{det }DT| = |\text{det }Q| = \pm 1$.

$$
\begin{aligned}
\int_Kf(y)\,dy\xlongequal{y=Qx}\pm \int_{\widetilde{K}}f(Qx)\,dx\quad (\widetilde{K}=\{Q^{-1}x:x\in K\})
\end{aligned}
$$

**Examples:**

1. Let $x_i$ denote the $i$-th component of the vector $x$. Then

$$
\begin{aligned}
&\int_{B_1}x_1\,dx\xlongequal{\begin{aligned}x_1&=-y_1\\x_2&=y_2\\&\cdots\\x_n&=y_n\end{aligned}} -\int_{B_1}y_1\,dy = -\int_{B_1}x_1\,dx\\
\Rightarrow& \int_{B_1}x_1\,dx=0
\end{aligned}
$$

2. For $a\in\mathbb R^n$ (where $a\cdot x$ denotes the vector inner product),

$$
\int_{B_1}a\cdot x\,dx = \int_{B_1}\sum_{i=1}^n a_ix_i\,dx = \sum_{i=1}^na_i\int_{B_1}x_i\,dx = 0
$$

### Polar Coordinate Transformation

This is commonly used when the domain of integration is a **disk**, to evaluate $\displaystyle \int_{B_R}f(x, y)\,dxdy$.

Construct the transformation: $\begin{cases}x=r\cos\theta\\y=r\sin\theta\end{cases}$.

Define the diffeomorphism $\varphi(r,\theta)=(r\cos\theta,r\sin\theta)$ on the open set $U=\{(r,\theta):0<r,0<\theta<2\pi\}$, which maps onto the open set $\varphi(U)=V=\mathbb R^2-\{(x,0):x\geqslant 0\}$.

Let $K\subset U$ be a compact set with $m^*(\partial K) = 0$ and $f\in C(\varphi(K))$. By **Theorem 3** (Change of Variables), we obtain

$$
\int_{\varphi(K)}f(x, y)\,dxdy=\int_{K}f(r\cos\theta,r\sin\theta)r\,drd\theta
$$

Be careful not to omit the Jacobian factor $|D\varphi| = r$.

#### Proposition 4 (Polar Coordinate Transformation on a Closed Ball)

Let $f\in C(\bar{B}_R)$, where $B_R=\{(x, y)\in\mathbb R^2:x^2+y^2 < R^2\}$. Then

$$
\int_{\bar{B}_R}f(x, y)\,dxdy = \int_0^R\int_0^{2\pi}f(r\cos\theta, r\sin\theta)\,d\theta dr
$$

---

This proposition looks similar to the discussion above, but there is a subtle difference: the closed ball $\bar{B}_R$ (a closed set) does not lie in $V$ (an open set), so a separate proof is required.

**Idea:** Use $\varepsilon$ to shrink $Q=[0,R]\times[0,2\pi]$ to $Q_{\varepsilon}$ so that its image lies inside $V$, allowing us to apply the **change of variables formula**, and then estimate the difference in integral values over $Q_{\varepsilon}$ and $Q$.

**Proof:** (Here $\varphi, U, V$ are the same as defined above.)

Let $Q = [0,R]\times[0,2\pi]$. For any $\varepsilon > 0$, set $Q_{\varepsilon} = [\varepsilon, R]\times[\varepsilon, 2\pi - \varepsilon]$. Then $Q_{\varepsilon}\subset V$, so by **change of variables**,

$$
\int_{\varphi(Q_{\varepsilon})}f(x, y)\,dxdy = \int_{Q_{\varepsilon}}f(r\cos\theta,r\sin\theta)r\,drd\theta
$$

We now estimate the left-hand and right-hand sides separately:

Let $g=f(r\cos\theta, r\sin\theta)r,\ (r\in[0,R], \theta\in[0,2\pi])$.

Since $f\in C(\varphi(K))$ and $\varphi(K)\text{ is compact}$, $f$ is bounded. Let $|f|\leqslant M$; then $|g|\leqslant MR$.

Estimating the left-hand side:

$$
\begin{aligned}
\left|\int_{\varphi(Q)}f - \int_{\varphi(Q_{\varepsilon})}f\right|\leqslant \left|\int_{\bar{B}_R-\varphi(Q_{\varepsilon})}f\right|\leqslant\int_{\bar{B}_R-\varphi(Q_{\varepsilon})}|f|\leqslant M(\pi\varepsilon^2+R^2\varepsilon)=C\varepsilon
\end{aligned}
$$

Estimating the right-hand side:

$$
\begin{aligned}
\left|\int_Qg-\int_{Q_{\varepsilon}}g\right|\leqslant \int_{Q-Q_{\varepsilon}}|g|\leqslant MR(2\pi\varepsilon+2R\varepsilon) = C\varepsilon
\end{aligned}
$$

The **last inequality** in both estimates above is obtained geometrically by sketching the regions.

Combining these results yields

$$
\int_{Q}g = \int_{Q_{\varepsilon}}g=\int_{\varphi(Q_{\varepsilon}}f=\int_{\bar{B}_R}f
$$

**QED**

### Spherical Coordinate Transformation

This transformation is given by:

$$
\begin{cases}
x=r\sin\varphi\cos\theta\\
y=r\sin\varphi\sin\theta\\
z=r\cos\varphi
\end{cases}
\quad(\ r\geqslant 0, \varphi\in[0,\pi], \theta\in[0,2\pi)\ )
$$

For the map $\psi(r, \theta, \varphi) = (r\sin\varphi\cos\theta, r\sin\varphi\sin\theta,r\cos\varphi)$, its Jacobian determinant is $|D\varphi| = r^2\sin\varphi$.

#### Proposition 5 (Spherical Coordinate Transformation on a 3D Closed Ball)

Let $f\in C(\bar{B}_R)$, where $B_R=\{(x, y, z):x^2+y^2+z^2<R\}$. Then

$$
\int_{\bar{B}_R}f(x, y, z)\,dxdydz = \int_0^R\int_0^{2\pi}\int_0^\pi f(r\sin\varphi\cos\theta,r\sin\varphi\sin\theta,r\cos\varphi)r^2\sin\varphi\,d\varphi d\theta dr
$$

---

The proof of this proposition is analogous to that of **Proposition 4**.

### Cylindrical Coordinate Transformation

This coordinate transformation is given by:

$$
\begin{cases}
x=r\cos\theta\\
y=r\sin\theta\\
z=z
\end{cases}
\quad (\ r\geqslant 0, \theta\in[0,2\pi)\ )
$$

For the map $\varphi(r, \theta, z) = \varphi(r\cos\theta,r\sin\theta,z)$, its Jacobian determinant is $|D\varphi| = r$.

Using this transformation makes it easy to compute integrals over cylinders, cones, frustums, and similar cylindrical solids.

### Reflections

For **polar, spherical, and cylindrical coordinate transformations**, there is an intuitive way to think about them (in my own understanding).

Polar coordinates:

$$
\begin{aligned}
\iint\limits_{x^2+y^2 < R^2}f(x, y)\,dxdy =& \int_0^R\int_0^{2\pi}f(r\cos\theta,r\sin\theta)r\,d\theta dr\\
=&\int_0^R\left\{\int_{\partial B_r}f\,ds\right\}\,dr
\end{aligned}
$$

The final equality is a **line integral**; see [Line Integrals of the First Kind](/posts/30251-en/) for details.

If we view the integral sign $\int$ as a summation $\sum$, then the integral on the right means: first fix a radius $r\in[0,R]$, integrate $\int_0^{2\pi}$ to find the weighted circumference of the circle of radius $r$, and then sum over all $r$ via $\int_0^R$ to sweep out the area of the entire disk, as illustrated below:

![Polar coordinate integral transformation](https://img14.360buyimg.com/ddimg/jfs/t1/214852/40/1510/2826918/6172664dEda7e7a8e/cb417039972f70c8.gif)


Spherical coordinates (where $B_R=\{(x,y,z)\in\mathbb R^3:x^2+y^2+z^2 < R\}$):

$$
\begin{aligned}
\int_{B_R}f(x, y, z)\,dxdydz=&\int_0^R\int_0^{2\pi}\int_0^{\pi}f(r\sin\varphi\cos\theta,r\sin\varphi\sin\theta,r\cos\varphi)r^2\sin\varphi\,d\varphi\,d\theta\,dr\\
=&\int_0^R\left\{\int_{\partial B_r}f\,d\sigma\right\}\,dr
\end{aligned}
$$

Similarly, $\int_0^{\pi}\,d\varphi$ sweeps out the length of a semicircular arc, $\int_0^{2\pi}\,d\theta$ rotates that arc one full revolution around the $z$-axis to form the surface of a spherical shell of radius $r$, and $\int_0^R$ accumulates those spherical shells across all radii to fill the entire ball. The final equality is a **surface integral of the first kind**; see [Surface Integrals of the First Kind - Integrals on Spheres, Corollary 2](/posts/29775-en/).

Cylindrical coordinates work in much the same way: first integrate along the vertical line segment, rotate that segment around the $z$-axis to form a cylindrical lateral surface, and accumulate those surfaces radially to fill the cylinder.

In this sense, these coordinate transformations also serve as a natural lead-in to the **line integrals** and **surface integrals** we will study next~
