# Ommy site plan (Ommy HQ, 19 Dec 2026)

Ommy is the company behind Jib, Daytile, Sin Bin, Second Yellow, Speccy and Have a Go.
The site is the business page and portfolio that ties them together.

## Where it lives
- Repo: github.com/Raymunni/ommy (public), served by GitHub Pages from `main` at the root.
- URL for now: https://raymunni.github.io/ommy/ . A custom domain comes later (add a CNAME file
  and change `BASE` in the head tags, sitemap and robots).

## Design (space redesign, 19 Dec 2026, on the user's direction via Trivia HQ)
- Theme: Ommy Base is a base on the moon. The hero is a moon horizon with Earth in the sky and the
  base on the skyline: a radio mast with an orange beacon and six domes, one per product, each lit
  in that product's colour (Jib #73aaff, Daytile #ffc85c, Sin Bin #6dbb6a, Second Yellow #ffd220,
  Speccy #d9452f, Have a Go #ffa24d).
- Palette: space ink #0b0f1c, surface #161b2b, rim #262c3f, regolith #9fa3ab, moonlight #e4e0d6,
  Earth blue #8fb6ff, beacon orange #ff6a3d (the Ommy mark's dot). Product cards keep their own
  brand colours.
- Type: Unbounded (headings, wide and space age without the Orbitron cliché), Instrument Sans (body).
  No all-caps eyebrows, no mono labels, no numbered markers.
- Art is drawn in SVG (moon, domes, mast, static star field) so it costs almost nothing to load.
- Motion, in bursts only: one power-up on load (domes light one by one, the beacon blinks twice,
  hero copy rises in over 0.45 s by CSS alone, readable within about 0.6 s, not waiting on JS). Afterwards a single burst every 10 to 18 s, alternating a shooting star and a
  beacon double-blink, paused while the tab is hidden. Hovering or focusing a product chip lights its
  dome. prefers-reduced-motion: everything static and lit, no meteor. Without JS the domes are lit.
- Design check (19 Dec): escalation triggers checked; no clipping at 320 and 375 px, focus rings on
  every control, contrast pairs pass, reduced motion honoured. Fixed: Earth overlapping the heading
  on phones; removed card accent lines that read as stray lines over the art.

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
