---
name: write-post
description: >-
  Author, organize images for, format, and verify Hexo Fluid blog posts in the
  `/home/yy/Documents/blog` repository. Use when the user asks to create a new
  blog post, update an existing article, organize post screenshots under
  `source/figures/`, or format Markdown to match the blog's writing conventions.
---

# Write Hexo Fluid Blog Post

Workflow and style conventions for authoring and updating posts in `/home/yy/Documents/blog` (Hexo 6.3 + `hexo-theme-fluid` + `hexo-sliding-spoiler` with repo-owned spoiler UI).

## 1. Environment & Scaffolding

1. Load Node and Hexo via NVM before running any `hexo` command:
   ```bash
   export NVM_DIR="$HOME/.nvm"
   [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
   cd /home/yy/Documents/blog
   ```
2. Create new posts using `hexo new -p`:
   ```bash
   hexo new -p "<category_path>/<slug>.md" "<文章标题>"
   # 示例：hexo new -p "computer/Linux/remote_control.md" "Ubuntu下搭建稳定免费的远程投屏"
   ```
3. Fill `category:` and `tags:` consistently with sibling posts in the same directory (for example `computer/Linux/` uses `category: - Linux`). Leave `abbrlink` to be auto-generated on `hexo g`.

## 2. Writing Style & Formatting

- **Tone**: Match `source/_posts/computer/Linux/My_Ubuntu.md` — concise, direct, practical engineering notes with runnable commands, inline shell comments, and real troubleshooting details.
- **No manual TOC / quick-jump list**: Never add `一键跳转` or manual anchor tables of contents at the top of a post; Fluid renders a sidebar TOC automatically.
- **No trailing Chinese period (`。`)**: Omit `。` at the end of paragraphs, blockquotes, and list items. Keep internal `。` separating multiple sentences within a paragraph, and never modify text inside fenced code blocks.
- **No hard prose wrapping**: Keep each paragraph or list item on one continuous line; wrap paths, commands, filenames, and identifiers in backticks.
- **Long code blocks (`>= 30` lines)**: Any fenced code block with 30 or more lines MUST be placed inside a `{% spoiler "简洁标题" %} ... {% endspoiler %}` block; show only concise key config/commands in the unfolded body. Do not prefix spoiler titles with `展开` or `点击展开：` (the site's custom `source/css/spoiler.css` renders a rotating SVG chevron automatically).
- **Privacy & redaction**: Never publish personal passwords, `sudo` passwords, API tokens, private IDs, or screenshots showing personal chat lists/contacts. Replace credentials with placeholders like `<your_password>` or `<your_network_id>`.

## 3. Figures & Image Sizing

- **Directory convention**: Place ALL post images and videos under `/home/yy/Documents/blog/source/figures/<post_rel_dir>/<post_slug>/` matching the exact relative path of `source/_posts/<post_rel_dir>/<post_slug>.md` (for example `computer/Linux/remote_control.md` -> `source/figures/computer/Linux/remote_control/`, `robotics/real/go2/go2_upper_shell.md` -> `source/figures/robotics/real/go2/go2_upper_shell/`), rename them descriptively (English lowercase with underscores), compress static images with local `tinyimg.py` (delete `*_origin.*` and `chmod 644`), and reference them via `/figures/<post_rel_dir>/<post_slug>/<filename>`.
- **Audit screenshots first**: Inspect every user-provided image with `read_file` before importing; exclude accidental/unrelated captures or images exposing private info, and notify the user clearly.
- **Prevent oversized images**: Never let a single vertical/mobile/dialog screenshot fill the whole desktop viewport. For compact dialogs or tall mobile captures, constrain width using an explicit `<p>` wrapper so Fluid's `.markdown-body > p > img` selector preserves centering, `<figcaption>` captions, and Fancybox click-to-zoom:
  ```html
  <p><img src="/figures/<section>/<post_slug>/<file>.png" alt="图片说明" style="max-width: 360px; width: 100%;" /></p>
  ```
- **Side-by-side pairs & generated diagrams**: Use a 2-column Markdown table for related screenshot pairs. If generating annotated screenshots or architecture diagrams (via Pillow or headless Chrome), inspect every generated image with `read_file` to verify zero missing glyphs, clipping, or misalignment.

## 4. Bilingual Posts (Optional)

- **Sibling file convention**: To add an English version of an existing post `foo.md` without cluttering the Chinese feed, create `foo_en.md` in the **same directory** with:
  ```yaml
  hide: true
  lang: en
  abbrlink: <zh_abbrlink>-en
  ```
- **Automatic pairing & UI**: `scripts/bilingual.js` automatically pairs `foo.md` ↔ `foo_en.md` (or via explicit `bilingual_pair`), injects `hreflang` links, shows the top navbar language toggle ONLY on bilingual posts + Home/list pages, switches languages smoothly in place while preserving scroll position, and translates navbar menus/cards when switched to `EN`. Posts without `_en.md` require zero edits.
- **Shared assets & canonical taxonomy**: Reuse the exact `/figures/...` paths (or `_en` diagram variants when localized) and keep YAML `category:` / `tags:` identical to the Chinese post so all `/categories/` and `/tags/` links resolve without 404s (client-side `TAG_EN_MAP` / `CATEGORY_EN_MAP` in `source/js/bilingual.js` and `scripts/bilingual.js` translate Chinese names automatically; add new Chinese tags there when introduced).

## 5. Build & Verification Checklist

1. **Protect existing preview server**: Check whether a user `hexo s` process is already running on port `4000`; never kill it. If an isolated HTTP check is needed, serve `public/` on a temporary non-4000 port and stop it afterward.
2. Run `hexo g` (never modify `node_modules/`).
3. Verify the rendered post (`public/posts/<abbrlink>/index.html`):
   - `abbrlink` is present in frontmatter and `public/posts/<abbrlink>/index.html` exists;
   - Every code block with `>= 30` lines is inside `{% spoiler %}`, and all `{% spoiler %}` tags and code fences are balanced;
   - Zero trailing `。` at the end of prose lines outside fenced code blocks;
   - No `一键跳转` block added;
   - Every `/figures/...` image exists in both `source/` and `public/`, and every internal `./#` anchor or `/posts/<id>/` link matches an actual rendered HTML `id`;
   - Zero leaked credentials or sensitive strings;
   - `git diff --check` passes cleanly.
4. **Auto-deploy & commit hygiene**: Pushing to `origin/master` automatically triggers `.github/workflows/deploy.yml` (which runs `node tools/restore-mtime.cjs`, `hexo clean && hexo generate`, and deploys to `wty-yy/wty-yy.github.io`—no manual `hexo d` needed). For bulk housekeeping commits that should not bump post `updated` dates or alter homepage order, include `[skip-mtime]` in the commit subject. Never run `git commit` or `git push` unless the user explicitly asks.
