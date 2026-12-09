---
title: 2023 Algorithm Review
hide: true
lang: en
math: true
abbrlink: 35639-en
date: 2023-05-07 23:28:00
index_img:
banner_img:
category:
 - coding
 - algorithm
tags:
---

> Using [vjudge](https://vjudge.net) for problem judging to cut down on the effort of finding problems.

Quickly compile and run C++ with `g++` via `F5` in `~/.vimrc`:
```vimrc
autocmd filetype cpp nnoremap <F5> :w <bar> !g++ % -o %:r && ./%:r<CR>
```


#### April 2023
##### 2023.4.24.
*Chapter 1: Fundamentals of Algorithm Design*
1. UVA - 11292 - Dragon of Loowater — Greedy, Two Pointers
2. UVA - 11729 - Commando War — Greedy
    To prove greedy correctness, start from an assumed condition, analyze the outcomes by casework, and compare them. Use `(Job){a, b}` to initialize structs inline.
3. UVA - 11300 - Spreading the Wealth — Insight Problem
    Introduce variables for the quantities in the problem to obtain a system of `n` variables and `n-1` equations. Express all other variables in terms of `x1`, then rewrite the minimization objective in that single variable. It reduces to minimizing a sum of 1D absolute values, which is minimized by the median (provable by contradiction).
4. CF Gym NEERC 2006 - 100287G - Graveyard — Greedy
    A very clever problem. First, the statement takes some effort to parse—pay particular attention to the meanings of `equidistant` and `memorial`. The key trick is **uniform scaling** combined with **indexing** the statues, which transforms a problem on a circle into one on integer points along a 1D interval, solvable greedily: treat the post-insertion positions as integer coordinates so the total perimeter is `(n+m)`, express the original statue positions on this scaled coordinate axis (as decimals), and move each statue to its nearest integer coordinate (rounding). Finally, prove the correctness of the greedy choice.
5. UVA - 10881 - Piotr's Ants — Insight Problem
    When two ants collide, they reverse direction; it is easy to observe that their relative order never changes. The crucial insight is to treat collisions as ants passing straight through each other.
    Thus, assume the ants pass through one another, sort their final positions to determine the final relative order, and then map each ant back via its initial relative order `order[i]` using the consistency of relative rankings to obtain each ant's final position.
    Note: The number line has length `L` and starts at `0`.
6. UVA - 1030 - Image Is Everything — Brute-Force Simulation
    The problem asks for the maximum number of unit cubes—equivalently, carve out all cubes that cause a contradiction, and the remaining non-empty cubes give the maximum count. Thus we only need to find all cubes that are necessarily contradictory:
    1. If a position in any view is `'.'`, then all cubes at every depth along that line of sight are empty.
    2. Brute-force **every depth of every cell across all views**: set up a coordinate system for the cube, define the mapping $\text{view-relative coordinates + depth}\mapsto \text{cube cell coordinates}$, and check whether the current cube's color matches the color in the current view. If it matches, stop scanning deeper; otherwise carve it out and continue scanning deeper.
- Tips:
    - Using the macro `#define rep(i, n) for (int i = 0; i < n; i++)` drastically cuts boilerplate in `for` loops and makes the code cleaner and easier to read.
    - For functions with multiple return values, avoid returning them directly and instead pass output arguments by reference.
7. Codeforces Round 867 (Div. 3)
    A relatively easy round, though I didn't perform well due to misreading the statements. When facing complex statements, first look for the core requirement keywords (`Answer`, `You need`, `Formally`, ...), then analyze the statement further using the sample cases, and finally check which variables require `long long`.
    1. On two problems, failing to carefully use `long long` caused wrong submissions—meaning my thought process still wasn't clear enough.
    2. Problem F: the tree's edge array was off by 1 in size. To find the longest and second-longest paths `mx[u][0]` and `mx[u][1]` from each node `u` via tree DP, two DFS passes suffice: fix a root; the first DFS finds each node's longest and second-longest distances down to leaves and records `frome[u]` as the child achieving the longest distance; the second DFS computes the longest upward distance for each node (note that when transitioning into `from[u]`, its upward distance is `max(rtlen, mx[u][1] + 1)`).
    3. Problem D: the necessary condition for no solution is easy to see—when `n > 1` and `n` is odd, no solution exists. For sufficiency, look for a construction: the first element of `a` must be `n`. The construction trick is to leverage the bounded element range `[1, n)` and maintain a structured progression (building around a pivot), giving `a = [1, -2, 3, -4, 5, -6, ..., -(n-2), n-1]` modulo `n`.

##### 2023.4.25.
8. UVA - 11464 - Even Parity — Brute Force
    Since every cell must have an even number of adjacent black cells, once the first two rows are fixed, the third row is uniquely determined. Thus we only need to brute-force the first row, after which every subsequent row is uniquely fixed (in a cross shape, once the top three cells are determined and the total sum is even, the bottom cell is uniquely determined).
9. UVA - 1352 - Colored Cubes — Brute Force
    First index the faces of a cube and precompute a lookup table of all 24 cube rotations. Then enumerate rotations for each of the 5 cubes in `O(24^3)`; for each face, recolor all cubes to the most frequent color on that face and take the minimum recoloring cost.
Note: Avoid `#include <bits/stdc++.h>` whenever possible—it significantly slows down compilation and risks variable name collisions.
10. UVA - 11210 - Chinese Mahjong — Brute Force
    A Mahjong problem—pay attention to the enumeration order: enumerate the waiting tile, then the pair (eye), then triplets (pungs) and sequences (chows). Use `string` flexibly to check tile patterns, convert to `char*` via `s.c_str()` when printing `string`s, and watch spacing details in the output.
11. UVA - 11384 - Help is needed for Dexter — Easy
    Very simple: spotting the pattern gives `floor(log2(n)) + 1`.
12. UVA - 10795 - A Different Task — Math
    Cleverly uses properties of the Tower of Hanoi: the largest disk `k` whose initial and final positions differ must be moved, so disks `1...k-1` must all be moved onto the unique remaining peg—call this the intermediate state. By the symmetry of disk moves, simply move both the initial and final configurations to this intermediate state and add `1` to get the answer.
    Construct a DP-like recursive function `f(P, i, final)`, where `P` is the starting state, `i` is the largest disk, and `final` is the target peg onto which disks `1...i-1` are moved. The recurrence follows the same idea: check whether the largest disk moved; if `final[i] != P[i]`, then disks `1...i-1` must first move to `6 - final[i] - P[i]`, and then disks `1...i-1` move back onto `final[i]`, which is the classic Tower of Hanoi taking `2^(i-1) = 1 + 2 + ... + 2^(i-2)` steps.

##### 2023.4.26.
13. UVA - 12124 - Assemble — Binary Search on the Answer
    Maximize the minimum—clearly binary search on the answer. Use a struct to store items for each component type; since component names do not affect the answer, there is no need to store them.

    Note: **Iterate over a `vector` by index** instead of using the slow `for (auto x : v)` (about 20x slower).
14. CF Gym NWERC 2006 - 100722C - Pie — Binary Search on the Answer
    Very simple: just binary search on the pie slice size. Define `PI` using `const double PI = acos(-1.0)`.
15. UVA - 11520 - Fill the Square — Brute-Force Enumeration
    Very simple: just enumerate characters from smallest to largest.

    Note: **A string buffer must be at least `max_string_length + 1`** because of the null terminator `0`.
16. UVA - 1267 - Network — Greedy
    Greedily pick the node farthest from the root server, walk up to its farthest valid ancestor, and place a server mirror there. Note that when storing a graph with a 0-indexed edge list (linked list), reset all `head[u] = 0` and initialize `ecnt = 0` for each test case.
17. UVA - 1335 - Beijing Guards — Binary Search on the Answer, Clever Greedy Feasibility Check
    The first step in solving a circular problem is always to fix a reference element, and then **analyze the binary search lower and upper bounds** (very important—always think this through clearly): the lower bound is the maximum sum of two adjacent gift demands, and the upper bound is three times the maximum gift demand. The cleverest part is the greedy feasibility check: greedily choosing gift counts sequentially just alternates direction—person `0` picks `r[0]` gifts from the left, person `1` also picks from the left, person `2` picks from the right, and finally we check whether person `n-1`'s `r[n-1]` gifts picked from the right overlap with person `0`'s `r[0]` gifts. However, checking this directly takes `O(n^2)`. Noticing that the problem doesn't ask for specific gift IDs and we only care whether person `n-1` and person `0` overlap, we can **partition all gifts into left and right halves based on person `0`'s chosen gifts**; each subsequent person only tracks how many gifts they pick from each half, and at the end we only check whether the last person picked any gift from the left half.
    Notes:
    1. Analyze the lower and upper bounds of binary search (necessity), which also shrinks the range tested inside `check()`.
    2. Handle the edge case `n = 1`.
    3. Two ways to write binary search on the answer:
```cpp
int L, R;
// 最小化二分
while (L < R) {
    int mid = (L + R) / 2;
    if (check(mid)) R = mid;  // 如果mid可行
    else L = mid + 1;
}
// 最大化二分
while (L < R) {
    int mid = (L + R + 1) / 2;
    if (check(mid)) L = mid;  // 如果mid可行
    else R = mid - 1;
}
// 两种写法二分结果均为L
return L
```
18. UVA - 11462 - Age Sort — Bucket Sort
    No special tricks—just make sure there is no trailing space at the end.
19. UVA - 11078 - Open Credit System — Greedy, Easy

##### 2023.4.27
20. UVA - 11549 - Calculator Conundrum — Brute Force
    Use Floyd's cycle-finding algorithm with two pointers moving at different speeds (one at speed 1, the other at speed 2) to find a cycle of size `n` in `O(n)` time.
21. UVA - 1398 - Meteor - E4 — Analytic Geometry, Maximum Interval Intersection
    Consider only time intervals that **contribute to the answer**, storing endpoints in a struct. Since every time interval is an open set, when the sweep line encounters boundary points at the same coordinate, process right endpoints first (for closed sets, process left endpoints first).
22. UVA - 1330 - City Game - E1 — Analytic Geometry, Maximizing Rectangle Area
    For cell `(i, j)`, let `up(i, j)` be the maximum distance it can extend upward, and let `left(i, j)` and `right(i, j)` be the maximum distances it can extend left and right while keeping height `up(i, j)`. Then the maximum rectangle area achievable from this cell at its full upward height is `(right(i,j)-left(i,j)+1)*up(i,j)`.
    Further, compute these three arrays iteratively: it is easy to see `up(i,j)=up(i-1,j)` (incremented on open cells); sweep row by row from top to bottom with a horizontal scan line, updating `left` from left to right—if `up(i-1,j)<up(i,j)`, then `left(i,j)=1`, otherwise `left(i,j)=left(i-1,j)`. Update `right` from right to left symmetrically.
23. UVA - 1382 - Distant Galaxy - E1 — Analytic Geometry, Maximizing Rectangle Boundary Points
    Identify a condition that must hold on an optimal rectangle: every side contains at least one point, turning side enumeration into point-based enumeration. Enumerating all four sides is too slow, so enumerate the top and bottom sides (by `y`-coordinate, after sorting and deduplicating `y` for easy enumeration), and then pick two vertical lines to form the rectangle. Now consider how to quickly maximize the boundary points: define `left[i]`, `on[i]`, and `on2[i]` as the number of points strictly left of vertical line `i` on the top and bottom sides (excluding `i`), the number of points on vertical line `i` strictly between the top and bottom sides (excluding both lines), and the number of points on vertical line `i` between the top and bottom sides inclusive (including both lines). Then the boundary points of the rectangle formed by vertical lines `i` and `j` equal `left[j]-left[i]+on2[j]+on[i]`. To maximize over `(i, j)`, sweep left to right while maintaining the maximum `mx` of `on[i]-left[i] (i<j)`; then `left[j]+on2[j]+mx` is the maximum number of boundary points for a rectangle with right edge `j`.
24. UVA - 10755 - Garbage Heap - E1 — Analytic Geometry, Inclusion-Exclusion Principle
    Start with the 2D maximum-weight subrectangle problem: maintain prefix sums, enumerate boundaries `y1, y2`, sweep `x` from small to large, compute the weight of `{(1, y1), (x, y2)}` via prefix sums, and track the minimum prefix sum seen so far; the maximum weight is the current sum minus the previous minimum.
    The 3D approach is similar—the key is computing prefix sums. By 2D inclusion-exclusion, the weight of `{(x1, y1), (x2, y2)}` is `s(x1, y1)` minus the union of `s(x1, y2)` and `s(x2, y1)`, which equals `s(x1, y2) + s(x2, y1) - s(x2, y2)`.
    Similarly in 3D, subtract from `s(x1, y1, z1)` the union of `s(x2, y1, z1)`, `s(x1, y2, z1)`, and `s(x1, y1, z2)`, which by inclusion-exclusion equals `s(x2, y1, z1) + s(x1, y2, z1) + s(x1, y1, z2) - s(x2, y2, z1) - s(x2, y1, z2) - s(x1, y2, z2) + s(x2, y2, z2)`.
    Finally, enumerate the cuboid boundaries `x1, x2, y1, y2` and sweep `z` from small to large using the exact same method as in 2D to find the maximum 3D weight.
25. CF Gym - 101388J - Jurassic Remains - E0 — Bit Manipulation, Meet-in-the-Middle
    The hardest part is understanding the problem statement: pairing up bones really means pairing up the labels on their joints—every label must form pairs, i.e., every letter must appear an even number of times, which points straight to XOR.
    Since there are only 26 possible labels and at most 26 bones, convert each bone's labels into a bitmask. A subset of bones is valid if the XOR of all its masks is 0. Using meet-in-the-middle, first enumerate all label combinations of `n/2` bones and store them in a `map` with the mask as key and the chosen bone set as value (breaking ties in favor of the larger set). Then enumerate all combinations of the other half and check whether the matching key exists in the `map`. Complexity: `O(2^(n/2)log(2^(n/2)))=O(n/2*2^(n/2))`.

##### 2023.4.29. Algorithm Review Plan 1
- [x] Quadrangle inequality & monotonic queue DP optimizations
- [x] Trie
- [x] KMP
- [x] Segment Tree
- [x] SA `2023.5.17.`
- [x] SAM
- [ ] Tarjan
- [ ] Bipartite Graph Matching

##### 2023.4.30. First Look at Quadrangle Inequality DP Optimization
25. Luogu - P3515 - Lightning Conductor — Quadrangle Inequality DP Optimization - 1
    We need `p[i] = max{h[j]-h[i]+sqrt(abs(i-j)) : 1<=j<=n}`. First convert it to a `min` problem: the objective to minimize is `h[i]-h[j]-sqrt(abs(i-j))`, with minimum value `f[i]`. By casework we remove the absolute value (`abs(i-j)=i-j` for `i > j`). Notice that `-h[j]+h[i]` and `i-j` both satisfy the quadrangle identity, and `-sqrt(x)` is convex, so `-sqrt(i-j)` satisfies the quadrangle inequality. Hence the optimal decision `k[i]` for `f[i]` is monotonically non-decreasing, so we can solve it via divide and conquer.
    Tip: Since we need to handle both `i < j` and `j > i`, simply reverse the arrays `h` and `f` and reuse the exact same divide-and-conquer DP function for both directions.
26. POJ - 2823 - Sliding Window — Contiguous Range Extrema (RMQ), Monotonic Queue
    Classic monotonic queue example. The sliding-window extrema query written mathematically is `f[r] = max{a[l] : r-k<l<=r}`. When solving max/min problems whose decision domain moves monotonically over the state space, sweep `r` from small to large and maintain the current feasible optimal candidates with a monotonic queue. Complexity: `O(n)`.
27. Luogu - P2698 - Flowerpot S — Contiguous Range Extrema, Monotonic Queue
    Here the interval length is unknown; we want the smallest length `len` such that there exists `r - l = len` with `max A[j] - min A[j] >= d` (taking the range maximum and minimum respectively). One method is binary search on the answer checked via monotonic queues in `O(n log n)`. However, there is an approach without binary search: observe that for a fixed left endpoint `l`, the objective is monotonically increasing in the right endpoint `r`, so if `[l, r]` is valid, `[l, r+1]` is also valid—meaning the smallest valid `r` gives the minimum length. Thus we can sweep `r`, and whenever `[l, r]` satisfies the condition, advance `l` step by step until it no longer holds while recording the minimum length. Complexity: `O(n)`.
28. CodeForces - 372C - Watching Fireworks is Fun — Monotonic Queue DP Optimization
    This is a 1D/1D DP: `f(i,j) = max{f(i-1,k):|k-j|<=d*(t[i]-t[i-1])}+b[i]-|a[i]-j|`. Notice that the update window `[j-d*(t[i]-t[i-1]), j+d*(t[i]-t[i-1])]` shifts continuously with `j`, so `max{f(i-1,k)}` can be maintained directly with a monotonic queue.
    Note: Watch the validity condition of the window loop—put `pop_front` outside the `pop_back` loop; otherwise, when the loop isn't entered, stale elements won't be evicted, ensuring every retrieved element lies within the valid interval.

#### May 2023
##### 2023.5.1.
29. Luogu - P3195 - Toy Packing — 1D/1D Quadrangle Inequality DP Optimization via Monotonic Stack
    Requires deep thought; I wrote detailed notes on it. The monotonic stack approach is more general and better than divide and conquer, consisting of four implementation steps: compute the new state value, pop from stack, binary search, and push onto stack.
30. Luogu - P6932 - WF2017D Money for Nothing — Quadrangle Inequality DP Optimization via Divide and Conquer
    The DP objective is easy to write: `max{(d[r]-d[l])*(p[r]-p[l])}`. First prune greedily: for sellers `(d, p)`, if `di < dj` and `pi < pj`, seller `j` is strictly worse than seller `i` and can be discarded; symmetrically for buyers, if `di > dj` and `pi > pj`, buyer `j` is strictly worse than buyer `i` and can be discarded. This leaves discrete functions where `p` is strictly decreasing in `d` for both buyers and sellers. From this, one can prove that `w(l, r) = (d[r]-d[l])*(p[r]-p[l])` satisfies the quadrangle inequality (crossing greater than nested), giving decision monotonicity and allowing a divide-and-conquer solution (a monotonic stack probably wouldn't work here, since monotonic stack optimization requires decisions and states to live in the same index set).

##### 2023.5.2.
31. UVA - 10859 - Placing Lampposts — Tree DP
    The key trick is transforming the problem: there are two minimization objectives—primarily minimizing the number of lamps, and secondarily maximizing the number of edges lit at both ends (equivalently, minimizing the number of edges lit at only one end). Introduce a large constant `M` to combine them into a single objective: let `a` be the number of lamps and `b` be the number of single-lit edges, with `M` larger than the upper bound on `b`; then the problem is equivalent to minimizing `x = Ma + b`, so `x / M` gives the number of lamps and `x % M` gives the number of single-lit edges. Next design the state: `f(i, j)` is the minimum `x` for the subtree of node `i` given that its parent's lamp state is `j`. Transition by considering whether node `i` has a lamp, running one DFS per tree (in a forest, just process each tree in turn).
32. UVA - 1169 - Robotruck - E3 — Monotonic Queue DP Optimization
    Rewrite the transition equation (expressing range sums via prefix sums so terms depending only on the current state `i` become constants that factor outside `min`/`max`). Observing that the valid decision set shifts strictly monotonically with `i` and the inner DP term depends only on `j`, we can apply monotonic queue optimization.
33. Lanqiao Cup Practice Problems - 2nd Provincial Contest - First Four Problems

##### 2023.5.3.
34. Lanqiao Cup Practice Problems - 2nd National Contest (two problems), 3rd Provincial Contest (one problem):
    Finding the repeating decimal cycle of a rational number `a/b`: record the `i`-th digit after the decimal point in `A[]`, and record the numerator remainder `a` at each digit step mapped to its position via `pos[a] = i` (a `map` works since `a` is at most 10 times the denominator). The `i`-th digit after the decimal point is `(a*10^(i-1)%b)*10/b`, which simply means keeping the previous remainder `a` and taking `a*10/b` as the current digit.
35. UVA - 1099 - Sharing Chocolate — Bitmask DP
    Use a bitmask to represent whether each element is selected. First consider `f(x, y, S)` indicating whether an `x`-by-`y` chocolate bar can be partitioned into subset `S`. Then observe that `x * y = sum(S)` always holds, reducing the state to two dimensions with `y = sum(S) / x`, written `f(x, S)`. Since `f(x, y, S) = f(y, x, S)`, we can always take `x = min(x, y)` as the state parameter. For transitions, simply enumerate submasks `S0`: once `x` or `y` is fixed, the other dimension follows from `S0` (e.g., `y0 = S0 / x`). Enumerating submasks with `for (int S0 = (S-1)&S; S0; S0 = (S0-1)&S0)` gives the same result as brute-force DFS enumeration (prioritizing 1-bits).
    Note: When implementing DP with memoized search, use `int& ans = f[i][j];`, return `return ans = state_val;` at the end, and track visited states with `vis[i][j]`, returning `f[i][j]` immediately if already visited.
36. UVA - 11825 - Hackers' Crackdown — Bitmask DP
    A clever problem reformulation: maximize the number of subsets in a partition of the index set such that the union of sets in each part equals the universal set. Let the index subset `S` be the DP state; transition by enumerating submasks `S0` whose corresponding union equals the full set, giving `f(S) = max{f(S - S0)} + 1`.
    Note: This problem can be written directly with `for` loops instead of memoized search, because iterating `S` in increasing order guarantees every substate's DP value is already computed. The previous problem didn't suit `for` loops precisely because it couldn't easily guarantee substate DP values were already evaluated.
37. UVA - 11995 - I Can Guess the Data Structure! — Easy
    Determine whether the operations match a stack, queue, or priority queue.
    Note: When implementing a queue, `queue[front++]` is the pop operation (not `front--`).
38. UVA - 11991 - Easy Problem from Rujia Liu? — Easy
    Instead of mapping keys to IDs and putting them into a `vector` array, you can directly use `map<int, vector<int> >`.
39. POJ - 2051 - Argus — Priority Queue, Easy
    When reading only some fields of a struct, construct a struct instance first and read into its fields.
40. UVA - 11997 - K Smallest Sums — Multi-Way Merge of Sorted Sequences via Priority Queue
    The core idea relies on order preservation under addition (if changed to multiplication, one would only need to merge both decreasing and increasing sequences), reducing the `k`-dimensional problem to pairwise merges of two non-decreasing sequences, cutting complexity from `O(k^k log k)` down to `O(k^2 log k)`. To merge two non-decreasing sequences, fix one dimension and advance the second index:
```cpp
A[1]+B[1] <= A[1]+B[2] <= ... <= A[1]+B[n]
A[2]+B[1] <= A[2]+B[2] <= ... <= A[2]+B[n]
...
A[n]+B[1] <= A[n]+B[1] <= ... <= A[n]+B[n]
```
This becomes an `n`-way merge problem: initially push the first element of each row into a priority queue, repeatedly pop the current minimum, and push its successor in the same row (the priority queue struct only needs to store `A[i]+B[j]` and `j`). We only need to keep the top `n` merged sums (why `n`? By contradiction: if the `(n+1)`-th sum could contribute to a later sequence, then one of the first `n` elements must have been unused, and since it is `<=` the `(n+1)`-th sum, using it instead yields an equal or smaller sum, so the `(n+1)`-th element is unnecessary—contradiction). Fundamentally, this uses order preservation under addition: if `Ai+Bj <= Ak+Bl`, then `Ai+Bj+C <= Ak+Bl+C` (so for multiplication, maintaining both the `n` smallest and `n` largest sequences would likewise suffice). Total complexity: `O(n^2 log n)`.
41. UVA - 1160 - X-Plosives — Cycle Detection with Union-Find
    Another way to state cycle existence in a simple graph (no multi-edges): if each endpoint is viewed as a distinct letter, a cycle exists whenever `k` edges span `k` distinct letters—i.e., connecting `n` vertices with `n` edges without multi-edges necessarily creates a cycle (easy to prove: `n` vertices connected by `n-1` edges form a tree, and adding one more edge to a tree must create a cycle).

##### 2023.5.4.
42. Gym - 101461B - Corporative Network - E1 — Union-Find with Path Compression
    Union-Find can dynamically maintain each node's distance to its root: simply update the distance before compressing the path via `int rt=updatefa(u); dis[u]+=dis[fa[u]]; fa[u]=rt;`.
43. UVA - 1428 - Ping pong — Splitting Counting Constraints (Dynamic Prefix Sums via Fenwick Tree)
    The problem reduces to computing `C[i] = #{j:A[j]<A[i],1<=j<i}`. The set on the right has two constraints at `i`: since `A[i]` and `i` are known, the constraints are `A[j] < A[i]` and `1 <= j < i`. Brute force takes `O(nr)` (where `r` is the upper bound on `A[i]`), so we want to fix one constraint and handle the other dynamically. There are two approaches:
- First, satisfy `1 <= j < i` by sweeping `i` and count `#{A[j] < A[i]}`. Since `A[i]` is small (up to `1e5`), this works in `O(n log r)`.
- Second, satisfy `A[j] < A[i]` by sorting values and count `#{1 <= j < i}`. This does not depend on the value range of `A[i]`, running in `O(n log n)` and being more general.
```cpp
struct Bit {  // 树状数组模板
    int t[maxn];
    void init(int n) { for (int i = 1; i <= n; i++) t[i] = 0; }
    void add(int i, int x) { for (; i <= n; i += i&(-i)) t[i] += x; }
    int query(int i) { int sum = 0; for (; i; i -= i&(-i)) sum += t[i]; return sum; }
} bit;
```
44. UVA - 11235 - Frequent values - E3 — Range Mode (Non-Decreasing Array, Solvable with RMQ/BIT)
    General range mode queries usually require square-root decomposition, but here the array is non-decreasing, so identical values form contiguous runs. Record the left and right endpoints of each run and assign each run an ID, then split any query `[l, r]` into three parts: `[l, min(R[l], r)]`, `[id(l)+1, id(r)-1]`, and `[max(L[r], l), r]`. Take the maximum frequency across the three parts, where the middle range is answered by a Sparse Table (RMQ).
    Note: When indexing runs, directly add or subtract `1` on the run ID rather than shifting the array index and looking up its ID—i.e., `id(l)+1` is not always equal to `id(R(l)+1)`, because if `l` lies in the rightmost run, `R(l)+1` has no valid run ID.
```cpp
struct RMQ {  // 2023.5.25.重写了一遍RMQ模板
    int log2[maxn];
    int f[maxn][17];  // 1<<16 <= maxn && 1<<17 > maxn
    RMQ(int a[], int n) {
        for (int i = 2; i <= n; i++) log2[i] = log2[i>>1] + 1;
        for (int i = 0; i < n; i++) f[i][0] = a[i];
        for (int j = 1; (1<<j) <= n; j++)
            for (int i = 0; i + (1<<j) - 1 < n; i++)
                f[i][j] = max(f[i][j-1], f[i+(1<<(j-1))][j-1]);
    }
    int query(int l, int r) {
        if (l > r) return 0;
        int k = log2[r-l+1];
        return max(f[l][k], f[r-(1<<k)+1][k]);
    }
};
```
45. UVA - 1400 - "Ray, Pass me the dishes!" - E10! — Dynamic Range Maximum Subarray Sum Queries
    Static maximum subarray sum (over `[1, n]`) can be done in `O(n)` DP: let `f[i]` be the max subarray sum ending at `A[i]`, so `f[i] = max{A[i], A[i]+f[i-1]}`. It can also be done in `O(n log n)` via divide and conquer by maintaining each half's maximum prefix sum and maximum suffix sum. Segment tree merging works just like divide and conquer: store the maximum prefix sum and maximum suffix sum for each interval, then merge them to obtain the maximum contiguous subarray sum.
    Tips:
    - Bundle an interval's value `val` and endpoints `(l, r)` in a struct, then compare two intervals per the problem rules: first by value, then by left endpoint, and finally by right endpoint—you only need to overload `<`.
    - Nested structs can be initialized with brace syntax `{}`: for `struct Node{Segment a, b; int l, r;}; struct Segment{int l, r;}`, you can construct a `Node` directly as `Node{ {l1,r1}, {l2,r2}, l,r}`.
    Note: The bit shift for the left child is `ls=(p<<1)`—don't write the shift backwards!
46. Lanqiao Cup - 3rd Provincial Contest - Ball-Taking Game — Nim / Combinatorial Game
    Since `N` is only `1e4`, just run linear DP for win/loss states: `f[i]` denotes whether the first player wins with `i` balls remaining, so `f[i] = max{f(i-k)^1 : k = {1,3,7,8}, k <= i}`, with base case `f[0] = 1`.
##### 2023.5.5.
47. UVA - 11992 - Fast Matrix Operations — Segment Tree Range Updates & Multi-Objective Range Queries
    Since this problem involves multiple segment trees, I used a pointer-based segment tree so I didn't need to preallocate fixed sizes for each tree, though it's slightly slower (shouldn't TLE unless constant-factor tight). The problem queries three targets: `sum`, `mx`, and `mn` (range sum, maximum, minimum). Design a `Segment` struct storing these three values plus `len` (needed for range sum updates), along with update methods `set(x)` and `add(x)`. Design a tree `Node` struct holding `Node *ls, *rs; int l, r, addv, setv; Segment seg;` for child pointers, interval endpoints, lazy tags for `add` and `set`, and node summary `seg`. Key points to watch:
    - `Segment` initialization: when merging query results, initialize `mx` to the minimum possible value and `mn` to the maximum possible value.
    - Segment tree merging: at the end of `update`, update the parent's segment summary via `p->seg = ls->seg + rs->seg`, and pass `Node*` references/pointers directly during `build`.
    - Pushing down lazy tags: always push down before descending into children in both `update` and `query`. Pushdown generally has two steps: first update the child nodes' `addv` and `setv` tags, then update their segment summaries `seg`.
    Note: `setv` actually doesn't even need to be stored if a `set` collapses the node into a leaf and reclaims its child subtrees.
48. University Contest Mock: 4 Problems
##### 2023.5.6.
47. SPOJ - NKMOU - IOI05 Mountains — Dynamic Segment Tree + Binary Search on Tree
    We need a segment tree maintaining the maximum prefix sum, so we track range `sum` and maximum prefix sum `mxpre`, answering queries via binary search on the segment tree. Because the coordinate range is up to `1e9`, a static array-based segment tree won't fit; we must use a dynamic segment tree whose complexity depends only on the number of operations (`n log n`). The `set` operation needs no lazy tag because after `set`, the entire interval holds a single uniform value, so child nodes can be deleted to reclaim memory. Be careful with pointers in dynamic segment trees—passing nodes by reference (`&`) rather than raw pointer is recommended, since `.` is cleaner than `->` and makes bugs easier to spot.
```cpp
struct Segment {  // 记录区间信息，要维护的值例如区间长度len，区间和sum，区间最大最小值mx,mn，区间最大前缀和mxpre
    LL len, sum, mxpre;
    void set(int x) { sum = len * x; mxpre = max(0LL, sum); }  // 与题目给出的区间操作对应，例如区间赋值set，区间增加某个值add
    Segment operator + (const Segment &rhs) const {  // 区间合并，用于合并两个子区间的信息
        return (Segment){len + rhs.len, sum + rhs.sum, max(mxpre, sum + rhs.mxpre)};
    }
};
struct Node {
    Node *ls, *rs;  // 1. 左右儿子指针
    int l, r, val;  // 区间的左右端点[l,r]，2. 区间的值val（全部为统一值（叶子节点）时才有作用）
    Segment seg;  // 区间段信息
    Node(int l, int r, int val):l(l),r(r),val(val) { ls = rs = nullptr; seg.len = r-l+1; seg.set(val); }  // 3. 初始化树节点，初始化只需区间的左右端点和初值，因为初始化的一定是叶子节点，所以是统一初值的
    bool isleaf() { return !ls && !rs; }  // 4. 判断是否是叶子节点，其实只需判断ls和rs其中一个
    void set(int x) { val = x; seg.set(x); del(); }  // 与题目给出的区间操作对应，如果有懒标记记得更新懒标记(addv)，5. 如果是重置set，则可以回收内存
    void create() {  // 6. 创建左右儿子节点
        if (!isleaf()) return;
        int mid = (l+r) >> 1;
        ls = new Node(l, mid, val);
        rs = new Node(mid+1, r, val);
    }
    void del() { if (ls) delete ls; if (rs) delete rs; ls = rs = nullptr; }  // 内存回收
    ~Node() { del(); }  // 7, 析构函数，在delete rt时会递归调用del，所以可以递归删除整棵树
};
Node *rt = nullptr;  // 树根节点
void build(int n) { if (rt) delete rt; rt = new Node(1, n, 0); }  // 8. 如果旧树存在则先删除，然后只需构建出新的树根节点
void pushdown(Node &p) { p.create(); }  // 下传懒标记，首先要创建左右儿子节点（如果没有），因为这只在update和query中使用到，并且只会在update处进行新节点创建，query只会下传懒标记
void update(int l, int r, int x, Node &p = *rt) {  // 这里的更新操作就是区间重置
    if (l <= p.l && p.r <= r) { p.set(x); return; }
    pushdown(p);
    int mid = (p.l + p.r) >> 1;  // 一定要根据mid进行递归方向判断，直接进入然后遇错返回会慢很多
    if (l <= mid) update(l, r, x, *p.ls);
    if (r > mid) update(l, r, x, *p.ls);
    p.seg = p.ls->seg + p.rs->seg;
}
int query(int h, Node &p = *rt) {  // 这是单点查找满足最大前缀和不超过h的节点的例子
    if (p.seg.mxpre <= h) return p.r;
    if (p.isleaf()) return p.l + h / p.val - 1;  // 10. 这里一定要判断是否是叶子节点，因为叶子节点已经是全部相同的val，可以得到要求的区间信息
    // pushdown();  // 如果有懒标记则这里也需要pushdown
    if (h >= p.ls->seg.mxpre) return query(h-p.ls->seg.sum, *p.rs);
    return query(h, *p.ls);
}
int query(int l, int r, Node &p = *rt) {  // 这是求区间和的例子
    if (p.l == l && p.r == r) return p.seg.sum;
    if (p.isleaf()) return p.val * (r-l+1);  // 10. 一定要判断是否叶子节点，并返回
    // pushdown();
    int mid = (p.l+p.r) >> 1;
    if (r <= mid) return query(l, mid, p.ls);
    else if (l > mid) return query(mid+1, r, p.rs);
    else return query(l, mid, p.ls) + query(mid+1, r, p.rs);
}
```

In summary, those 10 points are the main differences from a traditional segment tree.

48. UVA - 12419 - Heap Manager — Dynamic Segment Tree + Binary Search on Tree
    Representing occupied intervals as `1` and free intervals as `0`, each interval `[l, r]` only needs to maintain `pre`, `sub`, and `suf`—the lengths of the longest contiguous run of `0`s as a prefix, substring, and suffix, respectively. Following the same structure as above:
- Struct `Info` maintains interval summary (`len, pre, sub, suf`), overloads `+` for merging, and provides `set(x)` for range assignment.
- Struct `TNode` maintains tree nodes (`TNode *ls, *rs; int l, r, val; Info info;`) with the same meanings as above, implementing the six methods `Node(l,r,val)`, `isleaf()`, `set(x)`, `create()`, `del()`, and `~Node()`.
- Struct `SEG` wraps the segment tree with root pointer `Node *rt` and methods `build(n)`, `pushdown(p)`, `pushup(p)`, `update(p,l,r,val)`, and `query(p,l,r,len)`, plus a `check(len)` helper that checks whether memory can fit a process of length `len` (i.e., `len <= rt->info.sub`).
    Note: During `update` and `query`, always branch using the current node's `mid` rather than recursing unconditionally and returning on out-of-bounds—the latter wastes a lot of time (it made this problem twice as slow).
##### 2023.5.7.
2023 XJTU Collegiate Programming Contest (XJTUPC)
    Teamed up with `wyz` and solved 11 problems during the contest, earning a First Prize—a solid result. Here are upsolving notes on the remaining 4 problems: [Problem Statements](https://maifile.cn/est/d2636833627652/pdf)

49. XJTUOJ - #1384 - 2023XJTUPC G. Harmony in Diversity — Constructive
    A very constructive problem—when constructing graphs, always start from the simplest structure. Here a simple chain suffices: set the edge weights starting from `floor((n+1)^2 / 4)` and decrement by 1 along the chain. For the proof, notice first that two shortest paths of the same length `m` automatically have distinct total weights, so we only need to compare adjacent path lengths `m` and `m+1`; if their weight ranges are disjoint, then all shortest paths across all lengths are pairwise disjoint (admittedly very special, essentially proved by induction).
    The minimum edge-weight sum of a path of length `m+1` is $s1=(k-n+2)+...+(k-n+2+m)=(2k-2n+4+m)(m+1)/2$, while the maximum edge-weight sum of a path of length `m` is $s2=k+...+k-m+1=(2k-m+1)m/2$. Taking their difference gives $s1-s2=m^2+2m-nm-n+2+k$. Substituting $k=(n+1)^2/4$ and viewing this as a quadratic $f(m)$ in $m$, its minimum value is strictly greater than 0, so the shortest-path weights are pairwise disjoint.
50. XJTUOJ - #1392 - 2023XJTUPC O. Playing Hisoutensoku — Math
    An even wilder problem: the answer is simply $n!$, though proving it requires a bijection/isomorphism derivation (still thinking about it).
- J. Welcome to Daqin Hotel — Segment Tree or Mo's Algorithm (tight constant factor)
- I. Meow Meow Meow — Math
##### 2023.5.8.
51. XJTUOJ - #1388 2023XJTUPC K. Lycoris — Shortest Paths on a DAG
    This was our very last AC in the contest—exposed how rusty I was; I panicked during the contest and wrote ugly code, so I rewrote it cleanly. The core idea: we want to minimize the total edge weight of the union of two paths. Thinking backwards from the final optimal shape, the union of the two paths must share a common prefix from node `1` (possibly of length 0), split into two distinct paths in the middle, and merge back into a shared suffix to node `n` (possibly of length 0). Thus we just enumerate the split and merge vertices `u` and `v`, precomputing single-source shortest and second-shortest paths from every vertex (for second-shortest paths, simply maintain the two shortest distances at each node and update accordingly). Because the graph is a DAG, single-source shortest paths take `O(n)` (or `O(n+m)`). Enumerating all `(u, v)`, the answer is `ans=min{dis[1][u].d1+dis[u][v].d1+dis[u][v].d2+dis[v][n].d1}`, where `d1` is the shortest path and `d2` is the second-shortest path.
    Tips:
    - Store the shortest and second-shortest path lengths in a struct so the relaxation logic lives cleanly inside the struct methods.
    - For topological sort, just record the topological order (the queue insertion order); then to compute shortest paths from different sources, simply initialize a different start vertex's distance to 0 and relax along that saved order.
```cpp
int in[maxn], n, m, q[maxn], rear;
void toposort(int st) {
    q[++rear] = st;
    for (int front = 1; front <= rear; front++) {  // 每次都是取出队首元素可以这样写
        int u = q[front];
        for (int e = head[u]; e; e = E[e].nt) {
            int v = E[e].b;
            if (--in[v] == 0) q[++rear] = v;
        }
    }
}

```
    Note: If a struct's fields have default member initializers, C-style compound literal initialization `(Dis){}` cannot be used; define a constructor `Dis(int d1=INF, int d2=INF):d1(d1),d2(d2) {}` instead.
##### 2023.5.9.
52. Luogu - P6242 [Template] Segment Tree 3 — Historical Range Extrema & Range Upper-Bound Clamping
    Summarized in detail in the segment tree notes, focusing on the complexity proof for range upper-bound clamping.
53. Luogu - U216697 Segment Tree Historical Range Sum — Historical Range Sum
    Each node must separate its current sum `sum` and historical sum `sum_` while maintaining both. Naturally, every tag affecting `sum` needs a counterpart for `sum_`, and we also need to track how many historical updates have accumulated before tags are pushed down via `tv`.
    Specifically, use a lazy version counter `tv` to record how many snapshots of the range sum have not yet been accumulated into the historical sum. Since range addition is also supported, we need the range-addition lazy tag `addv`, along with a historical lazy tag `addv_` recording how much accumulated addition has not yet been pushed down into lower intervals. With multiple tags, writing a single update helper `update(k, k_, t)` is much cleaner—representing the range-add delta `k`, the historical add delta `k_`, and `t`, the number of pending snapshots of the current node's `sum` and `addv` not yet flushed into history. The most important rule is that historical updates must happen before current updates:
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
    The last key point is pushing tags down: pass both the current and historical lazy tags together to the children via `t[ls].update(addv, addv_, t)`.
##### 2023.5.10.
54. XJTUOJ - #1387 2023XJTUPC J. Welcome to Daqin Hotel — Segment Tree Historical Range Sum
    A very clever transformation. First, from [SDOI2009] HH's Necklace, range distinct-color counts can be handled offline by sorting queries by right endpoint. Let `a[i]` denote the number of distinct colors in `[i...R]`, where `R` is the current right endpoint being swept. Considering which intervals gain a new color when `color[R]` is added on the right: if the rightmost occurrence of `color[R]` in `1...R-1` is at `p`, then this color contributes `+1` to `a[i]` for all `i` in `p...R`. Furthermore, the range sum of `a[i]` over `[l, R]` equals the sum of distinct color counts over all subarrays `[i, R]` (`l <= i <= R`). At timestamp `R`, summing `a[i]` over `[l, R]` totals the distinct color counts of all subarrays ending at `R`; therefore, summing these range sums across all historical timestamps up to `R` yields the total distinct color count over all subarrays of `[l, R]`.
    - $a_i^R$ is the number of distinct colors in `[i, R]`.
    - $\sum_{i=l}^Ra_i^R$ is the sum of distinct color counts over all subarrays in `[l, R]` with right endpoint `R` (the range sum of `a[i]`).
    - $\sum_{j=l}^R\sum_{i=l}^ja_i^j$ is the sum of distinct color counts over all subarrays of `[l, R]` (the historical range sum of `a[i]`, since `R` sweeps left to right and the outer sum is the historical accumulation).
    Thus this problem turns directly into historical range sum with range addition, identical to Luogu - U216697.
55. UVA - 11136 - Hoax or what — Set Maximum and Minimum
    Use `multiset` to dynamically maintain the maximum and minimum of the collection.
56. UVA - 12232 - Exclusive-OR - E18!!! — Reducing XOR Operations to Edge-Weight Sums
    18 wrong submissions—I almost lost my mind—only to discover that the apostrophe in `I don’t know.` copied from the PDF was a curly/Chinese quotation mark (even on my phone the PDF had the exact same character, so it wasn't a font rendering issue), whereas the judge expected a straight ASCII apostrophe `I don't know.` (unbelievable).
    This problem exploits the additivity of XOR: treat each variable as a node, and each binary XOR relation `p q v` as an edge of weight `w` connecting `p` and `q`. Notice that if two nodes `u` and `v` share the same root `rt`, then `a[u]^a[v]` equals `dis[u]^dis[v]`, since it can be written as `a[u]^a[rt]^a[rt]^a[v]` where the middle `a[rt]` cancels out; thus an XOR query between two nodes is simply the **XOR sum** along the tree path between them. Concretely, each operation works as follows:
    1. Operation 1 gives `p`'s exact value `v`: once any node in a component is known, every node in that component becomes known (connect all known nodes to a super-root so that their XOR distance to the super-root equals their value).
    2. Operation 2 gives `a[p]^a[q] = v`: find the roots `rt1` and `rt2` of `p` and `q`, and connect them with an edge of weight `v^a[p]^a[q]` (again by XOR cancellation; watch the direction when merging roots—if one root already has a known value, i.e., it is the super-root, attach the other root as its child).
    3. Operation 3 queries `a[p1]^a[p2]^...^a[pk]`: XOR together all nodes whose values are known; for the remaining nodes, since unknown values can only cancel in pairs through shared component roots, count how many queried nodes belong to each component root—if every unknown root appears an even number of times, they pair up and cancel; otherwise a root remains uncanceled, so output `I don't know.`.
    Tip: The trick that dramatically shrinks the code is introducing a **super-root** (for nodes `0,...,n-1`, make the super-root `n`) and attaching all known nodes to it. Then `getfa(u) == n` immediately tells us `u` is known, and Operation 1 unifies with Operation 2 as merging `(p, n, v)`.
    Other important details:
    - The XOR operator `^` has lower precedence than `!=` and `==` (as do most bitwise operators), so always **parenthesize bitwise expressions** inside conditions.
    - When merging weighted Union-Find sets, always pay attention to which root attaches to which (e.g., here, if one root is the known super-root, the other root must become its child).
    - There are several ways to read an entire line: a custom `read()` function; or, given a known line-length upper bound, `fgets` into a buffer followed by `sscanf`:
    ```cpp
char opt[31];
fgets(opt, 31, stdin);  // 假定一行的最大输入字符数为31（注意包括了终止符0，所以读入30个字符）
if (sscanf(opt, "%d%d%d", &p, &q, &v) == 2) v = q, q = n;  // 判断读入是2个还是3个
    ```
    This approach is super handy—just compute an upper bound on line length: an `int` takes at most `11` characters, `12` with a separating space, so reading `n` integers needs at most `12n + 1` bytes.

    The slowest option is `getline(cin, str)` paired with `stringstream`:
    ```cpp
#include <sstream>  // 两个头文件
#include <iostream>
string str; getline(cin, str);  // 读入一行
stringstream ss(str);  // 重载输入流
ss >> a >> b; if (!(ss >> c)) c = b, b = n;  // 判断读入是2个还是3个
    ```
##### 2023.5.11.
57. UVA - 11987 - Almost Union-Find - E1 — Union-Find Merge and Single-Element Move
    The core problem is moving a single element from one set to another. Rather than moving the actual internal node, allocate a brand-new node to represent the element and permanently abandon the old one. Thus at most `n + m` nodes are ever created, and each set's aggregate information is simply stored at its root.
58. UVA - 12299 - RMQ with Shifts — Segment Tree Point Update Template
    The only thing to watch is input parsing: since each query string is at most 30 characters long, at most 30 positions are shifted, so brute-force point updates and range minimum queries suffice.
##### 2023.5.13.
59. UVA - 1232 - SKYLINE — Dynamic Segment Tree, Brute-Force Update
    Notice that the total answer is bounded by `2e6`. For each building query, recursively find all subintervals whose current maximum is at most the new height, update them, and accumulate the answer. Even in the worst case where updates touch individual leaves, the total work cannot exceed `O(2e6 * log n)`, so direct traversal passes easily. Each node only stores `min` and `max`; since everything starts at `0`, a dynamic segment tree works cleanly.
60. UVA - 11525 - Permutation — Binary Search on Segment Tree
    Read the formulation carefully: the problem simply asks us to repeatedly pick the `(si + 1)`-th remaining element from `1, ..., n` and delete it. A segment tree makes this trivial—each node tracks the count of remaining elements in its range, and we binary search on the tree to locate and remove the element.
##### 2023.5.14.
61. UVA - 1455 - Kingdom — Segment Tree Range Update + Point Query + Union-Find
    The key insight is to insert an entire state (connected component) as a single vertical span into the segment tree rather than inserting individual edges—reducing the problem to segment tree range updates and point queries.
##### 2023.5.15.
62. UVA - 1401 - Remember the Word - E3 — Trie + Combinatorial DP
    Problems counting ways to decompose a string naturally call for combinatorial DP: define the number of decompositions for subproblems, formulate the recurrence, and optimize its complexity. There are two natural DP recurrences here:
    $$
    \begin{gathered}
    f(i)=\sum\{f(i+len(x):x\ is\ s[i,\cdots,N]\ prefix]\}\\
    g(i)=\sum\{g(i-len(x):x\ is\ s[1,\cdots,i]\ suffix]\}
    \end{gathered}
    $$
    Here $f(i)$ counts decompositions of $s[i,\cdots,N]$ and $g(i)$ counts decompositions of $s[1,\cdots,i]$. Since a Trie can **match prefixes** in $\mathcal{O}(M)$ time (where $M$ is the maximum depth of the Trie), the recurrence should enumerate prefixes, making $f(i)$ clearly the optimal choice. Total time is $\mathcal{O}(NM)$.
    Note: Watch array data types—keep `char` string arrays and `int` arrays straight!
63. UVA - 11732 - "strcmp()" Anyone? - E2 — Trie
    Trie problems are often tied to tree combinatorics—always start from a local structure and define the exact contribution being counted. Let `s(i)` be the `i`-th character of string `s`, with `s(i-1)` mapping to Trie node `p` and `s(i)` mapping to node `q`. Letting `val[p]` be the number of previously inserted strings sharing the prefix at `p`, node `q`'s contribution to the answer is `val[q]*2 + val[p] - val[q] = val[p] + val[q]`. This consists of two parts: `val[q]*2` for prefixes matching through `s(i)` (two comparisons per character match in the implementation's model), plus `val[p] - val[q]` for prefixes that diverge at `s(i)` (differing characters are only compared once).
64. UVA - 1328 - Period — Finding Minimum String Period Length via KMP
    KMP can find the minimum period length of a string. The theorem is: **when `(i - fail[i]) | i` (where `a | b` means `a` divides `b`), `i - fail[i]` is the minimum period length.** This follows from two lemmas:
    1. Assuming `s[0, ..., i-1]` is periodic (expressible as a concatenation of identical copies of some substring), `i - fail[i]` is the smallest of all such period lengths.
    2. Conversely, by the definition of the `fail` array, if `(i - fail[i]) | i`, then `i - fail[i]` is guaranteed to be a valid period length.
    Both lemmas can be proved visually with diagrams plus induction: the key observation is that the length-`(i - fail[i])` suffix ending at `i` matches the corresponding suffix of the same length ending at `fail[i] - 1`; shifting this equality step by step across the overlap tiles the entire prefix with identical blocks, proving periodicity.
65. UVA - 1449 - Dominating Patterns - E5 — Aho-Corasick Automaton Template
    A template problem—worth learning how to propagate match counts up along failure links in reverse topological order (similar in spirit to bucket sorting in SAM).
    Note: String problems use lots of arrays—double-check that every single **array size** is right, and verify that every single array is **properly initialized**.
##### 2023.5.16.
66. UVA - 11468 - Substring - E1 — Aho-Corasick Automaton + Probability DP
    Given generation probabilities for each character, compute the probability that a generated string contains none of the pattern strings using an Aho-Corasick automaton. Define `f[i][j]` as the probability of taking `j` more steps from node `i` without hitting any pattern. By the law of total probability (weighting each conditional probability by its transition probability), we obtain the recurrence:
    $$f(i,j) = \sum_{k=1}^nf(i+c_k,j-1)\cdot p_{c_k}\cdot [i+c_k\text{ contains no pattern}]_{}$$
    where $i+c_k$ denotes the state reached from node $i$ after appending character $c_k$.
    Since we only care whether a state contains *any* pattern, we can merge `val[]` and `last[]` into a single boolean array `match[]` indicating whether any suffix of the current node is a pattern: set `match[p] = 1` at pattern end nodes in `insert`, and propagate `match[v] |= match[fail[v]]` during failure-link construction to cover all pattern suffixes.
    Note: For struct-heavy problems with many methods, always write `main()` first; otherwise, jumping halfway from `main()` to write the struct makes it easy to forget calls back in `main()`—for instance, I initially forgot `ac.getfail()`, and the sample cases were too small to catch it.
67. UVA - 11019 - Matrix Matcher - E1 — 2D Matching with Aho-Corasick Automaton (Hashing also works; haven't tried yet)
    Insert all rows of the 2D pattern into an Aho-Corasick automaton, then match the text matrix row by row. Let `cnt[r][c]` be the number of pattern rows matched so far with top-left corner at `(r, c)`. If text row `r` completes a match of pattern row `v` ending at column `c`, increment `cnt[r - v][c - y + 1]++`, where `y` is the number of columns in the pattern. Be sure to check `r - v >= 0` to avoid out-of-bounds array access.
68. LibreOJ - 111 - Suffix Sorting — Suffix Array Template
    Learned the radix-sort construction of the Suffix Array (SA)—very clever. Combining prefix doubling with radix sort computes the suffix array in `O(n log n)` time using only 4x memory, much smaller than SAM.
##### 2023.5.17.
Further studied the `height` (LCP) array of Suffix Arrays and wrote detailed notes on `sa`. Keep straight that `sa` maps `rk -> i`, `rk` maps `i -> rk`, and `height` maps `rk -> h`. In actual problems we usually iterate over suffix ranks `rk`; using distinct loop variable names instead of `i` everywhere helps prevent mix-ups.

69. UVA - 11107 - Life Forms - E2 — Longest Common Substring Across `> n/2` Strings
    Since a suffix array handles only a single string, concatenate all strings separated by distinct sentinel characters (`256 + id`, where `id` is the string index, guaranteeing uniqueness) into one combined text `T` of length `N`. Unique sentinels ensure no substring spanning two different strings can falsely match another string (since any substring containing a unique sentinel can never appear twice). Combining this with the `height` array lets us read off common substring lengths across strings (every common substring appears inside the LCP of suffixes from different strings). Because suffixes from the same string also produce common substrings, record each position `i`'s owning string `bel[i]` and remaining length `len[i]` in that string, and track via `flag[i]` whether string `i` appears in the current LCP block; once the count of distinct strings exceeds `n/2`, that LCP length is feasible.
    Thus, to test whether length `L` is feasible, greedily scan maximal contiguous blocks with `height >= L` and count distinct strings appearing in each block (using `flag[i]` stamped with the current block index `bcnt`); whenever `height < L`, end the current block, increment `bcnt++`, and reset the distinct-string counter `tot`. Each `check(M)` takes `O(N)`.
    Binary search on the maximum valid length `L` yields total complexity `O(N log M)`, where `M` is the maximum single-string length.
    Note: The problem asks for substrings appearing in strictly more than half of the strings, i.e., `tot >= n/2 + 1`, where `tot` is the number of distinct input strings containing the substring.
##### 2023.5.20.
Slacked off for two days—wasted a ton of time on our undergraduate innovation project. If I can't tackle hard problems, knocking out some easy ones isn't bad either 🐶

70. UVA - 12206 - Stammering Aliens - E3 — Longest Substring Appearing at Least `m` Times
    Suffix Array: similar to the previous problem—binary search on length `L` and scan `height[]` to check whether any block has at least `m` occurrences. Since the problem asks for the rightmost starting position, remember to track the `max` starting position across valid blocks.
    Note: When counting occurrences of length-`L` substrings via `height[]`, watch out for `height[rk] < L` while `n - sa[rk] >= L` (i.e., the suffix itself has length `>= L`), which matters specifically when `m = 1`.
    There is another Suffix Array method: observe that if the suffix of rank `rk` has a prefix `t` occurring `>= m` times, then `t` must be a common prefix of ranks `rk-m+1, ..., rk`. So the problem reduces to sliding-window range minimum over `height[]` with window size `m - 1` (solvable with a monotonic queue; note the window size is `m - 1` because `height` stores LCPs between adjacent suffixes, so `m = 1` must be special-cased, just as in the binary search method). The maximum over all window minima gives the longest substring length `ans1`, and an RMQ maximum over `sa[rk-m+1, ..., rk]` gives the rightmost position `ans2`.
    Note: If using a `log` table for RMQ, precompute it once (`log[0]=log[1] = 0; for (int i = 0; i < maxn; i++) log[i] = log[i>>1]+1;`); otherwise it is slower than `while(1<<(k+1) <= r-l+1) k++;`.
    Hashing approach: similar to the first SA approach—binary search on `L`, extract the hashes of all length-`L` substrings into `hash[]`, sort indices by hash value (grouping identical hashes together), and check whether any consecutive run has length `>= m`. Choose a prime base for hashing.
    Note: Because `hash` and `rank` collide with names in `std`, you can drop `using namespace std;` and simply qualify `std::sort`, `std::max`, `std::min`, `std::queue`, `std::set`, etc.
```cpp
typedef unsigned long long ULL;

struct StrHash {
    ULL n, H[maxn], xp[maxn], x = 2027;
    StrHash() { xp[0] = 1; for (int i = 1; i < maxn; i++) xp[i] = xp[i-1] * x; }
    void init(char *s) {
        n = strlen(s); H[n] = 0;
        for (int i = n-1; i >= 0; i--) H[i] = H[i+1] * x + s[i];
    }
    ULL hash(int l, int r) { return H[l] - H[r+1] * xp[r-l+1]; }
}shash;

```

##### 2023.5.21.

71. UVA - 11475 - Extend to Palindrome — Manacher Template
    To make the original string a palindrome with the fewest appended characters, greedily reuse the longest palindromic suffix—find the longest suffix that is already a palindrome, then append the reverse of the preceding prefix to the end.

Re-studied SAM: thinking in terms of equivalence classes makes the mechanics very clear, though I still haven't figured out how to prove the linear time complexity of the second `while` loop during construction.
##### 2023.5.22.
72. SPOJ - BEADS - Glass Beads — SAM Template, Lexicographically Smallest Length-`L` Substring
    Cyclic shifts of `S` correspond to length-`L` substrings of `T = S + S`. Inserting `T = S + S` into a SAM ensures every length-`L` path on the DAG is a cyclic shift of `S`. Greedily follow the lexicographically smallest outgoing edge `L` times to trace the smallest substring `ans`; **the final state `p`'s `len[p]` equals the rightmost end position (in the first valid prefix) having `ans` as a suffix**, so `len[p] - n + 1` gives the optimal rotation starting position.
    Note added 5.23.: The bolded claim above is actually nontrivial—it relies on `T = S + S` and the periodicity of overlapping occurrences of `ans`.
    To prove the bolded claim, it suffices to show that `T[1, ..., len(p)]` has `ans` as a suffix—equivalently, that `T[1, ..., len(p)]` and `ans` have the exact same `endpos` set.
    If `ans` occurs only once in `T`, this is immediate because `endpos(ans)` is a singleton containing the end of `ans`. Suppose `ans` occurs multiple times (say twice) at positions `ans1` and `ans2` from left to right. Then `ans1` and `ans2` must overlap (unless `S = ans`, in which case the conclusion holds trivially), because `|ans| = L` while `|T| = 2L`. The offset `ans2 - ans1` is a period string `b` of `ans` (by the same argument as KMP's minimum period). Moreover, because `T = S + S`, `ans1` overlaps the second copy of `S` in some non-empty part `a`, and we claim `a` is a suffix of `b`: otherwise, by periodicity, another occurrence of `ans` would exist to the left of `ans1`, contradicting that `ans1` is the leftmost occurrence. Finally, that overlap `a` with the second copy of `S` is exactly the prefix of the first copy of `S` before `ans1`, so `a + ans1` occurs the exact same number of times as `ans`; since `a + ans1` is a prefix of `T`, it must be `T[1, ..., len(p)]`.
    **QED**
    ![72. SPOJ - BEADS - Glass Beads](/figures/coding/algorithm/2023review/72.SPOJ-BEADS-Glass_Beads.jpg)
    This problem also has a **Suffix Array** solution: build the SA on `T = S + S`, scan suffixes in lexicographical order until finding the first suffix with length `>= L`, and then use the `height` array to scan tied suffixes with LCP `>= L` and pick the smallest starting position.
73. SPOJ - SUBST1 - New Distinct Substrings — Counting Distinct Substrings
    There are two approaches. The first is DP on the SAM DAG: let `f(u)` be the number of paths starting at state `u`, so $f(u) = 1+\sum_{(u,v)}f(v)_{}$ (where $(u,v)$ ranges over directed edges from $u$); then $f(0)-1$ is the answer, counting all non-empty paths from the root.
    The second uses subtraction via the SA `height` array: since all suffixes start at distinct left endpoints, any duplicate substring is counted in some `height` entry (each `height` counts `height` substrings with fixed left endpoint and increasing right endpoints). Subtracting the sum of all `height` values from `L*(L+1)/2` gives the exact number of distinct substrings.
##### 2023.5.23.
> Summarized the SAM algorithm template and revisited the time complexity proof, though I still can't prove it cleanly from scratch. Our undergraduate innovation project is finally over!
##### 2023.5.24.
> Rewrote Problem 72 using the Suffix Array approach.
74. 14th Lanqiao Cup National Mock Contest A - Matchstick Number — Greedy
    Each digit consumes a given number of matchsticks, and given a fixed matchstick budget we want the largest possible number. Simply note that more digits always win, and for equal length larger digits should come first—pure greedy.
##### 2023.5.25.
75. 14th Lanqiao Cup National Mock Contest B - Matchstick Number — Simulation
    Simulate the angles between clock hands on a 12-hour clock. Simply enumerate every valid second `h:m:s`, compute the hour-hand angle `x = 30h + m/2 + s/120`, minute-hand angle `y = 6m + s/10`, and second-hand angle `z = 6s`, then take `A = min(|x-y|, 360-|x-y|)` and `B = min(|y-z|, 360-|y-z|)`. Be careful that the angle between two hands must be `< 180` degrees, so check both directions and take the smaller angle. Answer: `4 48 0`.
76. 14th Lanqiao Cup National Mock Contest C - Greatest Common Divisor - E4 — Range GCD via RMQ
    Each operation replaces one of two adjacent elements with their `gcd`; find the minimum operations to make every element of `A` equal to `1`. If `A` already contains `1`s, greedily spread them. Otherwise, find the shortest subarray whose `gcd` is `1`; if its length is `L`, the answer is `n + L - 2`.
    Note: RMQ has plenty of small details—below is my RMQ template highlighting three key points.
```cpp
template <const int maxn>
struct RMQ {
    int f[maxn][17], n, *A, log[maxn];  // (1<<16) <= n && (1<<17) > n
    void init(int n, int *A) {
        this->n = n, this->A = A;
        log[0] = log[1] = 0;
        for (int i = 2; i <= n; i++) log[i] = log[i>>1] + 1;  // 初始化数组枚举的长度是<=n
    }
    void build() {
        for (int i = 0; i < n; i++) f[i][0] = A[i];
        for (int j = 1; (1<<j) <= n; j++)
            for (int i = 0; i + (1<<j) - 1 < n; i++)
                f[i][j] = gcd(f[i][j-1], f[i+(1<<(j-1))][j-1]);  // 构建f数组第三项i加长度后不用减1
    }
    int query(int l, int r) {
        int k = log[r-l+1];
        return gcd(f[l][k], f[r-(1<<k)+1][k]);
    }
};
```
77. 14th Lanqiao Cup National Mock Contest
    - D - Business Trip - E1 — Dijkstra
        Shortest-path template problem. Reminder: double the edge array size for undirected graphs—best to multiply by 2 right in `maxm`.
    - E - Cards - E1 — Binary Search on the Answer
        Binary search template problem; one trap: `m` needs `long long`.
    - F - Maze - E6 — BFS
        Very simple problem, except I missed that a single cell can have multiple portals—use `vector`, and use plain arrays rather than `map` or it will TLE.
###### 2023.5.26.
78. 14th Lanqiao Cup National Mock Contest - H - E5 — Two Pointers
    Looks simple, but sloppy casework easily causes bugs. Let `l[r]` be the **maximum length** of a contiguous subarray `[r-l[r]+1, r]` ending at `r` whose elements are all divisible by `g` (with `l[r] = 0` if `g` does not divide `a[r]`). The motivation is to fix the right endpoint `r` and analyze which element we modify: since we can directly set the modified element to `g`, we only need the entire subarray to have factor `g`. Fixing `r`, split on which element is modified:
    1. Modify `a[r]`: then `ans += l[r-1]` (whether or not `a[r]` originally has factor `g`, all `l[r-1]` subarrays ending at `r` extending across the valid run to its left become valid).
    2. If `a[r]` already has factor `g`, we can instead modify `a[r-l[r-1]-1]` to `g` (the first element to the left without factor `g`), and also chain onto any valid run immediately left of it: whenever `r - l[r-1] - 1 >= 1`, add `ans += 1 + L[r-l[r-1]-2]`.
##### 2023.5.27.
79. 14th Lanqiao Cup National Mock Contest - G - E? — Road Construction
    Only passed 60% of test cases. My DP formulation felt a bit awkward: let `f(i, j, k)` be the shortest distance to cover `A[1...i]` and `B[1...j]` ending on side `k` (`k = 0` on `A`, `k = 1` on `B`). Since we start from `0`, sort `A` and `B` in descending order so the final answer is `min{f(n,m,0)+A[n], f(n,m,1)+B[m]}`, with transition:
    $$
    \begin{aligned}
    f(i,j,0) =&\ \min_{1\leqslant k < i} f(k, j, 1) + dis(k+1,j) + A_{k+1}-A_i\\
    =&\ -A[i] + \min_{1\leqslant k < i} f(k,j,1) + dis(k+1,j) + A_{k+1}\\
    =&\ -A[i] + amn(i,j)
    \end{aligned}
    $$
    Here `amn` caches the inner `min` because its summand does not depend on `i`: once `f(i, j, k)` is computed, update `amn(i+1,j) = min{amn(i+1,j), f(i,j,1) + dis(i+1,j) + A[i+1]}` (and symmetrically for `B` and `bmn`).
    Another key point in this DP is iteration order: iterating by increasing `i + j` sweeps diagonally across the table.
    Initialization only requires boundary values `f[1][j], f[i][1], amn[1][j], bmn[i][1]`. Still unclear why some large test cases failed.
80. 14th Lanqiao Cup National Mock Contest - I - E1 — Knapsack and Magic
    Standard 0-1 knapsack plus a one-time magic spell that increases an item's weight by `K` while doubling its value. Simply add a boolean dimension tracking whether magic has been used: `f[i][j][k]` is the max value using the first `i` items, capacity `j`, and `k in {0, 1}` uses of magic. The transition mirrors 0-1 knapsack:
    $$
    \begin{aligned}
    f(i,j,0) =&\ \begin{cases}
    f(i-1,j,0),\quad j < w_i,
    \max\{f(i-1,j,0),f(i-1,j-w_i,0)+v_i\},\quad j \geqslant w_i.
    \end{cases}\\
    f(i,j,1) =&\ \begin{cases}
    f(i,j,0),\quad j < w_i,\\
    \max\{f(i,j,0), f(i-1,j-w_i,1)+v_i\},\quad w_i\leqslant j < w_i + K,\\
    \max\{f(i,j,0), f(i-1,j-w_i,1)+v_i, f(i-1,j-w_i-K,0) + 2v_i\},\quad w_i+k\leqslant j.
    \end{cases}
    \end{aligned}
    $$
90. SPOJ - LCS - Longest Common Substring - E2 — Longest Common Substring
    This can also be solved with SA just like Problem 69 in `O(L log L)`.
    With SAM, build the SAM on the first string, then feed each character `c` of the second string: if `next[p][c]` exists, transition `p = next[p][c]` and increment `l++`; otherwise follow suffix links `p = link[p]` and set `l = len[p]` (since every string in state `p` contains a suffix of length `len[p]`, `len[p]` is guaranteed to match a suffix of the current prefix—similar to Aho-Corasick, except matching the longest suffix rather than full patterns, with `l` tracking the current longest matched suffix length). We can prove the total number of `p = link[p]` jumps is at most `O(|B|)`:
    The current SAM state `p` always represents a matched suffix of length `l`. Since `l` can be incremented at most `|B|` times and every jump `p = link[p]` strictly decreases `l` by at least `1`, the total number of jumps is `<= |B|` (analogous to why the first `while` loop in SAM construction runs at most `n` times).
91. HDU - 4622 - Reincarnation - E2 — Counting Distinct Substrings
    Using `len[cur] - len[link[cur]]` at the newly inserted SAM state gives the increment in distinct substrings when extending `s[1,...,r-1]` to `s[1,...,r]`, so prefix sums immediately give the distinct substring count of `s[1,...,r]`. Resetting and rebuilding the SAM from each starting index `l = 1, 2, ...` yields the distinct substring count for every substring `s[l,...,r]`.
##### 2023.5.28.
Finally finished the Differential Geometry exam—took a short breather.
##### 2023.5.29.
92. SPOJ - NSUBSTR - Substrings - E2 — Occurrence Count of Substrings by Length (SAM Suffix Link Tree DFS)
    Each `endpos` state `p` in a SAM covers substring lengths `(len[link[p]], len[p]]`, and `|endpos[p]|` is the exact occurrence count of every substring in `p`'s equivalence class. Compute `endpos` sizes either by DFS on the suffix link tree or by sorting states by `len` in descending order (initializing `endpos[cur] = 1` at prefix states during insertion). Let `f[l]` be the maximum occurrence count among substrings of length `l`; every state `p` updates `f[len[link[p]]+1, ..., len[p]] = max(..., endpos[p])`. Because longer substrings always contain shorter substrings, we only need to update `f[len[p]]` and propagate backwards via `f[i] = max(f[i], f[i+1])`.
    Below is radix/bucket sort by `len`, where `la[i]` is the state ID with the `i`-th smallest `len[]`.
```cpp
int c[maxn], la[maxn];  // 与SA基数排序相同，c[]为桶，la为len array，从rk值对应到id
void toposort() {
    resetn(c, 0, sz);
    for (int i = 0; i < sz; i++) c[len[i]]++;
    for (int i = 1; i < sz; i++) c[i] += c[i-1];  // 由于len[i]的值域范围一定小于sz，所以可以将sz作为桶大小
    for (int i = sz-1; i >= 0; i--) la[--c[len[i]]] = i;  // sz为桶大小
```
##### 2023.5.30.
93. HDU - 4436 - str2int - E3 — Generalized SAM Template (DAG Only)
    This problem processes multiple strings at once. There are two ways to handle multiple strings with SAM: either append unique delimiters as in SA, or use a Generalized SAM inserting all strings into a single SAM. The implementation is simple: reset `last = 0` before inserting each new string, and when inserting character `c`, check if `next[p][c]` already exists—if so, move `last` directly when `len[p] + 1 == len[np]`, otherwise split `np` just like creating `nq` to separate suffixes of length `<= len[p] + 1` (identical to standard SAM splitting except we don't set `link[cur] = nq`). Factoring out a `split` helper cleanly adapts `insert(char c)`:
```cpp
int split(int c, int p, int q, int cur = -1) {
    int nq = new_node();
    copy(next[nq], next[q]);
    link[nq] = link[q]; len[nq] = len[p] + 1; link[q] = nq;
    if (cur != -1) link[cur] = nq;
    while (p != -1 && next[p][c] == q) next[p][c] = nq, p = link[p];
    return nq;
}
void insert(char c) {
    c = id(c); int p = last, np = next[p][c];
    if (np) {
        if (len[p]+1 == len[np]) last = np;
        else last = split(c, p, np);
        return;
    }
    int cur = new_node();
    len[last = cur] = len[p] + 1;
    while (p != -1 && !next[p][c]) next[p][c] = cur, p = link[p];
    if (p == -1) { link[cur] = 0; return; }
    int q = next[p][c];
    if (len[p] + 1 == len[q]) { link[cur] = q; return; }
    split(c, p, q, cur);
}
```
##### 2023.5.31.
94. HDU - 6704 - K-th occurrence — Suffix Link Tree Binary Lifting + Segment Tree Merging for `endpos` Sets
    Find the `K`-th occurrence of substring `T[l, ..., r]` in text `T`. First, locate the SAM state of `T[l, ..., r]` via binary lifting on the suffix link tree: record the SAM state `pos[r]` for each prefix `T[0, ..., r]`, then binary-lift from `pos[r]` to the shallowest ancestor `u` satisfying `len[u] >= r - l + 1`. Next, we need the `K`-th smallest element in `u`'s `endpos` set. Maintain `endpos` sets via segment tree merging instead of rebuilding each tree from scratch (similar to dynamic segment trees, except we should allocate nodes from a static pool array rather than `new`: since merged trees share child nodes across parents, overwriting pointers during merges would otherwise leak memory because it's unclear which nodes can be safely deleted). The time complexity analysis is given in [String Algorithms - SAM - Maintaining endpos Sets](/posts/12920-en/). The time complexity is $\mathcal{O}(n\log n)$ with a relatively large constant factor, and memory needs $2n\log 2n$ nodes. There is also a Suffix Array solution—see tomorrow's notes.
95. Luogu - P3834 - Persistent Segment Tree 2 - E5
    Persistent segment tree template problem—essentially building a dynamic value segment tree per prefix position. Details are documented in my segment tree notes.
##### 2023.6.1.
94. HDU - 6704 - K-th occurrence — Suffix Array RMQ + Binary Search + Persistent Segment Tree
    Here is an alternative approach for finding the `K`-th occurrence of `T[l, ..., r]`. With all suffixes sorted, `T[l, ..., r]` is a prefix of suffix `l`. Starting from `rank[l]`, binary search upward for the smallest `L <= rank[l]` whose `height` values on `(L, rank[l]]` are all `>= len` (using RMQ on `height` as the `check`), and downward for the largest `R >= rank[l]` whose `height` values on `[rank[l], R)` are all `>= len`. This gives the exact rank interval `[L, ..., R]` of suffixes starting with `T[l, ..., r]`. Finally, to find the `K`-th smallest starting index, build a persistent value segment tree over `sa[]` (documented in [Persistent Segment Tree Notes](/posts/48555-en/)) and query the `K`-th smallest value in the difference between `root[R]` and `root[L-1]`.
    SA has much better constants (`1.8s, 33.2 MB`) than SAM (`2.3s, 104.1 MB`) with comparable code length—as long as your fundamentals are solid, you just implement each component and wire them together.
##### 2023.6.3.
Review Plan 2:
 - [x] Basic Combinatorics
 - [ ] Recurrence Relations
 - [x] 2D Computational Geometry Fundamentals
 - [ ] Common 2D Geometry Algorithms
 - [x] Convex Hull
95. UVA - 11538 - Chess Queen
    Count the number of attacking placements of 2 differently colored queens on an `n * m` chessboard. Basic counting: separately count horizontal, vertical, and both diagonal conflicts, then sum them up.
##### 2023.6.4.
96. UVA - 11401 - Triangle Counting
    Count distinct triangles formed by choosing three distinct side lengths from `1, ..., n`.
    1. Fix the longest side `x`. By the triangle inequality `y + z > x`, we have `x - y < z < x`, so for `y = 1, 2, ..., x-1`, the number of choices for `z` is `0, 1, ..., x-2`.
    2. We also require `y != z` and must avoid double-counting unordered pairs (the above counts each triangle twice, so divide by `2` at the end). Excluding `y = z` removes cases where `x/2 < z < x`, whose count corresponds to $[\frac{x+1}{2}]$ (subtracted before halving).
##### 2023.6.5.
97. UVA - 11806 - Cheerleaders
    Count the ways to place `k` stones on an `m * n` grid such that each of the four outer borders contains at least one stone. The standard trick is **converting "at least one" into "all placements minus placements missing at least one border"**: let $S$ be the unrestricted set of placements, and let $A$, $B$, $C$, and $D$ denote placements with no stones on row `1`, row `m`, column `1`, and column `n`, respectively. Then the valid count is $|S| - |A\cap B \cap C\cap D|$ (evaluated via inclusion-exclusion over the four forbidden properties).
    A clean way to implement inclusion-exclusion: since inclusion-exclusion chooses a subset of properties and determines the sign from the subset size, with $2^n - 1$ non-empty subsets for $n$ properties, enumerate a bitmask from $0\sim 2^k-1$ where bit $i$ being `1` indicates selecting property $i$, and use the popcount of the mask to determine the sign.
##### 2023.6.6.
98. UVA - 11178 - Morley's Theorem
    Computational geometry problem: just implement vector angle `angle(u, v)`, counterclockwise vector rotation `rotate(u, rad)`, and line intersection `line_intersection(A, u, B, v)`.
99. UVA - 1342 - That Nice Euler Circuit - E2 — Euler's Formula for Planar Graphs
    In a 2D planar graph, the numbers of vertices `V`, edges `E`, and faces `F` satisfy Euler's formula: $V+F=2+E$. The proof is super neat—it uses the dual graph and builds a dual spanning tree on it (documented in my geometry notes). By Euler's formula, $F = 2+E-V$. So we collect all vertices (including all segment intersection points, deduplicated), then compute the number of edges from the vertices (each vertex lying strictly inside a segment splits that segment into one additional edge). Thus we only need `segment_proper_intersection(A1,A2,B1,B2)` to test whether segments `A1A2` and `B1B2` properly intersect (at an interior point), and `on_segment(P,A,B)` to check whether `P` lies strictly on segment `AB`.
##### 2023.6.8.
100. UVA - 11796 - Dog Distance — Relative Motion Distance Calculation
    Find the minimum and maximum distance between two dogs moving along polylines. On any single linear segment pair, the relative displacement between two particles moving at constant velocity is itself a straight line segment. So fix point `A` and move `B` by their relative velocity, reducing the minimum distance to the shortest distance from point `A` to `B`'s relative trajectory segment; the maximum distance is always attained at an endpoint. Advance event by event whenever either point reaches a polyline vertex, giving total complexity $\mathcal{O}(|A|+|B|)$.
    Only requires `distance2line(P,A,B)` (distance from point `P` to line `AB`) and `distance2segment(P,A,B)` (distance from point `P` to segment `AB`).
101. UVA - 10652 - Board Wrapping — Convex Hull Template
    Compute the four corners of each rectangle, build their convex hull, and compute the polygon area enclosed by the hull. Requires `convex_hull(P,n,hull)` to compute the convex hull `hull` of `n` points `P`, plus signed polygon area via triangulation (positive for counterclockwise orientation).
##### 2023.6.10.
Finished the 2023 Lanqiao Cup National Finals today! Felt pretty decent—out of 10 problems, I fully solved 6, including a tree DP (maintaining the top 3 weight sums at depths 1 and 2 for each node using a `Max` struct wrapping a `Node` struct storing `id` and weight `w`, updating the answer across 4 cases) and a SAM template problem (counting distinct substrings occurring `1, ..., L` times where `L` is the string length: compute `endpos` sizes for all states and accumulate `ans[endpos[p]] += len[p] - len[link[p]]` using the fact that state `p` represents `len[p] - len[link[p]]` substrings). The first two fill-in-the-blank problems felt quite tough, though I had ideas for both (one DP, one fast exponentiation simulated with `bitset`). I scraped partial points on the second-to-last problem with brute force—it looked like centroid decomposition, which I should review.
One regret is missing an easy problem: given two arrays `A` and `B` of lengths `n` and `m` (`n, m <= 1e5`), let `C = {A[i] + B[j] : i, j}` and find the `K`-th largest value in `C`.
##### 2023.6.12.
102. UVA - 11168 - Airport — Convex Hull + Point-to-Line Distance
    Another convex hull template problem. The optimal line must lie along an edge of the convex hull. For a line `Ax + By + C = 0`, the distance from point $(x,y)$ to the line is $\frac{|Ax+By+C|}{\sqrt{A^2+B^2}}$. Since all points lie on the same side of any hull edge, `Ax + By + C` has the same sign for every point—so simply precompute $\sum x, \sum y$ to evaluate the average distance across all points in `O(1)` per hull edge, and take the minimum.
    Note: Convex hull requires at least 2 points, so special-case `n = 1` and output `0.000` (formatted to 3 decimal places).
