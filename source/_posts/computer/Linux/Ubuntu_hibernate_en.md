---
title: Configuring Hibernate on Ubuntu 22.04 and 24.04
hide: true
lang: en
math: true
abbrlink: 51985-en
date: 2023-04-04 14:51:25
index_img:
banner_img:
category:
 - Linux
tags:
---

## Configuring Hibernate Options on Ubuntu

On my Yoga 14s laptop, I noticed that closing the lid to enter suspend (standby) mode resulted in high battery drain and sluggish wake-up times, so I decided to switch to hibernate mode instead. Hibernation works by saving the contents of RAM to a disk-based swap area and then powering off the machine; on the next boot, the system restores memory directly from swap. By contrast, suspend mode keeps RAM powered and continues to consume battery.

Because Ubuntu's default installer only allocates a 2 GB swap file—much smaller than system RAM—the guide below covers how to proceed when your existing swap space is insufficient. If you already configured a swap partition or file larger than your RAM during installation, you can refer directly to [How to enable the hibernate option in Ubuntu 20.04?](https://askubuntu.com/questions/1240123/how-to-enable-the-hibernate-option-in-ubuntu-20-04).

### 1. Disable Secure Boot

**Crucial step:** Enter your BIOS setup (by pressing `F12` at boot), locate **Secure Boot**, and disable it (see the comment under the first answer in [How to enable the hibernate option in Ubuntu 20.04?](https://askubuntu.com/a/1241902)). Afterward, run `cat /sys/power/state`; it should return `freeze mem disk`, which confirms hibernation is supported.

Next, follow the approach from [How to Enable Hibernate Function in Ubuntu 22.04 LTS](https://ubuntuhandbook.org/index.php/2021/08/enable-hibernate-ubuntu-21-10/):

### 2. Configure and Resize the Swapfile

Resize your swapfile. With default installation settings, the swapfile is only 2 GB, well below typical RAM capacity. Make sure your swapfile is at least as large as (and ideally larger than) your physical RAM—my system has 16 GB of RAM (check with `free -hm`).

> Once the new swapfile is created, you can delete the old swap file. On Ubuntu 24.04, the default swap file is `/swap.img`.

```sh
sudo swapoff -a  # Disable current swapfile first
sudo dd if=/dev/zero of=/swapfile count=16384 bs=1MiB  # Allocate space in MiB as needed
sudo chmod 600 /swapfile  # Restrict permissions to read and write for root
sudo mkswap /swapfile  # Format as swap space
sudo swapon /swapfile  # Enable swap space
```

Verify whether the swap space is mounted automatically on boot:

```sh
# Check /etc/fstab for swapfile auto-mount configuration.
# If the line below is present, it is already enabled on boot.
# If you see a line starting with /swap.img, swap is not using /swapfile;
# remove that line and add the following line instead:
# /swapfile none swap sw 0 0
$ cat /etc/fstab |grep swap
/swapfile                                 none            swap    sw              0       0
```

If there is no matching entry, run the following command to enable swap on boot:
```sh
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab  # Auto-enable swap space on boot
```

### 3. Find the UUID and Offset

Locate the disk UUID (universally unique identifier) and the swapfile's physical disk offset. First, run `blkid` to get the partition UUID—for example, mine is `d5cc2a80-31ca-43f3-9899-5d966f31598a`:
```sh
$ blkid
/dev/nvme0n1p2: UUID="d5cc2a80-31ca-43f3-9899-5d966f31598a" BLOCK_SIZE="4096" TYPE="ext4" PARTUUID="2d6c34a5-6061-4a69-886a-070eb4f5be04"
```

Next, run `sudo filefrag -v /swapfile` to find the offset of `/swapfile` (**take the value in the first row, fourth column**; in my case, `51759104`):
![swapfile disk offset](/figures/computer/Linux/Ubuntu_hibernate/swapfile磁盘偏移量.png)

### 4. Configure Kernel Parameters

Update the GRUB kernel configuration to specify the swap resume location. Open the config file with Ubuntu's built-in text editor:
```bash
sudo gedit /etc/default/grub  # Ubuntu 22.04
sudo gnome-text-editor /etc/default/grub  # Ubuntu 24.04
```
Append **resume=UUID=xxx resume_offset=xxx** after `GRUB_CMDLINE_LINUX_DEFAULT="quiet splash `, filling in your disk UUID and swapfile offset as shown below:
![Kernel configuration for swap location](/figures/computer/Linux/Ubuntu_hibernate/内核配置swap空间位置.png)

Finally, update GRUB to apply the configuration:

```sh
sudo update-grub
```

Reboot your computer and run `sudo systemctl hibernate`. Check whether the machine powers off completely: if it shuts down and restores your open applications when powered back on, hibernation is working properly. If it wakes back up automatically after a short delay, hibernation failed—run `sudo dmesg | grep PM` to inspect the cause (these test commands come from [CSDN - Resolving Ubuntu 20.10 Hibernate Battery Drain](https://blog.csdn.net/u013810296/article/details/109689738)), and double-check that your UUID and offset values are configured accurately. (If it still fails, refer to the Regenerate initramfs section in [How to Enable Hibernate Function in Ubuntu 22.04 LTS](https://ubuntuhandbook.org/index.php/2021/08/enable-hibernate-ubuntu-21-10/); for me, hibernation worked at this point.)

### 5. Install the Hibernate Status Button Extension

> Note: This is not yet supported on Ubuntu 24.04.

To add a Hibernate option directly to the GNOME power menu, edit the PolicyKit configuration file:
```bash
sudo gedit /etc/polkit-1/localauthority/50-local.d/com.ubuntu.enable-hibernate.pkla  # Ubuntu 22.04
```
Add the following rules:

```vim
[Re-enable hibernate by default in upower]
Identity=unix-user:*
Action=org.freedesktop.upower.hibernate
ResultActive=yes

[Re-enable hibernate by default in logind]
Identity=unix-user:*
Action=org.freedesktop.login1.hibernate;org.freedesktop.login1.handle-hibernate-key;org.freedesktop.login1;org.freedesktop.login1.hibernate-multiple-sessions;org.freedesktop.login1.hibernate-ignore-inhibit
ResultActive=yes
```

Finally, install the [Hibernate Status Button](https://extensions.gnome.org/extension/755/hibernate-status-button/) extension from `Gnome extension` (see [Theme Customization](./#主题自定义) above for how to install GNOME extensions), and the Hibernate option will appear in your power menu:
![Hibernate option](/figures/computer/Linux/Ubuntu_hibernate/休眠选项.png)

### 6. Set Hibernate as the Default Lid-Close Action

To configure your laptop to hibernate automatically when closing the lid (referencing [How to Disable Sleep and Configure Lid Power Settings for Ubuntu or Red Hat Enterprise Linux 7](https://www.dell.com/support/kbdoc/zh-cn/000179566/how-to-disable-sleep-and-configure-lid-power-settings-for-ubuntu-or-red-hat-enterprise-linux-7)), run the following commands:

```sh
systemctl unmask sleep.target suspend.target hibernate.target hybrid-sleep.target
sudo gedit /etc/systemd/logind.conf  # Ubuntu 22.04
sudo gnome-text-editor /etc/systemd/logind.conf  # Ubuntu 24.04
```

Locate `#HandleLidSwitch=suspend`, uncomment it by removing `#`, and change it to `HandleLidSwitch=hibernate`, as shown below:
![Setting lid close action to hibernate](/figures/computer/Linux/Ubuntu_hibernate/修改默认和盖休眠.png)

Save the file and run `systemctl restart systemd-logind` to apply the changes.
