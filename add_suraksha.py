#!/usr/bin/env python3
"""Adds Suraksha to gauravkumarit8.github.io: home-page card, structured data,
meta description and sitemap. Safe to run twice."""
import pathlib, re, sys
root = pathlib.Path(__file__).resolve().parent
idx, smap = root / "index.html", root / "sitemap.xml"
for need in (idx, smap, root / "suraksha" / "index.html", root / "suraksha" / "privacy.html"):
    if not need.exists():
        sys.exit(f"Missing {need.relative_to(root)}. Run this inside your site repo, after unzipping.")

html = idx.read_text(encoding="utf-8")
if "/suraksha/" in html:
    print("index.html already mentions Suraksha, leaving it alone.")
else:
    # 1) meta description
    old = "Beat The Bot and Site Stamp. Find app details"
    if old in html:
        html = html.replace(old, "Beat The Bot, Site Stamp and Suraksha. Find app details", 1)
    else:
        print("note: meta description wording changed, update it by hand")

    # 2) colour variant for the card
    css_anchor = "      --icon-bg: rgba(80, 217, 200, 0.12);\n    }\n"
    if css_anchor not in html: sys.exit("Could not find the .app-stamp CSS block.")
    html = html.replace(css_anchor, css_anchor + "\n    .app-suraksha {\n      --glow: rgba(255, 99, 99, 0.16);\n      --icon-bg: rgba(255, 99, 99, 0.13);\n    }\n", 1)

    # 3) the card, added as APP 07 at the end of the grid
    card = '''
          <article class="app-card app-suraksha">
            <div class="app-top">
              <span class="app-icon" aria-hidden="true">🛡</span>
              <span class="app-number">APP 07</span>
            </div>
            <h3>Suraksha</h3>
            <p>
              Family safety and SOS for Android. Hold one button to send
              an SOS with your location and battery to the people you
              trust, set a Safe Walk timer, or call 112 in one tap.
              Works in English, हिन्दी and বাংলা. Now in private testing.
            </p>
            <div class="app-links">
              <a class="app-main-link" href="/suraksha/">
                Explore app <span aria-hidden="true">→</span>
              </a>
              <a href="/suraksha/privacy.html">
                Privacy policy
              </a>
            </div>
          </article>
'''
    m = re.search(r"(</article>\s*\n)(\s*\n\s*</div>\s*\n\s*</div>\s*\n\s*</section>\s*\n\s*<section class=\"about\")", html)
    if not m: sys.exit("Could not find the end of the apps grid.")
    html = html[:m.end(1)] + card + m.group(2) + html[m.end():]

    # 4) structured data: add item 7, bump the count
    i = html.index('"name": "Site Stamp"')
    end_list = html.index("]", i)
    last = html.rindex("}", i, end_list)
    item = ''',
          {
            "@type": "ListItem",
            "position": 7,
            "item": {
              "@type": "SoftwareApplication",
              "name": "Suraksha",
              "applicationCategory": "LifestyleApplication",
              "operatingSystem": "Android",
              "url": "https://grvthakur.bid/suraksha/"
            }
          }'''
    html = html[: last + 1] + item + html[last + 1 :]
    html = html.replace('"numberOfItems": 6', '"numberOfItems": 7', 1)
    idx.write_text(html, encoding="utf-8")
    print("index.html: Suraksha card, colours, structured data and description added.")

sm = smap.read_text(encoding="utf-8")
if "/suraksha/" in sm:
    print("sitemap.xml already has Suraksha.")
else:
    add = ('  <!-- Suraksha -->\n'
           '  <url><loc>https://grvthakur.bid/suraksha/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>\n'
           '  <url><loc>https://grvthakur.bid/suraksha/privacy.html</loc><changefreq>yearly</changefreq><priority>0.3</priority></url>\n')
    smap.write_text(sm.replace("</urlset>", add + "</urlset>", 1), encoding="utf-8")
    print("sitemap.xml: Suraksha pages added.")
print("\nDone. Review with: git status && git diff --stat")
