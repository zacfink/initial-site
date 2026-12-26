# zacfinkelstein.ca

Zac's personal site: the home page, [Apps](https://zacfinkelstein.ca/apps/) and [Apple picks](https://zacfinkelstein.ca/apple/).
Plain HTML, CSS and JavaScript, no framework.

## Changing something

The three pages are built from small parts. Edit the part, not the built page:

```
site/
├── sections/        one file per section, with its own style and script
├── page.html        the order of the home page sections
├── base.css, base.js  what every section shares
├── content.js       loads the words from Supabase
├── head-*.html      titles, descriptions and link previews
└── build.py
```

```sh
python3 site/build.py        # preview in mockups/ (not in git)
python3 site/build.py live   # writes index.html, apps/index.html, apple/index.html
python3 -m http.server 8000  # look at it on http://localhost:8000
```

Pushing `main` publishes the built pages through GitHub Pages.

## Changing words without a deploy

The home page reads one Supabase row (`site_content`) on load, so copy, projects and the log can change without a push.
If the row is missing or broken, the copy typed into each section stays on screen.
The key in the page is the public one, and the table only allows reading.

`supabase/` holds the table setup and a copy of the row. `build-seed.mjs` reads the page from before Dec 2026, so it no longer runs.

App icons come from the `letter-icons` project and live in `assets/icons/`.
