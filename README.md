# 博客源代码

基于 **Hexo 6.3** + **Fluid 1.9.9** 的个人博客源码仓库，内置仓库自托管的平滑折叠块、Umami / Vercount 统计、全站字数汇总、中英双语切换，以及基于 GitHub Actions 的自动构建与部署。

## 1. 环境准备（Node.js / npm）

### Linux（推荐 NVM）

安装 [nvm](https://github.com/nvm-sh/nvm) 并安装 Node.js（推荐 **Node.js 20 / 22 LTS**，当前仓库也通过 `postinstall` 补丁兼容 **Node.js 24**）：

```sh
# 下载并安装 nvm
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.4/install.sh | bash

# 立即生效（无需重启终端）
\. "$HOME/.nvm/nvm.sh"

# 可选：国内加速下载 Node.js
export NVM_NODEJS_ORG_MIRROR=https://npmmirror.com/mirrors/node

# 安装并启用 Node.js（22 LTS 或 24 均可）
nvm install 22

# 检查安装结果
node -v
npm -v
```

### Windows

直接到 [Node.js 官网](https://nodejs.org/) 下载安装 LTS 版本即可。

> 说明：不再需要安装 `cnpm`。`setup.sh` 默认直接通过 `npm` 使用国内镜像源（`https://registry.npmmirror.com`）；如需全局生效，可执行 `npm config set registry https://registry.npmmirror.com`。

## 2. 一键安装依赖与环境检查

在仓库根目录执行 `setup.sh`，即可按 `package-lock.json` 复现全部依赖：

```sh
cd /path/to/blog
chmod +x setup.sh

# 按锁文件安装依赖（默认走 npmmirror，自动执行 postinstall 补丁）
./setup.sh

# 如本机尚未安装全局 hexo 命令，可一并安装 hexo-cli（NVM 下无需 sudo）
./setup.sh --with-global-cli
```

常用选项：

```sh
./setup.sh --check                                # 只读检查 Node/npm/Hexo、自托管脚本、依赖版本与补丁状态
./setup.sh --install                              # 使用 npm install 代替 npm ci
./setup.sh --registry https://registry.npmjs.org  # 临时切换为 npm 官方源（也支持 NPM_REGISTRY 环境变量）
./setup.sh --help                                 # 查看完整参数说明
```

`setup.sh` 与仓库内置机制会自动处理以下事项，**无需再手动修改 `node_modules/`**：

1. **依赖锁定与高版本 Node 兼容**：通过 `npm ci` 严格按 `package-lock.json` 安装 Hexo 6.3.0 与 Fluid 1.9.9，并自动运行 `postinstall`（`node tools/fix-markdown-it.cjs`）修复 `markdown-it` 使用弃用内置 `punycode` 的问题。
2. **仓库自托管扩展（开箱即用）**：
   - 折叠块样式与平滑展开动画：`scripts/spoiler.js`、`source/css/spoiler.css`、`source/js/spoiler.js`
   - 站点统计与页脚文章/字数汇总：`scripts/site-analytics.js`
   - 中英双语按需切换：`scripts/bilingual.js`、`source/css/bilingual.css`、`source/js/bilingual.js`
   - 本地搜索 XML CDATA 转义修复：`scripts/fix-local-search-cdata.js`

> 提示：如果拉取更新后 `package.json` 或 `package-lock.json` 有变动，先重新运行一次 `./setup.sh` 同步依赖再预览或构建。

## 3. 本地写作与预览

```sh
# 新建文章
hexo new -p "<category_path>/<slug>.md" "<文章标题>"

# 清理缓存并本地预览（未安装全局 hexo-cli 时可用 npm run clean && npm run server）
hexo clean && hexo s

# 仅本地生成静态站点到 public/（可选）
hexo g    # 或 npm run build
```

可在 `~/.zshrc`（或 `~/.bashrc`）中配置别名 `hexos`，一键清理缓存并启动本地预览：

```sh
alias hexos='hexo clean && hexo s'
```

## 4. 自动部署到 GitHub Pages（GitHub Actions）

仓库已配置 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)，**日常写作不再需要本地执行 `hexo d`**：

1. 本地写完文章后，先运行 `hexos`（或 `hexo g`）预览确认并确保 `hexo-abbrlink` 已将新文章的 `abbrlink` 写回 front-matter；
2. `git add`、`git commit` 并 `git push` 到 `Blog-SourceCode` 的 `master` 分支；
3. GitHub Actions 自动执行：按 Git 历史还原 `source/_posts` 的 `mtime`（`node tools/restore-mtime.cjs`）→ 以 `Asia/Shanghai` 时区执行 `hexo clean && hexo generate` → 以单提交（`force_orphan: true`）发布 `public/` 到 `wty-yy/wty-yy.github.io` 的 `master` 分支（也可在 GitHub Actions 页面手动触发 `workflow_dispatch`）。

### 首次配置 Deploy Key（只需一次）

1. 本地生成一对专用 SSH 密钥（不要设置 passphrase）：
   ```sh
   ssh-keygen -t ed25519 -C "github-actions-hexo-deploy" -f /tmp/hexo_deploy_key -N ""
   ```
2. 将**公钥** `/tmp/hexo_deploy_key.pub` 添加到目标站点仓库 `wty-yy/wty-yy.github.io`：
   - 打开 `Settings -> Deploy keys -> Add deploy key`
   - Title 填 `Hexo Actions Deploy Key`，粘贴公钥内容，勾选 **Allow write access** 并保存。
3. 将**私钥** `/tmp/hexo_deploy_key` 添加到本源码仓库 `wty-yy/Blog-SourceCode`：
   - 打开 `Settings -> Secrets and variables -> Actions -> New repository secret`
   - Name 填 `ACTIONS_DEPLOY_KEY`，Secret 粘贴完整私钥内容并保存。
4. 清理临时密钥文件：
   ```sh
   rm -f /tmp/hexo_deploy_key /tmp/hexo_deploy_key.pub
   ```

> 注意：启用 GitHub Actions 自动部署后，请避免再在本地运行 `hexo d`，防止与 CI 互相覆盖；本地的 `.deploy_git/` 目录也可按需删除释放磁盘空间。
