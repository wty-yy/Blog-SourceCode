---
title: '2018-2019 ACM-ICPC, Asia Shenyang Regional Contest'
hide: true
lang: en
math: true
abbrlink: 12560-en
date: 2021-09-01 20:28:07
index_img:
banner_img:
category:
 - coding
 - ICPC
tags:
 - Number Theory
---

[2018-2019 ACM-ICPC, Asia Shenyang Regional Contest](https://codeforces.ml/gym/101955)

Starting this post as a placeholder since I just solved Problem K.

## J - How Much Memory Your Code Is Using?

### Problem

Given various data types along with variables or arrays, find the total memory usage in KB.

### Approach

A warm-up problem—just simulate it directly.

{% spoiler Show/Hide Code %}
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
const int N = 100;
char a[N];
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	map<string, int> word;
	word["bool"] = word["char"] = 1;
	word["int"] = word["float"] = 4;
	word["long long"] = word["double"] = 8;
	word["__int128"] = word["long double"] = 16;
	int T;
	cin >> T;
	for (int _t = 1; _t <= T; _t++) {
		Case(_t);
		int n;
		ll ans = 0;
		cin >> n;
		while (n--) {
			string s, t;
			cin >> s;
			if (s == "long") {
				cin >> t;
				s += " " + t;
			}
			cin >> a;
			int num = 1, sz = strlen(a);
			for (int i = 0; i < sz; i++) if (a[i] >= '0' && a[i] <= '9') {
				num = atoi(a + i);
				break;
			}
			ans += num * word[s];
		}
		cout << (ll)(ceil((db)ans / 1024)) << '\n';
	}
	return 0;
}
```
{% endspoiler %}

## K - Let the Flames Begin

### Problem

Based on the Josephus problem: $n$ people stand in a circle. Counting $k$ people each time, the $k$-th person is eliminated, and counting resumes from the next person. Repeat this process and find the label of the $m$-th eliminated person.

Constraints: $1\leqslant n, m, k\leqslant 10^{18}, n\geqslant m$, and it is guaranteed that $\min(m, k) \leqslant 2\times 10^6$.

### Approach

For the linear-time algorithm and its optimized version for the Josephus problem, see [Blog - The Josephus Problem](/posts/7922-en/).

The difference here is that the problem asks for the $m$-th eliminated person's label, which is straightforward to handle. Let $f(n, m, k)$ denote the required answer.

Then we have
$$
\begin{aligned}
f(n, 1, k) &= (k-1) \bmod n\\
f(n, m, k) &= (f(n-1, m-1, k) + k) \bmod n
\end{aligned}
$$
Therefore, we simply change the base case of the recurrence to $(k-1)\bmod n$ and apply the [optimized algorithm](/posts/7922-en/) directly. The time complexity is $O(\min(m, k\log m))$.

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
int rec(int n, int m, int k) {
	if (m == 1) return (k-1) % n;
	return (rec(n-1, m-1, k) + k) % n;
}
int josephus(int n, int m, int k) {
	if (k == 1) return m;
	int sz = n-m+1, pos = (k-1) % sz;
	while (sz < n) {
		if (pos + k >= sz + 1) {
			sz++;
			pos = (pos + k) % sz;
			continue;
		}
		int x = min((sz - pos - 1) / (k - 1), n - sz);
		pos += x * k;
		sz += x;
	}
	return pos + 1;
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int T;
	cin >> T;
	for (int i = 1; i <= T; i++) {
		Case(i);
		int n, m, k;
		cin >> n >> m >> k;
		cout << josephus(n, m, k) << '\n';
		//cout << rec(n, m, k) + 1 << '\n';
	}
	return 0;
}
```
{% endspoiler %}
