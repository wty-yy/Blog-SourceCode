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

> UPDATE: 2026.12.17.将 Ubuntu X11 `libxdo.so.4` 中文补丁升级至 v3（作用域借用即原样还原，根治单字 `tfc` 与词组 `libxdo` 跨连接键表缓存污染导致的“单打汉字变错字” Bug），并修正第 5 节 `rustdesk.desktop` 覆盖脚本对 `Exec=rustdesk %u` 的正则匹配
> UPDATE: 2026.12.10.补充 Ubuntu 24.04 GNOME Wayland（DRM 采集 + UInput）被控端配置与实测，并新增 Linux 客户端内存暴涨（glibc arena 膨胀）、CUDA 显存占用与 PipeWire 音频延迟的持久化修复方案
> UPDATE: 2026.12.9.将 Ubuntu X11 下 RustDesk 中文输入槽位耗尽与丢字补丁（`libxdo.so.4` 轻量代理库）纳入默认部署流程，并同步更新一键安装脚本与手机端输入缓冲提示
> UPDATE: 2026.12.8.完成 `ZeroTier + RustDesk` 办公向远程投屏教程与手机端实测避坑总结，并附带 `dotfiles` 一键配置 `TigerVNC + noVNC` 备选说明

# Ubuntu下搭建稳定免费的远程投屏

日常用 Ubuntu 写代码、跑实验或远程办公时，常会遇到出门在外需要用 Windows 笔记本、另一台 Ubuntu 甚至手机连回主力机的场景。商业远程软件（ToDesk、向日葵等）免费版逐渐收紧帧率、码率和连接时长，而传统的 `TigerVNC + noVNC` 在高分辨率多屏下流畅度有限

本文记录一套**完全免费、开源、无需公网中继服务器**的远程投屏方案：**`ZeroTier` 虚拟局域网 + `RustDesk` IP 直连**。本方案在 **Ubuntu 24.04 LTS (X11) + RTX 4080 + 三块 2K 显示器** 与 **Ubuntu 24.04 LTS (Wayland) + RTX 4060** 两套环境下实测，手机端与电脑端均可走硬件视频编码（`H.265` / `AV1`），直连延迟约 `13ms`，同时具备多屏一键切换、双向剪贴板和文件传输能力，非常贴合日常远程办公需求

| ![手机端 RustDesk 通过 ZeroTier 直连 Ubuntu 实测效果](/figures/computer/Linux/remote_control/rustdesk_android_streaming.jpg) | ![桌面端 RustDesk（Ubuntu，Windows 类似）直连效果](/figures/computer/Linux/remote_control/rustdesk_desktop_streaming.png) |
| :---: | :---: |
| 手机端（Android）ZeroTier 直连实测效果 | 桌面端（Ubuntu，Windows 类似）直连与顶栏多屏切换效果 |

## 方案选型与对比

如果之前使用过 `TigerVNC + noVNC`，通常很快会遇到明显的拖影和掉帧，原因主要集中在两层瓶颈：

- **协议与编码瓶颈**：VNC（RFB 协议）将屏幕变化区域切成静态图像块，由 CPU 软编码（Tight / JPEG / ZRLE）通过 TCP 传输；一滚动网页、拖动窗口或看视频，CPU 与带宽开销就会暴涨，公网稍有丢包还会触发 TCP 队头阻塞。`noVNC` 又在其上叠加了 `websockify` 转发和浏览器 JS/Canvas 解码，延迟进一步放大
- **网络中转瓶颈**：`ZeroTier` 在遇到对称型 NAT 或严格防火墙时，如果打洞失败退化为 `RELAY`（绕行海外官方根服务器），延迟会飙升到 `200~400ms+`，此时换任何远程协议都会卡顿

![Ubuntu 远程投屏链路对比](/figures/computer/Linux/remote_control/remote_architecture.png)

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
| ![network id复制](/figures/tools/zerotier_local_network/network_id.png) | ![IP段配置](/figures/tools/zerotier_local_network/ip_config.png) |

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

![ZeroTier + RustDesk 全流程部署速览](/figures/computer/Linux/remote_control/rustdesk_setup_workflow.png)

### 1. Ubuntu 被控端安装与配置

以下以 **Ubuntu 24.04 (`x86_64`)** 和 **RustDesk `1.5.5`** 为例（最新版本可在 [RustDesk GitHub Releases](https://github.com/rustdesk/rustdesk/releases) 查看；`1.5.5` 额外包含 Wayland 下 logind 会话切换撤销 UInput 的修复 `#17483`）。RustDesk 客户端与被控端为同一软件包，**同一台 Ubuntu 可以同时作为控制端和被控端**，互不冲突

#### 步骤 1：下载并安装官方 `.deb` 包

使用 `sudo apt install` 安装本地 `.deb` 会自动补齐 `libxdo3` 等依赖，同时自动注册 `rustdesk.service` 系统服务：

```bash
# 下载 RustDesk 官方安装包（可按需替换为最新版本号）
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-x86_64.deb

# 安装并自动补齐依赖（如 libxdo3）
sudo apt update
sudo apt install -y ~/Downloads/rustdesk-1.5.5-x86_64.deb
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
- `allow-drm-capture = 'Y'`（**Wayland 推荐显式保留**）：在 Ubuntu 24.04 GNOME Wayland 下启用 DRM 抓屏 + UInput 键鼠，免去每次连接弹出 `xdg-desktop-portal` 屏幕共享确认框（X11 下写入该项无副作用）

先停止服务，用 `sudo vim /root/.config/rustdesk/RustDesk2.toml` 在 `[options]` 段下补齐或修改这些配置后重启服务（避免运行中的守护进程覆盖配置文件）：

```ini
[options]
direct-server = 'Y'
approve-mode = 'password'
verification-method = 'use-permanent-password'
allow-drm-capture = 'Y'
```

> **Ubuntu 24.04 GNOME Wayland 被控端实测说明**：可通过 `echo $XDG_SESSION_TYPE` 查看当前会话是 `x11` 还是 `wayland`。在 **Ubuntu 24.04 (GNOME 46 / Wayland) + RTX 4060** 上实测 RustDesk `1.5.4` / `1.5.5` 开启 `allow-drm-capture = 'Y'` 后，服务端会自动走 **DRM 采集 + UInput 键鼠 + NVENC 硬编（`h264_nvenc` / `hevc_nvenc`）**，手机与电脑直连免弹窗且长时间稳定，也**无需安装下方步骤 4 的 X11 `libxdo.so.4` 补丁**。若需在系统刚重启、尚未登录的锁屏界面实现完全无人值守解锁，仍建议在 `/etc/gdm3/custom.conf` 中取消注释 `WaylandEnable=false` 切回 X11 后配合步骤 4 使用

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
    "allow-drm-capture": "'Y'",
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

#### 步骤 4：安装中文输入与大段粘贴修复补丁（`libxdo.so.4` 代理库 v3，X11 必装）

> **Wayland 用户可跳过本步**：以下 `libxdo.so.4` 代理库仅对 X11 会话生效；如果被控端运行在 Wayland（`echo $XDG_SESSION_TYPE` 输出 `wayland`），RustDesk 通过 DRM + UInput 通道工作，直接跳至步骤 5 即可

在 **Ubuntu 24.04 (GNOME 46 / X11)** 环境下，原生 RustDesk 在中文输入与大段粘贴场景下存在四个叠加的 X11 底层缺陷（前两个与 VNC 同源，第三个会导致整个桌面会话强制注销，第四个会导致手机单打汉字变成错字）：

1. **X11 空闲 keycode 槽位耗尽（`tfc` 与 `libxdo` 冲突）**：Ubuntu 24.04 X11 通常仅有约 **19~20 个空闲 keycode**；RustDesk 服务端输入**单个汉字**走 `tfc`，会逐个占满这批空槽且直到断开连接才释放；输入**中文词组/多字上屏**走系统 `libxdo.so.3`（`xdo_enter_text_window`），一旦空槽被占满，原版 `libxdo.so.3` 找不到可用槽位便会丢弃后续中文，甚至误覆盖 `NoSymbol Meta_L/Super_L` 等键位
2. **异步截断与丢字（RustDesk `#17354`）**：系统原版 `libxdo.so.3` 在发送 `KeyPress` 后仅 **3ms** 就把临时 keycode 清回 `NoSymbol`（甚至早于 `KeyRelease`），Chrome / VSCode / Electron / GTK / `fcitx5` 来不及读取 keysym 就会随机丢字
3. **大段文本粘贴触发 `gnome-shell` 卡死崩溃并强制注销**：当手机端一次向电脑粘贴几百上千字（包含通过手机输入法剪贴板直接贴长文本）时，若继续逐字调用 `XChangeKeyboardMapping` 改键位表，每次改表都会广播 `MappingNotify`，迫使 `gnome-shell`（Mutter 46）重建整张快捷键表并连刷 `Overwriting existing binding` 警告（实测 110 秒内爆发 **12,186 条警告、约 680 次连续改表**），主循环卡死超 1 分钟后在 `XSendEvent` 撞上 `BadWindow` 触发 **`SIGTRAP` 崩溃**，随后 3 次拉起失败落入 `gnome-session-failed.target` 导致整个桌面被强制注销
4. **单字 `tfc` 与词组 `libxdo` 跨 `Display*` 键表缓存污染（旧版持久化缓存的隐患）**：RustDesk 的 `tfc` 持有独立的 X11 `Display*` 连接且不跑 `MappingNotify` 事件循环，其客户端侧 Xlib/XKB 键表缓存只在 `tfc` 自己改表时刷新。如果 `libxdo` 补丁在 X11 里长期驻留自定义 Unicode 键码（如旧版 v2 的 12 槽持久化 LRU 缓存），`tfc` 会在改表瞬间抓到这些键码的快照；一旦之后 `libxdo` 淘汰改写了对应键码，手机**单独输入一个汉字**（如单打 `的`）时 `tfc` 仍按旧快照敲键，就会变成另一个错字（如输出 `输` 或 `错`），而词组连打却看似正常

**零侵入 v3 分段修复原理（为什么命名为 `libxdo.so.4`）**：

RustDesk 内部 `libxdo-sys-stub` 在 Linux 上按 **`libxdo.so.4 → libxdo.so.3 → libxdo.so`** 的顺序动态加载，而 Ubuntu 24.04 系统自带的只有 `libxdo.so.3`。因此我们可以编译一个轻量 C 代理库安装到 `/usr/local/lib/libxdo.so.4`（免重新编译 RustDesk）：

- **零侵入、不被系统更新覆盖**：仅 RustDesk 会优先加载 `/usr/local/lib/libxdo.so.4`（运行时只依赖系统目录这一份 `.so.4`，本地源码 `.c` 仅用于备份或重新编译），系统原版 `/usr/lib/x86_64-linux-gnu/libxdo.so.3` 一字未改，后续 `apt upgrade` 也不会覆盖
- **第一级——大段文本自动 `xclip` 瞬贴（`> 12` 个非 ASCII 字符，或总长 `> 64` 字节）**：不再逐字改键位表，直接通过 `xclip` 写入 X11 `CLIPBOARD`，并检查当前焦点窗口的 `WM_CLASS`——对终端窗口（`kitty` / `gnome-terminal` / `alacritty` / `konsole` 等）自动发 **`Ctrl+Shift+V`**，对 Chrome / VSCode / 飞书等桌面应用自动发 **`Ctrl+V`**。全程 **0 次 `XChangeKeyboardMapping`**，几千字约 **0.1 秒**瞬贴完成，彻底杜绝卡死与 `gnome-shell` 崩溃（如需临时关闭剪贴板通道，可设环境变量 `RUSTDESK_XDO_NO_CLIPBOARD_PASTE=1`）
- **第二级——日常短词走作用域“借用即保存、用完即原样还原”（`≤ 12` 个非 ASCII 字符）**：之所以不把日常短词也全走 `xclip`，是因为全走剪贴板会每次打字都覆盖本机刚复制的代码/图片、把手机双向剪贴板历史刷爆，且部分密码框或 TUI 窗口不认粘贴快捷键。v3 彻底弃用持久化键码缓存，改为每次 `xdo_enter_text_window` 最多临时借用 **4 个高位非修饰空键码**（避开 `tfc` 低位槽；遇到 `tfc` 已映射好的汉字直接按该键码不改表；若空槽耗尽则保存原键码整行再借用），保证每字至少 **`30ms`** 安全窗口（可通过 `RUSTDESK_XDO_UNICODE_DELAY_MS` 调整），**函数返回前把全部借用过的键码整行原样还原**（原本为空则还原为 `NoSymbol`，原本被 `tfc` 占用则原样还原回 `tfc` 字符），确保 X11 中 **零残留 `libxdo` 键码**，彻底杜绝 `tfc` 缓存污染；鼠标、短英文与快捷键 100% 透传给系统 `libxdo.so.3`

先将下方完整 v3 补丁源码保存为 `~/Downloads/libxdo_rustdesk_fix.c`：

{% spoiler "libxdo_rustdesk_fix.c v3 完整补丁源码（保存至 ~/Downloads/libxdo_rustdesk_fix.c）" %}
```c
/*
 * libxdo.so.4 wrapper v3 for RustDesk on Linux X11
 *
 * Fixes four Linux X11 Chinese/Unicode input bugs in RustDesk (libxdo.so.3 + tfc):
 *   1. X11 keycode pool exhaustion: RustDesk's tfc occupies all ~19 unused X11
 *      keycodes and never frees them until disconnect; stock libxdo.so.3 then
 *      fails or corrupts NoSymbol modifier keycodes (Meta_L/Super_L).
 *   2. Async truncation (RustDesk #17354): stock libxdo.so.3 wipes its scratch
 *      keycode 3ms after KeyPress (before KeyRelease), dropping/corrupting chars.
 *   3. GNOME Shell (Mutter X11) freeze & SIGTRAP crash on large Chinese pastes:
 *      calling XChangeKeyboardMapping hundreds of times in a row floods
 *      gnome-shell with MappingNotify keybinding rebuild storms, freezing
 *      gnome-shell until an untrapped BadWindow crashes the whole X11 session.
 *   4. Cross-Display tfc cache poisoning (v2 -> v3 fix): RustDesk's tfc keeps a
 *      separate X11 Display* connection without a MappingNotify event loop, so
 *      its Xlib/XKB client-side keymap cache is only refreshed when tfc itself
 *      calls XChangeKeyboardMapping. Leaving persistent Unicode keycodes mapped
 *      by libxdo causes tfc to snapshot them and later emit the WRONG character
 *      on single-character commits once libxdo evicts/remaps that keycode.
 *
 * Design (v3):
 *   - Tier 1 (Large Unicode text: > 12 non-ASCII chars or > 64 bytes with
 *     non-ASCII): instant X11 CLIPBOARD paste via xclip + Ctrl+V (or
 *     Ctrl+Shift+V for terminals detected via WM_CLASS). Zero
 *     XChangeKeyboardMapping calls, ~50ms even for 10,000+ chars.
 *   - Tier 2 (Short IME words: <= 12 non-ASCII chars): scoped save-and-restore
 *     temporary scratch pool (up to 4 high non-modifier unused keycodes,
 *     preferring empty slots far from tfc's low slots; falls back to saving
 *     and verbatim-restoring existing Unicode slots if all empty slots are
 *     occupied). Every character's keycode is guaranteed untouched for at least
 *     30ms (configurable via RUSTDESK_XDO_UNICODE_DELAY_MS) before reuse or
 *     restoration, and ALL borrowed keycodes are restored to their exact
 *     original keysym rows before returning—leaving ZERO lingering keycodes
 *     in X11 that could poison tfc's client-side cache.
 */

#define _GNU_SOURCE
#include <ctype.h>
#include <dlfcn.h>
#include <errno.h>
#include <fcntl.h>
#include <pthread.h>
#include <signal.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/keysym.h>
#include <X11/extensions/XTest.h>

#define REAL_LIBXDO_PATH "/usr/lib/x86_64-linux-gnu/libxdo.so.3"
#define XDO_SUCCESS 0
#define XDO_ERROR 1
#define CURRENTWINDOW ((Window)0)

/* Threshold above which non-ASCII text switches to instant clipboard paste */
#define CLIPBOARD_PASTE_NONASCII_THRESHOLD 12
#define CLIPBOARD_PASTE_BYTES_THRESHOLD 64

/* Scoped temporary scratch keycode pool for short IME words (saved & restored) */
#define TMP_POOL_SIZE 4
#define DEFAULT_UNICODE_DELAY_US 30000
#define INTER_CHAR_GAP_US 4000
#define FALLBACK_SCRATCH_KEYCODE 248
#define MAX_SAVED_KEYSYMS_PER_KC 32

typedef struct xdo {
    Display *xdpy;
    char *display_name;
    void *charcodes;
    int charcodes_len;
    int keycode_high;
    int keycode_low;
    int keysyms_per_keycode;
    int close_display_when_freed;
} xdo_t;

typedef struct xdo_search xdo_search_t;

/* Real libxdo.so.3 function pointers */
static void *real_handle = NULL;
static pthread_once_t init_once = PTHREAD_ONCE_INIT;
static pthread_mutex_t x11_remap_lock = PTHREAD_MUTEX_INITIALIZER;

static xdo_t *(*real_xdo_new)(const char *);
static xdo_t *(*real_xdo_new_with_opened_display)(Display *, const char *, int);
static void (*real_xdo_free)(xdo_t *);
static int (*real_xdo_send_keysequence_window)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_send_keysequence_window_down)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_send_keysequence_window_up)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_enter_text_window)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_click_window)(const xdo_t *, Window, int);
static int (*real_xdo_mouse_down)(const xdo_t *, Window, int);
static int (*real_xdo_mouse_up)(const xdo_t *, Window, int);
static int (*real_xdo_move_mouse)(const xdo_t *, int, int, int);
static int (*real_xdo_move_mouse_relative)(const xdo_t *, int, int);
static int (*real_xdo_move_mouse_relative_to_window)(const xdo_t *, Window, int, int);
static int (*real_xdo_get_mouse_location)(const xdo_t *, int *, int *, int *);
static int (*real_xdo_get_mouse_location2)(const xdo_t *, int *, int *, int *, Window *);
static int (*real_xdo_get_active_window)(const xdo_t *, Window *);
static int (*real_xdo_get_focused_window)(const xdo_t *, Window *);
static int (*real_xdo_get_focused_window_sane)(const xdo_t *, Window *);
static int (*real_xdo_get_window_location)(const xdo_t *, Window, int *, int *, Screen **);
static int (*real_xdo_get_window_size)(const xdo_t *, Window, unsigned int *, unsigned int *);
static unsigned int (*real_xdo_get_input_state)(const xdo_t *);
static int (*real_xdo_activate_window)(const xdo_t *, Window);
static int (*real_xdo_wait_for_mouse_move_from)(const xdo_t *, int, int);
static int (*real_xdo_wait_for_mouse_move_to)(const xdo_t *, int, int);
static int (*real_xdo_set_window_class)(const xdo_t *, Window, const char *, const char *);
static int (*real_xdo_search_windows)(const xdo_t *, const xdo_search_t *, Window **, unsigned int *);

static void load_real_libxdo(void) {
    real_handle = dlopen(REAL_LIBXDO_PATH, RTLD_NOW | RTLD_LOCAL);
    if (!real_handle) {
        real_handle = dlopen("libxdo.so.3", RTLD_NOW | RTLD_LOCAL);
    }
    if (!real_handle) {
        fprintf(stderr, "[libxdo-rustdesk-fix] Failed to dlopen libxdo.so.3: %s\n", dlerror());
        return;
    }

#define LOAD_SYM(name) real_##name = dlsym(real_handle, #name)
    LOAD_SYM(xdo_new);
    LOAD_SYM(xdo_new_with_opened_display);
    LOAD_SYM(xdo_free);
    LOAD_SYM(xdo_send_keysequence_window);
    LOAD_SYM(xdo_send_keysequence_window_down);
    LOAD_SYM(xdo_send_keysequence_window_up);
    LOAD_SYM(xdo_enter_text_window);
    LOAD_SYM(xdo_click_window);
    LOAD_SYM(xdo_mouse_down);
    LOAD_SYM(xdo_mouse_up);
    LOAD_SYM(xdo_move_mouse);
    LOAD_SYM(xdo_move_mouse_relative);
    LOAD_SYM(xdo_move_mouse_relative_to_window);
    LOAD_SYM(xdo_get_mouse_location);
    LOAD_SYM(xdo_get_mouse_location2);
    LOAD_SYM(xdo_get_active_window);
    LOAD_SYM(xdo_get_focused_window);
    LOAD_SYM(xdo_get_focused_window_sane);
    LOAD_SYM(xdo_get_window_location);
    LOAD_SYM(xdo_get_window_size);
    LOAD_SYM(xdo_get_input_state);
    LOAD_SYM(xdo_activate_window);
    LOAD_SYM(xdo_wait_for_mouse_move_from);
    LOAD_SYM(xdo_wait_for_mouse_move_to);
    LOAD_SYM(xdo_set_window_class);
    LOAD_SYM(xdo_search_windows);
#undef LOAD_SYM
}

static void ensure_loaded(void) {
    pthread_once(&init_once, load_real_libxdo);
}

static uint64_t monotonic_us(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000ULL + (uint64_t)(ts.tv_nsec / 1000L);
}

static useconds_t get_unicode_delay_us(void) {
    const char *env = getenv("RUSTDESK_XDO_UNICODE_DELAY_MS");
    if (env && *env) {
        long ms = strtol(env, NULL, 10);
        if (ms >= 0 && ms <= 500) {
            return (useconds_t)(ms * 1000);
        }
    }
    return DEFAULT_UNICODE_DELAY_US;
}

/* Decode one UTF-8 codepoint; advances *ptr. Returns 0 on end of string. */
static uint32_t utf8_next(const unsigned char **ptr) {
    const unsigned char *s = *ptr;
    unsigned char c = *s;
    if (c == 0) return 0;
    if (c < 0x80) {
        *ptr = s + 1;
        return c;
    }
    if ((c & 0xE0) == 0xC0 && (s[1] & 0xC0) == 0x80) {
        uint32_t cp = ((uint32_t)(c & 0x1F) << 6) | (uint32_t)(s[1] & 0x3F);
        *ptr = s + 2;
        return cp;
    }
    if ((c & 0xF0) == 0xE0 && (s[1] & 0xC0) == 0x80 && (s[2] & 0xC0) == 0x80) {
        uint32_t cp = ((uint32_t)(c & 0x0F) << 12) |
                      ((uint32_t)(s[1] & 0x3F) << 6) |
                      (uint32_t)(s[2] & 0x3F);
        *ptr = s + 3;
        return cp;
    }
    if ((c & 0xF8) == 0xF0 && (s[1] & 0xC0) == 0x80 &&
        (s[2] & 0xC0) == 0x80 && (s[3] & 0xC0) == 0x80) {
        uint32_t cp = ((uint32_t)(c & 0x07) << 18) |
                      ((uint32_t)(s[1] & 0x3F) << 12) |
                      ((uint32_t)(s[2] & 0x3F) << 6) |
                      (uint32_t)(s[3] & 0x3F);
        *ptr = s + 4;
        return cp;
    }
    *ptr = s + 1;
    return 0xFFFD;
}

/* =========================================================================
 * Tier 1: Instant clipboard paste for large Unicode text (0 MappingNotify!)
 * ========================================================================= */

static int name_is_terminal(const char *name) {
    if (!name || !*name) return 0;
    static const char *const terms[] = {
        "kitty", "gnome-terminal", "alacritty", "wezterm", "konsole",
        "xterm", "uxterm", "urxvt", "rxvt", "terminator", "tilix",
        "xfce4-terminal", "mate-terminal", "lxterminal", "foot",
        "ghostty", "tabby", "hyper", "st-256color", "sakura",
        "guake", "yakuake", "tilda", "qterminal", "rio", "warp", NULL
    };
    for (int i = 0; terms[i]; i++) {
        if (strcasestr(name, terms[i]) != NULL) {
            return 1;
        }
    }
    if (strcasecmp(name, "st") == 0) {
        return 1;
    }
    return 0;
}

/* Ignore transient X errors while walking focus window tree */
static int silent_x_error_handler(Display *dpy, XErrorEvent *ev) {
    (void)dpy;
    (void)ev;
    return 0;
}

static int is_focused_window_terminal(Display *dpy) {
    int (*prev_handler)(Display *, XErrorEvent *) = XSetErrorHandler(silent_x_error_handler);
    int is_term = 0;

    Window focus = None;
    int revert_to = 0;
    XGetInputFocus(dpy, &focus, &revert_to);

    Window cur = focus;
    for (int depth = 0; depth < 12 && cur != None && cur != PointerRoot; depth++) {
        XClassHint hint;
        memset(&hint, 0, sizeof(hint));
        if (XGetClassHint(dpy, cur, &hint)) {
            if (name_is_terminal(hint.res_name) || name_is_terminal(hint.res_class)) {
                is_term = 1;
            }
            if (hint.res_name) XFree(hint.res_name);
            if (hint.res_class) XFree(hint.res_class);
            if (is_term) break;
        }
        Window root = None, parent = None;
        Window *children = NULL;
        unsigned int nchildren = 0;
        if (!XQueryTree(dpy, cur, &root, &parent, &children, &nchildren)) {
            break;
        }
        if (children) XFree(children);
        if (parent == None || parent == root || parent == cur) {
            break;
        }
        cur = parent;
    }

    XSync(dpy, False);
    XSetErrorHandler(prev_handler);
    return is_term;
}

static int set_x11_clipboard_via_xclip(Display *dpy, const char *text, size_t len) {
    if (access("/usr/bin/xclip", X_OK) != 0) {
        return 0;
    }
    const char *dpy_name = DisplayString(dpy);
    if (!dpy_name || !*dpy_name) {
        dpy_name = getenv("DISPLAY");
    }

    int pipefd[2];
    if (pipe(pipefd) != 0) {
        return 0;
    }

    pid_t pid = fork();
    if (pid < 0) {
        close(pipefd[0]);
        close(pipefd[1]);
        return 0;
    }

    if (pid == 0) {
        /* Child: redirect stdin from pipe, stdout/stderr to /dev/null so xclip daemon won't block */
        close(pipefd[1]);
        dup2(pipefd[0], STDIN_FILENO);
        close(pipefd[0]);

        int devnull = open("/dev/null", O_RDWR);
        if (devnull >= 0) {
            dup2(devnull, STDOUT_FILENO);
            dup2(devnull, STDERR_FILENO);
            if (devnull > STDERR_FILENO) close(devnull);
        }

        if (dpy_name && *dpy_name) {
            execl("/usr/bin/xclip", "xclip", "-display", dpy_name,
                  "-selection", "clipboard", "-in", (char *)NULL);
        } else {
            execl("/usr/bin/xclip", "xclip", "-selection", "clipboard", "-in", (char *)NULL);
        }
        _exit(127);
    }

    /* Parent: write UTF-8 text into pipe and reap xclip starter process */
    close(pipefd[0]);
    size_t written = 0;
    int write_ok = 1;
    while (written < len) {
        ssize_t n = write(pipefd[1], text + written, len - written);
        if (n < 0) {
            if (errno == EINTR) continue;
            write_ok = 0;
            break;
        }
        written += (size_t)n;
    }
    close(pipefd[1]);

    int status = 0;
    while (waitpid(pid, &status, 0) < 0) {
        if (errno == EINTR) continue;
        break;
    }

    if (!write_ok) {
        return 0;
    }
    /* Give xclip daemon a moment to claim CLIPBOARD selection ownership */
    usleep(45000);
    return 1;
}

static int paste_via_clipboard(Display *dpy, const char *text, size_t len) {
    if (!set_x11_clipboard_via_xclip(dpy, text, len)) {
        return 0;
    }

    KeyCode kc_ctrl = XKeysymToKeycode(dpy, XK_Control_L);
    KeyCode kc_shift = XKeysymToKeycode(dpy, XK_Shift_L);
    KeyCode kc_v = XKeysymToKeycode(dpy, XK_v);
    if (kc_ctrl == 0 || kc_v == 0) {
        return 0;
    }

    int use_shift = is_focused_window_terminal(dpy);

    XTestFakeKeyEvent(dpy, kc_ctrl, True, CurrentTime);
    if (use_shift && kc_shift != 0) {
        XTestFakeKeyEvent(dpy, kc_shift, True, CurrentTime);
    }
    XSync(dpy, False);
    usleep(8000);

    XTestFakeKeyEvent(dpy, kc_v, True, CurrentTime);
    XTestFakeKeyEvent(dpy, kc_v, False, CurrentTime);
    XSync(dpy, False);
    usleep(8000);

    if (use_shift && kc_shift != 0) {
        XTestFakeKeyEvent(dpy, kc_shift, False, CurrentTime);
    }
    XTestFakeKeyEvent(dpy, kc_ctrl, False, CurrentTime);
    XSync(dpy, False);
    usleep(25000);
    return 1;
}

/* =========================================================================
 * Tier 2: Scoped save-and-restore scratch keycode pool (zero tfc poisoning)
 * ========================================================================= */

typedef struct {
    int kc;
    KeySym cur_sym;
    KeySym orig_row[MAX_SAVED_KEYSYMS_PER_KC];
    int orig_len;
    int orig_was_empty;
    int dirty;
    uint64_t last_press_us;
} tmp_slot_t;

static void build_modifier_set(Display *dpy, uint8_t is_mod[256]) {
    memset(is_mod, 0, 256);
    XModifierKeymap *modmap = XGetModifierMapping(dpy);
    if (!modmap) return;
    int total = 8 * modmap->max_keypermod;
    for (int i = 0; i < total; i++) {
        KeyCode kc = modmap->modifiermap[i];
        if (kc != 0) {
            is_mod[kc] = 1;
        }
    }
    XFreeModifiermap(modmap);
}

static void save_slot_orig(tmp_slot_t *slot, int kc, const KeySym *syms, int min_kc, int syms_per_kc) {
    slot->kc = kc;
    slot->cur_sym = NoSymbol;
    slot->dirty = 0;
    slot->last_press_us = 0;
    slot->orig_was_empty = 1;

    int copy_n = syms_per_kc;
    if (copy_n < 0) copy_n = 0;
    if (copy_n > MAX_SAVED_KEYSYMS_PER_KC) copy_n = MAX_SAVED_KEYSYMS_PER_KC;
    slot->orig_len = copy_n;

    if (syms && copy_n > 0) {
        int base = (kc - min_kc) * syms_per_kc;
        for (int j = 0; j < copy_n; j++) {
            slot->orig_row[j] = syms[base + j];
            if (slot->orig_row[j] != NoSymbol) {
                slot->orig_was_empty = 0;
            }
        }
    } else {
        slot->orig_len = 1;
        slot->orig_row[0] = NoSymbol;
    }
}

static void restore_keycode_row(Display *dpy, int kc, const KeySym *orig_row, int orig_len, int orig_was_empty) {
    if (orig_was_empty || orig_len <= 0) {
        KeySym zero[MAX_SAVED_KEYSYMS_PER_KC];
        int n = (orig_len > 0 && orig_len <= MAX_SAVED_KEYSYMS_PER_KC) ? orig_len : 1;
        for (int i = 0; i < n; i++) zero[i] = NoSymbol;
        XChangeKeyboardMapping(dpy, kc, n, zero, 1);
    } else {
        /*
         * If column 0 is a Unicode keysym (e.g. mapped by tfc with syms_per_kc=1),
         * restore the exact saved row so both Xlib core and XKB views match verbatim.
         */
        XChangeKeyboardMapping(dpy, kc, orig_len, (KeySym *)orig_row, 1);
    }
}

/*
 * Check if `ks` is already mapped at column 0 of a live non-modifier Unicode
 * keycode (e.g. mapped by tfc) that is not currently modified by our pool.
 */
static int find_live_unicode_keycode(const KeySym *syms, int min_kc, int max_kc,
                                     int syms_per_kc, const uint8_t is_mod[256],
                                     const tmp_slot_t *pool, int pool_count, KeySym ks) {
    if (!syms || syms_per_kc <= 0) return 0;
    if ((ks & 0xFF000000UL) != 0x01000000UL) return 0;

    for (int kc = min_kc; kc <= max_kc; kc++) {
        if (is_mod[kc]) continue;
        int base = (kc - min_kc) * syms_per_kc;
        if (syms[base] != ks) continue;

        int dirty_in_pool = 0;
        for (int i = 0; i < pool_count; i++) {
            if (pool[i].kc == kc && pool[i].dirty) {
                dirty_in_pool = 1;
                break;
            }
        }
        if (!dirty_in_pool) {
            return kc;
        }
    }
    return 0;
}

static int init_scoped_pool(Display *dpy, KeySym **syms_out, int *min_kc_out,
                            int *max_kc_out, int *syms_per_kc_out,
                            uint8_t is_mod[256], tmp_slot_t pool[TMP_POOL_SIZE]) {
    int min_kc = 8, max_kc = 255;
    XDisplayKeycodes(dpy, &min_kc, &max_kc);
    if (min_kc < 8) min_kc = 8;
    if (max_kc > 255) max_kc = 255;

    build_modifier_set(dpy, is_mod);

    int count = max_kc - min_kc + 1;
    int syms_per_kc = 0;
    KeySym *syms = XGetKeyboardMapping(dpy, (KeyCode)min_kc, count, &syms_per_kc);

    *syms_out = syms;
    *min_kc_out = min_kc;
    *max_kc_out = max_kc;
    *syms_per_kc_out = syms_per_kc;

    int pool_count = 0;
    if (!syms || syms_per_kc <= 0) {
        save_slot_orig(&pool[0], FALLBACK_SCRATCH_KEYCODE, NULL, min_kc, 0);
        return 1;
    }

    int low_bound = (min_kc < 9) ? 9 : min_kc;

    /* Pass 1: completely empty non-modifier keycodes (high-to-low, far from tfc's low slots) */
    for (int kc = max_kc; kc >= low_bound && pool_count < TMP_POOL_SIZE; kc--) {
        if (is_mod[kc]) continue;
        int base = (kc - min_kc) * syms_per_kc;
        int empty = 1;
        for (int j = 0; j < syms_per_kc; j++) {
            if (syms[base + j] != NoSymbol) {
                empty = 0;
                break;
            }
        }
        if (empty) {
            save_slot_orig(&pool[pool_count], kc, syms, min_kc, syms_per_kc);
            pool_count++;
        }
    }

    /*
     * Pass 2: only if ALL empty slots are currently occupied (e.g. tfc/VNC
     * filled every slot), temporarily borrow high 0x0100xxxx Unicode slots
     * and restore their exact original keysym rows before returning.
     */
    if (pool_count == 0) {
        for (int kc = max_kc; kc >= low_bound && pool_count < TMP_POOL_SIZE; kc--) {
            if (is_mod[kc]) continue;
            int base = (kc - min_kc) * syms_per_kc;
            if ((syms[base] & 0xFF000000UL) == 0x01000000UL) {
                save_slot_orig(&pool[pool_count], kc, syms, min_kc, syms_per_kc);
                pool_count++;
            }
        }
    }

    if (pool_count == 0) {
        save_slot_orig(&pool[0], FALLBACK_SCRATCH_KEYCODE, syms, min_kc, syms_per_kc);
        pool_count = 1;
    }

    return pool_count;
}

/* Parse "Uxxxx" hex keysym string (e.g., "U4E2D") into Unicode codepoint >= 0x80 */
static int parse_unicode_keyseq(const char *keyseq, uint32_t *cp_out) {
    if (!keyseq || keyseq[0] != 'U' || keyseq[1] == '\0') {
        return 0;
    }
    const char *p = keyseq + 1;
    size_t digits = 0;
    uint32_t val = 0;
    while (*p) {
        if (!isxdigit((unsigned char)*p) || digits >= 6) {
            return 0;
        }
        val <<= 4;
        if (*p >= '0' && *p <= '9') val |= (uint32_t)(*p - '0');
        else if (*p >= 'a' && *p <= 'f') val |= (uint32_t)(*p - 'a' + 10);
        else val |= (uint32_t)(*p - 'A' + 10);
        digits++;
        p++;
    }
    if (digits < 2 || val < 0x80 || val > 0x10FFFF) {
        return 0;
    }
    *cp_out = val;
    return 1;
}

/* Track active down keys for xdo_send_keysequence_window_down/up fallback */
#define ACTIVE_DOWN_SLOTS 8
typedef struct {
    Display *dpy;
    uint32_t cp;
    int kc;
    int dirty;
    KeySym orig_row[MAX_SAVED_KEYSYMS_PER_KC];
    int orig_len;
    int orig_was_empty;
} active_down_t;

static active_down_t active_down[ACTIVE_DOWN_SLOTS];

static int keycode_in_active_down(int kc) {
    for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
        if (active_down[i].cp != 0 && active_down[i].kc == kc) {
            return 1;
        }
    }
    return 0;
}

int xdo_enter_text_window(const xdo_t *xdo, Window window, const char *string, useconds_t delay) {
    ensure_loaded();
    if (!xdo || !string) {
        return XDO_ERROR;
    }
    size_t str_len = strlen(string);
    if (str_len == 0) {
        return XDO_SUCCESS;
    }

    /* Count non-ASCII codepoints to pick optimal strategy */
    int non_ascii_count = 0;
    const unsigned char *scan = (const unsigned char *)string;
    while (*scan) {
        uint32_t cp = utf8_next(&scan);
        if (cp >= 0x80) {
            non_ascii_count++;
        }
    }

    /* Fast path: short pure ASCII or targeted non-CURRENTWINDOW -> stock libxdo */
    if ((non_ascii_count == 0 && str_len <= CLIPBOARD_PASTE_BYTES_THRESHOLD) ||
        window != CURRENTWINDOW || !xdo->xdpy) {
        return real_xdo_enter_text_window
                   ? real_xdo_enter_text_window(xdo, window, string, delay)
                   : XDO_ERROR;
    }

    pthread_mutex_lock(&x11_remap_lock);
    Display *dpy = xdo->xdpy;

    /*
     * Tier 1: Large Unicode text -> instant X11 CLIPBOARD paste (0 MappingNotify!)
     * Prevents gnome-shell keybinding rebuild storms and eliminates paste hangs.
     */
    const char *disable_clip = getenv("RUSTDESK_XDO_NO_CLIPBOARD_PASTE");
    int allow_clip = !(disable_clip && disable_clip[0] == '1');
    if (allow_clip &&
        (non_ascii_count > CLIPBOARD_PASTE_NONASCII_THRESHOLD ||
         str_len > CLIPBOARD_PASTE_BYTES_THRESHOLD)) {
        if (paste_via_clipboard(dpy, string, str_len)) {
            pthread_mutex_unlock(&x11_remap_lock);
            return XDO_SUCCESS;
        }
    }

    /*
     * Tier 2: Short IME words -> scoped save-and-restore temporary keycode pool.
     * Every borrowed keycode is restored to its exact original mapping before
     * returning, so tfc's separate Display* keymap cache is NEVER poisoned.
     */
    useconds_t uni_delay = get_unicode_delay_us();
    KeySym *live_syms = NULL;
    int min_kc = 8, max_kc = 255, syms_per_kc = 0;
    uint8_t is_mod[256];
    tmp_slot_t pool[TMP_POOL_SIZE];
    int pool_count = init_scoped_pool(dpy, &live_syms, &min_kc, &max_kc, &syms_per_kc, is_mod, pool);

    uint64_t last_any_press_us = 0;
    const unsigned char *p = (const unsigned char *)string;
    while (*p) {
        if (*p < 0x80) {
            const unsigned char *start = p;
            while (*p && *p < 0x80) {
                p++;
            }
            size_t ascii_len = (size_t)(p - start);
            char *buf = (char *)malloc(ascii_len + 1);
            if (buf) {
                memcpy(buf, start, ascii_len);
                buf[ascii_len] = '\0';
                if (real_xdo_enter_text_window) {
                    real_xdo_enter_text_window(xdo, window, buf, delay);
                }
                free(buf);
            }
        } else {
            uint32_t cp = utf8_next(&p);
            if (cp < 0x80) continue;

            KeySym ks = (KeySym)(0x01000000UL | cp);

            /* Keep small pacing gap between consecutive characters */
            if (last_any_press_us > 0) {
                uint64_t gap = monotonic_us() - last_any_press_us;
                if (gap < INTER_CHAR_GAP_US) {
                    usleep((useconds_t)(INTER_CHAR_GAP_US - gap));
                }
            }

            /* 1. Reuse a dirty slot in our scoped pool if it already holds `ks` */
            int chosen_slot = -1;
            for (int i = 0; i < pool_count; i++) {
                if (pool[i].dirty && pool[i].cur_sym == ks) {
                    chosen_slot = i;
                    break;
                }
            }

            if (chosen_slot >= 0) {
                int kc = pool[chosen_slot].kc;
                XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
                XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
                XSync(dpy, False);
                uint64_t now = monotonic_us();
                pool[chosen_slot].last_press_us = now;
                last_any_press_us = now;
                continue;
            }

            /* 2. Reuse a live non-modifier Unicode keycode already mapped in X11 (e.g. by tfc) */
            int existing_kc = find_live_unicode_keycode(live_syms, min_kc, max_kc,
                                                        syms_per_kc, is_mod,
                                                        pool, pool_count, ks);
            if (existing_kc > 0) {
                XTestFakeKeyEvent(dpy, (unsigned int)existing_kc, True, CurrentTime);
                XTestFakeKeyEvent(dpy, (unsigned int)existing_kc, False, CurrentTime);
                XSync(dpy, False);
                last_any_press_us = monotonic_us();
                continue;
            }

            /* 3. Pick an unused slot first; otherwise reuse the oldest-pressed slot after uni_delay */
            for (int i = 0; i < pool_count; i++) {
                if (!pool[i].dirty) {
                    chosen_slot = i;
                    break;
                }
            }
            if (chosen_slot < 0) {
                chosen_slot = 0;
                for (int i = 1; i < pool_count; i++) {
                    if (pool[i].last_press_us < pool[chosen_slot].last_press_us) {
                        chosen_slot = i;
                    }
                }
                if (uni_delay > 0 && pool[chosen_slot].last_press_us > 0) {
                    uint64_t elapsed = monotonic_us() - pool[chosen_slot].last_press_us;
                    if (elapsed < uni_delay) {
                        usleep((useconds_t)(uni_delay - elapsed));
                    }
                }
            }

            int kc = pool[chosen_slot].kc;
            XChangeKeyboardMapping(dpy, kc, 1, &ks, 1);
            XSync(dpy, False);

            pool[chosen_slot].cur_sym = ks;
            pool[chosen_slot].dirty = 1;

            XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
            XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
            XSync(dpy, False);

            uint64_t now = monotonic_us();
            pool[chosen_slot].last_press_us = now;
            last_any_press_us = now;
        }
    }

    /*
     * Wait until every modified scratch keycode has settled for at least
     * uni_delay, then restore ALL borrowed keycodes back to their exact
     * original mappings (NoSymbol or tfc's Unicode row).
     */
    uint64_t max_dirty_press_us = 0;
    int any_dirty = 0;
    for (int i = 0; i < pool_count; i++) {
        if (pool[i].dirty) {
            any_dirty = 1;
            if (pool[i].last_press_us > max_dirty_press_us) {
                max_dirty_press_us = pool[i].last_press_us;
            }
        }
    }

    if (any_dirty) {
        if (uni_delay > 0 && max_dirty_press_us > 0) {
            uint64_t elapsed = monotonic_us() - max_dirty_press_us;
            if (elapsed < uni_delay) {
                usleep((useconds_t)(uni_delay - elapsed));
            }
        }
        for (int i = 0; i < pool_count; i++) {
            if (pool[i].dirty) {
                restore_keycode_row(dpy, pool[i].kc, pool[i].orig_row,
                                    pool[i].orig_len, pool[i].orig_was_empty);
            }
        }
        XSync(dpy, False);
    }

    if (live_syms) {
        XFree(live_syms);
    }

    pthread_mutex_unlock(&x11_remap_lock);
    return XDO_SUCCESS;
}

int xdo_send_keysequence_window_down(const xdo_t *xdo, Window window, const char *keysequence, useconds_t delay) {
    ensure_loaded();
    uint32_t cp = 0;
    if (xdo && xdo->xdpy && window == CURRENTWINDOW && parse_unicode_keyseq(keysequence, &cp)) {
        pthread_mutex_lock(&x11_remap_lock);
        Display *dpy = xdo->xdpy;
        KeySym ks = (KeySym)(0x01000000UL | cp);

        int min_kc = 8, max_kc = 255;
        XDisplayKeycodes(dpy, &min_kc, &max_kc);
        if (min_kc < 8) min_kc = 8;
        if (max_kc > 255) max_kc = 255;

        uint8_t is_mod[256];
        build_modifier_set(dpy, is_mod);

        int count = max_kc - min_kc + 1;
        int syms_per_kc = 0;
        KeySym *syms = XGetKeyboardMapping(dpy, (KeyCode)min_kc, count, &syms_per_kc);

        int slot_idx = -1;
        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp == cp && active_down[i].dpy == dpy) {
                slot_idx = i;
                break;
            }
        }
        if (slot_idx < 0) {
            for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
                if (active_down[i].cp == 0) {
                    slot_idx = i;
                    break;
                }
            }
        }

        int kc = 0;
        int dirty = 0;
        tmp_slot_t saved;
        memset(&saved, 0, sizeof(saved));

        /* Check if already down in active_down */
        if (slot_idx >= 0 && active_down[slot_idx].cp == cp) {
            kc = active_down[slot_idx].kc;
            dirty = active_down[slot_idx].dirty;
        } else {
            /* 1. Try existing live Unicode keycode */
            if (syms && syms_per_kc > 0) {
                for (int c = min_kc; c <= max_kc; c++) {
                    if (is_mod[c] || keycode_in_active_down(c)) continue;
                    int base = (c - min_kc) * syms_per_kc;
                    if (syms[base] == ks) {
                        kc = c;
                        dirty = 0;
                        break;
                    }
                }
            }
            /* 2. Pick highest empty non-modifier keycode */
            int low_bound = (min_kc < 9) ? 9 : min_kc;
            if (kc == 0 && syms && syms_per_kc > 0) {
                for (int c = max_kc; c >= low_bound; c--) {
                    if (is_mod[c] || keycode_in_active_down(c)) continue;
                    int base = (c - min_kc) * syms_per_kc;
                    int empty = 1;
                    for (int j = 0; j < syms_per_kc; j++) {
                        if (syms[base + j] != NoSymbol) {
                            empty = 0;
                            break;
                        }
                    }
                    if (empty) {
                        kc = c;
                        dirty = 1;
                        save_slot_orig(&saved, c, syms, min_kc, syms_per_kc);
                        break;
                    }
                }
            }
            /* 3. Fallback: borrow highest Unicode keycode and restore on key_up */
            if (kc == 0 && syms && syms_per_kc > 0) {
                for (int c = max_kc; c >= low_bound; c--) {
                    if (is_mod[c] || keycode_in_active_down(c)) continue;
                    int base = (c - min_kc) * syms_per_kc;
                    if ((syms[base] & 0xFF000000UL) == 0x01000000UL) {
                        kc = c;
                        dirty = 1;
                        save_slot_orig(&saved, c, syms, min_kc, syms_per_kc);
                        break;
                    }
                }
            }
            if (kc == 0) {
                kc = FALLBACK_SCRATCH_KEYCODE;
                dirty = 1;
                save_slot_orig(&saved, kc, syms, min_kc, syms_per_kc);
            }

            if (dirty) {
                XChangeKeyboardMapping(dpy, kc, 1, &ks, 1);
                XSync(dpy, False);
            }

            if (slot_idx >= 0) {
                active_down[slot_idx].dpy = dpy;
                active_down[slot_idx].cp = cp;
                active_down[slot_idx].kc = kc;
                active_down[slot_idx].dirty = dirty;
                active_down[slot_idx].orig_len = saved.orig_len;
                active_down[slot_idx].orig_was_empty = saved.orig_was_empty;
                memcpy(active_down[slot_idx].orig_row, saved.orig_row, sizeof(saved.orig_row));
            }
        }

        if (syms) XFree(syms);

        XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
        XSync(dpy, False);
        pthread_mutex_unlock(&x11_remap_lock);
        return XDO_SUCCESS;
    }
    return real_xdo_send_keysequence_window_down
               ? real_xdo_send_keysequence_window_down(xdo, window, keysequence, delay)
               : XDO_ERROR;
}

int xdo_send_keysequence_window_up(const xdo_t *xdo, Window window, const char *keysequence, useconds_t delay) {
    ensure_loaded();
    uint32_t cp = 0;
    if (xdo && xdo->xdpy && window == CURRENTWINDOW && parse_unicode_keyseq(keysequence, &cp)) {
        pthread_mutex_lock(&x11_remap_lock);
        Display *dpy = xdo->xdpy;
        int kc = 0;
        int dirty = 0;
        KeySym orig_row[MAX_SAVED_KEYSYMS_PER_KC];
        int orig_len = 0;
        int orig_was_empty = 1;

        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp == cp) {
                kc = active_down[i].kc;
                dirty = active_down[i].dirty;
                orig_len = active_down[i].orig_len;
                orig_was_empty = active_down[i].orig_was_empty;
                memcpy(orig_row, active_down[i].orig_row, sizeof(orig_row));
                memset(&active_down[i], 0, sizeof(active_down[i]));
                break;
            }
        }
        if (kc >= 8) {
            XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
            XSync(dpy, False);
            if (dirty) {
                useconds_t uni_delay = get_unicode_delay_us();
                if (uni_delay > 0) {
                    usleep(uni_delay);
                }
                restore_keycode_row(dpy, kc, orig_row, orig_len, orig_was_empty);
                XSync(dpy, False);
            }
        }
        pthread_mutex_unlock(&x11_remap_lock);
        return XDO_SUCCESS;
    }
    return real_xdo_send_keysequence_window_up
               ? real_xdo_send_keysequence_window_up(xdo, window, keysequence, delay)
               : XDO_ERROR;
}

int xdo_send_keysequence_window(const xdo_t *xdo, Window window, const char *keysequence, useconds_t delay) {
    ensure_loaded();
    uint32_t cp = 0;
    if (xdo && xdo->xdpy && window == CURRENTWINDOW && parse_unicode_keyseq(keysequence, &cp)) {
        int r1 = xdo_send_keysequence_window_down(xdo, window, keysequence, delay / 2);
        int r2 = xdo_send_keysequence_window_up(xdo, window, keysequence, delay / 2);
        return (r1 == XDO_SUCCESS && r2 == XDO_SUCCESS) ? XDO_SUCCESS : XDO_ERROR;
    }
    return real_xdo_send_keysequence_window
               ? real_xdo_send_keysequence_window(xdo, window, keysequence, delay)
               : XDO_ERROR;
}

void xdo_free(xdo_t *xdo) {
    ensure_loaded();
    pthread_mutex_lock(&x11_remap_lock);
    if (xdo && xdo->xdpy) {
        int restored = 0;
        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp != 0 && active_down[i].dpy == xdo->xdpy) {
                if (active_down[i].dirty && active_down[i].kc >= 8) {
                    restore_keycode_row(xdo->xdpy, active_down[i].kc,
                                        active_down[i].orig_row,
                                        active_down[i].orig_len,
                                        active_down[i].orig_was_empty);
                    restored = 1;
                }
                memset(&active_down[i], 0, sizeof(active_down[i]));
            }
        }
        if (restored) {
            XSync(xdo->xdpy, False);
        }
    }
    pthread_mutex_unlock(&x11_remap_lock);
    if (real_xdo_free) real_xdo_free(xdo);
}

/* Direct pass-through wrappers for all remaining libxdo symbols used by RustDesk */
xdo_t *xdo_new(const char *display) {
    ensure_loaded();
    return real_xdo_new ? real_xdo_new(display) : NULL;
}

xdo_t *xdo_new_with_opened_display(Display *xdpy, const char *display, int close_display_when_freed) {
    ensure_loaded();
    return real_xdo_new_with_opened_display
               ? real_xdo_new_with_opened_display(xdpy, display, close_display_when_freed)
               : NULL;
}

int xdo_click_window(const xdo_t *xdo, Window window, int button) {
    ensure_loaded();
    return real_xdo_click_window ? real_xdo_click_window(xdo, window, button) : XDO_ERROR;
}

int xdo_mouse_down(const xdo_t *xdo, Window window, int button) {
    ensure_loaded();
    return real_xdo_mouse_down ? real_xdo_mouse_down(xdo, window, button) : XDO_ERROR;
}

int xdo_mouse_up(const xdo_t *xdo, Window window, int button) {
    ensure_loaded();
    return real_xdo_mouse_up ? real_xdo_mouse_up(xdo, window, button) : XDO_ERROR;
}

int xdo_move_mouse(const xdo_t *xdo, int x, int y, int screen) {
    ensure_loaded();
    return real_xdo_move_mouse ? real_xdo_move_mouse(xdo, x, y, screen) : XDO_ERROR;
}

int xdo_move_mouse_relative(const xdo_t *xdo, int x, int y) {
    ensure_loaded();
    return real_xdo_move_mouse_relative ? real_xdo_move_mouse_relative(xdo, x, y) : XDO_ERROR;
}

int xdo_move_mouse_relative_to_window(const xdo_t *xdo, Window window, int x, int y) {
    ensure_loaded();
    return real_xdo_move_mouse_relative_to_window
               ? real_xdo_move_mouse_relative_to_window(xdo, window, x, y)
               : XDO_ERROR;
}

int xdo_get_mouse_location(const xdo_t *xdo, int *x, int *y, int *screen_num) {
    ensure_loaded();
    return real_xdo_get_mouse_location ? real_xdo_get_mouse_location(xdo, x, y, screen_num) : XDO_ERROR;
}

int xdo_get_mouse_location2(const xdo_t *xdo, int *x_ret, int *y_ret, int *screen_num_ret, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_mouse_location2
               ? real_xdo_get_mouse_location2(xdo, x_ret, y_ret, screen_num_ret, window_ret)
               : XDO_ERROR;
}

int xdo_get_active_window(const xdo_t *xdo, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_active_window ? real_xdo_get_active_window(xdo, window_ret) : XDO_ERROR;
}

int xdo_get_focused_window(const xdo_t *xdo, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_focused_window ? real_xdo_get_focused_window(xdo, window_ret) : XDO_ERROR;
}

int xdo_get_focused_window_sane(const xdo_t *xdo, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_focused_window_sane ? real_xdo_get_focused_window_sane(xdo, window_ret) : XDO_ERROR;
}

int xdo_get_window_location(const xdo_t *xdo, Window wid, int *x_ret, int *y_ret, Screen **screen_ret) {
    ensure_loaded();
    return real_xdo_get_window_location
               ? real_xdo_get_window_location(xdo, wid, x_ret, y_ret, screen_ret)
               : XDO_ERROR;
}

int xdo_get_window_size(const xdo_t *xdo, Window wid, unsigned int *width_ret, unsigned int *height_ret) {
    ensure_loaded();
    return real_xdo_get_window_size ? real_xdo_get_window_size(xdo, wid, width_ret, height_ret) : XDO_ERROR;
}

unsigned int xdo_get_input_state(const xdo_t *xdo) {
    ensure_loaded();
    return real_xdo_get_input_state ? real_xdo_get_input_state(xdo) : 0;
}

int xdo_activate_window(const xdo_t *xdo, Window wid) {
    ensure_loaded();
    return real_xdo_activate_window ? real_xdo_activate_window(xdo, wid) : XDO_ERROR;
}

int xdo_wait_for_mouse_move_from(const xdo_t *xdo, int origin_x, int origin_y) {
    ensure_loaded();
    return real_xdo_wait_for_mouse_move_from
               ? real_xdo_wait_for_mouse_move_from(xdo, origin_x, origin_y)
               : XDO_ERROR;
}

int xdo_wait_for_mouse_move_to(const xdo_t *xdo, int dest_x, int dest_y) {
    ensure_loaded();
    return real_xdo_wait_for_mouse_move_to ? real_xdo_wait_for_mouse_move_to(xdo, dest_x, dest_y) : XDO_ERROR;
}

int xdo_set_window_class(const xdo_t *xdo, Window wid, const char *name, const char *_class) {
    ensure_loaded();
    return real_xdo_set_window_class ? real_xdo_set_window_class(xdo, wid, name, _class) : XDO_ERROR;
}

int xdo_search_windows(const xdo_t *xdo, const xdo_search_t *search, Window **windowlist_ret, unsigned int *nwindows_ret) {
    ensure_loaded();
    return real_xdo_search_windows
               ? real_xdo_search_windows(xdo, search, windowlist_ret, nwindows_ret)
               : XDO_ERROR;
}
```
{% endspoiler %}

接着安装编译依赖与 `xclip`（用于大段文本瞬贴），编译安装到 `/usr/local/lib/libxdo.so.4`，刷新动态库缓存并重启 `rustdesk` 服务：

```bash
# 1. 安装编译工具、X11 / XTest 开发头文件以及 xclip
sudo apt install -y gcc libx11-dev libxtst-dev xclip

# 2. 编译轻量代理库 libxdo.so.4
gcc -O2 -Wall -Wextra -Werror -shared -fPIC \
    -Wl,-soname,libxdo.so.4 \
    ~/Downloads/libxdo_rustdesk_fix.c \
    -o ~/Downloads/libxdo.so.4 \
    -lX11 -lXtst -ldl -lpthread

# 3. 安装到 /usr/local/lib、刷新动态库缓存并重启 RustDesk
sudo install -m 0755 ~/Downloads/libxdo.so.4 /usr/local/lib/libxdo.so.4
sudo ldconfig
sudo systemctl restart rustdesk
```

在独立 `Xvfb + GTK 3` 回归与 `tfc + libxdo` 交替输入 A/B 压测中，升级到 v3 后全部场景均零错字、零键码泄漏且无 `MappingNotify` 风暴：

- **模拟 `tfc` 单字 + `libxdo` 词组交替输入与满槽回绕（84 字）**：旧版 v2 直接复现单字错字（`的 → 错`、`七 → 合`）；**v3 实现 `84 / 84` 精确一致且 X11 键码零残留**
- **1,986 字中英混合大段粘贴（走 `xclip` 通道）**：**`1986 / 1986` 精确一致，耗时 `0.110s`**（`0` 次键位表修改）
- **1,100 字符纯英文大段粘贴（走 `xclip` 通道）**：**`1100 / 1100` 精确一致，耗时 `0.108s`**
- **0 空槽起步连续 124 个不重复汉字 + `Uxxxx` 路径**：**`124 / 124` 精确一致**并在每次调用返回前原样还原键码

> **使用边界与回滚提示**：v3 保证 `libxdo` 侧对 X11 键码零残留，但 RustDesk 上游 `tfc` 本身不消费 `MappingNotify`，因此应避免在同一桌面会话里**同时混用其他会常驻修改 X11 `Uxxxx` 键码的程序**（例如一边用 RustDesk 一边用 TigerVNC 输入中文）。若从旧版 v2 升级或未来需卸载恢复默认（例如 Ubuntu 跨大版本自带官方 `libxdo4`），执行 `sudo rm -f /usr/local/lib/libxdo.so.4 && sudo ldconfig && sudo systemctl restart rustdesk` 即可无痕移除（`~/Downloads` 下的本地 `.c` / `.so.4` 副本不影响运行）

#### 步骤 5：防火墙放行与服务验证

如果 Ubuntu 开启了 `ufw` 防火墙，建议**仅对 ZeroTier 虚拟网卡（`zt*`）和内网网卡放行 TCP `21118`**，不要将其暴露到公网：

```bash
# 查看所有 ZeroTier 虚拟网卡名称与分配到的 IP
ip -br a | grep -E '^(zt|en|eth|wl)'

# 若启用了 ufw，按实际网卡名放行 TCP 21118（将 <zt_iface> 替换为上面的 zt* 网卡名）
sudo ufw allow in on <zt_iface> to any port 21118 proto tcp comment "RustDesk Direct IP"
```

最后验证 `rustdesk.service` 状态、`21118` 监听端口以及 `libxdo.so.4` 补丁已就绪：

```bash
# 确认服务处于 active 状态
systemctl is-active rustdesk

# 确认正在监听 TCP 21118（出现 *:21118 或 0.0.0.0:21118 即正常）
sudo ss -tlnp | grep 21118

# 确认动态库缓存已识别 /usr/local/lib/libxdo.so.4
ldconfig -p | grep libxdo

# X11 下检查服务端日志应出现 "libxdo-sys Loaded libxdo.so.4"；Wayland 下应出现 "drm: consumer" 与 "UInput"
grep -E "Loaded libxdo|drm: consumer|UInput|nvenc" ~/.local/share/logs/RustDesk/server/rustdesk_rCURRENT.log | tail -n 10
```

{% spoiler "Ubuntu 被控端一键安装配置脚本（可选）" %}
如果你有多台 Ubuntu 主机需要批量配置，可以将 `libxdo_rustdesk_fix.c` 与下方脚本放在同一目录（或 `~/Downloads/libxdo_rustdesk_fix.c`），执行 `sudo bash setup_rustdesk.sh` 即可一站式完成安装、设密、开启 IP 直连、编译部署 `libxdo.so.4` 中文补丁与 UFW 放行：

```bash
#!/usr/bin/env bash
set -euo pipefail

VERSION="1.5.5"
DEB_URL="https://github.com/rustdesk/rustdesk/releases/download/${VERSION}/rustdesk-${VERSION}-x86_64.deb"
DEB_PATH="/tmp/rustdesk-${VERSION}-x86_64.deb"
ROOT_CFG_FILE="/root/.config/rustdesk/RustDesk2.toml"

if [[ "${EUID}" -ne 0 ]]; then
    echo "请使用 sudo 运行：sudo bash $0" >&2
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
USER_HOME="$(getent passwd "${SUDO_USER:-root}" | cut -d: -f6)"
PATCH_SRC="${SCRIPT_DIR}/libxdo_rustdesk_fix.c"
[[ -f "${PATCH_SRC}" ]] || PATCH_SRC="${USER_HOME}/Downloads/libxdo_rustdesk_fix.c"

echo "==> [1/6] 下载并安装 RustDesk ${VERSION}..."
[[ -f "${DEB_PATH}" ]] || wget -O "${DEB_PATH}" "${DEB_URL}"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y "${DEB_PATH}"
sleep 2

echo "==> [2/6] 设置固定访问密码..."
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

echo "==> [3/6] 写入 IP 直连配置..."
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
    "allow-drm-capture": "'Y'",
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

echo "==> [4/6] 编译并安装 X11 中文防丢字补丁 (/usr/local/lib/libxdo.so.4)..."
if [[ -f "${PATCH_SRC}" ]]; then
    DEBIAN_FRONTEND=noninteractive apt-get install -y gcc libx11-dev libxtst-dev xclip
    gcc -O2 -Wall -Wextra -Werror -shared -fPIC \
        -Wl,-soname,libxdo.so.4 \
        "${PATCH_SRC}" -o /tmp/libxdo.so.4 -lX11 -lXtst -ldl -lpthread
    install -m 0755 /tmp/libxdo.so.4 /usr/local/lib/libxdo.so.4
    rm -f /tmp/libxdo.so.4
    ldconfig
else
    echo "提示：未找到 ${PATCH_SRC}，已跳过中文补丁编译（可按步骤 4 保存源码后手动编译）"
fi

systemctl enable --now rustdesk
sleep 3

echo "==> [5/6] 检查 UFW 防火墙..."
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
    while read -r iface _; do
        ufw allow in on "${iface}" to any port 21118 proto tcp comment "RustDesk Direct IP"
    done < <(ip -br link | awk '$1 ~ /^zt/ {print $1}')
fi

echo "==> [6/6] 验证监听、中文补丁与 ZeroTier 状态..."
systemctl is-active rustdesk
ss -tlnp | grep 21118 || echo "警告：未检测到 21118 监听，请检查 journalctl -u rustdesk -n 30"
ldconfig -p | grep libxdo || true
ip -br a | grep -E '^(zt|en|eth|wl)' || true
command -v zerotier-cli >/dev/null 2>&1 && zerotier-cli peers || true
```
{% endspoiler %}

### 2. 多平台客户端安装与连接

建议所有控制端安装与被控端一致的 RustDesk 版本（以 `v1.5.5` 为例）：

- **Windows (`x64`)**：[rustdesk-1.5.5-x86_64.exe](https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-x86_64.exe)
- **Android 手机 (`arm64-v8a`)**：[rustdesk-1.5.5-aarch64-signed.apk](https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-aarch64-signed.apk)
- **Ubuntu (`x64`)**：直接复用被控端下载的 [rustdesk-1.5.5-x86_64.deb](https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-x86_64.deb)

如果安卓手机正好用 USB 线连着 Ubuntu，可以直接通过 `adb` 秒装 APK，免去手机浏览器下载：

```bash
# 下载 Android ARM64 安装包并通过 ADB 安装
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-aarch64-signed.apk
adb devices
adb install -r ~/Downloads/rustdesk-1.5.5-aarch64-signed.apk
```

**连接方式（全平台通用）**：

1. 确保控制端和被控端的 **ZeroTier 均已开启并处于同一网段**（例如 `10.11.1.x`）
2. 打开 RustDesk 客户端，**无需配置任何 ID/中继服务器**，直接在主界面的 **“远程 ID”**（桌面端英文界面为 **`Enter Remote ID`**）输入框里直接输入 Ubuntu 被控端的 ZeroTier IP（例如 `10.11.1.200`，客户端会自动走默认直连端口 `21118`，也可显式填 `10.11.1.200:21118`；同局域网下同样可直接填内网 IP 如 `192.168.31.138`）
3. 点击连接并输入前文设置的固定访问密码，即可秒连进入桌面

### 3. 日常办公与手机端使用技巧

连接成功后，手机端底部蓝栏与右上角状态浮窗的常用功能如下：

![RustDesk 手机端操作栏与状态浮窗标注](/figures/computer/Linux/remote_control/rustdesk_android_toolbar_guide.png)

- **多显示器一键切换（图标 2）**：像本机接了三块 2K 显示器（`DP-2` / `DP-4` / `HDMI-0`），无需像 VNC 那样记住 `5900/5901/5902` 三个端口，直接点显示器图标选 **`1 / 2 / 3`** 就能瞬间切屏；在 Windows / Ubuntu 桌面端还可以将多块屏拆成独立窗口同时平铺查看
- **触控模式 vs 鼠标模式（图标 4）**：手机小屏远程办公点代码行或小按钮时，建议切换为**鼠标模式**（整个屏幕当触控板，光标定位比直接手指戳精准很多）
- **画质与硬件编解码（图标 6 & 浮窗 7）**：
  - 写代码看文字建议在更多设置里将画质选为 **平衡** 或 **良好**，编解码器优先尝试 **`H.265 / AV1`** 或 **`VP9`**，并打开状态浮窗确认编码器与延迟（如上图所示，RTX 4080 自动启用 `H265` 硬编，延迟仅 `13ms`）
  - 如果某次重连时偶发回落到 CPU 软编（如 `AOM`）导致画面发钝，点图标 2 切一下显示器再切回来（或断开重连一次）通常会立刻恢复 GPU 硬编；若在 Linux X11 三屏频繁切屏时遇到硬件编解码偶发闪断，可在被控端设置中关闭硬件编解码改用软件编码，稳定性更高且依旧远胜 VNC

## 常见问题与手机端使用避坑

以下是实际在 **Ubuntu 24.04 (GNOME 46 / X11) + Android (HyperOS)** 上踩过的几个高频坑及经过源码与日志验证的解决方案

### 1. 报错 `No route to host (os error 113)`

<p><img src="/figures/computer/Linux/remote_control/rustdesk_no_route_error.png" alt="RustDesk 连接报错 No route to host" style="max-width: 360px; width: 100%;" /></p>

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

- **大段粘贴卡死或触发桌面注销（已由 v3 补丁根治）**：未安装补丁（或旧版逐字映射补丁）时，从手机输入法粘贴板直接贴几百上千字会让 X11 连续执行数百次 `XChangeKeyboardMapping`，不仅键鼠锁死几十秒，还可能触发 `gnome-shell` 卡死崩溃并强制注销。升级到前文 [步骤 4 的 `libxdo.so.4` v3 补丁](./#步骤-4安装中文输入与大段粘贴修复补丁libxdoso4-代理库-v3x11-必装) 并确保已安装 `xclip` 后，单次超过 `12` 个中文或 `64` 字节会自动切 `xclip` 瞬贴（`~0.1s` 完成，终端自动用 `Ctrl+Shift+V`，普通窗口自动用 `Ctrl+V`；若 `kitty` 终端单次粘贴超 16KB 弹出确认框，按确认即可）
- **Android 10+ / 小米 HyperOS 剪贴板同步的正确顺序**：
  1. 先在手机系统设置中开启权限：`设置 → 应用设置 → 应用管理 → RustDesk → 权限管理 → 剪贴板读取 → 改为“始终允许”`
  2. RustDesk 建立连接的瞬间不会主动推送旧剪贴板，必须按顺序操作：**保持远程连接不断开 → 切到其他 App 新复制一段文字 → 切回 RustDesk → 点顶栏 `...` → `Ctrl+V`**（偶尔因切回动画瞬间 Android 焦点延迟被拦截，切出再切回一次即可）
- **电脑内部复制大量富文本卡顿（多进程抢占 X11 剪贴板）**：如果主机同时开着多个 `x0vncserver` 和 RustDesk 剪贴板同步，多个进程会争抢 X11 `CLIPBOARD` 选区（日志会出现 `Failed to get clipboard formats, arboard: incorrect type received from clipboard`）。如果当前只在 Ubuntu 内部窗口间复制大段文字，点手机底栏 **更多菜单（图标 6）→ 关闭“剪贴板”同步**，即可彻底消除卡顿
- **最稳妥的跨端传长文本方案（强烈推荐）**：需要从手机往 Ubuntu 传几百到几千字时，直接点手机底栏的 **聊天图标（图标 5）** 把整段文字发到聊天框里，Ubuntu 端 RustDesk 窗口会**瞬间收到完整原文**，直接在电脑上复制粘贴即可——既不受安卓剪贴板权限和时机限制，也绝不会触发逐字输入卡死

### 4. 连续输入大量中文后掉字、打不出字，或手机端输入缓冲卡顿

- **Ubuntu 端丢字、打满约 20 字失效或单打汉字变错字**：请确认已完成前文默认流程中 [步骤 4 的 `libxdo.so.4` v3 代理库补丁](./#步骤-4安装中文输入与大段粘贴修复补丁libxdoso4-代理库-v3x11-必装)（若此前装过旧版 v2 遇到“单打 `的` 变成错字、词组正常”，替换为 v3 并在重启前清理残留键码或注销重登即可根治），并在客户端连接后检查 `~/.local/share/logs/RustDesk/server/rustdesk_rCURRENT.log` 是否出现 `libxdo-sys Loaded libxdo.so.4`；如果依然觉得目标软件（如 Electron/Chrome）偶发漏字，可在 systemd 服务里通过环境变量 `RUSTDESK_XDO_UNICODE_DELAY_MS=40` 适度调大逐字安全窗口（默认 `30ms`）
- **手机端长时间不收起键盘导致自身缓冲卡顿**：RustDesk 安卓端内部用一个隐藏输入框（初始 `1024` 字符缓冲）承接手机输入法；如果持续很久**从未收起过手机键盘**、输入极大量中文后出现手机输入法自身卡顿或不上屏，点击底栏 **键盘图标（图标 3）** 收起再重新打开，即可瞬间重置手机端输入框缓冲

### 5. Linux 客户端长时间远控内存暴涨、CUDA 显存堆积与音频高延迟（X11 / Wayland 通用）

如果用 Ubuntu 桌面端长时间连接高分辨率多屏主机（例如 `3 × 2560×1440`），并在多屏之间切屏或断线重连，常会观察到客户端进程内存阶梯式飙升到 **`2.3+ GiB` RSS**、GPU 显存占用近 **`1 GiB`**、`/dev/nvidia0` 文件描述符涨到 `90+`，同时系统 PipeWire 音频延迟被拉高到 `42.7~105ms`。需要注意：**这不是 Wayland 特有的问题，X11 和 Wayland 都会触发**，且截至正式版 `1.5.5` 上游 `rustdesk/hwcodec` 仍未彻底解决

#### 根因拆解（为什么内存会越用越高，且控制端也吃显卡）

远程投屏链路中，**被控端 GPU 负责编码（NVENC），控制端 GPU 负责解码（CUDA/NVDEC）**。通过 `/proc/<pid>/smaps`、日志与源码定位，上述异常由三层通用层原因叠加导致：

1. **glibc 线程 arena 膨胀 + 32 MiB 动态 mmap 阈值陷阱（占总 RSS 的 `~1.44 GiB`）**：在 16 线程主机上，Linux glibc 默认最多分配 `128` 个 `64 MiB` 线程内存池（arena），且首次释放大块内存后会将 `M_MMAP_THRESHOLD` 动态抬高至 `32 MiB`。而一帧 `2560×1440` RGBA 图像仅 `14.1 MiB`（`< 32 MiB`），解码释放后不会 `munmap()` 归还内核，而是滞留在各线程 arena 中（实测客户端累积了 **`94` 个 `>=60 MiB` arena 占 `676.8 MiB`**，叠加 `4~60 MiB` 帧缓冲 `761.6 MiB`）
2. **Linux CUDA `ffmpeg_ram` 解码开销与多屏独立窗口保活**：Linux 版 RustDesk 尚未启用零拷贝 VRAM 渲染（`feature = "vram"` 仅限 Windows D3D11），CUDA 解码需先在 GPU 解码再拷回内存转色并上传 OpenGL；如果开启了“将显示器作为独立窗口打开”（`displays_as_individual_windows = 'Y'`），3 块 2K 屏会同时维持 **3 个独立 `CUcontext`**（每个约 `315 MiB` VRAM + `30` 个 `/dev/nvidia0` FD + `~105 MiB` 驱动映射内存），合计约 `950 MiB` 显存，且切屏/重连触发解码器重建时新旧上下文会短暂重叠
3. **PipeWire 音频缓冲量子过大**：RustDesk 默认向 PipeWire 申请 `5040/48000` 量子，将音频延迟拉高到 `42.7~105ms`

#### 持久化修复（同时覆盖服务、命令行与桌面图标，不受 `apt` 升级影响）

核心思路是统一注入 5 个环境变量，将 glibc arena 数量限制在 `2` 个，并把 `mmap` / `trim` 阈值固定在 **`2 MiB`（`2097152` 字节）**，同时锁定 PipeWire/PulseAudio 音频延迟：

| `MALLOC_MMAP_THRESHOLD_` 取值 | `200 KiB ~ 1 MiB` 高频解码小块 | `5.5 MiB` YUV / `14.1 MiB` 2K 大帧 | 综合表现 |
| :--- | :--- | :--- | :--- |
| **系统默认**（动态涨至 `32 MiB`） | 走 arena 复用 | **卡在 arena 内不归还内核** | 内存一路飙到 `2.32 GiB` |
| **`128 KiB`**（`131072`） | 频繁 `mmap/munmap` 进内核态 | 立即 `munmap` 归还 | 内存稳住，但活跃刷新时推高内核态 `sys` CPU |
| **`2 MiB`**（`2097152`，推荐） | **留在 2 个 arena 内高速复用** | **依然直接 `mmap/munmap` 立即归还** | **既堵住大帧滞留，又大幅降低内核态 CPU 与帧抖动** |

按以下三步写入持久化配置（所有路径均位于系统 `/usr/local`、`/etc/systemd` 和用户 `~/.local`，后续 `apt` 升级 RustDesk 不会覆盖）：

```bash
# 1. 为 rustdesk.service 添加 systemd drop-in（作用于 --service / --server / --tray）
sudo mkdir -p /etc/systemd/system/rustdesk.service.d
sudo tee /etc/systemd/system/rustdesk.service.d/10-tuning.conf >/dev/null <<'EOF'
[Service]
Environment="MALLOC_ARENA_MAX=2" "MALLOC_MMAP_THRESHOLD_=2097152" "MALLOC_TRIM_THRESHOLD_=2097152" "PIPEWIRE_LATENCY=1024/48000" "PULSE_LATENCY_MSEC=60"
EOF
sudo systemctl daemon-reload && sudo systemctl restart rustdesk

# 2. 为命令行启动添加 /usr/local/bin/rustdesk 包装脚本（PATH 优先于 /usr/bin/rustdesk）
sudo tee /usr/local/bin/rustdesk >/dev/null <<'EOF'
#!/usr/bin/env bash
export MALLOC_ARENA_MAX="${MALLOC_ARENA_MAX:-2}"
export MALLOC_MMAP_THRESHOLD_="${MALLOC_MMAP_THRESHOLD_:-2097152}"
export MALLOC_TRIM_THRESHOLD_="${MALLOC_TRIM_THRESHOLD_:-2097152}"
export PIPEWIRE_LATENCY="${PIPEWIRE_LATENCY:-1024/48000}"
export PULSE_LATENCY_MSEC="${PULSE_LATENCY_MSEC:-60}"
exec /usr/bin/rustdesk "$@"
EOF
sudo chmod 0755 /usr/local/bin/rustdesk
```

再为桌面图标启动器生成用户级覆盖文件（`~/.local/share/applications/` 优先级高于 `/usr/share/applications/`）：

```bash
# 3. 自动生成用户级 rustdesk.desktop 与 rustdesk-link.desktop，注入相同环境变量
python3 - <<'PYEOF'
import pathlib, re
env_prefix = "env MALLOC_ARENA_MAX=2 MALLOC_MMAP_THRESHOLD_=2097152 MALLOC_TRIM_THRESHOLD_=2097152 PIPEWIRE_LATENCY=1024/48000 PULSE_LATENCY_MSEC=60 "
dst_dir = pathlib.Path.home() / ".local/share/applications"
dst_dir.mkdir(parents=True, exist_ok=True)
for name in ("rustdesk.desktop", "rustdesk-link.desktop"):
    src = pathlib.Path("/usr/share/applications") / name
    if not src.exists():
        continue
    text = src.read_text(encoding="utf-8")
    text = re.sub(r"^Exec=(?:env\s+.*?)?(?:/usr/bin/)?(rustdesk\b.*)$", lambda m: "Exec=" + env_prefix + "/usr/bin/" + m.group(1), text, flags=re.M)
    (dst_dir / name).write_text(text, encoding="utf-8")
PYEOF
```

#### 实测效果对比与选型建议

在 **Ubuntu 24.04 + RTX 4060** 连接 3 块 2K 显示器主机的长时实测中，三组配置对比如下：

| 指标 | 修复前（`1.5.4` + CUDA） | 修复后 + 保留 CUDA（推荐默认） | 修复后 + 关闭硬编解（极限省显存） |
| :--- | :--- | :--- | :--- |
| **客户端总 RSS 内存** | `2,320 MiB`（持续阶梯暴涨） | **`1,127 MiB`**（稳在平台值不再涨） | **`422 MiB`**（降幅 **82%**） |
| **glibc `>=60 MiB` arena** | `94` 个（`676.8 MiB`） | **`0` 个（`0.0 MiB`）** | **`0` 个（`0.0 MiB`）** |
| **CUDA GPU 显存（VRAM）** | `980 MiB` | **`942 MiB`**（3 屏独立窗口；单窗口切屏约 `320 MiB`） | **`0 MiB`** |
| **`/dev/nvidia0` FD 数** | `92` | `87`（单窗口约 `30`） | **`21`** |
| **PipeWire 音频延迟** | `5040/48000` (`42.7~105ms`) | **`720/48000` (`15ms`)** | **`720/48000` (`15ms`)** |
| **服务端 `--server` 空闲 RSS** | `124.5 MiB` | **`58.5 MiB`** | **`53.9 MiB`** |

- **默认推荐保留硬件编解码（`enable-hwcodec = 'Y'`）+ 上述调优**：既彻底堵住 glibc arena 失控泄漏与 PipeWire 高延迟，又保证本机作被控端时继续走 NVENC GPU 硬编。如果平时不需要三块屏同时平铺，在连接设置里关闭 **“将显示器作为独立窗口打开”**，显存会立刻从 `~942 MiB` 降到 `~320 MiB`
- **仅在显存非常紧张时考虑关闭硬编解**：在 `~/.config/rustdesk/RustDesk2.toml` 与 `/root/.config/rustdesk/RustDesk2.toml` 的 `[options]` 中设 `enable-hwcodec = 'N'` 后客户端切为 FFmpeg 软解、CUDA 显存归零；但由于 RustDesk 编解码共用此总开关，本机作被控端推流也会切为 CPU 软编（实测 2K 推流约占 16 线程总算力的 `3.5%`）
- **重开客户端窗口验证生效（切勿误点托盘“停止服务”）**：改完后直接点击客户端主窗口右上角 **`×`** 关闭并重开即可，**不要点托盘菜单里的“停止服务/退出”**——Linux 下托盘图标（`--tray`）由系统级 `rustdesk.service`（`root`）→ `--server` 拉起，误点“停止服务”会禁用服务并在 `/root/.config/rustdesk/RustDesk2.toml` 和 `~/.config/rustdesk/RustDesk2.toml` 中写入 `stop-service = 'Y'`（导致直接 `systemctl start` 也会在 1 秒内自退）；若不慎误点，删除两份配置中的 `stop-service = 'Y'` 后执行 `sudo systemctl enable --now rustdesk` 即可恢复

重开客户端并连接远端主机后，可用下方命令一键验证环境变量、内存与显存占用：

```bash
PID=$(pgrep -xo rustdesk)
# 确认进程已继承 MALLOC_* 与 PIPEWIRE_LATENCY 环境变量
tr '\0' '\n' < /proc/"$PID"/environ | grep -E '^(MALLOC_|PIPEWIRE_|PULSE_)'
# 查看客户端 RSS / 线程数、CUDA 显存占用与 /dev/nvidia0 FD 数
ps -o pid,%cpu,%mem,rss,nlwp,args -p "$PID"
nvidia-smi --query-compute-apps=pid,used_memory --format=csv | grep "$PID" || echo "CUDA VRAM: 0 MiB"
echo "nvidia0 FDs: $(ls -l /proc/$PID/fd | grep -c nvidia0)"
```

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
