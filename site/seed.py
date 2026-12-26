#!/usr/bin/env python3
"""Writes the words typed into the pages to site/content/ROW.json: the same rows the backend holds, as a copy to restore from.
Run after changing words in the HTML (needs Playwright and python3 -m http.server 8940 in the repo). It never touches the backend."""
import json, pathlib
from playwright.sync_api import sync_playwright
here = pathlib.Path(__file__).parent / "content"
JS = r"""()=>{const out={},put=(o,p,v)=>{const k=p.split('.');k.slice(0,-1).forEach(x=>o=o[x]??={});o[k.at(-1)]=v};
const md=el=>{const c=el.cloneNode(true);c.querySelectorAll('a').forEach(a=>a.replaceWith(`[${a.textContent}](${a.getAttribute('href')})`));c.querySelectorAll('strong,b').forEach(b=>b.replaceWith(`**${b.textContent}**`));return c.textContent.trim()};
const read=(root,o)=>{inside(root,'[data-b]').forEach(el=>bits(el).forEach(([to,p])=>{const v=to==='text'?md(el):(el.getAttribute(to)||'');put(o,p,(to==='href'||to==='src')?(el.hidden||v==='#'?'':v.replace(/^\.\.\//,'')):v)}));
inside(root,'[data-list]').forEach(b=>put(o,b.dataset.list,[...b.children].map(k=>{const x={};read(k,x);return x})))};read(document.body,out);return out}"""
rows = {}
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for name in ("collab", "apps", "apple"):
        g = b.new_page(); g.route("**/rest/v1/**", lambda r: r.abort()); g.goto(f"http://127.0.0.1:8940/mockups/{name}.html"); g.wait_for_timeout(500)
        for row, d in g.evaluate(JS).items(): rows.setdefault(row, {}).update(d)
    b.close()
for row, d in rows.items():
    f = here / f"{row}.json"; old = json.loads(f.read_text()) if f.exists() else {}
    lists = {k: v for k, v in old.items() if k not in d}  # lists drawn by a script live only in the file
    f.write_text(json.dumps({**d, **lists}, ensure_ascii=False, indent=1) + "\n"); print(row, len(json.dumps({**d, **lists}, ensure_ascii=False)), "characters:", ", ".join({**d, **lists}))
