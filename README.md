# Da Renegade — Official Website

Dark & gritty hip-hop artist site for **darenegade.com**

---

## Files

```
darenegade-website/
├── index.html      ← Main site (all sections)
├── 404.html        ← Custom 404 page (GitHub Pages picks this up automatically)
├── robots.txt      ← Tells search crawlers to index the site
├── sitemap.xml     ← Helps Google find your pages
├── css/style.css   ← All styling
├── js/main.js      ← Nav, animations, form
└── images/         ← Put your artist photo here as "artist-photo.jpg"
```

---

## Step 1 — Fill in your real links

Open `index.html` and replace every `REPLACE_WITH_*` placeholder:

| Placeholder | Replace with |
|---|---|
| `REPLACE_WITH_SPOTIFY_ID` | Your Spotify artist ID (from your Spotify URL) |
| `REPLACE_WITH_APPLE_ID` | Your Apple Music artist ID |
| `REPLACE_WITH_SOUNDCLOUD` | Your SoundCloud username |
| `REPLACE_WITH_YOUTUBE` | Your YouTube handle (e.g. `DaRenegade`) |
| `REPLACE_WITH_INSTAGRAM` | Your Instagram handle |
| `REPLACE_WITH_TWITTER` | Your Twitter/X handle |
| `wbrenegade420@gmail.com` | Your real booking email |

Also update the **Latest Drop** section with your actual song/album title.

---

## Step 2 — Add your artist photo

Drop your photo into the `images/` folder and name it `artist-photo.jpg`.
Best size: **800×1000px** (portrait orientation).

---

## Step 3 — Deploy to GitHub Pages (free)

1. Go to [github.com](https://github.com) → Sign in or create account
2. Click **New repository** → name it anything (e.g. `darenegade-site`)
3. Upload all these files to the repo (drag & drop in the browser works)
4. Go to repo **Settings** → **Pages** → Source: `main` branch, `/ (root)`
5. Your site goes live at `https://yourusername.github.io/darenegade-site`

---

## Step 4 — Connect your custom domain (darenegade.com)

### In GitHub Pages settings:
1. **Settings** → **Pages** → **Custom domain** → type `darenegade.com` → Save
2. Check "Enforce HTTPS" (free SSL)

### In your domain registrar (GoDaddy, Namecheap, etc.):

Add these **A records** pointing to GitHub's IPs:
```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

Add a **CNAME record**:
```
Name:  www
Value: yourusername.github.io
```

DNS changes take 10–60 minutes to kick in.

---

## Step 5 — Submit to Google Search Console (SEO)

1. Go to [search.google.com/search-console](https://search.google.com/search-console)
2. Add property → URL prefix → `https://darenegade.com`
3. Verify ownership (easiest: HTML tag method — paste the tag into `index.html` `<head>`)
4. Submit your sitemap: `https://darenegade.com/sitemap.xml`

---

## Contact Form

The contact form currently shows a simulated response. To make it actually send emails:

**Option A — Formspree (free, easiest):**
1. Sign up at [formspree.io](https://formspree.io)
2. Create a form → get your form endpoint URL
3. In `js/main.js` replace the `setTimeout` mock with:
```js
fetch('https://formspree.io/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name, email, message })
}).then(() => {
  showFormMessage('Message sent!', 'success');
  contactForm.reset();
});
```

---

## Automated Hip-Hop News Roundup

`/news/` is a self-updating section: a daily GitHub Action reads real RSS feeds from Billboard, XXL, Rolling Stone and Pitchfork, finds the story getting the most cross-outlet coverage, and has Claude write an **original commentary/roundup** article about it (never a scrape or rewrite of the source text — only headlines + short RSS summaries go in, and every article credits and links its sources). This is deliberately *not* a scrape-and-republish bot: Google's spam policies specifically penalize auto-generated/scraped content, and a small artist site doing that risks a domain-wide ranking penalty instead of the visibility this is meant to build.

**One-time setup:**
1. Point `origin` at a real GitHub repo (it's currently the placeholder `YOURGITHUBUSERNAME`) and enable GitHub Pages on it, per Step 3 above.
2. In the repo's **Settings → Secrets and variables → Actions**, add a secret named `ANTHROPIC_API_KEY` (get one at [console.anthropic.com](https://console.anthropic.com)).
3. That's it — `.github/workflows/daily-news.yml` runs daily at 14:00 UTC, and can also be triggered manually from the **Actions** tab (**Run workflow**) to test it.

**Run it locally** (e.g. to preview before relying on the schedule):
```
ANTHROPIC_API_KEY=sk-... npm run news:generate
```
If no un-covered story is found in the last 72 hours, it logs that and exits without publishing — it never forces out a low-quality article just to hit "daily."

**On indexing:** Google retired its sitemap ping endpoint in 2023, and its Indexing API is restricted by Google's own terms to job-posting/livestream pages — using it for regular articles violates that policy and isn't reliable anyway. So the pipeline does the things that actually work for Google: it keeps `sitemap.xml` and each article's metadata fresh so Googlebot's normal crawl (already pointed at the sitemap via `robots.txt`) picks new pages up quickly, plus it pings [IndexNow](https://www.indexnow.org/) (Bing, Yandex and others) for instant discovery there. For Google specifically, the fastest path for a brand-new page is still manually using **Search Console → URL Inspection → Request Indexing** the first few times.

---

## SEO Checklist (already built in)

- [x] Title tag optimized for "Da Renegade hip-hop artist"
- [x] Meta description
- [x] Open Graph tags (Facebook, Discord previews)
- [x] Twitter Card tags
- [x] JSON-LD structured data (MusicGroup schema)
- [x] Canonical URL
- [x] robots.txt
- [x] sitemap.xml
- [x] Semantic HTML5 (header, main, section, footer)
- [x] Proper heading hierarchy (one H1 per page)
- [x] Alt text on images
- [x] Mobile responsive
- [x] HTTPS ready (GitHub Pages provides free SSL)
- [x] Fast load (no heavy frameworks)
- [ ] Submit to Google Search Console (do this after going live)
- [ ] Add your real streaming links so Google indexes them
