---
title: Subgroups and Lagrange's Theorem
hide: true
lang: en
math: true
abbrlink: 51556-en
date: 2021-10-25 21:17:35
index_img:
banner_img:
category:
 - Math
 - Modern Algebra
tags:
 - Group Theory
---

## Definition 1 (Subgroup)

Let $G$ be a group and $H\subset G$. If $H$ also forms a group under the operation of $G$, then $H$ is called a **subgroup** of $G$, denoted $H < G$.

## Proposition 2 (Subgroup Criterion)

Let $G$ be a group and $H\subset G$. Then

$$
\begin{aligned}
H < G\iff \forall a, b\in H,\ ab^{-1}\in H
\end{aligned}
$$

---

**Idea:** Necessity is obvious. For sufficiency, by the definition of a group, associativity holds automatically. Taking $a=b$ gives $e\in H$, so the identity element exists; taking $a=e$ gives $b^{-1}\in H$, so inverses exist. Thus the claim follows.

## Proposition 3 (Intersection of Subgroups Is a Subgroup)

Let $G$ be a group and $\{H_{\alpha}\}_{\Lambda}$ be a family of subgroups of $G$. Then

$$
\bigcap_{\alpha\in\Lambda}H_{\alpha} < G
$$

---

This follows easily from **Proposition 2**.

## Definition 4 (Left and Right Cosets)

Let $G$ be a group and $H < G$. Then we call:

1. $aH := \{ah: h\in H\}$ the **left coset** with representative $a$.

2. $Ha := \{ha: h\in H\}$ the **right coset** with representative $a$.

## Proposition 5 (Equivalence Relation Induced by a Subgroup)

Let $G$ be a group and $H < G$. Define a binary relation $\sim$ on $G$ by

$$
a\sim b\iff ab^{-1}\in H
$$

Then $\sim$ is an equivalence relation.

---

**Idea:** Verify the defining properties of an equivalence relation one by one: reflexivity, symmetry, and transitivity.

## Proposition 6 (Equivalence Classes Equal Cosets)

Let $G$ be a group and $H < G$, and let $\sim$ be the equivalence relation on $G$ defined in **Proposition 5**. For every $a\in G$, the equivalence class of $a$ under $\sim$ equals the **right coset** with representative $a$, namely:

$$
\bar{a} := \{b\in G: ab^{-1}\in H\} = Ha
$$

---

**Idea:** Prove mutual inclusion:
1. For any $b\in G$ with $ab^{-1}\in H$, there exists $h\in H$ such that $ab^{-1} = h$, so
$$
b = h^{-1}a\Rightarrow b\in Ha\Rightarrow \bar{a}\subset Ha
$$

2. For any $c\in Ha$, there exists $h\in H$ such that $ha = c$, so

$$
ac^{-1} = h^{-1}\Rightarrow c\in \bar{a}\Rightarrow Ha\subset \bar{a}
$$

Hence $\bar{a} = Ha$.

Just as right cosets correspond to an equivalence relation, left cosets have a corresponding one:

$$
\begin{aligned}
a^{-1}b\in H&\iff a\sim b\text{, then } \bar{a} = aH
\end{aligned}
$$

From their forms, the two can be easily distinguished by viewing them as multiplication:
$$
\begin{aligned}
a^{-1}b\in H&\iff b\in aH\\
ab^{-1}\in H&\iff a\in Hb
\end{aligned}
$$

## Proposition 7 (Properties of Cosets)

Let $G$ be a group, $H < G$, and $a, b\in G$. Then

$$
\begin{aligned}
&\text{(1). }aH = bH\iff a^{-1}b\in H\iff aH\subset bH\iff a\in bH\\
&\text{(2). }aH\cap bH\neq\varnothing\iff aH=bH\\
&\text{(3). }|aH| = |Ha| = |H|
\end{aligned}
$$

---

**Idea:** Claims $\text{(1),(2),(3)}$ follow readily from **Proposition 6** together with the properties of cosets and equivalence relations.

## Proposition 8 (Left and Right Quotient Sets Have the Same Cardinality)

Let $(G/H)_l:=\{aH:a\in G\}$ be the quotient set of $G$ with respect to left cosets, and $(G/H)_r:=\{Ha:a\in G\}$ be the quotient set of $G$ with respect to right cosets. Then

$$
|(G/H)_l| = |(G/H)_r|
$$

---

**Idea:** Construct the following map:

$$
\begin{aligned}
\sigma:(G/H)_l&\rightarrow (G/H)_r\\
aH&\mapsto Ha^{-1}
\end{aligned}
$$

and show that it is a bijection.
