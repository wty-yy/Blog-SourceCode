---
title: CDQ Divide and Conquer
hide: true
lang: en
math: true
abbrlink: 44062-en
date: 2021-12-07 16:54:08
index_img:
banner_img:
category:
 - coding
 - algorithm
tags:
 - Divide and Conquer
---

> Back when I was doing OI, I came across CDQ divide and conquer, but because I did not understand the concept of a **partial order** (assuming it was some advanced topic), I never really figured it out. Looking back at CDQ divide and conquer now, it is actually not that hard to understand. Below, we will build intuition for **partial orders** through examples rather than rigid formal definitions.

## Partial Order Relations

A **partial order** is a binary relation (see Baidu Baike's [Partial Order Relation](https://baike.baidu.com/item/%E5%81%8F%E5%BA%8F%E5%85%B3%E7%B3%BB/943166) for the strict definition requiring three axioms). Here, you can simply think of it as a comparison operator acting on two elements, such as $\leqslant$, $\geqslant$, $<$, or $>$ over the real numbers—for instance, partial orders on the ring of integers like $1\leqslant 2$, $-1\leqslant 0$, and so on.


### n-Dimensional Partial Order

Given $n$-dimensional vectors (points) $(a_1,a_2,\cdots, a_n)$, if a partial order **acts** on two $n$-dimensional vectors, we call it an $n$-dimensional partial order. Two vectors satisfy an $n$-dimensional partial order if and only if each coordinate pair satisfies a corresponding $1$-dimensional partial order.

**Note**: Calling this **acting** on elements is technically imprecise, since a relation does not modify elements; rigorously, a relation is defined over a Cartesian product.

For example, if $(a_1,a_2,\cdots,a_n)\leqslant (b_1,b_2,\cdots,b_n)$ holds whenever $a_1 \leqslant b_1, a_2\leqslant b_2,\cdots,a_n\leqslant b_n$ ($n$ separate $1$-dimensional partial orders), then $\leqslant$ is an $n$-dimensional partial order.

As another example, an **inversion pair** is actually a $2$-dimensional partial order. Consider a sequence
$$a_1,a_2,\cdots, a_n$$
If $i < j$ and $a_i > a_j$, then $(a_i, a_j)$ is called an inversion pair.

We can define an equivalent partial order for **inversion pairs**: let $V = \{(i,  a_i):1\leqslant i\leqslant n\}$ be a $2$-dimensional set, and define the partial order such that $(i, a_i) > (j, a_j)$ whenever $i < j$ and $a_i > a_j$.

### The n-Dimensional Partial Order Problem

Given an $n$-dimensional set $V = \{(a_1,a_2,\cdots, a_n)\}$ and a partial order $\leqslant$ defined over pairs of elements in $V$, how many pairs of points in $V$ satisfy this partial order?

## CDQ Divide and Conquer

At its core, CDQ divide and conquer is simply the divide-and-conquer algorithm (the exact same idea used in **merge sort**). CDQ divide and conquer shows how this technique applies to $n$-dimensional partial order problems, solving the $n$-dimensional case in $O(N\log^{n-1}(N))$ time (in practice, it is usually used up to $4$ dimensions, since in higher dimensions it can be slower than an $O(n^2)$ brute-force approach).

Let's work from lower dimensions up to higher dimensions.

### 2D Partial Order

To count inversions, we first sort by the first dimension $i$ so that it satisfies the partial order (which is simply the default ascending index order).

We then solve the problem using divide and conquer. Because recursion descends to the base case before unwinding, at every step on the way back up, **the first dimension of the left half** satisfies the partial order with respect to **the first dimension of the right half** (this is the key property).

Next, we sort the left half and the right half separately by the second dimension. Using **two pointers**—pointing to the left half and the right half respectively—we only need to count the pairs that satisfy the second-dimension partial order. Thanks to monotonicity after sorting, this step can be completed in linear time.

Problem: [Luogu - P1908 Inversions](https://www.luogu.com.cn/problem/P1908)

Time complexity: $O(Nlog^2N)$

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
const int N = 5e5 + 10;
int a[N];
int cdq(int *a, int n) {
	if (n == 1) {
		return 0;
	}
	int mid = n / 2, l = 0, r = mid;
	int ans = cdq(a, mid) + cdq(a+mid, n-mid);
	sort(a, a+mid), sort(a+mid, a+n);
	for (; l < mid; l++) {
		while (r < n && a[r] < a[l]) r++;
		ans += r - mid;
	}
	return ans;
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n;
	cin >> n;
	for (int i = 0; i < n; i++) cin >> a[i];
	cout << cdq(a, n) << '\n';
	return 0;
}
```
{% endspoiler %}


This is actually slower than standard divide-and-conquer inversion counting. Since we are already using divide and conquer, we can sort as we go: using `inplace_merge()` performs the same merge step as merge sort, reducing the complexity to $O(N\log N)$.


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
const int N = 5e5 + 10;
int a[N];
int cdq(int *a, int n) {
	if (n == 1) {
		return 0;
	}
	int mid = n / 2, l = 0, r = mid;
	int ans = cdq(a, mid) + cdq(a+mid, n-mid);
	for (; l < mid; l++) {
		while (r < n && a[r] < a[l]) r++;
		ans += r - mid;
	}
	inplace_merge(a, a + mid, a + n);
	return ans;
}
signed main(){
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	int n;
	cin >> n;
	for (int i = 0; i < n; i++) cin >> a[i];
	cout << cdq(a, n) << '\n';
	return 0;
}
```
{% endspoiler %}

### 3D Partial Order

Following the same idea as the 2D case, a 3D partial order comes down to counting pairs that satisfy the third-dimension partial order under the condition that the second dimension is kept ordered. There are two approaches:

- Fenwick tree

- Nested CDQ (CDQ inside CDQ)

Problem: [Luogu - P3810 [Template] 3D Partial Order (Flowers Blooming on the Path)](https://www.luogu.com.cn/problem/P3810)

#### Fenwick Tree

We use a Fenwick tree to count how many elements currently inserted are less than or equal to the queried element, using the third-dimension value as the tree's `key`. Whenever the left and right pointers satisfy the second-dimension condition (the first dimension is already guaranteed), we add the third-dimension value of the point at the left pointer into the Fenwick tree. Once all qualifying left-pointer points have been inserted, querying the right pointer's third-dimension value gives the count of all points satisfying the third-dimension partial order.

Time complexity: $O(N\log^2 N)$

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
const int N = 2e5 + 10;
struct Node {
    int a, b, c, n, id;
    bool operator < (Node &y) {
        if (a != y.a) return a < y.a;
        else if (b != y.b) return b < y.b;
        else return c < y.c;
    }
    bool operator == (Node &y) {
        return (a == y.a && b == y.b && c == y.c);
    }
} A[N];
int n, m;
bool cmp(const Node &x, const Node &y) {
    return x.b < y.b;
}
int ans[N], t[N], cnt[N];
void update(int p, int x) {for (; p <= m; p += p & (-p)) t[p] += x;}
int query(int p) {int ret = 0; for (; p; p -= p & (-p)) ret += t[p]; return ret;}
void cdq(Node *A, int n) {
    if (n == 1) {
        ans[A[0].id] += A[0].n - 1;
        return;
    }
    int mid = n / 2, l = 0, r = mid;
    cdq(A, mid), cdq(A + mid, n - mid);
    for (; r < n; r++) {
        while (A[l].b <= A[r].b && l < mid) {
            update(A[l].c, A[l].n);
            l++;
        }
        ans[A[r].id] += query(A[r].c);
    }
    for (int i = 0; i < l; i++)
        update(A[i].c, -A[i].n);
	inplace_merge(A, A + mid, A + n, cmp);
}
signed main() {
#ifdef _DEBUG
    //  FILE *file = freopen("out", "w", stdout);
#endif
    ios::sync_with_stdio(0);
    cin.tie(0);
    cin >> n >> m;
    for (int i = 0; i < n; i++) {
        cin >> A[i].a >> A[i].b >> A[i].c;
        A[i].id = i;
    }
    sort(A, A + n);
    int tot = 0;
    for (int j = 0; j < n;) {
        A[tot] = A[j];
        while (A[tot] == A[j] && j < n) {
            j++;
            A[tot].n++;
        }
        A[tot].id = tot;
        tot++;
    }
    cdq(A, tot);
    for (int i = 0; i < tot; i++) cnt[ans[A[i].id]] += A[i].n;
    for (int i = 0; i < n; i++) cout << cnt[i] << '\n';
    return 0;
}
```
{% endspoiler %}

#### Nested CDQ

Consider whether we can collapse the first two dimensions into one, or represent the first dimension using a tag so the problem reduces to a 2D partial order solvable by CDQ. It turns out the latter approach works cleanly.

For the first dimension, all points across the left and right halves of the current array already satisfy the partial order. So we assign the label `L` to every point in the left half and `R` to every point in the right half, then sort the entire subarray by the second dimension. What remains is a **2D partial order** problem on the second and third dimensions, with the extra requirement that counted pairs must have an `L`-labeled point on the left and an `R`-labeled point on the right.

**Note**: When moving from the first CDQ to the second CDQ, you should allocate a separate array so that sorting in the second CDQ does not scramble the monotonicity of one side in the first CDQ. Alternatively, using `stable_sort` directly in the first CDQ is even simpler; `stable_sort` is necessary here to preserve the original relative order of the first dimension—specifically, to keep an `L` label from ending up to the right of an `R` label when two points have the same second-dimension value.

Time complexity: $O(N\log^2 N)$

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
const int N = 2e5 + 10;
struct Node {
	int a, b, c, n, id;
	bool fg; // fg就是左右标号，L记为0，R记为1
	bool operator < (Node &y) {
		if (a != y.a) return a < y.a;
		else if (b != y.b) return b < y.b;
		else return c < y.c;
	}
	bool operator == (Node &y) {
		return (a == y.a && b == y.b && c == y.c);
	}
} A[N], B[N];
int n, m;
bool cmp2(const Node &x, const Node &y) {return x.b < y.b;}
bool cmp3(const Node &x, const Node &y) {return x.c < y.c;}
int ans[N], cnt[N];
void cdq2(Node *A, int n) {
	if (n == 1) return;
	int mid = n/2, l = 0, r = mid, k = 0, cnt = 0;
	cdq2(A, mid), cdq2(A + mid, n - mid);
	for (; r < n; r++) {
		while (A[l].c <= A[r].c && l < mid) {
			cnt += A[l].n * (A[l].fg ^ 1);
			l++;
		}
		ans[A[r].id] += cnt * A[r].fg;
	}
	inplace_merge(A, A + mid, A + n, cmp3);
}
void cdq(Node *A, int n) {
	if (n == 1) {
		ans[A[0].id] += A[0].n - 1;
		return;
	}
	int mid = n/2;
	cdq(A, mid), cdq(A + mid, n - mid);
	for (int i = 0; i < n; i++) {
		B[i] = A[i];
		B[i].fg = (i >= mid);
	}
	inplace_merge(B, B + mid, B + n, cmp2);
	cdq2(B, n);
	inplace_merge(A, A + mid, A + n, cmp2);
//或者
/*
	for (int i = 0; i < n; i++) A[i].fg = (i >= mid);
	stable_sort(A, A + n, cmp2);
	cdq2(A, n);
*/
}
signed main() {
#ifdef _DEBUG
//	FILE *file = freopen("out", "w", stdout);
#endif
	ios::sync_with_stdio(0);
	cin.tie(0);
	cin >> n >> m;
	for (int i = 0; i < n; i++) {
		cin >> A[i].a >> A[i].b >> A[i].c;
		A[i].id = i;
	}
	sort(A, A + n);
	int tot = 0;
	for (int j = 0; j < n;) {
		A[tot] = A[j];
		while (A[tot] == A[j] && j < n) {
			j++;
			A[tot].n++;
		}
		A[tot].id = tot;
		tot++;
	}
	cdq(A, tot);
	for (int i = 0; i < tot; i++) cnt[ans[A[i].id]] += A[i].n;
	for (int i = 0; i < n; i++) cout << cnt[i] << '\n';
	return 0;
}
```
{% endspoiler %}

Extending nested CDQ generalizes this approach to $n$-dimensional partial orders in $O(N\log^{n-1}N)$ time.

### 4D Partial Order

Problem: [HDU - 5126 stars](https://acm.dingbacode.com/showproblem.php?pid=5126)

Take the time a star appears as the first dimension, and its coordinates as the second, third, and fourth dimensions. Each 3D box query can be expressed using 3D prefix sums (split into $8$ points via inclusion-exclusion). Note that query points are not counted as stars, so the left half only keeps star points and the right half only keeps query points—which is where the auxiliary `B` array shows its value.

Time complexity: $O(N\log^3N)$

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
const int N = 4e5 + 10;
struct Node {
    int a, b, c, d, id, f;
    Node(){}
    Node(int a, int b, int c, int d, int id, int f = 0): a(a), b(b), c(c), d(d), id(id), f(f){}
} A[N], B[N];
bool cmp1(const Node &x, const Node &y) {return x.b < y.b;}
bool cmp2(const Node &x, const Node &y) {return x.c < y.c;}
int ans[N], t[N], tot, hsh[N];
void update(int p, int x) {for (; p <= tot; p += p&(-p)) t[p] += x;}
int query(int p) {int ret = 0; for (; p; p -= p&(-p)) ret += t[p]; return ret;}
void cdq2(Node *A, int n) {
    if (n <= 1) return;
    int mid = n / 2, l = 0, r = mid;
    cdq2(A, mid), cdq2(A + mid, n - mid);
    for (; r < n; r++) {
        while (l < mid && A[l].c <= A[r].c) {
            update(A[l].d, (A[l].f == 0));
            l++;
        }
        ans[A[r].id] += query(A[r].d) * A[r].f;
    }
    for (int i = 0; i < l; i++) update(A[i].d, -(A[i].f == 0));
    inplace_merge(A, A + mid, A + n, cmp2);
}
void cdq(Node *A, int n) {
    if (n <= 1) return;
    int mid = n / 2, k = 0, bmid = 0;
    cdq(A, mid), cdq(A + mid, n - mid);
    for (int i = 0; i < n; i++) {
        if ((i < mid && !A[i].f) || (i >= mid && A[i].f)) B[k++] = A[i];
        if (i == mid-1) bmid = k;
    }
    inplace_merge(B, B + bmid, B + k, cmp1);
    cdq2(B, k);
    inplace_merge(A, A + mid, A + n, cmp1);
}
signed main(){
#ifdef _DEBUG
    freopen("in", "r", stdin);
    //FILE *file = freopen("out", "w", stdout);
#endif
    int T;
    scanf("%d", &T);
    while (T--) {
        int Q, n = 0, m = 0;
        scanf("%d", &Q);
        for (int i = 0; i < Q; i++) {
            int f, x, y, z, a, b, c;
            scanf("%d %d %d %d", &f, &x, &y, &z);
            if (f == 1) {
                A[n++] = Node(i, x, y, z, 0);
                hsh[tot++] = z;
            } else {
                scanf("%d %d %d", &a, &b, &c);
                x--, y--, z--;
                A[n++] = Node(i, a, b, c, m, 1);
                A[n++] = Node(i, x, b, c, m, -1);
                A[n++] = Node(i, a, y, c, m, -1);
                A[n++] = Node(i, a, b, z, m, -1);
                A[n++] = Node(i, x, y, c, m, 1);
                A[n++] = Node(i, a, y, z, m, 1);
                A[n++] = Node(i, x, b, z, m, 1);
                A[n++] = Node(i, x, y, z, m, -1);
                hsh[tot++] = c, hsh[tot++] = z;
                m++;
            }
        }
        sort(hsh, hsh + tot);
        tot = unique(hsh, hsh + tot) - hsh;
        for (int i = 0; i < n; i++) A[i].d = lower_bound(hsh, hsh + tot, A[i].d) - hsh + 1;
        for (int i = 0; i < m; i++) ans[i] = 0;
        cdq(A, n);
        for (int i = 0; i < m; i++) cout << ans[i] << '\n';
    }
    return 0;
}
```
{% endspoiler %}
