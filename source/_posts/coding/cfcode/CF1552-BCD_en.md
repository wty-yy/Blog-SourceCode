---
title: CF1552 BCD
hide: true
lang: en
math: true
category:
  - coding
  - cf
tags:
  - greedy
  - graph theory
abbrlink: 54761-en
date: 2021-07-28 09:34:04
index_img:
banner_img:
---

# CF1552 BCD

[Contest Link](https://codeforces.com/contest/1552/)

## B

Since a pairwise comparison always yields a winner between any two athletes, the overall winning athlete is unique if one exists.

Therefore, if there exists an athlete who can beat every other athlete, we can number the athletes from $1$ to $n$ and compare them sequentially, keeping only the winner at each step. Then, we compare the sole remaining candidate against all other athletes once more: if they lose to anyone, there is no solution; otherwise, they are the answer. By contradiction, none of the intermediate eliminated athletes can be the desired solution.

{% spoiler Show / Hide Code %}
```cpp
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
const int MOD = 998244353;
signed main(){
#ifdef _DEBUG
	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int T;
	cin >> T;
	while (T--) {
		int n;
		cin >> n;
		vii a(n, vi(5));
		for (int i = 0; i < n; i++) {
			for (int j = 0; j < 5; j++) {
				cin >> a[i][j];
			}
		}
		int ans = 0;
		for (int i = 1; i < n; i++) {
			int cnt = 0;
			for (int j = 0; j < 5; j++) {
				if (a[ans][j] < a[i][j]) {
					cnt++;
				}
			}
			if (cnt < 3) {
				ans = i;
			}
		}
		for (int i = 0; i < n; i++) {
			if (i != ans) {
				int cnt = 0;
				for (int j = 0; j < 5; j++) {
					if (a[ans][j] < a[i][j]) {
						cnt++;
					}
				}
				if (cnt < 3) {
					ans = -2;
					break;
				}
			}
		}
		cout << ans+1 << '\n';
	}
	return 0;
}
```
{% endspoiler %}

## C
Greedy

First, consider $4$ freely connectable nodes: if two chords do not intersect, we can always reassign their endpoints to make the chords intersect.

Now consider $2n$ freely connectable nodes and how to connect them to maximize the number of chord intersections. Making every newly added chord intersect all existing chords is optimal. Numbering these $2n$ nodes from $0\cdots 2n$ and connecting node $i$ to node $i+n$ achieves this requirement.

Since the problem also pre-connects some nodes, we can directly consider the remaining $2(n-k)$ free nodes and connect their chords in the exact same way.

{% spoiler Show / Hide Code %}
```cpp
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
const int MOD = 998244353;
signed main(){
#ifdef _DEBUG
	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int T;
	cin >> T;
	while (T--) {
		int n, m;
		cin >> n >> m;
		vi link(2*n, -1);
		int ans = 0;
		for (int i = 0; i < m; i++) {
			int u, v;
			cin >> u >> v;
			if (u > v) swap(u, v);
			u--, v--;
			link[u] = v;
			link[v] = u;
			for (int j = u + 1; j != v; j++) {
				if (link[j] != -1 && (!(link[j] > u && link[j] < v))) {
					ans++;
				}
			}
		}
		vi hsh;
		for (int i = 0; i < 2*n; i++) {
			if (link[i] == -1) {
				hsh.pb(i);
			}
		}
		sort(hsh.begin(), hsh.end());
		int sz = hsh.size() / 2;
		for (int i = 0; i < sz; i++) {
			int u = hsh[i], v = hsh[i+sz];
			link[u] = v;
			link[v] = u;
			for (int j = u + 1; j != v; j++) {
				if (link[j] != -1 && (!(link[j] > u && link[j] < v))) {
					ans++;
				}
			}
		}
		cout << ans << '\n';
	}
	return 0;
}
```
{% endspoiler %}
## D

An ad-hoc thinking problem: transform it into a graph theory problem by defining vertices and edges.

If we were allowed to write $n+1$ elements in $b$, it would be easy to construct a valid sequence $\{b_n\}$: set $b_0=0,b_i=b_{i-1}+a_i$, so that $a_i=b_i-b_{i-1}$. Treating each $b_i$ as a vertex and each $a_i$ as an edge connecting $b_{i-1}$ and $b_i$, the $b_i$ values in this construction form a chain.

However, the problem only gives us $n$ elements for $b$, so it cannot be just a chain—that would only yield $n-1$ edges, which cannot satisfy $n$ values of $a$. Therefore, there must be a cycle, and having just one cycle is enough to satisfy the problem's requirements. The task thus reduces to finding such a cycle.

If $b_1,b_2,b_3$ form a cycle, then along the edges we have $(b_1-b_2)+(b_2-b_3)+(b_3-b_1)=0\Rightarrow a_1+a_2+a_3=0$. Note that the $a_i$ terms here can flip signs, because swapping the order of $b$ vertices turns $-a$ into $a$. Hence, we only need to find a subset of $a$ whose signed sum is $0$.

This can be implemented using a knapsack-style approach.

{% spoiler Show / Hide Code %}
```cpp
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
const int MOD = 998244353;
signed main(){
#ifdef _DEBUG
	//FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int T;
	cin >> T;
	while (T--) {
		int n;
		cin >> n;
		set<int> st;
		st.insert(0);
		bool fg = 0;
		for (int i = 0; i < n; i++) { 
			int x;
			cin >> x;
			if (st.count(x) || st.count(-x)) {
				fg = 1;
			}
			set<int> tmp = st;
			for (auto j : tmp) {
				st.insert(j - x);
				st.insert(j + x);
			}
		}
		cout << (fg ? "YES" : "NO") << '\n';
	}
	return 0;
}
```
{% endspoiler %}