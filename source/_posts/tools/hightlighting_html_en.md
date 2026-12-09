---
title: Code Syntax Highlighting in Moodle
hide: true
lang: en
math: true
abbrlink: 11000-en
date: 2022-03-18 21:52:01
index_img:
banner_img:
category:
 - tools
tags:
---

## Problem

Pasting raw code directly into Moodle looks pretty ugly 😅, while taking and uploading code screenshots is too much of a hassle. Ideally, we want a clean way to display syntax-highlighted code.

This post explains how to achieve code syntax highlighting using the **HTML source** mode in Moodle's text editor.

## Solution

### Locate the HTML Editor Button

Open any Moodle text editor (if the toolbar is hidden when replying, click **Advanced** in the bottom-right corner), then click the "Show more buttons" toggle.

![Show more buttons toggle](https://s1.ax1x.com/2022/03/18/qkaUXR.png)

Find the `html` button at the end of the second toolbar row, switch to HTML editing mode, and delete any existing content.

![HTML mode button](https://s1.ax1x.com/2022/03/18/qkat1J.png)

### Online Code Highlighting Tools

Here are two websites that convert source code into syntax-highlighted HTML:

1. [Online Code Highlighter | Runoob Tools](https://c.runoob.com/front-end/5536/)

2. [Code Highlighter Online](https://codebeautify.org/code-highlighter)

Use either tool to convert your code into HTML, then copy and paste it back into Moodle's text editor.

For the first site, follow these steps (for example, set the language style to C++):

![Generating highlighted HTML on the first site](https://s1.ax1x.com/2022/03/18/qkwZss.png)

For the second site, follow these steps:

![Generating highlighted HTML on the second site](https://s1.ax1x.com/2022/03/18/qkwsQH.png)

### Paste the Generated HTML

After copying the generated HTML from the website, return to Moodle's text editor, **clear all existing content first**, paste the HTML code, and click the `html` button again to preview the highlighted output 😆

![Pasting HTML code into Moodle](https://s1.ax1x.com/2022/03/18/qkadn1.png)

Here is how it looks—give it a try!

![Result preview 1](https://s1.ax1x.com/2022/03/18/qkaNc9.png)

![Result preview 2](https://s1.ax1x.com/2022/03/18/qkdZE6.png)
