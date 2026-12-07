# Sihl Karaoke: website design demo

A design demo for a small karaoke website: one page in four looks (A Neon night, B Marquee,
C Pop, D Swiss clean), the page on an event night, and drawings of the owner's editing
screens. All names, dates, places and photos are samples. It is not a live business site,
and it asks search engines to stay away (`noindex`, `robots.txt`).

Plain HTML, CSS and JavaScript, served as-is by GitHub Pages from `main`. No build step on
the server and no third-party requests: fonts are self-hosted, and the only outside links
are KaraFun's public song search.

## Layout

| Path | What it is |
|---|---|
| `index.html` | The demo's front page: the four looks and what works |
| `src/site.html` | The one copy of the site's page |
| `tools/build.mjs` | Writes `neon/`, `marquee/`, `pop/`, `swiss/` and `compare/` from `src/site.html` |
| `assets/site.css` | The page, phone first, with the wide layout on a container query; then the four looks |
| `assets/site.js` | Rolling sample dates, past nights dropping off, the event-night panel, add to calendar, My songs |
| `owner/` | The owner's screens (pictures, not working forms) |

After changing `src/site.html` or the look list, run `node tools/build.mjs` and commit the
output with it.

## Fonts

Geist (Vercel) and Bitter (The Bitter Project Authors), both under the SIL Open Font
License 1.1, subset to Latin.
