---
title: CF1555 E
hide: true
lang: en
math: true
category:
  - coding
  - cf
tags:
  - Segment Tree
  - Two Pointers
abbrlink: 13627-en
date: 2021-08-04 15:08:16
index_img:
banner_img:
---

# E. Boring Segments

## Problem Statement

Given a large interval $[1,m]$ and $n$ segments, each segment spans $[l_i, r_i] (1\leqslant l_i<r_i\leqslant m)$ and has a weight $w_i$.

Points in two segments are defined as **mutually reachable** if and only if the two segments intersect—for instance, $[1,3]$ and $[3,4]$ are connected, whereas $[1,3]$ and $[4,5]$ are not.

The **cost** of a subset is defined as **maximum weight - minimum weight** within that subset.

Find a subset such that any two points in $[1,m]$ are mutually reachable, while minimizing the cost.

## Approach

At first, I spent quite a while trying to binary search the answer, only to find that the check function was awkward to write.

After reading the editorial, I realized we can directly apply the two-pointer technique over the segment weights.

The two-pointer method is generally used to find a contiguous range where the right endpoint is monotonically non-decreasing with respect to the left endpoint.

In this problem, if we sort the segments by weight in ascending order, it actually satisfies the condition for using two pointers.

When the left endpoint is $l$, let $f(l)$ be the smallest right endpoint position that satisfies the condition.

We prove by contradiction that $f(x)$ is monotonically non-decreasing: suppose $\exists x < x+1, f(x) > f(x+1)$.
Since the segment range $[x+1,f(x+1)]$ satisfies the problem's requirement,
the segment range $x \cap [x+1, f(x+1)]=[x, f(x+1)]$ must also satisfy the requirement.
Thus we must have $f(x) \leqslant f(x+1)$, which contradicts $f(x) > f(x+1)$. Therefore, $f(x)$ must be monotonically non-decreasing.

To check whether any two points in $[1,m]$ can reach each other, I simply scaled the coordinate domain by a factor of 2 and used a segment tree to check whether $[2,2m]$ is completely covered—though the official solution seems even simpler.

For example: $[1,3],[3,4]\iff [2,6]\cap[6,8]=\{6\}\ yes,\quad [1,2],[3,4]\iff [2,4]\cap[6,8]=\varnothing\ no$.

Overall complexity: $O(MlogM+NlogM)$.

{% spoiler Code %}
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
#define ls (p<<1)
#define rs (p<<1|1)
#define Case(x) cout << "Case #" << x << ": "
using namespace std;
const int INF = 0x3f3f3f3f;
const int MOD = 998244353;
const int N = 3e5 + 10;
const int M = 2e6 + 10;
struct SEG {
	struct Node {
		int l, r;
		int sum, mn;
	}t[M<<2];
	void pushup(int p) {
		t[p].mn = min(t[ls].mn, t[rs].mn);
	}
	void modify(int p, int x) {
		t[p].sum += x;
		t[p].mn += x;
	}
	void pushdown(int p) {
		if (t[p].sum) {
			modify(ls, t[p].sum);
			modify(rs, t[p].sum);
			t[p].sum = 0;
		}
	}
	void build(int p, int l, int r) {
		t[p].l = l, t[p].r = r;
		t[p].mn = t[p].sum = 0;
		if (l == r) {
			return;
		}
		int mid = (l+r) >> 1;
		build(ls, l, mid);
		build(rs, mid+1, r);
	}
	void update(int p, int l, int r, int x) {
		if (t[p].l > r || t[p].r < l) return;
		if (t[p].l >= l && t[p].r <= r) {
			modify(p, x);
			return;
		}
		pushdown(p);
		update(ls, l, r, x);
		update(rs, l, r, x);
		pushup(p);
	}
}seg;
struct Node {
	int l, r, w;
	friend bool operator < (const Node &x, const Node &y) {
		return x.w < y.w;
	}
}a[N];
int n, m;
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	cin >> n >> m;
	m <<= 1;
	seg.build(1, 2, m);
	for (int i = 0; i < n; i++) {
		cin >> a[i].l >> a[i].r >> a[i].w;
		a[i].l <<= 1, a[i].r <<= 1;
	}
	sort(a, a + n);
	int ans = 9e18;
	int l = 0, r = 0;
	for (int l = 0; l < n; l++) {
		while (seg.t[1].mn == 0 && r < n) {
			seg.update(1, a[r].l, a[r].r, 1);
			r++;
		}
		if (seg.t[1].mn == 0) break;
		ans = min(ans, a[r-1].w - a[l].w);
		seg.update(1, a[l].l, a[l].r, -1);
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}
