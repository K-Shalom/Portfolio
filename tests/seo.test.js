import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { profileSeo, seoHead, publicIntroduction, isPreviewBuild, siteUrl } from '../shared/seo.js';
import { seoBuild, indexingHeaders } from '../scripts/seo-build.js';
import { siteContentDefaults } from '../src/features/site-content/defaults.js';

test('identity SEO uses verified public profile, student affiliation and real assets without credential claims', () => {
  const seo = profileSeo();
  assert.match(seo.title, /Shalom Kubwimbabazi/);
  assert.match(seo.description, /RP Karongi College/);
  assert.equal(seo.canonical, siteUrl);
  assert.ok(fs.existsSync('public/profile.jpeg'));
  assert.equal(seo.image, siteUrl + 'profile.jpeg');
  const person = seo.graph['@graph'].find(item => item['@type'] === 'Person');
  assert.equal(person.affiliation['@type'], 'CollegeOrUniversity');
  assert.match(person.affiliation.name, /RP Karongi/);
  assert.equal(person.alumniOf, undefined); assert.equal(person.award, undefined);
  const custom = profileSeo({ ...siteContentDefaults.profile, name: 'Updated public name', github: 'javascript:alert(1)', assistantFaqs: 'PRIVATE_SENTINEL', privateNotes: 'PRIVATE_SENTINEL' });
  assert.match(custom.title, /Updated public name/);
  assert.doesNotMatch(JSON.stringify(custom), /PRIVATE_SENTINEL|javascript:|alumniOf/);
});

test('initial HTML is readable without JavaScript and metadata cannot break out into executable content', () => {
  const source = fs.readFileSync('index.html', 'utf8');
  const html = seoBuild({}).transformIndexHtml.handler(source);
  assert.match(html, /<h1>Shalom Kubwimbabazi<\/h1>/);
  assert.match(html, /Final year \/ Year 3/); assert.match(html, /Expected 2027/);
  assert.doesNotMatch(html, /YOUR-OG|YOUR-PROFILE|portfolio-seo-head|portfolio-public-introduction/);
  assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
  const data = JSON.parse(html.match(/type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.equal(data['@graph'].filter(item => item['@type'] === 'Person').length, 1);
  const malicious = { ...siteContentDefaults.profile, name: '</script><img src=x onerror=alert(1)>', aboutIntro: '<script>BAD</script>' };
  assert.doesNotMatch(seoHead(malicious), /<img|<script>BAD/);
  assert.doesNotMatch(publicIntroduction(malicious), /<script>|<img/);
});

test('preview artifacts are noindex, crawlable and have no production sitemap URL; production stays indexable', () => {
  assert.equal(isPreviewBuild({ CF_PAGES_BRANCH: 'portfolio-v2-milestone-02-04-modernization' }), true);
  assert.equal(isPreviewBuild({ CF_PAGES_BRANCH: 'main' }), false);
  assert.match(seoHead(siteContentDefaults.profile, true), /content="noindex, nofollow"/);
  assert.doesNotMatch(seoHead(siteContentDefaults.profile), /noindex/);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-seo-'));
  try {
    seoBuild({ VITE_REVIEW_PREVIEW: 'true' }).writeBundle({ dir: directory });
    assert.doesNotMatch(fs.readFileSync(path.join(directory, 'robots.txt'), 'utf8'), /Disallow|Sitemap:/);
    assert.doesNotMatch(fs.readFileSync(path.join(directory, 'sitemap.xml'), 'utf8'), /<loc>/);
    const sitemap = fs.readFileSync('public/sitemap.xml', 'utf8');
    assert.match(sitemap, /https:\/\/www.shalomk.me\//);
    assert.doesNotMatch(sitemap, /#project|lastmod/);
  } finally { for (const file of fs.readdirSync(directory)) fs.unlinkSync(path.join(directory, file)); fs.rmdirSync(directory); }
});

test('preview indexing header shares the original Cloudflare path rule and preserves CSP/security headers', () => {
  const source = fs.readFileSync('public/_headers', 'utf8');
  const preview = indexingHeaders(source, true);
  assert.equal(preview.split(/\r?\n/).filter(line => line.trim() === '/*').length, 1);
  assert.match(preview, /X-Robots-Tag: noindex, nofollow/);
  for (const header of ['Content-Security-Policy:', 'X-Frame-Options:', 'X-Content-Type-Options:', 'Strict-Transport-Security:']) assert.ok(preview.includes(header));
  assert.equal(indexingHeaders(source, false), source);
});
