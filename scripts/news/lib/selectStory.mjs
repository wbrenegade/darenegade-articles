const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'this', 'that', 'his', 'her', 'their',
  'new', 'says', 'about', 'into', 'over', 'after', 'before', 'has', 'have',
  'will', 'video', 'song', 'album', 'track', 'music', 'news',
]);

function tokenize(title) {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
  );
}

function jaccard(a, b) {
  let intersection = 0;
  for (const tok of a) if (b.has(tok)) intersection++;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Groups items that appear to cover the same underlying story (shared
 * keywords/names across different outlets), then ranks clusters by how
 * many distinct sources are covering it (a real, simple trending signal)
 * and recency. Falls back to the single freshest item if nothing clusters.
 */
export function selectTrendingStory(items, seenLinks) {
  const candidates = items.filter((item) => !seenLinks.has(item.link));
  if (candidates.length === 0) return null;

  const withTokens = candidates.map((item) => ({ item, tokens: tokenize(item.title) }));

  const clusters = [];
  const assigned = new Set();

  for (let i = 0; i < withTokens.length; i++) {
    if (assigned.has(i)) continue;
    const cluster = [withTokens[i]];
    assigned.add(i);
    for (let j = i + 1; j < withTokens.length; j++) {
      if (assigned.has(j)) continue;
      if (withTokens[i].item.sourceName === withTokens[j].item.sourceName) continue;
      if (jaccard(withTokens[i].tokens, withTokens[j].tokens) >= 0.34) {
        cluster.push(withTokens[j]);
        assigned.add(j);
      }
    }
    clusters.push(cluster.map((c) => c.item));
  }

  clusters.sort((a, b) => {
    const sourcesA = new Set(a.map((i) => i.sourceName)).size;
    const sourcesB = new Set(b.map((i) => i.sourceName)).size;
    if (sourcesB !== sourcesA) return sourcesB - sourcesA;
    const latestA = Math.max(...a.map((i) => Date.parse(i.isoDate)));
    const latestB = Math.max(...b.map((i) => Date.parse(i.isoDate)));
    return latestB - latestA;
  });

  const topCluster = clusters[0];
  const primary = topCluster.reduce((latest, cur) =>
    Date.parse(cur.isoDate) > Date.parse(latest.isoDate) ? cur : latest
  );

  return {
    primary,
    cluster: topCluster,
    sourceNames: [...new Set(topCluster.map((i) => i.sourceName))],
  };
}
