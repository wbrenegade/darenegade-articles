import Parser from 'rss-parser';
import { FEEDS, FRESHNESS_WINDOW_HOURS } from '../config.mjs';

const parser = new Parser({
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; DaRenegadeNewsBot/1.0)' },
  timeout: 15000,
});

/**
 * Fetches every configured feed and returns a flat list of recent items,
 * normalized to { title, link, isoDate, snippet, sourceName }.
 * Only the RSS-provided summary is kept — never the full article body.
 */
export async function fetchRecentItems() {
  const cutoff = Date.now() - FRESHNESS_WINDOW_HOURS * 60 * 60 * 1000;
  const items = [];

  for (const feed of FEEDS) {
    try {
      const parsed = await parser.parseURL(feed.url);
      for (const item of parsed.items ?? []) {
        const published = item.isoDate ? Date.parse(item.isoDate) : NaN;
        if (!item.link || !item.title || Number.isNaN(published) || published < cutoff) continue;
        items.push({
          title: item.title.trim(),
          link: item.link.trim(),
          isoDate: new Date(published).toISOString(),
          snippet: (item.contentSnippet || item.summary || '').trim().slice(0, 500),
          sourceName: feed.name,
        });
      }
    } catch (err) {
      console.warn(`[feeds] Failed to fetch ${feed.name} (${feed.url}): ${err.message}`);
    }
  }

  return items;
}
