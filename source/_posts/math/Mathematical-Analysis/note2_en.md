---
title: Properties of Multivariable Riemann Integrals and Integrals on Bounded Sets
hide: true
lang: en
math: true
abbrlink: 59500-en
date: 2021-09-24 15:43:19
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Integration
---

In the first week, we introduced the basic definitions related to the Riemann integral, used the Darboux integral to characterize integrability, and also saw how Lebesgue's theorem serves as an integrability criterion.

The properties of multivariable integrals closely parallel those of single-variable integrals, with many similarities between them.

Since the integrals above are all defined on closed boxes, extending the integral to an arbitrary bounded set in $\mathbb R^n$ requires transforming the problem via **extension and restriction**.

In what follows, **Riemann integral** will simply be referred to as **integral**.

## Properties of Multivariable Integrals

### Theorem 1 (Sign Preservation and Linearity)

Let $Q\subset \mathbb R^n$ be a closed box, let $f,g:Q\rightarrow \mathbb R$ be integrable, and let $\alpha, \beta\in\mathbb R$. Then:

1. (Sign preservation) If $f\geqslant 0$, then $\int_Q f\geqslant 0$, with equality holding $\iff m^*(\{x\in Q: f(x) > 0\}) = 0$.

2. (Linearity) $\alpha f+\beta g$ is integrable, and $\int_Q(\alpha f+\beta g) = \alpha\int_Q f+\beta\int_Q g$.

---

**Proof:** (Sign preservation)

$\int_Qf = \underline{\int}_Qf\geqslant \underline{S}(\pi)\geqslant 0$.

$\Leftarrow$: (No sub-box in the partition is a set of measure zero.)

Let $\pi$ be a partition of $Q$. For any $q\in\pi$, we claim that $m_q = 0$ (where $m_q = \inf\limits_{x\in q} f(x)$).

Suppose for contradiction that $m_q > 0$. Then $q\subset \{x\in Q: f(x) > 0\}\Rightarrow m^*(q)\leqslant 0$, contradicting $m^*(q) > 0$.

Hence $\displaystyle \underline{S}(\pi) = \sum_{q\in\pi} m_qV(q) = \sum_{q\in\pi} 0\cdot V(q) = 0$, and therefore $\int_Qf = \underline{\int}_Qf=\sup\limits_{\pi}\underline{S}(\pi) = 0$.

$\Rightarrow$: (Construct the target set from the definition of the integral and cover it with closed boxes.)

Let $\varepsilon, \delta > 0$, and set $A = \{x\in Q, f(x) > \delta\}$.

Then $\exists \pi$ such that $\displaystyle\varepsilon \geqslant\overline{S}(\pi)=\sum_{q\in\pi}M_qV(q)\geqslant \sum_{q\in\pi,q\cap A\neq \varnothing} M_qV(q)\geqslant \delta\sum_{q\in\pi, q\cap A\neq\varnothing} V(q)$.

Since $\displaystyle A\subset \bigcup_{q\in\pi, q\cap A\neq \varnothing} q\Rightarrow m^*(A)\leqslant \sum_{q\in\pi, q\cap A\neq \varnothing}m^*(q)\leqslant \frac{\varepsilon}{\delta}$ (a standard way to estimate outer measure using a covering by closed boxes),

we have $m^*(A) = 0\Rightarrow m^*(\{x\in Q:f(x)>0\}) = 0$.

**Idea:** (Linearity) Use the definition of the Riemann integral, split via the triangle inequality, combine the terms, and apply the squeeze theorem.

### Theorem 2 (Monotonicity)

Let $Q\subset\mathbb R^n$ be a closed box, and let $f, g: Q\rightarrow \mathbb R$ be integrable. If $f\leqslant g$, then $\int_Q f\leqslant \int_Q g$.

---

**Proof:**

By **linearity**, $g-f$ is integrable, and since $g-f\geqslant 0$, **sign preservation** yields $\int_Q g-\int_Q f=\int_Q (g-f)\geqslant 0$.

### Theorem 3 (Integrability and Absolute Integrability)

Let $Q\subset \mathbb R^n$ be a closed box, and let $f:Q\rightarrow \mathbb R$ be integrable. Then $|f|$ is integrable, and $|\int_Qf|\leqslant \int_Q|f|$.

---

**Proof:** (Show integrability by bounding the oscillation of $|f|$ by that of $f$, and prove the inequality via monotonicity.)

By the reverse triangle inequality, $|f(x)| - |f(y)| \leqslant |f(x)-f(y)|$, so $w_q(|f|)\leqslant w_q(f)$.

Thus $\displaystyle 0\leqslant\sum_{q\in\pi} w_q(|f|)V(q)\leqslant \sum_{q\in\pi}w_q(f)V(q)$. By the squeeze theorem, $\sum\limits_{q\in\pi} w_q(|f|)V(q)$ converges to $0$, and by [note1 - Theorem 7](/posts/57273-en/), $|f(x)|$ is integrable.

Since $-|f|\leqslant f\leqslant |f|$, we have $-\int_Q|f|\leqslant \int_Qf\leqslant \int_Q|f|$, and hence $|\int_Qf|\leqslant \int_Q|f|$.

### Theorem 4 (Functions Equal to Zero Almost Everywhere)

Let $Q\subset\mathbb R^n$ be a closed box, and let $f:Q\rightarrow \mathbb R$ be integrable. If $m^*(\{x\in Q:f(x)\neq 0\}) = 0$, then $\int_Q f = 0$.

---

**Proof:** (Reduce to $|f|$.)

$m^*(\{x\in Q: |f(x)| > 0\}) = m^*(\{x\in Q:f(x)\neq 0\}) = 0$, so by **sign preservation**, $\int_Q|f| = 0$.

Moreover, $0\leqslant |\int_Q f(x)|\leqslant \int_Q|f(x)|=0\Rightarrow \int_Qf(x)=0$.

### Theorem 5 (Functions Equal Almost Everywhere)

Let $Q\subset \mathbb R^n$ be a closed box, and let $f, g:Q\rightarrow \mathbb R$ be integrable. If $m^*(\{x\in Q:f(x)\neq g(x)\}) = 0$, then $\int_Qf=\int_Qg$.

---

**Proof:** Since $m^*(\{x\in Q:f(x)\neq g(x)\}) = m^*(\{x\in Q: f(x)-g(x) \neq 0\}) = 0$,

by linearity of the integral, $f(x)-g(x)$ is integrable and $\int_Q(f-g)=\int_Qf-\int_Qg$. By **Theorem 4**, $\int_Q(f-g) = 0$, so $\int_Qf=\int_Qg$.

## Integrals on Bounded Sets

### Extensions and Restrictions

Let $A$ and $B$ be two sets with $A\subset B$.

1. Let $f:A\rightarrow \mathbb R$ and $g:B\rightarrow \mathbb R$. If $f(x) = g(x)$ for every $x\in A$, then $g$ is called an **extension** of $f$, and $f$ is called the **restriction** of $g$.

2. Let $f:A\rightarrow \mathbb R$, and define $g:B\rightarrow \mathbb R$ by

$$
g(x) =
\begin{cases}
f(x), &x\in A;\\
0, &x\in B-A.
\end{cases}
$$

Then $g$ is called the **zero extension** of $f$ to $B$.

3. Let $f:B\rightarrow \mathbb R$. Define $f|_A:A\rightarrow \mathbb R$ by $f|_A(x)=f(x)$ for all $x\in A$; then $f|_A$ is called the **restriction** of $f$ to $A$.

### Proposition 1 (Integrals Are Independent of the Choice of Covering Closed Box)

Let $P, Q$ be closed boxes with $P\subset Q^\circ$, let $f:P\rightarrow \mathbb R$ be a function, and let $g:Q\rightarrow \mathbb R$ be the zero extension of $f$.
Then $f\text{ is integrable} \iff g\text{ is integrable}$, and $\int_Pf=\int_Qg$.

---

**Proof:** (Extend the partition so that the upper and lower Darboux sums match, and apply the squeeze theorem to show that the upper and lower Darboux integrals coincide.)

$\Rightarrow$: Let $\pi$ be a partition of $P$. Then there exists a partition $\pi_1$ of $Q$ such that $\pi\subset \pi_1$.

Then $\underline{S}(\pi, f) = \underline{S}(\pi_1, g)$ and $\overline{S}(\pi, f) = \overline{S}(\pi_1, g)$, and hence

$$
\underline{S}(\pi, f) = \underline{S}(\pi_1, g)\leqslant\underline{\int}_Qg\leqslant\overline{\int}_Qg\leqslant   \overline{S}(\pi_1, g)=\overline{S}(\pi, f)
$$

Letting $\Delta\pi\rightarrow 0$, we have $\underline{S}(\pi, f) = \overline{S}(\pi,f) = \int_Pf$, so $\underline{\int}_Qg=\overline{\int}_Qg=\int_Pf$, and therefore $\int_Qg=\int_Pf$.

$\Leftarrow$: Let $\pi$ be a partition of $Q$. Then there exists a refinement $\pi_1\geqslant \pi$ of $Q$ such that for every $q\in\pi_1$, either $q\subset P$ or $q\cap P^\circ = \varnothing$.

Then $\pi_2 = \{q\in\pi_1:q\subset P\}$ is a partition of $P$ satisfying $\pi_2\subset \pi_1$, and the upper and lower Darboux sums of $f$ equal those of $g$. Applying the squeeze theorem as above completes the proof.


### Definition 2 (Integral on a Bounded Set)

Let $A\subset \mathbb R^n$ be bounded, let $f:A\rightarrow \mathbb R$ be bounded, and let $A\subset Q$, where $Q$ is a closed box.

Let $\tilde{f}:Q\rightarrow\mathbb R$ be the zero extension of $f$. If $\tilde{f}$ is integrable, we say that $f$ is integrable on $A$, define $\int_Af=\int_Q\tilde{f}$, and call $\int_Af$ the integral of $f$ over $A$.

---

**Remark:** **Proposition 1** guarantees the following two facts:

- The integral on a bounded set is independent of the choice of the closed box $Q$: by definition, it is reduced to an integral over a closed box, and for any two choices of covering closed boxes, **Proposition 1** guarantees that they yield the same value.

- When $A$ itself is a closed box, this definition agrees with our previous definition of the integral on a closed box ([note1 - Riemann Integral](/posts/57273-en/)).

---

Now let us examine when $f:A\rightarrow \mathbb R$ is integrable. By **Definition 2**, $f$ is integrable $\iff$ $\tilde{f}$ is integrable $\iff m^*(D(\tilde{f})) = 0$.

(Here $D(f)$ denotes the set of discontinuities of $f$ on its domain, from `discontinuous`.)

Choose a closed box $Q$ such that $\bar{A}\subset Q^\circ$, and decompose $Q$ as:

$$
Q = \partial Q+(Q^\circ - \bar{A}) + \partial A + A^\circ
$$

By the definition of the zero extension, $\partial Q$ and $(Q^\circ-\bar{A})$ cannot contain any points of discontinuity of $\tilde{f}$.

Moreover, the discontinuities of $\tilde{f}$ in $A^\circ$ are precisely the discontinuities of $f$ in $A^\circ$, so $A^\circ\cap D(\tilde{f})=A^\circ\cap D(f)$.

Hence $D(f)\subset D(\tilde{f})\subset \partial A + D(f)$, and therefore

$$m^*(D(f))\leqslant m^*(D(\tilde{f}))\leqslant m^*(\partial A)+m^*(D(f))$$

This yields **Proposition 3** and **Theorem 4** below:

### Proposition 3 (Integrability Conditions)

1. If $f:A\rightarrow \mathbb R$ is integrable, then $m^*(D(f))=0$. (Left inequality)

2. If $m^*(\partial A)=m^*(D(f))=0$, then $f$ is integrable. (Right inequality)

---

By imposing a further condition on the boundary of the bounded set, we obtain a necessary and sufficient condition for $f$ to be integrable.

### Theorem 4 (Necessary and Sufficient Condition for Integrability)

Let $A\subset \mathbb R^n$ be bounded with $m^*(\partial A)=0$, and let $f:A\rightarrow \mathbb R$ be bounded. Then $f$ is integrable $\iff m^*(D(f))=0$.

---

In particular, if $A\subset \mathbb R^n$ and $\partial A = \bigcup\limits_{k=1}^N\sum_k$, where each $\sum_k$ is the graph of a continuous function defined on a compact subset of $\mathbb R^{n-1}$, then $m^*(\partial A) = 0$ by [note1 - Proposition 10 (Zero Measure of Lower-Dimensional Graphs in Higher Dimensions)](/posts/57273-en/).

### Theorem 5 (Zero-Measure Boundary Implies Integrability of Continuous Functions)

Let $A\subset \mathbb R^n$ satisfy $m^*(\partial A) = 0$, and let $f: A\rightarrow \mathbb R$ be bounded. If $f\in C(A)$, then $f$ is integrable.

## Properties of Integrals on Bounded Sets

The proof strategy here is uniformly to translate each statement about $f$ to its zero extension $\tilde{f}$, apply the corresponding property on a closed box, and then translate back to $f$; some proofs are therefore omitted.

### Theorem 1 (Sign Preservation and Linearity)

Let $A\subset \mathbb R^n$ be bounded, let $f, g:A\rightarrow \mathbb R$ be integrable, and let $\alpha, \beta \in \mathbb R$. Then:

1. (Sign preservation) If $f\geqslant 0$, then $\int_A f\geqslant 0$, with equality holding $\iff m^*(\{x\in A: f(x) > 0\})= 0$.

2. (Linearity) $\alpha f+ \beta g$ is integrable, and $\int_A(\alpha f+\beta g) = \alpha \int_A f+\beta \int_A g$.

---

**Proof:**

Let $Q\supset A$ be a closed box, and let $\tilde{f} : Q\rightarrow \mathbb R$ be the zero extension of $f$. Then $\tilde{f}$ is integrable, and $\int_A f=\int_Q \tilde{f}$.

Sign preservation: $f\geqslant 0\Rightarrow \tilde{f} \geqslant 0\Rightarrow \int_Q\tilde{f}\geqslant 0\Rightarrow \int_Af\geqslant 0$.

$\int_Af = 0\iff \int_Q\tilde{f} = 0\iff m^*(\{x\in Q: \tilde{f}(x) > 0\}) = 0\iff m^*(\{x\in A: f(x) > 0\})$.

Linearity: $\alpha f+\beta g\text{ is integrable}\iff \alpha\tilde{f}+\beta\tilde{g}\text{ is integrable}$, which follows from linearity on closed boxes.

$\alpha \int_A f+\beta \int_A g=\alpha\int_Q \tilde{f}+\beta\int_Q\tilde{g}=\int_Q(\alpha\tilde{f}+\beta\tilde{g})=\int_A(\alpha f+\beta g)$.

### Theorem 2 (Monotonicity)

Let $A\rightarrow \mathbb R^n$ be bounded, and let $f, g: A\rightarrow \mathbb R$ be integrable. If $f\leqslant g$, then $\int_Af\leqslant \int_Ag$.

---

**Proof:** $f \leqslant g\Rightarrow \tilde{f} \leqslant \tilde{g}\Rightarrow \int_Q\tilde{f}\leqslant\int_Q\tilde{g}\Rightarrow \int_Af\leqslant \int_Ag$.

### Theorem 3 (Integrability and Absolute Integrability)

Let $A\subset \mathbb R^n$ be bounded, and let $f:A\rightarrow \mathbb R$ be integrable. Then $|f|$ is integrable, and $|\int_Af|\leqslant \int_A|f|$.

### Theorem 4 (Zero Almost Everywhere)

Let $A\subset \mathbb R^n$ be bounded, and let $f:A\rightarrow \mathbb R$ be integrable. If $m^*(\{x\in A:f(x)\neq 0\}) = 0$, then $\int_Af=0$.

### Theorem 5 (Equal Almost Everywhere)

Let $A\subset \mathbb R^n$ be bounded, and let $f, g:A\rightarrow \mathbb R$ be integrable. If $m^*(\{x\in A: f(x)\neq g(x)\}) = 0$, then $\int_Af=\int_Ag$.

## Additivity over Integration Domains

Establishing additivity over integration domains requires several preliminary tools: primarily **characteristic functions** to turn set operations into algebraic operations on functions, and the **positive and negative parts** of a function to split it into two nonnegative parts that can be pulled inside $\min$ and $\max$. The final theorem in this section gives the complete proof.

Previously, integrals were only defined over the entire domain of a function. Below, we define the integral over a subset of its domain.

### Definition 1 (Restriction of an Integral)

Let $A\subset B\subset \mathbb R^n$ with $A$ bounded, and let $f:B\rightarrow \mathbb R$. If $f|_A : A\rightarrow \mathbb R$ is integrable, we say that $f$ is integrable on $A$, and define the integral of $f$ over $A$ by $\int_Af=\int_Af|_A$.

### Definition 2 (Positive and Negative Parts)

Let $f: S\rightarrow \mathbb R$. Define $f^+, f^-: S\rightarrow \mathbb R$ by

$$
f^+(x)=\begin{cases}f(x), &f(x)\geqslant 0,\\0, &f(x) < 0.\end{cases}\quad
f^-(x)=\begin{cases}-f(x), &f(x)\leqslant 0,\\0, &f(x) > 0.\end{cases}
$$

We call $f^+$ and $f^-$ the **positive part** and **negative part** of $f$, respectively.

Then $f = f^+ - f^-$ and $|f| = f^+ + f^-$ (sketching the graphs makes this immediately clear).

### Definition 3 (Characteristic Function)

Let $X$ be a universal set and $A\subset X$. Define $\chi_A:X\rightarrow \mathbb R$ to be the **characteristic function** of $A$ by

$$
\chi_A(x) = \begin{cases} 1, &x\in A\\ 0, &x\in X-A\end{cases}
$$

Role of characteristic functions: they convert set operations into simple algebraic operations on functions.

Example: $\chi_{A\cup B} = \chi_A\cdot \chi_B = \min\{\chi_A, \chi_B\}$, and $\chi_{A\cap B}=\chi_A | \chi_B=\max\{\chi_A,\chi_B\}$ (where $|$ denotes the **OR operation**).

### Proposition 4 (Positive and Negative Parts with Characteristic Functions)

Let $A\subset X$, let $f:X\rightarrow \mathbb R$, and let $\chi_A: X\rightarrow \mathbb R$ be the characteristic function of $A$.

Then $(f \chi_A)^+ = f^+ \chi_A$ and $(f\chi_A)^- = f^- \chi_A$.

---

**Proof:** (Use the nonnegativity of $\chi_A$ and the explicit formulas for $f^+$ and $f^-$.)

$(f\chi_A)^+= \frac{|f\chi_A| + f\chi_A}{2} =  \frac{|f|+f}{2}\chi_A = f^+\chi_A$.

$(f\chi_A)^-= \frac{|f\chi_A| - f\chi_A}{2} =  \frac{|f|-f}{2}\chi_A = f^-\chi_A$.

### Proposition 5 (Integrability of a Function iff Its Positive and Negative Parts Are Integrable)

Let $A\subset \mathbb R^n$ be bounded, and let $f:A\rightarrow \mathbb R$ be bounded. Then $f$ is integrable $\iff f^+, f^-$ are integrable, and when $f$ is integrable,

$\int_A f=\int_A f^+ - \int_A f^-$.

---

**Proof:** (Use linearity, absolute integrability on bounded sets, and the identities relating $f$ to $f^+, f^-$.)

"$\Rightarrow$": $\displaystyle f^+ = \frac{f+|f|}{2}, f^- = \frac{|f| - f}{2}$.

"$\Leftarrow$": $f = f^+ - f^-\Rightarrow \int_A f = \int_A f^+ - \int_A f^-$.

### Proposition 6 ($\min$ and $\max$ of Integrable Functions Are Integrable)

Let $A\subset \mathbb R^n$ be bounded, and let $f, g: A\rightarrow \mathbb R$ be integrable. Then $\min\{f, g\}$ and $\max\{f, g\}$ are integrable.

---

**Proof:** (Use the identity that orders two numbers via their absolute difference.)

If $a>b$, then $|a-b| = |b-a| = a-b$, which always gives the larger minus the smaller; therefore

$$
\min\{f, g\} = \frac{f+g - |f-g|}{2}, \max\{f, g\} = \frac{f+g+|f-g|}{2}
$$

By absolute integrability and linearity on bounded sets, the proposition follows.

### Proposition 7 (Characteristic Functions and Zero Extensions)

Let $Q$ be a closed box, let $A\subset Q$, and let $f: Q\rightarrow \mathbb R$ be bounded. Then $f$ is integrable on $A$ $\iff f\chi_A$ is integrable, and when $f$ is integrable on $A$, $\int_A f = \int_Q f\chi_A$.

---

**Proof:** (Express via the zero extension.)

Observe that $f\chi_A$ is precisely the zero extension of $f|_A$ to $Q$, so the result follows immediately from [Definition 2 (Integral on a Bounded Set)](./#definition-2-integral-on-a-bounded-set).

### Theorem 8 (Additivity over Integration Domains)

Let $A, B\subset \mathbb R^n$ be bounded, and let $f: A\cup B\rightarrow \mathbb R$ be bounded.

If $f$ is integrable on both $A$ and $B$, then $f$ is integrable on $A\cup B$ and $A\cap B$, and

$$
\int_A f+\int_Bf=\int_{A\cup B}f+\int_{A\cap B}f
$$

If we further assume $m^*(A\cap B) = 0$, then $\int_A f+\int_B f = \int_{A\cup B} f$.

---

**Proof:** (Extend $f$ by zero, convert the set relation into an identity of characteristic functions, and show that at least one of $A\cap B$ or $A\cup B$ is an integrable domain.)

Let $Q\supset A\cup B$ be a closed box, consider the characteristic functions $\chi_A, \chi_B, \chi_{A\cup B}, \chi_{A\cap B}: Q\rightarrow \mathbb R$, and denote the zero extension of $f$ to $Q$ still by $f$.

$$
\begin{aligned}
A+B &= A\cup B + A\cap B\\
\Rightarrow \chi_A+\chi_B &= \chi_{A\cup B}+\chi_{A\cap B}\\
\Rightarrow f\chi_A+f\chi_B&=f\chi_{A\cup B}+f\chi_{A\cap B}
\end{aligned}
$$

By **Proposition 7**, $f\chi_A$ and $f\chi_B$ are integrable on $Q$. By **linearity** of integrals on bounded sets, it suffices to prove that either $f\chi_{A\cup B}$ or $f\chi_{A\cap B}$ is integrable.

To prove that $f\chi_{A\cap B}$ is integrable, **Proposition 4** and **Proposition 5** imply that it suffices to prove $f^+\chi_{A\cap B}$ and $f^-\chi_{A\cap B}$ are integrable.

$$
\chi_{A\cap B} = \min\{\chi_A, \chi_B\} \Rightarrow
\begin{cases}
f^+\chi_{A\cap B} = \min\{f^+\chi_A, f^+\chi_B\}\\
f^-\chi_{A\cap B} = \min\{f^-\chi_A, f^-\chi_B\}
\end{cases}
$$

Here $f^+$ and $f^-$ can be multiplied into $\min$ because both are nonnegative.

Again by **Proposition 4** and **Proposition 5**, $f^+\chi_A, f^+\chi_B, f^-\chi_A, f^-\chi_B$ are all integrable, and by **Proposition 6**, their minima are also integrable.

Hence $f^+\chi_{A\cap B}$ and $f^-\chi_{A\cap B}$ are integrable, so $f\chi_{A\cap B}$ is integrable.

Since $f\chi_{A\cup B} = f\chi_A+f\chi_B-f\chi_{A\cap B}$, linearity on bounded sets gives that $f\chi_{A\cup B}$ is integrable, and
$$
\int_Qf\chi_A+\int_Qf\chi_B=\int_Qf\chi_{A\cup B}+\int_Qf\chi_{A\cap B}
$$
By **Proposition 7**,
$$
\int_A f+\int_Bf=\int_{A\cup B}f+\int_{A\cap B}f
$$

If we further assume $m^*(A\cap B) = 0$, then $\{x\in A\cap B: f|_{A\cap B}(x)\neq 0\} \subset A\cap B$, so

$$
m^*(\{x\in A\cap B: f|_{A\cap B}(x)\neq 0\}) \leqslant m^*(A\cap B) = 0
$$

By **sign preservation** (zero almost everywhere) for integrals on bounded sets, $\int_{A\cap B}f|_{A\cap B} = \int_{A\cap B} f=0$, and therefore $\int_Af+\int_Bf=\int_{A\cup B} f$.
