---
title: Connecting to Remote Jupyter Notebook via SSH Port Forwarding
hide: true
lang: en
math: true
abbrlink: 44423-en
date: 2024-06-12 12:48:06
index_img:
banner_img:
category:
 - Linux
tags:
---

> Reference: [CSDN - Remote Server Connection for Jupyter Notebook via SSH Port Forwarding](https://blog.csdn.net/ID_AF12/article/details/120800926)

By default, Jupyter Notebook listens on `localhost:8888` on the remote server. To access it from your local machine, you just need to map that port back locally using SSH **port forwarding** with the `-L` flag when connecting:
```bash
ssh -L local_address:[local_port, optional]:target_address:target_port user@your_server_address
```
If your server uses credentials configured in `~/.ssh/config`, you can pass the server's `Host` alias directly:
```bash
ssh -L local_address:[local_port, optional]:target_address:target_port server_host_name
```
So to forward the Jupyter Notebook port, simply run:
```bash
ssh -L 8888:localhost:8888 server_host_name
```

For example, my server configuration in `~/.ssh/config` is:
```vim
Host 4090
  HostName 10.184.17.132
  IdentityFile ~/.ssh/4090_wutianyang
  User wutianyang
  Port 22
```
Connect to the server with `ssh -L 8888:localhost:8888 4090`, activate your Conda environment, and run `jupyter notebook` in your working directory. Then open the printed URL on your local machine—for example, `http://localhost:8888/tree?token=d16b54566f27b0129c0c4bdd90ec5e1c5e6e6525e3f61325`—to open the remote Jupyter Notebook in your browser.
