---
title: AtCoder Beginner Contest 215 - ABC215
hide: true
lang: en
math: true
category:
  - coding
  - atcoder
tags:
  - Bitmask DP
  - Binary Search on Answer
abbrlink: 51581-en
date: 2021-08-23 14:56:51
index_img:
banner_img:
---

[AtCoder Beginner Contest 215](https://atcoder.jp/contests/abc215)

# E - Chain Contestant

## Problem Statement

Given a string $S$ of length $N$ consisting of $10$ uppercase letters $A\sim J$, find the number of **index sequences** of $S$ that satisfy the following condition:

Let $T$ be the subsequence of $S$ corresponding to the index sequence. Every occurrence of the same letter in $T$ must be contiguous—for example, `AAABBCCC` satisfies the condition, whereas `AABBACCC` does not because the letter `A` is not contiguous.

Constraints: $N\leqslant 1000$

## Approach

Notice that there are only 10 distinct letters, and in each state we need to ensure that a newly chosen character has not appeared before unless it extends a contiguous block. Thus, we can use one dimension of the DP state to track the set of characters that have appeared so far, and another dimension to store the last character in the subsequence (since consecutive identical characters are allowed).

First, map the letters to integers $0\sim 9$.

Let $f(i, j, U)$ denote the number of valid subsequences formed from the first $i$ characters whose last character is $j$ and whose set of used characters is $U$.

Let $S_i=x$. Then we have the following transitions:

- $f(i, j, U) = f(i-1, j, U)$ represents skipping the $i$-th character.

- $f(i, x, U) += f(i-1, x, U)$ represents taking the $i$-th character when the previous last character was also $x$.

- $f(i, x, V\cup\{x\}) += f(i-1, j, V), (x\not\in V)$ represents taking the $i$-th character when $x$ is chosen for the first time.

- $f(i, x, \{x\}) += 1$ represents forming a subsequence consisting solely of the $i$-th character.

Then, $\displaystyle \text{ANS} = \sum_{\forall j, U} f(N, j, U)$.

Overall time complexity: $O(10\times2^{10}\times N)$.

Since the first dimension of the DP can be rolled over, we omit it in the implementation.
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
const int N = 1e3 + 10;
int f[10][1<<10], tmp[10][1<<10];
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n;
	cin >> n;
	string s;
	cin >> s;
	for (int i = 0; i < n; i++) {
		int x = s[i] - 'A';
		memcpy(tmp, f, sizeof(f));
		for (int k = 0; k < (1<<10); k++) {
			f[x][k] = (f[x][k] + tmp[x][k]) % P;
			if ((k >> x & 1) == 0) {
				for (int j = 0; j < 10; j++) {
					f[x][k | (1<<x)] = (f[x][k | (1<<x)] + tmp[j][k]) % P;
				}
			}
		}
		f[x][1<<x] = (f[x][1<<x] + 1) % P;
	}
	int ans = 0;
	for (int j = 0; j < 10; j++) {
		for (int k = 0; k < (1<<10); k++) {
			ans = (ans + f[j][k]) % P;
		}
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}

# F - Dist Max 2

## Problem Statement

Given $N$ 2D points $(x_i, y_i)$, define the distance between two points $i$ and $j$ as $\min(|x_i-x_j|, |y_i-y_j|)$.

(Recall that Chebyshev distance takes $\max$ instead.)

Find the maximum distance among all pairs of these $N$ points.

Constraints: $N\leqslant 2\times 10^5$.

## Approach

To maximize a minimum value, consider binary searching the answer. Since each point has two coordinates $x$ and $y$, we can first sort the points in ascending order of $x$.

Suppose a candidate answer $M$ is feasible; then there must exist $i > j$ such that $x_i-x_j \geqslant M$ and $|y_i-y_j| \geqslant M$.

Because the points are sorted by $x$, we can iterate through $i$ in increasing order. For the current $i$, if $j$ satisfies $x_i-x_j\geqslant M$, then $\forall k \leqslant j, x_i-x_k\geqslant M$, meaning all elements $1\sim j$ already satisfy the $x$-coordinate condition. We only need to check whether any of their $y$-coordinates satisfies $|y_i-y_k| \geqslant M$. Since the extreme values—namely the maximum and minimum—are the most likely to satisfy this inequality, we simply maintain the maximum and minimum $y$-coordinates among indices $1\sim j$ and check whether either extreme differs from $y_i$ by at least $M$.

Overall time complexity: $O(NlogN)$.
{% spoiler Code %}
```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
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
	scanf("%d", &n);
	vp a(n);
	for (int i = 0; i < n; i++) {
		scanf("%d %d", &a[i].first, &a[i].second);
	}
	sort(a.begin(), a.end());
	int l = 0, r = 1e9;
	while (l <= r) {
		int mid = (l + r) >> 1;
		int fg = 0, mx = 0, mn = 1e9;
		queue<pii> q;
		for (auto p : a) {
			while (!q.empty()) {
				if (p.first - q.front().first < mid) break;
				mx = max(mx, q.front().second);
				mn = min(mn, q.front().second);
				q.pop();
			}
			if (p.second - mn >= mid || mx - p.second >= mid) {
				fg = 1;
				break;
			}
			q.push(p);
		}
		if (fg) l = mid + 1;
		else r = mid - 1;
	}
	printf("%d\n", r);
	return 0;
}
```
{% endspoiler %}
