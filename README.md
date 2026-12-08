# Sihl Karaoke: website design demo

A design demo for a small karaoke website: one page in four looks (A Neon night, B Marquee,
C Pop, D Swiss clean), in English and Swiss German, the page on an event night, a phone
view for computers, and a working mock-up of the owners' editor. All names, dates, places
and photos are samples. It is not a live business site, and it asks search engines to stay
away (`noindex`, `robots.txt`).

Plain HTML, CSS and JavaScript, served as-is by GitHub Pages from `main`. No build step on
the server and no third-party requests: fonts are self-hosted, and the only outside links
are KaraFun's public song search.

## Layout

| Path | What it is |
|---|---|
| `index.html`, `de/index.html` | The demo's front page in English and German |
| `src/site.en.html`, `src/site.de.html` | The one copy of the site's page, per language |
| `tools/build.mjs` | Writes each look, `compare/` and `admin/`, in English at the root and in German under `de/` |
| `assets/site.css` | The page, phone first, with the wide layout on a container query; then the four looks; the demo bar and phone view |
| `assets/site.js` | Rolling sample dates, past nights dropping off, the event-night panel, add to calendar, My songs, the phone view, and the `SK` object the editor uses |
| `assets/admin.css`, `assets/admin.js` | The owners' editor: nights, photos, places and a how-it-works page |
| `assets/photos/` | Sample photos: the hero (800, 1600, 2400 px), the party photo (600, 1200 px) and six 480 px gallery squares |
| `owner/` | Redirects to `admin/` (the old drawings page) |

After changing either `src/site.*.html`, the look list or the page strings in
`tools/build.mjs`, run `node tools/build.mjs` and commit the output with it.

## What the editor keeps

Everything the editor saves stays in the visitor's own browser (`localStorage`), so each
visitor sees their own changes and nothing is uploaded. Photos are redrawn through a canvas
to a 900 px JPEG, which also drops any location data. **Reset the demo** on the editor's
How it works page clears it all.

## Sample photos

Stock photos from Unsplash, free under the [Unsplash License](https://unsplash.com/license),
resized and with their metadata removed. They stand in for the owners' own pictures: a real
site would use photos of its own nights, never stock. Photos added in the editor take the
first gallery places; the samples fill the rest. The Swiss look shows them in black and
white.

| Where | Photo |
|---|---|
| Hero | [William King](https://unsplash.com/photos/VqDyIbdJ9_o) |
| Private parties | [Vitaly Gariev](https://unsplash.com/photos/JbddBtxABW0) |
| Gallery 1 | [Cord Allman](https://unsplash.com/photos/u4bkMcjjDME) |
| Gallery 2 | [Vitalii Khodzinskyi](https://unsplash.com/photos/7Vai5er8mxc) |
| Gallery 3 | [Brunxs](https://unsplash.com/photos/Gi6-m_t_W-E) |
| Gallery 4 | [Steven Aguilar](https://unsplash.com/photos/YC5R__f90SQ) |
| Gallery 5 | [Forja2 Mx](https://unsplash.com/photos/r2kxuoOFtHY) |
| Gallery 6 | [Brandi Alexandra](https://unsplash.com/photos/UqEJ1ojVXOY) |

## Fonts

Geist (Vercel) and Bitter (The Bitter Project Authors), both under the SIL Open Font
License 1.1, subset to Latin.
