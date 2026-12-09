---
title: Leju Kuavo42 Hardware Debugging Log
hide: true
lang: en
math: true
category:
  - Robotics
  - Real
abbrlink: 21424-en
date: 2025-03-10 11:25:09
index_img:
banner_img:
tags:
---
A summary of the issues encountered while debugging the Leju Kuavo42 humanoid robot on real hardware.


## Basic Operations
```bash
# Launch command for real hardware
roslaunch humanoid_controllers load_kuavo_real.launch cali:=true cali_arm:=true
# Kill all ROS services (useful for cleanup after an unexpected exit)
pkill -i ros
# List currently running ROS nodes
rosnode list
```

{% spoiler SSH Connection IPs (Qujiang) %}
```bash
Host leju_down
    HostName 192.168.31.102
    User lab
    # Password: three spaces

Host leju_up
    HostName 192.168.31.73
    User kuavo
    # Password: leju_kuavo
```
{% endspoiler %}

### Lower-Limb Calibration
> Reference: [Official Documentation - Robot Joint Calibration](https://kuavo.lejurobot.com/beta_manual/basic_usage/kuavo-ros-control/docs/3%E8%B0%83%E8%AF%95%E6%95%99%E7%A8%8B/%E6%9C%BA%E5%99%A8%E4%BA%BA%E5%85%B3%E8%8A%82%E6%A0%87%E5%AE%9A/)

If visible misalignment is present when the robot's lower limbs initialize to the zero position, the legs must be recalibrated. First, insert all 10 green calibration jigs into the corresponding lower-limb joints so that none of the joints can move. Before calibrating, back up the existing `offset.csv` file under `/root/.config/lejuconfig/` by renaming it (`mv offset.csv offset.csv.bak`). Then navigate to the MPC control workspace and run:

```bash
cd ~/kuavo-ros-opensource
sudo su
source devel/setup.bash
roslaunch humanoid_controllers load_kuavo_real.launch cali:=true cali_leg:=true cali_arm:=true
```

When the following prompt appears:
```bash
...
输入`c`保存当前零点位置
...
```
Press `c` on the keyboard to save the current zero-point offsets to the path above, remove the calibration jigs, and the robot should operate normally afterward.

## Debug Log
### 2025.3.10
#### Morning
Arrived at Qujiang at 10:30 to start debugging the robot.

Pulled the `kuavo-rl-controller-xjtu` repository to investigate communication latency issues, but running `humanoid_controllers` directly from this repo failed to detect a motor and raised an error:
```bash
Error: Joint 10 joint status error!1 
```

Tested running `humanoid_controllers` from the `kuavo-rl-opensource` repository under both `bash` and `zsh`. Although the robot could stand, walking exhibited noticeable latency and instability.

---

Next, tested MPC control on `kuavo-ros-opensource:beta 8d17a39e2ff9a341d542adf36e2bd63d281c33ed`. It could only be launched from `bash`, likely due to missing sourced library paths in `zsh`. Fixed the `zsh` environment:
```bash
# Added to /root/.zshrc to resolve missing libdrake.so
export LD_LIBRARY_PATH=$LD_LIBRARY_PATH:/opt/drake/lib
```
MPC control now works properly under both `bash` and `zsh`.
> Also set the lower-computer `root` password to three spaces using `passwd root`, as SSH could not connect directly as `root` otherwise.

---

Suspected an interface version mismatch in `installed`, so I tried running `kuavo-rl-opensource` again under `zsh`—still failed, with severe rightward drift during walking. Retried under `bash`, and the issue persisted.

#### Afternoon
Resumed debugging at 14:40 after a break.

Tested MuJoCo simulation over NoMachine and found Python's `exec` execution extremely slow, with peak latency reaching an unacceptable 35 ms.

Installed `pip install onnxruntime-openvino` to check whether OpenVINO could improve inference speed.

Launching TensorBoard threw `TypeError: MessageToJson() got an unexpected keyword argument 'including_default_value_fields`. Resolved by downgrading: `pip install tensorboard==2.12.0 protobuf==3.20.2`.

Measured prediction-time error on the lower computer; no major anomalies were observed.
![MPC computation time error plot in MuJoCo](/figures/robotics/real/leju/leju_debug_log/tb_logger_leju_down_mujoco.png)

Copied `~/kuavo-rl-opensource/installed` into `~/kauvo-rl-controller-xjtu/` (swapping in the working driver libraries) so that `kuavo-rl-controller-xjtu` could run. The resulting latency curve is shown below. Although latency was low, control performance remained poor with pronounced jitter (rebooting the motors cleared the jitter).

Launching `kuavo-rl-controller-xjtu` occasionally hangs with the output below, whereas `kuavo-rl-opensource` runs without issue—and running `kuavo-rl-opensource` once somehow makes `kuavo-rl-controller-xjtu` work afterward, which is baffling:
```bash
[HardwareNode]正在等待 cppad 构建完成...
...
[ INFO] [1741594703.970564987]: Waiting for 'initial_state' parameter to be set...
```

Still unclear why, after a normal RL walking run, subsequent runs fail to work properly.

Test log:
1. Rebooted motor power, launched `kuavo-rl-opensource` — drifted to the right while walking.
2. Rebooted motor power again, launched `kuavo-rl-opensource` — drifted to the right while walking.
3. Launched `kuavo-rl-opensource` directly — rightward drift became worse; eventually fell over while walking.
4. Rebooted motor power, launched `kuavo-rl-opensource` — failed to stand up; initial bend angle was incorrect.
5. Rebooted motor power, launched `kuavo-rl-opensource` — walked very unsteadily; a socket head cap screw fell out.
6. Rebooted motor power, launched `kuavo-ros-opensource-beta` — OK, MPC was very stable with no issues, though forward walking was very loud.
7. Launched `kuavo-rl-opensource` directly — still drifted severely to the right and fell over on its own.
8. Rebooted motors, launched `kuavo-rl-opensource` under `bash` — still drifted severely to the right and fell over on its own.
9. Rebooted motors, launched `kuavo-rl-controller-xjtu/humanoid_controllers` — still severe rightward drift; had to continuously send leftward commands to keep it from falling.
10. Launched `kuavo-rl-controller-xjtu/rl_controller_xjtu` directly — barely able to walk; leg-lifting was extremely sluggish and command response was very slow (as shown below, though command latency itself showed no obvious difference).
11. Launched `kuavo-rl-opensource` directly — drifted right, but could basically walk.
12. Launched `kuavo-rl-opensource` directly — after walking halfway, could barely lift its legs and shook violently.
13. Rebooted motors, launched `kuavo-rl-opensource` — drifted right, could basically walk, then fell at the end.
14. Launched `kuavo-ros-opensource-beta` directly — fell immediately upon standing up; a long countersunk screw fell out and was reinstalled.
15. Rebooted motors, launched `kuavo-ros-opensource-beta` — forward walking was very unstable with a very low standing height, and it eventually fell (log timestamp: `~/.ros/stdout/2025-03-10_17-57-33`).
16. Rebooted motors, launched `kuavo-ros-opensource-beta` — motor 9's encoder stopped returning readings altogether and could not start (log timestamp: `~/.ros/stdout/2025-03-10_17-59-56`).

![Execution latency on the real robot](/figures/robotics/real/leju/leju_debug_log/tb_logger_leju_down_real.png)

### 2025.3.11
#### Morning
Arrived at Qujiang at 10:30 to start debugging.

Recalibrated the robot following the [Robot Joint Calibration Guide](https://kuavo.lejurobot.com/beta_manual/basic_usage/kuavo-ros-control/docs/3%E8%B0%83%E8%AF%95%E6%95%99%E7%A8%8B/%E6%9C%BA%E5%99%A8%E4%BA%BA%E5%85%B3%E8%8A%82%E6%A0%87%E5%AE%9A/).

```bash
# Run calibration
source devel/setup.bash
roslaunch humanoid_controllers load_kuavo_real.launch cali:=true cali_leg:=true cali_arm:=true

# Output displayed:
0000012766: Slave 1 actual position 13.7060546,Encoder 89824.0000000
0000012776: Rated current 39.6000000
0000012786: Slave 2 actual position -0.4518127,Encoder -1645.0000000
0000012796: Rated current 11.7900000
0000012806: Slave 3 actual position 24.7090759,Encoder 89963.0000000
0000012816: Rated current 42.4300000
0000012826: Slave 4 actual position -1.4784240,Encoder -9689.0000000
0000012836: Rated current 42.4300000
0000012846: Slave 5 actual position 5.2983093,Encoder 69446.0000000
0000012856: Rated current 8.4900000
0000012866: Slave 6 actual position 6.0652160,Encoder 79498.0000000
0000012876: Rated current 8.4900000
0000012887: Slave 7 actual position 16.2445068,Encoder 106460.0000000
0000012897: Rated current 39.6000000
0000012906: Slave 8 actual position -4.8746337,Encoder -17748.0000000
0000012916: Rated current 11.7900000
0000012927: Slave 9 actual position -2.0871276,Encoder -7599.0000000
0000012937: Rated current 42.4300000
0000012946: Slave 10 actual position -17.6039123,Encoder -115369.0000000
0000012956: Rated current 42.4300000
0000012966: Slave 11 actual position -3.6605835,Encoder -47980.0000000
0000012977: Rated current 8.4900000
0000012987: Slave 12 actual position 10.4799652,Encoder 137363.0000000
0000012997: Rated current 8.4900000
0000013010: Slave 13 actual position 18.7921142,Encoder 68420.0000000
0000013019: Rated current 14.9900000
0000013029: Slave 14 actual position -4.8100891,Encoder -17513.0000000
0000013039: Rated current 14.9900000

# Press c to save current offsets to ~/.config/lejuconfig/offset.csv
```
### 2025.3.15
Found that the issues were caused by a loose TX cable on the side of the robot's leg; sent the robot back to Beijing for repair.

### 2025.3.16–2025.3.19
Visited BIGAI (Beijing Institute for General Artificial Intelligence) in Beijing to learn their workflow, though their team was occupied preparing for the Zhongguancun Forum. We picked up the basics of RL training, while their group mainly worked on MPC and the RL folks weren't sure about the original training details either, so we have to figure it out on our own. The pipeline is to train in Isaac Gym / Isaac Sim, transfer to MuJoCo (Python and C++), and then deploy to the real robot once stable.

### 2025.4.1
Noticed the robot's joint calibration was still off and recalibrated it. Afterward, both the official RL and MPC controllers walked without major issues.

```bash
cd kuavo-rl-controller-xjtu
roslaunch humanoid_controllers load_kuavo_real.launch cail:=true cali_arm:=true joystick_type:=bt2
```
