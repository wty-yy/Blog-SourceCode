---
title: 2011 MCM-B Repeater Coordination via Particle Swarm Optimization
hide: true
lang: en
math: true
abbrlink: 29177-en
date: 2022-02-11 12:45:45
index_img:
banner_img:
category:
 - Mathematical Modeling
tags:
 - PSO
---

> This was a mock contest ahead of the 2022 MCM/ICM, where our advisor assigned Problem B from the 2011 MCM: optimizing the placement of radio repeaters. The problem first introduces a bandwidth allocation system for repeaters (CTCSS), which divides the bandwidth into multiple `private line(PL)` channels. Using this, we can estimate the coverage radius of each repeater under average population density, and then determine how to position repeaters across a $40$-mile radius area to cover $1000$ and $10000$ simultaneous users using the minimum number of repeaters. Finally, we discuss factors to consider when deploying repeaters in mountainous terrain.

> The Particle Swarm Optimization (PSO) algorithm we learned previously is typically used to find extrema in high-dimensional spaces, where each particle's velocity incorporates randomness at every step. However, we can adapt its core idea by treating each particle as a repeater: we first initialize repeater positions uniformly at random, and then have each particle move toward users not yet covered by any signal—moving more strongly toward nearby uncovered users and less toward distant ones. By defining each particle's velocity in this way, iterative updates yield a very strong solution.

## Problem Statement

PROBLEM B: Repeater Coordination

- The VHF radio spectrum involves line-of-sight transmission and reception. This limitation can be overcome by “repeaters,” which pick up weak signals, amplify them, and retransmit them on a different frequency. Thus, using a repeater, low-power users (such as mobile stations) can communicate with one another in situations where direct user-to-user contact would not be possible. However, repeaters can interfere with one another unless they are far enough apart or transmit on sufficiently separated frequencies.
- In addition to geographical separation, the “continuous tone-coded squelch system” (CTCSS), sometimes nicknamed “private line” (PL), technology can be used to mitigate interference problems. This system associates to each repeater a separate subaudible tone that is transmitted by all users who wish to communicate through that repeater. The repeater responds only to received signals with its specific PL tone. With this system, two nearby repeaters can share the same frequency pair (for receive and transmit); so more repeaters (and hence more users) can be accommodated in a particular area.
- For a circular flat area of radius 40 miles radius, determine the minimum number of repeaters necessary to accommodate 1,000 simultaneous users. Assume that the spectrum available is 145 to 148 MHz, the transmitter frequency in a repeater is either 600 kHz above or 600 kHz below the receiver frequency, and there are 54 different PL tones available.
- How does your solution change if there are 10,000 users?
- Discuss the case where there might be defects in line-of-sight propagation caused by mountainous areas.

> All discussions below assume an unobstructed flat terrain.

## Repeater Radius Calculation

- $R$: radius of the entire user distribution area, set to $40$ in this problem.
- $r$: coverage radius of each repeater.
- $N$: total number of users.

User density formula:

$$
\rho = \frac{N}{\pi R^2}
$$

Capacity formula (adopted from another paper):

$$
\frac{3\sqrt{3}}{2}r^2\rho\leqslant 119
$$

Through calculation, we obtain the following relationship:

| Number of Users |  1000   |  2000   |  4000  |  6000  |  8000  | 10000  | 15000  |
| :-------------: | :-----: | :-----: | :----: | :----: | :----: | :----: | :----: |
| Repeater Radius | 15.1734 | 10.7292 | 7.5867 | 6.1945 | 5.3646 | 4.7982 | 3.9178 |

With the radius determined, we can now consider the coverage algorithm.

## Models

### Honeycomb Model

This is a very simple model. It can be proven that when covering a large circle with multiple smaller circles of equal radius, the optimal full-coverage arrangement is to treat the center of each small circle as the center of a regular hexagon whose side length equals the small circle's radius, place the large circle over the resulting hexagonal tiling, and then replace each hexagon back with its corresponding small circle.

![12 Small Circles](https://s4.ax1x.com/2022/02/11/HdwnVH.png)

![12 Hexagons](https://s4.ax1x.com/2022/02/11/Hdwuad.png)

The MATLAB code below plots the largest circle that can be covered by `1~13` hexagons.

{% spoiler "Show/Hide Code" %}
```matlab
function main
    global R;
    global pos;
    pos = [];
    R = 40/sqrt(7);
    print(12);
    axis equal;
end

function print(n)
    if n >= 1
        drawhex(0, 0);
    end
    if n >= 2
        drawhex(sqrt(3), 0);
    end
    if n >= 3
        drawhex(sqrt(3)/2, 3/2);
    end
    if n >= 4
        drawhex(sqrt(3)/2+sqrt(3), 3/2);
    end
    if n == 5 || n == 6 || n >= 8
        drawhex(sqrt(3)+sqrt(3), 0);
    end
    if n >= 6
        drawhex(sqrt(3), 3);
    end
    if n >= 7
        drawhex(0, 3);
        drawhex(-sqrt(3)/2, 3/2);
    end
    if n >= 9
        drawhex(5*sqrt(3)/2, 3/2);
    end
    if n >= 10
        drawhex(2*sqrt(3), 3);
    end
    if n >= 11
        drawhex(3*sqrt(3)/2, 3+3/2);
    end
    if n >= 12
        drawhex(sqrt(3)/2, 3+3/2);
    end
    if n >= 13
        drawhex(5*sqrt(3)/2, 3+3/2);
    end
    if n == 1
        drawcirc(0, 0, sqrt(3) / 2);
    end
    if n == 2
        drawcirc(0, 0, sqrt(3) / 2);
        axis([-1 2.7 -1 1]);
    end
    if n == 3
        drawcirc(sqrt(3)/2, 1/2, 1);
    end
    if n == 4
        drawcirc(3*sqrt(3)/4, 3/4, sqrt(7)/2);
    end
    if n == 5
        drawcirc(sqrt(3), 3/5, 7/5);
        axis([-1 4.5 -1 1]);
    end
    if n == 6
        drawcirc(sqrt(3), 1, sqrt(3));
    end
    if n == 7 || n == 8 || n == 9
        drawcirc(sqrt(3)/2, 3/2, 2);
        if n == 9
            axis([-1.9 5.35 -1 4]);
        end
    end
    if n == 10 || n == 11
        drawcirc(sqrt(3), 3/2, sqrt(19)/2);
        if n == 10
            axis([-1.9 5.35 -1 4]);
        else
            axis([-1.9 5.35 -1 5.5]);
        end
    end
    if n == 12 || n == 13
        drawcirc(sqrt(3), 2, sqrt(7))
    end
end

function drawhex(dx, dy) 
    dx = dx * 40 / sqrt(7);
    dy = dy * 40 / sqrt(7);
    global R;
    global pos;
    pos = [pos; dx dy];
    t = 0 : pi / 100 : 2 * pi;
    x = R * sin(t);
    y = R * cos(t);
    plot(x + dx, y + dy, 'b');
    hold on
end

function drawcirc(dx, dy, r)
    dx = dx * 40 / sqrt(7);
    dy = dy * 40 / sqrt(7);
    r = r * 40 / sqrt(7);
    t = 0 : pi / 200 : 2 * pi;
    x = r * sin(t);
    y = r * cos(t);
    plot(x + dx, y + dy, 'r');
    hold on
end
```
{% endspoiler %}

The code below plots the hexagonal grid centered at a single hexagon for a given number of rings:

{% spoiler "Show/Hide Code" %}
```matlab
function main
    global R;
    global pos;
    global mx;
    pos = [];
    mx = [];
    R = 5;
    dfs(6, 0, 0); // 这里就是画6圈
    t = 0 : pi / 200 : 2 * pi;
    x = 40 * sin(t);
    y = 40 * cos(t);
    plot(x, y, 'r');
    axis equal;
end

function draw(dx, dy) 
    global R;
    t = 0 : pi / 3 : 2 * pi;
    x = R * sin(t);
    y = R * cos(t);
    plot(x + dx, y + dy, 'b');
    hold on
end

function dfs(N, dx, dy)
    if N == 0
        return
    end
    global R;
    global pos;
    global mx;
    [n, ~] = size(pos);
    fg = 0;
    for i = 1 : n
        if (abs(pos(i, 1) - dx) < eps) && (abs(pos(i, 2) - dy) < eps)
            fg = 1;
            if (N <= mx(i))
                return
            else
                mx(i) = N;
            end
        end
    end
    if fg == 0
        pos = [pos; dx dy];
        mx = [mx; N];
    end
    draw(dx, dy);
    xx = R * sqrt(3) / 2;
    yy = R * 3 / 2;
    dfs(N-1, dx + xx, dy + yy);
    dfs(N-1, dx - xx, dy + yy);
    dfs(N-1, dx - xx, dy - yy);
    dfs(N-1, dx + xx, dy - yy);
    xx = sqrt(3) * R;
    dfs(N-1, dx + xx, dy);
    dfs(N-1, dx - xx, dy);
end
```
{% endspoiler %}

From the figures above, we can see that completely covering a circle of radius $40$ with small circles of radius $15.1734$ requires at least $12$ repeaters.

In practice, however, full area coverage is not strictly necessary; moreover, because user distribution varies, the required density of repeaters also varies. Therefore, directly applying the honeycomb model does not yield the optimal solution.

### Particle Swarm Optimization (PSO) Model

The PSO idea is straightforward: treat each repeater as a particle and each user as a point. In each iteration, each particle receives a new velocity vector and moves accordingly.

Core idea: particles move only toward points that have not yet been covered, with closer uncovered points exerting a stronger attraction than farther ones. (This follows an inverse proportionality, which is implemented in the formula using an inverse-proportion function.)

- $M$: total number of repeaters.
- $v_i(k)$: velocity of the $i$-th repeater at the $k$-th iteration.
- $x_i(k)$: position of the $i$-th repeater after the $k$-th iteration.
- $x_j$: position of the $j$-th transmitting user.

P.S. Both $x_i(k)$ and $x_j$ are $1$-indexed, i.e., $i\in[1,M]$ and $j\in[1,N]$.

Velocity update formula:

$$
v_i(k) = w\cdot v_i(k-1)+\sum_{j\in J}a_j\frac{x_i(k-1)-x_j}{|x_i(k-1)-x_j|}
$$

where $J$ is the set of indices of all users not yet covered by any repeater at iteration $k-1$, namely:

$$
J=\{j\in[1,N]:|x_j-x_i(k-1)|>r, \forall i\in[1,M]\}
$$

$w$ is the inertia weight and $a_j$ is the acceleration coefficient, defined as (using the inverse-proportion relationship, with a constant subtracted to amplify the variation):

$$
w=0.6, a_j=\frac{1}{|x_i(k-1)-x_j|-r/2}
$$

Position update formula:

$$
x_i(k) = x_i(k-1)+v_i(k)
$$

> Finally, to evaluate different scenarios, we implemented two user distribution models: a uniform distribution and a clumped distribution (simulating urban and rural populations).

> We also added color coding so that no two intersecting circles share the same color (to avoid signal interference).

In the end, PSO produced significantly better results. The bottom two rows of the table below show the number of repeaters required for complete coverage:

| Number of Users |  1000   |  2000   |  4000  |  6000  |  8000  | 10000  | 15000  |
| :-------------: | :-----: | :-----: | :----: | :----: | :----: | :----: | :----: |
| Number of Cities |    4    |    6    |   7    |   7    |   7    |   8    |   8    |
| Repeater Radius | 15.1734 | 10.7292 | 7.5867 | 6.1945 | 5.3646 | 4.7982 | 3.9178 |
| Uniform Distribution |    9    |   20    |   39   |   61   |   81   |  100   |  153   |
| Clumped Distribution |    8    |   18    |   35   |   55   |   74   |   91   |  140   |

Result plots:

![1000 Uniform Distribution](https://s4.ax1x.com/2022/02/11/Hdw3xf.png)

![1000 Clumped Distribution](https://s4.ax1x.com/2022/02/11/HdwlGt.png)

![10000 Uniform Distribution](https://s4.ax1x.com/2022/02/11/Hdw1RP.png)

![10000 Clumped Distribution](https://s4.ax1x.com/2022/02/11/HdwGM8.png)

The PSO algorithm was implemented in C++:

{% spoiler "Show/Hide Code" %}
```c++
// calculate coverage rate
// dye each circle
// add clumped distribution
// Official version
#include <bits/stdc++.h>
#define db double
#define ll long long
#define vi vector<int>
#define pb push_back
using namespace std;
const db PI = M_PI;
const db eps = 1e-8;
const db r = 4.7982; // Radius of repeater
const db R = 40; // Radius of the whole area
const db W = 0.6; // Inertia weights
int N; // Number of repeaters
const int Nmin = 80; // change N in range [Nmin, Nmax]
const int Nmax = 100;
const int M = 10000; // Number of senders
const int T = 3000; // recursion
const int city = 8; // Number of cities
const int cR = 10; // Radius of each city
const db alpha = 0.8; // Proportion of urban population
const int cNum = M * alpha / city; // population of each city
struct Node {
	db x, y; // position
	Node(db x = 0, db y = 0):x(x), y(y) {}
	Node operator * (db c) { return Node(x * c, y * c); }
	Node operator / (db c) { return Node(x / c, y / c); }
	Node operator + (Node b) { return Node(x + b.x, y + b.y); }
	Node operator - (Node b) { return Node(x - b.x, y - b.y); }
	db abs() { return sqrt(x * x + y * y); }
} send[M]; // repeaters, senders, velocity of repeaters, best position before
vi col;
vector<Node> rep, vel;
db dis(Node a, Node b) { return sqrt((a.x-b.x) * (a.x-b.x) + (a.y-b.y)*(a.y-b.y)); }
// return random number between [0,1]
db getrand() { return 1.0 * rand() / RAND_MAX; } 
void initSend(int mode) {
	// initialize senders' position
	if (freopen("sender.txt", "r", stdin) == NULL) {
		// mode = 0 is evenly distribution
		if (!mode) {
			printf("initial evenly distribution\n");
			for (int i = 0; i < M; i++) {
				// argument (the Angle with the x-axis)
				db t = getrand() * 2 * PI;
				// magnitude (the Distance in (0, R))
				db a = sqrt(getrand()) * R;
				send[i].x = cos(t) * a;
				send[i].y = sin(t) * a;
			}
		} else {
			// mode = 1 is clumped distribution
			printf("initial clumped distribution\n");
			vector<Node> City; // save the position of cities
			for (int i = 0; i < (int)(M * alpha); i += cNum) {
				// argument (the Angle with the x-axis)
				db t = getrand() * 2 * PI;
				// magnitude (the Distance in (0, R-cR))
				db a = sqrt(getrand()) * (R - cR);
				// the center coordinate of the city
				db cx = cos(t) * a, cy = sin(t) * a;
				City.pb(Node(cx, cy));
				// Generate city citizens
				for (int j = i; j < i + cNum; j++) {
					db t = getrand() * 2 * PI;
					db a = getrand() * cR;
					send[j].x = cos(t) * a + cx;
					send[j].y = sin(t) * a + cy;
				}
			}
			for (int i = M * alpha, bool fg = 1; i < M; i++) {
				while (fg) {
					fg = 0;
					// Generate countryside citizens
					db t = getrand() * 2 * PI;
					db a = sqrt(getrand()) * R;
					send[i].x = cos(t) * a;
					send[i].y = sin(t) * a;
					// not in any city
					for (auto c : City) if (dis(c, send[i]) < cR) { fg = 1;	break; }
				}
			}
		}
	} else {
		// initialize from the file
		int m;
		scanf("%d", &m);
		assert(m == M);
		for (int i = 0; i < M; i++) scanf("%lf %lf", &send[i].x, &send[i].y);
		fclose(stdin);
	}
}
void initRep() {
	rep = vel = vector<Node>(N);
	// initialize repeaters' position evenly
	for (int i = 0; i < N; i++) {
		db t = getrand() * 2 * PI;
		db a = sqrt(getrand()) * R;
		rep[i].x = cos(t) * a;
		rep[i].y = sin(t) * a;
	}
}
void saveSender() { // save the position of senders
	freopen("sender.txt", "w", stdout);
	printf("%d\n", M);
	for (int i = 0; i < M; i++)	printf("%.3f %.3f\n", send[i].x, send[i].y);
	fclose(stdout);
}
void dye() { // dye the repeaters
	col = vi(N); // save the color id for each repeater
	for (int i = 0; i < N; i++) {
		for (int c = 1; c <= 19; c++) { // color id
			bool fg = 1;
			for (int j = 0; j < N; j++)
				if (dis(rep[i], rep[j]) < 2 * r && col[j] == c) { fg = 0; break; }
			if (fg) { col[i] = c; break; }
		}
	}
}
void saveRepeater(int num) { // save the position of repeaters
	dye();
	// Example:
	// "repeater9_1000.txt" means there are 9 repeaters and iterate 1000 times
	string s = "repeater" + to_string(N) + "_" + to_string(num) + ".txt";
	freopen(s.c_str(), "w", stdout);
	printf("%d\n", N);
	for (int i = 0; i < N; i++)
		printf("%.3f %.3f %d\n", rep[i].x, rep[i].y, col[i]);
	fclose(stdout);
}
bool cov(Node sender) { // judge whether sender has been covered
	for (int i = 0; i < N; i++)
		if (dis(sender, rep[i]) < r)
			return 1;
	return 0;
}
void PSO() {
	saveRepeater(0); // save start status
	for (int _i = 0; _i < T; _i++) {
		vector<Node> out; // senders who haven't been covered
		for (int j = 0; j < M; j++)
			if (!cov(send[j]))
				out.pb(send[j]);
		if (out.size()) {
			for (int i = 0; i < N; i++) {
				vel[i] = vel[i] * W; // multiply the weight
				Node dv;
				for (Node sender : out) {
					Node t = sender - rep[i];
					int len = t.abs();
					dv = dv + (t / (len * (len - r / 2)));
				}
				dv = dv / out.size(); // get the average
				vel[i] = vel[i] + dv; // update the velocity
				rep[i] = rep[i] + vel[i]; // move the repeater
			}
		}
	}
	saveRepeater(T); // save end status
}
db calcRate() { // calculate the coverage rate
	int tot = 0; // total covered senders
	for (int j = 0; j < M; j++)
		if (cov(send[j]))
			tot++;
	return 1.0 * tot / M;
}
signed main() {
	srand(time(NULL));
	initSend(0);
	saveSender();
	for (N = Nmin; N <= Nmax; N++) {
		initRep();
		PSO();
		int mxCol = 0;
		for (int i = 0; i < N; i++) mxCol = max(mxCol, col[i]);
		freopen("/dev/tty", "w", stdout);
		// print the number of repeaters, coverage rate and the number of colors used
		printf("%d %f %d\n", N, calcRate(), mxCol);
	}
	return 0;
}
```
{% endspoiler %}

The plotting part was implemented in MATLAB. Simply copy `sender.txt` and the `repeater*` files into the MATLAB working directory, and select the corresponding file to visualize the desired number of circles and iteration count.

{% spoiler "Show/Hide Code" %}
```matlab
% draw different colors for each circle
function main
    col = ["#F44336";"#9C27B0";"#3F51B5";"#03A9F4";"#009688";"#8BC34A";"#FFEB3B";"#FF9800";"#795548";"#607D8B";"#D81B60";"#5E35B1";"#1E88E5";"#00ACC1";"#43A047";"#C0CA33";"#FFB300";"#F4511E";"#757575"];
    R = 40;
    r = 15.17;
    %r = 4.7982;
    id = fopen('sender.txt', 'r');
    m = fscanf(id, '%d', 1);
    w = fscanf(id, '%f', [2, m]);
    x = w(1, :);
    y = w(2, :);
    plot(x, y, '.', 'color', '#546E7A');
    hold on
    t = 0 : pi / 100 : 2 * pi;
    x = cos(t);
    y = sin(t);
    plot(x * R, y * R, 'k');
    hold on
    axis equal
    for i = [3000]
		% "repeater9_1000.txt" means there are 9 repeaters and iterate 1000 times
        s = "repeater8_" + string(i) + ".txt";
        id = fopen(s, 'r');
        n = fscanf(id, '%d', 1);
        w = fscanf(id, '%f', [3, m]);
        dx = w(1, :);
        dy = w(2, :);
        c = w(3, :);
        for j = 1 : n
            plot(x * r + dx(j), y * r + dy(j), 'color', col(c(j)), 'linewidth', 1.5);
        end
    end
end
```
{% endspoiler %}

The trickiest part was defining the velocity in the PSO algorithm—that parameter was really hard to tune. Before getting the tuning right, I wasn't even sure if the approach would work (I felt pretty stuck 🤢), so when it finally clicked after repeated trials, it was a huge relief 😆—and the results turned out great.

Finally, I'd like to thank my teammates for their support and hard work in completing the entire written paper 😉

## Summary

> Here is a brief summary of a couple of useful tools I discovered during this contest

Two handy websites:

1. [AI Image Upscaler](https://bigjpg.com/): Works really well—you can upscale figures before putting them into your paper.

2. [Color Palette Picker](https://materialui.co/): Used when choosing colors for different small circles (I have zero sense of color matching, and this site is genuinely super helpful).
