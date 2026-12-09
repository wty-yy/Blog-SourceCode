---
title: Command Not Found After Installing a Package with pip on Linux?
hide: true
lang: en
math: true
abbrlink: 63680-en
date: 2021-09-03 15:22:49
index_img:
banner_img:
category:
 - tools
tags:
 - python
---

I ran into this issue recently on WSL. After trying several solutions online without luck, I pieced together the following workaround that fixed it:

First, check the default package installation location by running `python -m site`, as shown below:

![python -m site](https://upload.cc/i1/2021/09/03/ogYI9M.png)

Locate and navigate to the `USER_BASE` directory—for example, `/home/yy/.local` in my case.

List the files in that directory. You should see a `bin` folder—open it and check whether the executable installed by `pip` is inside.

![.local/bin](https://upload.cc/i1/2021/09/03/REVtlz.png)

The final step is to add this directory to your system `PATH`. Create a new file anywhere, say `test.sh`, and add the following snippet:
(Replace the `bin` path with your local directory if it differs; note that `$HOME` corresponds to `/home/USER_NAME`.)

```
if [ -d "$HOME/.local/bin" ] ; then
  PATH="$PATH:$HOME/.local/bin"
fi
```

Admittedly this isn't strictly standard since it omits `#!/bin/bash` on the first line, though that doesn't matter here.

Run `source test.sh` to apply the change, then try invoking your `pip`-installed command directly from the terminal.

If that works, you can avoid repeating these steps after every Linux restart by adding the same snippet to `.bashrc` or `.zshrc` in your home directory (`~`), depending on whether you use Bash or Zsh (Bash is the default).

If `~/.bashrc` doesn't exist yet, create it at that path, paste the snippet in, and save. If it already exists, simply append the snippet to the end (and do the same in `~/.zshrc` if you use Zsh). That way, it will run automatically every time you start Linux.

If it still doesn't work, feel free to leave a comment below to discuss.
