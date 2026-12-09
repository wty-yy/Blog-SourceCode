---
title: Installing ROS1 Noetic and ROS2 Humble on Ubuntu 22.04
hide: true
lang: en
math: true
category:
  - Robotics
  - ROS
abbrlink: 30632-en
date: 2025-09-11 21:54:30
index_img:
banner_img:
tags:
---

Because the lower-level controller on the Leju Kuavo robot runs ROS1 while our existing codebase runs on ROS2 on the host machine, we need `ros1_bridge` to bridge communication between them. After upgrading the host to Jetson AGX Orin (JetPack 6.2.1 / Ubuntu 22.04), both ROS1 Noetic and ROS2 Humble must be installed before `ros1_bridge` can run. Below is a streamlined, reliable installation workflow.

## Environment Setup
Our setup runs inside an Ubuntu 22.04 Docker container. For instructions on downloading and launching the AGX container, see [Jetson AGX Orin Setup - Testing CUDA Availability in Docker Containers](/#docker测试容器cuda可用性).

References:
- [GitHub Gist - Meltwin/Noetic-Ubuntu22.04.md](https://gist.github.com/Meltwin/fe2c15a5d7e6a8795911907f627255e0): Explains how to patch `rosdep` in detail, though even after applying the fix I still could not resolve dependencies automatically via `rosdep`—installing all dependencies manually is simpler.
- [Zhihu - Installing ROS1 Noetic on Ubuntu 22.04](https://zhuanlan.zhihu.com/p/688413327): Essentially a Chinese translation of the Gist above with similar content; `rosdep` still fails here as well.
- [ppqppl blog - Detailed ROS Installation Tutorial - Ubuntu 22.04 LTS](https://www.cnblogs.com/ppqppl/articles/17004159.html): Thorough guide that lists the full set of required dependency packages upfront so you do not have to hunt them down one by one (though text selection/copying seems disabled on that blog).

## Installing ROS2 Humble

On Ubuntu 22.04, you can follow the [official ROS2 Ubuntu deb installation guide](http://docs.ros.org/en/humble/Installation/Ubuntu-Install-Debs.html) directly.

## Installing ROS1 Noetic
Install the build tools and dependencies:
```bash
sudo apt-get install python3-rosdep python3-rosinstall-generator python3-vcstools python3-vcstool build-essential
```

Create the ROS1 build workspace:
```bash
mkdir ~/noetic_ws
cd ~/noetic_ws
```

Download the `desktop` variant of ROS1 Noetic into `~/noetic_ws/src`:
```bash
rosinstall_generator desktop --rosdistro noetic --deps --tar > noetic-desktop.rosinstall
# Or install desktop-full
# rosinstall_generator desktop --rosdistro noetic --deps --tar > noetic-desktop.rosinstall
mkdir ./src
vcs import --input noetic-desktop.rosinstall ./src
```

**Note**: During the `vcs` import step, a series of dots (`.`) indicates successful downloads, while an `E` indicates a download failure. At the end of the command, `vcs` reports which packages failed along with their download URLs. Those URLs are valid—the failure is likely a Python bug—so you can manually download, extract, and place the missing packages into `~/noetic_ws/src`. In my case, `rosconsole_bridge` and `xmlrpcpp` failed; using `rosconsole_bridge` as an example:
```bash
wget https://codeload.github.com/ros-gbp/rosconsole_bridge-release/tar.gz/refs/tags/release/noetic/rosconsole_bridge/0.5.5-1
# Extract
tar -xf 0.5.5-1
# Move the extracted folder directly into ~/noetic_ws/src
mv rosconsole_bridge-release-release-noetic-rosconsole_bridge-0.5.5-1 ~/noetic_ws/src
```

Manually install all required dependency packages:
```bash
sudo apt install libboost-all-dev uuid-dev python3-nose google-mock libgtest-dev libbz2-dev libgpgme-dev libssl-dev python3-coverage libboost-program-options-dev python3-psutil python3-opengl python3-pygraphviz python3-pydot qt5-qmake sbcl libapr1-dev libaprutil1-dev libboost-regex-dev liblog4cxx-dev python3-matplotlib libpyside2-dev libshiboken2-dev pyqt5-dev python3-pyqt5 python3-pyqt5.qtsvg python3-pyside2.qtsvg python3-sip-dev shiboken2 lm-sensors graphviz python3-paramiko python3-pycryptodome python3-gnupg python3-defusedxml python3-pyqt5.qtopengl libcurl4-openssl-dev libpoco-dev libogre-1.9-dev libassimp-dev libogre-1.9.0v5 libyaml-cpp-dev libgl1-mesa-dev libglu1-mesa-dev libqt5opengl5 libqt5opengl5-dev libopencv-dev python3-opencv python3-pykdl tango-icon-theme liborocos-kdl-dev libtinyxml-dev libtinyxml2-dev liburdfdom-headers-dev python3-numpy python3-empy libboost-filesystem-dev libboost-thread-dev python3-pygraphviz python3-pygraphviz python3-mock libboost-date-time-dev libboost-system-dev liburdfdom-dev libboost-chrono-dev libboost-dev libqt5core5a libqt5gui5 libqt5widgets5 qtbase5-dev  libconsole-bridge-dev liblz4-dev python3-pyqt5.qtwebkit exfatprogs
```

`rosconsole` will fail to compile later unless patched beforehand. Clone the patched repository, check out the fix branch, and replace the original package:
```bash
git clone https://github.com/lucasw/rosconsole.git
cd rosconsole
git checkout concise_output_roso
cd ..

# Remove the broken downloaded package
rm -rf ~/noetic_ws/src/rosconsole
# Replace it with the patched version
mv rosconsole ~/noetic_ws/src/rosconsole
```

You will also hit a `shared_mutex` compilation error unless you update `/usr/include/log4cxx/boost-std-configuration.h`. Change:
```bash
#define STD_SHARED_MUTEX_FOUND 1
#define Boost_SHARED_MUTEX_FOUND 0
```
to:
```bash
#define STD_SHARED_MUTEX_FOUND 0
#define Boost_SHARED_MUTEX_FOUND 1
```

Build and install all packages (the `desktop` variant contains 184 packages in total; at the AGX 30W power mode the full build took 33m 59s—switching to `MAXN` mode via `jtop` roughly halves the build time):
```bash
sudo mkdir /opt/ros/noetic
sudo ./src/catkin/bin/catkin_make_isolated --install -DCMAKE_BUILD_TYPE=Release --install-space /opt/ros/noetic
```

> Separating the build and install steps can trigger installation errors, so building and installing in a single command gives a much higher success rate.

![Compiled all 184 packages in 33m 59s](/figures/robotics/ros/ros1_and_ros2/ros1_compile_finished.png)

Finally, install `python3-roslaunch`:
```bash
sudo apt install python3-roslaunch
```
Verify that `roscore` starts cleanly:
```bash
source /opt/ros/noetic/setup.sh
roscore
```

Once installation is complete, the source and build directories are no longer needed and can be deleted. Alternatively, delete only the build artifacts to reclaim disk space while keeping the sources in case you ever need to rebuild:
```bash
# Remove build, devel, and install directories to free gigabytes of disk space
cd ~/noetic_ws
rm -rf build_isolated devel_isolated install_isolated
```

## Testing ROS1 and ROS2
Verify that both `rviz` and `rviz2` launch properly:
```bash
# Terminal 1
source /opt/ros/noetic/setup.sh
roscore
# Terminal 2
source /opt/ros/noetic/setup.sh
rviz
# Terminal 3
source /opt/ros/humble/setup.sh
rviz2
```
You should see both windows running side by side:
![Running rviz and rviz2 simultaneously](/figures/robotics/ros/ros1_and_ros2/ros1_and_ros2_show_rviz.png)

## Installing ros1_bridge
See [Installing ros1_bridge and Custom Messages](/posts/62745-en/).
