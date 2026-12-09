---
title: SP5971 LCMSUM
hide: true
lang: en
math: true
abbrlink: 49145-en
date: 2021-08-17 11:59:01
index_img:
banner_img:
category:
 - coding
 - training
tags: [Number Theory, Dirichlet Convolution]
---

Official link: [LCMSUM - LCM Sum](https://www.spoj.com/problems/LCMSUM/)

Luogu mirror link: [SP5971 LCMSUM - LCM Sum](https://www.luogu.com.cn/problem/SP5971)

# Problem Statement

There are $T$ queries. For each query, given $n$, compute

$$
\sum_{i=1}^n\text{lcm}(i, n)
$$

$1\leqslant T\leqslant 3\times10^5$
$1\leqslant n\leqslant 10^6$

# Approach

Derive the formula:
$$
\begin{aligned}
\sum_{i=1}^n\text{lcm}(i,m)&=\sum_{i=1}^n\frac{i\cdot n}{\text{gcd}(i,n)}\\
&=\sum_{d|n}\sum_{i=1}^n\frac{i\cdot n}{d}[\text{gcd}(i,n)=d]\\
&=\sum_{d|n}\sum_{i=1}^n\frac{i\cdot n}{d}[\text{gcd}(\frac{i}{d}, \frac{n}{d})=1]\\
&\xlongequal{i=\frac{i}{d}}\sum_{d|n}\sum_{i=1}^{\frac{n}{d}}i\cdot n[\text{gcd}(i, \frac{n}{d})=1]\\
&=n\sum_{d|n}\sum_{i=1}^di\cdot[\text{gcd}(i, d)=1]
\end{aligned}
$$

Let $f(d)=\sum_{i=1}^di\cdot[\text{gcd}(i, d)=1]$. Below are two ways to simplify $f(d)$:

**Method 1:** Using properties of a reduced residue system:

When $d=1$: $f(1)=1$

When $d\neq 1$:

If $\text{gcd}(i, d) = 1$, then $\text{gcd}(d-i,d)=1$. This shows that the elements in the reduced residue system always come in pairs whose sum is exactly $d$, and the size of the reduced residue system is $\varphi(d)$ (which also explains why $\varphi(d)$ is always even).

Therefore, $\displaystyle f(d)=\frac{\varphi(d)\cdot d}{2}$

**Method 2:** Using Dirichlet convolution transformations:
$$
\begin{aligned}
f(n)&=\sum_{i=1}^di\cdot[\text{gcd}(i, d)=1]\\
&=\sum_{i=1}^di\cdot\sum_{t|\text{gcd}(i,d)}\mu(t)\\
&=\sum_{t|d}\sum_{i=1}^d[t|i]\cdot i\cdot \mu(t)\\
&=\sum_{t|d}\sum_{i=1}^{\frac{d}{t}}it\cdot \mu(t)\\
&=\sum_{t|d}t\cdot\mu(t)\sum_{i=1}^{\frac{d}{t}}i\\
&=\sum_{t|d}\mu(t)\cdot t\cdot\frac{(1+\frac{d}{t})\frac{d}{t}}{2}\\
&=\sum_{t|d}\mu(t)\cdot\frac{(1+\frac{d}{t})d}{2}\\
&=\frac{d}{2}\cdot\sum_{t|d}(\mu(t)+\mu(t)\cdot\frac{d}{t})\\
&=\frac{d}{2}\cdot((\mu\ast\texttt{1})(d)+(\mu\ast\text{Id})(d))\\
&=\frac{d}{2}\cdot(\varepsilon(d)+\varphi(d))
\end{aligned}
$$
For the arithmetic functions $\varepsilon, \mu, \texttt{1}, \text{Id}$ used above, see [Multiplicative Functions — Examples](/posts/61065-en/).

Both derivations give the same result, and the first one is clearly much simpler.

Thus the problem ultimately reduces to computing:
$$
\frac{n}{2}(\sum_{d|n}d\cdot\varphi(d)+1)
$$

Let $g(n)=\sum_{d|n}d\cdot\varphi(d)$.

Again, there are two ways to compute $g(n)$:

**Method 1:** Direct enumeration (complexity $O(NlogN)$):

Compute $\varphi$ using a linear sieve, and then iterate over multiples of $d$ directly.
```c++
	for (int i = 1; i <= n; i++) {
		for (int j = 1; j * i <= n; j++) {
			g[i*j] += i * phi[i];
		}
	}
```

**Method 2:** Linear sieve (complexity $O(N)$):

It is easy to verify that $g(n)$ is a multiplicative function, so we can compute it directly with a linear sieve. First evaluate a few special cases:

- $g(1)=1$

- $g(p)=\varphi(1)\cdot1+\varphi(p)\cdot p=p(p-1)+1$

- $g(p^k)=1+\sum_{i=1}^k\varphi(p^i)\cdot p^i=1+\sum_{i=1}^k (p-1)p^{2i-1}$

Suppose $i=a\cdot p^w, w\geqslant1, \text{gcd}(a, p)=1$. When computing $g(i\cdot p)$ in the linear sieve, we have:
$$
\begin{aligned}
g(i\cdot p)&=g(a)\cdot g(p^{w+1})\\
g(i)&=g(a)\cdot g(p^w)\\
\Rightarrow g(i\cdot p)-g(i)&=g(a)\cdot (p-1)p^{2w+1}\\
\text{Similarly, }\Rightarrow g(i)-g(\frac{i}{p})&=g(a)\cdot (p-1)p^{2w-1}\\
&\text{Eliminate }g(a)\\
\Rightarrow g(i\cdot p)&=g(i)+(g(i)-g(\frac{i}{p}))\cdot p^2
\end{aligned}
$$

The overall time complexity is $O(N)$. The implementation below uses the linear sieve approach.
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
const int P = 998244353;
const int N = 1e6 + 10;
int g[N];
bool vis[N];
vi prim;
void Euler(int n) {
	g[1] = 1;
	for (int i = 2; i <= n; i++) {
		if (!vis[i]) {
			prim.pb(i);
			g[i] = i * i - i + 1;
		}
		for (auto j : prim) {
			int t = j * i;
			if (t > n) break;
			vis[t] = 1;
			if (i % j == 0) {
				g[t] = g[i] + (g[i] - g[i/j]) * j * j;
				break;
			}
			g[t] = g[i] * g[j];
		}
	}
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	Euler(1e6);
	int T;
	cin >> T;
	while (T--) {
		int n;
		cin >> n;
		cout << (n * (g[n] + 1) / 2) << '\n';
	}
	return 0;
}
```
{% endspoiler %}
