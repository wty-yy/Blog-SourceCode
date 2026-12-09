---
title: Modern Algebra Exercises & Reflections
hide: true
lang: en
math: true
abbrlink: 25019-en
date: 2021-11-15 22:03:14
index_img:
banner_img:
category:
 - Math
 - Modern Algebra
tags:
 - Mistake Notebook
---

## Group Actions on Sets and the Orbit–Stabilizer Theorem

Topics to master:

1. Finding the **center**, **automorphism group**, and **conjugacy classes** of a group $G$.

### Finding the Center

Solve directly from the definition of the center:

$$
\begin{aligned}
Z(G) =&\ \{x\in G: \forall y\in G, xy = yx\}\text{ (commutes with all elements)}\\
= &\ \{x\in G: \forall y\in G, xyx^{-1} = y\}\\
\iff& \text{the fixed-point set } G_0 \text{ of } G \text{ under conjugation.}
\end{aligned}
$$

#### Example 1 (Finding the Center of Sn)

> Find the center of $S_n$, where $n\geqslant 3$.

**Solution:** For any $\sigma\in S_n$ with $\sigma\neq (1)$, decompose $\sigma$ into a product of disjoint cycles:

$$
\sigma = (a_1a_2\cdots a_{l_1})(b_1b_2\cdots b_{l_2})\cdots(p_1p_2\cdots p_{l_k})
$$

where $l_1 \geqslant l_2\geqslant \cdots\geqslant l_k$ and $l_1+l_2+\cdots +l_k = n$. The ordered tuple $(l_1,l_2,\cdots,l_k)$ is called a **partition** of $n$, as well as the **cycle type** of $\sigma$.

Consider two cases:

1. If $l_1\geqslant 3$, let $\tau = (a_1a_2)$; then

$$
\tau\sigma\tau^{-1} = (a_1a_3\cdots a_{l_1}a_2)(b_1b_2\cdots b_{l_2})\cdots(p_1p_2\cdots p_{l_k})\neq \sigma
$$

2. If $l_1 = 2$, then $\sigma = (a_1a_2)$; let $\tau = (a_1b_1)$, then

$$
\tau\sigma\tau^{-1} = (b_1a_2)\neq \sigma
$$

In summary, $\sigma\equiv (1)$, so $Z(S_n) = \{(1)\}$.

#### Example 2 (Finding the Center of Dn)

> Find the centers of $D_{2m-1}$ and $D_{2m}$, where $m\geqslant 2$.

**Solution:** Since $D_n = \{\sigma, \tau: \sigma^n = \tau^2 = \text{Id}\text{ and } \tau\sigma\tau = \sigma^{-1}\}\quad (n\geqslant 3)$, we have

$$
\begin{aligned}
&\tau\sigma^{m}\tau = \sigma^{-m}\\
\Rightarrow\  &\tau\sigma^{m} = \sigma^{n-m}\tau
\end{aligned}
$$

This tells us the relation required when commuting $\sigma$ and $\tau$. Therefore, for any symmetry transformation $\tau\in D_n$, we have

$$
\sigma\tau\sigma^{-1} = \sigma\sigma^{n+1}\tau = \sigma^{2}\tau\neq \tau
$$

Hence the symmetry transformation $\tau\notin Z(S_n)$. For $\sigma^m\in D_n$ with $m\in[1,n]$, we only need to consider conjugation by $\tau$:

$$
\tau\sigma^m\tau^{-1} = \sigma^{-m} = \sigma^{m}
$$

Then $-m\equiv m\pmod n\Rightarrow 2m\equiv 0\pmod n$, so $m = \dfrac{n}{2}$ (when $n$ is even).

In summary, $D_{2m-1} = \{\text{Id}\}$ and $D_{2m} = \{\text{Id}, \sigma^m\}$.

### Finding the Automorphism Group

That is, finding all automorphisms of a group $G$. The method summarized from the textbook is as follows:

1. If $G$ is too large to define operations element by element, first find a generating set of $G$; it then suffices to specify how the generators are mapped.

2. Automorphisms map elements of the same order to elements of the same order (permutations), so classify the generators by order and consider permutations among elements of the same order.

Thus, finding automorphisms ultimately reduces to finding a permutation group. Try practicing this method with the examples below.

## Cayley's Theorem (The Essence of Groups)

**Cayley's Theorem:** Every group is isomorphic to a transformation group on some set.

**Corollary:** Every finite group is isomorphic to a permutation group.

**Idea:** Construct the **left translation** action $G\curvearrowright G$. It is easy to prove that the corresponding group homomorphism $\psi:G\rightarrow S_G$ is **faithful**, and by the Fundamental Theorem of Group Homomorphisms, $G\cong \text{Im }\psi$.

**Remark:** $Cayley$'s theorem shows that every finite group is essentially a permutation group, so problems about groups can be converted into problems about permutation groups and solved using their properties.

### Lemma (Existence of a Subgroup of Index 2)

> Prove: If a permutation group $G$ contains an odd permutation, then $G$ must have a subgroup of index $2$.

**Idea:** Since $G$ contains an odd permutation, it must also contain even permutations. Construct the following group homomorphism $\sigma$:

$$
\begin{aligned}
\sigma:\ G&\rightarrow U_2\\
g&\mapsto \sigma(g)=\begin{cases}
1&g\text{ is an even permutation}\\
-1&g\text{ is an odd permutation}
\end{cases}
\end{aligned}
$$

where $U_2$ is the **group of $2$nd roots of unity** (Unit root) formed by $\{-1,1\}$ under complex multiplication (which can be understood as the left and right points on the unit circle in the complex plane; the elements of $U_n$ are the $n$ equally spaced points on the unit circle).

It is easy to verify that $\sigma$ is a surjective homomorphism, so $[G:\text{Ker }\sigma] = |\text{Im }\sigma| = 2$. Hence $\text{Ker }\sigma$ is a subgroup of index $2$ in $G$, and it is easy to see that $\text{Ker }\sigma$ consists of all even permutations in $G$.

---

The two examples below illustrate the application of the left translation action and this lemma.

### Example 1

> Let $G$ be a group of order $2k$, where $k$ is odd. Prove that $G$ must have a subgroup of index $2$.

**Idea:** Construct the left translation action $G\curvearrowright G$, so $|\text{Im }\psi| = |G| = 2k$. Then there must exist $\psi(g)$ of order $2$ with no fixed points (by contradiction), namely

$$
\psi(g) = (x_1x_2)(x_3x_4)\cdots(x_{2k-1}x_{2k})
$$

Then $\psi(g)$ is an odd permutation, and the result follows from the **Lemma**.

### Example 2

> Prove: If a finite group $G$ has a cyclic $Sylow\ 2\text{-subgroup}$, then $G$ has a subgroup of index $2$.

**Idea:** Let $|G| = 2^l\cdot m$, let $P$ be a cyclic $Sylow\ 2\text{-subgroup}$ of $G$, and set $P = \langle a\rangle$. Construct the left translation action $G\curvearrowright G$; then

$$
\begin{aligned}
\psi(a) = (e,a,a^2\cdots a^{2^l-1})(b_1,b_1a\cdots b_1a^{2^l-1})\cdots(b_m,b_ma\cdots b_ma^{2^l-1})
\end{aligned}
$$

where the $b_i$ belong to distinct cosets in $(G/P)_l$. Thus $\psi(a)$ consists of $m$ disjoint $2^l\text{-cycles}$. Since a $2^l\text{-cycle}$ decomposes into a product of $2^l-1$ transpositions, $\psi(a)$ is a product of $m\cdot (2^l-1)$ transpositions (with both $m$ and $2^l-1$ odd). Therefore, $\psi(a)$ is an odd permutation, and the result follows from the **Lemma**.

## Sylow Theorems

Let $|G| = p^l\cdot m$, where $p$ is prime and $(p,m) = 1$.

**Sylow's First Theorem:** For every $1\leqslant k\leqslant l$, $G$ must have a subgroup of order $p^k$, and a subgroup of order $p^l$ is called a $Sylow\ p\text{-subgroup}$.

**Sylow's Second Theorem:** For every $1\leqslant k\leqslant l$, every subgroup of $G$ of order $p^k$ is contained in some $Sylow\ p\text{-subgroup}$ of $G$, and any two $Sylow\ p\text{-subgroups}$ of $G$ are conjugate.

**Sylow's Third Theorem:** Let $r$ be the number of $Sylow\ p\text{-subgroups}$ of $G$; then $r$ satisfies:
$$r\equiv 1\pmod p\text{ and } r|m$$

### Proving No Simple Group Exists of a Given Order

Problems generally ask to prove that there is no simple group of order $n$, i.e., to show that $G$ must have a nontrivial normal subgroup. Three methods summarized from the textbook:

1. If the $Sylow\ p\text{-subgroup } P$ is unique, then $P\triangleleft G$.

2. Suppose there are $r$ $Sylow\ p\text{-subgroups } P_i$ in total. Construct the conjugation action of $G$ on the set of all $Sylow\ p\text{-subgroups } P_i$ (denote $\Omega =\{P_i:i=1,\cdots,r\}$), and let the corresponding group homomorphism be $\psi:G\rightarrow S_{\Omega}$. By the Fundamental Theorem of Group Homomorphisms, $\dfrac{|G|}{|\text{Ker }\psi|} = |\text{Im }\psi|\biggl ||S_r| = r!$. If $|G| > r!$, then $|\text{Ker }\psi|\geqslant 2$, so $\text{Ker }\psi$ is nontrivial (it is easy to verify $\text{Ker }\psi\neq G$) and $\text{Ker }\psi\triangleleft G$. **Key condition:** $|G| > r!$.

3. If $|G| = pq$, where $p$ is prime and $(p,q) = 1$, take a $Sylow\ p\text{-subgroup } P$; then $P$ must be cyclic. Suppose there are $r$ of them; then $G$ has exactly $r(p-1)$ elements of order $p$. Next, exclude these elements from $G$ and continue analyzing the remaining elements. (Exclusion method)

The **exclusion method** works particularly well when the $Sylow\ p\text{-subgroup}$ has order $p$, for example:

#### Example 1

> Let $p$ and $q$ be distinct primes. Prove that a group of order $p^2q$ must have a normal $Sylow$ subgroup.

**Idea:** Split into $p > q$ and $p < q$. The first case is immediate. For the second case, examine the number of $Sylow\ q\text{-subgroups}$, which can only be $1$ or $p^2$. When it is $p^2$, using the **exclusion method** shows that the number of $Sylow\ p\text{-subgroups}$ is unique.

#### Example 2

> 1. There is no simple group of order $148$. (Method 1)
> 2. There is no simple group of order $36$. (Method 2)
> 3. There is no simple group of order $56$. (Method 3)
> 4. There is no simple group of order $30$. (Method 3)

### Determining Group Types

The general problem is too difficult, so memorize a few basic cases:

1. Order $p^2$: $\mathbb Z_{p^2},\  \mathbb Z_{p}\oplus\mathbb Z_{p}$

2. Order $pq$ ($p,q$ both prime, with $p< q$): $\mathbb Z_{pq},\ P\rtimes H$, where $P$ is a normal subgroup of order $q$ and $H$ is a subgroup of order $p$.

3. Order $2p$: $\mathbb Z_{2p},\ D_{p}$

4. Order $p$: $\mathbb Z_{p}$

5. Order $8$: $\mathbb Z_{8},\ \mathbb Z_{4}\oplus\mathbb Z_{2},\ \mathbb Z_{2}\oplus\mathbb Z_{2}\oplus\mathbb Z_{2},\ D_4,\ Q$, where $Q=\{\pm 1,\pm i,\pm j,\pm k\}$ is the quaternion group.

## Prime Ideals and Maximal Ideals

Prime ideal $P$: $ab\in P\Rightarrow a\in P\text{ or }b\in P$.

Maximal ideal $M$: The **only** ideals in $R$ containing $M$ are $R$ and $M$ itself.

### When the Ring Is a Principal Ideal Domain

> Let $R$ be a principal ideal domain and $P$ be an ideal in $R$. Prove: $P$ is a nonzero prime ideal $\iff$ $P$ is a maximal ideal.
Principal ideal ring: Every ideal in $R$ is a principal ideal generated by a single element.

**Proof:** “$\Leftarrow$”: Obvious.

“$\Rightarrow$”: Let $P$ be a nonzero prime ideal in $R$; then $\exists\ a\in R,\ a\neq 0$ such that $P = (a)$. Suppose there exists an ideal $I$ of $R$ such that $P\subset I$; then $\exists\ b\in R$ such that $I = (b)$. We prove below that $I = R$ or $I = P$.

Since $(a)\subset (b)$, there exists $r\in R$ such that $a = rb\Rightarrow r\in (a)\text{ or } b\in(a)$.

1. If $b\in(a)$, then $(b)\subset (a)$, so $(a) = (b)\Rightarrow I = P$. ($a$ and $b$ are associates.)
2. If $r\in (a)$, then $\exists\ t\in R$ such that $r = ta$, so $a = tab\Rightarrow (tb-1)a = 0$. Since $R$ is an integral domain,
$tb-1=0\text{ or }a=0$, so $tb = 1\in (b)$, hence $(b) = R$, and therefore $I = R$. ($b$ is an invertible element / unit.)

In summary, $P$ is a maximal ideal in $R$.

> This is a property of principal ideal domains.

## Euclidean Domains, Principal Ideal Domains, and Unique Factorization Domains

Their English abbreviations are Euclidean domain (ED), principal ideal domain (PID), and unique factorization domain (UFD), respectively.

### Principal Ideal Domains

Maximal ideal $\iff$ Prime ideal $\iff$ Prime element $\iff$ Irreducible element
