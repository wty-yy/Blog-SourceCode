---
title: MID-360 + ROS2 + FAST-LIO2 Mapping
hide: true
lang: en
math: true
abbrlink: 43386-en
date: 2025-02-03 15:53:25
index_img:
banner_img:
category:
  - Robotics
  - ROS
tags:
---

## Hardware & Software Specifications
1. Ubuntu (24.04) + Docker
2. Docker - ROS2 Humble: [Download Docker image](https://hub.docker.com/repository/docker/wtyyy/ros)
---
1. Livox Mid-360 + 3-in-1 data cable (DC power cable, Ethernet cable, multi-function data cable)
2. 9–27 V DC power supply + (terminal block / directly soldering the DC power leads and TX interface)
3. Host machine with an Ethernet port

## Installing Livox SDK2 and the ROS2 Driver
> Reference: [CSDN - Installing ROS1/2 Drivers for DJI Livox MID-360/HAP on Ubuntu 20.04](https://blog.csdn.net/zardforever123/article/details/134219903)

Follow the steps in the tutorial above up through installing Livox SDK2 (Section 3.2), then install the ROS2 driver:
```bash
cd ~
git clone https://github.com/Livox-SDK/livox_ros_driver2.git ws_livox/src/livox_ros_driver2
cd ws_livox/src/livox_ros_driver2
# --- Modify colcon build options ---
vim build.sh
# Locate the colcon command (line 61) and append --symlink-install
# to make editing configuration files easier
colcon build ... --symlink-install
# ----------------------------------
# Build for ROS2 Humble
./build.sh humble
```

Add the Livox SDK2 shared libraries to your library path:
```bash
# For bash
vim ~/.bashrc
# For zsh
vim ~/.zshrc
# Add line:
export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/usr/local/lib
# For bash
source ~/.bashrc
# For zsh
source ~/.zshrc
```

Update the host IP (`MID360['host_net_info']['cmd_data_ip']`) and LiDAR IP (`lidar_configs[0]['ip']`) in `~/ws_livox/src/livox_ros_driver2/config/MID360_config.json`. In the LiDAR IP `192.168.1.1xx`, `xx` is the last two digits of the LiDAR's S/N code (found on the packaging box or below the QR code on the side of the unit, or discovered by capturing packets on the wired Ethernet port in Wireshark to see the continuous stream sent by the LiDAR). You can verify connectivity with `ping 192.168.1.1xx`.

```toml
vim ~/ws_livox/src/livox_ros_driver2/config/MID360_config.json
# Host IP
"cmd_data_ip" : "192.168.1.50",

# LiDAR IP
"ip" : "192.168.1.1xx",
```

Launch the driver and RViz2:
```bash
cd ~/ws_livox
source install/setup.sh
ros2 launch livox_ros_driver2 rviz_MID360_launch.py
```
![RViz2 point cloud preview](/figures/robotics/ros/ros2_mid_360_slam/mid-360-rviz2.png)

## FAST-LIO
Install FAST-LIO from its ROS2 branch to run SLAM mapping directly with the MID-360. Refer to [FAST LIO-ROS2 #Build](https://github.com/hku-mars/FAST_LIO/tree/ROS2?tab=readme-ov-file#2-build). Once built and installed, you can start mapping:
```bash
ros2 launch livox_ros_driver2 msg_MID360_launch.py  # Launch MID-360 communication node
ros2 launch fast_lio mapping.launch.py config_file:=mid360.yaml  # Start mapping
```

### Saving the Map
To save the generated map data, uncomment all lines below line 516 in [src/laserMapping.cpp](https://github.com/hku-mars/FAST_LIO/blob/ROS2/src/laserMapping.cpp#L516) and recompile.

Next, refer to [PCD file save](https://github.com/hku-mars/FAST_LIO/tree/ROS2?tab=readme-ov-file#34-pcd-file-save) and set `pcd_save_en` to `true` in the YAML config file (it is `true` by default).

With this enabled, stopping FAST-LIO mapping automatically saves the current map to `[FAST_LIO_WS]/PCD/scans.pcd`. You can view the point cloud using `pcl_viewer scans.pcd` (install `pcl_viewer` via `sudo apt install pcl-tools`).

| Hotel Room Mapping | Road Mapping |
| - | - |
| ![Hotel room point cloud map](/figures/robotics/ros/ros2_mid_360_slam/slam_map_hotal.png) | ![Road point cloud map](/figures/robotics/ros/ros2_mid_360_slam/slam_map_road.png) |

> Tip: Press `h` in `pcl_viewer` to display additional shortcuts in the terminal—for instance, pressing `1`–`9` cycles through color schemes.
