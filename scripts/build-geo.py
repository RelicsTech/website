"""Add reviewed GEO blocks (symptom table, extra questions, sources) to the guides and write llms-full.txt. Idempotent, stdlib only."""
import html
import json
import re
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://relicstech.site"
DATE, DATE_TEXT = "2026-12-03", "3 December 2026"
EXTRA = json.loads((ROOT / "guides/extra.json").read_text())
e = lambda s: html.escape(s, quote=True)
HEADS = {"pc-build-checklist": ("What to check", ["Parts", "Must match", "Also note"])}
DEFAULT = ("Symptom and likely cause", ["What you see", "Likely cause", "First step"])
LD = re.compile(r'<script type="application/ld\+json">(.*?)</script>', re.S)


def blocks(slug, d):
    title, cols = HEADS.get(slug, DEFAULT)
    head = "".join(f'<th scope="col">{e(c)}</th>' for c in cols)
    rows = "".join("<tr>" + "".join(f'<td data-label="{e(c)}">{e(v)}</td>' for c, v in zip(cols, r)) + "</tr>" for r in d["table"])
    table = f'<!--geo-table--><section class="gtab" aria-labelledby="gtab-h"><h2 id="gtab-h">{title}</h2><table><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></section><!--/geo-table-->'
    faq = "<!--geo-faq-->" + "".join(f"<h3>{e(q)}</h3><p>{e(a)}</p>" for q, a in d["faq"]) + "<!--/geo-faq-->"
    src = '<!--geo-src--><section class="gsrc" aria-labelledby="gsrc-h"><h2 id="gsrc-h">Official sources and tools</h2><ul>' + "".join(
        f'<li><a class="lnk" href="{e(u)}" rel="noopener">{e(t)}</a></li>' for t, u in d["src"]) + "</ul></section><!--/geo-src-->"
    return table, faq, src


def schema(slug, d, page):
    def fix(m):
        data = json.loads(m[1])
        if not isinstance(data, dict):
            return m[0]
        if data.get("@type") == "HowTo":
            org = {"@type": "Organization", "@id": ORIGIN + "/#organization", "name": "Relics", "url": ORIGIN + "/"}
            data["dateModified"] = DATE
            data["author"] = org
            data["publisher"] = {**org, "logo": ORIGIN + "/assets/logo.webp"}
            data["mainEntityOfPage"] = f"{ORIGIN}/guides/{slug}/"
            data["image"] = f"{ORIGIN}/assets/og/{slug}.png"
            data["citation"] = [u for _, u in d["src"]]
            for step in data["step"]:
                step["url"] = f"{ORIGIN}/guides/{slug}/#step-{step['position']}"
        elif data.get("@type") == "FAQPage":
            added = {q for q, _ in d["faq"]}
            data["mainEntity"] = [q for q in data["mainEntity"] if q["name"] not in added] + [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in d["faq"]]
        return '<script type="application/ld+json">' + json.dumps(data).replace("<", "\\u003c") + "</script>"
    return LD.sub(fix, page)


def text(fragment):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", fragment)).split())


full = ["# Relics: full text of the PC guides", "",
        "Relics is a free, human-run tech support and PC building community on Discord: https://discord.gg/GBMChN9PAj"]
for slug, d in EXTRA.items():
    f = ROOT / "guides" / slug / "index.html"
    page = f.read_text()
    for name in ("table", "faq", "src"):
        page = re.sub(f"<!--geo-{name}-->.*?<!--/geo-{name}-->", "", page, flags=re.S)
    table, faq, src = blocks(slug, d)
    page = re.sub(r'<ol style=', table + "<ol style=", page, count=1)
    page = page.replace("</section><p style=", faq + "</section>" + src + "<p style=", 1) if '<section class="gfaq"' in page else page
    count = iter(range(1, 20))
    ol = re.search(r"<ol style=.*?</ol>", page, re.S)
    steps = re.sub(r'<li(?: id="step-\d+")?', lambda m: f'<li id="step-{next(count)}"', ol[0])
    page = page[:ol.start()] + steps + page[ol.end():]
    page = re.sub(r'<time datetime="[^"]+">[^<]+</time>', f'<time datetime="{DATE}">{DATE_TEXT}</time>', page)
    page = schema(slug, d, page)
    assert all(f"<!--geo-{n}-->" in page for n in ("table", "faq", "src")), slug
    f.write_text(page)

    title = text(re.search(r"<h1[^>]*>(.*?)</h1>", page, re.S)[1])
    quick = text(re.search(r'<div class="quick">(.*?)</div>', page, re.S)[1])
    full += ["", f"## {title}", f"URL: {ORIGIN}/guides/{slug}/", f"Updated: {DATE}", "", quick, "", f"### {HEADS.get(slug, DEFAULT)[0]}"]
    full += ["- " + " | ".join(r) for r in d["table"]]
    full += ["", "### Steps"] + [f"{i}. {text(li)}" for i, li in enumerate(re.findall(r"<li id=[^>]*>(.*?)</li>", page, re.S), 1)]
    full += ["", "### Common questions"]
    faqs = re.search(r'<section class="gfaq".*?</section>', page, re.S)[0]
    full += [f"- {text(q)} {text(a)}" for q, a in re.findall(r"<h3>(.*?)</h3><p>(.*?)</p>", faqs, re.S)]
    full += ["", "### Sources"] + [f"- {t}: {u}" for t, u in d["src"]]
(ROOT / "llms-full.txt").write_text("\n".join(full) + "\n")

ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
ET.register_namespace("", ns)
tree = ET.parse(ROOT / "sitemap.xml")
for url in tree.getroot():
    loc = url.find("{%s}loc" % ns).text
    if loc == ORIGIN + "/" or loc.startswith(ORIGIN + "/guides/") and loc != ORIGIN + "/guides/":
        url.find("{%s}lastmod" % ns).text = DATE
ET.indent(tree, space="  ")
tree.write(ROOT / "sitemap.xml", encoding="utf-8", xml_declaration=True)
print(f"GEO blocks written to {len(EXTRA)} guides; llms-full.txt and sitemap updated.")
