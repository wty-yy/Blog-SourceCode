---
title: Accelerating GitHub Clones with a Mirror Proxy
author: wty
mathjax: true
comments: false
categories:
  - tools
abbrlink: 44791-en
date: 2021-07-27 15:56:19
tags:
hide: true
lang: en
---

> Legacy method (no longer working):
> Simply replace github.com/... with
> github.com.cnpmjs.org/... to clone from the mirror.

New proxy mirror: https://mirror.ghproxy.com/

Prepend `https://mirror.ghproxy.com/` to your existing `clone` URL to route it through the proxy:
```bash
git clone https://mirror.ghproxy.com/https://github.com/wty-yy/katacr
```

To use `push` over the proxy (or to `clone` a private repository), generate and authenticate with [Personal access tokens (classic)](https://github.com/settings/tokens):
```bash
git clone https://{your_github_username}:{your_token}@mirror.ghproxy.com/https://github.com/wty-yy/katacr
```

To update the remote `url` of an existing `git` repository:
```bash
git remote set-url origin {new_url}
```
