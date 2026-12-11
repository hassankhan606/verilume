# Verilume

Know what's true, instantly.

Verilume is a free, private search tool. It searches four public knowledge
sources at once, scores every source for trust, shows the evidence with links,
and flags results that give different numbers.

Live: https://verilume.itxhassankhan45.workers.dev

## What it does

- Searches Wikipedia, OpenAlex (research papers), Open Library (books) and
  Hacker News (community) at the same time.
- Gives every source a trust score from 0 to 100 (High, Medium or Low).
- Writes a short answer from the best matching sentences, with numbered
  citations that link to the sources.
- Flags a "possible contradiction" when two sources give different numbers
  about the same thing.
- Lets you filter sources by type, copy a shareable link, and reopen
  recent searches.
- Works as an installable app (PWA) with light and dark mode.

## How the trust score works

The score is a simple rule-based estimate, not a guarantee of truth.

- Research papers start at 80 and gain points for more citations.
- Wikipedia starts at 78.
- Books start at 68.
- Community posts start at 42, with a bonus for popular posts and
  .gov or .edu sites.

The "answer" and "contradiction" features use keyword matching and number
comparison in the browser. They are not a language model and can be wrong.

## Privacy

- No account, no sign-up, no tracking code, no backend.
- Searches go directly from your browser to the public APIs above.
- Recent searches are stored only in your own browser (localStorage).

## Files

index.html             Page structure, SEO and social tags
style.css              Design (light and dark theme)
app.js                 Search, scoring, answer and contradiction logic
sw.js                  Service worker (offline app shell, caching)
manifest.webmanifest   Install settings for the PWA
logo.svg               Logo
icon-192.png           App icon
icon-512.png           App icon
icon-maskable-512.png  Android adaptive icon
og-image.png           Preview image for social sharing (1200x630)
robots.txt             Search engine rules
sitemap.xml            Sitemap

## Run locally

Browsers block some features from file:// pages, so use a local server:

    python3 -m http.server 8000

Then open http://localhost:8000

## Deploy

Upload all files to any static host (Cloudflare Workers/Pages, GitHub Pages,
Netlify). HTTPS is required for the install button and offline mode.

After you change files, increase the cache name in sw.js (for example
verilume-v4 to verilume-v5) so returning visitors get the update.

If you move to a new domain, replace the old address in index.html,
robots.txt and sitemap.xml.

## Limits

- Only four sources are searched, mostly English-language content.
- Search quality depends on those public APIs, which can be slow or
  unavailable.
- Trust scores and contradiction flags are automatic estimates. Always open
  the sources yourself.
- Do not use it alone for medical, legal or financial decisions.

## Data sources

Wikipedia, OpenAlex, Open Library and Hacker News (Algolia) public APIs.
Each belongs to its owners and has its own terms of use.

## Fonts

Inter, loaded from Google Fonts. If it can't load, the system font is used.
