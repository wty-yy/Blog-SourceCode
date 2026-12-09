---
title: Common ADB & Waydroid Commands
hide: true
lang: en
math: true
abbrlink: 65181-en
date: 2024-02-26 21:15:41
index_img:
banner_img:
category:
  - Linux
tags:
---

# Common ADB & Waydroid Commands

> [Official Waydroid Documentation](https://docs.waydro.id/), [ADB Cheat Sheet](https://www.cheat-sheet.cn/post/adb-cheat-sheet/)

## Common ADB Commands

- `adb devices`: List currently connected devices (when more than one device is connected, pass `-s <device_id>` to `adb shell` to target a specific device).

- `adb connect <IP:port>`: Connect `adb` to the Android device at the corresponding IP address. For example, run `waydroid status` to check the IP address, then run `adb connect <IP>:5555` to connect to the running Waydroid device. You can also run `waydroid shell` directly to open an `adb` shell session.

- `adb shell wm size`: Display the current screen resolution.

- `adb shell wm size 486x1080`: Set the screen resolution to `486x1080`.

- `adb shell wm size reset`: Reset the current screen resolution to the default.

- `adb shell pm list packages -3`: List all installed third-party packages.

- `adb shell screencap -p <PATH>`: Take a screenshot and save it to `<PATH>` (must be a `.png` file). If `<PATH>` is omitted, the output is printed directly to the current terminal.

  Note: To save the screenshot directly to your PC, run `adb exec-out screencap -p > screen.png` (saves to `screen.png` in the current working directory).

- `adb shell input tap <X> <Y>`: Tap the screen at pixel coordinates `(X, Y)`.
- `adb shell pm list package -3`: List package names of installed third-party apps on the device (omit `-3` to list all packages).
- `adb shell am start -n <package_name>/<activity_name>`: Launch the app matching the given package name (obtained from the command above). To find the `activity_name`, download the [aapt](https://aaptdownload.com/) tool, locate the app's APK file, and run:
  ```shell
  # Linux
  $ aapt dump badging /your/path/AppName.apk | grep "activity"
  # Windows
  $ aapt dump badging /your/path/AppName.apk | findstr "activity"

  # Using Baicizhan as an example, if the output is:
  > launchable-activity: name='com.baicizhan.main.activity.LoadingPageActivity'  label='' icon=''
  # Then the command to launch the app (with package name com.jiongji.andriod.card) is:
  $ adb shell am start -n com.jiongji.andriod.card/com.baicizhan.main.activity.LoadingPageActivity
  ```
- `adb shell am force-stop <package_name>`: Force-stop the app matching the package name (immediately terminates its background process).

## Common Waydroid Commands

For Ubuntu installation instructions, refer to the [official documentation](https://docs.waydro.id/usage/install-on-desktops#ubuntu-debian-and-derivatives). Although Waydroid is implemented using containers, it currently does not support running multiple instances simultaneously.

- `waydroid session start`: Start `waydroid session` in the background only (without displaying the graphical UI).
- `waydroid session stop`: Stop `waydroid session`.
- `waydroid show-full-ui`: Display the graphical UI (automatically starts `session` if it is not already running).
- `waydroid status`: Check the current status of `waydroid`.
- `waydroid app install <PATH>`: Install the local `apk` file at `<PATH>`.

```shell
waydroid prop set persist.waydroid.width 576  # Set screen width to 576
waydroid prop set persist.waydroid.height 1280  # Set screen height to 1280
```

**Setting up a shared folder**: Refer to [Setting up a shared folder](https://docs.waydro.id/faq/setting-up-a-shared-folder). Sharing the `Pictures` folder failed in my testing, whereas the `Download` folder worked. Waydroid's local storage location on the host is `~/.local/share/waydroid/data/media/0`; you can inspect it with `sudo ls ~/.local/share/waydroid/data/media/0`, though you cannot `cd` into the `media` directory directly:

````shell
sudo mount --bind ~/Downloads ~/.local/share/waydroid/data/media/0/Download  # Bind-mount the host folder to the Waydroid target path so PC files can be viewed in Waydroid's file manager
````

> Note: Files shared this way are one-way only—Waydroid does not have write permissions. In addition, **Waydroid cannot record the screen using `adb screenrecord`**, which is unfortunate.

### Waydroid script

[Waydroid script](https://github.com/casualsnek/waydroid_script) is a Python script that lets you add extra plugins to Waydroid—for example, using `libhoudini` to install `ARM`-architecture apps (which covers most Chinese Android apps).

Usage: Clone the repository or download and extract the ZIP archive from GitHub, activate a Python environment (you can use the system default Python, though creating a dedicated environment is recommended), and run:

```shell
cd waydroid-script
pip install -r requirements.py
where python  # Check the Python executable path for the environment
sudo your/python/path/bin/python main.py
```

Select `Android11 -> Install`, then press Space to select the items you want to install (once `libhoudini` is installed, you can install `ARM`-architecture apps).
