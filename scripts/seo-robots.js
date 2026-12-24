/* global hexo */

'use strict';

/**
 * Emit <meta name="robots" content="noindex, follow"> on thin taxonomy,
 * archive, and pagination subpages that are intentionally omitted from
 * sitemap.xml.
 *
 * Keeps /, /about/, /links/, /tags/, /categories/, and all /posts/ * /
 * completely indexable (zero conflict with sitemap.xml) while letting
 * Googlebot follow links on listing pages and drop thin /tags/<tag>/,
 * /categories/<cat>/, /archives/**, and /page/<n>/ URLs from
 * "Crawled - currently not indexed".
 */

function normalizeRoutePath(rawPath) {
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

function shouldNoindex(relPath) {
  // Individual tag/category subpages (root /tags/ and /categories/ stay indexable)
  if (/^\/tags\/.+/.test(relPath)) return true;
  if (/^\/categories\/.+/.test(relPath)) return true;
  // All archive listing/date pages (omitted from sitemap.xml)
  if (relPath === '/archives/' || /^\/archives\/.+/.test(relPath)) return true;
  // Paginated homepage pages (/page/2/, /page/3/, ...)
  if (/^\/page\/\d+\/?$/.test(relPath)) return true;
  // Unlinked legacy guestbook page (omitted from sitemap.xml)
  if (relPath === '/guestbook/') return true;
  return false;
}

hexo.extend.filter.register('after_render:html', function(str, data) {
  if (typeof str !== 'string' || !data) return str;
  const rawPath = (data.page && data.page.path) || data.path || '';
  const relPath = normalizeRoutePath(rawPath);
  if (!shouldNoindex(relPath)) return str;
  if (/<meta\s+[^>]*name=["']robots["']/i.test(str)) return str;

  const metaTag = '<meta name="robots" content="noindex, follow">';
  if (/<meta\s+charset=["'][^"']+["'][^>]*>/i.test(str)) {
    return str.replace(/(<meta\s+charset=["'][^"']+["'][^>]*>)/i, `$1\n  ${metaTag}`);
  }
  return str.replace(/<head\b[^>]*>/i, `$&\n  ${metaTag}`);
});
