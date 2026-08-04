# GEO + SEO Audit Report: TheInstaViewer

**Audit date:** 4 August 2026

**Website:** https://theinstaviewer.com/

**Business type:** Free web tool / publisher hybrid

**Primary evidence:** Google Search Console, Semrush, live production HTML/headers, robots.txt, sitemap, llms.txt and local Next.js source

## Executive Summary

TheInstaViewer rank kar sakti hai aur already meaningful visibility generate kar rahi hai: GSC ke 28-day period mein 1.01M impressions aur 7.07K clicks aaye. Website server-rendered/static HTML, valid indexable pages, working sitemap, hreflang, HTTPS aur strong answer-style homepage content provide karti hai. Lekin current growth ko five major issues suppress kar rahe hain: competitor-brand intent mismatch, 47 poor mobile Core Web Vitals URLs, low-quality/spam-heavy backlink anchors, weak brand/entity authority, aur inconsistent/future-dated editorial content. Google Search Console mein koi manual action ya security issue nahi mila, is liye current state recoverable hai aur ranking potential strong hai—magar traffic quality aur trust signals ko systematically improve karna hoga.

## Overall GEO Readiness Score: 46/100 — Poor

| Category | Score | Weight | Weighted score |
|---|---:|---:|---:|
| AI Citability | 64/100 | 25% | 16.0 |
| Brand Authority | 10/100 | 20% | 2.0 |
| Content E-E-A-T | 42/100 | 20% | 8.4 |
| Technical GEO/SEO | 62/100 | 15% | 9.3 |
| Schema & Structured Data | 52/100 | 10% | 5.2 |
| Platform Optimization | 49/100 | 10% | 4.9 |
| **Overall** | | | **45.8 → 46/100** |

Technical score ko live GSC field data ki wajah se 80 se 62 adjust kiya gaya: 47 mobile URLs poor aur zero good URLs hain. Is field evidence ko code-level estimates par priority di gayi.

## Can the Website Rank?

**Haan.** Evidence:

- Average position 8.6 hai; Google pages ko discover aur rank kar raha hai.
- 97 sitemap URLs checked, sab HTTP 200 return kar rahe hain.
- Homepage aur sampled pages ka meaningful content initial HTML mein present hai; crawler ko JavaScript execute karna zaroori nahi.
- Canonical, hreflang, HTTPS aur redirect normalization generally healthy hain.
- GSC manual actions: **No issues detected**.
- GSC security issues: **No issues detected**.

Ranking ka main challenge indexability nahi, balki relevance, click intent, user experience, trust aur authority hai.

## Search Console CTR Diagnosis

| Segment | Clicks | Impressions | CTR | Position |
|---|---:|---:|---:|---:|
| Last 28 days | 7.07K | 1.01M | 0.7% | 8.6 |
| Query `anonyig` | 1,913 | 439,808 | 0.4% | 6.7 |
| Page `/tr/` | 3,232 | 602,447 | 0.5% | 7.2 |
| Turkey | 3,274 | 606,271 | 0.5% | 7.2 |
| Mobile | 5,913 | 910,564 | 0.6% | 8.1 |

Approximately 43.5% impressions competitor query `anonyig`, 59.6% Turkish homepage, 60% Turkey aur 90.2% mobile se aaye. Old Turkish title/H1 AnonyIG se start hota tha, is liye Google ne competitor-brand query ke saath strong association banayi. User official AnonyIG result expect karta tha aur TheInstaViewer snippet skip karta tha. Generic Turkish keywords ka Semrush position range 10–19 bhi low click volume explain karta hai.

The Turkish title, description, H1, hero copy aur image alt locally fix, build, deploy aur live verify ho chuke hain. GSC recrawl request reCAPTCHA error ki wajah se pending hai; page pehle se indexed hai.

## Critical and High-Priority Findings

### P0 — Mobile Core Web Vitals

GSC field data, last update 2 August 2026:

- Mobile: **47 poor URLs**, CLS greater than 0.25.
- Mobile: same 47 URLs, INP longer than 200ms.
- Mobile good URLs: 0.
- Desktop: 47 URLs need improvement, CLS greater than 0.1.
- Desktop good URLs: 0.

This is especially important because 90% search impressions mobile se aati hain. Raw homepage mein 45 images hain; sirf one image par literal width attribute observed tha. Unreserved image/ad/media space layout shifts ka probable contributor hai. Actual CLS attribution ke liye affected URL group aur browser performance trace inspect karna hoga.

### P0 — Backlink Quality and Anchor Spam

Semrush snapshot:

- Referring domains: approximately 185.
- Backlinks: approximately 480.
- Authority Score observed earlier: 32.
- Top spam anchor 1: `telegram @seo_anomaly - seo backlinks, pbn, traffic boost, link indexing` — 120 backlinks.
- Top spam anchor 2: `tg @masslinker | software to publish backlinks yourself` — 75 backlinks.

These two anchors alone represent approximately 195/480 links, or 40.6% of the Semrush backlink count.

GSC reports only 81 external links. Seventy-five point to the homepage. Top linking sites include `mummyfever.co.uk` (25) and `pierfishing.com` (8), which are not topically aligned with an Instagram viewer tool. Top linking text includes `madiha zeeshan`, another weak topical/brand signal.

**Interpretation:** Backlink profile empty nahi, magar authority/topical quality weak hai. Google manual action nahi hai. Disavow file blindly create na karein. Pehle full link export, domain-level manual classification, link acquisition history aur possible negative-SEO pattern review karein. Disavow tab consider karein jab manipulative links site owner/agency ne banaye hon, removal practical na ho, ya manual-action risk supported ho.

### P0 — Editorial Trust and Date Integrity

Content E-E-A-T score: 42/100.

- Live blog index par multiple December 2026 dates show hoti hain, jab audit date August 2026 hai.
- Same articles ke local JSON-LD mein kuch 2025 dates hain.
- Author names TheInstaViewer, Admin, Faria/Fariya aur Zeeshan ke darmiyan inconsistent hain.
- Named author bios, credentials, profile URLs aur reviewer information missing hain.
- First-person experience claims organization/Admin bylines ke neeche publish hain, speaker/provenance clear nahi.
- Statistics aur platform claims often primary sources ke baghair hain.
- Public quality failure example: `hi kr do ng` gibberish excerpt.
- Tangential topics such as name generators, Morocco education, Delta Executor aur PC optimization topical authority dilute karte hain.

### P0/P1 — Production Robots Blocks AI Crawlers

Live robots.txt explicitly disallows GPTBot, ClaudeBot, Google-Extended, Amazonbot, Applebot-Extended, Bytespider, CCBot aur Meta external agent. Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User aur PerplexityBot wildcard allow inherit karte hain unless Cloudflare applies another layer.

Traditional Google ranking blocked nahi hai, lekin ChatGPT/Claude direct citation/retrieval aur some AI ecosystem visibility reduce hoti hai. Local `app/robots.js` aur production behavior differ karte hain; Cloudflare Managed Content Signals effective source lagta hai.

### P1 — Missing Production Security Headers

Live responses mein HSTS, CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy aur Permissions-Policy absent mile. `public/_headers` file mein configuration hai, lekin current cPanel/Cloudflare host us format ko apply nahi kar raha. Apache `.htaccess` ya Cloudflare response-header rules mein headers implement karein.

### P1 — Broken Schema Entity Graph

Schema score: 52/100.

- Inner pages `#organization` aur `#website` IDs reference karte hain, homepage un IDs ko declare nahi karta.
- English homepage tool ko SoftwareApplication/WebApplication consistently declare nahi karta.
- Turkish page only WebApplication + FAQPage; shared Organization, WebSite, WebPage aur BreadcrumbList missing.
- “Mastering Instagram SEO” article `mainEntityOfPage` ko wrong `/blog/7.html` URL deta hai.
- `/check-insta-page` no schema ke saath homepage canonical use karta hai.
- Author Person entities unverifiable/incomplete hain; TheInstaViewer kabhi incorrectly Person typed hai.
- Future ImageObject upload date `2026-10-02` aur unsupported claims (`private viewer`, `join millions`, `#1`) trust mismatch create karte hain.
- FAQPage visible content se aligned hai, magar Google rich result expect na karein; eligibility restricted hai.

## Social Sharing and Brand Presence

### What Is Working

Turkish homepage par:

- `og:title`, `og:description`, `og:url`, `og:image` present.
- `twitter:card=summary_large_image`, title, description and image present.
- OG image HTTP 200, WebP, cache-enabled.
- Facebook, Instagram aur X official links present.
- Homepage schema sameAs mein X, Facebook, Instagram and Pinterest reported.

### Problems

- Current OG image is 1024×1024 square. A dedicated 1200×630 social card is preferable for consistent large-card cropping.
- English blog index has no `og:image` or `twitter:image`; individual sampled articles generally have images.
- About and Instagram Downloader pages lack complete OG URL/type alignment.
- No meaningful LinkedIn company, YouTube, Reddit, Wikipedia or Wikidata entity presence found.
- Sparse third-party mentions are mostly low-authority/self-promotional. One spam-watch association is a reputational warning.
- Brand naming alternates between `TheInstaViewer` and `The Insta Viewer`.

**Social sharing verdict:** Meta-tag implementation homepage par functional hai; main issue sharing mechanics nahi, authority/distribution aur consistent entity identity hai.

## AI Platform Readiness

| Platform | Score | Status | Main gap |
|---|---:|---|---|
| Google AI Overviews | 76 | Good | Authority, sources, field UX |
| ChatGPT Web Search | 43 | Fair | Entity graph and crawler policy |
| Perplexity | 34 | Poor | Community validation, original research, freshness |
| Google Gemini | 48 | Fair | Google ecosystem/entity evidence, YouTube |
| Bing Copilot | 45 | Fair | Bing WMT, IndexNow, LinkedIn/entity evidence |

Homepage direct answers, headings, lists, comparison table, steps aur FAQs AI extraction ke liye strong hain. Citability score 64/100. Weakness original data, credible citations, author expertise aur independent corroboration hai.

## Technical Strengths

- Full server-rendered/static HTML.
- HTTPS and Cloudflare CDN.
- Gzip compression.
- Direct TTFB samples approximately 190–202 ms.
- Valid sitemap with 97 URLs; all checked URLs returned 200.
- Correct canonical/hreflang foundation across ten locales plus x-default.
- HTTP→HTTPS, www→non-www and `/en/`→`/` one-hop normalization.
- No erroneous X-Robots-Tag.
- Responsive viewport, WebP assets and extensive lazy loading.
- `llms.txt` exists and is useful.

## Medium and Low Issues

- `llms-full.txt` returns 404.
- llms.txt links Portuguese as `/pt/` while site uses `/pt-BR/`.
- Homepage head has approximately 14 stylesheet links and 12 script/external resources.
- Images often lack explicit width/height/aspect-ratio reservation.
- Blog index social image missing.
- No verified IndexNow implementation or Bing validation tag.
- Breadcrumb schema coverage weak.
- Homepage lacks visible tested/updated date, named reviewer and primary citations.
- Homepage and downloader overlap on download intent, creating cannibalization risk.
- Cookie Policy appears as text but not consistently linked to a dedicated route.

## Prioritized Action Plan

### Week 1 — Ranking Blockers

- [ ] Use GSC CWV drilldown and Chrome trace to identify CLS elements across the 47-URL group.
- [ ] Add explicit image dimensions/aspect-ratio and reserve ad/result/widget space.
- [ ] Reduce INP work: audit large event handlers, third-party scripts and viewer initialization.
- [ ] Correct all future dates, schema dates and visible chronology.
- [ ] Export complete backlink/referring-domain/anchor data from GSC and Semrush.
- [ ] Classify links as natural, irrelevant, spam or owner-built; do not disavow automatically.
- [ ] Retry GSC recrawl for `/tr/` after manual reCAPTCHA verification.

### Week 2 — Trust and Schema

- [ ] Define stable `#organization`, `#website` and `#softwareapplication` IDs.
- [ ] Reference those IDs consistently across locale, about, tool and article schemas.
- [ ] Fix incorrect article `mainEntityOfPage`, canonical, image and date mismatches.
- [ ] Create named author pages with bios, experience, role, worksFor and genuine sameAs.
- [ ] Publish editorial, corrections, AI-use and source-review policies.
- [ ] Rewrite or remove unattributed first-person/transcript content and gibberish.
- [ ] Apply security headers at Apache/Cloudflare layer.

### Week 3 — Content and CTR

- [ ] Separate viewer and downloader keyword ownership.
- [ ] Consolidate repetitive marketing articles and prune/noindex tangential content.
- [ ] Add primary Meta/Instagram Help/Terms citations where claims depend on platform behavior.
- [ ] Publish a transparent tool methodology, limitations and change log.
- [ ] Build Turkish topic clusters around generic viewer intent rather than competitor brand intent.
- [ ] Add complete OG/Twitter images to blog index and trust/tool pages.

### Week 4 — Authority and AI Visibility

- [ ] Decide Cloudflare AI crawler policy; explicitly allow citation crawlers if desired.
- [ ] Fix llms.txt `/pt-BR/` link and add llms-full.txt.
- [ ] Establish real LinkedIn company and YouTube profiles, then add to sameAs.
- [ ] Configure Bing Webmaster Tools, sitemap and IndexNow.
- [ ] Publish original quarterly viewer reliability/privacy benchmark with reproducible methodology.
- [ ] Earn relevant editorial/tool-comparison links; stop bulk/PBN/promotional link drops.

## Measurement Plan

Track weekly:

- Non-AnonyIG Turkish clicks, impressions and CTR.
- Generic Turkish keyword positions 1–3, 4–10 and 11–20.
- GSC mobile/desktop good, needs-improvement and poor URL counts.
- CLS and INP field-group validation status.
- New referring domains by topical relevance and authority, not only count.
- Branded searches and independent mentions.
- Viewer successful-search rate and failures.
- Google/Bing indexed pages and crawl errors.
- AI referral traffic and citations where measurable.

## Final Verdict

Website rank kar sakti hai aur current visibility proves that Google understands/indexes it. Abhi koi manual action ya security penalty nahi. Main ranking ceiling backlinks ki count nahi, balki **mobile CLS/INP, low-quality backlink profile, content trust defects, weak entity authority aur schema inconsistency** hai. In issues ko priority order mein fix karne se impressions ko qualified clicks mein convert karne aur generic non-competitor keywords par sustainable ranking improve karne ka realistic path hai. No specific ranking or traffic increase can be guaranteed.
