import { writeFile } from 'node:fs/promises';
import { PATHS, SITE_URL } from '../config.mjs';

// Pages outside the auto-generated /news/ section. Kept here (rather than
// parsed out of the existing sitemap) so this script owns one clear source
// of truth for the whole file. Update this list if new static pages ship.
// Self-hosted videos on the homepage, emitted as Google video-sitemap entries
// so they can surface in video search. Add new homepage videos here.
const HOME_VIDEOS = [
  { file: 'lv_0_20261116112810', title: 'Most Wanted | Da Renegade (Official Visualizer)', description: 'Official visualizer for Most Wanted by independent hip-hop artist Da Renegade.', duration: 176, date: '2026-11-16' },
  { file: '2026-11-13-154512968', title: 'Da Renegade Live: On the Road Recap', description: 'Live performance recap of rapper Da Renegade: festival stages, packed crowds, and fans.', duration: 107, date: '2026-11-13' },
  { file: 'lv_0_20261026174201', title: 'Da Renegade Live on Stage', description: 'Short clip of Da Renegade performing live on stage with his crew.', duration: 14, date: '2026-10-26' },
  { file: 'lv_0_20261012193719', title: 'All Alone | Da Renegade Short Music Video', description: 'A vertical short-form music video from Da Renegade.', duration: 42, date: '2026-10-12' },
  { file: 'lv_0_20261009195823', title: 'Da Renegade In the Woods | Vertical Lyric Clip', description: 'Vertical lyric clip of Da Renegade filmed in the woods.', duration: 24, date: '2026-10-09' },
  { file: '2026-10-11-164458658', title: 'Da Renegade Outdoor Music Video', description: 'An outdoor performance visual with Da Renegade among the trees.', duration: 55, date: '2026-10-11' },
  { file: '2026-10-04-131222980', title: 'Da Renegade Cinematic Music Video', description: 'A cinematic close-up music video featuring Da Renegade.', duration: 69, date: '2026-10-04' },
  { file: 'lv_0_20260930095136', title: 'Da Renegade Late-Night Music Visual', description: 'A late-night visual sequence from Da Renegade.', duration: 72, date: '2026-09-30' },
];

// Artist photos, emitted as Google image-sitemap entries so they can surface
// in image search. Add new photos here and reference them from the pages below.
const ARTIST_PHOTOS = [
  'da-renegade-la-hoodie-portrait.jpg',
  'da-renegade-tattoos-parking-garage.jpg',
  'da-renegade-graffiti-alley-green-hoodie.jpg',
  'da-renegade-live-performance-stage.jpg',
  'da-renegade-music-video-still.jpg',
  'da-renegade-fan-meet-and-greet.jpg',
].map((f) => `${SITE_URL}/images/${f}`);

const STATIC_PAGES = [
  { loc: `${SITE_URL}/`, lastmod: '2026-11-26', changefreq: 'weekly', priority: '1.0', videos: HOME_VIDEOS, images: ARTIST_PHOTOS },
  { loc: `${SITE_URL}/ricochet/`, lastmod: '2026-10-14', changefreq: 'monthly', priority: '0.9' },
  { loc: `${SITE_URL}/thug-too-much/`, lastmod: '2026-10-14', changefreq: 'monthly', priority: '0.9' },
  { loc: `${SITE_URL}/about/`, lastmod: '2026-11-26', changefreq: 'monthly', priority: '0.8', images: [ARTIST_PHOTOS[0], ARTIST_PHOTOS[1]] },
  { loc: `${SITE_URL}/epk/`, lastmod: '2026-11-26', changefreq: 'monthly', priority: '0.7', images: ARTIST_PHOTOS },
];

function xmlEsc(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function videoEntry(v) {
  return `    <video:video>\n      <video:thumbnail_loc>${SITE_URL}/media/posters/${v.file}.jpg</video:thumbnail_loc>\n      <video:title>${xmlEsc(v.title)}</video:title>\n      <video:description>${xmlEsc(v.description)}</video:description>\n      <video:content_loc>${SITE_URL}/media/web/${v.file}.mp4</video:content_loc>\n      <video:duration>${v.duration}</video:duration>\n      <video:publication_date>${v.date}</video:publication_date>\n    </video:video>`;
}

function urlEntry({ loc, lastmod, changefreq, priority, videos = [], images = [] }) {
  const imageXml = images.map((src) => `\n    <image:image>\n      <image:loc>${xmlEsc(src)}</image:loc>\n    </image:image>`).join('');
  const videoXml = videos.map((v) => `\n${videoEntry(v)}`).join('');
  return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>${imageXml}${videoXml}\n  </url>`;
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
      videos: a.video ? [a.video] : [],
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${entries
    .map(urlEntry)
    .join('\n')}\n</urlset>\n`;

  await writeFile(PATHS.sitemap, xml, 'utf8');
}
