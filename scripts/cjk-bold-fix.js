/* global hexo */

'use strict';

/**
 * CJK-friendly flanking delimiter support for markdown-it (`*` emphasis/bold and `~` strikethrough).
 *
 * CommonMark's strict flanking delimiter rules reject `**` when it sits directly between a CJK
 * character and punctuation (e.g. `按**「统一入口」**四层`, `执行**移动（剪切）**且`,
 * `加入了**锚框(Anchor)**这样`, `最小周期长度。**通过`), because CJK prose has no spaces
 * separating words.
 *
 * This repo-owned Hexo script hooks `hexo-renderer-markdown-it-plus` (and falls back to the
 * `markdown-it:renderer` filter if `hexo-renderer-markdown-it` is ever used) without modifying
 * `node_modules/`. Because it operates inside markdown-it's inline `scanDelims`, fenced code
 * blocks, inline code, HTML tags/attributes, link URLs, escaped `\*`, and `@iktakahiro/markdown-it-katex`
 * `$...$` / `$$...$$` math tokens are natively isolated and never touched.
 */

// CJK ideographs, Kana, Hangul, Bopomofo, and Japanese iteration/prolonged marks.
const CJK_CHAR_RE =
  /[\u3005-\u3007\u30FC]|\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|\p{Script=Bopomofo}/u;

// Opening brackets/quotes (Ps / Pi): never force right-flanking when immediately preceding a delimiter.
const OPEN_PUNCT_RE = /\p{Ps}|\p{Pi}/u;

// Closing brackets/quotes (Pe / Pf) and CJK terminal/separator punctuation: never force left-flanking
// when immediately following a delimiter (prevents false opens on patterns like `char*、` or `（char*）`).
const CLOSE_OR_TERMINAL_PUNCT_RE =
  /\p{Pe}|\p{Pf}|[\u3001\u3002\uFE10-\uFE12\uFE14-\uFE16\uFE50-\uFE52\uFE54-\uFE57\uFF01\uFF0C\uFF0E\uFF1A\uFF1B\uFF1F\uFF61\uFF64]/u;

// CJK / fullwidth opening brackets & Chinese quotes: allow left-flanking even after ASCII words
// (e.g. `Docker**（推荐）**安装`, `Docker**「推荐」**`).
const CJK_OPEN_PUNCT_RE =
  /[\u3008\u300A\u300C\u300E\u3010\u3014\u3016\u3018\u301A\u301D\uFE17\uFE35\uFE37\uFE39\uFE3B\uFE3D\uFE3F\uFE41\uFE43\uFE47\uFE59\uFE5B\uFE5D\uFF08\uFF3B\uFF5B\uFF5F\uFF62\u2018\u201C]/;

// CJK / fullwidth closing brackets, quotes & terminal punctuation: allow right-flanking even before
// ASCII words (e.g. `**注意：**Docker`, `**「推荐」**for Linux`).
const CJK_CLOSE_PUNCT_RE =
  /[\u3001\u3002\u3009\u300B\u300D\u300F\u3011\u3015\u3017\u3019\u301B\u301E\u301F\uFE10-\uFE12\uFE14-\uFE16\uFE18\uFE36\uFE38\uFE3A\uFE3C\uFE3E\uFE40\uFE42\uFE44\uFE48\uFE50-\uFE52\uFE54-\uFE57\uFE5A\uFE5C\uFE5E\uFF01\uFF09\uFF0C\uFF0E\uFF1A\uFF1B\uFF1F\uFF3D\uFF5D\uFF60\uFF61\uFF63\uFF64\u2019\u201D\u2026]/;

const wrappedStates = new WeakMap();

function codePointBefore(src, pos) {
  if (pos <= 0) return 0x20;
  const low = src.charCodeAt(pos - 1);
  if (low >= 0xDC00 && low <= 0xDFFF && pos >= 2) {
    const high = src.charCodeAt(pos - 2);
    if (high >= 0xD800 && high <= 0xDBFF) {
      return ((high - 0xD800) << 10) + (low - 0xDC00) + 0x10000;
    }
  }
  return low;
}

function codePointAtBounded(src, pos, max) {
  if (pos >= max) return 0x20;
  if (pos + 1 >= max) return src.charCodeAt(pos);
  const cp = src.codePointAt(pos);
  return cp === undefined ? 0x20 : cp;
}

function createCjkStateClass(BaseState, utils) {
  let CjkState = wrappedStates.get(BaseState);
  if (CjkState) {
    return CjkState;
  }

  const { isWhiteSpace, isPunctChar, isMdAsciiPunct } = utils;

  CjkState = function CjkStateInline(src, md, env, outTokens) {
    BaseState.call(this, src, md, env, outTokens);
  };
  CjkState.prototype = Object.create(BaseState.prototype);
  CjkState.prototype.constructor = CjkState;

  CjkState.prototype.scanDelims = function scanDelims(start, canSplitWord) {
    const marker = this.src.charCodeAt(start);

    // Restrict CJK boundary relaxation to `*` (0x2A, emphasis/strong) and `~` (0x7E, strikethrough).
    // Leave `_` (snake_case), `+` (C++ / markdown-it-ins), and `=` (markdown-it-mark) untouched.
    if (marker !== 0x2A && marker !== 0x7E) {
      return BaseState.prototype.scanDelims.call(this, start, canSplitWord);
    }

    let pos = start;
    const max = this.posMax;

    // Treat beginning/end of line as whitespace (CommonMark spec).
    const lastChar = codePointBefore(this.src, start);

    while (pos < max && this.src.charCodeAt(pos) === marker) {
      pos++;
    }

    const count = pos - start;
    const nextChar = codePointAtBounded(this.src, pos, max);

    const lastStr = String.fromCodePoint(lastChar);
    const nextStr = String.fromCodePoint(nextChar);

    const isLastPunctChar = isMdAsciiPunct(lastChar) || isPunctChar(lastStr);
    const isNextPunctChar = isMdAsciiPunct(nextChar) || isPunctChar(nextStr);

    const isLastWhiteSpace = isWhiteSpace(lastChar);
    const isNextWhiteSpace = isWhiteSpace(nextChar);

    let leftFlanking = true;
    let rightFlanking = true;

    if (isNextWhiteSpace) {
      leftFlanking = false;
    } else if (isNextPunctChar) {
      const cjkCanOpen =
        !CLOSE_OR_TERMINAL_PUNCT_RE.test(nextStr) &&
        (CJK_CHAR_RE.test(lastStr) || CJK_OPEN_PUNCT_RE.test(nextStr));
      if (!(isLastWhiteSpace || isLastPunctChar || cjkCanOpen)) {
        leftFlanking = false;
      }
    }

    if (isLastWhiteSpace) {
      rightFlanking = false;
    } else if (isLastPunctChar) {
      const cjkCanClose =
        !OPEN_PUNCT_RE.test(lastStr) &&
        (CJK_CHAR_RE.test(nextStr) || CJK_CLOSE_PUNCT_RE.test(lastStr));
      if (!(isNextWhiteSpace || isNextPunctChar || cjkCanClose)) {
        rightFlanking = false;
      }
    }

    let canOpen;
    let canClose;
    if (!canSplitWord) {
      canOpen = leftFlanking && (!rightFlanking || isLastPunctChar);
      canClose = rightFlanking && (!leftFlanking || isNextPunctChar);
    } else {
      canOpen = leftFlanking;
      canClose = rightFlanking;
    }

    return {
      can_open: canOpen,
      can_close: canClose,
      length: count
    };
  };

  wrappedStates.set(BaseState, CjkState);
  return CjkState;
}

function cjkFriendlyEmphasis(md) {
  if (!md || !md.inline || !md.inline.State || !md.utils) {
    return md;
  }
  md.inline.State = createCjkStateClass(md.inline.State, md.utils);
  return md;
}

function registerWithHexo(hexoInstance) {
  if (!hexoInstance || !hexoInstance.config) {
    return;
  }

  // Hook hexo-renderer-markdown-it-plus via its native config.markdown_it_plus.plugins list.
  if (
    !hexoInstance.config.markdown_it_plus ||
    typeof hexoInstance.config.markdown_it_plus !== 'object'
  ) {
    hexoInstance.config.markdown_it_plus = {};
  }
  if (!Array.isArray(hexoInstance.config.markdown_it_plus.plugins)) {
    hexoInstance.config.markdown_it_plus.plugins = [];
  }

  const alreadyRegistered = hexoInstance.config.markdown_it_plus.plugins.some(
    (entry) => entry && entry.plugin && entry.plugin.name === __filename
  );
  if (!alreadyRegistered) {
    hexoInstance.config.markdown_it_plus.plugins.push({
      plugin: {
        name: __filename,
        enable: true
      }
    });
  }

  // Fallback hook if hexo-renderer-markdown-it is ever adopted.
  if (hexoInstance.extend && hexoInstance.extend.filter) {
    hexoInstance.extend.filter.register('markdown-it:renderer', cjkFriendlyEmphasis);
  }
}

if (typeof hexo !== 'undefined' && hexo && hexo.config) {
  registerWithHexo(hexo);
}

module.exports = cjkFriendlyEmphasis;
