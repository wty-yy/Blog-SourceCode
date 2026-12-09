---
title: Simulated Annealing
hide: true
lang: en
math: true
category:
 - coding
 - algorithm
tags:
  - Simulated Annealing
abbrlink: 21151-en
date: 2021-09-01 12:15:43
index_img:
banner_img:
---

## Introduction

As is well known, simulated annealing is notoriously heuristic and used to solve problems with an enormous (or infinite) solution space. For certain NP problems under small constraints, simulated annealing can be used to find an optimal solution (e.g., the TSP problem).

## Implementation

- If the new state yields a better solution, update the answer; otherwise, accept the new state with a certain probability.

### State Transition

Suppose we want to find the **minimum** value over all states.

Let $T$ be the current temperature, $E_1$ be the new state, and $E_0$ be the current state. Then the state transition probability is:
$$
P(E_1-E_0)=\begin{cases}
1 & E_1 < E_0\\
e^{\frac{-(E_1-E_0)}{T}} & E_1 \geqslant E_0
\end{cases}
$$

Notice that if $E_1 < E_0$ and we plug it directly into the second expression, the resulting probability value is guaranteed to be greater than 1, making the transition a certain event. Therefore, there is no need for a separate case distinction in the code.

### Annealing

Set an initial temperature $T_0$, a terminal temperature $T_k$, and a cooling factor $d$.

Personally, I usually set `T0=1e5, Tk=1e-5, d=0.99996 ~ 0.999`.

Core code:

```cpp
void anneal() {
	for (double T = 1e5; T >= 1e-5; T *= 0.9996) {
		//随机一个新状态
		//计算出新状态值 nw，原状态值 state
		if (exp(-(double)(nw-sum)/T) >= (double)rand()/RAND_MAX) {
			//转移至新状态
		} else {
			//返回原状态
		}
        ans = min(ans, state);
	}
}
```

Below is the classic illustration of simulated annealing:

![simulated-annealing](https://oi-wiki.org/misc/images/simulated-annealing.gif)

Source: [Wiki - Simulated annealing](https://en.wikipedia.org/wiki/Simulated_annealing).

### Time-Limit Guard

If a single annealing run fails to find the optimal solution, you can run several additional rounds on top of it and use the `clock()` function to guard against exceeding the time limit.

```c++
int st = clock();
do anneal(); while ((double)(clock()-st) / CLOCKS_PER_SEC < MAX_TIME);
//注：其中MAX_TIME接近题目时限，以秒为单位。
//在anneal()函数中也要加入
if ((double)(clock()-st) / CLOCKS_PER_SEC >= MAX_TIME) return;
//避免一次退火操作超时
```

## Practice Problems

1. [CF1556H - DIY Tree](/posts/23754-en/#h-diy-tree)
