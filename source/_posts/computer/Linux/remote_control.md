---
title: Ubuntu下搭建稳定免费的远程投屏
hide: false
math: true
category:
  - Linux
tags:
  - Ubuntu
  - RustDesk
  - ZeroTier
  - 远程桌面
abbrlink: 9351
date: 2026-12-08 19:58:43
index\_img:
banner\_img:
---

> UPDATE: 2026.12.8.完成 `ZeroTier + RustDesk` 办公向远程投屏教程与手机端实测避坑总结，并附带 `dotfiles` 一键配置 `TigerVNC + noVNC` 备选说明

# Ubuntu下搭建稳定免费的远程投屏

日常用 Ubuntu 写代码、跑实验或远程办公时，常会遇到出门在外需要用 Windows 笔记本、另一台 Ubuntu 甚至手机连回主力机的场景。商业远程软件（ToDesk、向日葵等）免费版逐渐收紧帧率、码率和连接时长，而传统的 `TigerVNC + noVNC` 在高分辨率多屏下流畅度有限

本文记录一套**完全免费、开源、无需公网中继服务器**的远程投屏方案：**`ZeroTier` 虚拟局域网 + `RustDesk` IP 直连**。本方案在 **Ubuntu 24.04 LTS (X11) + RTX 4080 + 三块 2K 显示器** 环境下实测，手机端与电脑端均可走硬件视频编码（`H.265` / `AV1`），直连延迟约 `13ms`，同时具备多屏一键切换、双向剪贴板和文件传输能力，非常贴合日常远程办公需求

![手机端 RustDesk 通过 ZeroTier 直连 Ubuntu 实测效果](/figures/Linux/remote_control/rustdesk_android_streaming.jpg)

## 方案选型与对比

如果之前使用过 `TigerVNC + noVNC`，通常很快会遇到明显的拖影和掉帧，原因主要集中在两层瓶颈：

- **协议与编码瓶颈**：VNC（RFB 协议）将屏幕变化区域切成静态图像块，由 CPU 软编码（Tight / JPEG / ZRLE）通过 TCP 传输；一滚动网页、拖动窗口或看视频，CPU 与带宽开销就会暴涨，公网稍有丢包还会触发 TCP 队头阻塞。`noVNC` 又在其上叠加了 `websockify` 转发和浏览器 JS/Canvas 解码，延迟进一步放大
- **网络中转瓶颈**：`ZeroTier` 在遇到对称型 NAT 或严格防火墙时，如果打洞失败退化为 `RELAY`（绕行海外官方根服务器），延迟会飙升到 `200~400ms+`，此时换任何远程协议都会卡顿

![Ubuntu 远程投屏链路对比](/figures/Linux/remote_control/remote_architecture.png)

对于 Linux 独显主机、单人远程使用、控制端覆盖 **Windows / Android / Ubuntu** 的场景，常见开源免费方案对比如下（Parsec 不支持 Linux 作为被控端，直接排除）：

| 维度 | TigerVNC / noVNC（旧方案） | **ZeroTier + RustDesk（推荐办公）** | Sunshine + Moonlight |
| :--- | :--- | :--- | :--- |
| **流畅度与延迟** | 较差（CPU 软编 + TCP） | **优秀**（支持 GPU 硬编 H.265/AV1，实测 `13ms`） | **顶级**（NVFBC/NVENC 硬编 + UDP，60~120fps） |
| **全平台客户端** | 需各自找客户端或浏览器 | **Win / Android / Ubuntu / macOS / iOS 统一** | **全平台统一** |
| **多块显示器切换** | 需每块屏开独立端口逐个连接 | **工具栏一键切屏 / 桌面端分窗口同时看** | **单会话仅支持单个屏幕，切屏不方便**（尤其手机端无切屏按钮，需改配置或拆成多个入口） |
| **剪贴板 / 传文件** | 仅剪贴板（无文件传输） | **双向剪贴板 + 原生文件传输 + 聊天框** | 不支持（纯视频串流协议） |
| **适用定位** | 仅作浏览器应急或手机 AVNC 敲命令行备选 | **日常远程办公、写代码首选主力** | 追求极致高帧率/低延迟的单屏操作或观影 |

结论非常明确：**以远程办公和写代码为主，优先上 `ZeroTier + RustDesk` IP 直连**；`Sunshine + Moonlight` 虽然帧率与延迟表现顶级，但不仅没有双向剪贴板和文件传输，还**每次只能串流单个屏幕、多屏切换很不方便**，更适合单屏场景。此外，RustDesk 与本机已有的 VNC / noVNC（以及 Sunshine）端口完全独立，可以零破坏共存

## 前置准备：ZeroTier 组网与链路检查

RustDesk 默认通过官方公共中继服务器连接，国内直连很容易限速或掉线；如果自己买 VPS 搭 `hbbs / hbbr` 中继服务器又增加了维护成本。搭配 `ZeroTier` 虚拟局域网后，所有设备都处在同一私有网段（例如 `10.11.1.0/24`），RustDesk 客户端直接填被控端的 ZeroTier IP 就能点对点通信，完全省去中继服务器

完整的 ZeroTier 网页后台创建网络、自定义网段、设备授权以及小米路由器 UPnP/DMZ 和双 Planet 隔离教程，可以直接参考站内另一篇文章：[ZeroTier内网穿透 - 搭建局域网配置教程](/posts/36339/)

### 1. 安装并加入同一 ZeroTier 网络

在 Ubuntu 被控端执行官方安装脚本并加入你的网络（在 [my.zerotier.com](https://my.zerotier.com/) 创建网络后即可复制 Network ID 并配置 `10.11.1.0/24` 网段）：

| 复制 Network ID | 配置网络 IP 段 |
| :---: | :---: |
| ![network id复制](/figures/tools/zerotier/network_id.png) | ![IP段配置](/figures/tools/zerotier/ip_config.png) |

```bash
# 安装 ZeroTier 并确认服务已启动
curl -s https://install.zerotier.com | sudo bash
sudo systemctl enable --now zerotier-one

# 加入你的 ZeroTier 网络（替换为实际 16 位 Network ID）
sudo zerotier-cli join <your_network_id>

# 在网页后台勾选 Authorized 并分配固定 IP（如 10.11.1.200）后，确认状态为 OK
sudo zerotier-cli listnetworks
```

手机端（Android / iOS）和 Windows 控制端同样安装 ZeroTier One 客户端并加入**同一个 Network ID**，在网页后台勾选授权并分配同网段 IP（例如手机为 `10.11.1.5`，Ubuntu 为 `10.11.1.200`）

### 2. 检查链路是否为 `DIRECT`（提速关键）

组网完成后，务必在 Ubuntu 终端检查 ZeroTier 节点状态：

```bash
sudo zerotier-cli peers
```

重点关注对应设备的 `LEAF` 节点状态栏：

- 显示 **`DIRECT`** 且延迟在 `10~50ms`：说明已成功 P2P 打洞直连，换上 RustDesk 后流畅度会有质变
- 显示 **`RELAY`** 且延迟 `200ms+`：说明流量绕道了海外根服务器。建议先检查路由器是否开启 UPnP / DMZ（参考 [ZeroTier 路由器排障](/posts/36339/#一个路由器内的设备之间无法互相访问)），或考虑在国内 VPS 上部署 Moon / 自建 Planet 节点

## ZeroTier + RustDesk 远程办公搭建（推荐）

整体搭建只需 4 步，全部操作在 5 分钟内即可完成：

![ZeroTier + RustDesk 全流程部署速览](/figures/Linux/remote_control/rustdesk_setup_workflow.png)

### 1. Ubuntu 被控端安装与配置

以下以 **Ubuntu 24.04 (`x86_64`)** 和 **RustDesk `1.5.4`** 为例（最新版本可在 [RustDesk GitHub Releases](https://github.com/rustdesk/rustdesk/releases) 查看）

#### 步骤 1：下载并安装官方 `.deb` 包

使用 `sudo apt install` 安装本地 `.deb` 会自动补齐 `libxdo3` 等依赖，同时自动注册 `rustdesk.service` 系统服务：

```bash
# 下载 RustDesk 官方安装包（可按需替换为最新版本号）
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-x86_64.deb

# 安装并自动补齐依赖（如 libxdo3）
sudo apt update
sudo apt install -y ~/Downloads/rustdesk-1.5.4-x86_64.deb
```

#### 步骤 2：设置无人值守固定访问密码

通过命令行设置永久访问密码（之后随时可用同一命令修改）：

```bash
# 将 <your_password> 替换为你自己的强密码
sudo rustdesk --password '<your_password>'
```

#### 步骤 3：开启 IP 直连模式（TCP `21118`）与固定密码免确认

Linux 下 `rustdesk.service` 以 `root` 身份运行时，核心配置文件位于 `/root/.config/rustdesk/RustDesk2.toml`。我们需要在 `[options]` 段中写入三项关键配置：

- `direct-server = 'Y'`：启用 IP 直连服务，监听 TCP `21118` 端口
- `approve-mode = 'password'`：仅凭密码即可通过验证，无需被控端弹窗手动点“同意”
- `verification-method = 'use-permanent-password'`：固定使用上面设置的永久密码，避免重启后密码失效

先停止服务，用 `sudo vim /root/.config/rustdesk/RustDesk2.toml` 在 `[options]` 段下补齐或修改这三项后重启服务（避免运行中的守护进程覆盖配置文件）：

```ini
[options]
direct-server = 'Y'
approve-mode = 'password'
verification-method = 'use-permanent-password'
```

```bash
# 修改前先停止服务，保存配置文件后再启用并启动开机自启
sudo systemctl stop rustdesk
sudo vim /root/.config/rustdesk/RustDesk2.toml
sudo chmod 600 /root/.config/rustdesk/RustDesk2.toml
sudo systemctl enable --now rustdesk
```

{% spoiler "命令行自动更新 RustDesk2.toml 的完整脚本（免手动编辑）" %}
```bash
# 先停止服务再修改配置，避免运行中的守护进程覆盖 TOML 文件
sudo systemctl stop rustdesk

sudo python3 - << 'PYEOF'
import pathlib, re

path = pathlib.Path("/root/.config/rustdesk/RustDesk2.toml")
path.parent.mkdir(parents=True, exist_ok=True)
text = path.read_text(encoding="utf-8") if path.exists() else ""

updates = {
    "direct-server": "'Y'",
    "approve-mode": "'password'",
    "verification-method": "'use-permanent-password'",
}

lines = text.splitlines()
out, seen = [], set()
in_options, has_options = False, False

for line in lines:
    stripped = line.strip()
    if stripped.startswith("[") and stripped.endswith("]"):
        if in_options:
            for k, v in updates.items():
                if k not in seen:
                    out.append(f"{k} = {v}")
                    seen.add(k)
        in_options = (stripped == "[options]")
        has_options = has_options or in_options
        out.append(line)
        continue
    if in_options:
        m = re.match(r"^([A-Za-z0-9_-]+)\s*=", stripped)
        if m and m.group(1) in updates:
            k = m.group(1)
            out.append(f"{k} = {updates[k]}")
            seen.add(k)
            continue
    out.append(line)

if in_options:
    for k, v in updates.items():
        if k not in seen:
            out.append(f"{k} = {v}")
elif not has_options:
    if out and out[-1].strip() != "":
        out.append("")
    out.append("[options]")
    for k, v in updates.items():
        out.append(f"{k} = {v}")

path.write_text("\n".join(out) + "\n", encoding="utf-8")
PYEOF

sudo chmod 600 /root/.config/rustdesk/RustDesk2.toml
sudo systemctl enable --now rustdesk
```
{% endspoiler %}

#### 步骤 4：防火墙放行与端口验证

如果 Ubuntu 开启了 `ufw` 防火墙，建议**仅对 ZeroTier 虚拟网卡（`zt*`）和内网网卡放行 TCP `21118`**，不要将其暴露到公网：

```bash
# 查看所有 ZeroTier 虚拟网卡名称与分配到的 IP
ip -br a | grep -E '^(zt|en|eth|wl)'

# 若启用了 ufw，按实际网卡名放行 TCP 21118（将 <zt_iface> 替换为上面的 zt* 网卡名）
sudo ufw allow in on <zt_iface> to any port 21118 proto tcp comment "RustDesk Direct IP"
```

最后验证 `rustdesk.service` 状态和 `21118` 监听端口：

```bash
# 确认服务处于 active 状态
systemctl is-active rustdesk

# 确认正在监听 TCP 21118（出现 *:21118 或 0.0.0.0:21118 即正常）
sudo ss -tlnp | grep 21118
```

{% spoiler "Ubuntu 被控端一键安装配置脚本（可选）" %}
如果你有多台 Ubuntu 主机需要批量配置，可以将下方脚本保存为 `setup_rustdesk.sh` 后执行 `sudo bash setup_rustdesk.sh`（脚本支持交互式无回显输入密码、自动探测 `zt*` 网卡并在 UFW 启用时仅放行内网接口）：

```bash
#!/usr/bin/env bash
set -euo pipefail

VERSION="1.5.4"
DEB_URL="https://github.com/rustdesk/rustdesk/releases/download/${VERSION}/rustdesk-${VERSION}-x86_64.deb"
DEB_PATH="/tmp/rustdesk-${VERSION}-x86_64.deb"
ROOT_CFG_FILE="/root/.config/rustdesk/RustDesk2.toml"

if [[ "${EUID}" -ne 0 ]]; then
    echo "请使用 sudo 运行：sudo bash $0" >&2
    exit 1
fi

echo "==> [1/5] 下载并安装 RustDesk ${VERSION}..."
[[ -f "${DEB_PATH}" ]] || wget -O "${DEB_PATH}" "${DEB_URL}"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y "${DEB_PATH}"
sleep 2

echo "==> [2/5] 设置固定访问密码..."
while true; do
    read -rsp "请输入固定访问密码（至少 6 位，不回显）: " RD_PASS; echo
    [[ ${#RD_PASS} -ge 6 ]] || { echo "密码长度至少 6 位，请重试。"; continue; }
    read -rsp "请再次输入确认密码: " RD_PASS_CONFIRM; echo
    [[ "${RD_PASS}" == "${RD_PASS_CONFIRM}" ]] && break
    echo "两次输入不一致，请重试。"
done
rustdesk --password "${RD_PASS}"
unset RD_PASS RD_PASS_CONFIRM
sleep 1

echo "==> [3/5] 写入 IP 直连配置并启动服务..."
systemctl stop rustdesk || true
python3 - "${ROOT_CFG_FILE}" <<'PYEOF'
import pathlib, re, sys
path = pathlib.Path(sys.argv[1])
path.parent.mkdir(parents=True, exist_ok=True)
text = path.read_text(encoding="utf-8") if path.exists() else ""
updates = {
    "direct-server": "'Y'",
    "approve-mode": "'password'",
    "verification-method": "'use-permanent-password'",
}
lines, out, seen = text.splitlines(), [], set()
in_options = has_options = False
for line in lines:
    s = line.strip()
    if s.startswith("[") and s.endswith("]"):
        if in_options:
            for k, v in updates.items():
                if k not in seen:
                    out.append(f"{k} = {v}"); seen.add(k)
        in_options = (s == "[options]"); has_options = has_options or in_options
        out.append(line); continue
    if in_options:
        m = re.match(r"^([A-Za-z0-9_-]+)\s*=", s)
        if m and m.group(1) in updates:
            k = m.group(1); out.append(f"{k} = {updates[k]}"); seen.add(k); continue
    out.append(line)
if in_options:
    for k, v in updates.items():
        if k not in seen: out.append(f"{k} = {v}")
elif not has_options:
    if out and out[-1].strip(): out.append("")
    out.append("[options]")
    for k, v in updates.items(): out.append(f"{k} = {v}")
path.write_text("\n".join(out) + "\n", encoding="utf-8")
PYEOF
chmod 600 "${ROOT_CFG_FILE}"
systemctl enable --now rustdesk
sleep 3

echo "==> [4/5] 检查 UFW 防火墙..."
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
    while read -r iface _; do
        ufw allow in on "${iface}" to any port 21118 proto tcp comment "RustDesk Direct IP"
    done < <(ip -br link | awk '$1 ~ /^zt/ {print $1}')
fi

echo "==> [5/5] 验证监听与 ZeroTier 状态..."
systemctl is-active rustdesk
ss -tlnp | grep 21118 || echo "警告：未检测到 21118 监听，请检查 journalctl -u rustdesk -n 30"
ip -br a | grep -E '^(zt|en|eth|wl)' || true
command -v zerotier-cli >/dev/null 2>&1 && zerotier-cli peers || true
```
{% endspoiler %}

### 2. 多平台客户端安装与连接

建议所有控制端安装与被控端一致的 RustDesk 版本（以 `v1.5.4` 为例）：

- **Windows (`x64`)**：[rustdesk-1.5.4-x86_64.exe](https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-x86_64.exe)
- **Android 手机 (`arm64-v8a`)**：[rustdesk-1.5.4-aarch64-signed.apk](https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-aarch64-signed.apk)
- **Ubuntu (`x64`)**：直接复用被控端下载的 [rustdesk-1.5.4-x86_64.deb](https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-x86_64.deb)

如果安卓手机正好用 USB 线连着 Ubuntu，可以直接通过 `adb` 秒装 APK，免去手机浏览器下载：

```bash
# 下载 Android ARM64 安装包并通过 ADB 安装
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-aarch64-signed.apk
adb devices
adb install -r ~/Downloads/rustdesk-1.5.4-aarch64-signed.apk
```

**连接方式（全平台通用）**：

1. 确保控制端和被控端的 **ZeroTier 均已开启并处于同一网段**（例如 `10.11.1.x`）
2. 打开 RustDesk 客户端，**无需配置任何 ID/中继服务器**，直接在主界面的 **“远程 ID”** 输入框里填写 Ubuntu 被控端的 ZeroTier IP（例如 `10.11.1.200`，客户端会自动走默认直连端口 `21118`，也可显式填 `10.11.1.200:21118`；同局域网下同样可直接填内网 IP 如 `192.168.31.138`）
3. 点击连接并输入前文设置的固定访问密码，即可秒连进入桌面

### 3. 日常办公与手机端使用技巧

连接成功后，手机端底部蓝栏与右上角状态浮窗的常用功能如下：

![RustDesk 手机端操作栏与状态浮窗标注](/figures/Linux/remote_control/rustdesk_android_toolbar_guide.png)

- **多显示器一键切换（图标 2）**：像本机接了三块 2K 显示器（`DP-2` / `DP-4` / `HDMI-0`），无需像 VNC 那样记住 `5900/5901/5902` 三个端口，直接点显示器图标选 **`1 / 2 / 3`** 就能瞬间切屏；在 Windows / Ubuntu 桌面端还可以将多块屏拆成独立窗口同时平铺查看
- **触控模式 vs 鼠标模式（图标 4）**：手机小屏远程办公点代码行或小按钮时，建议切换为**鼠标模式**（整个屏幕当触控板，光标定位比直接手指戳精准很多）
- **画质与硬件编解码（图标 6 & 浮窗 7）**：
  - 写代码看文字建议在更多设置里将画质选为 **平衡** 或 **良好**，编解码器优先尝试 **`H.265 / AV1`** 或 **`VP9`**，并打开状态浮窗确认编码器与延迟（如上图所示，RTX 4080 自动启用 `H265` 硬编，延迟仅 `13ms`）
  - 如果某次重连时偶发回落到 CPU 软编（如 `AOM`）导致画面发钝，点图标 2 切一下显示器再切回来（或断开重连一次）通常会立刻恢复 GPU 硬编；若在 Linux X11 三屏频繁切屏时遇到硬件编解码偶发闪断，可在被控端设置中关闭硬件编解码改用软件编码，稳定性更高且依旧远胜 VNC

## 常见问题与手机端使用避坑

以下是实际在 **Ubuntu 24.04 (GNOME 46 / X11) + Android (HyperOS)** 上踩过的几个高频坑及经过源码与日志验证的解决方案

### 1. 报错 `No route to host (os error 113)`

<p><img src="/figures/Linux/remote_control/rustdesk_no_route_error.png" alt="RustDesk 连接报错 No route to host" style="max-width: 360px; width: 100%;" /></p>

当 Ubuntu 同时加入了多个 ZeroTier 网络（例如存在两张虚拟网卡 `10.10.9.x` 和 `10.11.1.x`）时，如果控制端填了另一个网段的 IP，就会直接弹出 `Failed to connect to <ip>:21118: No route to host (os error 113)`

**排查方法**：

1. 在控制端（手机/电脑）查看自己当前的 ZeroTier IP 网段（例如 `10.11.1.5/24`）
2. 在 Ubuntu 终端执行 `ip -br a | grep zt`，对照找到**同一网段**的 IP（例如 `10.11.1.200`）
3. 从控制端测试连通性，确认 ICMP 和 TCP `21118` 均可达后再连接：

```bash
# 在另一台 Linux/macOS 控制端测试网络与端口连通性
ping -c 3 10.11.1.200
nc -zv 10.11.1.200 21118
```

### 2. 手机端连按两下 `Win` 键或 `Alt + F1` 无法打开 Ubuntu 活动概览

这里叠加了两个独立原因：

1. **RustDesk 手机顶栏修饰键机制**：手机端键盘顶栏里的 `Ctrl / Alt / Shift / Win` 都是**本地修饰键开关**。点第 1 下仅在本地高亮表示“按住”，点第 2 下取消高亮，**单独连按两次 `Win` 不会向 Ubuntu 发送任何按键事件**；必须先点亮修饰键，再按一个普通键才会发送组合键
2. **Ubuntu 24.04 (GNOME 46) 快捷键变更**：旧版本中用于打开概览的 `panel-main-menu`（`<Alt>F1`）在 GNOME 46 中已被标记废弃，而真正控制活动概览的 `org.gnome.shell.keybindings toggle-overview` 默认为空（`[]`），导致 `Alt + F1` 也不生效

**一键修复（在 Ubuntu 本机终端执行）**：

```bash
# 为 GNOME 活动概览绑定 <Alt>F1 和 Pause 键（不影响其他系统快捷键）
gsettings set org.gnome.shell.keybindings toggle-overview "['<Alt>F1', 'Pause']"

# 如需恢复系统默认空绑定，执行：
# gsettings reset org.gnome.shell.keybindings toggle-overview
```

配置完成后，手机端常用桌面快捷操作如下：

| 目标操作 | 手机端 RustDesk 按法 |
| :--- | :--- |
| **一键打开/关闭 GNOME 活动概览**（推荐最省事） | 键盘顶栏点 **`...`** → 直接点 **`Pause`**（无需修饰键） |
| **组合键打开活动概览** | 点顶栏 **`Alt`**（高亮）→ 点 **`Fn`** → 点 **`F1`** |
| **打开所有应用网格**（等同桌面端连按两下 `Win`） | 点顶栏 **`Win`**（高亮）→ 键盘按 **`a`**（对应 `Super+A`） |
| **切换窗口 / 应用** | 点 **`Alt`** 或 **`Win`**（高亮）→ 点 **`...`** → 点 **`Tab`** |
| **显示桌面** | 点顶栏 **`Win`**（高亮）→ 键盘按 **`d`** |

*(注：在 Windows / Ubuntu 电脑客户端上用物理键盘连接时，直接按物理 `Win` 键是正常生效的)*

### 3. 复制粘贴大段文字卡死，或手机剪贴板无法同步到电脑

如果遇到粘贴几百上千字导致远程画面键鼠锁死，或者手机复制的文字贴不进 Ubuntu，对应原因与解法如下：

- **不要用手机输入法粘贴板直接贴长文本**：点手机输入法自带剪贴板（或“以按键形式粘贴”）时，RustDesk 会下发字符序列，Linux X11 侧底层 `libxdo` 默认每敲 1 个字符延时 `12ms` 且独占输入线程锁，几百上千字会让键鼠卡死数十秒
- **Android 10+ / 小米 HyperOS 剪贴板同步的正确顺序**：
  1. 先在手机系统设置中开启权限：`设置 → 应用设置 → 应用管理 → RustDesk → 权限管理 → 剪贴板读取 → 改为“始终允许”`
  2. RustDesk 建立连接的瞬间不会主动推送旧剪贴板，必须按顺序操作：**保持远程连接不断开 → 切到其他 App 新复制一段文字 → 切回 RustDesk → 点顶栏 `...` → `Ctrl+V`**（偶尔因切回动画瞬间 Android 焦点延迟被拦截，切出再切回一次即可）
- **电脑内部复制大量富文本卡顿（多进程抢占 X11 剪贴板）**：如果主机同时开着多个 `x0vncserver` 和 RustDesk 剪贴板同步，多个进程会争抢 X11 `CLIPBOARD` 选区（日志会出现 `Failed to get clipboard formats, arboard: incorrect type received from clipboard`）。如果当前只在 Ubuntu 内部窗口间复制大段文字，点手机底栏 **更多菜单（图标 6）→ 关闭“剪贴板”同步**，即可彻底消除卡顿
- **最稳妥的跨端传长文本方案（强烈推荐）**：需要从手机往 Ubuntu 传几百到几千字时，直接点手机底栏的 **聊天图标（图标 5）** 把整段文字发到聊天框里，Ubuntu 端 RustDesk 窗口会**瞬间收到完整原文**，直接在电脑上复制粘贴即可——既不受安卓剪贴板权限和时机限制，也绝不会触发逐字输入卡死

## 备选方案：dotfiles 一键配置 TigerVNC + noVNC

虽然本教程不再推荐把 VNC / noVNC 当作日常办公主力，但在两类特定场景下仍可留作备用：

- 临时借用一台不能装软件的电脑，需要直接用**浏览器**连回 Ubuntu 桌面应急；
- 手机上习惯用 **AVNC** 的纯键盘体验快速敲几行命令行

我的 [dotfiles (`scripts/auto_remote_config`)](https://github.com/wty-yy/dotfiles/tree/master/scripts/auto_remote_config) 仓库已经封装好了一键自动化脚本 `auto_remote_config.py`，可以自动完成以下工作：

- 自动拉取并源码编译带中文输入延时补丁（`KeyEventDelay=20`）、键码恢复补丁（`RecoverKeyMappings`）与轮询防崩溃补丁（`UseDamage=0`）的 TigerVNC `1.16.2`（`~/.local/bin/x0vncserver-avnc`）；
- 根据 `xrandr` 自动识别所有显示器，为每块屏分别分配独立 VNC 端口（`5900 / 5901 / ...`）和 `noVNC` 网页端口（`6080 / 6081 / ...`）；
- 可选自动安装并加入指定 ZeroTier 网络，同时注册开机自启的 `multivnc.service`

如确需一键搭建作为备份，在当前 X11 桌面会话中运行即可：

```bash
# 克隆 dotfiles 仓库（如果尚未克隆）
git clone https://github.com/wty-yy/dotfiles.git ~/dotfiles
cd ~/dotfiles/scripts/auto_remote_config

# 一键配置 TigerVNC + noVNC（如需顺带加入 ZeroTier 可追加 --zt_network_id 与 --proxy）
sudo python3 auto_remote_config.py \
    --vnc_password '<your_vnc_password>' \
    --zt_network_id '<your_network_id>' \
    --proxy 7890
```

配置完成后，浏览器访问 `http://<your_zerotier_ip>:6080/vnc.html`（后续屏幕为 `6081`、`6082`），或使用 AVNC 连接 `<your_zerotier_ip>:5900` 即可，常用服务控制命令为 `sudo systemctl status|restart|stop multivnc.service`

> 如果你要配置的是**没有直连显示器的无头服务器或 NVIDIA Jetson 机载电脑**（需要虚拟 Xorg 显示和 GPU 渲染），请参考站内另一篇专项教程：[实现Linux无头模式下硬件加速的屏幕共享](/posts/47970/)
