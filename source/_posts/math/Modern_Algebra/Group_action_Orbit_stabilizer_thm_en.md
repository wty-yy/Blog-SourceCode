---
title: Group Actions on Sets and the Orbit-Stabilizer Theorem
hide: true
lang: en
math: true
abbrlink: 48418-en
date: 2021-11-10 21:48:23
index_img:
banner_img:
category:
 - Math
 - Modern Algebra
tags:
 - Group Theory
---

## Conjugation Action

![Conjugation Action](https://img11.360buyimg.com/ddimg/jfs/t1/220052/32/3919/142583/618be63fEffc6b151/a6e32dd7fe93d245.png)

[Web Link](https://zhimap.com/medit/abd2b958625041388742755595c59b35)

## Orbits and Stabilizers

![Orbits and Stabilizers](https://img10.360buyimg.com/ddimg/jfs/t1/159360/16/26492/171906/618be9f6E74aa8713/b887620cd4e78eea.png)

[Web Link](https://zhimap.com/medit/7464dd7ac2a84b9ba1d8927ad6876ac1)

## All Definitions

> Since there are so many concepts in this section, all of them are listed below for easy reference.

1. **Group action on a set** (group action): An action of a group $G$ on a set $\Omega$ (abbreviated as $G\curvearrowright \Omega$). If a map
$$
\begin{aligned}\sigma : G\times\Omega &\rightarrow \Omega\\(a, x)&\mapsto a\circ x\end{aligned}
$$
satisfies $(ab)\circ x = a\circ(b\circ x)$ and $e\circ x = x$, then $a\circ x$ is called a group action $G\curvearrowright\Omega$.

2. **Homomorphism $\psi$ induced by an action** (not a definition, yet very important): Construct a map $\psi$ from the group $G$ to the group of all transformations of $\Omega$ as follows:

$$
\begin{aligned}
\psi:G&\rightarrow S_{\Omega}\\
a&\mapsto\psi(a)(x):=a\circ x
\end{aligned}
$$

where $\psi(a)(x):=a\circ x$ defines the transformation $\psi(a)$ as $a\circ x$, which is an **action**.

3. **Kernel of an action**: Equivalent to $\text{Ker }\psi = \{a\in G:a\circ x = x,\ \forall x\in\Omega\}$ (the identity transformation on $\Omega$);
**Faithful**: An action is faithful $\iff \text{Ker}\psi = \{e\}$.

4. **Left translation** (a type of action):
	- $G\curvearrowright G :=a\circ x = ax$
	- $G\curvearrowright (G/H)_l := a\circ xH=axH$

5. **Conjugation action**: $G\curvearrowright G:a\circ x = axa^{-1}$

6. **Center** of a group $G$: The kernel of the **conjugation action** on $G$ (elements in $G$ that commute with every element)
$$
\begin{aligned}
\{a\in G: axa^{-1}=x,\ \forall x\in G\} = \{a\in G:ax=xa,\ \forall x\in G\}
\end{aligned}
$$

7. **Automorphism**: An isomorphism on $G\rightarrow G$;
**Inner automorphism** $\sigma_a$ (a special kind of automorphism defined by the conjugation action): $\begin{aligned}\sigma_a:G&\rightarrow G\\x&\mapsto axa^{-1}\end{aligned}$

8. **Automorphism group**: $\text{Aut }(G):=\{\text{all automorphisms on }G\}$, where the operation is map multiplication (composition);
**Inner automorphism group**: $\text{Inn }(G):=\{\sigma_a:a\in G\}$, where the operation is map multiplication (composition)

9. $G\text{-orbit}$ of $x$: $G(x) = \{a\circ x:a\in G\}$

10. **Complete set of representatives** of the $G\text{-orbits}$ of $\Omega$: $\{x_1,x_2,\cdots, x_r\}$, satisfying $\displaystyle\Omega = \bigsqcup_{i=1}^rG(x_i)$

11. **Stabilizer subgroup** of $x$: $G_x = \{a\in g:a\circ x = x\}$

12. **Conjugacy class** of $x$: The $G\text{-orbit}$ of $x$ under the conjugation action $\iff G(x) = \{axa^{-1}:a\in G\}$

13. **Class equation** of a finite group $G$: $\displaystyle|G| = |Z(G)| + \sum_{i=1}^r|G(x_j)|$, where $x_1,\cdots,x_j$ is a complete set of representatives of the conjugacy classes of non-central elements.

14. **Centralizer** of $x$ in $G$: The stabilizer subgroup under the conjugation action, denoted $C_G(x) := G_x =  \{g\in G: gxg^{-1} = x\}$

15. $G\curvearrowright \Omega$ is **transitive** $\iff$ the number of orbits in $\Omega$ is $r = 1$, in which case $\Omega$ is called a **homogeneous space** of $G$.

16. **Fixed point set** of $g$: $F(g):=\{x\in\Omega:g\circ x = x\}$
$x$ is a **fixed point** of the group $G$ $\iff |G(x)| = 1$
**Fixed point set** of the group $G$: $\{x\in\Omega:|G(x)| = 1\}$

17. A group $G$ is a $p\text{-group}\iff |G| = p^m,\ (m\geqslant 1,\ p\text{ is prime})$
