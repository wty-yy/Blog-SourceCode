---
title: Hexo Fluid Code Folding
hide: true
lang: en
math: true
category: Blog
tags: Fluid
abbrlink: 44830-en
date: 2021-07-29 14:30:51
index_img:
banner_img:
---

# Code Folding

I first tried several configuration approaches meant for the NexT theme, but couldn't adapt them properly (the pain of never having learned JavaScript~). Even after getting them partially working, issues kept popping up—buttons wouldn't show, the collapsible box was misplaced, and so on. In the end, I switched to a Hexo plugin instead, and it worked like a charm.

The setup is very simple.

## The hexo-sliding-spoiler Plugin

GitHub repository: [hexo-sliding-spoiler](https://github.com/fletchto99/hexo-sliding-spoiler)

### Installation

```shell
npm install hexo-sliding-spoiler --save
```

### Custom Configuration

You can customize the styling by editing `blog/node_modules/hexo-sliding-spoiler/assets/spoiler.css`.

![spoiler.css](https://img13.360buyimg.com/ddimg/jfs/t1/167255/35/24193/60202/616d6915E248e196c/7793e663b880d5cf.png)

You can change the icons under `content` to `▲` and `▼`, adjust the color in `background` above following the [16-color standard](https://www.sioe.cn/yingyong/yanse-rgb-16/), and customize the label's font size via `font-size`.

{% spoiler "Full spoiler.css Code" %}
```
.spoiler {
    margin: 5px 0;
    padding: 0 15px;
    border: 3px solid rgb(105, 105, 105);
    position: relative;
    clear: both;
    border-radius: 3px;
}

.spoiler .spoiler-title {
    background: rgb(105, 105, 105);
    opacity: 1;
    margin: 0 -15px;
    padding: 5px 15px;
    color: rgb(200, 200, 200);
    font-weight: bold;
    font-size: 14px;
    display: block;
    cursor: pointer;
}

.spoiler .spoiler-title:before {
    font-weight: bold;
}

.spoiler.collapsed .spoiler-title:before {
    content: "▲ ";
}

.spoiler.expanded .spoiler-title:before {
    content: "▼ ";
}

.spoiler .spoiler-content {
    padding-top: 0;
    padding-bottom: 0;
    margin-top: 0;
    margin-bottom: 0;
    -moz-transition-duration: 0.3s;
    -webkit-transition-duration: 0.3s;
    -o-transition-duration: 0.3s;
    transition-duration: 0.3s;
    -moz-transition-timing-function: ease-in-out;
    -webkit-transition-timing-function: ease-in-out;
    -o-transition-timing-function: ease-in-out;
    transition-timing-function: ease-in-out;
}

.spoiler.collapsed .spoiler-content {
    overflow: hidden;
    max-height: 0;
}

.spoiler.expanded .spoiler-content {
    max-height: 3000px;
    overflow: hidden;
}

.spoiler .spoiler-content p:first-child {
    margin-top: 0 !important;
}
```
{% endspoiler %}

### Usage

Add it directly in Markdown as a tag:

Reference code (note: remove the `/` character before `c++`):

```
{% spoiler "点击显/隐内容" %}

隐藏的内容

支持markdown语法，代码块，数学公式

/```c++
#include <bits/stdc++.h>
using namespace std;
int main() {
	cout << "Hello World!" << '\n';
	return 0;
}
/```

$$
e^{ix} = cosx+isinx
$$

{% endspoiler %}
```

### Demo

{% spoiler "Click to Show/Hide Content" %}

Hidden content

Supports Markdown syntax, code blocks, and math formulas

```c++
#include <bits/stdc++.h>
using namespace std;
int main() {
	cout << "Hello World!" << '\n';
	return 0;
}
```

$$
e^{ix} = cosx+isinx
$$

{% endspoiler %}

### A Better-Looking Folding Solution

Based on [Implementing Code Folding in the Fluid Theme Using a Hexo Filter](https://kiyanyang.github.io/posts/c4dd4019/#628eef888a6bd43571a6906f), spotted in the GitHub issue [Add code folding functionality to code blocks](https://github.com/fluid-dev/hexo-theme-fluid/issues/629).

![Preview](https://s1.ax1x.com/2022/11/20/zME6Og.png)

For detailed implementation notes, refer to the blog post above; below are my code and the exact file locations as well.

However, since this approach does not allow selectively folding individual code blocks, I still stick to the previous method.

#### JS File
Directory: `\blog\node_modules\_hexo-theme-fluid@1.9.0@hexo-theme-fluid\scripts\`

```JavaScript
"use strict";

// 获取唯一 ID
function getUuid() {
  return Math.random().toString(36).substring(2, 8) + Date.now().toString(36);
}

hexo.extend.filter.register(
  "after_post_render",
  (data) => {
    const { line_number, lib } = hexo.theme.config.code.highlight;

    let reg;
    if (lib === "highlightjs") {
      if (line_number) {
        reg = /(<figure class="highlight.+?>)(.+?hljs (.*?)".+?)(<\/figure>)/gims;
      } else {
        reg = /(<div class="code-wrapper.+?>)(.+?hljs (.*?)".+?)(<\/div>)/gims;
      }
    } else if (lib === "prismjs") {
      reg = /(<div class="code-wrapper.+?>)(.+?data-language="(.*?)".+?)(<\/div>)/gims;
    }

    data.content = data.content.replace(reg, (match, begin, inner, lang, end, offset, string) => {
      const collapseId = `collapse-${getUuid()}`;
      //                             ↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓ 设置折叠按钮图标，此处使用 GitHub 图标
      const collapseBtn = `<i class="iconfont icon-github-fill" type="button" data-toggle="collapse" data-target="#${collapseId}"></i>`;
      // const collapseDiv = `<div class="collapse show" id="${collapseId}">${inner}</div>`; // 默认不折叠
      const collapseDiv = `<div class="collapse show" id="${collapseId}">${inner}</div>`; // 默认折叠
      const langSpan = `<span>${lang}</span>`;
      return begin + collapseBtn + langSpan + collapseDiv + end;
    });
    return data;
  },
  10000 // 应该在完成其他渲染后执行，因此将优先级设大一点
);
```

#### Stylus File

Directory: `\blog\source\css\`

```Stylus
.markdown-body .highlight table,
.markdown-body .code-wrapper pre {
  border-radius: 0 0 0.5rem 0.5rem;
}

.markdown-body .highlight,
.markdown-body .code-wrapper {
  background-color: #e6ebf1;
  border-radius: 0.625rem;

  // 折叠图标
  > i {
    color: #777777;
    margin-left: 10px;
    line-height: 2rem;
    transform: none;
    transition: color 0.2s ease-in-out, transform 0.2s ease-in-out;

    &.collapsed {
      transform: rotate(-90deg);
    }
  }

  // 代码语言
  > span {
    color: #777777;
    margin-left: 10px;
    font-weight: bold;
  }
}

[data-user-color-scheme='dark'] {
  .markdown-body .highlight,
  .markdown-body .code-wrapper {
    background-color: #696969;
    transition: background-color 0.2s ease-in-out;

    > i {
      color: #c4c6c9;
    }

    > span {
      color: #c4c6c9;
      transition: color 0.2s ease-in-out;
    }
  }
}
```

Then add it under the `custom_css` section in `_config.fluid.yml` (be sure NOT to include the `.styl` extension!):

```_config.fluid.yml
custom_css:
  - /css/fold_code
```

Then simply write code blocks normally in Markdown to see the result. Hopefully, per-block control over whether a block is collapsed by default will be supported in the future.

# References

1. [Hexo -16- Folding Blog Content](https://www.zywvvd.com/2020/12/26/hexo/16_fold-content/fold-content/)
