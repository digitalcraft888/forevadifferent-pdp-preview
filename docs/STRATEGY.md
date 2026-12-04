# ForevaDifferent – Product page redesign: thinking, research and decisions

Live preview (NL default, EN at `/en/`): https://digitalcraft888.github.io/forevadifferent-pdp-preview/
Delivery: custom standalone build in `site/` (see `site/README.md`). The earlier Shopify-theme version is kept in the private repo (`theme/`).

## 1. What I found in the current page
The existing product template was a standard Dawn `main-product` with six pasted custom-liquid blocks (reviews badge, value row, trust box, hardcoded **English** shipping/returns text). Problems:
- Copy was hardcoded in English inside blocks, so a language switch could never translate it.
- The language selector was hidden in the header (only in the footer).
- Weak hierarchy: stars, title, price, USPs and accordions all competed at the same weight; no size help (an app block hid it), no cross-sell, no delivery promise.
- Brand was only visible in the photo; the page itself was generic.

## 2. Dutch market research (what I used, and how reliable it is)
| Finding | Source | Design decision |
|---|---|---|
| iDEAL = **71%** of Dutch online purchases (2025), cards 8%, Klarna 4% and growing; 41% of online purchases are on a smartphone. iDEAL is moving to Wero (rollout from 2026, complete by end-2027). | [Betaalvereniging 2025](https://www.betaalvereniging.nl/en/news/more-online-product-purchases-less-spending-on-travel-and-events-in-2025/) | Payment methods shown in the buy box (iDEAL first), mobile-first layout, sticky add-to-cart bar. Wero/iDEAL itself is configured in your Shopify payments, not in the theme. |
| 3 in 4 Dutch shoppers abandon if their preferred delivery and returns options are missing; clothing barriers are shipping cost and return fees. | [DHL eCommerce NL report 2025](https://www.dhl.com/content/dam/dhl/local/global/dhl-ecommerce/documents/pdf/g0-ecs-insights-country-report-netherlands-2025.pdf) | Shipping and return costs are stated **before** add-to-cart ("Retourkosten €6,95") plus a delivery date range. |
| 72% buy sooner from a shop with a trust mark (Thuiswinkel Waarborg); reviews are the most influential trust factor; fake reviews are a known consumer worry. | [Thuiswinkel/TNS NIPO via ID.nl](https://id.nl/huis-en-entertainment/computer-en-gaming/desktops-en-monitoren/consument-vindt-webwinkel-met-keurmerk-betrouwbaar), [Consumentenbond](https://www.consumentenbond.nl/online-kopen/keurmerken-webwinkels) | Social proof only from real sources (Trustpilot link, the existing "1.000+" claim, optional rating metafield). No invented reviews or counters. Trust-mark slot recommended once you are certified. |
| Competitor signals (homepages only; their product pages rate-limited me): icon-amsterdam shows free shipping threshold, "order before 23:00, next-day delivery", Klarna and a language selector; hang-eleven shows "shipped same day before 11 PM", free shipping tier, Trustpilot. | [icon-amsterdam.com](https://icon-amsterdam.com/), [hang-eleven.com](https://hang-eleven.com/) | Cut-off + delivery estimate, free-shipping meter, Klarna line, header language toggle. |

**Honest limits:** I found no Dutch survey that isolates *fashion* shoppers, and the competitor product pages could not be read, so those pages were not analysed in depth. DHL figures are cross-market vendor research. Treat the research as directional and validate with your own analytics.

## 3. Design direction
- **Brand device:** your garment label (ART / 100% PURE SH\*T / FOREVA DIFFERENT / SIZE : XL). It becomes the page's UI language: ticket chip above the title, bordered cells, pink only as accent, the label recreated in the story section. Nothing decorative that isn't from the brand.
- **Palette:** ink black, paper white, warm grey, and the label pink (`#d86fb5`; darker `#a3317f` for text so it passes contrast).
- **Type:** theme heading font (Archivo, uppercase, tight tracking) for headings; theme body font for reading. Square corners, 1.5px black hairlines (matches your theme's `radius: 0`).
- **Imagery:** studio front, pink editorial, dark studio, label close-up, sleeve close-up, generated from your single product photo (cut-out, new backgrounds, shadows, crops). Desktop: 2-column editorial grid with a sticky buy box. Mobile: swipe gallery with counter and progress bar.

## 4. Page structure and why each element sits where it does
1. **Gallery left / sticky buy box right (desktop)** – the CTA stays visible while people study details; mobile order is image → title/price → size → CTA.
2. **Title, price, VAT note, Klarna line, 3 bullets** – price with "Incl. btw" and "verzendkosten vooraf" answers the first Dutch objection (hidden costs) before scrolling.
3. **Size selector with sold-out hatch, real low-stock dot, fit advice and size guide** – returns cost €6,95, so *preventing* wrong-size orders is the best return lever. Size guide has a height/weight finder that selects the size for the shopper. The CTA reads "Kies je maat" until a size is chosen, and a missed click shakes the size row instead of failing silently.
4. **CTA with price in the button** – "In winkelmand · €69,95".
5. **Free-shipping meter** (threshold €100 NL, from your policy) – the primary AOV nudge: "Nog €30,05 tot gratis verzending".
6. **Payment row, delivery date range with cut-off, 4 USPs** – directly under the CTA, where doubt peaks. Returns are stated truthfully (14 days, fee €6,95); I did not write "free returns".
7. **Complete-the-look bundle** – beneath trust elements, so it does not compete with the main CTA. Checkboxes + size selects, one click adds all, drawer opens.
8. **Accordions** (description, material & care, fit, shipping & returns) – information structure customers expect; collapsed to keep the page short.
9. **Below the fold, as separate editor-ready Shopify sections** (reorder or remove in the theme editor):
   - `fd-pdp-trust`: 4-up trust strip (shipping, returns, secure payment, help).
   - `fd-pdp-anchors`: sticky section nav (Details · Fit · Ordering · Reviews · FAQ) with active state.
   - `fd-pdp-details`: close-up features, a **fit guide** (closer / intended / extra baggy: one-glance size decision) and specs.
   - `fd-pdp-process`: "how ordering works" in 4 steps (order, ship, receive, return); it answers risk questions right before the reviews.
   - `fd-pdp-story`: brand story with the label motif.
   - `fd-pdp-reviews`: review summary, star distribution, % recommend, **fit meter** (runs small / true / large), rating filter, show-more, size + height per review.
   - `fd-pdp-faq`: FAQ with FAQPage structured data and a contact card.
   - `fd-pdp-related`: recommended products.
10. **Sticky add-to-cart bar (mobile)** – appears once the main button scrolls away.

### Reviews: how they work, and why the examples are tagged
Reviews are editor blocks (name, rating, text, size bought, height, fit, verified). Summary, bars, recommendation % and the fit meter are **calculated from the blocks**, so they can never disagree with what is shown. The 6 reviews in the template and preview are **sample content**: each carries a visible "Voorbeeld/Sample" tag and the section warns to replace them. They are not real customer data and no `AggregateRating` markup is generated from them. For SEO rich results use the real review app, or fill the `reviews.rating` / `reviews.rating_count` product metafields (Shopify's `structured_data` then includes them). Size + height + fit feedback is included because wrong-size returns are the main cost driver (return fee €6,95).

## 5. Conversion triggers (and what I deliberately left out)
Used: delivery date + cut-off, real low-stock indicator, free-shipping meter, payment/Klarna transparency, fit help, sticky CTA, bundle, honest social proof, return-cost transparency.
Left out on purpose: fake countdowns, "X people are viewing", invented stock numbers or reviews. They are unlawful or risky under EU/Dutch consumer rules (ACM guidance) and erode the trust Dutch shoppers weigh most. The low-stock message only appears when Shopify tracks inventory for that variant.

## 6. AOV improvements
- **Free-shipping meter** (threshold from theme setting; counts cart + selected size).
- **Bundle "Maak de look compleet"** with optional bundle discount badge (default 10%) and "free shipping included" when the bundle crosses the threshold. Create a matching automatic discount in Shopify admin, otherwise set the badge to 0.
- **Recommended products** section (Shopify recommendations).
- Next: cart-drawer upsell, size-run second-item offer, post-purchase upsell via an app.
Expected effect to measure: AOV, add-to-cart rate, bundle attach rate, return rate by size. A/B test the bundle position and the 10% discount.

## 7. Language implementation (NL default, EN switch)
- **Mechanism:** Shopify's native localization form. The header toggle (`snippets/fd-language-toggle.liquid`) posts `language_code`; Shopify switches the whole storefront, URLs (`/en/…`) and hreflang. No JS, no page hacks.
- **Strings:** every PDP, announcement, footer and cart-related label is a locale key `fd.*` in `locales/nl.json` and `locales/en.default.json`. Dutch is what shoppers see by default when the store's primary language is Dutch.
- **Editor content:** announcement and footer fall back to the locale strings when the editor fields are empty (I cleared them), so they translate too.
- **Shopify-managed content** (product title/description, menus, collection names, policies) is translated in *Translate & Adapt*; `data/translations_en.csv` has the product translation ready.
- Preview proves it: click NL / EN in the header at the preview link; the cart persists across languages.

## 8. SEO
Dutch H1 with the keyword phrase (layered longsleeve), meta title/description fallback per language, `Product` + `BreadcrumbList` + `FAQPage` JSON-LD in the active language, descriptive localized image alt text, canonical + hreflang, semantic headings, lazy-loaded below-fold images with explicit dimensions.

## 9. To confirm with the client (placeholders I could not know)
Price (€69,95), fabric/GSM and care wording, size measurements, stock numbers, delivery promise and cut-off (policy says 1–3 working days; old page said next day), Trustpilot URL and the "1.000+" claim, bundle discount, Klarna availability, the beanie/tote products (illustrated placeholders, not real photos).

## 10. Implementation update: custom build instead of a theme
Direction changed to "implement it custom, but properly". Design, copy, research and CRO decisions above are unchanged; only the delivery format moved from Liquid sections to a standalone site.
- **Why this is more than a restyle:** single source of truth (`product.json` + two i18n files) renders both languages, so NL and EN cannot drift. `validate.py` blocks a release if keys, placeholders, ids, links, images, hreflang or JSON-LD are broken.
- **Performance:** ~34 KB CSS, ~23 KB JS, no framework, AVIF/WebP/JPEG responsive images with fixed dimensions, preloaded LCP image and font, hashed asset folder for long-term caching.
- **Cart and AOV:** real cart (stock-clamped), bundle discount, free-shipping meter, drawer; checkout via Shopify cart permalink once domain and variant IDs are filled in.
- **SEO:** Product schema with one Offer per size (availability from stock), shipping and 14-day return details, Breadcrumb, FAQ, Organization, hreflang sitemap. No review rating markup until real reviews exist.
- **Still to confirm with the client:** same list as section 9, plus the Shopify domain and variant IDs, and whether the page ships as a headless storefront or is ported into the theme later.

## 11. Footer and trust/CRO review pass
- **Footer:** newsletter band first (email capture for non-buyers), then about/shop/support/help columns, payment logos with three promise points, brand wordmark, and a legal bar (privacy, terms, returns, cookies, language switch, back to top). The signup never claims success without a backend.
- **Page order changed:** details → fit guide → **reviews** → specs → how ordering works → story → FAQ → related. Social proof now comes right after the size decision, before secondary information.
- **Trust near the decision:** payment logos, delivery date with cut-off, return terms (incl. the €6,95 fee), a "unsure about your size? mail or chat" line under the buy box, and a sticky bar that gets out of the way at the footer.
- **Honest gaps (cannot be faked):** KvK/VAT number and contact e-mail, a trust mark (Thuiswinkel Waarborg) once certified, real verified reviews, real policy pages. The validator warns until the legal fields are filled.
