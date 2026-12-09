---
title: Algorithm Summary
math: true
hide: true
lang: en
abbrlink: 57899-en
date: 2021-07-27 15:09:27
category:
 - coding
 - algorithm
tags:
---

This summary is divided into two parts: the first part is the [Algorithm Problem Classification](./#algorithm-problem-classification) from this blog, and the second part covers various [Classic Algorithms](./#classic-algorithms).

## ACM Algorithm Review
In the second semester of my junior year, I began reviewing algorithms again, compiled the following notes, and refined the implementations of many algorithms:
1. [Quadrangle Inequality DP Optimization](/posts/63500-en/)
2. [Segment Tree](/posts/48555-en/): standard segment trees, dynamic segment trees, range chmin/upper-bound operations, range historical extremum operations, etc.
3. [String Algorithms](/posts/12920-en/): Trie, KMP, Aho-Corasick automaton, suffix array, suffix automaton, string hashing, and Manacher's palindrome algorithm.

Journal:
1. [2023 Algorithm Review](/posts/35639-en/)

## Algorithm Problem Classification

### By Problem Type

#### Brute Force
1. [CF1554 B. Cobb](/posts/18831-en/#b-cobb)

#### Greedy
1. [CF1809 D. Binary String Sorting](/posts/50571-en/)
2. [CF1566 D. Seating Arrangements](/posts/13476-en/#d-seating-arrangements)
3. [CF1567 D. Expression Evaluation Error](/posts/29690-en/#d-expression-evaluation-error)
4. [CF1586 C. Omkar and Determination](/posts/49235-en/#c-omkar-and-determination)

#### Dynamic Programming
1. [CF1515 E. Phoenix and Computers](/posts/39644-en/)
2. [CF1557 D. Ezzat and Grid](/posts/18657-en/#d-ezzat-and-grid)
3. [CF1559 E. Mocha and Stars](/posts/18847-en/)
4. [CF1614 D1. Divan and Kostomuksha (easy version)](/posts/63615-en/#d1-divan-and-kostomuksha-easy-version)
5. [CF1793 F. Rebrending](/posts/39924-en/#f-rebrending)

#### Combinatorics
1. [CF1515 E. Phoenix and Computers](/posts/39644-en/)
2. [CF1549 E. The Three Little Pigs](/posts/7247-en/#e-the-three-little-pigs)
3. [CF1569 C. Jury Meeting](/posts/8305-en/#c-jury-meeting)

#### Number Theory
1. [CF1549 D. Integers Have Friends](/posts/7247-en/#d-integers-have-friends)
2. [CF1559 E. Mocha and Stars](/posts/18847-en/)
3. [CF1561 D. Up the Strip](/posts/25882-en/#d-up-the-strip)
4. [CF1614 D1. Divan and Kostomuksha (easy version)](/posts/63615-en/#d1-divan-and-kostomuksha-easy-version)

#### Computational Geometry
1. [CF1549 F1. Gregor and the Odd Cows (Easy)](/posts/7247-en/#f1-gregor-and-the-odd-cows-easy)

#### Bitwise Operations
1. [CF1451 E. Bitwise Queries](/posts/16773-en/)
2. [CF1554 C. Mikasa](/posts/18831-en/#c-mikasa)
3. [CF1556 D. Take a Guess](/posts/23754-en/#d-take-a-guess)
4. [CF1614 C. Divan and bitwise operations](/posts/63615-en/#c-divan-and-bitwise-operations)

#### Constructive Algorithms
1. [CF1549 E. The Three Little Pigs](/posts/7247-en/#e-the-three-little-pigs)
2. [CF1554 D. Diane](/posts/18831-en/#d-diane)
3. [CF1559 D2. Mocha and Diana (Hard Version)](/posts/8910-en/)
4. [CF1561 E. Bottom-Tier Reversals](/posts/25882-en/#e-bottom-tier-reversals)
5. [CF1562 C. Rings](/posts/3451-en/#c-rings)
6. [CF1566 E. Buds Re-hanging](/posts/13476-en/#e-buds-re-hanging)
7. [CF1567 C. Carrying Conundrum](/posts/29690-en/#c-carrying-conundrum)
8. [CF1586 B. Omkar and Heavenly Tree](/posts/49235-en/#b-omkar-and-heavenly-tree)
9. [ARC159 C. Permutation Addition](/posts/35891-en/#c-permutation-addition)

#### Graph Theory
1. [CF1552 D. Array Differentiation](/posts/54761-en/#d)
2. [CF1559 D2. Mocha and Diana (Hard Version)](/posts/8910-en/)
3. [CF1566 E. Buds Re-hanging](/posts/13476-en/#e-buds-re-hanging)
4. [CF1586 E. Moment of Bloom](/posts/49235-en/#e-moment-of-bloom)

#### Strings
1. [CF1562 D. Two Hundred Twenty One](/posts/3451-en/#d-two-hundred-twenty-one)
2. [CF1562 E. Rescue Niwen!](/posts/3451-en/#e-rescue-niwen)

#### Interactive Problems
1. [CF1451 E. Bitwise Queries](/posts/16773-en/)
2. [CF1586 D. Omkar and the Meaning of Life](/posts/49235-en/#d-omkar-and-the-meaning-of-life)

#### Simulation
1. [CF1567 D. Expression Evaluation Error](/posts/29690-en/#d-expression-evaluation-error)
2. [CF1569 D. Inconvenient Pairs](/posts/8305-en/#d-inconvenient-pairs)

### By Specific Algorithm

#### Segment Tree
1. [CF1555 E. Boring Segments](/posts/13627-en/)
2. [CF1557 D. Ezzat and Grid](/posts/18657-en/#d-ezzat-and-grid)
3. [CF1567 E. Non-Decreasing Dilemma](/posts/29690-en/#d-expression-evaluation-error)
4. [CF1793 F. Rebrending](/posts/39924-en/#f-rebrending)

#### RMQ (Range Minimum/Maximum Query)
1. [CF1549 D. Integers Have Friends](/posts/7247-en/#d-integers-have-friends)
2. [CF1556 E. Equilibrium](/posts/23754-en/#e-equilibrium)

#### Disjoint Set Union (Union-Find)
1. [CF1559 D2. Mocha and Diana (Hard Version)](/posts/8910-en/)

#### Möbius Inversion
1. [CF1559 E. Mocha and Stars](/posts/18847-en/)

#### Two Pointers
1. [CF1555 E. Boring Segments](/posts/13627-en/)

#### Simulated Annealing
1. [CF1556 H. DIY Tree](/posts/23754-en/#h-diy-tree)

## Classic Algorithms

#### Union-Find (Disjoint Set Union)
```cpp
int fa[N];
int getfa(int x) {
    if (fa[x] == x) return x;
    fa[x] = getfa(fa[x]);
    return fa[x];
}
```
#### Spanning Tree: Kruskal
```cpp
struct Edge{int u, v, w;} e[M];
bool cmp(Edge a, Edge b) {return a.w > b.w;}
int tot;
void kruskal() {
    sort(e + 1, e + 1 + tot, cmp);
    for (int i = 1; i <= tot; i++) {
        int u = e[i].u, v = e[i].v;
        double w = e[i].w;
        if (w < 10 || w > 1000) continue;
        if (getfa(u) != getfa(v)) {
            ans += w * 100;
            fa[getfa(u)] = getfa(v);
        }
    }
}
```
### LCA
#### Binary Lifting
```cpp
//1<<18 = 262144
//1<<19 = 524288
//如果总的点数为1e6就选择19就好了
//1<<20 = 1048576
int dep[N], pos[N][20];
inline void dfs(int u, int fa) {
    for (int i = 1; i <= 18; i++) {
        if (dep[u] < (1 << i)) break;
        pos[u][i] = pos[pos[u][i - 1]][i - 1];
    }
    for (int i = head[u]; i; i = e[i].nt) {
        int v = e[i].b;
        if (v == fa) continue;
        pos[v][0] = u;
        dep[v] = dep[u] + 1;
        dfs(v, u);
    }
}
int lca(int x, int y) {
    if (dep[x] < dep[y]) swap(x, y);
    int t = dep[x] - dep[y];
    for (int i = 0; i <= 18 && t; i++, t >>= 1) if (t & 1) x = pos[x][i];
    if (x == y) return x;
    for (int i = 18; i >= 0; i--) {
        if (pos[x][i] != pos[y][i]) {
            x = pos[x][i];
            y = pos[y][i];
        }
    }
    return pos[x][0];
}
```
#### Heavy-Light Decomposition
The full Heavy-Light Decomposition implementation is given [below](./#heavy-light-decomposition-2).

By repeatedly jumping past the head of the deeper heavy chain, the two nodes eventually land on the same chain, where the node with the smaller `dep` is their LCA.
### Sparse Table (ST) - RMQ
```cpp
//与倍增原理相似，只需要把点权左移就好了
int n, mx[N][16], lg[N];
void query(int x, int y) {
    --x; //所有的点权向左释放到边权上，所以x左移一个
    int t = lg[y - x]; x += (1 << t);
    printf("%d\n", max(mx[x][t], mx[y][t])); //利用并集O(1)求解

}
void make_ST() {
    read(n);
    for (int i = 1; i <= n; i++) {
        lg[i] = lg[i - 1] + (1 << (lg[i - 1] + 1) == i); //预处理,log2(i)向下取整
        read(mx[i][0]);
    }
    for (int i = 1; i <= n; i++) {
        for (int j = 1; j <= 15; j++) {
            if (i < (1 << j)) break;
            mx[i][j] = max(mx[i][j - 1], mx[i - (1 << (j - 1))][j - 1]);
        }
    }
}
```
### Fenwick Tree (Binary Indexed Tree)
#### Basics
```cpp
int c[N];
void update(int x, int t) {
    for (; x <= n; x += x & (-x)) c[x] += t;
}
int query(int x) {
    int ret = 0;
    for (; x; x -= x & (-x)) ret += c[x];
    return ret;
}
```
#### Counting Inversions
```cpp
///hsh[]为离散后的对应的编号
int inversion() {
	for (int i = 1; i <= n; i++) {
		update(hsh[i], 1);
		ans += i - query(hsh[i]);
	} 
}
```
#### Range Update, Range Query (Difference Array)

Let `A[]` be the original array and `c1[]` be the difference array, $c1[i]=A[i]-A[i-1](A[0]=0)$, so $A[j]=\sum\limits_{i=1}^jc1[i]$. Querying `c1` easily supports point queries, while updating the range `[l,r]` only requires adding 1 to $c1[l]$ and subtracting 1 from $c1[r+1]$.

For range queries (counting how many times each $c1[j]$ appears): $\sum\limits_{i=1}^{p}\sum\limits_{j=1}^ic1[j]=c1[1]\cdot p+c1[2]\cdot (p-1)+c1[3]\cdot (p-2)\cdots\cdots=\sum\limits_{i=1}^pc1[i]\cdot (p-i+1)$

$=\sum\limits_{i=1}^pc1[i]\cdot (p+1)-\sum\limits_{i=1}^pc1[i]\cdot i$. Since $(p+1)$ is a constant, we only need to maintain two Fenwick trees: one for $c1[i]$ and one for $c2[i]=c1[i]\cdot i$.

```cpp
void update(int x, int t) {
    for (int i = x; i <= n; i += i & (-i)) c1[i] += t, c2[i] += t * x;
}
int query(int x) {
    int ret = 0;
    for (int i = x; i; i -= i & (-i)) ret += c1[i] * (x + 1) - c2[i];
    return ret;
}
void build() {
    int mem = 0;
    for (int i = 1; i <= n; i++) update(i, val[i] - mem), mem = val[i];
}
//更新区间[l,r]
update(l, k); update(r + 1, -k);
//求区间和[l,r]
query(r) - query(l - 1)
```

### 2D Fenwick Tree
#### Point Update, Range Query

`query(x, y)` computes the sum of elements in the rectangle with top-left corner `(1, 1)` and bottom-right corner `(x, y)`, denoted by $sum[x][y]$.

```cpp
void update(int x, int y, int t) {
    for (int i = x; i <= n; i += i & (-i))
    for (int j = y; j <= m; j += j & (-j))
        c[i][j] += t;
}
int query(int x, int y) {
    int ret = 0;
    for (int i = x; i; i -= i & (-i))
    for (int j = y; j; j -= j & (-j))
        ret += c[i][j];
    return ret;
}
(a,b)为左上角(c,d)为右下角，ans=query(c,d)-query(a-1,d)-query(c,b-1)+query(a-1,b-1)
```
#### Range Update, Point Query (Difference Array)
Let `A` be the original array and `c` be the difference array. Directly computing the prefix sum gives $sum[x][y]=sum[x-1][y]+sum[x][y-1]-sum[x-1][y-1]+A[x][y]$.

To make $\sum\limits_{i=1}^x\sum\limits_{j=1}^yc[i][j]=A[x][y]$, we define $c[x][y]=A[x][y]-(A[x-1][y]+A[x][y-1]-A[x-1][y-1])$.

Thus $\sum\limits_{i=1}^x\sum\limits_{j=1}^yc[i][j]=sum[x][y]-(sum[x-1][y]+sum[x][y-1]-sum[x-1][y-1])=A[x][y]$.
```cpp
区间修改方法
初始时
0	0	0	0
0	0	0	0
0	0	0	0
0	0	0	0
差分数组修改方法
0	0	0	0
0	k	0  -k
0	0	0	0
0  -k   0   k
原数组变化效果
0	0	0	0
0	k	k	0
0	k	k	0
0	0	0	0
左上角为(x,y)右下角为(a,b)的矩形区域都加上k
update(x, y, k);
update(x, b + 1, -k);
update(a + 1, y, -k);
update(a + 1, b + 1, k);
```
#### Range Update, Range Query
Just as in the 1D range query case, $sum[x][y]=\sum\limits_{k=1}^x\sum\limits_{h=1}^y\sum\limits_{i=1}^k\sum\limits_{j=1}^hc[i][j]$. Similarly, we can count how many times each $c[i][j]$ appears:

$=c[1][1]\cdot xy+c[1][2]\cdot x(y-1)+c[1][3]\cdot x(y-2)\cdots+c[2][1]\cdot (x-1)y+c[3][1]\cdot (x-2)y\cdots$

$=\sum\limits_{i=1}^x\sum\limits_{j=1}^yc[i][j]\cdot (x-i+1)(y-j+1)=\sum\limits_{i=1}^x\sum\limits_{j=1}^yc[i][j]\cdot ((x+1)(y+1)-i(y+1)-j(x+1)+ij)$

Therefore, we need to maintain four 2D Fenwick trees: $c1[i][j]=c[i][j],c2[i][j]=c[i][j]\cdot i,c3[i][j]=c[i][j]\cdot j,c4[i][j]=c[i][j]\cdot ij$.
```cpp
void update(int x, int y, int t) {
    for (int i = x; i <= n; i += i & (-i))
    for (int j = y; j <= m; j += j & (-j)) {
        c1[i][j] += t;
        c2[i][j] += t * x;
        c3[i][j] += t * y;
        c4[i][j] += t * x * y;
    }
}
int query(int x, int y) {
    int ret = 0;
    for (int i = x; i; i -= i & (-i))
    for (int j = y; j; j -= j & (-j))
        ret += c1[i][j] * (x + 1) * (y + 1) - c2[i][j] * (y + 1) - c3[i][j] * (x + 1) + c4[i][j];
    return ret;
}
//更新和查询方法和上述两篇代码一样
```

### Segment Tree

#### Basics
```cpp
//以区间加，区间查询为例
struct node {int l, r, tag, sum;}c[N*8];
void build(int p, int l, int r) {
	//重置新开的点
    c[p].l = l, c[p].r = r;
    c[p].sum = 0, c[p].tag = 0;
    if (l == r) {read(c[p].sum); return;}
    int m = (l + r) >> 1;
    build(p << 1, l, m);
    build(p << 1 | 1, m + 1, r);
    //标记上传
    pushup(p);
}
void add(int p, int l, int r, int k) {
    if (c[p].l == l && c[p].r == r) {
    	//更新该区间
        c[p].sum += (r - l + 1) * k;
        c[p].tag += k;
        return;
    }
    //标记下移
    pushdown(p);
    //分区段讨论
    int m = (c[p].l + c[p].r) >> 1;
    if (r <= m) add(p << 1, l, r, k);
    else if (l > m) add(p << 1 | 1, l, r, k);
    else {
        add(p << 1, l, m, k);
        add(p << 1 | 1, m + 1, r, k);
    }
    pushup(p);
}
//此处还有一种不用讨论的写法
void add(int p, int l, int r, int k) {
    int L = c[p].l, R = c[p].r;
    if (L > r || R < l) return;//在此处进行判断目标区间是否超出当前节点的区间范围
    if (L >= l && R <= r) {
        c[p].sum += (R - L + 1) * k;
        c[p].addv += k;
        return;
    }
    pushdown(p);
    add(p << 1, l, r, k);
    add(p << 1 | 1, l, r, k);
    pushup(p);
}
//还可以这样写
void add(int p, int l, int r, int k) {
    int L = c[p].l, R = c[p].r;
    if (L >= l && R <= r) {
        c[p].sum += (R - L + 1) * k;
        c[p].addv += k;
        return;
    }
    pushdown(p);
    int m = (c[p].l + c[p].r) >> 1;
    if (l <= m) add(p << 1, l, r, k);//这说明左儿子中一定有目标区间的一部分
    if (r > m) add(p << 1 | 1, l, r, k);//同理这说明右儿子中有目标区间的一部分
    pushup(p);
}
int query(int p, int l, int r) {
    if (c[p].l == l && c[p].r == r) return c[p].sum;
    pushdown(p);
    int m = (c[p].l + c[p].r) >> 1;
    if (r <= m) return query(p << 1, l, r);
    else if (l > m) return query(p << 1 | 1, l, r);
    else return query(p << 1, l, m) + query(p << 1 | 1, m + 1, r);
}
```
#### Iterative Segment Tree
```cpp
/*
* File    : segment_tree.cpp
* Time    : 2023/03/17 11:02:11
* Author  : wty-yy
* Version : 1.0
* Blog    : https://wty-yy.space/
* Desc    : efficient segment tree, [模板]线段树 1: https://www.luogu.com.cn/problem/P3372
            懒标记非递归线段树，支持区间修改，区间求和.
*/
#include <iostream>
#include <algorithm>
#include <cstring>
#include <math.h>
#include <vector>
#include <map>
#define ll long long
#define vi vector<int>
#define vii vector<vi>
#define pii pair<int, int>
#define vip vi<pii>
#define mkp make_pair
#define pb push_back
using namespace std;

const int N = 1e5;

class lazy_segment{
public:
    int n, h;
    ll t[N<<1], lazy[N];
    lazy_segment(int n):n(n) {
        memset(t, 0, sizeof(t));
        memset(lazy, 0, sizeof(lazy));
        h = sizeof(int) * 8 - __builtin_clz(n);
    }

    void calc(int p, int k) {  // pushup更新父节点
        t[p] = t[p<<1] + t[p<<1|1] + k * lazy[p];
    }

    void apply(int p, ll value, int k) {  // pushdown中下传懒标记
        t[p] += value * k;
        if (p < n) lazy[p] += value;
    }

    void build(int l, int r) {  // pushup区间[l,r)
        int k = 2;
        for (l += n, r += n-1; l > 1; k <<= 1) {
            l >>= 1, r >>= 1;
            for (int i = r; i >= l; i--) calc(i, k);
        }
    }

    void push(int l, int r) {  // pushdown区间[l,r)
        int s = h, k = 1 << (h-1);
        for (l += n, r += n-1; s > 0; --s, k >>= 1) {
            for (int i = l >> s; i <= r >> s; ++i) {
                if (lazy[i] != 0) {
                    apply(i<<1, lazy[i], k);
                    apply(i<<1|1, lazy[i], k);
                    lazy[i] = 0;
                }
            }
        }
    }

    void modify(int l, int r, ll value) {  // 区间[l,r)同时增加value
        push(l, l + 1);
        push(r - 1, r);
        int l0 = l, r0 = r, k = 1;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1, k <<= 1) {
            if (l&1) apply(l++, value, k);
            if (r&1) apply(--r, value, k);
        }
        build(l0, l0 + 1);
        build(r0 - 1, r0);
    }

    ll query(int l, int r) {  // 区间[l,r)求和
        push(l, l + 1);
        push(r - 1, r);
        ll ret = 0;
        for (l += n, r += n; l < r; l >>= 1, r >>= 1) {
            if (l&1) ret += t[l++];
            if (r&1) ret += t[--r];
        }
        return ret;
    }

    void print() {  // 输出全部数组
        for (int i = 0; i < n << 1; i++) cout << t[i] << ' ';
        cout << '\n';
    }
};

signed main() {
    cin.tie(0);
    ios::sync_with_stdio(0);
    int n, m;
    cin >> n >> m;
    lazy_segment seg(n);
    for (int i = 0; i < n; i++) cin >> seg.t[n + i];
    seg.build(0, n);
    while (m--) {
        int opt, x, y;
        ll value;
        cin >> opt >> x >> y;
        if (opt == 1) {
            cin >> value;
            seg.modify(x-1, y, value);
        } else cout << seg.query(x-1, y) << '\n';
    }
    return 0;
}
```
#### Persistent Segment Tree (Chairman Tree)
To find the $k$-th smallest/largest element in a subarray, first coordinate-compress the values, then insert elements from left to right into a segment tree so that each prefix corresponds to a tree version. Using dynamic node allocation optimizes memory usage. To query the values in `[l, r]`, simply subtract the `(l-1)`-th segment tree from the `r`-th segment tree. Illustrated guide: <https://blog.csdn.net/bestFy/article/details/78650360>
```cpp
int build(int l, int r) {
    int p = ++cnt; c[p].sum = 0;
    if (l < r) {
        c[p].l = build(l, mid);
        c[p].r = build(mid + 1, r);
    }
    return p;
}
int update(int pre, int l, int r, int x) {
    int p = ++cnt;
    c[p].l = c[pre].l, c[p].r = c[pre].r, c[p].sum = c[pre].sum + 1;
    if (l < r) {
        if (x <= mid) c[p].l = update(c[pre].l, l, mid, x);
        else c[p].r = update(c[pre].r, mid + 1, r, x);
    }
    return p;
}
int query(int u, int v, int l, int r, int k) {
    if (l == r) return l;
    int x = c[c[v].l].sum - c[c[u].l].sum;
    if (x >= k) return query(c[u].l, c[v].l, l, mid, k);
    else return query(c[u].r, c[v].r, mid + 1, r, k - x);
}
T[0] = build(1, tot);//tot为离散后的元素个数
for (int i = 1; i <= m; i++) T[i] = update(T[i - 1], 1, tot, hsh[i]);
ans = A[query(T[l - 1], T[r], 1, tot, k)].w;//query求出的是离散后的编号，还要对应回原数值
```
#### Sweep Line
##### Area of Union of Rectangles
Idea: https://blog.csdn.net/xianpingping/article/details/83032798

Note on memory allocation: with `N` rectangles, there can be at most `2N` distinct x-coordinates, so the segment tree needs size `8N`. Also watch out for leaf nodes in `pushup()`, which could otherwise cause out-of-bounds accesses.
```cpp
const int N = 1e5 + 10;
int n, ans;
int H[N << 1], tot;
struct Node {int l, r, h, fg;} A[N << 1];
bool cmp(Node a, Node b) {return a.h < b.h;}
struct Tree{int l, r, sum, len;};
struct Seg {
    Tree c[N << 3];
    void pushup(int p) {
        if (c[p].sum) c[p].len = H[c[p].r + 1] - H[c[p].l];
        else if (c[p].l == c[p].r) c[p].len = 0;
        //如果p为叶子节点，那么p最大可能是8N(2N*4)。如果再*2的话，就会导致越界访问
        else c[p].len = c[p << 1].len + c[p << 1 | 1].len;
    }
    void build(int p, int l, int r) {
        c[p].l = l, c[p].r = r, c[p].sum = c[p].len = 0;
        if (l == r) return;
        build(p << 1, l, mid);
        build(p << 1 | 1, mid + 1, r);
    }
    void add(int p, int l, int r, int k) {
        int ll = c[p].l, rr = c[p].r;
        if (r >= rr && l <= ll) {
            c[p].sum += k;
            pushup(p);
            return;
        }
        if (l <= mid) add(p << 1, l, r, k);
        if (r > mid) add(p << 1 | 1, l, r, k);
        pushup(p);
    }
}seg;
signed main() {
    read(n);
    for (int i = 1; i <= n; i++) {
        int x1, y1, x2, y2; read(x1), read(y1), read(x2), read(y2);
        A[i * 2 - 1] = (Node){x1, x2, y1, 1};
        A[i * 2] = (Node){x1, x2, y2, -1};
        H[i * 2 - 1] = x1, H[i * 2] = x2;
    }
    n <<= 1;
    sort(H + 1, H + n + 1);
    sort(A + 1, A + n + 1, cmp);
    tot = unique(H + 1, H + n + 1) - H - 1;
    seg.build(1, 1, tot - 1);
    for (int i = 1; i < n; i++) {
    	int l = lower_bound(H + 1, H + 1 + tot, A[i].l) - H;
    	//线段树中区间[l,r]代表的实际区间为[H[l],H[r+1]]，所以此处r要-1
    	int r = lower_bound(H + 1, H + 1 + tot, A[i].r) - H - 1;
        //不用加入第n条扫描线，因为第n条扫描线上方没有面积了
        seg.add(1, l, r, A[i].fg);
        ans += seg.c[1].len * (A[i + 1].h - A[i].h);
    }
    printf("%lld", ans);
    return 0;
}
```
### Shortest Path
#### Dijkstra
Solves the single-source shortest path problem on graphs with non-negative edge weights using a greedy strategy: repeatedly expand outward from the unvisited vertex closest to the source and relax the distances of its neighbors until all vertices have been visited.
```cpp
struct Node {
    int id, dis;
    Node(int id, int dis) {this->id = id, this->dis = dis;}
    friend bool operator < (Node a, Node b) {return a.dis > b.dis;}
};
priority_queue<Node> q;
int dis[N];
bool vis[N];
void dijkstra(int st) {
    for (int i = 1; i <= n; i++) dis[i] = MAX;
    dis[st] = 0;
    q.push(Node(st, 0));
    while (!q.empty()) {
        Node t = q.top(); q.pop();
        int u = t.id;
        if (vis[u]) continue;
        vis[u] = 1;
        for (int i = head[u]; i; i = e[i].nt) {
            int v = e[i].b, w = e[i].w;
            if (dis[v] - dis[u] > w) {
                dis[v] = dis[u] + w;
                q.push(Node(v, dis[v]));
            }
        }
    }
}
```
#### SPFA
Unlike Dijkstra's algorithm, SPFA uses a standard queue, and each vertex may enter the queue multiple times. The `vis` array tracks whether a vertex is currently in the queue; the rest is largely the same.
```cpp
struct Node {
    int id, dis;
    Node(int id, int dis) {this->id = id, this->dis = dis;}
};
queue<Node> q;
int dis[N];
bool vis[N];
void spfa(int st) {
    for (int i = 1; i <= n; i++) dis[i] = MAX;
    dis[st] = 0;
    q.push(Node(st, 0));
    while (!q.empty()) {
        Node t = q.front(); q.pop();
        int u = t.id;
        vis[u] = 0;//从队列中弹出
        for (int i = head[u]; i; i = e[i].nt) {
            int v = e[i].b, w = e[i].w;
            if (dis[v] - dis[u] > w) {
                dis[v] = dis[u] + w;
                if (!vis[v]) {//如果不在队列中
                    vis[v] = 1;
                    q.push(Node(v, dis[v]));
                }
            }
        }
    }
}
```
#### Floyd
Computes all-pairs shortest paths in a graph in $O(n^3)$ time by using intermediate vertex `k` as a bridge between vertices $i, j$: $dis[i][j]=min(dis[i][k]+dis[k][j])$.
Understanding `k`: when `k = 1`, only vertex 1 is allowed as an intermediate node; when `k = 2`, vertices 1 and 2 are allowed, and so on—in general, it represents the shortest path from vertex `i` to vertex `j` using only the first `k` vertices as intermediates.
Practice: [P1119 Post-Disaster Reconstruction](https://www.luogu.com.cn/problem/P1119)
```cpp
int dis[N][N];
void reset() {
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= n; j++)
            if (i == j) dis[i][j] = 0;
            else dis[i][j] = INF;    
}
void floyd() {
    for (int k = 1; k <= n; k++)
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++)
                Min(dis[i][j], dis[i][k] + dis[k][j]);
}
```
#### K-th Shortest Path
##### A* Algorithm
In a BFS search, the first time we reach the destination gives the shortest path, so the $k$-th time we reach the destination gives the $k$-th shortest path.

Plain brute-force BFS explores a huge search space and requires pruning. Therefore, we introduce a heuristic function `f` (estimating which vertex is most promising for reaching the destination), $f=x+h$ (where `x` is the actual distance traveled to the current vertex, and `h` is the estimated distance from the current vertex to the destination). Always expanding the state with the smallest `f` value achieves effective pruning.

How do we obtain `h`? Through preprocessing: build the reversed graph and run shortest paths backward from the destination to every vertex (stored in the `dis` array); this exact distance serves as `h`.

Next, simply use the **sum of the distance from the source to the current vertex and the shortest distance from the current vertex to the destination** as the priority queue key, so that each pop selects the most promising vertex toward the destination.

https://blog.csdn.net/qq_40772692/article/details/82530467

https://www.cnblogs.com/Paul-Guderian/p/6812255.html

```cpp
struct Kth {
    int id, use;
    Kth(int id, int use) {this->id = id, this->use = use;}
    friend bool operator < (Kth a, Kth b) {return a.use + dis[a.id] > b.use + dis[b.id];}
};
int bfs(int st, int en, int k) {
    priority_queue<Kth> q;
    q.push(Kth(st, 0));
    while (!q.empty()) {
        Kth t = q.top(); q.pop();
        int u = t.id;
        if (u == en) if (--k == 0) return t.use;
        for (int i = head[u]; i; i = e[i].nt) {
            int v = e[i].b, w = e[i].w;
            q.push(Kth(v, t.use + w));
        }
    }
    return -1;
}
//用spfa跑反向最短路比dijkstra使用的空间小很多
```
### Tarjan's Algorithm
#### Definitions
**Strongly Connected**: In a directed graph, any two vertices can reach each other.

**Vertex Cut Set**: In an undirected graph, if removing a vertex set $V$ along with all edges incident to vertices in $V$ disconnects the graph, then $V$ is called a vertex cut set.

**Vertex Connectivity**: In an undirected graph, the number of vertices in a minimum vertex cut set.

**Edge Cut Set**: In an undirected graph, if removing a set of edges disconnects the graph, that set is called an edge cut set.

**Edge Connectivity**: In an undirected graph, the number of edges in a minimum edge cut set.

**Biconnected Graph**: In an undirected graph, if the vertex connectivity is greater than 1, the graph is vertex-biconnected; if the edge connectivity is greater than 1, it is edge-biconnected. Both are commonly referred to as biconnected (i.e., removing any single vertex/edge leaves the graph connected), though they are not completely equivalent.

**Articulation Point (Cut Vertex)**: If and only if an undirected graph has vertex connectivity 1, the sole vertex in a minimum vertex cut set is called an articulation point; a graph may have multiple articulation points.

**Bridge**: If and only if an undirected graph has edge connectivity 1, the sole edge in a minimum edge cut set is called a bridge; a graph may have multiple bridges.

Two conjectures: an edge between two articulation points must be a bridge, and both endpoints of a bridge must be articulation points. **Both conjectures are false!**

As shown below, in the left graph the edge between two articulation points is not a bridge, while in the right graph the endpoints of a bridge are not articulation points.

<img src="D:\yy\program\Typora\Photos\Tarjan.jpg" style="zoom:10%">

#### Strongly Connected Components (Graph Condensation)
First run Tarjan's algorithm to identify each strongly connected component and assign all vertices in the same component the same color. Then iterate over all edges in the original graph `A`; whenever two endpoints have different colors, add a directed edge between their colors to construct the condensed graph `B`.

Diagram: http://keyblog.cn/article-72.html
```cpp
//Edge------------------------------------------------------------------
struct Edge {int b, nt;};
struct Union {
    int head[N], e_num;
    Edge e[M];
    void aedge(int u, int v) {
        e[++e_num].b = v;
        e[e_num].nt = head[u];
        head[u] = e_num;
    }
}A, B;
//----------------------------------------------------------------------
int cnt, idx[N], sz[N];//染色

//tarjan所需变量
int tot, dfn[N], low[N];
int st[N], top;//栈
bool vis[N];//判断是否在栈中

void tarjan(int u) {
    dfn[u] = low[u] = ++tot;
    vis[u] = 1;
    st[++top] = u;
    for (int i = A.head[u]; i; i = A.e[i].nt) {
        int v = A.e[i].b;
        if (!dfn[v]) {tarjan(v); Min(low[u], low[v]);}
        else if (vis[v]) Min(low[u], dfn[v]);
        //此处我认为可以写成Min(low[u], low[v]);
    }
    if (low[u] != dfn[u]) return;
    ++cnt;//新的一种颜色
    do {
        idx[st[top]] = cnt;//标记颜色
        vis[st[top]] = 0;//从栈中弹出
        sz[cnt] += val[st[top]];//点权之和
    } while(st[top--] != u);
}
//主函数中的操作-----------------------------------------------------------
for (int i = 1; i <= n; i++) if (!dfn[i]) tarjan(i);
//构造新图B
for (int u = 1; u <= n; u++) {
    for (int i = A.head[u]; i; i = A.e[i].nt) {
        int v = A.e[i].b;
        if (idx[v] != idx[u]) B.aedge(idx[u], idx[v]);
    }
}

```
#### Articulation Points (Cut Vertices)
A vertex `u` is an articulation point if and only if it satisfies either of the following two conditions:

1. `u` is the root of the DFS search tree and has more than one child subtree.

2. `u` is not the root, `u` is the parent of `v` in the DFS tree, and $dfn[u]\le low[v]$. Removing `u` prevents `v`'s subtree from reaching any ancestor of `u`.
https://zhuanlan.zhihu.com/p/101923309

```cpp
int tot, dfn[N], low[N], rt;
bool cut[N];
void tarjan(int u) {
    dfn[u] = low[u] = ++tot;
    int cnt = 0;//记录子树个数
    for (int i = head[u]; i; i = e[i].nt) {
        int v = e[i].b;
        if (!dfn[v]) {
            ++cnt;//子树+1
            tarjan(v);
            Min(low[u], low[v]);
            //对应上述两个判断条件
            if ((rt == u && cnt > 1) || (rt != u && dfn[u] <= low[v])) cut[u] = 1;
        //由于是无向图，不同讨论是否在栈中
        } else Min(low[u], dfn[v]);
    }
}
for (int i = 1; i <= n; i++) if (!dfn[i]) rt = i, tarjan(i);
```
##### Number of Connected Components Around an Articulation Point
Simply put, this asks how many connected components remain after removing an articulation point.

Here `cnt` represents the number of connected components resulting from removing vertex `u`. When `u != rt`, the root `rt` definitely lies in one of the components left after deleting `u`, so `cnt` starts at 1. Each time $dfn[u]<=low[v]$, the highest vertex reachable from `v` is `u`, meaning `v`'s subtree forms its own connected component once `u` is removed.
[Electricity](https://loj.ac/problem/10103)

```cpp
void tarjan(int u) {
    dfn[u] = low[u] = ++tot;
    int cnt = u != rt;//如果不是rt的话，rt则一定在u点去掉后的一个连通子图中，则至少有1个
    for (int i = head[u]; i; i = e[i].nt) {
        int v = e[i].b;
        if (!dfn[v]) {
            tarjan(v), Min(low[u], low[v]);
            if (dfn[u] <= low[v]) mem[u] = ++cnt;//当v到达的最小的点是u，则v属于一个连通子图中
        }
        else Min(low[u], dfn[v]);
    }
}
```
This also gives us a cleaner and better way to identify articulation points:
```cpp
//修改下这个判断
if (dfn[u] <= low[v] && ++cnt > 1) cut[u] = 1;
//很好理解，如果u点去掉后，连通子图个数为2个以上，则u就是一个割点
```
#### Bridges
An undirected edge `(u, v)` is a bridge if and only if `(u, v)` is a tree edge and satisfies $dfn[u]<low[v]$ (because `v` must use edge `(u, v)` to reach `u` or its ancestors, so deleting this edge disconnects the graph). Note: do not traverse back along the exact same edge.

Note: the placement of the condition check differs between bridges and articulation points.
https://zhuanlan.zhihu.com/p/101923309

```cpp
int tot, dfn[N], low[N];
bool cut[M << 1], vis[M << 1];
void tarjan(int u) {
    dfn[u] = low[u] = ++tot;
    for (int i = head[u]; i; i = e[i].nt) if (!vis[i]) {
        vis[i] = vis[i ^ 1] = 1;
        int v = e[i].b;
        if (!dfn[v]) {
            tarjan(v);
            Min(low[u], low[v]);
        //由于是无向图，不用讨论是否在栈中
        } else Min(low[u], dfn[v]);
        //判断是否是桥
        if (dfn[u] < low[v]) cut[i] = cut[i ^ 1] = 1;
    }
}
for (int i = 1; i <= n; i++) if (!dfn[i]) rt = i, tarjan(i);
```
#### 2-SAT
https://www.luogu.com.cn/problem/solution/P4782

Graph construction: build a directed implication graph where every directed edge represents a necessary condition.

Example: between `a` and `a'`, and between `b` and `b'`, exactly one variable in each pair is `true` (`a`, `a'`, `b`, `b'` are all boolean literals).

Example 1: Constraint: `a` and `b'` cannot both hold. Add edges: `a`$\rightarrow$`b`, `b'`$\rightarrow$`a'` (if `a` holds, then `b'` cannot hold, so `b` must hold; symmetrically for the other edge).

Example 2: Constraint: at least one of `a` and `b'` must hold. Add edges: `a'`$\rightarrow$`b'`, `b`$\rightarrow$`a` (if `a` does not hold, `a'` holds, so `b'` must hold; symmetrically for the other edge).

If `a` and `a'` lie in the same strongly connected component, then `a` and `a'` would both have to hold simultaneously, which is impossible, so there is no solution.

Conversely, if there is a directed dependency such as `a`$\rightarrow$`a'`, then `a'` must be `true` and `a` must be `false` (since setting `a` to `true` would force `a'` to be `true` as well). Using Tarjan's SCC numbering (reverse topological order), the smaller component index corresponds to the right-hand side of the implication arrow and the larger index corresponds to the left-hand side, making it straightforward to determine which literal is `true` and which is `false`. Moreover, if there is no path between `a` and `a'`, either truth assignment can be chosen, yielding multiple solutions.
```cpp
//根据题意建好有向边
for (int i = 1; i <= n; i++)
    if (idx[i] == idx[get(i)]) { //get(x)用于获取x'的序号
        printf("IMPOSSIBLE");
        return 0;
    }
for (int i = 1; i <= n; i++) {
    if (idx[i] < idx[get(i)]) printf("%d\n", i);
    else printf("%d\n", get(i));
}

```
### Heavy-Light Decomposition
[Heavy-Light Decomposition](https://www.cnblogs.com/ivanovcraft/p/9019090.html) partitions a tree into heavy chains and light edges so that the DFS discovery indices along every heavy chain are contiguous. This makes it possible to perform path updates and queries via range data structures (such as segment trees or Fenwick trees), reducing the theoretical time complexity to $O(nlog^2n)$.

#### Preprocessing
Preprocessing consists of two DFS passes starting from the root.

`dfs1`: computes subtree sizes `sz[]`, finds the heavy child `son[]`, records depths `dep[]`, and records parent nodes `prt[]`.

`dfs2`: builds the heavy chains, recording the chain head (the shallowest node on each heavy chain) `top[]`, each tree node's index in the segment tree `idx[]`, and the inverse mapping `H[]`.

```cpp
int id;
int sz[N], dep[N], prt[N], son[N], top[N], idx[N], H[N];
void dfs1(int u) {
    sz[u] = 1;
    for (int i = head[u]; i; i = e[i].nt) {
        int v = e[i].b;
        if (v == prt[u]) continue;
        prt[v] = u; dep[v] = dep[u] + 1;
        dfs1(v); sz[u] += sz[v];
        if (!son[u] || sz[v] > sz[son[u]]) son[u] = v;
    }
}
void dfs2(int u, int chain) {
    top[u] = chain;
    idx[u] = ++id;
    H[id] = u;
    if (son[u]) dfs2(son[u], chain);
    for (int i = head[u]; i; i = e[i].nt) {
        int v = e[i].b;
        if (v == prt[u] || v == son[u]) continue;
        dfs2(v, v);
    }
}
```
#### Chain Operations
Queries and updates follow the same principle: jumping to `prt[top[x]]` ensures climbing upward takes $O(log_2)$ chain jumps. At each step, move the node whose chain head is deeper until both nodes lie on the same heavy chain.
```cpp
//以查询为例，其他操作如LCA，修改……都差不多。
//线段树中查询函数，p为根节点，查询区间为[l,r]
struct Seg {int query(int p, int l, int r){...}} seg;
int query(int x, int y) {
	int ret = 0;
	while (top[x] != top[y]) {//不在同一条重链上面
    	if (dep[top[x]] < dep[top[y]]) swap(x, y);
    	//比较重链顶点的深度，因为即将要跳到较深的一个重链顶点的父亲节点上。
    	ret += seg.query(1, idx[top[x]], idx[x]);
    	x = prt[top[x]];
	}
	//最终两个节点一定会在同一条重链上面，再加上两者之间的数值即可
	if (dep[x] < dep[y]) swap(x, y);
	ret += seg.query(1, idx[y], idx[x]);
	return ret;
}
```
#### Handling Edge Weights
Because Heavy-Light Decomposition natively maintains vertex weights, handling edge weights simply requires **pushing each edge weight down to its deeper endpoint**. When processing the path between two nodes, be careful **not to include the weight at the LCA** (since the weight stored at the LCA belongs to the edge between `LCA` and `prt[LCA]`, which does not lie on the path between the two nodes).
#### Dynamically Counting Bridges Between Two Vertices
[[AHOI2005] Flight Route Planning](https://www.luogu.com.cn/record/list?user=76226)

Problem: Count the number of bridges between two vertices in an undirected graph under two operations: deleting an edge, and querying the number of bridges on the path between two vertices.

Idea: Bridges immediately suggest Tarjan's bridge-finding algorithm, but edge deletions are hard to handle directly because they may create new bridges. **Reverse thinking: turn deletions into insertions.** Adding an edge can only decrease the number of bridges—specifically, every bridge along the path between its two endpoints ceases to be a bridge. Therefore, process the operations offline in reverse: first build a spanning tree (or condense the remaining graph into a tree), assign every tree edge weight 1, and apply Heavy-Light Decomposition. Each edge insertion sets all edge weights along the path between the two endpoints to 0, and each query simply sums the edge weights on the path. Finally, output the query answers in reverse order.

### Strings

#### Suffix Automaton (SAM)

hihoCoder

[SAM Basic Concepts](http://hihocoder.com/problemset/problem/1441)

[SAM Implementation](http://hihocoder.com/problemset/problem/1445)

[Chen Lijie's Slides](https://max.book118.com/html/2016/1007/57498384.shtm)

```cpp
struct SAM {
    int cnt, last, ch[N][26], mx[N], prt[N];
    int sz[N];//统计该节点right集合大小，就是在母串中出现的次数
    SAM() {cnt = last = 1;}//记得初始化
    void add(int c) {
        int p = last, np = ++cnt; last = np;
        mx[np] = mx[p] + 1; sz[np] = 1;
        for (; p && !ch[p][c]; p = prt[p]) ch[p][c] = np;
        if (!p) prt[np] = 1;
        else {
            int q = ch[p][c];
            if (mx[q] == mx[p] + 1) prt[np] = q;
            else {
                int nq = ++cnt; mx[nq] = mx[p] + 1;
                prt[nq] = prt[q]; prt[q] = prt[np] = nq;
                memcpy(ch[nq], ch[q], sizeof(ch[q]));
                for (; ch[p][c] == q; p = prt[p]) ch[p][c] = nq;
            }
        }
    }
    //进行拓扑排序
    void dp() {
        for (int i = cnt; i; i--) {
            sz[prt[c[i]]] += sz[c[i]];
        }
    }
} sam;
```
##### Bucket Sort (Simplified Topological Sort)
```cpp
//桶排序，按照mx[]的从小到大排序在c[]中
int t[N], c[N];
void tsort() {
    for (int i = 1; i <= cnt; i++) t[mx[i]]++;//入桶
    for (int i = 1; i <= cnt; i++) t[i] += t[i - 1];//记录排名
    for (int i = 1; i <= cnt; i++) c[t[mx[i]]--] = i;//排名对应序号
    for (int i = cnt; i >= 1; i--) sz[prt[c[i]]] += sz[c[i]];//对sz数组进行累加，求出一个节点中的endpos出现次数，即拓扑排序后的DP
}
```
##### Binary Lifting
Using binary lifting on the parent tree allows finding which SAM node corresponds to a given substring in $O(logn)$ time.
```cpp
int pos[N][20];
void init() {
   	for (int i = 1; i <= cnt; i++) pos[i][0] = prt[i];
   	for (int j = 1; j < 20; j++)//从小到大
   	for (int i = 1; i <= cnt; i++) pos[i][j] = pos[pos[i][j - 1]][j - 1];
}
int find(int p, int len) {//p为当前子串右端点在SAM上对应的位置
	//从大到小
    for (int i = 19; i >= 0; i--) if (mxl[pos[p][i]] >= len) p = pos[p][i];
}
```
##### Generalized SAM
Insert multiple strings into a single SAM so that the automaton can process all of them simultaneously and analyze their commonalities and differences. Note that the implementation below is buggy because it fails to properly update the `link` array and creates many redundant states; for the correct implementation, see my later review post [Strings - Generalized SAM](/posts/12920-en/).

> Construction idea: reset `last = 1` before inserting each new string, while avoiding duplicate nodes that cause redundancy and errors. How to detect a duplicate state: since each step appends one character, we must have $mxl[np]=mxl[p]+1$. If $ch[last][c]$ already exists and $mxl[ch[last][c]]=mxl[last]+1$, we can directly transition with $last=ch[last][c]$.
> ```cpp
void add(int c) {
    if (ch[last][c] && mxl[ch[last][c]] == mxl[last] + 1) {
        last = ch[last][c];
        return;
    }
    ///...其他部分与标程一致...
}
void init() {
    last = 1;
    for (int i = 1; i <= len; i++) add(s[i] - 'a')；
}

```
#### Palindrome Algorithms
##### Manacher's Algorithm
Exploits previously found long palindromes: when a large palindrome contains smaller palindromes, recomputing the right side duplicates work already done on the left. Using symmetry in a DP-like manner, we mirror the right palindrome to the left side to reduce the time complexity.

Pay close attention to the initial values of each variable and the string preprocessing step.
```cpp
char A[N << 1];
int len, rad[N << 1];//rad[i]表示(以i为对称中心的最长回文串的长度+1)/2
//len保存处理后的总数组长度
void init() {
    char c = getchar();
    //对0做一个特殊的标记，保证不会与后面的符号重复
    A[0] = '~'; A[++len] = '#';//'#'作为分隔符号
    while (c < 'a' || c > 'z') c = getchar();
    while (c >= 'a' && c <= 'z') {A[++len] = c; A[++len] = '#'; c = getchar();}
}
void Manacher() {
    init();
    for (int i = 1, r = 0, mid = 0; i <= len; i++) {
    	//如果i在已经处理过的长度之内，则可以对称找到现有可以处理到的最长长度rad[i]，但绝对不可能处理到还未处理过的长度(就是r的右侧)
        if (i <= r) rad[i] = min(rad[(mid << 1) - i], r - i + 1);
        //开始尝试向外拓展
        while (A[i - rad[i]] == A[i + rad[i]]) ++rad[i];
        //如果当前拓展的长度大于了已有的扫描范围，就更新右端端点r和对称中心mid
        if (i + rad[i] > r) r = i + rad[i] - 1, mid = i;
    }
}
```
#### Z-Function (Extended KMP)
https://oi-wiki.org/string/z-func/
Core idea: maintain the rightmost matched segment (Z-box) $[l,r]$ satisfying $s[0,r-l]=s[l,r]$. When processing the current index $i$, consider two cases (drawing a diagram helps):

1. $i \le r$ 

   (1). If $z[i-l]<r-i+1$, then $z[i]=z[i-l]$. 

   (2). If $z[i-l]\ge r-i+1$, expand outward naively.

2. $i > r$: expand outward naively as well.

After computing $z[i]$, if $i+z[i]-1>r$, update $l=i,r=i+z[i]-1$.
```cpp
#define vi vector<int>
vi z_function(string &s) {
	int n = s.size();
	vi z(n);//注意z[0]定义为0
	for (int i = 1, l = 0, r = 0; i < n; i++) {
		if (i <= r && z[i-l] < r - i + 1) z[i] = z[i-l];
		else {
			z[i] = max(0, r-i+1);
			while (i + z[i] < n && s[z[i]] == s[i+z[i]]) z[i]++;
		}
		if (i + z[i] - 1 > r) l = i, r = i + z[i] - 1;
	}
	return z;
}
```

### Number Theory
#### Fast Modular Multiplication
When the modulus is close to $2^{64}$, multiplying two numbers directly may overflow when computing $a\cdot b\pmod m$.
##### 1.0
Analogous to binary exponentiation, with time complexity $O(log\;n)$.
```cpp
int mul(int a, int b, int mod) {
    int ret = 0;
    while (b) {
        if (b & 1) (ret += a) %= mod;
        (a += a) %= mod;
        b >>= 1;
    }
    return ret;
}
```
##### 2.0
Optimized version that runs in $O(1)$ time.
```cpp
int mul(int a, int b, int mod) {
    if (mod <= 1e9) return a * b % mod;
    else if (mod <= 1e12) return (((a * (b >> 20) % mod) << 20) + a * (b & ((1 << 20) - 1))) % mod;
    else {
        ul c = (ld)a / mod * b;
        int ret = (ul)a * b - c * mod;
        return (ret + mod) % mod;
    }
}
```
- If the modulus is at most $10^{12}$, split $b$ into a sum of two parts: `b=((b>>20)<<20)+(b&((1<<20)-1))`, i.e., `b>>20` and `b&((1<<20)-1)`. Because modular multiplication distributes over addition, $b$ is split into two parts of order $10^6$ that can each be multiplied by $a$ modulo `mod` separately and then summed modulo `mod`.
- If the modulus exceeds $10^{12}$, use `long double` to approximate $\lfloor\dfrac{a}{m}b\rfloor$, since $ab\bmod m=ab-\lfloor\dfrac{ab}{m}\rfloor m$. Finally, `a*b-c*m` uses `unsigned long long` natural overflow: subtracting directly modulo $2^{64}$ produces the exact same difference (because the final result is guaranteed to fit within `long long`), guaranteeing correctness.

#### Primitive Solutions
Finding positive integer solutions to the Diophantine equation $x^2+y^2=z^2$ with $(x,y)=(y,z)=(x,z)=1$.

All primitive solutions can be parametrized as: $z=r^2+s^2,y=2rs,x=r^2-s^2,\text{ where }r>s>0,(r,s)=1,2\nmid (r+s)$.
Primitive solutions also satisfy the properties: one of `x` and `y` is odd and the other is even, i.e., $2\nmid (x+y)$; `z` is odd; and $6\mid xy$ (provable via modular arithmetic).

Example problem: [Streaming_4_noip_day2 Distance Counting](https://blog.csdn.net/weixin_44627639/article/details/109209451)

#### Exgcd
##### 1.0
Used to solve $a\cdot r\equiv c\ (mod\ m),(a,m)\mid c$, which is equivalent to finding an integer solution to the linear Diophantine equation $ax+my=c$.
Using properties of modular arithmetic:
$$
\begin{gathered}
ar\equiv c\ (mod\ m) \\
\text{General form: }\ ar+mr_1=c\\\\
\text{Let }\ a_1=m\% a\text{, then }\ a_1r_1\equiv c\ (mod\ a)\\\text{General form: }\ a_1r_1+ar_2=c\\\text{Let }\ a_2=a\%  a_1\text{, then }\ a_2r_2\equiv c\ (mod\ a_1)\\......\\\text{Eventually we must reach}\\a_n=a_{n-2}\%a_{n-1}=1\text{, so }\ a_nr_n\equiv c\ (mod\ a_{n-1})\\\text{General form: }\ a_nr_n+a_{n-1}r_{n+1}=c\\\text{Then }\ a_{n+1}=a_{n-1}\%a_n=0\text{, at which point }r_{n+1}\text{ directly returns }0\text{, and naturally }r_n=c
\end{gathered}
$$
Notice that `a` and `m` are simply running the Euclidean `gcd` algorithm, so the time complexity is $O(2logN)$. From the general form, the recurrence for $r_k$ is immediately:
$$
\begin{gathered}
r_k=(c-a_{k-1}r_{k+1})/a_k\\\text{Recurrence: }\ r_k=(c-mr_{k+1})/a
\end{gathered}
$$
Here $r_{k+1}$ is returned as recursion unwinds, and $a_{k-1}\text{ and }a_k$ correspond to `m` and `a`, respectively, making the recursive implementation straightforward.
Returning to the Diophantine equation, a particular solution is simply $x=r,y=r_1=(c-ar)/m$.

```cpp
int exgcd(int a, int c, int m) {
    if (!a) return 0;
    return (c - m * exgcd(m % a, c, a)) / a;
    //return (((c - m * exgcd(m % a, c, a)) / a) % m + m) % m;
    //若想返回最小正剩余就先模m再加m再模m
}
exgcd((71, 2019, 2018) + 2019) % 2019;
//由于最后的结果不一定能保证是最小非负剩余故最后要对结果+m%m
exgcd((71, 2019, 1) + 2019) % 2019;\\那么对于a的在模m意义下的逆元也就是c=1时的解
```
##### 2.0
Because version 1.0 of **Exgcd** computes `m * exgcd(m % a, c, a)`, if `m` is around $10^{18}$ this product overflows `long long`, which is very undesirable. Therefore, we improve the method by directly solving for a particular solution `x, y` to $ax+by=(a,b)$:
$$
\begin{gathered}
\text{Solve: }ax+by=(a,b)\\\text{When }b=0\text{, }x=1,y=1.\\\text{When }b\ne0\text{, } ax+by=(a,b)=(b,a\bmod b)=bx_2+(a\bmod b)y_2\\
\text{Since }a\bmod b=a-\left\lfloor\frac{a}{b}\right\rfloor b\\
\begin{aligned}
ax+by&=bx_2+(a\bmod b)y_2\\&=bx_2+(a-\left\lfloor\frac{a}{b}\right\rfloor b)y_2\\
&=bx_2+ay_2-\left\lfloor\frac{a}{b}\right\rfloor by_2\\
&=ay_2+b(x_2-\left\lfloor\frac{a}{b}\right\rfloor y_2)\\
\end{aligned}\\
\text{Comparing coefficients gives }x=y_2,y=x_2-\left\lfloor\frac{a}{b}\right\rfloor y_2
\end{gathered}
$$
```cpp
int exgcd(int a, int b, int &x, int &y) {
	if (b == 0) {x = 1, y = 0; return a;}
	int gcd = exgcd(b, a % b, x, y);//计算exgcd一定在tmp赋值之前哦!
	int tmp = x;
	x = y; y = tmp - a / b * y;
	return gcd;
}
//若要求az=c(mod m),则一定有c%(a,m)=0,令gcd=exgcd(a,m,x,y),则z=c/gcd*x
```
The advantage of this version of Exgcd is that it scales down `c` compared to version 1.0, preventing multiplication overflow while also returning $gcd(a,b)$ at the same time.

#### Chinese Remainder Theorem (CRT)
$$
\begin{cases}
x\equiv b_1\pmod{m_1}\\x\equiv b_2\pmod{m_2}\\\quad\quad\cdots\cdots\\x\equiv b_k\pmod{m_k}
\end{cases}
\quad\text{where }m_1,m_2,...,m_k\text{ are pairwise coprime}
$$
Let $m=\prod\limits_{1\le i\le k}m_i$; then the system has a unique solution modulo $m$.

Let $M_i=\dfrac{m}{m_i},N_iM_i\equiv 1\pmod{m_i},\text{ i.e., }N_i\text{ is the modular inverse of }M_i\pmod{m_i}$. 

Then the general solution is: $x\equiv \sum\limits_{1\le i\le k}M_iN_ib_i\pmod{m}$.
[Detailed Proof](https://zhuanlan.zhihu.com/p/41665549)

```cpp
int n, m = 1;
int A[N], B[N], ans;
signed main() {
    read(n);
    for (int i = 1; i <= n; i++) {
        read(A[i]), read(B[i]);
        m *= A[i];
    }
    for (int i = 1; i <= n; i++)
        (ans += (m / A[i]) * exgcd(m / A[i], 1, A[i]) * B[i]) %= m;
    	//这里用的exgcd是1.0版本的
    printf("%lld\n", ans);
    return 0;
}
```

#### Extended Chinese Remainder Theorem (EXCRT)
$$
\begin{cases}
x\equiv b_1\pmod{m_1}\\x\equiv b_2\pmod{m_2}\\\quad\quad\cdots\cdots\\x\equiv b_k\pmod{m_k}
\end{cases}
\quad\text{where }m_1,m_2,...,m_k\text{ are not necessarily pairwise coprime}
$$
Consider two congruences at a time:
$$
\begin{gathered}
\begin{cases}
x\equiv b_1\pmod{a_1}\\x\equiv b_2\pmod{a_2}
\end{cases}
\\\text{Written in general form}\\
\begin{cases}
x=b_1+k_1a_1\\x=b_2+k_2a_2
\end{cases}
\\b_1+k_1a_1=b_2+k_2a_2
\\k_1a_1-k_2a_2=b_2-b_1
\\\text{Use }exgcd\text{ to solve }\ k_1a_1\equiv b_2-b_1\pmod{a_2}\ \text{(with variable }k_1\text{)}
\\\text{Let the solution be }b\text{; then the two congruences above are equivalent to: }x\equiv b_1+k_1a_1\pmod{lcm(a_1,a_2)}
\end{gathered}
$$
By merging two congruences into one at each step, we iteratively reduce the entire system to a single congruence and obtain the final solution.
```cpp
signed main() {
    read(n);
    int b, m;
    read(m), read(b);
    for (int i = 2; i <= n; i++) {
        int bb, mm; read(mm), read(bb);
        b += exgcd(m, bb - b, mm) * m;//这里用的exgcd是1.0版本的
        m = lcm(m, mm);
        b %= m;
    }
    printf("%lld\n", b);
    system("pause");
    return 0;
}
```
Practice problem: [[NOI2018] Dragon Slayer](https://www.luogu.com.cn/problem/P4774)

#### Quadratic Residues
For an odd prime `p` $(p\ge 3)$, consider solving the quadratic congruence $x^2\equiv n\pmod{p}$. If this equation has a solution, `n` is called a **quadratic residue** modulo `p`; otherwise, `n` is called a **quadratic non-residue** modulo `p`.

##### Euler's Criterion
$$
\begin{gathered}
p\text{ is an odd prime}, p\nmid n\\
\begin{cases}
n^{\frac{p-1}{2}}\equiv 1 \pmod p, &n\text{ is a quadratic residue modulo }p,\\
n^{\frac{p-1}{2}}\equiv -1 \pmod p, &n\text{ is a quadratic non-residue modulo }p\\
\end{cases}\\
\text{If }n\text{ is a quadratic residue modulo }p\\
\text{then }x^2\equiv n\pmod{m}\text{ must have two solutions }x_0\text{ and }p-x_0
\end{gathered}
$$

##### Legendre Symbol
$$
\begin{gathered}
\text{For an odd prime }p\text{, define the function }(\frac{.}{p}):\mathbb{Z}\rightarrow\{-1,0,1\}\text{ as follows:}\\
(\dfrac{n}{p})=
\begin{cases}
1,&n\text{ is a quadratic residue modulo }p,\\-1,&n\text{ is a quadratic non-residue modulo }p,\\0,&p\mid n
\end{cases}\\(\frac{.}{p})\text{ is the Legendre symbol}
\end{gathered}
$$

##### Cipolla's Algorithm
Find an $a$ such that $a^2-n$ is a **quadratic non-residue**. We can choose $a$ at random: because quadratic residues and quadratic non-residues are evenly split under $\pmod{p}$, finding a valid $a$ takes 2 trials in expectation.

Construct a field analogous to the complex numbers by defining $i^2=a^2-n$; elements of the form $A+Bi$ form an extension field where $A\text{ and }B$ are integers under $\pmod p$.

Then one solution to the congruence is $x\equiv (a+i)^{\frac{p+1}{2}}$.
**Proof:**

- Lemma 1: $(a+b)^p\equiv a^p+b^p\pmod p$, which follows immediately from the binomial expansion.
- Lemma 2: $i^p\equiv -i\pmod p$.
$$
\begin{aligned}
\text{Proof: }i^p&\equiv i^{p-1}\cdot i\\&\equiv (i^2)^{\frac{p-1}{2}}\cdot i\\&\equiv (a^2-n)^{\frac{p-1}{2}}\cdot i\\&\equiv -1\cdot i\\&\equiv -i\pmod p
\end{aligned}
$$
- Lemma 3: $a^p\equiv a\pmod p$, by Fermat's Little Theorem.

  With these three lemmas in hand, we derive:

$$
\begin{gathered}
\begin{aligned}
(a+i)^{\frac{p+1}{2}}&\equiv((a+i)^p\cdot (a+i))^{\frac{1}{2}}\\&\equiv((a^p+i^p)\cdot (a+i))^{\frac{1}{2}}\\&\equiv ((a-i)\cdot (a+i))^{\frac{1}{2}}\\&\equiv (a^2-i^2)^{\frac{1}{2}}\\&\equiv (a^2-(a^2-n))^{\frac{1}{2}}\\&\equiv n^{\frac{1}{2}}\pmod p
\end{aligned}\\
\text{Hence }x\equiv (a+i)^{\frac{p+1}{2}}\equiv n^{\frac{1}{2}}\pmod p
\end{gathered}
$$

```cpp
//计算x^2=n(mod p)
int p, n, w;//w为i^2所对应的数
struct num {//建立一个"复数域"
    int a, b;
    num(int a = 0, int b = 0) : a(a), b(b) {}//初始化函数
    num operator *= (num &x) {
        int aa = a * x.a % p + b * x.b % p * w % p;
        int bb = a * x.b % p + b * x.a % p;
        a = aa;
        b = bb;
    }
};
num ksm(num x, int a) {//既可以做整数，也可以做复数的ksm
    num ret = 1;
    while (a) {
        if (a & 1) (ret *= x);
        x *= x;
        a >>= 1;
    }
    return ret;
}
bool check(int x) {//判断x是否是模p的二次剩余
    return ksm(x, (p - 1) >> 1).a == 1;
}
signed main() {
    srand(time(NULL));
    read(n), read(p);
    if (!check(n)) {
        printf("无解\n");
        return 0;
    }
    int a = rand() % p;
    while (!a || check(((a * a % p - n) % p + p) % p)) {//如果a^2-n为二次剩余就继续找
        a = rand() % p;
    }
    w = ((a * a % p - n) % p + p) % p;//计算i^2所对应的数
    int ans1 = (ksm(num(a, 1), (p + 1) >> 1).a % p + p) % p;
    int ans2 = p - ans1;
    printf("%lld %lld\n", ans1, ans2);
    return 0;
}
```

#### Multiplicative Order and Primitive Roots
Given a positive integer $m$, for any integer $a$ with $(a,m)=1$, we define:

The multiplicative order of $a$ modulo $m$, denoted $\delta_m(a) := min\{1\le b\le m:a^b\equiv 1\pmod m\}$.
When $\delta_m(a)=\varphi(m)$, $a$ is called a primitive root modulo $m$.
##### Existence Condition for Primitive Roots
For a positive integer $m$, a primitive root modulo $m$ exists $\iff m=1,2,4,p^\alpha,2p^\alpha\text{, where }\alpha\ge 1,p\text{ is an odd prime}$.
##### Criterion for Determining a Primitive Root
$a$ is a primitive root modulo $m$ $\iff$ for every prime factor $p$ of $\varphi(m)$,
$$
a^{\tfrac{\varphi(m)}{p}}\not\equiv 1\pmod m
$$
##### Finding All Primitive Roots of n
Lemma: For every positive integer $k$,
$$
\begin{gathered}
\delta_n(a^k)=\frac{\delta_n(a)}{(\delta_n(a),k)}\\
\text{When }a\text{ is a primitive root modulo }n\text{ and }(\delta_n(a),k)=1,\\
\delta_n(a^k)=\delta_n(a)=\varphi(n)\\
\text{Moreover, by the definition of order, the values }a^k\text{ are pairwise distinct modulo }n\text{, so modulo }n\text{ there are }\varphi(\varphi(n))\text{ primitive roots in total.}
\end{gathered}
$$
Preprocessing: Use [Euler's linear sieve](https://blog.csdn.net/liuzibujian/article/details/81086324) to precompute Euler's totient function and primes for all integers in $1\sim N$, while marking all numbers of the form $p^\alpha$ and $2p^\alpha$ in $1\sim N$ so we can quickly check whether primitive roots exist.

Search upward from 2 to find a $g$ such that $g^{\frac{\varphi(m)}{p}}\not\equiv 1\pmod m,\forall p\ge2,p\mid m$.

By the lemma above, this single $g$ generates all other primitive roots: for every $x$ satisfying $(x,\varphi(n))=1$—that is, $\forall x\in RRS(n)$—$g^x$ is a primitive root of $n$.

```cpp
int phi[N], prim[N], cnt, A[N], ans[N];
bool vis[N], chk[N];
void Euler(int n) {//Euler筛
    phi[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (!vis[i]) {
            prim[++cnt] = i;
            phi[i] = i - 1;
            int tmp = i;
            //顺便处理p^alpha,2p^alpha的情况
            while (tmp <= n && i >= 3) {
                if (tmp <= n) chk[tmp] = 1;
                if (tmp << 1 <= n) chk[tmp << 1] = 1;
                tmp *= i;
            }
        }
        for (int j = 1; j <= cnt && i * prim[j] <= n; j++) {
            int t = i * prim[j], p = prim[j];
            vis[t] = 1;
            if (i % p == 0) {
                phi[i * p] = phi[i] * p;
                break;
            } else phi[i * p] = phi[i] * phi[p];
        }
    }
}
signed main() {
    chk[1] = chk[2] = chk[4] = 1;
    Euler(1e6);
    read(T);
    while (T--) {
        read(n), read(m);
        //没有原根
        if (!chk[n]) {printf("0\n\n"); continue;}
        //特判两个原根为1的
        if (n == 1 || n == 2) {
            printf("%lld\n", 1);
            if (m == 1) printf("1\n");
            else putchar('\n');
            continue;
        }
        //A存所有的phi(m)/p
        A[0] = 0;
        for (int i = 1; i <= cnt && prim[i] <= phi[n]; i++) {
            int p = prim[i];
            if (phi[n] % p == 0) A[++A[0]] = phi[n] / p;
        }
        //找到一个g就直接退出
        int g;
        for (g = 2; g <= n; g++) if (gcd(g, n) == 1) {
            bool fg = 0;
            for (int j = 1; j <= A[0]; j++) {
                if (ksm(g, A[j], n) == 1) {
                    fg = 1;
                    break;
                }
            }
            if (fg) continue;
            else break;
        }
        ans[0] = 0;
        //开始生成其他的原根
        for (int i = 1; i <= phi[n]; i++) if (gcd(i, phi[n]) == 1)
            ans[++ans[0]] = ksm(g, i, n);
        //原根从小到大输出
        sort(ans + 1, ans + 1 + ans[0]);
        printf("%lld\n", phi[phi[n]]);
        for (int i = m; i <= ans[0]; i += m) printf("%lld ", ans[i]);
        putchar('\n');
    }
    system("pause");
    return 0;
}
```

#### BSGS
Solves the discrete logarithm problem $a^x\equiv b\pmod p,(a,p)=1$. At its core, the algorithm is a meet-in-the-middle enumeration.

Let $x$ be a solution to the equation. Then $\exists A,B\in CRS(\lceil \sqrt p \rceil)$ such that $x=A\lceil \sqrt p \rceil - B$, turning the original congruence into:
$$
\begin{gathered}
a^{A\lceil \sqrt p \rceil - B}\equiv b\pmod p\\
a^{A\lceil \sqrt p \rceil}\equiv ba^B\pmod p
\end{gathered}
$$
Therefore, we first enumerate `B`, compute the right-hand side, and store it in a hash table; then we enumerate `A`, compute the left-hand side, and look it up in the hash table—if a match is found, we immediately recover the answer.
```cpp
int bsgs(int a, int b, int p) {//solve a^x=b (mod p)
    unordered_map<int, int> hsh;//系统自带哈希表，O(1)查询速度
    int m = sqrt(p) + 1, w = b * a % p;
    for (int i = 1; i <= m; i++, (w *= a) %= p) hsh[w] = i;//先枚举B
    int wn = ksm(a, m, p); w = wn;
    for (int i = 1; i < m; i++, (w *= wn) %= p) if (hsh[w]) return i * m - hsh[w];//再枚举A
    return -1;
}
```
#### ExBSGS
Solves $a^x\equiv b\pmod m,(a,m)\ne1$.

When $x>1$, rewrite the equation as $a\cdot a^{x-1}\equiv b\pmod m$, following an idea similar to solving linear Diophantine equations.

Let $d_1=(a,m)$; then the equation is equivalent to $a^{x-1}\cdot \dfrac{a}{d_1}\equiv \dfrac{b}{d_1}\pmod {\dfrac{m}{d_1}}$.

Let $d_2=(a,\dfrac{m}{d_1})$. If $d_2>1$, repeat the reduction: $\dfrac{a^2}{d_1d_2}a^{x-2}\equiv \dfrac{b}{d_1d_2}\pmod {\dfrac{m}{d_1d_2}}$.

Eventually there must exist some $k$ such that, setting $D=\prod\limits_{i=1}^{k}d_i$, we have $(a,\dfrac{m}{D})=1$, reducing the equation to $\dfrac{a^k}{D}\cdot a^{x-k}\equiv \dfrac{b}{D}\pmod {\dfrac{m}{D}}$.

Since $(a,\dfrac{m}{D})=1$, $\dfrac{a^k}{D}$ has a modular inverse modulo $\dfrac{m}{D}$, so we can apply standard BSGS and finally add $k$ to obtain $x$.

```cpp
int exbsgs(int a, int b, int m) {
    int aa = 1, g, cnt;
    if (b == 0) return 1;
    for (cnt = 0; (g = gcd(a, m)) != 1; cnt++) {
        if (b % g) return -1;
        b /= g, m /= g, (aa *= a / g) %= m;
        if (b == aa) return cnt + 1;
    }
    int inv, y;
    exgcd(aa, m, inv, y); (inv %= m) += m;
    int ret = bsgs(a, b * inv % m, m);
    return ret + ((ret == -1) ? 0 : cnt);
}
```
#### Lucas's Theorem
Lucas's theorem computes large binomial coefficients modulo a prime $p$ that is not too large (typically around $10^5$):
$$
\dbinom{n}{m}\equiv \dbinom{\lfloor\frac{n}{p}\rfloor}{\lfloor\frac{m}{p}\rfloor}\dbinom{n\bmod p}{m\bmod p}\pmod p
$$

Proof:

Lemma: $(a+b)^p\equiv a^p+b^p\pmod p$, because every binomial coefficient other than the 0-th and $p$-th terms is a multiple of `p`.

Computing $\dbinom{n}{m}$ is equivalent to finding the coefficient of $x^m$ in $(1+x)^n$.

By Euclidean division, $n=\lfloor\frac{n}{p}\rfloor p+n\bmod p$ (where $n\bmod p$ denotes the least non-negative residue of $n$ modulo $p$). Thus,
$$
\begin{aligned}
(1+x)^n&=(1+x)^{\lfloor\frac{n}{p}\rfloor p}(1+x)^{n\bmod p}\\
&\equiv (1+x^p)^{\lfloor\frac{n}{p}\rfloor}(1+x)^{n\bmod p}\\
&\equiv \sum\limits_{i=0}^{\lfloor\frac{n}{p}\rfloor}\dbinom{\lfloor\frac{n}{p}\rfloor}{i}x^{pi}\sum\limits_{j=0}^{n\bmod p}\dbinom{n\bmod p}{j}x^j
\end{aligned}
$$

Since $m=\lfloor\frac{m}{p}\rfloor p+m\bmod p$, the exponents of $x$ in the left sum are all multiples of $p$ while those in the right sum lie in $0\sim p-1$. By uniqueness of Euclidean division, the exponent of $x$ equals $m$ if and only if $i=\lfloor\frac{m}{p}\rfloor,j=m\bmod p$, giving the coefficient $\dbinom{\lfloor\frac{n}{p}\rfloor}{\lfloor\frac{m}{p}\rfloor}\dbinom{n\bmod p}{m\bmod p}$. QED.

The time complexity is $f(p)+log_p\ n$, where $f(p)=plog\ p$ is the preprocessing time for factorials and inverses.

```cpp
void init(int p) {//预处理组合数，算出1~(p-1)中数的阶乘和对应的逆
    jie[0] = ni[0] = 1;
    for (int i = 1; i < p; i++) jie[i] = jie[i - 1] * i % p, ni[i] = ksm(jie[i], p - 2, p);
}
int C(int n, int m, int p) {//计算组合数
    if (n < m) return 0;
    return jie[n] * ni[m] % p * ni[n - m] % p;
}
int C(int n, int m, int p) {//当然也可以直接计算,不用预处理,不同模数时效率更高
    if (n < m) return 0;
    int a = 1, b = 1;
    for (int i = n - m + 1; i <= n; i++) (a *= i) %= p;
    for (int i = 1; i <= m; i++) (b *= i) %= p;
    return a * ksm(b, p - 2, p) % p;
}
int lucas(int n, int m, int p) {//Lucas定理
    if (m == 0) return 1;
    return lucas(n / p, m / p, p) * C(n % p, m % p, p) % p;
}
```

#### exLucas
Computes $x\equiv \dbinom{n}{m} \pmod M$ where $M$ is composite.

Write the prime factorization of $M$ as $M=p_1^{\alpha_1}p_2^{\alpha_2}\cdots p_s^{\alpha_s}=\prod\limits^{s}_{i=1} p_i^{\alpha_i}$. The original congruence is equivalent to the following system (which we merge at the end using CRT):

$$
\begin{cases}
x\equiv \dbinom{n}{m}\pmod {p_1^{\alpha_1}}\\
x\equiv \dbinom{n}{m}\pmod {p_2^{\alpha_2}}\\
\quad\quad\quad\vdots\\
x\equiv \dbinom{n}{m}\pmod {p_s^{\alpha_s}}\\
\end{cases}
$$

This reduces the problem to computing $x\equiv \dbinom{n}{m}\pmod{p_i^{\alpha_i}}$.

Since $\dbinom{n}{m}=\dfrac{n!}{m!(n-m)!}$, the denominator $m!(n-m)!$ may not have a modular inverse modulo $p^{\alpha}$.

Define $\beta(m,p)=max\{i\ge 0:p^i|m\}$.

Then $\dbinom{n}{m}=\dfrac{\frac{n!}{p^x}}{\frac{m!}{p^y}\frac{(n-m)!}{p^z}}p^{x-y-z}$, where $x=\beta(n, p), y=\beta(m, p), z=\beta(n-m, p)$.

Factoring out powers of $p$ guarantees that the denominator $\dfrac{m!}{p^y}\dfrac{(n-m)!}{p^z}$ is coprime to $p^\alpha$, so its modular inverse exists.

Thus the problem further reduces to computing $x=\dfrac{n!}{p^{\beta(n,p)}}\pmod {p^\alpha}$.

Consider a concrete example: $n=22,p=3,\alpha=2$. First factor out one factor of $3$ from every multiple of $3$ in $1\sim22$:

Then 

$$
\begin{aligned}
22!&=1\times2\times\cdots\times22\\
&=3^7\times(1\times2\times\cdots\times7)\times(1\times2\times4\times5\times7\times8)\times(10\times11\times13\times14\times16\times17)\times19\times20\times22\\
&\equiv3^7\times7!\times(1\times2\times4\times5\times7\times8)^2\times(1\times2\times4)\pmod {3^2}
\end{aligned}
$$

Generalizing this gives:

$$
n!\equiv p^{\lfloor\frac{n}{p}\rfloor}\times(\lfloor\frac{n}{p}\rfloor)!\times(\prod_{\substack{1\le i\le p^\alpha\\(i,p)=1}}i)^{\lfloor\frac{n}{p^\alpha}\rfloor}\times\prod_{\substack{1\le i\le n\bmod{p^\alpha}\\(i,p)=1}}i\pmod {p^\alpha}
$$

Notice that $n!$ splits into four factors: the first is a power of $p$ (which we divide out), the second can be recursively decomposed in the exact same way until reaching $0! = 1$, and the last two factors give the coprime part we need. Consequently, $\dfrac{n!}{p^{\beta(n,p)}}$ is simply the product of the last two factors across all recursive levels.

Meanwhile, we can compute $\beta(n,p)$ during the same recursion via Legendre's formula $\beta(n,p)=\sum\limits_{i\ge 1}\lfloor\frac{n}{p^i}\rfloor$.

Finally, combine the congruences using CRT.

```cpp
int con, sum;
//con为常数，就是上述n!公式中的第三项的底数。sum就是顺便求出来的x-y-z。
int F(int n, int p, int pp, int fg) {//递归求解n!/p^alpha在模pp下的值
    if (n == 0) return 1;
    int tmp = 1; sum += fg * n / p;//计算beta(n,p)
    for (int i = 1; i <= n % pp; i++) if (i % p) (tmp *= i) %= pp;
    return F(n / p, p, pp, fg) * ksm(con, n / pp, pp) % pp * tmp % pp;
}
int C_pp(int n, int m, int p, int pp) {//计算组合数nm在模pp下的值
    con = 1; sum = 0;
    for (int i = 1; i <= pp; i++) if (i % p) (con *= i) %= pp;
    int nn = F(n, p, pp, 1), mm = inv(F(m, p, pp, -1), pp), nm = inv(F(n - m, p, pp, -1), pp);
    return nn * mm % pp * nm % pp * ksm(p, sum, pp) % pp;
}
int exLucas(int n, int m, int p) {
    int tmp = p, ret = 0;
    for (int i = 2; i * i <= p; i++) {//对p做标准分解
        if (tmp % i) continue;
        P[++pcnt] = 1;
        while (tmp % i == 0) tmp /= i, P[pcnt] *= i;
        A[pcnt] = C_pp(n, m, i, P[pcnt]);
    }
    if (tmp != 1) P[++pcnt] = tmp, A[pcnt] = C_pp(n, m, tmp, tmp);
    for (int i = 1; i <= pcnt; i++) {//CRT
        int M = p / P[i];
        ret += A[i] * M % p * inv(M, P[i]) % p;
    }
    return ret % p;
}
```

#### Möbius Inversion
##### Number-Theoretic Block Decomposition
Used to evaluate sums of the form $\displaystyle\sum_{i\ge1}\lfloor\frac{n}{i}\rfloor$.

Let $\displaystyle j=\left\lfloor\frac{n}{\lfloor\frac{n}{i}\rfloor}\right\rfloor$.

Then $\forall k\in [i,j]$, we have $\lfloor\frac{n}{k}\rfloor=\lfloor\frac{n}{i}\rfloor$.

Hence we can group $[i,j]$ into a single block where $\lfloor\frac{n}{k}\rfloor$ stays constant.

```cpp
for (int i = 1, j; i <= k; i = j + 1) {
    j = min(k / (k / i), n);//一定要和n取min
	ans += k / i;
}
```

**2D Number-Theoretic Block Decomposition**

To evaluate $\displaystyle\sum_{i\ge1}\lfloor\frac{n}{i}\rfloor\lfloor\frac{m}{i}\rfloor$:

Replace `j = min(k / (k / i), n);` in the code above with `j = min(min(min(n / (n / i), m / (m / i)), n), m);`.

##### Dirichlet Convolution
Let $f,g$ be two arithmetic functions. Their Dirichlet convolution $f*g$ is defined as:
$$
(f*g)(n)=\sum_{d|n}f(d)g(\frac{n}{d})
$$

Properties:

- Commutativity: $f*g=g*f$
- Associativity: $(f*g)*h=f*(g*h)$
- Distributivity: $f*(g+h)=f*g+f*h$
- Identity element: $\varepsilon(n)=[n=1]$, satisfying $f*\varepsilon=f$

##### Möbius Function
The Möbius function $\mu(n)$ is defined as:
$$
\mu(n)=
\begin{cases}
1&n=1,\\0&n\text{ has a squared prime factor},\\(-1)^k&n=p_1p_2...p_k.
\end{cases}
$$

Properties:

- $\mu$ is a multiplicative function.
- $\displaystyle\sum_{d|n}\mu(d)=\varepsilon(n)$, i.e., $\mu*1=\varepsilon$.

##### Möbius Inversion
Let $f, g$ be two arithmetic functions.
If $\displaystyle f(n)=\sum_{d|n}g(d)$, then $\displaystyle g(n)=\sum_{d|n}\mu(d)f(\frac{n}{d})$.
If $\displaystyle f(n)=\sum_{n|d}g(d)$, then $\displaystyle g(n)=\sum_{n|d}\mu(\frac{d}{n})f(d)$.

Proofs and applications: [oi-wiki](https://oi-wiki.org/math/mobius/#dirichlet) (very detailed explanation).

**Linear sieve for** $\mu$

```cpp
void init(int n) {//基本就是Euler线性筛
    mu[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (!vis[i]) mu[i] = -1, prim[++cnt] = i;
        for (int j = 1; j <= cnt && prim[j] * i <= n; j++) {
            int t = prim[j] * i;
            vis[t] = 1;
            if (i % prim[j] == 0) {mu[t] = 0; continue;}
            mu[t] = -mu[i];
        }
    }
}
```



### Polynomials
#### Lagrange Interpolation
$n+1$ points $P_i=(x_i,y_i)$ with pairwise distinct $x$-coordinates uniquely determine a polynomial of degree at most $n$:
$$
\begin{cases}
a_nx_1^n+a_{n-1}x_1^{n-1}+...+a_1x_1+a_0=y_1\\
a_nx_2^n+a_{n-1}x_2^{n-1}+...+a_1x_2+a_0=y_2\\
\quad\quad\quad\cdots\cdots\\
a_nx_{n+1}^n+a_{n-1}x_{n+1}^{n-1}+...+a_1x_{n+1}+a_0=y_{n+1}\\
\end{cases}
$$
Treating $\{a_n,a_{n-1},\cdots,a_1,a_0\}$ as unknowns gives an $(n+1)\times(n+1)$ system of linear equations.

Solving the system directly via Gaussian elimination takes $O(n^3)$, which is too slow.

Instead, there is an idea closely analogous to CRT.

![lagrange-interpolation](https://upload.cc/i1/2021/09/03/deUq1W.png)

For each point $P_i(x_i,y_i)$, consider its projection $H_i$ onto the $x$-axis. We can easily construct a polynomial $g_i(x)$ passing through the $n+1$ points $P_i\bigcup\limits_{j\ne i}H_j$: namely $g_i(x)=y_i\prod\limits_{j\ne i}\dfrac{x-x_j}{x_i-x_j}$. This ensures that $g_i(x)$ evaluates to $y_i$ (i.e., passes through $P_i$) at $x_i$ and vanishes ($0$) at $x_j(\forall j\ne i)$. Just as in CRT, summing all of them yields $f(x)$: $f(x)=\sum\limits_{1\leqslant i\leqslant n}g_i(x)=\sum\limits_{1\leqslant i\leqslant n}y_i\prod\limits_{j\ne i}\dfrac{x-x_j}{x_i-x_j}$.
The time complexity is $O(n^2log(n))$ including modular inverse computations.

Proof of existence and uniqueness for Lagrange interpolation: existence follows directly from the explicit construction of $f(x)$. For uniqueness, suppose $P(x)$ and $Q(x)$ are two polynomials of degree at most $n$ passing through all $n+1$ points. Let $F(x)=P(x)-Q(x)$; then $F(x)$ has degree at most $n$. By the Fundamental Theorem of Algebra, a nonzero polynomial $F(x)=0$ has at most $n$ roots, yet $x_1,x_2,...,x_{n+1}$ are $n+1$ distinct roots of $F(x)=0$, a contradiction (so $F(x) \equiv 0$).

Practice: [P4781 [Template] Lagrange Interpolation](https://www.luogu.com.cn/problem/P4781)

#### Fast Fourier Transform (FFT)
Used to compute polynomial multiplication and convolution.

FFT: Fast Fourier Transform

DFT: Discrete Fourier Transform

IDFT: Inverse Discrete Fourier Transform

A polynomial $f(x)=a_0+a_1x+...+a_nx^n$ has the following two representations:

##### Coefficient Representation
As the name implies, representing a polynomial by the sequence of its coefficients:

$$
f(x)=a_0+a_1x+...+a_nx^n\iff \{a_0,a_1,...,a_n\}
$$
##### Point-Value Representation
Using $n+1$ points to uniquely represent a polynomial of degree $n$ (see Lagrange interpolation):

$$
f(x)=a_0+a_1x+...+a_nx^n\iff \{(x_0,f(x_0)),(x_1,f(x_1)),...,(x_{n-1},f(x_{n-1}))\}
$$
Converting a polynomial from coefficient representation to point-value representation is the DFT, and converting back from point-value representation to coefficient representation is the IDFT.

In point-value representation, multiplying two polynomials $f(x),g(x)$ to form $F(x)=f(x)\cdot g(x)$ is simply pointwise multiplication:
$$
F(x)=\{(x_0,f(x_0)g(x_0)),(x_1,f(x_1)g(x_1)),...,(x_n,f(x_n)g(x_n))\}
$$
Thus polynomial multiplication reduces to computing DFT and IDFT. Evaluating at $n$ arbitrary points directly takes $O(n^2)$ for DFT, and IDFT is even slower.

By choosing special evaluation points, we can drastically reduce this complexity.
##### Discrete Fourier Transform (DFT)
Let the polynomial have length $n_0$.

- First pad $n_0$ up to the next power of two, $n=2^{\lceil log_2n_0\rceil}$, setting higher-order coefficients to zero.
- Denote $e(x)=e^{2\pi ix}$, and evaluate the polynomial at the $n$ roots of unity $e(0),e(\frac{1}{n}),e(\frac{2}{n}),...,e(\frac{n-1}{n})$.
- Split terms by even and odd exponents:
$$
\begin{gathered}
f(x)=a_0+a_2x^2+a_4x^4+...+a_{n}x^n+a_1x+a_3x^3+...+a_{n-1}x^{n-1}\\
\text{Let }P(x)=a_0+a_2x+a_4x^2+...+a_{n}x^{\frac{n}{2}},Q(x)=a_1+a_3x+...+a_{n-1}x^{\frac{n-2}{2}}\\
\text{Then }f(x)=P(x^2)+xQ(x^2)\\
\text{Substituting }e(\tfrac{k}{n})\text{, }f(e(\tfrac{k}{n}))=P(e(\tfrac{2k}{n}))+e(\tfrac{k}{n})Q(e(\tfrac{2k}{n}))=P(e(\tfrac{k}{n/2}))+e(\tfrac{k}{n})Q(e(\tfrac{k}{n/2}))\\
\text{Substituting }e(\tfrac{k+n/2}{n})\text{, }f(e(\tfrac{k+n/2}{n}))=P(e(\tfrac{2k+n}{n}))+e(\tfrac{k+n/2}{n})Q(e(\tfrac{2k+n}{n}))=P(e(\tfrac{k}{n/2}))-e(\tfrac{k}{n})Q(e(\tfrac{k}{n/2}))
\end{gathered}
$$
Therefore, computing only $P(e(\tfrac{k}{n/2}))\text{ and }Q(e(\tfrac{k}{n/2}))$ suffices to determine both $f(e(\tfrac{k+n/2}{n}))$ and $f(e(\frac{k}{n}))$. In other words, function values on the complete residue system modulo $\dfrac{n}{2}$ determine those on the complete residue system modulo $n$, halving the subproblem size at each recursion level and reducing the complexity to $O(nlog\ n)$.
```cpp
//递归版本
void DFT(comp *f, int n) {
    if (n == 1) return;
    for (int i = 0; i < n; i++) tmp[i] = f[i];
    for (int i = 0; i < n; i++) {
        if (i & 1) f[(n >> 1) + (i >> 1)] = tmp[i];
        else f[i >> 1] = tmp[i];
    }
    comp *p = f, *q = f + (n >> 1);
    DFT(p, n >> 1), DFT(q, n >> 1);
    comp w = comp(1, 0), step = exp(I * (2 * PI / n));
    for (int i = 0; i < n >> 1; i++, w *= step) {
        tmp[i] = p[i] + w * q[i];
        tmp[i + (n >> 1)] = p[i] - w * q[i];
    }
    for (int i = 0; i < n; i++) f[i] = tmp[i];
}
```
##### Bit-Reversal Permutation
Bit-reversal permutation (often referred to in Chinese literature as the butterfly transform).

Trace how repeated even-odd splitting permutes the coefficient indices:

$\{0,1,2,3,4,5,6,7\}$
$\{0,2,4,6\},\{1,3,5,7\}$
$\{0,4\},\{2,6\},\{1,5\},\{3,7\}$
$\{0\},\{4\},\{2\},\{6\},\{1\},\{5\},\{3\},\{7\}$

Writing each index in binary reveals that every position is simply the bit-reversal of its original index, e.g., $6(110)\rightarrow 3(011)$.

This permutation can be computed bottom-up in $O(n)$ time. Let $R(x)$ denote the bit-reversal of $x$. When computing $R(x)$, we already know $R(\lfloor \frac{x}{2}\rfloor)$. Shifting $R(\lfloor \frac{x}{2}\rfloor)$ right by one bit yields the bit-reversal of all bits of $x$ **except its least significant bit**. Meanwhile, reversing the least significant bit places it into the most significant bit position: 1 if the least significant bit is 1, and 0 otherwise.

For example, with $k=5$ (all numbers below in binary), to find $R(01101)$: $R(0110)=R(00110)=01100$; shifting right by one gives $0110$; since the original least significant bit is $1$, setting the most significant bit to $1$ produces $10110$, so $R(01101)=10110$.

```cpp
for (len = 1, l = 0; len <= n + m; len <<= 1, ++l);、
//注意这个位置len大于两个相乘的多项式长度之和
//len为上述的n
//(1<<l)=len,l为len二进制下的长度
for (int i = 0; i < len; i++) rev[i] = (rev[i >> 1] >> 1) | ((i & 1) << (l - 1));//求rev[]对于一个len可以只做一次
for (int i = 0; i < len; i++) if (i < rev[i]) swap(f[i], f[rev[i]]);//保证只翻转一次,每次做DFT或IDFT都要做一次
```
##### Inverse Discrete Fourier Transform (IDFT)

From Lagrange interpolation, converting from point-value representation back to coefficient representation (IDFT) amounts to solving the following linear system (given $y_0,y_1,\cdots, y_{n-1}$, solve for $a_0, a_1,\cdots, a_{n-1}$):

$$
\begin{bmatrix}y_0 \\ y_1 \\ y_2 \\ y_3 \\ \vdots \\ y_{n-1} \end{bmatrix} = \begin{bmatrix}1 & 1 & 1 & 1 & \cdots & 1 \\ 1 & e(\frac{1}{n}) & e(\frac{2}{n}) & e(\frac{3}{n}) & \cdots & e(\frac{n-1}{n}) \\ 1 & e(\frac{2}{n}) & e(\frac{4}{n}) & e(\frac{6}{n}) & \cdots & e(\frac{2(n-1)}{n}) \\ 1 & e(\frac{3}{n}) & e(\frac{6}{n}) & e(\frac{9}{n}) & \cdots & e(\frac{3(n-1)}{n}) \\ \vdots & \vdots & \vdots & \vdots & \ddots & \vdots \\ 1 & e(\frac{n-1}{n}) & e(\frac{2(n-1)}{n}) & e(\frac{3(n-1)}{n}) & \cdots & e(\frac{(n-1)^2}{n}) \end{bmatrix} \begin{bmatrix} a_0 \\ a_1 \\ a_2 \\ a_3 \\ \vdots \\ a_{n-1} \end{bmatrix}
$$

The inverse of the Vandermonde matrix above is obtained by taking the reciprocal of every entry and dividing by $n$:

$$
\begin{gathered}
\begin{bmatrix}\frac{1}{n} & \frac{1}{n} & \frac{1}{n} & \frac{1}{n} & \cdots & \frac{1}{n} \\ \frac{1}{n} & e(\frac{-1}{n})/n & e(\frac{-2}{n})/n & e(\frac{-3}{n})/n & \cdots & e(\frac{-(n-1)}{n})/n \\ \frac{1}{n} & e(\frac{-2}{n})/n & e(\frac{-4}{n})/n & e(\frac{-6}{n})/n & \cdots & e(\frac{-2(n-1)}{n})/n \\ \frac{1}{n} & e(\frac{-3}{n})/n & e(\frac{-6}{n})/n & e(\frac{-9}{n})/n & \cdots & e(\frac{-3(n-1)}{n})/n \\ \vdots & \vdots & \vdots & \vdots & \ddots & \vdots \\ \frac{1}{n} & e(\frac{-(n-1)}{n})/n & e(\frac{-2(n-1)}{n})/n & e(\frac{-3(n-1)}{n})/n & \cdots & e(\frac{-(n-1)^2}{n})/n \end{bmatrix}\\=\begin{bmatrix}\frac{1}{n} & 0 & \cdots & 0 \\ 0 & \frac{1}{n} & \cdots & 0 \\ \vdots & \vdots & \ddots & \vdots \\ 0 & 0 & \cdots & \frac{1}{n} \end{bmatrix}\begin{bmatrix}1 & 1 & 1 & 1 & \cdots & 1 \\ 1 & e(\frac{-1}{n}) & e(\frac{-2}{n}) & e(\frac{-3}{n}) & \cdots & e(\frac{-(n-1)}{n}) \\ 1 & e(\frac{-2}{n}) & e(\frac{-4}{n}) & e(\frac{-6}{n}) & \cdots & e(\frac{-2(n-1)}{n}) \\ 1 & e(\frac{-3}{n}) & e(\frac{-6}{n}) & e(\frac{-9}{n}) & \cdots & e(\frac{-3(n-1)}{n}) \\ \vdots & \vdots & \vdots & \vdots & \ddots & \vdots \\ 1 & e(\frac{-(n-1)}{n}) & e(\frac{-2(n-1)}{n}) & e(\frac{-3(n-1)}{n}) & \cdots & e(\frac{-(n-1)^2}{n}) \end{bmatrix}
\end{gathered}
$$
Hence:
$$
\begin{bmatrix}\frac{1}{n} & 0 & \cdots & 0 \\ 0 & \frac{1}{n} & \cdots & 0 \\ \vdots & \vdots & \ddots & \vdots \\ 0 & 0 & \cdots & \frac{1}{n} \end{bmatrix}\begin{bmatrix}1 & 1 & 1 & 1 & \cdots & 1 \\ 1 & e(\frac{-1}{n}) & e(\frac{-2}{n}) & e(\frac{-3}{n}) & \cdots & e(\frac{-(n-1)}{n}) \\ 1 & e(\frac{-2}{n}) & e(\frac{-4}{n}) & e(\frac{-6}{n}) & \cdots & e(\frac{-2(n-1)}{n}) \\ 1 & e(\frac{-3}{n}) & e(\frac{-6}{n}) & e(\frac{-9}{n}) & \cdots & e(\frac{-3(n-1)}{n}) \\ \vdots & \vdots & \vdots & \vdots & \ddots & \vdots \\ 1 & e(\frac{-(n-1)}{n}) & e(\frac{-2(n-1)}{n}) & e(\frac{-3(n-1)}{n}) & \cdots & e(\frac{-(n-1)^2}{n}) \end{bmatrix}\begin{bmatrix}y_0 \\ y_1 \\ y_2 \\ y_3 \\ \vdots \\ y_{n-1} \end{bmatrix}=\begin{bmatrix} a_0 \\ a_1 \\ a_2 \\ a_3 \\ \vdots \\ a_{n-1} \end{bmatrix}
$$
We see that replacing the evaluation points $e(\frac{k}{x})\text{ with }e(\frac{-k}{x})$, running the exact same DFT on the point values, and finally dividing every entry by $n$ yields the IDFT—how wonderfully elegant (`^0^`)!

By Euler's formula, $e(\frac{-k}{x})=e^{\frac{-2\pi k}{x}i}=cos(\frac{2\pi k}{x})-i\cdot sin(\frac{2\pi k}{x})$, so all we need to do is flip the sign in front of $\sin$.

Full FFT implementation:
```cpp
void fft(comp *f, int fg) {//fg=1为DFT,fg=-1为IDFT
	//蝴蝶变换只需要在主函数执行fft之前对长度len做一次就行了
    for (int i = 0; i < len; i++) if (i < rev[i]) swap(f[i], f[rev[i]]);
    for (int i = 2; i <= len; i <<= 1) {//i为当前多项式长度
        comp wn(cos(2 * PI / i), sin(2 * fg * PI / i));//步长
        for (int j = 0; j < len; j += i) {//j为当前多项式起始点
            comp w(1, 0);//单位
            //k枚举一半当前多项式长度，即可求出当前多项式对应的函数值
            for (int k = j; k < j + (i >> 1); k++, w = w * wn) {
                comp p = f[k], q = w * f[k + (i >> 1)];
                f[k] = p + q;
                f[k + (i >> 1)] = p - q;
            }
        }
    }
    if (fg == -1) {
        for (int i = 0; i < len; i++) {
            f[i].x /= len;//如果是IDFT还要都除总长
        }
    }
}
```
Thus FFT is essentially a fast multiplication of a $\text{special }n\times n\text{ matrix}\times n\text{-dimensional vector}$.

Given two sequences $\{a_i\},\{b_i\}$, their convolution is $\{c_k:\sum\limits_{i+j=k}a_ib_j\}$.

By analogy with polynomial multiplication, let $A(x)=\sum a_ix^i,B(x)=\sum b_ix^i$; then $C(x)=\sum c_kx^k=A(x)B(x)$.

Hence convolutions can also be computed using FFT.

[oi-wiki](https://oi-wiki.org/math/poly/fft/)       [Practice Reference](https://blog.csdn.net/qq_38944163/article/details/81835205)

##### Number Theoretic Transform (NTT)
NTT: Number Theoretic Transform.

Because FFT relies on powers of complex roots of unity forming a cyclic group—very similar to primitive roots—we can replace complex roots of unity with primitive roots modulo a prime. For properties of primitive roots, see [Properties and Applications of Primitive Roots](/posts/30216-en/).

First, we commonly use the large prime $P=998244353=17\cdot7\cdot2^{23}+1,g=3$. Let $\omega = g^{\frac{p-1}{n}}$. Replacing $e(\frac{1}{n})$ with $\omega$, by [Properties of Primitive Roots - Proposition 5](/posts/30216-en/) we obtain $\delta_p(\omega)=\delta_p(g^{\frac{p-1}{n}})=\frac{\delta_p(3)}{gcd(\delta_p(3),\frac{p-1}{n})}=\frac{p-1}{\frac{p-1}{n}}=n$.

Therefore, whenever $a\equiv b\pmod n$, we have $e(\frac{a}{n})=e(\frac{b}{n})$ and $\omega^a\equiv\omega^b\pmod p$, along with the properties $\omega^n\equiv1,\omega^{\frac{n}{2}}\equiv-1$.

For the inverse transform, just as in FFT, simply replace $\omega$ with its modular inverse under $\bmod p$ (which can likewise be proved via matrix multiplication and $\omega^{\frac{n}{2}}=-1$).

```cpp
void ntt(int *f, int fg) {
    for (int i = 0; i < n; i++) if (i < rev[i]) swp(f[i], f[rev[i]]);
    for (int i = 2; i <= n; i <<= 1) {
        int wn = ksm(3, (MOD - 1) / i, MOD);
        if (fg == -1) wn = ksm(wn, MOD - 2, MOD);//如果求IDFT就求wn的逆
        for (int j = 0; j < n; j += i) {
            int w = 1;
            for (int k = j; k < j + (i >> 1); k++, (w *= wn) %= MOD) {
                int u = f[k], v = (w * f[k + (i >> 1)]) % MOD;
                f[k] = (u + v) % MOD;
                f[k + (i >> 1)] = ((u - v) % MOD + MOD) % MOD;
            }
        }
    }
    if (fg == -1) {
        int inv = ksm(n, MOD - 2, MOD);
        for (int i = 0; i < n; i++) (f[i] *= inv) %= MOD;
    }
}
```

##### Applications
- Convolution: $c_k=\sum\limits_{i+j=k}a_ib_j=\sum\limits^{k}_{i=0}a_ib_{k-i}$.
- Palindromic subsequences (over an alphabet of only two characters `a` and `b`), [P4199 All Paths Vanished](https://www.luogu.com.cn/problem/P4199): build two polynomials $f$ and $g$, setting coefficient $1$ at positions of `a` and $0$ at positions of `b` in $f$, and the reverse in $g$. Squaring $f$ gives at index $i$ twice the number of symmetric pairs of `a` centered at $\frac{i}{2}$, and similarly for $g$. Summing the corresponding coefficients of $f^2$ and $g^2$, subtracting `((i&1)^1)` (when the center falls on a character itself), raising 2 to the resulting count, and subtracting 1 gives the answer for each center.
- Single-pattern string matching with wildcards (both the pattern and the text may contain arbitrarily many wildcards): [P4173 Incomplete Strings](https://www.luogu.com.cn/problem/P4173)

Let $A(x)$ be the character at index `x` of the pattern (length $m$), and $B(x)$ be the character at index `x` of the text (length $n$). Ignoring wildcards first, define the mismatch function $C(x)=(A(x)-B(x))^2$, which is 0 if the characters match and positive otherwise. Then define the full matching function (testing whether the length-$m$ substring ending at position `x` of the text matches the pattern: 0 for a match, nonzero otherwise):

Full matching function: $P(x)=\sum\limits_{i=0}^{m-1}C(i,x-m+1+i)=\sum\limits_{i=0}^{m-1}(A(i)-B(x-m+1+i))^2$.

Let $D(x)=A(m-1-x)$, so $A(x)=D(m-1-x)$; then:

$$
\begin{aligned}P(x)&=\sum\limits_{i=0}^{m-1}(D(m-1-i)-B(x-m+1+i))^2\\&=\sum\limits_{i=0}^{m-1}(D^2(m-1-i))+\sum\limits_{i=0}^{m-1}B^2(x-m+1+i)-2\sum\limits_{i=0}^{m=1}B(x-m+1+i)D(m-1-i)\end{aligned}
$$

Inspecting the three terms: the first is a constant, the second can be computed using prefix sums of squared $B(x)$, and the third is a convolution $\sum\limits_{i+j=x}B(i)D(j)$ computable via FFT.

Now incorporate wildcards: if position `x` in the pattern is a wildcard, set $A(x)=0$, and likewise for the text.

The mismatch function then becomes $C(x)=(A(x)-B(x))^2A(x)B(x)$.

Again letting $D(x)=A(m-1-x)$, the full matching function is:
$$
\begin{aligned}
P(x)&=\sum\limits_{i=0}^{m-1}(D(m-1-i)-B(x-m+1+i))^2D(m-1-i)B(x-m+1+i)\\&=\sum\limits_{i+j=x}D^3(i)B(j)+\sum\limits_{i+j=x}D(i)B^3(j)-2\sum\limits_{i+j=x}D^2(x)B^2(j)
\end{aligned}
$$
Apply DFT to $D,D^2,D^3,B,B^2,B^3$ separately, combine them pointwise to get the point-value form of $P$, and finally run IDFT on $P$.

### Miscellaneous
#### Reverse Polish Notation
Infix expression: `((4+5)*6-5)*2+3*2`

Reverse Polish notation (postfix): `4 5 + 6 * 5 - 2 * 3 2 * +`

Evaluating Reverse Polish notation: maintain a stack and scan the expression from left to right. Push numbers onto the stack; when encountering an operator, pop the top two elements, apply the operator to them, and push the result back onto the stack.

After scanning the entire Reverse Polish expression, exactly one element remains in the stack, which is the final result.

- Converting to Reverse Polish notation

Use two stacks, `S1` and `S2`: `S1` stores the output Reverse Polish expression, and `S2` is an auxiliary stack storing only operators.

Define operator precedence (from lowest to highest): `() + - * /` (`+` and `-` share the same precedence, as do `*` and `/`).

Scan the infix expression from left to right:

If a number is encountered, push it onto `S1`.

If an operator `opt` is encountered: while the top element of `S2` has precedence $\ge$ `opt`, pop from `S2` and push onto `S1`, repeating until the top of `S2` has precedence $<$ `opt` or `S2` is empty; then push `opt` onto `S2`. (Note: when `opt = ')'`, do not push `')'` onto the stack—simply pop the matching `'('`.)

```cpp
char to[256];
string s;
int len, i;
int stk1[N], stk2[N], tp1, tp2, dig[N];
int get_digit() {
    int ret = s[i++] - '0';
    while (isdigit(s[i])) ret = ret * 10 + s[i++] - '0';
    return ret;
}
int work(int a, int b, char c) {
    if (c == '+') return a + b;
    if (c == '-') return a - b;
    if (c == '*') return a * b;
    return a / b;
}
signed main() {
    ios::sync_with_stdio(false);
    cin.tie(0);
    to[')']= 1;
    to['+'] = to['-'] = 2;
    to['*'] = to['/'] = 3;
    while (1) {
        cin >> s;
        len = s.size();
        tp1 = tp2 = 0;
        for (i = 0; i < len;) {
            if (isdigit(s[i])) stk1[++tp1] = get_digit(), dig[tp1] = 1;
            else {
                int c = s[i++];
                while (tp2 && c != '(' && (to[stk2[tp2]] >= to[c]))
                    stk1[++tp1] = stk2[tp2--], dig[tp1] = 0;
                if (c == ')') --tp2;
                else stk2[++tp2] = c;
            }
        }
        while (tp2) stk1[++tp1] = stk2[tp2--], dig[tp1] = 0;
        for (int i = 1; i <= tp1; i++) {
            if (dig[i]) stk2[++tp2] = stk1[i];
            else stk2[tp2 - 1] = work(stk2[tp2 - 1], stk2[tp2], stk1[i]), tp2--;
        }
        cout << stk2[1] << endl;
    }
    return 0;
}
```

#### Absolute Value
##### Minimizing a Sum of Absolute Differences
Find the minimum value of $\sum_{i=1}^{N}|x-a_i|,(a_1\le a_2\le ... \le a_n)$.

Conclusion: the expression achieves its minimum at $x = a_{\lfloor \frac{N}{2} \rfloor}$, i.e., when $x$ is taken to be the median.

This is easily proved by analyzing the two cases $x < a_{\lfloor \frac{N}{2} \rfloor}$ and $x > a_{\lfloor \frac{N}{2} \rfloor}$.
