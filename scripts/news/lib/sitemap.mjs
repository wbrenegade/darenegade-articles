import { writeFile } from 'node:fs/promises';
import { PATHS, SITE_URL } from '../config.mjs';

// Pages outside the auto-generated /news/ section. Kept here (rather than
// parsed out of the existing sitemap) so this script owns one clear source
// of truth for the whole file. Update this list if new static pages ship.
const STATIC_PAGES = [
  { loc: `${SITE_URL}/`, lastmod: '2026-07-22', changefreq: 'monthly', priority: '1.0' },
  { loc: `${SITE_URL}/thug-too-much/`, lastmod: '2026-08-03', changefreq: 'monthly', priority: '0.9' },
  { loc: `${SITE_URL}/about/`, lastmod: '2026-08-30', changefreq: 'monthly', priority: '0.8' },
];

function urlEntry({ loc, lastmod, changefreq, priority }) {
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

export async function regenerateSitemap(articles) {
  const today = new Date().toISOString().slice(0, 10);

  const entries = [
    ...STATIC_PAGES,
    { loc: `${SITE_URL}/news/`, lastmod: today, changefreq: 'daily', priority: '0.8' },
    ...articles.map((a) => ({
      loc: `${SITE_URL}/news/articles/${a.slug}/`,
      lastmod: a.publishedDate.slice(0, 10),
      changefreq: 'monthly',
      priority: '0.6',
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(urlEntry)
    .join('\n')}\n</urlset>\n`;

  await writeFile(PATHS.sitemap, xml, 'utf8');
}
