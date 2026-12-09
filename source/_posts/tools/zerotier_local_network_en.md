---
title: ZeroTier NAT Traversal - Virtual LAN Setup Guide
hide: true
lang: en
math: true
category:
  - tools
abbrlink: 36339-en
date: 2026-03-10 20:05:56
index_img:
banner_img:
tags:
  - ZeroTier
  - SSH
  - Ubuntu
---

# ZeroTier NAT Traversal - Virtual LAN Setup Guide

This guide walks through setting up ZeroTier from scratch, covering:

- Installing ZeroTier on Ubuntu
- Joining an existing network
- Authorizing devices in the web console
- Verifying end-to-end connectivity
- Troubleshooting a common pitfall: `ping` succeeds, but `ssh` fails to connect

If you just want to get the network up and running first, follow the first half step by step. If you have already joined the network but remote login is failing, jump straight to the troubleshooting section below.

## Installing ZeroTier on Ubuntu

Run the official installation script on Ubuntu:
```bash
curl -s https://install.zerotier.com | sudo bash
# After installation, check whether the service is running properly:
sudo systemctl status zerotier-one --no-pager
# If it is not running, start it manually and enable it on boot:
sudo systemctl enable --now zerotier-one
# Check local ZeroTier node info:
sudo zerotier-cli info
# Normally, you will see output similar to the following:
200 info <node_id> 1.16.x ONLINE
```
Seeing `ONLINE` at the end confirms that the installation succeeded.

## Joining a ZeroTier Network

This section uses the official default Planet network. Log in at [my.zerotier.com](https://my.zerotier.com/) and create a new network with any name. Once inside, you will see the interface shown on the left below. Next, configure your desired IP subnet (right): for example, if you want all addresses in `10.11.1.x`, enter `10.11.1.0/24` as shown (the same applies to other subnets), delete the default IP range above, and uncheck the `IPv4 Auto-Assign` option below.

| Copy Network ID | Network IP Range Configuration |
|-|-|
| ![Copy Network ID](/figures/tools/zerotier_local_network/network_id.png) | ![IP Range Configuration](/figures/tools/zerotier_local_network/ip_config.png) |

Click the copy button to copy the Network ID (for example, `48d6023c46856feb`), then join the network from your terminal:

```bash
# Join the network using your Network ID
sudo zerotier-cli join 48d6023c46856feb
# "200 join OK" indicates the command succeeded
# List joined networks:
sudo zerotier-cli listnetworks
# Typical output looks like:
200 listnetworks <nwid> <name> <mac> <status> <type> <dev> <ZT assigned ips>
200 listnetworks 48d6023c46856feb  ea:ec:5c:8f:5b:70 REQUESTING_CONFIGURATION PRIVATE ztosiiou5n -
```
Common values for `status` include:
- `REQUESTING_CONFIGURATION`: Requesting to join the network and waiting for administrator authorization
- `ACESS_DENIED`: The join request was denied; copy the `node_id` and manually add the device to the network
- `OK`: Successfully joined the network

Next, let's change `REQUESTING_CONFIGURATION` to `OK`. Refresh the web console, locate the newly appeared device, click edit, and configure it as shown below:

| Edit the Target Device | Device Configuration |
|-|-|
| ![Locate Device](/figures/tools/zerotier_local_network/member_config1.png) | ![Device Configuration](/figures/tools/zerotier_local_network/member_config2.png) |

After authorizing the device, wait a few seconds to half a minute, then return to the terminal and run:

```bash
sudo zerotier-cli listnetworks
# Verify that the status changes to OK
```

If the status does not change to `OK`, check the troubleshooting steps below.

## Troubleshooting

### Device Not Visible in the Network Console

If the device shows `REQUESTING_CONFIGURATION` locally but does not appear in the web console, the `planet` file has likely been modified, preventing the node from reaching the official `planet` root servers. You can reset the current `planet` configuration (this will not disconnect any previously connected networks):

```bash
sudo mv /var/lib/zerotier-one/planet /var/lib/zerotier-one/planet.bak
sudo systemctl restart zerotier-one
# Rejoin the network
sudo zerotier-cli join 48d6023c46856feb
```

Then check whether the connection succeeds.

### Showing ACCESS_DENIED

This usually means the device was removed by an administrator or automatic join requests are rejected. In the web console, enter the `node_id` under `Manually Add Member`, click `Add New Member`, and then edit the device using the same configuration steps shown above.

### Devices Behind the Same Router Cannot Reach Each Other

When using a Xiaomi AX3000T router, I found that devices on the same LAN could not reach each other, and external devices could not reach devices inside this LAN either. To fix this, open the router admin page at `192.168.31.1`, navigate to `Advanced Settings (高级设置)` -> `Port Forwarding (端口转发)` -> `UPnP Status (UPnP状态)`, and enable `UPnP`. Then find `DMZ`, enable it, check the LAN IP address of the device running ZeroTier, enter that IP address into the DMZ field, and save the settings.

![Xiaomi Router Configuration](/figures/tools/zerotier_local_network/xiaomi_wifi_config.png)

### Unable to Connect to Two Planet Networks Simultaneously

When using a custom `planet` server, trying to also use the official `planet` may cause disconnects. The solution is to run a second, isolated ZeroTier instance in Docker (see the [Docker installation guide](/posts/51856-en/)), configured as follows:

First, avoid port conflicts with the existing ZeroTier service, which uses port `9993` by default. Check current port usage:
```bash
❯ sudo lsof -i :9993
COMMAND    PID         USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
zerotier- 3053 zerotier-one    7u  IPv4  30744      0t0  TCP *:9993 (LISTEN)
zerotier- 3053 zerotier-one    8u  IPv6  30745      0t0  TCP *:9993 (LISTEN)
zerotier- 3053 zerotier-one    9u  IPv4  42584      0t0  UDP yy-ASUS-TUF-Gaming-A15-FA507XV:9993 
zerotier- 3053 zerotier-one   15u  IPv4  30754      0t0  UDP yy-ASUS-TUF-Gaming-A15-FA507XV:9993 
```

Therefore, the new Docker instance needs a different port, such as `9994`. Place the new ZeroTier configuration under `/opt/zt-official-data`:
```bash
sudo vim /opt/zt-official-data/local.conf
```
Paste the following contents:
```json
{
  "settings": {
    "primaryPort": 9994
  }
}
```

Launch the container in host network mode:
```bash
docker run -d \
  --name zt-official \
  --restart always \
  --network host \
  --device=/dev/net/tun \
  --cap-add=NET_ADMIN \
  --cap-add=SYS_ADMIN \
  -v /opt/zt-official-data:/var/lib/zerotier-one \
  zerotier/zerotier:latest
```

Run `ifconfig` and you will see an additional network interface starting with `zt*`. Managing the containerized ZeroTier instance uses the same commands as before, just prefixed with `docker exec`, for example:
```bash
❯ docker exec zt-official zerotier-cli status
200 info 4407a823c2 1.14.2 ONLINE
```

### Unable to Connect to Two Planet Networks Simultaneously

When using a custom `planet` server, trying to also use the official `planet` may cause disconnects. The solution is to run a second, isolated ZeroTier instance in Docker (see the [Docker installation guide](/posts/51856-en/)), configured as follows:

First, avoid port conflicts with the existing ZeroTier service, which uses port `9993` by default. Check current port usage:
```bash
❯ sudo lsof -i :9993
COMMAND    PID         USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
zerotier- 3053 zerotier-one    7u  IPv4  30744      0t0  TCP *:9993 (LISTEN)
zerotier- 3053 zerotier-one    8u  IPv6  30745      0t0  TCP *:9993 (LISTEN)
zerotier- 3053 zerotier-one    9u  IPv4  42584      0t0  UDP yy-ASUS-TUF-Gaming-A15-FA507XV:9993 
zerotier- 3053 zerotier-one   15u  IPv4  30754      0t0  UDP yy-ASUS-TUF-Gaming-A15-FA507XV:9993 
```

Therefore, the new Docker instance needs a different port, such as `9994`. Place the new ZeroTier configuration under `/opt/zt-official-data`:
```bash
sudo mkdir -p /opt/zt-official-data
sudo vim /opt/zt-official-data/local.conf
```
Paste the following contents:
```json
{
  "settings": {
    "primaryPort": 9994
  }
}
```

Launch the container in host network mode:
```bash
docker run -d \
  --name zt-official \
  --restart always \
  --network host \
  --device=/dev/net/tun \
  --cap-add=NET_ADMIN \
  --cap-add=SYS_ADMIN \
  -v /opt/zt-official-data:/var/lib/zerotier-one \
  zerotier/zerotier:latest
```

Run `ifconfig` and you will see an additional network interface starting with `zt*`. Managing the containerized ZeroTier instance uses the same commands as before, just prefixed with `docker exec`, for example:
```bash
❯ docker exec zt-official zerotier-cli status
200 info 4407a823c2 1.14.2 ONLINE
```

P.S. Because `docker run -d` is used with `--restart always`, this container starts automatically whenever Docker starts and on every system boot without manual intervention. To stop or remove the container, run:
```bash
# Stop the container
docker stop zt-official
# Remove the container
docker rm zt-official
```
