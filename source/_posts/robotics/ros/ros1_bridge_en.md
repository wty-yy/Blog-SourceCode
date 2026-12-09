---
title: ros1_bridge Installation and Custom Messages
hide: true
lang: en
math: true
abbrlink: 62745-en
date: 2025-06-07 16:46:16
index_img:
banner_img:
category:
 - Robotics
 - ROS
tags:
---

The [GitHub - ros1_bridge](https://github.com/ros2/ros1_bridge) package runs a node on ROS2 to communicate with ROS1. Bridged topics and services only appear in `ros2 topic/service list` when they are actively subscribed to or listened on.

## Installation
> The versions used in this guide are ROS1 Noetic and ROS2 Humble.

First, install both ROS1 and ROS2. You can use [FishROS One-Click Install](https://fishros.org.cn/forum/topic/20/%E5%B0%8F%E9%B1%BC%E7%9A%84%E4%B8%80%E9%94%AE%E5%AE%89%E8%A3%85%E7%B3%BB%E5%88%97), or install one via binaries/APT after installing the other. Installing ROS2 via `apt` is recommended; otherwise, you won't be able to install additional ROS2 packages using `apt`.

Following the official `ros1_bridge` installation instructions, you essentially only need to run:
```bash
mkdir -p ~/ros1_bridge_ws/src
cd ~/ros1_bridge_ws/src
git clone https://github.com/ros2/ros1_bridge.git
cd ~/ros1_bridge_ws
source /opt/ros/noetic/setup.zsh  # The order of these two source commands does not seem to matter
source /opt/ros/humble/setup.zsh
colcon build --symlink-install --packages-select ros1_bridge --cmake-force-configure
```

If the build progresses very slowly, it means CMake successfully located the ROS1 packages—just wait for it to finish. If it finishes almost immediately, ROS1 was not detected. I spent quite a while troubleshooting this without finding the root cause, yet somehow resolved it by switching branches and switching back:
```bash
cd ~/ros1_bridge_ws/src/ros1_bridge
git checkout foxy  # Switch to a mismatched branch
cd ~/ros1_bridge_ws
source /opt/ros/noetic/setup.zsh  # The order of these two source commands does not seem to matter
source /opt/ros/humble/setup.zsh
# This build will fail, but if it runs slowly it means the ROS1 packages were found
colcon build --symlink-install --packages-select ros1_bridge --cmake-force-configure
# Switch back to the master branch
cd ~/ros1_bridge_ws/src/ros1_bridge
git checkout master
colcon build --symlink-install --packages-select ros1_bridge --cmake-force-configure
# Now the build can locate ROS1
```

## Usage
In all cases, start the ROS1 core first, then run `ros2 run ros1_bridge dynamic_bridge` to connect to the ROS1 master and enable cross-version communication.

```bash
# Terminal 1
source /opt/ros/noetic/setup.zsh
# Start roscore
roscore
# or
rosmater --core  # Skips logging to avoid flooding ros1_bridge with "failed to create 2to1 bridge for topic '/rosout'..." errors

# Terminal 2
source ~/ros1_bridge_ws/install/setup.zsh
ros2 run ros1_bridge dynamic_bridge
```

### Publishing a Topic from ROS1 and Subscribing in ROS2
```bash
# Terminal 3: Test publishing /chatter from ROS1
source /opt/ros/noetic/setup.zsh
rosrun rospy_tutorials talker

# Terminal 4: Test subscribing to /chatter in ROS2
source /opt/ros/humble/setup.zsh
ros2 run demo_nodes_cpp listener

# Check if /chatter is visible in ROS2
source /opt/ros/humble/setup.zsh
ros2 topic list
```

### Publishing a Topic from ROS2 and Subscribing in ROS1
```bash
# Terminal 3
source /opt/ros/noetic/setup.zsh
rosrun rospy_tutorials listener

# Terminal 4
source /opt/ros/humble/setup.zsh
ros2 run demo_nodes_cpp talker

# Check if /chatter is visible in ROS1
source /opt/ros/noetic/setup.zsh
rostopic list
```

### Bridging Specific Topics and Services
- Topics in ROS act as a shared pub/sub bus, so topic bridging is bidirectional—either ROS1 or ROS2 can publish or subscribe. You only need to specify the topic names to bridge.
- Services in ROS are directional, with a server and a client. If ROS1 hosts the service server, enable `services_2_to_1` to forward requests from ROS2 clients to ROS1, and vice versa.

With `ros1_bridge`, you configure this by loading a YAML file into the ROS1 parameter server. It can define `topics`, `services_2_to_1`, and `services_1_to_2` for shared topics, services hosted on ROS1, and services hosted on ROS2, respectively. Consider the following `bridge.yaml` example:
```yaml
topics:  # This is a list
  -  # Each list element is a dict
    topic: /chatter  # Topic name on both ROS 1 and ROS 2
    type: std_msgs/msg/String  # Type of topic to bridge
    queue_size: 1  # Queue size
# -  # Add more entries as needed
#   topic: /rosout
#   type: rosgraph_msgs/Log
#   queue_size: 1
services_2_to_1:
  -
    service: /add_two_ints  # ROS 1 service name
    type: roscpp_tutorials/TwoInts  # The ROS 1 service type name
# services_1_to_2:  # Can be omitted when ROS2 does not act as a service server
```

```bash
# Terminal 1: Start roscore
source /opt/ros/noetic/setup.zsh
roscore

# Terminal 2: Load bridge parameters
source /opt/ros/noetic/setup.zsh
rosparam load bridge.yaml
# Start a sample service or topic
rosrun roscpp_tutorials add_two_ints_server
# or
rosrun rospy_tutorials talker

# Terminal 3: Start ros1_bridge
source /opt/ros/humble/setup.zsh
ros2 run ros1_bridge parameter_bridge  # Note: use parameter_bridge here instead of dynamic_bridge

# Terminal 4: Call the service or subscribe to the topic
source /opt/ros/humble/setup.zsh
ros2 service call /add_two_ints example_interfaces/srv/AddTwoInts "{a: 1, b: 2}"
# or
ros2 run demo_nodes_cpp listener
```

### ROS1 Multi-Machine Communication
Because `ros1_bridge` requires a ROS1 `roscore`, multi-machine setup follows standard ROS1 networking rules. Every machine must configure two environment variables:
- `ROS_IP`: The local machine's IP address on the LAN
- `ROS_MASTER_URI`: The URI of the host running `roscore`, formatted as `http://[master_ip]:11311`

You can add both variables to `~/.bashrc` or `~/.zshrc` using `export ROS_IP=***` and `export ROS_MASTER_URI=***`, and verify their current values in the terminal, for example:
```bash
❯ echo ROS_IP=$ROS_IP \\nROS_MASTER_URI=$ROS_MASTER_URI
ROS_IP=192.168.26.1
ROS_MASTER_URI=http://192.168.26.15:11311
```

Next, run `roscore` and `rosrun rospy_tutorials talker` on the master host, then run `rostopic echo /chatter` on the other ROS1 machine to verify message delivery. If nothing arrives, check whether both machines can `ping` each other by IP. Once `/chatter` works across ROS1 machines, run `ros1_bridge` as shown above to receive data from the remote ROS1 host in ROS2.

### Custom Service (srv) Bridging
Our custom `ros1_bridge` message implementation: [Gitee - ws_618_ros1_bridge](https://gitee.com/wty-yy/ws_618_ros1_bridge)

References:
1. [ros-humble-ros1-bridge-builder](https://github.com/TommyChangUMD/ros-humble-ros1-bridge-builder?tab=readme-ov-file#checking-example-custom-message)
2. [custom_msgs](https://github.com/TommyChangUMD/custom_msgs)
3. [ros2_bridge_custom_interfaces](https://github.com/lFatality/ros2_bridge_custom_interfaces)
