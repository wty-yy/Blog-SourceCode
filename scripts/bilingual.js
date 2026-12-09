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
    const record = {
      zhUrl,
      enUrl,
      zhTitle: zhPost.title || '',
      enTitle: enPost.title || '',
      enExcerpt: buildExcerpt(enPost)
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
  <script>try{if(localStorage.getItem('blog_lang')==='en'){document.documentElement.lang='en';document.documentElement.setAttribute('data-blog-lang','en');}}catch(e){}</script>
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
<script>(function(){if(document.documentElement.getAttribute('data-blog-lang')!=='en')return;var s=document.getElementById('subtitle');if(!s)return;var z=(s.getAttribute('data-typed-text')||s.textContent||'').trim();var m={'归档':'Archives','文章归档':'Archives','分类':'Categories','文章分类':'Categories','标签':'Tags','文章标签':'Tags','关于':'About','友链':'Links','友情链接':'Links'};var e=m[z]||z.replace(/^分类\\s*-\\s*/,'Category - ').replace(/^标签\\s*-\\s*/,'Tag - ');if(e!==z){s.setAttribute('data-bi-zh',z);s.setAttribute('data-typed-text',e);}})();</script>
<% } %>
`.trim());
});
