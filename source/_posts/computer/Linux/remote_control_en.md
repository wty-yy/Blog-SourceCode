---
title: Setting Up a Stable, Free Remote Desktop on Ubuntu
hide: true
lang: en
math: true
category:
  - Linux
tags:
  - Ubuntu
  - RustDesk
  - ZeroTier
  - 远程桌面
abbrlink: 9351-en
date: 2026-12-08 19:58:43
index_img:
banner_img:
---

> UPDATE: 2026.12.17. Upgraded the Ubuntu X11 `libxdo.so.4` Chinese-input wrapper to **v3** (scoped save-and-restore scratch pool eliminating cross-`Display*` `tfc` cache poisoning that caused wrong single-character commits), and fixed the Section 5 `rustdesk.desktop` regex to also match `Exec=rustdesk %u`.
> UPDATE: 2026.12.10. Added Ubuntu 24.04 GNOME Wayland (DRM capture + UInput) host configuration and test notes, plus a persistent fix for Linux client memory growth (glibc arena bloat), CUDA VRAM usage, and PipeWire audio latency.
> UPDATE: 2026.12.9. Integrated the Ubuntu X11 RustDesk Chinese-input keycode exhaustion and character-drop patch (lightweight `libxdo.so.4` wrapper library) into the default deployment workflow, and updated the one-click setup script and mobile input buffer tips accordingly.
> UPDATE: 2026.12.8. Completed the `ZeroTier + RustDesk` productivity remote desktop guide and hands-on Android troubleshooting notes, along with an optional `dotfiles` one-click `TigerVNC + noVNC` fallback guide.

# Setting Up a Stable, Free Remote Desktop on Ubuntu

When using Ubuntu daily for coding, running experiments, or remote work, you often need to connect back to your main workstation while away—whether from a Windows laptop, another Ubuntu machine, or even a phone. Commercial remote desktop tools (such as ToDesk and Sunlogin) have steadily tightened free-tier limits on frame rate, bitrate, and session duration, while traditional `TigerVNC + noVNC` struggles to stay smooth across high-resolution multi-monitor setups.

This guide documents a **completely free, open-source remote desktop setup that requires no public relay server**: **`ZeroTier` virtual LAN + `RustDesk` Direct IP access**. Tested on both **Ubuntu 24.04 LTS (X11) + RTX 4080 + three 2K monitors** and **Ubuntu 24.04 LTS (Wayland) + RTX 4060**, both mobile and desktop clients leverage hardware video encoding (`H.265` / `AV1`) at roughly `13ms` direct latency, with one-tap multi-monitor switching, bidirectional clipboard sync, and native file transfer—making it ideal for everyday remote work.

| ![RustDesk Android client streaming Ubuntu directly over ZeroTier](/figures/computer/Linux/remote_control/rustdesk_android_streaming.jpg) | ![RustDesk desktop client (Ubuntu; Windows is similar) direct connection](/figures/computer/Linux/remote_control/rustdesk_desktop_streaming.png) |
| :---: | :---: |
| Android mobile client over ZeroTier direct P2P | Desktop client (Ubuntu; Windows is similar) direct connection and top-bar monitor switching |

## Solution Selection and Comparison

If you have used `TigerVNC + noVNC` before, you will quickly run into noticeable ghosting and frame drops caused by two layers of bottlenecks:

- **Protocol & Encoding Bottleneck**: VNC (the RFB protocol) slices changed screen regions into static image tiles encoded on the CPU (Tight / JPEG / ZRLE) and sent over TCP. Scrolling web pages, dragging windows, or playing video immediately spikes CPU and bandwidth usage, and even minor packet loss on the internet triggers TCP head-of-line blocking. Layering `noVNC` on top adds `websockify` proxying and browser JS/Canvas decoding, amplifying latency even further.
- **Network Relay Bottleneck**: When `ZeroTier` encounters symmetric NAT or strict firewalls and NAT hole-punching fails, traffic falls back to `RELAY` (routing through overseas official root servers), pushing latency to `200~400ms+`—at which point any remote desktop protocol feels sluggish.

![Ubuntu remote desktop pipeline comparison](/figures/computer/Linux/remote_control/remote_architecture_en.png)

For a single-user Linux host with a discrete GPU accessed from **Windows / Android / Ubuntu** clients, here is how common free, open-source options compare (Parsec does not support Linux as a host and is excluded):

| Dimension | TigerVNC / noVNC (Legacy) | **ZeroTier + RustDesk (Recommended for Work)** | Sunshine + Moonlight |
| :--- | :--- | :--- | :--- |
| **Smoothness & Latency** | Poor (CPU software encode + TCP) | **Excellent** (GPU hardware encode H.265/AV1, measured `13ms`) | **Top-tier** (NVFBC/NVENC hardware encode + UDP, 60~120fps) |
| **Cross-Platform Clients** | Separate third-party clients or browser | **Unified across Win / Android / Ubuntu / macOS / iOS** | **Unified across all platforms** |
| **Multi-Monitor Switching** | Separate port per display; connect one by one | **One-tap toolbar switch / multi-window simultaneous view on desktop** | **Single display per session; cumbersome switching** (no switch button on mobile; requires config edits or multiple entries) |
| **Clipboard / File Transfer** | Clipboard only (no file transfer) | **Bidirectional clipboard + native file transfer + built-in chat** | Not supported (pure video streaming protocol) |
| **Best Use Case** | Browser emergency fallback or quick mobile CLI via AVNC | **Daily remote work and coding (primary choice)** | Single-screen high-FPS/low-latency interaction or video playback |

The takeaway is clear: **for remote work and coding, start with `ZeroTier + RustDesk` Direct IP**. Although `Sunshine + Moonlight` delivers unbeatable frame rates and latency, it lacks bidirectional clipboard sync and file transfer and **only streams one monitor per session with awkward display switching**, making it better suited to single-monitor workloads. Moreover, RustDesk uses completely independent ports from any existing VNC / noVNC (or Sunshine) services, so they can coexist non-destructively.

## Prerequisites: ZeroTier Mesh Setup and Link Verification

By default, RustDesk routes connections through its official public relay servers, which frequently suffer from throttling or disconnects in mainland China; hosting your own `hbbs / hbbr` relay on a VPS adds extra maintenance overhead. Pairing RustDesk with a `ZeroTier` virtual LAN places all your devices in the same private subnet (for example `10.11.1.0/24`), letting RustDesk clients connect directly to the host's ZeroTier IP peer-to-peer—eliminating relay servers altogether.

For a full walkthrough covering ZeroTier web console network creation, custom subnets, device authorization, Xiaomi router UPnP/DMZ configuration, and dual-Planet isolation, see my companion guide: [ZeroTier NAT Traversal - Virtual LAN Setup Guide](/posts/36339-en/).

### 1. Install ZeroTier and Join the Same Network

On the Ubuntu host, run the official install script and join your network (after creating a network at [my.zerotier.com](https://my.zerotier.com/), copy its Network ID and assign a subnet such as `10.11.1.0/24`):

| Copy the Network ID | Configure the IP Subnet |
| :---: | :---: |
| ![Copy Network ID](/figures/tools/zerotier_local_network/network_id.png) | ![Configure IP subnet](/figures/tools/zerotier_local_network/ip_config.png) |

```bash
# Install ZeroTier and ensure the service is enabled and running
curl -s https://install.zerotier.com | sudo bash
sudo systemctl enable --now zerotier-one

# Join your ZeroTier network (replace with your actual 16-character Network ID)
sudo zerotier-cli join <your_network_id>

# After checking Authorized and assigning a static IP (e.g., 10.11.1.200) in the web console, verify status is OK
sudo zerotier-cli listnetworks
```

Install the ZeroTier One client on your mobile device (Android / iOS) and Windows client as well, join the **exact same Network ID**, authorize each device in the web console, and assign static IPs in the same subnet (e.g., `10.11.1.5` for your phone and `10.11.1.200` for Ubuntu).

### 2. Verify the Link Is `DIRECT` (Key to Low Latency)

Once all devices have joined, be sure to check ZeroTier peer status from the Ubuntu terminal:

```bash
sudo zerotier-cli peers
```

Pay close attention to the status column for the corresponding `LEAF` peer:

- **`DIRECT`** with `10~50ms` latency: P2P hole-punching succeeded, and switching to RustDesk will deliver a night-and-day leap in responsiveness.
- **`RELAY`** with `200ms+` latency: traffic is detouring through overseas root servers. First check whether UPnP / DMZ is enabled on your router (see [ZeroTier router troubleshooting](/posts/36339-en/#devices-behind-the-same-router-cannot-reach-each-other)), or consider deploying a domestic Moon or self-hosted Planet node on a local VPS.

## Setting Up ZeroTier + RustDesk for Remote Work (Recommended)

The entire setup takes just 4 steps and can be completed in under 5 minutes:

![ZeroTier + RustDesk deployment workflow overview](/figures/computer/Linux/remote_control/rustdesk_setup_workflow_en.png)

### 1. Ubuntu Host Installation and Configuration

The instructions below use **Ubuntu 24.04 (`x86_64`)** and **RustDesk `1.5.5`** as an example (check [RustDesk GitHub Releases](https://github.com/rustdesk/rustdesk/releases) for the latest version; `1.5.5` also includes fix `#17483` for properly revoking UInput across Wayland logind session switches). Because RustDesk bundles both client and host in the same package, **a single Ubuntu machine can act as both controller and controlled host simultaneously** without conflict.

#### Step 1: Download and Install the Official `.deb` Package

Installing the local `.deb` via `sudo apt install` automatically resolves dependencies such as `libxdo3` and registers the `rustdesk.service` systemd unit:

```bash
# Download the official RustDesk package (update the version number as needed)
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-x86_64.deb

# Install and automatically resolve dependencies (such as libxdo3)
sudo apt update
sudo apt install -y ~/Downloads/rustdesk-1.5.5-x86_64.deb
```

#### Step 2: Set a Permanent Unattended Access Password

Set a permanent access password from the command line (you can change it anytime using the same command):

```bash
# Replace <your_password> with your own strong password
sudo rustdesk --password '<your_password>'
```

#### Step 3: Enable Direct IP Access (TCP `21118`) and Password-Only Approval

On Linux, `rustdesk.service` runs as `root`, so its primary configuration file lives at `/root/.config/rustdesk/RustDesk2.toml`. Add three key settings under the `[options]` section:

- `direct-server = 'Y'`: enables Direct IP access, listening on TCP port `21118`.
- `approve-mode = 'password'`: approves incoming connections with the password alone, without requiring someone at the host to click "Accept" on a popup.
- `verification-method = 'use-permanent-password'`: enforces the permanent password configured above so it stays valid across reboots.
- `allow-drm-capture = 'Y'` (**recommended on Wayland**): enables DRM screen capture + UInput keyboard/mouse on Ubuntu 24.04 GNOME Wayland, avoiding repeated `xdg-desktop-portal` screen-sharing confirmation dialogs (harmless on X11).

Stop the service first (so the running daemon does not overwrite your edits), update these entries under `[options]` with `sudo vim /root/.config/rustdesk/RustDesk2.toml`, and then restart the service:

```ini
[options]
direct-server = 'Y'
approve-mode = 'password'
verification-method = 'use-permanent-password'
allow-drm-capture = 'Y'
```

> **Ubuntu 24.04 GNOME Wayland Host Notes**: Check `echo $XDG_SESSION_TYPE` to see whether your session is `x11` or `wayland`. Tested on **Ubuntu 24.04 (GNOME 46 / Wayland) + RTX 4060** with RustDesk `1.5.4` / `1.5.5`, setting `allow-drm-capture = 'Y'` automatically engages **DRM capture + UInput input + NVENC hardware encoding (`h264_nvenc` / `hevc_nvenc`)**—allowing popup-free, stable direct connections from mobile and desktop clients **without needing Step 4's X11 `libxdo.so.4` patch**. If you need full unattended login from a fresh reboot/GDM lock screen, uncommenting `WaylandEnable=false` in `/etc/gdm3/custom.conf` to switch to X11 alongside Step 4 remains the most reliable option.

```bash
# Stop the service before editing, then save the config and enable auto-start on boot
sudo systemctl stop rustdesk
sudo vim /root/.config/rustdesk/RustDesk2.toml
sudo chmod 600 /root/.config/rustdesk/RustDesk2.toml
sudo systemctl enable --now rustdesk
```

{% spoiler "CLI Script to Automatically Update RustDesk2.toml (No Manual Editing)" %}
```bash
# Stop the service before editing to prevent the running daemon from overwriting the TOML file
sudo systemctl stop rustdesk

sudo python3 - << 'PYEOF'
import pathlib, re

path = pathlib.Path("/root/.config/rustdesk/RustDesk2.toml")
path.parent.mkdir(parents=True, exist_ok=True)
text = path.read_text(encoding="utf-8") if path.exists() else ""

updates = {
    "direct-server": "'Y'",
    "approve-mode": "'password'",
    "verification-method": "'use-permanent-password'",
    "allow-drm-capture": "'Y'",
}

lines = text.splitlines()
out, seen = [], set()
in_options, has_options = False, False

for line in lines:
    stripped = line.strip()
    if stripped.startswith("[") and stripped.endswith("]"):
        if in_options:
            for k, v in updates.items():
                if k not in seen:
                    out.append(f"{k} = {v}")
                    seen.add(k)
        in_options = (stripped == "[options]")
        has_options = has_options or in_options
        out.append(line)
        continue
    if in_options:
        m = re.match(r"^([A-Za-z0-9_-]+)\s*=", stripped)
        if m and m.group(1) in updates:
            k = m.group(1)
            out.append(f"{k} = {updates[k]}")
            seen.add(k)
            continue
    out.append(line)

if in_options:
    for k, v in updates.items():
        if k not in seen:
            out.append(f"{k} = {v}")
elif not has_options:
    if out and out[-1].strip() != "":
        out.append("")
    out.append("[options]")
    for k, v in updates.items():
        out.append(f"{k} = {v}")

path.write_text("\n".join(out) + "\n", encoding="utf-8")
PYEOF

sudo chmod 600 /root/.config/rustdesk/RustDesk2.toml
sudo systemctl enable --now rustdesk
```
{% endspoiler %}

#### Step 4: Install the Chinese Input & Large-Paste Fix Patch (`libxdo.so.4` Wrapper v3, Required on X11)

> **Wayland users can skip this step**: The `libxdo.so.4` wrapper below only applies to X11 sessions. If your host runs Wayland (`echo $XDG_SESSION_TYPE` prints `wayland`), RustDesk uses DRM + UInput instead—jump straight to Step 5.

On **Ubuntu 24.04 (GNOME 46 / X11)**, stock RustDesk suffers from four compounding low-level X11 input bugs during Chinese typing and large text pastes (the first two mirror classic VNC issues, the third can crash the entire desktop session and force a logout, and the fourth corrupts standalone single-character commits):

1. **X11 unused keycode pool exhaustion (`tfc` vs. `libxdo` conflict)**: Ubuntu 24.04 X11 typically exposes only about **19–20 unused keycodes**. When the RustDesk server injects a **single Chinese character**, it goes through `tfc`, which consumes these empty slots one by one and never frees them until disconnect. When committing **multi-character Chinese phrases**, RustDesk calls the system `libxdo.so.3` (`xdo_enter_text_window`). Once every empty slot is occupied, stock `libxdo.so.3` cannot find a free scratch keycode, silently drops subsequent Chinese text, and can even clobber keys such as `NoSymbol Meta_L/Super_L`.
2. **Asynchronous truncation and character drops (RustDesk `#17354`)**: Stock `libxdo.so.3` resets its temporary scratch keycode back to `NoSymbol` only **3ms** after sending `KeyPress` (even before `KeyRelease`), so Chrome, VS Code, Electron, GTK, and `fcitx5` fail to read the keysym in time and randomly drop characters.
3. **GNOME Shell (`Mutter X11`) freeze, `SIGTRAP` crash, and forced logout on large pastes**: When pasting hundreds or thousands of characters from mobile (for example via the phone IME clipboard), calling `XChangeKeyboardMapping` per character broadcasts a `MappingNotify` storm that forces `gnome-shell` (Mutter 46) to rebuild its entire keybinding table repeatedly (observed: **12,186 `Overwriting existing binding` warnings / ~680 consecutive remaps in 110s**). The compositor main loop stalls for over a minute until `XSendEvent` hits a closed window (`BadWindow`) and triggers a **`SIGTRAP` crash**; after three failed restart attempts, systemd drops into `gnome-session-failed.target` and logs out the whole desktop session.
4. **Cross-`Display*` `tfc` keymap cache poisoning (pitfall of persistent keycode caches)**: RustDesk's `tfc` maintains a separate X11 `Display*` connection with no `MappingNotify` event loop, so its client-side Xlib/XKB keymap snapshot only refreshes when `tfc` itself calls `XChangeKeyboardMapping`. If a `libxdo` wrapper leaves persistent Unicode keycodes mapped in X11 (such as v2's 12-slot LRU cache), `tfc` snapshots those slots; once `libxdo` later evicts and remaps them, committing a **single Chinese character** on mobile (e.g., typing `的` alone) causes `tfc` to press the stale keycode and emit the wrong character (such as `输` or `错`), even while multi-character phrases still appear normal.

**Non-invasive v3 two-tier fix design (why it is named `libxdo.so.4`)**:

On Linux, RustDesk's internal `libxdo-sys-stub` dynamically searches libraries in the order **`libxdo.so.4 → libxdo.so.3 → libxdo.so`**, while Ubuntu 24.04 only ships `libxdo.so.3`. That lets us compile a lightweight C wrapper library and install it to `/usr/local/lib/libxdo.so.4`—without recompiling RustDesk:

- **Zero intrusion and safe across system updates**: Only RustDesk prefers `/usr/local/lib/libxdo.so.4` (only this installed copy is loaded at runtime; the `.c` source in `~/Downloads` is kept only for backup or rebuilding). The system's `/usr/lib/x86_64-linux-gnu/libxdo.so.3` remains completely untouched and future `apt upgrade` runs will not overwrite the wrapper.
- **Tier 1 — Instant `xclip` clipboard paste for large text (`> 12` non-ASCII chars or `> 64` total bytes)**: Instead of remapping keycodes character by character, the wrapper writes the UTF-8 payload to X11 `CLIPBOARD` via `xclip` and inspects the focused window's `WM_CLASS`—automatically sending **`Ctrl+Shift+V`** to terminal emulators (`kitty`, `gnome-terminal`, `alacritty`, `konsole`, etc.) and **`Ctrl+V`** to standard desktop apps (`Chrome`, `VS Code`, `Feishu`, etc.). This triggers **0 `XChangeKeyboardMapping` calls**, pastes thousands of characters in **~0.1s**, and completely prevents freezes and `gnome-shell` crashes (set `RUSTDESK_XDO_NO_CLIPBOARD_PASTE=1` to disable if needed).
- **Tier 2 — Scoped save-and-restore temporary scratch pool for short IME words (`≤ 12` non-ASCII chars)**: Routing every short word through `xclip` would clobber your clipboard whenever you type Chinese, flood your phone's bidirectional clipboard history, and fail in password prompts or TUI windows that ignore `Ctrl+V`. Instead, v3 removes persistent caching completely and borrows at most **4 high non-modifier empty keycodes** per `xdo_enter_text_window` call (staying clear of `tfc`'s low slots, reusing already-mapped `tfc` characters without mutating the map, and saving existing rows if empty slots are full), guarantees at least **`30ms`** per character before reuse or restoration (configurable via `RUSTDESK_XDO_UNICODE_DELAY_MS`), and **verbatim-restores every borrowed keycode row before returning** (`NoSymbol` if originally empty, or the exact original `tfc` row)—leaving **zero lingering `libxdo` keycodes in X11** so `tfc`'s cache can never be poisoned. Mouse events, short ASCII strings, and shortcuts pass straight through to system `libxdo.so.3`.

First, save the complete v3 patch source below to `~/Downloads/libxdo_rustdesk_fix.c`:

{% spoiler "Full Source Code of libxdo_rustdesk_fix.c v3 (Save to ~/Downloads/libxdo_rustdesk_fix.c)" %}
```c
/*
 * libxdo.so.4 wrapper v3 for RustDesk on Linux X11
 *
 * Fixes four Linux X11 Chinese/Unicode input bugs in RustDesk (libxdo.so.3 + tfc):
 *   1. X11 keycode pool exhaustion: RustDesk's tfc occupies all ~19 unused X11
 *      keycodes and never frees them until disconnect; stock libxdo.so.3 then
 *      fails or corrupts NoSymbol modifier keycodes (Meta_L/Super_L).
 *   2. Async truncation (RustDesk #17354): stock libxdo.so.3 wipes its scratch
 *      keycode 3ms after KeyPress (before KeyRelease), dropping/corrupting chars.
 *   3. GNOME Shell (Mutter X11) freeze & SIGTRAP crash on large Chinese pastes:
 *      calling XChangeKeyboardMapping hundreds of times in a row floods
 *      gnome-shell with MappingNotify keybinding rebuild storms, freezing
 *      gnome-shell until an untrapped BadWindow crashes the whole X11 session.
 *   4. Cross-Display tfc cache poisoning (v2 -> v3 fix): RustDesk's tfc keeps a
 *      separate X11 Display* connection without a MappingNotify event loop, so
 *      its Xlib/XKB client-side keymap cache is only refreshed when tfc itself
 *      calls XChangeKeyboardMapping. Leaving persistent Unicode keycodes mapped
 *      by libxdo causes tfc to snapshot them and later emit the WRONG character
 *      on single-character commits once libxdo evicts/remaps that keycode.
 *
 * Design (v3):
 *   - Tier 1 (Large Unicode text: > 12 non-ASCII chars or > 64 bytes with
 *     non-ASCII): instant X11 CLIPBOARD paste via xclip + Ctrl+V (or
 *     Ctrl+Shift+V for terminals detected via WM_CLASS). Zero
 *     XChangeKeyboardMapping calls, ~50ms even for 10,000+ chars.
 *   - Tier 2 (Short IME words: <= 12 non-ASCII chars): scoped save-and-restore
 *     temporary scratch pool (up to 4 high non-modifier unused keycodes,
 *     preferring empty slots far from tfc's low slots; falls back to saving
 *     and verbatim-restoring existing Unicode slots if all empty slots are
 *     occupied). Every character's keycode is guaranteed untouched for at least
 *     30ms (configurable via RUSTDESK_XDO_UNICODE_DELAY_MS) before reuse or
 *     restoration, and ALL borrowed keycodes are restored to their exact
 *     original keysym rows before returning—leaving ZERO lingering keycodes
 *     in X11 that could poison tfc's client-side cache.
 */

#define _GNU_SOURCE
#include <ctype.h>
#include <dlfcn.h>
#include <errno.h>
#include <fcntl.h>
#include <pthread.h>
#include <signal.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <strings.h>
#include <sys/types.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

#include <X11/Xlib.h>
#include <X11/Xutil.h>
#include <X11/keysym.h>
#include <X11/extensions/XTest.h>

#define REAL_LIBXDO_PATH "/usr/lib/x86_64-linux-gnu/libxdo.so.3"
#define XDO_SUCCESS 0
#define XDO_ERROR 1
#define CURRENTWINDOW ((Window)0)

/* Threshold above which non-ASCII text switches to instant clipboard paste */
#define CLIPBOARD_PASTE_NONASCII_THRESHOLD 12
#define CLIPBOARD_PASTE_BYTES_THRESHOLD 64

/* Scoped temporary scratch keycode pool for short IME words (saved & restored) */
#define TMP_POOL_SIZE 4
#define DEFAULT_UNICODE_DELAY_US 30000
#define INTER_CHAR_GAP_US 4000
#define FALLBACK_SCRATCH_KEYCODE 248
#define MAX_SAVED_KEYSYMS_PER_KC 32

typedef struct xdo {
    Display *xdpy;
    char *display_name;
    void *charcodes;
    int charcodes_len;
    int keycode_high;
    int keycode_low;
    int keysyms_per_keycode;
    int close_display_when_freed;
} xdo_t;

typedef struct xdo_search xdo_search_t;

/* Real libxdo.so.3 function pointers */
static void *real_handle = NULL;
static pthread_once_t init_once = PTHREAD_ONCE_INIT;
static pthread_mutex_t x11_remap_lock = PTHREAD_MUTEX_INITIALIZER;

static xdo_t *(*real_xdo_new)(const char *);
static xdo_t *(*real_xdo_new_with_opened_display)(Display *, const char *, int);
static void (*real_xdo_free)(xdo_t *);
static int (*real_xdo_send_keysequence_window)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_send_keysequence_window_down)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_send_keysequence_window_up)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_enter_text_window)(const xdo_t *, Window, const char *, useconds_t);
static int (*real_xdo_click_window)(const xdo_t *, Window, int);
static int (*real_xdo_mouse_down)(const xdo_t *, Window, int);
static int (*real_xdo_mouse_up)(const xdo_t *, Window, int);
static int (*real_xdo_move_mouse)(const xdo_t *, int, int, int);
static int (*real_xdo_move_mouse_relative)(const xdo_t *, int, int);
static int (*real_xdo_move_mouse_relative_to_window)(const xdo_t *, Window, int, int);
static int (*real_xdo_get_mouse_location)(const xdo_t *, int *, int *, int *);
static int (*real_xdo_get_mouse_location2)(const xdo_t *, int *, int *, int *, Window *);
static int (*real_xdo_get_active_window)(const xdo_t *, Window *);
static int (*real_xdo_get_focused_window)(const xdo_t *, Window *);
static int (*real_xdo_get_focused_window_sane)(const xdo_t *, Window *);
static int (*real_xdo_get_window_location)(const xdo_t *, Window, int *, int *, Screen **);
static int (*real_xdo_get_window_size)(const xdo_t *, Window, unsigned int *, unsigned int *);
static unsigned int (*real_xdo_get_input_state)(const xdo_t *);
static int (*real_xdo_activate_window)(const xdo_t *, Window);
static int (*real_xdo_wait_for_mouse_move_from)(const xdo_t *, int, int);
static int (*real_xdo_wait_for_mouse_move_to)(const xdo_t *, int, int);
static int (*real_xdo_set_window_class)(const xdo_t *, Window, const char *, const char *);
static int (*real_xdo_search_windows)(const xdo_t *, const xdo_search_t *, Window **, unsigned int *);

static void load_real_libxdo(void) {
    real_handle = dlopen(REAL_LIBXDO_PATH, RTLD_NOW | RTLD_LOCAL);
    if (!real_handle) {
        real_handle = dlopen("libxdo.so.3", RTLD_NOW | RTLD_LOCAL);
    }
    if (!real_handle) {
        fprintf(stderr, "[libxdo-rustdesk-fix] Failed to dlopen libxdo.so.3: %s\n", dlerror());
        return;
    }

#define LOAD_SYM(name) real_##name = dlsym(real_handle, #name)
    LOAD_SYM(xdo_new);
    LOAD_SYM(xdo_new_with_opened_display);
    LOAD_SYM(xdo_free);
    LOAD_SYM(xdo_send_keysequence_window);
    LOAD_SYM(xdo_send_keysequence_window_down);
    LOAD_SYM(xdo_send_keysequence_window_up);
    LOAD_SYM(xdo_enter_text_window);
    LOAD_SYM(xdo_click_window);
    LOAD_SYM(xdo_mouse_down);
    LOAD_SYM(xdo_mouse_up);
    LOAD_SYM(xdo_move_mouse);
    LOAD_SYM(xdo_move_mouse_relative);
    LOAD_SYM(xdo_move_mouse_relative_to_window);
    LOAD_SYM(xdo_get_mouse_location);
    LOAD_SYM(xdo_get_mouse_location2);
    LOAD_SYM(xdo_get_active_window);
    LOAD_SYM(xdo_get_focused_window);
    LOAD_SYM(xdo_get_focused_window_sane);
    LOAD_SYM(xdo_get_window_location);
    LOAD_SYM(xdo_get_window_size);
    LOAD_SYM(xdo_get_input_state);
    LOAD_SYM(xdo_activate_window);
    LOAD_SYM(xdo_wait_for_mouse_move_from);
    LOAD_SYM(xdo_wait_for_mouse_move_to);
    LOAD_SYM(xdo_set_window_class);
    LOAD_SYM(xdo_search_windows);
#undef LOAD_SYM
}

static void ensure_loaded(void) {
    pthread_once(&init_once, load_real_libxdo);
}

static uint64_t monotonic_us(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (uint64_t)ts.tv_sec * 1000000ULL + (uint64_t)(ts.tv_nsec / 1000L);
}

static useconds_t get_unicode_delay_us(void) {
    const char *env = getenv("RUSTDESK_XDO_UNICODE_DELAY_MS");
    if (env && *env) {
        long ms = strtol(env, NULL, 10);
        if (ms >= 0 && ms <= 500) {
            return (useconds_t)(ms * 1000);
        }
    }
    return DEFAULT_UNICODE_DELAY_US;
}

/* Decode one UTF-8 codepoint; advances *ptr. Returns 0 on end of string. */
static uint32_t utf8_next(const unsigned char **ptr) {
    const unsigned char *s = *ptr;
    unsigned char c = *s;
    if (c == 0) return 0;
    if (c < 0x80) {
        *ptr = s + 1;
        return c;
    }
    if ((c & 0xE0) == 0xC0 && (s[1] & 0xC0) == 0x80) {
        uint32_t cp = ((uint32_t)(c & 0x1F) << 6) | (uint32_t)(s[1] & 0x3F);
        *ptr = s + 2;
        return cp;
    }
    if ((c & 0xF0) == 0xE0 && (s[1] & 0xC0) == 0x80 && (s[2] & 0xC0) == 0x80) {
        uint32_t cp = ((uint32_t)(c & 0x0F) << 12) |
                      ((uint32_t)(s[1] & 0x3F) << 6) |
                      (uint32_t)(s[2] & 0x3F);
        *ptr = s + 3;
        return cp;
    }
    if ((c & 0xF8) == 0xF0 && (s[1] & 0xC0) == 0x80 &&
        (s[2] & 0xC0) == 0x80 && (s[3] & 0xC0) == 0x80) {
        uint32_t cp = ((uint32_t)(c & 0x07) << 18) |
                      ((uint32_t)(s[1] & 0x3F) << 12) |
                      ((uint32_t)(s[2] & 0x3F) << 6) |
                      (uint32_t)(s[3] & 0x3F);
        *ptr = s + 4;
        return cp;
    }
    *ptr = s + 1;
    return 0xFFFD;
}

/* =========================================================================
 * Tier 1: Instant clipboard paste for large Unicode text (0 MappingNotify!)
 * ========================================================================= */

static int name_is_terminal(const char *name) {
    if (!name || !*name) return 0;
    static const char *const terms[] = {
        "kitty", "gnome-terminal", "alacritty", "wezterm", "konsole",
        "xterm", "uxterm", "urxvt", "rxvt", "terminator", "tilix",
        "xfce4-terminal", "mate-terminal", "lxterminal", "foot",
        "ghostty", "tabby", "hyper", "st-256color", "sakura",
        "guake", "yakuake", "tilda", "qterminal", "rio", "warp", NULL
    };
    for (int i = 0; terms[i]; i++) {
        if (strcasestr(name, terms[i]) != NULL) {
            return 1;
        }
    }
    if (strcasecmp(name, "st") == 0) {
        return 1;
    }
    return 0;
}

/* Ignore transient X errors while walking focus window tree */
static int silent_x_error_handler(Display *dpy, XErrorEvent *ev) {
    (void)dpy;
    (void)ev;
    return 0;
}

static int is_focused_window_terminal(Display *dpy) {
    int (*prev_handler)(Display *, XErrorEvent *) = XSetErrorHandler(silent_x_error_handler);
    int is_term = 0;

    Window focus = None;
    int revert_to = 0;
    XGetInputFocus(dpy, &focus, &revert_to);

    Window cur = focus;
    for (int depth = 0; depth < 12 && cur != None && cur != PointerRoot; depth++) {
        XClassHint hint;
        memset(&hint, 0, sizeof(hint));
        if (XGetClassHint(dpy, cur, &hint)) {
            if (name_is_terminal(hint.res_name) || name_is_terminal(hint.res_class)) {
                is_term = 1;
            }
            if (hint.res_name) XFree(hint.res_name);
            if (hint.res_class) XFree(hint.res_class);
            if (is_term) break;
        }
        Window root = None, parent = None;
        Window *children = NULL;
        unsigned int nchildren = 0;
        if (!XQueryTree(dpy, cur, &root, &parent, &children, &nchildren)) {
            break;
        }
        if (children) XFree(children);
        if (parent == None || parent == root || parent == cur) {
            break;
        }
        cur = parent;
    }

    XSync(dpy, False);
    XSetErrorHandler(prev_handler);
    return is_term;
}

static int set_x11_clipboard_via_xclip(Display *dpy, const char *text, size_t len) {
    if (access("/usr/bin/xclip", X_OK) != 0) {
        return 0;
    }
    const char *dpy_name = DisplayString(dpy);
    if (!dpy_name || !*dpy_name) {
        dpy_name = getenv("DISPLAY");
    }

    int pipefd[2];
    if (pipe(pipefd) != 0) {
        return 0;
    }

    pid_t pid = fork();
    if (pid < 0) {
        close(pipefd[0]);
        close(pipefd[1]);
        return 0;
    }

    if (pid == 0) {
        /* Child: redirect stdin from pipe, stdout/stderr to /dev/null so xclip daemon won't block */
        close(pipefd[1]);
        dup2(pipefd[0], STDIN_FILENO);
        close(pipefd[0]);

        int devnull = open("/dev/null", O_RDWR);
        if (devnull >= 0) {
            dup2(devnull, STDOUT_FILENO);
            dup2(devnull, STDERR_FILENO);
            if (devnull > STDERR_FILENO) close(devnull);
        }

        if (dpy_name && *dpy_name) {
            execl("/usr/bin/xclip", "xclip", "-display", dpy_name,
                  "-selection", "clipboard", "-in", (char *)NULL);
        } else {
            execl("/usr/bin/xclip", "xclip", "-selection", "clipboard", "-in", (char *)NULL);
        }
        _exit(127);
    }

    /* Parent: write UTF-8 text into pipe and reap xclip starter process */
    close(pipefd[0]);
    size_t written = 0;
    int write_ok = 1;
    while (written < len) {
        ssize_t n = write(pipefd[1], text + written, len - written);
        if (n < 0) {
            if (errno == EINTR) continue;
            write_ok = 0;
            break;
        }
        written += (size_t)n;
    }
    close(pipefd[1]);

    int status = 0;
    while (waitpid(pid, &status, 0) < 0) {
        if (errno == EINTR) continue;
        break;
    }

    if (!write_ok) {
        return 0;
    }
    /* Give xclip daemon a moment to claim CLIPBOARD selection ownership */
    usleep(45000);
    return 1;
}

static int paste_via_clipboard(Display *dpy, const char *text, size_t len) {
    if (!set_x11_clipboard_via_xclip(dpy, text, len)) {
        return 0;
    }

    KeyCode kc_ctrl = XKeysymToKeycode(dpy, XK_Control_L);
    KeyCode kc_shift = XKeysymToKeycode(dpy, XK_Shift_L);
    KeyCode kc_v = XKeysymToKeycode(dpy, XK_v);
    if (kc_ctrl == 0 || kc_v == 0) {
        return 0;
    }

    int use_shift = is_focused_window_terminal(dpy);

    XTestFakeKeyEvent(dpy, kc_ctrl, True, CurrentTime);
    if (use_shift && kc_shift != 0) {
        XTestFakeKeyEvent(dpy, kc_shift, True, CurrentTime);
    }
    XSync(dpy, False);
    usleep(8000);

    XTestFakeKeyEvent(dpy, kc_v, True, CurrentTime);
    XTestFakeKeyEvent(dpy, kc_v, False, CurrentTime);
    XSync(dpy, False);
    usleep(8000);

    if (use_shift && kc_shift != 0) {
        XTestFakeKeyEvent(dpy, kc_shift, False, CurrentTime);
    }
    XTestFakeKeyEvent(dpy, kc_ctrl, False, CurrentTime);
    XSync(dpy, False);
    usleep(25000);
    return 1;
}

/* =========================================================================
 * Tier 2: Scoped save-and-restore scratch keycode pool (zero tfc poisoning)
 * ========================================================================= */

typedef struct {
    int kc;
    KeySym cur_sym;
    KeySym orig_row[MAX_SAVED_KEYSYMS_PER_KC];
    int orig_len;
    int orig_was_empty;
    int dirty;
    uint64_t last_press_us;
} tmp_slot_t;

static void build_modifier_set(Display *dpy, uint8_t is_mod[256]) {
    memset(is_mod, 0, 256);
    XModifierKeymap *modmap = XGetModifierMapping(dpy);
    if (!modmap) return;
    int total = 8 * modmap->max_keypermod;
    for (int i = 0; i < total; i++) {
        KeyCode kc = modmap->modifiermap[i];
        if (kc != 0) {
            is_mod[kc] = 1;
        }
    }
    XFreeModifiermap(modmap);
}

static void save_slot_orig(tmp_slot_t *slot, int kc, const KeySym *syms, int min_kc, int syms_per_kc) {
    slot->kc = kc;
    slot->cur_sym = NoSymbol;
    slot->dirty = 0;
    slot->last_press_us = 0;
    slot->orig_was_empty = 1;

    int copy_n = syms_per_kc;
    if (copy_n < 0) copy_n = 0;
    if (copy_n > MAX_SAVED_KEYSYMS_PER_KC) copy_n = MAX_SAVED_KEYSYMS_PER_KC;
    slot->orig_len = copy_n;

    if (syms && copy_n > 0) {
        int base = (kc - min_kc) * syms_per_kc;
        for (int j = 0; j < copy_n; j++) {
            slot->orig_row[j] = syms[base + j];
            if (slot->orig_row[j] != NoSymbol) {
                slot->orig_was_empty = 0;
            }
        }
    } else {
        slot->orig_len = 1;
        slot->orig_row[0] = NoSymbol;
    }
}

static void restore_keycode_row(Display *dpy, int kc, const KeySym *orig_row, int orig_len, int orig_was_empty) {
    if (orig_was_empty || orig_len <= 0) {
        KeySym zero[MAX_SAVED_KEYSYMS_PER_KC];
        int n = (orig_len > 0 && orig_len <= MAX_SAVED_KEYSYMS_PER_KC) ? orig_len : 1;
        for (int i = 0; i < n; i++) zero[i] = NoSymbol;
        XChangeKeyboardMapping(dpy, kc, n, zero, 1);
    } else {
        /*
         * If column 0 is a Unicode keysym (e.g. mapped by tfc with syms_per_kc=1),
         * restore the exact saved row so both Xlib core and XKB views match verbatim.
         */
        XChangeKeyboardMapping(dpy, kc, orig_len, (KeySym *)orig_row, 1);
    }
}

/*
 * Check if `ks` is already mapped at column 0 of a live non-modifier Unicode
 * keycode (e.g. mapped by tfc) that is not currently modified by our pool.
 */
static int find_live_unicode_keycode(const KeySym *syms, int min_kc, int max_kc,
                                     int syms_per_kc, const uint8_t is_mod[256],
                                     const tmp_slot_t *pool, int pool_count, KeySym ks) {
    if (!syms || syms_per_kc <= 0) return 0;
    if ((ks & 0xFF000000UL) != 0x01000000UL) return 0;

    for (int kc = min_kc; kc <= max_kc; kc++) {
        if (is_mod[kc]) continue;
        int base = (kc - min_kc) * syms_per_kc;
        if (syms[base] != ks) continue;

        int dirty_in_pool = 0;
        for (int i = 0; i < pool_count; i++) {
            if (pool[i].kc == kc && pool[i].dirty) {
                dirty_in_pool = 1;
                break;
            }
        }
        if (!dirty_in_pool) {
            return kc;
        }
    }
    return 0;
}

static int init_scoped_pool(Display *dpy, KeySym **syms_out, int *min_kc_out,
                            int *max_kc_out, int *syms_per_kc_out,
                            uint8_t is_mod[256], tmp_slot_t pool[TMP_POOL_SIZE]) {
    int min_kc = 8, max_kc = 255;
    XDisplayKeycodes(dpy, &min_kc, &max_kc);
    if (min_kc < 8) min_kc = 8;
    if (max_kc > 255) max_kc = 255;

    build_modifier_set(dpy, is_mod);

    int count = max_kc - min_kc + 1;
    int syms_per_kc = 0;
    KeySym *syms = XGetKeyboardMapping(dpy, (KeyCode)min_kc, count, &syms_per_kc);

    *syms_out = syms;
    *min_kc_out = min_kc;
    *max_kc_out = max_kc;
    *syms_per_kc_out = syms_per_kc;

    int pool_count = 0;
    if (!syms || syms_per_kc <= 0) {
        save_slot_orig(&pool[0], FALLBACK_SCRATCH_KEYCODE, NULL, min_kc, 0);
        return 1;
    }

    int low_bound = (min_kc < 9) ? 9 : min_kc;

    /* Pass 1: completely empty non-modifier keycodes (high-to-low, far from tfc's low slots) */
    for (int kc = max_kc; kc >= low_bound && pool_count < TMP_POOL_SIZE; kc--) {
        if (is_mod[kc]) continue;
        int base = (kc - min_kc) * syms_per_kc;
        int empty = 1;
        for (int j = 0; j < syms_per_kc; j++) {
            if (syms[base + j] != NoSymbol) {
                empty = 0;
                break;
            }
        }
        if (empty) {
            save_slot_orig(&pool[pool_count], kc, syms, min_kc, syms_per_kc);
            pool_count++;
        }
    }

    /*
     * Pass 2: only if ALL empty slots are currently occupied (e.g. tfc/VNC
     * filled every slot), temporarily borrow high 0x0100xxxx Unicode slots
     * and restore their exact original keysym rows before returning.
     */
    if (pool_count == 0) {
        for (int kc = max_kc; kc >= low_bound && pool_count < TMP_POOL_SIZE; kc--) {
            if (is_mod[kc]) continue;
            int base = (kc - min_kc) * syms_per_kc;
            if ((syms[base] & 0xFF000000UL) == 0x01000000UL) {
                save_slot_orig(&pool[pool_count], kc, syms, min_kc, syms_per_kc);
                pool_count++;
            }
        }
    }

    if (pool_count == 0) {
        save_slot_orig(&pool[0], FALLBACK_SCRATCH_KEYCODE, syms, min_kc, syms_per_kc);
        pool_count = 1;
    }

    return pool_count;
}

/* Parse "Uxxxx" hex keysym string (e.g., "U4E2D") into Unicode codepoint >= 0x80 */
static int parse_unicode_keyseq(const char *keyseq, uint32_t *cp_out) {
    if (!keyseq || keyseq[0] != 'U' || keyseq[1] == '\0') {
        return 0;
    }
    const char *p = keyseq + 1;
    size_t digits = 0;
    uint32_t val = 0;
    while (*p) {
        if (!isxdigit((unsigned char)*p) || digits >= 6) {
            return 0;
        }
        val <<= 4;
        if (*p >= '0' && *p <= '9') val |= (uint32_t)(*p - '0');
        else if (*p >= 'a' && *p <= 'f') val |= (uint32_t)(*p - 'a' + 10);
        else val |= (uint32_t)(*p - 'A' + 10);
        digits++;
        p++;
    }
    if (digits < 2 || val < 0x80 || val > 0x10FFFF) {
        return 0;
    }
    *cp_out = val;
    return 1;
}

/* Track active down keys for xdo_send_keysequence_window_down/up fallback */
#define ACTIVE_DOWN_SLOTS 8
typedef struct {
    Display *dpy;
    uint32_t cp;
    int kc;
    int dirty;
    KeySym orig_row[MAX_SAVED_KEYSYMS_PER_KC];
    int orig_len;
    int orig_was_empty;
} active_down_t;

static active_down_t active_down[ACTIVE_DOWN_SLOTS];

static int keycode_in_active_down(int kc) {
    for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
        if (active_down[i].cp != 0 && active_down[i].kc == kc) {
            return 1;
        }
    }
    return 0;
}

int xdo_enter_text_window(const xdo_t *xdo, Window window, const char *string, useconds_t delay) {
    ensure_loaded();
    if (!xdo || !string) {
        return XDO_ERROR;
    }
    size_t str_len = strlen(string);
    if (str_len == 0) {
        return XDO_SUCCESS;
    }

    /* Count non-ASCII codepoints to pick optimal strategy */
    int non_ascii_count = 0;
    const unsigned char *scan = (const unsigned char *)string;
    while (*scan) {
        uint32_t cp = utf8_next(&scan);
        if (cp >= 0x80) {
            non_ascii_count++;
        }
    }

    /* Fast path: short pure ASCII or targeted non-CURRENTWINDOW -> stock libxdo */
    if ((non_ascii_count == 0 && str_len <= CLIPBOARD_PASTE_BYTES_THRESHOLD) ||
        window != CURRENTWINDOW || !xdo->xdpy) {
        return real_xdo_enter_text_window
                   ? real_xdo_enter_text_window(xdo, window, string, delay)
                   : XDO_ERROR;
    }

    pthread_mutex_lock(&x11_remap_lock);
    Display *dpy = xdo->xdpy;

    /*
     * Tier 1: Large Unicode text -> instant X11 CLIPBOARD paste (0 MappingNotify!)
     * Prevents gnome-shell keybinding rebuild storms and eliminates paste hangs.
     */
    const char *disable_clip = getenv("RUSTDESK_XDO_NO_CLIPBOARD_PASTE");
    int allow_clip = !(disable_clip && disable_clip[0] == '1');
    if (allow_clip &&
        (non_ascii_count > CLIPBOARD_PASTE_NONASCII_THRESHOLD ||
         str_len > CLIPBOARD_PASTE_BYTES_THRESHOLD)) {
        if (paste_via_clipboard(dpy, string, str_len)) {
            pthread_mutex_unlock(&x11_remap_lock);
            return XDO_SUCCESS;
        }
    }

    /*
     * Tier 2: Short IME words -> scoped save-and-restore temporary keycode pool.
     * Every borrowed keycode is restored to its exact original mapping before
     * returning, so tfc's separate Display* keymap cache is NEVER poisoned.
     */
    useconds_t uni_delay = get_unicode_delay_us();
    KeySym *live_syms = NULL;
    int min_kc = 8, max_kc = 255, syms_per_kc = 0;
    uint8_t is_mod[256];
    tmp_slot_t pool[TMP_POOL_SIZE];
    int pool_count = init_scoped_pool(dpy, &live_syms, &min_kc, &max_kc, &syms_per_kc, is_mod, pool);

    uint64_t last_any_press_us = 0;
    const unsigned char *p = (const unsigned char *)string;
    while (*p) {
        if (*p < 0x80) {
            const unsigned char *start = p;
            while (*p && *p < 0x80) {
                p++;
            }
            size_t ascii_len = (size_t)(p - start);
            char *buf = (char *)malloc(ascii_len + 1);
            if (buf) {
                memcpy(buf, start, ascii_len);
                buf[ascii_len] = '\0';
                if (real_xdo_enter_text_window) {
                    real_xdo_enter_text_window(xdo, window, buf, delay);
                }
                free(buf);
            }
        } else {
            uint32_t cp = utf8_next(&p);
            if (cp < 0x80) continue;

            KeySym ks = (KeySym)(0x01000000UL | cp);

            /* Keep small pacing gap between consecutive characters */
            if (last_any_press_us > 0) {
                uint64_t gap = monotonic_us() - last_any_press_us;
                if (gap < INTER_CHAR_GAP_US) {
                    usleep((useconds_t)(INTER_CHAR_GAP_US - gap));
                }
            }

            /* 1. Reuse a dirty slot in our scoped pool if it already holds `ks` */
            int chosen_slot = -1;
            for (int i = 0; i < pool_count; i++) {
                if (pool[i].dirty && pool[i].cur_sym == ks) {
                    chosen_slot = i;
                    break;
                }
            }

            if (chosen_slot >= 0) {
                int kc = pool[chosen_slot].kc;
                XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
                XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
                XSync(dpy, False);
                uint64_t now = monotonic_us();
                pool[chosen_slot].last_press_us = now;
                last_any_press_us = now;
                continue;
            }

            /* 2. Reuse a live non-modifier Unicode keycode already mapped in X11 (e.g. by tfc) */
            int existing_kc = find_live_unicode_keycode(live_syms, min_kc, max_kc,
                                                        syms_per_kc, is_mod,
                                                        pool, pool_count, ks);
            if (existing_kc > 0) {
                XTestFakeKeyEvent(dpy, (unsigned int)existing_kc, True, CurrentTime);
                XTestFakeKeyEvent(dpy, (unsigned int)existing_kc, False, CurrentTime);
                XSync(dpy, False);
                last_any_press_us = monotonic_us();
                continue;
            }

            /* 3. Pick an unused slot first; otherwise reuse the oldest-pressed slot after uni_delay */
            for (int i = 0; i < pool_count; i++) {
                if (!pool[i].dirty) {
                    chosen_slot = i;
                    break;
                }
            }
            if (chosen_slot < 0) {
                chosen_slot = 0;
                for (int i = 1; i < pool_count; i++) {
                    if (pool[i].last_press_us < pool[chosen_slot].last_press_us) {
                        chosen_slot = i;
                    }
                }
                if (uni_delay > 0 && pool[chosen_slot].last_press_us > 0) {
                    uint64_t elapsed = monotonic_us() - pool[chosen_slot].last_press_us;
                    if (elapsed < uni_delay) {
                        usleep((useconds_t)(uni_delay - elapsed));
                    }
                }
            }

            int kc = pool[chosen_slot].kc;
            XChangeKeyboardMapping(dpy, kc, 1, &ks, 1);
            XSync(dpy, False);

            pool[chosen_slot].cur_sym = ks;
            pool[chosen_slot].dirty = 1;

            XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
            XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
            XSync(dpy, False);

            uint64_t now = monotonic_us();
            pool[chosen_slot].last_press_us = now;
            last_any_press_us = now;
        }
    }

    /*
     * Wait until every modified scratch keycode has settled for at least
     * uni_delay, then restore ALL borrowed keycodes back to their exact
     * original mappings (NoSymbol or tfc's Unicode row).
     */
    uint64_t max_dirty_press_us = 0;
    int any_dirty = 0;
    for (int i = 0; i < pool_count; i++) {
        if (pool[i].dirty) {
            any_dirty = 1;
            if (pool[i].last_press_us > max_dirty_press_us) {
                max_dirty_press_us = pool[i].last_press_us;
            }
        }
    }

    if (any_dirty) {
        if (uni_delay > 0 && max_dirty_press_us > 0) {
            uint64_t elapsed = monotonic_us() - max_dirty_press_us;
            if (elapsed < uni_delay) {
                usleep((useconds_t)(uni_delay - elapsed));
            }
        }
        for (int i = 0; i < pool_count; i++) {
            if (pool[i].dirty) {
                restore_keycode_row(dpy, pool[i].kc, pool[i].orig_row,
                                    pool[i].orig_len, pool[i].orig_was_empty);
            }
        }
        XSync(dpy, False);
    }

    if (live_syms) {
        XFree(live_syms);
    }

    pthread_mutex_unlock(&x11_remap_lock);
    return XDO_SUCCESS;
}

int xdo_send_keysequence_window_down(const xdo_t *xdo, Window window, const char *keysequence, useconds_t delay) {
    ensure_loaded();
    uint32_t cp = 0;
    if (xdo && xdo->xdpy && window == CURRENTWINDOW && parse_unicode_keyseq(keysequence, &cp)) {
        pthread_mutex_lock(&x11_remap_lock);
        Display *dpy = xdo->xdpy;
        KeySym ks = (KeySym)(0x01000000UL | cp);

        int min_kc = 8, max_kc = 255;
        XDisplayKeycodes(dpy, &min_kc, &max_kc);
        if (min_kc < 8) min_kc = 8;
        if (max_kc > 255) max_kc = 255;

        uint8_t is_mod[256];
        build_modifier_set(dpy, is_mod);

        int count = max_kc - min_kc + 1;
        int syms_per_kc = 0;
        KeySym *syms = XGetKeyboardMapping(dpy, (KeyCode)min_kc, count, &syms_per_kc);

        int slot_idx = -1;
        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp == cp && active_down[i].dpy == dpy) {
                slot_idx = i;
                break;
            }
        }
        if (slot_idx < 0) {
            for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
                if (active_down[i].cp == 0) {
                    slot_idx = i;
                    break;
                }
            }
        }

        int kc = 0;
        int dirty = 0;
        tmp_slot_t saved;
        memset(&saved, 0, sizeof(saved));

        /* Check if already down in active_down */
        if (slot_idx >= 0 && active_down[slot_idx].cp == cp) {
            kc = active_down[slot_idx].kc;
            dirty = active_down[slot_idx].dirty;
        } else {
            /* 1. Try existing live Unicode keycode */
            if (syms && syms_per_kc > 0) {
                for (int c = min_kc; c <= max_kc; c++) {
                    if (is_mod[c] || keycode_in_active_down(c)) continue;
                    int base = (c - min_kc) * syms_per_kc;
                    if (syms[base] == ks) {
                        kc = c;
                        dirty = 0;
                        break;
                    }
                }
            }
            /* 2. Pick highest empty non-modifier keycode */
            int low_bound = (min_kc < 9) ? 9 : min_kc;
            if (kc == 0 && syms && syms_per_kc > 0) {
                for (int c = max_kc; c >= low_bound; c--) {
                    if (is_mod[c] || keycode_in_active_down(c)) continue;
                    int base = (c - min_kc) * syms_per_kc;
                    int empty = 1;
                    for (int j = 0; j < syms_per_kc; j++) {
                        if (syms[base + j] != NoSymbol) {
                            empty = 0;
                            break;
                        }
                    }
                    if (empty) {
                        kc = c;
                        dirty = 1;
                        save_slot_orig(&saved, c, syms, min_kc, syms_per_kc);
                        break;
                    }
                }
            }
            /* 3. Fallback: borrow highest Unicode keycode and restore on key_up */
            if (kc == 0 && syms && syms_per_kc > 0) {
                for (int c = max_kc; c >= low_bound; c--) {
                    if (is_mod[c] || keycode_in_active_down(c)) continue;
                    int base = (c - min_kc) * syms_per_kc;
                    if ((syms[base] & 0xFF000000UL) == 0x01000000UL) {
                        kc = c;
                        dirty = 1;
                        save_slot_orig(&saved, c, syms, min_kc, syms_per_kc);
                        break;
                    }
                }
            }
            if (kc == 0) {
                kc = FALLBACK_SCRATCH_KEYCODE;
                dirty = 1;
                save_slot_orig(&saved, kc, syms, min_kc, syms_per_kc);
            }

            if (dirty) {
                XChangeKeyboardMapping(dpy, kc, 1, &ks, 1);
                XSync(dpy, False);
            }

            if (slot_idx >= 0) {
                active_down[slot_idx].dpy = dpy;
                active_down[slot_idx].cp = cp;
                active_down[slot_idx].kc = kc;
                active_down[slot_idx].dirty = dirty;
                active_down[slot_idx].orig_len = saved.orig_len;
                active_down[slot_idx].orig_was_empty = saved.orig_was_empty;
                memcpy(active_down[slot_idx].orig_row, saved.orig_row, sizeof(saved.orig_row));
            }
        }

        if (syms) XFree(syms);

        XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
        XSync(dpy, False);
        pthread_mutex_unlock(&x11_remap_lock);
        return XDO_SUCCESS;
    }
    return real_xdo_send_keysequence_window_down
               ? real_xdo_send_keysequence_window_down(xdo, window, keysequence, delay)
               : XDO_ERROR;
}

int xdo_send_keysequence_window_up(const xdo_t *xdo, Window window, const char *keysequence, useconds_t delay) {
    ensure_loaded();
    uint32_t cp = 0;
    if (xdo && xdo->xdpy && window == CURRENTWINDOW && parse_unicode_keyseq(keysequence, &cp)) {
        pthread_mutex_lock(&x11_remap_lock);
        Display *dpy = xdo->xdpy;
        int kc = 0;
        int dirty = 0;
        KeySym orig_row[MAX_SAVED_KEYSYMS_PER_KC];
        int orig_len = 0;
        int orig_was_empty = 1;

        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp == cp) {
                kc = active_down[i].kc;
                dirty = active_down[i].dirty;
                orig_len = active_down[i].orig_len;
                orig_was_empty = active_down[i].orig_was_empty;
                memcpy(orig_row, active_down[i].orig_row, sizeof(orig_row));
                memset(&active_down[i], 0, sizeof(active_down[i]));
                break;
            }
        }
        if (kc >= 8) {
            XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
            XSync(dpy, False);
            if (dirty) {
                useconds_t uni_delay = get_unicode_delay_us();
                if (uni_delay > 0) {
                    usleep(uni_delay);
                }
                restore_keycode_row(dpy, kc, orig_row, orig_len, orig_was_empty);
                XSync(dpy, False);
            }
        }
        pthread_mutex_unlock(&x11_remap_lock);
        return XDO_SUCCESS;
    }
    return real_xdo_send_keysequence_window_up
               ? real_xdo_send_keysequence_window_up(xdo, window, keysequence, delay)
               : XDO_ERROR;
}

int xdo_send_keysequence_window(const xdo_t *xdo, Window window, const char *keysequence, useconds_t delay) {
    ensure_loaded();
    uint32_t cp = 0;
    if (xdo && xdo->xdpy && window == CURRENTWINDOW && parse_unicode_keyseq(keysequence, &cp)) {
        int r1 = xdo_send_keysequence_window_down(xdo, window, keysequence, delay / 2);
        int r2 = xdo_send_keysequence_window_up(xdo, window, keysequence, delay / 2);
        return (r1 == XDO_SUCCESS && r2 == XDO_SUCCESS) ? XDO_SUCCESS : XDO_ERROR;
    }
    return real_xdo_send_keysequence_window
               ? real_xdo_send_keysequence_window(xdo, window, keysequence, delay)
               : XDO_ERROR;
}

void xdo_free(xdo_t *xdo) {
    ensure_loaded();
    pthread_mutex_lock(&x11_remap_lock);
    if (xdo && xdo->xdpy) {
        int restored = 0;
        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp != 0 && active_down[i].dpy == xdo->xdpy) {
                if (active_down[i].dirty && active_down[i].kc >= 8) {
                    restore_keycode_row(xdo->xdpy, active_down[i].kc,
                                        active_down[i].orig_row,
                                        active_down[i].orig_len,
                                        active_down[i].orig_was_empty);
                    restored = 1;
                }
                memset(&active_down[i], 0, sizeof(active_down[i]));
            }
        }
        if (restored) {
            XSync(xdo->xdpy, False);
        }
    }
    pthread_mutex_unlock(&x11_remap_lock);
    if (real_xdo_free) real_xdo_free(xdo);
}

/* Direct pass-through wrappers for all remaining libxdo symbols used by RustDesk */
xdo_t *xdo_new(const char *display) {
    ensure_loaded();
    return real_xdo_new ? real_xdo_new(display) : NULL;
}

xdo_t *xdo_new_with_opened_display(Display *xdpy, const char *display, int close_display_when_freed) {
    ensure_loaded();
    return real_xdo_new_with_opened_display
               ? real_xdo_new_with_opened_display(xdpy, display, close_display_when_freed)
               : NULL;
}

int xdo_click_window(const xdo_t *xdo, Window window, int button) {
    ensure_loaded();
    return real_xdo_click_window ? real_xdo_click_window(xdo, window, button) : XDO_ERROR;
}

int xdo_mouse_down(const xdo_t *xdo, Window window, int button) {
    ensure_loaded();
    return real_xdo_mouse_down ? real_xdo_mouse_down(xdo, window, button) : XDO_ERROR;
}

int xdo_mouse_up(const xdo_t *xdo, Window window, int button) {
    ensure_loaded();
    return real_xdo_mouse_up ? real_xdo_mouse_up(xdo, window, button) : XDO_ERROR;
}

int xdo_move_mouse(const xdo_t *xdo, int x, int y, int screen) {
    ensure_loaded();
    return real_xdo_move_mouse ? real_xdo_move_mouse(xdo, x, y, screen) : XDO_ERROR;
}

int xdo_move_mouse_relative(const xdo_t *xdo, int x, int y) {
    ensure_loaded();
    return real_xdo_move_mouse_relative ? real_xdo_move_mouse_relative(xdo, x, y) : XDO_ERROR;
}

int xdo_move_mouse_relative_to_window(const xdo_t *xdo, Window window, int x, int y) {
    ensure_loaded();
    return real_xdo_move_mouse_relative_to_window
               ? real_xdo_move_mouse_relative_to_window(xdo, window, x, y)
               : XDO_ERROR;
}

int xdo_get_mouse_location(const xdo_t *xdo, int *x, int *y, int *screen_num) {
    ensure_loaded();
    return real_xdo_get_mouse_location ? real_xdo_get_mouse_location(xdo, x, y, screen_num) : XDO_ERROR;
}

int xdo_get_mouse_location2(const xdo_t *xdo, int *x_ret, int *y_ret, int *screen_num_ret, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_mouse_location2
               ? real_xdo_get_mouse_location2(xdo, x_ret, y_ret, screen_num_ret, window_ret)
               : XDO_ERROR;
}

int xdo_get_active_window(const xdo_t *xdo, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_active_window ? real_xdo_get_active_window(xdo, window_ret) : XDO_ERROR;
}

int xdo_get_focused_window(const xdo_t *xdo, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_focused_window ? real_xdo_get_focused_window(xdo, window_ret) : XDO_ERROR;
}

int xdo_get_focused_window_sane(const xdo_t *xdo, Window *window_ret) {
    ensure_loaded();
    return real_xdo_get_focused_window_sane ? real_xdo_get_focused_window_sane(xdo, window_ret) : XDO_ERROR;
}

int xdo_get_window_location(const xdo_t *xdo, Window wid, int *x_ret, int *y_ret, Screen **screen_ret) {
    ensure_loaded();
    return real_xdo_get_window_location
               ? real_xdo_get_window_location(xdo, wid, x_ret, y_ret, screen_ret)
               : XDO_ERROR;
}

int xdo_get_window_size(const xdo_t *xdo, Window wid, unsigned int *width_ret, unsigned int *height_ret) {
    ensure_loaded();
    return real_xdo_get_window_size ? real_xdo_get_window_size(xdo, wid, width_ret, height_ret) : XDO_ERROR;
}

unsigned int xdo_get_input_state(const xdo_t *xdo) {
    ensure_loaded();
    return real_xdo_get_input_state ? real_xdo_get_input_state(xdo) : 0;
}

int xdo_activate_window(const xdo_t *xdo, Window wid) {
    ensure_loaded();
    return real_xdo_activate_window ? real_xdo_activate_window(xdo, wid) : XDO_ERROR;
}

int xdo_wait_for_mouse_move_from(const xdo_t *xdo, int origin_x, int origin_y) {
    ensure_loaded();
    return real_xdo_wait_for_mouse_move_from
               ? real_xdo_wait_for_mouse_move_from(xdo, origin_x, origin_y)
               : XDO_ERROR;
}

int xdo_wait_for_mouse_move_to(const xdo_t *xdo, int dest_x, int dest_y) {
    ensure_loaded();
    return real_xdo_wait_for_mouse_move_to ? real_xdo_wait_for_mouse_move_to(xdo, dest_x, dest_y) : XDO_ERROR;
}

int xdo_set_window_class(const xdo_t *xdo, Window wid, const char *name, const char *_class) {
    ensure_loaded();
    return real_xdo_set_window_class ? real_xdo_set_window_class(xdo, wid, name, _class) : XDO_ERROR;
}

int xdo_search_windows(const xdo_t *xdo, const xdo_search_t *search, Window **windowlist_ret, unsigned int *nwindows_ret) {
    ensure_loaded();
    return real_xdo_search_windows
               ? real_xdo_search_windows(xdo, search, windowlist_ret, nwindows_ret)
               : XDO_ERROR;
}
```
{% endspoiler %}

Next, install the build dependencies and `xclip` (required for instant large-text pasting), compile and install `/usr/local/lib/libxdo.so.4`, refresh the dynamic linker cache, and restart the `rustdesk` service:

```bash
# 1. Install the C compiler, X11 / XTest development headers, and xclip
sudo apt install -y gcc libx11-dev libxtst-dev xclip

# 2. Compile the lightweight libxdo.so.4 wrapper library
gcc -O2 -Wall -Wextra -Werror -shared -fPIC \
    -Wl,-soname,libxdo.so.4 \
    ~/Downloads/libxdo_rustdesk_fix.c \
    -o ~/Downloads/libxdo.so.4 \
    -lX11 -lXtst -ldl -lpthread

# 3. Install to /usr/local/lib, refresh the linker cache, and restart RustDesk
sudo install -m 0755 ~/Downloads/libxdo.so.4 /usr/local/lib/libxdo.so.4
sudo ldconfig
sudo systemctl restart rustdesk
```

In a standalone `Xvfb + GTK 3` regression suite and alternating `tfc + libxdo` A/B benchmark, v3 achieved zero wrong characters, zero keycode leaks, and zero `MappingNotify` storms:

- **Alternating `tfc` single-char + `libxdo` phrase + full-slot wraparound (84 chars)**: Legacy v2 reproduced single-char corruption (`的 → 错`, `七 → 合`); **v3 passed `84 / 84` exact match with 0 lingering X11 keycodes**.
- **1,986-char mixed CJK/English large paste (`xclip` tier)**: **`1986 / 1986` exact match in `0.110s`** (`0` keymap changes).
- **1,100-char pure ASCII large paste (`xclip` tier)**: **`1100 / 1100` exact match in `0.108s`**.
- **0-empty-slot start with 124 unique Chinese chars + `Uxxxx` path**: **`124 / 124` exact match**, restoring every borrowed keycode row verbatim before returning.

> **Boundary & Rollback Note**: v3 guarantees zero lingering keycodes from `libxdo`, but upstream RustDesk `tfc` itself never processes `MappingNotify`—so avoid running another program that persistently mutates X11 `Uxxxx` keycodes simultaneously in the same desktop session (such as typing Chinese over TigerVNC at the same time as RustDesk). To revert to stock behavior—or if a future major Ubuntu release ships an official `libxdo4` package—run `sudo rm -f /usr/local/lib/libxdo.so.4 && sudo ldconfig && sudo systemctl restart rustdesk` to remove the wrapper cleanly (local `.c` / `.so.4` copies under `~/Downloads` are not loaded at runtime).

#### Step 5: Firewall Rules and Service Verification

If `ufw` is enabled on Ubuntu, **allow TCP `21118` only on your ZeroTier virtual interface (`zt*`) and LAN interfaces**—do not expose it to the public internet:

```bash
# List ZeroTier virtual interfaces and LAN interfaces with their assigned IPs
ip -br a | grep -E '^(zt|en|eth|wl)'

# If ufw is active, allow TCP 21118 on the ZeroTier interface (replace <zt_iface> with the zt* name above)
sudo ufw allow in on <zt_iface> to any port 21118 proto tcp comment "RustDesk Direct IP"
```

Finally, verify that `rustdesk.service` is active, port `21118` is listening, and the `libxdo.so.4` patch is properly registered:

```bash
# Confirm the service is active
systemctl is-active rustdesk

# Confirm TCP 21118 is listening (*:21118 or 0.0.0.0:21118 means it is ready)
sudo ss -tlnp | grep 21118

# Confirm the dynamic linker cache sees /usr/local/lib/libxdo.so.4
ldconfig -p | grep libxdo

# On X11, confirm "libxdo-sys Loaded libxdo.so.4"; on Wayland, confirm "drm: consumer" and "UInput"
grep -E "Loaded libxdo|drm: consumer|UInput|nvenc" ~/.local/share/logs/RustDesk/server/rustdesk_rCURRENT.log | tail -n 10
```

{% spoiler "One-Click Ubuntu Host Setup Script (Optional)" %}
If you need to provision multiple Ubuntu hosts, place `libxdo_rustdesk_fix.c` alongside the script below (or in `~/Downloads/libxdo_rustdesk_fix.c`) and run `sudo bash setup_rustdesk.sh` to install RustDesk, set the password, enable Direct IP, compile and install the `libxdo.so.4` Chinese-input patch, and configure UFW in one shot:

```bash
#!/usr/bin/env bash
set -euo pipefail

VERSION="1.5.5"
DEB_URL="https://github.com/rustdesk/rustdesk/releases/download/${VERSION}/rustdesk-${VERSION}-x86_64.deb"
DEB_PATH="/tmp/rustdesk-${VERSION}-x86_64.deb"
ROOT_CFG_FILE="/root/.config/rustdesk/RustDesk2.toml"

if [[ "${EUID}" -ne 0 ]]; then
    echo "请使用 sudo 运行：sudo bash $0" >&2
    exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
USER_HOME="$(getent passwd "${SUDO_USER:-root}" | cut -d: -f6)"
PATCH_SRC="${SCRIPT_DIR}/libxdo_rustdesk_fix.c"
[[ -f "${PATCH_SRC}" ]] || PATCH_SRC="${USER_HOME}/Downloads/libxdo_rustdesk_fix.c"

echo "==> [1/6] 下载并安装 RustDesk ${VERSION}..."
[[ -f "${DEB_PATH}" ]] || wget -O "${DEB_PATH}" "${DEB_URL}"
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y "${DEB_PATH}"
sleep 2

echo "==> [2/6] 设置固定访问密码..."
while true; do
    read -rsp "请输入固定访问密码（至少 6 位，不回显）: " RD_PASS; echo
    [[ ${#RD_PASS} -ge 6 ]] || { echo "密码长度至少 6 位，请重试。"; continue; }
    read -rsp "请再次输入确认密码: " RD_PASS_CONFIRM; echo
    [[ "${RD_PASS}" == "${RD_PASS_CONFIRM}" ]] && break
    echo "两次输入不一致，请重试。"
done
rustdesk --password "${RD_PASS}"
unset RD_PASS RD_PASS_CONFIRM
sleep 1

echo "==> [3/6] 写入 IP 直连配置..."
systemctl stop rustdesk || true
python3 - "${ROOT_CFG_FILE}" <<'PYEOF'
import pathlib, re, sys
path = pathlib.Path(sys.argv[1])
path.parent.mkdir(parents=True, exist_ok=True)
text = path.read_text(encoding="utf-8") if path.exists() else ""
updates = {
    "direct-server": "'Y'",
    "approve-mode": "'password'",
    "verification-method": "'use-permanent-password'",
    "allow-drm-capture": "'Y'",
}
lines, out, seen = text.splitlines(), [], set()
in_options = has_options = False
for line in lines:
    s = line.strip()
    if s.startswith("[") and s.endswith("]"):
        if in_options:
            for k, v in updates.items():
                if k not in seen:
                    out.append(f"{k} = {v}"); seen.add(k)
        in_options = (s == "[options]"); has_options = has_options or in_options
        out.append(line); continue
    if in_options:
        m = re.match(r"^([A-Za-z0-9_-]+)\s*=", s)
        if m and m.group(1) in updates:
            k = m.group(1); out.append(f"{k} = {updates[k]}"); seen.add(k); continue
    out.append(line)
if in_options:
    for k, v in updates.items():
        if k not in seen: out.append(f"{k} = {v}")
elif not has_options:
    if out and out[-1].strip(): out.append("")
    out.append("[options]")
    for k, v in updates.items(): out.append(f"{k} = {v}")
path.write_text("\n".join(out) + "\n", encoding="utf-8")
PYEOF
chmod 600 "${ROOT_CFG_FILE}"

echo "==> [4/6] 编译并安装 X11 中文防丢字补丁 (/usr/local/lib/libxdo.so.4)..."
if [[ -f "${PATCH_SRC}" ]]; then
    DEBIAN_FRONTEND=noninteractive apt-get install -y gcc libx11-dev libxtst-dev xclip
    gcc -O2 -Wall -Wextra -Werror -shared -fPIC \
        -Wl,-soname,libxdo.so.4 \
        "${PATCH_SRC}" -o /tmp/libxdo.so.4 -lX11 -lXtst -ldl -lpthread
    install -m 0755 /tmp/libxdo.so.4 /usr/local/lib/libxdo.so.4
    rm -f /tmp/libxdo.so.4
    ldconfig
else
    echo "提示：未找到 ${PATCH_SRC}，已跳过中文补丁编译（可按步骤 4 保存源码后手动编译）"
fi

systemctl enable --now rustdesk
sleep 3

echo "==> [5/6] 检查 UFW 防火墙..."
if command -v ufw >/dev/null 2>&1 && ufw status | grep -q "Status: active"; then
    while read -r iface _; do
        ufw allow in on "${iface}" to any port 21118 proto tcp comment "RustDesk Direct IP"
    done < <(ip -br link | awk '$1 ~ /^zt/ {print $1}')
fi

echo "==> [6/6] 验证监听、中文补丁与 ZeroTier 状态..."
systemctl is-active rustdesk
ss -tlnp | grep 21118 || echo "警告：未检测到 21118 监听，请检查 journalctl -u rustdesk -n 30"
ldconfig -p | grep libxdo || true
ip -br a | grep -E '^(zt|en|eth|wl)' || true
command -v zerotier-cli >/dev/null 2>&1 && zerotier-cli peers || true
```
{% endspoiler %}

### 2. Cross-Platform Client Installation and Connection

Install a matching RustDesk client version across all controlling devices (`v1.5.5` shown here):

- **Windows (`x64`)**: [rustdesk-1.5.5-x86_64.exe](https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-x86_64.exe)
- **Android (`arm64-v8a`)**: [rustdesk-1.5.5-aarch64-signed.apk](https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-aarch64-signed.apk)
- **Ubuntu (`x64`)**: reuse the same [rustdesk-1.5.5-x86_64.deb](https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-x86_64.deb) downloaded for the host

If your Android phone is already connected to Ubuntu over USB, you can sideload the APK in seconds via `adb` instead of downloading it in a mobile browser:

```bash
# Download the Android ARM64 APK and install it over ADB
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.5/rustdesk-1.5.5-aarch64-signed.apk
adb devices
adb install -r ~/Downloads/rustdesk-1.5.5-aarch64-signed.apk
```

**How to Connect (All Platforms)**:

1. Make sure **ZeroTier is enabled on both the client and the host and both belong to the same subnet** (e.g., `10.11.1.x`).
2. Open the RustDesk client. **No ID or relay server configuration is required**—simply type the Ubuntu host's ZeroTier IP (e.g., `10.11.1.200`) directly into the **`Enter Remote ID`** box on the home screen (the client automatically uses the default Direct IP port `21118`, though you can also specify `10.11.1.200:21118`; on the same local LAN, you can enter a LAN IP such as `192.168.31.138` directly).
3. Click Connect and enter the permanent password configured earlier to jump straight into the desktop.

### 3. Daily Remote Work and Mobile Tips

Once connected on Android, the most useful controls on the bottom blue toolbar and the top-right telemetry overlay are shown below:

![RustDesk Android toolbar controls and live telemetry overlay guide](/figures/computer/Linux/remote_control/rustdesk_android_toolbar_guide_en.png)

- **One-Tap Multi-Monitor Switching (Icon 2)**: Even with three 2K monitors connected (`DP-2` / `DP-4` / `HDMI-0`), there is no need to memorize separate ports like VNC's `5900/5901/5902`—just tap the display icon and pick **`1 / 2 / 3`** to switch instantaneously. On Windows and Ubuntu desktop clients, you can also pop out each display into its own window and tile them side by side.
- **Touch Mode vs. Mouse Mode (Icon 4)**: When selecting code lines or small UI buttons on a phone screen, switch to **Mouse Mode** (turns the entire screen into a trackpad, offering far better cursor precision than direct finger taps).
- **Image Quality & Hardware Codecs (Icon 6 & Overlay 7)**:
  - For coding and reading text, open More Settings and set quality to **Balanced** or **Good**, prefer **`H.265 / AV1`** or **`VP9`**, and enable the live telemetry overlay to verify the active codec and latency (as shown above, the RTX 4080 automatically engages `H265` hardware encoding at just `13ms` delay).
  - If an occasional reconnect falls back to CPU software encoding (such as `AOM`) and feels sluggish, tapping Icon 2 to switch monitors and switch back (or reconnecting once) usually restores GPU hardware encoding immediately. If rapid switching across three monitors on Linux X11 ever causes intermittent hardware codec drops, disabling hardware codec in host settings to use software encoding improves stability while still vastly outperforming VNC.

## Troubleshooting and Mobile Pitfalls

Below are several high-frequency issues encountered on **Ubuntu 24.04 (GNOME 46 / X11) + Android (HyperOS)**, along with root causes and fixes verified against source code and logs.

### 1. Error: `No route to host (os error 113)`

<p><img src="/figures/computer/Linux/remote_control/rustdesk_no_route_error.png" alt="RustDesk connection error: No route to host" style="max-width: 360px; width: 100%;" /></p>

When Ubuntu belongs to multiple ZeroTier networks simultaneously (for instance, two virtual NICs on `10.10.9.x` and `10.11.1.x`), entering an IP from the other subnet on the client immediately triggers `Failed to connect to <ip>:21118: No route to host (os error 113)`.

**How to Diagnose**:

1. Check the client device's active ZeroTier subnet (e.g., `10.11.1.5/24`).
2. Run `ip -br a | grep zt` on Ubuntu and match the IP in the **same subnet** (e.g., `10.11.1.200`).
3. Verify both ICMP reachability and TCP port `21118` from the client before reconnecting:

```bash
# Test network and port reachability from another Linux/macOS client
ping -c 3 10.11.1.200
nc -zv 10.11.1.200 21118
```

### 2. Double-Tapping `Win` or Pressing `Alt + F1` on Mobile Does Not Open Ubuntu Activities Overview

Two separate behaviors combine to cause this:

1. **RustDesk mobile modifier bar behavior**: The `Ctrl / Alt / Shift / Win` keys on the mobile keyboard toolbar are **local sticky-modifier toggles**. Tapping once highlights a key locally as "held", and tapping a second time releases it—**tapping `Win` twice by itself sends no key event to Ubuntu at all**. You must highlight a modifier first, then press a regular key to send a shortcut combination.
2. **Ubuntu 24.04 (GNOME 46) keybinding change**: The legacy `panel-main-menu` (`<Alt>F1`) binding was deprecated in GNOME 46, while `org.gnome.shell.keybindings toggle-overview`—the key that actually toggles Activities Overview—defaults to an empty list (`[]`), leaving `Alt + F1` non-functional as well.

**One-Line Fix (Run in an Ubuntu Terminal)**:

```bash
# Bind <Alt>F1 and Pause to GNOME Activities Overview (without affecting other shortcuts)
gsettings set org.gnome.shell.keybindings toggle-overview "['<Alt>F1', 'Pause']"

# To restore the default empty binding, run:
# gsettings reset org.gnome.shell.keybindings toggle-overview
```

Once configured, common desktop shortcuts on the Android client work as follows:

| Desired Action | RustDesk Mobile Key Sequence |
| :--- | :--- |
| **One-tap toggle GNOME Activities Overview** (easiest) | Tap **`...`** on the keyboard toolbar → tap **`Pause`** directly (no modifier needed) |
| **Toggle Activities Overview via shortcut** | Tap **`Alt`** (highlighted) → tap **`Fn`** → tap **`F1`** |
| **Open Show Apps grid** (equivalent to double-pressing `Win` on desktop) | Tap **`Win`** (highlighted) → press **`a`** (sends `Super+A`) |
| **Switch windows / apps** | Tap **`Alt`** or **`Win`** (highlighted) → tap **`...`** → tap **`Tab`** |
| **Show desktop** | Tap **`Win`** (highlighted) → press **`d`** |

*(Note: When connecting from a Windows or Ubuntu desktop client with a physical keyboard, pressing the physical `Win` key works out of the box.)*

### 3. Pasting Long Text Freezes Input, or Mobile Clipboard Fails to Sync to Ubuntu

If pasting hundreds or thousands of characters locks up remote keyboard/mouse input, or text copied on your phone will not paste into Ubuntu, here are the causes and fixes:

- **Large-text paste freezes or desktop logout (permanently fixed by the v3 patch)**: Without the v3 wrapper, pasting hundreds or thousands of characters via the mobile IME clipboard triggers hundreds of sequential `XChangeKeyboardMapping` calls on X11, locking up input for tens of seconds and risking a `gnome-shell` freeze/crash that forces a logout. Once you install [Step 4's `libxdo.so.4` v3 wrapper](./#step-4-install-the-chinese-input-large-paste-fix-patch-libxdoso4-wrapper-v3-required-on-x11) along with `xclip`, any commit exceeding `12` non-ASCII chars or `64` bytes automatically routes through Tier 1 `xclip` instant paste (`~0.1s`, automatically sending `Ctrl+Shift+V` to terminals and `Ctrl+V` to GUI apps; if `kitty` prompts for confirmation on pastes over 16KB, simply confirm).
- **Proper clipboard sync order on Android 10+ / Xiaomi HyperOS**:
  1. First grant clipboard permission in Android system settings: `Settings → Apps → Manage apps → RustDesk → Permissions → Read clipboard → Always allow` (`设置 → 应用设置 → 应用管理 → RustDesk → 权限管理 → 剪贴板读取 → 始终允许`).
  2. RustDesk does not push stale clipboard contents at the moment a session connects. Follow this exact sequence: **keep the remote session open → switch to another app and copy fresh text → switch back to RustDesk → tap `...` on the toolbar → `Ctrl+V`** (if Android's focus animation occasionally blocks the first read, switch away and back once more).
- **Lag when copying large rich text locally inside Ubuntu (X11 clipboard contention)**: If the host simultaneously runs multiple `x0vncserver` instances alongside RustDesk clipboard sync, those processes compete for the X11 `CLIPBOARD` selection (producing `Failed to get clipboard formats, arboard: incorrect type received from clipboard` in logs). When copying large text exclusively between local Ubuntu windows, tap **More Settings (Icon 6)** on the mobile bottom bar and disable **Clipboard** sync to eliminate the lag immediately.
- **Most reliable way to send long text across devices (strongly recommended)**: To transfer hundreds or thousands of characters from your phone to Ubuntu, tap the **Chat icon (Icon 5)** on the bottom toolbar and send the text in the chat box. The RustDesk window on Ubuntu **receives the complete message instantaneously**, ready to copy and paste locally—bypassing Android clipboard timing restrictions and avoiding any keystroke-injection freeze.

### 4. Dropped Characters or Frozen Chinese Input After Extended Typing, or Mobile Input Buffer Lag

- **Dropped characters, frozen Chinese input after ~20 characters, or wrong single-character commits on Ubuntu**: Confirm that you completed [Step 4's `libxdo.so.4` v3 wrapper patch](./#step-4-install-the-chinese-input-large-paste-fix-patch-libxdoso4-wrapper-v3-required-on-x11) from the default setup above (if upgrading from v2 after seeing standalone single characters such as `的` turn into wrong characters while phrases still work, install v3 and clear stale keycodes or log out and back in), and after connecting from a client, check `~/.local/share/logs/RustDesk/server/rustdesk_rCURRENT.log` for `libxdo-sys Loaded libxdo.so.4`. If a specific target application (such as Electron or Chrome) still drops an occasional character, slightly increase the per-character safe window (default `30ms`) by setting the environment variable `RUSTDESK_XDO_UNICODE_DELAY_MS=40` in the systemd service.
- **Mobile keyboard buffer lag during long sessions**: RustDesk's Android client uses an internal hidden input field (initial `1024`-character buffer) to capture IME commits. If you type massive amounts of Chinese text **without ever dismissing the on-screen keyboard**, the mobile IME itself may begin to lag or stop committing; simply tap the **Keyboard icon (Icon 3)** on the bottom bar to hide and reopen it, instantly resetting the mobile input buffer.

### 5. Linux Client Memory Bloat, CUDA VRAM Growth, and PipeWire Audio Latency (X11 & Wayland)

When using the Ubuntu desktop client to stay connected to a multi-monitor 2K host (e.g., `3 × 2560×1440`) and switching displays or reconnecting, the client process RSS can staircase past **`2.3+ GiB`**, GPU VRAM approaches **`1 GiB`**, open `/dev/nvidia0` file descriptors climb past `90+`, and system PipeWire audio latency jumps to `42.7~105ms` (`5040/48000`). Note that **this affects both X11 and Wayland equally**—it is not Wayland-specific, and remains unfixed upstream in `rustdesk/hwcodec` through release `1.5.5`.

#### Root Causes (Why Memory Keeps Climbing and Why the Client Uses Its Own GPU)

In a remote desktop video pipeline, **the controlled host GPU handles encoding (NVENC) while the controlling client GPU handles decoding (CUDA/NVDEC)**. Profiling `/proc/<pid>/smaps`, runtime logs, and source code isolates three Linux-common layers:

1. **glibc per-thread arena bloat + 32 MiB dynamic mmap threshold trap (`~1.44 GiB` of RSS)**: On a 16-thread CPU, glibc allows up to `128` `64 MiB` thread arenas by default and raises `M_MMAP_THRESHOLD` dynamically up to `32 MiB` after freeing large blocks. Because a single `2560×1440` RGBA frame is `14.1 MiB` (`< 32 MiB`), freed frame buffers are retained inside thread arenas instead of being returned to the kernel via `munmap()` (observed: **`94` arenas `>=60 MiB` holding `676.8 MiB`**, plus `761.6 MiB` of `4~60 MiB` frame buffers).
2. **Linux CUDA `ffmpeg_ram` decode overhead & multi-window contexts**: Zero-copy VRAM rendering (`feature = "vram"`) is Windows D3D11-only; Linux CUDA decoding copies decoded frames back to RAM, converts colors on CPU, and re-uploads via OpenGL. Enabling "Open displays as individual windows" (`displays_as_individual_windows = 'Y'`) keeps **3 concurrent `CUcontext` instances** alive across 3×2K monitors (`~315 MiB` VRAM, `30` `/dev/nvidia0` FDs, and `~105 MiB` driver mappings each, totaling `~950 MiB` VRAM), and decoder resets briefly overlap old and new contexts.
3. **Oversized PipeWire audio quantum**: RustDesk requests `5040/48000` by default from PipeWire, pushing audio buffer latency to `42.7~105ms`.

#### Persistent Fix (Covers systemd Service, CLI, and Desktop Launchers Across `apt` Upgrades)

Inject five tuning environment variables uniformly to cap glibc arenas at `2`, pin `mmap`/`trim` thresholds at **`2 MiB` (`2097152` bytes)**, and bound PipeWire/PulseAudio latency:

| `MALLOC_MMAP_THRESHOLD_` | Frequent `200 KiB ~ 1 MiB` Decode Scratch | `5.5 MiB` YUV / `14.1 MiB` 2K Frames | Overall Result |
| :--- | :--- | :--- | :--- |
| **Default** (dynamic up to `32 MiB`) | Reused in arenas | **Trapped in arenas, never returned** | RSS climbs to `2.32 GiB` |
| **`128 KiB`** (`131072`) | Frequent `mmap/munmap` syscalls | Returned immediately via `munmap` | Flat RSS, but elevated kernel `sys` CPU on motion |
| **`2 MiB`** (`2097152`, recommended) | **Fast reuse inside 2 capped arenas** | **Still returned immediately via `munmap`** | **Eliminates large-frame retention with low `sys` CPU** |

Apply the three persistent entries below (all under `/etc/systemd`, `/usr/local`, and `~/.local`, so future `apt` upgrades preserve them automatically):

```bash
# 1. Add systemd drop-in for rustdesk.service (applies to --service / --server / --tray)
sudo mkdir -p /etc/systemd/system/rustdesk.service.d
sudo tee /etc/systemd/system/rustdesk.service.d/10-tuning.conf >/dev/null <<'EOF'
[Service]
Environment="MALLOC_ARENA_MAX=2" "MALLOC_MMAP_THRESHOLD_=2097152" "MALLOC_TRIM_THRESHOLD_=2097152" "PIPEWIRE_LATENCY=1024/48000" "PULSE_LATENCY_MSEC=60"
EOF
sudo systemctl daemon-reload && sudo systemctl restart rustdesk

# 2. Add /usr/local/bin/rustdesk CLI wrapper (precedes /usr/bin/rustdesk in PATH)
sudo tee /usr/local/bin/rustdesk >/dev/null <<'EOF'
#!/usr/bin/env bash
export MALLOC_ARENA_MAX="${MALLOC_ARENA_MAX:-2}"
export MALLOC_MMAP_THRESHOLD_="${MALLOC_MMAP_THRESHOLD_:-2097152}"
export MALLOC_TRIM_THRESHOLD_="${MALLOC_TRIM_THRESHOLD_:-2097152}"
export PIPEWIRE_LATENCY="${PIPEWIRE_LATENCY:-1024/48000}"
export PULSE_LATENCY_MSEC="${PULSE_LATENCY_MSEC:-60}"
exec /usr/bin/rustdesk "$@"
EOF
sudo chmod 0755 /usr/local/bin/rustdesk
```

Then create user-level `.desktop` overrides (`~/.local/share/applications/` takes precedence over `/usr/share/applications/`):

```bash
# 3. Generate user-level rustdesk.desktop and rustdesk-link.desktop with the same env vars
python3 - <<'PYEOF'
import pathlib, re
env_prefix = "env MALLOC_ARENA_MAX=2 MALLOC_MMAP_THRESHOLD_=2097152 MALLOC_TRIM_THRESHOLD_=2097152 PIPEWIRE_LATENCY=1024/48000 PULSE_LATENCY_MSEC=60 "
dst_dir = pathlib.Path.home() / ".local/share/applications"
dst_dir.mkdir(parents=True, exist_ok=True)
for name in ("rustdesk.desktop", "rustdesk-link.desktop"):
    src = pathlib.Path("/usr/share/applications") / name
    if not src.exists():
        continue
    text = src.read_text(encoding="utf-8")
    text = re.sub(r"^Exec=(?:env\s+.*?)?(?:/usr/bin/)?(rustdesk\b.*)$", lambda m: "Exec=" + env_prefix + "/usr/bin/" + m.group(1), text, flags=re.M)
    (dst_dir / name).write_text(text, encoding="utf-8")
PYEOF
```

#### Measured Comparison and Recommendations

Measured on **Ubuntu 24.04 + RTX 4060** connected to a 3×2K host across extended sessions:

| Metric | Before (`1.5.4` + CUDA) | Tuned + CUDA Enabled (Recommended Default) | Tuned + Hardware Codec Off (Minimal VRAM) |
| :--- | :--- | :--- | :--- |
| **Client RSS Memory** | `2,320 MiB` (staircasing) | **`1,127 MiB`** (flat plateau) | **`422 MiB`** (**-82%**) |
| **glibc `>=60 MiB` Arenas** | `94` (`676.8 MiB`) | **`0` (`0.0 MiB`)** | **`0` (`0.0 MiB`)** |
| **CUDA GPU VRAM** | `980 MiB` | **`942 MiB`** (3 windows; `~320 MiB` single window) | **`0 MiB`** |
| **`/dev/nvidia0` FDs** | `92` | `87` (`~30` single window) | **`21`** |
| **PipeWire Audio Latency** | `5040/48000` (`42.7~105ms`) | **`720/48000` (`15ms`)** | **`720/48000` (`15ms`)** |
| **Server `--server` Idle RSS** | `124.5 MiB` | **`58.5 MiB`** | **`53.9 MiB`** |

- **Recommended default (`enable-hwcodec = 'Y'` + tuning above)**: Stops runaway glibc arena growth and PipeWire latency while keeping NVENC GPU encoding active when this machine serves as a host. If you do not need all three monitors tiled simultaneously, disabling **"Open displays as individual windows"** immediately drops client VRAM from `~942 MiB` to `~320 MiB`.
- **Optional zero-CUDA mode**: Setting `enable-hwcodec = 'N'` under `[options]` in both `~/.config/rustdesk/RustDesk2.toml` and `/root/.config/rustdesk/RustDesk2.toml` switches the client to FFmpeg software decoding with `0 MiB` CUDA VRAM. Because RustDesk shares a single toggle for both encode and decode, outgoing host streaming also switches to CPU software encoding (measured at `~3.5%` of total 16-thread CPU capacity for 2K streaming).
- **Restarting the client safely (avoid clicking "Stop service" in the tray)**: Close the main window via its top-right **`×`** button and reopen it—**do not click "Stop service / Quit" in the system tray**. On Linux, the tray icon (`--tray`) is spawned by the root `rustdesk.service` → `--server` chain; clicking "Stop service" disables the systemd unit and writes `stop-service = 'Y'` into both `/root/.config/rustdesk/RustDesk2.toml` and `~/.config/rustdesk/RustDesk2.toml` (causing the service to exit within 1 second even if started manually). If triggered accidentally, remove `stop-service = 'Y'` from both files and run `sudo systemctl enable --now rustdesk`.

After reopening the client and reconnecting, verify environment inheritance, memory, and VRAM with:

```bash
PID=$(pgrep -xo rustdesk)
# Verify MALLOC_* and PIPEWIRE_LATENCY environment variables are active
tr '\0' '\n' < /proc/"$PID"/environ | grep -E '^(MALLOC_|PIPEWIRE_|PULSE_)'
# Inspect client RSS / thread count, CUDA VRAM, and /dev/nvidia0 FD count
ps -o pid,%cpu,%mem,rss,nlwp,args -p "$PID"
nvidia-smi --query-compute-apps=pid,used_memory --format=csv | grep "$PID" || echo "CUDA VRAM: 0 MiB"
echo "nvidia0 FDs: $(ls -l /proc/$PID/fd | grep -c nvidia0)"
```

## Alternative: One-Click TigerVNC + noVNC Setup via dotfiles

Although VNC / noVNC is no longer recommended as a daily remote work driver, it remains handy as a fallback in two specific scenarios:

- You are temporarily borrowing a locked-down computer where you cannot install software and need emergency **browser-only** access to your Ubuntu desktop.
- You prefer the keyboard-centric workflow of **AVNC** on mobile for running a few quick terminal commands.

My [dotfiles (`scripts/auto_remote_config`)](https://github.com/wty-yy/dotfiles/tree/master/scripts/auto_remote_config) repository includes an automated one-click script, `auto_remote_config.py`, which handles the entire setup:

- Automatically downloads and compiles TigerVNC `1.16.2` (`~/.local/bin/x0vncserver-avnc`) from source with patches for Chinese input delay (`KeyEventDelay=20`), keymap recovery (`RecoverKeyMappings`), and polling crash prevention (`UseDamage=0`).
- Detects all connected displays via `xrandr` and assigns dedicated VNC ports (`5900 / 5901 / ...`) and `noVNC` web ports (`6080 / 6081 / ...`) to each monitor.
- Optionally installs ZeroTier, joins the specified network, and registers the boot-enabled `multivnc.service`.

If you want to deploy this fallback, run the following inside your active X11 desktop session:

```bash
# Clone the dotfiles repository (if not already cloned)
git clone https://github.com/wty-yy/dotfiles.git ~/dotfiles
cd ~/dotfiles/scripts/auto_remote_config

# One-click TigerVNC + noVNC setup (append --zt_network_id and --proxy if also joining ZeroTier)
sudo python3 auto_remote_config.py \
    --vnc_password '<your_vnc_password>' \
    --zt_network_id '<your_network_id>' \
    --proxy 7890
```

Once setup completes, open `http://<your_zerotier_ip>:6080/vnc.html` in a browser (`6081`, `6082` for additional displays) or connect with AVNC to `<your_zerotier_ip>:5900`. Manage the service with `sudo systemctl status|restart|stop multivnc.service`.

> If you are configuring a **headless server or NVIDIA Jetson onboard computer with no physical monitor attached** (requiring a virtual Xorg display and GPU rendering), see my dedicated guide: [Hardware-Accelerated Screen Sharing on Headless Linux](/posts/47970-en/).
