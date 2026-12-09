---
title: Mean Value Theorems for Multivariable Integrals and Fubini's Theorem
hide: true
lang: en
math: true
abbrlink: 54113-en
date: 2021-10-03 15:33:50
index_img:
banner_img:
category:
 - Math
 - Mathematical Analysis
tags:
 - Integration
---

In the third week, we finished covering the mean value theorems for integrals (which also wraps up the properties of integrals). The mean value theorem is often used to estimate the value of an integral using a single function value. We also learned how to use Fubini's theorem to evaluate multivariable integrals.

## Mean Value Theorems for Multivariable Integrals

### Definition 1 ("Volume" of a Bounded Set, Integral Mean Value, Weighted Integral Mean Value)

Let $A\subset \mathbb R^n$ be bounded with $m^*(\partial A)=0$. Then $V(A):=\int_A1\,dx$ is called the "volume" of $A$.

Suppose $V(A) > 0$ and $f:A\rightarrow \mathbb R$ is integrable. Then $\frac{1}{V(A)}\int_Af$ is called the **integral mean value** of $f$ on $A$.

Suppose $\varphi:A\rightarrow \mathbb R$ is integrable, $\varphi\geqslant 0$, and $\int_A\varphi = 1$. Then $\varphi$ is called a **weight function** on $A$.

$\int_A f\varphi$ is called the **weighted integral mean value** of $f$.

### Theorem 2 (Mean Value Theorem for Integrals)

Let $K\subset\mathbb R^n$ be a **connected compact set** with $m^*(\partial K) = 0$ and $V(K) > 0$, and let $f\in C(K)$.

Then $\exists\xi\in K$ such that $\frac{1}{V(K)}\int_Kf=f(\xi)$.

---

**Proof:** (Take the minimum and maximum, then apply the Intermediate Value Theorem for continuous functions on a connected compact set.)

Since $f\in C(K)$, $f$ attains its minimum and maximum on $K$; denote $m=\min\limits_K f$ and $M=\max\limits_K f$. Moreover, $m^*(\partial K) = 0$ and $f$ is continuous and bounded, so $f$ is integrable. Hence,

$$
\begin{aligned}
\frac{1}{V(K)}\int_Km&\leqslant\frac{1}{V(K)}\int_K f\leqslant\frac{1}{V(K)}\int_K M\\
\Rightarrow m&\leqslant\frac{1}{V(K)}\int_Kf\leqslant M
\end{aligned}
$$

By the **Intermediate Value Theorem**, $\exists\xi\in K$ such that $f(\xi)=\frac{1}{V(K)}\int_Kf$.

### Theorem 3 (Weighted Mean Value Theorem for Integrals)

Let $K\subset \mathbb R^n$ be a **connected compact set** with $m^*(K) = 0$. Suppose $\varphi:K\rightarrow \mathbb R$ is integrable with $\varphi\geqslant 0$ and $\int_K\varphi = 1$, and let $f\in C(K)$. Then $\exists \xi\in K$ such that $\int_K f\varphi=f(\xi)$.

---

**Proof:** (The idea is similar to the proof of Theorem 2.)

Let $m=\min\limits_K f$ and $M=\max\limits_K f$. Since $D(f\varphi)\subset D(\varphi)\Rightarrow m^*(D(f\varphi))\leqslant m^*(D(\varphi)) = 0$,

we have

$$
m = \int_Km\varphi\leqslant\int_Kf\varphi\leqslant\int_KM\varphi = M
$$

By the **Intermediate Value Theorem**, $\exists \xi \in K$ such that $f(\xi) = \int_Af\varphi$.

## Fubini's Theorem

### Theorem 1 (Fubini's Theorem)

Let $P\subset \mathbb R^n$ and $Q\subset \mathbb R^m$ be closed rectangles, and let $f:P\times Q\rightarrow \mathbb R$ be integrable with $f=f(x, y)$, $x\in P$, $y\in Q$. Then the following functions are integrable with respect to $x$ and $y$, respectively (here $f(x,y)$ is treated like a "function of two variables," though $x$ is actually $n$-dimensional and $y$ is $m$-dimensional):

- $\forall x\in P$, as functions of $x$: $\underline{\int}_Qf(x, y)\,dy,\ \overline{\int}_Qf(x, y)\,dy$ (fixing $x$ and integrating with respect to $y$).

- $\forall y\in Q$, as functions of $y$: $\underline{\int}_Pf(x, y)\,dx,\ \overline{\int}_Pf(x, y)\,dx$ (fixing $y$ and integrating with respect to $x$).

Moreover:

$$
\begin{aligned}
\int_{P\times Q}f & = \int_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx = \int_P\left\{\overline{\int}_Qf(x, y)\,dy\right\}\,dx\\
& = \int_Q\left\{\underline{\int}_Pf(x, y)\,dx\right\}\,dy = \int_Q\left\{\overline{\int}_Pf(x, y)\,dx\right\}\,dy
\end{aligned}
$$

---

**Note:** Theorem 1 looks complicated because $\int_Qf(x, y)dy$ and $\int_Pf(x, y)dx$ do not necessarily exist, whereas their upper and lower Darboux integrals remain integrable. This implies that the discontinuities of these upper and lower Darboux integrals form a **set of measure zero**, and integrating any of the four upper/lower Darboux integrals yields $\int_{P\times Q} f$. **Corollary 2** below is much simpler.

**Idea:** Construct a partition of $P\times Q$ by splitting it into partitions of $P$ and $Q$, and estimate the iterated integrals using the definition of upper and lower Darboux integrals. Specifically, we sandwich them between the lower and upper Darboux integrals of $f$ on $P\times Q$; since $f$ is integrable, the convergence of its upper and lower Darboux integrals yields the result.

**Proof:** We only prove one of the equalities; the others follow similarly.

We prove below that:

$$
\int_{P\times Q}f=\int_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx
$$

It suffices to show that:

$$
\begin{aligned}
\int_{P\times Q}f=\underline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx=\overline{\int}_P\left\{\underline{\int}_Qf(x,y)\,dy\right\}\,dx
\end{aligned}
$$

Let $\pi$ be a partition of $P\times Q$. Then there exist a partition $\pi_1$ of $P$ and a partition $\pi_2$ of $Q$ such that $\pi = \left\{p\times q: p\in \pi_1, q\in\pi_2\right\}$.

- First, we estimate $\underline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx$.

$$
\underline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx \geqslant \sum_{p\in\pi_1}\left(\inf_{x\in p}\underline{\int}_Qf(x, y)\,dy\right)V(p)
$$

Let $x\in p$; then

$$
\begin{aligned}
&\underline{\int}_Qf(x, y)\,dy\geqslant \sum_{q\in\pi_2}\left(\inf_{y\in q}f(x, y)\right)V(q)\geqslant\sum_{q\in\pi_2}m_{p\times q}V(q)\\
\Rightarrow \inf_{x\in p}&\underline{\int}_Qf(x, y)dy \geqslant \sum_{q\in \pi_2}m_{p\times q}V(q)
\end{aligned}
$$

where $m_{p\times q} = \inf\limits_{x \in p\times q} f(x)$.

Hence,

$$
\begin{aligned}
\underline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx &\geqslant \sum_{p\in\pi_1}\sum_{q\in\pi_2}m_{p\times q}V(p)V(q)\\
&\geqslant \sum_{p\times q\in \pi}m_{p\times q} V(p\times q)\\
&\geqslant \underline{\int}_{P\times Q} f
\end{aligned}
$$

Letting $\Delta\pi\rightarrow 0$, we obtain

$$
\underline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx\geqslant\underline{\int}_{P\times Q} f = \int_{P\times Q}f
$$

- Next, we estimate $\overline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx$ (the principle is the same—just replace $\geqslant$ with $\leqslant$ and $\inf$ with $\sup$).

$$
\overline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx \leqslant \sum_{p\in\pi_1}\left(\sup_{x\in p}\underline{\int}_Qf(x, y)\,dy\right)V(p)
$$

Let $x\in p$; then (with one extra step using lower Darboux integral $\leqslant$ upper Darboux integral to preserve the $\leqslant$ inequality):

$$
\begin{aligned}
&\underline{\int}_Qf(x, y)\,dy\leqslant \overline{\int}_Qf(x, y)\,dy\leqslant \sum_{q\in\pi_2}\left(\sup_{y\in q}f(x, y)\right)V(q)\leqslant\sum_{q\in\pi_2}M_{p\times q}V(q)\\
\Rightarrow \sup_{x\in p}&\underline{\int}_Qf(x, y)dy \leqslant \sum_{q\in \pi_2}M_{p\times q}V(q)
\end{aligned}
$$

where $M_{p\times q} = \sup\limits_{x \in p\times q} f(x)$.

Hence,

$$
\begin{aligned}
\overline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx &\leqslant \sum_{p\in\pi_1}\sum_{q\in\pi_2}M_{p\times q}V(p)V(q)\\
&\leqslant \sum_{p\times q\in \pi}M_{p\times q} V(p\times q)\\
&\leqslant \overline{\int}_{P\times Q} f
\end{aligned}
$$

Letting $\Delta\pi\rightarrow 0$, we obtain

$$
\overline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx\leqslant\overline{\int}_{P\times Q} f = \int_{P\times Q}f
$$

- Combining the above, we have

$$
\begin{aligned}
\int_{P\times Q}f = \underline{\int}_{P\times Q} f\leqslant \underline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx\leqslant\overline{\int}_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx\leqslant\overline{\int}_{P\times Q}f = \int_{P\times Q}f
\end{aligned}
$$

Therefore, $\underline{\int}_Qf(x, y)\,dy$ is integrable, and

$$
\int_{P\times Q} f = \int_P\left\{\underline{\int}_Qf(x, y)\,dy\right\}\,dx
$$

### Corollary 2 (Continuous Integrand)

Let $P\subset\mathbb R^n$ and $Q\subset\mathbb R^m$ be closed rectangles, and let $f\in C(P\times Q)$. Then

$$
\begin{aligned}
\int_{P\times Q} f = \int_P\left\{\int_Qf(x, y)\,dy\right\}\,dx = \int_Q\left\{\int_Pf(x, y)\,dx\right\}\,dy
\end{aligned}
$$

---

**Proof:** Since $f\in C(P\times Q)$, $f$ is continuous on $P$ and also on $Q$. Because $P$ and $Q$ are closed rectangles, $f$ is integrable on $P$ and on $Q$. Hence, by [Darboux's Theorem](/posts/57273-en/):

$$
\begin{aligned}
\underline{\int}_Qf(x,y)\,dy = \overline{\int}_Qf(x, y)\,dy = \int_Qf(x, y)\, dy\\
\underline{\int}_Pf(x,y)\,dx = \overline{\int}_Pf(x, y)\,dx = \int_Qf(x, y)\, dx\\
\end{aligned}
$$

The result then follows from [Theorem 1](./#theorem-1-fubinis-theorem).

### Corollary 3 ("Volume" of a Curvilinear Cylinder)

Let $\Omega\subset\mathbb R^{n-1}$ be a bounded open set with $m^*(\partial\Omega) = 0$, and let $\varphi, \psi\in C(\overline{\Omega})$ such that $\forall x\in \Omega,\ \varphi(x) < \psi(x)$.

Denote $D = \{(x, y): x\in \Omega, \varphi(x) < y < \psi(x)\}$ (note: here $x$ is $(n-1)$-dimensional and $y$ is $1$-dimensional).

Let $f\in C(\bar{D})$. Then
$$
\begin{aligned}
\int_{\bar{D}}f = \int_{\overline{\Omega}}\left\{\int_{\varphi(x)}^{\psi(x)}f(x, y)\,dy\right\}\,dx
\end{aligned}
$$

---

**Idea:** First show that the inner integral is well-defined, then cover $\bar{D}$ with a closed rectangle, express the integral via the definition of integration on a bounded set, and finally drop the regions where the integrand vanishes identically.

**Proof:**

Note that $\partial D\subset(\partial\Omega\times\mathbb R)\cup(\text{graph }\varphi)\cup(\text{graph }\psi)$.

Since $m^*(\partial\Omega) = 0$, we have $m^*(\partial\Omega\times\mathbb R)=0$ (provable directly from the definition). Furthermore, by [note1 - Proposition 10](/posts/57273-en/), $m^*(\text{graph }\varphi)=m^*(\text{graph }\psi)=0$.

Hence $m^*(\partial D)=0$. Since $f\in C(\bar{D})$ is bounded, $f$ is integrable.

Let $P\subset \mathbb R^{n-1}$ be a closed rectangle such that $\overline{\Omega}\subset P^\circ$, and let $m+1\leqslant\varphi(x) < \psi(x)\leqslant M-1$.

Set $Q = P\times [m,M]$; then $\bar{D}\subset Q$.

Let $\tilde{f}$ be the zero extension of $f$ to $Q$. Then

$$
\begin{aligned}
\int_{\bar{D}}f=\int_Q\tilde{f}=\int_P\left\{\int_m^M\tilde{f}(x, y)\,dy\right\}\,dx
\end{aligned}
$$

Denote $I(x) = \int_m^M\tilde{f}(x, y)\,dy$.

For $x\in P-\overline{\Omega}$, $\tilde{f}(x, y)=0\Rightarrow I(x) = 0$.

And when $x\in\overline{\Omega}$,
$$
\begin{aligned}
I(x)=\int_m^M\tilde{f}(x, y)dy = \int_{\varphi(x)}^{\psi(x)}\tilde{f}(x, y)dy = \int_{\varphi(x)}^{\psi(x)}f(x, y)dy
\end{aligned}
$$

Therefore,

$$
\begin{aligned}
\int_{\bar{D}}f \xlongequal{\text{Fubini}}& \int_P\left\{\int_m^M\tilde{f}(x, y)\,dy\right\}\,dx\\
=& \int_{\overline{\Omega}}\left\{\int_m^M\tilde{f}(x, y)\,dy\right\}\,dx\\
=& \int_{\overline{\Omega}}\left\{\int_{\varphi(x)}^{\psi(x)}f(x, y)\,dy\right\}\,dx\\
\end{aligned}
$$

**QED**

**Since the boundary integral is zero:** we can remove the boundary, i.e.,

$$
\begin{aligned}
\int_Df=\int_\Omega\left\{\int_{\varphi(x)}^{\psi(x)}f(x, y)\,dy\right\}\,dx
\end{aligned}
$$

**Volume of a curvilinear cylinder:** setting $f=1$, we get

$$
\begin{aligned}
V(D)=\int_D1=\int_{\Omega}(\psi(x)-\varphi(x))\,dx
\end{aligned}
$$
