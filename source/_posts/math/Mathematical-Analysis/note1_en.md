---
title: Multivariable Riemann Integral, Darboux Integral, and Lebesgue Outer Measure
hide: true
lang: en
math: true
abbrlink: 57273-en
date: 2021-09-17 19:36:23
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Integration
 - Measure
---

In the first week of Mathematical Analysis, we covered the definition of the **multivariable** Riemann integral, proved its equivalence to the Darboux integral, and defined Lebesgue outer measure along with some of its basic properties.

The overall idea behind defining the multivariable Riemann integral is similar to the single-variable case: we define a partition in multidimensional space, form the Riemann sum, and require that when the partition is sufficiently fine, the Riemann sum approaches a constant $I$, which is then the Riemann integral of $f$ over $Q$.

Let us first introduce some prerequisite definitions:

## Preliminaries

**Closed box**: $\displaystyle Q=\prod_{i=1}^n[a_i,b_i],\  -\infty < a_i < b_i < +\infty$.

**Diameter**: $\text{diam}Q = \sqrt{\sum_i(b_i-a_i)^2}$.

**"Volume"** (called volume in 3D and area in 2D): $V(Q)=\prod_i\mid b_i-a_i\mid$.

**Partition**:
- First, define a partition of the $i$-th interval $[a_i,b_i]$: $a_i=c_i^0 < c_i^1 < \cdots < c_i^{N_i} = b_i$, $(1\leqslant i\leqslant n)$
- Partition of the $n$-dimensional box $Q$: $\displaystyle\pi = \{\prod_{i=1}^n[c_i^{j_i-1}, c_i^{j_i}]:1\leqslant j_i\leqslant N_i, 1\leqslant i\leqslant n\}$

**Mesh (norm) of a partition**: $\Delta\pi=\max\limits_{q\in\pi}\text{diam}(q)$

**Refinement of a partition**: For two partitions $\pi_1, \pi_2$ of $Q$, if $\forall q\in\pi_2, \exists p\in\pi_1$ such that $q\subset p$, then $\pi_2$ is called a refinement of $\pi_1$, denoted $\pi_2\geqslant \pi_1$.

**Center of a box**: If $\displaystyle q=\prod_{i}[a_i,b_i]$, then the center of $q$ is $c_q=\left(\frac{a_i+b_i}{2}\right)^n_{i=1}$

**Scaling about the center**: Let $r > 0$; scaling $q$ by a factor of $r$ about its center $c$ gives: $rq:=\{r(x-c)+c:x\in q\}$

## Multivariable Riemann Integral

### Definition 1 (Riemann Integral on a Closed Box)

Let $Q\subset \mathbb R^n$ be a closed box, $f:Q\rightarrow \mathbb{R}$, and let $\pi$ be a partition of $Q$. Consider the sum:
$$
S=\sum_{q\in\pi}f(\xi_q)V(q)
$$
where $\xi_q\in q$ (chosen arbitrarily). $S$ is called the Riemann sum of $f$ corresponding to $\pi$.

Let $I\in\mathbb R$. If $\forall \varepsilon > 0, \exists \delta > 0$ such that whenever $\Delta\pi\leqslant \delta$, we have $\mid S-I\mid \leqslant \varepsilon$,

then $\lim\limits_{\Delta\pi\rightarrow 0} S$ is said to exist, written $\lim\limits_{\Delta\pi\rightarrow 0}S=I$.

If $\lim\limits_{\Delta\pi\rightarrow 0}S$ exists, we say $f$ is Riemann integrable and write $\int_Q f(x)\,dx = \lim\limits_{\Delta\pi\rightarrow 0}S$, or simply $\int_Q f$.

**Note**: Strictly speaking, $x$ here should be an $n$-dimensional vector $\vec{x}$, but since the instructor omitted the arrow (out of laziness, lol), it is treated as a vector by convention; throughout the rest of these notes, $x$ generally denotes an $n$-dimensional vector.

It is easy to see that the Riemann integral of a constant function $f(x)=C$ over $Q$ is $\int_Q f=C\cdot V(Q)$; in particular, setting $C=1$ yields the "volume" $V(Q)$ of $Q$.

### Proposition 2 (Integrability Implies Boundedness)

If $f$ is Riemann integrable, then $f$ is bounded.

**Idea**: Take an arbitrary partition $\pi$. Any vector in $Q$ must belong to some closed box in $\pi$; isolate that term and construct an inequality using the definition of Riemann integrability. A brief proof follows.

**Proof**:

By Riemann integrability, $\displaystyle \left|\sum_{q\in\pi}f(\xi_q)V(q)-I\right|\leqslant 1$.

For $\forall x\in Q$, $\exists p\in\pi$ such that $x\in p$. Letting $c_q$ be the center of $q$, we have:

$$
\begin{aligned}
&\left|f(x)V(p)+\sum_{q\in\pi,q\neq p}f(c_q)V(q)-I\right|\leqslant 1\\
\Rightarrow&|f(x)|\cdot V(p)\leqslant \sum_{q\in\pi}|f(c_q)|V(q)+|I|+1,\ \text{let } m=\min\limits_{q\in\pi}V(q)\\
\Rightarrow&|f(x)|\leqslant \left(\sum_{q\in\pi}|f(c_q)|V(q)+|I|+1\right)/m
\end{aligned}
$$

The right-hand side is completely independent of $x$ on the left, so $f$ is bounded on $Q$.

(Introducing the center points $c_q$ ensures that the right-hand side is a constant depending only on $\pi$.)

**QED**

## Multivariable Darboux Integral

Let $f:Q\rightarrow \mathbb{R}$ be bounded and $A\subset Q$. We first introduce three definitions:

- $m_A=\inf\limits_{a\in A}f(a)=\inf\limits_A f$
- $M_A=\sup\limits_{a\in A}f(a)=\sup\limits_A f$
- $w_A=M_A-m_A$, the **oscillation** of $f$ on $A$

### Definition 3 (Upper and Lower Darboux Sums)

Let $\pi$ be a partition of $Q$. Then:

- Lower Darboux sum: $\underline{S}(\pi) = \sum\limits_{q\in\pi}m_qV(q)$
- Upper Darboux sum: $\overline{S}(\pi) = \sum\limits_{q\in\pi}M_qV(q)$

### Proposition 4 (Inequalities for Darboux Sums)

1. Let $\pi_1,\pi_2$ be two partitions of $Q$ satisfying $\pi_2\geqslant \pi_1$. Then $\overline{S}(\pi_2)\leqslant \overline{S}(\pi_1)$ and $\underline{S}(\pi_2)\geqslant \underline{S}(\pi_1)$.

**Idea**: By the definition of refinement, group together all $q$ belonging to the same $p$, and then apply the definition of $m_A$ (and $M_A$).

2. For any two partitions $\pi_1,\pi_2$ of $Q$, we have $\underline{S}(\pi_1)\leqslant\overline{S}(\pi_2)$.

**Idea**: Introduce a common refinement $\pi$ satisfying $\pi\geqslant \pi_1$ and $\pi\geqslant\pi_2$, and then apply the inequalities proved above.

### Definition 5 (Upper and Lower Darboux Integrals)

Over all partitions $\pi$ of $Q$:

- Lower Darboux integral: $\underline{\int}_Q f = \sup\limits_\pi \underline{S}(\pi) = \sup\limits_\pi\left(\sum\limits_{q\in\pi}\left(\inf\limits_qf\right)V(q)\right)$

- Upper Darboux integral: $\overline{\int}_Q f = \inf\limits_\pi \overline{S}(\pi) = \inf\limits_\pi\left(\sum\limits_{q\in\pi}\left(\sup\limits_qf\right)V(q)\right)$

We have: $\underline{\int}_Qf\leqslant\overline{\int}_Qf$.

### Definition 6 (Darboux Integrability)

If $\underline{\int}_Qf = \overline{\int}_Qf$, then $f$ is said to be Darboux integrable, and $\underline{\int}_Qf$ is called the Darboux integral of $f$.

### Theorem 7 (Riemann Integrable $\iff$ Darboux Integrable)

Let $Q\subset \mathbb{R}^n$ be a closed box and $f:Q\rightarrow \mathbb{R}$ be bounded. Then the following statements are equivalent:

1. $f$ is Riemann integrable.

2. $f$ is Darboux integrable.

3. $\forall \varepsilon > 0$, there exists a partition $\pi$ of $Q$ such that $\sum\limits_{q\in\pi}w_qV(q)\leqslant\varepsilon$.

4. $\forall \varepsilon > 0, \exists \delta > 0$ such that for every partition $\pi$ of $Q$ satisfying $\Delta\pi \leqslant \delta$, we have $\sum\limits_{q\in\pi}w_qV(q)\leqslant \varepsilon$.

**Idea**: Consider the four implications separately:

$(1)\Rightarrow (2):$ Write out the $\varepsilon$-definition of Riemann integrability, and bound the upper and lower Darboux sums within $\varepsilon$.

$(2)\Rightarrow (3):$ From the definitions of upper and lower Darboux integrals, pick two partitions via the $\varepsilon$-characterization, take a common refinement finer than both, and trap the difference within $\varepsilon$.

$(4)\Rightarrow (1):$ Essentially the same as the definition of the Riemann integral: bound Riemann sums between the upper and lower Darboux sums to prove that the Riemann sums converge.

$(3)\Rightarrow (4):$ This proof is the most involved and requires two lemmas first:

**Lemma 1**: Let $K\subset \mathbb{R}^n$ be a nonempty compact set and $\Omega \subsetneqq \mathbb{R}^n$ be an open set with $K\subset \Omega$. Then:
$$
\text{dist}(K, \partial \Omega):=\inf\limits_{x\in K, y\in\partial\Omega} |x-y| > 0
$$
**Idea**: Apply the **Heine–Borel finite covering theorem** to the compact set $K$. The finite covering theorem reduces a compact set (possibly containing infinitely many points) to a finite cover of small open balls around points; taking a ball of radius $r_i$ contained in $\Omega$ at each point gives:
$$\text{dist}(K, \partial \Omega) > \min\limits_{i}(r_i) > 0$$

**Lemma 2**: Let $P_i, (1\leqslant i\leqslant m)$ be closed boxes and $Q_j, (1\leqslant j\leqslant l)$ be closed boxes whose interiors $Q_j^{\circ}$ are pairwise disjoint. If
$$\bigcup_{j}Q_j\subset\bigcup_{i}P_i$$
then
$$\sum_iV(P_i)\geqslant \sum_jV(Q_j)$$

**Idea**: If $\bigcup\limits_{j}Q_j=\bigcup\limits_{i}P_i$, then $\{Q_j\}$ forms a partition of $\bigcup\limits_{i}P_i$; if $\bigcup_{j}Q_j\subsetneqq\bigcup_{i}P_i$, we can find a region not contained in the $Q_j$'s but contained in the $P_i$'s that contains an open set of nonzero "volume."

**Rough idea of the main proof**: Take an arbitrary partition satisfying condition $3$, shrink each sub-box by a factor of $(1-\varepsilon)$ about its center, and verify that every partition with $\Delta\pi\leqslant \min\limits_p \text{dist}((1-\varepsilon)p, \partial p)/2$ satisfies condition $4$.

$(3)\Rightarrow (4)$ **Proof**: Let $0 < \varepsilon < 1$. There exists a partition $\alpha$ of $Q$ such that $\sum\limits_{p\in\alpha}w_pV(p)\leqslant\varepsilon$.

For $p\in\alpha$, write $\hat{p} = (1- \varepsilon) p$ (meaning $p$ scaled about its center by $(1-\varepsilon)$; see [Preliminaries](./#preliminaries) for the exact definition).

Then $\hat{p}\subset p^\circ$, so by **Lemma 1**, $\text{dist}(\hat{p}, \partial p) > 0$.

Set $\delta = \min\limits_{p\in\alpha} \text{dist}(\hat{p}, \partial p) / 2$. (Now we verify the condition.)

Let $\pi$ satisfy $\Delta\pi\leqslant \delta$. It suffices to show $\sum\limits_{q\in\pi} w_qV(q)\leqslant C\cdot \varepsilon$. We split the boxes in $\pi$ into two groups: $\pi_1$, consisting of boxes intersecting some $\hat{p}$, and $\pi_2$, consisting of boxes disjoint from all $\hat{p}$. (Splitting $\pi$ this way is very useful, as we only need to bound $\pi_1$ and $\pi_2$ separately by multiples of $\varepsilon$.)

- $\pi_1 = \{q\in\pi:\exists p_0\in \alpha, q\cap\hat{p_0}\neq \varnothing\}$

- $\pi_2 = \{q\in\pi:\forall p\in\alpha, q\cap\hat{p} = \varnothing\}$

![The red regions represent elements of the partitions π1 and π2](https://img12.360buyimg.com/ddimg/jfs/t1/206738/21/5806/40089/616b9bbbE2f00521e/f5a59542f3a4501e.png)

Then $\pi = \pi_1+\pi_2$, so $\displaystyle \sum_{q\in\pi}w_qV(q)=\sum_{q\in\pi_1}w_qV(q)+\sum_{q\in\pi_2}w_qV(q)$.

We handle the two parts separately:

For $\pi_1$: First show that every element in $\pi_1$ is contained inside some $p$ (because the bound on $\Delta\pi$ is tight enough).

Let $q\in\pi_1$; then $\exists p\in\alpha$ such that $\hat{p}\cap q\neq \varnothing$. Since $\text{dist}(\hat{p}, \partial p)\geqslant 2\delta$ and $\text{diam } q\leqslant \delta$, it follows that $q\subset p$.

Subdivide $\pi_1$ further by setting $\pi_{1, p} = \{q\in\pi_1: q\subset p\}$ for $p\in\alpha$.

When $p_1\neq p_2$, $\pi_{1,p_1}\cap\pi_{1,p_2} = \varnothing$, so $\pi_1=\sum\limits_{p\in\alpha}\pi_{1, p}$ (where $\sum$ denotes disjoint union of sets).

Therefore (using **Lemma 2** at the second inequality):
$$
\sum_{q\in\pi_1}w_qV(q)=\sum_{p\in\alpha}\sum_{q\in{\pi_{1, p}}} w_qV(q)\leqslant \sum_{p\in\alpha}w_p\sum_{q\in\pi_{1,p}}V(q)\leqslant \sum_{p\in\alpha}w_pV(p)\leqslant \varepsilon
$$
Next, we bound the $\pi_2$ part:

Since $f$ is bounded, let $|f|\leqslant M$ ($M$ is an upper bound for $|f|$). Then $\displaystyle \sum_{q\in\pi_2}w_qV(q)\leqslant 2M\sum_{q\in\pi_2}V(q)$.

Since $\displaystyle V(Q) = \sum_{q\in\pi_1} V(q) +\sum_{q\in\pi_2} V(q)$ and $\bigcup_{p\in\alpha} \hat{p}\subset\bigcup_{q\in\pi_1}q$,

we have $\displaystyle \sum_{q\in\pi_1}V(q)\geqslant \sum_{p\in\alpha}V(\hat{p}) = (1-\varepsilon)^n\cdot V(Q)$,

and hence (using [**Bernoulli's inequality**](https://mathworld.wolfram.com/BernoulliInequality.html) at the second inequality):
$$
\sum_{q\in\pi_2}w_qV(q)\leqslant 2M(1-(1-\varepsilon)^n)V(Q)\leqslant 2MnV(Q)\varepsilon\leqslant C\cdot \varepsilon
$$

Combining both parts gives $\sum\limits_{q\in\pi}w_qV(q)\leqslant (C+1)\varepsilon$.

**QED**

**Reflection:** Condition $(3)$ looks much weaker than condition $(4)$ since it only asks for a single partition, yet the proof shows they are in fact equivalent. This means that from a single partition in $(3)$, one can determine the $\delta$ required in $(4)$ and keep every partition $\pi$ in $(4)$ neatly controlled by that single partition from $(3)$.

## Lebesgue Outer Measure

Define an **open box**: $\displaystyle Q=\prod_{i=1}^n(a_i, b_i)$, with "volume" $\displaystyle V(Q)=\prod\limits_{i=1}^n(b_i-a_i)$.

### Definition 8 (Lebesgue Outer Measure)

Let $A\subset \mathbb{R}^n$. Define
$$
m^*(A) = \inf\left\{\sum_{j\in J} V(Q_j): J\text{ is countable}, Q_j\text{ is an open box}, A\subset\bigcup_{j\in J} Q_j\right\}
$$
as the $n$-dimensional Lebesgue outer measure of $A$ (covering $A$ with collections of open boxes and taking the infimum of their total "volume").

### Definition 9 (Lebesgue Null Set)

If $A\subset\mathbb{R}^n$ and $m^*(A)=0$, then $A$ is called a Lebesgue null set (or set of Lebesgue measure zero).

### Properties

1. $m^*(\varnothing) = 0,\ 0\leqslant m^*(A)\leqslant +\infty$

2. If $A, A_k\subset \mathbb{R}^n$ and $A\subset\bigcup\limits_{k=1}^\infty A_k$, then $m^*(A)\leqslant \sum\limits_km^*(A_k)$

3. If $A\subset B\subset \mathbb{R}^n$, then $m^*(A)\leqslant m^*(B)$

4. If $A_k\subset\mathbb{R}^n$, then $m^*(\bigcup\limits_{k=1}^\infty A_k)\leqslant \sum\limits_{k=1}^\infty m^*(A_k)$

5. Let $A\subset \mathbb{R}^n$ and $b\in \mathbb{R}^n$. Writing $A+b:=\{x+b:x\in A\}$, we have $m^*(A+b)=m^*(A)$

6. Let $A\subset \mathbb{R}^n$ and $r>0$. Writing $rA:=\{rx:x\in A\}$, we have $m^*(rA)=r^nm^*(A)$

7. If $Q\subset \mathbb{R}^n$ is an open box, then $m^*(Q) = V(Q) = m^*(\overline{Q})$

### Examples

**Example 1**: $m^*(\{a\}) = 0$.

**Example 2**: $m^*(\{a_1,a_2,\ldots\})\leqslant \sum\limits_i m^*(\{a_i\}) = 0$. (There may be infinitely many $a_i$, as long as the set is **countable**.)

### Proposition 10 (Graph of a Lower-Dimensional Function Has Measure Zero)

Let $K\subset \mathbb{R}^{n-1}$ be a compact set and $f\in C(K)$ ($C(K)$ is the set of continuous functions on $K$).
Let $F=\text{graph } f=\{(x, f(x)):x\in K\}$. Then $m^*(F) = 0$.

**Idea**: Since $K$ is compact and $f$ is continuous on $K$, $f$ is uniformly continuous on $K$.
Thus whenever $|x_1-x_2|\leqslant \delta$, we have $|f(x_1)-f(x_2)|\leqslant \varepsilon$. Take a partition $\pi$ of a closed box containing $K$ such that $\text{diam }q\leqslant \delta$ for all $q\in\pi$, so $w_q\leqslant \varepsilon$. Letting $f(q)\subset I_q$, we can cover $F$ with sets of the form $q\times I_q$. Since $m^*(I_q)\leqslant \varepsilon$, $m^*(F)$ can also be bounded by an arbitrary multiple of $\varepsilon$.

**Corollary**: If $Q\subset \mathbb{R}^n$ is a closed box, then $m^*(\partial Q) = 0$.

### Theorem 11 (Discontinuities Form a Lebesgue Null Set $\iff$ Riemann Integrable)

Let $Q\subset \mathbb{R}^n$ be a closed box and $f:Q\rightarrow \mathbb{R}$ be bounded. Define $D(f) = \{x\in Q:f\text{ is discontinuous at } x\}$. Then $f$ is Riemann integrable $\iff$ $m^*(D(f)) = 0$.

The proof is analogous to the one-dimensional case.

**Corollary**: If $f\in C(Q)$, then $f$ is Riemann integrable.
