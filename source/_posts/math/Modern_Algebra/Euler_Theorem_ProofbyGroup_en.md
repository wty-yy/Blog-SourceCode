---
title: Euler's Theorem via Group Theory
hide: true
lang: en
math: true
category:
  - Math
  - Modern Algebra
tags:
  - Group Theory
  - Number Theory
abbrlink: 54884-en
date: 2021-09-20 21:54:52
index_img:
banner_img:
---

## Proposition

Let $G$ be a finite Abelian group of order $|G| = n$ with identity element $e$. Then $a^{n} = e$ for every $a\in G$.

**Proof**:

Let $G = \{a_1,a_2,\cdots,a_n\}$. For any $g\in G$, define $a_i'=g\cdot a_i$; then $a_i'\neq a_j'$ whenever $i\neq j$.

Suppose for the sake of contradiction that $a_i' = a_j'$. Then $g\cdot a_i = g\cdot a_j\Rightarrow g^{-1}g\cdot a_i = g^{-1}g\cdot a_j\Rightarrow a_i=a_j$, which contradicts $i\neq j$.

Therefore, $a_i' \neq a_j'$.

Hence, $G = \{a_1', a_2', \cdots, a_n'\}$.

Then (using commutativity for the second equality):

$$
a_1a_2\cdots a_n = a_1'a_2'\cdots a_n' = g^n a_1a_2\cdots a_n
$$

Multiplying both sides on the right by the inverse of $a_1a_2\cdots a_n$ yields $g^n = e$.

**QED**

## Corollary

Since $\mathbb Z_m^*$ (the reduced residue classes modulo $m$) forms an Abelian group $(\mathbb{Z}_m^*, \cdot)$ under multiplication of order $\varphi(m)$, it follows from the **Proposition** above that:

**Euler's Theorem**: $\forall \overline{a}\in G$,

$$
(\overline{a})^{\varphi(m)} = 1
$$

which is equivalent to:

$$
a^{\varphi(m)} \equiv 1\pmod m
$$
