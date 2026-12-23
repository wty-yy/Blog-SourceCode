---
title: 个人Linux主机AI工具栈与多主机环境整合
hide: false
math: true
mermaid: true
category:
  - Linux
tags:
  - Linux
  - AI
  - Agent
  - Docker
  - Systemd
abbrlink: 47853
date: 2026-12-23 20:37:29
index\_img:
banner\_img:
---

随着日常研发同时横跨主力 Ubuntu 桌面工作站、多台 GPU 训练服务器与轻量云节点，AI CLI 会话（`agy`、`codex`、`claude`、`opencode`）、训练任务巡检、历史记忆归档、Token 配额、云端流量账单与自托管邮箱如果各自为战，在手机和不同主机之间切换会非常割裂

这篇文章作为个人 Linux 主机 AI 工具栈与基础环境的**总入口指南**，将三大块内容串成一套可复现的公开部署手册：自研开源的 **Kata AI Stack 7 个仓库**（`github.com/wty-yy/kata-*`，全部 Web 端均内置单按钮 **`EN / 中文`** 切换、亮暗主题与桌面/移动端响应式布局）、**SnappyMail** 自托管 Web 邮箱，以及跨主力机与服务器的 **`dotfiles` / `skills` / 站内 Linux 配置专题**对齐清单。文中所有配置均使用 `%h` 路径与示例占位地址，可直接按需套用到新主机

![个人 Linux 主机 AI 工具栈与多主机基础环境架构](/figures/computer/Linux/my_ai_setup/my_ai_setup_architecture.png)

## 整体服务拓扑与端口总览

整套工具栈按**「统一入口 → 工作站常驻 → 跨设备/云端汇聚 → 多主机基础环境」**四层拆分，绝大多数自研服务采用零第三方运行时依赖的原生 Node.js / Python 标准库实现，内存占用极低，适合长期以 `systemd` 常驻运行：

| 组件 / 仓库 | 默认端口 | 典型部署位置 | 后台托管方式 | 核心定位 |
| :--- | :---: | :--- | :--- | :--- |
| [kata-portal](https://github.com/wty-yy/kata-portal) | `:1109` | 主力工作站 | `systemd --user`（`pc-portal.service`） | 移动优先 PWA 统一门户、自适应跨网路由与保活工作台 |
| [kata-training-pulse](https://github.com/wty-yy/kata-training-pulse) | `:3800` | 主力工作站 | `systemd --user`（`training-pulse.service`） | 多服务器 GPU/tmux 训练遥测、Shadow Fork 只读 AI 进度分析与人工介入队列 |
| [kata-agent-monitor](https://github.com/wty-yy/kata-agent-monitor) | `:3789` | 主力工作站 | `systemd --user`（`agent-monitor.service`） | 零 Agent 多主机 `tmux` AI CLI 监控与 `xterm.js` / PTY 交互控制台 |
| [kata-feishu-agent](https://github.com/wty-yy/kata-feishu-agent) | 无（WebSocket + stdio） | 主力工作站 | `systemd --user`（`feishu-agent.service`） | 无头飞书长连接桥接、ACP `/swarm` 与 `/goal` 监督及 `feishu-docs` MCP |
| [kata-memory-hub](https://github.com/wty-yy/kata-memory-hub) | `:1112` | 中枢主机 + 各端采集 | `systemd`（Hub + `memory-hub-agent` + 备份 timer） | 跨设备私有 AI 对话 SQLite WAL/FTS5 归档、全文检索与端侧脱敏 |
| [kata-cloud-monitor](https://github.com/wty-yy/kata-cloud-monitor) | `:1111` | 云中转/组网节点 | `systemd`（`nftables` 记账 + 20s 账本 timer + Dash） | 云服务器公网计费出站精确账本、实时带宽、2D/3D 热力图与组网节点遥测 |
| [kata-token-usage](https://github.com/wty-yy/kata-token-usage) | `:8080` / CF KV | 汇聚服务端 + 各端采集 | `scripts/manage.py`（`systemd` + 可选 CF Worker） | 多用户多设备 AGY/Codex Token 用量、5h/7d 官方配额窗口与公开看板 |
| **SnappyMail**（Docker） | `:3801` → `8888` | 主力工作站 | Docker Compose（`restart: unless-stopped`） | 自托管轻量化 IMAP/SMTP Web 邮箱，直接接入 Portal 工作台 |

**前置基础运行时与目录约定**：

- **运行时**：Node.js `>= 22.22`（同时满足 `kata-portal`、`kata-training-pulse`、`kata-agent-monitor` 与 `kata-token-usage`）、`pnpm 10.x`、Python `>= 3.12` 与 [`uv`](https://docs.astral.sh/uv/)、Docker Engine + Compose，以及 `tmux` / OpenSSH
- **用户级后台常驻权限**：在需要运行 `systemd --user` 服务的工作站执行一次 `loginctl enable-linger "$USER"`，确保 SSH 退出或桌面注销后服务继续存活
- **推荐统一代码目录**：下文示例默认将各仓库放在 `~/kata-*`（`systemd --user` 中对应 `%h/kata-*`），如统一存放在 `~/Coding/GitHub/kata-ai-stack/`，按需同步替换 `.service` 模板中的路径即可

## 一、Kata AI Stack：7 个自研仓库部署与服务串联

### 1. kata-portal — 统一移动优先 PWA 服务门户

[kata-portal](https://github.com/wty-yy/kata-portal) 是整个工具栈的封面门户与统一入口，基于原生 Node.js 20+（零 npm 依赖）。它最实用的地方在于**自适应主机路由**：无论手机或笔记本当前是通过局域网 IP、ZeroTier、Tailscale 还是 EasyTier 访问门户，页面都会自动跟随当前访问 Host 拼接所有子服务地址，避免硬编码单张网卡 IP；同时支持 `直达`（新标签）与 `工作台`（多标签保活 iframe）双模式、通过 `ss -tlnp` 自动发现新监听端口，以及手机端一键添加到主屏幕作为 PWA 使用

| <img src="/figures/computer/Linux/my_ai_setup/kata_portal.png" alt="Kata Portal 桌面端门户预览" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_portal_mobile.png" alt="Kata Portal 移动端 PWA 预览" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| 桌面端统一门户 | 移动端 PWA 预览 |

```bash
# 1. 克隆并基于示例模板生成本地服务列表（services.json 已被 .gitignore 忽略）
git clone https://github.com/wty-yy/kata-portal.git ~/kata-portal
cd ~/kata-portal
cp services.example.json services.json

# 2. 快速前台验证（默认监听 0.0.0.0:1109）
npm run check && npm test
npm start

# 3. 注册为 systemd --user 后台常驻服务
mkdir -p ~/.config/systemd/user
cp deploy/pc-portal.service.example ~/.config/systemd/user/pc-portal.service
systemctl --user daemon-reload
systemctl --user enable --now pc-portal.service
```

> 若通过 `nvm` 安装 Node.js，请在 `~/.config/systemd/user/pc-portal.service` 的 `Environment=PATH=...` 前置你的 nvm `bin` 目录，或将 `ExecStart` 直接指向绝对路径的 `node` 二进制

{% spoiler "services.json 服务串联模板与 pc-portal.service 示例" %}
下面给出脱敏后的 `services.json` 串联模板（把 Training Pulse、Agent Monitor、SnappyMail 以及中枢/云节点看板统一收口到 Portal）以及官方 `deploy/pc-portal.service.example`：

```json
{
  "title": "Kata Portal",
  "subtitle": "Unified Gateway for Self-Hosted Web Services",
  "services": [
    {
      "id": "kata-training-pulse",
      "name": "Training Pulse",
      "description": "Multi-server GPU training telemetry and Shadow Fork AI console",
      "port": 3800,
      "path": "/",
      "protocol": "http",
      "group": "core",
      "icon": "cpu",
      "pinned": true,
      "embeddable": true
    },
    {
      "id": "kata-agent-monitor",
      "name": "Agent Monitor",
      "description": "Web terminal and session manager for AI coding agents",
      "port": 3789,
      "path": "/",
      "protocol": "http",
      "group": "core",
      "icon": "terminal",
      "pinned": true,
      "embeddable": true
    },
    {
      "id": "kata-memory-hub",
      "name": "Memory Hub",
      "description": "Private multi-device AI conversation archive and FTS5 search",
      "port": 1112,
      "path": "/",
      "protocol": "http",
      "group": "core",
      "icon": "database",
      "pinned": true,
      "embeddable": true
    },
    {
      "id": "kata-token-usage",
      "name": "Token Usage",
      "description": "Unified LLM token, quota, and spend dashboard",
      "port": 8080,
      "path": "/",
      "protocol": "http",
      "group": "core",
      "icon": "chart",
      "pinned": false,
      "embeddable": true
    },
    {
      "id": "kata-cloud-monitor",
      "name": "Cloud Monitor",
      "description": "Multi-node server traffic, billing ledger, and mesh telemetry",
      "port": 1111,
      "path": "/",
      "protocol": "http",
      "group": "tools",
      "icon": "activity",
      "pinned": false,
      "embeddable": true
    },
    {
      "id": "kata-webmail",
      "name": "Webmail",
      "description": "Self-hosted SnappyMail webmail workspace",
      "port": 3801,
      "path": "/",
      "protocol": "http",
      "group": "tools",
      "icon": "mail",
      "pinned": false,
      "embeddable": true
    }
  ]
}
```

```ini
[Unit]
Description=Kata Portal - Unified Mobile Web Gateway
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=%h/kata-portal
Environment=PATH=%h/.local/bin:/usr/local/bin:/usr/bin:/bin
Environment=PORTAL_HOST=0.0.0.0
Environment=PORTAL_PORT=1109
ExecStart=/usr/bin/env node %h/kata-portal/server.mjs
Restart=always
RestartSec=5
TimeoutStopSec=10
NoNewPrivileges=true
MemoryHigh=256M

[Install]
WantedBy=default.target
```
{% endspoiler %}

### 2. kata-training-pulse — 多服务器 GPU 训练监控与人工介入控制台

[kata-training-pulse](https://github.com/wty-yy/kata-training-pulse) 同样为零 npm 依赖的 Node.js 22+ 服务，专门解决多台 GPU 服务器并行跑强化学习 / 大模型实验时的监控痛点：它基于 SSH `ControlMaster` 自动复用 `~/.ssh/config` 里的免密连接采集 GPU 显存、利用率、温度、功耗、磁盘余量与 `tmux` 窗格，默认采用无侵入的 **Shadow Fork 只读模式**拉取远端会话日志与训练输出、调用本地无头 `agy --print --json-schema` 生成结构化阶段进度报告（不向主对话注入任何按键），并在全局多阶段甘特时间线与消息队列中高亮**待人工介入节点**

| <img src="/figures/computer/Linux/my_ai_setup/kata_training_pulse.png" alt="Kata Training Pulse 桌面端控制台预览" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_training_pulse_mobile.png" alt="Kata Training Pulse 移动端预览" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| 桌面端训练监控与甘特时间线 | 移动端进度与介入队列 |

```bash
# 1. 克隆仓库并可选复制初始主机配置（也可启动后直接在网页中从 ~/.ssh/config 导入）
git clone https://github.com/wty-yy/kata-training-pulse.git ~/kata-training-pulse
cd ~/kata-training-pulse
mkdir -p data && cp config.example.json data/config.json

# 2. 注册为 systemd --user 常驻服务（默认监听 0.0.0.0:3800）
mkdir -p ~/.config/systemd/user
cp deploy/training-pulse.service.example ~/.config/systemd/user/training-pulse.service
systemctl --user daemon-reload
systemctl --user enable --now training-pulse.service

# 3. 可选：在训练脚本结束某阶段时通过 Webhook 立即触发遥测刷新与 Shadow Fork 同步
curl -fsS -X POST http://127.0.0.1:3800/api/notify \
  -H 'Content-Type: application/json' \
  -d '{"host":"gpu-node-a","gpu":0,"reason":"stage 2 finished"}'
```

- 常用可调环境变量包括 `AGY_READONLY_MODEL`（Shadow Fork 默认推理模型）、`AGY_READONLY_CONCURRENCY`（本地并发上限，默认 `6`）、`DATA_DIR`（默认 `./data`）及 `SSH_CONFIG_PATH`（默认 `~/.ssh/config`）；如需临时前台调试也可直接执行 `./start.sh status` 或 `./start.sh logs -f`

### 3. kata-agent-monitor — 多主机 tmux AI CLI 监控与控制台

[kata-agent-monitor](https://github.com/wty-yy/kata-agent-monitor) 面向日常在多台主机 `tmux` 里同时开多个 AI 编程代理（`agy`、`agy2`、`claude`、`codex`、`opencode`、`aider`）的场景：远端无需安装任何守护进程，直接经 SSH `ControlMaster` + 混合状态机归类出 **「等待确认」「最新完成」「运行中与持续监督」「最近完成」** 的 Inbox Zero 优先待看队列；默认以单窗格 `xterm.js` 流直接键入中文/上传图片而不破坏桌面原有 `tmux` 分屏，也可按需一键附着整窗 `node-pty` 会话，并内置单用户 `scrypt` + HMAC Cookie 鉴权

| <img src="/figures/computer/Linux/my_ai_setup/kata_agent_monitor.png" alt="Kata Agent Monitor 桌面端控制台预览" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_agent_monitor_mobile.png" alt="Kata Agent Monitor 移动端预览" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| 桌面端多主机 Inbox Zero 控制台 | 移动端队列与交互终端 |

```bash
# 1. 克隆仓库、安装依赖并复制环境变量模板（需 Node.js 20+ 与 pnpm 10.x）
git clone https://github.com/wty-yy/kata-agent-monitor.git ~/kata-agent-monitor
cd ~/kata-agent-monitor
pnpm install
cp .env.example .env

# 2. 构建工作区包并先预览将生成的 systemd --user 单元（不改动系统）
pnpm build
./scripts/install-service.sh --dry-run

# 3. 正式安装并启用 agent-monitor.service（默认监听 0.0.0.0:3789）
./scripts/install-service.sh
systemctl --user status agent-monitor
```

- 若 `.env` 中 `AGENT_MONITOR_PASSWORD` 留空，首次打开 `http://<LAN_OR_OVERLAY_IP>:3789` 时网页会自动引导设置访问密码并加盐保存至 `data/config.json`；当同级目录部署了 `kata-feishu-agent` 时，设置 `FEISHU_AGENT_DIR=../kata-feishu-agent` 还可把无头飞书对话一并纳入控制台视图

### 4. kata-feishu-agent — 无头飞书长连接桥接与 `feishu-docs` MCP 编排

[kata-feishu-agent](https://github.com/wty-yy/kata-feishu-agent) 是纯后台 Python 3.12+ 服务（无 Web UI），通过**飞书 WebSocket 长连接**免公网 IP 接入飞书单聊、群聊 `@机器人` 与话题线程，在移动端直接驱动本地 `agy` 执行单轮对话、持久化 ACP `/swarm` 多 Agent 协作（结束后自动渲染协作关系图回传）以及跨重启恢复的 `/goal` 后台巡检；同时向本机 `agy` 注册作用域受限的 **`feishu-docs` stdio MCP（27 个工具）**，对云文档/云盘高风险改动（`propose_*`）强制绑定当轮 `turn_token` 并通过飞书审批卡片原子确认后才执行，且启动 `agy` 前自动剥离所有 `FEISHU_*` / `LARK_*` 凭据环境变量

{% mermaid %}
flowchart TD
    Feishu["飞书 / Lark 客户端 (单聊 · 群聊 · 话题线程)"]
    Bridge["feishu-agent run (WebSocket 长连接桥接与编排器)"]
    Store[("SQLite WAL 存储 (会话 · 活跃回合 · 审批单 · 目标 · 审计)")]
    Agy["Antigravity CLI (agy -p / agy acp Swarm · 剥离飞书密钥)"]
    MCP["feishu-agent mcp-server (feishu-docs stdio MCP · 27 个工具)"]
    API["飞书开放平台 (消息 IM · Docx v1 · Wiki v2 · Drive v1 · OAuth)"]

    Feishu <-->|"WebSocket 长连接 (事件接收与卡片回传)"| Bridge
    Bridge <--> Store
    Bridge <-->|"无头回合 / 持久化 ACP / 媒体暂存"| Agy
    Agy <-->|"stdio JSON-RPC (turn_token 绑定)"| MCP
    MCP <--> Store
    Bridge -->|"Schema 2.0 互动卡片 · 流式刷新 · @提醒"| API
    MCP -->|"应用身份与用户 OAuth API"| API
{% endmermaid %}

```bash
# 1. 克隆仓库并用 uv 创建独立虚拟环境
git clone https://github.com/wty-yy/kata-feishu-agent.git ~/kata-feishu-agent
cd ~/kata-feishu-agent
uv sync --extra dev

# 2. 从模板生成 config.yaml 与 .env，填入应用凭据与白名单 allowed_open_ids
uv run feishu-agent init-config

# 3. 将受限作用域的 feishu-docs stdio MCP 注册到本地 agy 并做环境/连通性自检
uv run feishu-agent install-mcp --dry-run
uv run feishu-agent install-mcp
uv run feishu-agent doctor --check-network

# 4. 首次部署执行一次握手（保持长连接在线以便飞书后台保存事件订阅），按需完成个人云盘 OAuth
uv run feishu-agent handshake
uv run feishu-agent auth-user

# 5. 安装为 systemd --user 后台常驻服务
mkdir -p ~/.config/systemd/user
cp deploy/feishu-agent.service.example ~/.config/systemd/user/feishu-agent.service
systemctl --user daemon-reload
systemctl --user enable --now feishu-agent.service
```

- 飞书内常用斜杠指令包括 `/menu`、`/status`、`/swarm <任务>`、`/goal [间隔] <目标>`、`/remind`、`/account`、`/usage`、`/conv` 与 `/approvals`；完整的飞书开放平台权限清单见仓库内 `docs/FEISHU_SETUP.md`

### 5. kata-memory-hub — 跨设备私有 AI 对话归档与检索中心

[kata-memory-hub](https://github.com/wty-yy/kata-memory-hub) 是零第三方依赖的 Python 3.10+ 私有记忆归档中心，用单个 **SQLite WAL + FTS5 trigram** 数据库汇聚工作站与多台 GPU 节点上的 `Antigravity CLI`、`Codex CLI` 与 `Claude Code` 对话记录。采集端按文件 `(inode, byte_offset)` 增量 gzip 上传并在**上传前完成端侧脱敏**（剥离 Base64 内联图片、过滤 API Key / 私钥 / Bearer Token），服务端严格区分 `admin` 与 `write_only` Token（共享 GPU 节点只拿 `write_only` 密钥，调用读接口一律返回 `HTTP 403`），并内置每日入方向、每月出方向熔断与 SQLite 体积上限护栏

| <img src="/figures/computer/Linux/my_ai_setup/kata_memory_hub.png" alt="Kata Memory Hub 桌面端预览" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_memory_hub_mobile.png" alt="Kata Memory Hub 移动端预览" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| 桌面端热力图、趋势与 FTS5 检索 | 移动端归档与摘要视图 |

```bash
# --- 中枢服务端（支持私有内网可信只读，默认端口 1112） ---
git clone https://github.com/wty-yy/kata-memory-hub.git ~/kata-memory-hub
cd ~/kata-memory-hub

# 1. 签发设备 Token（主力机给 admin，共享 GPU 节点务必用 --role write_only）
python3 deploy/manage.py add-device \
  --device workstation-a --name "Workstation-A" --role admin \
  --hub-url http://198.51.100.10:1112
python3 deploy/manage.py add-device \
  --device gpu-node-01 --name "GPU-Node-01" --role write_only \
  --hub-url http://198.51.100.10:1112

# 2. 按 deploy/memory-hub.service 与 deploy/memory-hub-backup.{service,timer} 部署中枢与每日 04:15 备份
#    或在受控内网先用单命令验证：
MEMORY_HUB_TRUSTED_READ_IPS=127.0.0.1 python3 -m hub.server --host 127.0.0.1 --port 1112

# --- 各设备采集端（先试扫估算体积，再注册用户级常驻采集服务） ---
python3 agent/run.py --dry-run --lookback-days 1
python3 deploy/manage.py install-agent \
  --dest "$HOME/memory-hub-agent" \
  --env-file config/workstation-a-agent.env \
  --systemd-user
```

- 平时既可以在浏览器打开 `http://<HUB_IP>:1112`（支持年度热力图、单日明细与 FTS5 全文搜索），也可通过 `python3 cli/query.py --hub-url http://127.0.0.1:1112 --token <your_token> search "FTS5"` 在终端直接检索历史上下文

### 6. kata-cloud-monitor — 云节点公网流量与费用监控看板

[kata-cloud-monitor](https://github.com/wty-yy/kata-cloud-monitor) 部署在按流量计费的轻量云中转节点（同样零第三方 Python 依赖），核心亮点是利用内核只读 **`nftables` 记账表**把免费的私有 VPC 与 `100.64.0.0/10` 内网流量隔离到 `vpc-internal`，每 20 秒持久化汇总 `rustdesk-hbbr`、`rustdesk-hbbs`、`easytier`、`xray-intranet`、`ssh` 与 `other` 的真实公网计费出站字节，结合 `/proc/net/dev` 实时曲线、`vnstat` 历史统计、2D/3D 每日流量热力图与 EasyTier 组网节点延迟表，一眼看清每一分云带宽花在哪项服务上

| <img src="/figures/computer/Linux/my_ai_setup/kata_cloud_monitor.png" alt="Kata Cloud Monitor 桌面端看板预览" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_cloud_monitor_mobile.png" alt="Kata Cloud Monitor 移动端预览" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| 桌面端分服务计费账本与节点遥测 | 移动端流量与预算视图 |

```bash
# 在云节点上部署（需 Linux + Python 3.10+，推荐配合 nftables / vnstat）
sudo git clone https://github.com/wty-yy/kata-cloud-monitor.git /opt/kata-cloud-monitor
cd /opt/kata-cloud-monitor

# 1. 安装只读 nftables 记账表与 systemd 服务/定时器模板
sudo install -m 0644 config/nftables/cloud-traffic-acct.nft /etc/nftables.d/cloud-traffic-acct.nft
sudo install -m 0644 deploy/systemd/cloud-traffic-*.service \
  deploy/systemd/cloud-traffic-ledger.timer /etc/systemd/system/

# 2. 在仓库外放置主机专属配置与脱敏主机别名表（按需修改 DASH_BIND 为内网组网 IP、DASH_IFACE 与单价）
sudo install -d -m 0755 /etc/kata-cloud-monitor /var/lib/kata-cloud-monitor
sudo cp .env.example /etc/kata-cloud-monitor/monitor.env
sudo cp config/host_aliases.example.json /etc/kata-cloud-monitor/host_aliases.json

# 3. 启用记账表、20 秒落盘器与看板服务（默认监听 1111 端口，建议仅绑定内网 IP）
sudo systemctl daemon-reload
sudo systemctl enable --now cloud-traffic-acct.service cloud-traffic-ledger.timer cloud-traffic-dash.service

# 4. 终端快速查看公网出站与费用摘要
python3 /opt/kata-cloud-monitor/src/cli.py --url http://198.51.100.10:1111
```

### 7. kata-token-usage — 多设备 AI Token 用量与配额看板

[kata-token-usage](https://github.com/wty-yy/kata-token-usage) 既是一个独立的多用户/多设备 AI 用量聚合中心，也附带完整 `SKILL.md` 可直接由 AI Agent 协助部署运维。服务端单进程 Node.js 22+ 托管 SQLite WAL 长期归档，自动识别 Antigravity 与 Codex 多账号（公开视图仅暴露脱敏别名 `aa***aa@domain.tld` 与确定性哈希 ID，绝不泄露密钥、原邮箱或会话正文），追踪官方 **5 小时 / 7 天配额重置窗口** 与缓存命中率；采集端 `run.cjs` 支持增量上传、空闲 ~78 B 心跳以及双 Hub 共存隔离（`--isolated`），并可选通过 Cloudflare Worker KV 实现每 10 分钟静态推送、公开访问零回源

| <img src="/figures/computer/Linux/my_ai_setup/kata_token_usage.png" alt="Kata Token Usage 桌面端看板预览" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_token_usage_mobile.png" alt="Kata Token Usage 移动端预览" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| 桌面端用量趋势与 5h/7d 配额窗口 | 移动端配额与统计视图 |

```bash
git clone https://github.com/wty-yy/kata-token-usage.git ~/kata-token-usage
cd ~/kata-token-usage

# 1. 在服务端生成独立部署目录（含每用户隔离密钥、SQLite 归档与 systemd 单元）
python3 scripts/manage.py server \
  --root /opt/token-usage \
  --url https://usage.example.com \
  --user alice=Alice --user bob=Bob \
  --node "$(which node)"

# 2. 在每台工作站/服务器上生成无界面采集器并安装依赖（同机上报双 Hub 时追加 --isolated）
python3 scripts/manage.py client \
  --root "$HOME/token-usage-agent" \
  --credentials /opt/token-usage/config/alice-agent.env \
  --device workstation-a --name "Workstation-A" --install

# 3. 先本地预览统计（不上传），确认无误后执行首次上传并按生成的 unit 启用后台定时采集
cd "$HOME/token-usage-agent"
npm run preview
npm run once
```

### 8. `systemd --user` 后台服务统一运维速查

工作站上的核心服务全部走 `systemd --user`，升级或排障时只需记住下面几条统一命令：

```bash
# 确保注销或断开 SSH 后用户级服务继续常驻（每台主机执行一次即可）
loginctl enable-linger "$USER"

# 一眼查看工作站全部 Kata AI Stack 用户级服务运行状态
systemctl --user status \
  pc-portal.service \
  training-pulse.service \
  agent-monitor.service \
  feishu-agent.service \
  memory-hub-agent.service \
  --no-pager

# 实时跟踪单个服务日志（例如排查飞书桥接或训练监控）
journalctl --user -u feishu-agent.service -n 80 -f
```

## 二、SnappyMail 自托管 Web 邮箱配置

为了在手机和任意工作站浏览器里直接收发各邮箱（并和上面的 Kata 服务一起收口到 `kata-portal` 门户），主力机通过官方 Docker 镜像 `djmaze/snappymail:latest` 自托管了一套极轻量的 **SnappyMail** Web 邮箱（宿主机端口 `3801` 映射到容器 `8888`，数据目录 `./data` 持久化挂载）：

```bash
mkdir -p ~/docker/snappymail
cat << 'EOF' > ~/docker/snappymail/docker-compose.yml
services:
  snappymail:
    image: djmaze/snappymail:latest
    container_name: snappymail
    restart: unless-stopped
    ports:
      - "3801:8888"
    volumes:
      - ./data:/var/lib/snappymail
    environment:
      - TZ=Asia/Shanghai
EOF

# 启动容器并查看运行状态
cd ~/docker/snappymail
docker compose up -d
docker compose ps
```

**首次初始化与安全建议**：

1. **获取随机管理员初始密码**：首次启动后访问一次 `http://<LAN_OR_OVERLAY_IP>:3801/?admin`，容器会自动生成初始管理员密码文件；在宿主机查看初始密码（默认账号为 `admin`）：
   ```bash
   sudo cat ~/docker/snappymail/data/_data_/_default_/admin_password.txt
   ```
2. **立即修改后台密码并配置域名**：登录后在 **Security** 修改强管理员密码，在 **Domains** 按需启用或添加常用邮箱的 IMAP/SMTP（SSL/TLS）服务商配置
3. **接入 Kata Portal 与网络边界**：在 `kata-portal` 的 `services.json` 中登记 `port: 3801`（见上文模板），仅通过局域网或 ZeroTier / EasyTier 私有内网访问，切勿把未套 HTTPS 反向代理的 `3801` 端口直接暴露到公网；如果尚未在主机安装 Docker，参考 [Docker 安装与常用命令](/posts/51856/)

## 三、多主机基础环境快速对齐（主力桌面 · GPU 服务器 · 云节点）

上面两节解决的是「AI 工具栈与自托管服务」，而让不同主机切换起来毫无割裂感的前提，是把 **Shell / 终端 / 桌面文件管理 / AI Skills / 网络与远程访问** 也统一到同一套基线

### 1. 终端与 Shell 统一（`wty-yy/dotfiles` + Kitty 方案 A 会话持久化）

所有 Linux 主机（无论桌面还是无头 GPU 服务器）首选 [wty-yy/dotfiles](https://github.com/wty-yy/dotfiles) 一键对齐 `vim`、`tmux`（`gpakosz/.tmux`）与 `zsh`（Oh My Zsh + Powerlevel10k + `CaskaydiaCove Nerd Font`）：

```bash
# 1. 所有主机通用：安装基础工具并部署 dotfiles（Zsh + Vim + Tmux）
sudo apt update && sudo apt install -y vim git zsh tmux wget curl
git clone --depth=1 https://github.com/wty-yy/dotfiles.git ~/Coding/GitHub/dotfiles
cd ~/Coding/GitHub/dotfiles
chmod +x setup.sh && ./setup.sh
chsh -s "$(which zsh)"

# 2. Ubuntu GNOME 桌面主力机追加：一键安装 Kitty 终端、字体、右键菜单与方案 A 会话持久化
cd ~/Coding/GitHub/dotfiles/scripts/kitty
./install.sh --all --dry-run   # 先预览步骤
./install.sh --all
```

- **Kitty + Tmux 方案 A 会话持久化**：安装后不强占全局 `startup_session`（`Ctrl+Alt+T` 永远秒开干净终端），`tmux-continuum` 每 15 分钟自动级联保存 tmux 布局、AI 对话 UUID（`agy` / `codex` / `claude`）与 Kitty 标签映射，且自带开机级 `tmpfs` 防误覆盖锁（重启后忘恢复先开了空终端也不会覆盖旧快照）；重启后从应用菜单启动 **Kitty Workbench** 或运行 `kitty-tmux-restore` 即可一次性还原完整工作台（SSH 与 AI 恢复命令仅预填不自动回车），详细按键说明见 [My Ubuntu：Kitty 终端安装与配置](/posts/46722/#kitty终端安装与配置)

### 2. 桌面效率与 AI Agent Skills（`wty-yy/skills` + Double Commander Qt5）

- **跨主机统一 AI Agent Skills**：把个人沉淀的运维、写作与工程技能集中维护在 [wty-yy/skills](https://github.com/wty-yy/skills)，新机器克隆并运行 `./install.sh` 即可同步挂载到 `agy` / Codex / Claude 等多套 Agent，具体方式见 [My Ubuntu：AI Agent Skills 配置与使用](/posts/46722/#ai-agent-skills配置与使用)
- **Ubuntu 桌面双栏文件管理器（`doublecmd-setup`）**：主力桌面不再使用低效的默认 Nautilus，直接通过 `wty-yy/skills` 中的 `doublecmd-setup` 安装官方 OBS 仓库的 **`doublecmd-qt 1.2.11`（Qt5）** 并一键应用 18 项配置（自动注入 `QT_STYLE_OVERRIDE=adwaita-dark` 与 `QT_X11_NO_MITSHM=1` 包装脚本、设置 `FileOperations/ProgressKind=2` 根治 GNOME X11 + NVIDIA 压缩/复制弹独立进度窗黑屏、修补 `shortcuts.scf` 解决 Fcitx5 中文重命名误触 `F1`、完整接管目录关联与 D-Bus `FileManager1`），一键命令见 [My Ubuntu：Double Commander 默认文件管理器](/posts/46722/#double-commander默认文件管理器)

### 3. 站内 Linux 配置专题索引（按主机角色速查）

不同场景的底层细节已分别整理在站内各篇专项教程中，新主机对齐环境时按角色对号入座即可（完整列表亦可查看 [Linux 文档导航页](/posts/20023/)）：

| 主机角色 / 场景 | 站内专题博文 | 涵盖的核心基线配置 |
| :--- | :--- | :--- |
| **Ubuntu 桌面主力机装机** | [从零配置Ubuntu全过程](/posts/46722/) | NVIDIA 驱动与内核、Fcitx5 + 雾凇拼音 + 万象语法模型（含 2 行清纯英文补丁）、Clash Verge Rev、Kitty 方案 A、Skills、Double Commander Qt5 |
| **远程桌面办公（推荐）** | [Ubuntu下搭建稳定免费的远程投屏](/posts/9351/) | ZeroTier + RustDesk IP 直连（`:21118`）、X11 `libxdo.so.4` v3 中文防错字/大段粘贴补丁、Wayland DRM 采集及客户端内存/显存/音频持久化调优 |
| **无头服务器 / Jetson 桌面** | [实现Linux无头模式下硬件加速的屏幕共享](/posts/47970/) | 无物理显示器场景的虚拟 Xorg + GPU 硬件加速桌面渲染与 TigerVNC/noVNC |
| **GPU 训练服务器基础环境** | [在服务器上配置shell及神经网络框架](/posts/10409/) | 服务器登录、Vim 基础、Miniforge/Anaconda 与 CUDA / 深度学习框架配置 |
| **服务器命令行代理** | [在服务器上配置Clash代理](/posts/60686/) | 无桌面 Linux 服务器配置 Mihomo / Clash 代理、Web Dashboard 与终端一键开关 |
| **容器、调试与局域网配套** | [Docker安装与常用命令](/posts/51856/) · [SSH端口转发Jupyter](/posts/44423/) · [Samba局域网共享](/posts/1858/) · [Ubuntu休眠设置](/posts/51985/) | Docker Engine 与 Compose（支撑 SnappyMail 等）、端口转发、跨设备文件共享与休眠配置 |

### 4. 新主机上线标准清单（Checklist）

拿到一台全新的 Linux 主机时，按角色勾选对应最小清单即可在半小时内与现有环境完全对齐：

- **主力桌面工作站（Ubuntu 24.04 GNOME）**：
  1. 按 [从零配置Ubuntu全过程](/posts/46722/) 完成显卡驱动、Fcitx5 雾凇拼音、代理、`dotfiles`（含 Kitty 方案 A）、`wty-yy/skills` 与 `doublecmd-setup`
  2. 按 [Ubuntu下搭建稳定免费的远程投屏](/posts/9351/) 配好 ZeroTier / 组网与 RustDesk IP 直连（X11 装 `libxdo.so.4` v3）
  3. 开启 `loginctl enable-linger "$USER"`，部署并启用 `kata-portal`（`:1109`）、`kata-training-pulse`（`:3800`）、`kata-agent-monitor`（`:3789`）、`kata-feishu-agent` 与 `SnappyMail`（`:3801` Docker）
  4. 安装 `kata-memory-hub`（`admin` 采集端）与 `kata-token-usage` 采集端，并在手机浏览器打开 `http://<LAN_OR_OVERLAY_IP>:1109` 添加 PWA 到主屏幕
- **多卡 GPU 训练服务器**：
  1. 部署 `wty-yy/dotfiles`（Zsh + Vim + Tmux）与 [在服务器上配置Clash代理](/posts/60686/)、[服务器基础环境](/posts/10409/)
  2. 在主力机的 `~/.ssh/config` 登记免密 SSH 别名，无需在服务器额外装守护进程即可直接被 `kata-training-pulse` 与 `kata-agent-monitor` 接管
  3. 安装 `kata-memory-hub` 采集端（务必使用 `--role write_only` 隔离只写权限）与 `kata-token-usage` 采集端，按需接入 `wty-yy/skills`
- **轻量云中转 / 汇聚节点**：
  1. 部署内网组网与基础安全防火墙，安装 `kata-cloud-monitor`（`nftables` 计费账本 + `:1111` 内网看板）
  2. 按需托管 `kata-memory-hub`（`:1112` + 每日 SQLite 备份定时器）与 `kata-token-usage` 服务端（或开启 Cloudflare Worker KV 边缘发布）
  3. 将中枢地址以仅内网可达的方式登记进主力机 `kata-portal`，完成全套多主机闭环
