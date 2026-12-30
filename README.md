[![The top of the page: I build things that don't exist yet](docs/home.png)](https://zacfinkelstein.ca)

# zacfinkelstein.ca

My site. Plain HTML, CSS and JavaScript, no framework. **[Go see it](https://zacfinkelstein.ca)**, it's better than reading about it.

## The page, top to bottom

Every part of the home page is one file in `site/sections/`, with its own style and script.

| On the page | What it is | File |
|---|---|---|
| **I build things that don't exist yet.** | Hello | `hero.html` |
| **Meet the little guy.** | A neural network living in a small house, replayed step by step | `raised.html` |
| **Nod at it.** | Try [Nod](https://github.com/zacfink/nod) with a tap | `nod.html` |
| **Just ask.** | An AI using my Mac from one plain sentence | `ask.html` |
| **More I've made.** | AI, apps and websites | `work.html` |
| **Steal my setup.** | Prompts you can copy into your own AI | `ideas.html` |
| **How I got here.** | First code to now | `about.html` |
| **Log** | What I built, newest first | `log.html` |
| **Teams I follow, On repeat** | Sports and music | `fun.html` |

[Apps](https://zacfinkelstein.ca/apps/) and [Apple picks](https://zacfinkelstein.ca/apple/) are built from the same folder.

![Meet the little guy: a floor plan of a small house with a round blue character in the bedroom](docs/little-guy.png)

## How it gets to you

```mermaid
flowchart LR
  parts["site/sections/<br/>one file per part"] -- "build.py live" --> pages["index.html<br/>apps/ · apple/"]
  pages -- "push to main" --> gh["GitHub Pages"] --> you(["zacfinkelstein.ca"])
  db[("Supabase<br/>words, projects, log")] -- "loads on each visit" --> you
  spot["Spotify, once a day"] -- "GitHub Action" --> pages
```

**To change how it looks,** edit the part, never the built page:

```sh
mkdir -p mockups             # first time only
python3 site/build.py        # preview in mockups/ (not in git)
python3 site/build.py live   # writes index.html, apps/index.html, apple/index.html
python3 -m http.server 8000  # look at it on http://localhost:8000
```

**To change the words,** edit Supabase. The page reads nine `site_content` rows when it loads, so copy, projects and the log change without a push. If a row can't load, you see the last copy your browser saved, or the one typed into the file. The key in the page is the public one, and it can only read.

**Loose ends:** `supabase/` holds the table setup and a copy of the row. Its `build-seed.mjs` reads the page from before December 2026, so it no longer runs. App icons come from my `letter-icons` project and live in `assets/icons/`.
