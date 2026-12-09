---
title: Multinomial Theorem
hide: true
lang: en
math: true
abbrlink: 36121-en
date: 2021-10-15 10:50:47
index_img:
banner_img:
category:
 - Math
tags:
 - Polynomials
---

## Definition

$$
\begin{aligned}
\binom{n}{n_1,n_2,\cdots,n_t} = \frac{n!}{n_1!n_2!\cdots n_t!}
\end{aligned}
$$

where $n_i\geqslant 0$ and $\displaystyle \sum_{i=1}^tn_i = n$.

**Interpretation:**

The total number of ways to place $n$ distinct items into $t$ boxes such that the $i$-th box contains $n_i$ items.

Taking all permutations of the $n$ items, the multiplicity is the number of permutations within each box, $n_i!$.

**Corollaries:**

Connection to binomial coefficients: $\displaystyle \text{Let } t=2,\text{ then } \binom{n}{n_1,n_2} =\frac{n!}{n_1!(n-n_1)!} = \binom{n}{n_1} = \binom{n}{n_2}$.

Similar to the recurrence relation for binomial coefficients, there is also a recurrence relation here (setting $t=2$ recovers the binomial recurrence—neat!):

$$
\begin{aligned}
\binom{n}{n_1, n_2, \cdots, n_t} = \binom{n-1}{n_1-1, n_2, \cdots, n_t} + \binom{n-1}{n_1, n_2-1, \cdots, n_t} + \cdots +\binom{n-1}{n_1, n_2, \cdots, n_t-1}
\end{aligned}
$$

## The Multinomial Theorem

Let $n\in\mathbb Z_{\geqslant 1}$ and $x_1, x_2, \cdots, x_t\in \mathbb R$. Then

$$
\begin{aligned}
(x_1+x_2+\cdots+x_t)^n = \sum_{n_i\geqslant0, n_1+n_2+\cdots+n_t=n}\binom{n}{n_1,n_2,\cdots,n_t}\prod_{1\leqslant i\leqslant t}x_i^{n_i}
\end{aligned}
$$

where $\displaystyle \binom{n}{n_1,n_2,\cdots,n_t}=\frac{n!}{n_1!n_2!\cdots n_t!}$.

**Proof:** (Combinatorial interpretation)

Consider the product of $n$ factors of $(x_1+x_2+\cdots+x_t)$. From each factor, we must choose exactly one term to multiply together, where $n_i$ denotes the number of times $x_i$ is chosen across these $n$ factors.

This explains why the resulting product takes the form $\displaystyle \prod_{1\leqslant i\leqslant t}x_i^{n_i}$.

How many ways are there to make such a selection?

If we regard each $(x_1+x_2+\cdots+x_t)$ as a distinct item, distribute the $n$ items into $t$ boxes so that the $i$-th box contains $n_i$ items, and select $x_i$ from every item in the $i$-th box, this satisfies the requirement above. The number of such distributions is precisely $\dbinom{n}{n_1,n_2,\cdots,n_t}$, which explains the coefficient.

As for the summation in front, simply view it as an enumeration over all valid choices.

## Corollaries

> Setting $t = 2$ gives the binomial theorem: $\displaystyle (x_1+x_2)^n = \sum_{n_i\geqslant 0, n_1+n_2=n}\binom{n}{n_1,n_2}x_1^{n_1}x_2^{n_2}=\sum_{0\leqslant i\leqslant n}x_1^{n-i}x_2^i$

> Setting $x_i=1$ yields
$$
\begin{aligned}
t^n = \sum_{n_i\geqslant0, n_1+n_2+\cdots+n_t=n}\binom{n}{n_1,n_2,\cdots,n_t}
\end{aligned}
$$
