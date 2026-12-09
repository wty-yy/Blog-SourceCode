---
title: Displaying Video Files in Hexo Fluid
hide: true
lang: en
math: true
abbrlink: 23047-en
date: 2025-01-01 18:23:41
index_img:
banner_img:
category:
 - Blog
tags:
---

Following [easyliu-ly - Inserting Audio and Video in Hexo](https://easyliu-ly.github.io/2020/11/22/hexo/insert_video/), navigate to your blog's root directory and install [hexo-tag-dplayer](https://github.com/MoePlayer/hexo-tag-dplayer):
```bash
cnpm install hexo-tag-dplayer  # 如果安装了cnpm的话，用镜像源下载
npm install hexo-tag-dplayer  # 或者直接用npm安装
```
![Install hexo-tag-dplayer in the blog root directory](/figures/blog/Video/Video_cnpm_install.png)

> You must run the installation from the blog root directory because it modifies `package.json`.

Place your video file in `[blog-root]/source/videos/` (for example, I placed `AGX_rs_ros_node_python_yolov11.mp4` there; create the `videos` directory if it does not exist), and add the following snippet to your post to embed and play the video:

```markdown
{%
    dplayer
    "url=/figures/robotics/jetson_agx_orin/AGX_rs_ros_node_python_yolov11.mp4"
    "loop=yes"  //循环播放
    "theme=#FADFA3"   //主题
    "autoplay=true"  //自动播放
    "screenshot=true" //允许截屏
    "hotkey=true" //允许hotKey，比如点击空格暂停视频等操作
    "preload=auto" //预加载：auto
    "volume=0.9"  //初始音量
    "playbackSpeed=1"//播放速度1倍速，可以选择1.5,2等
    "lang=zh-cn"//语言
    "mutex=true"//播放互斥，就比如其他视频播放就会导致这个视频自动暂停
%}
```

{%
    dplayer
    "url=/figures/robotics/jetson_agx_orin/AGX_rs_ros_node_python_yolov11.mp4"
    "loop=yes"  // Loop playback
    "theme=#FADFA3"   // Theme color
    "autoplay=true"  // Autoplay
    "screenshot=true" // Allow screenshots
    "hotkey=true" // Enable hotkeys (e.g., Space to pause)
    "preload=auto" // Preload: auto
    "volume=0.9"  // Initial volume
    "playbackSpeed=1"// Playback speed (1x; can be set to 1.5, 2, etc.)
    "lang=en"// Language
    "mutex=true"// Mutual exclusion (playing another video pauses this one automatically)
%}
