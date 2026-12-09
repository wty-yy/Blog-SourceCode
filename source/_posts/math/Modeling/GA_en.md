---
title: Genetic Algorithm Fundamentals and Implementation
hide: true
lang: en
math: true
category:
  - Mathematical Modeling
tags:
  - Randomized Algorithms
abbrlink: 25104-en
date: 2022-01-26 22:14:26
index_img:
banner_img:
---

The Genetic Algorithm (GA) is an optimization method inspired by biological evolution in nature. By simulating how the genes of a population evolve over generations under Darwin's theory of natural selection ("survival of the fittest"), the population iteratively improves toward better solutions.

That is the core idea. The algorithm is used to solve optimization problems and generally performs reasonably well. Below, we walk through the underlying concepts and concrete implementation details.

### Variable Declarations

Without loss of generality (WLOG), we formulate the problem as **maximizing** a multivariable objective function.

(Note: I came up with the English terms myself, so they may not all match formal conventions~)

**Gene / Genome**: Represented by one (or more) binary strings, where each bit encodes part of the information carried by the individual. The number of genes can be determined by the number of independent variables in the problem, denoted $x_i$.

P.S. In practical problems, multiple independent variables may determine a dependent variable subject to multiple constraints. Here we establish an isomorphism between each independent variable and a gene. Assuming there are $n$ independent variables in the problem, all of the variables below can be viewed as $n$-dimensional vectors.

**Length of Gene**: The number of bits in each binary string, denoted $L$.

**Population**: A **multiset** (collection allowing duplicates) of genes, denoted $P$.

**Population Size**: Denoted $N = |P|$.

**Gene Space**: The space consisting of all possible genes, denoted $S$. It is easy to see that if the gene dimension is $1$ and $S$ consists of all binary strings of length $L$, then $S = \{0, 1, 2, \cdots, 2^{L}-1\}$.

**Issue Space (Problem Space)**: The space consisting of all independent-variable vectors in the actual problem, denoted $S_I$.

**Issue Function (Objective Function)**: The function whose maximum optimal solution we aim to find, denoted $G:S_I\rightarrow \mathbb R$ (the codomain does not strictly have to be the real numbers; any ordered set works).

**Transition Function for Gene (Decoding Function)**: Maps a gene to its corresponding independent-variable vector in the actual problem (this is a bijection), denoted $f:S\rightarrow S_I$.

**Adaptation Function (Fitness Function)**: Evaluates how well a gene adapts to the environment, $F:S_I\rightarrow \mathbb R_{ > 0}$. Note that $F(f(x))$ must always be a non-negative real number.

### Choosing the Fitness Function

There are generally three ways to define $F(f(x))$:

#### Direct Method

$$
F(f(x)) = G(f(x))
$$

This requires $G(f(x)) \subset \mathbb R_{ > 0}$.

#### Bounded Construction Method

$$
F(f(x)) = \begin{cases}
G(f(x)),& f(x) < c;\\
0,&\text{otherwise}.
\end{cases}
$$

Imposes an upper bound $c$ on the variable.

#### Reciprocal Method

$$
F(f(x)) = \frac{1}{c - G(f(x))}\quad \text{and}\quad c-G(f(x)) > 0
$$

From the shape of the reciprocal function, this formulation helps larger values converge faster.

### Natural Selection (Selection)

Gene filtering: In each generation, genes undergo selection based on their fitness values. Higher fitness means a higher probability of being selected and advancing to the next generation. Thus, we can define the selection probability as:

$$
P(x_i) = \frac{F(f(x_i))}{\sum_{i=1}^NF(f(x_i))}
$$

Selection algorithm: We use **Roulette Wheel Selection** (fitness-proportionate interval selection). Each probability is mapped to a sub-interval on $[0,1]$. On each draw, we generate a random number in $[0,1]$ and pick the gene corresponding to the sub-interval it falls into (this can be implemented using prefix sums and binary search).

Possible optimizations (not tested here):

> Steady-state reproduction: Replace part of the parent genes with high-quality newly generated genes.
Steady-state reproduction without duplicates: On top of steady-state reproduction, ensure all gene sequences are pairwise distinct.

### Genetic Recombination (Crossover)

Genetic recombination corresponds to exchanging data between binary strings. Let the probability of this event be $R$, typically chosen in the range $0.4\sim 0.9$. Here we present one crossover method:

**Single-Point Crossover**: Swap the last $m$ bits of two genes' binary strings, where $m$ is a random integer in $[1, L]$ and $L$ is the binary string length.

```
x1 = 100110101
x2 = 110011100
若 m = 4 则单点交叉后为
x1' = 100111100
x2' = 110010101
使用位运算可以非常简单的完成此操作
```

### Genetic Mutation

Genetic mutation corresponds to flipping a bit in a binary string from `1` to `0` or from `0` to `1`. Let the probability of this event be $M$, typically chosen in the range $0.001\sim 0.1$. Mutation method:

XOR the $m$-th bit (counting from right to left) of a single gene with $1$, where $m$ is a random integer in $[1,L]$ and $L$ is the binary string length.

```
x = 001001
若 m = 3 则基因突变后为
x' = 001101
```

### Initialization

All parameters to be initialized are listed below (along with recommended values):

```c++
const int N = 20 ~ 500; // 种群规模（有时候越大越好）
const int T = 100 ~ 500; // 迭代次数
const int L = 22; // 二进制串的长度（取决于实际问题）
const double R = 0.4 ~ 0.9; // 重组概率
const double M = 0.001 ~ 0.1; // 突变概率
```

### Genetic Evolution Process

1. Randomly generate the first generation of the population distributed across the gene space $S$.

2. Compute the fitness values $F(f(x))$ and determine the selection probabilities.

3. Sequentially perform selection, crossover, and mutation to produce the next generation, ensuring the latter two steps follow their respective probabilities.

4. Repeat steps 2 and 3 until the maximum number of iterations is reached or the target solution is achieved, then exit the loop and output the result.

### Example: Maximizing a Function

Find the maximum value of the function

$$
f(x) = x\sin(10\pi x) + 2
$$

on $[-1, 2]$. For its graph, refer to [GeoGebra - GA Exercise 1](https://www.geogebra.org/m/uzbmpu7t).

To achieve an accuracy of 6 decimal places, we divide $[-1,2]$ into $3\cdot 10^6$ equal parts. This requires at least $log_2(3\cdot 10^6) = 21.516531 < 22$ bits, so $L = 22$. The code below details the computation process:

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
const int N = 300; // Size of Population
const int T = 200; // Number of iterations
const int L = 22; // Length of binary
const double R = 0.75; // Rate of recombination
const double M = 0.05; // Rate of mutation
double F(double x) { // Adaptation value (non-negative)
	if (x > 3e6) return 0;
	x = x / 1e6 - 1;
	return x * sin(10 * M_PI * x) + 2;
}
double getrand() { return 1.0 * rand() / RAND_MAX; }
pair<db, db> GA(int Num) {
	vi p; // Population
	for (double i = 0; i <= 3; i += 3e6 / N) { // initialization
		p.pb(i);
	}
	for (int _i = 0; _i < T; _i++) { // Genetic Algorithm
		db sum = 0; // Sum of Adaptation
		vector<db> a(N); // Adaptation & Probability for individual
		for (int i = 0; i < N; i++) {
			a[i] = F(p[i]);
			sum += a[i];
		}
		for (int i = 0; i < N; i++) {
			a[i] /= sum;
			a[i] += i ? a[i-1] : 0;
		}
		vi nt; // next generation
		for (int i = 0; i < N; i++) { // choose
			double r = getrand();
			nt.pb(p[lower_bound(a.begin(), a.end(), r) - a.begin()]);
		}
		// Recombination
		vi part(N); // partner
		for (int i = 0; i < N; i++) part[i] = i;
		random_shuffle(part.begin(), part.end());
		for (int i = 0; i < N; i += 2) {
			if (getrand() <= R) { // start
				int d = rand() % L + 1;
				int *i1 = &nt[part[i]], *i2 = &nt[part[i+1]];
				int j1 = (*i1)&((1<<d)-1), j2 = (*i2)&((1<<d)-1);
				*i1 += j2 - j1;
				*i2 += j1 - j2;
			}
		}
		// Mutation
		for (int i = 0; i < N; i++) {
			if (getrand() <= M) {
				int pos = rand() % L; // position of mutation
				nt[i] ^= (1 << pos);
			}
		}
		p = nt; // goto next generation
	}
	double mx = 0, best;
	for (int i = 0; i < N; i++) {
		if (F(p[i]) > mx) {
			mx = F(p[i]);
			best = p[i] / 1e6 - 1;
		}
	}
	cout << "Num" << Num << " mx = " << mx << ", best = " << best << '\n';
	return mkp(mx, best);
}
signed main(){
	ios::sync_with_stdio(0);
	cin.tie(0);
	srand(time(NULL));
	int TOT = 30;
	pair<db, db> best = {0, 0};
	for (int _i = 1; _i <= TOT; _i++) { 
		best = max(best, GA(_i));
	}
	cout << "mx = " << best.first << '\n' << "best = " << best.second << '\n';
	return 0;
}
```
{% endspoiler %}

From this example, we can see that **multiple restarts** are an important way to avoid converging to a local optimum, and **increasing the population size** also raises the probability of reaching the global optimum.

### Example: Traveling Salesman Problem (TSP)

A classic NP-hard problem: given $N$ cities on a map (numbered $1\sim N$), plan a tour that visits each city once and only once and finally returns to the starting city, minimizing the total path length.

In this problem, a gene represents a tour, so it can no longer be encoded in binary; instead, it uses base-$N$ representation where each gene is a permutation of $N$, storing all information along a route.

#### Fitness Function

$$
F(f(x)) = \frac{1}{G(f(x))}
$$

Here $G(f(x))$ denotes the length of the route $f(x)$. To convert the problem into a maximization problem, we take the reciprocal.

#### Crossover Algorithm (Order Crossover)

We can no longer perform a simple swap here, as that would not guarantee the result remains a valid permutation. Instead, we randomly choose a contiguous segment, keep that segment fixed in both genes, and recombine the remaining parts (explained with an example below):

```
012|3456|789
429|0853|176
两个竖杠之间的保持不变，左右两部分重组
先直接考虑将第二个序列中的值直接转移到第一个序列中，
如果和不变的值相重，则取其对应第二个序列的值，
若仍有重复，则继续重复，直到没有重复为止，
下面举出第一个序列中左右部分重组过程：
0->4->8
1->2
2->9
7->1
8->7
9->6->3->0
所以第一个序列最终为
829|3456|170
第二个同理可得
612|0853|749
```

#### Mutation Algorithm (Inversion Mutation)

Randomly select a contiguous segment and reverse it, for example:

```
012|3456|789
突变后为
012|6543|789
```

With the operators defined, let's start coding~

{% spoiler Show/Hide Code %}
```c++
#include <bits/stdc++.h>
#define db double
#define ll long long
#define int ll
#define vi vector<int>
#define vii vector<vi >
#define vd vector<db>
#define vdd vector<vd >
#define pii pair<int, int>
#define pdd pair<db, db>
#define vpd vector<pdd >
#define vipd vector<vpd >
#define vp vector<pii >
#define vip vector<vp >
#define mkp make_pair
#define pb push_back
#define Case(x) cout << "Case #" << x << ": "
using namespace std;
const int INF = 0x3f3f3f3f;
const int N = 500; // Size of Population
const int T = 500; // Number of iterations
int L; // Length of binary (Number of Cities)
const double R = 0.4; // Rate of recombination
const double M = 0.01; // Rate of mutation
vpd city;
double dis(pdd &x, pdd &y) { // Calculation Distance
	return sqrt((x.first - y.first) * (x.first - y.first) + (x.second - y.second) * (x.second - y.second));
}
double f(vi &x) { // Calculation Route Distance
	double ret = 0;
	for (int i = 0; i < L; i++) {
		ret += dis(city[x[i]], city[x[(i+1)%L]]);
	}
	return ret;
}
double F(vi &x) { // Adaptation value (non-negative)
	return 1/f(x);
}
double getrand() { return 1.0 * rand() / RAND_MAX; } // get a random num in [0,1]
pii randrange() { // get a random range [l,r] subset of [0,L)
	int l = rand() % L, r = rand() % L;
	while (l == r) l = rand() % L, r = rand() % L;
	if (l > r) return mkp(r, l);
	return mkp(l, r);
}
vi Swap(vi &i1, vi &i2, pii seg) { // Swap i2 to i1, return i1'
	int l = seg.first, r = seg.second;
	vi ret = i1, mp(L, -1);
	for (int i = l; i <= r; i++) mp[i1[i]] = i2[i];
	for (int i = 0; i < L; i++) {
		if (i >= l && i <= r) continue;
		int t = i2[i];
		while (mp[t] != -1) t = mp[t];
		ret[i] = t;
	}
	return ret;
}
pair<db, vi> GA(int Num) {
	vi perm(L); // A Permutation uses for random
	for (int i = 0; i < L; i++) perm[i] = i;
	vii p(N); // Population
	for (int i = 0; i < N; i++) { // initialization
		random_shuffle(perm.begin(), perm.end());
		p[i] = perm;
	}
	for (int _i = 0; _i < T; _i++) { // Genetic Algorithm
		double sum = 0; // Sum of Adaptation
		vector<db> a(N); // Adaptation & Probability for individual
		for (int i = 0; i < N; i++) {
			a[i] = F(p[i]);
			sum += a[i];
		}
		for (int i = 0; i < N; i++) {
			a[i] /= sum;
			a[i] += i ? a[i-1] : 0;
		}
		vii nt; // next generation
		for (int i = 0; i < N; i++) { // choose
			double r = getrand();
			nt.pb(p[lower_bound(a.begin(), a.end(), r) - a.begin()]);
		}
		// Recombination
		vi part(N); // partner
		for (int i = 0; i < N; i++) part[i] = i;
		random_shuffle(part.begin(), part.end());
		for (int i = 0; i < N; i += 2) {
			if (getrand() <= R) { // start
				pii seg = randrange(); // fixed segment
				vi i1 = Swap(nt[part[i]], nt[part[i+1]], seg);
				vi i2 = Swap(nt[part[i+1]], nt[part[i]], seg);
				nt[part[i]] = i1, nt[part[i+1]] = i2;
			}
		}
		// Mutation
		for (int i = 0; i < N; i++) {
			if (getrand() <= M) {
				pii seg = randrange(); // reverse segment
				reverse(nt[i].begin() + seg.first, nt[i].begin() + seg.second + 1);
			}
		}
		p = nt; // goto next generation
	}
	double mx = 0;
	vi best;
	for (int i = 0; i < N; i++) {
		if (F(p[i]) > mx) {
			mx = F(p[i]);
			best = p[i];
		}
	}
	return mkp(mx, best);
}
void init() { // Initialization
	freopen("30points.in", "r", stdin);
	cin >> L;
	city = vpd(L);
	for (int i = 0; i < L; i++) {
		int id;
		cin >> id >> city[i].first >> city[i].second;
	}
}
signed main(){
	ios::sync_with_stdio(0);
	cin.tie(0);
	srand(time(NULL));
	init();
	int TOT = 6000;
	pair<db, vi> best = {0, vi(1)};
	for (int _i = 1; _i <= TOT; _i++) { 
		pair<db, vi> t = GA(_i);
		if (t.first > best.first) best = t;
	}
	cout << "dis = " << f(best.second) << '\n';
	for (int i = 0; i <= L; i++) {
		vi id = best.second;
		cout << city[id[i%L]].first << ' ';
	}
	cout << '\n';
	for (int i = 0; i <= L; i++) {
		vi id = best.second;
		cout << city[id[i%L]].second << ' ';
	}
	cout << '\n';
	return 0;
}
```
{% endspoiler %}

Dataset of 30 cities:

{% spoiler Show/Hide Data %}
```
30
1 18 54
2 87 76
3 74 78
4 71 71
5 25 38
6 58 35
7 4 50
8 13 40
9 18 40
10 24 42
11 71 44
12 64 60
13 68 58
14 83 69
15 58 69
16 54 62
17 51 67
18 37 84
19 41 94
20 2 99
21 7 64
22 22 60
23 25 62
24 62 32
25 87 7
26 91 38
27 83 46
28 41 26
29 45 21
30 44 35
```
{% endspoiler %}

Plot of the best computed route: ![Computation Result](https://s4.ax1x.com/2022/01/27/7XWzad.png)

The optimal result is 424.78, while this GA implementation achieved a best result of 449.132. That is decent, though this is the best value across multiple runs and still has room for improvement. It works fairly well on small datasets, but as the number of cities increases it will likely be hard to maintain precision—so we can consider combining it with other algorithms to improve accuracy.


{% spoiler Show/Hide Result %}
```
13 18 25 24 44 41 45 58 62 87 91 83 71 71 74 87 83 68 64 54 58 51 41 37 2 7 4 22 25 18 13
40 40 38 42 35 26 21 35 32 7 38 46 44 71 78 76 69 58 60 62 69 67 94 84 99 64 50 60 62 54 40

这种路线，距离为449.132
```
{% endspoiler %}

The MATLAB plotting code is:

{% spoiler Show/Hide Code %}
```MATLAB
fid = fopen('30.in', 'r');
n = fscanf(fid, '%d', 1);
A = fscanf(fid, '%f', [3,n]);

for i = 1 : n
    plot(A(2, i),A(3,i),'.','Color','g','MarkerSize',15);
    hold on;
end
x = fscanf(fid, '%d', 1);
for i = 1 : x
    m = fscanf(fid, '%d', 1);
    X = fscanf(fid, '%f', m);
    Y = fscanf(fid, '%f', m);
    plot(X, Y);
end
fclose(fid);
```
{% endspoiler %}

The input data format is:

{% spoiler Show/Hide Data %}
```
30
1 18 54
2 87 76
3 74 78
4 71 71
5 25 38
6 58 35
7 4 50
8 13 40
9 18 40
10 24 42
11 71 44
12 64 60
13 68 58
14 83 69
15 58 69
16 54 62
17 51 67
18 37 84
19 41 94
20 2 99
21 7 64
22 22 60
23 25 62
24 62 32
25 87 7
26 91 38
27 83 46
28 41 26
29 45 21
30 44 35
1
31
13 18 25 24 44 41 45 58 62 87 91 83 71 71 74 87 83 68 64 54 58 51 41 37 2 7 4 22 25 18 13
40 40 38 42 35 26 21 35 32 7 38 46 44 71 78 76 69 58 60 62 69 67 94 84 99 64 50 60 62 54 40
```
{% endspoiler %}
