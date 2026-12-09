---
title: Hexo Fluid Math Formulas and Theme Customization
hide: true
lang: en
math: true
category:
  - Blog
tags:
  - Fluid
abbrlink: 3849-en
date: 2021-07-29 08:22:07
index_img:
banner_img:
---

# Math Formulas

## 1. Change the Markdown Renderer

Uninstall the default renderer:

`npm un hexo-renderer-marked --save`

The $\KaTeX$ renderer is recommended. $mathjax$ always escapes `\\` into `\` on line breaks and still fails to break lines even after modification, so I ultimately chose the $\KaTeX$ renderer.

If you have MathJax installed, uninstall it first: `npm un hexo-renderer-kramed --save`

Install KaTeX: `npm i hexo-renderer-markdown-it-plus --save`

For a better visual experience, it is recommended to install the official `hexo-math` plugin for Hexo, which makes the math fonts look much nicer.

Install the `hexo-math` plugin: `npm install hexo-math --save`

## 2. Configure the Settings Files

Edit the site configuration file (\_config.yml) to add the `hexo-math` plugin by appending the following to the end of the file (since the default CDN is blocked in mainland China, switch it to `fastly`):

```
math:
  engine: katex
  katex:
    css: https://fastly.jsdelivr.net/npm/katex@0.11.0/dist/katex.min.css
    js: https://fastly.jsdelivr.net/npm/katex@0.11.0/dist/katex.min.js
    config:
      # KaTeX config
      throwOnError: false
      errorColor: "#cc0000"
```

Edit the theme configuration file (\_config.fluid.yml):

```
post:
  math:
    enable: true
    specific: true
    engine: katex
```

specific: Formula conversion is enabled only when `math: true` is added to the [Front-matter](https://hexo.io/zh-cn/docs/front-matter), which improves page loading speed when a post contains no formulas.

After completing the configuration above, restart Hexo:

```shell
hexo clean && hexo s
```

**Highly Recommended**: [Complete Guide to LaTeX Math Formulas](https://www.luogu.com.cn/blog/IowaBattleship/latex-gong-shi-tai-quan)

# Code Folding

You can refer to my post on this: [Hexo Fluid Code Folding](/posts/44830-en/)

# Blog Uptime

Modify the `footer` section in `_config.fluid.yml` as follows. The first three lines are the defaults. Note that the date uses US format, so `3/19/2021` means March 19, 2021.
```_config.fluid.yml
footer:
  content: '
    <a href="https://hexo.io" target="_blank" rel="nofollow noopener"><span>Hexo</span></a>
    <i class="iconfont icon-love"></i>
    <a href="https://github.com/fluid-dev/hexo-theme-fluid" target="_blank" rel="nofollow noopener"><span>Fluid</span></a>
    <br>
    <span id="runtime_span"></span> <script type="text/javascript">function show_runtime(){window.setTimeout("show_runtime()",1000);X=new Date("3/19/2021 00:00:00");Y=new Date();T=(Y.getTime()-X.getTime());M=24*60*60*1000;a=T/M;A=Math.floor(a);b=(a-A)*24;B=Math.floor(b);c=(b-B)*60;C=Math.floor((b-B)*60);D=Math.floor((c-C)*60);runtime_span.innerHTML="小站已运行"+A+"天"+B+"小时"+C+"分"+D+"秒"}show_runtime();</script>
    `
```

# Theme Customization

This is mainly based on the article [Hexo-Fluid Theme Customization](https://blog.csdn.net/weixin_43471926/article/details/109798811).

Here is my configuration for this section in `_config.fluid.yml`:

```
# 主题字体配置
# Font
font:
  font_size: 16px
  #font_family: {"Fira Sans", "Helvetica Neue", Helvetica, Arial, sans-serif}
  font_family:
  code_font_size: 85%

# 指定自定义 .js 文件路径，支持列表；路径是相对 source 目录，如 /js/custom.js 对应存放目录 source/js/custom.js
# Specify the path of your custom js file, support list. The path is relative to the source directory, such as `/js/custom.js` corresponding to the directory `source/js/custom.js`
custom_js:
  - //fastly.jsdelivr.net/gh/bynotes/texiao/source/js/caidai.js # 动态彩带
    #- //fastly.jsdelivr.net/gh/bynotes/texiao/source/js/timeDate.js # 运行时间

# 指定自定义 .css 文件路径，用法和 custom_js 相同
# The usage is the same as custom_js
custom_css:
  - //fastly.jsdelivr.net/gh/bynotes/texiao/source/css/toubudaziji.css # 头部打字机颜色效果渐变
  # - //fastly.jsdelivr.net/gh/bynotes/texiao/source/css/shubiao.css # 鼠标指针
```

# References

1. [Official Fluid Configuration Guide](https://hexo.fluid-dev.com/docs/guide/#%E5%85%B3%E4%BA%8E%E6%8C%87%E5%8D%97)

2. [Using the KaTeX Engine with Hexo's Yelee Theme (Faster Markdown Rendering)](https://blog.csdn.net/appleyuchi/article/details/92795620)

3. [Hexo-Fluid Theme Customization](https://blog.csdn.net/weixin_43471926/article/details/109798811)
