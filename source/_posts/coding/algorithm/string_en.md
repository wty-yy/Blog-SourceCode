---
title: String Algorithms
hide: true
lang: en
math: true
category:
  - coding
  - algorithm
tags:
  - String
abbrlink: 12920-en
date: 2023-05-30 11:02:49
index_img:
banner_img:
---

# Strings

## Trie

[UVA - 1401 - Remember the Word - Trie + DP](https://vjudge.net/problem/UVA-1401), [UVA - 11732 - "strcmp()" Anyone? - Trie](https://vjudge.net/problem/UVA-11732)

```cpp
#define reset(A) memset(A, 0, sizeof(A))
const int maxnode = ...;
const int maxc = ...;
struct Trie {
    // 如果字符集较大可以考虑用map<char, int> ch[maxnode]代替
    int ch[maxnode][maxc], val[maxn], sz;  // 注意：这里数组全部为int
    void init() { sz = 1; val[0] = 0; reset(ch[0]); }  // 根节点默认为0,根据情况初始化val[0]
    int id(char c) { return c - 'a'; }  // 将字符转为索引
    void insert(char *s, int v) {
        int p = 0;
        for (int i = 0; s[i]; i++) {
            int c = id(s[i]);
            if (!ch[i][c]) {
                val[sz] = 0; reset(ch[sz]);
                ch[i][c] = sz;
            }
            p = ch[i][c];
        }
        val[p] = v;
    }
    int query(char *s, ...) {...}  // 思路与insert类似，都是顺序查找
}trie;
```

## KMP

The main idea of KMP is to compute the failure position `fail[i]` for every position in the pattern string. In other words, `fail[i]` represents the length of the longest proper prefix of `s[0,...,i-1]` that is also a suffix of `s[0,...,i-1]` (with length less than `i`), i.e., `fail[i] = max{k:s[0,...,k-1] = s[i-k,...,i-1], k < i}`. It is constructed via a DP + greedy approach that computes `fail[i+1]` from `fail[i]`.

Practice problem: [UVA - 1328 - Period - Finding the Minimum Period of a String with KMP](https://vjudge.net/problem/UVA-1328). This problem highlights an important property of KMP:

> When `(i-fail[i])|i` (`a|b` means `a` divides `b`), `i-fail[i]` is the length of its minimum period.

```cpp
const int maxn = 1e6 + 10;
struct KMP {
    int fail[maxn];
    void getfail(char *P) {
        fail[0] = fail[1] = 0;
        for (int i = 1; P[i]; i++) {
            int j = fail[i];
            while (j && P[i] != P[j]) j = fail[j];
            fail[i+1] = (P[i] == P[j]) ? j+1 : 0;  // 第i位的计算得到的是i+1位的失配位置
        }
    }
    void find(char *T, char *P) {
        getfail(P);
        for (int i = 0, j = 0; T[i]; i++) {
            while (j && T[i] != P[j]) j = fail[j];
            if (T[i] == P[j]) j++;
            if (!P[j]) printf("%d\n", i-j+2);
        }
    }
}kmp;
```

## Aho-Corasick Automaton

The Aho-Corasick (AC) automaton combines a Trie with the KMP algorithm, turning KMP's failure jumps into failure-edge transitions.

```cpp
// 在主程序中记得执行ac.init()进行初始化，否则程序输出全是0
struct AhoCorasickAutomaton {
    int ch[maxnode][26], sz, val[maxnode];  // Trie part
    void init() { sz = 1, val[0] = 0, reset(ch[0]); }
    int id(char c) { return c - 'a'; }
    void insert(char *s, int v) {
        int p = 0;
        for (int i = 0; s[i]; i++) {
            int c = id(s[i]);
            if (!ch[p][c]) {
                val[sz] = 0, reset(ch[sz]);
                ch[p][c] = sz++;
            }
            p = ch[p][c];
        }
        // 对于同一个串，如果有多个重复指标，选择第一个作为代表元representation
        if (val[p]) repr[v] = val[p];
        else val[p] = v, repr[v] = v;
    }
    int q[maxnode], tail, last[maxnode], fail[maxnode], cnt[maxnode];  // AC part
    void getfail() {
        tail = -1; fail[0] = 0;
        for (int c = 0; c < 26; c++) {
            int v = ch[0][c];
            if (v) q[++tail] = v, last[v] = fail[v] = cnt[v] = 0;
        }
        for (int head = 0; head <= tail; head++) {  // 用广度优先搜索完成fail数组创建，可以理解为拓朴排序
            int u = q[head];  // i
            for (int c = 0; c < 26; c++) {
                int v = ch[u][c];  // i+1
                if (!v) { ch[u][c] = ch[fail[u]][c]; continue; }
                q[++tail] = v;
                int p = fail[u];  // j
                while (p && !ch[p][c]) p = fail[p];
                fail[v] = ch[p][c];  // fail[i+1] = (P[i] == P[j]) ? j+1 : 0;
                last[v] = val[fail[v]] ? fail[v] : last[fail[v]];  // 以u节点作为后缀能匹配的最长的模式串(不包含u自身)
                cnt[v] = 0;
            }
        }
    }
    void find(char *T) {
        getfail();
        for (int i = 0, j = 0; T[i]; i++) {
            int c = id(T[i]);
            j = ch[j][c];
            if (val[j]) cnt[j]++;
            else if (last[j]) cnt[last[j]]++;
        }
        getcnt();
    }
    // 这部分可用dfs实现，但是速度为N*M(N为文本串长度，M为模式串最大长度)，以下利用拓扑序可以maxnode时间下完成
    void getcnt() {
        for (int i = tail; i >= 0; i--) {  // 通过反向遍历拓扑序，完成cnt信息向last元的信息转移
            int u = q[i];
            cnt[last[u]] += cnt[u];
        }
        for (int i = 0; i < sz; i++) if (val[i]) ans[val[i]] = cnt[i];
    }
}ac;

```

## Suffix Array

[UVA - 11107 - Life Forms - Longest Common Substring (>n/2) Across Multiple Texts](https://vjudge.net/problem/UVA-11107), [HDU - 6704 - K-th occurrence - Suffix Array RMQ + Binary Search + Persistent Segment Tree](https://vjudge.net/problem/HDU-6704)

**Suffix array** `sa[i]`: stores the starting index of the suffix with rank `i`. **Rank array** `rk[i]`: stores the rank of the suffix starting at index `i`. They are inverses of each other: `sa[rk[i]]=rk[sa[i]]=i`. Using prefix doubling, at each step we compute the rank array $rk_k$ for prefixes of length $1,2,\cdots,2^k$ of all suffixes; once $2^k\geqslant n$, we have $rk_k = rk$.

By exploiting the decomposability of string order (which enables radix sort): to compare the order of two strings $s,t$ ($s\sim t$) using prefix length $k$, we only need to compare the pairs $(s[0...k),t[0...k))\sim (s[k...n), t[k...n))$. Thus, prefix doubling reduces string comparison to sorting pairs formed by corresponding entries of $rk_k$ and $rk_k-k$ (where $rk_k-k$ denotes shifting every element in the $rk_k$ array left by $k$ positions).

Because the character alphabet has a bounded value range, these pairs can be sorted via radix sort. This gives an $\mathcal{O}(n\log n)$ time algorithm for constructing the suffix array with $\mathcal{O}(4n)$ space, consisting of two auxiliary arrays `t[],t2`, one bucket array `c[]`, and the suffix array `sa[]`.

**Height array** `height[i]`: stores the Longest Common Prefix (LCP) of the suffixes ranked `i` and `i-1`, i.e., the LCP length of `sa[i-1]` and `sa[i]`. It is used to find the LCP of any two suffixes `j,k`: assuming without loss of generality that `rk[j]<rk[k]`, we can reduce the query via `height[]` to a range minimum problem—finding the minimum of `height[rk[j]+1],height[rk[j]+2],...,height[rk[k]]`.

Computing `height[]` leverages an elegant property: `height[rk[i]] >= height[rk[i-1]]-1` (note carefully that `height[rk[i]]` is the LCP of the suffixes ranked `rk[i]` and `rk[i]-1`). The explanation is straightforward and relies on the fact that suffixes `i-1` and `i` differ only by their first character. Consider `height[rk[i-1]]`: by the definition of `height`, the LCP of `i-1` and `k:=sa[rk[i-1]-1]` is `height[rk[i-1]]`. Since `i` is obtained by removing the first character from `i-1`, removing the first character from `k` gives `k+1`. We observe that the LCP of `i` and `k+1`, which is `height[rk[i-1]]-1`, must be less than or equal to the LCP of `i` and `sa[rk[i]-1]` (since the rank of `k+1=sa[rk[i-1]-1]+1` is at most `rk[i]`: because `k` has a smaller rank than `i-1`, `k+1` has a smaller rank than `i`). Hence, `height[rk[i]] >= height[rk[i-1]]-1`.

```cpp
const int maxn = 1e6 + 10;
#define resetn(A, n) memset(A, 0, sizeof(A[0]) * n)     // 使用memset重置桶,速度优于for

struct SA {
    char *s;
    int n, sa[maxn], t[maxn*2], t2[maxn*2], c[maxn];
    void init(char *T) { s = T; n = strlen(s); }
    void build_sa(int m = 256) {
        int i, *x = t, *y = t2;
        resetn(c, m);  // 重置桶
        for (i = 0; i < n; i++) c[x[i] = s[i]]++;       // 将rk1赋值到x并加入桶
        for (i = 1; i < m; i++) c[i] += c[i-1];         // 桶排序
        for (i = n-1; i >= 0; i--) sa[--c[x[i]]] = i;   // 桶排序一定要反向枚举下标i,可以保证对于相同x[i],下标小的i排在前面
        for (int k = 1; k < n; k <<= 1) {               // 倍增排序长度k,现在x[]就是rkk
            int p = 0;                                  // 当前第二关键字的排名p,接下来构造y[i]为第二关键字的第i大的编号(第二关键字的sa数组)
            for (i = n-1; i >= n-k; i--) y[p++] = i;    // 将rkk向左平移k个后,右端空位的排名从大到小,处理第二关键字在rkk[n,...,n+k)的排名编号(因为前缀完全相同的字符,如果长度更短,则排名应该更靠前,而更短的前缀对应第二关键则的位置更靠右,所以排名是从大到小进行,以aaaa为例解释)
            for (i = 0; i < n; i++) if (sa[i] >= k) y[p++] = sa[i] - k;  // 将sa[i]向左平移k后即可得到第二关键字在rkk[k...n)的排名编号
            resetn(c, m);                               // 重置桶
            for (i = 0; i < n; i++) c[x[i]]++;          // 将第一关键字加入桶
            for (i = 1; i < m; i++) c[i] += c[i-1];     // 桶排序
            for (i = n-1; i >= 0; i--) sa[--c[x[y[i]]]] = y[i];  // 首先按照第一关键字x[]排序,如果x相同,则第二关键字小的排在前面,获得rk_2k的sa数组
            swap(x, y);                                 // 交换指针,用y表示rkk,接下来构造x[]为rk_2k,难点就在于要去重
            p = 1; x[sa[0]] = 0;                        // p为当前去重后的排名,第一个元素的排名一定是0
            for (i = 1; i < n; i++)                     // 后续元素的值与前一个元素值判断是否相同,若相同则沿用之前的排名
                x[sa[i]] = (y[sa[i]] == y[sa[i-1]] && y[sa[i]+k] == y[sa[i-1]+k]) ? p-1 : p++;  // 利用rk[sa[i]]=i',只不过后面的排名中的i'是经过去重后的,
            if (p == n) break;                          // 如果排名两两不重,则说明第一关键字已经完全区分所有后缀了,也就是所有后缀的2k长度的前缀就可以将他们完全区分开了
            m = p;                                      // 新的x[]的值域就是当前去重后的排名总数
        }
    }
    int rank[maxn], height[maxn];
    void get_height() {
        for (int i = 0; i < n; i++) rank[sa[i]] = i;    // 利用rk与sa互逆
        for (int i = 0, k = 0; i < n; i++) {            // 根据逐一构建height[rk[i]]:排名为rk[i]的高度(rk[i]和rk[i]-1的LCP)
            if (k) k--;                                 // 根据height[rk[i]]>=height[rk[i]-1]-1的性质
            if (rank[i]) {								// 如果rank[i]不是0
                int j = sa[rank[i]-1];                  // 利用sa[]找到排名为rk[i]-1的后缀编号
                while (s[i+k] == s[j+k]) k++;           // 若前缀相同继续增加高度
            }
            height[rank[i]] = k;
        }
    }
}sa;
```

```cpp
ababa               aabaaaab                    aaaa          		// 三个例子
sa: 5 3 1 4 2       sa: 4 5 6 1 7 2 8 3         sa: 4 3 2 1   
height  sorted      height  sorted              height  sorted
0       a           0       aaaab               0       a     
1       aba         3       aaab                1       aa    
3       ababa       2       aab                 2       aaa   
0       ba          3       aabaaaab            3       aaaa  
2       baba        1       ab         
                    2       abaaaab    
                    0       b          
                    1       baaaab     
```

## Hash

Representing the suffixes of a string as numbers in base $x$ yields their hash values. For instance, the hash values at each position of `12345` in base $10$ ($0$-indexed) are:
$$
H(0) = 54321, H(1) = 4321, ...,H(4) = 5
$$
That is, $H(i) = H(i) + H(i+1)\cdot x = s(N-1)x^{N-i+1}+s(N-2)x^{N-i}+\cdots+s(i)$. Extracting the hash of the substring starting at $i$ of length $L$ gives $H(i, L) = H(i) - H(i+L-1)\cdot x^{L} =  s(i+L)x^{L-1}+\cdots+s(i)$, and we can test whether two substrings are identical via:
$$
H(i,L) = H(j,L)\iff s(i,...,i+L-1)=s(j,...,j+L-1)
$$

> Hash values do not necessarily have to be defined using suffixes; they can be defined analogously using prefixes.

```cpp
typedef unsigned long long ULL;  // 使用自然溢出

struct StrHash {
    ULL n, H[maxn], xp[maxn], x = 2027;  // xp表示x^power，x为进制数
    StrHash() { xp[0] = 1; for (int i = 1; i < maxn; i++) xp[i] = xp[i-1] * x; }
    void init(char *s) {  // 初始化字符串s的hash数组: H
        n = strlen(s); H[n] = 0;
        for (int i = n-1; i >= 0; i--) H[i] = H[i+1] * x + s[i];
    }
    ULL hash(int l, int r) { return H[l] - H[r+1] * xp[r-l+1]; }  // 获取s[l,...,r]的hash值
}shash;

char s[maxn];
int rank[maxn], hash[maxn];  // 这两个变量名都和std重名了，需要删掉using namespace std;
int check(int L) {  // 判断字符串s中长度为L的子串的最大出现次数
    int mx = 0, tot = 0;
    for (int i = 0; i < n-L+1; i++) {
        rank[i] = i;
        hash[i] = shash.hash(i, i + L - 1);
    }
    std::sort(rank, rank+n-L+1, [](int &a, int &b){ return hash[a] == hash[b] ? a < b : hash[a] < hash[b]; });  // lambda函数，获得排序后的hash值下标: rank数组
    for (int i = 0; i < n-L+1; i++) {
        if (i == 0 || hash[rank[i]] != hash[rank[i-1]]) tot = 0;  // 判断相邻的hash是否一样就可以得到有多少个长度为L的相同的子串个数
        mx = std::max(mx, ++tot);
    }
    return mx;
}

```

## Manacher

Manacher's algorithm computes the length of the longest palindromic substring. Like KMP, it is a DP-based method that avoids re-scanning already visited characters to achieve linear time complexity. Because palindromes can have either odd or even length, for an original string of length $L$ we pad it as follows so that the resulting string has length $2L+2$:
$$
\begin{gathered}
\text{Original}:12212321\\
\text{Padded}:\$\#1\#2\#2\#1\#2\#3\#2\#1\#
\end{gathered}
$$

| T    | $    | #    | 1    | #    | 2    | #    | 2    | #    | 1    | #    | 2    | #    | 3    | #    | 2    | #    | 1    | #    |
| ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- | ---- |
| f    | 1    | 1    | 2    | 1    | 2    | 5    | 2    | 1    | 4    | 1    | 2    | 1    | 6    | 1    | 2    | 1    | 2    | 1    |

Let $f(i)$ denote the maximum palindrome radius centered at $T(i)$ in the padded string $T$ (where the radius includes the center itself). It is easy to see that the maximum palindrome length in the original string at the corresponding position $S(i/2-1)$ is $f(i)-1$. Intuitively, if we shift every character on the left half one position to the right to fill the `#` positions and drop the leftmost `#`, we obtain the exact maximum palindrome length in the original string.

Suppose the rightmost endpoint of the furthest-reaching palindrome found so far is $r$ with center $c$. To compute $f(i)$, let $j$ be the mirror position of $i$ with respect to $c$. We have the following cases (the goal is to reuse as much of $f(j)$ as possible):

- When $r > i$:

  - If $r-i > f(j)$, then $f(i) = f(j)$.

  - If $f(j) \geqslant r-i$, then $f(i) \geqslant r-i$.

- When $r \leqslant i$, $f(i)\geqslant 1$.

Therefore, we can use $f(j)$ to establish a lower bound for $f(i)$ and then try to expand $f(i)$ further outward:

```cpp
const int maxn = 1e5 + 10;

struct Manacher {
    char s[maxn<<1];
    int n, f[maxn<<1];
    void init(char *T) {
        n = 0;
        s[n++] = '$'; s[n++] = '#';
        for (int i = 0; T[i]; i++) s[n++] = T[i], s[n++] = '#';
    }
    void build() {
        int c = 0, r = 0;  // 当前最大右端点回文串为r-1，该最大回文串中心为c，满足c+f[c] = r
        for (int i = 0; i < n; i++) {
            int &p = f[i];
            p = r > i ? std::min(f[2*c-i], r-i) : 1;  // 如果i在当前最大回文串内，则先利用对称点的长度
            while (s[i-p] == s[i+p]) p++;
            if (i + p > r) r = i + p, c = i;     // 如果当前右端点大于r，则当前串成为最大右端点回文串
        }
    }
}mc;
```

## Suffix Automaton

**Definition**: Let $p,q$ be states (nodes) in a Suffix Automaton (SAM). Denote by $S(p)$ the set of strings represented by state $p$, by $len(p)$ the length of the longest string in $S(p)$, by $E(p)$ the $endpos$ set of state $p$, by $next(p,c)$ the transition edge from state $p$ on character $c$ in the DAG, and by $link(p)$ the suffix link of state $p$.

**Lemma 1**: Define the equivalence relation $S_1\sim S_2\iff E(S_1)=E(S_2)$. Then $\forall S_1,S_2\in S(p)$, we have $S_1\sim S_2$.

**Lemma 2**: If $link(q) = p$, then $E(q)\subset E(p)$, and the children of $p$ in the suffix link tree are pairwise disjoint; that is (denoting disjoint set union $\cap$ by $+$):
$$
\sum_{link(q) = p}E(q)\subset E(p)
$$
**Lemma 3**: The strings corresponding to all paths from the initial state of the SAM along DAG edges to $p$ form $S(p)$. That is, if $next(p,c) = q$, then $S(p)+c\subset S(q)$ (where $S(p)+c$ denotes appending character $c$ to the end of every string in $S(p)$), and $len(p)+1\leqslant len(q)$.

```cpp
template<const int maxn>  // SAM数组大小，开成加入的最大字符串长度两倍
struct SuffixAutomaton {
    std::map<char, int> next[maxn];  // DAG图，如果字典序较少建议用数组
    int link[maxn], len[maxn], sz, last;  // link为后缀链接边，len为节点对应的而字符串集合中最大长度，sz为SAM中节点数，last为最后加入的一个节点
    void init() { sz = 0; last = new_node(); }  // 初始化SAM，将0号节点作为空串集合
    int new_node() {  // 创建新节点，重置上面所有的参数
        link[sz] = -1; len[sz] = 0;
        next[sz].clear();
        return sz++;
    }
    void insert(char c) {  // 增量构建，加入新字符c
        int p = last, cur = new_node();  // 在当前节点last后创建新节点
        len[last = cur] = len[p] + 1;  // 最大长度为当前串长度
        while (p != -1 && !next[p].count(c)) next[p][c] = cur, p = link[p];  // 将与p相同后缀的节点全部加上当前字符c
        if (p == -1) { link[cur] = 0; return; }  // 若到达根节点，说明当前加入的所有后缀均为第一次出现
        int q = next[p][c];  // 转到之前出现过的后缀对应的节点
        if (len[p] + 1 == len[q]) { link[cur] = q; return; }  // 如果该节点中所有字符串均为串的后缀，则直接加入其中即可
        int nq = new_node();  // 否则需要将q中是当前后缀的一部分(长度<=len[p]+1的字符串)取出来放到新节点nq中
        next[nq] = next[q];  // nq作为q后缀的子集，原本DAG途中的边仍然继承
        link[nq] = link[q], len[nq] = len[p] + 1, link[q] = link[cur] = nq;  // 在后缀链接树上看，nq就是q和link[q]之间加入的新节点，并且其包含的字符串个数正好就是len[p]+1 - link[q]
        while (p != -1 && next[p][c] == q) next[p][c] = nq, p = link[p];  // 将原本DAG以p中字符串为后缀链接到q的边都转移到nq中，也就是删去q中长度<=len[p]+1的全部字符串
    }
    void build(char *s) { while (*s) insert(*s++); }  // 用增量法构建SAM
};
```

### Bucket Sort

Sorting states in ascending order of `len` yields both a topological order of the `DAG` and a shallow-to-deep traversal order of the suffix link tree (very convenient for computing `endpos` sizes and performing DP on the `DAG`):

```cpp
int c[maxn], la[maxn];  // 与SA基数排序相同，c[]为桶，la为len array，从rk值对应到id
void toposort() {
    resetn(c, 0, sz);
    for (int i = 0; i < sz; i++) c[len[i]]++;
    for (int i = 1; i < sz; i++) c[i] += c[i-1];  // 由于len[i]的值域范围一定小于sz，所以可以将sz作为桶大小
    for (int i = sz-1; i >= 0; i--) la[--c[len[i]]] = i;  // sz为桶大小
    for (int i = 1; i < sz; i++) endpos[la[i]] += endpos[link[la[i]]];  // 计算endpos集合大小，endpos在insert函数插入新节点时初始化为1
```

### Generalized SAM

[HDU - 4436 - str2int - E3 - Generalized SAM Template Problem (DAG Only)](https://vjudge.net/problem/HDU-4436)

A Generalized SAM inserts multiple strings into a single SAM. The technique is simple: reset `last = 0` before inserting each new string. When inserting a character `c`, check whether the target state already exists in the SAM. If it already exists with an exact length match, move `last` directly to it; otherwise, create a new node `nq` just as before to split out the suffixes of length at most `len[p]+1` from node `q`—identical to the standard split except that `link[cur]` does not need to be set to `nq`. Introducing a helper function `split`, we only need to modify `insert(char c)`:

```cpp
int split(int c, int p, int q, int cur = -1) {
    int nq = new_node();
    copy(next[nq], next[q]);
    link[nq] = link[q]; len[nq] = len[p] + 1; link[q] = nq;
    if (cur != -1) link[cur] = nq;
    while (p != -1 && next[p][c] == q) next[p][c] = nq, p = link[p];
    return nq;
}
void insert(char c) {
    c = id(c); int p = last, np = next[p][c];
    if (np) {
        if (len[p]+1 == len[np]) last = np;
        else last = split(c, p, np);
        return;
    }
    int cur = new_node();
    len[last = cur] = len[p] + 1;
    while (p != -1 && !next[p][c]) next[p][c] = cur, p = link[p];
    if (p == -1) { link[cur] = 0; return; }
    int q = next[p][c];
    if (len[p] + 1 == len[q]) { link[cur] = q; return; }
    split(c, p, q, cur);
}
```

### Finding Substring States via Binary Lifting

Suppose we want to find the state in the suffix link tree corresponding to a substring `T[l,...,r]` of text `T`, i.e., the `endpos` state containing `T[l,...,r]`.

Method: record the SAM state for every prefix ending position—for example, denote the SAM state corresponding to `T[0,...,r]` by `pos[r]`. Then, starting from `pos[r]` on the suffix link tree, use binary lifting on the tree to find the **shallowest** ancestor `u` satisfying `len[u]>=r-l+1` (similar to finding LCA via binary lifting):

```cpp
int jump[maxn][18];  // 倍增数组
void build_jump() {
    for (int i = 0; i < sz; i++) jump[i][0] = link[i];
    for (int j = 1; (1<<j) < sz; j++)
        for (int i = 0; i < sz; i++)
            if (jump[i][j-1] == -1) jump[i][j] = -1;  // jump数组没有初始化，所以每个值都要赋值
            else jump[i][j] = jump[jump[i][j-1]][j-1];
}
// 倍增求T[l,...r]的对应节点
int p = pos[r];
for (int i = 17; i >= 0; i--) {  // 从大到小枚举，优先贪心长的高度
    int q = jump[p][i]; if (q == -1) continue;
    if (len[q] >= r-l+1) p = q;
}
// 倍增从大到小枚举是因为，假设满足条件的最浅的节点要跳的高度为0101(二进制)，如果从小到大枚举那只能跳0011高度，而从大到小枚举就可以跳到0101这个高度了(贪心思想，反证证明)
```

### Maintaining endpos Sets

[K-th occurrence - SAM Binary Lifting + Segment Tree Merging](https://vjudge.net/problem/HDU-6704)

Some problems require explicitly maintaining `endpos` sets—for example, finding the $k$-th element in a state's `endpos` set (i.e., the position of the $k$-th occurrence in the original string of the strings represented by that state). We associate each state `u` with a value segment tree (called a value segment tree because it directly counts how many times each value in the domain appears in that state), and then iterate in descending order of `len` (from deepest to shallowest in the suffix link tree), merging `u`'s segment tree into `link[u]`'s segment tree.

```cpp
TNode* merge(TNode *p1, TNode *p2) {  // 线段树合并，也必须用指针，因为也可能走到nullptr
    if (!p1 || !p2) return p1 ? p1 : p2;
    TNode &p = *new_node(p1->l, p1->r);
    p.ls = merge(p1->ls, p2->ls);
    p.rs = merge(p1->rs, p2->rs);
    pushup(p); return &p;
}
```

#### Time Complexity Analysis

After consulting my classmate lnc, I finally understood why the time complexity is a solid $\mathcal{O}(n\log n)$. From the code above, the segment tree merging algorithm satisfies the following property: **the time complexity of merging two segment trees equals the number of merged (overlapping) nodes in the two trees**. We first state two conclusions:

Suppose there are initially $n$ segment trees, each with $n = 2^h-1$ leaves, and the $i$-th segment tree initially has $a_i$ nodes.

1. For any merging order that merges the $n$ segment trees pairwise into a single segment tree, both the time and space complexity are $\sum_{i=1}^na_i$.
2. If the initial segment trees are pairwise disjoint single-point trees, i.e., $a_i = \log n = h-1$, then the time and space complexity of merging all segment trees is $(h-2)2^{h-1}+1 = n\log \frac{n}{2} + 1 = \mathcal{O}(n\log n)$.

Let us prove the first conclusion: observe that all segment trees share the same underlying structure (with $n$ leaves). Consider how many times each tree node is created during merging. By the nature of segment tree merging, **the number of times a node is created never exceeds the number of initial segment trees in which that node appears** (easily shown by contradiction). Therefore, the time complexity of merging is bounded by $\sum_{i=1}^na_i$; and because each merge step allocates a new node, the time and space complexities are identical.

The second conclusion is a special case of the first—namely, counting how many times each internal (non-leaf) node is created during merging, as illustrated below:

![Segment tree merge](/figures/coding/algorithm/string/segment_tree_merge.jpg)

From this result, we can also calculate the exact number of nodes created during segment tree merging: $n\log n/2$ (where $n$ is the number of nodes/elements), plus the $n\log 2n$ nodes from all the initial segment trees. Thus, the total node pool should be sized to $2n\log n$; for $n=10^5$, the segment tree requires roughly $3.6\times 10^6$ nodes.

Because nodes may be created repeatedly at the same position—causing memory leaks if earlier dynamically allocated nodes are overwritten—allocating new nodes from a pre-allocated array avoids this problem.

```cpp
struct TNode {
    TNode *ls, *rs; int l, r, sum;
    TNode() {}
    void init(int l, int r) { this->l = l, this-> r = r; ls = rs = nullptr; sum = 0; }
    void update(int k) { sum += k; }
};
template<const int maxn, const int LOGN=18>
struct SegmentTree {
    TNode t[2 * maxn * LOGN];
    int sz;
    void init() { sz = 0; }
    TNode* new_node(int l, int r) { t[sz].init(l, r); return &t[sz++]; }
    void pushup(TNode &p) {
        if (!p.ls || !p.rs) p.sum = p.ls ? p.ls->sum : p.rs->sum;
        else p.sum = p.ls->sum + p.rs->sum;
    }
    void update(TNode *&p, int l, int r, int k) {  // 此处p只能用指针，因为有可能是空值
        if (!p) p = new_node(l, r);  // 只在点不存在时进行加点
        if (l == r) { p->update(1); return; }
        int mid = (l+r) >> 1;
        if (k <= mid) update(p->ls, l, mid, k);
        else update(p->rs, mid+1, r, k);
        pushup(*p);
    }
    TNode* merge(TNode *p1, TNode *p2) {  // 线段树合并，也必须用指针，因为也可能走到nullptr
        if (!p1 || !p2) return p1 ? p1 : p2;
        TNode &p = *new_node(p1->l, p1->r);
        p.ls = merge(p1->ls, p2->ls);
        p.rs = merge(p1->rs, p2->rs);
        pushup(p); return &p;
    }
    int query(TNode &p, int k) {  // 单点查询第k小
        if (p.l == p.r) return p.l;
        int mid = (p.l+p.r) >> 1;
        if (p.sum < k) return -1;
        if (p.ls) if (p.ls->sum >= k) return query(*p.ls, k);
        else k -= p.ls->sum;
        return query(*p.rs, k);
    }
};
// 在拓朴排序中进行线段树合并
void toposort() {
    ...  // 对len进行桶排序
    for (int i = sz-1; i >= 1; i--) {
        int v = la[i], u = link[v];
        rt[u] = seg.merge(rt[u], rt[v]);
    }
}

```
