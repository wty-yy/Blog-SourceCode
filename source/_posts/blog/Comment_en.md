---
title: Adding a Comment System to Hexo Fluid
hide: true
lang: en
math: false
category: Blog
tags: Fluid
abbrlink: 60487-en
date: 2021-07-29 18:17:20
index_img:
banner_img:
---

> 20260321: Since LeanCloud is scheduled to shut down on 2027-01-12 and no longer supports this service, I have switched to giscus, which also makes it easy to track comment updates.

{% spoiler "Legacy: Creating an App on LeanCloud" %}

**Creating an App on LeanCloud**

1. Register an account on the [LeanCloud](https://console.leancloud.cn/) website.
2. Click "Create App" on the home page and give the app any name you like.
3. Open the app, expand "Settings" in the left sidebar, and click "App Keys" to view the `AppID` and `AppKey` needed for configuring Valine.
4. Still under "Settings" on the left, click "Security Center", find "Web Security Domains", and add your blog domains—for example, `https://wty-yy.github.io`, `https://www.wty-yy.xyz/`, etc.

**Configuring the Config File**

The latest version of Fluid already comes with built-in Valine configuration, so only minor edits are required.

Open `_config.fluid.yml` and locate `comments:`.

Update it accordingly:

![\_config.flud.yml](https://s1.ax1x.com/2022/03/29/q6s3eU.png)

Scroll down to find `valine:`.

Replace `appId` and `appKey` below it with the corresponding values generated on LeanCloud:

![valine](https://s1.ax1x.com/2022/03/29/q6saS1.png)

Restart Hexo with `hexo clean && hexo s`, and you should see the comment box!

**Deleting Unwanted Comments**

You can delete them directly in LeanCloud under Data Storage -> Structured Data -> `Comment` table.

**Acknowledgments**

Thanks to the Fluid authors—here I was foolishly trying to add the configuration manually for ages~

{% endspoiler %}

# Setting Up Comments with giscus

Although giscus requires visitors to sign in with a GitHub account before commenting, it takes advantage of GitHub's free storage. For blogs deployed on GitHub, you can use your current repository directly to store comments.

How giscus works:

- Each blog post maps to a Discussion in your GitHub repository.
- Posting a comment in the comment section creates a comment in the corresponding GitHub Discussion.

Compared with Valine, the biggest advantage of giscus is that you no longer need to maintain a backend storage service like LeanCloud, nor do you need to worry about storage limits.

# Enabling GitHub Discussions

First, go to your blog repository—for example, mine is [wty-yy/wty-yy.github.io](https://github.com/wty-yy/wty-yy.github.io).

Open the repository, go to `Settings -> General`, find `Features`, and check `Discussions`.

This enables the Discussions feature on your repository so giscus can work properly.

| Open Settings | Enable Discussions |
| - | - |
| ![Settings](/figures/blog/Comment/github_open_discussions_resized.jpg) | ![Discussions](/figures/blog/Comment/github_open_discussions2_resized.jpg) |

# Installing the giscus GitHub App

Go to the [giscus GitHub App](https://github.com/apps/giscus) page and click `Install`.

Next, select your GitHub account. When installing, it is recommended to choose `Only select repositories` and check only your blog repository—for example, `wty-yy.github.io` in my case.

| Open giscus GitHub App Install | Select Repository |
| - | - |
| ![Install](/figures/blog/Comment/install_giscus_resized.jpg) | ![Configure](/figures/blog/Comment/install_giscus2_resized.jpg) |

Once installed, giscus will have permission to read and create Discussions in that repository.

# Generating the giscus Configuration

Visit the [giscus website](https://giscus.app/zh-CN) and follow the on-page instructions to configure it step by step:

1. Select your repository, e.g., `wty-yy/wty-yy.github.io`.
2. Choose a Discussion category; `Announcements` is recommended.
3. For Page ↔️ Discussions Mapping, select `Discussion title contains page pathname`.
4. Set Language to `zh-CN`.

Here is the configuration I actually used:

![Configure giscus](/figures/blog/Comment/setup_giscus_resized.jpg)

A `<script>` snippet will be generated automatically at the bottom of the page. The most important fields in it are:

- `data-repo`
- `data-repo-id`
- `data-category-id`

You will fill these values into the Fluid theme configuration file next.

# Configuring the Fluid Theme

Open `_config.fluid.yml` and locate:

```yml
post:
  comments:
    enable: true
    type: giscus
```

If it was previously set to `valine`, simply change `type` to `giscus`.

Then, in the comment plugin configuration section below, add:

```yml
giscus:
  repo: 这里填giscus自动生成的data-repo
  repo-id: 这里填giscus自动生成的data-repo-id
  category: Announcements
  category-id: 这里填giscus自动生成的category-id
  mapping: pathname
  strict: 0
  reactions-enabled: 1
  emit-metadata: 0
  input-position: top
  lang: zh-CN
  loading: lazy
  theme-light: light
  theme-dark: dark
```

Do not make up `repo-id` and `category-id` manually—just copy the values generated on the giscus website.

Restart Hexo:

```bash
hexo clean && hexo s
```

Or:

```bash
npm run build
npm run server
```

Reopen an article page, and you should see the comment section.

# Notes on giscus

1. Visitors must sign in with a GitHub account before posting a comment with giscus.
2. Comments are stored in GitHub Discussions, so you can view comment updates directly on the GitHub web interface.
3. Markdown syntax, image embeds, and emojis are supported.
4. Display styling and sorting (oldest/newest) in the comment section are largely controlled by giscus and GitHub Discussions.

If the comment section does not show up on the page, check the following first:

1. Whether `Discussions` is enabled on the repository.
2. Whether the `giscus` GitHub App is installed on the target repository.
3. Whether `repo-id` and `category-id` in `_config.fluid.yml` are filled in correctly.
4. Whether comments are disabled for the current post—for example, `comments: false` in the post's front-matter.

# Acknowledgments

Thanks to the Fluid theme and giscus for providing out-of-the-box support—building a comment system from scratch would have been way too much trouble~
