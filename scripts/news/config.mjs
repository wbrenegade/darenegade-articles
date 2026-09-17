export const SITE_URL = 'https://darenegade.com';
export const SITE_NAME = 'Da Renegade';

// Only legitimate, publicly-syndicated RSS feeds from established outlets.
// We only ever read each feed's title + short summary snippet (never the
// full article body), and every generated article links back to the
// original source — this is a curated roundup, not a scrape/rewrite.
export const FEEDS = [
  { name: 'Billboard Hip-Hop', url: 'https://www.billboard.com/c/music/hip-hop/feed/' },
  { name: 'XXL', url: 'https://www.xxlmag.com/feed/' },
  { name: 'Rolling Stone Music News', url: 'https://www.rollingstone.com/music/music-news/feed/' },
  { name: 'Pitchfork News', url: 'https://pitchfork.com/feed/feed-news/rss' },
];

// Don't resurface a story after this many days even if it re-appears in a feed.
export const SEEN_WINDOW_DAYS = 30;
// Only consider items published within this many hours of the run.
export const FRESHNESS_WINDOW_HOURS = 72;

export const PATHS = {
  root: new URL('../../', import.meta.url).pathname,
  articlesDir: new URL('../../news/articles/', import.meta.url).pathname,
  newsIndex: new URL('../../news/index.html', import.meta.url).pathname,
  articlesJson: new URL('../../news/data/articles.json', import.meta.url).pathname,
  seenJson: new URL('../../news/data/seen.json', import.meta.url).pathname,
  sitemap: new URL('../../sitemap.xml', import.meta.url).pathname,
};

export const ANTHROPIC_MODEL = 'claude-sonnet-5';
