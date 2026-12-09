---
title: Cyclic Groups
hide: true
lang: en
math: true
abbrlink: 38632-en
date: 2021-09-22 16:06:04
index_img:
banner_img:
category:
 - Math
 - Modern Algebra
tags:
 - Group
---

## Definition 1 (Cyclic Groups)

> Definition 1: Let $G$ be a group whose operation is written multiplicatively as $\cdot$. If $\exists a\in G, \forall g\in G, \exists n\in\mathbb{Z}_{>0}, \text{ such that } g = a^n$,
then $G$ is called a **cyclic group**, $a$ is called a **generator** of $G$, and we write $G=\langle a\rangle$.

Cyclic groups fall into two categories: **infinite cyclic groups** and **finite cyclic groups**. For example, $(\mathbb Z_m, +)$ is a cyclic group of order $m$, and $(\mathbb Z_m^*,+)$ is a cyclic group of order $\varphi(m)$.

**Every cyclic group is an $\text{Abelian}$ group**, though the converse does not necessarily hold.

## Definition 2 (Order)

> Definition 2: Let $G$ be a group. For any $a\in G$, the order of $a$ is defined as $|a|:=\min\{n\in\mathbb Z_{> 0}: a^n=e\}$.
In particular, if $|a| = +\infty$, then $a$ is called an element of infinite order.

It is easy to see that if $G$ is a finite cyclic group, then for every $a\in G$, we have $|a|\leqslant |G|$ (by contradiction).

To form a cycle, the last element must be the identity element, so the number of nodes on this topological cycle is necessarily $|a|$.

## Proposition 3 (Group $\Rightarrow$ Cyclic Group)

> Proposition 3: A finite group $G$ is cyclic $\iff$ $\exits a\in G$ such that $|a| = |G|$.

**Idea:**

$\Rightarrow$: Follows from the definition of order.

$\Leftarrow$: There are $n$ distinct elements belonging to $G$, and $|G| = n$.

## Proposition 4 (Powers by Multiples of the Order)

> Proposition 4: Suppose $|a| = n$. Then for $m\in \mathbb{Z}_{>0}$, we have
$$
a^m=e\iff n|m
$$

**Idea:** Perform Euclidean division of $m$ by $n$: $m=qn+r, (0\leqslant r < n)$, and show that $r=0$.

## Proposition 5 (Order of $a^k$)

> Proposition 5: Suppose $|a| = n$. Then for all $k\in \mathbb Z_{>0}$, we have

$$
|a^k| = \frac{n}{(n, k)}
$$

**Idea:** Let $|a^k| = s$. Using **Proposition 4**, view $e=(a^k)^s$ from the divisibility of the order of $a$, and view $(a^k)^{\frac{n}{(n,k)}}$ from the divisibility of the order of $a^k$. This yields mutual divisibility, so the two quantities are equal.

## Proposition 6 (Multiplication of Orders)

> Proposition 6: In a group $G$, if $ab=ba$ (which holds automatically in an Abelian group), $|a|=n, |b|=m$, and $(n, m) = 1$, then $|ab| = nm$.

**Idea:** Using **Proposition 4**, prove mutual divisibility just as in **Proposition 5**. Let $|a^k|=s$; then $s|nm$ (by direct verification). Analyzing $e=(ab)^{sn}=b^{sn}$ and using $(n,m)=1$, we get $m|sn\Rightarrow m|s$. Similarly $n|s$, hence $nm|s$.

## Proposition 7 (The Maximum Order Is a Multiple of All Other Orders)

> Proposition 7: Let $G$ be a finite Abelian group. Then $\exists a\in G$ such that $\forall g\in G, |a| = k|g|, (k\in \mathbb{Z}_{>0})$.
(It is easy to see that the order $|a|$ must be the maximum order in $G$.)

**Idea:** Using **Proposition 4** and **Proposition 5**, let $|a|=n$ be the maximum order, and suppose for contradiction that $\exists b\in G, |b|=m$ with $m\nmid n$.

**Key step:** Then there exists a prime $p$ such that $p^k | m$ and $p^k\nmid n$. Let $s$ be the largest non-negative integer such that $p^s | n$; hence $p^s < p^k$ and $s < k$.

Write $n = p^sr$ and $m = p^kl$, with $(r, p) = 1$. Next, construct an element $a^{p^s}b^l$ whose order is strictly larger than that of $a$.

By **Proposition 5**, $|a^{p^s}|=r$ and $|b^l|=p^k$.

Since $(r,p^k)=1$, **Proposition 6** gives $|a^{p^s}b^l| = p^kr>p^sr=n=|a|$, contradicting the maximality of $|a|$.

## Theorem 8 (Equivalent Condition for an Abelian Group to Be Cyclic)

> Theorem 8: Let $G$ be a finite Abelian group. If for all $m\in\mathbb Z_{>0}$, the equation $x^m=e$ has at most $m$ solutions in $G$, then $G$ is a cyclic group.

**Idea:** Show that $|G|$ is the maximum order in $G$. Let the maximum order be $n$. By **Proposition 7**, every element in $G$ is a solution to $x^n=e$, so by assumption $|G|\leqslant n$. On the other hand, since there is an element of order $n$, we also have $|G|\geqslant n$, completing the proof.

**Remark:** The number of solutions to $x^m=e$ can exceed $m$ only when $m < |G|$, and when $m=|G|$, there are necessarily $m$ solutions ([see the proof here](/posts/54884-en/)).

## Theorem 9 (Cyclic Groups in Finite Fields)

> Theorem 9: Let $F$ be a finite field, and denote $F^*:=\{x\in F:x\neq 0\}$. Then $(F^*,\cdot)$ is a cyclic group.

**Idea:** First prove that it is an Abelian group; then, since $x^m-e$ has at most $m$ roots in $m$ (not sure how to prove this—Fundamental Theorem of Algebra?), the result follows directly from **Theorem 8**.

## Corollary 10 (Residue Classes with Primitive Roots Form Cyclic Groups)

> Corollary 10: If $m$ is one of $2, 4, p^r, 2p^r (p\text{ is an odd prime})$, then $(\mathbb Z_m,\cdot)$ is a cyclic group.

See the "Primitive Root Theorem"—a primitive root is simply a generator.
