#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Hexo + Fluid 博客依赖一键安装与环境检查脚本
# - 自动加载 NVM（若存在），检查 Node.js / npm 兼容性
# - 直接使用 npm + 国内镜像源（默认 npmmirror），彻底移除 cnpm 依赖
# - 优先使用 npm ci 严格按 package-lock.json 复现依赖并自动执行 postinstall
# - 校验仓库自托管的折叠块/统计/补丁脚本，不再修改 node_modules/
# ==============================================================================

# 解析脚本所在真实目录，保证在任意工作目录调用均生效
SCRIPT_PATH="${BASH_SOURCE[0]}"
while [[ -L "$SCRIPT_PATH" ]]; do
  LINK_DIR="$(cd -- "$(dirname -- "$SCRIPT_PATH")" && pwd -P)"
  SCRIPT_PATH="$(readlink "$SCRIPT_PATH")"
  [[ "$SCRIPT_PATH" != /* ]] && SCRIPT_PATH="$LINK_DIR/$SCRIPT_PATH"
done
SCRIPT_DIR="$(cd -- "$(dirname -- "$SCRIPT_PATH")" && pwd -P)"

DEFAULT_REGISTRY="https://registry.npmmirror.com"
NPM_REGISTRY="${NPM_REGISTRY:-$DEFAULT_REGISTRY}"

MODE="setup"          # setup | check
FORCE_INSTALL=0       # 1: 强制使用 npm install 代替 npm ci
WITH_GLOBAL_CLI=0     # 1: 若缺失则安装全局 hexo-cli
NVM_LOADED=0
NVM_SCRIPT_PATH=""
CHECK_ERRORS=0

# 仅在终端输出时启用 ANSI 颜色
if [[ -t 1 && -z "${NO_COLOR:-}" ]]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_GREEN=$'\033[0;32m'
  C_YELLOW=$'\033[0;33m'
  C_RED=$'\033[0;31m'
  C_CYAN=$'\033[0;36m'
else
  C_RESET=''
  C_BOLD=''
  C_GREEN=''
  C_YELLOW=''
  C_RED=''
  C_CYAN=''
fi

log_step() { printf '\n%s==> %s%s\n' "${C_BOLD}${C_CYAN}" "$*" "${C_RESET}"; }
log_ok()   { printf '%s[OK]%s   %s\n' "${C_GREEN}" "${C_RESET}" "$*"; }
log_info() { printf '%s[INFO]%s %s\n' "${C_CYAN}" "${C_RESET}" "$*"; }
log_warn() { printf '%s[WARN]%s %s\n' "${C_YELLOW}" "${C_RESET}" "$*"; }
log_err()  { printf '%s[ERR]%s  %s\n' "${C_RED}" "${C_RESET}" "$*" >&2; }

record_error() {
  log_err "$*"
  CHECK_ERRORS=$((CHECK_ERRORS + 1))
}

show_help() {
  cat <<EOF
用法:
  ./setup.sh [选项]

说明:
  一键安装或只读检查 Hexo + Fluid 博客依赖环境。
  - 默认使用 npm 国内镜像源 (${DEFAULT_REGISTRY})，无需安装 cnpm。
  - 当存在 package-lock.json 时默认使用 \`npm ci\` 严格按锁文件安装（锁定 Hexo 6.x
    与 Fluid 1.9.x 版本，并自动触发 postinstall 执行 tools/fix-markdown-it.cjs）。
  - 折叠块样式与平滑动画已改为仓库自托管文件（scripts/spoiler.js、
    source/css/spoiler.css、source/js/spoiler.js），开箱即用，不再修改 node_modules/。

选项:
  -h, --help             显示本帮助信息并退出
  --check                只读检查模式：检查 Node/npm/hexo、仓库自托管折叠块与统计脚本、
                         已安装的 hexo / hexo-theme-fluid 版本及 markdown-it 补丁状态，
                         不修改任何文件或依赖
  --install              使用 \`npm install\` 代替 \`npm ci\`（缺少 package-lock.json 时
                         也会自动回退为 \`npm install\`）
  --with-global-cli      若 PATH 中未找到全局 \`hexo\` 命令，则自动安装 \`hexo-cli\`
                         （NVM 环境下免 root；系统只读目录会给出提示而不调用 sudo）
  --registry <url>       指定 npm 镜像源地址（等价于设置环境变量 NPM_REGISTRY）

环境变量:
  NPM_REGISTRY           npm 镜像源地址（默认: ${DEFAULT_REGISTRY}）
  NVM_DIR                NVM 安装目录（默认: \$HOME/.nvm）
  NO_COLOR               设为非空值以关闭彩色输出

示例:
  ./setup.sh                                        # 按锁文件安装全部依赖
  ./setup.sh --check                                # 只读检查当前环境与仓库完整性
  ./setup.sh --with-global-cli                      # 安装依赖并确保全局 hexo-cli 可用
  ./setup.sh --install                              # 使用 npm install 安装依赖
  ./setup.sh --registry https://registry.npmjs.org  # 临时切换至 npm 官方源
EOF
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      -h|--help)
        show_help
        exit 0
        ;;
      --check)
        MODE="check"
        shift
        ;;
      --install)
        FORCE_INSTALL=1
        shift
        ;;
      --with-global-cli)
        WITH_GLOBAL_CLI=1
        shift
        ;;
      --registry)
        if [[ $# -lt 2 || -z "${2:-}" || "${2:-}" == -* ]]; then
          log_err "--registry 需要提供一个有效的 URL 参数。"
          log_info "运行 ./setup.sh --help 查看用法。"
          exit 1
        fi
        NPM_REGISTRY="$2"
        shift 2
        ;;
      --registry=*)
        local reg_val="${1#*=}"
        if [[ -z "$reg_val" ]]; then
          log_err "--registry= 后的 URL 不能为空。"
          exit 1
        fi
        NPM_REGISTRY="$reg_val"
        shift
        ;;
      *)
        log_err "未知参数: $1"
        log_info "运行 ./setup.sh --help 查看用法。"
        exit 1
        ;;
    esac
  done
}

load_nvm() {
  local candidate=""
  if [[ -n "${NVM_DIR:-}" && -s "${NVM_DIR}/nvm.sh" ]]; then
    candidate="${NVM_DIR}"
  elif [[ -n "${HOME:-}" && -s "${HOME}/.nvm/nvm.sh" ]]; then
    candidate="${HOME}/.nvm"
  fi

  if [[ -z "$candidate" ]]; then
    return 0
  fi

  export NVM_DIR="$candidate"
  local current_node=""
  current_node="$(command -v node 2>/dev/null || true)"

  # nvm.sh 内部并非严格模式安全，加载期间临时关闭 set -eu
  local rc=0
  set +eu
  if [[ -n "$current_node" && "$current_node" == "$candidate/"* ]]; then
    # 尊重调用者已经通过 nvm 选定的 Node 版本
    # shellcheck source=/dev/null
    . "$candidate/nvm.sh" --no-use
    rc=$?
  else
    # 自动激活 NVM 默认 Node 版本
    # shellcheck source=/dev/null
    . "$candidate/nvm.sh"
    rc=$?
  fi
  set -eu

  if [[ $rc -eq 0 ]]; then
    NVM_LOADED=1
    NVM_SCRIPT_PATH="$candidate/nvm.sh"
  fi
}

check_node_npm() {
  log_step "1. 检查 Node.js / npm 运行环境"

  if [[ $NVM_LOADED -eq 1 ]]; then
    log_info "已自动加载 NVM: ${NVM_SCRIPT_PATH}"
  else
    log_info "未检测到 NVM，将直接使用系统 PATH 中的 Node.js / npm。"
  fi

  local has_runtime=1
  if ! command -v node >/dev/null 2>&1; then
    record_error "未找到 node 命令。请先安装 Node.js（推荐 Node.js 20 LTS 或 22 LTS）。"
    log_info "推荐使用 NVM 安装示例:"
    log_info "  curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.4/install.sh | bash"
    log_info "  source \"\$HOME/.nvm/nvm.sh\" && nvm install 22"
    has_runtime=0
  fi

  if ! command -v npm >/dev/null 2>&1; then
    record_error "未找到 npm 命令。请确认 Node.js 安装完整。"
    has_runtime=0
  fi

  if [[ $has_runtime -eq 0 ]]; then
    return 1
  fi

  local node_bin npm_bin node_ver npm_ver node_major
  node_bin="$(command -v node)"
  npm_bin="$(command -v npm)"
  node_ver="$(node -v)"
  npm_ver="$(npm -v)"
  node_major="${node_ver#v}"
  node_major="${node_major%%.*}"

  log_ok "Node.js: ${node_ver} (${node_bin})"
  log_ok "npm: v${npm_ver} (${npm_bin})"

  if [[ "$node_major" =~ ^[0-9]+$ ]]; then
    if (( node_major < 16 )); then
      log_warn "当前 Node.js ${node_ver} 过旧：Hexo 6.3.0 最低要求 >= 12.13.0，但 tools/fix-markdown-it.cjs 需要 Node.js >= 16，强烈建议升级到 Node.js 20 LTS 或 22 LTS。"
    elif (( node_major < 18 )); then
      log_warn "当前 Node.js ${node_ver} 已停止官方维护，建议升级至 Node.js 20 LTS 或 22 LTS。"
    elif (( node_major >= 22 )); then
      log_info "Node.js 兼容性: 推荐 20/22 LTS；当前 ${node_ver} 已通过 postinstall (tools/fix-markdown-it.cjs + punycode) 兼容 markdown-it。"
    else
      log_info "Node.js 兼容性: 满足 Hexo 6.3.0 与 Fluid 1.9.x 要求（推荐 20/22 LTS）。"
    fi
  fi

  return 0
}

check_or_install_hexo_cli() {
  log_step "2. 检查 Hexo CLI"

  local global_hexo=""
  global_hexo="$(command -v hexo 2>/dev/null || true)"

  if [[ -n "$global_hexo" ]]; then
    local hexo_v_out="" hexo_cli_ver=""
    hexo_v_out="$(cd /tmp && "$global_hexo" -v 2>/dev/null || true)"
    hexo_cli_ver="$(awk '/^hexo-cli:/{print $2; exit}' <<<"$hexo_v_out")"
    if [[ -n "$hexo_cli_ver" ]]; then
      log_ok "全局 hexo-cli: ${hexo_cli_ver} (${global_hexo})"
    else
      log_ok "全局 hexo 命令可用: ${global_hexo}"
    fi
  else
    if [[ "$MODE" == "setup" && $WITH_GLOBAL_CLI -eq 1 ]]; then
      local npm_prefix=""
      npm_prefix="$(npm prefix -g 2>/dev/null || true)"
      if [[ -n "$npm_prefix" && ( -w "$npm_prefix" || -w "$npm_prefix/lib" ) ]]; then
        log_info "未检测到全局 hexo-cli，正在安装到 ${npm_prefix}（镜像源: ${NPM_REGISTRY}，无需 root）..."
        npm install -g hexo-cli --registry="$NPM_REGISTRY" --no-audit --no-fund
        global_hexo="$(command -v hexo 2>/dev/null || true)"
        if [[ -n "$global_hexo" ]]; then
          log_ok "全局 hexo-cli 安装成功: ${global_hexo}"
        else
          log_warn "hexo-cli 已安装，但当前 PATH 仍未找到 hexo；请检查 ${npm_prefix}/bin 是否在 PATH 中。"
        fi
      else
        log_warn "npm 全局目录 (${npm_prefix:-未知}) 无写入权限，已跳过自动安装全局 hexo-cli（不自动使用 sudo）。"
        log_info "建议使用 NVM 管理 Node.js（免 root），或手动执行: sudo npm install -g hexo-cli --registry=${NPM_REGISTRY}"
        log_info "不安装全局 CLI 也可直接使用项目内命令: npx hexo / npm run server / npm run build"
      fi
    else
      log_warn "未在 PATH 中检测到全局 hexo 命令 (hexo-cli)。"
      log_info "如需全局 hexo 命令，可运行: ./setup.sh --with-global-cli"
      log_info "或直接使用项目本地命令: npx hexo / npm run server / npm run build"
    fi
  fi

  if [[ -x "$SCRIPT_DIR/node_modules/.bin/hexo" ]]; then
    log_ok "项目本地 hexo 可执行文件就绪: node_modules/.bin/hexo"
  elif [[ "$MODE" == "check" ]]; then
    log_warn "尚未检测到项目本地 node_modules/.bin/hexo（请运行 ./setup.sh 安装依赖）。"
  fi
}

install_dependencies() {
  log_step "3. 安装项目 npm 依赖"
  log_info "项目目录: ${SCRIPT_DIR}"
  log_info "npm 镜像源: ${NPM_REGISTRY}"

  if [[ ! -f "$SCRIPT_DIR/package.json" ]]; then
    log_err "在 ${SCRIPT_DIR} 中未找到 package.json，请确认脚本位于博客仓库根目录。"
    exit 1
  fi

  (
    cd "$SCRIPT_DIR"
    if [[ $FORCE_INSTALL -eq 0 && -f "$SCRIPT_DIR/package-lock.json" ]]; then
      log_info "检测到 package-lock.json，执行 \`npm ci\` 严格按锁文件安装依赖（锁定 Hexo/Fluid 版本，并自动运行 postinstall）..."
      npm ci --registry="$NPM_REGISTRY" --no-audit --no-fund
    else
      if [[ $FORCE_INSTALL -eq 1 ]]; then
        log_info "已指定 --install，执行 \`npm install\` 安装依赖（自动运行 postinstall）..."
      else
        log_warn "未找到 package-lock.json，自动回退为 \`npm install\`（自动运行 postinstall）..."
      fi
      npm install --registry="$NPM_REGISTRY" --no-audit --no-fund
    fi
  )

  log_ok "项目依赖安装及 postinstall 钩子执行完成。"
}

verify_repo_files() {
  local step_num="$1"
  log_step "${step_num}. 检查仓库自托管脚本、折叠块资源与配置"

  local required_files=(
    "package.json:项目依赖与 postinstall 配置"
    "scripts/spoiler.js:折叠块零侵入接管脚本（禁用插件内置资源并清理遗留标签）"
    "source/css/spoiler.css:新版折叠块样式（支持明/暗色主题与平滑展开）"
    "source/js/spoiler.js:新版折叠块平滑动画交互脚本"
    "scripts/site-analytics.js:站点统计与页脚字数汇总脚本（Umami / Vercount）"
    "tools/fix-markdown-it.cjs:postinstall 补丁（修复 markdown-it 内置 punycode 弃用）"
  )

  local entry rel_path desc
  for entry in "${required_files[@]}"; do
    rel_path="${entry%%:*}"
    desc="${entry#*:}"
    if [[ -f "$SCRIPT_DIR/$rel_path" ]]; then
      log_ok "${rel_path} — ${desc}"
    else
      record_error "缺少必需文件: ${rel_path} (${desc})"
    fi
  done

  if [[ -f "$SCRIPT_DIR/scripts/fix-local-search-cdata.js" ]]; then
    log_ok "scripts/fix-local-search-cdata.js — 本地搜索 XML CDATA 安全转义脚本"
  fi

  if [[ -f "$SCRIPT_DIR/package-lock.json" ]]; then
    log_ok "package-lock.json — 锁文件存在（默认通过 npm ci 复现精确版本）"
  else
    log_warn "未找到 package-lock.json，安装时将回退为 npm install。"
  fi

  if [[ -f "$SCRIPT_DIR/_config.fluid.yml" ]]; then
    local has_css=0 has_js=0
    if grep -Eq '^[[:space:]]*-[[:space:]]+/css/spoiler\.css([[:space:]]|#|$)' "$SCRIPT_DIR/_config.fluid.yml"; then
      has_css=1
    fi
    if grep -Eq '^[[:space:]]*-[[:space:]]+/js/spoiler\.js([[:space:]]|#|$)' "$SCRIPT_DIR/_config.fluid.yml"; then
      has_js=1
    fi
    if [[ $has_css -eq 1 && $has_js -eq 1 ]]; then
      log_ok "_config.fluid.yml 已正确挂载 /css/spoiler.css 与 /js/spoiler.js"
    else
      log_warn "_config.fluid.yml 中未同时检测到 custom_css (/css/spoiler.css) 与 custom_js (/js/spoiler.js) 配置。"
    fi
  else
    record_error "缺少 Fluid 主题配置文件: _config.fluid.yml"
  fi

  if [[ -f "$SCRIPT_DIR/package.json" ]]; then
    if grep -q '"postinstall"[[:space:]]*:[[:space:]]*"node tools/fix-markdown-it.cjs"' "$SCRIPT_DIR/package.json"; then
      log_ok "package.json 已配置 postinstall 自动执行 tools/fix-markdown-it.cjs"
    else
      log_warn "package.json 中未检测到预期的 postinstall (node tools/fix-markdown-it.cjs) 配置。"
    fi
  fi

  log_info "说明: 新版动画折叠块 UI 完全由仓库自有文件驱动，开箱即用，已移除旧版复制 CSS 到 node_modules/ 的脆弱补丁。"
}

verify_installed_deps() {
  local step_num="$1"
  log_step "${step_num}. 检查已安装依赖版本与 postinstall 补丁状态"

  if ! command -v node >/dev/null 2>&1; then
    log_warn "跳过 node_modules 检查（未检测到 node）。"
    return 1
  fi

  if [[ ! -d "$SCRIPT_DIR/node_modules" ]]; then
    record_error "未找到 node_modules/ 目录，请运行 ./setup.sh 安装依赖。"
    return 1
  fi

  local probe_out=""
  probe_out="$(node -e '
const fs = require("fs");
const path = require("path");
const { createRequire } = require("module");

const rootDir = process.argv[1];
function readPkgVersion(pkg) {
  try {
    const p = path.join(rootDir, "node_modules", pkg, "package.json");
    return JSON.parse(fs.readFileSync(p, "utf8")).version || "UNKNOWN";
  } catch (_) {
    return "MISSING";
  }
}

let expectedHexo = "";
try {
  const rootPkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
  expectedHexo = (rootPkg.hexo && rootPkg.hexo.version) || "";
} catch (_) {}

let mdPatch = "missing";
try {
  const rootRequire = createRequire(path.join(rootDir, "package.json"));
  const rendererRequire = createRequire(rootRequire.resolve("hexo-renderer-markdown-it-plus"));
  const mdIndex = rendererRequire.resolve("markdown-it/lib/index.js");
  const src = fs.readFileSync(mdIndex, "utf8");
  if (src.includes("require(\x27punycode/\x27)")) mdPatch = "patched";
  else if (src.includes("require(\x27punycode\x27)")) mdPatch = "unpatched";
  else mdPatch = "unknown";
} catch (_) {
  mdPatch = "missing";
}

console.log("hexo=" + readPkgVersion("hexo"));
console.log("expected_hexo=" + expectedHexo);
console.log("fluid=" + readPkgVersion("hexo-theme-fluid"));
console.log("spoiler=" + readPkgVersion("hexo-sliding-spoiler"));
console.log("punycode=" + readPkgVersion("punycode"));
console.log("md_patch=" + mdPatch);
' "$SCRIPT_DIR")"

  local hexo_ver="" expected_hexo="" fluid_ver="" spoiler_ver="" punycode_ver="" md_patch=""
  local line key val
  while IFS= read -r line; do
    key="${line%%=*}"
    val="${line#*=}"
    case "$key" in
      hexo)          hexo_ver="$val" ;;
      expected_hexo) expected_hexo="$val" ;;
      fluid)         fluid_ver="$val" ;;
      spoiler)       spoiler_ver="$val" ;;
      punycode)      punycode_ver="$val" ;;
      md_patch)      md_patch="$val" ;;
    esac
  done <<<"$probe_out"

  if [[ "$hexo_ver" == "MISSING" || -z "$hexo_ver" ]]; then
    record_error "hexo 未安装（请运行 ./setup.sh）。"
  else
    local hexo_major="${hexo_ver%%.*}"
    if [[ "$hexo_major" != "6" ]]; then
      log_warn "hexo 当前版本为 ${hexo_ver}（项目声明为 ${expected_hexo:-6.x}，跨主版本可能存在插件不兼容风险）。"
    elif [[ -n "$expected_hexo" && "$hexo_ver" != "$expected_hexo" ]]; then
      log_ok "hexo: ${hexo_ver}（package.json 声明: ${expected_hexo}）"
    else
      log_ok "hexo: ${hexo_ver}"
    fi
  fi

  if [[ "$fluid_ver" == "MISSING" || -z "$fluid_ver" ]]; then
    record_error "hexo-theme-fluid 未安装（请运行 ./setup.sh）。"
  else
    log_ok "hexo-theme-fluid: ${fluid_ver}"
  fi

  if [[ "$spoiler_ver" == "MISSING" || -z "$spoiler_ver" ]]; then
    record_error "hexo-sliding-spoiler 未安装（请运行 ./setup.sh）。"
  else
    log_ok "hexo-sliding-spoiler: ${spoiler_ver}"
  fi

  if [[ "$punycode_ver" == "MISSING" || -z "$punycode_ver" ]]; then
    log_warn "独立依赖 punycode 未安装（高版本 Node.js 下 markdown-it 可能产生弃用警告）。"
  else
    log_ok "punycode: ${punycode_ver}"
  fi

  case "$md_patch" in
    patched)
      log_ok "markdown-it punycode 补丁已生效 (tools/fix-markdown-it.cjs)"
      ;;
    unpatched)
      log_warn "markdown-it 尚未应用 punycode 补丁；请执行 \`node tools/fix-markdown-it.cjs\` 或重新运行 ./setup.sh。"
      ;;
    missing)
      log_warn "未能定位 markdown-it/lib/index.js（hexo-renderer-markdown-it-plus 可能尚未安装）。"
      ;;
    *)
      log_warn "未能识别 markdown-it/lib/index.js 补丁状态，请检查 tools/fix-markdown-it.cjs。"
      ;;
  esac
}

main() {
  parse_args "$@"

  if [[ "$MODE" == "check" ]]; then
    printf '%sHexo + Fluid 博客环境只读检查 (--check)%s\n' "${C_BOLD}" "${C_RESET}"
    if [[ $FORCE_INSTALL -eq 1 || $WITH_GLOBAL_CLI -eq 1 ]]; then
      log_warn "--check 为只读检查模式，已忽略 --install / --with-global-cli 参数。"
    fi
  else
    printf '%sHexo + Fluid 博客一键依赖安装%s\n' "${C_BOLD}" "${C_RESET}"
  fi

  load_nvm

  if [[ "$MODE" == "check" ]]; then
    check_node_npm || true
    check_or_install_hexo_cli
    verify_repo_files 3
    verify_installed_deps 4 || true

    printf '\n'
    if [[ $CHECK_ERRORS -eq 0 ]]; then
      log_ok "全部检查通过（只读模式，未修改任何文件）。"
      exit 0
    else
      log_err "检查共发现 ${CHECK_ERRORS} 项问题，请按上方提示修复后重试。"
      exit 1
    fi
  fi

  # 安装模式
  check_node_npm
  check_or_install_hexo_cli
  install_dependencies
  verify_repo_files 4
  verify_installed_deps 5

  printf '\n'
  if [[ $CHECK_ERRORS -eq 0 ]]; then
    log_ok "全部依赖安装与检查完成！常用命令："
    log_info "  本地预览: hexo clean && hexo s   (或 npm run clean && npm run server)"
    log_info "  生成站点: hexo g                 (或 npm run build)"
    log_info "  部署上线: hexo d                 (或 npm run deploy)"
  else
    log_err "安装后检查发现 ${CHECK_ERRORS} 项问题，请检查上方输出。"
    exit 1
  fi
}

main "$@"
