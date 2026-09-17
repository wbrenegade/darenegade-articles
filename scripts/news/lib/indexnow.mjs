import { randomBytes } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { PATHS, SITE_URL } from '../config.mjs';

const KEY_RECORD = new URL('../../../news/data/indexnow-key.txt', import.meta.url).pathname;

// IndexNow is the open protocol Bing, Yandex and several other engines use
// for instant crawl notification. Google does NOT consume IndexNow and has
// no equivalent public submission endpoint for ordinary articles (its
// Indexing API is restricted by Google's own terms to job-posting/livestream
// pages) — so for Google, freshness comes from the sitemap + robots.txt
// that Googlebot already re-crawls, plus manually requesting indexing for
// big pages in Search Console. This still gets other engines to pick up
// new articles within minutes.
async function getOrCreateKey() {
  try {
    const existing = (await readFile(KEY_RECORD, 'utf8')).trim();
    if (existing) return existing;
  } catch {
    // no key yet
  }
  const key = randomBytes(16).toString('hex');
  await writeFile(KEY_RECORD, key + '\n', 'utf8');
  await writeFile(`${PATHS.root}${key}.txt`, key, 'utf8');
  return key;
}

export async function submitToIndexNow(urls) {
  if (!urls.length) return;
  const key = await getOrCreateKey();
  const host = new URL(SITE_URL).host;

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key, keyLocation: `${SITE_URL}/${key}.txt`, urlList: urls }),
    });
    console.log(`[indexnow] Submitted ${urls.length} URL(s), status ${res.status}`);
  } catch (err) {
    console.warn(`[indexnow] Submission failed (non-fatal): ${err.message}`);
  }
}
