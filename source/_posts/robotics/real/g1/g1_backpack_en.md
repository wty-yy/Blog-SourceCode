---
title: Installing a 3D-Printed Wi-Fi Backpack on Unitree G1
hide: true
lang: en
math: true
abbrlink: 4046-en
date: 2026-10-13 22:27:01
index_img:
banner_img:
category:
 - Robotics
 - Real
tags:
---

To connect to the Unitree G1 reliably without relying on a phone hotspot as a relay—and to support subsequent navigation and motion control—I designed a 3D-printed backpack with GPT6 to mount a **GL.iNet GL-MT3000 Wi-Fi router** and its step-down power adapter.

## 3D Backpack CAD Model

| ![Backpack mounted on Unitree G1](/figures/robotics/real/g1/g1_backpack/backpack.jpg) | ![Total backpack weight 593.6 g](/figures/robotics/real/g1/g1_backpack/backpack_weight.jpg) |
| :---: | :---: |
| Installed Backpack View | Total Backpack Weight: 593.6 g |

STEP CAD download: [Google Drive - G1_V21_outward_base_STEP_STL_source_SC](https://drive.google.com/drive/folders/18rJCqjLlrmG2WC229zs02-ZEfO13Pmwd?usp=sharing) (includes all GPT6 modeling files; printable parts are inside the `MEASURED_PROTOTYPE` folder):

- `backbone_*.step`: Main backpack frame
- `router_cover_*.step`: Router protective cover
- `adapter_cover_*.step`: Power adapter protective cover

Onshape online 3D preview: [G1_V21_Five_Parts_and_Screws_Group.step](https://cad.onshape.com/documents/8f16b7cfd22c21bf47873dff/w/95f17b4ee3be2d568cac5252)

Final exploded assembly animation:

{%
    dplayer
    "url=/figures/robotics/real/g1/g1_backpack/G1_V21_exploded_assembly_1080p.mp4"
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

Required parts & hardware BOM:

| Component | Qty | Link | Ref. Price (CNY)<br><span style="white-space:nowrap">(2026-10-14)</span> | Notes |
| :--- | :---: | :---: | :---: | :--- |
| GL.iNet GL-MT3000 Wi-Fi Router | 1 | [Taobao](https://e.tb.cn/h.jb1I528XyHwlify?tk=vCWITHa49ZX) | 447 | - |
| 5V 3A Buck Power Adapter | 1 | [Taobao](https://e.tb.cn/h.j1AO4afSIrK77ZP?tk=MT4UTHasilk) | 21 | Steps down the G1 12V power port to 5V |
| USB Type-C Male Pigtail Cable | 1 | [Taobao](https://e.tb.cn/h.jY8Dl4RnsF4BYxn?tk=9xKgTHaHDr6) | 2.42 | Powers the MT3000 router |
| XT30 Male Plug | 1 | - | - | Connects to G1 power output |
| Ethernet Cable | 1 | - | - | Connects G1 and MT3000 LAN port |
| `M6×22` Screws, M6 Nuts, M6 Washers | 8 | - | - | Secures all protective covers |
| `M6×30` Screws | 4 | - | - | Mounts the backpack to the back of G1 |

Solder an XT30 male plug to the input side of the 5V 3A buck adapter and plug it into the center G1 power port (as shown below). Solder the USB Type-C male pigtail to the adapter output to power the MT3000 router, and connect the router's LAN port to G1's Ethernet port to finish installation:

| ![Backpack installed on G1](/figures/robotics/real/g1/g1_backpack/backpack_on_g1.jpg) | ![G1 power and Ethernet wiring](/figures/robotics/real/g1/g1_backpack/backpack_on_g1_2.jpg) |
| :---: | :---: |
| Backpack Mounted on G1 | G1 Wiring Connections |

## MT3000 Router Configuration

### LAN IP & Port Forwarding

Set the MT3000 LAN IP address to `192.168.123.1` so all onboard G1 devices on the `192.168.123.0/24` subnet are directly reachable and discoverable (for the Go2 upper-shell wireless topology, where the MID-360 and robot body already occupy the expansion dock's wired `192.168.123.x` subnet, keep the MT3000 on its default `192.168.8.1`).

Alternatively, for **Port Forwarding** in Repeater mode, connect the MT3000 wirelessly to another local LAN router and forward G1's SSH port (`192.168.123.164:22`) to the MT3000 WAN interface so your PC can connect to G1 through the MT3000's LAN IP. See [Connection Speed Benchmark](#connection-speed-benchmark) below for details.

| ![MT3000 LAN IP Configuration](/figures/robotics/real/g1/g1_backpack/MT3000局域网ip配置.png) | ![MT3000 Port Forwarding Configuration](/figures/robotics/real/g1/g1_backpack/MT3000端口转发配置.png) |
| :---: | :---: |
| MT3000 LAN IP Configuration | MT3000 Port Forwarding Configuration |

### 5 GHz Non-DFS & Low-Latency Wi-Fi Setup

> This section applies equally to both the **Unitree G1 backpack** and **Unitree Go2 upper shell** GL-MT3000 setups and is strongly recommended on initial deployment.

Out of the box, the GL-MT3000 defaults to **`Auto` channel + `160 MHz` bandwidth** on 5 GHz, which triggers a major **DFS radar wait** pitfall on robots: in regions like China (`CN`), the upper non-DFS 5 GHz band (`149–161`) is only `80 MHz` wide and cannot form a `160 MHz` channel, so the channel dropdown caps at `64` and forces the router onto the lower `36–64` range—inevitably bonding DFS radar channels `52–64`. Every cold boot requires a mandatory **1–10 minute silent radar scan** during which no 5 GHz SSID is broadcast (and false radar detection mid-session drops connections), causing laptops and robots to fall back onto congested 2.4 GHz (high jitter, downloads dropping to ~5 MB/s).

In the router admin panel under **Wireless → Main Network**, apply these four steps (applies to both G1 and Go2 MT3000 setups):

1. **Turn off `2.4 GHz`**: If your control PC, phone, and onboard adapter all support 5 GHz, disable 2.4 GHz completely so devices can never fall back to 2.4 GHz on boot (re-enable only if you have legacy 2.4 GHz-only hardware).
2. **Switch 5 GHz Bandwidth to `80 MHz` first**: Changing bandwidth from `160 MHz` to `80 MHz` unlocks the upper non-DFS channels (`149 / 153 / 157 / 161`) in the dropdown. Compact 1×1 USB Wi-Fi 6 adapters (such as Tenda AX900 / `AIC 8800D80`) top out at `80 MHz` (`600.4 Mb/s`) in hardware anyway, while 2×2 smartphones still negotiate `1201 Mb/s` (`~80–100 MB/s` real throughput) with zero practical loss.
3. **Lock a non-DFS 5 GHz Channel (`149` / `5745 MHz`)**: Set `TX Power: Max`, `Wi-Fi Mode: 11a/n/ac/ax`, `Bandwidth: 80 MHz`, and `Channel: 149` (verify the yellow DFS warning triangle `⚠️` next to Channel disappears; the `149–161` band has no DFS silence and permits higher transmit power—if your firmware region code omits `149`, choose `36` at `80 MHz`, which stays within `36–48` and still avoids `52–64` DFS).
4. **Reboot the router after clicking Apply (critical caveat)**: On the GL-MT3000 (MediaTek MT7981 proprietary wireless driver), switching across bands from a lower channel (e.g., `64`) to an upper channel (`149`) updates the UI card to `Channel: 149` without hot-reloading the radio (clients remain stuck on `5320 MHz / ch 64`). Click the top-right power icon `⏻` to **reboot the router** (~30–45 s) so the radio genuinely moves to `5745 MHz`; afterward, 5 GHz broadcasts immediately on power-up with instant auto-reconnect (if it remains pinned to the old channel after reboot, check **Internet** on the left sidebar and disable Wi-Fi Repeater mode when running standalone robot LAN).

| ![MT3000 5 GHz 80 MHz and non-DFS Channel 149 Setup](/figures/robotics/real/g1/g1_backpack/mt3000_5g_channel_80mhz_149.png) | ![MT3000 5 GHz Channel 149 Enabled with 2.4 GHz Disabled](/figures/robotics/real/g1/g1_backpack/mt3000_wireless_5g_only_149.png) |
| :---: | :---: |
| Switch 5 GHz to `80 MHz` and lock non-DFS Channel `149` | Disable `2.4 GHz`, click Apply, then reboot via top-right `⏻` |

**Lock 5 GHz auto-connect & disable Wi-Fi power-save on Linux clients**: Run the following on your Ubuntu control PC (G1 connects over wired Ethernet so only the PC needs this; on Go2, the expansion dock uses a USB Wi-Fi adapter so configure **both** the PC and the Go2 dock) to guarantee instant 5 GHz reconnection and eliminate idle power-save latency spikes:

```bash
# 1. Enable 5 GHz auto-connect with high priority and disable Wi-Fi power-save (2 = disable)
sudo nmcli con mod "<MT3000-5G-SSID>" connection.autoconnect yes connection.autoconnect-priority 100 802-11-wireless.powersave 2
# Disable auto-connect on any saved 2.4 GHz profile to prevent accidental fallback
sudo nmcli con mod "<MT3000-2.4G-SSID>" connection.autoconnect no connection.autoconnect-priority 0

# 2. Disable power-save immediately on the active interface and verify 5745 MHz (Channel 149)
sudo iw dev <wlan_iface> set power_save off
iw dev <wlan_iface> link && iw dev <wlan_iface> get power_save
```

## Connection Speed Benchmark

> In the table below, `2.4G` / `5G` refers to the Wi-Fi band used on the host PC.

| Test Scenario | SSH Setup (s) | Median RTT (ms) | Max RTT (ms) | G1 → PC (MB/s) | PC → G1 (MB/s) |
| :--- | ---: | ---: | ---: | ---: | ---: |
| G1 Direct Wi-Fi (Fastest) | 0.204 | 2.15 | 3.05 | 14.80 | 25.12 |
| MT3000 (5G) | **0.314** | 10.73 | 17.50 | **18.99** | **13.26** |
| Phone Hotspot (5G) | 0.358 | 7.811 | **12.555** | 10.154 | 11.122 |
| Obstructed Phone Hotspot (5G) | **0.355** | 7.728 | 13.564 | 8.308 | 9.923 |
| MT3000 (2.4G) | 0.50 | 14.65 | 39.27 | 4.21 | 1.67 |
| Phone Hotspot (2.4G) | 1.21 | 19.65 | 88.74 | 0.096 | 1.02 |
| MT3000 Port Forwarding | 1.22 | **5.32** | 98.43 | 5.91 | 6.57 |

- **MT3000 Port Forwarding**: The MT3000 repeats the PC's local Wi-Fi network and forwards WAN port `2222` to `192.168.123.164:22`, allowing the PC to connect to G1 via `<MT3000_LAN_IP>:2222`.
- **`2.4G` / `5G` Direct Tests**: Measured with a PC Wi-Fi adapter connected directly to either the MT3000 or a phone hotspot at a distance of `3.5 m` (the "obstructed" test simply placed a badminton racket over the phone).

To reproduce the SSH benchmark, define aliases `g1`, `g1_direct`, and `g1_phone` in `~/.ssh/config`, then run:

```bash
python3 ssh_speed_test.py g1 g1_direct g1_phone  # Supports comparing multiple SSH aliases
```

{% spoiler "ssh_speed_test.py Benchmark Script" %}

```py
#!/usr/bin/env python3
import argparse
import selectors
import statistics
import subprocess
import time


def run_test(target, args):
    ssh = [
        "ssh", "-T", "-o", "BatchMode=yes", "-o", "ConnectTimeout=8",
        "-o", "Compression=no", "-o", "ControlMaster=no",
        "-o", "ControlPath=none", "-o", "ServerAliveInterval=5",
        "-o", "ServerAliveCountMax=3", target,
    ]
    result = {"target": target}
    print(f"\nTesting {target} ...", flush=True)
    try:
        probe = subprocess.run(
            ssh + ['hostname; printf "SSH_CONNECTION=%s\\n" "$SSH_CONNECTION"'],
            capture_output=True, text=True, timeout=args.timeout, check=True,
        )
        print(probe.stdout.strip(), flush=True)

        # One persistent SSH session measures interactive round trips.
        with subprocess.Popen(
            ssh + ['while read line; do printf "%s\\n" "$line"; done'],
            stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            text=True, bufsize=1,
        ) as process:
            with selectors.DefaultSelector() as selector:
                selector.register(process.stdout, selectors.EVENT_READ)

                def exchange(message):
                    start = time.monotonic()
                    process.stdin.write(message + "\n")
                    process.stdin.flush()
                    if not selector.select(args.timeout):
                        process.kill()
                        raise TimeoutError("SSH response timed out")
                    if process.stdout.readline().strip() != message:
                        raise RuntimeError("Unexpected SSH response")
                    return time.monotonic() - start

                try:
                    result["setup"] = exchange("ready")
                    samples = [exchange(str(i)) * 1000 for i in range(args.rounds)]
                    result["median"] = statistics.median(samples)
                    result["max"] = max(samples)
                    print(f"Setup: {result['setup']:.3f} s; RTT median/max: "
                          f"{result['median']:.2f}/{result['max']:.2f} ms", flush=True)
                finally:
                    process.stdin.close()
                    try:
                        process.wait(timeout=5)
                    except subprocess.TimeoutExpired:
                        process.kill()

        size = args.size_mib * 1024 * 1024
        tests = [
            ("download", f"head -c {size} /dev/zero", None),
            ("upload", "cat > /dev/null", bytes(size)),
        ]
        for name, command, data in tests:
            start = time.monotonic()
            try:
                subprocess.run(
                    ssh + [command], input=data, stdout=subprocess.DEVNULL,
                    timeout=args.timeout, check=True,
                )
                elapsed = time.monotonic() - start
                result[name] = f"{size / elapsed / 1e6:.3f}"
                print(f"{name}: {result[name]} MB/s ({elapsed:.3f} s)", flush=True)
            except subprocess.TimeoutExpired:
                result[name] = "timeout"
                print(f"{name}: timed out after {args.timeout} s", flush=True)
            except subprocess.CalledProcessError:
                result[name] = "failed"
    except (subprocess.SubprocessError, OSError, RuntimeError, TimeoutError) as exc:
        print(f"{target}: {exc}", flush=True)
        if isinstance(exc, subprocess.CalledProcessError) and exc.stderr:
            print(exc.stderr.strip(), flush=True)
    return result


def main():
    parser = argparse.ArgumentParser(
        description="Compare SSH aliases: interactive latency and RAM-only transfer speed."
    )
    parser.add_argument("targets", nargs="+", help="SSH aliases from ~/.ssh/config")
    parser.add_argument("--size-mib", type=int, default=32, help="MiB per direction (default: 32)")
    parser.add_argument("--rounds", type=int, default=20, help="RTT samples (default: 20)")
    parser.add_argument("--timeout", type=int, default=60, help="Timeout per operation in seconds")
    args = parser.parse_args()
    if min(args.size_mib, args.rounds, args.timeout) <= 0:
        parser.error("size, rounds and timeout must be positive")
    results = [run_test(target, args) for target in args.targets]
    print(f"\nPayload: {args.size_mib} MiB per direction; compression disabled.")
    print("| SSH alias | Setup (s) | RTT median (ms) | RTT max (ms) | G1 → PC (MB/s) | PC → G1 (MB/s) |")
    print("|---|---:|---:|---:|---:|---:|")
    for result in results:
        cells = [result["target"]]
        for key in ("setup", "median", "max"):
            cells.append(f"{result[key]:.3f}" if key in result else "failed")
        cells.extend(result.get(key, "not tested") for key in ("download", "upload"))
        print("| " + " | ".join(cells) + " |")


if __name__ == "__main__":
    main()
```
{% endspoiler %}
