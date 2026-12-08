// Writes the generated pages, in English and German, from one template per language:
//   <look>/ and de/<look>/   the four looks (from src/site.en.html, src/site.de.html)
//   compare/ and de/compare/ all four looks side by side
//   admin/ and de/admin/     the editor's page shell (assets/admin.js draws the rest)
// Run from anywhere: node tools/build.mjs
// The output is plain HTML; GitHub Pages serves the repo as it is, with no build step there.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => readFileSync(join(root, rel), 'utf8').replace(/\r\n/g, '\n').trimEnd();

const LOOKS = [
  { slug: 'neon', letter: 'A', cls: 't-neon', theme: '#130f20', swatches: ['--bg', '--surface', '--primary', '--accent', '--date-bg'] },
  { slug: 'marquee', letter: 'B', cls: 't-marquee', theme: '#2a1410', swatches: ['--bg', '--nav-bg', '--primary', '--accent', '--tag-bg'] },
  { slug: 'pop', letter: 'C', cls: 't-pop', theme: '#fffdf5', swatches: ['--bg', '--ink', '--primary', '--accent', '--date-bg'] },
  { slug: 'swiss', letter: 'D', cls: 't-swiss', theme: '#ffffff', swatches: ['--bg', '--ink', '--primary', '--tag-bg'] },
];

const LANGS = {
  en: {
    dir: '', up: '../', html: 'en-GB', alt: page => `../de/${page}/`,
    names: { neon: 'Neon night', marquee: 'Marquee', pop: 'Pop', swiss: 'Swiss clean' },
    blurbs: {
      neon: 'Dark and glowing, made for late nights in bars, and the closest to the first sketch. On a computer the photo fills the top of the page.',
      marquee: 'Warm and theatrical: cream, deep red and stage-light bulbs, with dates printed like ticket stubs. Good for themed and festive nights.',
      pop: 'Bright and cheerful, with thick outlines, hard shadows and a sticker for news. Reads as fun in daylight, so it sells private parties too.',
      swiss: 'White, black and one red. Big type, thin rules and the dates as a plain list. The most grown-up of the four, good for company team events.',
    },
    title: (l, n) => `Sihl Karaoke · ${l}: ${n} (design demo)`,
    desc: (l, n) => `Design demo for a karaoke website, look ${l}: ${n}. Sample content.`,
    bar: { label: 'Demo controls', home: 'All demo pages', night: 'Event night', nightTitle: 'Show the page as it looks while a night is on', phone: 'Phone', phoneTitle: 'Show this page at phone size' },
    compare: {
      title: 'Sihl Karaoke · four looks side by side (design demo)',
      desc: 'Design demo for a karaoke website: four looks on a computer and a phone. Sample content.',
      kicker: 'Sihl Karaoke · design demo', kicker2: 'sample content throughout · nothing here is final',
      h1: 'Four looks, on a computer and a phone',
      lede: 'Every window shows the same page, so only the style changes. The phone versions are the same page at phone width, laid out the way the real site rearranges itself. Each window scrolls and works: the song search opens KaraFun, and the dates move forward by themselves.',
      computer: 'Computer', phone: 'Phone', open: 'Open as a full page →', night: 'Event night',
      foot: 'Names, dates, places and photos are samples. The owners\' <a href="../admin/">editor</a> has a page of its own.',
    },
    admin: {
      title: 'Sihl Karaoke · editor (design demo)', desc: 'Design demo: the editor the owners use to add nights, photos and places.',
      sub: 'Editor', view: 'View site', phone: 'Phone', phoneTitle: 'Show the editor at phone size', navLabel: 'Editor',
      tabs: { events: 'Events', photos: 'Photos', places: 'Places', about: 'How it works' },
      banner: '<b>Demo editor.</b> What you add here shows on the demo site in this browser only. Nothing is uploaded or sent.',
    },
  },
  de: {
    dir: 'de/', up: '../../', html: 'de-CH', alt: page => `../../${page}/`,
    names: { neon: 'Neon-Nacht', marquee: 'Varieté', pop: 'Pop', swiss: 'Schweizer Stil' },
    blurbs: {
      neon: 'Dunkel und leuchtend, gemacht für späte Abende in Bars, und am nächsten am ersten Entwurf. Auf dem Computer füllt das Foto den oberen Teil der Seite.',
      marquee: 'Warm und theatralisch: Creme, Dunkelrot und Bühnenlichter, die Daten wie Eintrittskarten. Passt zu Themen- und Festabenden.',
      pop: 'Hell und fröhlich, mit dicken Umrissen, harten Schatten und einem Sticker für Neuigkeiten. Wirkt auch bei Tageslicht lustig und verkauft so auch private Anlässe.',
      swiss: 'Weiss, Schwarz und ein Rot. Grosse Schrift, feine Linien, die Daten als schlichte Liste. Der erwachsenste der vier Stile, gut für Firmenanlässe.',
    },
    title: (l, n) => `Sihl Karaoke · ${l}: ${n} (Design-Demo)`,
    desc: (l, n) => `Design-Demo für eine Karaoke-Website, Stil ${l}: ${n}. Beispielinhalte.`,
    bar: { label: 'Demo-Steuerung', home: 'Alle Demo-Seiten', night: 'Live-Abend', nightTitle: 'Die Seite so zeigen, wie sie während eines Abends aussieht', phone: 'Handy', phoneTitle: 'Diese Seite in Handygrösse zeigen' },
    compare: {
      title: 'Sihl Karaoke · vier Stile nebeneinander (Design-Demo)',
      desc: 'Design-Demo für eine Karaoke-Website: vier Stile auf Computer und Handy. Beispielinhalte.',
      kicker: 'Sihl Karaoke · Design-Demo', kicker2: 'überall Beispielinhalte · nichts davon ist endgültig',
      h1: 'Vier Stile, auf dem Computer und dem Handy',
      lede: 'Jedes Fenster zeigt dieselbe Seite, nur der Stil ändert sich. Die Handy-Fenster zeigen dieselbe Seite in Handybreite, so angeordnet, wie sich die echte Website umstellt. Jedes Fenster lässt sich scrollen und funktioniert: Die Songsuche öffnet KaraFun, und die Daten rücken von selbst nach.',
      computer: 'Computer', phone: 'Handy', open: 'Als ganze Seite öffnen →', night: 'Live-Abend',
      foot: 'Namen, Daten, Orte und Fotos sind Beispiele. Der <a href="../admin/">Editor</a> für die Inhaber hat eine eigene Seite.',
    },
    admin: {
      title: 'Sihl Karaoke · Editor (Design-Demo)', desc: 'Design-Demo: der Editor, mit dem die Inhaber Abende, Fotos und Orte eintragen.',
      sub: 'Editor', view: 'Zur Website', phone: 'Handy', phoneTitle: 'Den Editor in Handygrösse zeigen', navLabel: 'Editor',
      tabs: { events: 'Termine', photos: 'Fotos', places: 'Orte', about: 'So geht’s' },
      banner: '<b>Demo-Editor.</b> Was hier eingetragen wird, erscheint nur in diesem Browser auf der Demo-Website. Es wird nichts hochgeladen oder verschickt.',
    },
  },
};

const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="mic" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
</svg>`;

const ICONS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <symbol id="mic" viewBox="0 0 24 24"><rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-events" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></symbol>
  <symbol id="i-photos" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="10" r="2" fill="currentColor"/><path d="M4 18l5-5 4 4 3-3 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></symbol>
  <symbol id="i-places" viewBox="0 0 24 24"><path d="M12 22s7-6.6 7-12a7 7 0 0 0-14 0c0 5.4 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="2.5" fill="currentColor"/></symbol>
  <symbol id="i-about" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
</svg>`;

const head = (L, title, description, themeColor, extra = '') => `<!doctype html>
<html lang="${L.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="${themeColor}">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="icon" href="${L.up}assets/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${L.up}assets/site.css">${extra}`;

const generated = '<!-- Generated by tools/build.mjs from src/. Edit those, not this file. -->';

function lookPage(L, site, look) {
  const name = L.names[look.slug];
  const bar = LOOKS.map(l => `<a href="../${l.slug}/" data-look title="${l.letter} · ${L.names[l.slug]}"${l === look ? ' aria-current="page"' : ''}>${l.letter}</a>`).join('');
  return `${head(L, L.title(look.letter, name), L.desc(look.letter, name), look.theme)}
</head>
<body class="look ${look.cls}" data-look="${look.slug}">
${generated}
${SPRITE}
<div class="cq">
${site.replace(/\{\{ALT\}\}/g, L.alt(look.slug)).replace(/\{\{UP\}\}/g, L.up)}
</div>
<nav class="demobar" aria-label="${L.bar.label}">
  <a class="db-home" href="../" title="${L.bar.home}">Demo</a><span class="db-sep"></span>${bar}<span class="db-sep"></span><button type="button" data-night aria-pressed="false" title="${L.bar.nightTitle}">${L.bar.night}</button><button type="button" data-phone aria-pressed="false" title="${L.bar.phoneTitle}">${L.bar.phone}</button>
</nav>
<script src="${L.up}assets/site.js"></script>
</body>
</html>
`;
}

function comparePage(L, site) {
  const C = L.compare;
  const sections = LOOKS.map(l => `
<section class="direction ${l.cls}" id="${l.slug}">
  <div class="dir-head"><span class="letter">${l.letter}</span><div>
    <h2>${L.names[l.slug]} <a class="open" href="../${l.slug}/">${C.open}</a></h2>
    <p>${L.blurbs[l.slug]}</p>
    <div class="swatches">${l.swatches.map(v => `<i style="background:var(${v})"></i>`).join('')}</div>
  </div></div>
  <div class="frames">
    <div class="shot"><span class="shot-label">${C.computer}</span><div class="frame desktop"><div class="chrome"><i></i><i></i><i></i><span class="url">sihlkaraoke.xyz</span></div><div class="frame-body"></div></div></div>
    <div class="shot"><span class="shot-label">${C.phone}</span><div class="frame phone"><div class="frame-body"></div></div></div>
  </div>
</section>`).join('\n');

  return `${head(L, C.title, C.desc, '#e9e7ef')}
<style>
  body{font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#e9e7ef;color:#1d1b26}
  .page-head{max-width:1480px;margin:0 auto;padding:36px 28px 0}
  .kicker{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#5f5a73;font-weight:600}
  .kicker a{color:inherit}
  .page-head h1{font-size:30px;line-height:1.2;margin:6px 0 8px}
  .doc-lede{max-width:860px;color:#46425a}
  .jump{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:14px}
  .jump a,.jump button{font:700 13px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1d1b26;background:#fff;border:0;border-radius:999px;padding:6px 14px;text-decoration:none;cursor:pointer}
  .jump button[aria-pressed="true"]{background:#fff3a8;color:#2a2200}
  .jump .lang-switch{margin-left:auto;background:#1d1b26;color:#fff}
  .direction{max-width:1480px;margin:0 auto;padding:44px 28px 8px}
  .dir-head{display:flex;gap:16px;align-items:flex-start;margin-bottom:16px}
  .letter{flex:none;width:40px;height:40px;border-radius:50%;background:#1d1b26;color:#fff;font-weight:800;font-size:18px;display:grid;place-items:center}
  .dir-head h2{font-size:22px;line-height:1.2}
  .dir-head .open{font-size:13px;font-weight:700;color:#3b35c4;margin-left:8px;white-space:nowrap}
  .dir-head p{color:#5a5570;max-width:780px;font-size:14px}
  .swatches{display:flex;gap:6px;margin-top:8px}
  .swatches i{width:22px;height:22px;border-radius:50%;border:1px solid rgba(0,0,0,.18)}
  .frames{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
  .shot{display:flex;flex-direction:column;gap:8px;max-width:100%}
  .shot-label{font-size:12px;font-weight:700;color:#5f5a73;letter-spacing:.06em;text-transform:uppercase}
  .frame{box-shadow:0 18px 40px rgba(20,16,40,.22);overflow:hidden;display:flex;flex-direction:column}
  .frame.desktop{width:1000px;max-width:100%;height:640px;border-radius:12px;background:#d9d7e0}
  .chrome{flex:none;height:36px;display:flex;align-items:center;gap:7px;padding:0 14px;background:#d9d7e0}
  .chrome i{width:11px;height:11px;border-radius:50%;background:#b9b6c4}
  .chrome .url{margin-left:14px;flex:1;max-width:420px;height:22px;border-radius:6px;background:#fff;font-size:12px;color:#5a5570;display:flex;align-items:center;padding:0 10px}
  .frame.phone{width:340px;max-width:100%;height:700px;border:10px solid #0d0c14;border-radius:38px;background:#0d0c14}
  .frame-body{flex:1;overflow-y:auto;container-type:inline-size;scrollbar-width:thin;background:var(--bg)}
  .frame.phone .frame-body{border-radius:28px}
  .page-foot{max-width:1480px;margin:0 auto;padding:36px 28px 60px;color:#5a5570;font-size:13px}
  @media (max-width:600px){.page-head,.direction,.page-foot{padding-left:14px;padding-right:14px}.frame.desktop{height:560px}}
</style>
</head>
<body>
${generated}
${SPRITE}
<template id="site">
${site.replace(/\{\{ALT\}\}/g, L.alt('compare')).replace(/\{\{UP\}\}/g, L.up)}
</template>

<header class="page-head">
  <p class="kicker"><a href="../">${C.kicker}</a> · ${C.kicker2}</p>
  <h1>${C.h1}</h1>
  <p class="doc-lede">${C.lede}</p>
  <nav class="jump">${LOOKS.map(l => `<a href="#${l.slug}">${l.letter} · ${L.names[l.slug]}</a>`).join('')}<button type="button" data-night aria-pressed="false">${C.night}</button><a class="lang-switch" href="${L.alt('compare')}">${L === LANGS.en ? 'Deutsch' : 'English'}</a></nav>
</header>
${sections}

<footer class="page-foot">${C.foot}</footer>

<script>
  const tpl = document.getElementById('site');
  document.querySelectorAll('.frame-body').forEach(fb => fb.appendChild(tpl.content.cloneNode(true)));
</script>
<script src="${L.up}assets/site.js"></script>
</body>
</html>
`;
}

function adminPage(L) {
  const A = L.admin;
  const other = L === LANGS.en
    ? `<a href="${L.alt('admin')}" hreflang="de" lang="de" title="Deutsch">DE</a><span aria-hidden="true"> · </span><b aria-current="true">EN</b>`
    : `<b aria-current="true">DE</b><span aria-hidden="true"> · </span><a href="${L.alt('admin')}" hreflang="en" lang="en" title="English">EN</a>`;
  const tab = (id, icon) => `<a href="#${id}" data-tab="${id}"><svg aria-hidden="true"><use href="#i-${icon}"/></svg><span>${A.tabs[id]}</span></a>`;
  return `${head(L, A.title, A.desc, '#ffffff', `\n<link rel="stylesheet" href="${L.up}assets/admin.css">`)}
</head>
<body class="admin">
${generated}
${ICONS}
<header class="ed-top">
  <span class="ed-brand"><svg aria-hidden="true"><use href="#mic"/></svg><span>SIHL <b>KARAOKE</b></span><span class="ed-sub">${A.sub}</span></span>
  <span class="lang">${other}</span>
  <button type="button" class="ed-btn ed-phone" data-phone aria-pressed="false" title="${A.phoneTitle}">${A.phone}</button>
  <a class="ed-btn ed-view" href="../neon/" data-view-site>${A.view}</a>
</header>
<p class="ed-banner">${A.banner}</p>
<div class="ed-wrap">
  <nav class="ed-nav" aria-label="${A.navLabel}">${tab('events', 'events')}${tab('photos', 'photos')}${tab('places', 'places')}${tab('about', 'about')}</nav>
  <main id="app" class="ed-main" tabindex="-1"></main>
</div>
<script src="${L.up}assets/site.js"></script>
<script src="${L.up}assets/admin.js"></script>
</body>
</html>
`;
}

function write(rel, text) {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text, 'utf8');
  console.log('wrote', rel.replace(/\\/g, '/'));
}

for (const [code, L] of Object.entries(LANGS)) {
  const site = read(`src/site.${code}.html`);
  for (const look of LOOKS) write(join(L.dir, look.slug, 'index.html'), lookPage(L, site, look));
  write(join(L.dir, 'compare', 'index.html'), comparePage(L, site));
  write(join(L.dir, 'admin', 'index.html'), adminPage(L));
}
