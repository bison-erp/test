"""SEO audit of the built site (dist/public): broken internal links, links
without a title, FR/EN cross-links outside the language switcher, canonical,
hreflang reciprocity, one H1 per page, images without alt, duplicate titles.
Usage: python3 scripts/audit-site.py dist/public"""
import collections, html, os, re, sys

root = sys.argv[1] if len(sys.argv) > 1 else "dist/public"
SITE = "https://acropolis-real-estate.com"
pages = {}
for d, _, files in os.walk(root):
    for f in files:
        if f.endswith(".html") and f != "404.html":
            rel = os.path.relpath(os.path.join(d, f), root)[:-5]
            pages["/" if rel == "index" else "/" + rel] = open(os.path.join(d, f), encoding="utf-8").read()

LANG_OF = lambda p: next((l for l in ("fr", "zh") if p == "/" + l or p.startswith("/" + l + "/")), "en")
TAG = {"en": "en", "fr": "fr", "zh": "zh-Hans"}
problems = collections.Counter()
titles = collections.defaultdict(list)

def report(kind, *info):
    problems[kind] += 1
    print(kind, *info)

for url, s in pages.items():
    body = s[s.index('<div id="root">'):]
    for m in re.finditer(r"<a\b([^>]*)>", body):
        attrs = m.group(1)
        href = re.search(r'href="([^"]*)"', attrs)
        if not href:
            continue
        h = html.unescape(href.group(1))
        if 'title="' not in attrs:
            report("no-title", url, h)
        if h.startswith("/"):
            target = h.split("#")[0].split("?")[0]
            if target not in pages:
                report("broken", url, h)
            if "hreflang" not in attrs.lower() and LANG_OF(target) != LANG_OF(url):
                report("cross-language", url, h)
    titles[re.search(r"<title>(.*?)</title>", s).group(1)].append(url)
    canonical = re.search(r'rel="canonical" href="([^"]*)"', s).group(1)
    if canonical != SITE + url:
        report("canonical", url, canonical)
    alternates = dict(re.findall(r'hreflang="([^"]+)" href="([^"]+)"', s))
    if set(alternates) != {"en", "fr", "zh-Hans", "x-default"}:
        report("hreflang-set", url, sorted(alternates))
    for tag in ("en", "fr", "zh-Hans"):
        target = alternates.get(tag, "")[len(SITE):]
        back = dict(re.findall(r'hreflang="([^"]+)" href="([^"]+)"', pages.get(target, ""))).get(TAG[LANG_OF(url)])
        if back != SITE + url:
            report("hreflang", url, tag, target)
    html_lang = re.search(r'<html lang="([^"]+)"', s).group(1)
    if html_lang != TAG[LANG_OF(url)]:
        report("html-lang", url, html_lang)
    if LANG_OF(url) == "zh":
        # Untranslated text: runs of 6+ Latin words in visible text or in alt/title attributes.
        visible = re.sub(r"<script.*?</script>|<style.*?</style>", " ", body, flags=re.S)
        texts = re.findall(r">([^<]+)<", visible) + re.findall(r'(?:alt|title|aria-label|placeholder)="([^"]+)"', visible)
        for t in texts:
            t = html.unescape(t)
            run = re.search(r"[A-Za-zÀ-ÿ'’\-]+(?:[\s,;:.]+[A-Za-zÀ-ÿ'’\-]+){5,}", t)
            if run and not re.search(r"Acropolis|Novatis|Rue Saint|rue Charles|Darwin|Médiateurs|mediationconso|SIRET|RSAC|CPI No", t):
                report("untranslated-zh", url, run.group(0)[:90])
                break
    if len(re.findall(r"<h1[\s>]", body)) != 1:
        report("h1", url)
    for img in re.findall(r"<img\b[^>]*>", body):
        if not re.search(r'alt="[^"]+"', img):
            report("img-alt", url, img[:100])
for title, urls in titles.items():
    if len(urls) > 1:
        report("duplicate-title", title, urls)
print(f"{len(pages)} pages, problems: {dict(problems) or 'none'}")
sys.exit(1 if problems else 0)
