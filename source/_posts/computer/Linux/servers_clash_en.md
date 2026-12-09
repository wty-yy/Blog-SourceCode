---
title: Configuring a Clash Proxy on a Linux Server
hide: true
lang: en
math: true
abbrlink: 60686-en
date: 2024-06-12 12:47:25
index_img:
banner_img:
category:
 - Linux
tags:
---

> 2026.8.13: Added an all-in-one setup script.
> 2026.4.9: Updated instructions for [Clash Web Dashboard (metacubexd)](#clash-web-dashboard-metacubexd), the default dashboard for mihomo.
> The newer [mihomo](https://github.com/MetaCubeX/mihomo) core serves as a drop-in replacement for the legacy Clash core (the name is a playful nod to miHoYo). Its usage is nearly identical while supporting newer configuration formats. Clients such as FlClash also use the mihomo core, and their `config.yaml` files can cause the legacy Clash core to fail to start, so using mihomo directly is recommended.
> Reference: [Installing Clash Proxy on a Linux Server](https://blog.myxuechao.com/post/36)

{% spoiler "Installing the Legacy Clash Core" %}
**Install the Clash Core**
Since headless servers lack a GUI, you run the Clash core binary directly. Download `clash-linux-amd64-v3` from [GitHub](https://github.com/WindSpiritSR/clash/releases/download/v1.18.0/clash-linux-amd64-v3-v1.18.0.gz) or [clash.la](https://down.clash.la/Clash/Core/Releases/clash-linux-amd64-v3-v1.18.0.gz) to launch Clash from the command line:
```bash
mkdir clash-core  # Create directory
cd clash-core
wget https://github.com/WindSpiritSR/clash/releases/download/v1.18.0/clash-linux-amd64-v3-v1.18.0.gz  # Download the core
gunzip clash-linux-amd64-v3-v1.18.0.gz  # Extract the binary
chmod +x clash-linux-amd64-v3-v1.18.0  # Grant execute permission
mv clash-linux-amd64-v3-v1.18.0 clash  # Rename the binary
```
{% endspoiler %}

# One-Click Setup Script

Use this [all-in-one setup script](https://github.com/wty-yy/dotfiles/blob/master/scripts/setup_clash.sh) for automated installation and configuration. Open the script, set the subscription URL to your own link, and run it directly. Pass `help` to inspect all available commands:
```bash
❯ ./setup_clash.sh help
Usage:
  ./setup_clash.sh              Update config and run Clash in the foreground
  ./setup_clash.sh update       Update config once and reload running Clash
  ./setup_clash.sh status       Show controller/updater status
  ./setup_clash.sh stop         Stop the background updater
  ./setup_clash.sh install-systemd    Install, enable, start, and check the user service
  ./setup_clash.sh uninstall-systemd  Stop, disable, and remove the user service

Edit the configuration section at the top of this script:
  MIXED_PORT=7890               HTTP/SOCKS mixed proxy port
  CONTROLLER_IP="0.0.0.0"       Allow dashboard/API access from LAN
  CONTROLLER_PORT=9100          Dashboard/API port
  SECRET="your-secret"          External controller secret
  UPDATE_INTERVAL_HOURS=1       Update interval in hours; -1 disables auto-update
  MIHOMO_CPU_LEVEL="auto"       auto, compatible, v1, v2, or v3
```

When started with this script, Clash automatically updates the configuration file every hour by default; set `UPDATE_INTERVAL_HOURS=-1` if you want to disable auto-updates. The `install-systemd` subcommand configures Clash as a background user service that starts automatically on boot (not recommended on shared servers).

# Installing the Clash (mihomo) Core
To install the Clash (mihomo) core manually on a server, download [`mihomo-linux-amd64-compatible-v1.19.24.gz`](https://github.com/MetaCubeX/mihomo/releases/download/v1.19.24/mihomo-linux-amd64-compatible-v1.19.24.gz):
```bash
mkdir clash-core  # Create directory
cd clash-core
wget https://github.com/MetaCubeX/mihomo/releases/download/v1.19.24/mihomo-linux-amd64-compatible-v1.19.24.gz
gunzip mihomo-linux-amd64-compatible-v1.19.24.gz
chmod +x mihomo-linux-amd64-compatible-v1.19.24
mv mihomo-linux-amd64-compatible-v1.19.24 clash
```

# Downloading the Configuration File
Find your Clash subscription URL from your proxy provider (denoted below as `https://url`), then run the following command inside the `clash-core` directory to download `config.yaml`:
```bash
wget -O config.yaml \
  --header="User-Agent: Clash" \
  https://url  # Save the config to config.yaml (the second line spoofs a Clash client User-Agent)
```

If the downloaded file appears garbled or encrypted, open your local Clash client (such as FlClash, Clash Verge, or another mihomo-based client), edit/copy the raw profile contents, and paste them into `config.yaml` on the server.

# Starting the Proxy
First, check the `mixed-port` setting in `config.yaml`. For example:
```vim
mixed-port: 7890  # HTTP, HTTPS, and SOCKS proxy port

# Legacy port and socks-port options
port: 7890  # HTTP and HTTPS proxy port
socks-port: 7890  # SOCKS proxy port
```
Once Clash is running, point your shell's proxy environment variables to that port. For convenience, add helper functions to `~/.bashrc` (or `~/.zshrc`) to toggle the proxy on and off:
```bash
# Enable proxy
function proxy_on(){
  MIXED_PORT=7890  # change port 7890 to mixed-port
  export all_proxy=socks5://127.0.0.1:$MIXED_PORT
  export http_proxy=http://127.0.0.1:$MIXED_PORT
  export HTTP_PROXY=http://127.0.0.1:$MIXED_PORT
  export https_proxy=http://127.0.0.1:$MIXED_PORT
  export HTTPS_PROXY=http://127.0.0.1:$MIXED_PORT
  echo -e "Proxy enabled on port $MIXED_PORT - ENV [all_proxy, http_proxy, HTTP_PROXY, https_proxy, HTTPS_PROXY]"
}

# Disable proxy
function proxy_off(){
  unset all_proxy
  unset http_proxy
  unset HTTP_PROXY
  unset https_proxy
  unset HTTPS_PROXY
  echo -e "Proxy disabled - ENV [all_proxy, http_proxy, HTTP_PROXY, https_proxy, HTTPS_PROXY]"
}
```
After editing `~/.bashrc`, run `source ~/.bashrc`. You can now run `proxy_on` to enable the proxy and `proxy_off` to disable it.

Because Clash automatically downloads GeoIP/MMDB databases on startup—which may fail or stall without an existing proxy—it is recommended to append the following mirror URLs to the end of `config.yaml`:
```bash
geox-url:
  geoip: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geoip.dat"
  geosite: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/geosite.dat"
  mmdb: "https://testingcf.jsdelivr.net/gh/MetaCubeX/meta-rules-dat@release/country.mmdb"
```

Now start the Clash proxy and verify connectivity:
```bash
./clash -d .  # Start the proxy (blocks the current terminal; use tmux to run in the background)
proxy_on  # Enable proxy environment variables
wget google.com  # Test external connectivity
rm index.html  # Remove the test file
```
You can run `./clash -d .` inside a `tmux` pane (if you don't have root privileges to install `tmux`, see [Configuring Shell and Deep Learning Frameworks on a Server - Building from Source](/posts/10409-en/)), as shown below:

![Running Clash core in tmux (top-left: Clash core; top-right: config.yaml; bottom: testing connectivity with wget google.com)](/figures/computer/Linux/servers_clash/mihomo-config.png)

# Clash Web Dashboard (metacubexd)
If you still cannot reach external sites, an incompatible proxy node may be selected. You can configure mihomo's default web UI, [GitHub - metacubexd](https://github.com/metacubex/metacubexd), to inspect and switch nodes visually.

In newer versions, there is no need to download the UI bundle manually: configuring `external-ui` in `config.yaml` automatically downloads and extracts the dashboard into the `ui` directory.

{% spoiler "Manual Download and Installation" %}
```bash
wget https://github.com/MetaCubeX/metacubexd/releases/download/v1.244.2/compressed-dist.tgz  # Download dashboard archive
# Upload the archive to the Clash directory on your server (via VS Code or scp)
scp compressed-dist.tgz [your-server]:/path/to/your/clash-core  # Upload to clash-core on the server
# On the server
mkdir ui  # Create ui directory
tar -xvf compressed-dist.tgz -C ui  # Extract into ui directory
vim config.yaml  # Edit config.yaml
```
{% endspoiler %}

Update the following three fields in `config.yaml`:
```vim
external-controller: '127.0.0.1:9090'  # Web UI/API port (change if 9090 is occupied)
secret: 123456  # API secret
external-ui: ui  # Local directory for the dashboard UI
```
Restart `./clash -d .`, connect to the server with VS Code, click **Forward a Port** in the bottom **Ports** panel, and forward `9090` (or whichever port you configured).

Open [`http://localhost:9090/ui/#/setup`](http://localhost:9090/ui/#/setup) in your browser, enter `http://127.0.0.1:9090` as the `Endpoint URL` and `123456` as the secret, then click `ADD`:
![Clash Dashboard Setup](/figures/computer/Linux/servers_clash/mihomo-dashboard-setup.png)

After redirecting, click the second icon on the left sidebar (`Proxies`) to open `http://localhost:9090/ui/#/proxies` and select your proxy node:
![Clash Dashboard Node Selection](/figures/computer/Linux/servers_clash/mihomo-dashboard.png)

# Startup Wrapper Script

Create a wrapper script at `~/.local/bin/start-clash` with the following contents, replacing `~/Programs/clash-core` with your actual Clash directory:

```bash
#!/bin/bash
cd ~/Programs/clash-core || exit 1
if pgrep -f "./clash -d ." > /dev/null; then
    echo "clash is running, skip starting"
else
    exec ./clash -d .
fi
```

Make it executable with `chmod +x ~/.local/bin/start-clash`. You can now launch Clash from any terminal by running `start-clash`.

## Auto-Start on Boot (Not Recommended on Shared Servers)

Create a systemd user service file:

```bash
mkdir -p ~/.config/systemd/user/
vim ~/.config/systemd/user/clash.service
```

Paste the following configuration:
```bash
[Unit]
Description=Clash Core Service
After=network.target

[Service]
Type=simple
ExecStart=/home/lab/.local/bin/start-clash  # Replace with the path to your startup script
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=default.target
```

Enable and start the service:
```bash
# Reload systemd user configuration to pick up the new service unit
systemctl --user daemon-reload

# Enable the service to start automatically on login/boot
systemctl --user enable clash.service

# Start the service immediately to verify the configuration
systemctl --user start clash.service

# Check service status
systemctl --user status clash.service
```
