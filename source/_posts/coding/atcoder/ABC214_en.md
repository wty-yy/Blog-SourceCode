---
title: ABC214
hide: true
lang: en
math: true
category:
  - coding
  - atcoder
tags:
  - dp
  - greedy
  - simulation
  - union-find
abbrlink: 4823-en
date: 2021-08-15 15:34:29
index_img:
banner_img:
---

[AtCoder Beginner Contest 214](https://atcoder.jp/contests/abc214)

# D - Sum of Maximum Weights
## Problem Statement
Given a tree with $N$ vertices where each edge has a weight, define a binary function $f(u, v)$ on vertices as the maximum edge weight along the shortest path from vertex $u$ to vertex $v$.

Find
$$
\sum_{i=1}^{N-1}\sum_{j=i+1}^{N} f(i,j)
$$

where $N \leqslant 10^5$.

## Approach
At first I thought this was tree DP and spent a while thinking about rerooting, when in fact that is completely unnecessary.

Since the problem only asks for the maximum edge weight on each path, we can sort the edges by weight and add them to the graph in ascending order. Whenever a new edge $e$ is added, every path between a vertex in one connected component and a vertex in the other must pass through $e$, and $e$ is the edge with the maximum weight on that path, so it contributes its weight to the answer for all pairs of vertices across the two components.

We can maintain the connected components using a union-find (disjoint-set union) data structure. The total time complexity is $O(NlogN)$, as the union-find overhead is much smaller than $O(logN)$.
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
const int MOD = 998244353;
struct Edge {
	int u, v, w;
	bool operator < (const Edge &y) const &{
		return w < y.w;
	}
};
const int N = 1e5 + 10;
int fa[N], cnt[N];
int getfa(int x) {
	if (fa[x] == x) return x;
	return fa[x] = getfa(fa[x]);
}
bool same(int x, int y) {
	return getfa(x) == getfa(y);
}
void join(int x, int y) {
	if (!same(x, y)) {
		cnt[getfa(y)] += cnt[getfa(x)];
		fa[getfa(x)] = getfa(y);
	}
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n;
	cin >> n;
	vector<Edge> a(n-1);
	for (int i = 0; i < n-1; i++) {
		cin >> a[i].u >> a[i].v >> a[i].w;
		a[i].u--, a[i].v--;
	}
	for (int i = 0; i < n; i++) fa[i] = i, cnt[i] = 1;
	sort(a.begin(), a.end());
	int ans = 0;
	for (int i = 0; i < n-1; i++) {
		ans += a[i].w * cnt[getfa(a[i].u)] * cnt[getfa(a[i].v)];
		join(a[i].u, a[i].v);
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}

# E - Packing Under Range Regulations
## Problem Statement

We want to place $N$ balls numbered $1,\ldots,N$ at positions in the interval $[1,10^9]$, with at most one ball at each position. Ball $i$ must be placed within the interval $[L_i,R_i]$. Given the required interval for each ball, determine whether a valid placement exists.

Multiple test cases, $N\leqslant 2\times 10^5$.
## Approach

Consider sweeping from left to right. At the current position $i$, if there are intervals whose left endpoint is $L_j = i$, we push their corresponding right endpoints $R_j$ into a min-heap. This guarantees that every element in the heap satisfies $L_j\leqslant i$. We then only need to check whether the top element satisfies $R_j\geqslant i$: if it does, we pop it and place the ball corresponding to the heap top at the current position; otherwise, no valid solution exists. This holds because the greedy strategy always picks the ball whose right endpoint is closest to the current position—if we were to place a ball with a larger right endpoint earlier instead of the heap top, another ball would inevitably fail to fit, so failure here implies no solution exists.

In the implementation, we coordinate-compress (discretize) the left endpoints and then simulate the process above, yielding an overall time complexity of $O(NlogN)$.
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
const int MOD = 998244353;
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int T;
	cin >> T;
	while (T--) {
		int n;
		cin >> n;
		vp range(n);
		vi L(n+1);
		for (int i = 0; i < n; i++) {
			cin >> range[i].first >> range[i].second;
			L[i] = range[i].first;
		}
		L[n] = 1e9+1;
		sort(L.begin(), L.end());
		L.resize(unique(L.begin(), L.end()) - L.begin());
		vii LR(L.size());
		for (auto &i : range) {
			i.first = lower_bound(L.begin(), L.end(), i.first) - L.begin();
			LR[i.first].pb(i.second);
		}
		priority_queue<int, vi, greater<int>> q;
		int sz = L.size();
		int GG = 0;
		for (int i = 0, last; i < sz; i++) {
			while (!q.empty() && last < L[i]) {
				int r = q.top();
				q.pop();
				if (r >= last) last++;
				else {
					GG = 1;
					break;
				}
			}
			if (GG) break;
			last = L[i];
			for (auto j : LR[i]) {
				q.push(j);
			}
		}
		if (!q.empty()) GG = 1;
		cout << (GG ? "No" : "Yes") << '\n';
	}
	return 0;
}
```
{% endspoiler %}

# F - Substrings
## Problem Statement
Given a string $S$ of length $N$ consisting of lowercase English letters, choose a subsequence of $S$ to form a string $T$ such that no two chosen elements are adjacent in $S$—that is, for the indices $\{a_m\}$ forming $T=S_{a_1}S_{a_2}\cdots S_{a_m}$, we have $\forall i, a_i+1\neq a_{i+1}$. Find the number of distinct strings $T$ modulo $10^9+7$.

$N\leqslant 2\times 10^5$

## Approach

This problem can be solved with DP, and its time complexity analysis is quite neat.

Using DP to count distinct subsequences is a classic technique. First, ignoring the non-adjacency constraint, let $f(i)$ be the number of distinct subsequences formed from the first $i$ characters of $S$ that end with $S_i$ (i.e., $S_i$ is always used as the last character).

We then have the transition
$$
f(i)=\sum_{j=k_i}^{i-1}f(j)
$$
where $k_i$ denotes the largest index satisfying $S_{k_i}=S_i$. To avoid counting duplicate subsequences, if we encounter a character identical to the current $S_i$, appending $S_i$ to subsequences ending before $k_i$ would produce duplicates of those already formed using $S_{k_i}$, so anything earlier does not need to be counted again.

The time complexity of this is $O(26N)$, because for any fixed character, its total backward scan distance across the entire string is at most $N$. For example, in $abbccccba$, $a$ scans a total distance of 8, $b$ scans 1+5, and $c$ scans 1+1+1; thus the total traversal distance for each character type never exceeds $N$, which proves the complexity bound.

Now adding the constraint that no two chosen indices can be adjacent, we simply modify the transition to:
$$
f(i) = \sum_{j=k_i}^{i-2}f(j)
$$
where $k_i$ is the largest index satisfying $S_{k_i+1}\neq S_i$, because when encountering an identical character $S_k=S_i$, its own valid predecessors start at $k-2$, so the value at $f(k-1)$ still needs to be included.

The overall time complexity is $O(26N)$.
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
const int N = 2e5 + 10;
char s[N];
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	cin >> s + 2;
	int n = strlen(s + 2), ans = 0;
	vi dp(n+2);
	dp[0] = 1;
	for (int i = 2; i < n+2; i++) {
		for (int j = i-2; j >= 0; j--) {
			dp[i] = (dp[i] + dp[j]) % P;
			if (s[i] == s[j+1]) break;
		}
		ans = (ans + dp[i]) % P;
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}
