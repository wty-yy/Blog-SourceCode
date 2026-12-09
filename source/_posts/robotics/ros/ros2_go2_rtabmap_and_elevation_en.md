---
title: Installing RTAB-Map Visual SLAM and elevation_mapping_cupy on Unitree Go2
hide: true
lang: en
math: true
abbrlink: 43205-en
date: 2026-07-03 20:33:16
index_img:
banner_img:
category:
tags:
---

Development is carried out on the Jetson Orin NX dock of the Unitree Go2-Edu. Since the official JetPack 5.1.1 image runs Ubuntu 20.04, many recent ROS 2 Humble features cannot be installed natively, so we use a Docker-based setup instead.

You can directly pull my pre-configured Docker image [wtyyy/jetson:cuda11.4-20.04-humble-desktop](https://hub.docker.com/repository/docker/wtyyy/jetson/general), which is built on top of [dustynv/ros:humble-desktop-l4t-r35.4.1](https://hub.docker.com/layers/dustynv/ros/humble-desktop-l4t-r35.4.1/) with `tmux` and `zsh` added, or use the original upstream image directly. It comes with CUDA, cuDNN, TensorRT, and ROS 2 Humble pre-installed, preparing the environment for `cupy` later on.

## Launching the Container

We place the workspace under `/home/unitree/Coding` on the host and mount it directly to `/Coding` inside the Docker container, so the ROS 2 workspace resides at `/Coding/ros2_humble_ws`.

```bash
# Start the container
docker run -it --name ros-humble \
  --runtime=nvidia \
  -e DISPLAY \
  -v "/tmp/.X11-unix:/tmp/.X11-unix" \
  --net=host \
  --privileged -v /dev:/dev \
  -v /home/unitree/Coding:/Coding \
  wtyyy/jetson:cuda11.4-20.04-humble-desktop

# In a new terminal, you can use this alias to source ROS 2
source_ros_humble
```

## Building

On Ubuntu 20.04, because ROS 2 Humble is built from source, its installation prefix differs from standard `apt` packages—it lives under `/opt/ros/humble/install`. Additionally, some `tf2_ros` and `message_filters` headers still use legacy `*.h` extensions, requiring a few include path fixes that are handled via Git patches.

### One-Click Installation Script

I have already prepared the complete ROS workspace in my [elevation_ws](https://github.com/wty-yy/elevation_ws) repository, along with a `scripts/setup_go2.sh` script that installs all system-level and ROS-level dependencies in one go:

```bash
bash scripts/setup_go2.sh
```

Below is a breakdown of everything the script performs (recorded here to document how the workspace was constructed; all versions and patches are already configured in the repo, so running the script directly is sufficient).

### rtabmap

First, switch `gcc` and `g++` to version 11—Ubuntu 20.04 defaults to version 9, which causes compilation errors when building `nav2`:
```bash
# Add the official toolchain PPA
sudo add-apt-repository ppa:ubuntu-toolchain-r/test
sudo apt update

# Install gcc-11 and g++-11
sudo apt install gcc-11 g++-11

# Manage gcc and g++ versions with update-alternatives
sudo update-alternatives --install /usr/bin/gcc gcc /usr/bin/gcc-9 90
sudo update-alternatives --install /usr/bin/gcc gcc /usr/bin/gcc-11 110

sudo update-alternatives --install /usr/bin/g++ g++ /usr/bin/g++-9 90
sudo update-alternatives --install /usr/bin/g++ g++ /usr/bin/g++-11 110

sudo update-alternatives --install /usr/bin/cc cc /usr/bin/gcc 30
sudo update-alternatives --install /usr/bin/c++ c++ /usr/bin/g++ 30

# Switch to version 11:
sudo update-alternatives --set gcc /usr/bin/gcc-11
sudo update-alternatives --set g++ /usr/bin/g++-11
sudo update-alternatives --set cc /usr/bin/gcc
sudo update-alternatives --set c++ /usr/bin/g++
```

Apply the Go2 Humble Git patches:
```bash
git -C src/navigation2 apply ../../patches/go2/navigation2.diff
git -C src/rtabmap_ros apply ../../patches/go2/rtabmap_ros.diff
```

We need the following ROS packages:
- `rtabmap`, `rtabmap_ros`: Visual odometry and SLAM mapping
- Dependencies for `rtabmap_ros`: `bondcpp`, `nav2`

And several system-level dependencies (`xtl`, `xtensor`, `xsimd`):

```bash
source_ros_humble  # source ros2 humble
cd /Coding/ros2_humble_ws  # enter workspace
mkdir src
mkdir third_party

# System-level dependencies
sudo apt install libompl-dev
git clone -b 0.7.2 https://github.com/xtensor-stack/xtl.git third_party/xtl
git clone -b 7.6.0 https://github.com/xtensor-stack/xsimd.git third_party/xsimd
git clone -b 0.23.10 https://github.com/xtensor-stack/xtensor.git third_party/xtensor
git clone https://github.com/jlblancoc/nanoflann.git third_party/nanoflann
cd third_party/xtl
cmake -B build && sudo cmake --build build --target install
cd ../..
cd third_party/xsimd
cmake -B build && sudo cmake --build build --target install
cd ../..
cd third_party/xtensor
cmake -B build && sudo cmake --build build --target install
cd ../..
cd third_party/nanoflann
cmake -B build && sudo cmake --build build --target install
cd ../..


# ros pkgs
git clone -b humble https://github.com/ros-planning/navigation2.git src/navigation2
git clone -b ros2 https://github.com/ros/bond_core.git src/bond_core
git clone -b ros2 https://github.com/ros/diagnostics.git src/diagnostics
git clone -b v3.8 https://github.com/BehaviorTree/BehaviorTree.CPP.git src/BehaviorTree.CPP
git clone -b humble https://github.com/ros-perception/perception_pcl.git src/perception_pcl
git clone -b humble https://github.com/CCNYRoboticsLab/imu_tools.git src/imu_tools

git clone https://github.com/introlab/rtabmap.git src/rtabmap
git clone --branch ros2 https://github.com/introlab/rtabmap_ros.git src/rtabmap_ros
```

Install underlying dependencies with `rosdep`:

```bash
rosdep update
rosdep install --from-paths src --ignore-src -r -y --rosdistro humble
```

```bash
colcon build --symlink-install --packages-up-to rtabmap_ros --cmake-args -DBUILD_TESTING=OFF
colcon build --symlink-install --packages-up-to imu_filter_madgwick --cmake-args -DBUILD_TESTING=OFF
```

### RealSense D435i

To install the D435i driver, create the following `rsusb_installation.sh` script and run `bash rsusb_installation.sh`:

{% spoiler "rsusb_installation.sh Installation Script" %}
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

Install the RealSense ROS 2 wrapper:

```bash
source_ros_humble  # source ros2 humble
git clone -b ros2-master https://github.com/realsenseai/realsense-ros.git src/realsense-ros
colcon build --symlink-install --packages-up-to realsense2_camera --cmake-args -DBUILD_TESTING=OFF
```
