---
title: Geometry Problems
hide: true
lang: en
math: true
abbrlink: 54309-en
date: 2023-06-06 16:16:35
index_img:
banner_img:
category:
tags:
---

## Geometric Algorithms

### Vector Namespace

Using the `Point` class inside the `pt` namespace, we implement basic vector operations (addition, subtraction, scalar multiplication, and division), comparison (`<`) and equality (`==`), dot product (`dot`) and cross product (`cross`), vector magnitude (`length`), angle between vectors (`angle`), vector rotation (`rotate`), as well as utility functions for computing line intersections, checking proper segment intersection, testing whether a point lies on a segment, and calculating the distance from a point to a line or segment.

```cpp
#include <cmath>
#include <string>
#include <cassert>

namespace pt {  // 创建pt向量命名空间
    const double EPS = 1e-10;
    const double PI = std::acos(-1);
    int sign(double x) { return std::fabs(x) < EPS ? 0 : (x < 0 ? -1 : 1); }
    struct Point {
        double x, y;
        Point(double x=0, double y=0):x(x), y(y) {}
        Point operator + (Point rhs) { return Point(x + rhs.x, y + rhs.y); }
        Point operator - (Point rhs) { return Point(x - rhs.x, y - rhs.y); }
        Point operator * (double rhs) { return Point(x * rhs, y * rhs); }
        Point operator / (double rhs) { assert(sign(rhs) != 0); return Point(x / rhs, y / rhs); }
        bool operator < (Point rhs) { return sign(x-rhs.x) == 0 ? sign(y-rhs.y) == -1 : x < rhs.x; }  // 可用于排序去重
        bool operator == (Point rhs) { return sign(x-rhs.x) == 0 && sign(y-rhs.y) == 0; }
        double dot(Point rhs) { return x * rhs.x + y * rhs.y; }
        double cross(Point rhs) { return x * rhs.y - y * rhs.x; }
        void print(std::string s = "") { printf("%s(%.2lf, %.2lf)", s.c_str(), x, y); }
    };
    double dot(Point A, Point B) { return A.x * B.x + A.y * B.y; }
    double cross(Point A, Point B) { return A.x * B.y - A.y * B.x; }
    double length(Point A) { return std::sqrt(dot(A, A)); }
    double angle(Point A, Point B) { return std::acos(dot(A, B) / length(A) / length(B)); }
    Point rotate(Point A, double rad) { return Point(A.x*std::cos(rad)-A.y*std::sin(rad), A.x*std::sin(rad)+A.y*std::cos(rad)); }
    Point line_intersection(Point A, Point u, Point B, Point v) {  // 求直线A+tu和B+tv的交点
        assert(sign(cross(u, v)) != 0);
        Point w = A - B;
        return A + u * cross(v, w) / cross(u, v);
    }
    bool segment_proper_intersection(Point A1, Point A2, Point B1, Point B2) {  // 判断线段A1A2是否与B1B2正规相交(不包含端点相交)
        double c1 = cross(A2-A1, B1-A1), c2 = cross(A2-A1, B2-A1);
        double c3 = cross(B2-B1, A1-B1), c4 = cross(B2-B1, A2-B1);
        return sign(c1*c2) == -1 && sign(c3*c4) == -1;
    }
    bool on_segment(Point P, Point A, Point B) {  // 判断P在线段AB内部(不包含端点)
        Point PA = A-P, PB = B-P;
        return sign(dot(PA, PB)) == -1 && sign(cross(PA, PB)) == 0;
    }
        double distance2line(Point P, Point A, Point B) { return std::fabs(cross(B-A, P-A)) / length(B-A); }  // 点P到直线AB的距离
    double distance2segment(Point P, Point A, Point B) {  // 点P到线段AB的距离
        if (A == B) return length(P-A);
        if (sign(dot(B-A, P-A)) == -1) return length(P-A);
        if (sign(dot(A-B, P-B)) == -1) return length(P-B);
        return distance2line(P, A, B);
    }
    double polygon_area(Point *P, int n) {  // 计算多边形的有向面积(逆时针为定义为正向)
        double area = 0;
        for (int i = 1; i < n-1; i++) area += cross(P[i+1]-P[0], P[i]-P[0]);
        return area / 2;
    }
    double convex_hull(Point *P, int n, Point *hull) {  // 计算大小为n的点集P的凸包hull,返回凸包大小
        std::sort(P, P+n); n = std::unique(P, P+n) - P;  // 优先对x排序,再对y排序,并去重
        int m = 0;
        for (int i = 0; i < n; i++) {  // 贪心求出下凸包
            while (m > 1 && sign(cross(hull[m-1]-hull[m-2], P[i]-hull[m-2])) <= 0) m--;
            hull[m++] = P[i];
        }
        int down = m;
        for (int i = n-2; i >= 0; i--) {  // 贪心求出上凸包，P[n-1]一定在下凸包中，不要重复枚举
            while (m > down && sign(cross(hull[m-1]-hull[m-2], P[i]-hull[m-2])) <= 0) m--;
            hull[m++] = P[i];
        }
        if (n > 1) m--; return m;  // 如果n>=2则P[0]在上下凸包中重复出现，将其舍去
    }
}
using namespace pt;
```

### Common Topological Theorems

#### Euler's Theorem on the Plane

Let $V, F, E$ denote the number of vertices, regions (including the exterior region), and edges of a planar graph $G$, respectively, and denote this tuple as $(V,F,E)$. Then $V+F = E+2$.

**Idea**: Use a spanning tree $T$ of $G$, the dual graph $G'$ of $G$, and the dual spanning tree $T'$ on $G'$ corresponding to $T$, and prove the theorem via the properties of spanning trees. Specifically, we need to establish the existence and uniqueness of the dual graph (up to isomorphism) and show that $T'$ satisfies the definition of a tree (it is acyclic and connects all vertices of $G'$).

**Proof**: First, we define the dual graph. Given $G$ with parameters $(V,F,E)$, the dual graph $G'$ has $F$ vertices and is constructed as follows:

1. Represent each region of $G$ as a vertex in $G'$.
2. For any two regions $A,B$ in $G$, if there is at least one edge between $A$ and $B$, connect $(A,B)$ in $G'$.

The existence and uniqueness of $G'$ follow directly from this construction. For any edge $e$ in $G$ that does not belong to $T$, we claim that $e$ must separate two regions of $G$ (by contradiction, using the fact that $T$ is a tree); hence $e$ has a corresponding edge in $G'$. The set of all edges satisfying this property forms $T'$.

We now prove that $T'$ is a tree:

- $T'$ is acyclic. Suppose for contradiction that $T'$ contains a cycle. Then $T$ cannot be a tree, because the vertices of $G$ enclosed by that cycle cannot belong to $T$, contradicting the fact that $T$ spans all vertices of $G$.
- $T'$ connects all vertices of $G'$. If a vertex $A$ were not in $T'$, then all edges enclosing region $A$ in $G$ would have to lie in $T$, contradicting the fact that $T$ is acyclic.

Combining these two facts, $T'$ is a spanning tree of $G'$. Let $E(T')$ denote the number of edges in $T'$. By the construction of $T'$, we have $E(T) + E(T') = E$. By the property of trees, $E(T) = V-1$ and $E(T') = F-1$. Combining these equations yields $V+F=E+2$.

**QED**

In the figure below, the black edges represent graph $G$, the red edges represent $T$ and $T'$, and the pencil lines show the dual graph $G'$.

![Euler's Theorem on the Plane](/figures/coding/algorithm/geometry/plane_Euler_theorem.jpg)
