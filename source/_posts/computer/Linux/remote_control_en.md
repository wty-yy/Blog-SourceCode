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
  - Remote Desktop
abbrlink: 9351-en
date: 2026-12-08 19:58:43
index_img:
banner_img:
---

> UPDATE: 2026.12.9. Integrated the Ubuntu X11 RustDesk Chinese-input keycode exhaustion and character-drop patch (lightweight `libxdo.so.4` wrapper library) into the default deployment workflow, and updated the one-click setup script and mobile input buffer tips accordingly.
> UPDATE: 2026.12.8. Completed the `ZeroTier + RustDesk` productivity remote desktop guide and hands-on Android troubleshooting notes, along with an optional `dotfiles` one-click `TigerVNC + noVNC` fallback guide.

# Setting Up a Stable, Free Remote Desktop on Ubuntu

When using Ubuntu daily for coding, running experiments, or remote work, you often need to connect back to your main workstation while away—whether from a Windows laptop, another Ubuntu machine, or even a phone. Commercial remote desktop tools (such as ToDesk and Sunlogin) have steadily tightened free-tier limits on frame rate, bitrate, and session duration, while traditional `TigerVNC + noVNC` struggles to stay smooth across high-resolution multi-monitor setups.

This guide documents a **completely free, open-source remote desktop setup that requires no public relay server**: **`ZeroTier` virtual LAN + `RustDesk` Direct IP access**. Tested on **Ubuntu 24.04 LTS (X11) + RTX 4080 + three 2K monitors**, both mobile and desktop clients leverage hardware video encoding (`H.265` / `AV1`) at roughly `13ms` direct latency, with one-tap multi-monitor switching, bidirectional clipboard sync, and native file transfer—making it ideal for everyday remote work.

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

The instructions below use **Ubuntu 24.04 (`x86_64`)** and **RustDesk `1.5.4`** as an example (check [RustDesk GitHub Releases](https://github.com/rustdesk/rustdesk/releases) for the latest version).

#### Step 1: Download and Install the Official `.deb` Package

Installing the local `.deb` via `sudo apt install` automatically resolves dependencies such as `libxdo3` and registers the `rustdesk.service` systemd unit:

```bash
# Download the official RustDesk package (update the version number as needed)
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-x86_64.deb

# Install and automatically resolve dependencies (such as libxdo3)
sudo apt update
sudo apt install -y ~/Downloads/rustdesk-1.5.4-x86_64.deb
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

Stop the service first (so the running daemon does not overwrite your edits), update these three entries under `[options]` with `sudo vim /root/.config/rustdesk/RustDesk2.toml`, and then restart the service:

```ini
[options]
direct-server = 'Y'
approve-mode = 'password'
verification-method = 'use-permanent-password'
```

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

#### Step 4: Install the Chinese Input Drop-Fix Patch (`libxdo.so.4` Wrapper, Required on X11)

On **Ubuntu 24.04 (X11)**, stock RustDesk reproduces the same classic X11 IME failure seen in VNC after extended remote Chinese typing (randomly dropping characters mid-sentence, or suddenly refusing to commit any new Chinese characters after typing a few dozen unique characters). Cross-checking `xmodmap` with the RustDesk source code reveals two compounding bugs:

1. **X11 unused keycode pool exhaustion (`tfc` vs. `libxdo` conflict)**: Ubuntu 24.04 X11 typically exposes only about **20 unused keycodes**. When the RustDesk server injects a **single Chinese character**, it goes through `tfc`, which consumes these empty slots one by one and never frees them until disconnect. When committing **multi-character Chinese phrases**, RustDesk calls the system `libxdo.so.3` (`xdo_enter_text_window`). Once every empty slot is occupied, stock `libxdo.so.3` cannot find a free scratch keycode, silently drops subsequent Chinese text, and can even clobber keys such as `NoSymbol Meta_L/Super_L`.
2. **Asynchronous truncation and character drops (RustDesk `#17354`)**: Stock `libxdo.so.3` resets its temporary scratch keycode back to `NoSymbol` only **3ms** after sending `KeyPress` (even before `KeyRelease`), so Chrome, VS Code, Electron, GTK, and `fcitx5` fail to read the keysym in time and randomly drop characters.

**Non-invasive fix design (why it is named `libxdo.so.4`)**:

On Linux, RustDesk's internal `libxdo-sys-stub` dynamically searches libraries in the order **`libxdo.so.4 → libxdo.so.3 → libxdo.so`**, while Ubuntu 24.04 only ships `libxdo.so.3`. That lets us compile a lightweight C wrapper library and install it to `/usr/local/lib/libxdo.so.4`—without recompiling RustDesk:

- **Zero intrusion and safe across system updates**: Only RustDesk prefers `/usr/local/lib/libxdo.so.4`; the system's `/usr/lib/x86_64-linux-gnu/libxdo.so.3` remains completely untouched, other apps are unaffected, and future `apt upgrade` runs will not overwrite it.
- **Selective interception of non-ASCII input**: Mouse events, plain ASCII text, and keyboard shortcuts pass straight through to the system `libxdo.so.3` untouched. Only Chinese / non-ASCII input (covering both `xdo_enter_text_window` and `Uxxxx` keysequence paths) is intercepted, rotating through a **4-slot ring of high-numbered scratch keycodes**. If `tfc` has exhausted all empty slots, it safely reclaims dynamic `0x0100xxxx` Unicode slots, issues `KeyPress + KeyRelease + XSync` per character followed by a **20ms** delay (configurable via the `RUSTDESK_XDO_UNICODE_DELAY_MS` environment variable, plus a **25ms** final settle delay), and clears them cleanly back to `NoSymbol` without ever touching normal modifier keys.

First, save the complete patch source below to `~/Downloads/libxdo_rustdesk_fix.c`:

{% spoiler "Full Source Code of libxdo_rustdesk_fix.c (Save to ~/Downloads/libxdo_rustdesk_fix.c)" %}
```c
/*
 * libxdo.so.4 wrapper for RustDesk on Linux X11
 *
 * Fixes two Linux X11 Chinese/Unicode input bugs in RustDesk (libxdo.so.3 + tfc):
 *   1. X11 keycode pool exhaustion: RustDesk's tfc maps single Unicode characters
 *      onto the ~20 unused X11 keycodes and never frees them until disconnect.
 *      Once all unused keycodes are occupied, stock libxdo.so.3 gets
 *      scratch_keycode == 0 and silently drops all multi-character Chinese input.
 *   2. Async truncation (RustDesk #17354): stock libxdo.so.3 clears its scratch
 *      keycode back to NoSymbol 3ms after KeyPress (before KeyRelease), causing
 *      Chrome/Electron/GTK/VSCode/fcitx5 to drop or corrupt characters.
 *
 * RustDesk's libxdo-sys-stub searches ["libxdo.so.4", "libxdo.so.3", "libxdo.so"],
 * so installing this wrapper as /usr/local/lib/libxdo.so.4 intercepts RustDesk
 * without modifying the system /usr/lib/x86_64-linux-gnu/libxdo.so.3 package.
 */

#define _GNU_SOURCE
#include <ctype.h>
#include <dlfcn.h>
#include <pthread.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

#include <X11/Xlib.h>
#include <X11/extensions/XTest.h>

#define REAL_LIBXDO_PATH "/usr/lib/x86_64-linux-gnu/libxdo.so.3"
#define XDO_SUCCESS 0
#define XDO_ERROR 1
#define CURRENTWINDOW ((Window)0)
#define SCRATCH_RING_SIZE 4
#define DEFAULT_UNICODE_DELAY_US 20000
#define FINAL_SETTLE_DELAY_US 25000
#define FALLBACK_SCRATCH_KEYCODE 248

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
    if (c == 0) {
        return 0;
    }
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
    /* Invalid byte: skip safely */
    *ptr = s + 1;
    return 0xFFFD;
}

/*
 * Find up to max_out scratch keycodes in [9..max_kc] (avoiding keycode 8 / KEY_RESERVED).
 * Priority 1: empty keycodes (all keysyms == NoSymbol), scanning high-to-low so we stay
 *             away from tfc's low-to-high allocations.
 * Priority 2: keycodes currently holding dynamic Unicode keysyms (0x0100xxxx) left behind
 *             by tfc or VNC when all empty slots have been exhausted.
 * Priority 3: FALLBACK_SCRATCH_KEYCODE (248).
 */
static int find_scratch_keycodes(Display *dpy, int *out, int max_out) {
    int min_kc = 8, max_kc = 255;
    XDisplayKeycodes(dpy, &min_kc, &max_kc);
    if (min_kc < 8) min_kc = 8;
    if (max_kc > 255) max_kc = 255;

    int count = max_kc - min_kc + 1;
    int syms_per_kc = 0;
    KeySym *syms = XGetKeyboardMapping(dpy, (KeyCode)min_kc, count, &syms_per_kc);
    if (!syms || syms_per_kc <= 0) {
        out[0] = FALLBACK_SCRATCH_KEYCODE;
        return 1;
    }

    int found = 0;
    int low_bound = (min_kc < 9) ? 9 : min_kc;

    /* Pass 1: completely unused keycodes (high to low) */
    for (int kc = max_kc; kc >= low_bound && found < max_out; kc--) {
        int base = (kc - min_kc) * syms_per_kc;
        int empty = 1;
        for (int j = 0; j < syms_per_kc; j++) {
            if (syms[base + j] != NoSymbol) {
                empty = 0;
                break;
            }
        }
        if (empty) {
            out[found++] = kc;
        }
    }

    /* Pass 2: reclaim dynamically mapped Unicode (0x0100xxxx) keycodes if needed */
    for (int kc = max_kc; kc >= low_bound && found < max_out; kc--) {
        int base = (kc - min_kc) * syms_per_kc;
        KeySym first = syms[base];
        if ((first & 0xFF000000UL) == 0x01000000UL) {
            int dup = 0;
            for (int k = 0; k < found; k++) {
                if (out[k] == kc) {
                    dup = 1;
                    break;
                }
            }
            if (!dup) {
                out[found++] = kc;
            }
        }
    }

    XFree(syms);

    if (found == 0) {
        out[0] = FALLBACK_SCRATCH_KEYCODE;
        found = 1;
    }
    return found;
}

static void clear_keycodes(Display *dpy, const int *kcs, int count) {
    KeySym zero = NoSymbol;
    for (int i = 0; i < count; i++) {
        if (kcs[i] >= 8 && kcs[i] <= 255) {
            XChangeKeyboardMapping(dpy, kcs[i], 1, &zero, 1);
        }
    }
    XSync(dpy, False);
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
static struct {
    uint32_t cp;
    int kc;
} active_down[ACTIVE_DOWN_SLOTS];

int xdo_enter_text_window(const xdo_t *xdo, Window window, const char *string, useconds_t delay) {
    ensure_loaded();
    if (!xdo || !string) {
        return XDO_ERROR;
    }
    if (*string == '\0') {
        return XDO_SUCCESS;
    }

    /* Fast path: pure ASCII or targeted non-CURRENTWINDOW -> delegate to stock libxdo */
    int has_non_ascii = 0;
    for (const unsigned char *p = (const unsigned char *)string; *p; p++) {
        if (*p >= 0x80) {
            has_non_ascii = 1;
            break;
        }
    }
    if (!has_non_ascii || window != CURRENTWINDOW || !xdo->xdpy) {
        return real_xdo_enter_text_window
                   ? real_xdo_enter_text_window(xdo, window, string, delay)
                   : XDO_ERROR;
    }

    pthread_mutex_lock(&x11_remap_lock);

    Display *dpy = xdo->xdpy;
    int ring[SCRATCH_RING_SIZE];
    int ring_len = find_scratch_keycodes(dpy, ring, SCRATCH_RING_SIZE);
    int used_count = 0;
    int ring_idx = 0;
    useconds_t uni_delay = get_unicode_delay_us();

    const unsigned char *p = (const unsigned char *)string;
    while (*p) {
        if (*p < 0x80) {
            /* Flush pending Unicode settle before ASCII run if needed */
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
            if (cp < 0x80) {
                continue;
            }
            int kc = ring[ring_idx % ring_len];
            ring_idx++;
            if (used_count < ring_len) {
                used_count++;
            }

            KeySym ks = (KeySym)(0x01000000UL | cp);
            XChangeKeyboardMapping(dpy, kc, 1, &ks, 1);
            XSync(dpy, False);

            XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
            XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
            XSync(dpy, False);

            if (uni_delay > 0) {
                usleep(uni_delay);
            }
        }
    }

    if (used_count > 0) {
        usleep(FINAL_SETTLE_DELAY_US);
        clear_keycodes(dpy, ring, used_count);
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
        int ring[SCRATCH_RING_SIZE];
        find_scratch_keycodes(dpy, ring, SCRATCH_RING_SIZE);
        int kc = ring[0];
        KeySym ks = (KeySym)(0x01000000UL | cp);
        XChangeKeyboardMapping(dpy, kc, 1, &ks, 1);
        XSync(dpy, False);
        XTestFakeKeyEvent(dpy, (unsigned int)kc, True, CurrentTime);
        XSync(dpy, False);
        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp == 0 || active_down[i].cp == cp) {
                active_down[i].cp = cp;
                active_down[i].kc = kc;
                break;
            }
        }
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
        for (int i = 0; i < ACTIVE_DOWN_SLOTS; i++) {
            if (active_down[i].cp == cp) {
                kc = active_down[i].kc;
                active_down[i].cp = 0;
                active_down[i].kc = 0;
                break;
            }
        }
        if (kc >= 8) {
            XTestFakeKeyEvent(dpy, (unsigned int)kc, False, CurrentTime);
            XSync(dpy, False);
            usleep(get_unicode_delay_us());
            clear_keycodes(dpy, &kc, 1);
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

void xdo_free(xdo_t *xdo) {
    ensure_loaded();
    if (real_xdo_free) real_xdo_free(xdo);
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

Next, install the build dependencies, compile and install `/usr/local/lib/libxdo.so.4`, refresh the dynamic linker cache, and restart the `rustdesk` service:

```bash
# 1. Install the C compiler and X11 / XTest development headers
sudo apt install -y gcc libx11-dev libxtst-dev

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

In a standalone `Xvfb + GTK 3` stress test (starting with 0 empty keycode slots and injecting 512 unique Chinese characters plus mixed text—`563` characters total), stock `libxdo.so.3` dropped characters and corrupted system key mappings (`96/100`), whereas this patch achieved **`563/563` zero-drop delivery** and restored clean empty keycode slots afterward.

> **Rollback & Major Ubuntu Upgrade Note**: To revert to stock behavior—or if a future major Ubuntu release ships an official `libxdo4` package—run `sudo rm -f /usr/local/lib/libxdo.so.4 && sudo ldconfig && sudo systemctl restart rustdesk` to remove the wrapper cleanly.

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

# After the first client connection, verify the server log shows "libxdo-sys Loaded libxdo.so.4"
grep "Loaded libxdo" ~/.local/share/logs/RustDesk/server/rustdesk_rCURRENT.log | tail -n 5
```

{% spoiler "One-Click Ubuntu Host Setup Script (Optional)" %}
If you need to provision multiple Ubuntu hosts, place `libxdo_rustdesk_fix.c` alongside the script below (or in `~/Downloads/libxdo_rustdesk_fix.c`) and run `sudo bash setup_rustdesk.sh` to install RustDesk, set the password, enable Direct IP, compile and install the `libxdo.so.4` Chinese-input patch, and configure UFW in one shot:

```bash
#!/usr/bin/env bash
set -euo pipefail

VERSION="1.5.4"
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
    DEBIAN_FRONTEND=noninteractive apt-get install -y gcc libx11-dev libxtst-dev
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

Install a matching RustDesk client version across all controlling devices (`v1.5.4` shown here):

- **Windows (`x64`)**: [rustdesk-1.5.4-x86_64.exe](https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-x86_64.exe)
- **Android (`arm64-v8a`)**: [rustdesk-1.5.4-aarch64-signed.apk](https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-aarch64-signed.apk)
- **Ubuntu (`x64`)**: reuse the same [rustdesk-1.5.4-x86_64.deb](https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-x86_64.deb) downloaded for the host

If your Android phone is already connected to Ubuntu over USB, you can sideload the APK in seconds via `adb` instead of downloading it in a mobile browser:

```bash
# Download the Android ARM64 APK and install it over ADB
wget -P ~/Downloads https://github.com/rustdesk/rustdesk/releases/download/1.5.4/rustdesk-1.5.4-aarch64-signed.apk
adb devices
adb install -r ~/Downloads/rustdesk-1.5.4-aarch64-signed.apk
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

- **Never paste long text via the mobile keyboard's clipboard panel**: Tapping an entry in your mobile IME's clipboard (or using "Paste as keystrokes") makes RustDesk emit a raw keystroke stream. On Linux X11, the underlying `libxdo` defaults to a `12ms` delay per character while holding the input thread lock, freezing mouse and keyboard input for tens of seconds on long blocks of text.
- **Proper clipboard sync order on Android 10+ / Xiaomi HyperOS**:
  1. First grant clipboard permission in Android system settings: `Settings → Apps → Manage apps → RustDesk → Permissions → Read clipboard → Always allow` (`设置 → 应用设置 → 应用管理 → RustDesk → 权限管理 → 剪贴板读取 → 始终允许`).
  2. RustDesk does not push stale clipboard contents at the moment a session connects. Follow this exact sequence: **keep the remote session open → switch to another app and copy fresh text → switch back to RustDesk → tap `...` on the toolbar → `Ctrl+V`** (if Android's focus animation occasionally blocks the first read, switch away and back once more).
- **Lag when copying large rich text locally inside Ubuntu (X11 clipboard contention)**: If the host simultaneously runs multiple `x0vncserver` instances alongside RustDesk clipboard sync, those processes compete for the X11 `CLIPBOARD` selection (producing `Failed to get clipboard formats, arboard: incorrect type received from clipboard` in logs). When copying large text exclusively between local Ubuntu windows, tap **More Settings (Icon 6)** on the mobile bottom bar and disable **Clipboard** sync to eliminate the lag immediately.
- **Most reliable way to send long text across devices (strongly recommended)**: To transfer hundreds or thousands of characters from your phone to Ubuntu, tap the **Chat icon (Icon 5)** on the bottom toolbar and send the text in the chat box. The RustDesk window on Ubuntu **receives the complete message instantaneously**, ready to copy and paste locally—bypassing Android clipboard timing restrictions and avoiding any keystroke-injection freeze.

### 4. Dropped Characters or Frozen Chinese Input After Extended Typing, or Mobile Input Buffer Lag

- **Dropped characters or Chinese input stopping after ~20 characters on Ubuntu**: Confirm that you completed [Step 4's `libxdo.so.4` wrapper patch](./#step-4-install-the-chinese-input-drop-fix-patch-libxdoso4-wrapper-required-on-x11) from the default setup above, and after connecting from a client, check `~/.local/share/logs/RustDesk/server/rustdesk_rCURRENT.log` for `libxdo-sys Loaded libxdo.so.4`. If a specific target application (such as Electron or Chrome) still drops an occasional character, slightly increase the per-character delay (default `20ms`) by setting the environment variable `RUSTDESK_XDO_UNICODE_DELAY_MS=30` in the systemd service.
- **Mobile keyboard buffer lag during long sessions**: RustDesk's Android client uses an internal hidden input field (initial `1024`-character buffer) to capture IME commits. If you type massive amounts of Chinese text **without ever dismissing the on-screen keyboard**, the mobile IME itself may begin to lag or stop committing; simply tap the **Keyboard icon (Icon 3)** on the bottom bar to hide and reopen it, instantly resetting the mobile input buffer.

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
