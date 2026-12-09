---
title: AtCoder Regular Contest 125 - ARC125
hide: true
lang: en
math: true
category:
  - coding
  - atcoder
tags:
  - Two Pointers
  - Constructive
abbrlink: 57678-en
date: 2021-08-23 14:08:53
index_img:
banner_img:
---

[AtCoder Regular Contest 125](https://atcoder.jp/contests/arc125)

# B - Squares

## Problem Statement

Given an integer $N$, find the number of pairs $(x,y)$ satisfying the following conditions:

- $1\leqslant x, y\leqslant N$.

- $x^2-y$ is a square number (where $0$ is also considered a square number).

Output the answer modulo $998244353$.

Constraints: $N\leqslant 10^12$

## Approach

Let $x^2-y=z^2, (z\in \mathbb Z_{\geqslant 0})$. Then $y=x^2-z^2=(x-z)(x+z)$.

Setting $p=(x-z), q=(x+z)$, we obtain:
$$
\begin{cases}
1\leqslant pq\leqslant N\\
p\geqslant q\\
\frac{p+q}{2}=x\in[1,N]
\end{cases}
$$
Notice that there are only $\sqrt N$ possible values for $q$ in total.

For each $q$, we can count the valid values of $p$ in $O(1)$ time.

Clearly, $p$ can only take the values $q, q+2, q+4, \ldots, \min(\left\lfloor\frac{N}{q}\right\rfloor, 2N-q)$.

Letting $M = \min(\left\lfloor\frac{N}{q}\right\rfloor, 2N-q)$, there are $\left\lfloor\frac{M-q}{2}\right\rfloor+1$ valid choices in total.

The overall time complexity is $O(\sqrt N)$.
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
	int n, ans = 0;
	cin >> n;
	for (int i = 1; i * i <= n; i++) {
		ans = (ans + 1 + (min(n/i, 2*n-i) - i) / 2) % P;
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}

# C - LIS to Original Sequence

## Problem Statement

Given $N,K$ and a sequence $A=(A_1,A_2,\cdots,A_K)$ of length $K$, find a permutation of $1\ldots N$ such that $A$ is **a** longest increasing subsequence (LIS) of the permutation, and the permutation is **lexicographically smallest**.

It is guaranteed that $A$ is strictly increasing.

Constraints: $1\leqslant K\leqslant N\leqslant 2\times 10^5$

## Approach

Consider how to construct a permutation $P$ from $A$, where $P_i$ denotes the $i$-th element of $P$:

First, when $K=1$, $P_i=(N, N-1, N-2, \cdots, 1)$.

Next, when $K\geqslant 2$:

1. If $A_1=1$, then we must have $P_1=A_1=1$ to minimize $P$ lexicographically, which always satisfies the requirement.

2. If $A_1\geqslant 2$, then we must have $P_1=A_1$. At this point, the number $1$ in $P$ has not been used yet. Setting $P_2=1$ does not affect the LIS (since the problem only requires $A$ to be one of the LISs), and it keeps the permutation lexicographically smallest, so $P_2=1$.
	- Proof that $P_1=A_1$: Suppose for contradiction that $P_1 < A_1$; then the longest increasing subsequence would have one more element than $A$, violating the condition. If $P_1 > A_1$, the permutation would not be lexicographically smallest. Hence, $P_1=A_1$.

So far we have only considered $A_1$. Because this operation is independent of the remaining elements, we can remove $A_1$ and process the subsequent elements in the exact same way to append them to $P$, except that the role of the element $1$ shifts rightward to the smallest unused number.

We can simulate this using two pointers: $i$ pointing to the current element in $A$, and $j$ pointing to the current "1" in $P$ (i.e., the smallest available number that can be inserted), making sure not to insert any number twice. Once we reach the last element of $A$, we handle the remaining elements just as in the $K=1$ case.

The overall time complexity is $O(N)$.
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
const int N = 2e5 + 10;
int vis[N];
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	int n, m;
	scanf("%lld %lld", &n, &m);
	vi ans;
	for (int i = 0, p = 1; i < m; i++) {
		int x;
		scanf("%lld", &x);
		if (i == m-1) {
			for (int j = n; j >= p; j--) {
				if (!vis[j]) {
					ans.pb(j);
				}
			}
			break;
		}
		ans.pb(x);
		if (x != p) {
			vis[x] = 1;
			ans.pb(p);
		}
		while (vis[++p]);
	}
	for (auto i : ans) cout << i << ' ';
	return 0;
}
```
{% endspoiler %}
