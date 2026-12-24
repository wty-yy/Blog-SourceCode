/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');
const { stripHTML } = require('hexo-util');

/**
 * Bilingual post pairing & Fluid 1.9.9 injection hooks (zero node_modules edits).
 *
 * Supported pages:
 *   - Home, Archives, Categories, Tags, About, Links: always show top navbar language toggle.
 *   - Posts: ONLY show top navbar language toggle when a sibling `*_en.md` (or explicit
 *     `bilingual_pair`) exists; non-bilingual posts render zero language controls.
 *   - About page English content is authored in `source/_data/about_en.md`.
 */

let pairByUrl = new Map();
let zhToEnMap = Object.create(null);
let cachedAboutEnHtml = '';

function normalizePath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') {
    return '/';
  }
  let p = rawPath.split('#')[0].split('?')[0].trim();
  p = p.replace(/index\.html$/i, '');
  if (!p.startsWith('/')) {
    p = '/' + p;
  }
  if (p.length > 1 && !p.endsWith('/')) {
    p += '/';
  }
  return p;
}

function getSourceStem(source) {
  if (!source || typeof source !== 'string') {
    return '';
  }
  return source.replace(/\\/g, '/').replace(/\.[^/.]+$/, '');
}

function isEnglishPost(post) {
  if (!post) return false;
  if (typeof post.lang === 'string' && post.lang.toLowerCase().startsWith('en')) {
    return true;
  }
  const stem = getSourceStem(post.source);
  return /(?:^|\/)[^/]+_en$/i.test(stem);
}

function buildExcerpt(post) {
  const raw = post.description || post.excerpt || post.content || post._content || '';
  const plain = stripHTML(String(raw))
    .replace(/\{%[\s\S]*?%\}/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*`[\]()|_~]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= 200) {
    return plain;
  }
  const sliced = plain.slice(0, 200);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > 120 ? sliced.slice(0, lastSpace) : sliced).trim() + '...';
}

function rebuildAboutEnHtml(ctx) {
  cachedAboutEnHtml = '';
  const aboutEnPath = path.join(ctx.source_dir, '_data', 'about_en.md');
  if (!fs.existsSync(aboutEnPath)) {
    return;
  }
  try {
    const md = fs.readFileSync(aboutEnPath, 'utf8');
    cachedAboutEnHtml = ctx.render.renderSync({ text: md, engine: 'markdown' }) || '';
  } catch (err) {
    ctx.log.warn('[bilingual] Failed to render source/_data/about_en.md:', err);
  }
}

function rebuildBilingualIndex(ctx) {
  pairByUrl = new Map();
  zhToEnMap = Object.create(null);
  rebuildAboutEnHtml(ctx);

  const allPosts = ctx.locals.get('all_posts') || ctx.locals.get('posts');
  if (!allPosts || !allPosts.data) {
    return;
  }

  const posts = allPosts.data;
  const byStem = new Map();
  const byAbbrlink = new Map();
  const byUrl = new Map();

  for (const post of posts) {
    const stem = getSourceStem(post.source);
    const url = normalizePath(post.path);
    if (stem) byStem.set(stem, post);
    if (post.abbrlink !== undefined && post.abbrlink !== null && String(post.abbrlink).trim()) {
      byAbbrlink.set(String(post.abbrlink).trim(), post);
    }
    byUrl.set(url, post);
  }

  const registerPair = (zhPost, enPost) => {
    if (!zhPost || !enPost || zhPost === enPost) return;
    const zhUrl = normalizePath(zhPost.path);
    const enUrl = normalizePath(enPost.path);
    const enLastmod = enPost.updated || enPost.date || zhPost.updated || zhPost.date || null;
    const record = {
      zhUrl,
      enUrl,
      zhTitle: zhPost.title || '',
      enTitle: enPost.title || '',
      enExcerpt: buildExcerpt(enPost),
      enLastmod: enLastmod && typeof enLastmod.toISOString === 'function' ? enLastmod.toISOString() : ''
    };
    pairByUrl.set(zhUrl, { ...record, lang: 'zh' });
    pairByUrl.set(enUrl, { ...record, lang: 'en' });
    zhToEnMap[zhUrl] = {
      enUrl: record.enUrl,
      enTitle: record.enTitle,
      enExcerpt: record.enExcerpt
    };
  };

  for (const post of posts) {
    if (post.bilingual_pair) {
      const targetKey = String(post.bilingual_pair).trim();
      const target =
        byAbbrlink.get(targetKey) ||
        byUrl.get(normalizePath(targetKey)) ||
        byStem.get(getSourceStem(targetKey));
      if (target) {
        if (isEnglishPost(post)) {
          registerPair(target, post);
        } else {
          registerPair(post, target);
        }
        continue;
      }
    }

    if (isEnglishPost(post)) {
      const stem = getSourceStem(post.source);
      if (/_en$/i.test(stem)) {
        const zhStem = stem.replace(/_en$/i, '');
        const zhPost = byStem.get(zhStem);
        if (zhPost) {
          registerPair(zhPost, post);
        }
      }
    }
  }
}

hexo.extend.filter.register('before_generate', function() {
  rebuildBilingualIndex(this);
}, 20);

hexo.extend.generator.register('bilingual_map', function() {
  return {
    path: 'bilingual-map.json',
    data: JSON.stringify(zhToEnMap)
  };
});

hexo.extend.helper.register('bilingual_pair', function(page) {
  if (!page || !page.path) return null;
  const url = normalizePath(page.path);
  return pairByUrl.get(url) || null;
});

hexo.extend.helper.register('bilingual_about_en_html', function() {
  return cachedAboutEnHtml;
});

hexo.extend.helper.register('bilingual_page_meta', function(page) {
  const url = normalizePath(page && page.path ? page.path : '/');
  const layout = (page && page.layout) ? String(page.layout).toLowerCase() : '';
  const pair = pairByUrl.get(url) || null;

  const isHome = Boolean(this.is_home && this.is_home());
  const isArchive = Boolean((this.is_archive && this.is_archive()) || layout === 'archive');
  const isCategory = Boolean((this.is_category && this.is_category()) || layout === 'categories' || layout === 'category');
  const isTag = Boolean((this.is_tag && this.is_tag()) || layout === 'tags' || layout === 'tag');
  const isAbout = layout === 'about' || url === '/about/';
  const isLinks = layout === 'links' || url === '/links/';
  const isPost = Boolean(this.is_post && this.is_post());

  let pageType = 'other';
  if (isHome) pageType = 'home';
  else if (isArchive) pageType = 'archive';
  else if (isCategory) pageType = 'categories';
  else if (isTag) pageType = 'tags';
  else if (isAbout) pageType = 'about';
  else if (isLinks) pageType = 'links';
  else if (isPost) pageType = 'post';

  const isListPage = isHome || isArchive || isCategory || isTag;
  const isSitePage = isListPage || isAbout || isLinks;
  const pageLang = pair ? pair.lang : (isEnglishPost(page) ? 'en' : 'zh');
  const showNavToggle = Boolean(pair || isSitePage);

  return {
    pageType,
    pageLang,
    showNavToggle,
    pair: pair ? { zhUrl: pair.zhUrl, enUrl: pair.enUrl } : null,
    mapUrl: isListPage ? this.url_for('/bilingual-map.json') : null
  };
});

hexo.extend.filter.register('theme_inject', function(injects) {
  // 1. <head>: hreflang alternate links, early lang attribute (zero FOUC),
  //    and JSON config emitted BEFORE custom_js so /js/bilingual.js runs immediately.
  injects.head.raw('bilingual-head', `
<%
  var _biMeta = bilingual_page_meta(page);
  var _biPair = bilingual_pair(page);
%>
<% if (_biPair) { %>
  <link rel="alternate" hreflang="zh-CN" href="<%= full_url_for(_biPair.zhUrl) %>">
  <link rel="alternate" hreflang="en" href="<%= full_url_for(_biPair.enUrl) %>">
  <link rel="alternate" hreflang="x-default" href="<%= full_url_for(_biPair.zhUrl) %>">
<% } %>
<% if (_biMeta.showNavToggle || _biMeta.pageLang === 'en') { %>
  <script id="bilingual-config" type="application/json"><%- JSON.stringify(_biMeta).replace(/<\\//g, '<\\\\/') %></script>
<% } %>
<% if (_biMeta.pageLang === 'en') { %>
  <script>document.documentElement.lang='en';document.documentElement.setAttribute('data-blog-lang','en');try{localStorage.setItem('blog_lang','en');}catch(e){}</script>
<% } else if (_biMeta.showNavToggle && _biMeta.pageType !== 'post') { %>
  <script>(function(){try{var s=localStorage.getItem('blog_lang');var isEn=s==='en';if(s!=='en'&&s!=='zh'){var ua=(navigator&&navigator.userAgent)||'';if(!/bot|crawl|spider|slurp|mediapartners/i.test(ua)){var l=(navigator&&navigator.languages&&navigator.languages[0])||(navigator&&(navigator.language||navigator.userLanguage))||'';isEn=Boolean(l)&&!/^zh(?:[-_]|$)/i.test(String(l).trim());}}if(isEn){document.documentElement.lang='en';document.documentElement.setAttribute('data-blog-lang','en');}}catch(e){}})();</script>
<% } %>
`.trim());

  // 2. Embed rendered English About markdown cleanly inside inert <template> in bodyBegin
  //    so /js/bilingual.js can read it synchronously before external CDN scripts.
  injects.bodyBegin.raw('bilingual-about-template', `
<%
  var _biMetaEnd = bilingual_page_meta(page);
  var _aboutEnHtml = _biMetaEnd.pageType === 'about' ? bilingual_about_en_html() : '';
%>
<% if (_aboutEnHtml) { %>
<template id="bilingual-about-en"><%- _aboutEnHtml %></template>
<% } %>
`.trim());

  // 3. Before Fluid's Typed.js script runs in _partials/scripts.ejs, swap data-typed-text
  //    on site pages when data-blog-lang="en" so the banner types the English title cleanly.
  injects.footer.raw('bilingual-early-subtitle', `
<% var _biMetaFoot = bilingual_page_meta(page); %>
<% if (_biMetaFoot.showNavToggle && _biMetaFoot.pageType !== 'post' && _biMetaFoot.pageType !== 'home') { %>
<script>(function(){if(document.documentElement.getAttribute('data-blog-lang')!=='en')return;var s=document.getElementById('subtitle');if(!s)return;var z=(s.getAttribute('data-typed-text')||s.textContent||'').trim();var m={'归档':'Archives','文章归档':'Archives','分类':'Categories','文章分类':'Categories','标签':'Tags','文章标签':'Tags','关于':'About','友链':'Links','友情链接':'Links'};var cm={'原创':'Original','比赛':'Competitions','机器学习':'Machine Learning','机器学习实战':'Hands-On ML','神经网络框架':'DL Frameworks','强化学习':'Reinforcement Learning','数学分析':'Mathematical Analysis','泛函分析':'Functional Analysis','近世代数':'Abstract Algebra','数值分析':'Numerical Analysis','常微分方程':'ODE','偏微分方程':'PDE','数学建模':'Math Modeling','杂记':'Notes','其他':'Others'};var tm={'3D打印':'3D Printing','Dirichlet卷积':'Dirichlet Convolution','Mobius反演':'Möbius Inversion','二分答案':'Binary Search','交互题':'Interactive','位运算':'Bitwise Ops','分治':'Divide & Conquer','动态规划':'DP','原根':'Primitive Root','双指针':'Two Pointers','图论':'Graph Theory','多项式':'Polynomials','字符串':'Strings','并查集':'DSU','插值多项式':'Interpolation Polynomial','插值法':'Interpolation','数列':'Sequences','数论':'Number Theory','数论分块':'Floor Division Chunking','暴力':'Brute Force','暴力题':'Brute Force','曲线积分':'Line Integral','曲面积分':'Surface Integral','最小割':'Min-Cut','构造':'Constructive','构造题':'Constructive','树':'Trees','模型测试':'Model Benchmark','模拟':'Simulation','模拟退火':'Simulated Annealing','模拟题':'Simulation','测度':'Measure Theory','状压dp':'Bitmask DP','神经网络':'Neural Networks','积分':'Integrals','线性回归':'Linear Regression','线段树':'Segment Tree','组合数学':'Combinatorics','网络流':'Network Flow','群':'Groups','群论':'Group Theory','莫比乌斯反演':'Möbius Inversion','计算几何':'Computational Geometry','贪心':'Greedy','贪心题':'Greedy','远程桌面':'Remote Desktop','递归':'Recursion','错题':'Mistakes Log','随机算法':'Randomized Algorithms'};var e=m[z]||z;if(e===z){var c=z.match(/^分类\\s*-\\s*(.+)$/);if(c)e='Category - '+(cm[c[1].trim()]||c[1].trim());var t=z.match(/^标签\\s*-\\s*(.+)$/);if(t)e='Tag - '+(tm[t[1].trim()]||t[1].trim());}if(e!==z){s.setAttribute('data-bi-zh',z);s.setAttribute('data-typed-text',e);}})();</script>
<% } %>
`.trim());
});

const STATIC_GLOBE_SVG =
  '<svg class="bilingual-globe-icon" viewBox="0 0 24 24" width="14" height="14" ' +
  'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="10"></circle>' +
  '<path d="M2 12h20"></path>' +
  '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' +
  '</svg>';

// Emit static <html lang="en"> for English posts and static <a href> language
// toggle links inside the navbar on bilingual posts so crawlers discover paired
// EN/ZH URLs directly in static HTML (zero orphan English posts, zero CLS jump).
hexo.extend.filter.register('after_render:html', function(str, data) {
  if (typeof str !== 'string' || !data || !data.page) return str;
  let out = str;
  if (isEnglishPost(data.page)) {
    out = out.replace(/<html\s+lang="[^"]*"/i, '<html lang="en"');
  }

  const rawPath = data.page.path || data.path || '';
  const pair = rawPath ? pairByUrl.get(normalizePath(rawPath)) : null;
  if (pair && !out.includes('id="lang-toggle-btn"')) {
    const isEn = pair.lang === 'en';
    const targetUrl = isEn ? pair.zhUrl : pair.enUrl;
    const targetHreflang = isEn ? 'zh-CN' : 'en';
    const label = isEn ? '中文' : 'EN';
    const aria = isEn ? 'Switch to Chinese' : 'Switch to English';
    const navLi =
      `        <li class="nav-item" id="lang-toggle-btn">\n` +
      `          <a id="lang-toggle-link" class="nav-link bilingual-nav-btn" href="${targetUrl}" hreflang="${targetHreflang}" rel="alternate" aria-label="${aria}" title="${aria}">${STATIC_GLOBE_SVG}<span id="lang-toggle-label">${label}</span></a>\n` +
      `        </li>\n`;

    out = out.replace(
      /(<div[^>]*\bid="navbarSupportedContent"[^>]*>[\s\S]*?<ul[^>]*class="[^"]*\bnavbar-nav\b[^"]*"[^>]*>[\s\S]*?)(\s*<\/ul>\s*<\/div>)/,
      `$1\n${navLi}$2`
    );
  }

  return out;
});

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function readStreamToString(stream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on('data', chunk => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))));
    stream.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    stream.on('error', reject);
  });
}

// Enrich sitemap.xml with paired English posts and Google-standard xhtml:link hreflang alternates
// without editing node_modules or exposing hidden Chinese drafts.
hexo.extend.filter.register('after_generate', async function() {
  const sitemapPath = (this.config.sitemap && this.config.sitemap.path) || 'sitemap.xml';
  const routeStream = this.route.get(sitemapPath);
  if (!routeStream) return;

  const xml = await readStreamToString(routeStream);
  if (!xml || !xml.includes('<urlset')) return;

  const siteBase = String(this.config.url || '').replace(/\/+$/, '');
  if (!siteBase) return;

  const seenLocs = new Set();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    seenLocs.add(m[1].trim());
  }

  let updatedXml = xml;
  if (!updatedXml.includes('xmlns:xhtml=')) {
    updatedXml = updatedXml.replace(
      /<urlset\b([^>]*)>/,
      '<urlset$1 xmlns:xhtml="http://www.w3.org/1999/xhtml">'
    );
  }

  const enEntries = [];
  updatedXml = updatedXml.replace(/<url>([\s\S]*?)<\/url>/g, (full, inner) => {
    const locMatch = inner.match(/<loc>([^<]+)<\/loc>/);
    if (!locMatch) return full;
    const rawLoc = locMatch[1].trim();
    if (!rawLoc.startsWith(siteBase)) return full;

    const relPath = normalizePath(rawLoc.slice(siteBase.length));
    const pair = pairByUrl.get(relPath);
    if (!pair || pair.lang !== 'zh') return full;

    const zhFull = escapeXml(siteBase + pair.zhUrl);
    const enFull = escapeXml(siteBase + pair.enUrl);
    const xhtmlBlock =
      `    <xhtml:link rel="alternate" hreflang="zh-CN" href="${zhFull}"/>\n` +
      `    <xhtml:link rel="alternate" hreflang="en" href="${enFull}"/>\n` +
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${zhFull}"/>\n`;

    if (!seenLocs.has(siteBase + pair.enUrl)) {
      seenLocs.add(siteBase + pair.enUrl);
      const lastmodMatch = inner.match(/<lastmod>([^<]+)<\/lastmod>/);
      const lastmod = (lastmodMatch ? lastmodMatch[1].trim() : '') || (pair.enLastmod ? pair.enLastmod.slice(0, 10) : '');
      const lastmodLine = lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>\n` : '';
      enEntries.push(
        `  <url>\n` +
        `    <loc>${enFull}</loc>\n` +
        lastmodLine +
        `    <changefreq>monthly</changefreq>\n` +
        `    <priority>0.6</priority>\n` +
        xhtmlBlock +
        `  </url>`
      );
    }

    const trimmedInner = inner.replace(/\s+$/, '\n');
    return `<url>${trimmedInner}${xhtmlBlock}  </url>`;
  });

  if (enEntries.length > 0) {
    updatedXml = updatedXml.replace(
      /<\/urlset>\s*$/,
      `\n${enEntries.join('\n')}\n</urlset>\n`
    );
  }

  this.route.set(sitemapPath, updatedXml);
});
