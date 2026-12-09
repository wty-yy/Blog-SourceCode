---
title: CF1451E - Codeforces Round 685 (Div. 2) E. Bitwise Queries
hide: true
lang: en
math: true
category:
  - coding
  - cf
tags:
  - Interactive
  - Bitwise Operations
abbrlink: 16773-en
date: 2021-09-03 14:21:42
index_img:
banner_img:
---

Problem link: [E. Bitwise Queries](https://codeforces.com/contest/1451)

## Problem Statement

This is an **interactive problem** with two versions, Easy and Hard, differing only in the maximum number of queries allowed.

You are given a sequence of $n$ non-negative integers $a_1, a_2, \cdots, a_n$ satisfying $a_i \in [0, n-1]$ and $n=2^t$. You may perform the following three types of queries:

- `AND i j`: asks for $a_i \& a_j$ (bitwise AND)

- `OR i j`: asks for $a_i | a_j$ (bitwise OR)

- `XOR i j`: asks for $a_i \oplus a_j$ (bitwise XOR)

Determine the entire sequence using a limited number of queries.

There are two difficulty levels: the Easy version allows $n+2$ queries, while the Hard version allows $n+1$ queries.

Constraints: $n = 2^t, 2\leqslant t \leqslant 16$.

## Solution

For the bitwise identities used below, please refer to [Bitwise Operation Identities](http://localhost:4000/posts/20654-en/).

### Easy Version

The key idea is the identity $a+b=(a\oplus b) + 2(a\& b)$.

First, use $n-1$ queries to obtain $a_1\oplus a_2, a_1\oplus a_3, \cdots, a_1\oplus a_n$. Then use 3 more queries to obtain $a_1\& a_2, a_1\& a_3, a_2\& a_3$, for a total of $n+2$ queries.

Combining the last three queries with the identity above gives $a+b, b+c, a+c$, from which $a=\frac{(a+b)+(a+c)-(b+c)}{2}$. This recovers $a_1$, and all remaining elements can then be found via XOR.

Time complexity: $O(n)$.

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
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	int n;
	cin >> n;
	vi Xor(n+1);
	for (int i = 2; i <= n; i++) {
		cout << "XOR " << 1 << ' ' << i << '\n';
		cout.flush();
		cin >> Xor[i];
	}
	cout << "AND " << 1 << ' ' << 2 << '\n';
	cout << "AND " << 1 << ' ' << 3 << '\n';
	cout << "AND " << 2 << ' ' << 3 << '\n';
	cout.flush();
	int a, b, c;
	cin >> a >> b >> c;
	a = Xor[2] + 2 * a;
	b = Xor[3] + 2 * b;
	c = (Xor[2] ^ Xor[3]) + 2 * c;
	a = (a + b - c) / 2;
	cout << "! " << a << ' ';
	for (int i = 2; i <= n; i++) {
		cout << (Xor[i] ^ a) << ' ';
	}
	return 0;
}
```
{% endspoiler %}

### Hard Version

Again, we start by using $n-1$ queries to obtain $a_1\oplus a_2, a_1\oplus a_3, \cdots, a_1\oplus a_n$.

Notice that the Easy version did not use either of the constraints $n=2^t$ or $a_i\in[0,n-1]$.

Let us consider two cases to take advantage of the second constraint:

- If there exist two equal elements $a_j=a_k$, then $a_1\oplus a_j=a_1\oplus a_k$, and $a_j\& a_k = a_j = a_k$. Thus, 1 query suffices to determine $a_j$, which lets us recover $a_1$ via XOR and then all other elements. The total number of queries is $n-1+1=n$.

- If no two elements are equal ($a_j \neq a_k$ for all $j \neq k$), then $a_1\sim a_n$ must be a permutation of $[0, n-1]$. Here the first constraint comes into play: there must exist some $a_j$ such that $a_1+a_j=n-1=2^k-1$. Since the binary representation of $2^k-1$ consists entirely of ones, the binary bits of $a_1$ and $a_j$ are completely disjoint, meaning $a_1 \& a_j = 0$. This gives us one of the `AND` values from the Easy version for free! We simply pick a third element $a_k$ and make two queries, $a_1 \& a_k$ and $a_j\& a_k$, to recover $a_1$. The total number of queries is $n-1+2=n+1$.

For the first case, matching pairs with $a_1\oplus a_j=a_1\oplus a_k$ can be found using a `map`, giving a time complexity of $O(n\log n)$.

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
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	int n, zero;
	cin >> n;
	pii pi(-1, -1);
	vi Xor(n+1), ans(n+1);
	map<int, int> mp;
	for (int i = 2; i <= n; i++) {
		cout << "XOR " << 1 << ' ' << i << '\n';
		cout.flush();
		cin >> Xor[i];
		if (Xor[i] == n-1) zero = i;
		if (!mp.count(Xor[i])) mp[Xor[i]] = i;
		else {
			pi = mkp(i, mp[Xor[i]]);
		}
	}
	if (pi.first != -1) {
		int i = pi.first, j = pi.second;
		cout << "AND " << i << ' ' << j << '\n';
		cin >> ans[i];
		ans[1] = Xor[i] ^ ans[i];
	} else {
		int i = (2 == zero) ? 3 : 2;
		int a, b = 0, c;
		cout << "AND " << 1 << ' ' << i << '\n';
		cout << "AND " << i << ' ' << zero << '\n';
		cin >> a >> c;
		a = Xor[i] + 2 * a;
		b = Xor[zero];
		c = (Xor[i] ^ Xor[zero]) + 2 * c;
		a = (a + b - c) / 2;
		ans[1] = a;
	}
	cout << "! " << ans[1] << ' ';
	for (int i = 2; i <= n; i++) {
		ans[i] = ans[1] ^ Xor[i];
		cout << ans[i] << ' ';
	}
	return 0;
}
```
{% endspoiler %}