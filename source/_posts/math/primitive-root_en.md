---
title: Properties and Applications of Primitive Roots
hide: true
lang: en
math: true
category:
  - Math
tags:
  - Primitive Root
abbrlink: 30216-en
date: 2021-08-11 22:28:12
index_img:
banner_img:
---

**Note:** Throughout this article, $(a,b)=gcd(a,b)$ and $[a,b]=lcm(a,b)$—just out of habit `(*/ω＼*)`.

# Multiplicative Order (Index)

## Definition

Suppose $(a, m) = 1$. By Euler's theorem, $a^{\varphi(m)} \equiv 1 \pmod m$, so the congruence $a^x\equiv 1 \pmod m$ has at least one solution.

Define the **multiplicative order** (or **order**) of $a$ modulo $m$, denoted by $\delta_m(a)$, as the smallest positive integer solution to this congruence:

$$
\delta_m(a) := \min\{x : a^x \equiv 1 \pmod m\}
$$

## Properties

---

### Proposition 1
> Proposition 1: $a^1,a^2,\ldots,a^{\delta_m(a)}$ are pairwise incongruent modulo $m$.

**Proof:** Suppose for contradiction that $\exists i,j\in [1, \delta_m(a)] \text{ and } i < j$ such that $a^i \equiv a^j \pmod m$. Then $a^{j-i}\equiv 1\pmod m$, so $\delta_m(a)\leqslant j-i$, contradicting $\delta_m(a) \geqslant j$.

**QED**

---
### Proposition 2
> Proposition 2: If $a^n\equiv 1\pmod m$, then $\delta_m(a) \mid n$.

**Proof:** Dividing $n$ by $\delta_m(a)$ with remainder gives
$$
n = q\cdot\delta_m(a)+r, 0\leqslant r < \delta_m(a)
$$
Suppose for contradiction that $r > 0$. Then $a^{n}\equiv a^{q\cdot\delta_m(a)+r}\equiv a^r\equiv 1\pmod m$,

so $\delta_m(a) \leqslant r$, contradicting $r < \delta_m(a)$.

**QED**

---
### Corollary 3
> Corollary 3: $a^p\equiv a^q \pmod m\Rightarrow p \equiv q \pmod{\delta_m(a)}$

**Proof:** $a^p\equiv a^q\pmod m\Rightarrow a^{p-q}\equiv 1\pmod m$

By **Proposition 2**, $\delta_m(a)\mid (p-q)\Rightarrow p\equiv q \pmod{\delta_m(a)}$.

**QED**

---

Below are two propositions concerning **arithmetic operations** on orders.
### Proposition 4
> Proposition 4: If $(a, m)=(b, m)=1$, then $\delta_m(ab) = \delta_m(a)\delta_m(b)\iff (\delta_m(a),\delta(m)b) = 1$.

**Proof:** "$\Rightarrow$" Since $a^{\delta_m(a)}\equiv b^{\delta_m(b)}\equiv 1\pmod m$,

we have $(ab)^{[\delta_m(a), \delta_m(b)]}\equiv 1\pmod m$. By **Proposition 2**:
$$
\begin{gathered}
\delta_m(a)\delta_m(b)=\delta_m(ab)\mid [\delta_m(a),\delta_m(b)]=\frac{\delta_m(a)\delta_m(b)}{(\delta_m(a),\delta_m(b))}\\
\Rightarrow(\delta_m(a),\delta_m(b)) = 1
\end{gathered}
$$

"$\Leftarrow$" Since $(ab)^{\delta_m(ab)} \equiv 1\pmod m$,

we have $(ab)^{\delta_m(ab)\delta_m(b)}\equiv a^{\delta_m(ab)\delta_m(b)}\equiv 1\pmod m$.

Hence $\delta_m(a)\mid \delta_m(ab)\delta_m(b)\Rightarrow \delta_m(a)\mid\delta_m(ab)$.

Similarly, $\delta_m(b)\mid \delta_m(ab)$,

$\Rightarrow \delta_m(a)\delta_m(b)\mid \delta_m(ab)$

Moreover, $(ab)^{\delta_m(a)\delta_m(b)} \equiv 1\pmod p\Rightarrow \delta_m(ab)\mid\delta_m(a)\delta_m(b)$.

Therefore, $\delta_m(ab)=\delta_m(a)\delta_m(b)$.

**QED**

---

### Proposition 5
> Proposition 5: $\delta_m(a^k)=\frac{\delta_m(a)}{(\delta_m(a), k)}$

**Proof:** Since $a^{k\cdot\delta_m(a^k)}\equiv 1\pmod m$,

we have $\delta_m(a)\mid k\cdot\delta_m(a^k)\Rightarrow \frac{\delta_m(a)}{(\delta_m(a),k)}\mid \delta_m(a^k)$.

Moreover, $(a^k)^\frac{\delta_m(a)}{(\delta_m(a), k)}\equiv a^{\delta_m(a)\frac{k}{(\delta_m(a),k)}}\equiv 1\pmod m\Rightarrow \delta_m(a^k)\mid \frac{\delta_m(a)}{(\delta_m(a), k)}$.

Therefore, $\delta_m(a^k)=\frac{\delta_m(a)}{(k, \delta_m(a))}$.

**QED**

---

# Primitive Roots

## Definition

For $(a, m)=1$, $a$ is a primitive root modulo $m$ $\iff \delta_m(a)=\varphi(m)$.

## Primitive Root Criterion

> **Proposition 1 (Primitive Root Criterion)**: Suppose $m \geqslant 3$ and $\gcd(a,m)=1$. Then $a$ is a primitive root modulo $m$ if and only if for every prime factor $p$ of $\varphi(m)$, we have $a^{\frac{\varphi(m)}{p}}\not\equiv 1\pmod m$.

**Proof:** Necessity is clear; we prove sufficiency below.

Suppose $a$ is not a primitive root modulo $m$. Then there exists some $t<\varphi(p)$ such that $a^t\equiv 1\pmod{m}$.

By **Bézout's identity**, there exist integers $k,x$ satisfying $kt=x\varphi(m)+\gcd(t,\varphi(m))$.

By **Euler's theorem**, $a^{\varphi(m)}\equiv 1\pmod{m}$, so:

$$
1\equiv a^{kt}\equiv a^{x\varphi(m)+\gcd(t,\varphi(m))}\equiv a^{\gcd(t,\varphi(m))}\pmod{m}
$$

Since $\gcd(t, \varphi(m)) \mid \varphi(m)$ and $\gcd(t, \varphi(m))\leqslant t < \varphi(m)$,

there exists a prime factor $p$ of $\varphi(m)$ such that $\gcd(t, \varphi(m)) \mid \frac{\varphi(m)}{p}$.

Then $a^{\frac{\varphi(m)}{p}}\equiv a^{(t, \varphi(m))}\equiv 1\pmod{m}$, contradicting our assumption.

Hence the supposition is false, and the proposition holds.

**QED**

## Existence Conditions

> **Proposition 2 (Existence of Primitive Roots)**: A primitive root modulo $m$ exists $\iff m=1,2,4,p^\alpha,2p^\alpha$, where $\alpha\geqslant 1$ and $p$ is an odd prime.

Proof: Splitting this into cases is quite involved; see [Primitive Root Existence Theorem (OI Wiki)](https://oi-wiki.org/math/number-theory/primitive-root/#_7).

## Order of Magnitude of the Smallest Primitive Root

[Wang Yuan](https://baike.baidu.com/item/%E7%8E%8B%E5%85%83/17475) proved in $1959$ that if a primitive root modulo $m$ exists, then the smallest primitive root is on the order of at most $m^{0.25}$. The proof is omitted.

# Applications

## Finding All Primitive Roots Modulo m

Example problem: [Luogu P6091 [Template] Primitive Root](https://www.luogu.com.cn/problem/P6091)

By [Proposition 5](./#proposition-5) on the properties of multiplicative order, if $a$ is a primitive root modulo $m$, then for all $k\in [1, \varphi(m)]$ with $(k, \varphi(m))=1$, we have:
$$
\delta_m(a^k) = \frac{\delta_m(a)}{(k, \delta_m(a))} = \frac{\varphi(m)}{(k, \varphi(m))} = \varphi(m)
$$
Hence there are $\varphi(\varphi(m))$ primitive roots modulo $m$ in total.

Furthermore, by [Proposition 1](./#proposition-1) on the properties of multiplicative order, the powers $a^k$ are pairwise distinct, so all other primitive roots can be generated from a single one.

Since the smallest primitive root is at most on the order of $m^{0.25}$, we can find the first primitive root by brute-force enumeration and then use it to generate all the remaining ones.
{% spoiler Code %}
```c++
int phi[N], prim[N], cnt, A[N], ans[N];
bool vis[N], chk[N];
void Euler(int n) {//Euler筛
    phi[1] = 1;
    for (int i = 2; i <= n; i++) {
        if (!vis[i]) {
            prim[++cnt] = i;
            phi[i] = i - 1;
            int tmp = i;
            //顺便处理p^alpha,2p^alpha的情况
            while (tmp <= n && i >= 3) {
                if (tmp <= n) chk[tmp] = 1;
                if (tmp << 1 <= n) chk[tmp << 1] = 1;
                tmp *= i;
            }
        }
        for (int j = 1; j <= cnt && i * prim[j] <= n; j++) {
            int p = prim[j];
            vis[i * p] = 1;
            if (i % p == 0) {
                phi[i * p] = phi[i] * p;
                break;
            } else phi[i * p] = phi[i] * phi[p];
        }
    }
}
signed main() {
    chk[1] = chk[2] = chk[4] = 1;
    Euler(1e6);
    read(T);
    while (T--) {
        read(n), read(m);
        //没有原根
        if (!chk[n]) {printf("0\n\n"); continue;}
        //特判两个原根为1的
        if (n == 1 || n == 2) {
            printf("%lld\n", 1);
            if (m == 1) printf("1\n");
            else putchar('\n');
            continue;
        }
        //A存所有的phi(m)/p
        A[0] = 0;
        for (int i = 1; i <= cnt && prim[i] <= phi[n]; i++) {
            int p = prim[i];
            if (phi[n] % p == 0) A[++A[0]] = phi[n] / p;
        }
        //找到一个g就直接退出
        int g;
        for (g = 2; g <= n; g++) if (gcd(g, n) == 1) {
            bool fg = 0;
            for (int j = 1; j <= A[0]; j++) {
                if (ksm(g, A[j], n) == 1) {
                    fg = 1;
                    break;
                }
            }
            if (fg) continue;
            else break;
        }
        ans[0] = 0;
        //开始生成其他的原根
        for (int i = 1; i <= phi[n]; i++) if (gcd(i, phi[n]) == 1)
            ans[++ans[0]] = ksm(g, i, n);
        //原根从小到大输出
        sort(ans + 1, ans + 1 + ans[0]);
        printf("%lld\n", phi[phi[n]]);
        for (int i = m; i <= ans[0]; i += m) printf("%lld ", ans[i]);
        putchar('\n');
    }
    return 0;
}
```
{% endspoiler %}

## Example Problems

### ABC212 G

[G - Power Pair](/posts/4194-en/#g-power-pair)
