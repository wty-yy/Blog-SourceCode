---
title: Hello World
hide: true
lang: en
abbrlink: 3-en
---

- March 31, 2023: Tried switching my laptop to Ubuntu 22.04 LTS.

Testing PDF embedding—looks pretty good!

{% pdf /file/Spline_Newton.pdf %}

{% spoiler "Toggle Hidden Content" %}
Hidden text, hidden text, hidden text.  
{% endspoiler %}

Supports `markdown` syntax

### Headings

### Basic Text Formatting
- Supports **bold** and *italic*

### Lists
- Item 1
- Item 2

### Images
- Markdown image syntax: `![markdown image](image URL or local path)`
- HTML image syntax:

```html
<div align='center'>
<img src="https://www.baidu.com/img/baidu_jgylogo3.gif"  />
</div>
```
Rendered result:
<div align='center'>
<img src="https://www.baidu.com/img/baidu_jgylogo3.gif"  />
</div>

### Code Blocks
- Inline code `markdown`

```cpp
#include <initializer_list>
#include <iostream>
struct A {
    A() { std::cout << "1"; }
    A(int) { std::cout << "2"; }
    A(std::initializer_list<int>) { std::cout << "3"; }
};
int main(int argc, char *argv[]) {
    A a1;
    A a2{};
    A a3{ 1 };
    A a4{ 1, 2 };
}
```

### Tables

| Text | Text |
| ---- | ---- |
| Text | Text |

### Math Formulas
- Inline math: $Y=aX^2+bX+c$
$$
Y=aX^2+bX+c
$$

### Side-by-Side Image Layouts
#### Markdown Table
Recommended—simple and easy to use:
```md
| ![img1](url1) | ![img2](url2) | ![img3](url3) | ![img4](url4) |
|-|-|-|-|
|<div align='center'>居中标题1</div>|标题2|标题3|标题4|

```

| ![img1](/figures/robotics/f28069m/1725081830775-7.png) | ![img2](/figures/robotics/f28069m/1725081830775-8.png) | ![img3](/figures/robotics/f28069m/1725081830775-8.png) | ![img4](https://www.baidu.com/img/baidu_jgylogo3.gif) |
|-|-|-|-|
|<div align='center'>Centered Caption 1</div>|Caption 2|Caption 3|Caption 4|

If you take notes in VS Code, you can use snippets to quickly insert this side-by-side image template. Here is a two-image example:

To add it, press `Ctrl+Shift+P -> Snippets: Configure User Snippets -> Enter -> markdown.json -> Enter` and paste the code below. Then follow [this CSDN guide on fixing inactive Markdown snippets in VS Code](https://blog.csdn.net/qiguanjiezl/article/details/117586545) so autocomplete triggers in Markdown files. After that, you can simply type `myfigure2` and press Enter to insert the two-image side-by-side template:
```json
"myfigure2": {
    "prefix": "myfigure2",
    "body": [
        "| ![img1]($1) | ![img2]($3) |",
        "|-|-|",
        "|<div align='center'>$2</div>|<div align='center'>$4</div>|",
    ],
}
```

#### HTML
Does not look very good when images have different heights:
<style>
    .image-container {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 10px;
        text-align: center;
    }
    .image-box img {
        max-width: 100%;
        /*height: auto;*/
        display: block;
        margin: 0 auto;
    }
    .image-caption {
        margin-top: 5px;
    }
</style>
<div class="image-container">
    <div class="image-box">
        <img src="/figures/robotics/f28069m/1725081830775-7.png" alt="Image 1">
        <div class="image-caption">Caption for Image 1</div>
    </div>
    <div class="image-box">
        <img src="/figures/robotics/f28069m/1725081830775-8.png" alt="Image 2">
        <div class="image-caption">Caption for Image 2</div>
    </div>
    <div class="image-box">
        <img src="https://www.baidu.com/img/baidu_jgylogo3.gif" alt="Image 3">
        <div class="image-caption">Caption for Image 3</div>
    </div>
</div>

{% spoiler "Toggle Code" %}
```html
<style>
    .image-container {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 10px;
        text-align: center;
    }
    .image-box img {
        max-width: 100%;
        /*height: auto;*/
        display: block;
        margin: 0 auto;
    }
    .image-caption {
        margin-top: 5px;
    }
</style>
<div class="image-container">
    <div class="image-box">
        <img src="/figures/robotics/f28069m/1725081830775-7.png" alt="Image 1">
        <div class="image-caption">Caption for Image 1</div>
    </div>
    <div class="image-box">
        <img src="/figures/robotics/f28069m/1725081830775-8.png" alt="Image 2">
        <div class="image-caption">Caption for Image 2</div>
    </div>
    <div class="image-box">
        <img src="https://www.baidu.com/img/baidu_jgylogo3.gif" alt="Image 3">
        <div class="image-caption">Caption for Image 3</div>
    </div>
</div>
```
{% endspoiler %}
