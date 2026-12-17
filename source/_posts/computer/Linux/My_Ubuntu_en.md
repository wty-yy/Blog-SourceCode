---
title: Complete Ubuntu Setup Guide from Scratch
hide: true
lang: en
math: true
category:
  - Linux
abbrlink: 46722-en
date: 2023-04-01 01:28:49
index_img:
banner_img:
tags:
---

{% spoiler "Update Log (2024.6 – 2026.12)" %}
- `2026.12.17`: Added minimal 2-line `rime-ice` patch under [Chinese Input Method](./#installing-a-chinese-input-method) to disable pure-English candidate hijacking in Chinese mode (e.g., `ship` prioritizing `视频`).
- `2026.12.11`: Added fix for [Double Commander](./#setting-double-commander-as-the-default-file-manager) Qt5 standalone progress window (`TfrmFileOp`) black screen under GNOME X11 + NVIDIA (`ProgressKind=2` + `QT_X11_NO_MITSHM=1`).
- `2026.12.3`: Updated [Double Commander as the Default File Manager](./#setting-double-commander-as-the-default-file-manager) to the Qt5 build (`doublecmd-qt 1.2.11`) with the `adwaita-dark` dark theme.
- `2026.11.30`: Added [Installing and Configuring Kitty Terminal](./#installing-and-configuring-kitty-terminal), [Configuring and Using AI Agent Skills](./#configuring-and-using-ai-agent-skills), and [mpv and Celluloid Video Player](./#mpv-and-celluloid-video-player).
- `2026.11.29`: Updated [Chinese Input Method](./#installing-a-chinese-input-method) (`rime-ice` + Wanxiang Chinese language model), [Clash Verge Rev](./#clash-installation-shortcuts-and-autostart), native WeChat/QQ packages, Miniforge3, and Extension Manager; added [Double Commander as the Default File Manager](./#setting-double-commander-as-the-default-file-manager).
- `2026.3.4`: Added [Switching iGPU and dGPU on ASUS Laptops](./#switching-igpu-and-dgpu-on-asus-laptops).
- `2026.2.7`: Updated [Clash installation](./#clash-installation-shortcuts-and-autostart) to FlClash.
- `2026.1.11`: Updated [Firefox APT installation](./#reinstalling-firefox-via-apt).
- `2025.10.10`: Added [Secure Boot MOK enrollment for NVIDIA drivers](./#installing-nvidia-drivers).
- `2025.9.11`: Simplified autostart setup; added [Clash for Windows icon download link](./#clash-installation-shortcuts-and-autostart) and [reinstalling Firefox via APT](./#reinstalling-firefox-via-apt).
- `2025.7.9`: Added [Changing the Kernel Version](./#changing-the-kernel-version) and [manual NVIDIA driver installation](./#installing-nvidia-drivers).
- `2024.11.16`: Added Ubuntu 24.04 notes and updates.
- `2024.6.12`: Added Spark-Store installation instructions.
{% endspoiler %}

# My Ubuntu

Notes documenting the issues I ran into and how I solved them when setting up Ubuntu 22.04 LTS for the first time (continuously updated through Ubuntu 24.04).

![Ubuntu 22.04 desktop with Orchis theme](/figures/computer/Linux/My_Ubuntu/Ubuntu主题桌面.png)

![Ubuntu 22.04 desktop after full configuration](/figures/computer/Linux/My_Ubuntu/Ubuntu配置后效果图.png)

Ubuntu now supports native WeChat and native QQ out of the box, and WPS Office handles daily document work with ease. It covers every everyday office requirement while delivering noticeably faster code execution 😆 (I completed my entire undergraduate thesis on Ubuntu 24.04).

![Ubuntu 24.04 desktop after full configuration](/figures/computer/Linux/My_Ubuntu/Ubuntu24.04.png)

Right after a fresh installation, run `sudo apt update && sudo apt upgrade` to update all packages, then reboot.

**Installation Checklist (recommended order):**

1. Chinese input method (recommended stack: Fcitx5 + `fcitx5-rime` + curated `rime-ice` dictionary + `librime-plugin-octagram` Wanxiang Chinese language model for accurate offline long-sentence input; if shared library versions are too new and cause dependency conflicts, use `aptitude` to downgrade as needed; on Ubuntu 20.04, Fcitx5 is unavailable, so Sogou Pinyin is a decent fallback).
2. Theme customization (install `gnome-tweaks` and `gnome-shell-extension-manager` to manage extensions and themes directly from the desktop).
3. Terminal setup (install `vim` and `git`, configure an `ed25519` SSH key or log in with `gh`, set up `zsh` and `oh-my-zsh`, clone my [dotfiles](https://github.com/wty-yy/dotfiles) and run `./setup.sh`, and install the GPU-accelerated terminal [Kitty](./#installing-and-configuring-kitty-terminal)).
4. GUI Clash proxy client (recommended: the native `.deb` build of `Clash Verge Rev`, or `FlClash`).
5. Common desktop apps (WeChat, QQ, VS Code, and WPS Office all provide official native `.deb` installers; for video playback, use [mpv + Celluloid](./#mpv-and-celluloid-video-player); pair with Spark-Store for other regional desktop apps).
6. LaTeX (compilation on Linux is several times faster than on Windows—even large documents build in under a second).
7. `g++` and Miniforge3 (Mambaforge has officially merged back into Miniforge3, which ships with both `conda` and `mamba`).
8. Hexo blog toolchain (`nvm`, `nodejs`, `npm`, `hexo`).
9. Deep learning environment & Jupyter (PyTorch / TensorFlow, Jupyter themes, and Chinese font support in Matplotlib).
10. [AI Agent Skills](./#configuring-and-using-ai-agent-skills) and [Double Commander as the Default File Manager](./#setting-double-commander-as-the-default-file-manager) (one-command mounting of everyday automation skills plus a high-efficiency dual-pane file manager).

## Ubuntu Basics

For an overview of standard Linux directory layouts and basic Vim usage, see the [Linux Basics section of Configuring the Shell on a Server](/posts/10409-en/#linux-basics).

### Download and Package Commands

#### Installing Packages
> You can switch Ubuntu's APT mirror for faster downloads. The [Tsinghua TUNA Ubuntu Mirror guide](https://mirrors.tuna.tsinghua.edu.cn/help/ubuntu/) documents the exact steps (back up your existing config first; note that starting with Ubuntu 24.04, the default sources file moved from `/etc/apt/sources.list` to `/etc/apt/sources.list.d/ubuntu.sources` in DEB822 format—select the matching Ubuntu version on the TUNA page).

Ubuntu packages typically use the `.deb` extension and can be installed via:

```sh
sudo apt install ./package.deb  # May show a TUI prompt; press Tab to highlight OK, then Enter
sudo dpkg -i package.deb  # Install directly without automatic dependency resolution
```

Ubuntu provides both `apt` and `apt-get`. To list installed/available packages or completely remove packages:

```sh
sudo apt list | grep fcitx  # List all packages matching "fcitx"
# Using purge removes leftover configuration files as well
sudo apt-get purge 'fcitx*'  # Remove all packages starting with "fcitx" cleanly
```

If a Git repository includes a shell install script (`*.sh`), grant execute permission before running it:

```sh
# Example with an install script named install.sh
chmod 777 install.sh  # Grant execute permission
./install.sh  # Run the installer
```

#### Downloading Files from URLs

Common `wget` usage for downloading files from URLs (see [Stack Overflow - What does "wget -O" mean?](https://stackoverflow.com/questions/9830242/what-does-wget-o-mean)):

```sh
wget URL  # Download into the current directory
wget 'URL'  # Wrap long URLs containing special characters in single quotes
wget -P ~/Downloads URL  # Save the file to ~/Downloads
wget -qO- URL | sh  # Pipe a remote *.sh script directly into sh to execute
```

### Common Ubuntu Paths

Any filename starting with `.` is a **hidden file**. To display hidden files in Ubuntu's file manager, toggle the option shown below:

|![Show hidden files in Ubuntu 22.04](/figures/computer/Linux/My_Ubuntu/显示隐藏文件.png)| ![Show hidden files in Ubuntu 24.04](/figures/computer/Linux/My_Ubuntu/显示隐藏文件Ubuntu24.04.png)
|-|-|
|Showing hidden files on Ubuntu 22.04|Showing hidden files on Ubuntu 24.04|

Keep these frequently used Ubuntu directories handy for later configuration steps:

- System binaries under the root filesystem live in `/bin/`.
- User-installed fonts live in `~/.local/share/fonts/`.
- Custom application launcher entries (`.desktop` files) live in `~/.local/share/applications/`.
- User autostart entries live in `~/.config/autostart/` (for standard apps without custom launchers, GNOME Tweaks is an easier way to manage startup applications).
- After installing the `User Themes` GNOME extension, `~/.icons` stores icon packs and cursor themes, and `~/.themes` stores GNOME window/shell themes.

## Essential Initial Configuration
### Enabling the GRUB Boot Menu
> If Ubuntu does not detect another operating system during installation, it configures GRUB to hide the boot menu by default.

Before installing drivers or modifying the system, check whether the GRUB menu appears right after the BIOS splash screen (allowing you to select kernels, recovery mode, or Windows if dual-booting). If it does not appear, enable it right after your first boot into the desktop so you can always reach recovery mode if something goes wrong.

First check whether `/etc/default/grub` exists. If it is missing, copy the default template (see [Ask Ubuntu - there-was-no-etc-default-grub-file](https://askubuntu.com/a/918143)):
```bash
sudo cp /usr/share/grub/default/grub /etc/default/
```

Open the file:
```bash
sudo vim /etc/default/grub
sudo gedit /etc/default/grub  # Ubuntu 22.04
sudo gnome-text-editor /etc/default/grub  # Ubuntu 24.04
```

Locate and update the following two lines:
```vim
# GRUB_TIMEOUT_STYLE=hidden  # Comment out this line by adding a leading #
GRUB_TIMEOUT=10  # Change from 0 to 10 for a 10-second menu countdown before booting the default entry
```
Save, exit, and run `sudo update-grub`.

### Disabling Automatic Updates
Ubuntu's unattended kernel upgrades frequently break third-party kernel modules such as NVIDIA drivers. Disable automatic updates right away:

Press the `Super` (Windows) key, search for `Software & Updates`, open the `Updates` tab, and configure the options as shown below (set checks to `Never` or the longest interval):
![Disable automatic updates for all packages](/figures/computer/Linux/My_Ubuntu/stop_auto_update.png)

### Changing the Kernel Version
> Reference: [CSDN - Detailed Guide to Switching Linux Kernels on Ubuntu](https://blog.csdn.net/IronmanJay/article/details/132395150)

First check the currently running kernel version:
```bash
❯ uname -r
6.8.0-45-generic
```

List available and currently installed kernels (stick to the `-generic` flavor):
```bash
sudo apt search linux-image | grep "linux-image-.*-generic"
sudo dpkg -l | grep linux-image
```
| Searching available kernels | Listing installed kernels (entries marked `ii` are installed) |
| - | - |
| ![Search available kernels](/figures/computer/Linux/My_Ubuntu/查找可安装kernel.png) | ![List installed kernels](/figures/computer/Linux/My_Ubuntu/查找当前kernel.png) |

Install or remove a specific kernel via `apt`:
```bash
# Install a kernel (replace wildcards with the version found above)
sudo apt-get install linux-image-*.*.*-*-generic
sudo apt-get install linux-headers-*.*.*-*-generic
# Uninstall a kernel
sudo apt-get purge linux-image-*.*.*-*-generic
sudo apt-get purge linux-headers-*.*.*-*-generic
```

After installation, reboot and choose `Advanced options for Ubuntu` (the second entry in the GRUB menu) to boot into the newly installed kernel.

### Booting a Specific Kernel by Default
> Reference: [Ask Ubuntu - How can I boot with an older kernel version?](https://askubuntu.com/questions/82140/how-can-i-boot-with-an-older-kernel-version)

Note the 0-based index of your target kernel inside `Advanced options for Ubuntu`, or inspect the list directly:
```bash
sudo grub-mkconfig | grep -iE "menuentry 'Ubuntu, with Linux" | awk '{print i++ " : "$1, $2, $3, $4, $5, $6, $7}'

0 : menuentry 'Ubuntu, with Linux 6.8.0-45-generic' --class ubuntu
1 : menuentry 'Ubuntu, with Linux 6.8.0-45-generic (recovery mode)'
2 : menuentry 'Ubuntu, with Linux 6.8.0-38-generic' --class ubuntu
3 : menuentry 'Ubuntu, with Linux 6.8.0-38-generic (recovery mode)'
```
For example, to boot the second normal kernel entry (`index 2` under submenu `1`), edit `/etc/default/grub`, set `GRUB_DEFAULT="1>2"`, and run `sudo update-grub`. On the next reboot, GRUB will highlight and boot your chosen kernel by default.

### Installing NVIDIA Drivers
> Legacy method: [CSDN - Ubuntu 22.04 Step-by-Step NVIDIA Driver Installation](https://blog.csdn.net/huiyoooo/article/details/128015155)
> 2024.6.12 update: After installing NVIDIA drivers many times, the official [Ubuntu Server NVIDIA driver guide](https://ubuntu.com/server/docs/nvidia-drivers-installation) (`sudo ubuntu-drivers list`, then `sudo ubuntu-drivers install nvidia:535` and reboot) used to be my recommendation.
> 2025.7.9 update: I no longer recommend installing NVIDIA drivers via `ubuntu-drivers` because it pulls unwanted kernel upgrades.
> 2025.10.10 update: Added MOK signing steps so manually installed NVIDIA drivers work with BIOS Secure Boot enabled.

**NVIDIA drivers are tightly coupled to the Linux kernel version.** Switching kernels requires reinstalling the driver. The procedure below builds and installs the driver **specifically for the currently booted kernel**, so make sure you boot into the kernel you intend to keep long-term before starting!

If you have an NVIDIA GPU, using Ubuntu's `ubuntu-drivers` helper tends to bump your kernel to the latest patch release in the same major.minor series (for instance, pulling in `6.8.0-62` when you are booted on `6.8.0-42`), and those auto-pulled kernels are sometimes incomplete (e.g., breaking USB flash drive mounting).

Instead, download the official `*.run` installer for your GPU model directly from [NVIDIA Unix Drivers](https://www.nvidia.com/en-us/drivers/unix/) and install it manually (Secure Boot enrollment steps adapted with help from Gemini 2.5 Pro):

> Follow steps 1 and 2 first. Skipping straight to step 3 will let the installer try to disable `nouveau` itself, which is error-prone—blacklisting it manually is much more reliable.
1. Create a blacklist file to disable the open-source `nouveau` driver in favor of NVIDIA's driver. Run `sudo vim /etc/modprobe.d/blacklist-nouveau.conf` and add:
    ```conf
    blacklist nouveau
    options nouveau modeset=0
    ```
    Save and exit, rebuild the initramfs with `sudo update-initramfs -u`, reboot with `sudo reboot`, and verify that `nouveau` is no longer loaded:
    ```bash
    lsmod | grep nouveau  # Empty output confirms nouveau is disabled
    ```
2. Stop the graphical display manager (Ubuntu uses `gdm3` by default):
    ```bash
    sudo systemctl stop gdm3
    # Or use the display-manager-agnostic method (works for GDM, LightDM, SDDM, etc.)
    sudo systemctl isolate multi-user.target
    ```
3. Run the installer:
    ```bash
    sudo apt install g++ gcc make  # Install required build toolchain first
    chmod +x NVIDIA-Linux-*.run
    sudo ./NVIDIA-Linux-*.run  # Launch the driver installer
    ```
4. Recommended installer prompt choices: for the kernel module license, select **MIT/GPL** (essential—without the open kernel module, newer GPUs like the RTX 6000 will not work, and NVIDIA now prioritizes the open module); when warned to use Ubuntu's APT package instead, choose **Continue installation**; for 32-bit compatibility libraries (`Nvidia-32`), choose **No**; for updating the X11 configuration, choose **Yes**; for registering with **DKMS**, choose **Yes** (so the module automatically rebuilds on kernel updates).
5. If you want to keep **Secure Boot** enabled in BIOS alongside the NVIDIA driver (otherwise simply disable Secure Boot in BIOS), follow these extra steps during and after installation:
    1. When the installer detects Secure Boot and asks whether to sign the kernel module, select **Sign the kernel module**.
    2. When asked whether to delete the private signing key after signing with a newly generated key pair, select **Yes**.
    3. At the final signing summary screen, note the public certificate path—typically `/usr/share/nvidia/nvidia-*.der`—along with the key fingerprint, then select **Yes**.
    4. Reboot (`sudo reboot`). The blue MOK management screen right after the BIOS logo may not appear automatically on the first reboot; if not, proceed to the next step.
    5. Import the certificate manually with `sudo mokutil --import /usr/share/nvidia/nvidia-*.der` (using the exact path from step 3), enter and confirm a one-time enrollment password, and reboot.
    6. On reboot, the blue MOK Manager screen should reliably appear. Choose `Enroll MOK` -> `Continue`, enter the password you just set, confirm, and continue booting into Ubuntu.
    7. Run `nvidia-smi` to verify—if your GPU stats appear, the installation succeeded.

> To uninstall the driver later, run `sudo nvidia-uninstall`.
> If installation fails, inspect `/var/log/nvidia*.log` for the exact error message and troubleshoot accordingly.

**Classic Ubuntu 20.04 / 22.04 issue:** GCC version mismatch—on Ubuntu 20.04 or 22.04, newer drivers (such as 535 or 570) may require `gcc-12` to compile the kernel module:
{% spoiler "GCC Compilation Errors with NVIDIA 535+ Drivers" %}
If driver compilation fails on Ubuntu 22.04 (which defaults to `gcc-11` while NVIDIA 535+ expects `gcc-12`), install `gcc-12` and update the `/usr/bin/gcc` symlink:
```bash
sudo apt install gcc-12  # Install gcc-12
cd /usr/bin
ls -ls | grep gcc  # If gcc -> gcc-11, gcc-11 is currently active
sudo ln -sf gcc-12 gcc  # Point gcc to gcc-12
sudo apt install nvidia-driver-535  # Reinstall the driver
```
{% endspoiler %}


## Software Installation

### Reinstalling Firefox via APT
> Note: Managing GNOME desktop extensions no longer requires a non-Snap browser—you can simply install the native `gnome-shell-extension-manager` app (see [Theme Customization](./#theme-customization) below). Even so, if Firefox is your daily browser, replacing Ubuntu's preinstalled Snap build with the APT `.deb` version yields faster startup times and avoids Snap sandbox permission quirks.

Adapted from [How to install Firefox as a traditional deb package (without snap) in Ubuntu 22.04 or later versions?](https://askubuntu.com/a/1404401), with an additional Tsinghua TUNA mirror option in case `add-apt-repository` cannot connect.

Add the official Mozilla Team PPA:
```bash
sudo add-apt-repository ppa:mozillateam/ppa
```

---

If adding the PPA fails, import the Mozilla signing key and configure the Tsinghua Mozilla APT mirror manually (compatible with Ubuntu 22.04 / 24.04):
```bash
sudo install -d -m 0755 /etc/apt/keyrings
wget -q https://packages.mozilla.org/apt/repo-signing-key.gpg -O- | sudo tee /etc/apt/keyrings/packages.mozilla.org.asc > /dev/null
gpg -n -q --import --import-options import-show /etc/apt/keyrings/packages.mozilla.org.asc | awk '/pub/{getline; gsub(/^ +| +$/,""); if($0 == "35BAA0B33E9EB396F59CA838C0BA5CE6DC6315A3") print "\nThe key fingerprint matches ("$0").\n"; else print "\nVerification failed: the fingerprint ("$0") does not match the expected one.\n"}'
```

Create a dedicated APT source list `/etc/apt/sources.list.d/mozilla.list` (use `arch=amd64` on x86_64):
```bash
echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/packages.mozilla.org.asc] https://mirrors.tuna.tsinghua.edu.cn/mozilla/apt mozilla main" | sudo tee /etc/apt/sources.list.d/mozilla.list > /dev/null
```

---

Pin APT's Firefox package at higher priority than Ubuntu's Snap transitional package:
```bash
echo '
Package: *
Pin: release a=mozilla
Pin-Priority: 1000
' | sudo tee /etc/apt/preferences.d/mozilla-firefox
```

Remove the Snap version of Firefox:
```bash
sudo snap remove firefox
```

{% spoiler "Fixing Snap Uninstall Errors for Firefox" %}
If removing the Snap package throws the following error:
```bash
error: cannot perform the following tasks:
- Remove data for snap "firefox" (1943) (unlinkat /var/snap/firefox/common/host-hunspell/en_ZA.dic: read-only file system)
```

Remove the leftover AppArmor profiles so GNOME integration and native Firefox work cleanly:
```bash
sudo rm /etc/apparmor.d/usr.bin.firefox
sudo rm /etc/apparmor.d/local/usr.bin.firefox
```

Stop and disable the `hunspell` mount unit, then retry `snap remove`:
```bash
sudo systemctl stop var-snap-firefox-common-host\\x2dhunspell.mount
sudo systemctl disable var-snap-firefox-common-host\\x2dhunspell.mount
sudo snap remove firefox
```
{% endspoiler %}

Install Firefox from APT (verify in the output that the package is fetched from the Mozilla APT repo rather than Snap):
```bash
sudo apt update
sudo apt install firefox
```

Finally, allow unattended-upgrades to track the Mozilla PPA so system updates do not reinstall the Snap version:
```bash
echo 'Unattended-Upgrade::Allowed-Origins:: "LP-PPA-mozillateam:${distro_codename}";' | sudo tee /etc/apt/apt.conf.d/51unattended-upgrades-firefox
```

### Installing a Chinese Input Method

The two main Linux input method frameworks are **Fcitx5** and **IBus**. Having used Fcitx4 and IBus extensively, **Fcitx5** is by far the smoothest and most reliable (for a basic walkthrough, see [Zhihu - Installing Fcitx5 on Ubuntu 22.04](https://zhuanlan.zhihu.com/p/508797663)).

However, the built-in Pinyin engine in `fcitx5-chinese-addons` (backed by `libime`) ships with only a small 3.1 MB static dictionary (`/usr/share/libime/sc.dict`) and lacks contextual language modeling, leading to frequent homophone errors on long sentences, technical jargon, or modern vocabulary. I strongly recommend the strongest open-source stack on Linux today: **`fcitx5-rime` + [rime-ice](https://github.com/iDvel/rime-ice) curated dictionaries + `librime-plugin-octagram` with the [Wanxiang Chinese language model (`.gram`)](https://github.com/amzxyz/rime-wanxiang-data)**.

> **Resource footprint of the Wanxiang language model (`.gram`):** This model runs **100% locally and offline** (zero network requests, zero data uploaded). It is not a GPU-hungry neural LLM, but a compact static trie lookup table of precomputed Chinese n-gram collocation probabilities. Keystroke lookups take microseconds, consume **`0 MB` of GPU VRAM** and `< 0.5%` CPU during continuous typing, and use read-only Linux `mmap` (~300 MB RSS)—it will never lag or interfere with deep learning workloads.

#### 1. Installing Fcitx5 and Rime Plugins

```bash
sudo apt update
# Install Fcitx5 core framework, frontend modules, Qt config tool, and built-in Chinese addons
sudo apt install -y fcitx5 fcitx5-frontend-all fcitx5-config-qt fcitx5-chinese-addons im-config
# Install Rime engine, Lua plugin, Octagram grammar plugin, and CLI deployer
sudo apt install -y fcitx5-rime librime-plugin-lua librime-plugin-octagram librime-bin
# Set fcitx5 as the system default input method framework
im-config -n fcitx5
```

#### 2. Configuring Environment Variables

Following [Zhihu - Happily Using Fcitx5](https://zhuanlan.zhihu.com/p/341637818), let `systemd` load user environment variables cleanly via `~/.config/environment.d/fcitx.conf`:
```bash
mkdir -p ~/.config/environment.d
cat << 'EOF' > ~/.config/environment.d/fcitx.conf
XMODIFIERS=@im=fcitx
QT_IM_MODULE=fcitx
SDL_IM_MODULE=fcitx
EOF
```

{% spoiler "Legacy .xprofile and .pam_environment Configuration" %}
1. Set X11 environment variables in `~/.xprofile` (does not affect Wayland):
```vim
cat << 'EOF' >> ~/.xprofile
export XMODIFIERS=@im=fcitx
export GTK_IM_MODULE=fcitx
export QT_IM_MODULE=fcitx
export SDL_IM_MODULE=fcitx
EOF
```
2. Set environment variables in `~/.pam_environment`:
```vim
cat << 'EOF' >> ~/.pam_environment
XMODIFIERS DEFAULT=\@im=fcitx
QT_IM_MODULE DEFAULT=fcitx
SDL_IM_MODULE DEFAULT=fcitx
EOF
```
{% endspoiler %}

#### 3. Deploying rime-ice and the Wanxiang Chinese Language Model (.gram)

Clone the `rime-ice` repository into Fcitx5's Rime user directory (`~/.local/share/fcitx5/rime`) and download the Wanxiang LTS Simplified Chinese `.gram` file:
```bash
# If GitHub access is slow in the terminal, enable a local proxy first, e.g.:
# export https_proxy=http://127.0.0.1:7890 http_proxy=http://127.0.0.1:7890

rime_dir="$HOME/.local/share/fcitx5/rime"
rm -rf "$rime_dir"
# Clone rime-ice curated dictionaries (update anytime later with: git -C ~/.local/share/fcitx5/rime pull)
git clone --depth=1 https://github.com/iDvel/rime-ice.git "$rime_dir"

# Download the Wanxiang Chinese language model (~373 MB, placed directly in the rime root directory)
curl -fL --retry 3 -o "$rime_dir/wanxiang-lts-zh-hans.gram" \
    "https://github.com/amzxyz/rime-wanxiang-data/releases/download/LTS/wanxiang-lts-zh-hans.gram"
```

#### 4. Writing Patch Configs and Compiling the Dictionary Index

Apply customizations through Rime's `.custom.yaml` patch mechanism so upstream files stay untouched and future `git pull` updates never conflict:
```bash
# 1. Global schema patch: enable only rime_ice (Full Pinyin), 7 candidates/page, disable Rime Shift keys
#    (for Shuangpin layouts such as Xiaohe double_pinyin_flypy or Ziranma double_pinyin, replace rime_ice accordingly)
cat << 'EOF' > ~/.local/share/fcitx5/rime/default.custom.yaml
patch:
  schema_list:
    - schema: rime_ice
  menu/page_size: 7
  ascii_composer/switch_key/Shift_L: noop
  ascii_composer/switch_key/Shift_R: noop
EOF

# 2. Attach Wanxiang language model weights and clear pure-English dicts so e.g. `ship` prioritizes 「视频」
cat << 'EOF' > ~/.local/share/fcitx5/rime/rime_ice.custom.yaml
patch:
  grammar:
    language: wanxiang-lts-zh-hans
    collocation_max_length: 6
    collocation_min_length: 3
    collocation_penalty: -14
    non_collocation_penalty: -6
    weak_collocation_penalty: -100
    rear_penalty: -20
  translator/contextual_suggestions: false
  translator/max_homophones: 8
  melt_eng/dictionary: ""          # Disable pure-English candidates (keeps mixed terms like B站/U盘/T恤)
  custom_phrase/user_dict: ""      # Disable sample custom_phrase.txt with 14 hardcoded English words (go/main/code)
EOF
# 3. Precompile dictionary prisms and tables (takes tens of seconds on first build)
rime_deployer --build ~/.local/share/fcitx5/rime /usr/share/rime-data ~/.local/share/fcitx5/rime/build
```
> **Why add those last 2 lines to clean up pure-English candidates:** By default `rime-ice` mounts `melt_eng` plus 14 hardcoded English words at the bottom of `custom_phrase.txt`, so shorthand Pinyin like `ship` gets hijacked by the exact English word `ship` ahead of `视频`. Clearing `melt_eng/dictionary` and `custom_phrase/user_dict` takes just **2 lines** without overriding upstream `translators`/`filters` lists (so future `git pull` upgrades stay conflict-free) while preserving `cn_en` mixed Chinese terms (`B站`, `U盘`, `T恤`). Delete those two lines and rerun `rime_deployer --build` if you prefer typing pure English words inside Chinese mode.

#### 5. Enabling Rime and Restarting Fcitx5

Open `Fcitx 5 Configuration` from the app menu (or run `fcitx5-configtool`) and move **Rime** from the right pane into the active input method list on the left (below `Keyboard - English (US)`). Alternatively, stop Fcitx5, write `~/.config/fcitx5/profile` directly, and restart it:
```bash
fcitx5-remote -e 2>/dev/null || true
mkdir -p ~/.config/fcitx5
cat << 'EOF' > ~/.config/fcitx5/profile
[Groups/0]
Name=Default
Default Layout=us
DefaultIM=rime

[Groups/0/Items/0]
Name=keyboard-us
Layout=

[Groups/0/Items/1]
Name=rime
Layout=

[Groups/0/Items/2]
Name=pinyin
Layout=

[GroupOrder]
0=Default
EOF
setsid -f fcitx5 -d </dev/null >/dev/null 2>&1
```
> Note: On a fresh install where Fcitx5 was just configured for the first time, **log out and back in (or reboot once)** so `im-config` and session-wide environment variables take effect.

**Key shortcuts and handy features:**
- **Switch Chinese/English:** `Super + Space` or left `Shift` by default (customizable under `Global Options` in `fcitx5-configtool`).
- **Paging & single-character selection:** `-` / `=` pages up/down; `[` / `]` commits the first or last character of the highlighted candidate word.
- **Enhanced typing experience:** Type 20–30-character sentences continuously without spaces while the grammar model disambiguates homophones in context; pure-English hijacking is disabled by default (e.g., `ship` surfaces `视频` first while mixed Chinese terms like `B站`, `U盘`, and `T恤` still work—press `Shift` to switch to the English keyboard for pure English); type `uU` + component Pinyin for radical lookup of rare characters (e.g., `uUhuohuo` produces `炎`); type `rq`, `sj`, or `xq` to insert the current date, time, or day of the week.

{% spoiler "Alternative: Enhancing Built-in Fcitx5 Pinyin (Baidu Cloud Pinyin + Wikipedia/Moegirl Dictionaries)" %}
If you prefer not to install Rime—or also want to boost the fallback `pinyin` entry in the profile above—import the [fcitx5-pinyin-zhwiki](https://github.com/felixonmars/fcitx5-pinyin-zhwiki/releases) (Chinese Wikipedia + web slang) and [mw2fcitx](https://github.com/outloudvi/mw2fcitx/releases) (Moegirlpedia) dictionaries, and enable Baidu Cloud Pinyin plus local prediction:
```bash
# 1. Download extended dictionaries to ~/.local/share/fcitx5/pinyin/dictionaries (check GitHub Releases for latest dates)
dict_dir="$HOME/.local/share/fcitx5/pinyin/dictionaries"
mkdir -p "$dict_dir"
curl -fL --retry 3 -o "$dict_dir/zhwiki.dict" \
    "https://github.com/felixonmars/fcitx5-pinyin-zhwiki/releases/download/0.3.1/zhwiki-20261018.dict"
curl -fL --retry 3 -o "$dict_dir/web-slang.dict" \
    "https://github.com/felixonmars/fcitx5-pinyin-zhwiki/releases/download/0.3.1/web-slang-20261018.dict"
curl -fL --retry 3 -o "$dict_dir/moegirl.dict" \
    "https://github.com/outloudvi/mw2fcitx/releases/download/20261024/moegirl.dict"

# 2. Stop Fcitx5 first (so it does not overwrite config files on exit), configure Baidu Cloud Pinyin and local prediction
fcitx5-remote -e 2>/dev/null || true
mkdir -p ~/.config/fcitx5/conf
cat << 'EOF' > ~/.config/fcitx5/conf/cloudpinyin.conf
MinimumPinyinLength=4
Backend=Baidu
EOF
# If pinyin.conf already exists, enable Cloud Pinyin/Prediction and disable English spell candidates (also toggleable via fcitx5-configtool -> Addons -> Pinyin)
if [ -f ~/.config/fcitx5/conf/pinyin.conf ]; then
    sed -i -e 's/^CloudPinyinEnabled=False$/CloudPinyinEnabled=True/' \
           -e 's/^Prediction=False$/Prediction=True/' \
           -e 's/^SpellEnabled=True$/SpellEnabled=False/' \
           ~/.config/fcitx5/conf/pinyin.conf
fi
setsid -f fcitx5 -d </dev/null >/dev/null 2>&1
```
{% endspoiler %}

#### 6. Appearance Customization and Troubleshooting

After installing `gnome-shell-extension-manager` (Extension Manager) in [Theme Customization](./#theme-customization) below, search for and install [Input Method Panel](https://extensions.gnome.org/extension/261/kimpanel/) directly inside it to match the candidate popup's colors and font size to your desktop theme.

> If Fcitx5 cannot be installed on an older release, Sogou Pinyin is a workable alternative with customizable skins (right-click the candidate box to open settings): [Sogou Pinyin for Linux Official Download & Guide](https://shurufa.sogou.com/linux?r=pinyin).

**Important:** If you upgraded Ubuntu beforehand and run into unmet dependency errors when installing Fcitx5 packages, use `aptitude` to resolve the version conflict by downgrading the mismatched libraries (avoid frequent full upgrades on a primary workstation):

```sh
sudo apt install aptitude
sudo aptitude install fcitx5-chinese-addons  # Example when fcitx5-chinese-addons fails to install
# Review the proposed actions (remove / install / downgrade). If the first proposal removes required packages (e.g., fcitx*), press `n` + Enter to inspect the next solution. Once you see a proposal that downgrades the conflicting library versions instead, press `y` + Enter to apply.
```

Fcitx4 can run Sogou Pinyin, but it is outdated and no longer recommended (reference: [CSDN - Installing Sogou Pinyin on Ubuntu 22.04](https://blog.csdn.net/mr_sudo/article/details/124874239)).

IBus tends to stutter frequently and is not recommended either. For reference, here is my older IBus setup (based on [Zhihu - Installing IBus Chinese Input on Ubuntu](https://zhuanlan.zhihu.com/p/132558860)):

{% spoiler "Legacy IBus Installation Steps" %}
```sh
sudo apt install ibus ibus-clutter ibus-gtk ibus-gtk3 ibus-qt4  # Install IBus framework
im-config -s ibus  # Switch framework to IBus
sudo apt install ibus-pinyin  # Install Pinyin engine
```

Open `Settings -> Region & Language -> Manage Installed Languages`, and set the keyboard input method system in `Language Support` to `IBus`.

![Select IBus as the default input method](/figures/computer/Linux/My_Ubuntu/选择IBus作为默认输入法.png)

Reboot, then open `Settings -> Keyboard`:

![Add Chinese input source step 1](/figures/computer/Linux/My_Ubuntu/设置输入法.png)

![Add Chinese input source step 2](/figures/computer/Linux/My_Ubuntu/设置输入法１.png)

You can then toggle input methods with `Super + Space` (`Super` is the Windows key on Ubuntu). Below are the engine preferences—avoid enabling too many extra features, as they degrade responsiveness; enabling partial fuzzy Pinyin and dictionaries is enough.

![IBus Pinyin preferences](/figures/computer/Linux/My_Ubuntu/配置输入法１.png)
{% endspoiler %}

### Theme Customization

Install GNOME Tweaks and the native desktop **Extension Manager**:

```bash
sudo apt install -y gnome-tweaks gnome-shell-extension-manager gnome-shell-extensions
```

Once installed, launch the blue **Extension Manager** app from the application menu and switch to the `Browse` tab to search, install, and configure GNOME extensions directly—no browser connector required. Start by installing `User Themes` so you can customize the GNOME Shell theme in `gnome-tweaks` (for a visual walkthrough, see [Give Your GNOME A Fresh And Elegant Look With Orchis Theme 2022 | Ubuntu 22.04 Customization](https://www.youtube.com/watch?v=4yA9IAY9pJU)).

{% spoiler "Legacy Method: Installing GNOME Extensions via Browser" %}
On Ubuntu 24.04, `chrome-gnome-shell` has been renamed to the transitional package `gnome-browser-connector`:
```sh
sudo apt install gnome-browser-connector  # Formerly chrome-gnome-shell
```
After installing it, open [extensions.gnome.org](https://extensions.gnome.org/) and follow the banner prompt to install the browser add-on (if using Firefox, first switch to the APT package per [Reinstalling Firefox via APT](./#reinstalling-firefox-via-apt), then install [Firefox addon - GNOME Shell](https://addons.mozilla.org/en-US/firefox/addon/gnome-shell-integration/)). Under `Installed extensions`, click the gear icon next to any extension to open its settings:

![Managing GNOME extensions in Firefox](/figures/computer/Linux/My_Ubuntu/火狐浏览器管理插件.png)
{% endspoiler %}

Browse [GNOME-Look](https://www.gnome-look.org/) for community themes. Below are the three assets I use—apply all of them under `Tweaks -> Appearance`:

![GNOME Tweaks Appearance settings](/figures/computer/Linux/My_Ubuntu/tweaks外观配置.png)

1. Window / Shell theme: [Orchis GTK theme](https://www.pling.com/s/Gnome/p/1357889) — extract the archive into `~/.themes`.

2. Icons: [Candy icons](https://www.gnome-look.org/p/1305251) — extract the archive into `~/.icons`.

{% spoiler "Customizing Mouse Cursor Theme and Size" %}
3. Mouse cursor: Since the stock cursor felt too small, I cloned [GitHub - capitaine-cursors](https://github.com/keeferrourke/capitaine-cursors), built multiple cursor sizes, copied the result into `~/.icons`, and selected it in GNOME Tweaks.

   ```sh
   # Install build dependencies per the README and build high-DPI cursors into dist/
   sudo apt install inkscape x11-apps
   ./build.sh -p unix -t dark -d hd
   mv ./dist/dark ~/.icons/capitaine-dark-hd
   ```

Finally, following [How to change mouse pointer size and appearance in GNOME (18.04)?](https://askubuntu.com/questions/1158191/how-to-change-mouse-pointer-size-and-appearance-in-gnome-18-04), install `dconf-editor`, navigate to `org/gnome/desktop/interface/cursor-size`, and adjust the size (I settled on `30`).

   ```sh
   sudo apt install dconf-editor
   ```

   ![Adjusting cursor size in dconf-editor](/figures/computer/Linux/My_Ubuntu/鼠标大小修改.png)
{% endspoiler %}

**Recommended GNOME extensions:**

1. [Input Method Panel](https://extensions.gnome.org/extension/261/kimpanel/): Mentioned above—customizes input method popup font size and matches your GNOME theme colors.
2. [Dash to Dock (supports Ubuntu 24.04)](https://extensions.gnome.org/extension/307/dash-to-dock/) and [Dash to Dock for COSMIC (old)](https://extensions.gnome.org/extension/5004/dash-to-dock-for-cosmic/): Customizes the desktop dock. (If waking from suspend produces duplicate overlapping docks, see [this fix](https://blog.csdn.net/qq_26095375/article/details/120010167): simply remove Ubuntu's built-in dock via `sudo apt remove gnome-shell-extension-ubuntu-dock`.)
3. [OpenWeather Refined (supports Ubuntu 24.04)](https://extensions.gnome.org/extension/6655/openweather/) and [OpenWeather (old)](https://extensions.gnome.org/extension/750/openweather/): Displays current weather and temperature in the top bar.

### Terminal Setup

Start by installing `vim` and `git`, along with clipboard support for `vim`:

> Note: Installing `vim-gtk3` compiles Vim with `+clipboard`, enabling the `+` register to share the system clipboard just like any other register (`"+y` to yank, `"+p` to paste). You can also bind it globally or map it to `;y` in `.vimrc`.

```bash
sudo apt install -y vim git vim-gtk3  # Package name was vim-gtk on Ubuntu 20.04
```

{% spoiler "(Optional) Binding the System Clipboard to Vim" %}
Add the following to `~/.vimrc`:
```vim
" Bind the system clipboard to Vim's unnamed register
set clipboard=unnamedplus

" Or map `;y` to yank into the system clipboard
map ;y "+y
```
{% endspoiler %}

Generate an SSH key pair for Git and add it to your GitHub account (`ed25519` is shorter and more secure than RSA):

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"  # Press Enter through the prompts
cat ~/.ssh/id_ed25519.pub  # Copy the entire output into GitHub -> Settings -> SSH and GPG keys -> New SSH key
```

If you clone/push over HTTPS, install the official GitHub CLI (`gh`) to handle browser OAuth and Git credentials automatically without manually creating plaintext tokens:

```bash
sudo apt install -y gh
gh auth login  # Follow the prompts: GitHub.com -> HTTPS -> Login with a web browser
gh auth setup-git
```

{% spoiler "Alternative: Storing a Personal Access Token in Plain Text with git credential.helper" %}
```sh
git config --global credential.helper store  # Stores credentials in ~/.git-credentials
# When prompted for a password next time, paste a token generated at GitHub -> Settings -> Developer settings -> Personal access tokens -> Tokens (classic)
```
{% endspoiler %}

Install `zsh` and `oh-my-zsh` (use the Gitee mirror if GitHub raw downloads are slow or blocked):

```sh
sudo apt install zsh
# Mirror installer (faster in China)
sh -c "$(wget -O- https://gitee.com/mirrors/oh-my-zsh/raw/master/tools/install.sh)"
# Official GitHub installer
sh -c "$(wget -O- https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
```

You can set up `zsh`, `oh-my-zsh`, and `vim` automatically using [my dotfiles repository](https://github.com/wty-yy/dotfiles), which includes full documentation and a one-command install script.

#### Installing and Configuring Kitty Terminal

Ubuntu's default `gnome-terminal` lacks font ligature support and feels sluggish to render. I strongly recommend switching to **[Kitty](https://sw.kovidgoyal.net/kitty/)**, a cross-platform GPU-accelerated terminal with native ligatures, Nerd Font icons, split panes/tabs, and in-terminal high-res image previews (`kitten icat`).

Because the `kitty` package in Ubuntu's APT repository lags behind upstream, use the [official Kitty binary installer](https://sw.kovidgoyal.net/kitty/binary/) to install into `~/.local/kitty.app` and register it as the system default terminal:

```bash
# 1. Install the latest official Kitty release into ~/.local/kitty.app
curl -L https://sw.kovidgoyal.net/kitty/installer.sh | sh /dev/stdin

# 2. Symlink binaries into ~/.local/bin (ensure ~/.local/bin is in PATH) and register desktop entries
mkdir -p ~/.local/bin ~/.local/share/applications
ln -sf ~/.local/kitty.app/bin/kitty ~/.local/kitty.app/bin/kitten ~/.local/bin/
cp ~/.local/kitty.app/share/applications/kitty.desktop ~/.local/share/applications/
cp ~/.local/kitty.app/share/applications/kitty-open.desktop ~/.local/share/applications/
sed -i "s|Icon=kitty|Icon=$(readlink -f ~)/.local/kitty.app/share/icons/hicolor/256x256/apps/kitty.png|g" ~/.local/share/applications/kitty*.desktop
sed -i "s|Exec=kitty|Exec=$(readlink -f ~)/.local/kitty.app/bin/kitty|g" ~/.local/share/applications/kitty*.desktop

# 3. Register Kitty as the system default terminal (Ctrl+Alt+T and file-manager "Open in Terminal" will launch Kitty)
sudo update-alternatives --install /usr/bin/x-terminal-emulator x-terminal-emulator "$HOME/.local/bin/kitty" 50
sudo update-alternatives --set x-terminal-emulator "$HOME/.local/bin/kitty"
```

Download and install the ligature-enabled monospace font [`CaskaydiaCove Nerd Font`](https://github.com/ryanoasis/nerd-fonts/releases/download/v2.3.3/CascadiaCode.zip) (extract into `~/.local/share/fonts` and run `fc-cache -fv`), then write `~/.config/kitty/kitty.conf`:

```bash
mkdir -p ~/.config/kitty
cat << 'EOF' > ~/.config/kitty/kitty.conf
# Font and size (supports p10k icons and code ligatures such as !=, ->, >=)
font_family      family="CaskaydiaCove Nerd Font"
bold_font        auto
italic_font      auto
bold_italic_font auto
font_size        15.0

# Automatically copy selected text to the system clipboard
copy_on_select   clipboard

# Place the tab bar at the top of the window
tab_bar_edge     top

# Custom keybindings (kitty_mod defaults to ctrl+shift)
map ctrl+shift+r set_tab_title
map kitty_mod+p  toggle_fullscreen
map alt+1        goto_tab 1
map alt+2        goto_tab 2
map alt+3        goto_tab 3
map alt+4        goto_tab 4
map alt+5        goto_tab 5
map alt+6        goto_tab 6
map alt+7        goto_tab 7
map alt+8        goto_tab 8
map alt+9        goto_tab 9
EOF
```

**Useful shortcuts and tips:**
- **Tabs & viewport:** `Ctrl + Shift + T` opens a new tab, `Ctrl + Shift + Q` closes the current tab, `Ctrl + Shift + R` renames the current tab, `Alt + 1~9` jumps directly to a tab, `Ctrl + Shift + P` toggles fullscreen, and `Ctrl + Shift + =/-` adjusts font size on the fly.
- **Inline image previews:** Run `kitten icat demo.png` to display an image directly inside the terminal—especially handy when inspecting experiment plots or remote script outputs.
- **SSH compatibility on remote servers:** Kitty sets `TERM=xterm-kitty` by default. If a newly connected remote server throws `unknown terminal type`, connect via `kitten ssh user@host` to copy Kitty's terminfo automatically (or set `export TERM=xterm-256color` in the remote `.bashrc`/`.zshrc`).

### Clash Installation, Shortcuts, and Autostart

**Recommended: Clash Verge Rev (native `.deb` package)**

My daily driver is [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases). Download the matching `Clash.Verge_*_amd64.deb` release and install it directly:

```bash
sudo apt install ./Clash.Verge_*_amd64.deb
```

Compared with manually wrapping an `AppImage`, the `.deb` installer registers an application menu shortcut automatically. In the left sidebar under `Settings`, you can toggle **Auto Launch** with one click and install **Service Mode** to enable passwordless **TUN Mode** (routing terminal and system-wide traffic transparently). Paste your subscription link under `Profiles`, then enable `System Proxy` or `TUN Mode` under `Settings`.

{% spoiler "Alternative: FlClash (AppImage) Installation, Shortcut, and Autostart" %}
**FlClash GUI client:** Download the `*.AppImage` binary from [FlClash Releases](https://github.com/chen08209/FlClash/releases) and run it directly:
```bash
# Example using FlClash-0.8.92-linux-amd64.AppImage
mkdir -p ~/Programs/FlClash
mv FlClash-0.8.92-linux-amd64.AppImage ~/Programs/FlClash/FlClash.AppImage
chmod +x ~/Programs/FlClash/FlClash.AppImage
```

**Quick setup:** Complete configuration in three steps:
| Import URL (3rd sidebar icon -> Profiles -> Add -> URL -> Submit) | Select proxy (2nd sidebar icon -> latency test -> pick node) | Dashboard (enable System Proxy -> click start in bottom right) |
| --- | --- | --- |
| ![FlClash step 1](/figures/computer/Linux/My_Ubuntu/flclash_step1.png) | ![FlClash step 2](/figures/computer/Linux/My_Ubuntu/flclash_step2.png) | ![FlClash step 3](/figures/computer/Linux/My_Ubuntu/flclash_step3.png) |

**Create an app menu shortcut:** Download the [FlClash icon](/figures/computer/Linux/My_Ubuntu/flclash.png) to `~/Pictures/icons`, then run:
```bash
mkdir -p ~/.local/share/applications
cat > ~/.local/share/applications/flclash.desktop <<EOF
[Desktop Entry]
Type = Application
Name = FlClash
Exec = ${HOME}/Programs/FlClash/FlClash.AppImage
Icon = ${HOME}/Pictures/icons/flclash.png
StartupWMClass = com.follow.clash
EOF
```

**Enable autostart on login:** Copy the `.desktop` file into the autostart directory:
```bash
mkdir -p ~/.config/autostart
cp ~/.local/share/applications/flclash.desktop ~/.config/autostart/
```
{% endspoiler %}

{% spoiler "Legacy Clash for Windows Setup" %}
**Clash for Windows:** Download from [GitHub - clashdownload](https://github.com/clashdownload/Clash_for_Windows/releases). Reference guide: [Using Clash for Windows on Ubuntu](https://www.cfmem.com/2021/09/linux-clash-for-windows-vpnv2ray.html) and the accompanying YouTube walkthrough: https://www.youtube.com/watch?v=pTlso8m_iRk&t=314s

Enabling autostart via GNOME Tweaks (after creating the custom `.desktop` menu entry below): open `Tweaks -> Startup Applications`, click `+`, and add Clash from the app list.
![Configuring autostart in GNOME Tweaks](/figures/computer/Linux/My_Ubuntu/tweaks_autostart.png)

Alternatively, skip Tweaks and simply copy the `.desktop` file into `~/.config/autostart/` (create the directory if needed); it will also show up in the Startup Applications app.

```vim
# Minimal .desktop file
[Desktop Entry]
Name=Clash
Type=Application
Exec=/home/username/Programs/Clash/cfw --no-sandbox
```
{% endspoiler %}

#### Custom Application Menu Entries

For any `AppImage` or portable archive application, you can create an application menu entry manually (see [How to add appimage to Linux menu](https://www.youtube.com/watch?v=gdYp2d_p8T0) and [ArchWiki - Desktop entries](https://wiki.archlinux.org/title/desktop_entries)). Using `clash.desktop` as an example:

```sh
cd ~/.local/share/applications/  # User .desktop launcher files live here
vim clash.desktop
```

```ini
[Desktop Entry]
# Entry type
Type = Application
# Display name used in launcher search
Name = Clash
# Absolute path to the executable (replace /home/username with your own home path)
Exec = /home/username/Programs/Clash/cfw --no-sandbox
# Optional path to the application icon
Icon = /home/username/Pictures/icons/clash.png
```

> Here is the [Clash icon file](/figures/computer/Linux/My_Ubuntu/clash_icon.png) I use.

```sh
# Validate the .desktop file syntax
desktop-file-validate clash.desktop
# Refresh the desktop application database after saving
update-desktop-database ~/.local/share/applications
```

![Custom application launcher entry in GNOME](/figures/computer/Linux/My_Ubuntu/自定义菜单效果图.png)

### Common Desktop Apps and Spark-Store

Most essential desktop and development apps now provide mature official native Linux `.deb` packages. Prefer downloading them directly from the official websites and installing with `sudo apt install ./*.deb` (faster updates without polluting system dependencies):
- **WeChat (official native 4.x):** Download the x86_64 `.deb` from the [WeChat for Linux website](https://linux.weixin.qq.com/) and install directly.
- **QQ (official native build):** Download the x86_64 `.deb` from the [Linux QQ website](https://im.qq.com/linuxqq/) and install directly.
- **VS Code:** Download the `.deb` from the [VS Code Download page](https://code.visualstudio.com/Download) (do **not** install the Snap version from Ubuntu Software, as Chinese input methods often fail in it; installing the official `.deb` also sets up Microsoft's APT repository for automatic updates).
- **WPS Office:** Download the 64-bit `.deb` from the [WPS Office for Linux website](https://linux.wps.cn/).

For other Chinese desktop apps such as NetEase Cloud Music or Baidu Netdisk, you can also install **[Spark-Store](https://www.spark-app.store/)**—an open-source community app store. Download the latest `*_amd64.deb` from the [Spark-Store download page](https://www.spark-app.store/download_latest) and install it (be sure to include the leading `./` for local files):
```bash
sudo apt install ./*_amd64.deb
```
If APT reports individual dependency version conflicts, note the missing package name and resolve it with `aptitude` (warning: on Ubuntu 24.04, never downgrade core system packages like `libc6` or `dpkg`):
```bash
sudo apt install aptitude
sudo aptitude install [missing-package]
# Inspect the proposed solution: if the first proposal skips installing the target package, press n + Enter to cycle through options; once a clean plan appears, press y + Enter
```
Once dependencies are satisfied, re-run `sudo apt install ./*_amd64.deb`, then launch `spark-store` from the application menu to search and install apps in one click.

{% spoiler "Legacy Separate Installation Steps for VS Code, QQ, WeChat, and NetEase Cloud Music (Archived; Some Commands Like apt-key Are Deprecated)" %}
**VS Code** reference: [Installing VS Code with Chinese Input Support on Ubuntu 20.04](https://cyfeng.science/2021/05/20/vs-code-chinese-input/) (avoid the Snap build, which breaks Chinese input):

```sh
wget -q https://packages.microsoft.com/keys/microsoft.asc -O- | sudo apt-key add -
sudo add-apt-repository "deb [arch=amd64] https://packages.microsoft.com/repos/vscode stable main"
sudo apt update && sudo apt install code
```

**New QQ:** https://im.qq.com/linuxqq/index.shtml

**WeChat (Windows port via deepin-wine):** https://github.com/zq1997/deepin-wine

```sh
wget -O- https://deepin-wine.i-m.dev/setup.sh | sh
sudo apt install com.qq.weixin.deepin
# If sending images fails
sudo apt install libjpeg62:i386
# Optionally add a shell alias in ~/.zshrc or create a .desktop shortcut as shown for Clash above
alias wechat=/opt/apps/com.qq.weixin.deepin/files/run.sh
```

> Fix tiny UI scaling in Wine WeChat: [deepin-wine issue #330](https://github.com/zq1997/deepin-wine/issues/330).
> **Close WeChat first**, then run the command below, open the `Graphics` tab, and increase `Screen resolution` (DPI):

```shell
WINEPREFIX=~/.deepinwine/Deepin-WeChat deepin-wine6-stable winecfg
```

**NetEase Cloud Music:** Although the Linux release dates back to 2019, it remains feature-complete and works well:

```sh
# Download the package to ~/Downloads
wget -P ~/Downloads https://d1.music.126.net/dmusic/netease-cloud-music_1.2.1_amd64_ubuntu_20190428.deb
# Install NetEase Cloud Music
sudo dpkg -i ~/Downloads/netease-cloud-music_1.2.1_amd64_ubuntu_20190428.deb
```

Because of shared library conflicts on newer Ubuntu releases, edit `/opt/netease/netease-cloud-music/netease-cloud-music.bash`:

```sh
sudo vim /opt/netease/netease-cloud-music/netease-cloud-music.bash
```

Insert `cd /lib/x86_64-linux-gnu/` between lines 6 and 7. Afterward, you can launch it from the terminal via `netease-cloud-music` or from the application menu (reference: [CSDN - Fixing NetEase Cloud Music Launch Failure on Ubuntu 22.04](https://blog.csdn.net/luoweid/article/details/124484949)):

![Editing the NetEase Cloud Music launch script](/figures/computer/Linux/My_Ubuntu/网易云脚本修改.png)
{% endspoiler %}

### LaTeX

The TeX Live ISO installer is cross-platform and works identically to Windows (reference: [Zhihu - Quick Setup Guide for VS Code + LaTeX on Ubuntu 20.04 LTS](https://zhuanlan.zhihu.com/p/136209984)). Using TeX Live 2021 as an example:

```bash
sudo mount -o loop texlive2020.iso /mnt  # Mount the ISO image
cd /mnt
sudo ./install-tl
# Keep defaults: type I and press Enter (installation takes ~8 minutes)
sudo umount /mnt  # Unmount the ISO image
```

```sh
# Append to ~/.zshrc or ~/.bashrc (adjust the year directory to match your installed TeX Live version)
export PATH=/usr/local/texlive/2021/bin/x86_64-linux:$PATH
export PATH=/usr/local/texlive/2021/texmf-dist/scripts/latexindent:$PATH
export MANPATH=/usr/local/texlive/2021/texmf-dist/doc/man:$MANPATH
export INFOPATH=/usr/local/texlive/2021/texmf-dist/doc/info:$INFOPATH
```

**VS Code setup:** Install the `LaTeX Workshop` extension, press `Ctrl + Shift + P`, open `Preferences: Open User Settings (JSON)`, and merge in the snippet below (ensuring valid JSON syntax):
{% spoiler "VS Code LaTeX Workshop settings.json Configuration" %}
```json
    "latex-workshop.latex.autoBuild.run": "never",
    "latex-workshop.message.error.show": false,
    "latex-workshop.message.warning.show": false,
    "latex-workshop.latex.tools": [
        {
            "name": "xelatex",
            "command": "xelatex",
            "args": [
                "--shell-escape",
                "-synctex=1",
                "-interaction=nonstopmode",
                "-file-line-error",
                "%DOCFILE%"
            ]
        },
        {
            "name": "pdflatex",
            "command": "pdflatex",
            "args": [
                "--shell-escape",
                "-synctex=1",
                "-interaction=nonstopmode",
                "-file-line-error",
                "%DOCFILE%"
            ]
        },
        {
            "name": "bibtex",
            "command": "bibtex",
            "args": [
                "%DOCFILE%"
            ]
        }
    ],

    "latex-workshop.latex.recipes": [
        {
            "name": "xelatex",
            "tools": [
                "xelatex"
            ],
        },
        {
            "name": "pdflatex",
            "tools": [
                "pdflatex"
            ]
        },
        {
            "name": "xe->bib->xe->xe",
            "tools": [
                "xelatex",
                "bibtex",
                "xelatex",
                "xelatex"
            ]
        },
        {
            "name": "pdf->bib->pdf->pdf",
            "tools": [
                "pdflatex",
                "bibtex",
                "pdflatex",
                "pdflatex"
            ]
        }
    ],
```
{% endspoiler %}

Open any `.tex` file and select `xelatex` (for Chinese/Unicode documents) or `pdflatex` (for English documents) in the top-left LaTeX Workshop sidebar to compile your PDF:
![Building LaTeX documents with xelatex and pdflatex in VS Code](/figures/computer/Linux/My_Ubuntu/latex_vscode.jpg)

**Chinese font setup:** To configure custom font families (see [TeX Stack Exchange - Specify different fonts for bold and italic with fontspec](https://tex.stackexchange.com/questions/31739/specify-different-fonts-for-bold-and-italic-with-fontspec)), install the 10 fonts archived in [GitHub - LaTex-Projects/Fonts](https://github.com/wty-yy/LaTex-Projects/tree/main/Fonts); once installed, all of my LaTeX templates compile out of the box:
```bash
git clone https://github.com/wty-yy/LaTex-Projects.git  # My LaTeX template repository for reference
```

![Complete set of 10 Chinese/English LaTeX fonts](/figures/computer/Linux/My_Ubuntu/全部字体.png)

Because `xelatex` reads user-installed fonts directly via `fontconfig`, refresh the font cache and query exact font family names with:

```sh
sudo fc-cache -fv  # Rebuild the font cache
fc-list | grep "home"  # List all fonts and filter those located under /home
```

The family name displayed right after each `.ttf` path is the exact string to pass to `fontspec` in LaTeX:

![Listing installed fonts in the user directory with fc-list](/figures/computer/Linux/My_Ubuntu/显示已有字体.png)

### Fixing Missing Fonts and PDF Export in WPS Office

> Note: Installing WPS Office via Spark-Store appears to bundle these fixes automatically.

**WPS Office 2019:** https://www.wps.cn/product/wpslinux

Download the missing symbol fonts from [Baidu Netdisk - wps_symbol_fonts](https://pan.baidu.com/s/1bFmSqWVDxc7Kc4kbJt3uEQ?_at_=1680680543255) (extraction code: `m5jw`), extract the folder into `~/.local/share/fonts`, and restart WPS to clear the missing-font warning:
![Fixing missing symbol fonts in WPS Office](/figures/computer/Linux/My_Ubuntu/wps解决缺失字体问题.png)

2024.5.24 update: On Ubuntu 24.04, WPS Office **fails to open or export PDFs** because Ubuntu 23.04+ upgraded to `libtiff.so.6`, whereas WPS looks for `libtiff.so.5`. Create a compatibility symlink pointing to `libtiff.so.6`:
```
cd /usr/lib/x86_64-linux-gnu
sudo ln -s libtiff.so.6 libtiff.so.5
```

### Installing g++ and Miniforge3

```bash
sudo apt install -y g++  # gcc is usually preinstalled; install build-essential if you want the full toolchain
```

I recommend **Miniforge3** for Python environment management (note: `Mambaforge` officially merged back into `Miniforge3` and was sunset at the end of 2024; current [GitHub - Miniforge Releases](https://github.com/conda-forge/miniforge/releases) bundle both `conda` and the fast multi-threaded `mamba`, and `conda` itself now defaults to the `libmamba` solver):

```bash
wget https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Linux-x86_64.sh
chmod +x Miniforge3-Linux-x86_64.sh
./Miniforge3-Linux-x86_64.sh  # Choose an install path (e.g., ~/Programs/miniforge3) and answer yes to auto-init at the end
```
Reopen your terminal and you should land in the `base` environment with both `conda` and `mamba` ready to use. If you skipped auto-initialization during installation, run `~/Programs/miniforge3/bin/conda init zsh` (or `bash`).

{% spoiler "Setting Miniforge as the Default Python (Usually Unnecessary After Auto-Init)" %}
Add the following to `~/.zshrc` to put Miniforge's `base` Python on `PATH`:

```sh
# Use Miniforge base environment as the default Python
export PATH="$HOME/Programs/miniforge3/bin:$PATH"
```
{% endspoiler %}

Optionally configure domestic mirrors if needed (though the default `conda-forge` channel is already fast nowadays 😻): [Tsinghua TUNA Anaconda Mirror](https://mirrors.tuna.tsinghua.edu.cn/help/anaconda/) and [Tsinghua TUNA PyPI Mirror](https://mirrors.tuna.tsinghua.edu.cn/help/pypi/).

### Setting Up Hexo Blog Environment

If you maintain a Hexo blog, see [my Blog-SourceCode repository](https://github.com/wty-yy/Blog-SourceCode) for installing `nvm`, `nodejs`, `npm`, and `hexo` (note: simply running `npm config set registry https://registry.npmmirror.com` suffices for a fast mirror in China—there is no longer any need to install `cnpm`).

### Installing Deep Learning Frameworks & Jupyter

Install PyTorch or TensorFlow according to whether you have a discrete NVIDIA GPU, and use `mamba` for Jupyter Notebook:

```bash
# PyTorch (includes CUDA support by default; check https://pytorch.org/ for specific CUDA versions)
pip install torch torchvision torchaudio
# TensorFlow (use tensorflow[and-cuda] with an NVIDIA GPU, or tensorflow for CPU-only)
pip install "tensorflow[and-cuda]"
# Install Jupyter Notebook
mamba install -y jupyter notebook
```

For Vim keybindings inside Jupyter, see [How to use Vim in Jupyter Notebook](https://www.zhihu.com/question/384989800); for custom themes, see [Jupyter Notebook Theme and Color Configuration](/posts/18857-en/).

**Fixing missing Chinese characters in Matplotlib plots:** Download [`SimHei.ttf`](https://www.fontpalace.com/font-details/SimHei/) and install it system-wide first. If Matplotlib still renders tofu boxes, run the following in Jupyter Notebook to locate `mpl-data`:

```python
import matplotlib
matplotlib.matplotlib_fname()
```

Copy `SimHei.ttf` into `.../site-packages/matplotlib/mpl-data/fonts/ttf`, then restart the kernel to render Chinese labels properly.

### Configuring and Using AI Agent Skills

I package my most-used Linux desktop/server administration playbooks, frontend UI polishing guidelines, Git workflows, and academic writing skills in the open-source repository **[GitHub - wty-yy/skills](https://github.com/wty-yy/skills)** (structured as `<category>/<skill>/SKILL.md` for automatic discovery—feel free to star or reuse).

The repository includes an interactive terminal installer `install.sh` (and `install.cmd` on Windows) that symlinks selected skills and global coding instructions [`AGENTS.md`](https://github.com/wty-yy/skills/blob/master/AGENTS.md) (built around Andrej Karpathy's four minimalist engineering principles) into major AI coding agents:

| AI Agent | Default Skills Directory | Global Instructions File |
| --- | --- | --- |
| **Claude Code** (`claude`) | `~/.claude/skills` | `~/.claude/CLAUDE.md` |
| **Codex** (`codex`) | `~/.codex/skills` | `~/.codex/AGENTS.md` |
| **OpenCode** (`opencode`) | `~/.config/opencode/skills` | `~/.config/opencode/AGENTS.md` |
| **Antigravity** (`agy`) | `~/.gemini/config/skills` | `~/.gemini/config/AGENTS.md` |
| **DSH** (`dsh`) | `~/.dsh/skills` | `~/.dsh/AGENTS.md` |

#### 1. Installing, Syncing, and Uninstalling

Clone and keep the repository in a permanent local path (skills are symlinked, so a simple `git pull` keeps every agent in sync with upstream updates):
```bash
git clone https://github.com/wty-yy/skills.git ~/Coding/GitHub/skills
cd ~/Coding/GitHub/skills

# Interactive install: select target AI tools, then toggle categories or individual skills (arrows to move, Space to toggle, Enter to apply)
./install.sh -i

# Target a specific tool (e.g., agy or claude), or mount every skill plus global AGENTS.md across all tools in one command
./install.sh -i agy
./install.sh -i all --yes --global-instructions

# Interactively remove symlinks installed by this repository
./install.sh -r
```

#### 2. Recommended Skills in the Repository

- **Linux Desktop & Server Tools (`Tools/`):**
  - [`doublecmd-setup`](https://github.com/wty-yy/skills/tree/master/Tools/Linux/doublecmd-setup): One-command setup making Double Commander the default file manager and taking over D-Bus `FileManager1` (see [Setting Double Commander as the Default File Manager](./#setting-double-commander-as-the-default-file-manager) below).
  - [`linux-vnc-remote-control`](https://github.com/wty-yy/skills/tree/master/Tools/linux-vnc-remote-control): Configures SSH and multi-monitor X11 desktop sharing on Ubuntu/Debian (TigerVNC + noVNC + optional ZeroTier mesh).
  - [`server-space-sniffer`](https://github.com/wty-yy/skills/tree/master/Tools/Linux/server-space-sniffer): Audits disk usage across `/data` user directories and Docker containers, shared images, logs, and volumes.
  - [`build-vps`](https://github.com/wty-yy/skills/tree/master/Tools/build-vps) / [`sshd-ip-config`](https://github.com/wty-yy/skills/tree/master/Tools/sshd-ip-config): Self-hosted VPS provisioning, Clash Verge subscription maintenance, and IP-allowlisted SSH daemon setup.
  - [`youtube-download`](https://github.com/wty-yy/skills/tree/master/Tools/Downloader/youtube-download) / [`cloud189-download`](https://github.com/wty-yy/skills/tree/master/Tools/Downloader/cloud189-download) / [`token-usage`](https://github.com/wty-yy/skills/tree/master/Tools/LLM/token-usage): Bilingual-subtitle video downloading, Cloud189 resumable downloads, and multi-client LLM token usage dashboards.
- **Software Engineering & UI Refinement (`Coding/`):**
  - [`polish-ui`](https://github.com/wty-yy/skills/tree/master/Coding/polish-ui): De-slops information-dense web consoles and dashboards, eliminates nested card-in-card boxes, and enforces 4px grid tokens and dark-mode surface hierarchy.
  - [`code-simplifier`](https://github.com/wty-yy/skills/tree/master/Coding/code-simplifier) / [`coding-project-standards`](https://github.com/wty-yy/skills/tree/master/Coding/coding-project-standards) / [`git-version-workflow`](https://github.com/wty-yy/skills/tree/master/Coding/git-version-workflow): Code simplification, research repo conventions, and structured Git commit workflows.
- **Academic Writing & De-AI Editing (`Writing/`):**
  - [`write-paper`](https://github.com/wty-yy/skills/tree/master/Writing/write-paper) / [`no-ai-slop`](https://github.com/wty-yy/skills/tree/master/Writing/no-ai-slop): Polishes and translates Chinese/English academic manuscripts, calibrates claims to evidence, and removes 26 recurring AI writing tells.

#### 3. Two Daily Invocation Workflows

1. **Natural-language triggers on a machine with mounted skills:**
   Simply describe the task in Claude Code, Codex, or Antigravity—the agent automatically matches and reads the corresponding `SKILL.md`:
   - *"Install and configure Double Commander as the default file manager on this machine."*
   - *"Audit disk usage across `/data` and Docker internal storage on this server and rank the top consumers."*
   - *"Use `polish-ui` to clean up this console page, remove nested card boxes, and strip the AI aesthetic."*
   - *"Use `write-paper` to polish this Chinese draft and rewrite it into submission-ready English."*
2. **One-off remote prompt (no full repo clone needed / easy to share with others):**
   On a fresh machine or someone else's workstation, paste the GitHub directory URL of a specific skill directly into an AI agent so it fetches and follows the workflow on demand:
   ```text
   Fetch SKILL.md and scripts/ from https://github.com/wty-yy/skills/tree/master/Tools/Linux/doublecmd-setup, strictly follow SKILL.md to install and configure Double Commander as the default file manager on this Linux machine, and run --status afterward to verify.
   ```

## Ubuntu Optimizations

### Setting Double Commander as the Default File Manager

Ubuntu's built-in GNOME Files (Nautilus) is sluggish for frequent cross-directory file management, so I recommend switching to the open-source dual-pane file manager **Double Commander**. On an Ubuntu 24.04 GNOME desktop, four pitfalls need to be addressed together:
1. **Install the Qt5 build (`doublecmd-qt`), not GTK2 (`doublecmd-gtk`):** `doublecmd-gtk` relies on aging GTK 2 and frequently suffers silent X11 crashes (`BadDrawable` / `X_GetGeometry` window-handle races) when switching back from video players or closing tabs. Installing **`doublecmd-qt 1.2.11` (Qt5)** from the upstream OBS repository eliminates those crashes completely (it shares the same `~/.config/doublecmd` config directory and natively supports `fcitx5` Chinese input).
2. **Qt5 dark theme & full system takeover:** Even when GNOME is set to Dark Mode, Qt5's default `fusion` style renders blinding white backgrounds. Installing `adwaita-qt` and injecting `QT_STYLE_OVERRIDE=adwaita-dark` specifically for Double Commander fixes this. Moreover, changing only the `inode/directory` MIME association is not enough: clicking "Show in Folder" in browsers, Zotero, or VS Code calls D-Bus `org.freedesktop.FileManager1`, which still pops open Nautilus alongside Double Commander unless that D-Bus service is also taken over.
3. **Fixing `F1` help-browser popups (and other `F`-key collisions) during Chinese IME renaming on Qt5:** The Lazarus Qt5/Qt6 backend has an upstream bug when handling Fcitx5 commit events ([doublecmd#2768](https://github.com/doublecmd/doublecmd/issues/2768), [lazarus#42591](https://gitlab.com/freepascal.org/lazarus/lazarus/-/issues/42591)): it dispatches `KeyDown` using the committed character code as a virtual keycode (e.g., committing characters like `"数"` (`U+6570`), `"买"` (`U+4E70`), or `p` through the IME leaves low byte `0x70`, which collides with `F1` and launches `https://doublecmd.github.io/doc/zh/index.html` as soon as you press Space). Removing `F1` (`cm_HelpIndex`) in `~/.config/doublecmd/shortcuts.scf` and scoping `F2`–`F9` to `<Control>Files Panel</Control>` preserves every `F2`–`F9` shortcut in the file pane while completely preventing accidental triggers inside rename or search boxes.
4. **Fixing standalone progress-window black screens during archive/copy operations on GNOME X11 + NVIDIA:** With `doublecmd-qt` + `adwaita-dark`, fast archive (`zip.wcx`) or copy operations briefly pop up the standalone progress dialog `TfrmFileOp` (`<ProgressKind>0</ProgressKind>` in `~/.config/doublecmd/doublecmd.xml`). When the dialog closes and switches rapidly, GNOME Shell (Mutter) logs `Object .MetaWindowActorX11 has been already disposed`, leaving an unrendered solid-black `doublecmd` window stuck on screen even though the archive succeeded. The two-part fix (while keeping `adwaita-dark`) is: (1) under **Configuration → Options → File Operations → Initially show operation progress in**, switch from "Separate window" to **"Operations panel"** (`<FileOperations><ProgressKind>2</ProgressKind>`, i.e., `fopkOperationsPanel`, docking progress bars directly into the main window panel); and (2) add `export QT_X11_NO_MITSHM=1` to `~/.local/bin/doublecmd` to bypass Qt5 XCB shared-memory redraw glitches on short-lived subwindows under NVIDIA.

I consolidated the entire takeover, dark-theme/MIT-SHM wrapper (`adwaita-dark` + `QT_X11_NO_MITSHM=1`), `ProgressKind=2` embedded operations panel, `shortcuts.scf` Fcitx5 `F1` fix, and productivity presets into [wty-yy/skills (`doublecmd-setup`)](https://github.com/wty-yy/skills/tree/master/Tools/Linux/doublecmd-setup) (if you already mounted the skills from [Configuring and Using AI Agent Skills](./#configuring-and-using-ai-agent-skills), just tell your AI agent *"Install and configure Double Commander as the default file manager"*). The setup gives you:
- **Stable Qt5 backend + GNOME dark look + anti-black-dialog hardening:** Automatically installs `~/.local/bin/doublecmd` (`QT_STYLE_OVERRIDE=adwaita-dark` + `QT_X11_NO_MITSHM=1`; dark window `#353535`, file pane `#2d2d2d`, light text `#eeeeec` without affecting other Qt5 apps), sets `FileOperations/ProgressKind=2` (docking progress bars into the main window), and patches `shortcuts.scf` to prevent Fcitx5 `F1` help popups.
- **Complete directory and D-Bus `FileManager1` takeover:** Eliminates dual-window popups with GNOME Nautilus (while keeping the `nautilus` package installed so desktop icon extensions do not break).
- **Productivity presets:** Single-instance mode opening new tabs in the existing window (`-C -T`), `F2` rename selecting only the filename stem before the extension, full-filename auto-fit column widths, hidden files shown by default (`Ctrl+.` toggles), and left-click drag-and-drop defaulting to **Move (cut)** without confirmation dialogs (hold `Ctrl` while dragging to copy).

Commands for Ubuntu 24.04 (`amd64`):
```bash
# 1. Install base dependencies and the Qt5 Adwaita style (keep system nautilus installed)
sudo apt update
sudo apt install -y adwaita-qt python3-gi xdg-utils desktop-file-utils

# 2. Download Double Commander 1.2.11 (Qt5) and libqt5pas1 from the official OBS repo and install system-wide
#    (apt automatically replaces doublecmd-gtk if previously installed; see https://download.opensuse.org/repositories/home:/Alexx2000/ for other distros/versions)
BASE_URL="https://download.opensuse.org/repositories/home:/Alexx2000/xUbuntu_24.04/amd64"
curl -fL --retry 3 -o /tmp/libqt5pas1_4.2_amd64.deb "$BASE_URL/libqt5pas1_4.2_amd64.deb"
curl -fL --retry 3 -o /tmp/doublecmd-qt_1.2.11-0_amd64.deb "$BASE_URL/doublecmd-qt_1.2.11-0_amd64.deb"
sudo apt install -y /tmp/libqt5pas1_4.2_amd64.deb /tmp/doublecmd-qt_1.2.11-0_amd64.deb
rm -f /tmp/libqt5pas1_4.2_amd64.deb /tmp/doublecmd-qt_1.2.11-0_amd64.deb

# 3. Clone the skills repo and apply everything in one shot (installs ~/.local/bin/doublecmd wrapper, D-Bus/desktop takeover, ProgressKind=2 in doublecmd.xml, and shortcuts.scf F1 fix)
git clone --depth=1 https://github.com/wty-yy/skills.git /tmp/wty-skills
/usr/bin/python3 /tmp/wty-skills/Tools/Linux/doublecmd-setup/scripts/setup_doublecmd.py --apply --restart

# Optional: inspect all 18 configuration checks or revert to the default file manager
# /usr/bin/python3 /tmp/wty-skills/Tools/Linux/doublecmd-setup/scripts/setup_doublecmd.py --status
# /usr/bin/python3 /tmp/wty-skills/Tools/Linux/doublecmd-setup/scripts/setup_doublecmd.py --revert
```
> Note: If you prefer not to download OBS `.deb` files manually, you can install from Ubuntu's default repo with `sudo apt install -y doublecmd-qt adwaita-qt` (slightly older version, still Qt5). Also note that browser "Upload / Save As" dialogs use `xdg-desktop-portal`'s `FileChooser` interface and remain native dialogs—for fast file selection, highlight the file in Double Commander, press `Ctrl + Shift + C` to copy its full path, switch back to the dialog, and press `Ctrl + L`, paste, and hit Enter.

### Enabling Hibernate Mode
See my separate post: [Configuring Hibernate on Ubuntu 22.04 and 24.04](/posts/51985-en/).

### Enabling Pinch-to-Zoom in Firefox
> On Ubuntu 24.04 under Wayland, multi-touch touchpad gestures work out of the box.

On X11 (reference: [CSDN - Enabling Touch/Trackpad Pinch-to-Zoom in Firefox on Ubuntu](https://blog.csdn.net/weixin_36138462/article/details/116952566)), edit `/etc/security/pam_env.conf` and append `MOZ_USE_XINPUT2 DEFAULT=1` at the end:
```sh
sudo gedit /etc/security/pam_env.conf
```
![Adding MOZ_USE_XINPUT2 to pam_env.conf](/figures/computer/Linux/My_Ubuntu/Firefox浏览器双指缩放配置1.png)

Then open `about:config` in Firefox, search for `dom.w3c_touch_events.enabled`, and set it to `1`:
![Setting dom.w3c_touch_events.enabled in Firefox about:config](/figures/computer/Linux/My_Ubuntu/Firefox浏览器双指缩放配置2.png)

Log out and back in for the change to take effect.

### Fixing Chinese Font Rendering

Reference: [CSDN - Adding and Setting Default Chinese Fonts on Ubuntu](https://blog.csdn.net/mbdong/article/details/122358856). Ubuntu's default CJK fallback often renders Chinese characters with Korean/Japanese Han glyph variants that look awkward or mix Simplified/Traditional forms (e.g., characters like `"将"` and `"径"`). Edit the fontconfig priority file:
- Ubuntu 22.04: `sudo vim /etc/fonts/conf.d/64-language-selector-prefer.conf`
- Ubuntu 24.04: `sudo vim /etc/fonts/conf.d/64-language-selector-cjk-prefer.conf`

Move the `SC` (Simplified Chinese) font entries to the top of each family list (for monospace fonts, I use `CaskaydiaCove Nerd Font`, downloadable from [GitHub - Nerd Fonts - CascadiaCode.zip](https://github.com/ryanoasis/nerd-fonts/releases/download/v2.3.3/CascadiaCode.zip)):
> Look up exact installed font names with `fc-list | grep "<font-name>"`.

![Moving SC fonts to the top in fontconfig](/figures/computer/Linux/My_Ubuntu/中文字体修正.png)

Log out and back in to see the corrected glyphs.

> Unfortunately, GNOME's built-in terminal does not support code ligatures (see [How can I enable firacode ligature on gnome-terminal?](https://askubuntu.com/questions/1447271/how-can-i-enable-firacode-ligature-on-gnome-terminal)). If you want crisp ligature rendering, switch to Kitty as described in [Installing and Configuring Kitty Terminal](./#installing-and-configuring-kitty-terminal) above.

### Desktop Text Overlay (Conky)

(Deprecated—it conflicts with three-finger workspace swipe gestures, showing ugly floating text during transitions.)

{% spoiler "Legacy Desktop Text Overlay (Conky) Setup" %}
I previously used `Pleione` from closebox73's [GitHub - Taurus](https://github.com/closebox73/Taurus) (powered by Conky); see [applying-theme](https://github.com/closebox73/applying-theme) for weather widget setup.

Update the city ID to your location for accurate weather readings:

```sh
vim /home/wty-yy/.config/conky/Pleione/scripts/weather.sh
```

Find your city ID on https://openweathermap.org/find (the trailing numeric ID in the URL, e.g., `1790630`), and update:

```sh
city_id=1790630
```

Finally, switch the date format to English:

![Setting Conky date display to English](/figures/computer/Linux/My_Ubuntu/主题优化-修改时间显示.png)
{% endspoiler %}

### Custom Slideshow Wallpaper

Ubuntu's built-in **Shotwell** photo manager supports custom wallpaper slideshows natively. Place your wallpapers in a folder, open Shotwell, click `File -> Import from Folder`, choose the folder, and click `Import`. Select the imported photos, click `File -> Set as Desktop Slideshow`, and set your desired transition interval.

![Configuring a custom wallpaper slideshow in Shotwell](/figures/computer/Linux/My_Ubuntu/自定义动态壁纸.png)

### Switching iGPU and dGPU on ASUS Laptops

ASUS Linux provides [`supergfxctl`](https://gitlab.com/asus-linux/supergfxctl/-/tree/main) for switching seamlessly between integrated and discrete graphics (my machine is an ASUS TUF Gaming A15 / Tianxuan 4 Ryzen Edition with a Ryzen 9 7940H, whose integrated GPU is already plenty capable). It requires kernel `6.1+` (Ubuntu 22.04+ is fine).
Compared with `system76-power`, `supergfxctl` supports MUX dGPU direct output and VFIO passthrough, and can switch modes cleanly with minimal friction.

Installation steps:

First remove any conflicting GPU switchers if installed:
```bash
sudo apt remove --purge system76-power nvidia-prime ubuntu-prime
```

Install build dependencies:
```bash
sudo apt update && sudo apt install curl git build-essential
```

Install the Rust toolchain:
```bash
# Use a proxy if needed
export http_proxy=127.0.0.1:7890
export https_proxy=127.0.0.1:7890
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
```

Build and install from source:
```bash
git clone https://gitlab.com/asus-linux/supergfxctl.git
cd supergfxctl
make
sudo make install
```

Enable the daemon and add your user to the `users` group:
```bash
sudo systemctl enable supergfxd.service --now
sudo usermod -a -G users $USER
# After rebooting, the current user can run supergfxctl without sudo
groups  # Verify you are in the users group
```

My laptop supports three modes:
- `Integrated` (best for coding on battery): iGPU-only mode; the dGPU is completely powered down for minimal power draw and maximum battery life (no NVIDIA acceleration; dGPU-wired HDMI outputs are disabled).
- `Hybrid` (best when plugged in): Both GPUs active via Optimus offload; higher power draw and shorter battery life, supports NVIDIA GPU acceleration and HDMI output.
- `AsusMuxDgpu`: Dedicated MUX switch mode; highest power draw and shortest battery life, full direct NVIDIA output and HDMI support.

```bash
❯ supergfxctl -h
Optional arguments:
  -h, --help         print help message
  -m, --mode         Set graphics mode
  -v, --version      Get supergfxd version
  -g, --get          Get the current mode
  -s, --supported    Get the supported modes
  -V, --vendor       Get the dGPU vendor name
  -S, --status       Get the current power status
  -p, --pend-action  Get the pending user action if any
  -P, --pend-mode    Get the pending mode change if any
❯ supergfxctl -s
[Integrated, Hybrid, AsusMuxDgpu]
❯ supergfxctl -m Hybrid  # Switch to Hybrid mode
❯ supergfxctl -g  # Check current graphics mode
```

Finally, configure NVIDIA runtime dynamic power management, which supports three values:
- `0x00` (Disabled): GPU remains powered at all times even when idle (highest power draw, highest stability).
- `0x01` (Coarse-grained): GPU enters lower power states when idle but never powers off completely.
- `0x02` (Fine-grained): Recommended. Allows the GPU to enter D3 (Dynamic Power Management) when idle, cutting power draw down to near zero.

`0x02` is enabled by default on Windows but must be opted into on Linux. Some older drivers may be incompatible, though it works without issue on my ASUS TUF A15:
```bash
# Create the modprobe config file
sudo vim /etc/modprobe.d/nvidia-pm.conf
# Paste the line below, then save and exit
options nvidia NVreg_DynamicPowerManagement=0x02
# Rebuild initramfs
sudo update-initramfs -u
# Reboot for the setting to take effect
```

Before and after rebooting, run `nvidia-smi` and check the `Perf` (`P`-state) column—mine dropped from `P6` to `P8`. Performance States dynamically scale GPU clock frequency and voltage: lower numbers mean higher performance, while higher numbers mean lower idle power consumption.

## Useful Ubuntu Shortcuts

### Screenshots

Ubuntu's built-in screenshot shortcuts:

```sh
Alt + PrintScreen  # Capture the currently active window
PrintScreen  # Open the built-in interactive screenshot tool
```

## Useful Ubuntu Tools

### mpv and Celluloid Video Player

Compared with Ubuntu's default video player or VLC, I strongly recommend the **`mpv` + `Celluloid`** stack: `mpv` is a lightweight, high-performance media engine with native GPU hardware decoding, sharp 4K scaling, millisecond-precision OSD timestamps, and frame-by-frame stepping (invaluable both for watching videos and for inspecting robotics/experiment recordings frame by frame); `Celluloid` is a native GNOME/GTK frontend that loads your full `~/.config/mpv/` configuration and keybindings seamlessly.

#### 1. Installing `mpv` and `Celluloid`

```bash
sudo apt update && sudo apt install -y mpv celluloid
```

#### 2. Configuring `mpv.conf` and `input.conf`

Create the configuration and screenshot directories, then write `~/.config/mpv/mpv.conf` (no edits needed on non-NVIDIA systems—`hwdec=nvdec,nvdec-copy,auto-safe` gracefully falls back to whatever hardware or software decoder is available):

```bash
mkdir -p ~/.config/mpv ~/Pictures/mpv_screenshots

cat << 'EOF' > ~/.config/mpv/mpv.conf
# === Video Output & NVIDIA Hardware Decoding (RTX 4080 / Ubuntu X11) ===
vo=gpu
gpu-api=opengl
hwdec=nvdec,nvdec-copy,auto-safe
profile=high-quality

# Crisp 4K downscaling & upscaling
scale=ewa_lanczossharp
dscale=mitchell
cscale=spline36
correct-downscaling=yes
linear-downscaling=yes
sigmoid-upscaling=yes
deband=no

# Smooth playback
video-sync=audio

# === Window & Playback Behavior ===
# Fit 4K / vertical clips cleanly within 85% of the monitor
autofit-larger=85%x85%
# Pause on last frame instead of closing immediately
keep-open=yes
# Always start from 00:00 when reopening clips
save-position-on-quit=no
# Frame-accurate seeking
hr-seek=yes
hr-seek-framedrop=no

# === OSD (with millisecond timestamps for data alignment) ===
osd-fractions=yes
osd-font-size=32
osd-bar-h=1.8
osd-duration=1500

# === Screenshots ===
screenshot-format=png
screenshot-directory=~/Pictures/mpv_screenshots
EOF
```

Next, write the custom keybindings to `~/.config/mpv/input.conf`:

```bash
cat << 'EOF' > ~/.config/mpv/input.conf
# === Frame Stepping ===
. frame-step
, frame-back-step

# === Fine Seeking ===
RIGHT       seek  2 exact
LEFT        seek -2 exact
Shift+RIGHT seek  0.5 exact
Shift+LEFT  seek -0.5 exact
UP          seek  10
DOWN        seek -10

# === Playback Speed ===
[  multiply speed 0.8
]  multiply speed 1.25
BS set speed 1.0

# === 4K Detail Zoom & Reset ===
Alt+= add video-zoom  0.15
Alt+- add video-zoom -0.15
Alt+0 set video-zoom 0; set video-pan-x 0; set video-pan-y 0

# === Toggle Realtime Stats (codec / hwdec / FPS) ===
i script-binding stats/display-stats-toggle
EOF
```

#### 3. Linking `Celluloid` and Setting It as the Default Video Player

By default, `Celluloid` does not automatically load config files from `~/.config/mpv/`. Run the `gsettings` commands below to enable dark mode and point Celluloid to `mpv.conf` and `input.conf` (you can also enable these in `Preferences -> Config Files`):

```bash
# Enable dark theme and load ~/.config/mpv/mpv.conf and input.conf in Celluloid
gsettings set io.github.celluloid-player.Celluloid dark-theme-enable true
gsettings set io.github.celluloid-player.Celluloid mpv-config-enable true
gsettings set io.github.celluloid-player.Celluloid mpv-config-file "file://${HOME}/.config/mpv/mpv.conf"
gsettings set io.github.celluloid-player.Celluloid mpv-input-config-enable true
gsettings set io.github.celluloid-player.Celluloid mpv-input-config-file "file://${HOME}/.config/mpv/input.conf"

# Associate common video MIME types with Celluloid (also configurable in Settings -> Apps -> Default Apps -> Video)
xdg-mime default io.github.celluloid_player.Celluloid.desktop \
    video/mp4 video/x-matroska video/webm video/quicktime video/x-msvideo video/mpeg
```

**Shortcut cheat sheet:**
- **Frame stepping & precise seeking:** `.` / `,` step forward/backward one frame; `→` / `←` seek ±2 seconds exact; `Shift + →/←` seek ±0.5 seconds exact; `↑` / `↓` seek ±10 seconds.
- **Playback speed & zoom:** `[` / `]` scale playback speed by `0.8×` / `1.25×`, `Backspace` resets to `1.0×`; `Alt + =/-` zooms in/out for 4K detail inspection, `Alt + 0` resets zoom and pan; `s` saves a lossless PNG screenshot to `~/Pictures/mpv_screenshots`; `i` toggles the realtime codec/hwdec/FPS stats overlay.

### drawing

A simple lightweight image editor similar to MS Paint—great to pair with screenshots:

```sh
sudo apt install drawing
```

### Downloading an Entire Folder from SourceForge

Reference: https://stackoverflow.com/questions/39668291/download-whole-folder-from-sourceforge — replace `<URL>` with the SourceForge folder page URL:

```sh
curl "<URL>" | tr '"' "\n" | grep "sourceforge.net/projects/.*/download"  | sort  | uniq | while read url; do url=`echo $url | sed 's|/download$||'`; wget $url ; done
```

## Troubleshooting
### Black Screen After an Automatic Ubuntu Kernel Update
Symptom: On a machine with an NVIDIA GPU, after Ubuntu automatically installs a newer kernel, entering your password on the login screen leads to a black screen. Because the NVIDIA driver is compiled against a specific kernel version and GNOME Shell depends on the graphics driver, you need to reinstall the NVIDIA driver first and then reinstall GNOME:

1. Press `Ctrl + Alt + F3` to switch to a text TTY console.
2. Reinstall the NVIDIA driver following [Installing NVIDIA Drivers](./#installing-nvidia-drivers) above.
3. Reinstall `gnome-shell` (which also pulls back `gdm3` and `ubuntu-desktop`):
```bash
sudo apt purge gnome-shell
# If kicked out of the console, press Ctrl + Alt + F3 to re-enter TTY
sudo apt install gnome-shell
reboot  # Reboot and verify you can log back into the graphical desktop
```

If your laptop has both an integrated GPU and a discrete GPU, also double-check that the discrete GPU is enabled in BIOS. On ASUS laptops, use [`supergfxctl`](./#switching-igpu-and-dgpu-on-asus-laptops) as covered above; on other laptops, use `system76-power` to switch between `nvidia`, `integrated`, and `hybrid` modes (see [Graphics Switching (Ubuntu)](https://support.system76.com/articles/graphics-switch-ubuntu/)).
