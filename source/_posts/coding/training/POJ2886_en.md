---
title: POJ 2886 Who Gets the Most Candies?
hide: true
lang: en
math: true
abbrlink: 47775-en
date: 2021-08-28 13:00:37
index_img:
banner_img:
category:
 - coding
 - training
tags:
 - Number Theory
 - Segment Tree
---

# POJ 2886: Who Gets the Most Candies?

[POJ 2886: Who Gets the Most Candies?](http://poj.org/problem?id=2886)

## Problem Statement

This is a variant of the Josephus problem (where the next person to be eliminated is normally at a fixed step): here, the step to the next eliminated person is determined by the person currently eliminated.

$N$ people stand in a circle, numbered $1 \sim N$. Each person eliminated determines the relative offset of the next person to be eliminated from their position. Initially, the person at position $K$ is eliminated first.

Let $q$ be the largest antiprime less than or equal to $N$. Find the position of the $q$-th person eliminated.

Constraints: $1\leqslant N\leqslant 5\times 10^5, 1\leqslant K\leqslant N$.

## Approach

First, find the largest antiprime less than or equal to $N$; see [Antiprimes](/posts/49579-en/) for how to compute it.

Use a segment tree to maintain the people currently remaining in the circle, recording `1` for each remaining person (i.e., a counting segment tree).

With the segment tree, we can find the ID of the `rk`-th person from left to right in logarithmic time.

The next step is how to quickly determine the rank `rk` of the next eliminated person relative to the first remaining person:

The classic Josephus problem can be solved with a linear recurrence, and we can reason about this variant in a similar way.

By taking into account the number of people currently remaining and whether we count clockwise or counterclockwise, we can determine the relative rank `rk` of the next person to be eliminated.

{% spoiler Code %}
```c++
#include <algorithm>
#include <iostream>
#include <iomanip>
#include <cstring>
#include <cstdlib>
#include <cstdio>
#include <vector>
#include <queue>
#include <cmath>
#include <stack>
#include <map>
#include <set>
#define ll long long
#define ull unsigned long long
#define db double
//#define int ll
#define vi vector<int>
#define vii vector<vi >
#define pii pair<int, int>
#define pb push_back
#define mkp make_pair
#define ls (p<<1)
#define rs (p<<1|1)
using namespace std;
const db PI = acos(-1);
const int N = 5e5 + 10;
int n, m, mxfct, num;
int prim[6] = {2, 3, 5, 7, 11, 13};
void dfs(int now, int limit, int fct, int x) {
	if (fct > mxfct || (fct == mxfct && x < num)) {
		mxfct = fct;
		num = x;
	}
	if (now >= 6) return;
	for (int i = 1; i <= limit; i++) {
		x *= prim[now];
		if (x > n) return;
		dfs(now+1, i, fct*(i+1), x);
	}
}
struct SEG {
	struct Node {
		int l, r, sum;
	}t[N<<2];
	void pushup(int p) {
		t[p].sum = t[ls].sum + t[rs].sum;
	}
	void build(int p, int l, int r) {
		t[p].l = l, t[p].r = r;
		t[p].sum = 0;
		if (l == r) {
			t[p].sum = 1;
			return;
		}
		int mid = (l+r) >> 1;
		build(ls, l, mid);
		build(rs, mid+1, r);
		pushup(p);
	}
	int update(int p, int rk) {
		if (t[p].l == t[p].r) {
			t[p].sum = 0;
			return t[p].l;
		}
		int ret = 0;
		if (t[ls].sum < rk) ret = update(rs, rk - t[ls].sum);
		else ret = update(ls, rk);
		pushup(p);
		return ret;
	}
}seg;
char name[N][15];
int a[N];
signed main() {
#ifdef _DEBUG
	freopen("in", "r", stdin);
	freopen("out", "w", stdout);
#endif
	while (~scanf("%d %d", &n, &m)) {
		num = mxfct = 0;
		dfs(0, 100, 1, 1); //这里求反素数的方法就是直接暴力枚举了，其实没有大根堆做法优秀。
		for (int i = 1; i <= n; i++) {
			scanf("%s %d", name[i], &a[i]);
		}
		seg.build(1, 1, n);
		int last = 0;
		for (int i = 1; i <= num; i++) {
			last = seg.update(1, m);
			int tmp = a[last] > 0 ? 2 : 1;
			if (n == i) m = 1;
			else m = ((m-tmp+a[last]) % (n-i) + (n-i)) % (n-i) + 1;
			//cout << last << ' ' << m << '\n';
		}
		printf("%s %d", name[last], mxfct);
	}
	return 0;
}
```
{% endspoiler %}
