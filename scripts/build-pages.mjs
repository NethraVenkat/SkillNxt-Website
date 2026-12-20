import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pageHtml } from '../server/page-html.js';
import { areas } from '../src/content.js';

export const routes = ['/', '/about', '/programs', '/learning-areas', '/schools', '/parents', '/beyond-the-classroom', '/impact', '/faq', '/contact', '/privacy', '/login', ...areas.map(([slug]) => '/learning-areas/' + slug)];
const template = readFileSync('dist/index.html', 'utf8');
const origin = process.env.SITE_URL || 'https://www.skillnxt.in';
const innerChunk = readdirSync('dist/assets').find(name => /^InnerPages-.*\.js$/.test(name));
for (const route of [...routes, '/404']) {
  const file = resolve('dist', route === '/' ? 'index.html' : route.slice(1) + '.html');
  mkdirSync(dirname(file), { recursive: true });
  let html = pageHtml(template, route, origin);
  if (innerChunk && !['/', '/about', '/impact', '/login'].includes(route)) html = html.replace('</head>', '<link rel="modulepreload" crossorigin href="/assets/' + innerChunk + '"></head>');
  if (route === '/404') html = html.replace('</head>', '<meta name="robots" content="noindex"></head>');
  if (route === '/') html = html.replace('</head>', '<link rel="preload" as="image" href="/future-hero-900.webp" imagesrcset="/future-hero-420.webp 420w, /future-hero-600.webp 600w, /future-hero-720.webp 720w, /future-hero-900.webp 900w, /future-hero.webp 1440w" imagesizes="(max-width: 600px) calc(100vw - 32px), (max-width: 1100px) calc(100vw - 48px), 50vw" fetchpriority="high"></head>');
  writeFileSync(file, html);
}
// Resource Library stays reachable and unlisted in navigation/sitemap.
writeFileSync('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + routes.filter(p => p !== '/login').map(p => '  <url><loc>' + new URL(p, origin).href + '</loc></url>').join('\n') + '\n</urlset>\n');
console.log('Generated metadata HTML for 18 routes and a genuine 404 document.');
