---
title: Möbius Inversion
hide: true
lang: en
math: true
category:
  - Math
tags:
  - Möbius Inversion
  - Number-Theoretic Block Decomposition
abbrlink: 61065-en
date: 2021-08-16 09:32:18
index_img:
banner_img:
---

Reference: [OI-Wiki: Möbius Inversion](https://oi-wiki.org/math/number-theory/mobius/)

# Prerequisites
## Lemma 1
> Lemma 1: $\forall a, b, c\in \mathbb{Z}, \left\lfloor\frac{a}{bc}\right\rfloor=\left\lfloor\frac{\left\lfloor\frac{a}{b}\right\rfloor}{c}\right\rfloor$.

**Proof:** Let $\frac{a}{b} = \left\lfloor\frac{a}{b}\right\rfloor+r_1, \quad 0\leqslant r_1 < 1$.

By Euclidean division: $\left\lfloor\frac{a}{b}\right\rfloor=q\cdot c+r_2=\left\lfloor\frac{\left\lfloor\frac{a}{b}\right\rfloor}{c}\right\rfloor\cdot c+r_2, \quad 0\leqslant r_2 \leqslant c-1$.

Then we have:
$$
\left\lfloor\frac{a}{bc}\right\rfloor=\left\lfloor\frac{\left\lfloor\frac{a}{b}\right\rfloor}{c}+\frac{r_1}{c}\right\rfloor=\left\lfloor q+\frac{r_1+r_2}{c}\right\rfloor=q+\left\lfloor\frac{r_1+r_2}{c}\right\rfloor
$$
Since $0=\frac{r_1+r_2}{c} < \frac{1+c-1}{c} = 1$,

we obtain $\left\lfloor\frac{a}{bc}\right\rfloor = q = \left\lfloor\frac{\left\lfloor\frac{a}{b}\right\rfloor}{c}\right\rfloor$.

**QED**

---

## Lemma 2
> Lemma 2: $\forall n\in\mathbb Z_{> 0},\quad \left|\left\{\lfloor\frac{n}{d}\rfloor:d\in\mathbb Z_{> 0}, d\leqslant n\right\}\right|\leqslant\lfloor2\sqrt{n}\rfloor$, where $|V|$ denotes the number of elements in set $V$.

**Proof:** 
- When $d\leqslant\lfloor\sqrt n\rfloor$, $\lfloor\frac{n}{d}\rfloor$ takes at most $d\leqslant \lfloor\sqrt n\rfloor$ distinct values.

- When $d > \lfloor\sqrt n\rfloor$, $\lfloor\frac{n}{d}\rfloor$ takes at most $\lfloor\frac{n}{d}\rfloor\leqslant \lfloor\sqrt n\rfloor$ distinct values.

In summary, $\lfloor\frac{n}{d}\rfloor$ takes no more than $2\lfloor\sqrt n\rfloor$ distinct values in total.

**QED**

---

## Number-Theoretic Block Decomposition

This technique is generally used to evaluate $\sum_{i=1}^n\lfloor\frac{n}{i}\rfloor$ and other sums involving $\left\lfloor\frac{n}{i}\right\rfloor$.

We want to convert the summation into a **counting** approach for fast evaluation:
$$
\sum_{i=1}^n\lfloor\frac{n}{i}\rfloor=\sum_{d=\lfloor\frac{n}{i}\rfloor} d\cdot f(d)
$$
where $f(d)=\sum\limits_{d=\lfloor\frac{n}{i}\rfloor}1=\sum_{i=1}^n[\lfloor\frac{n}{i}\rfloor=d]$, and "`[bool condition]`" (Iverson bracket) evaluates to $1$ if the boolean condition inside holds, and $0$ otherwise.

By **Lemma 2**, $d$ takes at most $2\lfloor\sqrt n\rfloor$ distinct values, so we only need to compute $f(d)$.

> Proposition 3 (Number-Theoretic Block Decomposition): Let $n\in\mathbb Z_{> 0}$ and $\forall i\leqslant n$; then $\max\{j:\lfloor\frac{n}{j}\rfloor=\lfloor\frac{n}{i}\rfloor\}=\left\lfloor\frac{n}{\left\lfloor\frac{n}{i}\right\rfloor}\right\rfloor$.

**Proof:** Let $k=\lfloor\frac{n}{i}\rfloor$ and suppose $\lfloor\frac{n}{j}\rfloor=k$. Then:
$$
\lfloor\frac{n}{j}\rfloor=k\iff k\leqslant\frac{n}{j} < k+1\iff \frac{1}{k+1} < \frac{j}{n}\leqslant \frac{1}{k}\iff \frac{n}{k+1} < j\leqslant\frac{n}{k}
$$
Since $j\in\mathbb Z_{> 0}$, we have $j_{\max}=\lfloor\frac{n}{k}\rfloor$. 

**QED**

Reference code:

```c++
for (int l = 1, r; l <= n; l = r + 1) {
	r = n / (n / l);
	ans += (n / l) * (r - l + 1);
}
```

Notice that the indices $i$ sharing the same value of $\lfloor\frac{n}{i}\rfloor$ form a contiguous interval $\left[i_{\min},\left\lfloor\frac{n}{\left\lfloor\frac{n}{i}\right\rfloor}\right\rfloor\right]$. Since there are at most $2\lfloor\sqrt n\rfloor$ such intervals, this method is called **number-theoretic block decomposition** (probably—just my guess).

The overall time complexity is $O(\sqrt n)$.

Similarly, single-variable multidimensional forms can also be evaluated using number-theoretic block decomposition, such as:

$$
\sum_{i=1}^{\min\{n,m\}}\left\lfloor\frac{n}{i}\right\rfloor\left\lfloor\frac{m}{i}\right\rfloor
$$

---

# Multiplicative Functions
## Definition

- Multiplicative function: $f(x)$ is multiplicative $\iff \forall x, y\in\mathbb Z_{> 0}, \text{gcd}(x, y)=1\Rightarrow f(xy)=f(x)f(y)$.

- Completely multiplicative function: $f(x)$ is completely multiplicative $\iff \forall x, y\in\mathbb Z_{> 0}\Rightarrow f(xy)=f(x)f(y)$.

It is easy to see that a (non-zero) multiplicative function must satisfy $f(1)=1$.

## Properties

Let $f(x)$ and $g(x)$ be multiplicative functions; then the functions obtained after the following transformations are also multiplicative:
$$
\begin{aligned}
h(x)&=f(x^n)\\h(x)&=f^n(x)\\h(x)&=f(x)g(x)\\h(x)&=\sum_{d|x}f(d)g(\frac{x}{d})
\end{aligned}
$$
Among these, the fourth is called the Dirichlet convolution; its proof is given below in [Dirichlet Convolution]().

Let $x=p_1^{\alpha_1}p_2^{\alpha_2}\cdots p_s^{\alpha_s}$;

then $f(x) = f(p_1^{\alpha_1})f(p_2^{\alpha_2})\cdots f(p_s^{\alpha_s})$, which shows that multiplicative functions allow us to reduce general problems to studying prime powers.

## Examples

The following functions are all multiplicative:

- Unit function: $\varepsilon(n)=[n=1]=\delta_{n, 1}$ (completely multiplicative)

- Identity function: $\text{Id}_k(n)=n^k$, with $\text{Id}_1(n)=\text{Id}(n)=n$ (completely multiplicative)

- Constant function: $1(n)=1$ (completely multiplicative)

- Divisor function: $\sigma_k(n)=\sum_{d|n}d^k$, with $\sigma_0(n)=\tau(n)\text{ or }d(n)=\sum_{d|n}1$ (number of divisors function)
$\sigma_1(n)=\sigma(n)=\sum_{d|n}d$ (sum of divisors function)

- Euler's totient function: $\varphi(n)=\sum_{i=1}^n[\text{gcd}(i, n)=1]$

- Möbius function: $\mu(n)=\begin{cases}1, & n=1;\\(-1)^r, & m\text{ is a product of }r\text{ distinct primes};\\0, & \texttt{otherwise}.\end{cases}$

The divisor function is multiplicative because $\sigma_k(n)=Id_k\ast 1$, which follows from Dirichlet convolution; see the Dirichlet Convolution section below.

Euler's totient function is multiplicative, which can be proven either by constructing reduced residue systems or directly from its explicit formula.

For the proof that the Möbius function is multiplicative, see [Möbius Function]() below.

# Dirichlet Convolution

## Definition

For two arithmetic functions ($\mathbb Z_{>0} \rightarrow \mathbb{C}$) $f(x)$ and $g(x)$, their Dirichlet convolution is defined as:
$$
h(x)=\sum_{d|x}f(d)g(\frac{x}{d})=\sum_{ab=x}f(a)g(b)
$$
This is written concisely as:
$$
h=f\ast g
$$
Dirichlet convolution is a fundamental operation on arithmetic functions, through which many of their properties are uncovered. (from OI Wiki)

## Properties

### Commutativity
$f\ast g=g\ast f$

The proof is straightforward and omitted.
### Associativity
$(f\ast g)\ast h=f\ast (g\ast h)$

**Proof:**
$$
\begin{aligned}
\left((f\ast g)\ast h\right)(n) &= \sum_{xc=n} (f\ast g)(x)\cdot h(c)\\
&= \sum_{xc=n}\sum_{ab=x}f(a)g(b)h(c)\\
&= \sum_{abc=n}f(a)g(b)h(c)\\
&= \sum_{abc=n}f(c)g(a)h(b)\\
&= \sum_{xc=n}f(c)\sum_{ab=x}g(a)h(b)\\
&= \sum_{xc=n}f(c)(g\ast h)(x)\\
&= \left(f\ast(g\ast h)\right)(n)\\
&& \square
\end{aligned}
$$
### Distributivity
$(f+g)\ast h=f\ast h+g\ast h$

**Proof:**
$$
\begin{aligned}
((f+g)\ast h)(n)&=\sum_{xy=n}(f+g)(x)\cdot h(y)\\
&=\sum_{xy=n}(f(x)+g(x))\cdot h(y)\\
&=\sum_{xy=n}(f(x)h(y)+g(x)h(y))\\
&=\sum_{xy=n}f(x)h(y)+\sum_{xy=n}g(x)h(y)\\
&=f\ast h+g\ast h
&& \square
\end{aligned}
$$
### Equality of Arithmetic Functions
> Proposition 1: Let $f, g$ be two arithmetic functions; then $f=g\iff \forall h\text{ an arithmetic function with }h(1)\neq 0,\ f\ast h=g\ast h$.

**Proof:** "$\Rightarrow$" is obvious.

"$\Leftarrow$":

Suppose for contradiction that $f\neq g$, and let $x$ be the smallest positive integer satisfying $f(x)\neq g(x)$.

Let $r=f\ast h-g\ast h=(f-g)\ast h$; then:
$$
r(x)=(f(x)-g(x))\ast h(x)=\sum_{d|x}(f(d)-g(d))h(\frac{x}{d})=(f(x)-g(x))h(1)\neq 0
$$
Hence $f\ast h-g\ast h\neq 0\Rightarrow f\ast h\neq g\ast h$, contradicting the assumption.

**QED**

---

### Identity Element

> The unit function $\varepsilon$ is the identity element of Dirichlet convolution.

That is, for any arithmetic function $f$, we have $f\ast \varepsilon=f$.

### Inverse Element

> Let $f(x)\neq 0$ be an arithmetic function. If there exists an arithmetic function $g(x)$ such that $f\ast g=\varepsilon$, then $g(x)$ is called the Dirichlet inverse of $f(x)$ (hereafter simply referred to as the "inverse").

Setting $x=1$, we have $1=\varepsilon(1)=f(1)\ast g(1)=\sum_{ab=1}f(a)g(b)=f(1)g(1)\Rightarrow g(1)=\frac{1}{f(1)}$, so a necessary condition for $f(x)$ to have an inverse is $f(1)\neq 0$ (and here $f(x)\neq 0$ at $1$).

**Uniqueness of the inverse:** Suppose $f(x)$ has two distinct inverses $g_1(x)$ and $g_2(x)$; then $f\ast g_1=\varepsilon=f\ast g_2$. By [Proposition 1](./#Equality-of-Arithmetic-Functions), $g_1=g_2$, contradicting the assumption. Thus, the inverse is unique.

We can construct the inverse of $f(x)$ explicitly:

$$
\begin{aligned}
&\varepsilon(x)=f\ast g=\sum_{d|x}f(d)g(\frac{x}{d})=\sum_{d|x, d\neq 1}f(d)g(\frac{x}{d})+f(1)g(x)\\
\Rightarrow & g(x)=\frac{\varepsilon(x)-\sum_{d|x, d\neq 1} f(d)g(\frac{x}{d})}{f(1)}\\
\Rightarrow & g(x)=
\begin{cases}
\frac{1}{f(1)}, & x=1;\\
-\frac{\sum_{d|x, d\neq1}f(d)g(\frac{x}{d})}{f(1)}, & \texttt{otherwise}.
\end{cases}
\end{aligned}
$$

Thus, the inverse of $f(x)$ can be computed recursively.

### The Dirichlet Convolution of Two Multiplicative Functions Is Multiplicative

> Proposition 2: Let $f(x)$ and $g(x)$ be multiplicative functions; then $f\ast g$ is also a multiplicative function.

**Proof:** Let $h=f\ast g$, and take $\forall x, y\in\mathbb Z_{>0},\ \text{gcd}(x, y)=1$. Then:
$$
\begin{aligned}
h(xy)&=\sum_{d|xy}f(d)g(\frac{xy}{d})\\
&\xlongequal[d_1d_2=d]{d_1|x, d_2|y}\sum_{d_1|x}\sum_{d_2|y}f(d_1d_2)g(\frac{x}{d_1}\cdot\frac{y}{d_2})\\
&=\sum_{d_1|x}\sum_{d_2|y}(f(d_1)g(\frac{x}{d_1})\cdot f(d_2)g(\frac{y}{d_2}))\\
&=\sum_{d_1|x}f(d_1)g(\frac{x}{d_1})\cdot \sum_{d_2|y}f(d_2)g(\frac{y}{d_2})\\
&=h(x)\cdot h(y)
&&\square
\end{aligned}
$$

### The Dirichlet Inverse of a Multiplicative Function Is Multiplicative

> Proposition 3: Let $f(x)$ be a multiplicative function; then its Dirichlet inverse $g(x)$ is also a multiplicative function.

**Proof:** Since $f(x)$ is multiplicative, $f(1)=1$, so $g(1)=\frac{1}{f(1)}=1$.

The proposition is equivalent to $\forall n, m\in\mathbb Z_{>0}, \text{gcd}(n, m)=1, g(nm)=g(n)g(m)$, which we prove by mathematical induction:

Induct on $nm$. When $nm=1$, we have $n=m=1$, so $g(nm)=g(1)=1=g(1)g(1)=g(n)g(m)$, and the statement holds.

Assume that for $\forall x, y\in\mathbb Z_{>0}, \text{gcd}(x,y)=1, xy < nm$, we have $g(xy)=g(x)g(y)$,

and neither $n$ nor $m$ equals $1$ (if $n=1$, then $g(nm)=g(m)=1\cdot g(m)=g(n)g(m)$, and vice versa).

Then by the [inverse formula](./#Inverse-Element), we have:
$$
\begin{aligned}
g(nm)&=-\sum_{d|nm, d\neq 1}f(d)g(\frac{nm}{d})\\
&=-\sum_{a|n,b|m,ab\neq1}f(ab)g(\frac{n}{a}\cdot\frac{m}{b})\\
&\xlongequal{\text{by hypothesis}}-\sum_{a|n,b|m,ab\neq1}f(a)g(\frac{n}{a})f(b)g(\frac{m}{b})\\
&=f(1)g(n)g(m)-\sum_{a|n}\sum_{b|m}f(a)g(\frac{n}{a})f(b)g(\frac{m}{b})\\
&=g(n)g(m)-\sum_{a|n}f(a)g(\frac{n}{a})-\sum_{b|m}f(b)g(\frac{m}{b})\\
&=g(n)g(m)-f\ast g(n)-f\ast g(m)\\
&=g(n)g(m)-\varepsilon(n)-\varepsilon(m)\\
&=g(n)g(m)\\
\end{aligned}
$$
Hence the statement holds.

In conclusion, the Dirichlet inverse of a multiplicative function $f$ is multiplicative.

**QED**

---

## Examples
The following examples are applications of the properties of Dirichlet convolution:
$$
\begin{aligned}
d = 1\ast 1&\iff d(n)=\sum_{d|n}1\\
\sigma = \text{Id}\ast 1&\iff \sigma(n)=\sum_{d|n}d\\
\text{Id} = \varphi\ast 1&\iff n=\sum_{d|n}\varphi(d)
\end{aligned}
$$

> Use the properties of Dirichlet convolution to prove that $\varphi\ast 1=\text{Id}$.

**Proof:** Since both $\varphi$ and $1$ are multiplicative functions, their Dirichlet convolution is also multiplicative. Thus, it suffices to prove that:

$\forall p, c\in\mathbb Z_{>0},\ p\text{ prime},\ (\varphi\ast 1)(p^c) = \text{Id}(p^c)$. Indeed:
$$
\begin{aligned}
\varphi\ast 1&=\sum_{d|p^c}\varphi(d)\\
&=\varphi(1)+\varphi(p)+\cdots+\varphi(p^c)\\
&=1+p-1+p(p-1)+\cdot+p^{c-1}(p-1)\\
&=1+(p-1)(1+p+p^2+\cdots+p^{c-1})\\
&=1+(p-1)\cdot\frac{1-p^c}{1-p}\\
&=1+p^c-1\\
&=p^c
&&\square
\end{aligned}
$$

# Möbius Function

## Definition

$\mu(n)$ denotes the Möbius function, defined as:
$$
\mu(n)=\begin{cases}
1, &n=1;\\
(-1)^k, &n\text{ is a product of }k\text{ distinct primes};\\
0, &\texttt{otherwise}.
\end{cases}
$$
Explanation:

1. $\mu(1)=1$

2. When $n\neq 1$, if $n=p_1p_2\cdots p_k$ where $p_i$ are pairwise distinct primes, then $\mu(n)=(-1)^k$; otherwise $\mu(n)=0$.

## Properties

> Proposition 4: The Möbius function is the Dirichlet inverse of the constant function $1(x)$: $\mu \ast 1 = \varepsilon\iff\sum_{d|x}\mu(d)=\varepsilon(x)$.

**Proof:**

**Method 1:** (Using the definition of the Dirichlet inverse and properties of multiplicative functions)

Let $g(x)$ be the Dirichlet inverse of the constant function $1(x)$. By the definition of the Dirichlet inverse:
$$
g(x)=\begin{cases}
1, & x=1;\\
-\sum_{d|x, d\neq1}g(\frac{x}{d}), & otherwise.
\end{cases}
$$

Then we have:

1. $g(1)=1$.

2. If $x=p$, then $g(p)=-g(1)=-1$. Furthermore, since $g(x)$ is multiplicative, $g(p_1p_2\cdots p_k)=g(p_1)g(p_2)\cdots g(p_k)=(-1)^k$.

3. If $x=p^k$, by induction we obtain:
$$
\begin{aligned}
g(p^2)&=-(g(1)+g(p))=-(1-1)=0\\ g(p^3)&=-(g(1)+g(p)+g(p^2))=-(1-1+0)=0\\
\ldots\\ g(p^k)&=-(g(1)+g(p)+\cdots+g(p^{k-1}))=-(1-1+0+\cdots+0)=0
\end{aligned}
$$
Therefore, $g(x)=\mu(x)\Rightarrow \mu\ast 1=\varepsilon$.

**QED**

**Method 2:** (Using expansion and the binomial theorem)

The original statement is equivalent to proving $\displaystyle \sum_{d|x}\mu(d)=\varepsilon(x)$.

Let $\displaystyle x=\prod_{i=1}^k p_i^{\alpha_i}$ and $x'=\prod_{i=1}^kp_i$.

- When $k=0$, i.e., $x=1$, we have $\displaystyle \sum_{d|1}\mu(d)=\mu(1)=1$.

- When $k\neq 0$, we have:
$$
\sum_{d|x}\mu(d)=\sum_{d|x'}\mu(d)=\sum_{i=0}^k\binom{k}{i}(-1)^i=(-1+1)^k=0
$$

In summary, $\sum_{d|x}\mu(d)=\varepsilon(x)$, so the proposition is proved.

**QED**

> Corollary 5: $\sum_{d|\text{gcd}(i, j)}\mu(d)=[\text{gcd}(i,j)=1]$

**Proof:** Apply **Proposition 4** with $x=\text{gcd}(i,j)$. **QED**

## Linear Sieve for the Möbius Function

Since the $\mu$ function is multiplicative, we can compute the Möbius function using a linear sieve (virtually all multiplicative functions can be computed via a linear sieve).
{% spoiler Code %}
```c++
int mu[N];
bool vis[N];
vector<int> prim;
void getmu(int n) {
	mu[1] = 1;
	for (int i = 2; i <= n; i++) {
		if (!vis[i]) {
			prim.pb(i);
			mu[i] = -1;
		}
		for (auto j : prim) {
			int t = i * j;
			if (t > n) break;
			vis[t] = 1;
			if (i % j == 0) {
				mu[t] = 0;
				break;
			}
			mu[t] = -mu[i];
		}
	}
}
```
{% endspoiler %}

# Möbius Inversion
## Formulas
> Proposition 6: (Möbius Inversion) Let $f(n)$ and $g(n)$ be two arithmetic functions.
If $\displaystyle f(n)=\sum_{d|n}g(d)$, then $\displaystyle g(n)=\sum_{d|n}\mu(d)f(\frac{n}{d})$.
If $\displaystyle f(n)=\sum_{n|d}g(d)$, then $\displaystyle g(n)=\sum_{n|d}\mu(\frac{d}{n})f(d)$.

**Proof:** First formula:
$$
\begin{aligned}
f(n)=\sum_{d|n}g(d)&\iff f=g\ast 1\\
&\iff f\ast\mu=g\ast 1\ast\mu=g\\
&\iff \sum_{d|n}\mu(d)f(\frac{n}{d})=g(n)
\end{aligned}
$$

Second formula: Apply a number-theoretic transformation to the right-hand side and derive the inverse relation backwards.
$$
\begin{aligned}
\sum_{n|d}\mu(\frac{d}{n})f(d)&=\sum_{k=1}^\infty\mu(k)f(kn)\\
&=\sum_{k=1}^\infty\mu(k)\sum_{kn|d}g(d)\\
&=\sum_{n|d}g(d)\sum_{k|\frac{d}{n}}\mu(k)\\
&=\sum_{n|d}g(d)\varepsilon(\frac{d}{n})\\
&\xlongequal{d=n}g(n)\\
&&\square
\end{aligned}
$$

# Applications

Möbius inversion is frequently used on problems involving $\text{gcd}$, combined with two key techniques: **factoring out the common divisor** and **number-theoretic block decomposition**.

Number-theoretic block decomposition has already been introduced above; below we introduce the method of factoring out the common divisor.

## Factoring Out the Common Divisor

Given a three-variable arithmetic function $f(d, i, j)$, to evaluate $\sum_{i=1}^n\sum_{j=1}^m\sum_{d|\text{gcd}(i, j)}f(d, i, j)$, we change the order of summation and enumerate the common divisor $d$ first:

$$
\begin{aligned}
\sum_{i=1}^n\sum_{j=1}^m\sum_{d|\text{gcd}(i, j)}f(d, i, j)&=\sum_{d=1}^\infty\sum_{i=1}^n[d|i]\sum_{j=1}^m[d|j]\cdot f(d,i,j)\\
&\xlongequal{i=xd, j=yd}\sum_{d=1}^{\infty}\sum_{xd=1}^n[d|dx]\sum_{yd=1}^m[d|dy]\cdot f(d, xd, yd)\\
&=\sum_{d=1}^\infty\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}1\sum_{y=1}^{\left\lfloor\frac{m}{d}\right\rfloor}1\cdot f(d,xd,yd)\\
&=\sum_{d=1}^{\min(n,m)}\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\sum_{y=1}^{\left\lfloor\frac{m}{d}\right\rfloor}f(d,xd,yd)
\end{aligned}
$$

Similarly, we can obtain other analogous identities:
$$
\begin{aligned}
\sum_{i=1}^n\sum_{d|i} f(d, i)&=\sum_{d=1}^n\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}f(d, xd)\\
\sum_{i=1}^n\sum_{j=1}^m\sum_{k=1}^l\sum_{d|\text{gcd}(i, j, k)}f(d,i,j,k)&=\sum_{d=1}^{\min(n,m,l)}\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\sum_{y=1}^{\left\lfloor\frac{m}{d}\right\rfloor}\sum_{z=1}^{\left\lfloor\frac{l}{d}\right\rfloor}f(d,xd,yd,zd)\\
&\cdots
\end{aligned}
$$

## Practice Problems

Below are links to problem solutions on this blog, complete with derivations.

1. [Luogu P2522 [HAOI2011] Problem b](/posts/64029-en/)

2. [Luogu P2398 GCD SUM](/posts/28234-en/)

3. [SPOJ 5971 LCMSUM - LCM Sum](/posts/49145-en/)

4. [Luogu P1829 [National Training Team] Crash's Number Table / JZPTAB](/posts/2613-en/)

5. [Luogu P3327 [SDOI2015] Sum of Number of Divisors](/posts/45770-en/)

6. [Luogu P5176 Common Divisor](/posts/1294-en/)
