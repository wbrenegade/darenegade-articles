import { SITE_URL, SITE_NAME } from '../config.mjs';

const NAV = `
  <nav class="nav" id="nav" aria-label="Main navigation">
    <div class="nav__container">
      <a href="/#hero" class="nav__logo" aria-label="Da Renegade home"><span class="nav__logo-text">DA RENEGADE</span></a>
      <button class="nav__toggle" id="navToggle" aria-label="Toggle navigation" aria-expanded="false"><span></span><span></span><span></span></button>
      <ul class="nav__links" id="navLinks" role="list">
        <li><a href="/ricochet/" class="nav__link">Ricochet</a></li>
        <li><a href="/#to-the-top" class="nav__link">New Album</a></li>
        <li><a href="/#music" class="nav__link">Music</a></li>
        <li><a href="/thug-too-much/" class="nav__link">Free Album</a></li>
        <li><a href="/news/" class="nav__link">News</a></li>
        <li><a href="/about/" class="nav__link">About</a></li>
        <li><a href="/epk" class="nav__link">Press / EPK</a></li>
        <li><a href="/#contact" class="nav__link nav__link--cta">Booking</a></li>
      </ul>
    </div>
  </nav>`;

const FOOTER = `
  <footer class="footer" role="contentinfo">
    <div class="footer__container">
      <div class="footer__top">
        <a href="/#hero" class="footer__logo">DA RENEGADE</a>
        <a href="/#to-the-top" class="btn btn--gold"><i class="fas fa-headphones" aria-hidden="true"></i> Preview To The Top</a>
      </div>
      <div class="footer__bottom">
        <p class="footer__copy">&copy; <span id="year"></span> Da Renegade. All rights reserved.</p>
        <nav class="footer__nav" aria-label="Footer navigation">
          <a href="/#music" class="footer__nav-link">Music</a>
          <a href="/news/" class="footer__nav-link">News</a>
          <a href="/about/" class="footer__nav-link">About</a>
          <a href="/epk" class="footer__nav-link">Press / EPK</a>
          <a href="/#contact" class="footer__nav-link">Booking</a>
        </nav>
      </div>
    </div>
  </footer>
  <script src="/js/main.js"></script>`;

const HEAD_ASSETS = `
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" media="print" onload="this.media='all'">
  <link rel="stylesheet" href="/css/style.css">
  <link rel="stylesheet" href="/css/news.css">
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🎤</text></svg>">

  <!-- Site Manager Analytics & Event Tracker -->
  <script
    src="https://collector.autologiq.net/tracker.js"
    data-site-key="site_6653157d0e00"
    data-collector="https://collector.autologiq.net"
    async>
  </script>`;

function esc(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function renderArticlePage(article) {
  const url = `${SITE_URL}/news/articles/${article.slug}/`;
  const title = `${article.seoTitle} | ${SITE_NAME} News`;
  const bodyHtml = article.bodyParagraphs.map((p) => `          <p>${esc(p)}</p>`).join('\n');
  const tagsHtml = article.tags.map((t) => `<span class="news-tag">${esc(t)}</span>`).join('\n            ');
  const sourcesHtml = article.sources
    .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a></li>`)
    .join('\n            ');

  const jsonLd = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: article.h1,
      description: article.metaDescription,
      datePublished: article.publishedDate,
      dateModified: article.publishedDate,
      image: `${SITE_URL}/images/da-renegade-og.jpg`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    },
    null,
    2
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(article.metaDescription)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${url}">

  <meta property="og:type" content="article">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(article.seoTitle)}">
  <meta property="og:description" content="${esc(article.metaDescription)}">
  <meta property="og:image" content="${SITE_URL}/images/da-renegade-og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Da Renegade, tattooed independent hip-hop artist, in an underground parking garage">
  <meta property="og:site_name" content="${SITE_NAME}">
  <meta property="article:published_time" content="${article.publishedDate}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(article.seoTitle)}">
  <meta name="twitter:description" content="${esc(article.metaDescription)}">
  <meta name="twitter:image" content="${SITE_URL}/images/da-renegade-og.jpg">
  <meta name="twitter:image:alt" content="Da Renegade, tattooed independent hip-hop artist, in an underground parking garage">

  <script type="application/ld+json">
${jsonLd}
  </script>
${HEAD_ASSETS}
</head>
<body>
${NAV}

  <main id="main-content">
    <header class="section news-article__header">
      <div class="section__container">
        <span class="section__label">DA RENEGADE NEWS</span>
        <h1 class="section__title news-article__title">${esc(article.h1)}</h1>
        <p class="news-article__meta">${formatDate(article.publishedDate)} &middot; Commentary &amp; Roundup</p>
        <div class="news-tags">
            ${tagsHtml}
        </div>
      </div>
    </header>

    <article class="section news-article__body">
      <div class="section__container news-article__content">
${bodyHtml}

        <aside class="news-sources" aria-label="Original sources">
          <strong>Original reporting:</strong>
          <ul>
            ${sourcesHtml}
          </ul>
        </aside>

        <div class="news-article__cta">
          <a href="/#to-the-top" class="btn btn--primary"><i class="fas fa-play" aria-hidden="true"></i> Hear Da Renegade</a>
          <a href="/news/" class="btn btn--secondary">More News</a>
        </div>
      </div>
    </article>
  </main>
${FOOTER}
</body>
</html>
`;
}

export function renderNewsIndex(articles) {
  const sorted = [...articles].sort((a, b) => Date.parse(b.publishedDate) - Date.parse(a.publishedDate));
  const visible = sorted.slice(0, 30);

  const cardsHtml = visible
    .map(
      (a) => `          <a href="/news/articles/${a.slug}/" class="news-card reveal">
            <span class="news-card__date">${formatDate(a.publishedDate)}</span>
            <h3 class="news-card__title">${esc(a.h1)}</h3>
            <p class="news-card__excerpt">${esc(a.excerpt)}</p>
            <span class="news-card__link">Read More <i class="fas fa-arrow-right" aria-hidden="true"></i></span>
          </a>`
    )
    .join('\n');

  const emptyState = `<p class="news-empty">New roundups are on the way — check back soon for the latest hip-hop and rap news, covered from Da Renegade's lane.</p>`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hip-Hop &amp; Rap News | ${SITE_NAME}</title>
  <meta name="description" content="Daily hip-hop and rap news roundups and commentary from ${SITE_NAME} — the latest stories from the culture, covered from an independent artist's lane.">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${SITE_URL}/news/">

  <meta property="og:type" content="website">
  <meta property="og:url" content="${SITE_URL}/news/">
  <meta property="og:title" content="Hip-Hop &amp; Rap News | ${SITE_NAME}">
  <meta property="og:description" content="Daily hip-hop and rap news roundups and commentary from ${SITE_NAME}.">
  <meta property="og:image" content="${SITE_URL}/images/da-renegade-og.jpg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Da Renegade, tattooed independent hip-hop artist, in an underground parking garage">
  <meta property="og:site_name" content="${SITE_NAME}">
${HEAD_ASSETS}
</head>
<body>
${NAV}

  <main id="main-content">
    <header class="section news-hero">
      <div class="section__container">
        <span class="section__label">THE CULTURE</span>
        <h1 class="section__title" id="news-heading">Hip-Hop &amp; Rap <span class="accent-red">News</span></h1>
        <p class="section__desc">Daily roundups and commentary on the biggest stories in hip-hop — covered from an independent artist's point of view.</p>
      </div>
    </header>

    <section class="section news-list" aria-labelledby="news-heading">
      <div class="section__container">
        <div class="news-grid">
${visible.length ? cardsHtml : `          ${emptyState}`}
        </div>
      </div>
    </section>
  </main>
${FOOTER}
</body>
</html>
`;
}
