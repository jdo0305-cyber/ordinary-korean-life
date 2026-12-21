# Ordinary Korean Life — Ordinary Daily Life in Korea (Cloudflare Pages ready)

**Ordinary Daily Life in Korea — Real Photos, Real Stories.**
An English-language photo journal about everyday life in Korea, written by an ordinary working family in Pohang: the morning routine, the neighborhood mart run, and Sunday afternoons with the kids.

Pure static HTML + CSS + a small vanilla JS file. No build step, no framework, no external fonts or trackers. Upload the folder as-is and it runs on Cloudflare Pages.

## Concept in one line

A regular Korean dad takes photos of his ordinary week → we turn each photo set into an English photo story: what's happening, why Koreans do it that way, what it costs.

## Writing standard (US audience)

- **Language**: US English (spelling, phrasing, and cultural comparisons familiar to US readers).
- **Currency**: Always pair Korean Won with approximate USD in parentheses, e.g., `₩10,000 (~$7)`.
- **Units**: Include US-friendly equivalents where helpful (e.g., `°C` with `°F`, `kg` with `lbs`, `m²` with `sq ft`).

## Folder structure

```
korea-local-guide/
├── index.html                                 Home: hero, 4 theme cards, 3 photo-story cards (filterable), quick answers, about + how-it-works
├── styles.css                                 All styles (responsive, dark header, editorial layout, .photo-slot placeholders)
├── app.js                                     Mobile menu, theme filter, reading progress, TOC highlight, contact mailto form, footer year
├── favicon.svg                                Site icon
├── assets/og-default.png                      Default Open Graph / Twitter image (1200×630)
├── about.html                                 About (AdSense required page)
├── contact.html                               Contact: email placeholder + form UI (AdSense required page)
├── privacy.html                               Privacy Policy incl. Google AdSense / third-party cookie disclosure + photo policy
├── terms.html                                 Terms of Use
├── guides/
│   ├── korean-office-worker-morning.html      7:30 AM in Korea: A Regular Dad's Morning Routine Before Work  (Morning & Commute)
│   ├── korean-mart-grocery-run.html           Inside a Neighborhood Korean Mart: What a Regular Family Actually Buys  (Home & Table)
│   └── weekend-with-kids-in-korea.html        Sunday Afternoon in a Korean City: Parks, Snacks, and Family Time  (Weekends & Family)
├── sitemap.xml                                For Google Search Console
├── robots.txt                                 Allow all + sitemap reference
├── preview-desktop.png                        QA screenshot (1280×800)
└── preview-mobile.png                         QA screenshot (390×844)
```

Themes (filter slugs used in `data-categories` / `?cat=`):
`morning-commute` · `home-table` · `work-neighborhood` · `weekends-family`

## Replacing the photo placeholders with real photos

Each sample story has 5–6 clean photo-slot placeholders (`<figure class="photo-slot ...">`). Every slot has an HTML comment right above it showing what to put in its place:

```html
<!-- PHOTO SLOT: swap for <figure class="photo"><img src="../assets/photos/morning-kitchen.jpg" alt="..."><figcaption>...</figcaption></figure> -->
<figure class="photo-slot ..."> ... </figure>
```

To use your own photo:

1. Put the image in `korea-local-guide/assets/photos/` (JPG/WebP, recommended 1600×1000 for wide slots, 1200×900 for 4:3 slots; strip location metadata if you don't want it public).
2. Replace the whole `<figure class="photo-slot ..."> … </figure>` block with:
   ```html
   <figure class="photo">
     <img src="../assets/photos/your-photo.jpg" alt="Describe what's in the photo" loading="lazy">
     <figcaption>Photo 02 — your caption here.</figcaption>
   </figure>
   ```
   (On `index.html` cards, use `src="assets/photos/..."` instead of `../assets/...`, or keep the card placeholder if you prefer.)
3. Update the reading/photo count in the article meta if needed ("Photo story · 6 photos").
4. The Home page cards also have a `photo-slot photo-slot--card` block at the top — replace it with `<figure class="photo"><img …></figure>` using `assets/photos/…`.

## Before you publish — 3 quick checks

1. **Site name.** Confirmed brand: **Ordinary Korean Life** (logo mark `OK`, logo text `Ordinary <em>Korean</em> Life`). To change it later, search and replace both `Ordinary Korean Life` and the logo markup in all `.html` files and README.
2. **Domain.** All canonical URLs, Open Graph tags, JSON-LD, `sitemap.xml` and `robots.txt` point to `https://ordinarykoreanlife.com`. If you ever change the domain, replace it everywhere:
   `sed -i 's|https://ordinarykoreanlife.com|https://your-new-domain.com|g' *.html guides/*.html sitemap.xml robots.txt`
3. **Contact email.** The site uses `hello@ordinarykoreanlife.com` (3 places in `contact.html`: link text, `mailto:` link, form `data-recipient`; also in `privacy.html` and `terms.html`). Make sure that mailbox exists before you submit to AdSense. The contact form opens the visitor's email app via `mailto:` — no backend needed.

## Deploy to Cloudflare Pages

**Option A — drag & drop (fastest, no Git)**
1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
2. Project name e.g. `ordinarykoreanlife` (gives you `ordinarykoreanlife.pages.dev`).
3. Drag the whole `korea-local-guide` folder (or upload it zipped) → **Deploy**.

**Option B — connect a Git repository (auto-deploy on push)**
- Build command: *(leave empty)*
- Build output directory: `/` (the folder that contains `index.html`)
- Framework preset: **None**

**Option C — CLI**
```bash
npx wrangler pages deploy korea-local-guide --project-name ordinarykoreanlife
```

**Custom domain:** Pages project → **Custom domains** → add `ordinarykoreanlife.com`. Cloudflare issues SSL automatically. The canonical URLs already use `https://ordinarykoreanlife.com`; redirect the `pages.dev` address (and `www` if you add it) to the apex domain.

## Google AdSense checklist

- [ ] Deploy the site and make sure `about`, `contact`, `privacy` and `terms` are reachable (footer and header) — they are.
- [ ] Make sure the `hello@ordinarykoreanlife.com` mailbox works (or change the address).
- [ ] Add the AdSense verification script to the `<head>` of every page (or inject it once via Cloudflare Pages → HTML transformations / snippet injection):
  ```html
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
  ```
- [ ] After approval, create `ads.txt` in this folder:
  ```
  google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
  ```
- [ ] Add ad units where you want them (after the key-points box, mid-story before an `<h2>`, above the related stories). The Privacy Policy already contains the required Google / third-party cookie disclosure and opt-out links.

## Adding a new photo story

1. Copy one file in `guides/` and replace the content (keep `<head>` meta, JSON-LD, breadcrumb, `.article-body`, sources and author box).
2. Update in the new file: `<title>`, description, canonical, `og:*`, JSON-LD URLs, H1, dek, date, read time, photo count.
3. In `index.html`, add a `<article class="guide-card cat-…">` with `data-categories="slug another-slug"` and update the story count in the hero facts.
4. Add the URL to `sitemap.xml`.
5. Update the "Keep reading" cards in the other stories if relevant.

## Notes

- No external requests: system fonts only (`-apple-system`, `Segoe UI`, Georgia etc.), so pages load fast anywhere.
- JS is progressive: with JavaScript disabled, all pages, links and content still work (the theme filter simply shows all cards).
- Prices and everyday details in the sample stories are dated **December 21, 2026** and sourced at the end of each story (KAMIS retail averages, Pohang city bus fare, Daiso price tiers, etc.).
