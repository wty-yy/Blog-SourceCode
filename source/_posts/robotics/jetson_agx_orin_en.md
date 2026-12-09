---
title: Jetson AGX Orin Setup Guide
hide: true
lang: en
math: true
abbrlink: 25605-en
date: 2024-12-29 14:47:35
index_img:
banner_img:
category:
 - Robotics
tags:
---

> 2026.6.4: Tested RealSense installation on Jetson Orin NX — the SDK version must be pinned to 2.55.1.

This post documents the setup process for the NVIDIA Jetson AGX Orin onboard computer:
1. Flashing a newer JetPack release using the SDK Manager Docker image (JetPack 5.x recognizes devices with an IMU out of the box, whereas 6.x requires the UVC backend and cannot natively recognize IMU-equipped devices).

## Flashing with SDK Manager
> Reference: [Yan Jingang's Blog - NVIDIA Jetson AGX Orin System Flashing](https://blog.yanjingang.com/?p=9092)

You will need a 12V DC power cable to power the AGX Orin, along with another host computer with Docker installed for flashing. Connect the cables as shown below:
|Connect to the host PC first (white cable)|Then connect power|
|-|-|
|![img1](/figures/robotics/jetson_agx_orin/AGX_flash_real1.jpg)|![img1](/figures/robotics/jetson_agx_orin/AGX_flash_real2.jpg)|
|If the display boots into the desktop, the board did not enter recovery mode. Shut it down, unplug the DC power cable, hold down the **middle button**, and plug the power cable back in. Release the button once you confirm the screen stays off. Run `lsusb` on the host PC — seeing `NVIDIA Corp. APX` confirms the board has entered Force Recovery Mode.|If you do not have a 12V DC power cable, you can also power the board using a USB Type-C power cable plugged into the Type-C port directly above the DC jack.|

### GUI Installation
Go to the [SDK Manager download page](https://developer.nvidia.com/sdk-manager), click `.deb Ubuntu` to download it, and install it on your host machine. After installation, run `sdkmanager` in a terminal to open the GUI (if it fails to launch, try `sdkmanager --no-sandbox`).
|STEP01|STEP02|STEP03|
|-|-|-|
|![img1](/figures/robotics/jetson_agx_orin/AGX_GUI_flash1.png)|![img2](/figures/robotics/jetson_agx_orin/AGX_GUI_flash2.png)|![img3](/figures/robotics/jetson_agx_orin/AGX_GUI_flash3.png)|
|Connect the AGX and select the target JetPack version|Select the components to install|Set the username and password to start flashing|

### Docker CLI Installation (Recommended)

> Because my host machine runs Ubuntu 24.04, it cannot natively install JetPack 6.2.1 or 5.1.4, so the Docker image must be used instead (6.2.1 is the latest version supported on NVIDIA AGX/Nano; 7.x is no longer supported).

Go to the [SDK Manager download page](https://developer.nvidia.com/sdk-manager) and download the Docker image: Ubuntu 18.04 (or 20.04) can install JetPack 5.x, while Ubuntu 22.04 can install JetPack 6.2.1. Once downloaded, load the image and retag it as `sdkmanager`:
```bash
docker load -i sdkmanager-[version]-Ubuntu_18.04_docker.tar.gz
docker tag sdkmanager:[version]-Ubuntu_18.04 sdkmanager:latest
```

Following the [SDK Manager - Docker Images](https://docs.nvidia.com/sdk-manager/docker-containers/index.html) guide, run the command below to install JetPack `5.1.4`. If you are using a different Jetson model, replace `--target JETSON_AGX_ORIN_TARGETS` with the matching target (see [SDK Manager - target-device](https://docs.nvidia.com/sdk-manager/system-requirements/index.html#target-device) for all supported targets, and [Jetson Linux Archive](https://developer.nvidia.com/embedded/jetson-linux-archive) for compatible release versions per Jetson board):
```bash
docker run -it --privileged \
    -v /dev/bus/usb:/dev/bus/usb/ -v /dev:/dev -v /media/$USER:/media/nvidia:slave \
    -v ~/nvidia/sdkmanager_data:/home/nvidia/Downloads/nvidia \
    --name JetPack_AGX_Orin_Devkit --network host \
    sdkmanager --cli --action install --login-type devzone \
    --product Jetson --target-os Linux --version 5.1.4 \
    --target JETSON_AGX_ORIN_TARGETS --flash --license accept \
    --stay-logged-in true --collect-usage-data enable --exit-on-finish
```
> Compared with the official command, `-v ~/nvidia/sdkmanager_data:/home/nvidia/Downloads/nvidia` is added to mount the download directory onto the host so files do not have to be downloaded again.

This phase consists of two main steps: downloading components and flashing the Ubuntu OS.
|Components download automatically; choose to start flashing|Set the username and password; keep other defaults|Flashing the OS; wait for completion|
|-|-|-|
|![img1](/figures/robotics/jetson_agx_orin/AGX_flash1.png)|![img2](/figures/robotics/jetson_agx_orin/AGX_flash2.png)|![img3](/figures/robotics/jetson_agx_orin/AGX_flash3.png)|

Once OS flashing finishes, the display will turn on. Log in to Ubuntu with your username and password, connect the Jetson to the same LAN as the host PC (a mobile hotspot also works), and proceed to the second stage of installation.
|Select Install, choose Ethernet cable and IPv4, then enter the AGX IP|Stage 2 installs automatically (CUDA, containers, etc.)|Installation complete!|
|-|-|-|
|![img4](/figures/robotics/jetson_agx_orin/AGX_flash4.png)|![img5](/figures/robotics/jetson_agx_orin/AGX_flash5.png)|![img6](/figures/robotics/jetson_agx_orin/AGX_flash6.png)|

{% spoiler "Saving the Container as an Image (Not Recommended — 78.1 GB Image Size)" %}
After installation finishes, you can commit the container with its downloaded files as a Docker image:
```bash
docker commit JetPack_AGX_Orin_Devkit  jetpack_agx_orin_devkit:5.1.4_flash
```
The next time you need to flash, simply launch that saved image:
```bash
docker run -it --rm --privileged -v /dev/bus/usb:/dev/bus/usb/ jetpack_agx_orin_devkit:5.1.4_flash
```
{% endspoiler %}

## Initial Setup
1. If you have added an SSD, mount it manually — see [Common Commands & Functions - Linux - Formatting and Mounting Drives](/posts/64648-en/).
2. Configure Docker:
    - Update user permissions — see [Docker Installation & Common Commands - Installing Docker](/posts/51856-en/).
    - If you installed an SSD, it is strongly recommended to move Docker's storage directory onto the SSD since the onboard system storage is only 64 GB — see [Docker Installation & Common Commands - Moving Docker Storage](/posts/51856-en/).
    - Configure a proxy — see [Docker Installation & Common Commands - Proxy Acceleration](/posts/51856-en/).
3. Install the Fcitx5 Chinese input method and adjust its appearance/font size on Ubuntu 22.04+ — see [Configuring Ubuntu from Scratch - Installing Chinese Input Method](/posts/46722-en/).
4. Set up a Clash desktop shortcut and autostart — see [Configuring Ubuntu from Scratch - Clash Installation, Shortcut, and Autostart](/posts/46722-en/).
5. Network configuration: if the AGX needs a direct Ethernet connection to another host, configure a static IP — see [Leju Kuavo Robot Host Computer Static Network Configuration](/posts/1797-en/).
6. Web-based VNC GUI — see [Hardware-Accelerated Headless Screen Sharing on Linux - NVIDIA Jetson GUI Setup](/posts/47970-en/).
7. Install `jtop` to monitor GPU utilization:
    ```bash
    sudo apt install python3-pip
    sudo pip3 install -U jetson-stats
    jtop  # Similar to nvitop
    ```
    Under the sixth tab (`CTRL`) at the bottom of `jtop`, you can adjust the power mode — setting it to maximum power (`MAXN`) is recommended.

If `sudo apt update` reports an invalid Docker repository error, simply remove the repository file with `sudo rm /etc/apt/sources.list.d/docker.list` and re-run the update (since you will not need to upgrade Docker separately, removing this repository has no downside).

### Verifying CUDA Availability in Docker Containers

#### jetson-containers
[GitHub - jetson-containers](https://github.com/dusty-nv/jetson-containers) provides a wide collection of Dockerfiles along with preconfigured build commands that work out of the box by following the documentation. Their L4T tag naming convention is:
- `r32`: requires at least `JetPack 4.*`
- `r35`: requires at least `JetPack 5.*`
- `r36`: requires at least `JetPack 6.*`

Here is a recommended prebuilt image from the repository:
- Ubuntu 22.04, CUDA 12.2, TensorRT, onnxruntime: `docker pull dustynv/onnxruntime:r36.2.0`

Building on top of that image and following [PyTorch for Jetson](https://forums.developer.nvidia.com/t/pytorch-for-jetson/72048), I installed `PyTorch 2.3` and `torchvision 0.18` from pip wheels:
- `docker pull wtyyy/jetson:cuda12.2-torch-torchvision-onnxruntime-ubuntu22.04`
Launch command:
```bash
docker run -it \
    --name cuda \
    --runtime=nvidia \
    --net=host \
    wtyyy/jetson:cuda12.2-torch-torchvision-onnxruntime-ubuntu22.04 bash
```
Run the test scripts to verify everything works:
```bash
cd ~/Coding/tests
python3 test_onnx.py
python3 test_onnx2.py
python3 test_torch.py
python3 test_torchvision.py
```

#### Runtime Driver Container Only
Run `nvidia-smi` in the terminal to check the maximum supported CUDA version. For example, on JetPack 6.2.1 the available CUDA version is 12.6. Search for `l4t` on the [NVIDIA NGC Container Registry (nvcr.io)](https://catalog.ngc.nvidia.com/containers?filters=&orderBy=weightPopularDESC&query=&page=&pageSize=) to find [`NVIDIA L4T CUDA`](https://catalog.ngc.nvidia.com/orgs/nvidia/containers/l4t-cuda), then open the **Tags** tab to pick the matching tag (e.g., `12.6.11-runtime`). Pull and start the container:
```bash
docker pull nvcr.io/nvidia/l4t-cuda:12.6.11-runtime
docker run --name cuda --runtime=nvidia -it nvcr.io/nvidia/l4t-cuda:12.6.11-runtime
# Inside the container, verify that the GPU is detected (output as shown below means success)
nvidia-smi
```
![Container CUDA test](/figures/robotics/jetson_agx_orin/AGX_docker_container_test.png)

#### Installing PyTorch, CUDA, and cuDNN
Per [NVIDIA - PyTorch for Jetson Platform](https://docs.nvidia.com/deeplearning/frameworks/install-pytorch-jetson-platform-release-notes/pytorch-jetson-rel.html), the `igpu` tags under [nvcr.io - PyTorch](https://catalog.ngc.nvidia.com/orgs/nvidia/containers/pytorch) are built specifically for Jetson devices — simply pull the tag matching your JetPack version.

## RealSense SDK & ROS Installation
### JetPack 5.x
Follow the official installation guide directly: [`4. Install with Debian Packages`](https://github.com/IntelRealSense/librealsense/blob/master/doc/installation_jetson.md#4-install-with-debian-packages).
Once installed, run `realsense-viewer` and plug in the camera to view the live streams (the IMU is recognized as well).
### JetPack 6.x (Universal Method)
> Because this approach does not depend on rebuilding the Linux kernel, it works on virtually any Linux device and is the recommended installation method.

According to an official RealSense support response ([thread](https://support.intelrealsense.com/hc/en-us/community/posts/31576776977427-cannot-connect-D455-on-jetson-agx-orin)), IMU-equipped RealSense cameras expose HID interfaces that require a MIPI driver. Installing [realsense_mipi_platform_driver](https://github.com/IntelRealSense/realsense_mipi_platform_driver) is notoriously difficult and virtually undocumented, making it nearly impossible to get working.

Further down the thread, there is a [much cleaner workaround](https://support.intelrealsense.com/hc/en-us/community/posts/31576776977427/comments/31683171974419): build `librealsense` with the UVC backend based on [libuvc_installation.md](https://github.com/IntelRealSense/librealsense/blob/master/doc/libuvc_installation.md), which resolves the issue in just a few commands:

```bash
wget https://github.com/IntelRealSense/librealsense/raw/master/scripts/libuvc_installation.sh
chmod +x ./libuvc_installation.sh

# Before running the installer, use all CPU cores for faster compilation
vim libuvc_installation.sh
# Find make -j2 near the third-to-last line and change it to:
make -j$(nproc)
# Recommended: also install pyrealsense2 (for the system default Python; if using Conda, install via pip install pyrealsense2 instead)
# Find sudo apt-get install git cmake libssl-dev freeglut3-dev libusb-1.0-0-dev pkg-config libgtk-3-dev unzip -y and change it to:
sudo apt-get install git cmake libssl-dev freeglut3-dev libusb-1.0-0-dev pkg-config libgtk-3-dev unzip python3-dev python3-pip libudev-dev -y
# Find cmake ../ -DFORCE_LIBUVC=true -DCMAKE_BUILD_TYPE=release and change it to:
# Here /usr/bin/python3 is the default system Python 3 path, and RSUSB_BACKEND is more stable than libuvc
cmake ../ -DFORCE_RSUSB_BACKEND=ON -DCMAKE_BUILD_TYPE=release -DBUILD_PYTHON_BINDINGS:BOOL=true -DPYTHON_EXECUTABLE=/usr/bin/python3
# Save and exit
# Start installation
./libuvc_installation.sh
```

In testing on both Jetson Orin NX and x86 hosts, the `libuvc` backend threw errors whenever the Motion Module was enabled, whereas switching to the `rsusb` backend worked reliably. Therefore, the CMake flag was updated to `-DFORCE_RSUSB_BACKEND=ON`.

{% spoiler "Modified libuvc_installation.sh" %}
```bash
#!/bin/bash -xe

#Locally suppress stderr to avoid raising not relevant messages
exec 3>&2
exec 2> /dev/null
con_dev=$(ls /dev/video* | wc -l)
exec 2>&3

if [ $con_dev -ne 0 ];
then
	echo -e "\e[32m"
	read -p "Remove all RealSense cameras attached. Hit any key when ready"
	echo -e "\e[0m"
fi

lsb_release -a
echo "Kernel version $(uname -r)"
sudo apt-get update
cd ~/
sudo rm -rf ./librealsense_build
mkdir librealsense_build && cd librealsense_build

if [ $(sudo swapon --show | wc -l) -eq 0 ];
then
	echo "No swapon - setting up 1Gb swap file"
	sudo fallocate -l 2G /swapfile
	sudo chmod 600 /swapfile
	sudo mkswap /swapfile
	sudo swapon /swapfile
	sudo swapon --show
fi

echo Installing Librealsense-required dev packages
sudo apt-get install git cmake libssl-dev freeglut3-dev libusb-1.0-0-dev pkg-config libgtk-3-dev unzip python3-dev python3-pip libudev-dev -y
rm -f ./master.zip

wget https://github.com/realsenseai/librealsense/archive/master.zip
unzip ./master.zip -d .
cd ./librealsense-master

echo Install udev-rules
sudo cp config/99-realsense-libusb.rules /etc/udev/rules.d/ 
sudo cp config/99-realsense-d4xx-mipi-dfu.rules /etc/udev/rules.d/
sudo udevadm control --reload-rules && sudo udevadm trigger 
mkdir build && cd build
cmake ../ -DFORCE_RSUSB_BACKEND=ON -DCMAKE_BUILD_TYPE=release -DBUILD_PYTHON_BINDINGS:BOOL=true -DPYTHON_EXECUTABLE=/usr/bin/python3
make -j$(nproc)
sudo make install
echo -e "\e[92m\n\e[1mLibrealsense script completed.\n\e[0m"

```
{% endspoiler %}

**Reading the D435i IMU:** If `realsense-viewer` still fails with errors whenever you enable the IMU stream, downgrade the camera firmware to the lowest version supported by your camera model (see [this comment in "D455 Errors when activating imu stream in rs-viewer"](https://github.com/IntelRealSense/librealsense/issues/13130#issuecomment-2225099648)). The steps are straightforward: find the minimum supported firmware for your model on [Firmware releases D400](https://dev.realsenseai.com/docs/firmware-releases-d400) — for my D435i, that is [Version-5_12_7_100](https://dev.realsenseai.com/wp-content/uploads/2020/08/D400_Series_Production_FW_5_12_7_100.zip?_ga=2.41355745.2140590151.1735553428-1109731474.1735553428) — download and extract the `*.bin` file, and flash it with the [Firmware Update Tool](https://dev.realsenseai.com/docs/firmware-update-tool) (installed automatically alongside `librealsense`):
```bash
rs-fw-update  # Check the firmware version of the connected camera
rs-fw-update -f Signed_Image_UVC_5_12_7_100.bin  # Flash the firmware
```
After flashing completes, run `realsense-viewer` and plug in the camera to view the streams 🥰 (the IMU works too!).
![realsense-viewer displaying the D435i connected via the UVC backend on JetPack 6.1](/figures/robotics/jetson_agx_orin/AGX_JetPack6.1_UVC_D435i_realsense-viewer.png)

### Launching the RealSense Camera Node in ROS 2
I installed ROS 2 Humble by following the official [Ubuntu-Install-Debs](https://docs.ros.org/en/humble/Installation/Ubuntu-Install-Debs.html) guide.

After installing ROS 2, per [this comment in "No RealSense devices were found!"](https://github.com/IntelRealSense/realsense-ros/issues/3075#issuecomment-2082810453), `realsense-ros` must be compiled from source for the camera to be detected. Follow **Step 3, Option 2** in the official [realsense-ros Ubuntu installation guide](https://github.com/IntelRealSense/realsense-ros?tab=readme-ov-file#installation-on-ubuntu).
> Install colcon: `sudo apt install python3-colcon-common-extensions`
> If `sudo rosdep init` throws a timeout error, see [CSDN - Fixing "rosdep update — The read operation timed out"](https://blog.csdn.net/wohu1104/article/details/126337787) (prepend a proxy URL to every `raw.githubusercontent.com` reference).

Once everything is installed, stop sourcing `/opt/ros/humble/setup.sh` directly — instead, run `source /home/${USER}/ros2_ws/install/setup.sh` to load your ROS 2 environment.
> As discussed on [Reddit - If I use ros2 built from source, can I use "sudo apt install ros-distro-package" to install packages??](https://www.reddit.com/r/ROS/comments/mp6fe8/if_i_use_ros2_built_from_source_can_i_use_sudo/), ROS 2 does not install custom source-built packages into the root `/opt/ros` tree; sourcing `ros2_ws/install/setup.sh` initializes both the base ROS 2 environment and your custom packages.

Open three terminals and run the following commands respectively:
```bash
ros2 run realsense2_camera realsense2_camera_node  # Launch the camera node
rviz2  # Launch rviz2 to inspect the camera feed and depth cloud
ros2 topic echo /camera/camera/accel/sample  # Inspect IMU acceleration messages
```
In `rviz2`, add the display panels shown on the left below (click **Add**) and select the corresponding topics to view the output 🥳:

![Viewing ROS 2 D435i camera topics in rviz2](/figures/robotics/jetson_agx_orin/AGX_D435i_ROS2_view.png)

## Running YOLOv11 Object Detection on the ROS Camera Node
### Installing PyTorch in a Virtual Environment
For installing PyTorch, refer to the [PyTorch for Jetson](https://forums.developer.nvidia.com/t/pytorch-for-jetson/72048) thread, which provides prebuilt `torch` wheels along with installation instructions for `torchvision`. For JetPack 4 and 5, this thread is the primary place to find compatible PyTorch wheels.

You can use Python's `virtualenv` to create an isolated environment (similar to Conda, but more lightweight). The advantage is that PyTorch dependencies such as `numpy` will not conflict with the system ROS packages, while still allowing access to system-installed ROS packages because the environment inherits from the system Python (alternatively, you can install the same Python version and the required ROS Python packages to connect to ROS).
> Note: Do not move the virtual environment directory after creation, as `pip` binds scripts to the original creation path.

```bash
sudo apt install virtualenv
# Navigate to where you want to store environments, e.g., mkdir ~/envs && cd ~/envs
virtualenv torch_env  # Environment name: torch_env
source torch_env/bin/activate  # Activate the environment (similar to conda activate <env_name>)
```

Install the prebuilt `torch-2.5.0` and `torchvision-0.20.0` wheels directly (`torch-2.6.0` may be incompatible with this version of `torchvision`, though you can try it if needed):
```bash
wget http://jetson.webredirect.org/jp6/cu126/+f/5cf/9ed17e35cb752/torch-2.5.0-cp310-cp310-linux_aarch64.whl#sha256=5cf9ed17e35cb7523812aeda9e7d6353c437048c5a6df1dc6617650333049092
pip install torch-2.5.0-cp310-cp310-linux_aarch64.whl
wget http://jetson.webredirect.org/jp6/cu126/+f/5f9/67f920de3953f/torchvision-0.20.0-cp310-cp310-linux_aarch64.whl#sha256=5f967f920de3953f2a39d95154b1feffd5ccc06b4589e51540dc070021a9adb9
pip install torchvision-0.20.0-cp310-cp310-linux_aarch64.whl
```
> Wheels for other JetPack 6 releases can be found at [devpi - jetson-ai-lab](https://pypi.jetson-ai-lab.io).

After installation, run `python -c "import torch; import torchvision; print(torch.__version__, torchvision.__version__); print(torch.cuda.is_available());"` to check for errors. Seeing the following output:
```
2.5.0 0.20.0
True
```
confirms that the installation succeeded. Since we also need YOLOv11 for detection, install `ultralytics`:
```bash
pip install ultralytics
```

### Writing a Camera Node Launch File
To control the camera capture resolution, we can write a custom ROS 2 package launch file that starts the node together with our configuration file. Create the package under `~/ros2_ws/src`:
```bash
cd ~/ros2_ws/src
ros2 pkg create my_rs_launch
cd my_rs_launch
mkdir config && cd config
vim rs_camera.yaml  # Paste the contents below
cd ..
mkdir launch && cd launch
vim rs_launch.py  # Paste the contents below
```
{% spoiler "Contents of rs_camera.yaml" %}
```yaml
# Available profiles for D435i/D435
# After starting the camera node, run:
# ros2 param describe /camera/camera rgb_camera.color_profile
# Available Width x Height x FPS profiles:
# 1280x720x15
# 1280x720x30
# 1280x720x6
# 1920x1080x15
# 1920x1080x30
# 1920x1080x6
# 320x180x30
# 320x180x6
# 320x180x60
# 320x240x30
# 320x240x6
# 320x240x60
# 424x240x15
# 424x240x30
# 424x240x6
# 424x240x60
# 640x360x15
# 640x360x30
# 640x360x6
# 640x360x60
# 640x480x15
# 640x480x30
# 640x480x6
# 640x480x60
# 848x480x15
# 848x480x30
# 848x480x6
# 848x480x60
# 960x540x15
# 960x540x30
# 960x540x6
# 960x540x60
rgb_camera:
  color_profile: '640x480x30'
```
{% endspoiler %}
{% spoiler "Contents of rs_launch.py" %}
```python
# Copyright 2023 Intel Corporation. All Rights Reserved.
#
# Licensed under the Apache License, Version 2.0 (the "License");
# you may not use this file except in compliance with the License.
# You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

"""Launch realsense2_camera node."""
import os
import yaml
from launch import LaunchDescription
import launch_ros.actions
from launch.actions import DeclareLaunchArgument, OpaqueFunction
from launch.substitutions import LaunchConfiguration
from ament_index_python.packages import get_package_share_directory
from pathlib import Path


configurable_parameters = [{'name': 'camera_name',                  'default': 'camera', 'description': 'camera unique name'},
                           {'name': 'camera_namespace',             'default': 'camera', 'description': 'namespace for camera'},
                           {'name': 'serial_no',                    'default': "''", 'description': 'choose device by serial number'},
                           {'name': 'usb_port_id',                  'default': "''", 'description': 'choose device by usb port id'},
                           {'name': 'device_type',                  'default': "''", 'description': 'choose device by type'},
                        #    {'name': 'config_file',                  'default': "''", 'description': 'yaml config file'},
                           {'name': 'config_file',                  'default':
                            str(Path(get_package_share_directory('my_rs_launch'))/"config/rs_camera.yaml"), 'description': 'yaml config file'},
                           {'name': 'json_file_path',               'default': "''", 'description': 'allows advanced configuration'},
                           {'name': 'initial_reset',                'default': 'false', 'description': "''"},
                           {'name': 'accelerate_gpu_with_glsl',     'default': "false", 'description': 'enable GPU acceleration with GLSL'},
                           {'name': 'rosbag_filename',              'default': "''", 'description': 'A realsense bagfile to run from as a device'},
                           {'name': 'log_level',                    'default': 'info', 'description': 'debug log level [DEBUG|INFO|WARN|ERROR|FATAL]'},
                           {'name': 'output',                       'default': 'screen', 'description': 'pipe node output [screen|log]'},
                           {'name': 'enable_color',                 'default': 'true', 'description': 'enable color stream'},
                           {'name': 'rgb_camera.color_profile',     'default': '0,0,0', 'description': 'color stream profile'},
                           {'name': 'rgb_camera.color_format',      'default': 'RGB8', 'description': 'color stream format'},
                           {'name': 'rgb_camera.enable_auto_exposure', 'default': 'true', 'description': 'enable/disable auto exposure for color image'},
                           {'name': 'enable_depth',                 'default': 'true', 'description': 'enable depth stream'},
                           {'name': 'enable_infra',                 'default': 'false', 'description': 'enable infra0 stream'},
                           {'name': 'enable_infra1',                'default': 'false', 'description': 'enable infra1 stream'},
                           {'name': 'enable_infra2',                'default': 'false', 'description': 'enable infra2 stream'},
                           {'name': 'depth_module.depth_profile',   'default': '0,0,0', 'description': 'depth stream profile'},
                           {'name': 'depth_module.depth_format',    'default': 'Z16', 'description': 'depth stream format'},
                           {'name': 'depth_module.infra_profile',   'default': '0,0,0', 'description': 'infra streams (0/1/2) profile'},
                           {'name': 'depth_module.infra_format',    'default': 'RGB8', 'description': 'infra0 stream format'},
                           {'name': 'depth_module.infra1_format',   'default': 'Y8', 'description': 'infra1 stream format'},
                           {'name': 'depth_module.infra2_format',   'default': 'Y8', 'description': 'infra2 stream format'},
                           {'name': 'depth_module.exposure',        'default': '8500', 'description': 'Depth module manual exposure value'},
                           {'name': 'depth_module.gain',            'default': '16', 'description': 'Depth module manual gain value'},
                           {'name': 'depth_module.hdr_enabled',     'default': 'false', 'description': 'Depth module hdr enablement flag. Used for hdr_merge filter'},
                           {'name': 'depth_module.enable_auto_exposure', 'default': 'true', 'description': 'enable/disable auto exposure for depth image'},
                           {'name': 'depth_module.exposure.1',      'default': '7500', 'description': 'Depth module first exposure value. Used for hdr_merge filter'},
                           {'name': 'depth_module.gain.1',          'default': '16', 'description': 'Depth module first gain value. Used for hdr_merge filter'},
                           {'name': 'depth_module.exposure.2',      'default': '1', 'description': 'Depth module second exposure value. Used for hdr_merge filter'},
                           {'name': 'depth_module.gain.2',          'default': '16', 'description': 'Depth module second gain value. Used for hdr_merge filter'},
                           {'name': 'enable_sync',                  'default': 'false', 'description': "'enable sync mode'"},
                           {'name': 'enable_rgbd',                  'default': 'false', 'description': "'enable rgbd topic'"},
                           {'name': 'enable_gyro',                  'default': 'false', 'description': "'enable gyro stream'"},
                           {'name': 'enable_accel',                 'default': 'false', 'description': "'enable accel stream'"},
                           {'name': 'gyro_fps',                     'default': '0', 'description': "''"},
                           {'name': 'accel_fps',                    'default': '0', 'description': "''"},
                           {'name': 'unite_imu_method',             'default': "0", 'description': '[0-None, 1-copy, 2-linear_interpolation]'},
                           {'name': 'clip_distance',                'default': '-2.', 'description': "''"},
                           {'name': 'angular_velocity_cov',         'default': '0.01', 'description': "''"},
                           {'name': 'linear_accel_cov',             'default': '0.01', 'description': "''"},
                           {'name': 'diagnostics_period',           'default': '0.0', 'description': 'Rate of publishing diagnostics. 0=Disabled'},
                           {'name': 'publish_tf',                   'default': 'true', 'description': '[bool] enable/disable publishing static & dynamic TF'},
                           {'name': 'tf_publish_rate',              'default': '0.0', 'description': '[double] rate in Hz for publishing dynamic TF'},
                           {'name': 'pointcloud.enable',            'default': 'false', 'description': ''},
                           {'name': 'pointcloud.stream_filter',     'default': '2', 'description': 'texture stream for pointcloud'},
                           {'name': 'pointcloud.stream_index_filter','default': '0', 'description': 'texture stream index for pointcloud'},
                           {'name': 'pointcloud.ordered_pc',        'default': 'false', 'description': ''},
                           {'name': 'pointcloud.allow_no_texture_points', 'default': 'false', 'description': "''"},
                           {'name': 'align_depth.enable',           'default': 'false', 'description': 'enable align depth filter'},
                           {'name': 'colorizer.enable',             'default': 'false', 'description': 'enable colorizer filter'},
                           {'name': 'decimation_filter.enable',     'default': 'false', 'description': 'enable_decimation_filter'},
                           {'name': 'spatial_filter.enable',        'default': 'false', 'description': 'enable_spatial_filter'},
                           {'name': 'temporal_filter.enable',       'default': 'false', 'description': 'enable_temporal_filter'},
                           {'name': 'disparity_filter.enable',      'default': 'false', 'description': 'enable_disparity_filter'},
                           {'name': 'hole_filling_filter.enable',   'default': 'false', 'description': 'enable_hole_filling_filter'},
                           {'name': 'hdr_merge.enable',             'default': 'false', 'description': 'hdr_merge filter enablement flag'},
                           {'name': 'wait_for_device_timeout',      'default': '-1.', 'description': 'Timeout for waiting for device to connect (Seconds)'},
                           {'name': 'reconnect_timeout',            'default': '6.', 'description': 'Timeout(seconds) between consequtive reconnection attempts'},
                          ]

def declare_configurable_parameters(parameters):
    return [DeclareLaunchArgument(param['name'], default_value=param['default'], description=param['description']) for param in parameters]

def set_configurable_parameters(parameters):
    return dict([(param['name'], LaunchConfiguration(param['name'])) for param in parameters])

def yaml_to_dict(path_to_yaml):
    with open(path_to_yaml, "r") as f:
        return yaml.load(f, Loader=yaml.SafeLoader)

def launch_setup(context, params, param_name_suffix=''):
    _config_file = LaunchConfiguration('config_file' + param_name_suffix).perform(context)
    params_from_file = {} if _config_file == "''" else yaml_to_dict(_config_file)

    _output = LaunchConfiguration('output' + param_name_suffix)
    if(os.getenv('ROS_DISTRO') == 'foxy'):
        # Foxy doesn't support output as substitution object (LaunchConfiguration object)
        # but supports it as string, so we fetch the string from this substitution object
        # see related PR that was merged for humble, iron, rolling: https://github.com/ros2/launch/pull/577
        _output = context.perform_substitution(_output)

    return [
        launch_ros.actions.Node(
            package='realsense2_camera',
            namespace=LaunchConfiguration('camera_namespace' + param_name_suffix),
            name=LaunchConfiguration('camera_name' + param_name_suffix),
            executable='realsense2_camera_node',
            parameters=[params, params_from_file],
            output=_output,
            arguments=['--ros-args', '--log-level', LaunchConfiguration('log_level' + param_name_suffix)],
            emulate_tty=True,
            )
    ]

def generate_launch_description():
    return LaunchDescription(declare_configurable_parameters(configurable_parameters) + [
        OpaqueFunction(function=launch_setup, kwargs = {'params' : set_configurable_parameters(configurable_parameters)})
    ])
```
{% endspoiler %}
This launch file is adapted from the default launch file included in the `realsense2_camera` package (source location: `~/ros2_ws/install/realsense2_camera/share/realsense2_camera/launch`), with the default `config_file` updated to point to our `config/rs_camera.yaml`. Choose your desired resolution in `rs_camera.yaml`, and the downstream Python script will automatically receive frames at that resolution.

After creating the files, return to `~/ros2_ws` and build with symlinks (if you encounter build errors, delete the old cache with `rm -rf build log install`):
```bash
cd ~/ros2_ws
colcon build --symlink-install
source ~/ros2_ws/install/setup.sh
ros2 launch my_rs_launch rs_launch.py  # Launch the node
# Check the log output: Open profile: stream_type: Color(0), Format: RGB8, Width: 640, Height: 480, FPS: 30
# It should match the configuration in rs_camera.yaml
```

### YOLOv11 Inference
With our custom `rs_launch.py` running, create and run the following script anywhere (make sure the `torch_env` virtual environment is activated):
{% spoiler "Python Script to Verify Resolution and FPS" %}
```python
# Generated with DeepSeek-V3
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
import cv2
import time

class CameraSubscriber(Node):
  def __init__(self):
    super().__init__('camera_subscriber')
    # Subscribe to the camera node image topic (e.g., /camera/image_raw)
    self.subscription = self.create_subscription(
      Image,
      '/camera/camera/color/image_raw',
      self.image_callback,
      10)
    self.subscription  # Prevent unused variable warning
    self.bridge = CvBridge()
    self.last_receive_time = time.time()
    self.avg_fps, self.count = 0, 0

  def image_callback(self, msg):
    try:
      # Convert ROS 2 Image message to OpenCV format
      cv_image = self.bridge.imgmsg_to_cv2(msg, 'bgr8')
      # Display the image
      cv2.imshow("Camera Image", cv_image)
      cv2.waitKey(1)
      fps = 1/(time.time() - self.last_receive_time)
      self.count += 1
      self.avg_fps += (fps - self.avg_fps) / self.count
      print(f"img size={cv_image.shape}, FPS={fps:.5f}, AVG_FPS={self.avg_fps:.5f}")
      self.last_receive_time = time.time()
    except Exception as e:
      self.get_logger().error(f"Failed to convert image: {e}")

def main(args=None):
  rclpy.init(args=args)
  camera_subscriber = CameraSubscriber()
  rclpy.spin(camera_subscriber)
  camera_subscriber.destroy_node()
  rclpy.shutdown()
  cv2.destroyAllWindows()

if __name__ == '__main__':
  main()
```
{% endspoiler %}
![Live camera feed and FPS output; changing the resolution in rs_camera.yaml immediately updates what Python receives, though FPS appears capped below 40](/figures/robotics/jetson_agx_orin/AGX_rs_ros_node_python_cv_show.png)

YOLOv11 inference only requires a small modification to the script above (if model weights download too slowly, download them in a browser via a proxy/VPN and copy the `.pt` file into your current working directory):
{% spoiler "YOLOv11 Inference Script" %}
```python
"""
DEBUG:
D435i: img size=(720, 1280, 3), FPS=31.05995, AVG_FPS=31.05758
D435: img size=(480, 640, 3), FPS=31.42766, AVG_FPS=31.22074

YOLOv11l: (total 32W)
D435i: 0: 480x640 1 tv, 1 book, 44.5ms
Speed: 1.3ms preprocess, 44.5ms inference, 2.5ms postprocess per image at shape (1, 3, 480, 640)
img size=(480, 640, 3), FPS=17.59961, AVG_FPS=18.12866

D435: 0: 480x640 1 person, 1 tv, 1 mouse, 2 keyboards, 57.7ms
Speed: 1.3ms preprocess, 57.7ms inference, 11.1ms postprocess per image at shape (1, 3, 480, 640)
img size=(480, 640, 3), FPS=11.24747, AVG_FPS=17.64535
YOLOv11l: 32W, 18FPS
YOLOv11m: 30W, 18FPS
YOLOv11n: 25W, 24FPS
"""
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import Image
from cv_bridge import CvBridge
import cv2
import time
import torch
from ultralytics import YOLO
from ultralytics.engine.results import Results

class CameraSubscriber(Node):
  def __init__(self):
    super().__init__('camera_subscriber')
    # Subscribe to the camera node image topic (e.g., /camera/image_raw)
    self.subscription = self.create_subscription(
      Image,
      '/camera/camera/color/image_raw',
      self.image_callback,
      10)
    self.subscription  # Prevent unused variable warning
    self.bridge = CvBridge()
    self.last_receive_time = time.time()
    self.avg_fps, self.count = 0, 0
    self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
    print(f"Use device: {self.device}")
    self.model = YOLO("yolo11m.pt").to(self.device)

  def image_callback(self, msg):
    try:
      # Convert ROS 2 Image message to OpenCV format
      cv_image = self.bridge.imgmsg_to_cv2(msg, 'bgr8')
      # Run inference and display the image
      result: Results = self.model.predict(cv_image)[0]
      cv2.imshow("Detect Camera Image", result.plot())
      cv2.waitKey(1)
      fps = 1/(time.time() - self.last_receive_time)
      self.count += 1
      self.avg_fps += (fps - self.avg_fps) / self.count
      print(f"img size={cv_image.shape}, FPS={fps:.5f}, AVG_FPS={self.avg_fps:.5f}")
      self.last_receive_time = time.time()
    except Exception as e:
      self.get_logger().error(f"Failed to convert image: {e}")

def main(args=None):
  rclpy.init(args=args)
  camera_subscriber = CameraSubscriber()
  rclpy.spin(camera_subscriber)
  camera_subscriber.destroy_node()
  rclpy.shutdown()
  cv2.destroyAllWindows()

if __name__ == '__main__':
  main()
```
{% endspoiler %}

{%
    dplayer
    "url=/figures/robotics/jetson_agx_orin/AGX_rs_ros_node_python_yolov11.mp4"
    "loop=yes"  //Loop playback
    "theme=#FADFA3"   //Theme color
    "autoplay=true"  //Autoplay
    "screenshot=true" //Allow screenshots
    "hotkey=true" //Enable hotkeys (e.g., spacebar to pause)
    "preload=auto" //Preload mode: auto
    "volume=0.9"  //Initial volume
    "playbackSpeed=1"//Playback speed (1x; can also be 1.5, 2, etc.)
    "lang=en"//Language
    "mutex=true"//Mutually exclusive playback (pauses when another video plays)
%}

|Model|Total Power|Speed|
|-|-|-|
|YOLOv11l|32W|18FPS|
|YOLOv11m|30W|18FPS|
|YOLOv11n|25W|24FPS|
