---
title: Personal Linux AI Tool Stack and Multi-Host Base Environment
hide: true
lang: en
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
abbrlink: 47853-en
date: 2026-12-23 20:37:29
index_img:
banner_img:
---

When day-to-day research and engineering span a primary Ubuntu desktop workstation, multiple GPU training servers, and lightweight cloud relay nodes, managing AI CLI sessions (`agy`, `codex`, `claude`, `opencode`), training progress checks, cross-device conversation archives, token quotas, cloud egress bills, and self-hosted email separately quickly becomes fragmented—especially when switching between desktop and mobile.

This article serves as the **master playbook** for my personal Linux AI tool stack and multi-host base environment. It connects three layers into one reproducible public guide: the **7 open-source Kata AI Stack repositories** (`github.com/wty-yy/kata-*`, where all six Web UIs ship with single-button **`EN / 中文`** switching, light/dark themes, and desktop/mobile responsive layouts), a self-hosted **SnappyMail** webmail instance, and a cross-host base environment alignment workflow combining `dotfiles`, `wty-yy/skills`, and the existing Linux setup posts on this blog. All configs use `%h` paths and sanitized RFC 5737 placeholders so you can apply them directly to any fresh machine.

![Personal Linux AI Tool Stack & Multi-Host Base Environment](/figures/computer/Linux/my_ai_setup/my_ai_setup_architecture_en.png)

## Overall Service Topology & Port Map

The stack is organized into four layers—**Unified Entry → Workstation Daemons → Cross-Device / Cloud Hubs → Multi-Host Base Alignment**. Most self-hosted services rely on zero-dependency standard-library Node.js or Python runtimes with minimal memory overhead, making them ideal for long-running `systemd` hosting:

| Component / Repo | Default Port | Typical Host Role | Background Service | Core Capability |
| :--- | :---: | :--- | :--- | :--- |
| [kata-portal](https://github.com/wty-yy/kata-portal) | `:1109` | Primary Workstation | `systemd --user` (`pc-portal.service`) | Mobile-first PWA gateway, adaptive overlay host routing, and keep-alive iframe workspace |
| [kata-training-pulse](https://github.com/wty-yy/kata-training-pulse) | `:3800` | Primary Workstation | `systemd --user` (`training-pulse.service`) | Multi-server GPU/tmux telemetry, read-only Shadow Fork AI analysis, and human-gate queue |
| [kata-agent-monitor](https://github.com/wty-yy/kata-agent-monitor) | `:3789` | Primary Workstation | `systemd --user` (`agent-monitor.service`) | Zero-agent multi-host `tmux` AI CLI monitor with Inbox Zero queue and `xterm.js` / PTY |
| [kata-feishu-agent](https://github.com/wty-yy/kata-feishu-agent) | None (WS + stdio) | Primary Workstation | `systemd --user` (`feishu-agent.service`) | Headless Feishu/Lark WebSocket bridge, ACP `/swarm` & `/goal` orchestration, and `feishu-docs` MCP |
| [kata-memory-hub](https://github.com/wty-yy/kata-memory-hub) | `:1112` | Hub Node + Collectors | `systemd` (Hub + `memory-hub-agent` + backup timer) | Private multi-device AI conversation SQLite WAL/FTS5 archive with client-side redaction |
| [kata-cloud-monitor](https://github.com/wty-yy/kata-cloud-monitor) | `:1111` | Cloud Relay / Mesh Node | `systemd` (`nftables` acct + 20s ledger timer + Dash) | Billable public egress ledger, live bandwidth, 2D/3D heatmaps, and EasyTier peer telemetry |
| [kata-token-usage](https://github.com/wty-yy/kata-token-usage) | `:8080` / CF KV | Hub Server + Collectors | `scripts/manage.py` (`systemd` + optional CF Worker) | Multi-user/device AGY & Codex token usage, official 5h/7d quota windows, and public dashboard |
| **SnappyMail** (Docker) | `:3801` → `8888` | Primary Workstation | Docker Compose (`restart: unless-stopped`) | Lightweight self-hosted IMAP/SMTP webmail integrated into Kata Portal |

**Prerequisites & directory conventions:**

- **Runtimes**: Node.js `>= 22.22` (covers `kata-portal`, `kata-training-pulse`, `kata-agent-monitor`, and `kata-token-usage`), `pnpm 10.x`, Python `>= 3.12` + [`uv`](https://docs.astral.sh/uv/), Docker Engine + Compose, `tmux`, and OpenSSH.
- **Persistent user services**: Run `loginctl enable-linger "$USER"` once on any workstation hosting `systemd --user` services so daemons stay alive after SSH disconnect or desktop logout.
- **Directory convention**: The commands below assume repositories live at `~/kata-*` (`%h/kata-*` inside `systemd --user` units). If you group them under `~/Coding/GitHub/kata-ai-stack/`, simply adjust the paths in the `.service` templates accordingly.

## 1. Kata AI Stack: Deploying & Wiring All 7 Self-Hosted Repos

### 1. kata-portal — Unified Mobile-First PWA Gateway

[kata-portal](https://github.com/wty-yy/kata-portal) is the unified front door for the entire stack, built on pure Node.js 20+ with zero npm dependencies. Its standout feature is **adaptive host routing**: whether your phone or laptop opens the portal over LAN, ZeroTier, Tailscale, or EasyTier, every service card automatically derives its target URL from the active portal hostname instead of hardcoding a single NIC IP. It also offers both **Direct** (new tab) and **Workspace** (keep-alive multi-tab iframe) modes, `ss -tlnp` listening-port discovery, and one-tap mobile PWA installation.

| <img src="/figures/computer/Linux/my_ai_setup/kata_portal_en.png" alt="Kata Portal Desktop Preview" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_portal_mobile_en.png" alt="Kata Portal Mobile PWA Preview" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| Desktop Unified Gateway | Mobile PWA Preview |

```bash
# 1. Clone and create your local services list from the template (services.json is gitignored)
git clone https://github.com/wty-yy/kata-portal.git ~/kata-portal
cd ~/kata-portal
cp services.example.json services.json

# 2. Run syntax/unit checks and verify locally (listens on 0.0.0.0:1109 by default)
npm run check && npm test
npm start

# 3. Install and enable as a systemd --user service
mkdir -p ~/.config/systemd/user
cp deploy/pc-portal.service.example ~/.config/systemd/user/pc-portal.service
systemctl --user daemon-reload
systemctl --user enable --now pc-portal.service
```

> If Node.js is installed via `nvm`, prepend your nvm `bin` directory to `Environment=PATH=...` in `~/.config/systemd/user/pc-portal.service`, or point `ExecStart` directly to the absolute `node` binary path.

{% spoiler "Sanitized services.json Wiring Template & pc-portal.service Unit" %}
Below is a sanitized `services.json` template wiring Training Pulse, Agent Monitor, Memory Hub, Token Usage, Cloud Monitor, and SnappyMail into Kata Portal, followed by `deploy/pc-portal.service.example`:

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

### 2. kata-training-pulse — Multi-Server GPU Training & Human-Gate Console

[kata-training-pulse](https://github.com/wty-yy/kata-training-pulse) is another zero-dependency Node.js 22+ web console designed for monitoring parallel RL and foundation-model runs across GPU servers. It reuses passwordless SSH `ControlMaster` connections discovered from `~/.ssh/config` to poll GPU utilization, VRAM, temperatures, power, disk headroom, and `tmux` panes. By default it uses non-intrusive **read-only Shadow Fork analysis**—fetching remote transcripts and training panes over SSH and running a local headless `agy --print --json-schema` pass without injecting keystrokes into the active session—then surfaces multi-stage Gantt timelines and pending human review gates in real time.

| <img src="/figures/computer/Linux/my_ai_setup/kata_training_pulse_en.png" alt="Kata Training Pulse Desktop Preview" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_training_pulse_mobile_en.png" alt="Kata Training Pulse Mobile Preview" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| Desktop GPU Telemetry & Gantt Timeline | Mobile Progress & Alert Queue |

```bash
# 1. Clone and optionally copy the example config (hosts can also be imported in the UI from ~/.ssh/config)
git clone https://github.com/wty-yy/kata-training-pulse.git ~/kata-training-pulse
cd ~/kata-training-pulse
mkdir -p data && cp config.example.json data/config.json

# 2. Install and start as a systemd --user daemon (listens on 0.0.0.0:3800 by default)
mkdir -p ~/.config/systemd/user
cp deploy/training-pulse.service.example ~/.config/systemd/user/training-pulse.service
systemctl --user daemon-reload
systemctl --user enable --now training-pulse.service

# 3. Optional: trigger an immediate telemetry refresh + Shadow Fork sync via webhook when a stage finishes
curl -fsS -X POST http://127.0.0.1:3800/api/notify \
  -H 'Content-Type: application/json' \
  -d '{"host":"gpu-node-a","gpu":0,"reason":"stage 2 finished"}'
```

- Useful tunable environment variables include `AGY_READONLY_MODEL`, `AGY_READONLY_CONCURRENCY` (default `6`), `DATA_DIR` (default `./data`), and `SSH_CONFIG_PATH` (default `~/.ssh/config`). For quick manual checks, `./start.sh status` and `./start.sh logs -f` are also available.

### 3. kata-agent-monitor — Multi-Host tmux AI CLI Monitor & Console

[kata-agent-monitor](https://github.com/wty-yy/kata-agent-monitor) centralizes all `tmux`-hosted AI coding sessions (`agy`, `agy2`, `claude`, `codex`, `opencode`, `aider`) across local and SSH-reachable machines with **zero remote daemons**. Using OpenSSH `ControlMaster` multiplexing and a hybrid native-session + heuristic state machine, it organizes panes into an Inbox Zero queue (**Needs Confirmation**, **Newly Completed**, **Running & Supervising**, **Recently Completed**). By default it renders a single-pane `xterm.js` stream with full Chinese IME and image paste support without disturbing desktop `tmux` splits, while allowing one-click escalation to full-window `node-pty` attach behind `scrypt` + HMAC-SHA256 cookie auth.

| <img src="/figures/computer/Linux/my_ai_setup/kata_agent_monitor_en.png" alt="Kata Agent Monitor Desktop Preview" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_agent_monitor_mobile_en.png" alt="Kata Agent Monitor Mobile Preview" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| Desktop Multi-Host Inbox Zero Console | Mobile Queue & Interactive Terminal |

```bash
# 1. Clone, install dependencies, and copy the environment template (requires Node.js 20+ & pnpm 10.x)
git clone https://github.com/wty-yy/kata-agent-monitor.git ~/kata-agent-monitor
cd ~/kata-agent-monitor
pnpm install
cp .env.example .env

# 2. Build all workspace packages and preview the generated systemd --user unit first
pnpm build
./scripts/install-service.sh --dry-run

# 3. Install, enable, and start agent-monitor.service (listens on 0.0.0.0:3789 by default)
./scripts/install-service.sh
systemctl --user status agent-monitor
```

- Leaving `AGENT_MONITOR_PASSWORD` blank in `.env` triggers a first-visit web setup flow that hashes and stores your password in `data/config.json`. When `kata-feishu-agent` is installed as a sibling repo, setting `FEISHU_AGENT_DIR=../kata-feishu-agent` also surfaces headless Feishu threads directly inside the monitor.

### 4. kata-feishu-agent — Headless Feishu Bridge & `feishu-docs` MCP Orchestrator

[kata-feishu-agent](https://github.com/wty-yy/kata-feishu-agent) is a headless Python 3.12+ daemon (no Web UI) that connects to Feishu/Lark over an outbound **WebSocket long connection**—requiring zero public IP or reverse proxy. From Feishu direct chats, group `@bot` mentions, or isolated topic threads, it drives local `agy` runs, persistent ACP `/swarm` multi-agent sessions (automatically rendering a collaboration graph PNG upon completion), and reboot-resilient `/goal` watch loops. It also registers the scoped **`feishu-docs` stdio MCP server (27 tools)** into local `agy`: destructive or high-risk document/drive mutations (`propose_*`) validate the active `turn_token`, stage into SQLite, and execute only after atomic approval via interactive Feishu cards or `/confirm`, while stripping all `FEISHU_*` / `LARK_*` secrets before launching `agy`.

{% mermaid %}
flowchart TD
    Feishu["Feishu / Lark App (Private · Group · Topic Threads)"]
    Bridge["feishu-agent run (WebSocket Bridge & Orchestrator)"]
    Store[("SQLite WAL Store (Sessions · Turns · Approvals · Goals · Audit)")]
    Agy["Antigravity CLI (agy -p / agy acp Swarm · Stripped Env)"]
    MCP["feishu-agent mcp-server (feishu-docs stdio MCP · 27 Tools)"]
    API["Feishu Open Platform (IM · Docx v1 · Wiki v2 · Drive v1 · OAuth)"]

    Feishu <-->|"WebSocket Long Connection (Events & Card Actions)"| Bridge
    Bridge <--> Store
    Bridge <-->|"Headless Turn / Persistent ACP / Media Staging"| Agy
    Agy <-->|"stdio JSON-RPC (turn_token Scoped)"| MCP
    MCP <--> Store
    Bridge -->|"Schema 2.0 Cards · Streaming · @Mentions"| API
    MCP -->|"Tenant & User OAuth APIs"| API
{% endmermaid %}

```bash
# 1. Clone and build an isolated virtual environment via uv
git clone https://github.com/wty-yy/kata-feishu-agent.git ~/kata-feishu-agent
cd ~/kata-feishu-agent
uv sync --extra dev

# 2. Initialize config.yaml & .env from templates, then fill in app credentials and allowed_open_ids
uv run feishu-agent init-config

# 3. Register the scoped feishu-docs stdio MCP server with local agy and run diagnostics
uv run feishu-agent install-mcp --dry-run
uv run feishu-agent install-mcp
uv run feishu-agent doctor --check-network

# 4. Run one-time handshake to save Feishu long-connection events, and optionally authorize user OAuth
uv run feishu-agent handshake
uv run feishu-agent auth-user

# 5. Install and enable as a systemd --user service
mkdir -p ~/.config/systemd/user
cp deploy/feishu-agent.service.example ~/.config/systemd/user/feishu-agent.service
systemctl --user daemon-reload
systemctl --user enable --now feishu-agent.service
```

- Everyday slash commands inside Feishu include `/menu`, `/status`, `/swarm <task>`, `/goal [interval] <goal>`, `/remind`, `/account`, `/usage`, `/conv`, and `/approvals`. Refer to `docs/FEISHU_SETUP.md` inside the repository for the exact Feishu Open Platform permissions checklist.

### 5. kata-memory-hub — Private Multi-Device AI Conversation Archive

[kata-memory-hub](https://github.com/wty-yy/kata-memory-hub) is a zero-dependency Python 3.10+ conversation archive built on a single **SQLite WAL + FTS5 trigram** database that unifies `Antigravity CLI`, `Codex CLI`, and `Claude Code` histories from workstations and shared GPU servers. Collectors track incremental `(inode, byte_offset)` cursors, strip Base64 images and redact API keys/private keys/Bearer tokens **before upload**, and sync via gzip batches. The hub enforces strict `admin` vs. `write_only` bearer token isolation (shared GPU nodes receive `write_only` tokens that get `HTTP 403` on every read endpoint) plus daily ingress, monthly egress, and SQLite disk guardrails.

| <img src="/figures/computer/Linux/my_ai_setup/kata_memory_hub_en.png" alt="Kata Memory Hub Desktop Preview" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_memory_hub_mobile_en.png" alt="Kata Memory Hub Mobile Preview" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| Desktop Heatmap, Trends & FTS5 Search | Mobile Archive & Digest View |

```bash
# --- Hub Server (supports trusted intranet read-only IPs; default port 1112) ---
git clone https://github.com/wty-yy/kata-memory-hub.git ~/kata-memory-hub
cd ~/kata-memory-hub

# 1. Mint per-device tokens (admin on workstation, write_only on shared GPU servers)
python3 deploy/manage.py add-device \
  --device workstation-a --name "Workstation-A" --role admin \
  --hub-url http://198.51.100.10:1112
python3 deploy/manage.py add-device \
  --device gpu-node-01 --name "GPU-Node-01" --role write_only \
  --hub-url http://198.51.100.10:1112

# 2. Deploy via deploy/memory-hub.service & deploy/memory-hub-backup.{service,timer} (daily 04:15 backup),
#    or test locally on loopback first:
MEMORY_HUB_TRUSTED_READ_IPS=127.0.0.1 python3 -m hub.server --host 127.0.0.1 --port 1112

# --- Device Collector Agent (dry-run estimate first, then install systemd --user service) ---
python3 agent/run.py --dry-run --lookback-days 1
python3 deploy/manage.py install-agent \
  --dest "$HOME/memory-hub-agent" \
  --env-file config/workstation-a-agent.env \
  --systemd-user
```

- Browse daily digests, heatmaps, and FTS5 search at `http://<HUB_IP>:1112`, or query directly from the CLI via `python3 cli/query.py --hub-url http://127.0.0.1:1112 --token <your_token> search "FTS5"`.

### 6. kata-cloud-monitor — Cloud Node Traffic & Billing Monitor

[kata-cloud-monitor](https://github.com/wty-yy/kata-cloud-monitor) runs on metered cloud relay/mesh nodes with zero external Python dependencies. Using a dedicated read-only kernel **`nftables` accounting table**, it separates free private VPC and `100.64.0.0/10` traffic into `vpc-internal` and persists monotonic billable public egress counters every 20 seconds across `rustdesk-hbbr`, `rustdesk-hbbs`, `easytier`, `xray-intranet`, `ssh`, and `other`. Combined with 2-second `/proc/net/dev` live graphs, `vnstat` history, interactive 2D/3D daily heatmaps, and EasyTier peer status, it makes cloud egress cost attribution effortless.

| <img src="/figures/computer/Linux/my_ai_setup/kata_cloud_monitor_en.png" alt="Kata Cloud Monitor Desktop Preview" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_cloud_monitor_mobile_en.png" alt="Kata Cloud Monitor Mobile Preview" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| Desktop Per-Service Billing & Mesh Telemetry | Mobile Traffic & Budget View |

```bash
# Deploy on a Linux cloud node (Python 3.10+, optional nftables / vnstat / easytier-cli)
sudo git clone https://github.com/wty-yy/kata-cloud-monitor.git /opt/kata-cloud-monitor
cd /opt/kata-cloud-monitor

# 1. Install read-only nftables accounting table and systemd service/timer units
sudo install -m 0644 config/nftables/cloud-traffic-acct.nft /etc/nftables.d/cloud-traffic-acct.nft
sudo install -m 0644 deploy/systemd/cloud-traffic-*.service \
  deploy/systemd/cloud-traffic-ledger.timer /etc/systemd/system/

# 2. Place host-specific config outside the repo (bind DASH_BIND to your private mesh IP, set DASH_IFACE & unit price)
sudo install -d -m 0755 /etc/kata-cloud-monitor /var/lib/kata-cloud-monitor
sudo cp .env.example /etc/kata-cloud-monitor/monitor.env
sudo cp config/host_aliases.example.json /etc/kata-cloud-monitor/host_aliases.json

# 3. Enable accounting rules, 20s ledger persistence timer, and intranet dashboard (:1111)
sudo systemctl daemon-reload
sudo systemctl enable --now cloud-traffic-acct.service cloud-traffic-ledger.timer cloud-traffic-dash.service

# 4. Query a concise terminal summary anytime
python3 /opt/kata-cloud-monitor/src/cli.py --url http://198.51.100.10:1111
```

### 7. kata-token-usage — Multi-Device AI Token & Quota Dashboard

[kata-token-usage](https://github.com/wty-yy/kata-token-usage) serves both as a standalone multi-user/multi-device analytics hub and as a reusable AI Skill (`SKILL.md`). A single zero-npm Node.js 22+ server aggregates Antigravity and Codex usage into SQLite WAL—exposing only deterministic hashed IDs and masked domain aliases (`aa***aa@domain.tld`) in public responses while never leaking credentials, raw emails, or prompts—and tracks official **5h / 7d quota reset windows** and cache-hit ratios. Headless `run.cjs` collectors support gzip deltas, ~78 B idle heartbeats, `--isolated` dual-hub coexistence, and optional 10-minute Cloudflare Worker KV snapshots for zero-origin public dashboards.

| <img src="/figures/computer/Linux/my_ai_setup/kata_token_usage_en.png" alt="Kata Token Usage Desktop Preview" style="max-height: 360px; width: auto;" /> | <img src="/figures/computer/Linux/my_ai_setup/kata_token_usage_mobile_en.png" alt="Kata Token Usage Mobile Preview" style="max-height: 360px; width: auto;" /> |
| :---: | :---: |
| Desktop Token Trends & 5h/7d Quota Windows | Mobile Quota & Usage View |

```bash
git clone https://github.com/wty-yy/kata-token-usage.git ~/kata-token-usage
cd ~/kata-token-usage

# 1. Provision an isolated server directory (per-user keys, SQLite history, and systemd units)
python3 scripts/manage.py server \
  --root /opt/token-usage \
  --url https://usage.example.com \
  --user alice=Alice --user bob=Bob \
  --node "$(which node)"

# 2. Provision a headless collector on each workstation/server (append --isolated for dual-hub setups)
python3 scripts/manage.py client \
  --root "$HOME/token-usage-agent" \
  --credentials /opt/token-usage/config/alice-agent.env \
  --device workstation-a --name "Workstation-A" --install

# 3. Preview locally without uploading, then run the initial sync and enable its generated systemd unit
cd "$HOME/token-usage-agent"
npm run preview
npm run once
```

### 8. Unified `systemd --user` Service Operations

Because all core workstation services run under `systemd --user`, day-to-day checks and troubleshooting boil down to three commands:

```bash
# Keep user-level daemons running after SSH disconnect or desktop logout (run once per host)
loginctl enable-linger "$USER"

# Inspect all workstation Kata AI Stack services at once
systemctl --user status \
  pc-portal.service \
  training-pulse.service \
  agent-monitor.service \
  feishu-agent.service \
  memory-hub-agent.service \
  --no-pager

# Follow live logs for a specific service (e.g., Feishu bridge or Training Pulse)
journalctl --user -u feishu-agent.service -n 80 -f
```

## 2. Self-Hosted SnappyMail Webmail

To read and send mail from any phone or workstation browser inside the same `kata-portal` workspace without relying on third-party webmail aggregators, the primary workstation runs the official **SnappyMail** Docker image `djmaze/snappymail:latest` (mapping host port `3801` to container port `8888`, with persistent storage under `./data`):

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

# Start the container and verify status
cd ~/docker/snappymail
docker compose up -d
docker compose ps
```

**First-run initialization & hardening:**

1. **Retrieve the generated admin password**: Open `http://<LAN_OR_OVERLAY_IP>:3801/?admin` once so SnappyMail generates its initial credentials, then read the password on the host (default username `admin`):
   ```bash
   sudo cat ~/docker/snappymail/data/_data_/_default_/admin_password.txt
   ```
2. **Rotate credentials & enable mail domains**: Sign in to the admin panel, immediately set a strong password under **Security**, and configure your SSL/TLS IMAP/SMTP providers under **Domains**.
3. **Wire into Kata Portal & keep intranet-only**: Add `port: 3801` to `kata-portal`'s `services.json` (see template above) and keep `3801` reachable only over LAN or your ZeroTier / EasyTier overlay rather than exposing raw HTTP to the public internet. If Docker is not installed yet, see [Docker Installation and Common Commands](/posts/51856-en/).

## 3. Aligning Multi-Host Base Environments (Workstation · GPU Server · Cloud Node)

The services above handle the AI workflow layer; eliminating friction across machines also requires aligning the underlying **Shell, Terminal, Desktop File Manager, AI Skills, and Remote Access** baseline.

### 1. Unified Shell & Terminal (`wty-yy/dotfiles` + Kitty Scheme-A Session Persistence)

Every Linux machine—desktop workstation or headless GPU node—starts with [wty-yy/dotfiles](https://github.com/wty-yy/dotfiles) to align `vim`, `tmux` (`gpakosz/.tmux`), and `zsh` (Oh My Zsh + Powerlevel10k + `CaskaydiaCove Nerd Font`):

```bash
# 1. All hosts: install base packages and deploy dotfiles (Zsh + Vim + Tmux)
sudo apt update && sudo apt install -y vim git zsh tmux wget curl
git clone --depth=1 https://github.com/wty-yy/dotfiles.git ~/Coding/GitHub/dotfiles
cd ~/Coding/GitHub/dotfiles
chmod +x setup.sh && ./setup.sh
chsh -s "$(which zsh)"

# 2. Ubuntu GNOME workstations: install Kitty, Nerd Font, Nautilus context menu, and Scheme-A persistence
cd ~/Coding/GitHub/dotfiles/scripts/kitty
./install.sh --all --dry-run   # Preview all steps first
./install.sh --all
```

- **Kitty + Tmux Scheme-A session persistence**: Leaves `Ctrl+Alt+T` fast and clean (no forced `startup_session`), cascades auto-saves every 15 minutes via `tmux-continuum` (`tmux` layout, AI CLI conversation UUIDs for `agy`/`codex`/`claude`, and Kitty tab mappings), and protects snapshots across reboots with a `tmpfs` armed guard so opening a blank terminal before restoring never overwrites your saved workspace. After reboot, launch **Kitty Workbench** or run `kitty-tmux-restore` to restore all tabs with SSH and AI resume commands prefilled safely without auto-executing. See [Complete Ubuntu Setup Guide: Installing and Configuring Kitty Terminal](/posts/46722-en/#installing-and-configuring-kitty-terminal) for full shortcut details.

### 2. Desktop Productivity & AI Agent Skills (`wty-yy/skills` + Double Commander Qt5)

- **Shared AI Agent Skills**: Reusable operations, writing, and engineering skills are maintained centrally in [wty-yy/skills](https://github.com/wty-yy/skills)—cloning and running `./install.sh` mounts them consistently across `agy`, Codex, and Claude on any machine (see [Complete Ubuntu Setup Guide: Configuring and Using AI Agent Skills](/posts/46722-en/#configuring-and-using-ai-agent-skills)).
- **Double Commander Qt5 (`doublecmd-setup`)**: On desktop workstations, replace Nautilus with the upstream OBS Qt5 build **`doublecmd-qt 1.2.11`** via `doublecmd-setup` in `wty-yy/skills`, which applies all 18 settings in one shot (`~/.local/bin/doublecmd` wrapper injecting `QT_STYLE_OVERRIDE=adwaita-dark` + `QT_X11_NO_MITSHM=1`, `FileOperations/ProgressKind=2` fixing GNOME X11 + NVIDIA black progress dialogs, `shortcuts.scf` Fcitx5 `F1` fix, and full XDG/D-Bus `FileManager1` takeover). See [Complete Ubuntu Setup Guide: Setting Double Commander as the Default File Manager](/posts/46722-en/#setting-double-commander-as-the-default-file-manager).

### 3. Site-Wide Linux Setup Guides by Host Role

Detailed low-level guides for each subsystem live in dedicated posts across this blog (see also the [Linux Documentation Index](/posts/20023-en/)):

| Host Role / Scenario | Dedicated Blog Guide | Baseline Covered |
| :--- | :--- | :--- |
| **Ubuntu Desktop Workstation** | [Complete Ubuntu Setup Guide from Scratch](/posts/46722-en/) | NVIDIA drivers & kernels, Fcitx5 + `rime-ice` + Wanxiang model (with 2-line pure-English cleanup patch), Clash Verge Rev, Kitty Scheme-A, Skills, Double Commander Qt5 |
| **Remote Desktop (Recommended)** | [Setting Up a Stable, Free Remote Desktop on Ubuntu](/posts/9351-en/) | ZeroTier + RustDesk Direct IP (`:21118`), X11 `libxdo.so.4` v3 Chinese-input/paste patch, Wayland DRM capture, and persistent client RAM/VRAM/audio tuning |
| **Headless Server / Jetson GUI** | [Hardware-Accelerated Screen Sharing in Headless Linux](/posts/47970-en/) | Virtual Xorg + GPU-accelerated rendering and TigerVNC/noVNC without physical displays |
| **GPU Training Server Base** | [Configuring the Shell and Neural Network Frameworks on a Server](/posts/10409-en/) | Server onboarding, Vim essentials, Miniforge/Anaconda, and CUDA / DL framework setup |
| **Server CLI Proxy** | [Configuring a Clash Proxy on a Server](/posts/60686-en/) | Headless Mihomo / Clash proxy, Web Dashboard, and terminal toggle helpers |
| **Containers, Forwarding & LAN** | [Docker Commands](/posts/51856-en/) · [SSH Jupyter Forwarding](/posts/44423-en/) · [Samba LAN Sharing](/posts/1858-en/) · [Ubuntu Hibernate](/posts/51985-en/) | Docker Engine/Compose (hosting SnappyMail), SSH tunneling, LAN sharing, and hibernation |

### 4. New-Host Provisioning Checklist

When bringing a brand-new Linux host online, follow the role-specific minimal checklist below to reach full parity within ~30 minutes:

- **Primary Ubuntu Desktop Workstation (Ubuntu 24.04 GNOME)**:
  1. Follow [Complete Ubuntu Setup Guide from Scratch](/posts/46722-en/) for GPU drivers, Fcitx5 + `rime-ice`, proxy, `dotfiles` (including Kitty Scheme-A), `wty-yy/skills`, and `doublecmd-setup`.
  2. Follow [Setting Up a Stable, Free Remote Desktop on Ubuntu](/posts/9351-en/) for ZeroTier/overlay networking and RustDesk Direct IP (install `libxdo.so.4` v3 on X11).
  3. Run `loginctl enable-linger "$USER"`, then deploy and enable `kata-portal` (`:1109`), `kata-training-pulse` (`:3800`), `kata-agent-monitor` (`:3789`), `kata-feishu-agent`, and `SnappyMail` (`:3801` Docker).
  4. Install the `kata-memory-hub` (`admin` collector) and `kata-token-usage` collectors, then open `http://<LAN_OR_OVERLAY_IP>:1109` on mobile and add the PWA to your home screen.
- **Multi-GPU Training Server**:
  1. Deploy `wty-yy/dotfiles` (Zsh + Vim + Tmux) along with [Configuring a Clash Proxy on a Server](/posts/60686-en/) and [Server Shell & DL Setup](/posts/10409-en/).
  2. Register a passwordless SSH host alias in your workstation's `~/.ssh/config` so `kata-training-pulse` and `kata-agent-monitor` pick it up immediately with zero remote daemons.
  3. Install the `kata-memory-hub` collector (strictly with `--role write_only`) and the `kata-token-usage` collector, plus `wty-yy/skills` as needed.
- **Lightweight Cloud Relay / Hub Node**:
  1. Set up private overlay networking and firewall rules, then deploy `kata-cloud-monitor` (`nftables` billing ledger + `:1111` intranet dashboard).
  2. Host `kata-memory-hub` (`:1112` + daily SQLite backup timer) and the `kata-token-usage` server (optionally enabling Cloudflare Worker KV edge snapshots).
  3. Register the intranet hub endpoints in your workstation's `kata-portal` `services.json` to close the loop across every device.
