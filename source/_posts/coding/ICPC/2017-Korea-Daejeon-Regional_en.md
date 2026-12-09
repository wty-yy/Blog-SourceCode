---
title: 2017 Korea Daejeon Regional
hide: true
lang: en
math: true
category:
  - coding
  - ICPC
tags:
  - Brute Force
  - Network Flow
  - Min-Cut
  - Kruskal
  - Recursion
  - FFT
  - Strings
abbrlink: 56269-en
date: 2021-08-14 15:36:52
index_img:
banner_img:
---

[Official Website](http://icpckorea.org/2017-daejeon/regional)

[Codeforces Gym](https://codeforces.com/gym/101667)

Upsolving (basically redoing the whole contest 😂).

# B - Connect3

## Problem Statement
You are given a $4\times 4$ grid where two players take turns placing black and white stones. Each stone must be placed directly above an existing stone (or on the bottom row), behaving like stacks—formally, a stone can be placed at $(i, j)$ if and only if there is already a stone at $(i-1, j)$.

The winning condition is similar to Gomoku, except "five in a row" is changed to "three in a row": if three stones of the same color are aligned horizontally, vertically, or diagonally, that player wins.

Black moves first. Given the position of Black's first move and the position of the final white stone placed, find the total number of distinct final board states (ignoring the move sequence and counting only distinct terminal configurations).
## Approach
We can directly brute-force simulate all valid move sequences of the two players. The total time complexity is $O(15^2\cdot 16\cdot 3)=10^6$.

**Note:** Pay attention to the winning condition check and deduplicating final board states (e.g., using `set<vector<vector<int>> > st`).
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
const int MOD = 998244353;
int a, b, ans, num[5];
vii stk(6, vi(6, -1));
set<vii> used;
int dx[4] = {1, 0, 1, 1};
int dy[4] = {0, 1, -1, 1};
bool chk() {
	for (int i = 1; i <= 4; i++) {
		for (int j = 1; j <= 4; j++) {
			for (int k = 0; k < 4; k++) {
				int fg = 1;
				for (int t = 0; t < 3; t++) {
					int x = i + dx[k] * t, y = j + dy[k] * t;
					if (stk[x][y] == -1 || stk[x][y] != stk[i][j]) {
						fg = 0;
						break;
					}
				}
				if (fg) return 1;
			}
		}
	}
	return 0;
}
void dfs(int x, int y, int col) {
	if (stk[b][a] == 1) return;
	if (chk()) {
		if (x == a && y == b && col == 0 && used.count(stk) == 0) {
			used.insert(stk);
			ans++;
			//for (int i = 1; i <= 4; i++) {
			//	for (int j = 1; j <= 4; j++) {
			//		cout << stk[i][j] << ' ';
			//	}
			//	cout << '\n';
			//}
			//cout << '\n';
		}
		return;
	}
	for (int i = 1; i <= 4; i++) {
		if (num[i] < 4) {
			stk[i][++num[i]] = col ^ 1;
			dfs(num[i], i, col ^ 1);
			stk[i][num[i]--] = -1;
		}
	}
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int x;
	cin >> x >> a >> b;
	stk[x][++num[x]] = 1;
	dfs(1, x, 1);
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}

# E - How Many to Be Happy?

## Problem Statement

Given an undirected weighted graph with $N$ vertices and $M$ edges, for each edge $e$, define $H(e)$ as the minimum number of edges that need to be removed from the graph so that $e$ can be included in a minimum spanning tree (MST).

Find $\sum_{e\in E} H(e)$, where $E$ is the set of edges in the original graph.

$N \leqslant 100, M\leqslant 500$

## Approach

Consider Kruskal's algorithm. For an edge $e$ to be included in a minimum spanning tree, its two endpoints must not already belong to the same connected component when $e$ is processed. Thus, the problem reduces to finding the minimum number of edges to remove in order to disconnect the two endpoints—a standard min-cut problem, which can be solved via max-flow.

**Note:** Only edges with weight strictly less than the current edge's weight are added to the flow network as bidirectional edges of capacity $1$.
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
const int MOD = 998244353;
const int N = 100 + 10;
struct Dinic {
	struct Edge {
		int u, v, cap, flow;
	};
	vector<Edge> edges;
	vi G[N];
	int s, t, d[N], cur[N];
	void init(int n) {
		for (int i = 0; i < n; i++) G[i].clear();
		edges.clear();
	}
	void addedge(int u, int v, int cap) {
		edges.pb({u, v, cap, 0});
		edges.pb({v, u, 0, 0});
		G[u].pb(edges.size() - 2);
		G[u].pb(edges.size() - 1);
	}
	bool bfs() {
		memset(d, -1, sizeof(d));
		queue<int> q;
		q.push(s);
		d[s] = 0;
		while(!q.empty()) {
			int u = q.front();
			q.pop();
			for (int i : G[u]) {
				Edge &e = edges[i];
				if (d[e.v] == -1 && e.cap > e.flow) {
					d[e.v] = d[u] + 1;
					q.push(e.v);
				}
			}
		}
		return d[t] != -1;
	}
	int dfs(int u, int mx) {
		if (u == t || mx == 0) return mx;
		int sum = 0, f, sz = G[u].size();
		for (int &i = cur[u]; i < sz; i++) {
			Edge &e = edges[G[u][i]];
			if (d[e.v] == d[u] + 1 && (f = dfs(e.v, min(mx, e.cap - e.flow)))) {
				e.flow += f;
				edges[G[u][i] ^ 1].flow -= f;
				mx -= f;
				sum += f;
				if (mx == 0) break;
			}
		}
		return sum;
	}
	int calc(int s, int t) {
		this->s = s;
		this->t = t;
		int ret = 0;
		while (bfs()) {
			memset(cur, 0, sizeof(cur));
			ret += dfs(s, 9e18);
		}
		return ret;
	}
}dinic;
struct Node {
	int val, u, v;
	bool operator < (const Node &y) const &{
		return val < y.val;
	}
};
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n, m;
	cin >> n >> m;
	vector<Node> a(m);
	for (int i = 0; i < m; i++) {
		cin >> a[i].u >> a[i].v >> a[i].val;
		a[i].u--, a[i].v--;
	}
	sort(a.begin(), a.end());
	int ans = 0;
	for (int i = 0; i < m; i++) {
		dinic.init(n);
		for (int j = 0; j < i; j++) {
			if (a[j].val < a[i].val) {
				dinic.addedge(a[j].u, a[j].v, 1);
				dinic.addedge(a[j].v, a[j].u, 1);
			}
		}
		ans += dinic.calc(a[i].u, a[i].v);
	}
	cout << ans << '\n';
	return 0;
}
```
{% endspoiler %}

# F - Philosopher’s Walk
## Problem Statement
Given an $N\times N$ grid (similar to a fractal?) with $N=2^k(k\leqslant 15)$, the path is constructed recursively from the previous order by symmetry and translation. Given the number of steps starting from $(1,1)$, find the final coordinates reached.

![Figure F](https://upload.cc/i1/2021/08/15/RnfhpO.png)

## Approach
During the contest, I spent quite a while on this without immediately spotting the key pattern: the geometric transformation rules across the four quadrants:
- Bottom-left: obtained by reflecting the previous pattern **across x=y**
- Top-left: obtained by translating upward by $N/2$
- Top-right: obtained by translating diagonally upward-right by $N/2$
- Bottom-right: obtained by first reflecting across **y=n/2-x** and then translating right by $N/2$ units

Recursion solves this directly in $O(K)$ time.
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
pii dfs(int n, int num) {
	if (n ==  2) {
		if (num == 0) return mkp(1, 1);
		else if (num == 1) return mkp(1, 2);
		else if (num == 2) return mkp(2, 2);
		else return mkp(2, 1);
	}
	int tmp = num / (n * n / 4);
	pii ret = dfs(n/2, num % (n * n / 4));
	if (tmp == 0) {
		swap(ret.first, ret.second);
	} else if (tmp == 1) {
		ret.second += n/2;
	} else if (tmp == 2) {
		ret.first += n/2;
		ret.second += n/2;
	} else {
		int x = ret.first, y = ret.second;
		ret.first = n - y + 1;
		ret.second = n/2 - x + 1;
	}
	return ret;
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n, m;
	cin >> n >> m;
	pii ans = dfs(n, m-1);
	cout << ans.first << ' ' << ans.second << '\n';
	return 0;
}
```
{% endspoiler %}

# H - Rock Paper Scissors
## Problem Statement
Two players play Rock-Paper-Scissors. Given the opponent's move sequence $S$ and your move sequence $T$, you can align your sequence $T$ at some position in $S$ to maximize your number of wins. Find the maximum number of rounds you can win.

**Approach**
There are three winning matchups: Rock beats Scissors, Scissors beats Paper, and Paper beats Rock. We handle each of the three cases separately: mark the winning moves in your sequence as $1$ (and others as $0$), and mark the corresponding losing moves in the opponent's sequence as $1$ (and others as $0$). Computing one convolution gives the number of wins from this matchup at every alignment position. Summing the results of the three cases and taking the maximum yields the answer.

Let $A$ be the pattern string of length $m$, and $B$ be the text string of length $n$, where $A(x)$ denotes the $x$-th character of $A$. Defining $D(i) = A(m-i-1)$, consider the following function:

$$
\begin{aligned}
f(x) &= \sum_{i=0}^{m-1}A(i)B(x-m+1+i)\\
&=\sum_{i=0}^{m-1}D(m-i-1)B(x-m+1+i)\\
&=\sum_{i=0}^{m-1}D(i)B(x-i)
\end{aligned}
$$

Since $1\cdot 1=1$ is the only non-zero product, this counts the exact number of wins for this matchup at each position.

Time complexity: $O(3(n+m)\log (n+m))$.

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
const int N = (1<<20) + 10;
int n, m, len, l;
int f[N], g[N], h[N], ans[N], rev[N];
char s[N], t[N];
void pre() {
	for (len = 1, l = 0; len <= n + m; len <<= 1, l++);
	for (int i = 0; i < len; i++) rev[i] = (rev[i>>1] >> 1) | ((i&1) << (l-1));
}
int ksm(int a, int b) {int ret = 1; while (b) {if (b & 1) ret = (ret * a) % P; a = a * a % P; b >>= 1;} return ret;}
void ntt(int *f, int fg) {
	for (int i = 0; i < len; i++) if (i < rev[i]) swap(f[i], f[rev[i]]);
	for (int i = 2; i <= len; i <<= 1) {
		int wn = ksm(3, (P-1) / i);
		if (fg == -1) wn = ksm(wn, P-2);
		for (int j = 0; j < len; j += i) {
			for (int k = j, w = 1; k < j + (i>>1); k++, w = w * wn % P) {
				int p = f[k], q = w * f[k+(i>>1)] % P;
				f[k] = (p + q) % P;
				f[k+(i>>1)] = (p - q + P) % P;
			}
		}
	}
	if (fg == -1) {
		int inv = ksm(len, P-2);
		for (int i = 0; i < len; i++) f[i] = f[i] * inv % P;
	}
}
void solve(char a, char b) {
	for (int i = 0; i < len; i++) {
		f[i] = (s[i] == a) ? 1 : 0;
		g[i] = (t[i] == b) ? 1 : 0;
	}
	ntt(f, 1), ntt(g, 1);
	for (int i = 0; i < len; i++) f[i] = f[i] * g[i] % P;
	ntt(f, -1);
	for (int i = 0; i < len; i++) ans[i] += f[i];
	//for (int i = 0; i < len; i++) ans[i] = (ans[i] + f[i] * g[i] % P) % P;
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	cin >> n >> m >> s >> t;
	reverse(t, t + m);
	pre();
	solve('S', 'R');
	solve('R', 'P');
	solve('P', 'S');
	//ntt(ans, -1);
	int mx = 0;
	for (int i = m-1; i < len; i++) mx = max(mx, ans[i]);
	cout << mx << '\n';
	return 0;
}
```
{% endspoiler %}

# I - Slot Machines
## Problem Statement

Given $n$ integers, you may choose a starting position $k$ for a repeating period and a period length $p$ starting from position $k$ such that the original sequence satisfies this periodicity (note: the final repetition does not need to be complete). Find the minimum value of $k+p$.

## Approach

An ingenious application of the KMP algorithm.

KMP can compute the minimum period of a string. If we can determine the minimum period ending at each position, we can solve this problem.

Consider reversing the number sequence. We know KMP computes the length of the longest proper prefix matching the current suffix, called a $border$. Suppose the current position has length $i$ and its longest suffix-prefix match is denoted $border$; then $i-border$ is the minimum period satisfying the condition above.

Let us prove why this works:

In Figure 1, the blue and red segments are completely identical substrings, so we call the green segment the minimum leftward period ending at the current position $i$.

![Figure1](https://upload.cc/i1/2021/09/08/3hcvLQ.png)

Crucially, in Figure 2, we see the space occupied by the green segment inside the blue segment, highlighted in purple. Because the blue and red segments are identical, this purple segment carries over to the red segment as well.

![Figure2](https://upload.cc/i1/2021/09/08/aONQEW.png)

Continuing this by induction yields Figure 3: the purple and green segments form the repeating period, and we can see a small leftover portion on the far left that is not completely filled. What is it?

![Figure3](https://upload.cc/i1/2021/09/08/YJDhCA.png)

Highlighting that final unfilled segment in brown: since it lies inside the red segment and the red and blue segments are identical, it maps onto the blue segment, and shifting symmetrically shows it is an exact prefix of the period itself. Thus, this final segment corresponds to the leading part of one period.

![Figure4](https://upload.cc/i1/2021/09/08/OEDzP7.png)

Thus, such a period satisfies the problem's condition. Truly elegant!

Extension: If we want to check whether a period completely fills the prefix ending at $i$,
we only need $i \bmod (i - border) = 0$, so that the small brown leftover segment does not exist.

For this problem, we simply reverse the original sequence, run KMP once, compute the optimal value at each position, and take the $\min$.

Time complexity: $O(n)$.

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
void getfail(vi &s, vi &fail) {
	int n = s.size();
	for (int i = 1, j = 0; i < n; i++) {
		while (j && s[i] != s[j]) j = fail[j-1];
		if (s[i] == s[j]) fail[i] = ++j;
	}
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	int n;
	cin >> n;
	vi s(n), fail(n);
	for (int i = n-1; i >= 0; i--) {
		cin >> s[i];
	}
	getfail(s, fail);
	int k = 1e9, p = 1e9;
	for (int i = 0; i < n; i++) {
		int nk = n - i - 1, np = i + 1 - fail[i];
		if (nk + np < k + p || (nk + np == k + p && np < p)) {
			k = nk;
			p = np;
		}
	}
	cout << k << ' ' << p << '\n';
	return 0;
}
```
{% endspoiler %}


# K - Untangling Chain
## Problem Statement
A point moves on a grid for $N$ steps. Given the turning direction at each step, determine the distance to move in each step so that the resulting path has no self-intersections.

$N\leqslant 10^4$
## Approach
Maintain a current minimum bounding rectangle that covers all paths traversed so far. At each step, moving just beyond the boundary of this rectangle guarantees that on the next turn there will be no other path segments along the new direction besides the current point.

Total time complexity: $O(N)$.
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
	int n, dir = 0, x = 0, y = 0, mxx = 0, mnx = 0, mxy = 0, mny = 0;
	cin >> n;
	for (int i = 0; i < n; i++) {
		int a, b;
		cin >> a >> b;
		if (dir == 0) {
			cout << mxx - x + 1 << ' ';
			x = ++mxx;
		} else if (dir == 1) {
			cout << mxy - y + 1 << ' ';
			y = ++mxy;
		} else if (dir == 2) {
			cout << x - mnx + 1 << ' ';
			x = --mnx;
		} else {
			cout << y - mny + 1 << ' ';
			y = --mny;
		}
		dir = (dir + b + 4) % 4;
	}
	return 0;
}
```
{% endspoiler %}