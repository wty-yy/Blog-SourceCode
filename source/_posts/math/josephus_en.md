---
title: The Josephus Problem
hide: true
lang: en
math: true
category:
  - Math
abbrlink: 7922-en
date: 2021-09-01 18:33:55
index_img:
banner_img:
tags:
 - Number Theory
---

## Problem Description

> $n$ people numbered $1, \cdots, n$ stand in a circle counterclockwise. Starting from person $1$, we count $k$ people from the current person and eliminate the $k$-th person. What is the number of the last remaining person?

This problem was posed by Titus Flavius Josephus in the 1st century AD, who originally solved the case $n=41, k=2$ (maybe `(oﾟvﾟ)ノ`, though he was still seriously sharp!).

## Linear-Time Algorithm

Let $f(n, k)$ denote the solution to the Josephus problem of size $n, k$ (note: here people are 0-indexed, so we add 1 to the final result). This gives the following recurrence:
$$
f(n, k) = (f(n-1, k) + k) \bmod n
$$
This recurrence is straightforward: counting $k$ people starting from $0$, person $k-1$ is eliminated, so person $k$ becomes the starting point of the remaining $(n-1)$-person game. Relatively speaking, they begin at index $0$ in the $(n-1)$-person subproblem, so shifting the solution of the $(n-1)$-person subproblem by $k$ positions gives the answer for the $n$-person game.

```c++
//递归版
int rec(int n, int k) {
	if (n == 1) return 0;
	return (rec(n-1, k) + k) % n;
}
//循环版
int josephus(int n, int k) {
	int res = 0;
	for (int i = 1; i <= n; i++) res = (res + k) % i;
	return res + 1;
}
```

## Optimization

When $k$ is relatively small and $n$ is large, the linear-time algorithm falls short.

Looking at the recurrence $f(n, k)=(f(n-1, k)+k)\bmod n$, we can see that when $n$ is very large, the $\bmod n$ operation has no effect. This suggests we can add multiples of $k$ directly in a single step, as long as $\bmod n$ does not wrap around.

Consider stepping forward: let $F=f(n,k)$, and let $x$ be the maximum number of times we can directly add $k$ from the current state $f(n,k)$ without wrapping around. Then:
$$
\begin{aligned}
f(n+x, k)&=f(n, k) + xk < n+x\\
\Rightarrow F+xk &< n + x\\
x &< \left\lfloor \frac{n-F}{k-1} \right\rfloor\\
x &\leqslant \left\lfloor \frac{n-F-1}{k-1} \right\rfloor
\end{aligned}
$$
It can be shown that this approach runs in $O(k\log n)$ time; see the proof at [OI-Wiki: Josephus Problem — Logarithmic Algorithm](https://oi-wiki.org/misc/josephus/#_5).

```c++
int josephus(int n, int k) {
	if (k == 1) return n;
	int sz = 1, pos = (k-1) % sz;
	while (sz < n) {
		if (pos + k >= sz + 1) { //线性算法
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
```
Looking closely, the time complexity of this implementation is actually $O(\min(n, k\log n))$, because the `if` branch inside the `while` loop handles the case where $k$ is small.

## Practice

1. [2018-2019 ACM-ICPC, Asia Shenyang Regional Contest K - Let the Flames Begin](/posts/12560-en/)
