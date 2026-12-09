---
title: Common FFmpeg Commands
hide: true
lang: en
math: true
abbrlink: 50944-en
date: 2024-02-19 15:55:33
index_img:
banner_img:
category:
  - Linux
tags:
---

# Common FFmpeg Commands

> The commands below have been tested on Linux. References: [GitHub awesome-cheatsheets - Chinese Cheatsheet](https://github.com/skywind3000/awesome-cheatsheets/blob/master/tools/ffmpeg.sh), [JiaHe's Blog - FFMPEG CHEATSHEET (Chinese)](https://xiaojianzheng.cn/cheat-sheet/ffmpeg.html).
> You can download sample videos for testing from [Sample Videos](https://sample-videos.com/).

### Basic Options

`ffmpeg` is a command-line tool for processing videos in the `shell`. Its basic options include:

`-i <input>`: specifies `input` as the input video.

`-vcodec, -c:v libx264`: specifies `libx264` as the video encoder (used by default when the output format is `mp4` and no encoder is specified).

`-an`: disables audio (if omitted, `-c:a aac` is used as the default audio codec).

### Splitting a Video

There are two ways to split a video:

Method 1: Stream copy (fast, but not recommended—the opening frames are very likely to show corruption/artifacts because `I`-frame keyframes in `libx264` encoding may not be captured at the cut point)

```shell
ffmpeg -i <input> -ss <start time> -t <continue time> -vcodec copy -an <output>
```

Method 2: Re-encoding (slower, but accurate)

```shell
ffmpeg -i <input> -ss <start time> -t <continue time> -c:v libx264 -an <output>
```

### Concatenating Videos

Concatenate multiple videos that share the same codecs (see [How to concatenate two MP4 files using FFmpeg?](https://stackoverflow.com/questions/7333232/how-to-concatenate-two-mp4-files-using-ffmpeg)):

```shell
$ cat mylist.txt  # Create a text file listing the video paths to concatenate in order
file '/path/to/file1'
file '/path/to/file2'
file '/path/to/file3'

$ ffmpeg -f concat -i mylist.txt -c copy output.mp4  # Merge videos
```

### Changing FPS

Referring to [Changing the frame rate](https://trac.ffmpeg.org/wiki/ChangingFrameRate), change the video's `fps` to `30`:

```shell
ffmpeg -i <input> -filter:v fps=30 <output>
```

### Running FFmpeg Commands in Python

Adapted from `moviepy.tools.subprocess_call`, running `cmd` using only `subprocess`:

```python
from subprocess import DEVNULL
import subprocess as sp

def subprocess_call(cmd):
  print('Moviepy - Running:\n>>> '+ " ".join(cmd))

  popen_params = {"stdout": DEVNULL,
          "stderr": sp.PIPE,
          "stdin": DEVNULL}

  proc = sp.Popen(cmd, **popen_params)  # Create a Popen instance to execute cmd

  out, err = proc.communicate() # proc.wait()
  proc.stderr.close()

  if proc.returncode:
    print('Moviepy - Command returned an error')
    raise IOError(err.decode('utf8'))
  else:
    print('Moviepy - Command successful')

  del proc
```

Usage example—extracting a subclip over the time interval `[t1, t2]` from the video file `filename`:

```python
def ffmpeg_extract_subclip(filename, t1, t2, targetname, no_audio=True):
  """ Makes a new video file playing video file ``filename`` between
    the times ``t1`` and ``t2``. """
  name, ext = os.path.splitext(filename)

  cmd = ["ffmpeg", "-y", # cover same file
    "-ss", "%0.2f"%t1,
    "-i", filename,
    "-t", "%0.2f"%(t2-t1),
    "-c:v", "libx264", "-an" if no_audio else "", targetname]

  subprocess_call(cmd)
```
