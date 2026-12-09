---
title: Python & Competitive Programming
hide: true
lang: en
math: true
category:
  - coding
  - Python
abbrlink: 53765-en
date: 2021-10-15 22:44:02
index_img:
banner_img:
tags:
---

I recently started solving algorithmic problems in Python, so here are a few things worth keeping in mind.

## Using a main() Function

This follows the same convention as C++. The advantage is that if another file uses `import` to call functions from this module, its main function will not execute automatically.

```python
def main():
	pass

if __name__ == "__main__":
    main()
```

## Global Variables

```python
ans = 0
def main():
	ans += 1
```

This raises an error because a variable **being modified** inside `main()`, like `ans`, is treated as a local variable by default. Python looks for `ans` in the local scope, fails to find it, and throws an error. Adding the `global` keyword solves this—though if you only read the variable without modifying it, there is no issue.

```python
ans = 0
def main():
	global ans
	ans += 1
```

## Redirecting I/O

If you want behavior similar to C++'s `freopen("in", "r", stdin)` and `freopen("out", "w", stdout)`, you only need to reassign `sys.stdin` and `sys.stdout`.

```python
import sys

def main():
	sys.stdin = open('in', 'r')
	sys.stdout = open('out', 'w')
```

## Detecting End-of-File (EOF)

To read input line by line and break out of the loop upon reaching `EOF`, note that Python cannot compare directly against `EOF`; you have to use the `not` operator instead.

```python
while True:
	s = sys.stdin.readline()
	if not s:
		break
	s = s.rstrip()
	print(s)
```

## The split() Function

When a problem specifies space-separated input:

```python
s = input()
a, b = (int(x) for x in s.split()) # 保证每行只有两个数字，用空格分隔，直接赋值到a, b上
l = [int(x) for x in s.split()] # 或者直接用列表初始化方法，赋值到列表上
```

## Useful Functions

```python
s = s.rstrip() # 去除字符串尾部空格及换行符
```
