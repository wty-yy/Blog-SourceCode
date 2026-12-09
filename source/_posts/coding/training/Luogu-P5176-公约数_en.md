---
title: Luogu P5176 Common Divisor
hide: true
lang: en
math: true
category:
  - coding
  - training
tags:
  - Mobius
  - Dirichlet Convolution
abbrlink: 1294-en
date: 2021-08-21 08:53:36
index_img:
banner_img:
---

[P5176 Common Divisor](https://www.luogu.com.cn/problem/P5176)

# Problem Statement

There are $T$ test cases. Each test case gives $n, m, p$, and asks for:
$$
\sum_{i=1}^n\sum_{j=1}^m\sum_{k=1}^p\text{gcd}(i\cdot j,i\cdot k,j\cdot k)\times \gcd(i,j,k)\times \left(\frac{\gcd(i,j)}{\gcd(i,k)\times \gcd(j,k)}+\frac{\gcd(i,k)}{\gcd(i,j)\times \gcd(j,k)}+\frac{\gcd(j,k)}{\gcd(i,j)\times \gcd(i,k)}\right)
$$
Take the answer modulo $10^9+7$.

Constraints: $10^7\leqslant n, m, p\leqslant 2\times 10^7$

# Solution

First, observe the following identity:
$$
\text{gcd}(ij, ik, jk) = \frac{\text{gcd}(i, j)\cdot \text{gcd}(j, k)\cdot\text{gcd}(i, k)}{\text{gcd}(i, j, k)}
$$
**Proof:**

The problem can be reduced to analyzing the exponent of a single prime factor.

Suppose $i, j, k$ contain factors $p^a,p^b,p^c$ respectively. Without loss of generality, assume $a\leqslant b\leqslant c$.

Then for this prime $p$, $\text{gcd}(ij, ik, jk) = \min(a+b, b+c, a+c)=a+b$

$\frac{\text{gcd}(i, j)\text{gcd}(j,k)\text{gcd}(i,k)}{\text{gcd}(i,j,k)}=\min(a,b)+\min(b,c)+\min(a,c)-\min(a, b, c)=a+b+a-a=a+b$

It is easy to see the identity: $\min(a+b,b+c,a+c)=\min(a,b)+\min(b,c)+\min(a,c)-\min(a,b,c)$

Explanation: The **left-hand side** represents the sum of the two smallest numbers among $a,b,c$. These two smallest numbers can also be expressed as:

- The smallest number can be represented as $\min(a,b,c)$
- The second smallest number can be represented as $\min(a,b)+\min(b,c)+\min(a,c)-2\min(a,b,c)$

Adding these two representations together yields the **right-hand side**.

**QED**

Thus, we can transform the original expression:
$$
\begin{gathered}
\begin{aligned}
\text{Original}&=\sum_{i=1}^n\sum_{j=1}^m\sum_{k=1}^p\text{gcd}(i,j)^2+\text{gcd}(i,k)^2+\text{gcd}(j,k)^2\\
&=p\sum_{i=1}^n\sum_{j=1}^m\text{gcd}(i,j)^2+m\sum_{i=1}^n\sum_{k=1}^p\text{gcd}(i,k)^2+n\sum_{j=1}^m\sum_{k=1}^p\text{gcd}(j,k)^2\\
\end{aligned}\\
\text{Let } f(n, m) = \sum_{i=1}^n\sum_{j=1}^m\text{gcd}(i,j)^2\\
\text{Original}=p\cdot f(n, m)+m\cdot f(n, p)+n\cdot f(m, p)
\end{gathered}
$$
The problem reduces to computing $g(n, m)$.
$$
\begin{gathered}
\begin{aligned}
g(n,m)&=\sum_{i=1}^n\sum_{j=1}^m\text{gcd}(i,j)^2\\
&=\sum_{d=1}^{\min(n,m)}\sum_{i=1}^n\sum_{j=1}^m[\text{gcd}(i, j)=d]\cdot d^2\\
&=\sum_{d=1}^{\min(n,m)}d^2\sum_{i=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\sum_{j=1}^{\left\lfloor\frac{m}{d}\right\rfloor}[\text{gcd}(i,j)=1]\\
&=\sum_{d=1}^{\min(n,m)}d^2\sum_{i=1}^{\left\lfloor\frac{n}{d}\right\rfloor}\sum_{j=1}^{\left\lfloor\frac{m}{d}\right\rfloor}\sum_{t|\text{gcd}(i,j)}\mu(t)\\
&=\sum_{d=1}^{\min(n,m)}d^2\sum_{t=1}^{\min(\left\lfloor\frac{n}{d}\right\rfloor,\left\lfloor\frac{m}{d}\right\rfloor)}\mu(t)\sum_{i=1}^{\left\lfloor\frac{n}{dt}\right\rfloor}\sum_{j=1}^{\left\lfloor\frac{m}{dt}\right\rfloor}1\\
&=\sum_{d=1}^{\min(n,m)}d^2\sum_{t=1}^{\min(\left\lfloor\frac{n}{d}\right\rfloor,\left\lfloor\frac{m}{d}\right\rfloor)}\mu(t)\left\lfloor\frac{n}{dt}\right\rfloor\left\lfloor\frac{m}{dt}\right\rfloor\\
&\xlongequal{\text{Let }T=dt}\sum_{T=1}^{\min(n, m)}\left\lfloor\frac{n}{T}\right\rfloor\left\lfloor\frac{m}{T}\right\rfloor\sum_{d|T}d^2\mu(\frac{T}{d})\\
\end{aligned}\\
\text{Let } g(n)=\sum_{d|n}d^2\mu(\frac{n}{d})\\
\text{Original}=\sum_{T=1}^{\min(n,m)}\left\lfloor\frac{n}{T}\right\rfloor\left\lfloor\frac{m}{T}\right\rfloor g(T)
\end{gathered}
$$
Here, the substitution $T=dt$ is inspired by Du's sieve (Dujiao sieve).

Therefore, if we can precompute $g(n)$, each query can be answered in $O(\sqrt N)$ time using **number-theoretic block partitioning**.

Notice that $g = \text{Id}^2\ast\mu$, so $g$ is a multiplicative function. Since multiplicative functions can generally be computed with a linear sieve, we derive its recurrence below, similar to the **linear sieve method** in [LCMSUM - LCM Sum](/posts/49145-en/):

- $g(1)=1$

- $g(p)=\mu(p)+p^2\mu(1)=p^2-1$

- $\begin{aligned}g(p^k)&=\mu(p^k)+p^2\mu(p^{k-1})+p^4\mu(p^{k-2})+\cdots+p^{2(k-1)}\mu(p)+p^{2k}\mu(1)\\&=0+\cdots+0-p^{2(k-1)}+p^{2k}\\&=p^{2k-2}(p^2-1)\end{aligned}$

Let $i=a\cdot p^k, (\text{gcd}(a,p)=1,k\geqslant 1)$, and derive the recurrence for $g(i\cdot p)$.
$$
\begin{aligned}
&g(i\cdot p)=g(a)g(p^{k+1})=g(a)p^{2k}(p^2-1)\\
&g(i)=g(a)g(p^k)=g(a)p^{2k-2}(p^2-1)\\
\Rightarrow &g(i\cdot p)=p^2\cdot g(i)
\end{aligned}
$$
Thus, we can compute the recurrence using a linear sieve.

Total complexity: $O(T\sqrt n)$.
{% spoiler Show/Hide Code %}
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
const int P = 1e9 + 7;
const int N = 2e7 + 10;
int g[N], sum[N];
bool vis[N];
vi prim;
void Euler(int n) {
	g[1] = sum[1] = 1;
	for (int i = 2; i <= n; i++) {
		if (!vis[i]) {
			prim.pb(i);
			g[i] = (i * i - 1 + P) % P;
		}
		for (auto j : prim) {
			int t = i * j;
			if (t > n) break;
			vis[t] = 1;
			if (i % j == 0) {
				g[t] = (j * j % P * g[i] % P);
				break;
			}
			g[t] = g[i] * g[j] % P;
		}
		sum[i] = sum[i-1] + g[i];
	}
}
int calc(int n, int m) {
	int mn = min(n, m), ret = 0;
	for (int l = 1, r; l <= mn; l = r + 1) {
		r = min(n / (n / l), m / (m / l));
		ret = (ret + (n / l) * (m / l) % P * (sum[r] - sum[l-1] + P) % P) % P;
	}
	return ret;
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	Euler(2e7);
	int T;
	cin >> T;
	while (T--) {
		int n, m, p;
		cin >> n >> m >> p;
		cout << (p * calc(n, m) % P + m * calc(n, p) % P + n * calc(m, p) % P) % P << '\n';
	}
	return 0;
}
```
{% endspoiler %}