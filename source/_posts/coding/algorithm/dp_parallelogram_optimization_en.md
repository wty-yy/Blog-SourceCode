---
title: Quadrangle Inequality DP Optimization
hide: true
lang: en
math: true
category:
  - coding
  - algorithm
tags:
  - Dynamic Programming
abbrlink: 63500-en
date: 2023-05-30 11:09:31
index_img:
banner_img:
---

## Quadrangle Inequality

### 2D1D

#### Definition 1 (Quadrangle Inequality)

A bivariate real-valued function $f(x, y)$ is said to satisfy the $\min$-form quadrangle (parallelogram) inequality if for all $l_1\leqslant l_2\leqslant r_1\leqslant r_2$, $f(l_1,r_1) + f(l_2,r_2)\leqslant f(l_1,r_2)+f(l_2,r_1)$. (crossing is at most nested)

Correspondingly, if $f(x,y)$ satisfies $f(l_1,r_1) + f(l_2,r_2)\geqslant f(l_1,r_2)+f(l_2,r_1)$, it is said to satisfy the $\max$-form quadrangle inequality. (crossing is at least nested)

> $f(x,y)$ represents the state function in DP, where $\min$ and $\max$ are the operators used in state transitions.
>
> The quadrangle (parallelogram) inequality can be understood from both the interval and 2D perspectives: in terms of intervals, it describes the relation between crossing and nested pairs; on a 2D plot, it compares the sums along the two diagonals of a parallelogram.

In the derivations below, we assume $f(x,y) = 0,\ (x\geqslant y)$, meaning $x$ and $y$ must satisfy a strictly increasing order relation. Taking $l_2=r_1$ yields the inclusion inequality: $f(l_1,r_1)+f(r_1,r_2)\leqslant f(l_1,r_2)$. If $f(x,y)$ is non-negative, this further implies interval-inclusion monotonicity: $f(l_2,r_1)\leqslant f(l_1,r_2)$.

#### Theorem 2 (Transitivity of the Quadrangle Inequality)

Suppose a bivariate real-valued function $f(x,y)$ satisfies the following recurrence (common in interval DP, such as merging stones or optimal binary search trees; such DP problems are abbreviated as 2D1D, with a 2D state space and a 1D decision space):
$$
f(l,r) = \min_{l\leqslant k < r}\{f(l,k)+f(k+1,r)\} + w(l,r)
$$
and $w(x,y)$ satisfies the $\min$-form quadrangle inequality; then $f(x,y)$ also satisfies the $\min$-form quadrangle inequality.

**Note**: Theorem 2 remains valid if all occurrences of $\min$ are replaced by $\max$.

**Proof**: Without loss of generality, assume $l_1\leqslant l_2 < r_1\leqslant r_2$, and let
$$
\begin{aligned}
u  = \arg\max\limits_{l_1\leqslant k < r_2} \{f(l_1,k) + f(k+1,r_2)\},\quad \text{the value of } k \text{ where } f(l_1,r_2) \text{ attains its extremum}\\
v = \arg\max\limits_{l_2\leqslant k < r_1} \{f(l_2,k) + f(k+1,r_1)\},\quad \text{the value of } k \text{ where } f(l_2,r_1) \text{ attains its extremum}
\end{aligned}
$$

- Suppose $u < v$. First, by the definition of $f(l_1,r_1)$ and $f(l_2,r_2)$, we have

$$
\tag{1}
\begin{aligned}
f(l_1,r_1)\leqslant&\ f(l_1,u)+f(u+1,r_1)+w(l_1,r_1),\\
f(l_2,r_2)\leqslant&\ f(l_2,v)+f(v+1,r_2)+w(l_2,r_2).
\end{aligned}
$$

Applying mathematical induction on $r_2-l_1 +1$ (the length of the interval), we obtain
$$
\tag{2}f(u+1,r_1)+f(v+1,r_2)\leqslant f(u+1,r_2) + f(v+1,r_1)
$$
Summing $(1)$ and $(2)$ and canceling terms gives
$$
\begin{aligned}
f(l_1,r_1)+f(l_2,r_2)\leqslant&\ f(l_1,u)+f(u+1,r_2)+f(l_2,v)+f(v+1,r_1)+w(l_1,r_1)+w(l_2,r_2)\\
\leqslant&\ f(l_1,u)+f(u+1,r_2)+w(l_1,r_r)+f(l_2,v)+f(v+1,r_1)+w(l_2,r_1)\\
\leqslant&\ f(l_1,r_2)+f(l_2,r_1)
\end{aligned}
$$
where the second inequality uses the quadrangle inequality for $w(x,y)$.

- When $u > v$, we simply analyze $u$ on $(l_2,r_2)$ and $v$ on $(l_1,r_1)$, following the exact same argument as above. **QED**

#### Theorem 3 (Monotonicity of Decision $k$ in Each Variable)

If $f(x,y)$ satisfies the quadrangle inequality, define
$$
K(l,r) = \min\bigg\{\arg\max\limits_{l\leqslant k < r} \{f(l,k) + f(k+1,r)\}\bigg\},\quad\text{the smallest-index optimal decision (unique)}
$$
Then
$$
K(l,r-1)\leqslant K(l,r)\leqslant K(l+1,r)
$$
**Note**: This theorem holds regardless of whether the transition operator is $\min$ or $\max$; in the latter case, simply replace every $\leqslant$ in the proof below with $\geqslant$.

**Proof**: Let $k_1 = K(l,r-1)$, $u = K(l,r)$, and $k_2 = K(l+1,r)$. We proceed by contradiction:

- Suppose for contradiction that $u < k_1$. By the quadrangle inequality, we have

$$
\tag{3}f(u+1,r-1) + f(k_1+1,r)\leqslant f(u+1,r) + f(k_1+1,r-1)
$$

Moreover, since $k_1$ is an optimal decision point for $f(l,r-1)$, we have
$$
\tag{4}f(l,k_1)+f(k_1+1,r-1)\leqslant f(l,u) + f(u+1,r-1)
$$
Summing $(3)$ and $(4)$ gives
$$
f(l,k_1) + f(k_1+1,r)\leqslant f(l,u)+f(u+1,r)
$$
Notice that the left- and right-hand sides are precisely the decision objective for $f(l,r)$, while $u < k_1$ contradicts the fact that $u$ is the unique smallest optimal decision for this objective. Hence the original claim holds.

- Assuming $k_2 < u$ leads to a contradiction by a symmetric argument. **QED**

---

#### Interval Partitioning Implementation

Implementation of **Theorem 3**: From this theorem, we know that the optimal decision for $f(l,r)$ is monotonically increasing with respect to both rows and columns. In interval DP, we typically enumerate intervals in increasing order of length, so finding the optimal decision $k$ for $f(l,r)$ only requires searching within $[K(l,r-1), K(l+1,r)]$. Since $K(l,r-1)$ and $K(l+1,r)$ have already been computed, we simply record them. The overall time complexity is $\mathcal{O}(n^2)$, as the total number of candidate $k$ values enumerated is:
$$
\sum_{1\leqslant l < r\leqslant n}K(l+1,r) - K(l,r-1) = \sum_{L=1}^nK(n-L+1,n)-K(1,L) = \sum_{i=1}^nK(i,n)-K(1,i)\leqslant n^2
$$

#### Corollary 4 (Corollary to Theorem 3)

Suppose a bivariate real-valued function $f(x,y)$ satisfies the recurrence:
$$
f(l,r) = \min_{l\leqslant k < r} \{f(l,k)+w(k+1,r)\}
$$
and $w(x,y)$ satisfies the quadrangle inequality; then the optimal decision of $f(x,y)$ also satisfies **Theorem 3** (monotone increasing with respect to each variable).

**Proof**: The proof follows the exact same approach as **Theorem 3**: first show that $f(l,r)$ satisfies the quadrangle inequality, and then prove monotonicity with respect to each variable by contradiction using $w(x,y)$. **QED**

### 1D1D

#### Theorem 5 (Special Case of Corollary 4)

Consider the 1D1D DP state transition equation (1D state space, 1D decision space):
$$
f(r) = \min_{1\leqslant l < r}\{f(l)+w(l,r)\}
$$
Denote $K(r) = \min\bigg\{\arg\min\limits_{1\leqslant l < r}\{f(l)+w(l,r\}\bigg\}$. If $w(l,r)$ satisfies the quadrangle inequality, then $K$ is monotonically increasing:
$$
K(r-1) \leqslant K(r),\quad(1 < r \leqslant n)
$$
**Observation**: This result can be viewed as a special case of **Corollary 4** with the state space reduced by one dimension, and can be proved directly by contradiction.

**Proof**: Let $l_1 = K(r-1)$ and $l_2 = K(r)$, and suppose for contradiction that $l_1 > l_2$. Since $w(x,y)$ satisfies the quadrangle inequality, we have
$$
\tag{5}w(l_2,r-1)+w(l_1,r)\leqslant w(l_2,r)+w(l_1,r-1)
$$
By the definition of $l_1$, we know
$$
\tag{6}f(l_1) +w(l_1,r-1)\leqslant f(l_2)+w(l_2,r-2)
$$
Summing $(5)$ and $(6)$ yields
$$
f(l_1)+w(l_1,r)\leqslant f(l_2)+w(l_2,r)
$$
which contradicts $l_2$ being the unique smallest optimal decision for $f(l)+w(l,r),\ (1\leqslant l < r)$. Thus the claim holds. **QED**

---

#### Monotonic Stack + Binary Search Implementation of Theorem 5

Note a more general conclusion: decisions restricted to any prefix range before $r$ also exhibit monotonicity. Take any $r'\in[1,n]$ with $r \geqslant r'$, and define
$$
K'(r) = \min\bigg\{\arg\min_{1\leqslant l < r'}\{f(l) + w(l,r)\}\bigg\},\quad (r'\leqslant r)
$$
Then **Theorem 5** still holds, i.e., $K'(r+1) > K'(r)$, with the exact same proof as **Theorem 5**.

First, let us introduce some terminology: the **decision range** refers to the interval over which the decision variable of a state is enumerated, while for each decision value $k$, the set of state positions for which $k$ is optimal is called its **dominance interval**.

For example, in $f(r) = \min\limits_{1\leqslant k < r'}f(k) + w(k,r)$, the decision range is $[1,r')$; if $k_0$ satisfies $f(k_0) + w(k_0,r) = f(r)$ for $r\in[r_1,r_2]$, then the dominance interval of $k_0$ is $[r_1,r_2]$. Notice that dominance intervals change as the decision range changes: when the decision range expands and new decisions enter, old decisions may be superseded by newer ones, shrinking the dominance intervals of old decisions (below, we detail how new decisions affect the dominance intervals of old ones via decision monotonicity).

In the 1D1D DP problem above, the true decision range of $f(r)$ is $[1,r)$, yet we cannot obtain all those prefix DP values upfront. Instead, we start with a smaller prefix decision range $[1,r')$ and gradually expand $r'$ up to $r$ until it matches the true decision range $[1,r)$. Throughout this expansion, we **maintain the dominance interval of every decision point in $[1,r')$**. Once $[1,r')$ reaches $[1,r)$, we can immediately read off the optimal decision for $f(r)$ and compute the state value in $O(1)$ time.

The key question is how to maintain the dominance interval for each decision in $[1,r')$. Because decision monotonicity holds over every prefix range $[1,r')$, **decision monotonicity induces two structural properties on dominance intervals**:

- Disjointness: For a fixed decision point $x_i$, its dominance interval is either a single contiguous segment $[l_i,r_i]$ or empty, and the dominance intervals of distinct decision points are **pairwise disjoint**.
- Monotonicity of dominance intervals: By decision monotonicity, if two decision points $x_1 < x_2$ have non-empty dominance intervals $[l_i,r_i]\ (i=1,2)$, then their **dominance intervals are ordered**, i.e., $r_1 < l_2$.

Using these two properties, we can implement the algorithm with a monotonic stack as follows:

Suppose the current decision range is $[1,r')$. We maintain a monotonic stack of triples $(x,l,r)$, meaning decision point $x$ has dominance interval $[l,r]$, where both $x$ and the intervals $(l,r)$ are monotonically increasing along the stack. Now consider processing the new decision point $r'$:

- First, we can obtain $f(r')$ directly: find the triple $(x_0,l_0,r_0)$ such that $r'\in[l_0,r_0]$; then $x_0$ is the optimal decision for $r'$, and disjointness guarantees that $[l_0,r_0]$ exists and is unique.
- Once $f(r')$ is computed, we effectively gain a new decision point $r'$ and examine its effect on the old decision point $(x_i,l_i,r_i)$ at the top of the stack:
  - If $r' < l_i$ and $f(r') + w(r',l_i) \leqslant f(x_i) + w(x_i,l_i)$, then the new decision is better than the old optimal decision at $l_i$. By decision monotonicity, $x_i$ can never be optimal at $l_i, \dots$ either, so keeping it is useless and we discard it (pop from the stack).
  - If $r' > l_i$ or $f(r') + w(r',l_i) > f(x_i) + w(x_i,l_i)$, then the **left endpoint of the new decision's dominance interval** falls inside $[l_i,r_i]$. By decision monotonicity, there must exist a split point $mid$ such that $x_i$ is optimal to its left and $r'$ is optimal to its right. We can find $mid$ via binary search, which gives the left endpoint of the new decision's dominance interval: the new decision's dominance interval becomes $[mid,n]$, while the dominance interval of the old decision at the top of the stack shrinks to $[l_i,mid-1]$.
  - Of course, it is also possible that the new decision is worse than the old one everywhere, in which case there is no need to push the new decision point onto the stack.

This is a very general method that can also solve problems of the **Corollary 6** form.

```cpp
int n, top, now, f[maxn];
struct Node { int x, l, r; } stk[maxn];
int calc(l, r) {...}  // 计算在r处决策为l的状态值

top = now = 1;
stk[1] = (Node){0, 1, n};  // 决策边界
for (int r = 1; r <= n; r++) {
    if (r > stk[now].r) ++now;  // 由于决定区间一定是连续的，所以只需移动到下一个决定区域上就能找到r
    f[r] = calc(stk[now].x, r);
    while (r < stk[top].l && calc(r, stk[top].l) <= calc(stk[top].x, stk[top].l)) --top;
    int L = stk[top].l, R = stk[top].r + 1;  // 这里将R扩大一点，如果二分到边界外，则说明新决策比旧决策都差
    while (L < R) {
        int mid = (L+R) / 2;
        if (calc(r, mid) < calc(stk[top].x, mid)) R = mid;
        else L = mid + 1;
    }
    stk[top].r = L - 1;
    if (L <= n) stk[++top] = (Node){r, L, n};
}
```

Practice: [Luogu P3195 - Toy Packing](https://vjudge.net/problem/洛谷-P3195/origin)

#### Corollary 6 (Corollary to Theorem 5)

Suppose $f(r)$ satisfies the transition equation $f(r) = \min\limits_{1\leqslant l < r} w(l,r)$; then $K(r-1)\leqslant K(r)$ (where $K$ is defined identically to **Theorem 5**).

**Proof**: The proof is identical to that of **Theorem 5**. **QED**

---

#### Divide-and-Conquer Implementation of Corollary 6 (Also Solvable via Monotonic Stack)

In terms of implementation, unlike **Theorem 3**, direct enumeration cannot determine the upper and lower bounds of decisions for a state and thus cannot effectively optimize the search. For this 1D problem, however, we can partition the state interval via divide and conquer to establish decision bounds.

```cpp
void dp(int l, int r, int kl, int kr) {
    if (l > r) return;
    int mid = (l + r) / 2, k = 0;
    for (int i = kl; i <= min(mid, kr); i++)
        if (w(i, mid) < f[mid]) {  // w(i,mid) 为 [i, mid] 下的状态值
            f[mid] = w[i, mid]
            k = i;
        }
    dp(l, mid-1, kl, k);
    dp(mid+1, r, k, kr);
}
```

Practice: [Luogu P3515 - Lightning Conductor](https://www.luogu.com.cn/problem/P3515), [Luogu P6932 - WF2017D Money for Nothing](https://www.luogu.com.cn/problem/P6932)

#### Proposition 6 (Function Classes Satisfying the Quadrangle Inequality)

Let $\mathcal{F}$ denote the class of functions satisfying the quadrangle inequality, $\mathcal{F}^+\subset \mathcal{F}$ denote the class of functions satisfying the quadrangle identity, and $\mathcal{G}$ denote the class of functions satisfying interval-inclusion monotonicity. Then functions in $\mathcal{F}$ and $\mathcal{G}$ satisfy the following properties:

1. Linearity: If $w_1(l,r),w_2(l,r)\in\mathcal{F}$, then for all $a, b\geqslant 0$, $aw_1+bw_2\in\mathcal{F}$. (This also holds if $\mathcal{F}$ is replaced by $\mathcal{F}^+$ or $\mathcal{G}$.)

2. Bivariate functions without cross terms: If $w(l,r) = g(r) - f(l)$, then $w(l,r)\in\mathcal{F}^+$. Moreover, if $f$ and $g$ are monotonically increasing, then $w(l,r)\in\mathcal{G}$.

3. Closure of $\mathcal{F}\cap\mathcal{G}$ under monotonically increasing convex functions: If $h(t)$ is a monotonically increasing convex function and $w\in \mathcal{F}\cap\mathcal{G}$, then $h\circ w\in\mathcal{F}\cap\mathcal{G}$.

4. Composition of convex functions with $\mathcal{F}^+\cap\mathcal{G}$: If $h(t)$ is a convex function and $w\in\mathcal{F}^+\cap\mathcal{G}$, then $h\circ w\in \mathcal{F}$.

**Proof**: 1. Linearity: Follows directly from the linear additivity of inequalities.

2. "Without cross terms" means there are no terms like $lr, l^2 r, \dots$, only linear combinations of terms such as $l, l^2, e^l, r, \dots$. This is straightforward to verify from the quadrangle identity and interval-inclusion monotonicity.

3. Let $l_1\leqslant l_2\leqslant r_1\leqslant r_2$. Since $w\in \mathcal{G}$, we have $w(l_2,r_1)\leqslant w(l_1,r_2)$, and since $h$ is monotonically increasing, $h(w(l_2,r_1))\leqslant h(w(l_1,r_2))$.

   Since $w\in \mathcal{F}$, we have $w(l_1,r_1)+w(l_2,r_2)\leqslant w(l_1,r_2)+w(l_2,r_1)$, so
   $$
   \tag{7}w(l_1,r_1)\leqslant w(l_1,r_2)-w(l_2,r_2)+w(l_2,r_1) =: w(l_2,r_1)+t
   $$
   where $t = w(l_1,r_2)-w(l_2,r_2)$. By the monotonicity of $h(x)$:
   $$
   \begin{aligned}
   h(w(l_1,r_1))\leqslant&\ h(w(l_2,r_1)+t)\\
   \Rightarrow h(w(l_1,r_1))-h(w(l_2,r_1))\leqslant&\ h(w(l_2,r_1)+t)-h(w(l_2,r_1))\\
   =&\ \Delta h(w(l_2,r_1))\\
   \text{(by convexity of } h \text{ and interval-inclusion monotonicity of } w\text{)}\leqslant&\ \Delta h(w(l_2,r_2))\\
   =&\ h(w(l_2,r_2)+t) - h(w(l_2,r_2))\\
   =&\ h(w(l_1,r_2))-h(w(l_2,r_2))
   \end{aligned}
   $$
   Hence $h(w(l_1,r_1))+h(w(l_2,r_2)) \leqslant h(w(l_1,r_2))h(w(l_2,r_1))$.

4. Simply replace $\leqslant$ with $=$ in $(7)$ in the proof of 3; then the monotonicity of $h$ is no longer needed in the subsequent steps. **QED**
