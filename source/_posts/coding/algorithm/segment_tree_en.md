---
title: Segment Tree
hide: true
lang: en
math: true
category:
  - coding
  - algorithm
tags:
  - Segment Tree
abbrlink: 48555-en
date: 2023-05-30 11:11:15
index_img:
banner_img:
---

## Segment Tree Operations

### Binary Search Queries on a Segment Tree

[UVA - 11525 - Permutation](https://vjudge.net/problem/UVA-11525), [SPOJ - NKMOU - IOI05 Mountains](https://vjudge.net/problem/SPOJ-NKMOU), [UVA - 12419 - Heap Manager](https://vjudge.net/problem/UVA-12419)

The core idea is to exploit the binary tree structure of a segment tree: whenever a range property satisfies monotonicity, we can inspect the values stored in the left and right children to decide which child to descend into. Binary search queries on a segment tree typically ask for the leftmost or rightmost valid solution across the whole range, which is achieved by maintaining prefix or suffix information (for example, finding the $k$-th largest elements).

### Range Upper (Lower) Bound Clamping

[Luogu - P6242 [Template] Segment Tree 3](https://www.luogu.com.cn/problem/P6242)

A range upper-bound (or lower-bound) clamping operation updates every element in $[l,r]$ by capping it at $v$, i.e., $a_i \gets \min\{a_i,v\},\ (i\in[l,r])$. To keep the number of modified tree nodes manageable, we examine which segment tree nodes actually need to be updated and ensure that only the maximum value (or minimum value for lower-bound clamping) is modified, rather than multiple distinct values at once.

For each node, we track both the range maximum $mx_1$ and the strict second maximum $mx_2$ ($mx_2 < mx_1$). If all elements in the range are equal, we set $mx_2 = -\infty$. Consequently, the only case where a node can be updated directly is $mx_2\leqslant v < mx_1$: we recursively locate such subranges inside $[l,r]$ and clamp their maximum value. If clamping causes $mx_1 = mx_2$, we would need to recurse further down to recompute $mx_2$.

#### Implementation

For a range upper-bound clamping operation on $[l,r]$, the procedure is as follows:

1. Recursively locate subranges $[l',r']$ of $[l,r]$ in the tree satisfying $mx_2\leqslant v < mx_1$. (We can prune immediately if $v \geqslant mx_1$, since $v$ is already at least as large as the range maximum and cannot affect any element; if $v < mx_2$, we must recurse further into its children.)
2. Upon reaching a subrange with $mx_2 \leqslant v < mx_1$, decrease $mx_1$ to $v$. If $v = mx_2$, further recursion is needed to update $mx_2$.

In practice, when $mx_1 = mx_2$ in step 2, the implementation does not immediately recurse to update $mx_2$—instead, it defers that work until a later update arrives with a stricter bound smaller than $mx_2$ (which avoids writing a separate update helper).

If range upper-bound clamping is the only update operation, a single lazy tag $mxval$ suffices to cap the maximum directly. However, combining it with **range addition** (`addv`) complicates direct tag composition. A cleaner alternative is to express maximum clamping as a form of range addition applied **only to the maximum elements**. Specifically, we maintain two lazy addition tags:

1. `add1`: the range-addition lazy tag for the range maximum.
2. `add2`: the range-addition lazy tag for all non-maximum elements in the range.

During `pushdown`, we determine which child supplied the parent's maximum. Since the parent's maximum may already have been modified, we compare the children directly (`mx1 = t[ls].mx1 + t[rs].mx1`, i.e., checking `max(t[ls].info.mx1, t[rs].info.mx1)`): if `mx1 == t[ls].mx1`, the maximum came from the left child, so we propagate `add1` to it via `t[ls].add(add1)`; otherwise, we propagate `add2` via `t[ls].add(add2)` (and symmetrically for the right child). The `.update` logic itself works almost identically to standard range addition.

```cpp
struct Node {
    void push_lazy(Node &s, int ismx) {
        if (ismx) s.add(add1, add1_, add2, add2_);
        else s.add(add2, add2_, add2, add2_);
    }
};
void pushdown(int p) {
    int mx1 = max(t[ls].info.mx1, t[rs].info.mx1);
    t[p].push_lazy(t[ls], mx1 == t[ls].info.mx1);
    t[p].push_lazy(t[rs], mx1 == t[rs].info.mx1);
    t[p].reset_lazy();
}
```



If we also need to maintain the **historical maximum (or minimum) over a range**, we must track two additional tags:

1. `add1_`: the maximum historical range-addition lazy tag for the range maximum.
2. `add2_`: the maximum historical range-addition lazy tag for non-maximum elements.

As is standard, maintaining the **historical range maximum only requires recording the largest prefix sum of lazy tags**. Why must we separate maximum and non-maximum elements here as well? The example below illustrates why (`4|0` denotes a range maximum of 4 and second maximum of 0, and similarly for other nodes; after operation 2 produces `4|4`, it also demonstrates how maximum and second-maximum lazy tags are propagated downward):

![Diagram explaining segment tree range upper-bound clamping](/figures/coding/algorithm/segment_tree/线段树区间上界限制画图解释.png)

#### Time Complexity Proof

Consider the implementation described above, where the invariant $mx_2 < mx_1$ is maintained after every clamping operation.

**Theorem 1**: The amortized total time complexity of upper-bound clamping operations is $O(2n\log n)$ (where $n$ is the array length).

**Proof**: We analyze the value domain. Initially, the **number of distinct values** is at most $n$ (when all initial values are distinct). Every effective upper-bound clamping operation with threshold $v$ reduces the number of distinct values. Let $mx_1$ denote the current maximum across the entire value domain, as illustrated below:

![Value-range diagram](/figures/coding/algorithm/segment_tree/区间示意图.png)

Assume $v < mx_1$ (otherwise no element is modified), and let $c$ be the number of elements whose values lie in $[v,mx1)$, i.e.,
$$
c = \#\{i:v\leqslant a_i < mx_1\}
$$
We first show that a single such operation takes $O(2c\log n)$ time:

1. For elements with $v \leqslant a_i < mx_1$, the worst case degenerates to point updates on each of those $c$ elements, taking $\mathcal{O}(c\log n)$ time in total (whenever a node has $mx_2=v$, recursion can continue all the way to the leaf).

2. For any tree node whose maximum is $mx_1$, let its maximum and second maximum be $mx_1/mx_2$. There are two cases:

   i. If $mx_2\geqslant v$, this node must lie on the update path to one of the leaves in case 1, so its cost is already accounted for in case 1.

   ii. If $mx_2 < v$, we simply update $mx_1/mx_2\gets v/mx_2$, clamping only the maximum. Since the maximum and second maximum remain distinct, no further recursion is needed. Each such node is visited as a sibling off one of the search paths from case 1 (because descending from a node visits both its left and right children, and case ii can occur at most once per branching step along those chains).

![image-20230509131817487](/figures/coding/algorithm/segment_tree/image-20230509131817487.png)

Suppose the $i$-th operation modifies $c_i$ elements in $[v, mx1)$, reducing the global maximum to $mx_1\gets v$ (merging those $c_i$ distinct-value levels into 1). Since the number of distinct values is always at least $1$, we have:
$$
n - \sum_{i=1}^m(c_i-1) \geqslant 1\Rightarrow \sum_{i=1}^m c_i\leqslant n + m-1
$$
Because each operation modifying $c_i$ elements runs in $\mathcal{O}(2c_i\log n)$ time, the total time across $m$ operations is:
$$
\sum_{i=1}^m2c_i\log n\leqslant 2(n+m-1)\log n = \mathcal{O}((n+m)\log n)
$$

### Historical Range Sum

[Luogu - U216697 Segment Tree Historical Range Sum](https://www.luogu.com.cn/problem/U216697), [XJTUPC2023 - #1387. Welcome to Daqin Hotel](https://oj.xjtuicpc.com/problem/1387).

Each node must distinguish and jointly maintain both the current sum `sum` and the historical sum `sum_`. Naturally, `sum_` requires corresponding historical counterparts for all tags affecting `sum`, and we also need a counter `tv` recording how many historical snapshots (accumulation steps) have occurred before tags are pushed down.

Specifically, we use the **historical lazy tag `tv` to record how many versions of `sum` have not yet been accumulated into `sum_` prior to pushing down**. Since this problem also supports range addition, we need the range-addition tag `addv` along with its historical counterpart `addv_`, tracking the accumulated pending addition contributions not yet pushed to child ranges. To manage multi-tag composition cleanly, we define a unified update function `update(k, k_, t)`, where `k` is the current range-addition delta, `k_` is the historical range-addition delta, and `t` is the historical step count—representing how many unpushed versions of the current `sum` and `addv` need to be folded into the history. The key rule is that all historical updates (`addv_`, `sum_`) must be applied *before* updating the current `addv` and `sum`:

```cpp
void update(LL k, LL k_, int t) {  // Info区间信息更新
    sum_ += k_ * len + sum * t;  // 历史更新优先于当前区间更新
    sum += k * len;
}
void update(LL k, LL k_, int t) {  // TNode树上节点更新
    info.update(k, k_, t);
    tv += t;
    addv_ += addv * t + k_;  // 历史懒标记更新优先于当前懒标记更新
    addv += k;
}
```
### Segment Tree Merging

Its primary application is merging `endpos` sets in a Suffix Automaton (SAM): [Strings - Suffix Automaton - Maintaining the endpos Set](/posts/12920-en/).

## Segment Tree Templates

Nearly all segment tree implementations can be cleanly structured into three structs: `Info` for range data, `TNode` for tree nodes (range bounds and lazy tags), and `SEG` for the segment tree driver.

### Static Segment Tree

Practice problems for fundamental operations (prefix/suffix info, extrema, range sums, etc.):

Easy: [UVA - 12299 - RMQ with Shifts - Point Update](https://vjudge.net/problem/UVA-12299), [UVA - 1455 - Kingdom - Range Update + Point Query + DSU](https://vjudge.net/problem/UVA-1455), [UVA - 11992 - Fast Matrix Operations - Range Update & Multi-Objective Range Query](https://vjudge.net/problem/UVA-11992)

Harder: [UVA - 1400 - "Ray, Pass me the dishes!" - E10! Dynamic Range Maximum Contiguous Subarray Sum](https://vjudge.net/problem/UVA-1400)

```cpp
struct Info {
    int len; int sum, mx, mn, ...;  // 所有用到的区间信息，区间和sum,区间最值...
    void update(int k, int v...) {  // 区间信息更新，与题目操作对应，区间加的变量k,区间赋值v...
        sum = ...;  // 对区间信息进行更新
        mx = ...;
        ...
    }
    Info operator + (const Info &rhs) const {  // 区间合并，pushup和query上传时用到
        return Info{len + rhs.len, sum + rhs.sum, sum_ + rhs.sum_};
    }
};
struct TNode {
    int l, r; int addv, setv, ...;  // 懒标记
    Info info;  // 区间信息
    void update(int k, int v, ...) {  // 区间节点更新，与Info.update入参保持一致
        info.update(k, v, ...);  // 对区间信息进行更新
        addv = ...;  // 区间懒标记更新
        setv = ...;
        ...
    }
    void push_lazy(TNode &s) { s.update(addv, setv, ...); }  // 懒标记下传到子节点（如果对子节点有不同的下传方法，在此处自定义，例如区间上限限制操作中下传就要分是否是最大值子区间）
    void clear_lazy() { addv = 0, setv = INF, ...; }  // 懒标记重置
};
struct SEG {
    TNode t[maxn<<2];
    void pushdown(int p) {
        t[p].push_lazy(t[ls]);
        t[p].push_lazy(t[rs]);
        t[p].clear_lazy();
    }
    void pushup(int p) { t[p].info = t[ls].info + t[rs].info; }
    void build(int p, int l, int r) {
        t[p] = TNode{l, r, 0, ..., {r-l+1, 0, ...}};
        if (l == r) return;
        int mid = (l+r) >> 1;
        build(ls, l, mid), build(rs, mid+1, r);
    }
    void update(int p, int l, int r, int val) {
        if (t[p].l == l && t[p].r == r) { t[p].update(val, ...); return; }
        pushdown(p);
        int mid = (t[p].l+t[p].r) >> 1;
        if (r <= mid) update(ls, l, r, val);
        else if (l > mid) update(rs, l, r, val);
        else update(ls, l, mid, val), update(rs, mid+1, r, val);
        pushup(p);
    }
    Info query(int p, int l, int r) {
        if (t[p].l == l && t[p].r == r) return t[p].info;
        pushdown(p);
        int mid = (t[p].l+t[p].r) >> 1;
        if (r <= mid) return query(ls, l, r);
        else if (l > mid) return query(rs, l, r);
        else return query(ls, l, mid) + query(rs, mid+1, r);  // 区间信息合并
    }
}seg;

```

### Dynamic Segment Tree

[SPOJ - NKMOU - IOI05 Mountains](https://vjudge.net/problem/SPOJ-NKMOU), [UVA - 12419 - Heap Manager](https://vjudge.net/problem/UVA-12419), [UVA - 1232 - SKYLINE](https://vjudge.net/problem/UVA-1232)

A dynamic (on-demand node allocation) segment tree is typically used when two conditions hold:

- The range has a uniform default initial value (e.g., all zeros).
- The coordinate range $n$ is huge (e.g., $10^9$), so time and space complexity depend primarily on the number of operations $m$, namely $\mathcal{O}(m\log n)$.

```cpp
struct Info { int len; int sum, mx, mn, ...; void update(...){...} };  // 与静态线段树重复部分略去
struct TNode {
    TNode *ls, *rs;  // 子节点指针
    int l, r, val; int addv, setv, ...;  // 懒标记
    Info info;  // 区间信息
    TNode(int l, int r, int val):l(l),r(r),val(val) { clear_lazy(); info = Info{r-l+1, ...}; }  // 区间节点初始化一定是叶子节点，每个点具有相同的val
    bool isleaf() { return !ls && !rs; }  // 判断是否是叶子节点，其实只用判断ls和rs其中一个即可
    void create() {
        if (!isleaf()) return;
        int mid = (l+r) >> 1;
        ls = new TNode(l, mid, val);
        rs = new TNode(mid+1, r, val);
    }
    void del() { if (ls) delete ls; if (rs) delete rs; ls = rs = nullptr; }
    ~Node() { del(); }  // 析构函数，可递归删除整棵树 delete seg.rt
    void update(int k, int v, ...) { ... }  // 如果有区间值重置为统一值，可删除其子节点，回收内存
    void push_lazy(TNode &s) { s.update(addv, setv, ...); }  // 懒标记下传
    void clear_lazy() { addv = 0, setv = INF, ...; }  // 懒标记重置
};
struct SEG {
    TNode *rt;
    void pushdown(TNode &p) {
        p.create();  // 若子节点不存在，则需创建
        p.push_lazy(p.ls);
        p.push_lazy(p.rs);
        p.clear_lazy();
    }
    void pushup(TNode &p) { p.info = p.ls.info + p.rs.info; }
    void build(int n) {
        if (rt) delete rt;
        rt = TNode{1, n, 0, ..., {n, 0, ...}};  // 只需创建一个根节点即可
    }
    void update(int l, int r, int val) { update(rt, l, r, val); }
    void update(TNode &p, int l, int r, int val) {
        if (t[p].l == l && t[p].r == r) { p.update(val, ...); return; }
        pushdown(p);
        int mid = (p.l+p.r) >> 1;
        if (r <= mid) update(*p.ls, l, r, val);
        else if (l > mid) update(*p.rs, l, r, val);
        else update(*p.ls, l, mid, val), update(*p.rs, mid+1, r, val);
        pushup(p);
    }
    Info query(int l, int r) { return query(rt, l, r); }
    Info query(TNode &p, int l, int r) {
        if (t[p].l == l && t[p].r == r) return p.info;
        pushdown(p);
        int mid = (p.l+p.r) >> 1;
        if (r <= mid) return query(*p.ls, l, r);
        else if (l > mid) return query(*p.rs, l, r);
        else return query(*p.ls, l, mid) + query(*p.rs, mid+1, r);  // 区间信息合并
    }
}seg;

```

### Persistent Segment Tree

At each position of the original array, we build a new segment tree representing the prefix up to that index. Each version is created by inserting one element on top of the previous version's tree while sharing all unmodified subtrees verbatim. Therefore, every update allocates at most $\lceil\mathcal{\log n}\rceil\leqslant \log 2n$ new nodes (the ceiling of the tree height). Across $n$ insertions, both the total time and space complexity are bounded by $n\log 2n$, so sizing the node pool to $n\log 2n$ suffices. Be careful with null-pointer checks when traversing shared nodes:

```cpp
const int maxn = 2e5 + 10;
struct TNode {  // 无需存储左右端点了，因为没有区间查询
    TNode *ls, *rs; int sum;
    void init() { ls = rs = nullptr; sum = 0; }
};
template <const int maxn, const int LOG = 19>  // 1<<LOG >= 2*maxn
struct WSegmentTree {
    int sz; TNode t[maxn * LOG];
    void init() { sz = 0; }
    TNode* new_node() { t[sz].init(); return &t[sz++]; }
    void pushup(TNode &p) { p.sum = (p.ls ? p.ls->sum : 0) + (p.rs ? p.rs->sum : 0); }
    TNode* update(TNode *p, int l, int r, int k) {
        TNode &np = *new_node();
        if (p) np = *p;
        if (l == r) { np.sum++; return &np; }
        int mid = (l+r) >> 1;
        if (k <= mid) np.ls = update(p ? p->ls : p, l, mid, k);
        else np.rs = update(p ? p->rs : p, mid+1, r, k);
        pushup(np); return &np;
    }
    int query(TNode *p1, TNode &p2, int l, int r, int k) {
        if (l == r) return l;
        int dl = 0;
        if (p1 && p1->ls) dl -= p1->ls->sum;
        if (p2.ls) dl += p2.ls->sum;
        int mid = (l+r) >> 1;
        if (k <= dl) return query(p1 ? p1->ls : p1, *p2.ls, l, mid, k);
        else return query(p1 ? p1->rs : p1, *p2.rs, mid+1, r, k-dl);
    }
};
WSegTree<maxn> seg;
TNode *rt[maxn];  // 记录根节点
int main() {
    ...// 如果值域太大记得离散化
    // 构建
	rep(i, n) rt[i] = seg.update(i ? rt[i-1] : nullptr, 0, n-1, id(A[i])); 
    // 查询区间[l,r]
    printf("%d\n", id2A[seg.query(l ? rt[l-1] : nullptr, *rt[r], 0, n-1, k)]);
    ...
}
```
