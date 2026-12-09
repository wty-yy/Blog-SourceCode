---
title: Metric Spaces and Sets of the Second Category
hide: true
lang: en
math: true
category:
  - Math
  - Functional Analysis
abbrlink: 11051-en
date: 2022-09-10 17:19:29
index_img:
banner_img:
tags:
---

## Chapter 1: Metric Spaces (Distance Spaces)

### Definition 1.1 (Metric, Metric Space)

Let $X$ be a nonempty set, and let $\rho(x, y)$ be a real-valued function of two variables on $X$ satisfying the following properties (for all $x,y,z\in X$):

1. Positive definiteness: $\rho(x, y)\geqslant 0$ and $\rho(x, y) = 0\iff x = y$.
2. Symmetry: $\rho(x, y) = \rho(y, x)$.
3. Triangle inequality: $\rho(x, y)\leqslant \rho(x, z)+\rho(z, y)$.

Then $\rho$ is called a **metric (distance)** on $X$, and $X$ is called a **metric (distance) space**, denoted by $(X, \rho)$.

#### Example 1 (Metrics on Real Space)

In $\mathbb{R}^n$, each of the following three definitions serves as a metric:
$$
\begin{aligned}
\rho_1(x, y) =&\ \left(\sum_{i=1}^n(x_i-y_i)^2\right)^{1/2},\quad\text{(Euclidean distance)}\\
\rho_2(x, y) =&\ \sum_{i=1}^n|x_i-y_i|,\\
\rho_3(x, y) =&\ \max_i\{|x_i-y_i|\}.
\end{aligned}
$$

#### Example 2 (Metrics on the Space of Continuous Functions)

In $C[a, b]$, both of the following definitions serve as metrics:
$$
\begin{aligned}
\rho_1(x, y)=&\ \max_{a\leqslant t\leqslant b}|x(t)-y(t)|,\\
\rho_2(x, y)=&\ \int_a^b|x(t)-y(t)|\,\mathrm{d}t.
\end{aligned}
$$

#### Example 3 (Metrics on the Real Line)

In $\mathbb{R}$, both of the following definitions serve as metrics on the space:
$$
\begin{aligned}
\rho_1(x, y) =&\ \frac{|x-y|}{1+|x-y|},\\
\rho_2(x, y) =&\ \begin{cases}
0,&\quad x=y,\\
1,&\quad x\neq y.
\end{cases}
\end{aligned}
$$

#### Example 4 (Definition of a Metric for Measurable Functions)

Let $S[a, b]$ denote the set of all measurable functions on $[a, b]$ that take values almost everywhere. The following definition serves as a metric on this space:
$$
\rho(f, g) = \int_a^b\frac{|f-g|}{1+|f-g|}\,\mathrm{d}\mu
$$

#### Example 5 (A Metric on Real Sequences)

Let $S$ denote the set of all real sequences $x=\{x_1,x_2,\cdots\}$. The following definition serves as a metric on this space:
$$
\rho(x, y) = \sum_{i=1}^\infty\frac{1}{2^i}\frac{|x_i-y_i|}{1+|x_i-y_i|}\quad(\text{the factor }\frac{1}{2^i}\text{ is introduced to ensure convergence of the series})
$$

#### Example 6 (Metrics on $L^p$ Spaces)

Let $(X, \Omega, \mu)$ be a measure space, and let $L^p = L/\sim$, where $L = \{f\text{ is a measurable function on }X:||f||_p<\infty\}$, $||f||_p=(\int_X|f|^p\mathrm{d}\mu)^{1/p}$ is the $p$-norm of the function $f$, and $\sim$ is the equivalence relation identifying functions in $L$ that are equal almost everywhere. $L^p[a,b]$ denotes the space of measurable functions on the integration domain $[a,b]$ whose $p$-norm exists. Then the following definition serves as a metric on $L^p[a, b],\ 1\leqslant p\leqslant \infty$:
$$
\rho(f, g) = \left(\int_a^b|f-g|^p\mathrm{d}x\right)^{1/p}
$$

### Definition 1.2 (Convergent Sequences)

Let $(X,\rho)$ be a metric space and $\{x_n\}\subset X$ be a sequence. If $\rho(x_n, x)\to 0,\ (n\to\infty)$, then $\{x_n\}$ is called a convergent sequence converging to $x$, written as $\displaystyle\lim_{n\to\infty}x_n=x$, or simply $x_n\to x,\ (n\to\infty)$.

> 1. Uniqueness of limits: Suppose to the contrary that $x, y$ are two distinct limits. Then $\rho(x, y)\leqslant \rho(x_n, x)+\rho(x_n, y)\to 0\Rightarrow x=y$, a contradiction.
> 2. (Equivalence of metrics) Given $(X,\rho_1)$ and $(X,\rho_2)$, if for every sequence $\{x_n\}\subset X$ we have $\rho_1(x_n, x)\to 0\iff \rho_2(x_n, x)\to 0$, then $\rho_1$ and $\rho_2$ are said to be **equivalent**.
> 3. Open ball: $B(x, r):=\{z\in X:\rho(x, z) < r\}$.
> 4. Let $(X, \rho)$ be a metric space and $A\subset X$. Then $A$ is closed $\iff$ $A$ contains the limit points of all convergent sequences in $A$.

### Definition 1.3 (Closed Sets)

Let $(X, \rho)$ be a metric space and $\{x_n\}\subset X$ be a sequence. If $x_n\to x$ implies $x\in A$, then $A$ is called a closed set in $X$.

### Definition 1.4 (Cauchy Sequences)

Let $(X, \rho)$ be a metric space and $\{x_n\}\subset X$ be a sequence. If $\{x_n\}$ satisfies $\rho(x_n,x_m)\to 0,\ (n,m\to\infty)$, then $\{x_n\}$ is called a Cauchy sequence (fundamental sequence) in $X$.

> A Cauchy sequence is not necessarily convergent; for example, a sequence of rational numbers in $(\mathbb{Q}, |\cdot|)$ converging to an irrational point.
>
> 1. If $\{x_n\}$ is a convergent sequence in $X$, then $\{x_n\}$ is a Cauchy sequence. (Provable via the triangle inequality.)
> 2. If $\{x_n\}$ is a Cauchy sequence and has a convergent subsequence $\{x_{n_k}\}$, then $\{x_n\}$ is convergent and converges to the limit of the subsequence.
> 3. If $\{x_n\}$ is a Cauchy sequence, then $\{x_n\}$ is **bounded** $\iff$ there exist $\gamma_0 > 0, x\in X$ such that $\rho(x, x_n) < \gamma_0$.

### Definition 1.5 (Completeness of a Metric Space)

Let $(X, \rho)$ be a metric space. If every Cauchy sequence in $X$ converges, then $X$ is said to be **complete**.

### Theorem 1.6 (Characterization of Completeness via Nested Closed Sets)

Let $(X,\rho)$ be a metric space. $X$ is complete $\iff$ whenever $\{A_n\}$ is a decreasing sequence of nonempty closed subsets of $X$ satisfying $\displaystyle\lim_{n\to\infty}\text{diam }A_n=0$, the intersection $\displaystyle\bigcap_{n\geqslant 1}A_n$ is a singleton.

> Diameter of a set: $\displaystyle\text{diam }(A):= \sum_{x, y\in A}\rho(x, y)$, and $\text{diam } A = \text{diam }\bar{A}$.

---

**Proof:** ($\Rightarrow$ Construct a sequence from $\{A_n\}$ and apply completeness; $\Leftarrow$ construct a decreasing sequence of closed subsets from $\{x_n\}$.)

"$\Rightarrow$" First we prove $\displaystyle\bigcap_{n\geqslant 1}A_n\neq \varnothing$. Choose $x_n\in A_n$. Since $\displaystyle\lim_{n\to\infty}\text{diam }A =0$, we have $\rho(x_n, x_m)\leqslant \text{diam }A_n\to 0,\ (m > n)$, so $\{x_n\}$ is a Cauchy sequence. Since $X$ is complete, $\exists x\in X$ such that $x_n\to x$. Moreover, because each $A_n$ is closed, $\displaystyle x\in A_n,\ (n\in\mathbb{N})\Rightarrow x\in\bigcap_{n\geq 1}A_n$.

Next we show that $\displaystyle\bigcap_{n\geqslant 1}A_n$ contains only one element. Suppose $\displaystyle x_1, x_2\in\bigcap_{n\geqslant 1}A_n$. Since
$$
\rho(x_1, x_2)\leqslant \text{diam }A_n\to 0,\ (n\to\infty)
$$
we have $\rho(x_1,x_2)=0\Rightarrow x_1=x_2$.

"$\Leftarrow$" Let $\{x_n\}$ be a Cauchy sequence in $X$. Set $A_1=\overline{\{x_1,x_2,\cdots\}}, A_2=\overline{\{x_2,\cdots\}},\cdots,A_n=\overline{\{x_n,x_{n+1}\cdots\}}$. Then $\{A_n\}$ is a decreasing sequence of closed subsets and
$$
\lim_{n\to\infty}\text{diam }A_n=\lim_{n\to\infty}\text{diam }\{x_n,x_{n+1},\cdots\}=0,
$$
so $\exists x\in X$ such that $\displaystyle\bigcap_{n\geqslant 1} A_n=\{x\}$. Since $\rho(x_n, x)\leqslant \text{diam }A_n\to 0,\ (n\to\infty)$, we obtain $x_n\to x$.

## Sets of the Second Category

### Definition 1.7 (Dense Sets)

Let $(X, \rho)$ be a metric space and $E\subset X$. If for $x\in X$ and $\forall \varepsilon > 0$, $\exists z\in E$ such that $\rho(z, x) < \varepsilon$, then $E$ is called a **dense set** in $X$.

### Definition 1.8 (Nowhere Dense Sets)

Let $(X, \rho)$ be a metric space and $E\subset X$. If $\bar{E}$ has no interior points, then $E$ is called a **nowhere dense set** in $X$.

$\iff$ $E$ is not dense in any nonempty open set (open ball) in $X$; then $E$ is called a nowhere dense set.

$\iff$ $\forall \overline{B(x, r)}=\{z\in X:\rho(z, x)\leqslant r\}$, there exists an open ball $B(x', r')\subset B(x, r)$ such that $\overline{B(x', r')}\cap \bar{E}=\varnothing$.

---

The proof uses the arbitrariness of open sets; the third equivalence is proved using the fact that $B(x, r) - \bar{E}\neq \varnothing$ and is an open set.

### Definition 1.9 (Sets of the First and Second Category)

Let $(X, \rho)$ be a metric space and $A\subset X$. If $\displaystyle A = \bigcup_{n\geq 1}E_n$ (where each $E_n$ is nowhere dense), then $A$ is called a **set of the first category** in $X$. A set that is not of the first category is a **set of the second category**.

### Definition 1.10 (Equivalence of Second Category and Completeness)

A complete metric space is a set of the second category.

---

**Proof**: (By contradiction: construct a nested sequence of closed subsets using the third equivalent condition for nowhere dense sets, and apply **Theorem 1.6**.) Without loss of generality, let $(x, \rho)$ be a complete metric space.

Suppose $X$ is of the first category; then there exists a sequence of nowhere dense sets $E_n\subset X$ such that $\displaystyle X=\bigcup_{n\geq 1}E_n$. Take any open ball $B(x_0, r_0)\subset X$. Since $E_1$ is nowhere dense, $\exists B(x_1, r_1)\subset B(x_0, r_0),\ (r_1 < 1)$ such that $\overline{B(x_1,r_1)}\cap\bar{E}_1=\varnothing$. Since $E_2$ is nowhere dense, for $B(x_1, r_1)$ we have $\exists B(x_2,r_2)\subset B(x_1,r_1),\ (r_2 < \frac{1}{2})$ such that $\overline{B(x_2, r_2)}\cap\bar{E}_2 = \varnothing$, and hence $\displaystyle \overline{B(x_2, r_2)} \cap\bigcup_{i=1}^2\bar{E}_i =\varnothing$.

Proceeding inductively, $\exists B(x_n, r_n)\subset B(x_{n-1}, r_{n-1}),\ (r_n < \frac{1}{n})$ such that $\displaystyle \overline{B(x_n, r_n)}\cap\bigcup_{i=1}^n\bar{E}_i=\varnothing,\ (n\in\mathbb{N})$ and
$$
\overline{B(x_1, r_1)}\supset\overline{B(x_{2}, r_{2})}\supset\cdots\supset\overline{B(x_n, r_n)}
$$
Then $\text{diam }\overline{B(x_n, r_n)} =\text{diam }B(x_n, r_n)\to 0$. Since $X$ is complete, $\exists x\in X$ such that $\displaystyle \bigcap_{n\geqslant 1}\overline{B(x_n, r_n)}=\{x\}$, so $x\in\overline{B(x_n, r_n)},\ (n\in\mathbb{N})$. Hence $x\notin E_n,\ (n\in\mathbb{N})$, which contradicts $\displaystyle x\in\bigcup_{n\geqslant 1}E_n$.
