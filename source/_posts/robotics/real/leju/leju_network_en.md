---
title: Static Network Configuration for Leju Kuavo Upper Computer
hide: true
lang: en
math: true
abbrlink: 1797-en
date: 2025-08-31 19:27:33
index_img:
banner_img:
category:
 - Robotics
 - Real
tags:
---

Notes on configuring the static network after replacing the Intel upper computer on a Leju Kuavo 45 robot with an NVIDIA Jetson AGX. The setup consists of two parts: connecting the upper and lower computers, and connecting the Mid-360 LiDAR.

## Network Configuration

Ubuntu Desktop uses NetworkManager by default to manage network configuration, whereas Ubuntu Server (CLI) uses systemd-networkd. Netplan sits as a unified configuration layer on top of both backends, and we will use it here to assign a static IP to each network interface.

```bash
sudo apt install netplan.io
```

### Using Netplan

Step 1: Identify the network interface corresponding to each device by plugging and unplugging the Ethernet or USB cable:
```bash
❯ nmcli device  # Unplug Ethernet (or USB) cable
DEVICE            TYPE      STATE                   CONNECTION
eno1              ethernet  connected               netplan-eno1
wlP1p1s0          wifi      connected               Xiaomi_AX3000T
docker0           bridge    connected (externally)  docker0
p2p-dev-wlP1p1s0  wifi-p2p  disconnected            --
usb0              ethernet  unavailable             --
l4tbr0            bridge    unmanaged               --
can0              can       unmanaged               --
can1              can       unmanaged               --
usb1              ethernet  unmanaged               --
lo                loopback  unmanaged               --

❯ nmcli device  # Plug in Ethernet (or USB) cable; enx00e04c360015 appears, indicating this is the target interface
DEVICE            TYPE      STATE                                  CONNECTION
eno1              ethernet  connected                              netplan-eno1
wlP1p1s0          wifi      connected                              Xiaomi_AX3000T
docker0           bridge    connected (externally)                 docker0
enx00e04c360015   ethernet  connecting (getting IP configuration)  Wired connection 2
p2p-dev-wlP1p1s0  wifi-p2p  disconnected                           --
usb0              ethernet  unavailable                            --
l4tbr0            bridge    unmanaged                              --
can0              can       unmanaged                              --
can1              can       unmanaged                              --
usb1              ethernet  unmanaged                              --
lo                loopback  unmanaged                              --
```

Step 2: Create or edit the `*.yaml` configuration files under `/etc/netplan/` as detailed below, then update file permissions:
```bash
sudo chmod 600 /etc/netplan/*.yaml
```

Step 3: Apply the Netplan configuration and verify that the static IP addresses are active:
```bash
# Apply netplan configuration
sudo netplan apply

# Verify that the static IP is assigned
ip addr
ifconfig
# Or specify the interface
ip addr show enx00e04c360015
ifconfig enx00e04c360015
```

### Upper Computer Configuration
Because there is no router between the upper and lower computers, they must communicate over direct static IPs. The upper computer IP is `192.168.26.12`, the lower computer IP is `192.168.26.1`, and the subnet mask is `255.255.255.0`. Identify the corresponding interface (`eno1`) and configure `/etc/netplan/01-eno1.yaml` as follows:
```yaml
network:
  version: 2
  renderer: NetworkManager
  ethernets:
    eno1:
      dhcp4: false
      addresses: [192.168.26.12/24]  # Static IP for communication with the lower computer
      # Subnet mask 255.255.255.0 (/24 means the first 24 bits are 1), subnet 192.168.26.*
```

### Mid-360 LiDAR Configuration
Connecting to the Mid-360 LiDAR requires a static IP of `192.168.1.50`. Locate its interface (`enx00e04c360015`) and corresponding MAC address (`00:e0:4c:36:00:15`), then edit the configuration file:
```bash
sudo vim /etc/netplan/02-mid360.yaml

# Option 1 (Match by interface name)
network:
  version: 2
  renderer: NetworkManager
  ethernets:
    enx00e04c360015: # Network interface
      dhcp4: no
      addresses: [192.168.1.50/24]

# Option 2 (Match by MAC address)
network:
  version: 2
  renderer: NetworkManager
  ethernets:
    mid360-lidar: # Any logical name you prefer
      match:
        macaddress: 00:e0:4c:36:00:15 # Match using the device's MAC address
      dhcp4: no
      addresses: [192.168.1.50/24]
```
Finally, remember to restrict file permissions:
```bash
sudo chmod 600 /etc/netplan/02-mid360.yaml
```
