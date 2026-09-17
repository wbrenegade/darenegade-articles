import Anthropic from '@anthropic-ai/sdk';
import { ANTHROPIC_MODEL, SITE_NAME } from '../config.mjs';

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 70)
    .replace(/-$/, '');
}

/**
 * Asks Claude to write an ORIGINAL commentary/roundup piece about a story,
 * based only on headline + short RSS snippets (never full scraped text).
 * The model is explicitly instructed to attribute and link the sources,
 * not reproduce their wording, and to keep any Da Renegade tie-in natural.
 */
export async function writeArticle(story) {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const sourcesBlock = story.cluster
    .map((i) => `- Outlet: ${i.sourceName}\n  Headline: ${i.title}\n  Summary snippet: ${i.snippet || '(no snippet provided)'}\n  URL: ${i.link}`)
    .join('\n');

  const system = `You are the editorial voice behind the "News" section of ${SITE_NAME}'s official website, an independent hip-hop artist site. You write short, original commentary/analysis pieces reacting to real hip-hop and music-industry news for an audience of hip-hop fans.

Hard rules:
- Base your piece ONLY on the headlines/snippets provided. Never invent quotes, facts, or details not present in the provided material.
- Do not copy or closely paraphrase sentence structure from the snippets — write in your own original voice and analysis.
- Always credit the original outlet(s) by name in the body text, since the full story lives there, not here.
- If you connect this to Da Renegade or independent/underground hip-hop broadly, keep it to at most one brief, natural paragraph — never forced, never claiming Da Renegade was involved in the news story itself.
- Write for humans first: clear, punchy, no keyword-stuffing. Good SEO here means genuinely useful, well-structured writing, not repetition.
- Output ONLY valid JSON matching the schema below. No markdown fences, no commentary outside the JSON.

JSON schema:
{
  "seoTitle": string,       // <= 60 chars, compelling, no clickbait, includes the key subject
  "metaDescription": string,// 140-160 chars, plain sentence summarizing the piece
  "h1": string,             // on-page headline, can be slightly longer/punchier than seoTitle
  "excerpt": string,        // 1 sentence, ~120-160 chars, used as the listing-page teaser
  "tags": string[],         // 3-5 lowercase topical tags, e.g. "rap news", an artist name
  "bodyParagraphs": string[] // 4-7 paragraphs of plain text (no HTML), the article body
}`;

  const user = `Story to cover today (covered by ${story.sourceNames.join(', ')}):\n\n${sourcesBlock}\n\nWrite today's roundup piece now, as JSON only.`;

  const response = await client.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: 2000,
    system,
    messages: [{ role: 'user', content: user }],
  });

  const text = response.content.map((block) => (block.type === 'text' ? block.text : '')).join('').trim();
  const cleaned = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`Model did not return valid JSON: ${err.message}\n---\n${text}`);
  }

  const date = new Date(story.primary.isoDate);
  const dateSlug = date.toISOString().slice(0, 10);
  const slug = `${dateSlug}-${slugify(parsed.seoTitle || story.primary.title)}`;

  return { ...parsed, slug, publishedDate: date.toISOString(), sources: story.cluster.map((i) => ({ name: i.sourceName, url: i.link })) };
}
