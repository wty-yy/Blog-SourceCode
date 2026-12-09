---
title: Getting Started with OpenGL Using tinyrenderer
hide: true
lang: en
math: true
abbrlink: 60580-en
date: 2022-06-05 15:10:09
index_img:
banner_img:
category:
 - CVPR
tags:
---

> Here is my [GitHub repository](https://github.com/wty-yy/3d-Graphics-tinyrenderer-note), which contains all the complete source code and 3D model data.

## Introduction
We use the GitHub project [tinyrenderer](https://github.com/ssloy/tinyrenderer), which builds a software rasterizer from scratch in C++ and helps us get started with OpenGL and understand its underlying principles. It has minimal dependencies, consisting only of the author's custom TGA image library (`tgaimage.cpp`, `tgaimage.h`), a `.obj` 3D model loader (`model.cpp`, `model.h`), and a geometry types header (`geometry.h`).

It outputs the rendered image from the current viewpoint as a `.tga` file, which can be previewed and edited in `Photoshop`. We use `Photoshop CS6` and `g++` version `8.1.0`.

Chinese tutorial references: [KrisYu](https://github.com/KrisYu/tinyrender)'s GitHub repository, and the Zhihu article [Building a Rasterizer from Scratch: tinyrenderer Notes](https://zhuanlan.zhihu.com/p/399056546) along with its companion GitHub repository [MrZz233/tinyrenderer_notes](https://github.com/MrZz233/tinyrenderer_notes).

Since this simple renderer does not support mouse or keyboard interaction, we plan to use this project to complete the first two parts of the assignment, namely:

1. Non-hidden-surface wireframe display of mesh vertices and edges;
2. Dynamic hidden-element removal for mesh vertices, edges, and polygons.

For the second part, we plan to implement the Z-buffer algorithm.

For the remaining three parts:

3. Mouse and keyboard interaction for model rotation, zooming, etc.;
4. Surface rendering with selectable lighting effects: ambient light, diffuse reflection (Lambert model), and specular reflection (Phong model);
5. Surface rendering with selectable Gouraud shading and Phong shading.
*. Selecting a distinctive mesh model for visualization.

We plan to complete these in Unity3D.

## Basic Commands

### Compilation

Assume our program is `main.cpp` and is placed in the same folder as `tgaimage.cpp`, `tgaimage.h`, `model.cpp`, `model.h`, and `geometry.h`.

Compile command (compiling and linking with `g++`):
```shell
g++ main.cpp tgaimage.cpp model.cpp -o main
```

Compile and run:
```shell
g++ main.cpp tgaimage.cpp model.cpp -o main && main.exe && output.tga
```

### Understanding the Source Code

Since this is our first time working with OpenGL, we have no prior familiarity with its commands and had to figure things out by reading documentation and experimenting. In each section, I provide explanations of the commands based on the source code and other references, though some details may not be completely accurate.

## Drawing Points and Lines

### Basic Commands
Inspecting the source code of `tgaimage.h`, we can see that it consists mainly of two parts: **color settings (`TGAColor`)** and **canvas settings (`TGAImage`)**.
```c++
// 颜色设置
TGAColor red = TGAColor(255, 0, 0, 255); // 颜色数据类型, 由RGBA色彩空间确定, 其中RGB是我们熟知的三原色, A为透明度.

//画布设置
TGAImage image(w, h, bpp); // w: width, 长; h: height, 宽; bpp: 使用的颜色参数, 这里有三个配置选项, TGAImage::RGRAYSCALE, TGAImage::RGB, TGAImage::RGBA, 如果没有理解错应该分别是: 灰度, RGB三原色, RGBA色彩空间, 它们的参数值分别为1, 3, 4, 根据这个参数, 可以确定画布的色域.
image.set(x, y, red); // 设置(x, y)坐标处的像素颜色为red
image.flip_vertically(); // 将画布竖向旋转
image.flip_horizontally(); // 将画布横向旋转
image.write_tga_file("output.tga"); // 将画布信息以tga文件格式输出出来
```

### Drawing Points

#### Drawing Four Points of Different Colors

```c++
#include <bits/stdc++.h>
#include "tgaimage.h"

const TGAColor white(255, 255, 255);
const TGAColor red(255, 0, 0);
const TGAColor green(0, 255, 0);
const TGAColor blue(0, 0, 255);

int main() {
    TGAImage image(6, 6, TGAImage::RGB);
    image.set(0, 0, red);
    image.set(5, 5, blue);
    image.set(0, 5, green);
    image.set(5, 0, white);
    image.write_tga_file("output.tga");
    return 0;
}
```
![Drawing four points](https://s1.ax1x.com/2022/06/05/XdX0eI.png)

#### Drawing Alternating Points

```c++
#include <bits/stdc++.h>
#include "tgaimage.h"

const TGAColor white(255, 255, 255);
const TGAColor red(255, 0, 0);
const TGAColor green(0, 255, 0);
const TGAColor blue(0, 0, 255);

int main() {
    TGAImage image(6, 6, TGAImage::RGB);
    for (int i = 0; i < 6; i++) {
        for (int j = 0; j < 6; j++) {
            if ((i + j) & 1) {
                image.set(i, j, red);
            } else {
                image.set(i, j, white);
            }
        }
    }
    // image.flip_vertically();
    image.write_tga_file("output.tga");
    return 0;
}
```


![Alternating points](https://s1.ax1x.com/2022/06/05/XdXOX9.png) After flipping horizontally
![Alternating points](https://s1.ax1x.com/2022/06/05/XdXDTP.png)

### Drawing Lines

Given two points $(x_0,y_0)$ and $(x_1,y_1)$, to draw the line segment between them, the interpolation polynomial tells us that the line can be expressed as:
$$
y(x) = y_0+\frac{y_1+y_0}{x_1-x_0}(x-x_0)
$$
Let $t = \dfrac{x-x_0}{x_1-x_0}$, so that $y = y_0 + (y_1-y_0)t$. Since pixels are discrete, we iterate by incrementing the $x$ coordinate, compute the corresponding $y$ for each $x$, and plot the pixel.

However, there is a problem with this approach: if the slope between the two points satisfies $k=\left|\dfrac{y_1-y_0}{x_1-x_0}\right|>1$, since $x$ increases in discrete steps of $+1$, $y$ will change in jumps, causing the line to become disconnected (see the left image below). In this case, we need to increment along the $y$ coordinate instead. To keep the code simple, we can simply swap the $x, y$ coordinates.

<img src="https://s1.ax1x.com/2022/06/05/XdXsFf.png" width="40%"> After incrementing along $y$
<img src="https://s1.ax1x.com/2022/06/05/XdXBwt.png" width="40%">

```c++
#include <bits/stdc++.h>
#include "tgaimage.h"

const double eps = 1e-5;
const TGAColor white(255, 255, 255);
const TGAColor red(255, 0, 0);
const TGAColor green(0, 255, 0);
const TGAColor blue(0, 0, 255);

void line(int x0, int y0, int x1, int y1, TGAColor color, TGAImage &image) {
    bool fg = false;
    if (1.0 * std::abs(y1-y0) / std::abs(x1-x0) > 1) {  // 如果斜率>1, 则根据y轴递增绘制线段, 否则线段不连续, 直接交换x,y轴, 并用fg记录下来
        std::swap(x0, y0);
        std::swap(x1, y1);
        fg = true;
    }
    if (x0 > x1) {  // 保证(x0, y0)在(x1, y1)的左侧
        std::swap(x0, x1);
        std::swap(y0, y1);
    }
    for (int x = x0; x <= x1; x++) {
        double t = 1.0 * (x - x0) / (x1 - x0);
        int y = t * y1 + (1-t) * y0;
        if (!fg) image.set(x, y, color);
        else image.set(y, x, color);  // 反转了x,y轴
    }
}

int main() {
    TGAImage image(100, 100, TGAImage::RGB);
    line(0, 1, 99, 20, white, image);
    line(99, 21, 0, 40, red, image);
    line(99, 21, 90, 99, blue, image);
    line(99, 21, 0, 99, green, image);
    image.write_tga_file("output.tga");
    return 0;
}
```

![Drawing lines](https://s1.ax1x.com/2022/06/05/XdXyY8.png)

## Rendering a Wireframe Model

> We use the free models provided in the [GitHub - tinyrenderer](https://github.com/ssloy/tinyrenderer/tree/master/obj) repository.

As we know, `.obj` is a 3D model file format. Here we first open a `.obj` file and render its wireframe model.

### The .obj File Format
Here we open the data of the first African head model (ellipses omit repetitive lines):
```
v -0.000581696 -0.734665 -0.623267
v 0.000283538 -1 0.286843
v -0.117277 -0.973564 0.306907
...
# 1258 vertices

vt  0.532 0.923 0.000
vt  0.535 0.917 0.000
vt  0.542 0.923 0.000
...
# 1339 texture vertices

vn  0.001 0.482 -0.876
vn  -0.001 0.661 0.751
vn  0.136 0.595 0.792
...
# 1258 vertex normals

g head
s 1
f 24/1/24 25/2/25 26/3/26
f 24/1/24 26/3/26 23/4/23
f 28/5/28 29/6/29 30/7/30
...
# 2492 faces
```

First, let's examine the lines starting with `v` and `f`.

- The three numbers after `v` are the vertex's `x,y,z` coordinates, where $x, y, z\in[-1, 1]\cap\mathbb{R}$. Each line represents all the position data of a single vertex.

- `f 24/1/24 25/2/25 26/3/26` represents a triangular face of the model, formed by three vertices. Each face consists of **three groups** of data, where the first number in each group specifies the vertex index. This example indicates that the face is composed of vertices $24, 25,26$, ordered according to the sequence in which the `v` lines are read.


### Loading .obj Files

We create a folder named `obj` in the same directory as `main.cpp` to store `.obj` files, and add three files—`geometry.h`, `model.h`, and `model.cpp`—to the same directory. The first file stores geometric primitives, such as 3D and 2D points defined by the classes `Vec3` and `Vec2`. Its source code with our annotations is shown below:

```c++
template <class t> struct Vec3 {
	union {
		struct {t x, y, z;};  // 顶点的三维坐标
		struct { t ivert, iuv, inorm; };
		t raw[3];
	};
	Vec3() : x(0), y(0), z(0) {}  // 默认初始化为原点
	Vec3(t _x, t _y, t _z) : x(_x),y(_y),z(_z) {}
	inline Vec3<t> operator ^(const Vec3<t> &v) const { return Vec3<t>(y*v.z-z*v.y, z*v.x-x*v.z, x*v.y-y*v.x); }  // 向量外积
	inline Vec3<t> operator +(const Vec3<t> &v) const { return Vec3<t>(x+v.x, y+v.y, z+v.z); }  // 向量相加
	inline Vec3<t> operator -(const Vec3<t> &v) const { return Vec3<t>(x-v.x, y-v.y, z-v.z); }  // 向量相减
	inline Vec3<t> operator *(float f)          const { return Vec3<t>(x*f, y*f, z*f); }  // 向量伸缩f倍
	inline t       operator *(const Vec3<t> &v) const { return x*v.x + y*v.y + z*v.z; }  // 向量内积
	float norm () const { return std::sqrt(x*x+y*y+z*z); }  // 模长
	Vec3<t> & normalize(t l=1) { *this = (*this)*(l/norm()); return *this; }  // 单位方向
	template <class > friend std::ostream& operator<<(std::ostream& s, Vec3<t>& v);  // 重载输出格式
};
typedef Vec3<float> Vec3f;  // 浮点形式的坐标
typedef Vec3<int>   Vec3i;  // 整点形式的坐标
```

The second and third files handle reading model files. Let's examine the `Model` class:

```c++
class Model {
private:
	std::vector<Vec3f> verts_;  // 顶点数组
	std::vector<std::vector<int> > faces_;  // 面数组
public:
	Model(const char *filename);  // 构造函数(文件位置)
	~Model();  // 析构函数
	int nverts();  // 返回顶点个数
	int nfaces();  // 返回面的个数
	Vec3f vert(int i);  // 返回verts_[i]
	std::vector<int> face(int idx);  // 返回faces_[idx]
};
```

The `Model` class stores all data for a model: `vert` is short for vertex, and `face` refers to a triangular face.

- The private dynamic arrays `verts_` and `faces_` store the model's vertex and face data, respectively: `verts_` is a 1D dynamic array, while `faces_` is a 2D dynamic array (since each face stores three vertex indices).

- The methods `nverts()` and `nfaces()` return the number of vertices and faces in the model, corresponding to the sizes of `verts_` and `faces_`, i.e., `verts_.size()` and `faces_.size()`.

- The methods `vert(int i)` and `face(int idx)` access elements in the private arrays `verts_` and `faces_`, returning `verts_[i]` and `faces_[idx]`, respectively.

The code below demonstrates how to use `model.h` to load a file and render its wireframe.

```c++
#include <bits/stdc++.h>
#include "tgaimage.h"   // tga画图库
#include "model.h"      // 模型库, 实现模型读取
#include "geometry.h"   // 几何库, 定义顶点数据Vec2和Vec3

const TGAColor white(255, 255, 255);

const int width = 800;
const int height = 800;

int main() {
    Model *model = new Model("obj/african_head.obj");  // 读取模型
    // Model *model = new Model("obj/monster.obj");
    // Model *model = new Model("obj/.obj");
    TGAImage image(width, width, TGAImage::RGB);  // 创建画布
    for (int i = 0; i < model->nfaces(); i++) {
        std::vector<int> face = model->face(i);
        for (int j = 0; j < 3; j++) {
            // 取出三角面中相邻的两个顶点
            Vec3f v0 = model->vert(face[j]);
            Vec3f v1 = model->vert(face[(j+1)%3]);
            // 做拉伸变换从 (-1, -1)->(0, 0), (1, 1)->(width, height)
            int x0 = (v0.x+1) * width / 2;
            int x1 = (v1.x+1) * width / 2;
            int y0 = (v0.y+1) * height / 2;
            int y1 = (v1.y+1) * height / 2;
            line(x0, y0, x1, y1, white, image);
        }
    }
    image.write_tga_file("output.tga");  // line函数和上文相同
    delete model;
    return 0;
}
```
This viewpoint shows the projection along the positive z-axis.

<img src="https://s1.ax1x.com/2022/06/05/XdXRyj.png" width="50%">

<img src="https://s1.ax1x.com/2022/06/05/XdX4wq.png" width="50%"> 

<img src="https://s1.ax1x.com/2022/06/05/XdX2lQ.png" width="50%">

## Flat Shading

Now that we can draw triangular faces, let's study how to shade triangles so our image looks better and has a stronger sense of 3D depth.

Naturally, we can fill the interior of a triangle by drawing horizontal line segments one by one, where the left endpoint of each segment lies on the triangle's left boundary and the right endpoint lies on its right boundary. We first sort the vertices by their y-coordinates, and then compute the left and right endpoint coordinates for each scanline.

Suppose the triangle's three vertices are $(x_i,x_i)_{i=0}^{2}$ with $x_0 <x_1<x_2$. We can treat the current $y$-coordinate as a scanline sweeping from bottom to top, filling the pixels inside the triangle along each scanline.

- Computing the left endpoint of the scanline is straightforward: $x_l=x_0+\dfrac{y-y_0}{y_2-y_0}(x_2-x_0)$.

- For the right endpoint, we need to check whether the current scanline has passed the middle vertex. Suppose the right endpoint lies on the segment between $(x_1,y_1), (x_t,y_t)$; then $x_r = x_1+\dfrac{y-y_1}{y_t-y_1}(x_t-x_1)$. Initially, $(x_t,y_t) = (x_0,y_0)$, and once the scanline reaches $y\geqslant y_1$, we set $(x_t,y_t) = (x_1,y_1)$.

```c++
#include <bits/stdc++.h>
#include "tgaimage.h"   // tga画图库
#include "model.h"      // 模型库, 实现模型读取
#include "geometry.h"   // 几何库, 定义顶点数据Vec2和Vec3

const double eps = 1e-5;
const TGAColor white(255, 255, 255);
const TGAColor red(255, 0, 0);
const TGAColor green(0, 255, 0);
const TGAColor blue(0, 0, 255);

void line(Vec2i v0, Vec2i v1, TGAColor color, TGAImage &image) {
    bool fg = false;
    if (1.0 * std::abs(v1.y-v0.y) / std::abs(v1.x-v0.x) > 1) {  // 如果斜率>1, 则根据y轴递增绘制线段, 否则线段不连续, 直接交换x,y轴, 并用fg记录下来
        std::swap(v0.x, v0.y);
        std::swap(v1.x, v1.y);
        fg = true;
    }
    if (v0.x > v1.x) {  // 保证(x0, y0)在(x1, y1)的左侧
        std::swap(v0, v1);
    }
    for (int x = v0.x; x <= v1.x; x++) {
        double t = 1.0 * (x - v0.x) / (v1.x - v0.x);
        int y = t * v1.y + (1-t) * v0.y;
        if (!fg) image.set(x, y, color);
        else image.set(y, x, color);  // 反转了x,y轴
    }
}

void fill(Vec2i v0, Vec2i v1, Vec2i v2, TGAColor color, TGAImage &image, bool outline=false) {
    if (v0.y == v1.y && v0.y == v2.y) return;  // 如果y轴相等则无法填充颜色
    // 简单冒泡排序, 使得 v0.y < v1.y < v2.y
    if (v0.y > v1.y) std::swap(v0, v1);
    if (v0.y > v2.y) std::swap(v0, v2);
    if (v1.y > v2.y) std::swap(v1, v2);
    Vec2i vt = v0;  // 存储当前(x1,y1)连接的顶点
    for (int y = v0.y; y <= v2.y; y++) {
        int l = v0.x + 1.0 * (y - v0.y) / (v2.y - v0.y) * (v2.x - v0.x);
        if (y > v1.y || v0.y == v1.y) vt = v2;  // 扫过中间点时或v0和v1的y坐标相同时, 交换(x1,y1)连接的顶点, 避免除以0导致程序错误
        int r = v1.x + 1.0 * (y - v1.y) / (vt.y - v1.y) * (vt.x - v1.x);
        if (l > r) std::swap(l, r);
        for (int x = l; x <= r; x++) image.set(x, y, color);
    }
    if (outline) {  // 绘制轮廓线
        line(v0, v1, red, image);
        line(v0, v2, red, image);
        line(v1, v2, red, image);
    }
}

int main() {
    TGAImage image(100, 100, TGAImage::RGB);
    Vec2i v0 = Vec2i(0, 0), v1 = Vec2i(50, 30), v2 = Vec2i(20, 50);
    fill(v0, v1, v2, white, image, true);
    v0 = Vec2i(30, 50), v1 = Vec2i(80, 40), v2 = Vec2i(50, 90);
    fill(v0, v1, v2, blue, image, true);
    v0 = Vec2i(99, 0), v1 = Vec2i(80, 10), v2 = Vec2i(90, 90);
    fill(v0, v1, v2, green, image, true);
    v0 = Vec2i(0, 99), v1 = Vec2i(20, 80), v2 = Vec2i(5, 50);
    fill(v0, v1, v2, blue, image, false);
    image.write_tga_file("output.tga");
    return 0;
}
```

<img src="https://s1.ax1x.com/2022/06/05/XdXhmn.png" width="50%">

Next, we shade the face model according to the light intensity determined by the lighting angle to convey a sense of 3D depth; this approach is referred to here as Gouraud shading.

Specifically, we first compute the outward normal vector $\boldsymbol{n}$ from the triangle's three vertices. Given the light direction $\boldsymbol{l}$, the light intensity can be computed via the dot product $\boldsymbol{n}\cdot\boldsymbol{l}$.

```c++
// Gouraud着色
void draw(Vec3f light, Model *model, TGAImage &image, std::string filename) {
    for (int i = 0; i < model->nfaces(); i++) {
        std::vector<int> face = model->face(i);
        std::vector<Vec2i> screen(3);   // 存储图像坐标
        std::vector<Vec3f> world(3);    // 存储世界坐标
        for (int j = 0; j < 3; j++) {
            Vec3f tmp = model->vert(face[j]);
            screen[j].x = (tmp.x + 1) * width / 2;
            screen[j].y = (tmp.y + 1) * height / 2;
            world[j] = tmp;
        }
        // 外积计算三角面的单位法向量
        Vec3f n = ((world[2] - world[0]) ^ (world[1] - world[0])).normalize();
        double intensity = n * light;  // 内积计算光强
        if (intensity > 0) {  // 光强<0, 不进行绘制, 即背面裁剪
            uint8_t c = 255 * intensity;
            fill(screen[0], screen[1], screen[2], TGAColor(c, c, c), image);
        }
    }
    image.write_tga_file(filename);
}

int main() {
    Model *model = new Model("obj/african_head.obj");
    // Model *model = new Model("obj/monster.obj");
    TGAImage image(width, height, TGAImage::RGB);
    draw(Vec3f(0, 0, -1), model, image, "output.tga");
    delete model;
    return 0;
}
```

Perpendicular lighting <img src="https://s1.ax1x.com/2022/06/05/XdXWOs.png" width="40%">
<img src="https://s1.ax1x.com/2022/06/05/XdXTYT.png" width="40%">

Oblique lighting <img src="https://s1.ax1x.com/2022/06/05/XdX5T0.png" width="40%">
<img src="https://s1.ax1x.com/2022/06/05/XdXokV.png" width="40%">

This lighting algorithm actually has a clear drawback: when the angle between the normal vector and the incident light exceeds $\dfrac{\pi}{2}$—meaning their dot product is negative—we skip shading that face, leaving many dark regions unfilled with triangles.

Moreover, because the model's mouth has an **inner cavity**, rendering the interior overwrites the exterior. Below, we will improve this using the Z-buffer algorithm.

## The Z-Buffer Algorithm

<img src="https://s1.ax1x.com/2022/06/05/XdX6fS.jpg" width="40%">

This diagram clearly illustrates how to handle inner cavities: when two surfaces lie along the same line of sight, we only need to display the one closest to the viewer.

### Barycentric Coordinates

First, we need to introduce the concept of barycentric coordinates. For a triangle $\triangle ABC$, let $P$ be an interior point:

<img src="https://s1.ax1x.com/2022/06/05/XdXgSg.jpg" width="40%">

Then the vector $\overrightarrow{AP}$ can always be written as a linear combination of $\overrightarrow{AB}, \overrightarrow{AC}$, namely:
$$
\overrightarrow{AP} = u\overrightarrow{AB}+v\overrightarrow{AC} \quad(u+v<1, u>0, v>0)\tag{1}
$$

Rearranging slightly, we obtain:

$$
\overrightarrow{OP} = (1-u-v)\overrightarrow{OA}+u\overrightarrow{OB}+v\overrightarrow{OC} = \left[\begin{matrix}1-u-v&u&v\end{matrix}\right]\left[\begin{matrix}\overrightarrow{OA}\\\overrightarrow{OB}\\\overrightarrow{OC}\end{matrix}\right]
$$

We call $(1-u-v, u, v)$ the **barycentric coordinates** of point $P$ with respect to $\triangle ABC$.

From this, we arrive at the following conclusion:

> Point $P$ lies inside $ABC$ if and only if every component of the barycentric coordinates of $P$ with respect to $\triangle ABC$ is greater than $0$.

Next, given the coordinates of points $A,B,C,P$, let's consider how to compute the barycentric coordinates of $P$ with respect to $\triangle ABC$. From equation $(1)$, we have:

$$
\begin{aligned}
&\ u\overrightarrow{AB}+v\overrightarrow{AC}+\overrightarrow{PA}=0\ 
\Rightarrow \begin{cases}
\left[\begin{matrix}u&v&1\end{matrix}\right]\left[\begin{matrix}\overrightarrow{AB}_x\\\overrightarrow{AC}_x\\\overrightarrow{PA}_x\end{matrix}\right]=0\\
\ \\
\left[\begin{matrix}u&v&1\end{matrix}\right]\left[\begin{matrix}\overrightarrow{AB}_y\\\overrightarrow{AC}_y\\\overrightarrow{PA}_y\end{matrix}\right]=0\\
\end{cases}\tag{2}\\
\Rightarrow&\ k\left[\begin{matrix}u&v&1\end{matrix}\right] = (\overrightarrow{AB}_x, \overrightarrow{AC}_x, \overrightarrow{PA}_x)\times(\overrightarrow{AB}_y, \overrightarrow{AC}_y, \overrightarrow{PA}_y) =:(a,b,c)
\end{aligned}
$$
The last equality holds because equation $(2)$ shows that $[u\quad v\quad 1]$ lies along the direction of the cross product of the two vectors on the right-hand side. Therefore:

$$
u = \frac{a}{c},\quad v = \frac{b}{c}
$$

Moreover, $c=0$ whenever the three points $ABC$ are collinear.

The code for computing barycentric coordinates is as follows:

```c++
//计算重心相对坐标, 返回(1-u-v, u, v)
Vec3f barycentric(Vec3f A, Vec3f B, Vec3f C, Vec3f P) {
    Vec3f v[2];
    v[0] = Vec3f(B.x - A.x, C.x - A.x, A.x - P.x);
    v[1] = Vec3f(B.y - A.y, C.y - A.y, A.y - P.y);
    Vec3f u = v[0] ^ v[1];
    // 当ABC三点共线时, u.z=0, 无法绘制返回(-1,1,1)
    if (std::abs(u.z) < eps) return Vec3f(-1, 1, 1);
    return Vec3f(1-(u.x+u.y)/u.z, u.x/u.z, u.y/u.z);
}
```

This gives us another way to fill a triangle: enclose it in its bounding box, iterate over every point inside the rectangle, and draw the point if it lies inside the triangle (and skip it otherwise).

### Z-Buffer Algorithm

The idea is straightforward: compute the shortest distance from each pixel to the light source, and for the same pixel position, draw only the point with the shortest distance.

Using barycentric coordinates, we can easily compute the depth of each pixel via the formula:

$$
\overrightarrow{OP}_z = (1-u-v)\overrightarrow{OA}_z+u\overrightarrow{OB}_z+v\overrightarrow{OC}_z
$$

We first initialize an array `zbuffer` of the same size as the canvas to store the maximum distance from each pixel to the endpoint of the light direction vector (i.e., farther from the endpoint and closer to the light source), initialized to a minimum value. During rendering, we check whether the new distance is greater, and if so, overwrite the pixel and update `zbuffer`.

```c++
#include <bits/stdc++.h>
#include "tgaimage.h"   // tga画图库
#include "model.h"      // 模型库, 实现模型读取
#include "geometry.h"   // 几何库, 定义顶点数据Vec2和Vec3
#define vd std::vector<double>
#define vdd std::vector<vd>

const double eps = 1e-5;
const TGAColor white(255, 255, 255);
const TGAColor red(255, 0, 0);
const TGAColor green(0, 255, 0);
const TGAColor blue(0, 0, 255);

const int width = 800;
const int height = 800;
Vec3f light;  // 光源位置

//计算重心相对坐标, 返回(1-u-v, u, v)
Vec3f barycentric(Vec3f A, Vec3f B, Vec3f C, Vec3f P) {
    Vec3f v[2];
    v[0] = Vec3f(B.x - A.x, C.x - A.x, A.x - P.x);
    v[1] = Vec3f(B.y - A.y, C.y - A.y, A.y - P.y);
    Vec3f u = v[0] ^ v[1];
    // 当ABC三点共线时, u.z=0, 无法绘制返回(-1,1,1)
    if (std::abs(u.z) < eps) return Vec3f(-1, 1, 1);
    return Vec3f(1-(u.x+u.y)/u.z, u.x/u.z, u.y/u.z);
}

// 将世界坐标转为图像坐标
Vec3f world2screen(Vec3f v) {
    return Vec3f((int)((v.x + 1) * width / 2), (int)((v.y + 1) * height / 2), v.z);
}

void fill(std::vector<Vec3f> &pts, vdd &zbuffer, TGAColor color, TGAImage &image) {
    Vec2f boxmin(width-1, height-1), boxmax(0, 0);
    for (int i = 0; i < 3; i++) {
        boxmin.x = std::min(boxmin.x, pts[i].x);
        boxmax.x = std::max(boxmax.x, pts[i].x);
        boxmin.y = std::min(boxmin.y, pts[i].y);
        boxmax.y = std::max(boxmax.y, pts[i].y);
    }
    for (int x = boxmin.x; x <= boxmax.x; x++) {
        for (int y = boxmin.y; y <= boxmax.y; y++) {
            Vec3f P(x, y, 0);
            Vec3f bc = barycentric(pts[0], pts[1], pts[2], P);
            if (bc.x < 0 || bc.y < 0 || bc.z < 0) continue;
            P.z = pts[0].z * bc.x + pts[1].z * bc.y + pts[2].z * bc.z;
            // 计算到光源的距离
            double dis = (world2screen(light) - P).norm();
            if (zbuffer[P.x][P.y] < dis) {  // 当前点远离光源终点, 更接近光源
                zbuffer[P.x][P.y] = dis;
                image.set(P.x, P.y, color);
            }
        }
    }
}

void draw(vdd &zbuffer, Model *model, TGAImage &image, std::string filename) {
    for (int i = 0; i < model->nfaces(); i++) {
        std::vector<int> face = model->face(i);
        std::vector<Vec3f> screen(3);   // 存储图像坐标
        std::vector<Vec3f> world(3);    // 存储世界坐标
        for (int j = 0; j < 3; j++) {
            Vec3f tmp = model->vert(face[j]);
            screen[j] = world2screen(tmp);
            world[j] = tmp;
        }
        // 外积计算三角面的单位法向量
        Vec3f n = ((world[2] - world[0]) ^ (world[1] - world[0])).normalize();
        double intensity = n * light;  // 内积计算光强
        if (intensity < 0) continue;  // 光强<0, 不进行绘制, 即背面裁剪
        uint8_t c = 255 * intensity;
        fill(screen, zbuffer, TGAColor(c, c, c), image);
    }
    image.write_tga_file(filename);
}

int main() {
    Model *model = new Model("obj/african_head.obj");
    // Model *model = new Model("obj/monster.obj");
    TGAImage image(width, height, TGAImage::RGB);
    vdd zbuffer(width, vd(height, -1e30));
    light = Vec3f(0, 0, -1);
    // light = Vec3f(-1, 0, -1).normalize();
    draw(zbuffer, model, image, "output.tga");
    delete model;
    return 0;
}
```

Perpendicular lighting
<img src="https://s1.ax1x.com/2022/06/05/XdX7fU.png" width="40%">
<img src="https://s1.ax1x.com/2022/06/05/XdXL6J.png" width="40%">

Oblique lighting
<img src="https://s1.ax1x.com/2022/06/05/XdXbpF.png" width="40%">
<img src="https://s1.ax1x.com/2022/06/05/XdXql4.png" width="40%">
