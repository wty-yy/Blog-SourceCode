---
title: Bitwise Operation Identities
hide: true
lang: en
math: true
category:
  - Math
tags:
  - Bitwise Operations
abbrlink: 20654-en
date: 2021-08-30 16:18:25
index_img:
banner_img:
---

After solving several interactive problems on Codeforces, I noticed that many of them involve bitwise operations—and the key to solving them is recognizing the underlying bitwise identities. Below are some useful identities relating bitwise operations and addition:

# Results

Here are two fundamental identities:

$$
\begin{aligned}
(a|b)&=(a\&b)+(a\oplus b)\\
a+b&=2(a\&b)+(a\oplus b)
\end{aligned}
$$

Here is a brief proof sketch (all numbers below are in binary):

```c++
a=110=100+10=(a-(a&b))+(a&b)
b=011=001+10=(b-(a&b))+(a&b)   //先将 a&b 部分拆出来
//不难发现下面式子
a+b-2*(a&b)=100+001=a^b=(a|b)-(a&b)
//于是就可以很容易得出上面两个式子了
```

Corollaries:

$$
\begin{aligned}
a+b&=(a|b)+(a\&b)\\
a+b&=2(a|b)-(a\oplus b)\\
\end{aligned}
$$

The following identity also follows easily:

$$
a\oplus b=(a|b)\oplus(a\&b)
$$

# Applications

1. [CF1556D. Take a Guess](/posts/23754-en/#d-take-a-guess)

2. [CF1451E. Bitwise Queries](/posts/16773-en/)
