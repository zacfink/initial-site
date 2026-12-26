#!/usr/bin/env python3
"""Joins page.html, base files and sections/*.html into the three pages: home, apps and apple.
python3 site/build.py        preview in mockups/ (collab.html, apps.html, apple.html)
python3 site/build.py live   the real pages: index.html, apps/index.html, apple/index.html. Pushing main publishes them.
Move, remove or add a home section by changing its line in page.html."""
import json, re, sys, pathlib
here = pathlib.Path(__file__).parent
LIVE = sys.argv[1:] == ["live"]
COUNT = '<script data-goatcounter="https://zacfinkelstein.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>'
SHELL = (here / "page.html").read_text()

def build(out, title, only=None):
    page, css, js = SHELL, [(here / "base.css").read_text()], []

    def section(m):
        name = m[1]
        t = (here / "sections" / f"{name}.html").read_text()
        for tag, out in (("style", css), ("script", js)):
            for x in re.findall(rf"(?s)<{tag}>\n(.*?)</{tag}>", t):
                # each script gets its own block and tag: names can't clash, and an error stays in its section
                out.append(f"/* {name} */\n" + (x if tag == "style" else "{\n" + x + "}\n"))
            t = re.sub(rf"(?s)<{tag}>\n.*?</{tag}>", "", t)
        return t.strip()

    if only:  # same header and footer, one section in the middle
        page = re.sub(r'(?s)<main id="top">.*</main>', f'<main id="top">\n<!-- section: {only} -->\n</main>', page)
    page = re.sub(r"<!-- section: (\w+) -->", section, page)
    if only:  # these live on the home page
        page = page.replace('href="#top"', 'href="collab.html"').replace('href="#raised"', 'href="collab.html#raised"').replace('href="#log"', 'href="collab.html#log"')
    page = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", page)
    scripts = [(here / "base.js").read_text(), *js, (here / "content.js").read_text()]
    page = page.replace("<!-- styles -->", "<style>\n" + "".join(css) + "</style>")
    # /*data:log*/ in a script becomes site/content/log.json, the copy that shows if the backend is down
    scripts = [re.sub(r"/\*data:(\w+)\*/", lambda m: json.dumps(json.loads((here / "content" / f"{m[1]}.json").read_text()), ensure_ascii=False).replace("</", "<\\/"), x) for x in scripts]
    page = page.replace("<!-- scripts -->", "\n".join(f"<script>\n{x}</script>" for x in scripts))
    assert "<!-- s" not in page, "a section or slot was not filled"
    if LIVE:
        name = out.removesuffix(".html")
        page = page.replace('<meta name="robots" content="noindex">\n', "").replace('<meta name="robots" content="noindex">', "")
        page = re.sub(r"<title>.*?</title>", lambda m: (here / f"head-{'home' if name == 'collab' else name}.html").read_text().strip(), page, count=1)
        page = page.replace("../assets/", "/assets/").replace("const ROOT='../'", "const ROOT='/'").replace('"collab.html', '"/').replace('"../apps/"', '"/apps/"').replace('"../apple/"', '"/apple/"')
        page = page.replace("</body>", COUNT + "\n</body>")
        left = re.findall(r"\.\./|noindex|mockup|collab", page)
        assert not left, f"{out} still has preview bits: {left}"
        out = "index.html" if name == "collab" else f"{name}/index.html"
        (here.parent / out).write_text(page)
    else:
        (here.parent / "mockups" / out).write_text(page)
    print(f"built {out}, {len(page) // 1024} KB, {len(js)} section scripts")

build("collab.html", "Zac Finkelstein · mockup")
build("apps.html", "Apps · Zac Finkelstein · mockup", "apps")
build("apple.html", "Apple picks · Zac Finkelstein · mockup", "apple")
