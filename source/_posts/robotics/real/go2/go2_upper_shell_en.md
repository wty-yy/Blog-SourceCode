---
title: Installing a 3D-Printed Upper Shell Sensor Kit on Unitree Go2
hide: true
lang: en
math: true
category:
  - Robotics
  - Real
tags:
  - Go2
  - 3D打印
  - MID-360
  - D435i
abbrlink: 4299-en
date: 2026-12-08 20:59:37
index_img:
banner_img:
---

To securely mount an **Intel RealSense D435i depth camera**, a **Livox MID-360 LiDAR**, and a **GL.iNet GL-MT3000 Wi-Fi router** on the Unitree Go2 while protecting them from drops and rollovers during real-world RL training and outdoor tests, I designed the **Go2 Upper Shell V25 sensor kit**.

All five 3D-printed structural parts have been interference-checked against the full assembly. The package includes complete STEP/STL CAD models, a 1080p exploded assembly animation with fastener callouts, and lightweight simulation assets ready for `unitree_mujoco_go2` and `go2_rl_lab_dev`.

| <img src="/figures/robotics/real/go2/go2_upper_shell/go2_v25_overview_en.jpg" alt="Go2 Upper Shell V25 CAD Assembly" style="max-height: 340px; width: auto;" /> | <img src="/figures/robotics/real/go2/go2_upper_shell/go2_real_overview.jpg" alt="Go2 Upper Shell V25 Real-World Installation" style="max-height: 340px; width: auto;" /> |
| :---: | :---: |
| V25 CAD Assembly Overview | Real-World Installation on Go2 |

## 3D CAD Models & Exploded Assembly

Download the full `Go2_Upper_Shell_V25` engineering package here: [Google Drive - Go2_Upper_Shell_V25](https://drive.google.com/file/d/1LthIMkZoFdzLrTHVhqovPLc4b4bBpkKn/view?usp=sharing):

- `STEP/Upper_Shell_Assembly.step`: Full V25 upper shell assembly (45 solids, including all 5 upgraded brackets and fasteners).
- `STEP/WiFi_Rail_Assembly.step`: V25 Wi-Fi rail sub-assembly (23 solids).
- 5 printable parts under `STEP/` & `STL/` (watertight binary STLs, `22 MB` total):
  - `Camera_Mount.step/.stl`: Reinforced D435i camera bracket.
  - `LiDAR_Mount.step/.stl`: Refined MID-360 LiDAR base mount.
  - `LiDAR_Guard.step/.stl`: Rollover-resistant LiDAR guard with a 360° zero-occlusion lower ring.
  - `WiFi_Triangular_Cage.step/.stl`: One-piece open-bottom suspended Wi-Fi protective cage.
  - `WiFi_Lattice_Cover.step/.stl`: Thickened flush-mounted Wi-Fi lattice top cover.

{% spoiler "Go2_Upper_Shell_V25 Package Directory Structure" %}
```text
Go2_Upper_Shell_V25/
├── README.md                                              # Upgrade summary, BOM, and slicing guide
├── Go2_V25_Exploded_Assembly_Fastener_Labels_1080p.mp4    # V25 exploded assembly video with fastener specs (1080p 24fps, 49s)
├── STEP/                                                  # Engineering CAD (OpenCASCADE B-Rep STEP)
│   ├── Upper_Shell_Assembly.step                          # Full V25 upper shell assembly (45 solids)
│   ├── WiFi_Rail_Assembly.step                            # V25 Wi-Fi rail sub-assembly (23 solids)
│   ├── Camera_Mount.step                                  # V25 camera bracket
│   ├── LiDAR_Mount.step                                   # V25 LiDAR base mount
│   ├── LiDAR_Guard.step                                   # V25 rollover-resistant LiDAR guard
│   ├── WiFi_Triangular_Cage.step                          # V25 one-piece suspended Wi-Fi cage
│   └── WiFi_Lattice_Cover.step                            # V25 thickened flush Wi-Fi lattice cover
├── STL/                                                   # Watertight binary STLs for 3D printing (mm, 21 MB total)
│   ├── Camera_Mount.stl
│   ├── LiDAR_Mount.stl
│   ├── LiDAR_Guard.stl
│   ├── WiFi_Triangular_Cage.stl
│   └── WiFi_Lattice_Cover.stl
└── Simulation/                                            # Simulation package (URDF + MuJoCo XML, metric lightweight STLs)
    ├── v25_sim_metadata.json                              # Exact poses, bounding boxes, PETG masses, and inertia tensors
    ├── URDF/
    │   ├── go2_with_d435i_mid360_v25.urdf                 # Aligned with go2_rl_lab_dev
    │   └── meshes/                                        # Original .dae + 10 lightweight binary STLs (4.7 MB)
    └── MuJoCo/
        ├── go2_d435i_mid360_wifi_v25.xml                  # Aligned with unitree_mujoco_go2
        ├── scene_v25.xml                                  # Standalone preview scene
        └── assets/                                        # Original .obj + 10 lightweight binary STLs (4.7 MB)
```
{% endspoiler %}

Exploded assembly animation with full fastener callouts:

{%
    dplayer
    "url=/figures/robotics/real/go2/go2_upper_shell/Go2_V25_Exploded_Assembly_Fastener_Labels_1080p.mp4"
    "loop=yes"
    "theme=#FADFA3"
    "autoplay=false"
    "screenshot=true"
    "hotkey=true"
    "preload=auto"
    "lang=en"
    "mutex=true"
    "code=player.volume(0,true,true);player.video.muted=true;player.video.defaultMuted=true;player.video.playsInline=true;player.video.setAttribute('muted','');player.video.setAttribute('playsinline','');player.play();"
%}

## Parts & Fastener BOM

### Core Sensors & Electronics

| Component | Qty | Link | Ref. Price (CNY)<br><span style="white-space:nowrap">(2026-12-08)</span> | Notes |
| :--- | :---: | :---: | :---: | :--- |
| Intel RealSense D435i Depth Camera | 1 | - | - | Front-mounted at `-32°` downward tilt |
| Livox MID-360 LiDAR | 1 | - | - | Center-top mounted; rear cutout `30×17.2 mm` reserved for aviation cable |
| MID-360 3-in-1 Aviation Cable (300 mm, unmolded) | 1 | [Taobao](https://e.tb.cn/h.jI5tPkYlttoK94k?tk=XwSd6kcxxny) | 98 | OUKD data & power harness for MID-360 |
| GL.iNet GL-MT3000 Wi-Fi Router (no adapter) | 1 | [Taobao](https://e.tb.cn/h.jb1I528XyHwlify?tk=vCWITHa49ZX) | 414 | Mounted flat with heatsink facing up and antennas folded; see [G1 Backpack MT3000 Setup](/posts/4046-en/#mt3000-router-configuration) |
| Tenda AX900 USB Wi-Fi 6 Dual-Band Adapter | 1 | [JD](https://3.cn/3f-kPUTB?jkl=@YAUJm1er5p@) | 59 | Plugs into the Go2 expansion dock rear USB port to link wirelessly to the MT3000 |
| 2-Pin USB Type-C Male Pigtail Cable | 1 | [Taobao](https://e.tb.cn/h.jGpSNEbfXiflN3k?tk=wGP96kcBGvc) | 2.99 | Solder to an XT30 male plug and connect to the dock `5V 3A` port to power the MT3000 |
| XT30 Male Plug | 2 | - | - | 1 soldered to the Type-C cable (`5V 3A` → MT3000); 1 soldered to the MID-360 power lead (`12V 3A`) |

### Fastener BOM

All bolts are **DIN 912 socket head cap screws** with standard coarse threads (`M3×0.5` / `M4×0.7`, length excluding head), totaling **26 screws + 8 M3 standard hex nuts + 4 M4 square rail T-nuts** (excluding factory hardware inside the sensors and robot body):

| # | Joint | Spec × Qty | Matching Nuts & Fit Notes |
| :---: | :--- | :--- | :--- |
| 1 | Camera → Camera Mount | `M3×12 × 2` | No nuts; `2.2 mm` counterbore depth verified not to bottom out in camera threads |
| 2 | MID-360 → LiDAR Mount | `M3×10 × 4` | No nuts; `6 mm` clamp thickness (`4 mm` thread engagement < `5 mm` official depth) |
| 3 | LiDAR Guard → LiDAR Mount | `M3×10 × 4` | **M3 standard hex nut × 4** (drop vertically into captive slots in the LiDAR mount) |
| 4 | Wi-Fi Lattice Cover → Cage | `M3×12 × 4` (fits `M3×14`) | **M3 standard hex nut × 4** (slide horizontally into `Z=77.75–80.75` slots from the **front/rear outer walls**) |
| 5 | Wi-Fi Cage Base → Aluminum Rail | `M4×10 × 4` | **Rail-compatible M4 square slider nut × 4** (`6.64–7 mm` across flats, `~3 mm` thick preferred) |
| 6 | Camera Mount → Go2 Body | `M3×25 × 4` | No nuts; thread depth verified on hardware |
| 7 | LiDAR Mount → Go2 Body | `M3×35 × 4` | No nuts; rear-left low boss (`~4 mm` grip) uses the same bolt — **plug in the D435i USB cable before tightening** |

### Real-World Assembly & Wiring Guide

Left: top-down overview of the assembled sensor kit and cable routing on Go2. Right: close-up callouts of the four rear expansion dock ports (click any image to zoom):

| ![Go2 Upper Shell Real-World Assembly & Wiring Overview](/figures/robotics/real/go2/go2_upper_shell/go2_real_wiring_en.jpg) | ![Go2 Rear Expansion Dock Port Wiring Close-Up](/figures/robotics/real/go2/go2_upper_shell/go2_rear_ports_detail_en.jpg) |
| :---: | :---: |
| Full Upper Shell Assembly & Cable Routing Overview | Rear Expansion Dock 4-Port Wiring Close-Up |

Detailed wiring path:

1. **D435i Depth Camera**: Mounted at `-32°` on the front camera bracket. Its USB cable exits the right side, wraps neatly across the nose to the rear-left, passes through the LiDAR mount USB slot, and plugs directly into the front full-featured Type-C port of the Go2 expansion dock (plug this cable in **before** installing the rear-left `M3×35` LiDAR mount screw).
2. **Rear `RJ45` Ethernet Port**: Connects to the orange/green twisted pair from the **MID-360 3-in-1 aviation cable** so the Go2 expansion dock reads LiDAR point clouds directly.
3. **Rear `5V 3A` XT30 Port**: Connects to the custom-soldered **2P Type-C male → XT30 male** cable (thin red/black wires routed along the left side of the Wi-Fi cage) to power the **GL-MT3000 router**.
4. **Rear `12V 3A` XT30 Port**: Connects to the thick red/black power leads of the **MID-360 3-in-1 aviation cable** (soldered to an XT30 male plug) to power the LiDAR.
5. **Rear `USB` Port**: Directly hosts the **Tenda AX900 Wi-Fi 6 dual-band USB adapter**, linking the Go2 expansion dock wirelessly to the onboard GL-MT3000 router.

## Bambu Lab X1C 3D Printing Parameters

- **Preferred Filament**: **`PETG-Basic`** is recommended over PLA for better drop/impact toughness, stronger layer adhesion, and higher heat resistance outdoors and near the router/LiDAR (prints directly on a textured PEI plate without glue; reference nozzle `250–255°C`, bed `70–80°C`). `PLA-Basic` is fine for test fitting.
- **Structural Print Profile**:
  - **Strength**: Wall loops = **`6`**, Top shell layers = **`5`**, Bottom shell layers = **`5`**, Sparse infill = **`35%` (Gyroid)**. For compact high-load parts such as the camera mount and LiDAR guard, raise infill to **`85%–100%`** with outer wall speed `≤ 120 mm/s`.
  - **Support**: Enable `Tree (auto)` support, threshold angle `30°`, and check **"On build plate only"**.
  - **Cooling (Critical)**: In Filament Settings → Cooling, **set the Auxiliary Part Cooling Fan (Aux Fan) to `0%`** to prevent warping large flat bases or weakening layer adhesion.

| ![Bambu Studio Strength Settings](/figures/robotics/real/go2/go2_upper_shell/bambu_strength.jpg) | ![Bambu Studio Tree Support Settings](/figures/robotics/real/go2/go2_upper_shell/bambu_support.jpg) |
| :---: | :---: |
| Strength: 6 walls, 5 top/bottom layers, 35% Gyroid infill | Support: Tree (auto) + On build plate only |

<p><img src="/figures/robotics/real/go2/go2_upper_shell/bambu_cooling.jpg" alt="Bambu Studio Filament Cooling - Disable Aux Fan" style="max-width: 680px; width: 100%;" /></p>

## Simulation Models (URDF & MuJoCo XML)

The `Simulation/` folder provides self-contained simulation assets aligned with V25 hardware geometry and PETG inertia properties, verified with **zero errors under MuJoCo 3.4.0 `compile`**:

- **Instant Online Preview**: Open [Robot Viewer](https://viewer.robotsfan.com/) and drag-and-drop either the entire `Simulation/URDF` or `Simulation/MuJoCo` folder directly into the browser to inspect the robot and collision primitives interactively.
- **Lightweight Watertight Binary STLs (metric, `base` frame, centered)**: All 5 V25 brackets are curvature-adaptively decimated from STEP to `4,500–8,000` triangles (`220–391 KB` each, `1.66 MB` for the 5 brackets, `4.7 MB` for all 10 top-mounted meshes).
- **Primitive Collision Envelopes (high simulation FPS)**:
  - `d435i_collision`: `-32°` tilted box.
  - `camera_mount_collision` / `lidar_mount_collision` / `expansion_dock_collision`: 1 tight-fitting box each.
  - `lidar_guard`: 360° rollover lower-ring `box` + smooth top rollover `sphere` (radius `0.062 m`) enclosing the four arched ribs to aid recovery policies during rollovers.
  - `wifi_cage_collision`: 1 flush box covering both the V25 cage and thickened `8.7 mm` top cover (`Z_base ∈ [0.08552, 0.13645] m`).

Quick integration and local preview commands:

```bash
# 1. unitree_mujoco_go2: copy Simulation/MuJoCo/go2_d435i_mid360_wifi_v25.xml
#    and assets/camera_and_lidar/*.stl into unitree_robots/go2/, then include it in your scene XML

# 2. go2_rl_lab_dev: copy Simulation/URDF/go2_with_d435i_mid360_v25.urdf
#    and meshes/camera_and_lidar/*.stl into source/go2_rl_lab/go2_rl_lab/assets/urdf/ (all original link names preserved)

# 3. Open the standalone preview scene locally in MuJoCo
/path/to/mujoco-3.4.0/bin/simulate Go2_Upper_Shell_V25/Simulation/MuJoCo/scene_v25.xml
```

## Wi-Fi Networking & Low-Latency Topology

The onboard network follows a **"wired sensor direct-attach + wireless control via MT3000"** topology:

![Go2 Onboard Direct Sensor & MT3000 Wireless Network Topology](/figures/robotics/real/go2/go2_upper_shell/go2_network_topology_en.png)

- **Expansion Dock → MT3000 (Wireless)**: Plug the **Tenda AX900 USB Wi-Fi adapter** (`AIC 8800D80` chipset, up to 5 GHz `80 MHz / 600.4 Mb/s`) into the rear `USB` port of the Go2 expansion dock and connect it to the onboard **GL-MT3000** (`5 GHz` band).
- **PC / Phone ↔ Go2 (Same LAN)**: Connect your laptop and smartphone to the same **GL-MT3000** Wi-Fi so all devices share one LAN and communicate directly over SSH / ROS. Keep the MT3000 on its default `192.168.8.1` subnet (avoiding the dock's wired `192.168.123.x` subnet), and see [G1 Backpack MT3000 5 GHz Setup](/posts/4046-en/#5-ghz-non-dfs-low-latency-wi-fi-setup) for detailed router screenshots and relay options.
- **Critical Note (Avoid High LiDAR Latency)**: **Always wire the Livox MID-360 directly into the Go2 expansion dock's rear `RJ45` port.** Never route MID-360 traffic through the MT3000 router, as forwarding through the router introduces severe point-cloud latency and jitter.

### 5 GHz Low-Latency Tuning (Nearly 4× Faster in Real Benchmarks)

Unlike the Unitree G1 (where the onboard computer wires directly to the MT3000 LAN port), the Go2 expansion dock and control PC **both connect wirelessly via Tenda AX900 adapters**, forming a shared-airtime two-hop wireless link. If the MT3000 boots on its default `160 MHz` DFS radar channel (silencing 5 GHz and forcing both ends onto 2.4 GHz) or if Linux Wi-Fi power-save remains enabled, latency spikes to hundreds of milliseconds and SSH downloads collapse to `~5 MB/s`.

Lock in stable low-latency performance in two steps:

1. **MT3000 Router (`http://192.168.8.1` → Wireless → Main Network)**: Disable `2.4 GHz` → change `5 GHz` bandwidth to **`80 MHz`** first, then lock a non-DFS upper channel **`149` (`5745 MHz`)** (avoiding `52–64` DFS radar scans) → click Apply and **reboot the router via the top-right `⏻` button** so the MT7981 radio genuinely switches to `5745 MHz` (see [G1 Backpack MT3000 5 GHz Setup](/posts/4046-en/#5-ghz-non-dfs-low-latency-wi-fi-setup) for screenshots and background).
2. **Lock 5 GHz auto-connect & disable power-save on BOTH the Go2 expansion dock and the Ubuntu control PC** (replace `<MT3000-5G-SSID>` and `wlan0` with your actual SSID and interface name):

```bash
# 1. Prioritize 5 GHz auto-connect and disable Wi-Fi power-save (2 = disable)
sudo nmcli con mod "<MT3000-5G-SSID>" connection.autoconnect yes connection.autoconnect-priority 100 802-11-wireless.powersave 2
# Disable auto-connect on any saved 2.4 GHz profile to prevent fallback
sudo nmcli con mod "<MT3000-2.4G-SSID>" connection.autoconnect no connection.autoconnect-priority 0

# 2. Disable power-save immediately and verify 5745 MHz (Channel 149)
sudo iw dev wlan0 set power_save off
iw dev wlan0 link && iw dev wlan0 get power_save
```

Before-and-after measurements on the exact **Go2 Dock (AX900) ↔ MT3000 ↔ Ubuntu PC (AX900)** link:

| Metric | Before (Default 160 MHz DFS Ch 64 / 2.4 GHz Fallback) | After (5 GHz `80 MHz` Non-DFS Ch `149` + Power-Save Off) |
| :--- | :--- | :--- |
| Cold-Boot 5 GHz Startup | DFS radar silence (~10 min wait with no 5 GHz SSID) | Instant 5 GHz broadcast; both ends auto-connect on `5745 MHz` |
| Go2 Link Rate (`AIC 8800D80`) | `143.3 Mb/s` (2.4 GHz 20 MHz fallback) | Full **`600.4 Mb/s`** (`HE-MCS 11, 1×1, 80 MHz`) |
| Go2 → MT3000 Ping | Avg `217 ms` | **`0.80 ms`** (`0.02 ms` jitter) |
| PC → MT3000 Ping | Avg `128 ms` | **`0.66 ms`** (`0.02 ms` jitter) |
| PC → Go2 Ping | Up to `558 ms` | **`1.74 ms`** (0% packet loss) |
| Go2 → PC SSH Download | `~5.2 MB/s` | **`19.4 MB/s`** (nearly **4×** faster, near 1×1 80 MHz two-hop limit) |
