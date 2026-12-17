---
title: 从零配置Ubuntu全过程
hide: false
math: true
category:
  - Linux
abbrlink: 46722
date: 2023-04-01 01:28:49
index\_img: 
banner\_img: 
tags:
---

{% spoiler "更新日志（2024.6 – 2026.12）" %}
- `2026.12.17`：补充[中文输入法](./#安装中文输入法)雾凇拼音清理中文模式下纯英文候选的 2 行最小补丁（避免 `ship` 压过「视频」等简拼抢位）
- `2026.12.11`：补充[Double Commander默认文件管理器](./#double-commander默认文件管理器) Qt5 版在 GNOME X11 + NVIDIA 下压缩/复制弹独立进度窗黑屏的修复（`ProgressKind=2` + `QT_X11_NO_MITSHM=1`）
- `2026.12.3`：更新[Double Commander默认文件管理器](./#double-commander默认文件管理器)为 Qt5 版（`doublecmd-qt 1.2.11`）+ `adwaita-dark` 暗色主题
- `2026.11.30`：加入[Kitty终端安装与配置](./#kitty终端安装与配置)、[AI Agent Skills配置与使用](./#ai-agent-skills配置与使用)与[mpv + Celluloid视频播放器](./#mpv与celluloid视频播放器)
- `2026.11.29`：更新[中文输入法](./#安装中文输入法)（雾凇拼音+万象语法大模型）、[Clash Verge Rev](./#clash安装-快捷方式-自动启动)、原生微信/QQ直装、Miniforge3、Extension Manager，并新增[Double Commander默认文件管理器](./#double-commander默认文件管理器)
- `2026.3.4`：更新[ASUS笔记本电脑集显与独显切换](./#asus笔记本电脑集显与独显切换)
- `2026.2.7`：更新[Clash安装](./#clash安装-快捷方式-自动启动)为 FlClash
- `2026.1.11`：更新[Firefox安装](./#firefox浏览器apt版重装)
- `2025.10.10`：加入[Nvidia驱动安装安全启动凭证](./#nvidia驱动安装)
- `2025.9.11`：加入自启动配置简化、[Clash for Windows图标下载地址](./#clash安装-快捷方式-自动启动)、[Firefox的apt版重装](./#firefox浏览器apt版重装)
- `2025.7.9`：加入[内核切换](./#内核版本修改)和[手动安装Nvidia驱动](./#nvidia驱动安装)
- `2024.11.16`：加入 Ubuntu 24.04 相关内容
- `2024.6.12`：加入星火商店安装程序
{% endspoiler %}

# My Ubuntu

第一次安装 Ubuntu22.04 LTS 记录下安装遇到的问题和解决方法。

![Ubuntu22.04 Orchis主题桌面](/figures/computer/Linux/My_Ubuntu/Ubuntu主题桌面.png)

![Ubuntu22.04配置后效果图](/figures/computer/Linux/My_Ubuntu/Ubuntu配置后效果图.png)

当前Ubuntu已经能够完美支持微信(原生)和QQ(原生)了，文档处理使用WPS完全足够，已经达到日常办公所需的全部要求，还有更高效的代码运行速度😆（我的毕设就完全是在Ubuntu24.04上完成的）

![Ubuntu24.04配置后效果图](/figures/computer/Linux/My_Ubuntu/Ubuntu24.04.png)

刚安装好新系统后，执行 `sudo apt update && sudo apt upgrade` 先将所有的软件更新好，然后重启

**安装内容（推荐顺序安装）**：

1. 中文输入法（推荐使用 Fcitx5 + `fcitx5-rime` + 雾凇拼音（`rime-ice`）精校词库 + `librime-plugin-octagram` 万象中文语法大模型，离线即可实现智能上下文长句输入；注意如果动态链接库版本过高请使用 `aptitude` 进行适当降级，如果使用的是Ubuntu20.04是无法安装Fcitx5的，推荐使用搜狗输入法，效果也不错）
2. 主题自定义（安装 `gnome-tweaks` 和 `gnome-shell-extension-manager` 直接在桌面管理插件与主题）
3. 配置终端（安装vim, git，配置 `ed25519` SSH密钥或 `gh` 登录，zsh, oh-my-zsh，克隆我的 [dotfiles](https://github.com/wty-yy/dotfiles) 执行 `./setup.sh`，并安装配置 GPU 加速终端 [Kitty](./#kitty终端安装与配置)）
4. 可视化Clash代理（推荐使用 `.deb` 原生版 `Clash Verge Rev`，或 `FlClash`）
5. 安装常用桌面软件（微信、QQ、VSCode、WPS 现均有官方原生 `.deb` 安装包，视频播放器推荐 [mpv + Celluloid](./#mpv与celluloid视频播放器)，也可配合星火商店安装其他国产软件）
6. 安装LaTeX（LaTeX速度是Windows上的数倍，编译多长的文件都是一秒不到）
7. 安装g++, Miniforge3（Mambaforge 已正式合并回 Miniforge3，内置 `conda` 与 `mamba`）
8. 安装Blog配置（安装nvm，nodejs，npm，hexo）
9. 安装深度学习环境 & Jupyter（PyTorch / TensorFlow，配置Jupyter主题、matplotlib中文字体）
10. 配置 [AI Agent Skills](./#ai-agent-skills配置与使用) 与 [Double Commander 默认文件管理器](./#double-commander默认文件管理器)（一键挂载常用自动化技能与高效双栏文件管理器）

## Ubuntu基础知识

Linux基础路径解释和vim的基础用法可以参考Blog中的 [在服务器上配置shell - Linux基础知识](https://wty-yy.space/posts/10409/#linux%E5%9F%BA%E7%A1%80%E7%9F%A5%E8%AF%86) 部分。

### 下载命令

#### 安装安装包
> 可以对Ubuntu安装包下载地址换源，[清华源官网](https://mirrors.tuna.tsinghua.edu.cn/help/ubuntu/)中方法写的非常清楚（记得备份；注意 Ubuntu 24.04 起系统默认软件源文件已从 `/etc/apt/sources.list` 迁移至 `/etc/apt/sources.list.d/ubuntu.sources`，请按清华源对应版本页面选择 DEB822 格式配置）

Ubuntu的安装包后缀一般为 `.deb` 可以使用

```sh
sudo apt install ./package.deb  # 可能出现可视化窗口，需要通过 tab 选中 ok 按钮，然后 enter 回车
sudo dpkg -i package.deb  #  直接安装
```

Ubuntu的安装有 `apt` 和 `apt-get` 两种，查看全部安装包和卸载安装包方法如下

```sh
sudo apt list | grep fcitx  # 查看全部包含 fcitx 名称的安装包
# 推荐使用 purge 可以删除相关的无用文件
sudo apt-get purge 'fcitx*'  # 可以删除全部以 fcitx 开头的安装包，避免卸载不干净
```

如果从git上clone下来的仓库中，有脚本安装文件以 `*.sh` 结尾，需要先赋予运行权限，然后执行：

```sh
# 例如安装脚本名称为 install.sh
chmod 777 install.sh  # 赋予权限
./install.sh  # 执行安装
```

#### 下载url链接文件

下载url连接所用的命令，[stack overflow - What does "wget -O" mean?](https://stackoverflow.com/questions/9830242/what-does-wget-o-mean)。

```sh
wget URL  # 默认下到当前目录下
wget 'URL'  # 如果链接太长记得加上单引号
wget -P ~/Downloads URL  # 将文件下载到目录 ~/Downloads 中
wget -qO- URL | sh  # 将远程 *.sh 脚本直接通过管道交给 sh 执行安装
```

### Ubuntu常用路径

所有以 `.` 开头的文件名都是**隐藏文件**，要在Ubuntu的文件管理器中显示可以看下图操作：

|![显示隐藏文件](/figures/computer/Linux/My_Ubuntu/显示隐藏文件.png)| ![显示隐藏文件Ubuntu24.04](/figures/computer/Linux/My_Ubuntu/显示隐藏文件Ubuntu24.04.png)
|-|-|
|显示隐藏文件Ubuntu22.04|显示隐藏文件Ubuntu24.04|

Ubuntu中有以下的一些常用路径，便于后续找到文件位置：

- 根目录下可执行文件位于 `/bin/` 文件夹内。
- 用户安装的字体位于 `~/.local/share/fonts/` 文件夹内。
- 用户配置的搜索栏应用快捷图标位于 `~/.local/share/applications/` 文件夹内。
- 用户配置的开机自启位于 `~/.config/autostart/` 文件夹内（如果不是自定义启动文件，推荐使用tweaks设置开机启动项）。
- 安装完主题配置插件 `User Themes` 后，`~/.icons` 文件夹用于保存主题图标和鼠标图标，`~/.themes` 用于保存GNOME窗口配色。

## 前置重要配置
### 打开grub引导界面
> 在安装Ubuntu时候如果没有检测到双系统，grub引导界面会自动设置为跳过

安装开始全部安装前，我们先观察下BIOS界面过后，我们有没有看到grub界面（一个可以通过上下键选择进入不同Ubuntu版本、恢复模式、Windows(如果有)的界面）如果没有，请最好在第一次启动Ubuntu可视化界面后，先将其打开（避免安装出错都进不了恢复模式）：

先查看有没有 `/etc/default/grub` 文件，如果没有则需要手动拷贝一个（参考[Ask Ubuntu - there-was-no-etc-default-grub-file](https://askubuntu.com/a/918143)）
```bash
sudo cp /usr/share/grub/default/grub /etc/default/
```

打开文件
```bash
sudo vim /etc/default/grub
sudo gedit /etc/default/grub  # Ubuntu 22.04
sudo gnome-text-editor /etc/default/grub  # Ubuntu 24.04
```

找到如下两行修改为
```vim
# GRUB_TIMEOUT_STYLE=hidden  # 在前面加上个#注释掉
GRUB_TIMEOUT=10  # 从0改成10，表示有10秒的选择时间，否则默认进入第一个模式
```
保存退出，执行`sudo update-grub`即可。

### 暂停自动更新
由于Ubuntu会自动更新系统内核导致很多问题，例如Nvidia驱动无法识别等，所以必须关闭自动更新功能，方法如下：

按 `super` 键（win键）搜索 `Software & Updates` 找到 `Updates` 将选项修改为下图样式（所有的更新都选Never或者时间最长）
![取消全部包的自动更新](/figures/computer/Linux/My_Ubuntu/stop_auto_update.png)

### 内核版本修改
> 参考[CSDN - Ubuntu系统更换Linux内核的详细方法汇总](https://blog.csdn.net/IronmanJay/article/details/132395150)

首先查看当前的内核版本：
```bash
❯ uname -r
6.8.0-45-generic
```

查看可安装的内核版本（只推荐用generic版的内核）：
```bash
sudo apt search linux-image | grep "linux-image-.*-generic"
sudo dpkg -l | grep linux-image
```
| 查找可安装kernel | 查找当前kernel（前面带有 `ii` 就是已安装的） |
| - | - |
| ![查找可安装kernel](/figures/computer/Linux/My_Ubuntu/查找可安装kernel.png) | ![查找当前kernel](/figures/computer/Linux/My_Ubuntu/查找当前kernel.png) |

用 `apt` 安装或卸载内核：
```bash
# 安装内核（后面填上面搜索到的内核版本号）
sudo apt-get install linux-image-*.*.*-*-generic
sudo apt-get install linux-headers-*.*.*-*-generic
# 卸载内核
sudo apt-get purge linux-image-*.*.*-*-generic
sudo apt-get purge linux-headers-*.*.*-*-generic
```

安装完成后，重启，在grub引导界面中选择第二个 `Advanced options for Ubuntu`，就可以看到刚才安装的内核了，进入即可。

### 指定启动内核版本启动
> 参考 [Ask Ubuntu - How can I boot with an older kernel version?](https://askubuntu.com/questions/82140/how-can-i-boot-with-an-older-kernel-version)

记下每次在 `Advanced options for Ubuntu` 中想要进入的内核属于列表中的第几个（从0开始），或者直接查看：
```bash
sudo grub-mkconfig | grep -iE "menuentry 'Ubuntu, with Linux" | awk '{print i++ " : "$1, $2, $3, $4, $5, $6, $7}'

0 : menuentry 'Ubuntu, with Linux 6.8.0-45-generic' --class ubuntu
1 : menuentry 'Ubuntu, with Linux 6.8.0-45-generic (recovery mode)'
2 : menuentry 'Ubuntu, with Linux 6.8.0-38-generic' --class ubuntu
3 : menuentry 'Ubuntu, with Linux 6.8.0-38-generic (recovery mode)'
```
例如想要进入第二个内核终端，则编辑 `/etc/default/grub` 文件修改 `GRUB_DEFAULT="1>2"`，更新 `sudo update-grub`，重启后就会发现默认的光标就处于我们想要的内核上面啦，默认就可以进入想要的内核了！

### Nvidia驱动安装
> 老方法：Nvidia驱动安装方法：[CSDN-【ubunbu 22.04】 手把手教你安装nvidia驱动](https://blog.csdn.net/huiyoooo/article/details/128015155)
> 2024.6.12 更新：安装了很多次Nvidia驱动，推荐方法还是按照 Ubuntu 官方给出的[安装方法](https://ubuntu.com/server/docs/nvidia-drivers-installation)，使用 `sudo ubuntu-drivers list` 查看建议安装的 Nvidia 驱动，`sudo ubuntu-drivers install nvidia:535` 安装指定的显卡版本，重启即可。
> 2025.7.9. 更新：不推荐再用 `ubuntu-drivers` 来安装Nvidia驱动，因为会自动更新
> 2025.10.10. 更新：在bios安全启动功能后，通过MOK将Nvidia显卡驱动加入安全启动

**Nvidia驱动和内核版本强挂钩！** 如果修改了内核版本，那么Nvidia驱动就要重装，下面安装会**直接安装到当前启动的内核**上，请先启动你以后想要长期用的内核版本！

如果有Nvidia显卡则需要安装驱动，官方的 `ubuntu-drivers` 安装方法会导致将当前的**内核会固定前两个版本号自动更新到最新版本上**（例如，当前启动的是 `6.8.0-42`，但是安装驱动时会自动安装 `6.8.0-62`），但是自动安装的驱动又不完整（例如，无法打开U盘）

所以还是推荐从 [Nvidia-Driver](https://www.nvidia.com/en-us/drivers/unix/) 上搜索你的显卡型号，直接下载 `*.run` 文件，安装方法如下：（安全启动方法参考Gemini 2.5 Pro）

> 推荐先执行前两步，如果不执行直接第3步开始安装也会要求禁用nouveau，但是可能会发生报错，不稳定，因此推荐手动禁用nouveau
1. 创建Nouveau黑名单文件，禁用开源的显卡驱动，使用Nvidia的专有驱动，创建文件 `sudo vim /etc/modprobe.d/blacklist-nouveau.conf`，编辑内容
    ```conf
    blacklist nouveau
    options nouveau modeset=0
    ```
    保存并退出，更新内核启动镜像 `sudo update-initramfs -u`，重启电脑 `sudo reboot`，检查是否成功禁用Nouveau
    ```bash
    lsmod | grep nouveau  # 没有任何输出就是成功禁用
    ```
2. 停用图形界面服务：默认的Ubuntu界面为gdm3，执行
    ```bash
    sudo systemctl stop gdm3
    # 或者更一般的方法，如果使用GDM, LightDM, SDDM等所有图形化界面
    sudo systemctl isolate multi-user.target
    ```
3. 开始安装：
    ```bash
    sudo apt install g++ gcc make  # 先安装好编译器
    chmod +x NVIDIA-Linux-*.run
    sudo ./NVIDIA-Linux-*.run  # 开始安装驱动文件
    ```
4. 安装中一些其他选项："License版本"选"MIT"（一定选这个，不然RTX 6000就无法使用，好像开源版的更新比闭源更好了），"建议用Ubuntu的apt安装"选continue install, "Nvidia-32"选No，"X11配置文件"选Yes，"注册到DKMS"选Yes（在内核更新后自动重新编译）
5. 如果你和我一样希望在安全模式下启动Nvidia驱动（如果不需要可以在bios中关闭安全启动），就需要额外进行一些配置：
    1. 安装过程中会提示启用了安全启动，是否创建内核模块签名，选 Sign the kernel module
    2. 已使用新密钥签名，是否删除私有签名，选Yes
    3. 最后一步会给出签名的相关信息，包含一个存储路径`/usr/share/nvidia/nvidia-*.der`（记住这个路径），和一串字符，代表签名的凭证，选Yes
    4. 完成安装重启 `sudo reboot`，可能进不去MOK界面（在bios图标过后会自动进入一个蓝色界面），继续执行下面方法
    5. 导入密钥`sudo mokutil --import /usr/share/nvidia/nvidia-*.der`（这个就是第3步的签名路径），输入两次自定义的密码，重启
    6. 完成第5步后重启，应该能稳定触发MOK管理程序，选择`Enroll MOK`（注册MOK），接下来选择`Continue`就会提示输入第5步自定义的密码，输入密码后回车，继续启动进入系统
    7. 测试`nvidia-smi`命令是否可用，返回显卡信息就安装完毕了

> 如果要卸载安装直接运行`sudo nvidia-uninstall`命令即可
> 如果安装出现问题，找生成的 `/var/log/nvidia*.log` 日志文件查看 error 内容，网上搜索解决问题

**Ubuntu20,22的经典安装问题**：GCC版本问题，在Ubuntu20或22上，可能需要更新到GCC-12，才能安装570的驱动
{% spoiler Nvidia 535以上版本的驱动gcc编译过程报错 %}
如果在驱动安装编译过程中发生报错，535 版本的驱动可能报错，这是 Ubuntu 22.04 的默认 gcc 版本为 11，而驱动的编译版本为 `gcc-12`，我们需要去将其修改为 `gcc-12`：
```bash
sudo apt install gcc-12  # 安装gcc-12
cd /usr/bin
ls -ls | grep gcc  # 看到 gcc -> gcc-11, 说明当前使用的是 gcc-11
sudo ln -sf gcc-12 gcc  # 重新连接到 gcc-12
sudo apt install nvidia-driver-535  # 重新安装驱动
```
{% endspoiler %}


## 软件安装

### Firefox浏览器apt版重装
> 注：如今管理 GNOME 桌面插件可直接安装桌面版 `gnome-shell-extension-manager`（见下文[主题自定义](./#主题自定义)），不再强制依赖非 Snap 版浏览器。但如果你日常主力使用 Firefox，仍建议将系统自带的 Snap 版替换为 APT 版，启动更快且无沙盒权限问题。

安装方法参考 [How to install Firefox as a traditional deb package (without snap) in Ubuntu 22.04 or later versions?](https://askubuntu.com/a/1404401)，这里给出清华源配置，避免 `add-apt-repository` 无法连接的问题

添加官方APT源
```bash
sudo add-apt-repository ppa:mozillateam/ppa
```

---

如果添加不上，手动配置密钥与清华 Mozilla 源（兼容 Ubuntu 22.04 / 24.04）：
```bash
sudo install -d -m 0755 /etc/apt/keyrings
wget -q https://packages.mozilla.org/apt/repo-signing-key.gpg -O- | sudo tee /etc/apt/keyrings/packages.mozilla.org.asc > /dev/null
gpg -n -q --import --import-options import-show /etc/apt/keyrings/packages.mozilla.org.asc | awk '/pub/{getline; gsub(/^ +| +$/,""); if($0 == "35BAA0B33E9EB396F59CA838C0BA5CE6DC6315A3") print "\nThe key fingerprint matches ("$0").\n"; else print "\nVerification failed: the fingerprint ("$0") does not match the expected one.\n"}'
```

写入独立的软件源文件 `/etc/apt/sources.list.d/mozilla.list`（x86_64 架构使用 `arch=amd64`）：
```bash
echo "deb [arch=amd64 signed-by=/etc/apt/keyrings/packages.mozilla.org.asc] https://mirrors.tuna.tsinghua.edu.cn/mozilla/apt mozilla main" | sudo tee /etc/apt/sources.list.d/mozilla.list > /dev/null
```

---

运行以下命令修改 apt 版本的 Firefox 优先于 snap 版本
```bash
echo '
Package: *
Pin: release a=mozilla
Pin-Priority: 1000
' | sudo tee /etc/apt/preferences.d/mozilla-firefox
```

卸载snap版Firefox
```bash
sudo snap remove firefox
```

{% spoiler 点击显/隐 snap卸载报错解决方法 %}
如果snap卸载报错：
```bash
error: cannot perform the following tasks:
- Remove data for snap "firefox" (1943) (unlinkat /var/snap/firefox/common/host-hunspell/en_ZA.dic: read-only file system)
```

删除以下文件，便于GNOME扩展可以直接使用
```bash
sudo rm /etc/apparmor.d/usr.bin.firefox
sudo rm /etc/apparmor.d/local/usr.bin.firefox
```

停止hunspell服务并重新尝试卸载
```bash
sudo systemctl stop var-snap-firefox-common-host\\x2dhunspell.mount
sudo systemctl disable var-snap-firefox-common-host\\x2dhunspell.mount
sudo snap remove firefox
```
{% endspoiler %}

安装apt版firefox，可以从下载源看出是apt还是snap版的
```bash
sudo apt update
sudo apt install firefox
```

最后为避免自动更新导致snap版重装，执行以下命令
```bash
echo 'Unattended-Upgrade::Allowed-Origins:: "LP-PPA-mozillateam:${distro_codename}";' | sudo tee /etc/apt/apt.conf.d/51unattended-upgrades-firefox
```

### 安装中文输入法

常用有两种输入法框架：**Fcitx5, IBus**。对比体验过 Fcitx4 和 IBus 后，**Fcitx5** 输入最为流畅稳定（基础安装也可参考 [知乎 - Ubuntu22.04安装Fcitx5中文输入法（详细）](https://zhuanlan.zhihu.com/p/508797663)）。

不过 `fcitx5-chinese-addons` 自带的内置拼音（底层为 `libime`）默认仅配备一个 3.1MB 的基础静态词库（`/usr/share/libime/sc.dict`），缺乏上下文语义判断，打长句、专业术语或新词时容易选错同音字。因此强烈推荐直接配置目前 Linux 下体验最强的开源组合：**`fcitx5-rime`（中州韵） + [雾凇拼音（rime-ice）](https://github.com/iDvel/rime-ice) 精校词库 + `librime-plugin-octagram` [万象中文语法大模型（`.gram`）](https://github.com/amzxyz/rime-wanxiang-data)**。

> **关于万象语法大模型（`.gram`）的资源占用说明**：该模型 **100% 纯本地离线运行**（零联网、零隐私上传），并非消耗显卡算力的神经网络大模型，而是基于大规模中文语料预先计算好词组搭配概率的紧凑静态前缀树（Trie）索引表。打字时仅做微秒级查表，**GPU 显存占用为 `0 MB`**，连续打字 CPU 占用不到 `0.5%`，并通过 Linux `mmap` 按需只读映射（常驻内存约 300MB），完全不会卡顿或影响深度学习实验。

#### 1. 安装 Fcitx5 框架与 Rime 插件

```bash
sudo apt update
# 安装 Fcitx5 核心框架、前端模块、图形配置工具及内置中文插件
sudo apt install -y fcitx5 fcitx5-frontend-all fcitx5-config-qt fcitx5-chinese-addons im-config
# 安装 Rime 引擎、Lua 扩展插件、Octagram 语法模型插件及命令行编译工具
sudo apt install -y fcitx5-rime librime-plugin-lua librime-plugin-octagram librime-bin
# 将系统默认输入法框架切换为 fcitx5
im-config -n fcitx5
```

#### 2. 配置环境变量

参考 [知乎 - 开心的使用fcitx5进行输入](https://zhuanlan.zhihu.com/p/341637818)，使用 Linux 自带的 `systemd` 加载用户环境变量，创建 `~/.config/environment.d/fcitx.conf`：
```bash
mkdir -p ~/.config/environment.d
cat << 'EOF' > ~/.config/environment.d/fcitx.conf
XMODIFIERS=@im=fcitx
QT_IM_MODULE=fcitx
SDL_IM_MODULE=fcitx
EOF
```

{% spoiler "旧版xprofile和pam_enviroment环境变量配置" %}
1. `~/.xprofile` 配置X11的环境变量（不影响Wayland），执行下面命令自动直接写入文件
```vim
cat << 'EOF' >> ~/.xprofile
export XMODIFIERS=@im=fcitx
export GTK_IM_MODULE=fcitx
export QT_IM_MODULE=fcitx
export SDL_IM_MODULE=fcitx
EOF
```
2. `~/.pam_environment` 中配置环境变量
```vim
cat << 'EOF' >> ~/.pam_environment
XMODIFIERS DEFAULT=\@im=fcitx
QT_IM_MODULE DEFAULT=fcitx
SDL_IM_MODULE DEFAULT=fcitx
EOF
```
{% endspoiler %}

#### 3. 部署雾凇拼音（rime-ice）与万象中文语法大模型（.gram）

将雾凇拼音仓库克隆到 Fcitx5 的 Rime 用户目录 `~/.local/share/fcitx5/rime`，并下载万象 LTS 简体语法模型文件：
```bash
# 若终端访问 GitHub 较慢，可先开启本地代理，例如：
# export https_proxy=http://127.0.0.1:7890 http_proxy=http://127.0.0.1:7890

rime_dir="$HOME/.local/share/fcitx5/rime"
rm -rf "$rime_dir"
# 克隆雾凇拼音精校词库（日后更新词库只需执行 git -C ~/.local/share/fcitx5/rime pull）
git clone --depth=1 https://github.com/iDvel/rime-ice.git "$rime_dir"

# 下载万象中文语法大模型（约 373MB，直接放在 rime 根目录下）
curl -fL --retry 3 -o "$rime_dir/wanxiang-lts-zh-hans.gram" \
    "https://github.com/amzxyz/rime-wanxiang-data/releases/download/LTS/wanxiang-lts-zh-hans.gram"
```

#### 4. 写入补丁配置并编译词库索引

使用 Rime 的 `.custom.yaml` 补丁机制写入自定义配置（不污染上游仓库文件，方便后续 `git pull` 升级词库）：
```bash
# 1. 全局方案补丁：仅启用雾凇全拼（rime_ice），每页 7 个候选，屏蔽 Rime 内置 Shift 避免与 Fcitx5 冲突
#    （若使用双拼，如小鹤双拼 double_pinyin_flypy 或自然码 double_pinyin，对应替换 rime_ice 即可）
cat << 'EOF' > ~/.local/share/fcitx5/rime/default.custom.yaml
patch:
  schema_list:
    - schema: rime_ice
  menu/page_size: 7
  ascii_composer/switch_key/Shift_L: noop
  ascii_composer/switch_key/Shift_R: noop
EOF

# 2. 挂载万象语法大模型（官方推荐权重），并置空纯英文词库避免 ship→ship 压过「视频」等简拼抢位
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
  melt_eng/dictionary: ""          # 关闭纯英文候选（仍保留 B站/U盘/T恤 等中英混输词）
  custom_phrase/user_dict: ""      # 屏蔽示例短语表末尾 go/main/code 等 14 个硬编码英文词
EOF
# 3. 预编译词库棱镜与索引表（首次编译约需几十秒）
rime_deployer --build ~/.local/share/fcitx5/rime /usr/share/rime-data ~/.local/share/fcitx5/rime/build
```
> **为什么推荐加上最后 2 行清理纯英文候选**：雾凇默认挂载了英文次翻译器 `melt_eng` 与含 14 个英文单词的示例 `custom_phrase.txt`，打 `ship` 等简拼时英文精确匹配会压过「视频」直接抢占首位；只需置空 `melt_eng/dictionary` 与 `custom_phrase/user_dict` 这 **2 行**，无需重写上游整个 `translators`/`filters` 列表也不影响后续 `git pull` 升级，同时仍保留 `cn_en`（`B站`、`U盘`、`T恤` 等中英混输词）；若确实希望中文模式直接打英文单词，删去这两行重新 `rime_deployer --build` 即可

#### 5. 启用中州韵（Rime）并重启生效

可在菜单中打开 `Fcitx 5 Configuration`（或运行 `fcitx5-configtool`），将右侧的 **中州韵（Rime）** 添加到左侧输入法列表（置于 `Keyboard - English (US)` 下方）；也可以在退出 Fcitx5 后直接写入 `profile` 并重启：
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
> 注：如果是全新系统首次安装 Fcitx5，配置完成后请**注销重新登录或重启系统一次**，确保 `im-config` 与全局环境变量生效。

**常用快捷键与实用功能**：
- **中英文切换**：默认 `Super + Space` 或左 `Shift`（可在 `fcitx5-configtool` 的 `Global Options` 中自定义切换键）。
- **翻页与以词定字**：`-` / `=` 上下翻页；`[` / `]` 以词定字（直接上屏当前候选词的首字 / 末字）。
- **输入增强体验**：支持二三十字长句不加空格直接连打（语法模型自动结合上下文纠偏同音词）；默认清理中文模式下的纯英文抢位（如 `ship` 首位直接出「视频」，同时保留 `B站`、`U盘`、`T恤` 等中英混输词，打纯英文按 `Shift` 切英文键盘即可）；输入 `uU` + 偏旁拼音可拆字反查生僻字（如 `uUhuohuo` 输出 `炎`）；输入 `rq`、`sj`、`xq` 快速输入当前日期、时间、星期

{% spoiler "备选方案：强化 Fcitx5 内置拼音（开启百度云拼音 + 维基/萌百大词库）" %}
如果不想安装 Rime，或者希望把上面列表里的 `pinyin`（Fcitx5 内置拼音）也强化好留作备用，可以为其导入 [fcitx5-pinyin-zhwiki](https://github.com/felixonmars/fcitx5-pinyin-zhwiki/releases)（中文维基百科与网络热词）和 [mw2fcitx](https://github.com/outloudvi/mw2fcitx/releases)（萌娘百科）扩展大词库，并开启百度云拼音与上下文联想：
```bash
# 1. 下载扩展词库到 ~/.local/share/fcitx5/pinyin/dictionaries（可在上方 GitHub Releases 查看最新日期版本）
dict_dir="$HOME/.local/share/fcitx5/pinyin/dictionaries"
mkdir -p "$dict_dir"
curl -fL --retry 3 -o "$dict_dir/zhwiki.dict" \
    "https://github.com/felixonmars/fcitx5-pinyin-zhwiki/releases/download/0.3.1/zhwiki-20261018.dict"
curl -fL --retry 3 -o "$dict_dir/web-slang.dict" \
    "https://github.com/felixonmars/fcitx5-pinyin-zhwiki/releases/download/0.3.1/web-slang-20261018.dict"
curl -fL --retry 3 -o "$dict_dir/moegirl.dict" \
    "https://github.com/outloudvi/mw2fcitx/releases/download/20261024/moegirl.dict"

# 2. 先退出 Fcitx5（防止退出时内存旧配置覆盖文件），配置百度云拼音后端并开启本地联想
fcitx5-remote -e 2>/dev/null || true
mkdir -p ~/.config/fcitx5/conf
cat << 'EOF' > ~/.config/fcitx5/conf/cloudpinyin.conf
MinimumPinyinLength=4
Backend=Baidu
EOF
# 若已有 pinyin.conf，可直接开启云拼音与联想，并关闭内置英文拼写候选（也可在 fcitx5-configtool -> Addons -> Pinyin 中勾选）
if [ -f ~/.config/fcitx5/conf/pinyin.conf ]; then
    sed -i -e 's/^CloudPinyinEnabled=False$/CloudPinyinEnabled=True/' \
           -e 's/^Prediction=False$/Prediction=True/' \
           -e 's/^SpellEnabled=True$/SpellEnabled=False/' \
           ~/.config/fcitx5/conf/pinyin.conf
fi
setsid -f fcitx5 -d </dev/null >/dev/null 2>&1
```
{% endspoiler %}

#### 6. 外观修改与常见问题

外观修改可以在下文[主题自定义](./#主题自定义)中安装完 `gnome-shell-extension-manager`（Extension Manager）之后，直接在其中搜索安装 [Input Method Panel](https://extensions.gnome.org/extension/261/kimpanel/)，即可修改输入法配色与候选框字体大小，非常好用。

> 如果无法安装Fcitx5可以使用搜狗输入法，效果也不错，可以自定义外观，在输入的文本框中右键设置即可对其进行配置。[搜狗输入法-官方下载及安装教程](https://shurufa.sogou.com/linux?r=pinyin)

关键！！！：如果你之前更新过Ubuntu，就会导致安装过程中提示依赖包确实，这时候就需要使用 `aptitude` 对包进行降级（不推荐对主用机进行频繁升级）：

```sh
sudo apt install aptitude
sudo aptitude install fcitx5-chinese-addons  # 例如我之前无法安装fcitx5-chinese-addons
# 首先它会向你介绍需要哪些安装报，主要看remove，install，downgrade哪些包，如果remove的包中有相关的依赖包，例如包含fcitx名称的，就继续按`n`然后回车，让它给你更多的选择，由于之前升级了包，所以主要看是否有之前包版本进行了downgrade，如果有，则按`y`然后回车进行安装。反复多试几次就能装上。
```

使用Fcitx4输入法可以安装搜狗输入法，但是比较老，不推荐使用，参考 [CSDN - Ubuntu 22.04安装搜狗输入法](https://blog.csdn.net/mr_sudo/article/details/124874239)。

IBus 输入法会经常卡顿，不推荐使用，以下是以前安装IBus的方法，参考 [知乎 - 安装ibus中文输入法(Linux/Ubuntu)](https://zhuanlan.zhihu.com/p/132558860)。

{% spoiler "之前安装IBus的详细过程" %}
```sh
sudo apt install ibus ibus-clutter ibus-gtk ibus-gtk3 ibus-qt4  # 安装ibus框架
im-config -s ibus  # 切换ibus框架
sudo apt install ibus-pinyin  # 安装拼音
```

打开Settings - Region & Language - Manage Installed Languages，在Language Support中设置默认的输入法为 `IBus`。

![选择IBus作为默认输入法](/figures/computer/Linux/My_Ubuntu/选择IBus作为默认输入法.png)

重启后，再打开Settings - Keyboard

![设置输入法](/figures/computer/Linux/My_Ubuntu/设置输入法.png)

![设置输入法１](/figures/computer/Linux/My_Ubuntu/设置输入法１.png)

然后就可以通过 `super + space`　（Ｕbuntu中 `super` 键就是 `win` 键）切换输入法，进行中文输入。以下是对输入法的一些配置，不要开太多功能，会使得性能下降。可以打开部分混淆词替换和词典。

![配置输入法](/figures/computer/Linux/My_Ubuntu/配置输入法１.png)
{% endspoiler %}

### 主题自定义

安装 GNOME 外观调整工具与桌面插件管理器（**Extension Manager**）：

```bash
sudo apt install -y gnome-tweaks gnome-shell-extension-manager gnome-shell-extensions
```

安装完成后，直接在应用菜单打开蓝色的 **Extension Manager**（扩展管理器），切换到 `Browse`（浏览）标签页即可直接搜索、一键安装并配置所有 GNOME 插件，不再需要折腾浏览器扩展。需要先在其中搜索安装 `User Themes`，才能在 `gnome-tweaks` 中自定义 Shell 主题（安装主题也可参考 [Give Your GNOME A Fresh And Elegant Look With Orchis Theme 2022 | Ubuntu 22.04 Customization](https://www.youtube.com/watch?v=4yA9IAY9pJU)）。

{% spoiler "旧版通过浏览器网页安装GNOME插件的方法" %}
Ubuntu 24.04 中原 `chrome-gnome-shell` 已更名为过渡包 `gnome-browser-connector`：
```sh
sudo apt install gnome-browser-connector  # 旧版名称为 chrome-gnome-shell
```
安装完后打开网页 (https://extensions.gnome.org/)，点击上方提示安装浏览器插件（若使用 Firefox 需先按上文[Firefox的apt版重装](./#firefox浏览器apt版重装)，再安装 [Firefox addon - GNOME Shell](https://addons.mozilla.org/en-US/firefox/addon/gnome-shell-integration/)），在网页上方点击 `Installed extensions` 右侧的小齿轮按钮可打开配置菜单：

![FireFox浏览器管理插件](/figures/computer/Linux/My_Ubuntu/火狐浏览器管理插件.png)
{% endspoiler %}

主题配置可以从 [gnome look](https://www.gnome-look.org/)(一个开源的配置gnome外观的网站) 中选择自己喜欢的配置，我的选择有以下三个，修改文件的方式均是在tweaks - Appearance中进行修改：

![tweaks外观配置](/figures/computer/Linux/My_Ubuntu/tweaks外观配置.png)

1. 窗口外观：[Orchis gtk theme](https://www.pling.com/s/Gnome/p/1357889)，使用方法，将文件解压后，放到 `~/.themes` 文件夹下。

2. 图标：[Candy icons](https://www.gnome-look.org/p/1305251)，使用方法，将文件解压后，然后放到 `~/.icons` 文件夹下。

{% spoiler 鼠标图标修改方法 %}
3. 鼠标：由于原版鼠标大小太小，我是从[GitHub -  capitaine-cursors](https://github.com/keeferrourke/capitaine-cursors) 上下载的，然后生成的多种大小的尺寸，最后拷贝到 `~/.icons` 文件夹中，并在tweaks中选择该鼠标外观。

   ```sh
   # 根据GitHub网站给出的设置方法，先安装生成器，然后生成较大的图标，生成完的图标位于dist下
   sudo apt install inkscape x11-apps
   ./build.sh -p unix -t dark -d hd
   mv ./dist/dark ~/.icons/capitaine-dark-hd
   ```

最后根据 [How to change mouse pointer size and appearance in GNOME (18.04)?](https://askubuntu.com/questions/1158191/how-to-change-mouse-pointer-size-and-appearance-in-gnome-18-04) 中的方法，下载dconf-editor，定位到配置文件 `org/gnome/desktop/interface/cursor-size` 中修改鼠标大小，我最后设置的为30。

   ```sh
   sudo apt install dconf-editor
   ```

   ![使用dconf-editor修改鼠标大小](/figures/computer/Linux/My_Ubuntu/鼠标大小修改.png)
{% endspoiler %}

**好用的插件**

1. [Input Method Panel](https://extensions.gnome.org/extension/261/kimpanel/)：在输入法中提到，用于修改输入法字体大小并与主题颜色相配。
2. [Dash to Dock (支持Ubuntu 24.04)](https://extensions.gnome.org/extension/307/dash-to-dock/)，[Dash to Dock for COSMIC (old)](https://extensions.gnome.org/extension/5004/dash-to-dock-for-cosmic/)：用来配置边框栏。([解决ubuntu使用Dash to dock后休眠出现重影两个dock](https://blog.csdn.net/qq_26095375/article/details/120010167)，方法很简单删除gnome默认的ubuntu-dock即可 `sudo apt remove gnome-shell-extension-ubuntu-dock`)
3. [OpenWeather Refined (支持Ubuntu 24.04)](https://extensions.gnome.org/extension/6655/openweather/), [OpenWeather (old)](https://extensions.gnome.org/extension/750/openweather/)：在上方显示天气和温度。

### 配置终端

首先安装 `vim` 与 `git`，并将 `vim` 寄存器与系统剪贴板打通：

> 注：安装 `vim-gtk3` 之后，即可通过 `+` 寄存器和系统剪贴板共享数据，使用方法与其他寄存器一致：`"+y` 拷贝，`"+p` 粘贴。也可以在 `.vimrc` 中直接绑定或映射为 `;y`。

```bash
sudo apt install -y vim git vim-gtk3  # Ubuntu 20.04 旧版包名为 vim-gtk
```

{% spoiler （可选）将系统剪切板与vim绑定 %}
在 `.vimrc` 中加入配置
```vim
" 将系统剪切板和vim绑定在一起
set clipboard=unnamedplus

" 或者设置复制命令为 `; y`
map ;y "+y
```
{% endspoiler %}

生成 Git SSH 密钥并添加到自己的 GitHub 账号（现推荐使用更短更安全的 `ed25519` 算法）：

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"  # 一路回车生成密钥
cat ~/.ssh/id_ed25519.pub  # 复制输出的全部内容，粘贴到 GitHub -> Settings -> SSH and GPG keys -> New SSH key
```

如果使用 HTTPS 协议克隆/推送仓库，推荐直接安装官方 GitHub CLI（`gh`）完成安全授权并自动接管 Git 凭证，无需手动翻找菜单生成明文 Token：

```bash
sudo apt install -y gh
gh auth login  # 按提示选择 GitHub.com -> HTTPS -> Login with a web browser 即可一键授权
gh auth setup-git
```

{% spoiler "备选：使用 git credential.helper 明文保存个人 Token" %}
```sh
git config --global credential.helper store  # 将凭证保存到 ~/.git-credentials
# 下次要求输入密码时，从 GitHub -> Settings -> Developer settings -> Personal access tokens -> Tokens (classic) 生成 token 粘贴登录，后续无需重复输入密码
```
{% endspoiler %}

下载zsh和oh-my-zsh，使用国内的镜像，国外的可能无法下载下来：

```sh
sudo apt install zsh
# 国内下载并安装链接
sh -c "$(wget -O- https://gitee.com/mirrors/oh-my-zsh/raw/master/tools/install.sh)"
# 国外下载并安装链接
sh -c "$(wget -O- https://raw.githubusercontent.com/ohmyzsh/ohmyzsh/master/tools/install.sh)"
```

可以直接从[我的dotfiles](https://github.com/wty-yy/dotfiles)中配置zsh，oh-my-zsh，vim，介绍内容已经写的非常详细了，有一键安装脚本。

#### Kitty终端安装与配置

Ubuntu 自带的 `gnome-terminal` 不支持代码连字符（Ligature）且渲染较慢，强烈推荐换用跨平台 GPU 硬件加速终端 **[Kitty](https://sw.kovidgoyal.net/kitty/)**（原生支持连字符、Nerd Font 图标、分屏/多标签页，以及终端内直接预览高清图片 `kitten icat`）。

由于 Ubuntu 官方 APT 源中的 `kitty` 版本偏旧，推荐使用 [Kitty 官方二进制安装脚本](https://sw.kovidgoyal.net/kitty/binary/) 安装到 `~/.local/kitty.app`，并注册为系统默认终端：

```bash
# 1. 官方一键安装最新版 Kitty 到 ~/.local/kitty.app
curl -L https://sw.kovidgoyal.net/kitty/installer.sh | sh /dev/stdin

# 2. 创建软链接到 ~/.local/bin（请确保 ~/.local/bin 已在 PATH 中）并集成桌面图标
mkdir -p ~/.local/bin ~/.local/share/applications
ln -sf ~/.local/kitty.app/bin/kitty ~/.local/kitty.app/bin/kitten ~/.local/bin/
cp ~/.local/kitty.app/share/applications/kitty.desktop ~/.local/share/applications/
cp ~/.local/kitty.app/share/applications/kitty-open.desktop ~/.local/share/applications/
sed -i "s|Icon=kitty|Icon=$(readlink -f ~)/.local/kitty.app/share/icons/hicolor/256x256/apps/kitty.png|g" ~/.local/share/applications/kitty*.desktop
sed -i "s|Exec=kitty|Exec=$(readlink -f ~)/.local/kitty.app/bin/kitty|g" ~/.local/share/applications/kitty*.desktop

# 3. 注册为系统默认终端（按 Ctrl+Alt+T 或在文件管理器中打开终端即自动调用 Kitty）
sudo update-alternatives --install /usr/bin/x-terminal-emulator x-terminal-emulator "$HOME/.local/bin/kitty" 50
sudo update-alternatives --set x-terminal-emulator "$HOME/.local/bin/kitty"
```

先下载安装好等宽连字符字体 [`CaskaydiaCove Nerd Font`](https://github.com/ryanoasis/nerd-fonts/releases/download/v2.3.3/CascadiaCode.zip)（解压放入 `~/.local/share/fonts` 后执行 `fc-cache -fv`），再写入个人配置文件 `~/.config/kitty/kitty.conf`：

```bash
mkdir -p ~/.config/kitty
cat << 'EOF' > ~/.config/kitty/kitty.conf
# 字体与字号（完美适配 p10k 图标与 !=, ->, >= 等代码连字符）
font_family      family="CaskaydiaCove Nerd Font"
bold_font        auto
italic_font      auto
bold_italic_font auto
font_size        15.0

# 鼠标左键选中文本即自动复制到系统剪贴板
copy_on_select   clipboard

# 标签栏置于窗口顶部
tab_bar_edge     top

# 快捷键定制（kitty_mod 默认为 ctrl+shift）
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

**常用操作与实用技巧**：
- **标签页与视口**：`Ctrl + Shift + T` 新建标签页，`Ctrl + Shift + Q` 关闭当前页，`Ctrl + Shift + R` 重命名当前标签页，`Alt + 1~9` 切换对应标签页，`Ctrl + Shift + P` 全屏切换，`Ctrl + Shift + =/-` 动态放大/缩小字号。
- **终端内直接看图**：执行 `kitten icat demo.png` 即可在终端窗口内直接渲染图片（调远程脚本或看实验结果图时非常实用）。
- **SSH 远端服务器兼容**：Kitty 默认环境变量为 `TERM=xterm-kitty`，首次 SSH 连入新服务器若遇到 `unknown terminal type` 报错，改用 `kitten ssh user@host` 登录即可自动将 terminfo 同步至远端（或在远端 `.bashrc`/`.zshrc` 中设置 `export TERM=xterm-256color`）。

### Clash安装、快捷方式、自动启动

**推荐方案：Clash Verge Rev（原生 `.deb` 安装）**

目前主力推荐使用 [Clash Verge Rev](https://github.com/clash-verge-rev/clash-verge-rev/releases)，直接下载对应架构的 `Clash.Verge_*_amd64.deb` 安装即可：

```bash
sudo apt install ./Clash.Verge_*_amd64.deb
```

相比手动配置 `AppImage`，`.deb` 版安装后自带应用菜单图标，在软件左侧「设置（Settings）」中可直接一键开启 **开机自启（Auto Launch）**，并且支持安装 **服务模式（Service Mode）** 实现免输密码开启 **TUN 虚拟网卡模式**（接管终端与全系统流量）。在左侧「订阅（Profiles）」粘贴订阅链接导入后，在「设置」打开「系统代理（System Proxy）」或「TUN 模式」即可。

{% spoiler "备选方案：FlClash（AppImage 版）安装、快捷方式与自启动" %}
**FlClash可视化版Clash**：下载链接 [FlClash-releases](https://github.com/chen08209/FlClash/releases)，推荐下载 `*.AppImage` 版本直接启动运行：
```bash
# 例如下载版本为 FlClash-0.8.92-linux-amd64.AppImage
mkdir -p ~/Programs/FlClash
mv FlClash-0.8.92-linux-amd64.AppImage ~/Programs/FlClash/FlClash.AppImage
chmod +x ~/Programs/FlClash/FlClash.AppImage
```

**使用方法**：分为如下几步即可完成配置
| 导入URL（左侧第三个按钮，打开配置，添加配置，URL，提交） | 代理选择（左侧第二个按钮，延迟测试，选择节点） | 仪表盘（打开系统代理，按右下角启动按钮） |
| --- | --- | --- |
| ![flclash step1](/figures/computer/Linux/My_Ubuntu/flclash_step1.png) | ![flclash step2](/figures/computer/Linux/My_Ubuntu/flclash_step2.png) | ![flclash step3](/figures/computer/Linux/My_Ubuntu/flclash_step3.png) |

**创建快捷方式**：下载 [FlClash图标](/figures/computer/Linux/My_Ubuntu/flclash.png) 移动到 `~/Pictures/icons` 路径下，执行下面指令即可：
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

**创建开机自启**：将上述快捷方式复制到自启动文件夹即可：
```bash
mkdir -p ~/.config/autostart
cp ~/.local/share/applications/flclash.desktop ~/.config/autostart/
```
{% endspoiler %}

{% spoiler "之前安装Clash for Windows方法" %}
**Clash科学上网**：我使用的是 Clash for windows 也就是可视化的Clash，下载链接 [Github - clashdownload](https://github.com/clashdownload/Clash_for_Windows/releases)，参考教程：[Linux/ubuntu下实现科学上网使用 clash for windows 详细步骤](https://www.cfmem.com/2021/09/linux-clash-for-windows-vpnv2ray.html)，对应的YouTube教程：https://www.youtube.com/watch?v=pTlso8m_iRk&t=314s

新的自启动方法：（前提先要完成下面的自定义菜单，将Clash加入菜单快捷方式后）安装完上述的 `gnome-tweaks` 后，打开 `tweaks` 找到左侧 `Startup Applications`，点击 `+` 号添加菜单快捷方式到自启动中。
![tweaks中设置自启动](/figures/computer/Linux/My_Ubuntu/tweaks_autostart.png)

还有一个无需tweaks的自启动方法, 只需将下文创建好的`*.desktop`移动到`~/.config/autostart/`文件夹下即可（没有则创建一个）, 在startup application应用中也可以看到加入的自启动应用了

```vim
# 最简化desktop版本
[Desktop Entry]
Name=Clash
Type=Application
Exec=/home/username/Programs/Clash/cfw --no-sandbox
```
{% endspoiler %}

#### 自定义菜单

对于任意 `AppImage` 或绿色版解压软件，可参考 YouTube 教程 [How to add appimage to Linux menu](https://www.youtube.com/watch?v=gdYp2d_p8T0) 与 [ArchWiki Desktop entries](https://wiki.archlinux.org/title/desktop_entries) 手动创建菜单图标，以 `clash.desktop` 为例：

```sh
cd ~/.local/share/applications/  # 该文件夹存储 .desktop 后缀的文件
vim clash.desktop
```

```ini
[Desktop Entry]
# 文件类型
Type = Application
# 文件名称，用于搜索
Name = Clash
# 可执行文件绝对路径（请将 /home/username 替换为自己的家目录绝对路径）
Exec = /home/username/Programs/Clash/cfw --no-sandbox
# 可选项，应用图标路径
Icon = /home/username/Pictures/icons/clash.png
```

> 这里给出我的[Clash图标链接](/figures/computer/Linux/My_Ubuntu/clash_icon.png)

```sh
# 使用下面代码检查正确性
desktop-file-validate clash.desktop
# 保存文件后，输入以下命令刷新菜单，完成配置
update-desktop-database ~/.local/share/applications
```

![自定义菜单效果图](/figures/computer/Linux/My_Ubuntu/自定义菜单效果图.png)

### 常用桌面软件与星火商店

如今常用的核心办公/开发软件均已推出成熟的官方原生 Linux `.deb` 安装包，优先推荐直接前往官网下载并用 `sudo apt install ./*.deb` 原生安装（版本更新快，且不会污染系统底层依赖）：
- **微信（官方原生 4.x）**：[微信 Linux 官网](https://linux.weixin.qq.com/) 下载 x86_64 `.deb` 包直接安装。
- **QQ（官方原生版）**：[Linux QQ 官网](https://im.qq.com/linuxqq/) 下载 x86_64 `.deb` 包直接安装。
- **VSCode**：[VSCode 官网](https://code.visualstudio.com/Download) 下载 `.deb` 包安装（切勿使用 Ubuntu 软件中心里的 Snap 版，否则中文输入法可能无法输入；安装官方 `.deb` 时会自动配置好微软 APT 软件源以便后续更新）。
- **WPS Office**：[WPS Linux 官网](https://linux.wps.cn/) 下载 64 位 `.deb` 包安装。

对于网易云音乐、百度网盘等其他国内软件，还可以安装国产开源软件平台 **[星火应用商店（Spark-Store）](https://www.spark-app.store/)** 辅助下载，到 [星火商店下载页](https://www.spark-app.store/download_latest) 下载最新的 `*_amd64.deb`（注意本地路径必须带上 `./` 前缀）：
```bash
sudo apt install ./*_amd64.deb
```
如果上述命令提示个别依赖版本冲突，可记录缺失的包名并用 `aptitude` 协调安装（注意：切勿在 Ubuntu 24.04 上随意降级 `libc6`、`dpkg` 等核心系统底层包）：
```bash
sudo apt install aptitude
sudo aptitude install [你缺的包]
# 查看返回的方案信息，若第一套方案未安装目标包则按 n 回车切换下一套方案，确认无误后按 y 回车
```
补齐依赖后，再次执行 `sudo apt install ./*_amd64.deb` 即可完成安装，随后在应用菜单打开 `spark-store` 搜索所需软件一键安装。

{% spoiler "之前分别安装VSCode, QQ, WeChat, 网易云的详细过程（归档参考，部分命令如 apt-key 已过时）" %}
**VSCode**安装参考：[Ubuntu 20.04 正确安装支持中文输入的 VS Code](https://cyfeng.science/2021/05/20/vs-code-chinese-input/)，不要使用snap方法下载的VSCode，不然无法输入中文。

```sh
wget -q https://packages.microsoft.com/keys/microsoft.asc -O- | sudo apt-key add -
sudo add-apt-repository "deb [arch=amd64] https://packages.microsoft.com/repos/vscode stable main"
sudo apt update && sudo apt install code
```

**新版QQ**：https://im.qq.com/linuxqq/index.shtml

**微信**：使用windows移植版本deepin-wine：https://github.com/zq1997/deepin-wine

```sh
wget -O- https://deepin-wine.i-m.dev/setup.sh | sh
sudo apt install com.qq.weixin.deepin
# 如无法发送照片
sudo apt install libjpeg62:i386
# 然后在.zshrc中加入wechat的快捷命令，便于直接打开，或者类似下面clash的方式创建快捷方式
alias wechat=/opt/apps/com.qq.weixin.deepin/files/run.sh
```

> 微信分辨率太小解决方法：[Ubuntu22 安装微信后程序界面、字体和托盘区图标都特别小](https://github.com/zq1997/deepin-wine/issues/330)
> **先关闭微信**，再执行以下代码，在其中找到Graphic选项，将Screen resolution调大即可

```shell
WINEPREFIX=~/.deepinwine/Deepin-WeChat deepin-wine6-stable winecfg
```

**网易云**是19年版本，但是功能仍然齐全蛮耗用：

```sh
# 首先下载安装包到 ~/Downloads
wget -P ~/Downloads https://d1.music.126.net/dmusic/netease-cloud-music_1.2.1_amd64_ubuntu_20190428.deb
# 安装网易云
sudo dpkg -i ~/Downloads/netease-cloud-music_1.2.1_amd64_ubuntu_20190428.deb
```

由于动态链接库问题，需要编辑网易云脚本位置 `/opt/netease/netease-cloud-music/netease-cloud-music.bash`：

```sh
sudo vim /opt/netease/netease-cloud-music/netease-cloud-music.bash
```

在第6行和第7行之间加上 `cd /lib/x86_64-linux-gnu/` 即可，在终端中执行 `netease-cloud-music ` 可以启动，也可在应用界面直接启动。（参考博客的评论：[Ubuntu 22.4网易云音乐启动失败处理方法](https://blog.csdn.net/luoweid/article/details/124484949)）

![网易云脚本修改](/figures/computer/Linux/My_Ubuntu/网易云脚本修改.png)
{% endspoiler %}

### LaTeX

LaTeX的安装包和Windows通用，LaTeX安装参考 [知乎 - Ubuntu(20.04 LTS) OS 下 VS Code + LaTeX 快速配置指南](https://zhuanlan.zhihu.com/p/136209984)，这里以安装texlive2021为例：

```bash
sudo mount -o loop texlive2020.iso /mnt  # 挂载光盘
cd /mnt
sudo ./install-tl
# 无需修改，输入I回车，安装约8分钟
sudo umount /mnt  # 弹出光盘
```

```sh
# 加入到./zshrc或者./bashrc中，我装的是2021版本的，具体根据自己安装的版本写
export PATH=/usr/local/texlive/2021/bin/x86_64-linux:$PATH
export PATH=/usr/local/texlive/2021/texmf-dist/scripts/latexindent:$PATH
export MANPATH=/usr/local/texlive/2021/texmf-dist/doc/man:$MANPATH
export INFOPATH=/usr/local/texlive/2021/texmf-dist/doc/info:$INFOPATH
```

**VsCode配置**：安装插件LaTeX Workshop，`ctrl+shift+P`输入`user settings json`打开默认用户配置，将下述配置文件加入（注意json格式正确）：
{% spoiler 点击显/隐Latex setting.json配置代码 %}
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

打开一个tex文件，点击左上角的xelatex（中文文档）, pdflatex（英文文档）就可以生成对应pdf文件了
![左上角xelatex可以运行带有中文的latex, pdflatex运行英文](/figures/computer/Linux/My_Ubuntu/latex_vscode.jpg)

**中文字体配置**，配置给定的字体，英文字体族配置教程（中文类似）：[Specify different fonts for bold and italic with fontspec](https://tex.stackexchange.com/questions/31739/specify-different-fonts-for-bold-and-italic-with-fontspec)，全部为以下10个字体（均已放到[GitHub - Latex-Product/Fonts](https://github.com/wty-yy/LaTex-Projects/tree/main/Fonts) 下），全部安装完成后就可以直接运行我的LaTeX文件了。
```bash
git clone https://github.com/wty-yy/LaTex-Projects.git  # 我的latex文档仓库，有些模板文件可以参考
```

![全部字体](/figures/computer/Linux/My_Ubuntu/全部字体.png)

由于LaTeX可以直接使用到用户安装的字体，所以只要找到字体的正确名称即可，使用以下命令找到相应的字体：

```sh
sudo fc-cache -fv  # 更新字体缓存
fc-list | grep "home"  # fc-list 列出所有字体，grep "home" 筛选出路径中包含 "home" 的字体
```

通过上述方法可以找到相应的字体，看到 `.ttf` 文件后的名称就是在LaTeX中配置的名称：

![显示用户目录下已有字体](/figures/computer/Linux/My_Ubuntu/显示已有字体.png)

### WPS缺失字体及PDF导出问题

> 星火商店中安装的貌似修复此问题了

**WPS 2019**：https://www.wps.cn/product/wpslinux

缺失图像字体从这里下载 [百度网盘 - wps_symbol_fonts](https://pan.baidu.com/s/1bFmSqWVDxc7Kc4kbJt3uEQ?_at_=1680680543255)，提取码：m5jw，将解压后的文件夹放到用户字体目录 `~/.local/share/fonts` 中然后重启wps解决问题。
![wps解决确实字体问题](/figures/computer/Linux/My_Ubuntu/wps解决缺失字体问题.png)

2024.5.24更新：Ubuntu 24.04中出现**无法打开与导出PDF**，原因在于Ubuntu 23.04之后就更新为`libtiff.so.6`，因此WPS无法找到 `libtiff.so.5` 文件，需要创建一个软连接指向 `libtiff.so.6`：
```
cd /usr/lib/x86_64-linux-gnu
sudo ln -s libtiff.so.6 libtiff.so.5
```

### 安装g++, Miniforge3

```bash
sudo apt install -y g++  # gcc 系统一般自带，也可一并安装 build-essential
```

推荐使用 **Miniforge3** 管理 Python 环境（注：早期的 `Mambaforge` 已于 2024 年底合并回 `Miniforge3` 并正式退役；现在的 [GitHub - Miniforge Releases](https://github.com/conda-forge/miniforge/releases) 安装包已默认同时内置 `conda` 与多线程极速包管理器 `mamba`，且 `conda` 默认采用 `libmamba` 解析器，下载解析速度飞快）：

```bash
wget https://github.com/conda-forge/miniforge/releases/latest/download/Miniforge3-Linux-x86_64.sh
chmod +x Miniforge3-Linux-x86_64.sh
./Miniforge3-Linux-x86_64.sh  # 按提示设置安装目录（如 ~/Programs/miniforge3），最后一步初始化选 yes
```
重启终端即可看到默认进入 `base` 环境，直接可使用 `conda` 或 `mamba` 命令。若安装末尾漏选了自动初始化，进入安装目录下的 `bin` 执行 `~/Programs/miniforge3/bin/conda init zsh`（或 `bash`）即可。

{% spoiler 配置成默认python（新版初始化后默认进入 base 环境，通常无需手动追加 PATH） %}
最后在 `~/.zshrc` 中配置为默认python：

```sh
# 将miniforge base环境作为默认python
export PATH="$HOME/Programs/miniforge3/bin:$PATH"
```
{% endspoiler %}

安装完 Python 后可按需配置国内镜像源（现在默认 conda-forge 源速度也很快😻）：[conda 清华源](https://mirrors.tuna.tsinghua.edu.cn/help/anaconda/)，[pip 清华源](https://mirrors.tuna.tsinghua.edu.cn/help/pypi/)。

### 安装Blog配置

如果你有自己的 Hexo 博客，可以参考[我的Blog配置](https://github.com/wty-yy/Blog-SourceCode)中安装 `nvm`、`nodejs`、`npm`、`hexo` 的方法（注：如今直接配置 `npm config set registry https://registry.npmmirror.com` 即可走国内镜像源，无需再额外安装 `cnpm`）。

### 安装深度学习环境 & Jupyter

根据是否有 Nvidia 独显按需安装 PyTorch 或 TensorFlow，Jupyter Notebook 建议使用 `mamba` 安装：

```bash
# PyTorch（默认包含 CUDA 支持，具体版本可参考 https://pytorch.org/ ）
pip install torch torchvision torchaudio
# TensorFlow（有 Nvidia GPU 使用 tensorflow[and-cuda]，纯 CPU 使用 tensorflow）
pip install "tensorflow[and-cuda]"
# 安装 Jupyter Notebook
mamba install -y jupyter notebook
```

在Jupyter中使用Vim方法见：[怎么在Jupyter Notebook里使用vim？](https://www.zhihu.com/question/384989800)，安装主题见：[Jupyter notebook  主题颜色配置](https://wty-yy.space/posts/18857/#%E4%B8%BB%E9%A2%98%E9%A2%9C%E8%89%B2%E9%85%8D%E7%BD%AE)。

**Matplotlib绘图中文字体无法显示**：首先在该网站 [下载SimHei.ttf](https://www.fontpalace.com/font-details/SimHei/) 字体，先直接进行安装，看是否可以显示，如果不行则进行以下操作：在Jupyter Notebook中执行以下代码，找到 `mpl-data` 文件夹

```python
import matplotlib
matplotlib.matplotlib_fname()
```

进入 `.../site-packages/matplotlib/mpl-data/fonts/ttf` 中，将刚刚下载的字体复制进来，然后重启内核即可显示中文字体。

### AI Agent Skills配置与使用

我将日常高频使用的 Linux 桌面/服务器运维、前端界面美化、Git 工作流以及中英学术论文润色沉淀成了开源技能仓库 **[GitHub - wty-yy/skills](https://github.com/wty-yy/skills)**（采用 `<类别>/<skill>/SKILL.md` 自动发现结构，欢迎 Star 或直接复用）。

仓库自带交互式终端安装脚本 `install.sh`（Windows 下对应 `install.cmd`），支持将选定的 Skills 以及全局编程准则 [`AGENTS.md`](https://github.com/wty-yy/skills/blob/master/AGENTS.md)（基于 Andrej Karpathy 四条极简工程原则）以符号链接方式一键挂载到主流 AI Agent 工具：

| AI 工具 | 默认 Skills 挂载目录 | 全局指令文件 |
| --- | --- | --- |
| **Claude Code** (`claude`) | `~/.claude/skills` | `~/.claude/CLAUDE.md` |
| **Codex** (`codex`) | `~/.codex/skills` | `~/.codex/AGENTS.md` |
| **OpenCode** (`opencode`) | `~/.config/opencode/skills` | `~/.config/opencode/AGENTS.md` |
| **Antigravity** (`agy`) | `~/.gemini/config/skills` | `~/.gemini/config/AGENTS.md` |
| **DSH** (`dsh`) | `~/.dsh/skills` | `~/.dsh/AGENTS.md` |

#### 1. 安装、同步与卸载

克隆并保留仓库在本地固定目录（挂载采用软链接，后续只需 `git pull` 即可实时同步最新改进）：
```bash
git clone https://github.com/wty-yy/skills.git ~/Coding/GitHub/skills
cd ~/Coding/GitHub/skills

# 交互式安装：先勾选目标 AI 工具，再按分类或单项勾选需要的 skills（方向键移动，空格勾选，回车生效）
./install.sh -i

# 指定工具安装（例如仅为 agy 或 claude 打开选择菜单，或为全部工具一键全量挂载并同步全局 AGENTS.md）
./install.sh -i agy
./install.sh -i all --yes --global-instructions

# 交互式卸载本仓库已挂载的链接
./install.sh -r
```

#### 2. 仓库内常用 Skills 推荐

- **Linux 桌面与服务器工具（`Tools/`）**：
  - [`doublecmd-setup`](https://github.com/wty-yy/skills/tree/master/Tools/Linux/doublecmd-setup)：一键将 Double Commander 设为默认文件管理器并接管 D-Bus `FileManager1`（详见下文[Double Commander默认文件管理器](./#double-commander默认文件管理器)）。
  - [`linux-vnc-remote-control`](https://github.com/wty-yy/skills/tree/master/Tools/linux-vnc-remote-control)：为 Ubuntu/Debian 配置 SSH 与 X11 多屏桌面共享（TigerVNC + noVNC + 可选 ZeroTier 组网）。
  - [`server-space-sniffer`](https://github.com/wty-yy/skills/tree/master/Tools/Linux/server-space-sniffer)：统计服务器 `/data` 各用户目录与 Docker 容器/共享镜像/日志/卷存储占用排名。
  - [`build-vps`](https://github.com/wty-yy/skills/tree/master/Tools/build-vps) / [`sshd-ip-config`](https://github.com/wty-yy/skills/tree/master/Tools/sshd-ip-config)：自建 VPS 节点与 Clash Verge 订阅维护、独立来源 IP 白名单 SSH 服务。
  - [`youtube-download`](https://github.com/wty-yy/skills/tree/master/Tools/Downloader/youtube-download) / [`cloud189-download`](https://github.com/wty-yy/skills/tree/master/Tools/Downloader/cloud189-download) / [`token-usage`](https://github.com/wty-yy/skills/tree/master/Tools/LLM/token-usage)：双语字幕视频下载、天翼云断点续传、多端 LLM Token 用量面板。
- **代码工程与 UI 优化（`Coding/`）**：
  - [`polish-ui`](https://github.com/wty-yy/skills/tree/master/Coding/polish-ui)：高信息密度 Web 控制台/仪表盘去 AI 味、消除套娃框、统一 4px 栅格与暗色层级。
  - [`code-simplifier`](https://github.com/wty-yy/skills/tree/master/Coding/code-simplifier) / [`coding-project-standards`](https://github.com/wty-yy/skills/tree/master/Coding/coding-project-standards) / [`git-version-workflow`](https://github.com/wty-yy/skills/tree/master/Coding/git-version-workflow)：代码精简、实验仓库规范与版本提交流程。
- **学术论文写作与去 AI 味（`Writing/`）**：
  - [`write-paper`](https://github.com/wty-yy/skills/tree/master/Writing/write-paper) / [`no-ai-slop`](https://github.com/wty-yy/skills/tree/master/Writing/no-ai-slop)：中英学术手稿翻译润色、校准过满表述并剔除 26 类典型 AI 腔调。

#### 3. 两种日常调用方式

1. **已挂载 Skill 的本机直接自然语言触发**：
   直接在 Claude Code / Codex / Antigravity 对话框中描述任务，Agent 会自动匹配并读取对应 `SKILL.md` 执行，例如：
   - *「帮我安装并配置 Double Commander 为默认文件管理器」*
   - *「统计一下这台服务器 `/data` 和 Docker 内部存储占用排行」*
   - *「用 `polish-ui` 帮我优化这个控制台页面，消除套娃卡片和 AI 味」*
   - *「用 `write-paper` 润色这段中文初稿并翻译为投稿级英文」*
2. **新电脑免克隆整仓 / 分享给他人一键借用 Prompt**：
   如果临时在别人电脑或新环境使用，无需事先安装整套仓库，直接把对应 Skill 的 GitHub 目录链接发给 AI Agent 即可自动拉取并按规范完成配置：
   ```text
   请获取 https://github.com/wty-yy/skills/tree/master/Tools/Linux/doublecmd-setup 目录下的 SKILL.md 与 scripts/ 脚本，严格按照 SKILL.md 的流程帮我在这台 Linux 电脑上安装并配置 Double Commander 为默认文件管理器，完成后运行 --status 验证。
   ```

## Ubuntu优化

### Double Commander默认文件管理器

Ubuntu 自带的 GNOME 文件管理器（Nautilus）在频繁跨目录整理文件时效率偏低，推荐使用开源双栏文件管理器 **Double Commander**。但在 Ubuntu 24.04 GNOME 桌面上有四个常见坑需要一并解决：
1. **推荐安装 Qt5 版（`doublecmd-qt`）而非 GTK2 版（`doublecmd-gtk`）**：`doublecmd-gtk` 基于老旧的 GTK 2，在 X11 下从视频播放器切回或切关标签页时容易触发经典的 `BadDrawable`（`X_GetGeometry`）窗口句柄竞态无弹窗闪退；改为上游官方 OBS 仓库的 **`doublecmd-qt 1.2.11`（Qt5）** 即可彻底避开该闪退（与 GTK 版共用 `~/.config/doublecmd` 配置，并原生支持 `fcitx5` 中文输入）。
2. **Qt5 暗色主题与系统接管**：Ubuntu GNOME 设为暗色模式后，Qt5 默认的 `fusion` 样式仍会显示刺眼的纯白背景，需要安装 `adwaita-qt` 并为 Double Commander 单独注入 `QT_STYLE_OVERRIDE=adwaita-dark`；同时若只改默认打开关联，浏览器、Zotero、VSCode 点击「在文件夹中显示」时仍会通过 D-Bus `org.freedesktop.FileManager1` 同时弹出自带 Nautilus 导致双窗口冲突。
3. **修复 Qt5 版中文输入法重命名误触 `F1` 弹帮助网页（及其他 `F` 键冲突）**：Lazarus Qt5/Qt6 后端处理 Fcitx5 上屏事件时存在上游 Bug（[doublecmd#2768](https://github.com/doublecmd/doublecmd/issues/2768)、[lazarus#42591](https://gitlab.com/freepascal.org/lazarus/lazarus/-/issues/42591)），会把上屏字符编码当成虚拟键码派发 `KeyDown`（例如输入含“数” `U+6570`、“买” `U+4E70` 或经输入法上屏 `p` 时，低字节 `0x70` 正好碰撞 `F1`，按空格就会弹出 `https://doublecmd.github.io/doc/zh/index.html`）。只需在 `~/.config/doublecmd/shortcuts.scf` 中移除 `F1`（`cm_HelpIndex`）并将 `F2`～`F9` 限定为 `<Control>Files Panel</Control>` 作用域，即可在保留浏览面板全部 `F2`～`F9` 功能的同时，彻底屏蔽重命名/搜索输入框内的误触发。
4. **修复 Qt5 版在 GNOME X11 + NVIDIA 下压缩/复制弹独立进度窗黑屏**：使用 `doublecmd-qt` + `adwaita-dark` 执行快速压缩（如 `zip.wcx`）或复制时，默认的独立进度小窗 `TfrmFileOp`（`~/.config/doublecmd/doublecmd.xml` 中 `<ProgressKind>0</ProgressKind>`）在弹窗切换瞬间容易触发 GNOME Shell（Mutter）报错 `Object .MetaWindowActorX11 has been already disposed`，导致压缩其实已完成但屏幕上残留下一个标题为 `doublecmd` 的纯黑小窗。保留暗色主题的根治方式是两步并用：① 在 **配置(O) → 选项 → 文件操作 → 初始操作进度显示在** 中由「独立窗口」改为 **「操作面板」**（即 `<FileOperations><ProgressKind>2</ProgressKind>`，`fopkOperationsPanel`，进度条直接内嵌主窗口底部面板）；② 在 `~/.local/bin/doublecmd` 启动包装脚本中增加 `export QT_X11_NO_MITSHM=1`，绕开 NVIDIA + Qt5 XCB 下短命子窗口共享内存重绘黑屏的问题。

我已将上述全部接管、暗色包装脚本（`adwaita-dark` + `QT_X11_NO_MITSHM=1`）、`ProgressKind=2` 操作面板进度、`shortcuts.scf` 防 `F1` 误触修补与效率预设全部集成进上文介绍的 [wty-yy/skills (`doublecmd-setup`)](https://github.com/wty-yy/skills/tree/master/Tools/Linux/doublecmd-setup)（若已按上文[AI Agent Skills配置与使用](./#ai-agent-skills配置与使用)挂载好技能，直接对 AI 说 *「帮我安装并配置 Double Commander 为默认文件管理器」* 即可全自动配好），配置后可实现：
- **Qt5 稳定内核 + GNOME 暗色外观 + 弹窗防黑屏**：自动安装 `~/.local/bin/doublecmd`（注入 `QT_STYLE_OVERRIDE=adwaita-dark` 与 `QT_X11_NO_MITSHM=1`，深灰暗色窗口 `#353535` / 文件面板 `#2d2d2d` + 亮字 `#eeeeec`，不影响其他 Qt5 应用），并将 `FileOperations/ProgressKind` 设为 `2`（内嵌操作面板跑进度条）以及自动修补 `shortcuts.scf` 屏蔽 Fcitx5 重命名 `F1` 误触。
- **彻底接管目录打开与 D-Bus `FileManager1` 服务**：消除与 GNOME Nautilus 同时弹窗的问题（保留系统 `nautilus` 包不卸载，不破坏桌面图标扩展）。
- **效率增强预设**：单实例运行并在已有窗口新建标签页（`-C -T`）、按 `F2` 重命名仅选中扩展名前的主文件名、完整文件名自适应列宽、默认显示隐藏文件（`Ctrl+.` 切换）、鼠标左键拖拽默认执行**移动（剪切）**且免二次确认弹窗（按住 `Ctrl` 拖拽为复制）。

Ubuntu 24.04（`amd64`）安装与一键应用命令如下：
```bash
# 1. 安装基础依赖与 Qt5 暗色样式包 adwaita-qt（保留系统 nautilus 勿卸载）
sudo apt update
sudo apt install -y adwaita-qt python3-gi xdg-utils desktop-file-utils

# 2. 从官方 OBS 仓库下载最新 Double Commander 1.2.11 Qt5 版及配套 libqt5pas1 并系统级安装
#    （若之前装过 doublecmd-gtk，apt 会自动替换移除；其他发行版/最新版本见 https://download.opensuse.org/repositories/home:/Alexx2000/）
BASE_URL="https://download.opensuse.org/repositories/home:/Alexx2000/xUbuntu_24.04/amd64"
curl -fL --retry 3 -o /tmp/libqt5pas1_4.2_amd64.deb "$BASE_URL/libqt5pas1_4.2_amd64.deb"
curl -fL --retry 3 -o /tmp/doublecmd-qt_1.2.11-0_amd64.deb "$BASE_URL/doublecmd-qt_1.2.11-0_amd64.deb"
sudo apt install -y /tmp/libqt5pas1_4.2_amd64.deb /tmp/doublecmd-qt_1.2.11-0_amd64.deb
rm -f /tmp/libqt5pas1_4.2_amd64.deb /tmp/doublecmd-qt_1.2.11-0_amd64.deb

# 3. 克隆技能仓库并一键应用（自动写入 ~/.local/bin/doublecmd 包装脚本、桌面/D-Bus 接管、doublecmd.xml 含 ProgressKind=2 及 shortcuts.scf 防 F1 修补）
git clone --depth=1 https://github.com/wty-yy/skills.git /tmp/wty-skills
/usr/bin/python3 /tmp/wty-skills/Tools/Linux/doublecmd-setup/scripts/setup_doublecmd.py --apply --restart

# 可选：检查全部 18 项配置状态或一键回滚恢复默认文件管理器
# /usr/bin/python3 /tmp/wty-skills/Tools/Linux/doublecmd-setup/scripts/setup_doublecmd.py --status
# /usr/bin/python3 /tmp/wty-skills/Tools/Linux/doublecmd-setup/scripts/setup_doublecmd.py --revert
```
> 注：如果不想手动下载 OBS `.deb` 包，也可直接使用系统默认源 `sudo apt install -y doublecmd-qt adwaita-qt`（版本号略旧，但同样为 Qt5 版）；另外浏览器「上传文件 / 另存为」选择框走的是系统 `xdg-desktop-portal` 的 `FileChooser` 接口，仍保持原生选择框，日常可在 Double Commander 中选中文件按 `Ctrl+Shift+C` 复制完整路径，切回选择框按 `Ctrl+L` 粘贴回车即可秒选。

### 开启休眠模式
参考另一篇博文 [Ubuntu 22.04 设置休眠选项](/posts/51985/)

### Firefox浏览器双指缩放
> Ubuntu24.04在wayland模式下默认就开启了多指操作功能了，非常方便。

参考 [CSDN - Ubuntu Linux下开启Firefox浏览器对触屏缩放的支持](https://blog.csdn.net/weixin_36138462/article/details/116952566)，修改配置文件 `/etc/security/pam_env.conf`，在最后一行加上 `MOZ_USE_XINPUT2 DEFAULT=1`：
```sh
sudo gedit /etc/security/pam_env.conf
```
![Firefox浏览器双指缩放配置1.png](/figures/computer/Linux/My_Ubuntu/Firefox浏览器双指缩放配置1.png)

并且在Firefox浏览器中网址栏输入 `about:config`，查找 `dom.w3c_touch_events.enabled` 并设置为 `1`：
![Firefox浏览器双指缩放配置2.png](/figures/computer/Linux/My_Ubuntu/Firefox浏览器双指缩放配置2.png)

登出再登入即可解决问题！

### 中文字体显示问题

参考文章 [CSDN - Ubuntu添加和设置默认中文字体](https://blog.csdn.net/mbdong/article/details/122358856)。Ubuntu的默认中文字体是韩语中的汉字，部分字体非常难看，而且有些繁体和简体不分，例如“将”和“径”这些字，修改文件
- Ubuntu 22.04: `sudo vim /etc/fonts/conf.d/64-language-selector-prefer.conf`
- Ubuntu 24.04: `sudo vim /etc/fonts/conf.d/64-language-selector-cjk-prefer.conf`

然后将带有 `SC` 的字体提到第一位（`CaskaydiaCove Nerd Font`这个字体是我喜欢用的等宽字体，可以在 [GitHub - nerd font - CascadiaCode.zip](https://github.com/ryanoasis/nerd-fonts/releases/download/v2.3.3/CascadiaCode.zip) 下载到该字体）：
> 查找可用字体详细全称，可以通过 `fc-list | grep "你想找的字体名称"` 查找

![中文字体修正](/figures/computer/Linux/My_Ubuntu/中文字体修正.png)

登出用户，再登入即可看到修改后的效果。

> 非常可惜，GNOME 自带的终端不支持代码连字符（Ligature）功能（参考 [How can I enable firacode ligature on gnome-terminal?](https://askubuntu.com/questions/1447271/how-can-i-enable-firacode-ligature-on-gnome-terminal)；如需完美支持连字符渲染，强烈推荐按上文[Kitty终端安装与配置](./#kitty终端安装与配置)换用 Kitty 终端）。

### 主题配置-背景写字

（由于无法与三指切换配合，切换时字会显示出来，很难看，所以弃用）

{% spoiler "之前安装背景写字的详细过程" %}
之前使用的是closebox73的 [GitHub - Taurus](https://github.com/closebox73/Taurus) 中的 Pleione，基于Conky实现，天气修改方法见 [applying-theme](https://github.com/closebox73/applying-theme)。

需要修改城市为当前所在城市，这样可以显示正确的天气：

```sh
vim /home/wty-yy/.config/conky/Pleione/scripts/weather.sh
```

在 https://openweathermap.org/find 中找到对应的城市编号（网址的最后一串数字，例如我的是 `1790630`），修改

```sh
city_id=1790630
```

最后修改日期显示为英文：

![修改时间显示](/figures/computer/Linux/My_Ubuntu/主题优化-修改时间显示.png)
{% endspoiler %}

### 自定义动态壁纸

使用Ubuntu自带的Shotwell就能实现自定义动态壁纸，首先确定壁纸文件夹，然后打开Shotwell，点击左上角 File - Import from folder 选择你的图片文件夹，然后点击 Import 加载进来，最后选中你要播放的图片，在点击左上角 File - Set as Desktop Sildeshow，自己设定转换时间即可。

![自定义动态壁纸](/figures/computer/Linux/My_Ubuntu/自定义动态壁纸.png)

### ASUS笔记本电脑集显与独显切换

华硕官方给了[`supergfxctl`](https://gitlab.com/asus-linux/supergfxctl/-/tree/main)工具，可以直接切换笔记本的集显和独显（我的电脑是天选4锐龙版，cpu为R9-7940H，本身的集显就很强），要求内核版本不低于`6.1`，Ubuntu22.04以上应该都行。
相比其他的`system76-power`，这个控制器能支持独显直连，以及虚拟机直通，无需重启注销即可。

安装方法如下：

如果安装过其他切换工具，先卸载掉
```bash
sudo apt remove --purge system76-power nvidia-prime ubuntu-prime
```

安装编译依赖
```bash
sudo apt update && sudo apt install curl git build-essential
```

安装Rust编译环境
```bash
# 建议先挂上梯子
export http_proxy=127.0.0.1:7890
export https_proxy=127.0.0.1:7890
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source ~/.cargo/env
```

编译并安装
```bash
git clone https://gitlab.com/asus-linux/supergfxctl.git
cd supergfxctl
make
sudo make install
```

启动服务并加入用户组
```bash
sudo systemctl enable supergfxd.service --now
sudo usermod -a -G users $USER
# 重启后当前用户就能使用supergfxctl命令了
groups  # 查看是否在users用户组中
```

我的电脑支持如下三种模式：
- Integrated（无电源写代码使用）：集显模式，独显完全关闭，功耗最低，续航最长，无需NVIDIA加速的任务，HDMI接口也无法使用。
- Hybrid（接电源使用）：混合模式，独显开启但不直连，功耗较高，续航较短，适合需要NVIDIA加速的任务，HDMI接口可以使用。
- AsusMuxDgpu：独显直连模式，功耗最高，续航最短，适合需要NVIDIA加速的任务，HDMI接口可以使用。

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
❯ supergfxctl -m Hybrid  # 切换到混合模式
❯ supergfxctl -g  # 查看当前模式
```

最后还需设置Nvidia电源管理模式，有如下三个数值：
- `0x00` (无管理)：显卡始终待命，即便不干活也耗电（最费电，但最稳定）。
- `0x01` (粗粒度管理 - Coarse)：显卡可以进入低功耗状态，但不会完全“关掉”。
- `0x02` (细粒度管理 - Fine)：最推荐的模式。显卡会在空闲时进入 D3 (Dynamic Power Management) 状态，彻底断电或进入微瓦级功耗。

`0x02`在Windows下是默认开启的，但是Linux下需要手动开启，一些旧的驱动可能不兼容，不过我的这台天选4没什么问题，设置如下：
```bash
# 创建配置文件
sudo vim /etc/modprobe.d/nvidia-pm.conf
# 粘贴以下内容，保存退出
options nvidia NVreg_DynamicPowerManagement=0x02
# 更新配置
sudo update-initramfs -u
# 重启后生效
```

我们可以在重启前执行`nvidia-smi`命令查看当前的电源管理模式，看显卡栏里面的P状态，我启动前是P6，启动后是P8，改数值表示Performance State（性能状态），显卡动态调整频率和电压的机制，数字越小性能越高，数字越大越省电。

## Ubuntu常用快捷键

### 截图

使用Ｕbuntu自带的截图功能：

```sh
Alt + PrintScreen  # 截取当前程序窗口
PrintScreen  # 使用自带截图工具进行截图
```

## Ubuntu常用工具

### mpv与Celluloid视频播放器

相比 Ubuntu 自带播放器或传统 VLC，推荐采用 **`mpv` + `Celluloid`** 组合：`mpv` 是轻量高性能开源播放内核，原生支持 GPU 硬件解码、高质量 4K 缩放、毫秒级时间轴显示与逐帧步进（非常便于日常观影以及机器人/实验录像的逐帧排查与时间对齐）；`Celluloid` 是与 GNOME 桌面融为一体的 GTK 图形前端，可直接加载 `~/.config/mpv/` 下的全套配置文件与快捷键。

#### 1. 安装 `mpv` 与 `Celluloid`

```bash
sudo apt update && sudo apt install -y mpv celluloid
```

#### 2. 写入 `mpv.conf` 与 `input.conf` 配置

先创建配置与截图目录，再写入本机在用的核心渲染配置 `~/.config/mpv/mpv.conf`（非 NVIDIA 显卡无需修改，`hwdec=nvdec,nvdec-copy,auto-safe` 会自动回退到系统可用的硬件/软件解码）：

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

再写入快捷键配置文件 `~/.config/mpv/input.conf`：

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

#### 3. 关联 `Celluloid` 并设为默认视频播放器

`Celluloid` 默认不会自动读取 `~/.config/mpv/` 下的配置文件，执行以下 `gsettings` 命令即可一键启用暗色主题并加载上述 `mpv.conf` 与 `input.conf`（也可在 Celluloid 菜单 `Preferences -> Config Files` 中手动勾选）：

```bash
# 启用暗色主题并让 Celluloid 加载 mpv.conf 与 input.conf
gsettings set io.github.celluloid-player.Celluloid dark-theme-enable true
gsettings set io.github.celluloid-player.Celluloid mpv-config-enable true
gsettings set io.github.celluloid-player.Celluloid mpv-config-file "file://${HOME}/.config/mpv/mpv.conf"
gsettings set io.github.celluloid-player.Celluloid mpv-input-config-enable true
gsettings set io.github.celluloid-player.Celluloid mpv-input-config-file "file://${HOME}/.config/mpv/input.conf"

# 将常见视频格式默认关联到 Celluloid（也可在系统 Settings -> Apps -> Default Apps -> Video 中修改）
xdg-mime default io.github.celluloid_player.Celluloid.desktop \
    video/mp4 video/x-matroska video/webm video/quicktime video/x-msvideo video/mpeg
```

**常用快捷键速查**：
- **逐帧与精准跳转**：`.` / `,` 向前/向后单帧步进；`→` / `←` 精准跳转 ±2 秒；`Shift + →/←` 精准跳转 ±0.5 秒；`↑` / `↓` 跳转 ±10 秒。
- **倍速与画面细节**：`[` / `]` 0.8× / 1.25× 调速，`Backspace` 恢复原速；`Alt + =/-` 放大/缩小画面细节，`Alt + 0` 复位；`s` 截 PNG 原始画质图到 `~/Pictures/mpv_screenshots`；`i` 开关实时编解码/硬解/FPS 统计面板。

### drawing

绘图工具，类似windows的画图，常与截图键结合

```sh
sudo apt install drawing
```

### 下载SourceForge一个文件夹内的所有文件

参考：https://stackoverflow.com/questions/39668291/download-whole-folder-from-sourceforge，用网页连接替换掉 `<URL>` 即可。

```sh
curl "<URL>" | tr '"' "\n" | grep "sourceforge.net/projects/.*/download"  | sort  | uniq | while read url; do url=`echo $url | sed 's|/download$||'`; wget $url ; done
```

## 常见问题
### Ubuntu自动更新内核后黑屏
我的情况：有Nvidia显卡的电脑上，当Ubuntu自动更新内核后，登录界面输入密码后就会黑屏，我认为原因在于 Nvidia 显卡驱动和内核版本号绑定，Gnome 可视化界面又和 Nvidia 驱动绑定，因此需要先重装 Nvidia 驱动，再重装 Gnome 才能解决，具体方法：

1. 按 `Ctrl + Alt + F3` 进入 tty 纯命令行模式；
2. 重装 Nvidia 驱动，参考上文[nvidia驱动安装](./#nvidia驱动安装)
3. 重装 `gnome-shell`，会将 `gdm3, ubuntu-desktop` 都全部重新安装一遍
```bash
sudo apt purge gnome-shell
# 如果退出了命令行界面，按 Ctrl+Alt+F3 重新进入
sudo apt install gnome-shell
reboot  # 重启再输入命令看是否可以进入可视化界面
```

如果你既有核显也有独显，一定要检查在BIOS中是否把独显打开，华硕笔记本推荐使用上文介绍的 [`supergfxctl`](./#asus笔记本电脑集显与独显切换)，其他机型可以使用 `system76-power` 来切换 `nvidia(独显), integrated(集显), hybrid(混合)` 三种模式，参考 [Graphics Switching (Ubuntu)](https://support.system76.com/articles/graphics-switch-ubuntu/)。

