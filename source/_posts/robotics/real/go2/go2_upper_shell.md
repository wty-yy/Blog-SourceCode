---
title: Go2安装3D打印上壳传感套件
hide: false
math: true
category:
  - Robotics
  - Real
tags:
  - Go2
  - 3D打印
  - MID-360
  - D435i
abbrlink: 4299
date: 2026-12-08 20:59:37
index\_img:
banner\_img:
---

为了给 Unitree Go2 稳定挂载 **Intel RealSense D435i 深度相机**、**Livox MID-360 激光雷达**与 **GL-MT3000 WiFi 路由器**，同时抵御真机训练和户外测试中的跌落与侧翻冲击，设计了 **Go2 Upper Shell V25 上壳传感套件**

全部 5 件 3D 打印结构件经全总装零干涉核验，配套提供完整工程 STEP/STL、1080p 螺丝规格爆炸装配视频以及可直接接入 `unitree_mujoco_go2` 与 `go2_rl_lab_dev` 的轻量仿真模型

| <img src="/figures/robotics/real/go2/go2_upper_shell/go2_v25_overview.jpg" alt="Go2 Upper Shell V25 虚拟总装" style="max-height: 340px; width: auto;" /> | <img src="/figures/robotics/real/go2/go2_upper_shell/go2_real_overview.jpg" alt="Go2 顶部传感套件真机装机效果" style="max-height: 340px; width: auto;" /> |
| :---: | :---: |
| V25 虚拟总装效果 | Go2 真机装机效果 |

## 上壳3D模型与爆炸装配

模型文件下载链接：[Google Drive - Go2_Upper_Shell_V25](https://drive.google.com/file/d/1LthIMkZoFdzLrTHVhqovPLc4b4bBpkKn/view?usp=sharing)，包含 V25 全套工程包 `Go2_Upper_Shell_V25`：

- `STEP/Upper_Shell_Assembly.step`：V25 全机上壳总装（45 实体，含升级后 5 件支架与五金）
- `STEP/WiFi_Rail_Assembly.step`：V25 WiFi 导轨子装配（23 实体）
- `STEP/` & `STL/` 下需打印的 5 件结构件（水密二进制 STL 共 `22 MB`）：
  - `Camera_Mount.step/.stl`：D435i 相机加强支架
  - `LiDAR_Mount.step/.stl`：MID-360 精修雷达基座
  - `LiDAR_Guard.step/.stl`：黄金平衡防滚雷达护罩（360° 零遮挡下腰环）
  - `WiFi_Triangular_Cage.step/.stl`：一体无底悬空 WiFi 保护笼
  - `WiFi_Lattice_Cover.step/.stl`：加厚齐平 WiFi 网格上盖

{% spoiler "Go2_Upper_Shell_V25 工程包目录结构" %}
```text
Go2_Upper_Shell_V25/
├── README.md                                              # 结构升级总览、BOM 与切片指南
├── Go2_V25_Exploded_Assembly_Fastener_Labels_1080p.mp4    # V25 螺丝规格爆炸装配视频（1080p 24fps，7 页 49s）
├── STEP/                                                  # 工程 CAD（OpenCASCADE B-Rep STEP）
│   ├── Upper_Shell_Assembly.step                          # V25 全机上壳总装（45 实体）
│   ├── WiFi_Rail_Assembly.step                            # V25 WiFi 导轨子装配（23 实体）
│   ├── Camera_Mount.step                                  # V25 相机支架
│   ├── LiDAR_Mount.step                                   # V25 精修雷达基座
│   ├── LiDAR_Guard.step                                   # V25 黄金平衡防滚雷达护罩
│   ├── WiFi_Triangular_Cage.step                          # V25 一体无底悬空 WiFi 保护笼
│   └── WiFi_Lattice_Cover.step                            # V25 加厚齐平 WiFi 网格上盖
├── STL/                                                   # 3D 打印水密二进制 STL（mm 制，共 21 MB）
│   ├── Camera_Mount.stl
│   ├── LiDAR_Mount.stl
│   ├── LiDAR_Guard.stl
│   ├── WiFi_Triangular_Cage.stl
│   └── WiFi_Lattice_Cover.stl
└── Simulation/                                            # 仿真资产包（URDF + MuJoCo XML，米制轻量 STL）
    ├── v25_sim_metadata.json                              # 精确坐标、包围盒、PETG 质量与转动惯量汇总
    ├── URDF/
    │   ├── go2_with_d435i_mid360_v25.urdf                 # 对齐 go2_rl_lab_dev
    │   └── meshes/                                        # 原机 .dae + 10 件轻量二进制 STL（4.7 MB）
    └── MuJoCo/
        ├── go2_d435i_mid360_wifi_v25.xml                  # 对齐 unitree_mujoco_go2
        ├── scene_v25.xml                                  # 独立预览场景
        └── assets/                                        # 原机 .obj + 10 件轻量二进制 STL（4.7 MB）
```
{% endspoiler %}

最终全机爆炸装配体与全部螺丝规格标注动画如下：

{%
    dplayer
    "url=/figures/robotics/real/go2/go2_upper_shell/Go2_V25_Exploded_Assembly_Fastener_Labels_1080p.mp4"
    "loop=yes"
    "theme=#FADFA3"
    "autoplay=false"
    "screenshot=true"
    "hotkey=true"
    "preload=auto"
    "lang=zh-cn"
    "mutex=true"
    "code=player.volume(0,true,true);player.video.muted=true;player.video.defaultMuted=true;player.video.playsInline=true;player.video.setAttribute('muted','');player.video.setAttribute('playsinline','');player.play();"
%}

## 安装所需配件与五金汇总

### 核心传感与电子配件

| 配件 | 数量 | 链接 | 参考价格<br><span style="white-space:nowrap">(2026-12-08)</span> | 说明 |
| :--- | :---: | :---: | :---: | :--- |
| Intel RealSense D435i 深度相机 | 1 | - | - | 前置斜置 `-32°` 安装 |
| Livox MID-360 激光雷达 | 1 | - | - | 顶部居中安装，雷达后侧预留 `30×17.2 mm` 航空线缆门洞 |
| MID-360 航插一分三线（300mm，未注塑） | 1 | [淘宝](https://e.tb.cn/h.jI5tPkYlttoK94k?tk=XwSd6kcxxny) | 98 | OUKD 雷达数据/电源线，连接 MID-360 |
| GL.iNet GL-MT3000 Wi-Fi 路由器（无适配器） | 1 | [淘宝](https://e.tb.cn/h.jb1I528XyHwlify?tk=vCWITHa49ZX) | 414 | 横置散热底面朝上、天线折叠，网络配置参考 [G1 背包 MT3000 配置](/posts/4046/#mt3000配置) |
| 腾达 AX900 无线网卡（WiFi6 双频） | 1 | [京东](https://3.cn/3f-kPUTB?jkl=@YAUJm1er5p@) | 59 | 插在 Go2 拓展坞尾部 USB 口，用于拓展坞连接机背 MT3000 路由器 |
| TYPE-C 公头带线（2P 焊线） | 1 | [淘宝](https://e.tb.cn/h.jGpSNEbfXiflN3k?tk=wGP96kcBGvc) | 2.99 | 需自行与 XT30 公头焊接在一起，接入 Go2 拓展坞 `5V 3A` 口为 MT3000 供电 |
| XT30 公头 | 2 | - | - | 1 颗与 TYPE-C 公头焊接接 `5V 3A` 给 MT3000 供电，1 颗焊在 MID-360 航插电源线接 `12V 3A` |

### 紧固五金 BOM 明细

全部螺钉均采用 **内六角圆柱头螺钉（DIN 912）**，标准粗牙（`M3×0.5` / `M4×0.7`），螺钉长度不含头部，合计 **26 颗螺钉 + 8 颗 M3 普通六角螺母 + 4 颗 M4 方形导轨滑块螺母**（不含设备与狗身内部原厂紧固件）：

| 序号 | 连接位置 | 规格 × 数量 | 配套螺母 / 装配核实说明 |
| :---: | :--- | :--- | :--- |
| 1 | 相机 → 相机支架 | `M3×12 × 2` | 不配螺母；沉孔深 `2.2 mm`，实测相机孔深不顶底 |
| 2 | MID-360 → 雷达基座 | `M3×10 × 4` | 不配螺母；基座夹持厚度 `6 mm`（旋入 `4 mm` < 官方 `5 mm` 孔深） |
| 3 | 雷达护罩 → 雷达基座 | `M3×10 × 4` | **M3 普通六角螺母 × 4**（沿基座竖直捕获槽向下插入） |
| 4 | WiFi 网格上盖 → 保护笼 | `M3×12 × 4`（兼容 `M3×14`） | **M3 普通六角螺母 × 4**（从保护笼**前后外侧面**水平滑入 `Z=77.75–80.75` 槽） |
| 5 | WiFi 保护笼底座 → 铝导轨 | `M4×10 × 4` | **适配导轨的 M4 方形滑块螺母 × 4**（对边 `6.64–7 mm`，厚优先 `~3 mm`） |
| 6 | 相机支架 → 狗身 | `M3×25 × 4` | 不配螺母；实装确认孔深 |
| 7 | 雷达基座 → 狗身 | `M3×35 × 4` | 不配螺母；左后低位（夹持厚 `~4 mm`）规格相同，**务必先插 USB 再装螺丝** |

### 实机装配与接线说明

下图左侧为整套传感支架在 Go2 真机上的装机走线总览，右侧为尾部拓展坞 4 路接口的实拍放大标注（点击任意图片可放大查看高清细节）：

| ![Go2 顶部传感套件实机装机与接线标注](/figures/robotics/real/go2/go2_upper_shell/go2_real_wiring.jpg) | ![Go2 尾部拓展坞接口接线放大标注](/figures/robotics/real/go2/go2_upper_shell/go2_rear_ports_detail.jpg) |
| :---: | :---: |
| 整机顶部装机效果与走线总览 | 尾部拓展坞 4 路接口接线放大细节 |

具体接线路径如下：

1. **D435i 深度相机**：前置斜置 `-32°` 固定在相机支架上，相机右侧引出的 USB 数据线经机头走线贴固定后绕到左后方，穿入雷达基座 USB 槽直插 Go2 拓展坞前侧 Type-C 全功能口（安装雷达基座左后低位 `M3×35` 螺丝前务必先插好该线）
2. **尾部 `RJ45` 网口**：接 **MID-360 航插一分三线**的橙/绿双绞网线，由 Go2 拓展坞直连读取激光雷达点云
3. **尾部 `5V 3A` XT30 口**：接自制的 **2P TYPE-C 公头焊 XT30 公头**（红黑细线沿 WiFi 保护笼左侧走线），给机背横置的 **GL-MT3000 路由器** 供电
4. **尾部 `12V 3A` XT30 口**：接 **MID-360 航插一分三线**的红黑粗电源线（焊 XT30 公头），给激光雷达供电
5. **尾部 `USB` 接口**：直插 **腾达 AX900 WiFi6 双频无线网卡**，用于 Go2 拓展坞无线连接机背上的 GL-MT3000 路由器

## Bambu Lab X1C 3D 打印切片参数

- **首选耗材**：推荐 **`PETG-Basic`**（相比 PLA 更耐摔抗冲击、层间韧性高且耐户外日晒与路由器/雷达发热，搭配双面纹理 PEI 板免涂胶直打；参考喷嘴 `250–255℃`、热床 `70–80℃`）；也可用 `PLA-Basic` 验证装机
- **结构打印通用黄金配方**：
  - **强度**：墙层数（Wall loops）= **`6`**、顶部壳体层数 = **`5`**、底部壳体层数 = **`5`**、稀疏填充密度 = **`35%`（螺旋体 Gyroid）**；相机支架与雷达护罩等小体积高受力件建议将填充拉高至 **`85%–100%`**，外墙速度 `≤ 120 mm/s`
  - **支撑**：开启树状（自动）支撑，阈值角度 `30°`，勾选 **“仅在打印板生成”**
  - **冷却（极关键）**：在耗材丝设置 → 冷却模式中，**务必将辅助部件冷却风扇（Aux Fan）提速至 `0%`**，防止吹偏大面积底面导致翘边或层间结合力骤降

| ![Bambu Studio 强度参数设置](/figures/robotics/real/go2/go2_upper_shell/bambu_strength.jpg) | ![Bambu Studio 树状支撑设置](/figures/robotics/real/go2/go2_upper_shell/bambu_support.jpg) |
| :---: | :---: |
| 强度：6 层墙、顶/底 5 层、35% 螺旋体填充 | 支撑：树状(自动) + 仅在打印板生成 |

<p><img src="/figures/robotics/real/go2/go2_upper_shell/bambu_cooling.jpg" alt="Bambu Studio 耗材丝冷却模式关闭辅助风扇" style="max-width: 680px; width: 100%;" /></p>

## 仿真模型（URDF & MuJoCo XML）

工程包 `Simulation/` 目录提供了与真机 V25 几何和惯性参数对齐的自包含仿真资产包，已通过 **MuJoCo 3.4.0 `compile` 零报错验证**：

- **在线快速预览**：直接打开 [Robot Viewer](https://viewer.robotsfan.com/)，将 `Simulation/URDF` 或 `Simulation/MuJoCo` 整个文件夹拖入网页即可交互预览模型与碰撞体
- **轻量水密二进制 STL（米制、`base` 坐标系、局部中心归零）**：5 件 V25 新支架均从 STEP 曲率自适应减面为 `4,500–8,000` 面标准 Binary STL（单件仅 `220–391 KB`，5 件合计 `1.66 MB`，全套 10 件顶装网格合计 `4.7 MB`）
- **基础几何体碰撞包络（避免复杂网格碰撞拖帧）**：
  - `d435i_collision`：斜置 `-32°` 长方体
  - `camera_mount_collision` / `lidar_mount_collision` / `expansion_dock_collision`：各 1 个紧贴长方体
  - `lidar_guard`：底部 360° 防滚下腰环 `box` + 顶部包裹四条深肋拱腿的平滑滚翻 `sphere`（半径 `0.062 m`，利于倒地起身策略平滑滚转）
  - `wifi_cage_collision`：1 个齐平长方体，完整包覆 V25 护笼与加厚 `8.7 mm` 上盖（`Z_base ∈ [0.08552, 0.13645] m`）

快速接入与本地预览方式：

```bash
# 1. unitree_mujoco_go2：复制 Simulation/MuJoCo/go2_d435i_mid360_wifi_v25.xml
#    与 assets/camera_and_lidar/*.stl 到 unitree_robots/go2/ 对应路径，在地形 XML 中 include 即可

# 2. go2_rl_lab_dev：复制 Simulation/URDF/go2_with_d435i_mid360_v25.urdf
#    与 meshes/camera_and_lidar/*.stl 到 source/go2_rl_lab/go2_rl_lab/assets/urdf/（保留全部原 link 命名）

# 3. 本地用 MuJoCo 独立打开预览场景
/path/to/mujoco-3.4.0/bin/simulate Go2_Upper_Shell_V25/Simulation/MuJoCo/scene_v25.xml
```

## Wi-Fi 无线组网与低延迟连接

整套机载网络采用 **“传感器有线直连 + 控制端经 MT3000 无线互通”** 的架构，整体拓扑如下：

![Go2 机载传感直连与 MT3000 无线组网拓扑](/figures/robotics/real/go2/go2_upper_shell/go2_network_topology.png)

- **拓展坞无线接入 MT3000**：将 **腾达 AX900 无线网卡**（芯片 `AIC 8800D80`，硬件支持 5 GHz `80 MHz / 600.4 Mb/s`）插在 Go2 拓展坞尾部 `USB` 口，在拓展坞系统内无线连接机背的 **GL-MT3000**（`5 GHz` 频段）
- **电脑 / 手机同网互通**：电脑与手机直接连接同一个 **GL-MT3000** Wi-Fi 后，即可与 Go2 拓展坞处于同一局域网并直接互访（SSH、ROS 调试与控制）；路由器 IP 网段（Go2 保持默认 `192.168.8.1` 以避开拓展坞有线 `192.168.123.x` 网段）与 5 GHz 无线详细图解参考 [G1 背包 MT3000 配置](/posts/4046/#5ghz防dfs静默与低延迟配置)
- **关键注意（避免点云高延迟）**：**Livox MID-360 必须通过网线直连 Go2 拓展坞尾部 `RJ45` 网口**，切勿把 MID-360 接到 MT3000 上经路由器转发，否则会导致雷达点云出现明显的高延迟与抖动

### 5GHz低延迟防掉速调优（实测提速近 4 倍）

与 G1（机载网线直连 MT3000）不同，Go2 拓展坞与控制端电脑**均通过腾达 AX900 无线连接 MT3000**，属于无线双跳共享空口，一旦 MT3000 开机触发默认 `160 MHz` 的 DFS 雷达静默（搜不到 5G 导致双端回落 2.4G），或者机载/电脑端开启了 Wi-Fi 省电休眠，延迟会飙升至数百毫秒、SSH 下载掉到 `~5 MB/s`

推荐按以下两步完成一次性固化：

1. **MT3000 路由器端（后台 `http://192.168.8.1` → 无线 → 主网络）**：关闭 `2.4 GHz` 开关 → 将 `5 GHz` 频宽先改为 **`80 MHz`**，再把信道锁定为非 DFS 高段 **`149`（`5745 MHz`）**（避开 `52–64` DFS 雷达静默）→ 点「应用」后**务必点右上角 `⏻` 重启一次路由器**让 MT7981 无线射频真正切换到 `5745 MHz`（完整原理与界面截图见 [G1 背包 MT3000 5GHz 防 DFS 配置](/posts/4046/#5ghz防dfs静默与低延迟配置)）
2. **Go2 拓展坞 + 控制端 Ubuntu 双端固定 5G 高优先级并关闭省电**：在 Go2 拓展坞与控制端电脑上分别执行以下命令（将 `<MT3000-5G-SSID>` 与 `wlan0` 替换为实际热点名和网卡名）

```bash
# 1. 提高 5 GHz 热点自动连接优先级并关闭 Wi-Fi 省电（powersave=2 表示禁用）
sudo nmcli con mod "<MT3000-5G-SSID>" connection.autoconnect yes connection.autoconnect-priority 100 802-11-wireless.powersave 2
# 取消 2.4 GHz 热点自动连接，防止开机误回落
sudo nmcli con mod "<MT3000-2.4G-SSID>" connection.autoconnect no connection.autoconnect-priority 0

# 2. 立即关闭当前无线接口省电并核验已连在 5745 MHz（信道 149）
sudo iw dev wlan0 set power_save off
iw dev wlan0 link && iw dev wlan0 get power_save
```

调优前后在同一套 **Go2 拓展坞（AX900）↔ MT3000 ↔ Ubuntu 电脑（AX900）** 链路上的实测对比如下：

| 实测指标 | 改造前（默认 160 MHz DFS 信道 64 / 回落 2.4G） | 改造后（5G `80 MHz` 非 DFS 信道 `149` + 关省电） |
| :--- | :--- | :--- |
| 通电冷启动 5G 建连 | 触发 DFS 雷达静默，最长需等 ~10 分钟搜不到 5G | 通电秒出 5G，双端自动秒连 `5745 MHz` |
| Go2 协商速率 (`AIC 8800D80`) | `143.3 Mb/s`（回落 2.4G 20 MHz） | 满速 **`600.4 Mb/s`**（`HE-MCS 11, 1×1, 80 MHz`） |
| Go2 → MT3000 延迟 | 平均 `217 ms` | **`0.80 ms`**（抖动 `0.02 ms`） |
| 电脑 → MT3000 延迟 | 平均 `128 ms` | **`0.66 ms`**（抖动 `0.02 ms`） |
| 电脑 → Go2 延迟 | 最高 `558 ms` | **`1.74 ms`**（0% 丢包） |
| Go2 → 电脑 SSH 下载速率 | `~5.2 MB/s` | **`19.4 MB/s`**（提升近 **4 倍**，接近 1×1 80 MHz 无线双跳理论上限） |
