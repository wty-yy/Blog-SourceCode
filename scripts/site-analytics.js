/* global hexo */

'use strict';

const fs = require('fs');
const path = require('path');
const { stripHTML } = require('hexo-util');

let cachedSummary = null;

function formatWordTotal(count) {
  if (count >= 10000) {
    return `${(count / 10000).toFixed(1)} 万字`;
  }
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k 字`;
  }
  return `${count} 字`;
}

function getSiteSummary(site) {
  const posts = site && site.posts ? site.posts : null;
  const postCount = posts ? posts.length : 0;
  if (cachedSummary && cachedSummary.postCount === postCount) {
    return cachedSummary;
  }

  let totalWords = 0;
  if (posts) {
    posts.forEach((post) => {
      if (typeof post._site_wc === 'number') {
        totalWords += post._site_wc;
        return;
      }
      const raw = post.origin || post.content || '';
      const cleaned = stripHTML(raw).replace(/\s+/g, '');
      const zhCount = (cleaned.match(/[\u4E00-\u9FA5]/g) || []).length;
      const enCount = (cleaned.replace(/[\u4E00-\u9FA5]/g, '').match(/[a-zA-Z0-9_]+/g) || []).length;
      post._site_wc = zhCount + enCount;
      totalWords += post._site_wc;
    });
  }

  cachedSummary = {
    postCount,
    wordTotalText: formatWordTotal(totalWords)
  };
  return cachedSummary;
}

hexo.extend.filter.register('before_generate', function() {
  cachedSummary = null;
});

hexo.extend.helper.register('cached_site_summary', function(site) {
  return getSiteSummary(site);
});

/**
 * Extend Fluid footer with static site summary (post count & total words)
 * and optional Umami public dashboard link, plus inject Umami tracker into <head>.
 */
hexo.extend.filter.register('theme_inject', function(injects) {
  const themeCfg = hexo.theme.config || {};
  const footerCfg = themeCfg.footer || {};
  const umamiCfg = (themeCfg.web_analytics && themeCfg.web_analytics.umami) || {};

  // 1. Inject Umami tracker script into <head> when enabled and website_id is set.
  //    Skip if Fluid >=1.9.8 native web_analytics.umami is already active via web_analytics.enable
  //    to guarantee zero duplicate Umami scripts.
  const nativeUmamiActive = Boolean(
    themeCfg.web_analytics &&
    themeCfg.web_analytics.enable &&
    umamiCfg.src &&
    umamiCfg.website_id
  );
  if (umamiCfg.enable && umamiCfg.website_id && !nativeUmamiActive) {
    const src = umamiCfg.src || 'https://cloud.umami.is/script.js';
    const domainsAttr = umamiCfg.domains ? ` data-domains="${umamiCfg.domains}"` : '';
    const snippet = `<!-- Umami Analytics -->\n<script defer src="${src}" data-website-id="${umamiCfg.website_id}"${domainsAttr}></script>`;
    injects.head.raw('umami-analytics', snippet);
  }

  // 2. Append site summary (and optional Umami share link) inside Fluid's .footer-inner
  const showSummary = footerCfg.site_summary !== false;
  const showShareLink = Boolean(umamiCfg.enable && umamiCfg.share_url);
  if (showSummary || showShareLink) {
    const defaultFooterPath = path.join(hexo.theme_dir, 'layout/_partials/footer.ejs');
    const footerTemplate = fs.readFileSync(defaultFooterPath, 'utf8');
    const extraBlock = [
      '  <% var _siteSummary = cached_site_summary(site); %>',
      '  <div class="site-summary">',
      showSummary
        ? '    <span>共 <%= _siteSummary.postCount %> 篇文章</span><span class="mx-1">·</span><span>共 <%= _siteSummary.wordTotalText %></span>'
        : '',
      showSummary && showShareLink ? '    <span class="mx-1">|</span>' : '',
      showShareLink
        ? '    <a href="<%= theme.web_analytics.umami.share_url %>" target="_blank" rel="nofollow noopener">访问统计详情</a>'
        : '',
      '  </div>'
    ].filter(Boolean).join('\n');

    const lastCloseIdx = footerTemplate.lastIndexOf('</div>');
    if (lastCloseIdx !== -1) {
      const patchedFooter =
        footerTemplate.slice(0, lastCloseIdx) +
        extraBlock + '\n' +
        footerTemplate.slice(lastCloseIdx);
      injects.footer.raw('default', patchedFooter);
    }
  }
});

/**
 * Swap legacy busuanzi script URL to Vercount when static_prefix.vercount is configured,
 * keeping Fluid's native PV/UV and post-views markup & styles intact.
 */
hexo.extend.filter.register('after_render:html', function(html) {
  const staticPrefix = (hexo.theme.config && hexo.theme.config.static_prefix) || {};
  const vercountUrl = staticPrefix.vercount;
  if (!vercountUrl || typeof html !== 'string') {
    return html;
  }

  const busuanziPrefix = (staticPrefix.busuanzi || 'https://busuanzi.ibruce.info/busuanzi/2.3/').replace(/\/+$/, '');
  const legacyUrl = `${busuanziPrefix}/busuanzi.pure.mini.js`;
  if (!html.includes(legacyUrl)) {
    return html;
  }

  return html.replaceAll(legacyUrl, vercountUrl);
});
