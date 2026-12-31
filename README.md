# Ordinary Korean Life — Ordinary Daily Life in Korea (Cloudflare Pages ready)

**Ordinary Daily Life in Korea — Real Photos, Real Stories.**
An English-language photo journal about ordinary family life in Korea — everyday routines and weekend and seasonal outings — written by an ordinary working dad in Pohang (byline: "J., a dad in Pohang").

Pure static HTML + CSS + a small vanilla JS file. No build step, no framework, no external fonts. Upload the folder as-is and it runs on Cloudflare Pages (or Cloudflare Workers static assets via `wrangler.jsonc`).

## Concept in one line

A regular Korean dad takes photos of his ordinary week → we turn each photo set into an English photo story: what's happening, why Koreans do it that way, what it costs.

## Writing standard (US audience)

- **Language**: US English (spelling, phrasing, and cultural comparisons familiar to US readers).
- **Currency**: Always pair Korean Won with approximate USD in parentheses, e.g., `₩10,000 (~$7)`.
- **Units**: Include US-friendly equivalents where helpful (e.g., `°C` with `°F`, `kg` with `lbs`, `m²` with `sq ft`).

## Folder structure

```
korea-local-guide/
├── index.html                                 Home: hero, featured photo story, about + how-it-works
├── styles.css                                 All styles (responsive, dark header, editorial layout)
├── app.js                                     Mobile menu, reading progress, TOC highlight, legacy mailto form handler, footer year, visitor counter
├── favicon.svg                                Site icon
├── assets/og-default.png                      Default Open Graph / Twitter image (1200×630)
├── assets/photos/jeju-spring-01.jpg … 08.jpg  Real family photos used in the Jeju spring story
├── about.html                                 About (AdSense required page)
├── contact.html                               Contact: Instagram DM (@ordinary.korean.life); email to return once a domain mailbox is live
├── privacy.html                               Privacy Policy incl. photo policy and conditional (future) advertising disclosure
├── 404.html                                   Styled 404 page (Cloudflare assets not_found_handling: 404-page)
├── terms.html                                 Terms of Use
├── guides/
│   └── korean-family-jeju-spring.html         Late March in Jeju: Korea's Earliest Camellias, Canola Fields & Volcanic Coast
├── sitemap.xml                                For Google Search Console
├── robots.txt                                 Allow all + sitemap reference
├── wrangler.jsonc                             Cloudflare Workers static-assets config
└── preview-*.png                              QA screenshots (local only, gitignored)
```

Navigation is intentionally simple: **Home · Stories · About · Contact**. Category menus and theme filters are paused for now so the site stays clean while the story list is short; when there are enough posts, they can be added back on top of the existing card grid.

## Adding a new photo story

1. Copy `guides/korean-family-jeju-spring.html` and replace the content (keep `<head>` meta, JSON-LD, breadcrumb, `.article-body`, sources and author box).
2. In the new file, update: `<title>`, description, canonical, `og:*`, JSON-LD URLs, H1, dek, `Photographed <Month Year> · Published <date>` line, read time, photo count, and the `← Back to all stories` link. Use **extensionless clean URLs** (`/guides/<slug>`, `/about`, `/contact`, `/privacy`, `/terms`, `/`) for canonical, `og:url`, JSON-LD and internal links — Cloudflare 307-redirects `.html` paths.
3. Put the processed photos in `assets/photos/` (JPG/WebP, longest side 1,600 px, EXIF/GPS metadata removed; blur any faces and license plates you would not publish).
4. In `index.html`, add an `<article class="guide-card">` inside `.card-grid` with a `<figure class="photo">` lead image, `<h3><a href="/guides/…">`, summary and `.card-foot`. The newest story uses `guide-card--featured` so it spans the row and lays the photo beside the text; when more stories arrive, move that class to the newest card (or drop it) and let the grid show three cards per row.
5. Add the URL to `sitemap.xml`.
6. If you link to another story from inside a new story, add a "Keep reading" card or link back to `/#stories`.

## Before you publish — 3 quick checks

1. **Site name.** Confirmed brand: **Ordinary Korean Life** (logo mark `OK`, logo text `Ordinary <em>Korean</em> Life`). To change it later, search and replace both `Ordinary Korean Life` and the logo markup in all `.html` files and README.
2. **Domain.** All canonical URLs, Open Graph tags, JSON-LD, `sitemap.xml` and `robots.txt` point to the live Workers URL `https://ordinary-korean-life.jdo0305.workers.dev`. If you ever move to a custom domain, replace it everywhere:
   `sed -i 's|https://ordinary-korean-life.jdo0305.workers.dev|https://your-new-domain.com|g' *.html guides/*.html sitemap.xml robots.txt`
3. **Contact.** Until a custom domain mailbox is connected, the contact page and legal pages point visitors to Instagram DM **@ordinary.korean.life** (the old `hello@ordinarykoreanlife.com` address bounces — do not restore it until the domain exists). When email returns, update `contact.html`, `privacy.html` and `terms.html` together.

## Deploy

This folder is deployed as Cloudflare Workers static assets from GitHub `jdo0305-cyber/ordinary-korean-life` — pushing to `main` redeploys automatically at `https://ordinary-korean-life.jdo0305.workers.dev/`.

For a manual deploy:

```bash
npx wrangler deploy
```

(For Cloudflare Pages instead: build command empty, output directory `/`, framework preset None.)

## Google AdSense checklist

- [ ] Make sure the contact route works (currently Instagram DM; an email mailbox once the domain is live).
- [ ] Add the AdSense verification script to the `<head>` of every page (or inject it once via Cloudflare).
  ```html
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
  ```
- [ ] After approval, create `ads.txt` in this folder:
  ```
  google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
  ```
- [ ] Add ad units where you want them (after the key-points box, mid-story before an `<h2>`, above the related link). The Privacy Policy already contains the required Google / third-party cookie disclosure and opt-out links.

## Notes

- No external requests for assets: system fonts only (`-apple-system`, `Segoe UI`, Georgia etc.), so pages load fast anywhere. The footer visitor counter calls `abacus.jasoncameron.dev` from the browser.
- Analytics: `analytics.js` loads Microsoft Clarity and Google Analytics 4, except for visitors in the EEA, the UK and Switzerland (there is no consent banner). New pages need only `<script defer src="/analytics.js"></script>`; never paste the Clarity or gtag snippets inline.
- JS is progressive: with JavaScript disabled, all pages and links still work.
- Prices and everyday details in the stories are dated and sourced at the end of each story.
