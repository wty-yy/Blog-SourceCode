---
title: ARC159 - AtCoder Regular Contest 159
hide: true
lang: en
math: true
category:
  - coding
  - atcoder
tags:
  - Constructive Algorithms
abbrlink: 35891-en
date: 2023-04-11 20:27:00
index_img:
banner_img:
---

## [C. Permutation Addition](https://atcoder.jp/contests/arc159/tasks/arc159_c)

### Problem Statement

Given a positive integer sequence $A = \{a_1,\cdots,a_N\}$ of length $N$, define one operation as follows:

- Choose a permutation $P = \{p_1,\cdots,p_N\}$ of $\{1,\cdots,N\}$, and update $A\gets \{a_1+p_1,\cdots,a_n+p_n\}$.

Determine whether it is possible to make all elements in $A$ equal using at most $10^4$ such operations.

Constraints: $2\leqslant N\leqslant 50, 1\leqslant a_i\leqslant 50$.

### Approach

#### Flawed Idea: Binary Search on the Final Value

Initially, I considered binary searching for the common value $a^*$ in the final sequence $A$, and then checking whether the new sequence $b_i = |a_i - a^*|$ could be obtained by summing permutations. However, constructing the permutations this way is very difficult and cannot be implemented.

#### Editorial's Direct Construction

Consider the properties satisfied by the final state directly. Let $S = \sum_{i=1}^Na_i$ be the sum of all elements initially in $A$. Since adding a permutation increases the total sum by $\frac{N(N+1)}{2}$ each time, the final sum must be one of the following:
$$
S,\ S + \frac{N(N+1)}{2},\ S + \frac{N(N+1)}{2}\cdot 2,\cdots
$$
Since the final state can be expressed as the sum of $N$ equal elements, let this element be $a^*$. Then $\exists m$ such that $N |(S + \frac{N(N+1)}{2})\cdot m$. It is easy to see that the left-hand condition is equivalent to $N | S$ or $N |( S + \frac{N(N+1)}{2})$ (because when $m\geqslant 2$, a term divisible by $N(N+1)$ can be canceled from the added part on the right).

Thus, a necessary condition for a solution to exist is $N | S$ or $N | (S+ \frac{N(N+1)}{2})$.

Now let us consider how to construct an answer, thereby showing that the above condition is both necessary and sufficient. Consider a very simple transformation on the sequence:
$$
\begin{gathered}
P_1 = \{2,1,3,4\cdots,N\},\\
P_2 = \{N, N-1, N-2, N-3, \cdots,1\}
\end{gathered}
$$
Adding $P_1$ and $P_2$ to $A$ yields:
$$
\{a_1+N+2, a_2+N, a_3+N+1,a_4+N+1,\cdots,a_N+N+1\}
$$
Considering the change relative to the original sequence and centering around $N+1$, we have $N+1 + \{1, -1, 0, 0,\cdots, 0\}$.
Therefore, using these two permutations, we can effectively perform $a_1\gets a_1 + 1$ and $a_2\gets a_2 -1$.

Next, consider the final element $a^*$. If we only look at the relative differences each time, the total sum of the sequence effectively does not change. If $N | S$, then $a^* = \text{mean}(A) = S / N = \frac{1}{N}\sum_{i=1}^Na_i$; if $N | (S + \frac{N(N+1)}{2})$, we can first apply $P = \{1,2,\cdots,N\}$ to $A$ to reduce it to the first case.

We only need to repeatedly add $+1$ to elements smaller than $a^*$ and $-1$ to elements larger than $a^*$. Suppose there do not simultaneously exist an element larger than $a^*$ and an element smaller than $a^*$; that would contradict $a^*$ being the mean of $A$. Hence, there must exist a way to pick two elements each time for the $+1$ and $-1$ operations until every element in $A$ becomes $a^*$.

In terms of implementation, first check whether an extra permutation needs to be applied, then compute $a^*$ and separately store the $a_i$ that are greater than and less than $a^*$. Finally, repeatedly pick one element from the greater-than set and one from the less-than set, and output the corresponding pair of permutations.

{% spoiler Show/Hide Code %}
```cpp
/*
* File    : C.cpp
* Time    : 2023/04/11 19:33:28
* Author  : wty-yy
* Version : 1.0
* Blog    : https://wty-yy.space/
* Desc    : https://atcoder.jp/contests/arc159/tasks/arc159_c
*/
#include <iostream>
#include <algorithm>
#include <cstring>
#include <cassert>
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

signed main() {
    cin.tie(0);
    ios::sync_with_stdio(0);
    int n, sum = 0;
    cin >> n;
    vi a(n);
    for (int i = 0; i < n; i++) {
        cin >> a[i];
        sum += a[i];
    }
    if (sum % n != 0 && (sum + n*(n+1) / 2) % n != 0) {
        cout << "No" << '\n';
        return 0;
    }
    cout << "Yes" << '\n';
    function<void(int, int)> show_permutation = [&](int lower, int upper) {
        for (int i = 1, cnt = 1; i <= n; i++) {
            if (i == lower) cout << n << ' ';
            else if (i == upper) cout << n-1 << ' ';
            else cout << cnt++ << ' ';
        }
        cout << '\n';
        for (int i = 1, cnt = n; i <= n; i++) {
            if (i == lower) cout << 2 << ' ';
            else if (i == upper) cout << 1 << ' ';
            else cout << cnt-- << ' ';
        }
        cout << '\n';
    };
    int mid = (sum % n == 0 ? sum / n : (sum + n*(n+1)/2) / n);
    int total = (sum % n != 0 ? 1 : 0);
    vi lower, upper;
    for (int i = 0; i < n; i++) {
        if (sum % n != 0) a[i] += i + 1;
        total += abs(a[i] - mid);
        if (a[i] < mid) lower.pb(i);
        else if (a[i] > mid) upper.pb(i);
    }
    cout << total << '\n';
    if (sum % n != 0) {
        for (int i = 1; i <= n; i++) cout << i << ' ';
        cout << '\n';
    }
    while (lower.size()) {
        show_permutation(lower.back()+1, upper.back()+1);
        if (++a[lower.back()] == mid) lower.pop_back();
        if (--a[upper.back()] == mid) upper.pop_back();
    }
    assert(upper.size() == 0);
    return 0;
}
```
{% endspoiler%}
