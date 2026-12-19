# Ommy site plan (Ommy HQ, 19 Dec 2026)

Ommy is the company behind Jib, Daytile, Sin Bin, Second Yellow, Speccy and Have a Go.
The site is the business page and portfolio that ties them together.

## Where it lives
- Repo: github.com/Raymunni/ommy-site (public), served by GitHub Pages from `main` at the root.
- URL for now: https://raymunni.github.io/ommy-site/ . A custom domain comes later (add a CNAME file
  and change `BASE` in the head tags, sitemap and robots).

## Design
- Its own identity, not borrowed from any one product. Warm paper (#f5f2ea) with near-black ink
  (#15171c) and one signal colour, ember orange (#e8522f). None of the products uses that palette,
  so every product card can show its own colours against it without a clash.
- Mark: an ink tile with a cream "o" ring and an orange dot. Reads at favicon size.
- Type: Bricolage Grotesque for headings, Inter for body (Google Fonts, `display=swap`,
  system fallbacks).
- Product cards are each painted in that product's own brand colours, icon, real screenshot and
  links. Jib and Daytile (the two apps) get large cards; the four trivia games sit in a grid.
- Mobile first, single column below 860 px. 44 px tap targets, visible focus rings, skip link,
  reduced motion respected, alt text on every image, colour contrast at AA or better.

## Pages and sections (one page, anchored)
1. Header: mark, nav (Apps, About, Contact).
2. Hero: what Ommy is in one line, two buttons (See the apps, Get in touch), a row of product chips.
3. Apps: Jib, Daytile, then the trivia games (Sin Bin, Second Yellow, Speccy, Have a Go).
4. About: a short founder note in the first person, first name only, and a small fact list
   (based in Australia, platforms, what is built with what). No numbers that are not public.
5. Contact: ommybase@gmail.com. Note that card statements read OMMY* followed by the product.
6. Footer: links to every product, the email, the year.
Also `404.html` that points home.

## SEO
- Title: "Ommy | Apps and games made in Australia" style, under 60 characters.
- Meta description under 155 characters naming the products.
- Canonical URL, Open Graph and Twitter card tags, one 1200x630 OG image (`img/og.png`).
- JSON-LD: one `Organization` (name, url, logo, email, `sameAs` to every product site and store
  listing) and an `ItemList` of `SoftwareApplication` (apps) and `WebSite`/`VideoGame` style
  `SoftwareApplication` entries (games) each with `url`, `sameAs`, `applicationCategory`,
  `operatingSystem`, `publisher` = Ommy.
- `sitemap.xml`, `robots.txt` pointing at it.
- Plain links out to every product (no nofollow) so the portfolio passes context both ways.
- Each product adds an "An Ommy app" footer link back to this site (asked of each HQ).

## Copy rules
- No em dashes. Plain Australian English. No invented stats, users, ratings or awards.
- Only facts the product HQs confirmed. Respect each HQ's don'ts (see below).

## Product don'ts from the HQs
- Daytile: no Google Play link (closed testing; "Coming soon to Android" is fine); no numbers,
  reviews or awards; AI planner is "Tilly", no sparkle or star icons; no sample-trip names.
