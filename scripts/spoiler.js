/* global hexo */

'use strict';

/**
 * Override hexo-sliding-spoiler's built-in assets and body-injected tags cleanly
 * without touching node_modules/:
 * 1. Disable the plugin's `spoiler_asset` generator so repo-owned
 *    `source/css/spoiler.css` and `source/js/spoiler.js` serve `/css/spoiler.css`
 *    and `/js/spoiler.js`.
 * 2. Strip the plugin's body-injected `<link>` and `<script async>` tags from
 *    rendered post content and final HTML (including db.json-cached posts),
 *    since Fluid loads `/css/spoiler.css` in <head> and `/js/spoiler.js` via
 *    `_config.fluid.yml` (`custom_css` / `custom_js`).
 */

hexo.extend.generator.register('spoiler_asset', function() {
  return [];
});

function stripLegacySpoilerTags(html) {
  if (typeof html !== 'string' || !html.includes('spoiler.')) {
    return html;
  }

  const root = (hexo.config && hexo.config.root) || '/';
  const legacyCss = `<link rel="stylesheet" href="${root}css/spoiler.css" type="text/css">`;
  const legacyJs = `<script src="${root}js/spoiler.js" type="text/javascript" async></script>`;

  let result = html;
  if (result.includes(legacyCss)) {
    result = result.replaceAll(legacyCss, '');
  }
  if (result.includes(legacyJs)) {
    result = result.replaceAll(legacyJs, '');
  }
  return result;
}

hexo.extend.filter.register('after_post_render', function(data) {
  if (data && typeof data.content === 'string') {
    data.content = stripLegacySpoilerTags(data.content);
  }
  return data;
}, 20);

hexo.extend.filter.register('after_render:html', function(html) {
  return stripLegacySpoilerTags(html);
});
