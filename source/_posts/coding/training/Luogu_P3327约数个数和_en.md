---
title: 'Luogu P3327 [SDOI2015] Sum of Divisor Counts'
hide: true
lang: en
math: true
category:
  - coding
  - training
tags:
  - Number Theory
  - Mobius
  - Dirichlet Convolution
abbrlink: 45770-en
date: 2021-08-20 08:26:54
index_img:
banner_img:
---

[P3327 [SDOI2015] Sum of Divisor Counts](https://www.luogu.com.cn/problem/P3327)

# Problem Statement

There are $T$ test cases. Each test case gives $n$ and $m$, and asks for
$$
\sum_{i=1}^n\sum_{j=1}^md(ij)
$$
where $d(n)=\sum_{i|n}1$ is the number of divisors of $n$.

Constraints: $1\leqslant T,n,m\leqslant 5\times10^4$

# Approach

The key step is to recognize the following identity:
$$
d(ij)=\sum_{x|i}\sum_{y|j}[\text{gcd}(x, y) = 1]
$$
**Proof:** Let $i = p_1^{\alpha_1}p_2^{\alpha_2}\cdots p_s^{\alpha_s}$ and $j = p_1^{\beta_1}p_2^{\beta_2}\cdots p_s^{\beta_s}$, where $p_1,p_2,\ldots,p_s$ are pairwise distinct primes and $\alpha_k, \beta_k\geqslant 0$.

Then $ij = p_1^{\alpha_1+\beta_1}p_2^{\alpha_2+\beta_2}\cdots p_s^{\alpha_s+\beta_s}$. Since the number of divisors can be expressed in terms of the prime exponents in the canonical factorization, we have:
$$
d(ij)=(\alpha_1+\beta_1+1)(\alpha_2+\beta_2+1)\cdots(\alpha_s+\beta_s+1)
$$
Now consider how to generate the divisors of $ij$ without repetition using divisors $x$ of $i$ and $y$ of $j$.

For each $p_k$ ($1\leqslant k\leqslant s$), when $\text{gcd}(x, y)=1$, $x$ can range over up to $\alpha_k$ factors of $p_k$, $y$ can range over up to $\beta_k$ factors of $p_k$, and the case where neither $x$ nor $y$ contains $p_k$ accounts for the $+1$. Combined, the total count is $\alpha_k+\beta_k+1$.

Since this holds for every $p_k$, the identity above follows.

**QED**

Next, we manipulate the summation:
$$
\begin{gathered}
\begin{aligned}
&\sum_{i=1}^n\sum_{j=1}^m\sum_{x|i}\sum_{y|j}[\text{gcd}(x, y)=1]\\
=&\sum_{i=1}^n\sum_{j=1}^m\sum_{x|i}\sum_{y|j}\sum_{d|\text{gcd}(x, y)}\mu(d)\\
=&\sum_{d=1}^{\min(n, m)}\mu(d)\sum_{i=1}^n\sum_{j=1}^m\sum_{x|i}\sum_{y|j}[d|\text{gcd}(x,y)]\\
=&\sum_{d=1}^{\min(n, m)}\mu(d)\sum_{x=1}^n\sum_{y=1}^m\sum_{i=1}^{\left\lfloor\frac{n}{x}\right\rfloor}\sum_{j=1}^{\left\lfloor\frac{m}{y}\right\rfloor}[d|\text{gcd}(x,y)]\\
\xlongequal{x=x/d, y=y/d}&\sum_{d=1}^{\min(n, m)}\mu(d)\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\sum_{y=1}^{\left\lfloor\frac{m}{d}\right\rfloor}\sum_{i=1}^{\left\lfloor\frac{n}{xd}\right\rfloor}\sum_{j=1}^{\left\lfloor\frac{m}{yd}\right\rfloor}1\\
=&\sum_{d=1}^{\min(n, m)}\mu(d)\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\sum_{i=1}^{\left\lfloor\frac{n}{xd}\right\rfloor}1\sum_{y=1}^{\left\lfloor\frac{m}{d}\right\rfloor}\sum_{j=1}^{\left\lfloor\frac{m}{yd}\right\rfloor}1\\
=&\sum_{d=1}^{\min(n, m)}\mu(d)\sum_{x=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\left\lfloor\frac{n}{dx}\right\rfloor\sum_{y=1}^{\left\lfloor\frac{m}{d}\right\rfloor}\left\lfloor\frac{m}{yd}\right\rfloor\\
\end{aligned}\\
\text{Let } g(n)=\sum_{i=1}^n\left\lfloor\frac{n}{i}\right\rfloor\\
\begin{aligned}
\text{Original expression}&=\sum_{d=1}^{\min(n, m)}\mu(d)g(\left\lfloor\frac{n}{d}\right\rfloor)g(\left\lfloor\frac{m}{d}\right\rfloor)
\end{aligned}
\end{gathered}
$$

Thus, we can precompute $g(n)$ for $1\leqslant n\leqslant 5\times10^4$ in $O(N\sqrt N)$ time.

Then, for each $(n, m)$ query, we apply harmonic lemma (integer division blocking) in $O(T\sqrt N)$ time.

The total time complexity is $O(N\sqrt N)$.
{% spoiler Code %}
```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
#define int ll
#define vi vector<int>
#define vii vector<vi >
#define pii pair<int, int>
#define vp vector<pii >
#define vip vector<vp >
#define mkp make_pair
#define pb push_back
#define Case(x) cout << "Case #" << x << ": "
using namespace std;
const int INF = 0x3f3f3f3f;
const int P = 998244353;
const int N = 5e4 + 10;
int mu[N], sum[N], g[N];
bool vis[N];
vi prim;
void Euler(int n) {
	mu[1] = sum[1] = 1;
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
		sum[i] = sum[i-1] + mu[i];
	}
	for (int i = 1; i <= n; i++) {
		for (int l = 1, r; l <= i; l = r + 1) {
			r = i / (i / l);
			g[i] += (r - l + 1) * (i / l);
		}
	}
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	Euler(5e4);
	int T;
	cin >> T;
	while (T--) {
		int n, m, ans = 0;
		cin >> n >> m;
		int mn = min(n, m);
		for (int l = 1, r; l <= mn; l = r + 1) {
			r = min(n / (n / l), m / (m / l));
			ans += (sum[r] - sum[l-1]) * g[n/l] * g[m/l];
		}
		cout << ans << '\n';
	}
	return 0;
}
```
{% endspoiler %}