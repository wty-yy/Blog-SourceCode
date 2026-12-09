---
title: Hardware-Accelerated Screen Sharing on Headless Linux
hide: true
lang: en
math: true
abbrlink: 47970-en
date: 2025-05-15 13:22:30
index_img:
banner_img:
category:
 - Linux
tags:
---

This guide is divided into two parts. [Part 1](./#lan-screen-sharing) covers how to access the graphical desktop of an onboard computer (applicable to systems with AMD or Intel integrated GPUs) over a local network without connecting a monitor. [Part 2](./#remote-gui-visualization-on-servers) covers how to run a graphical desktop directly on a headless server or NVIDIA Jetson (requires `sudo` privileges; use this approach for NVIDIA GPU-accelerated rendering).

Quick jump:
1. [LAN setup](./#vnc-server)
2. [Server setup](./#recommended-starting-an-xorg-server-for-nvidia-gpu-rendering)
3. [NVIDIA Jetson setup](./#gui-visualization-setup-on-nvidia-jetson)

# LAN Screen Sharing
This section briefly documents how to share a Linux X11 desktop with other devices over a LAN and configure it to start automatically on boot.

For remote access over the internet, you can simply use [ToDesk](https://www.todesk.com/) or [Sunlogin (向日葵)](https://sunlogin.oray.com/) (note: Sunlogin does not support Ubuntu 24.04). For local network connections, Wi-Fi 6 is recommended for higher bandwidth.

Two common LAN tools are [NoMachine](https://www.nomachine.com/) and VNC. Here we recommend using a VNC server, which offers lower latency than NoMachine.

NoMachine is very simple to set up—just install NoMachine on both machines, enable the server on the host, and refresh on the client to see available hosts. Its downside is that it frequently freezes, requiring tedious manual refreshes.

## VNC Server
> Reference: [CSDN - VNC Server Comparison (vncserver vs x11vnc)](https://blog.csdn.net/qq_30883899/article/details/146980989)

There are two commonly used VNC server implementations:
- `vncserver` (typically `TigerVNC`, as well as `TightVNC`, `TurboVNC`, etc.): creates a brand-new, independent virtual desktop (suitable when no dedicated GPU rendering is configured—pure software rendering, i.e., without `/etc/X11/xorg.conf`).
- `x11vnc`: directly shares an existing X display (suitable when dedicated GPU rendering is configured via `/etc/X11/xorg.conf`, requiring an X server to be started manually).

Install each package as follows:
```bash
# TigerVNC
sudo apt install tigervnc-standalone-server
# x11vnc
sudo apt install x11vnc
```

Once started, a VNC server listens on a local port—by default `5900`, `5901`, and so on. When the host has no physical monitor permanently attached, `vncserver` is recommended.

### Auto-Starting vncserver on Boot (Headless / No Physical Monitor, Stable, No Black Screen)
#### Direct Launch
Let's start with running `vncserver` directly. It creates a new `DISPLAY` session that neither conflicts with nor shares any existing `DISPLAY`. First, set a VNC login password with `vncpasswd`:
```bash
❯ vncpasswd
Password:
Verify:
Would you like to enter a view-only password (y/n)? n
A view-only password is not used
```

Create a new virtual display:
```bash
❯ vncserver :1

New Xtigervnc server 'kuavo-NUC12WSKi7:2 (kuavo)' on port 5902 for display :2.
Use xtigervncviewer -SecurityTypes VncAuth -passwd /home/kuavo/.vnc/passwd :2 to connect to the VNC server.
```

List currently active sessions:
```bash
❯ vncserver --list

TigerVNC server sessions:

X DISPLAY #     RFB PORT #      RFB UNIX PATH   PROCESS ID #    SERVER
1               5901                            38001           Xtigervnc
```

Display `:1` maps to port `5901`, which the VNC client connects to. In general, display `:N` (where N is a positive integer) maps to port `590N` (`:0` is normally the default physical display and may show a black screen if no primary monitor is attached).

To stop display `:1`: `vncserver -kill :1`

#### Configuring Auto-Start on Boot
TigerVNC ships with a ready-to-use systemd service unit. You can inspect it with `cat /usr/lib/systemd/system/tigervncserver@.service`. To configure it, simply add a display-to-user mapping in `/etc/tigervnc/vncserver.users`:
```bash
sudo vim /etc/tigervnc/vncserver.users

# Append at the bottom of the file (e.g., if your username is kuavo)
:1=kuavo
```

If you previously started display `:1` manually, stop it first with `vncserver -kill :1`, then start and enable the service with `systemctl`:
```bash
sudo systemctl start tigervncserver@:1.service  # Start the service
sudo systemctl status tigervncserver@:1.service  # Check service status; active (running) means it is working
sudo systemctl enable tigervncserver@:1.service  # Enable auto-start on boot
```

### Auto-Starting x11vnc on Boot (With a Physical Monitor Connected)
> Reference: [Installing x11vnc for Remote Login and Auto-Start on Ubuntu 18.04](https://blog.csdn.net/weixin_43878078/article/details/122137067)

#### Direct Launch
```bash
# Install x11vnc
sudo apt-get install x11vnc -y
# Set VNC password
sudo x11vnc -storepasswd /etc/x11vnc.pass
# Grant read permissions
sudo chmod 777 /etc/x11vnc.pass
# Create the startup config file
sudo vim /etc/init/x11vnc.conf
```

> After installing `x11vnc`, you can press the Super (Win) key and search for `x11vnc server` to open its GUI configuration tool. Keep the default port `5900` on the first screen and click `Accept Connection` on the second screen to launch the VNC server—handy for testing connectivity. The auto-start setup below does not require this GUI.

Add the following startup configuration:
```bash
# x11vnc.conf
exec /usr/bin/x11vnc -auth guess -nodpms -capslock -forever -loop -noxdamage -repeat -rfbauth /etc/x11vnc.pass -rfbport 5900 -shared
```

Test whether the configuration works:
```bash
source /etc/init/x11vnc.conf
```

{% spoiler "Expected output on successful startup" %}
```bash
 --- x11vnc loop: 1 ---

 --- x11vnc loop: waiting for: 24332

15/05/2025 13:39:59 passing arg to libvncserver: -rfbauth
15/05/2025 13:39:59 passing arg to libvncserver: /etc/x11vnc.pass
15/05/2025 13:39:59 passing arg to libvncserver: -rfbport
15/05/2025 13:39:59 passing arg to libvncserver: 5900
15/05/2025 13:39:59 x11vnc version: 0.9.16 lastmod: 2019-01-05  pid: 24332
15/05/2025 13:39:59 -auth guess: using default XAUTHORITY for display=':1'
15/05/2025 13:39:59 Using X display :1
15/05/2025 13:39:59 rootwin: 0x51a reswin: 0x4e00001 dpy: 0x609000b0
...
```
{% endspoiler %}

#### Configuring Auto-Start on Boot

Create a startup script:
```bash
sudo vim /etc/init.d/x11vnc.sh
```

Add the following contents:
```bash
#!/bin/bash
source /etc/init/x11vnc.conf
```

Make the script executable:
```bash
sudo chmod 777 /etc/init.d/x11vnc.sh
```

Add it to your startup applications: press the Super (Win) key, search for `startup application`, click `Add` on the right, fill in the fields as shown below, and save:

> If you prefer not to use the GUI, you can create an `x11vnc.desktop` file under `~/.conf/autostart` with the following contents:

{% spoiler "x11vnc.desktop file contents" %}
```ini
[Desktop Entry]
Type=Application
Exec=x11vnc -auth guess -forever -loop -noxdamage -repeat -rfbauth /etc/x11vnc.pass -rfbport 5901 -shared
Hidden=false
NoDisplay=false
X-GNOME-Autostart-enabled=true
Name=X11VNC Server
Comment=Start x11vnc on login
```
{% endspoiler %}

![X11VNC startup application](/figures/computer/Linux/screen_sharing/x11vnc_startup_application.png)

## VNC Clients
There are also two main options for VNC clients. On Windows, [RealVNC](https://www.realvnc.com/en/) works well (it also runs on Linux, though its Linux UI is fairly bare-bones). An even better option is the web-based [noVNC](https://github.com/novnc/noVNC), which is feature-rich and accessible directly from any browser.

### Auto-Starting the noVNC Server

noVNC lets you access a VNC desktop straight from a web browser. Simply start the web proxy on the host, and any client can connect via URL:
```bash
cd ~/Programs  # Navigate to the directory where you want to install noVNC
git clone https://github.com/novnc/noVNC.git
# Launch the web client proxy: x11vnc defaults to port 5900; vncserver uses port 590N for DISPLAY=:N
# Default web access port is 6080
./noVNC/utils/novnc_proxy --vnc localhost:5900
```

Find the host's IP address using `ifconfig`. For example, if the host IP is `192.168.31.103`, another computer or phone on the same LAN can access the desktop directly at `http://192.168.31.103:6080/vnc.html`.

To configure auto-start, create a launch script first:
```bash
cat /etc/init.d/novnc.sh  # Script contents:
#!/bin/bash
<YOUR_PATH>/noVNC/utils/novnc_proxy --vnc localhost:5900
```
Replace `<YOUR_PATH>` with your actual directory path, and test it by running `source /etc/init.d/novnc.sh`.

Make sure to grant permissions with `sudo chmod 777 /etc/init.d/novnc.sh`.

Just like before, add it to startup applications by pressing the Super (Win) key, searching for `startup application`, clicking `Add` on the right, filling in the fields as shown below, and saving:
![noVNC startup application](/figures/computer/Linux/screen_sharing/novnc_startup_application.png)

### RealVNC

Download and install RealVNC Viewer from [RealVNC/Download](https://www.realvnc.com/en/connect/download/viewer). Open the app and enter `IP:5900` to connect immediately (note: on Linux, copy-pasting text does not work out of the box, which can be inconvenient).

# Remote GUI Visualization on Servers
Aside from package installation with `apt`, the commands in this initial approach (`vncserver`, `noVNC`, etc.) can be run without administrator privileges. Since servers do not ship with a GUI by default, we first consider launching a desktop session with `tigervnc`:

```bash
sudo apt install tigervnc-standalone-server
```

Test basic functionality first using `tigervncserver -xstartup /usr/bin/xterm`.

If `xterm` is missing, install it with `sudo apt install xterm`.

Check which desktop sessions are available under `xsessions`:
```bash
$ ls /usr/share/xsessions/
gnome.desktop  gnome-flashback-compiz.desktop  gnome-flashback-metacity.desktop  gnome-xorg.desktop \
ubuntu.desktop  xfce.desktop
```
In this example, both `gnome` and `xfce` are available.

## (Not Recommended) Starting the X Server with Xvnc (No Hardware GPU Driver Support)

The X server started by `vncserver` (`Xvnc`) differs from `Xorg` (the default X server used with physical displays). NVIDIA's GPU rendering configuration lives in `/etc/X11/xorg.conf`, which must be loaded to enable hardware-accelerated GPU rendering (without a detected GPU, OpenGL or GLX rendering—such as in IsaacGym and IsaacSim—will produce a black screen). Therefore, we recommend using the [Xorg server startup method below](./#recommended-starting-an-xorg-server-for-nvidia-gpu-rendering).

### XFCE4 Desktop - Configuring xstartup

Edit `~/.vnc/xstartup` with `vim ~/.vnc/xstartup`:

```bash
#!/bin/sh
unset SESSION_MANAGER
unset DBUS_SESSION_BUS_ADDRESS
xrdb $HOME/.Xresources 2>/dev/null
startxfce4 &
```

### GNOME Desktop - Configuring xstartup

Install GNOME desktop packages: `sudo apt install ubuntu-gnome-desktop gnome-session gnome-panel gnome-terminal nautilus`

Edit `~/.vnc/xstartup` with `vim ~/.vnc/xstartup`:

```bash
#!/bin/sh
unset SESSION_MANAGER
unset DBUS_SESSION_BUS_ADDRESS
export XKL_XMODMAP_DISABLE=1
[ -r $HOME/.Xresources ] && xrdb $HOME/.Xresources
gnome-session --session=gnome &
```

### Troubleshooting Common Errors
#### Black Screen Error
If you encounter the following error:
```bash
Could not update ICEauthority file /run/user/1016/ICEauthority
```
This happens when `vncserver` was started under a different user that does not own the current SSH user's runtime directory. Fix the directory ownership:
```bash
sudo chown guohanwei /run/user/1016
```

#### vncserver exited too early
If you see `vncserver exited too early`, refer to [StackExchange - vncserver exited too early](https://askubuntu.com/questions/1375111/vncserver-exited-too-early): edit `~/.vnc/xstartup` and remove the trailing `&` symbol.

#### Unable to Log In Past the GNOME Login Screen
The exact cause is unclear—it may be due to lacking administrator privileges required to enter the session.

#### Black Screen When Forwarding gdm3
The exact cause is unclear; launching a window manager directly (such as Openbox or XFCE as shown below) is recommended instead.

#### Accelerating Rendering with TurboVNC + VirtualGL

> This method is inferior to [(Recommended) Starting an Xorg Server for NVIDIA GPU Rendering](./#recommended-starting-an-xorg-server-for-nvidia-gpu-rendering), because IsaacSim and IsaacGym still show a black screen even when launched via `vglrun`.

```bash
sudo apt install virtualgl
# Or download from the official site:
https://sourceforge.net/projects/virtualgl/files/
# Look for the *_amd64.deb installer package
```

Check whether GPU rendering is active:
```bash
$ sudo apt install mesa-utils
$ glxinfo -display :1 | grep "OpenGL renderer"
# Or
$ /opt/VirtualGL/bin/glxinfo -display :1 | grep "OpenGL renderer"

# No GPU driver detected (CPU software rendering):
OpenGL renderer string: llvmpipe (LLVM 12.0.0, 256 bits)

# Prefix with vglrun to enable NVIDIA GPU rendering:
$ vglrun /opt/VirtualGL/bin/glxinfo -display :1 | grep "OpenGL renderer"
OpenGL renderer string: NVIDIA GeForce RTX 4090/PCIe/SSE2
```

Benchmark rendering performance:
```bash
$ glxgears
6757 frames in 5.0 seconds = 1351.280 FPS
6821 frames in 5.0 seconds = 1364.121 FPS

❯ vglrun -d :1 glxgears
14218 frames in 5.0 seconds = 2843.435 FPS
14330 frames in 5.0 seconds = 2865.927 FPS
```

Installation reference: [cyoahs - TurboVNC + VirtualGL: Multi-User Graphical Access and Hardware Acceleration on Servers](https://shaoyecheng.com/uncategorized/2020-04-08-TurboVNC-VirtualGL%EF%BC%9A%E5%AE%9E%E7%8E%B0%E6%9C%8D%E5%8A%A1%E5%99%A8%E7%9A%84%E5%A4%9A%E7%94%A8%E6%88%B7%E5%9B%BE%E5%BD%A2%E5%8C%96%E8%AE%BF%E9%97%AE%E4%B8%8E%E7%A1%AC%E4%BB%B6%E5%8A%A0%E9%80%9F.html)

#### Black Screen After Launching IsaacGym

This is a `vncserver` forwarding issue and can be resolved by [starting an Xorg server with GPU rendering](./#recommended-starting-an-xorg-server-for-nvidia-gpu-rendering).

#### GNOME and MuJoCo Failing to Launch

MuJoCo throws the error: `python: /builds/florianrhiem/pyGLFW/glfw-3.4/src/monitor.c:449: glfwGetVideoMode: Assertion monitor != NULL' failed.`

Fix: A virtual `Monitor` section is missing from `xorg.conf` (see the `xorg-nvidia-dummy-monitor.conf` configuration below).

## (Recommended) Starting an Xorg Server for NVIDIA GPU Rendering

> This workflow requires `sudo` privileges and at least 4 terminal sessions. Using VS Code or `tmux` split panes is recommended—or jump straight to the one-click startup script at the end of this section.

You only need to install `x11vnc` and `noVNC`. For detailed usage, see [LAN Screen Sharing](./#lan-screen-sharing) above; here is the direct setup:

```bash
# Install Xorg server, x11vnc forwarding, D-Bus X11 support, and websockify proxy
sudo apt install x11vnc xserver-xorg dbus-x11 websockify
# Lightweight XFCE4 desktop environment
sudo apt install xfce4
# Or install the GNOME desktop environment instead
sudo apt install gnome-session gnome-terminal
# Create a directory for noVNC
mkdir ~/Programs
cd ~/Programs
git clone https://github.com/novnc/noVNC.git
```

Check which desktop sessions are available with `ls /usr/share/xsessions/`.

This is arguably the most reliable window-rendering setup on a headless Linux server: after testing various VNC forwarding approaches, this is the only one that properly renders `IsaacGym` and `IsaacSim`.

Both `Xorg` and `Xvfb` can launch an X server (`startx` is also convenient, but frequently runs into permission issues, so we avoid it). However, only `Xorg` reads `/etc/X11/xorg.conf`, which is why we use `Xorg`.

To render directly on an NVIDIA GPU, we launch a custom Xorg server, forward the display over VNC via `x11vnc`, expose it to the browser using `noVNC`, and finally start an `xfce` (or `gnome`) desktop session. This enables hardware-accelerated NVIDIA rendering for apps like `IsaacGym` and `IsaacSim`. Follow these steps:

1. Find the PCI Bus ID of an available NVIDIA GPU (or inspect an existing `/etc/X11/xorg.conf`; if it does not exist, initialize one with `nvidia-xconfig`):
    ```bash
# Query decimal BusID with nvidia-xconfig
nvidia-xconfig --query-gpu-info

# PCI BusID: PCI:xxx:x:x — note down this PCI number

# Alternatively, query hexadecimal BusID with nvidia-smi -q (must be converted to decimal manually)
nvidia-smi -q | grep "Bus Id"
    ```
2. Create a custom Xorg config file with `sudo vim /etc/X11/xorg-nvidia-dummy-monitor.conf`. You can [download edid.bin here](/file/linux_screen_sharing/edid.bin) (captured from my physical monitor) and place it at `/etc/X11/edid.bin` to reuse the exact same display profile:
    ```vim
Section "ServerFlags"
    Option "AutoAddGPU" "false"
EndSection

Section "Device"
    Identifier     "NvidiaGPU"
    Driver         "nvidia"
    VendorName     "NVIDIA Corporation"
    BoardName      "GeForce RTX 4090"
    BusID          "PCI:97:0:0"
    Option         "AllowEmptyInitialConfiguration" "true"
    Option         "ConnectedMonitor" "DFP-0"
    Option         "CustomEDID" "DFP-0:/etc/X11/edid.bin"  # Monitor EDID profile
EndSection

Section "Monitor"  # Required for launching GNOME and MuJoCo
    Identifier     "Monitor0"
    VendorName     "Generic"
    ModelName      "Virtual Monitor"
    HorizSync       28.0 - 72.0
    VertRefresh     50.0 - 75.0
    Option         "DPMS"
EndSection

Section "Screen"
    Identifier     "Screen0"
    Device         "NvidiaGPU"
    Monitor        "Monitor0"
    DefaultDepth    24
    SubSection "Display"
        Depth       24
        Modes      "1920x1080"
        Virtual     1920 1080
    EndSubSection
EndSection

Section "ServerLayout"
    Identifier     "Layout0"
    Screen         "Screen0"
EndSection
    ```
{% spoiler "Alternative monitor-free Xorg config (resolves most GPU rendering errors)" %}
```vim
Section "Device"
    Identifier     "NvidiaGPU"
    Driver         "nvidia"
    VendorName     "NVIDIA Corporation"
    BoardName      "GeForce RTX 4090"
    BusID          "PCI:154:0:0"  # Choose one of the BusIDs from the output above
    Option         "AllowEmptyInitialConfiguration" "true"
    Option         "UseDisplayDevice" "None"
EndSection

Section "Screen"
    Identifier     "Screen0"
    Device         "NvidiaGPU"
    DefaultDepth   24
    SubSection "Display"
        Depth      24
        Modes      "1920x1080"  # Change to your desired resolution, e.g. "1280x720"
        Virtual    1920 1080  # Change to your desired resolution, e.g. 1280 720
    EndSubSection
EndSection

Section "ServerLayout"
    Identifier     "Layout0"
    Screen         "Screen0"
EndSection
```
{% endspoiler %}
3. Start the X server: `sudo X :1 -config /etc/X11/xorg-nvidia-dummy-monitor.conf` (assigns `DISPLAY=:1` using our custom config without affecting any physical monitor, since the default config remains `/etc/X11/xorg.conf`).
    > Verify the resolution and monitor state on the display: run `DISPLAY=:1 xrandr` and `DISPLAY=:1 xrandr --listmonitors`. If a monitor model appears in the output, the configuration is working properly.
4. Start `x11vnc` forwarding ([see above for x11vnc installation](./#auto-starting-x11vnc-on-boot-with-a-physical-monitor-connected)):
    - Set a VNC password (only needed once): run `sudo x11vnc -storepasswd`. By default, this saves the password to `~/.vnc/passwd`—here `/root/.vnc/passwd`, which makes scripting convenient (note: this runs under `root`; if you prefer not to use root, store the password in your user directory instead).
    - Launch forwarding: `sudo x11vnc -display :1 -rfbauth /root/.vnc/passwd -forever -shared -loop`. Key flags:
        - `-display :1`: forward X display `:1`
        - `-rfbauth /root/.vnc/passwd`: authenticate using the stored password file
        - `-forever`: keep running after the first client disconnects
        - `-shared`: allow multiple simultaneous client connections
        - `-loop`: automatically restart and reconnect if an error occurs (e.g., if the X session temporarily drops)
        - `-noxdamage`: (optional) disable the X Damage extension to fix screen-refresh issues under certain GPU drivers; when screen changes are minimal, keeping X Damage enabled significantly reduces CPU load and speeds up dirty-region detection
5. Start noVNC for browser access: `./utils/novnc_proxy --vnc localhost:5900` ([see above for noVNC installation](./#auto-starting-the-novnc-server)).

You can now open `<server_IP>:6080` in your browser to view the VNC desktop. Running `DISPLAY=:1 xclock` in a terminal will display a clock window, though you won't be able to drag it yet. Running `DISPLAY=:1 openbox` enables basic window dragging, but still lacks a full desktop session. Next, let's launch `xfce4` or `gnome`:

6. Start a D-Bus session service first:
    ```bash
# Start D-Bus
eval $(dbus-launch --sh-syntax)
export DBUS_SESSION_BUS_ADDRESS
export DBUS_SESSION_BUS_PID
# Verify that an address is returned
echo $DBUS_SESSION_BUS_ADDRESS
# unix:abstract=/tmp/dbus-7vGHzBEZzq,guid=7fe9bcd482e14c8e918179976829d0cd
    ```
7. Start GNOME with `DISPLAY=:1 gnome-session`, or start XFCE4 with `DISPLAY=:1 startxfce4`.
8. To launch GUI applications from any terminal, simply run `export DISPLAY=:1` once, and all subsequent graphical windows will appear on this remote desktop.

For example, here is a demo running `python -m mujoco.viewer`, `./isaac-sim.sh`, and `python 1080_balls_of_solitude.py` under GNOME—everything works smoothly! Over an office LAN, it feels nearly as responsive as a local monitor and only requires a web browser (even on a phone):
{%
    dplayer
    "url=/figures/computer/Linux/screen_sharing/server_vnc_mujoco_isaac_demo.mp4"
    "loop=yes"
    "theme=#FADFA3"
    "autoplay=true"
    "screenshot=true"
    "hotkey=true"
    "preload=auto"
    "volume=0.9"
    "playbackSpeed=1"
    "lang=en"
    "mutex=true"
%}

Verify which renderer is active using `glxinfo | grep renderer`:
```bash
$ sudo apt install mesa-utils
$ glxinfo | grep renderer
# With NVIDIA driver:
OpenGL renderer string: NVIDIA GeForce RTX 4090/PCIe/SSE2
# Without GPU driver (CPU software rendering):
OpenGL renderer string: llvmpipe (LLVM ...)
```
A second way to verify GPU-accelerated Vulkan rendering is `vkcube`:
```bash
$ sudo apt install vulkan-tools
$ export DISPLAY=:1
$ vkcube
```


### One-Click Startup Script

Save the script to `/usr/local/bin/start-vnc.sh` (you can place it anywhere, though `/usr/local/bin` is convenient since running it requires `sudo`). Usage:
```bash
# Paste the script below into the file
sudo vim /usr/local/bin/start-vnc.sh

# Grant execute permission once
sudo chmod +x /usr/local/bin/start-vnc.sh

sudo bash start-vnc.sh $USER  # Launch the full stack and start the desktop session under your user account

# Press Ctrl+C to exit and automatically terminate all spawned processes
```

**Legacy version: update line 39 to your noVNC path; if you did not set an `x11vnc` password, comment out line 33 and uncomment line 35.**

{% spoiler "Legacy start-vnc.sh script" %}
```bash
#!/bin/bash

# 使用方法, 第一个参数为当前的用户名, 用于启动gnome会话
# sudo bash /usr/local/bin/start-vnc.sh $USER

# 检查端口6080是否被占用
if lsof -i:6080 -sTCP:LISTEN > /dev/null 2>&1; then
    echo "端口6080已被占用，脚本将不再继续启动，请用 http://<IP>:6080/vnc.html 连接，export DISPLAY=:1 来可视化命令行启动的界面"
    exit 1
fi

# 设置进程组，方便退出时统一管理
set -m

# 启动 X Server
sudo /usr/bin/X :1 -config /etc/X11/xorg-nvidia-dummy-monitor.conf &
x_pid=$!

# 等待 X Server 启动
sleep 3

# 启动 DBus 会话服务
eval $(dbus-launch --sh-syntax)
export DBUS_SESSION_BUS_ADDRESS
export DBUS_SESSION_BUS_PID

# 启动桌面环境（Gnome / Xfce）这里必须要用$1用户身份启动, 避免出现无法登陆的问题
sudo -u $1 DISPLAY=:1 startxfce4 &  # 或者启动xfce4
# sudo -u $1 DISPLAY=:1 gnome-session &  # 或者启动gnome
gnome_pid=$!

# 启动 x11vnc
x11vnc -display :1 -rfbauth /root/.vnc/passwd -forever -shared -loop -nodpms &
# 或者无密码启动 (简单)
# x11vnc -display :1 -forever -shared -loop -nodpms &
vnc_pid=$!

# 启动 noVNC proxy
/data/user/wutianyang/programs/noVNC/utils/novnc_proxy --vnc localhost:5900 &
novnc_pid=$!

sleep 5
echo "脚本全部启动完毕，请用 http://<IP>:6080/vnc.html 连接，export DISPLAY=:1 来可视化命令行启动的界面"

# 定义清理函数
cleanup() {
    echo "正在退出，清理子进程..."

    # 杀掉 novnc_proxy
    if ps -p $novnc_pid > /dev/null 2>&1; then
        echo "杀掉 noVNC proxy (PID=$novnc_pid)"
        kill -TERM $novnc_pid
    fi

    # 杀掉 x11vnc
    if ps -p $vnc_pid > /dev/null 2>&1; then
        echo "杀掉 x11vnc (PID=$vnc_pid)"
        kill -TERM $vnc_pid
    fi

    # 杀掉 XFCE
    if ps -p $gnome_pid > /dev/null 2>&1; then
        echo "杀掉 XFCE (PID=$gnome_pid)"
        kill -TERM $gnome_pid
    fi

    # 杀掉 X Server
    if ps -p $x_pid > /dev/null 2>&1; then
        echo "杀掉 X Server (PID=$x_pid)"
        sudo kill -TERM $x_pid
    fi

    # 杀掉 dbus-daemon（如果有）
    if [ -n "$DBUS_SESSION_BUS_PID" ]; then
        echo "杀掉 dbus-daemon (PID=$DBUS_SESSION_BUS_PID)"
        kill -TERM "$DBUS_SESSION_BUS_PID"
    fi

    echo "清理完成，退出脚本。"
    exit 0
}

# 注册退出清理钩子
trap cleanup SIGINT SIGTERM EXIT

# 当X服务退出（或手动 Ctrl+C）全部kill
wait $x_pid
```
{% endspoiler %}

**Updated version: update `MANUAL_NOVNC_DIR` at the top to your cloned `noVNC` directory, and set `MANUAL_VNC_PASSWORD` to choose whether password authentication is required for noVNC.**

{% spoiler "Updated start-vnc.sh script (refactored with GPT)" %}
```bash
#!/usr/bin/env bash

# Usage:
#   sudo bash /usr/local/bin/start-vnc.sh <username>
#
# This script starts a virtual X display, an XFCE desktop, x11vnc, and noVNC.
# It is intentionally verbose: every component gets a log file and every
# startup step is verified so the actual failure point is visible.

set -Eeuo pipefail
set -m

# ========================= 手动配置区域 =========================
# 换机器或换安装位置时，优先只改这里。
#
# noVNC 页面目录：
#   这里必须是 noVNC 的网页目录，目录下面需要有 vnc.html。
#   脚本会用 websockify 把这个目录发布到 NOVNC_PORT。
MANUAL_NOVNC_DIR="/home/unitree/Programs/noVNC"
#
# x11vnc 连接密码：
#   MANUAL_VNC_PASSWORD：非空则使用密码连接，若密码文件MANUAL_VNC_PASSWORD_FILE存在，
#   通过 MANUAL_VNC_PASSWORD_RESET 判断是否覆盖密码文件。空字符串则不使用密码连接。
MANUAL_VNC_PASSWORD="123"
MANUAL_VNC_PASSWORD_FILE="/root/.vnc/passwd"
MANUAL_VNC_PASSWORD_RESET=0
# ==============================================================

DISPLAY_NUM="${DISPLAY_NUM:-1}"
DISPLAY_VALUE=":${DISPLAY_NUM}"
VNC_PORT="${VNC_PORT:-5900}"
NOVNC_PORT="${NOVNC_PORT:-6080}"
XORG_CONF="${XORG_CONF:-/etc/X11/xorg-nvidia-dummy-monitor.conf}"
NOVNC_DIR="${NOVNC_DIR:-$MANUAL_NOVNC_DIR}"
VNC_PASSWORD="${VNC_PASSWORD:-$MANUAL_VNC_PASSWORD}"
VNC_PASSWORD_FILE="${VNC_PASSWORD_FILE:-$MANUAL_VNC_PASSWORD_FILE}"
VNC_PASSWORD_RESET="${VNC_PASSWORD_RESET:-$MANUAL_VNC_PASSWORD_RESET}"
TARGET_USER="${1:-}"
LOG_DIR="${LOG_DIR:-/tmp/start-vnc}"

x_pid=""
dbus_pid=""
desktop_pid=""
vnc_pid=""
novnc_pid=""
vnc_auth_args=()

if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then
  COLOR_INFO=$'\033[1;34m'
  COLOR_SUCCESS=$'\033[1;32m'
  COLOR_WARNING=$'\033[1;33m'
  COLOR_ERROR=$'\033[1;31m'
  COLOR_HINT=$'\033[1;36m'
  COLOR_RESET=$'\033[0m'
else
  COLOR_INFO=""
  COLOR_SUCCESS=""
  COLOR_WARNING=""
  COLOR_ERROR=""
  COLOR_HINT=""
  COLOR_RESET=""
fi

log_msg() {
  local level="$1"
  local color="$2"
  shift 2
  printf '%s[%(%F %T)T] [%s]%s %s\n' "$color" -1 "$level" "$COLOR_RESET" "$*"
}

info() {
  log_msg "INFO" "$COLOR_INFO" "$*"
}

success() {
  log_msg "SUCCESS" "$COLOR_SUCCESS" "$*"
}

warning() {
  log_msg "WARNING" "$COLOR_WARNING" "$*"
}

error() {
  log_msg "ERROR" "$COLOR_ERROR" "$*"
}

hint() {
  log_msg "HINT" "$COLOR_HINT" "$*"
}

fail() {
  error "$*"
  hint "Logs are in: ${LOG_DIR}"
  exit 1
}

show_tail() {
  local file="$1"
  if [[ -f "$file" ]]; then
    warning "Last lines of ${file}:"
    tail -n 80 "$file" || true
  fi
}

need_cmd() {
  local cmd="$1"
  local hint="$2"
  if ! command -v "$cmd" >/dev/null 2>&1; then
    fail "Missing command '${cmd}'. ${hint}"
  fi
}

port_in_use() {
  local port="$1"
  ss -ltnH "sport = :${port}" 2>/dev/null | grep -q .
}

show_port_owner() {
  local port="$1"
  warning "Port ${port} status:"
  ss -ltnp "sport = :${port}" 2>/dev/null || true
  if command -v lsof >/dev/null 2>&1; then
    lsof -nP -iTCP:"${port}" -sTCP:LISTEN 2>/dev/null || true
  fi
}

wait_for_process() {
  local pid="$1"
  local name="$2"
  local logfile="$3"
  sleep 0.5
  if ! kill -0 "$pid" >/dev/null 2>&1; then
    show_tail "$logfile"
    fail "${name} exited during startup."
  fi
}

wait_for_socket() {
  local port="$1"
  local name="$2"
  local logfile="$3"
  local i
  for i in {1..30}; do
    if port_in_use "$port"; then
      success "${name} is listening on TCP ${port}."
      return 0
    fi
    sleep 0.3
  done
  show_tail "$logfile"
  show_port_owner "$port"
  fail "${name} did not start listening on TCP ${port}."
}

wait_for_x_socket() {
  local sock="/tmp/.X11-unix/X${DISPLAY_NUM}"
  local logfile="$1"
  local i
  for i in {1..30}; do
    if [[ -S "$sock" ]]; then
      success "X server socket is ready: ${sock}"
      return 0
    fi
    sleep 0.3
  done
  show_tail "$logfile"
  fail "X server did not create ${sock}."
}

ensure_vnc_password() {
  vnc_auth_args=()

  if [[ -z "$VNC_PASSWORD" ]]; then
    warning "MANUAL_VNC_PASSWORD is empty; native VNC will start without a password."
    vnc_auth_args=(-nopw)
    return 0
  fi

  if [[ -z "$VNC_PASSWORD_FILE" ]]; then
    fail "VNC_PASSWORD_FILE is empty. Set MANUAL_VNC_PASSWORD_FILE near the top of this script."
  fi

  if [[ "$VNC_PASSWORD_RESET" == "1" && -f "$VNC_PASSWORD_FILE" ]]; then
    warning "Resetting x11vnc password file: ${VNC_PASSWORD_FILE}"
    rm -f "$VNC_PASSWORD_FILE"
  fi

  if [[ ! -f "$VNC_PASSWORD_FILE" ]]; then
    if [[ -z "$VNC_PASSWORD" ]]; then
      fail "VNC password file does not exist and VNC_PASSWORD is empty. Set MANUAL_VNC_PASSWORD near the top of this script."
    fi
    info "Creating x11vnc password file: ${VNC_PASSWORD_FILE}"
    install -d -m 700 "$(dirname "$VNC_PASSWORD_FILE")"
    x11vnc -storepasswd "$VNC_PASSWORD" "$VNC_PASSWORD_FILE" >/dev/null 2>&1
    chmod 600 "$VNC_PASSWORD_FILE"
    success "Created x11vnc password file."
  else
    success "Using existing x11vnc password file: ${VNC_PASSWORD_FILE}"
  fi

  vnc_auth_args=(-rfbauth "$VNC_PASSWORD_FILE")
}

cleanup() {
  local code=$?
  trap - EXIT INT TERM
  warning "Cleaning up child processes..."

  if [[ -n "${novnc_pid}" ]] && kill -0 "$novnc_pid" >/dev/null 2>&1; then
    warning "Stopping noVNC proxy PID=${novnc_pid}"
    kill -TERM "$novnc_pid" 2>/dev/null || true
  fi

  if [[ -n "${vnc_pid}" ]] && kill -0 "$vnc_pid" >/dev/null 2>&1; then
    warning "Stopping x11vnc PID=${vnc_pid}"
    kill -TERM "$vnc_pid" 2>/dev/null || true
  fi

  if [[ -n "${desktop_pid}" ]] && kill -0 "$desktop_pid" >/dev/null 2>&1; then
    warning "Stopping XFCE PID=${desktop_pid}"
    kill -TERM "$desktop_pid" 2>/dev/null || true
  fi

  if [[ -n "${x_pid}" ]] && kill -0 "$x_pid" >/dev/null 2>&1; then
    warning "Stopping X server PID=${x_pid}"
    kill -TERM "$x_pid" 2>/dev/null || true
  fi

  if [[ -n "${dbus_pid}" ]] && kill -0 "$dbus_pid" >/dev/null 2>&1; then
    warning "Stopping dbus-daemon PID=${dbus_pid}"
    kill -TERM "$dbus_pid" 2>/dev/null || true
  fi

  success "Cleanup complete."
  exit "$code"
}

trap cleanup EXIT INT TERM

if [[ "$EUID" -ne 0 ]]; then
  fail "Please run with sudo: sudo bash /usr/local/bin/start-vnc.sh <username>"
fi

if [[ -z "$TARGET_USER" ]]; then
  fail "Missing username. Example: sudo bash /usr/local/bin/start-vnc.sh unitree"
fi

if ! id "$TARGET_USER" >/dev/null 2>&1; then
  fail "User '${TARGET_USER}' does not exist."
fi

install -d -m 1777 "$LOG_DIR"

X_LOG="${LOG_DIR}/xorg-${DISPLAY_NUM}.log"
DESKTOP_LOG="${LOG_DIR}/xfce-${DISPLAY_NUM}.log"
VNC_LOG="${LOG_DIR}/x11vnc-${DISPLAY_NUM}.log"
NOVNC_LOG="${LOG_DIR}/novnc-${DISPLAY_NUM}.log"

: > "$X_LOG"
: > "$DESKTOP_LOG"
: > "$VNC_LOG"
: > "$NOVNC_LOG"
chmod 0666 "$X_LOG" "$DESKTOP_LOG" "$VNC_LOG" "$NOVNC_LOG"

info "Starting VNC stack for user '${TARGET_USER}'"
info "Ports: noVNC browser=${NOVNC_PORT}, native VNC=${VNC_PORT}, DISPLAY=${DISPLAY_VALUE}"
info "Manual config: NOVNC_DIR=${NOVNC_DIR}"
if [[ -z "$VNC_PASSWORD" ]]; then
  warning "Manual config: VNC password disabled because MANUAL_VNC_PASSWORD is empty."
else
  info "Manual config: VNC_PASSWORD_FILE=${VNC_PASSWORD_FILE}"
fi
info "Logs:"
info "  X server: ${X_LOG}"
info "  XFCE:     ${DESKTOP_LOG}"
info "  x11vnc:   ${VNC_LOG}"
info "  noVNC:    ${NOVNC_LOG}"

need_cmd X "Install xserver-xorg or check /usr/bin/X."
need_cmd dbus-launch "Install dbus-x11."
need_cmd startxfce4 "Install XFCE: sudo apt install xfce4 xfce4-session"
need_cmd x11vnc "Install x11vnc: sudo apt install x11vnc"
need_cmd websockify "Install websockify: sudo apt install websockify"
need_cmd ss "Install iproute2."

if [[ ! -f "$XORG_CONF" ]]; then
  fail "Missing Xorg config: ${XORG_CONF}"
fi

if [[ ! -d "$NOVNC_DIR" || ! -f "${NOVNC_DIR}/vnc.html" ]]; then
  fail "Missing noVNC web directory or vnc.html: ${NOVNC_DIR}"
fi

if [[ -d "${NOVNC_DIR}/utils/websockify" && ! -x "${NOVNC_DIR}/utils/websockify/run" ]]; then
  fail "Broken local websockify directory: ${NOVNC_DIR}/utils/websockify. Remove it or install a valid checkout. System websockify is available at $(command -v websockify)."
fi

if port_in_use "$NOVNC_PORT"; then
  show_port_owner "$NOVNC_PORT"
  fail "TCP ${NOVNC_PORT} is already in use. If this is an old noVNC instance, stop it first."
fi

if port_in_use "$VNC_PORT"; then
  show_port_owner "$VNC_PORT"
  fail "TCP ${VNC_PORT} is already in use. If this is an old x11vnc instance, stop it first."
fi

if [[ -S "/tmp/.X11-unix/X${DISPLAY_NUM}" ]] || [[ -e "/tmp/.X${DISPLAY_NUM}-lock" ]]; then
  warning "Display ${DISPLAY_VALUE} seems to already exist:"
  ls -l "/tmp/.X11-unix/X${DISPLAY_NUM}" "/tmp/.X${DISPLAY_NUM}-lock" 2>/dev/null || true
  fail "Display ${DISPLAY_VALUE} is already in use. Stop the old VNC stack or choose DISPLAY_NUM=2."
fi

ensure_vnc_password

info "Starting X server on ${DISPLAY_VALUE}..."
/usr/bin/X "$DISPLAY_VALUE" -config "$XORG_CONF" >"$X_LOG" 2>&1 &
x_pid=$!
wait_for_process "$x_pid" "X server" "$X_LOG"
wait_for_x_socket "$X_LOG"

info "Starting DBus session..."
dbus_env="$(dbus-launch --sh-syntax)"
eval "$dbus_env"
export DBUS_SESSION_BUS_ADDRESS
export DBUS_SESSION_BUS_PID
dbus_pid="${DBUS_SESSION_BUS_PID:-}"
if [[ -z "$dbus_pid" ]] || ! kill -0 "$dbus_pid" >/dev/null 2>&1; then
  fail "dbus-launch did not produce a running dbus-daemon."
fi
success "DBus session PID=${dbus_pid}"

info "Starting XFCE on ${DISPLAY_VALUE} as ${TARGET_USER}..."
# Keep this in the same sudo environment-assignment style as the old working
# script. Wrapping startxfce4 with env/DBus overrides can make XFCE settings
# services crash or disconnect on this platform.
sudo -u "$TARGET_USER" DISPLAY="$DISPLAY_VALUE" startxfce4 >"$DESKTOP_LOG" 2>&1 &
desktop_pid=$!
wait_for_process "$desktop_pid" "XFCE" "$DESKTOP_LOG"
success "XFCE started on ${DISPLAY_VALUE}."

info "Starting x11vnc on display ${DISPLAY_VALUE}, TCP ${VNC_PORT}..."
x11vnc -display "$DISPLAY_VALUE" -rfbport "$VNC_PORT" "${vnc_auth_args[@]}" -forever -shared -loop -nodpms >"$VNC_LOG" 2>&1 &
vnc_pid=$!
wait_for_process "$vnc_pid" "x11vnc" "$VNC_LOG"
wait_for_socket "$VNC_PORT" "x11vnc" "$VNC_LOG"

info "Starting noVNC on TCP ${NOVNC_PORT}, proxy target localhost:${VNC_PORT}..."
websockify --web "$NOVNC_DIR" "$NOVNC_PORT" "localhost:${VNC_PORT}" >"$NOVNC_LOG" 2>&1 &
novnc_pid=$!
wait_for_process "$novnc_pid" "noVNC/websockify" "$NOVNC_LOG"
wait_for_socket "$NOVNC_PORT" "noVNC/websockify" "$NOVNC_LOG"

mapfile -t host_ip_lines < <(ip -br -4 addr show 2>/dev/null | awk '$2 != "DOWN" {split($3, a, "/"); print $1" "a[1]}')

success "VNC stack started successfully."
success "Connection ports:"
success "  noVNC browser port : ${NOVNC_PORT}"
success "  Native VNC port    : ${VNC_PORT}"
success "  GUI DISPLAY        : ${DISPLAY_VALUE}"
if [[ -z "$VNC_PASSWORD" ]]; then
  success "  VNC password       : disabled"
else
  success "  VNC password file  : ${VNC_PASSWORD_FILE}"
fi
hint "Open one of these URLs from your browser:"
if ((${#host_ip_lines[@]})); then
  for entry in "${host_ip_lines[@]}"; do
    iface="${entry%% *}"
    ip="${entry#* }"
    hint "  ${iface}: http://${ip}:${NOVNC_PORT}/vnc.html"
  done
else
  warning "No active IPv4 address found. Try: http://<IP>:${NOVNC_PORT}/vnc.html"
fi
hint "For GUI apps in shell: export DISPLAY=${DISPLAY_VALUE}"
hint "Press Ctrl-C to stop this VNC stack."

while true; do
  if ! kill -0 "$x_pid" >/dev/null 2>&1; then
    show_tail "$X_LOG"
    fail "X server exited."
  fi
  if ! kill -0 "$vnc_pid" >/dev/null 2>&1; then
    show_tail "$VNC_LOG"
    fail "x11vnc exited."
  fi
  if ! kill -0 "$novnc_pid" >/dev/null 2>&1; then
    show_tail "$NOVNC_LOG"
    fail "noVNC/websockify exited."
  fi
  sleep 2
done
```
{% endspoiler %}

What the script does: sequentially launches the Xorg server, D-Bus session service, desktop session (XFCE/GNOME), `x11vnc` forwarding, and `noVNC` web proxy. It also automatically checks whether port `6080` is already in use—if it is, the stack is already running and will not be launched again.

For even faster access, add a shell alias in `~/.bashrc`:
```bash
# ~/.bashrc
alias start-vnc="sudo bash /usr/local/bin/start-vnc.sh $USER"

source ~/.bashrc
start-vnc  # Launch everything with one command
# Exit with Ctrl+C, or locate and kill the Xorg process
```

### Stopping a Running X Server
Run `ps aux | grep "Xorg :1"` to inspect active Xorg instances (assuming you started on `DISPLAY=:1`). Terminate the PID belonging to `/usr/lib/xorg/Xorg`—for example, `sudo kill -9 3557223`:

```bash
❯ ps aux | grep "Xorg :1"
root     3557222  0.2  0.0  15008  4844 pts/5    S+   21:40   0:00 sudo Xorg :1
root     3557223 20.2  0.0 26109244 219564 tty2  Ssl+ 21:40   0:00 /usr/lib/xorg/Xorg :1  # Note: kill this /usr/lib/xorg/Xorg PID
```

# GUI Visualization Setup on NVIDIA Jetson

You only need to install `x11vnc` and `noVNC`. For detailed usage, see [LAN Screen Sharing](./#lan-screen-sharing) above; here is the direct setup:

### Installing Dependencies
```bash
sudo apt install x11vnc xfce4 websockify
# Create a directory for noVNC
mkdir ~/Programs
cd ~/Programs
git clone https://github.com/novnc/noVNC.git
```

### Adding the Xorg Configuration File
The key difference from a standard desktop NVIDIA GPU is the Xorg configuration file. Create `/etc/X11/xorg-nvidia-dummy-monitor.conf` with the contents below (as mentioned earlier, download [edid.bin](/file/linux_screen_sharing/edid.bin) and place it at `/etc/X11/edid.bin`):
```bash
Section "Module"
    Disable     "dri"
    SubSection  "extmod"
        Option  "omit xfree86-dga"
    EndSubSection
EndSection

Section "Device"
    Identifier  "Tegra0"
    Driver      "nvidia"
    Option      "AllowEmptyInitialConfiguration" "true"
    Option      "ConnectedMonitor" "DFP-0"
    Option      "CustomEDID" "DFP-0:/etc/X11/edid.bin"
EndSection

Section "Monitor"
    Identifier     "Monitor0"
    VendorName     "Generic"
    ModelName      "Virtual Monitor"
    HorizSync       28.0 - 72.0
    VertRefresh     50.0 - 75.0
    Option         "DPMS"
EndSection

Section "Screen"
    Identifier     "Screen0"
    Device         "Tegra0"
    Monitor        "Monitor0"
    DefaultDepth    24
    SubSection "Display"
        Depth       24
        Modes      "1920x1080"
        Virtual     1920 1080
    EndSubSection
EndSection

Section "ServerLayout"
    Identifier     "Layout0"
    Screen         "Screen0"
EndSection
```

### Creating the One-Click Startup Script
Finally, launch the stack using the [One-Click Startup Script](./#one-click-startup-script) described above.

Note: A physical monitor and `x11vnc` on the virtual display cannot run simultaneously, so log out of the local session or unplug the physical monitor before starting `x11vnc`.
