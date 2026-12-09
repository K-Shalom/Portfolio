import fs from 'node:fs';
import path from 'node:path';
import { seoHead, publicIntroduction, isPreviewBuild } from '../shared/seo.js';
import { siteContentDefaults } from '../src/features/site-content/defaults.js';

export function indexingHeaders(headers, preview) {
  // Cloudflare replaces duplicate path rules: extend the existing rule, never append another /*.
  return preview ? headers.replace(/^\/\*[ \t]*\r?$/m, '/*\n  X-Robots-Tag: noindex, nofollow') : headers;
}

export function seoBuild(env) {
  const preview = isPreviewBuild(env);
  return {
    name: 'portfolio-public-seo',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replace('<!-- portfolio-seo-head -->', seoHead(siteContentDefaults.profile, preview)).replace('<!-- portfolio-public-introduction -->', publicIntroduction()),
    },
    writeBundle(options) {
      if (!preview) return;
      // Let crawlers read noindex rather than disallowing and hiding that instruction.
      fs.writeFileSync(path.join(options.dir, 'robots.txt'), 'User-agent: *\nAllow: /\n');
      fs.writeFileSync(path.join(options.dir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>\n');
    },
  };
}
