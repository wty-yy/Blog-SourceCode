---
title: Flashing JetPack 6.2 on Unitree Go2 and G1 Expansion Docks
hide: true
lang: en
math: true
abbrlink: 30579-en
date: 2026-01-10 22:48:11
index_img:
banner_img:
category:
 - Robotics
 - Real
tags:
---

> **Update (2026-06-29):** The unofficial JetPack 6.2 image for Go2 has an issue where the Type-C port on the expansion dock cannot supply power.

This post documents the process of flashing JetPack 6.2 onto the Unitree Go2-Edu and G1-Edu expansion docks.

1. [Go2 Flashing Log](#go2-flashing-log) (Unofficial approach; may prevent the dock's Type-C port from supplying power)
2. [G1 Flashing Log](#g1-flashing-log) (Official approach)


# Go2 Flashing Log

On January 9, 2026—the very first day I received a brand-new Go2-Edu-U2 (the expansion dock variant equipped with a Jetson Orin NX 100 TOPS)—I accidentally ran `sudo apt purge systemd-timesyncd -y`, which removed the entire desktop environment and even NetworkManager, leaving me no choice but to reinstall the OS.

You do not need to disassemble the entire expansion dock to reflash it; simply boot into recovery mode and flash directly ([jump to the correct flashing method](./#reflashing-the-os-correct-method)).

**Note:** This JetPack 6.2 flashing method is not an official Unitree procedure. The image does not fully support the custom NX expansion dock hardware, so after installation the Type-C port near the robot's head will not supply power, and other electrical interface issues may occur. Following Unitree's official flashing tutorial is still recommended.

If you accidentally flashed `JetPack 6.*` and need to roll back, follow the G1 two-step workflow (flash the disk image first, then flash the firmware): download the firmware package `Jetpack_5.1.1_nx.tar.bz2` and disk image `go2_nx_jetpack5.1.1_20250930.img.bz2` from [Unitree's official Baidu Netdisk](https://pan.baidu.com/s/1GMs-DE8SSHYTSNIVKsoktw?pwd=7riu), then follow [G1 disk image flashing](#flashing-the-disk-image) and [G1 firmware flashing](#flashing-the-firmware) to cleanly revert to JetPack 5.1.1.

## Failed Method (Do Not Attempt)
At first, I followed Unitree's official [full disk image reflashing guide](https://support.unitree.com/home/zh/developer/module_update#heading-9), downloaded `go2_nx_Jetpack5.1.1_20250930.img.bz2`, disassembled the expansion dock, removed the NVMe SSD, mounted it in an external reader, and flashed the `.img` directly onto the drive.

| ![img1](/figures/robotics/real/go2_g1_flash_image/go2_nx_100top.jpg) | ![img2](/figures/robotics/real/go2_g1_flash_image/go2_nx_nvme.jpg) |
|-|-|
|<div align='center'>Disassembled NX</div>|<div align='center'>Removed NVMe SSD</div>|

I tried multiple times using various tools and commands on both Windows and Linux, and even found the fastest way to write it: decompress the `.bz2` into a `.img` file first, then flash with balenaEtcher (which also auto-verifies), reaching speeds up to 700 MB/s. However, the system still booted to a black screen—not even the kernel loading screen appeared; it went straight to black right after the NVIDIA UEFI splash screen.

Based on this, I could confirm the image was not corrupted during flashing. Rather, having previously flashed `JetPack 6.*` onto the NX upgraded the onboard UEFI firmware (stored in QSPI flash), making it incompatible with the official `JetPack 5.*` disk image, which prevented the kernel from booting at all.

## Reflashing the OS (Correct Method)
Eventually I found an English guide, [theroboverse - Unitree Go2 EDU: Jetpack 6.2.1 Update](https://theroboverse.com/unitree-go2-edu-jetpack-6-2-1-update/), which uses NVIDIA's official Autoflash workflow (the same underlying mechanism invoked by SDK Manager), but flashes a pinned release directly from the command line. The original blog post explains it clearly; here I mirror the steps and highlight a few important details.

**Requirements:** A SIM ejector pin, a Linux host PC (using an `ext4` filesystem), and at least 100 GB of free disk space (the compressed archive is 9.5 GB and expands to 75 GB).

**Flash Archive Downloads:**
- Yandex Disk (no paid membership required; may require a proxy depending on region): [`https://disk.yandex.com/d/90OADxPeLx_ztg?ref=theroboverse.com`](https://disk.yandex.com/d/90OADxPeLx_ztg?ref=theroboverse.com) — download `Unitree_Go2_EDU_Orin_NX_JetPack_6.2.1.tar.bz2` (a 6.2.1 build for Orin Nano is also available there). My mirror: [Huggingface - Unitree_Go2_EDU_Orin_NX_JetPack_6.2.1.tar.bz2](https://huggingface.co/datasets/wty-yy/unitree_flash/blob/main/Unitree_Go2_EDU_Orin_NX_JetPack_6.2.1.tar.bz2).
> The firmware package `Jetpack_6.2_nx.tar.bz2` on Unitree's Baidu Netdisk ([`https://pan.baidu.com/s/1GMs-DE8SSHYTSNIVKsoktw?pwd=7riu`](https://pan.baidu.com/s/1GMs-DE8SSHYTSNIVKsoktw?pwd=7riu)) does not contain a rootfs disk image—it can only update firmware and cannot provision user data directly (this file will be used later in the [G1 Flashing Log](#g1-flashing-log)).

After downloading the archive, extract it with `sudo tar -xpjvf [filename].tar.bz2`. **Make sure to use `sudo`**, because files inside `rootfs` must preserve `root` ownership—otherwise the system will definitely boot to a black screen!

To enter recovery mode, power off the robot dog first, connect it to your PC, and power it on as shown below. Seeing `NVIDIA Corp. APX` in `lsusb` confirms it is ready:
| ![img1](/figures/robotics/real/go2_g1_flash_image/go2_type-c_computer.jpg) | ![img2](/figures/robotics/real/go2_g1_flash_image/go2_insert_PIN.jpg) |
|-|-|
|<div align='center'>Connect Type-C to your PC</div>|<div align='center'>Power off Go2, hold the side PIN with a SIM ejector tool, then power on Go2 to supply power to the NX. Run `lsusb` on your PC; once you see `Bus 00* Device 00*: ... NVIDIA Corp. APX`, it has entered recovery mode and you can release the PIN.</div>|

> If you want to power-cycle the NX alone, remove the top handle, unplug the XT30 power cable from the BAT port, hold down the PIN, and plug the XT30 cable back into the BAT port—this avoids rebooting the entire robot.

To start flashing, `cd` into `Linux_for_Tegra` and run the corresponding command:

```bash
# For Orin NX
cd JetPack_6.2.1_Linux_JETSON_ORIN_NX_TARGETS/Linux_for_Tegra/
sudo ./tools/kernel_flash/l4t_initrd_flash.sh --external-device nvme0n1p1 -p "-c ./bootloader/generic/cfg/flash_t234_qspi.xml" -c ./tools/kernel_flash/flash_l4t_t234_nvme.xml --showlogs --network usb0 jetson-orin-nano-devkit internal

# For Orin Nano
cd JetPack_6.2.1_Linux_JETSON_ORIN_NANO_TARGETS/Linux_for_Tegra/
sudo ./tools/kernel_flash/l4t_initrd_flash.sh --external-device nvme0n1p1 -p "-c ./bootloader/generic/cfg/flash_t234_qspi.xml" -c ./tools/kernel_flash/flash_l4t_t234_nvme.xml --showlogs --network usb0 jetson-orin-nano-devkit-super internal
```

> P.S. I changed the final argument from `external` (in the original blog post) to `internal`. The behavior appears identical—likely enforced by `*_nvme.xml`—but `internal` feels safer as it binds QSPI and NVMe together for booting.
> The carrier board for this Orin NX kit shares the same layout as the Nano devkit, so using `jetson-orin-nano-devkit` as the board configuration name is expected and correct.

Wait a few minutes until `Flash is successful` appears. Then connect an Ethernet cable, set a static IP on your PC in the `192.168.123.*` subnet, and run `ping 192.168.123.18`. If it responds, the flash succeeded. Connect via `ssh unitree@192.168.123.18` (password `123`), or plug in a monitor directly to see the display output.

![Official connection diagram](/figures/robotics/real/go2_g1_flash_image/go2_connect.jpg)

Possible issue: if it still boots to a black screen, check `ls -alh Linux_for_Tegra/rootfs` to verify that all files are owned by `root`. This is critical because the flash tool copies this directory tree directly to the Jetson along with its user permissions. If ownership is wrong, re-extract the archive using `sudo tar -xpjvf *.tar.bz2`.
```bash
❯ ls -alh Linux_for_Tegra/rootfs
total 96K
drwxr-xr-x  18 root root 4.0K  7月 17 11:12 .
drwxrwxr-x  12 yy   yy   4.0K  7月 31 09:45 ..
lrwxrwxrwx   1 root root    7  2月 18  2023 bin -> usr/bin
drwxr-xr-x   3 root root  12K  7月 16 16:33 boot
drwxr-xr-x   2 root root 4.0K  7月 16 16:31 dev
drwxr-xr-x 144 root root  12K  7月 31 10:26 etc
drwxr-xr-x   2 root root 4.0K  4月 18  2022 home
lrwxrwxrwx   1 root root    7  2月 18  2023 lib -> usr/lib
drwxr-xr-x   2 root root 4.0K  2月 18  2023 media
drwxr-xr-x   2 root root 4.0K  2月 18  2023 mnt
-rw-r--r--   1 root root  364  7月 17 11:12 nv_preseed.cfg
drwxr-xr-x   4 root root 4.0K  7月 16 16:29 opt
drwxr-xr-x   2 root root 4.0K  4月 18  2022 proc
-rw-rw-r--   1 yy   yy     62  1月  8  2025 README.txt
drwx------   3 root root 4.0K  3月 22  2023 root
drwxr-xr-x  19 root root 4.0K 10月 17  2024 run
lrwxrwxrwx   1 root root    8  2月 18  2023 sbin -> usr/sbin
drwxr-xr-x   2 root root 4.0K 12月  1  2022 snap
drwxr-xr-x   2 root root 4.0K  2月 18  2023 srv
drwxr-xr-x   2 root root 4.0K  4月 18  2022 sys
drwxrwxrwt   4 root root 4.0K  7月 23 15:20 tmp
drwxr-xr-x  11 root root 4.0K  2月 18  2023 usr
drwxr-xr-x  15 root root 4.0K  7月 16 16:29 var
```

## Post-Flash Setup
### Max Power Mode
GUI: Click Power Mode in the top-right corner of the desktop, select `MAXN`, and reboot.

CLI: Run `sudo nvpmodel -m 0`, then reboot.

Verify the active power mode:
```bash
$ sudo jetson_clocks --show
NV Power Mode: MAXN
```

### Installing the Wi-Fi Adapter
Install your USB Wi-Fi adapter driver: SSH into `192.168.123.18` (username `unitree`, password `123`), transfer the driver for your Wi-Fi dongle, install it, connect to Wi-Fi, and run `sudo apt update`.
> We use Tenda AX300(M) or U2 adapters; both provide official Ubuntu drivers on their website for direct installation.

### Configuring exFAT for USB Drives
After flashing, we noticed exFAT-formatted USB drives could not be opened. Install the required packages with `sudo apt install exfat-fuse exfatprogs` and create a symlink:
```bash
cd /sbin/
ls | grep mount  # mount.exfat-fuse is present, but mount.exfat is missing
sudo ln -s mount.exfat-fuse mount.exfat
```
After this, exFAT USB drives mount and open normally.

### Installing Firefox
> G1 comes with Chrome preinstalled; on Go2 you can install Firefox.
Reference: [TUNA Mirror - Mozilla APT Repository](https://mirrors.tuna.tsinghua.edu.cn/help/mozilla/)

```bash
sudo install -d -m 0755 /etc/apt/keyrings
wget -q https://packages.mozilla.org/apt/repo-signing-key.gpg -O- | sudo tee /etc/apt/keyrings/packages.mozilla.org.asc > /dev/null
gpg -n -q --import --import-options import-show /etc/apt/keyrings/packages.mozilla.org.asc | awk '/pub/{getline; gsub(/^ +| +$/,""); if($0 == "35BAA0B33E9EB396F59CA838C0BA5CE6DC6315A3") print "\nThe key fingerprint matches ("$0").\n"; else print "\nVerification failed: the fingerprint ("$0") does not match the expected one.\n"}'
```

Edit `sudo vim /etc/apt/sources.list` and append:
```bash
deb [arch=arm64 signed-by=/etc/apt/keyrings/packages.mozilla.org.asc] https://mirrors.tuna.tsinghua.edu.cn/mozilla/apt mozilla main
```

Configure APT pinning priority:
```bash
echo '
Package: *
Pin: release a=mozilla
Pin-Priority: 1000
' | sudo tee /etc/apt/preferences.d/mozilla-firefox
```

Install Firefox with `sudo apt update && sudo apt install firefox`.

### Installing Clash
<!-- Recommended: [FlClash - linux arm64](https://sourceforge.net/projects/flclash.mirror/files/v0.8.92/FlClash-0.8.92-linux-arm64.deb/download), which requires no manual proxy configuration in system settings. Download links for Linux arm64 can be found on [SourceForge](https://sourceforge.net/projects/flclash.mirror/files/), and usage instructions are covered in [MyUbuntu - Clash Installation](/posts/46722-en/) -->

{% spoiler "Installing Clash for Windows (GUI)" %}
Download [Clash for Windows (ARM64)](https://github.com/clash-download/Clash-for-Windows/releases/download/v0.20.39/Clash.for.Windows-0.20.39-arm64-linux.tar.gz), extract it to a permanent directory, locate the `cfw` binary path, and create a desktop shortcut:
```bash
cd ~/.local/share/applications/clash.desktop
```

```bash
[Desktop Entry]
Type = Application
Name = Clash
Exec = /home/unitree/Programs/Clash/cfw --no-sandbox
# Optional: add an icon
# Icon = /home/wty/Pictures/icons/clash.png
```

Press the Super (Win) key and search for `clash` to launch it, upload your config profile, and select a working node.

- Browser traffic: configure `Settings -> Network -> Network Proxy -> Manual`, setting both HTTP Proxy and HTTPS Proxy to `127.0.0.1`, Port `7890`.
- Terminal traffic: `export http_proxy=127.0.0.1:7890`, `export https_proxy=127.0.0.1:7890`.

Enable autostart for Clash:
```bash
mkdir ~/.config/autostart
cp ~/.local/share/applications/clash.desktop ~/.config/autostart
```
You will then see `clash` listed in Startup Applications.
{% endspoiler %}

{% spoiler "Installing Clash Core via CLI" %}
Follow [Configuring Clash Proxy on a Server](/posts/60686-en/) to install the ARM64 Clash core:
```bash
mkdir Clash  # Create directory
cd Clash
wget https://github.com/MetaCubeX/mihomo/releases/download/v1.19.20/mihomo-linux-arm64-v1.19.20.gz
gunzip mihomo-linux-arm64-v1.19.20.gz
chmod +x mihomo-linux-arm64-v1.19.20
mv mihomo-linux-arm64-v1.19.20 clash
```
Copy your local `config.yaml` into the same directory and start it with `./clash -d .` (the default port defined in `config.yaml` is `port: 7890`).

- Browser traffic: configure `Settings -> Network -> Network Proxy -> Manual`, setting both HTTP Proxy and HTTPS Proxy to `127.0.0.1`, Port `7890`.
- Terminal traffic: `export http_proxy=127.0.0.1:7890`, `export https_proxy=127.0.0.1:7890`.

Configure autostart with `systemd`:
```bash
sudo vim /etc/systemd/system/clash.service
```
Paste the following unit file, updating `/home/unitree/Programs/clash_core/clash` to the path of your Clash binary:
```bash
[Unit]
Description=Mihomo/Clash Daemon
After=network.target

[Service]
Type=simple
User=unitree
WorkingDirectory=/home/unitree/Programs/clash_core
ExecStart=/home/unitree/Programs/clash_core/clash -d .
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```
{% endspoiler %}

### Installing CUDA and PyTorch
Because the image does not include CUDA out of the box, install the latest release via APT (as of January 2026, this installs CUDA 12.6 with cuDNN 8):
```bash
sudo apt update
sudo apt install nvidia-jetpack
sudo apt install nvidia-cudnn
```

After installation, update your environment variables so `nvcc` and the CUDA libraries can be found:
```bash
# Add to .bashrc or .zshrc
export PATH=/usr/local/cuda/bin:$PATH
export LD_LIBRARY_PATH=/usr/local/cuda/lib64:$LD_LIBRARY_PATH
```

Run `jetson_release` to inspect the installed CUDA and cuDNN versions:
```bash
❯ jetson_release
Software part of jetson-stats 4.3.2 - (c) 2024, Raffaello Bonghi
Model: NVIDIA Jetson Orin NX Engineering Reference Developer Kit - Jetpack 6.2 [L4T 36.4.3]
NV Power Mode[0]: MAXN
Serial Number: [XXX Show with: jetson_release -s XXX]
Hardware:
 - P-Number: p3767-0000
 - Module: NVIDIA Jetson Orin NX (16GB ram)
Platform:
 - Distribution: Ubuntu 22.04 Jammy Jellyfish
 - Release: 5.15.148-tegra
jtop:
 - Version: 4.3.2
 - Service: Active
Libraries:
 - CUDA: 12.6.68
 - cuDNN: 9.3.0.75
 - TensorRT: 10.3.0.30
 - VPI: 3.2.4
 - OpenCV: 4.8.0 - with CUDA: NO
```

Install the matching prebuilt wheels from https://pypi.jetson-ai-lab.io/jp6/cu126: [`torch-2.9.1-cp310-cp310-linux_aarch64.whl`](https://pypi.jetson-ai-lab.io/jp6/cu126/+f/02f/de421eabbf626/torch-2.9.1-cp310-cp310-linux_aarch64.whl#sha256=02fde421eabbf62633092de30405ea4d917323c55bea22bfd10dfeb1f1023506) and [`torchvision-0.24.1-cp310-cp310-linux_aarch64.whl`](https://pypi.jetson-ai-lab.io/jp6/cu126/+f/d5b/caaf709f11750/torchvision-0.24.1-cp310-cp310-linux_aarch64.whl#sha256=d5bcaaf709f11750b5bb0f6ec30f37605da2f3d5cb3cd2b0fe5fac2850e08642).

You may also encounter `ImportError: libcudss.so.0: cannot open shared object file`. Per [nvidia - ImportError: libcudss.so.0 not found](https://forums.developer.nvidia.com/t/pytorch-2-8-0-on-jetson-orin-nano-importerror-libcudss-so-0-not-found/346195/4), install [cuDSS](https://developer.nvidia.com/cudss-downloads?target_os=Linux&target_arch=aarch64-jetson&Compilation=Native&Distribution=Ubuntu&target_version=22.04&target_type=deb_local) to resolve it.

Verification snippet from [Nvidia - PyTorch for Jetson](https://forums.developer.nvidia.com/t/pytorch-for-jetson/72048):
```bash
import torch
print(torch.__version__)
print('CUDA available: ' + str(torch.cuda.is_available()))
print('cuDNN version: ' + str(torch.backends.cudnn.version()))
a = torch.tensor([1.0, 2.0], device='cuda')
print('Tensor a = ' + str(a))
b = torch.randn(2, device='cuda')
print('Tensor b = ' + str(b))
c = a + b
print('Tensor c = ' + str(c))

import torchvision
print(torchvision.__version__)
```

### Other Software
Everything else is straightforward:
- LAN screen sharing via `x11vnc` and `noVNC`: [NVIDIA Jetson GUI Configuration](/posts/47970-en/)
- VS Code: download the ARM64 `.deb` from the [official website](https://code.visualstudio.com/download) and install with `dpkg -i *.deb`
- Input method: [Installing a Chinese Input Method](/posts/46722-en/)
- My terminal config: [dotfiles](https://github.com/wty-yy/dotfiles)
- [Unitree-SDK2](https://github.com/unitreerobotics/unitree_sdk2)
- Locomotion policy deployment code extracted from `unitree_rl_lab`: [unitree_cpp_deploy](https://github.com/wty-yy-mini/unitree_cpp_deploy/)

### Other Errors
After installing `unitree-sdk2`, running `go2_ctrl` from `unitree_cpp_deploy` failed with `error while loading shared libraries: libddsc.so.0`. This happens because the dynamic linker does not search `/usr/local/lib`, where `unitree-sdk2` installs its libraries. Add `/usr/local/lib` to `ldconfig`:
```bash
echo "/usr/local/lib" | sudo tee /etc/ld.so.conf.d/usr-local-lib.conf  # Add configuration
sudo ldconfig  # Refresh dynamic linker cache
```

# G1 Flashing Log
Using the official flashing procedure, you first remove the NVMe SSD, place it in an enclosure to flash the `.img` directly to the drive, reinstall the NVMe SSD, and finally flash the QSPI firmware separately so the system boots cleanly.

Following the [GR00T-WBC Doc - G1 JetPack 6 Flashing Guide](https://nvlabs.github.io/GR00T-WholeBodyControl/references/jetpack6.html), download the disk image `g1-nx-j6.2.img.bz2` and firmware package `Jetpack_6.2_nx.tar.bz2` from any of these mirrors:
- Unitree Official: [Baidu Netdisk - unitree_imgs](https://pan.baidu.com/s/1GMs-DE8SSHYTSNIVKsoktw?pwd=7riu)
- GR00T-WBC Doc: [Google Drive - Jetpack 6.2](https://drive.google.com/drive/folders/1ho17ectOxi7FbaRFdpAbP4tet8BJWjbm)
- My mirror: [Huggingface - unitree_flash](https://huggingface.co/datasets/wty-yy/unitree_flash/tree/main)

After downloading, be sure to verify the `md5sum` checksums:
```bash
md5sum g1-nx-j6.2.img.bz2
# a7b6fae1247c1ba83fafd61a9c46f7a7  g1-nx-j6.2.img.bz2
md5sum Jetpack_6.2_nx.tar.bz2
# 4971d36f8fe17d121dcabc98afc1556d  Jetpack_6.2_nx.tar.bz2
```

## Removing the Back Cover and NVMe SSD
Required tools: **M5 hex key (T-handle wrench), T10 Torx screwdriver, and PH0 Phillips screwdriver**—used respectively for the two hex bolts on the handle, the four Torx screws securing the foam padding, and the Phillips screw securing the NVMe SSD. I used a Deli DL3565 repair toolkit for the entire disassembly. Screw locations from the [Flashing Guide](https://nvlabs.github.io/GR00T-WholeBodyControl/references/jetpack6.html):

| Back Cover Screws | NVMe Screw |
| - | - |
| ![screws](/figures/robotics/real/go2_g1_flash_image/screws.png) | ![nvme](/figures/robotics/real/go2_g1_flash_image/ssd.png) |

When removing the back cover, note that there are two clips at the top and adhesive along the bottom. Pry open from the bottom first, then slide upward to detach the outer shell. The foam inner liner also has adhesive along the bottom and should be peeled off from the bottom up.

| Back Cover Removed | Back Cover Shell |
| - | - |
| ![back](/figures/robotics/real/go2_g1_flash_image/back.jpg) | ![back_shell](/figures/robotics/real/go2_g1_flash_image/back_shell.jpg) |

## Flashing the Disk Image

Mount the removed NVMe SSD in an external enclosure (I used a UGREEN CM400 M.2 NVMe enclosure rated up to 10 Gbps), connect it to your PC (ideally via a USB 3.0 port), and run:
```bash
lsblk  # Check the device name, e.g., /dev/sda on my machine
sudo umount /dev/sda*  # Unmount all partitions; there may be several
# If unmounting fails, eject the drive from your file manager
```
Flash the `.img` with:
```bash
bzip2 -dc g1-nx-j6.2.img.bz2 | sudo dd of=/dev/sda bs=4M status=progress conv=fsync
```

The final output must report `(256 GB, 238 GiB) copied`. If it stops at `(70 GB, 65 GiB) copied`, only part of the image was written—usually because the downloaded archive is corrupted. Re-download and reflash until the full capacity is written.

{% spoiler "bzip2 Decompression Error During Flashing (Corrupted Archive)" %}
```bash
69914443776 bytes (70 GB, 65 GiB) copied, 182 s, 384 MB/s  
bzip2: Data integrity error when decompressing.
	Input file = g1-nx-j6.2.img.bz2, output file = (stdout)

It is possible that the compressed file(s) have become corrupted.
You can use the -tvv option to test integrity of such files.

You can use the `bzip2recover' program to attempt to recover
data from undamaged sections of corrupted files.

70158900000 bytes (70 GB, 65 GiB) copied, 182.665 s, 384 MB/s

0+14002670 records in
0+14002670 records out
70158900000 bytes (70 GB, 65 GiB) copied, 188.401 s, 372 MB/s
```
{% endspoiler %}

Safely eject the drive and reinstall it into the robot:
```bash
sudo sync
# Replace /dev/sda with your device name
sudo udisksctl power-off -b /dev/sda
```

## Flashing the Firmware

Connect a USB 3.0 cable with the Type-A end plugged into your PC and the Type-C end plugged into the robot, as shown below:

<div align='center'><img src="/figures/robotics/real/go2_g1_flash_image/flash_firmware.jpg" alt="Type-C port for firmware flashing connected directly to the carrier board" width="50%"/><br>Type-C port for firmware flashing connected directly to the carrier board</div>
<br>

Follow [Unitree G1-NX Module Firmware Update Guide.pdf](https://drive.google.com/drive/folders/1h3Mae8UTdc5ZoJyjZYhsr5e0AurqlyJA) to enter recovery mode:
1. Turn on the battery power. Once the LEDs on the NX light up, press and hold both white buttons on the right side simultaneously until one or all LEDs turn off.
2. Release the button closer to the robot's head, wait 2 seconds, then release the other button.
3. Verify that only 2 LEDs remain lit, indicating recovery mode.

Run `lsusb` on your PC and confirm `NVIDIA Corp. APX` appears. Then extract the firmware package `Jetpack_6.2_nx.tar.bz2`, enter `Linux_for_Tegra`, and run the flash script:
```bash
sudo tar -xjvf Jetpack_6.2_nx.tar.bz2  # Be sure to use sudo; otherwise rootfs permissions will be wrong and the system will boot to a black screen
cd Jetpack_6.2_nx/Linux_for_Tegra
sudo ./flash_nx_module.sh
```

Once it prints `success`, connect an Ethernet cable directly to the robot, set your PC's static IP to `192.168.123.*`, and verify connectivity with `ping 192.168.123.164`. Connect via `ssh unitree@192.168.123.164` (password `123`) or plug in a display directly, then connect to Wi-Fi via the GUI or CLI:
```bash
nmcli device wifi list  # List available Wi-Fi networks
nmcli device wifi connect [SSID] password [PASSWORD]  # Connect to Wi-Fi
ifconfig  # Check the assigned IP address
```

Verify the JetPack release:
```bash
$ cat /etc/nv_tegra_release 
# R36 (release), REVISION: 4.3, GCID: 38968081, BOARD: generic, EABI: aarch64, DATE: Wed Jan  8 01:49:37 UTC 2025
# KERNEL_VARIANT: oot
TARGET_USERSPACE_LIB_DIR=nvidia
TARGET_USERSPACE_LIB_DIR_PATH=usr/lib/aarch64-linux-gnu/nvidia
```

## Post-Flash Setup

Follow [Go2 Flashing Log - Post-Flash Setup](#post-flash-setup) to install exFAT support, Clash, CUDA, PyTorch, and other utilities.
