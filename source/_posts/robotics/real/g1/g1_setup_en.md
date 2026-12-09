---
title: Unitree G1-EDU 29-DoF Setup
hide: true
lang: en
math: true
abbrlink: 30512-en
date: 2025-10-31 03:46:22
index_img:
banner_img:
category:
 - Robotics
 - Real
tags:
---

## Network Configuration
According to the electrical interface documentation in [Unitree - G1_developer](https://support.unitree.com/home/zh/G1_developer), Type-C port #9 provides display output for the Jetson Orin NX. Connect a monitor, keyboard, and mouse via a USB-C dock and power on the robot to open the NX desktop, then connect to Wi-Fi. Next, try pinging the device from another computer on the same LAN. If the ping fails, it is usually because the wired interface takes priority by default and the router's subnet matches the internal subnet between the high-level and low-level computers (both `192.168.123.*`), preventing external hosts from reaching the NX. Changing the router's Wi-Fi subnet to `123.*` is not recommended, as it causes subnet conflicts between the upper and lower network interfaces—especially when multiple Unitree robots are present, where the high-level computer may fail to connect to the low-level controller.

{% spoiler Configure route metric priority %}
Modify the route metric priority on the Jetson NX:
```bash
ip a  # Find the wireless interface (wlan0)
ip route  # The number after wlan0 metric is its priority; set it lower than eth0
sudo nmcli device  # Check the Wi-Fi SSID connected to wlan0
sudo nmcli connection modify "wifi名称" ipv4.route-metric 10  # Replace "wifi名称" with your SSID and set a lower metric
sudo nmcli connection up "wifi名称"  # Restart the Wi-Fi connection
ip route  # Confirm that wlan0 metric is now 10
```
Try pinging the device again from another computer on the LAN—it should now succeed. With this method, you only need to run the CLI configuration once whenever you switch to a new Wi-Fi network.
{% endspoiler %}

Once the NX is connected to Wi-Fi, check the IP address of `wlan0` with `ifconfig`, then SSH into the NX from your host machine using `ssh unitree@<IP>` (password: `123`). After connecting, we will complete the following setup and verification steps:
1. Set up a graphical desktop environment
2. Benchmark the D435i camera and GPU speed with YOLO object detection
3. Verify that the Mid-360 LiDAR works properly

## Setting Up a GUI
> Reference: [Hardware-Accelerated Screen Sharing on Headless Linux - Nvidia Jetson GUI Setup](/posts/47970-en/)
To view the NX desktop in a web browser even when running untethered without a physical monitor, install the required dependencies:
```bash
sudo apt install x11vnc  # VNC forwarding server for X11
mkdir ~/Programs
cd ~/Programs
git clone https://github.com/novnc/noVNC.git  # Web-based VNC client
```
Create the configuration file `/etc/X11/xorg-nvidia-dummy-monitor.conf`:

{% spoiler xorg-nvidia-dummy-monitor.conf configuration file %}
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
{% endspoiler %}

Download [edid.bin](/file/linux_screen_sharing/edid.bin) and place it at `/etc/X11/edid.bin`.

Create the [one-click startup script](/posts/47970-en/) at `/usr/local/bin/start-gnome-vnc.sh`:
{% spoiler start-gnome-vnc.sh script %}
```bash
#!/bin/bash

# 使用方法, 第一个参数为当前的用户名, 用于启动gnome会话
# sudo bash /usr/local/bin/start-gnome-vnc.sh $USER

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
# sudo -u $1 DISPLAY=:1 startxfce4 &  # 或者启动xfce4
sudo -u $1 DISPLAY=:1 gnome-session &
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
**Update line 39 with your noVNC installation path; if you have not set an x11vnc password, comment out line 33 and uncomment line 35.**

Add a shortcut alias in `~/.bashrc`:
```bash
alias start-gnome-vnc="sudo bash /usr/local/bin/start-gnome-vnc.sh $USER"
```
You can now start the session from the terminal with `start-gnome-vnc`, then open `<IP>:6080/vnc.html` in a browser to access the desktop GUI.

## Perception Testing
### Camera
Plug the Type-C cable from the back of the G1's head into port #9 (see [Unitree - G1_developer Electrical Interfaces](https://support.unitree.com/home/zh/G1_developer)), and run `realsense-viewer` in the terminal to open the viewer. Note that port #9 is USB 2.0 while port #6 is USB 3.2; however, port #6 throws errors when running the Python script below for reasons not yet clear.

### YOLO Object Detection
> Reference: [Jetson AGX Orin - Detecting ROS Camera Topics with YOLOv11](/posts/25605-en/)

We recommend installing [miniforge](https://github.com/conda-forge/miniforge/releases) (download and install the `Linux-aarch64` release) and creating a conda environment:
```bash
mamba create -n torch python=3.8
mamba activate torch
```

Install PyTorch by downloading [JetPack 5 PyTorch v2.1.0](https://developer.download.nvidia.cn/compute/redist/jp/v512/pytorch/torch-2.1.0a0+41361538.nv23.06-cp38-cp38-linux_aarch64.whl) from [PyTorch for Jetson](https://forums.developer.nvidia.com/t/pytorch-for-jetson/72048):
```bash
pip install torch-2.1.0a0+41361538.nv23.06-cp38-cp38-linux_aarch64.whl
```

Build and install torchvision from source:
```bash
sudo apt-get install libjpeg-dev zlib1g-dev libpython3-dev libopenblas-dev libavcodec-dev libavformat-dev libswscale-dev
git clone --branch v0.16.1 --depth 1 https://github.com/pytorch/vision torchvision
cd torchvision
export BUILD_VERSION=0.16.1  # where 0.16.1 is the torchvision version  
python setup.py install
cd ../  # attempting to load torchvision from build dir will result in import error
pip install numpy pillow opencv-python
```

Verify the installation:
```bash
python -c "import torch; import torchvision; print(torch.__version__, torchvision.__version__); print(torch.cuda.is_available());"
```

Install the YOLO package with `pip install ultralytics`, then run the script below to check real-time inference speed:
{% spoiler yolo_demo.py %}
```python
import cv2
import pyrealsense2 as rs
import numpy as np
import time
from ultralytics import YOLO

def main():
    # --- 1. 初始化 YOLO 模型 ---
    # 加载 YOLOv11 Medium 模型
    # 当您第一次运行它时，它会自动下载 'yolov11m.pt'
    print("正在加载 YOLOv11m 模型...")
    try:
        model = YOLO('yolo11m.pt').to('cuda')
    except Exception as e:
        print(f"加载模型失败: {e}")
        print("请确保您已连接互联网以下载模型，或 'yolo11m.pt' 文件已存在。")
        return

    # --- 2. 初始化 Intel RealSense ---
    pipeline = rs.pipeline()
    config = rs.config()

    # 配置流：
    # 警告：同时运行 1080p RGB 和 720p Depth 对 USB 带宽要求很高
    # 请确保您使用的是 USB 3.0+ 端口和高质量的数据线
    try:
        # RGB 流
        # config.enable_stream(rs.stream.color, 1920, 1080, rs.format.bgr8, 15)
        config.enable_stream(rs.stream.color, 1280, 720, rs.format.bgr8, 15)
        # 深度流
        config.enable_stream(rs.stream.depth, 640, 480, rs.format.z16, 15)
    except RuntimeError as e:
        print(f"配置 RealSense 流失败: {e}")
        print("请检查相机是否连接，或尝试降低分辨率（例如RGB 1280x720）。")
        return

    # --- 3. 启动相机并创建对齐对象 ---
    print("正在启动 RealSense 管道...")
    profile = pipeline.start(config)

    # 创建一个 'align' 对象
    # rs.align 允许我们将深度帧对齐到 'color' 帧的视角
    align_to = rs.stream.color
    align = rs.align(align_to)

    # --- 4. 初始化速度计算变量 ---
    fps_list = [] # 用于存储最近的N次FPS
    rolling_window_size = 30 # 使用最近30帧的数据来计算平均FPS

    print("相机已启动。按 'q' 键退出。")

    try:
        while True:
            # 等待一组成帧：color 和 depth
            frames = pipeline.wait_for_frames()

            # 对齐深度帧到彩色帧
            aligned_frames = align.process(frames)
            
            color_frame = aligned_frames.get_color_frame()
            depth_frame = aligned_frames.get_depth_frame()

            if not color_frame or not depth_frame:
                continue

            # --- 5. 转换图像数据为 NumPy 数组 ---
            # RGB 图像 (1920, 1080, 3)
            color_image = np.asanyarray(color_frame.get_data())
            
            # 深度图像 (16-bit, 1920, 1080)
            # 注意：对齐后，深度图的分辨率会匹配彩色图的分辨率
            depth_image = np.asanyarray(depth_frame.get_data())

            # --- 6. YOLO 推理并计时 ---
            start_time = time.perf_counter()
            
            # 运行 YOLOv11 推理
            # verbose=False 会禁止在控制台打印每次识别的详细信息
            results = model(color_image, stream=False, verbose=False) 
            
            end_time = time.perf_counter()
            
            # 计算单帧 FPS
            fps = 1 / (end_time - start_time)
            
            # 更新 FPS 列表（滚动窗口）
            fps_list.append(fps)
            if len(fps_list) > rolling_window_size:
                fps_list.pop(0)
            
            # 计算平均 FPS
            avg_fps = np.mean(fps_list)
            
            # 打印平均速度
            # 使用 \r 和 end="" 确保只在同一行上更新，避免刷屏
            print(f"\r[YOLO 平均识别速度: {avg_fps:.2f} FPS]", end="")

            # --- 7. 可视化 YOLO 结果 ---
            # 'results[0].plot()' 会返回一个绘制了检测框的 BGR 图像 (NumPy 数组)
            annotated_frame = results[0].plot()

            # 在图像上绘制平均 FPS
            cv2.putText(annotated_frame, f"Avg FPS: {avg_fps:.2f}", 
                        (10, 40), cv2.FONT_HERSHEY_SIMPLEX, 1.5, (0, 255, 0), 3)

            # --- 8. 可视化深度图 ---
            # 将 16-bit 深度图 (单位: 毫米) 转换为 8-bit (0-255) 以便显示
            # 0.03 是一个常用的缩放因子，假设我们关心 8 米（8000mm）左右的距离
            # 8000 * 0.03 = 240
            depth_image_8bit = cv2.convertScaleAbs(depth_image, alpha=0.03)
            
            # 将 8-bit 灰度图转换为彩色图 (Jet colormap) 以便观察
            depth_colormap = cv2.applyColorMap(depth_image_8bit, cv2.COLORMAP_JET)
            
            # 由于对齐，深度图中没有数据的地方（黑色）也会被着色
            # 我们可以加一个掩码让无数据的地方保持黑色
            black_mask = (depth_image == 0)
            depth_colormap[black_mask] = 0

            # --- 9. 显示图像 ---
            # 注意：1920x1080 图像在标准显示器上可能太大
            # 我们可以缩小它以便显示
            display_rgb = cv2.resize(annotated_frame, (960, 540))
            display_depth = cv2.resize(depth_colormap, (960, 540))

            cv2.imshow("YOLOv11 (RGB)", display_rgb)
            cv2.imshow("Depth", display_depth)

            # --- 10. 退出循环 ---
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

    finally:
        # 停止数据流
        print("\n正在关闭 RealSense 管道...")
        pipeline.stop()
        cv2.destroyAllWindows()
        print(f"程序结束。YOLOv11 的最终平均识别速度为: {np.mean(fps_list):.2f} FPS")

if __name__ == "__main__":
    main()

```
{% endspoiler %}
![g1 yolo11m demo](/figures/robotics/real/g1/g1_setup/g1_yolo11_demo.png)

### Testing the Mid-360 LiDAR
When opening a terminal, a ROS version selection prompt appears by default. Enter `1` and press Enter to select ROS 2 Foxy, then run `rviz2` to launch the visualization interface. Click the `Add` button in the bottom-left corner, switch to the `By topic` tab in the dialog, select `/utlidar/cloud_livox_mid360`, and click `OK`. Finally, set `Fixed Frame` in the top-left panel to `livox_frame` to view the LiDAR point cloud.
![g1 mid360 demo](/figures/robotics/real/g1/g1_setup/g1_mid-360_demo.png)

## Motion Control Development
...
