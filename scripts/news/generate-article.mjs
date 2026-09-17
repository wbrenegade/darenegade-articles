import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { PATHS, SITE_URL, SEEN_WINDOW_DAYS } from './config.mjs';
import { fetchRecentItems } from './lib/fetchFeeds.mjs';
import { selectTrendingStory } from './lib/selectStory.mjs';
import { writeArticle } from './lib/writeArticle.mjs';
import { renderArticlePage, renderNewsIndex } from './lib/render.mjs';
import { regenerateSitemap } from './lib/sitemap.mjs';
import { submitToIndexNow } from './lib/indexnow.mjs';

async function readJson(path, fallback) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch {
    return fallback;
  }
}

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not set. Add it as a GitHub Actions secret.');
  }

  const articles = await readJson(PATHS.articlesJson, []);
  const seenRaw = await readJson(PATHS.seenJson, []);

  const cutoff = Date.now() - SEEN_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const seenLinks = new Set(seenRaw.filter((s) => Date.parse(s.date) >= cutoff).map((s) => s.link));

  console.log('[news] Fetching feeds...');
  const items = await fetchRecentItems();
  console.log(`[news] Fetched ${items.length} recent item(s) from ${new Set(items.map((i) => i.sourceName)).size} feed(s).`);

  const story = selectTrendingStory(items, seenLinks);
  if (!story) {
    console.log('[news] No new, un-covered stories found in the freshness window. Skipping today.');
    return;
  }

  console.log(`[news] Selected: "${story.primary.title}" (covered by ${story.sourceNames.join(', ')})`);

  const article = await writeArticle(story);
  console.log(`[news] Generated article: "${article.h1}" -> /news/articles/${article.slug}/`);

  const articleDir = `${PATHS.articlesDir}${article.slug}/`;
  await mkdir(articleDir, { recursive: true });
  await writeFile(`${articleDir}index.html`, renderArticlePage(article), 'utf8');

  const updatedArticles = [...articles, article];
  await writeFile(PATHS.articlesJson, JSON.stringify(updatedArticles, null, 2), 'utf8');
  await writeFile(PATHS.newsIndex, renderNewsIndex(updatedArticles), 'utf8');

  const updatedSeen = [
    ...seenRaw.filter((s) => Date.parse(s.date) >= cutoff),
    ...story.cluster.map((i) => ({ link: i.link, date: new Date().toISOString() })),
  ];
  await writeFile(PATHS.seenJson, JSON.stringify(updatedSeen, null, 2), 'utf8');

  await regenerateSitemap(updatedArticles);

  await submitToIndexNow([`${SITE_URL}/news/articles/${article.slug}/`, `${SITE_URL}/news/`]);

  console.log('[news] Done.');
}

main().catch((err) => {
  console.error('[news] Failed:', err);
  process.exitCode = 1;
});
