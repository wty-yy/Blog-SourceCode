---
title: Summary of Methods for First-Order Differential Equations
hide: true
lang: en
math: true
abbrlink: 3855-en
date: 2021-10-05 11:05:02
index_img:
banner_img:
category:
 - Math
 - Ordinary Differential Equations
tags:
---

Because there are quite a few types of first-order differential equations and a wide variety of solution methods, I put together this summary of the material covered in the first three weeks over the National Day holiday as a quick reference for review. Only the conclusions are given below, without derivations.

## Linear Equations

$$
\frac{dy}{dx} + P(x)y=Q(x)
$$

---

**Solution:** Let $y=u(x)\exp(-\int P(x)\,dx)$, and substitute it back into the equation to obtain

$$
\begin{aligned}
&u'(x)\exp(-\int P(x)\,dx)=Q(x)\\
&u(x) = \int \left(Q(x)\exp(\int P(x)\,dx)\right)\,dx
\end{aligned}
$$

Hence, $\displaystyle y = \left(\int \left(Q(x)\exp(\int P(x)\,dx)\right)\,dx\right)\exp(-\int P(x)\,dx)$.

## Bernoulli Equations

$$
\frac{dy}{dx} + P(x)y = Q(x)y^n\quad (n\in \mathbb Z, n\neq 0, 1)
$$

---

**Solution:**

$$
\begin{aligned}
&\frac{dy}{dx} + P(x)y = Q(x)y^n\quad\\
\Rightarrow\ &\frac{dy}{dx}y^{-n} + P(x)y^{1-n} = Q(x)\\
\text{Let } &z = y^{1-n}, \text{ then } \frac{dz}{dx} = \frac{dy}{dx}(1-n)y^{-n}\\
\Rightarrow\ &\frac{dz}{dx}+(1-n)P(x)z = (1-n)Q(x)
\end{aligned}
$$

This reduces to [Linear Equations](./#linear-equations).

## Separable Equations

$$
\frac{dy}{dx} = f(x)g(y)
$$

---

**Solution:**

$$
\begin{aligned}
&\frac{dy}{dx} = f(x)g(y)\\
\Rightarrow\ &\frac{1}{g(y)}\,dy=f(x)\,dx\\
\Rightarrow\ &\int\frac{1}{g(y)}\,dy = \int f(x)\,dx
\end{aligned}
$$

## Homogeneous Equations

### Definition

Given a function of $n$ variables $f(x_1, x_2, \ldots, x_n)$, if $f(x_1, x_2, \ldots, x_n)$ satisfies

$$
f(tx_1, tx_2, \ldots, tx_n) = t^mf(x_1,x_2, \ldots, x_n)
$$

then $f(x_1, x_2, \ldots, x_n)$ is said to be homogeneous of degree $m$.

Moreover, Euler's theorem holds: $\displaystyle \sum_{j=1}^n\frac{\partial f}{\partial x_j} x_j = mf$.

### Solution Method

$$
\begin{aligned}
&\text{Solve }\frac{dy}{dx} = F(\frac{y}{x})\\
\text{Let }&z = \frac{y}{x},\text{ then } z+x\frac{dz}{dx} = \frac{dy}{dx}\\
\Rightarrow\ &z+x\frac{dz}{dx} = F(z)
\end{aligned}
$$

This reduces to [Separable Equations](./#separable-equations).

## Equations Reducible to Homogeneous Equations

$$
\frac{dy}{dx} = f\left(\frac{a_1x+b_1y+c_1}{a_2x+b_2y+c_2}\right)
$$

---

**Solution:**

1. When $c_1 = c_2 = 0$, this reduces directly to [Homogeneous Equations](./#homogeneous-equations).

2. When $c_1^2+c_2^2\neq 0$:

- If $\begin{vmatrix}a_1&b_1\\a_2&b_2\end{vmatrix}\neq 0$, then the system $\begin{cases}a_1x+b_1y+c_1 = 0\\a_2x+b_2y+c_2 = 0\end{cases}$ has a solution.
Let the solution be $\begin{cases}x = \alpha\\y = \beta\end{cases}$, and apply the change of variables $\begin{cases}x=x'+\alpha\\y=y'+\beta\end{cases}$. Then
$$\text{Original equation}\iff \frac{dy'}{dx'} = f(\frac{a_1x'+b_1y'}{a_2x'+b_2y'})\iff \frac{dy}{dx} = f(\frac{a_1x+b_1y}{a_2x+b_2y})$$
- Reduces to [Homogeneous Equations](./#homogeneous-equations).
- If $\begin{vmatrix}a_1&b_1\\a_2&b_2\end{vmatrix} = 0$, then $\exists \lambda$ such that $\begin{cases}a_1 = \lambda a_2\\b_1 = \lambda b_2\end{cases}$. Let $z = a_1x+b_1y$, so $\dfrac{dz}{dx} = a_1+b_1\dfrac{dy}{dx}$.
$$\text{Original equation}\iff\frac{dz}{dx} = a_1+b_1f\left(\frac{z+c}{\lambda z+c}\right)$$
- Reduces to [Separable Equations](./#separable-equations).

## Exact Differential Equations

### Definition

$$
\begin{aligned}
&M(x, y)\,dx+N(x, y)\,dy = 0\text{ is an exact differential equation} \\
\iff &\text{there exists a differentiable function }f\text{ of two variables such that}\\
&df(x, y) = \frac{\partial f}{\partial x}\,dx + \frac{\partial f}{\partial y}\,dy =  M(x, y)\,dx+N(x, y)\,dy\\
\iff &\frac{\partial M(x, y)}{\partial y} = \frac{\partial N(x, y)}{\partial x}
\end{aligned}
$$

### Solution Method (Partial Differentiation)

Solve the exact differential equation $M(x, y)\,dx+N(x, y)\,dy = 0$.

If we can find $f$ such that $df = M(x, y)\,dx+N(x, y)\,dy) = 0$, then the solution to the original equation is $f = C$.

Let $f = \int M(x, y)\,dx+g(y)$ and substitute it back into the relation:

$$
\begin{aligned}
&\frac{\partial f}{\partial y} = \frac{\partial}{\partial y}\left(\int M(x, y)\,dx\right) + g'(y) = N(x,y)\\
\Rightarrow\ &g(y) = \int\left(N(x, y) - \frac{\partial}{\partial y}\left(\int M(x, y)\,dx\right)\right)\,dy\\
\end{aligned}
$$

Then substitute $g(y)$ back into $f$.

## Exact Differentials by Inspection

Keep a few common ones in mind:

$$
\begin{aligned}
y\,dx+x\,dy&=d(xy)\\
\frac{y\,dx-x\,dy}{y^2} &= d\left(\frac{x}{y}\right)\\
\frac{x\,dy-y\,dx}{x^2} &= d\left(\frac{y}{x}\right)\\
\frac{y\,dx-x\,dy}{xy} &= d\left(\log\left|\frac{x}{y}\right|\right)\\
\frac{y\,dx-x\,dy}{x^2+y^2} &= d\left(\arctan\left(\frac{x}{y}\right)\right)\\
\frac{y\,dx-x\,dy}{x^2-y^2} &= \frac{1}{2}\,d\left(\log\left|\frac{x-y}{x+y}\right|\right)\\
e^x(dy+y\,dx) &= d(ye^x)
\end{aligned}
$$

It is easy to see that most of these common exact differentials involve $(y\,dx-x\,dy)$, so whenever you spot this term, factor it out first and try grouping into an exact differential.

## Integrating Factors

### Definition

If $M(x, y)\,dx+N(x, y)\,dy = 0$ is not an exact differential equation, but becomes exact after multiplying by a differentiable function $\mu(x, y)$, then $\mu$ is called an **integrating factor** of the equation.

### Solution Method

Given my limited scope, we only solve for the general case where $\mu$ depends on a single variable.

1. If $\displaystyle\frac{N_x-M_y}{M}$ depends only on $y$, then $\displaystyle \mu(y) = \exp\left(\int\frac{N_x-M_y}{M}\,dy\right)$.

2. If $\displaystyle\frac{M_y-N_x}{N}$ depends only on $x$, then $\displaystyle \mu(x) = \exp\left(\int\frac{M_y-N_x}{N}\,dx\right)$.

### Combining Integrating Factors

If $M_1(x, y)\,dx+N_1(x, y)\,dy+M_2(x, y)\,dx+N_2(x, y)\,dy = 0$ has parts that become exact differential equations with integrating factors $\mu_1(x, y)$ and $\mu_2(x, y)$ respectively—that is, there exist $F_1(x, y)$ and $F_2(x, y)$ such that

$$
\begin{aligned}
dF_1 = \mu_1M_1\,dx+\mu_1N_1\,dy = 0\\
dF_2 = \mu_2M_2\,dx+\mu_2N_2\,dy = 0
\end{aligned}
$$

then the combined equation $M_1(x, y)\,dx+N_1(x, y)\,dy+M_2(x, y)\,dx+N_2(x, y)\,dy = 0$ admits a common integrating factor $\mu$ if and only if there exist $G_1(x)$ and $G_2(x)$ such that

$$
\mu_1(x, y)G_1(F_1(x, y)) = \mu_2(x, y)G_2(F_2(x, y))
$$

In that case, the common integrating factor is $\mu = \mu_1(x, y)G_1(F_1(x, y))$.

## Substitution of Variables

### Form 1

Solve
$$\frac{dy}{dx} = f(ax+by+c)$$

Let $z = ax + by + c$, so $\displaystyle \frac{dz}{dx} = a + b\frac{dy}{dx}$.

$$
\begin{aligned}
\text{Original equation}\iff \frac{dz}{dx} = a+bf(z)
\end{aligned}
$$

Reduces to [Separable Equations](./#separable-equations).

### Form 2

Solve
$$yf(xy)\,dx+xg(xy)\,dy = 0$$

Let $z = xy$, so $\displaystyle \frac{dz}{dx} = y+x\frac{dy}{dx}\Rightarrow dz = y\,dx+x\,dy = \frac{z}{x}\,dx+x\,dy$
  

$$
\begin{aligned}
\text{Original equation}&\iff \frac{z}{x}f(z)\,dx+g(z)\left(dz - \frac{z}{x}\,dx\right) = 0\\
&\iff g(z)\,dz+\frac{dx}{x}\left(f(z)-g(z)\right)z = 0
\end{aligned}
$$

Reduces to [Separable Equations](./#separable-equations).

### Riccati Equation

An equation of the form

$$
\frac{dy}{dx} = P(x)y^2+Q(x)y+R(x)
$$

1. When $R(x)\neq 0$, given a particular solution $\varphi(x)$, let $y = z + \varphi(x)$.

Substituting into the original equation gives:

$$
\begin{aligned}
\frac{dy}{dx} = \frac{dz}{dx} + \frac{d\varphi}{dx} &= P(x)(z^2+2z\varphi(x)+\varphi^2(x))+Q(x)(z+\varphi(x))+R(x)\\
\frac{dz}{dx} &= \left(P(x)\varphi^2(x)+Q(x)\varphi(x)+R(x)-\frac{d\varphi}{dx}\right)+P(x)z^2+2P(x)\varphi(x)z+Q(x)z\\
&= (2P(x)\varphi(x) + Q(x))z+P(x)z^2
\end{aligned}
$$

Reduces to a [Bernoulli Equation](./#bernoulli-equations).

2. An equation of the form

$$
\frac{dy}{dx} + ay^2 = \frac{l}{x}y+\frac{b}{x^2}
$$

---

**Solution:**

$$
\begin{aligned}
&\frac{dy}{dx} + ay^2 = \frac{l}{x}y+\frac{b}{x^2}\\
\Rightarrow\ &\frac{dy}{dx}x^2 + ax^2y^2 = lxy+b\\
\text{Let } & z = xy, \text{ then } \frac{dz}{dx} = y+x\frac{dy}{dx} \Rightarrow x\frac{dz}{dx} = z+x^2\frac{dy}{dx}\\
\Rightarrow\ &\frac{dz}{dx}x - z+az^2=lz+b
\end{aligned}
$$

Reduces to [Separable Equations](./#separable-equations).

3. An equation of the form

$$
\frac{dy}{dx}+ay^2=bx^m
$$

Solutions exist when $\displaystyle m = 0\text{ or } -2\text{ or }\frac{-4k}{2k+1}\text{ or }\frac{-4k}{2k-1}\quad (k\in\mathbb Z_{\geqslant 1})$.

When $m = -2$, simply use the substitution $z = xy$.


## First-Order Implicit Differential Equations

All the methods mentioned above target explicit differential equations $y' = f(x,y)$. Below we consider first-order implicit equations where $y'$ has not been solved for:

$$
F(x, y, y') = 0
$$

Main idea: convert the implicit equation into one or more explicit equations, thereby reducing the problem to solving explicit equations.

Main method: **Parametric method**. Let $\displaystyle y' = \frac{dy}{dx} = p$, treat $p$ as a variable, and differentiate both sides to solve for $p$ and hence for $y$.

### Equations Solvable for x or y

#### Case 1

$$
y = f(x, y')
$$

---

**Solution**

Let $y' = p$, so $y = f(x, p)$. Differentiating both sides with respect to $x$ gives

$$
\begin{aligned}
p = y' = \frac{\partial f(x, p)}{\partial x} + \frac{\partial f(x, p)}{\partial p}\cdot\frac{dp}{dx}
\end{aligned}
$$

Using methods for first-order explicit equations, solve for $p = \varphi(x)$, and substitute it into $y = f(x, p)$ to obtain

$$
y = f(x, \varphi(x))
$$

Note: if there are multiple solutions, each one must be substituted in turn.

#### Case 2

$$
x = f(y, y')
$$

---

**Solution**

Let $y' = p$, so $x = f(y, p)$ and $\displaystyle \frac{dp}{dx} = \frac{dy}{dx}\cdot\frac{dp}{dy} = p\frac{dp}{dy}$. Differentiating both sides with respect to $x$ gives

$$
\begin{aligned}
1 &= \frac{\partial f(y, p)}{\partial y}\cdot\frac{dy}{dx}+\frac{\partial f(y, p)}{\partial p}\cdot \frac{dp}{dx}\\
1 &= p\left(\frac{\partial f(y, p)}{\partial y}+\frac{\partial f(y,p)}{\partial p}\cdot\frac{dp}{dy}\right)
\end{aligned}
$$

Using methods for first-order explicit equations, solve for $p = \varphi(y)$, and substitute it into $x = f(y, p)$ to obtain

$$
x = f(y, \varphi(y))
$$

Similarly, if there are multiple solutions, each one must be substituted in turn.

### Equations Not Explicitly Containing x or y

#### Case 1

$$
F(y, y') = 0
$$

---

**Solution**

Let $p = y'$, so $F(y, p) = 0$, which can be viewed as a curve in the $yOp$-plane. Suppose it has the parametric representation:

$$
\begin{cases}
y = \psi(t)\\ p = h(t)
\end{cases}
\Rightarrow
\begin{cases}
dy = \psi'(t)\,dt\\ dy = h(t)\,dx
\end{cases}
$$

Then we have

$$
\begin{aligned}
dx = \frac{\psi'(t)}{h(t)}\,dt
\Rightarrow
x = \int \frac{\psi'(t)}{h(t)}\,dt
\end{aligned}
$$

Hence we obtain the parametric representation

$$
\begin{cases}
x = \displaystyle\int \frac{\psi'(t)}{h(t)}\,dt\\ y = \psi(t)
\end{cases}
$$

#### Case 2

$$
F(x, y') = 0
$$

---

**Solution**

Let $p = y'$, so $F(x, p) = 0$, which can be viewed as a curve in the $xOp$-plane. Suppose it has the parametric representation:

$$
\begin{cases}
x = \varphi(t)\\p = h(t)
\end{cases}
\Rightarrow
\begin{cases}
dx = \varphi'(t)\,dt\\ dy = h(t)\,dx
\end{cases}
$$

Then we have

$$
dy = h(t)\varphi'(t)\,dt\Rightarrow y = \int h(t)\varphi'(t)\,dt
$$

Hence we obtain the parametric representation

$$
\begin{cases}
x = \varphi(t)\\
y = \displaystyle\int h(t)\varphi'(t)\,dt
\end{cases}
$$

## Approximate Solution Methods

For the initial value problem: $\begin{cases}\dfrac{dy}{dx} = f(x, y)\\y(x_0) = y_0\end{cases}$

there are two functional approximation methods and two numerical approximation methods below.

### Successive Approximations (Picard Iteration Methods)

Using the integral form of the initial value problem, $\displaystyle y = y_0 + \int_{x_0}^xf(\psi, y(\psi))\,d\psi$, we recursively generate the Picard sequence.

Under the Lipschitz condition, the Picard sequence converges.

$$
\begin{cases}
\varphi_0(x) = y_0\\
\displaystyle \varphi_n(x) = y_0 + \int^x_{x_0}f(\xi, \varphi_{n-1}(\xi))\,d\xi
\end{cases}
$$

Let the true solution be $\displaystyle \psi(x) = y_0+ \int_{x_0}^xf(\xi, \psi(\xi))\,d\xi$.

$$
\begin{aligned}
|\psi(x) - \varphi_0(x)| &= \left|\int_{x_0}^xf(\xi, \psi(\xi))\,d\xi\right|\leqslant \int_{x_0}^x\left|f(\xi, \psi(\xi))\right|\,d\xi\\
|\psi(x) - \varphi_1(x)| &= \left|\int_{x_0}^xf(\xi, \psi(\xi)) - f(\xi, \varphi_0(\xi))\right|\,d\xi\\
&\leqslant \int_{x_0}^x\left|f(\xi, \psi(\xi)) - f(\xi, \varphi_0(\xi))\right|\\
&\leqslant L\int_{x_0}^x|\psi(x) - \varphi_0(x)|\,d\xi\\
&\leqslant LM\int_{x_0}^x(\xi - x_0)\,d\xi\\
&\leqslant \frac{ML}{2!}(x - x_0)^2\\
&\leqslant \frac{ML}{2!}h^2
\end{aligned}
$$

where $L$ is the Lipschitz constant, satisfying $|f(x, y_1) - f(x, y_2)\leqslant L|y_1 - y_2|$ for all $(x, y_1), (x, y_2)\in R$, with $R$ being a neighborhood of the initial point, and $\displaystyle M = \max\limits_{(x, y)\in R}|f(x, y)|, h = \min(a, \frac{b}{M})$.

By mathematical induction, we obtain

$$
|\psi(x) - \varphi_n(x)| \leqslant \frac{ML^{n-1}}{n!}h^n
$$

This proves that the Picard sequence converges and also provides an **error estimate**.

The difficulty with the Picard sequence is that it requires repeated integration; after several iterations, the computation becomes very complex.

### Taylor Series Method

Directly attempt to compute the Taylor expansion of $y(x)$ at $x_0$:

$$
y(x) = \sum_{n=0}^{\infty}\frac{y^{(n)}(x_0)}{n!}(x-x_0)^n
$$

The **theoretical foundation** that justifies this expansion is not proved in the textbook, though the instructor mentioned Cauchy's theorem—which should be Cauchy's theorem in **7.1** of [Zhihu - Notes on Ordinary Differential Equations (8)](https://zhuanlan.zhihu.com/p/104265080) (I'm way too rusty at this).

Then compute term by term:

$$
\begin{aligned}
y(x_0) &= y_0\\
y'(x_0) &= f(x_0, y_0)\\
y''(x_0) &= \frac{d}{dx}f(x, y)\bigg|_{x = x_0} = f(x_0,y_0)\\
y'''(x_0) &= \frac{d}{dx}f(x, y) = (f_x(x, y) + f_y(x, y)f(x, y))\bigg|_{x = x_0} = f_x(x_0, y_0) + f_y(x_0,y_0)f(x_0, y_0)\\
y''''(x_0) &= \frac{d}{dx}(f_x(x, y) + f_y(x, y)f(x, y))\\
&= f_{xx}(x, y)+2f_{xy}(x, y)f(x, y)+f_{yy}(x, y)f^2(x, y)+f_x(x, y)f_y(x, y)+f_y^2(x, y)f(x,y)\bigg|_{x = x_0}\\
&= f_{xx}(x_0, y_0)+2f_{xy}(x_0,y_0)f(x_0,y_0)+f_{yy}(x_0, y_0)f^2(x_0,y_0)+f_x(x_0, y_0)f_y(x_0, y_0)+f_y^2(x_0, y_0)f(x_0, y_0)
\end{aligned}
$$

Then simply substitute these back into the Taylor expansion of $y(x)$.

The drawback of this method is that higher-order derivatives of $y$ are too difficult to compute, which leads to the method of undetermined coefficients below.

#### Method of Undetermined Coefficients (Power Series Method)

Since the higher-order derivatives of $y$ are hard to evaluate, we replace them with undetermined constants $a_n$. Let

$$
\begin{aligned}
y &= \sum_{n=0}^{\infty}\frac{y^{(n)}(x_0)}{n!}(x - x_0)^n = \sum_{n=0}^{\infty}a_n(x-x_0)^n\\
\text{then } y' &= \sum_{n=0}^{\infty}na_n(x-x_0)^{n-1}
\end{aligned}
$$

Substituting into $y' = f(x, y)$ gives

$$
\sum_{n=0}^{\infty}na_n(x-x_0)^{n-1} = f\left(x, \sum_{n=0}^{\infty}a_n(x-x_0)^n\right)
$$

To find the coefficient of a specific term in the polynomial expansion, you can use the [Multinomial Theorem](/posts/36121-en/).

Then find $a_n$ by comparing coefficients of like powers. This avoids computing the derivatives of $y$ directly.

---

The two methods below are numerical methods—that is, they approximate the function values at discrete points $x_0, x_1, \cdots, x_n$ without finding the closed-form function itself. (Finally, an approximate solution curve can be obtained via **curve fitting**.)

Both algorithms will be implemented in Python.

### Euler's Polygonal Method

To compute approximate values of the initial value problem at discrete points on the interval $[x_0, x_0+b]$,

we divide the interval into $n$ equal subintervals and set $h = \dfrac{b}{n}, x_k = x_0+kh\ (k=1,2,\cdots, n)$.

The idea behind Euler's polygonal method is that when $h$ is small, the slopes at $(x_i, y(x_i))$ and $(x_{i+1}, y(x_{i+1}))$ are approximately equal, i.e.,

$$
\begin{aligned}
y'(x_i) &= \frac{y(x_{i+1}) - y(x_i)}{h}\\
\Rightarrow y(x_{i+1}) &= y(x_i)+hy'(x_i)\\
\Rightarrow y(x_{i+1}) &= y(x_i)+hf(x_i, y_i)
\end{aligned}
$$

Essentially, it uses the tangent line at the current point to estimate the position of the next point (the idea feels quite similar to **Newton's method**), namely:

$$
\begin{aligned}
y_0&=\text{initial value}\\
y_1&=y_0+hf(x_0,y_0)\\
y_2&=y_1+hf(x_1, y_1)\\
&\ \ \vdots\\
y_n&=y_{n-1} + hf(x_{n-1}, y_{n-1})
\end{aligned}
$$

![Euler's Method](https://img10.360buyimg.com/ddimg/jfs/t1/166120/36/26952/22532/6169387bE44480470/9b85da2da402afc3.png)

Euler's polygonal method only uses the slope at $(x_i, y_i)$ to estimate $x_{i+1}, y_{i+1})$, so we can see the error can still be quite large. What happens if we use the slopes at two points instead?

Let $k_1 = f(x_i, y_i), k_2 = f(x_i+h, y_i+k_1h)$. It is easy to see that $k_2$ is simply the slope at $(x_{i+1}, y_{i+1})$ given by Euler's polygonal method. If we instead compute $y_{i+1}$ using the arithmetic mean of $k_1$ and $k_2$, shouldn't the result look much better? That is,

$$
y_{i+1} = y_i + h\cdot \frac{k_1+k_2}{2}
$$

![Improved Euler's Method](https://img12.360buyimg.com/ddimg/jfs/t1/215741/18/493/26464/61693879E095d9be7/a02f0f5aa6ebc9c8.png)

### Runge-Kutta

The idea behind Runge-Kutta comes from the improved Euler's method: if the slope can be improved by taking the average of $k_1,k_2$, why not use a weighted average instead?

Thus, we introduce weighting parameters and write the system:

$$
\begin{cases}
y_{i+1} = y_i+h(\lambda_1k_1+\lambda_2k_2) &\text{(1)}\\
k_1 = f(x_1,y_1) &\text{(2)}\\
k_2 = f(x_i+ph, y_i+phk_1) &\text{(3)}
\end{cases}
$$

The derivation proceeds in three steps:

1. Perform a second-order Taylor expansion of $k_2$ around $x_i$ ([Zhihu - Taylor Expansion of Multivariable Functions](https://zhuanlan.zhihu.com/p/33316479)).

$$
\begin{aligned}
k_2 &= f(x_i+ph, y_i+phk_1)\\
&= f(x_i, y_i) + phf_x\bigg|_{x=x_i}+phk_1f_y\bigg|_{x=x_i}+O(h^2)\\
&= f(x_i, y_i) + ph(f_x+y'f_y)\bigg|_{x=x_i}+O(h^2)\\
&= y'(x_i) + phy''(x_i) + O(h^2)
\end{aligned}
$$

2. Substitute $k_1,k_2$ back into $(1)$.

$$
\begin{aligned}
y_{i+1} = y(x_{i+1}) &= y_i+h(\lambda_1y'(x_i)+\lambda_2y'(x_i)+\lambda_2phy''(x_i))+O(h^2)\\
&= y(x_i) + (\lambda_1 + \lambda_2)hy'(x_i) + \lambda_2ph^2y''(x_i) + O(h^2)
\end{aligned}
$$

3. Perform a second-order Taylor expansion of $y$ around $x_i$ and evaluate at $x_{i+1}$.

$$
\begin{aligned}
y_{i+1} = y(x_{i+1}) &= y(x_i) + hy'(x_i) + \frac{h^2}{2}y''(x_i) + O(h^2)
\end{aligned}
$$

By comparing coefficients, we obtain:

$$
\begin{cases}
\lambda_1+\lambda_2 = 1\\
\lambda_2p = \dfrac{1}{2}
\end{cases}
$$

This system does not have a unique solution, and the improved Euler's method corresponds to one particular solution $\begin{cases}\lambda_1 = \lambda_2 = \dfrac{1}{2}\\p=1\end{cases}$, which also shows that Euler's polygonal method can reach at most **second-order** accuracy.

The example above is second-order. By evaluating at more intermediate points between $x_i$ and $x_{i+1}$, introducing more parameters, and choosing a set of particular solutions, we can achieve higher-order accuracy—that is the principle behind the **Runge-Kutta** method.

[Zhihu - Runge-Kutta Formula](https://zhuanlan.zhihu.com/p/60864353) derives the third-order version; even there, the first-step Taylor expansion is only carried out to second order because the third order is genuinely messy, yet it already shows how intricate the derivation is.

Below is the **classical fourth-order Runge-Kutta** formula.

$$
\begin{cases}
y_{i+1} = y_i + \dfrac{h}{6}(k_1+2k_2+2k_3+k_4)\\
k_1=f(x_i, y_i)\\
k_2=f(x_i + \dfrac{h}{2}, y_i + \dfrac{h}{2} k_1)\\
k_3 = f(x_i + \dfrac{h}{2}, y_i + \dfrac{h}{2} k_2)\\
k_4 = f(x_i + h, y_i + hk_3)\\
y_0 = y(x_0)
\end{cases}
$$

![Runge-Kutta](https://img12.360buyimg.com/ddimg/jfs/t1/107207/18/17927/33939/61693879E973e28dc/707f46c010076b0d.png)

The difference is clearly visible.

### Python Implementation & Plotting Code

All three figures above are based on the initial value problem

$$
\begin{cases}
y' = 1+(y-x)^2\\
y(0) = 0.5
\end{cases}
$$

Python plotting, based on the two standard packages `numpy` and `matplotlib.pyplot`.

```python
import numpy as np
import matplotlib.pyplot as plt

# plt.rcParams['font.family'] = 'SimSun' # 修改字体为宋体
ax = plt.subplot(111)

def Euler_Method():
    # 存储数值解
    X = list()
    Y = list()

    # Euler Method
    y = y0
    for x in np.arange(x0, end, h):
        X.append(x)
        Y.append(y)
        k = f(x, y)
        y = y + k * h
    ax.plot(X, Y, 'b.')
    # 用多项式拟合
    return np.polyfit(X, Y, 10)

def Euler_Mid_Method():
    # 存储数值解
    X = list()
    Y = list()

    # Euler Method
    y = y0
    for x in np.arange(x0, end, h):
        X.append(x)
        Y.append(y)
        k1 = f(x, y)
        k2 = f(x + h, y + k1 * h)
        y = y + (k1 + k2) / 2 * h
    ax.plot(X, Y, 'g.')
    # 用多项式拟合
    return np.polyfit(X, Y, 12)

def Runge_Kutta_Classic():
    # 存储数值解
    X = list()
    Y = list()

    y = y0
    # 4阶经典Runge Kutta算法
    for x in np.arange(x0, end, h):
        X.append(x)
        Y.append(y)
        k1 = f(x, y)
        k2 = f(x + h/2, y + h/2 * k1)
        k3 = f(x + h/2, y + h/2 * k2)
        k4 = f(x + h, y + h * k3)
        y = y + h/6 * (k1+2*k2+2*k3+k4)
    ax.plot(X, Y, 'c.')
    # 用多项式拟合
    return np.polyfit(X, Y, 12)


# 初始值
x0 = 0
y0 = x0 + 1/(2-x0)
# 终点
end = 2
# 步长
h = 0.1
# 微分函数
f = lambda x, y: 1 + (y - x)**2

f1 = Euler_Method()
f2 = Euler_Mid_Method()
f3 = Runge_Kutta_Classic()

# 正解曲线
x = np.arange(0, 2, 0.0001)
y = x + 1 / (2 - x)
# 数值拟合曲线
y1 = np.polyval(f1, x)
y2 = np.polyval(f2, x)
y3 = np.polyval(f3, x)

ax.axis([0, 2, 0, 20])
ax.plot(x, y, 'r', label = 'Answer')
ax.plot(x, y1, 'b', label = 'Euler_Method')
ax.plot(x, y2, 'g', label = 'Improve_Euler_Method')
ax.plot(x, y3, '--c', label = 'Runge_Kutta_Classic')
plt.legend(loc = 2)
plt.savefig('fig.png')
plt.show()
```