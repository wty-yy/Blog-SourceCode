---
title: ABC212
hide: true
lang: en
math: true
category:
  - coding
  - atcoder
tags: [dp, Graph Theory, Tree, Number Theory, Primitive Root]
abbrlink: 4194-en
date: 2021-08-07 23:08:38
index_img:
banner_img:
---

[AtCoder Beginner Contest 212](https://atcoder.jp/contests/abc212)

# E - Safety Journey

## Problem Statement

Given a complete graph with $N(N\leqslant 5000)$ vertices numbered from $1$ to $N$, remove $M(M\leqslant 5000)$ edges from it. Starting from vertex $1$, count the total number of ways to pass through $K(K\leqslant 5000)$ vertices and return to vertex $1$ (modulo $998244353$).

## Solution

At first, I thought about computing the answer directly by raising the adjacency matrix to the $K$-th power, but matrix multiplication is hard to optimize here.

This kind of counting problem can be solved with dynamic programming. Let the vertices visited along a walk be $A_0,A_1,\ldots,A_K(A_0=A_K=1)$.

Let $f(i,j)$ be the total number of ways to arrive at city $j$ after $i$ steps, i.e., $A_i=j$.

The transition equation is:
$$
f(i+1,j)=\sum_{k\in S_j}f(i,k)
$$
where $S_j$ is the set of other vertices reachable from vertex $j$.

However, each transition takes $O(N)$ time, giving a total complexity of $O(N^2K)$, which does not make use of the constraint on $M$.

We can utilize $M$ by considering the complement set.

Let $\bar{S_j}$ be the set of vertices that cannot be reached from vertex $j$.

Then the transition equation can be rewritten as:
$$
f(i+1,j)=\sum_{1\leqslant k\leqslant n}f(i,k)-\sum_{k\in\bar{S_j}}f(i,k)
$$

With this, computing all transitions for the second dimension takes $O(N+2M)$ time, so the total complexity becomes $O(N^2+2MN)$, which easily passes.

Initialization: $f(0,i)=\delta_{i,1}=\begin{cases}1\quad i=1\\ 0\quad otherwise\end{cases}$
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
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n, m, k;
	cin >> n >> m >> k;
	vii a(n+1);
	for (int i = 0; i < m; i++) {
		int u, v;
		cin >> u >> v;
		a[u].pb(v);
		a[v].pb(u);
	}
	vii dp(k+1, vi(n+1));
	dp[0][1] = 1;
	for (int i = 0; i < k; i++) {
		int sum = 0;
		for (int j = 1; j <= n; j++) {
			sum = (sum + dp[i][j]) % P;
		}
		for (int j = 1; j <= n; j++) {
			dp[i+1][j] = (sum - dp[i][j] + P) % P; //注意自身不能到达自身
			for (auto k : a[j]) {
				dp[i+1][j] = (dp[i+1][j] - dp[i][k] + P) % P;
			}
		}
	}
	cout << dp[k][1] << '\n';
	return 0;
}
```
{% endspoiler %}

# F - Greedy Takahashi

## Problem Statement

There are $N$ cities numbered from $1$ to $N$ and $M$ buses. Each bus has four parameters $a$, $b$, $s$, and $t$, representing a bus that departs from city $a$ at time $s+0.5$ and arrives at city $b$ at time $t+0.5$.

A traveler always boards the earliest available bus from his current city to go to the next city, repeating this process until no more buses can be taken. The input guarantees that all $s$ values are distinct, meaning his choice is unique at every step.

There are $Q$ queries. Each query provides $x$, $y$, and $z$, meaning the traveler is at city $y$ at time $x$, and asks for the traveler's location at time $z$. If he is currently on a bus, output the corresponding cities $a$ and $b$ of that bus; otherwise, output the city number he is currently in.

$N,M,Q\leqslant 10^5$

## Solution

Because of the traveler's rule for selecting buses, every choice is unique, which means the transition relationship between buses is uniquely determined.

After taking bus $A$, if there is a next bus $B$, then $B$ must be unique.
We can view this as a directed edge connecting $A$ to $B$.
Every bus then has a unique successor.
Thus, these buses form a tree.

Finding where the traveler ends up at the target time can be done using binary lifting on the tree, with careful attention to boundary conditions.

Time complexity: $O(QlogN)$
{% spoiler Code %}
```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
//#define int ll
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
const int MOD = 998244353;
const int M = 1e5 + 10;
struct Bus {
	int a, b, s, t;
};
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n, m, Q;
	cin >> n >> m >> Q;
	vector<Bus> bus(m);
	vip star(n+1);
	for (int i = 0; i < m; i++) {
		cin >> bus[i].a >> bus[i].b >> bus[i].s >> bus[i].t;
		star[bus[i].a].pb({bus[i].s, i});
	}
	for (auto &p : star) sort(p.begin(), p.end());
	vii jp(m, vi(20));
	for (int i = 0; i < m; i++) {
		auto it = lower_bound(star[bus[i].b].begin(), star[bus[i].b].end(), mkp(bus[i].t, -1));
		if (it == star[bus[i].b].end()) {
			jp[i][0] = i;
		} else {
			jp[i][0] = it->second;
		}
	}
	for (int j = 1; j < 20; j++) {
		for (int i = 0; i < m; i++) {
			jp[i][j] = jp[jp[i][j-1]][j-1];
		}
	}
	while (Q--) {
		int x, y, z;
		cin >> x >> y >> z;
		auto it = lower_bound(star[y].begin(), star[y].end(), mkp(x, -1));
		if (it == star[y].end() || z <= it->first) {
			cout << y << '\n';
			continue;
		}
		int p = it->second;
		if (z <= bus[p].t) {
			cout << bus[p].a << ' ' << bus[p].b << '\n';
			continue;
		}
		for (int i = 19; i >= 0; i--) {
			if (bus[jp[p][i]].t < z) {
				p = jp[p][i];
			}
		}
		int q = jp[p][0];
		if (z > bus[q].t) {
			cout << bus[q].b << '\n';
		} else if (z <= bus[q].s) {
			cout << bus[q].a << '\n';
		} else {
			cout << bus[q].a << ' ' << bus[q].b << '\n';
		}
	}
	return 0;
}
```
{% endspoiler %}

# G - Power Pair

## Problem Statement

Given a prime $p$, find the number of ordered pairs $(x,y)$ that satisfy the following conditions:

- $0\leqslant x,y \leqslant p-1$
- $\exists n\in \mathbb Z_{\geqslant 1}$ such that $x^n\equiv y\pmod p$

Output the answer modulo $998244353$.

## Solution

When $x=0$, we must have $y=0$ and vice versa, so the ordered pair $(0,0)$ is always valid. Next, we consider the case $1\leqslant x, y\leqslant p-1$.

Since this problem involves powers, we consider taking a primitive root $g$ modulo $p$.

Because $g^1,g^2,\ldots,g^{p-1}$ traverse the complete non-zero residue system modulo $p$, we only need to count the number of distinct values of $(g^k)^n$ modulo $p$.

It is easy to see that this count is precisely its multiplicative order: $\delta_p(g^k)$.

By the property of multiplicative order ([Proposition 5](/posts/30216-en/)), we have:

$$
\delta_p(g^k)=\frac{\delta_p(g)}{gcd(\delta_p(g), k)}=\frac{\varphi(p)}{gcd(\varphi(p), k)}=\frac{p-1}{gcd(p-1, k)}
$$

The problem then becomes evaluating
$$
\sum_{1\leqslant k\leqslant p-1}\frac{p-1}{gcd(p-1,k)}
$$
Evaluating this directly takes $O(P)$ time and would TLE. However, by factoring out the divisors of $p-1$, we can transform it into a counting problem:
$$
\text{Expression}=\sum_{a\mid(p-1)}\frac{p-1}{a} f(a)
$$
where $\displaystyle f(a)= \sum_{gcd(p-1, k)=a} 1 = \sum_{gcd(\frac{p-1}{a}, \frac{k}{a})=1}1 = \varphi(\frac{p-1}{a})$, which is the number of integers whose greatest common divisor with $p-1$ is $a$.

Since $a$ only takes values among the divisors of $p-1$, let $d$ denote the number of divisors of $p-1$. Using **inclusion-exclusion**, we can compute $f(a)$ in descending order of $a$, with each step taking $O(d)$ time. For example:

$$
p-1=100, f(10) = 100/10 - f(20) - f(50) - f(100)
$$

That is,

$$
f(a) = \frac{p-1}{a} - \sum_{a\mid b,\ b\mid (p-1)} f(b)
$$

The complexity of this part is $O(d^2)$.

Thus, the total time complexity is $O(\sqrt{P}+d^2)$.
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
vi fact;
vp prim;
void dfs(int now, int mul) {
	if (now == (ll)prim.size()) {
		fact.pb(mul);
		return;
	}
	dfs(now+1, mul);
	for (int i = 1; i <= prim[now].second; i++) {
		mul *= prim[now].first;
		dfs(now+1, mul);
	}
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int p, ans = 1;
	cin >> p;
	int t = p-1;
	for (int i = 2; i * i <= t; i++) {
		if (t % i == 0) {
			int cnt = 0;
			while (t % i == 0) {
				t /= i;
				cnt++;
			}
			prim.pb({i, cnt});
		}
	}
	if (t != 1) prim.pb({t, 1});
	dfs(0, 1);
	sort(fact.begin(), fact.end());
	int n = fact.size();
	vi num(n);
	for (int i = n-1; i >= 0; i--) {
		num[i] = (p-1) / fact[i];
		for (int j = i+1; j < n; j++) {
			if (fact[j] % fact[i] == 0) {
				num[i] -= num[j];
			}
		}
		ans = (ans + num[i] % P * ((p-1) / fact[i] % P)) % P;
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}
