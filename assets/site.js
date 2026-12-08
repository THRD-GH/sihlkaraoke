/* Sihl Karaoke design demo: the working parts, in English and German.
   - Sample dates roll forward with today's date, and past nights drop off by themselves.
   - Nights, photos and place switches added in the demo editor (/admin/) are kept in this
     browser (localStorage) and shown on the site. Nothing is uploaded.
   - The "on now" panel and queue button appear only while a night is on, or when the demo's
     Event night switch is pressed.
   - Add to calendar, song search, a song list kept on the visitor's phone, and a phone-sized
     view of any page for computers.
   Every page root is a .s element; /compare/ has eight of them, so nothing here assumes one.
   window.SK is the small API the editor (admin.js) uses. */
(() => {
  'use strict';

  const LANG = (document.documentElement.lang || 'en').slice(0, 2) === 'de' ? 'de' : 'en';
  const params = new URLSearchParams(location.search);
  const EMBED = params.get('embed') === '1' && window.top !== window;
  if (EMBED) document.documentElement.classList.add('embed');
  // assets/photos/, whichever folder the page is in (pages sit one or two levels down)
  const PHOTOS = document.currentScript ? new URL('photos/', document.currentScript.src).href : '/assets/photos/';

  const TEXT = {
    en: {
      days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      dow: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'],
      mon: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
      dateLong: d => TEXT.en.days[d.getDay()] + ' ' + d.getDate() + ' ' + TEXT.en.months[d.getMonth()],
      dateShort: d => TEXT.en.days[d.getDay()].slice(0, 3) + ' ' + d.getDate() + ' ' + TEXT.en.months[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(),
      fri: 'Friday Night Karaoke',
      themes: ['Après-Ski Hits Night', 'Love Songs Night', 'Schlager Night', 'Musicals Night', 'Eurovision Night', 'Summer Hits Night',
        'Summer Hits Night', '90s Night', '80s Night', 'Halloween Karaoke', 'Duets Night', 'Christmas Classics Night'],
      nye: "New Year's Eve Karaoke",
      tag: { free: 'Free entry', reserve: 'Reserve a table', tickets: 'Tickets' },
      places: {
        bar: { name: 'Partner bar, Adliswil', regular: 'Every Friday from 20:00' },
        room: { name: 'Event room, Langnau am Albis', regular: 'Themed nights, one Saturday a month' },
        terrace: { name: 'Summer terrace, Zurich', regular: 'Summer Thursdays from 19:00' },
        home: { name: 'Your place', regular: 'Private parties: we bring the kit' }
      },
      cal: 'Add to calendar',
      calSuffix: ' (demo sample)',
      calDesc: 'A sample date from the Sihl Karaoke website demo. Not a real booking.',
      all: 'All dates →', fewer: 'Fewer dates ↑',
      until: t => 'Until ' + t,
      sticker: m => 'New ' + m + ' dates!',
      find: 'Find', findAria: s => 'Find ' + s + ' on KaraFun', remove: s => 'Remove ' + s,
      search: 'https://www.karafun.com/search/?query=',
      nightOn: 'Event night preview: the page as it looks while a night is on, with the queue button at the top.',
      nightOff: 'Back to a normal day: the queue button is gone until the next night starts.',
      pvClose: 'Close phone view', pvCap: 'Phone view · 390 × 844',
      demo: 'Demo', photoAlt: 'Photo from a karaoke night',
      samples: ['Two women laughing as they sing together', 'Two friends singing a duet',
        'A microphone on a stand, with party lights behind', 'A man singing in a packed bar, in black and white',
        'A woman singing under pink stage lights', 'A woman in a denim jacket singing on stage']
    },
    de: {
      days: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
      months: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
      dow: ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'],
      mon: ['JAN', 'FEB', 'MÄR', 'APR', 'MAI', 'JUN', 'JUL', 'AUG', 'SEP', 'OKT', 'NOV', 'DEZ'],
      dateLong: d => TEXT.de.days[d.getDay()] + ', ' + d.getDate() + '. ' + TEXT.de.months[d.getMonth()],
      dateShort: d => { const m = TEXT.de.months[d.getMonth()]; return TEXT.de.days[d.getDay()].slice(0, 2) + ', ' + d.getDate() + '. ' + (m.length <= 4 ? m : m.slice(0, 3) + '.') + ' ' + d.getFullYear(); },
      fri: 'Freitags-Karaoke',
      themes: ['Après-Ski-Hits', 'Lovesongs-Abend', 'Schlagerabend', 'Musical-Abend', 'ESC-Abend', 'Sommerhits-Abend',
        'Sommerhits-Abend', '90er-Abend', '80er-Abend', 'Halloween-Karaoke', 'Duett-Abend', 'Weihnachts-Hits'],
      nye: 'Silvester-Karaoke',
      tag: { free: 'Eintritt frei', reserve: 'Tisch reservieren', tickets: 'Tickets' },
      places: {
        bar: { name: 'Partnerbar, Adliswil', regular: 'Jeden Freitag ab 20:00' },
        room: { name: 'Eventraum, Langnau am Albis', regular: 'Themenabende, einmal im Monat am Samstag' },
        terrace: { name: 'Sommerterrasse, Zürich', regular: 'Im Sommer donnerstags ab 19:00' },
        home: { name: 'Bei dir', regular: 'Private Anlässe: Wir bringen alles mit' }
      },
      cal: 'In den Kalender',
      calSuffix: ' (Demo-Beispiel)',
      calDesc: 'Ein Beispieldatum aus der Demo der Sihl-Karaoke-Website. Keine echte Buchung.',
      all: 'Alle Daten →', fewer: 'Weniger Daten ↑',
      until: t => 'Bis ' + t,
      sticker: m => 'Neue Daten im ' + m + '!',
      find: 'Suchen', findAria: s => s + ' bei KaraFun suchen', remove: s => s + ' entfernen',
      search: 'https://www.karafun.de/search/?query=',
      nightOn: 'Vorschau Live-Abend: So sieht die Seite aus, solange ein Abend läuft, mit dem Anmelde-Knopf zuoberst.',
      nightOff: 'Wieder ein normaler Tag: Der Anmelde-Knopf ist weg, bis der nächste Abend beginnt.',
      pvClose: 'Handyansicht schliessen', pvCap: 'Handyansicht · 390 × 844',
      demo: 'Demo', photoAlt: 'Foto von einem Karaoke-Abend',
      samples: ['Zwei Frauen singen zusammen und lachen', 'Zwei Freundinnen singen ein Duett',
        'Ein Mikrofon auf dem Ständer, dahinter Partylichter', 'Ein Mann singt in einer vollen Bar, schwarz-weiss',
        'Eine Frau singt im pinken Bühnenlicht', 'Eine Frau in Jeansjacke singt auf der Bühne']
    }
  };
  const T = TEXT[LANG];

  const KEY = { songs: 'sk-mysongs', events: 'sk-events', hidden: 'sk-hidden', places: 'sk-places', photos: 'sk-photos',
    night: 'sk-night', scroll: 'sk-scroll', phone: 'sk-phone', look: 'sk-look' };

  /* ---------- storage ---------- */
  const store = {
    get(area, key) { try { return window[area].getItem(key); } catch { return null; } },
    set(area, key, v) { try { v == null ? window[area].removeItem(key) : window[area].setItem(key, v); return true; } catch { return false; } }
  };
  const jget = (key, fallback) => { try { const v = JSON.parse(store.get('localStorage', key)); return v == null ? fallback : v; } catch { return fallback; } };
  const jset = (key, v) => store.set('localStorage', key, v == null ? null : JSON.stringify(v));
  const list = key => { const v = jget(key, []); return Array.isArray(v) ? v : []; };

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const hhmm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const at = (day, time) => { const [h, m] = time.split(':').map(Number); const x = new Date(day); x.setHours(h, m, 0, 0); return x; };
  function span(day, from, to) {
    const start = at(day, from);
    let end = at(day, to);
    if (end <= start) end = at(addDays(day, 1), to); // runs past midnight
    return { start, end };
  }
  const thirdSaturday = (y, m) => { const f = new Date(y, m, 1); return new Date(f.getFullYear(), f.getMonth(), 1 + ((6 - f.getDay() + 7) % 7) + 14); };

  function sampleEvents(now) {
    const today = startOfDay(now);
    const out = [];
    const add = (day, from, to, kind, title, place, entry) => out.push({ id: 's-' + ymd(day) + '-' + kind, ...span(day, from, to), title, place, entry, sample: true });
    // Every Friday at the partner bar (yesterday included, so a night past midnight still counts).
    for (let i = -1; i < 63; i++) {
      const d = addDays(today, i);
      if (d.getDay() !== 5) continue;
      const md = (d.getMonth() + 1) * 100 + d.getDate();
      if ([1224, 1225, 1226, 1231, 101].includes(md)) continue; // the bar is closed over the holidays
      add(d, '20:00', '00:30', 'fri', T.fri, 'bar', 'free');
    }
    // A themed night on the third Saturday of each month.
    for (let k = -1; k < 3; k++) {
      const d = thirdSaturday(today.getFullYear(), today.getMonth() + k);
      add(d, '19:30', '00:00', 'theme', T.themes[d.getMonth()], 'room', 'reserve');
    }
    // New Year's Eve, listed through December.
    if (today.getMonth() === 11) add(new Date(today.getFullYear(), 11, 31), '21:00', '02:00', 'nye', T.nye, 'bar', 'tickets');
    return out;
  }

  function userEvents() {
    return list(KEY.events).filter(u => u && u.id && /^\d{4}-\d\d-\d\d$/.test(u.date || '') && /^\d\d:\d\d$/.test(u.from || '') && /^\d\d:\d\d$/.test(u.to || ''))
      .map(u => { const [y, m, d] = u.date.split('-').map(Number); return { ...u, ...span(new Date(y, m - 1, d), u.from, u.to), title: String(u.title || '').slice(0, 80) }; });
  }

  // Everything still to come: the samples (minus any the editor removed) and the editor's own.
  function events(now = new Date()) {
    const hidden = new Set(list(KEY.hidden));
    return sampleEvents(now).filter(e => !hidden.has(e.id)).concat(userEvents())
      .filter(e => e.end > now).sort((a, b) => a.start - b.start);
  }

  const isLive = (e, now) => now >= e.start - 30 * 60000 && now < e.end;
  const placeOn = id => { const p = jget(KEY.places, {}); return p && typeof p === 'object' && id in p ? !!p[id] : id !== 'terrace'; };
  const placeName = id => (T.places[id] || { name: id }).name;

  /* ---------- small helpers ---------- */
  const el = (tag, cls, text) => {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = text;
    return x;
  };
  const searchUrl = q => T.search + encodeURIComponent(q).replace(/%20/g, '+');

  let toastEl, toastTimer;
  // toast(message, { label, action: { text, href | onClick } })
  function toast(msg, opts = {}) {
    if (!toastEl) {
      toastEl = el('div', 'sk-toast');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    const parts = [el('b', null, opts.label || T.demo), document.createTextNode(msg)];
    if (opts.action) {
      const a = el(opts.action.href ? 'a' : 'button', 'sk-toast-act', opts.action.text);
      if (opts.action.href) { a.href = opts.action.href; if (EMBED) a.target = '_top'; }
      else { a.type = 'button'; a.addEventListener('click', () => { toastEl.classList.remove('show'); opts.action.onClick(); }); }
      parts.push(a);
    }
    toastEl.replaceChildren(...parts);
    toastEl.classList.add('show');
    toastEl.style.pointerEvents = opts.action ? 'auto' : 'none';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove('show'); toastEl.style.pointerEvents = 'none'; }, opts.action ? 7000 : 4500);
  }

  /* ---------- add to calendar (.ics made on the phone) ---------- */
  function downloadIcs(e) {
    const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const text = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sihl Karaoke design demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + z(e.start) + '-' + e.id + '@sihlkaraoke.xyz',
      'DTSTAMP:' + z(new Date()),
      'DTSTART:' + z(e.start),
      'DTEND:' + z(e.end),
      'SUMMARY:' + esc(e.title + T.calSuffix),
      'LOCATION:' + esc(placeName(e.place)),
      'DESCRIPTION:' + esc(T.calDesc),
      'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
    const a = el('a');
    a.href = url;
    a.download = 'karaoke-' + ymd(e.start).replace(/-/g, '') + '.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  /* ---------- the event list, the "on now" panel, places and photos ---------- */
  function eventCard(e) {
    const card = el('article', 'ev');
    const date = el('div', 'date');
    date.append(el('span', 'dow', T.dow[e.start.getDay()]), el('span', 'd', String(e.start.getDate())), el('span', 'm', T.mon[e.start.getMonth()]));
    date.setAttribute('aria-label', T.dateLong(e.start));
    const body = el('div', 'ev-body');
    const act = el('div', 'ev-act');
    const cal = el('a', 'cal', T.cal);
    cal.href = '#';
    cal.addEventListener('click', ev => { ev.preventDefault(); downloadIcs(e); });
    act.append(el('span', 'tag', T.tag[e.entry] || T.tag.free), cal);
    body.append(el('h3', null, e.title), el('p', 'meta', hhmm(e.start) + '–' + hhmm(e.end) + ' · ' + placeName(e.place)), act);
    card.append(date, body);
    return card;
  }

  const nightOn = () => store.get('sessionStorage', KEY.night) === '1';

  function renderRoot(root, now) {
    let evs = events(now);

    const panel = root.querySelector('[data-tonight]');
    let shown = evs.find(e => isLive(e, now));
    let preview = false;
    if (!shown && nightOn() && evs.length) { shown = evs[0]; preview = true; }
    if (panel) {
      panel.hidden = !shown;
      if (shown) {
        panel.querySelector('[data-tn-title]').textContent = shown.title;
        panel.querySelector('[data-tn-meta]').textContent = T.until(hhmm(shown.end)) + ' · ' + placeName(shown.place);
        panel.querySelector('[data-tn-demo]').hidden = !preview;
        evs = evs.filter(e => e !== shown);
      }
    }

    const box = root.querySelector('[data-events]');
    if (box) {
      const all = root.dataset.allDates === '1';
      box.replaceChildren(...evs.slice(0, all ? 8 : 3).map(eventCard));
      root.querySelector('[data-empty]').hidden = evs.length > 0;
      const more = root.querySelector('[data-all-dates]');
      more.hidden = evs.length <= 3;
      more.textContent = all ? T.fewer : T.all;
    }

    root.querySelectorAll('[data-place]').forEach(v => { v.hidden = !placeOn(v.getAttribute('data-place')); });

    const gallery = root.querySelector('[data-gallery]');
    if (gallery) {
      const photos = list(KEY.photos).filter(p => p && typeof p.src === 'string' && p.src.startsWith('data:image/'));
      const shades = ['', 'p2', 'p3', 'p2', 'p3', ''];
      gallery.replaceChildren(...shades.map((shade, i) => {
        const tile = el('div', 'ph has-img' + (shade ? ' ' + shade : ''));
        // The owners' photos come first; sample pictures fill the rest of the six tiles.
        const own = photos[i], n = i - photos.length;
        const img = el('img');
        img.src = own ? own.src : PHOTOS + 'gallery-' + (n + 1) + '.jpg';
        img.alt = own ? T.photoAlt : T.samples[n];
        img.loading = 'lazy';
        if (!own) img.width = img.height = 480;
        tile.append(img);
        return tile;
      }));
    }

    const sticker = root.querySelector('[data-sticker]');
    if (sticker) sticker.textContent = T.sticker(T.months[now.getMonth()]);
  }

  /* ---------- my songs (this phone only) ---------- */
  const getSongs = () => list(KEY.songs).filter(s => typeof s === 'string').slice(0, 50);
  function setSongs(songs) {
    jset(KEY.songs, songs);
    document.querySelectorAll('.s').forEach(renderSongs);
  }
  function renderSongs(root) {
    const ul = root.querySelector('[data-mylist-items]');
    if (!ul) return;
    const songs = getSongs();
    ul.replaceChildren(...songs.map(s => {
      const li = el('li');
      const find = el('a', null, T.find);
      find.href = searchUrl(s);
      find.target = '_blank';
      find.rel = 'noopener';
      find.setAttribute('aria-label', T.findAria(s));
      const x = el('button', null, '×');
      x.type = 'button';
      x.setAttribute('aria-label', T.remove(s));
      x.addEventListener('click', () => setSongs(getSongs().filter(t => t !== s)));
      li.append(el('span', null, s), find, x);
      return li;
    }));
    root.querySelector('[data-mylist-empty]').hidden = songs.length > 0;
  }

  /* ---------- phone view: this page at phone size, for computers ---------- */
  let pv = null, pendingRatio = 0;
  const phoneOn = () => store.get('sessionStorage', KEY.phone) === '1';
  const pvFrame = () => pv && pv.querySelector('iframe');
  function embedUrl() {
    const u = new URL(location.href);
    u.hash = '';
    u.searchParams.delete('night');
    u.searchParams.set('embed', '1');
    return u.pathname + u.search + location.hash; // the editor's hash is its current screen
  }
  function syncControls() {
    document.querySelectorAll('[data-phone]').forEach(b => b.setAttribute('aria-pressed', String(!!pv)));
    document.querySelectorAll('[data-night]').forEach(b => b.setAttribute('aria-pressed', String(nightOn())));
  }
  function openPhone() {
    if (EMBED || innerWidth < 760) return;
    store.set('sessionStorage', KEY.phone, '1');
    if (!pv) {
      pv = el('div', 'pv');
      pv.setAttribute('role', 'dialog');
      pv.setAttribute('aria-label', T.pvCap);
      const close = el('button', 'pv-close', '× ' + T.pvClose);
      close.type = 'button';
      close.addEventListener('click', closePhone);
      const device = el('div', 'pv-device');
      const frame = el('iframe');
      frame.title = T.pvCap;
      frame.src = embedUrl();
      frame.addEventListener('load', () => {
        if (pendingRatio > 0) {
          const w = frame.contentWindow, h = w.document.documentElement;
          w.scrollTo({ top: pendingRatio * (h.scrollHeight - w.innerHeight), behavior: 'instant' });
          pendingRatio = 0;
        }
      });
      device.append(frame);
      pv.append(close, device, el('p', 'pv-cap', T.pvCap));
      document.body.appendChild(pv);
    }
    document.documentElement.classList.add('pv-open');
    syncControls();
  }
  function closePhone() {
    store.set('sessionStorage', KEY.phone, null);
    const hadFocus = pv && (pv.contains(document.activeElement) || document.activeElement === pv.querySelector('iframe'));
    if (pv) { pv.remove(); pv = null; }
    document.documentElement.classList.remove('pv-open');
    syncControls();
    // Hand focus back to the Phone button rather than leaving it on the page body.
    if (hadFocus || document.activeElement === document.body) document.querySelector('.demobar [data-phone]')?.focus();
  }

  /* ---------- wiring ---------- */
  function scrollInFrame(root, target) {
    const frame = root.closest('.frame-body');
    if (!frame) return false;
    const nav = root.querySelector('.nav');
    const top = frame.scrollTop + target.getBoundingClientRect().top - frame.getBoundingClientRect().top - (nav ? nav.offsetHeight : 0) - 8;
    frame.scrollTo({ top, behavior: 'smooth' });
    return true;
  }

  function closeMenu(root) {
    root.classList.remove('menu-open');
    const b = root.querySelector('.burger');
    if (b) b.setAttribute('aria-expanded', 'false');
  }

  function initRoot(root) {
    if (EMBED) root.querySelectorAll('.lang a, [data-top]').forEach(a => { a.target = '_top'; });
    root.addEventListener('click', ev => {
      const a = ev.target.closest('a');
      if (!a || !root.contains(a)) return;
      if (a.hasAttribute('data-demo')) {
        ev.preventDefault();
        toast(a.getAttribute('data-demo'));
        return;
      }
      const href = a.getAttribute('href') || '';
      if (href.length > 1 && href[0] === '#') {
        closeMenu(root);
        const target = root.querySelector(href);
        if (target && scrollInFrame(root, target)) ev.preventDefault();
      }
    });

    const burger = root.querySelector('.burger');
    if (burger) burger.addEventListener('click', () => {
      const open = root.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', String(open));
    });

    const more = root.querySelector('[data-all-dates]');
    if (more) more.addEventListener('click', () => {
      root.dataset.allDates = root.dataset.allDates === '1' ? '0' : '1';
      renderRoot(root, new Date());
    });

    const form = root.querySelector('[data-search]');
    if (form) {
      const input = form.querySelector('input');
      form.querySelector('[data-save]').addEventListener('click', () => {
        const v = input.value.trim().replace(/\s+/g, ' ').slice(0, 80);
        if (!v) { input.focus(); return; }
        const songs = getSongs();
        if (!songs.some(s => s.toLowerCase() === v.toLowerCase())) songs.push(v);
        input.value = '';
        setSongs(songs);
      });
    }

    renderRoot(root, new Date());
    renderSongs(root);
  }

  function renderAll() {
    const now = new Date();
    document.querySelectorAll('.s').forEach(r => { renderRoot(r, now); renderSongs(r); });
    syncControls();
    const f = pvFrame();
    if (f) { try { f.contentWindow.SK.renderAll(); } catch { /* still loading */ } }
  }

  // ?night=1 or ?night=0 in a shared link sets the Event night switch.
  const q = params.get('night');
  if (q === '1' || q === '0') store.set('sessionStorage', KEY.night, q === '1' ? '1' : null);
  if (document.body.dataset.look) store.set('sessionStorage', KEY.look, document.body.dataset.look);

  document.querySelectorAll('.s').forEach(initRoot);
  renderAll();
  setInterval(renderAll, 60000);
  window.addEventListener('storage', renderAll); // the editor open in another tab, or in the phone view

  document.querySelectorAll('[data-night]').forEach(b => b.addEventListener('click', () => {
    const on = !nightOn();
    store.set('sessionStorage', KEY.night, on ? '1' : null);
    renderAll();
    if (on) {
      const f = pvFrame();
      if (f) { try { f.contentWindow.scrollTo({ top: 0, behavior: 'smooth' }); } catch { /* ignore */ } }
      else if (!document.querySelector('.frame-body')) window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    toast(on ? T.nightOn : T.nightOff);
  }));

  document.querySelectorAll('[data-phone]').forEach(b => b.addEventListener('click', () => (pv ? closePhone() : openPhone())));

  // The language switch keeps your place on the page.
  document.querySelectorAll('.lang a').forEach(a => a.addEventListener('click', () => {
    if (location.hash && !a.getAttribute('href').includes('#')) a.setAttribute('href', a.getAttribute('href') + location.hash);
  }));

  document.addEventListener('keydown', ev => {
    if (ev.key !== 'Escape') return;
    document.querySelectorAll('.s.menu-open').forEach(closeMenu);
    if (pv) closePhone();
  });
  document.addEventListener('click', ev => {
    document.querySelectorAll('.s.menu-open').forEach(r => { if (!r.querySelector('.nav').contains(ev.target)) closeMenu(r); });
  });

  // Switching look keeps your place on the page (in the phone view too).
  document.querySelectorAll('a[data-look]').forEach(a => a.addEventListener('click', () => {
    let w = window;
    const f = pvFrame();
    if (f) { try { w = f.contentWindow; } catch { /* ignore */ } }
    const max = w.document.documentElement.scrollHeight - w.innerHeight;
    store.set('sessionStorage', KEY.scroll, String(max > 0 ? w.scrollY / max : 0));
  }));
  const ratio = parseFloat(store.get('sessionStorage', KEY.scroll));
  store.set('sessionStorage', KEY.scroll, null);
  if (!EMBED && phoneOn() && innerWidth >= 760) {
    pendingRatio = ratio > 0 ? ratio : 0;
    openPhone();
  } else if (ratio > 0) {
    requestAnimationFrame(() => window.scrollTo({ top: ratio * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }));
  }

  window.SK = {
    lang: LANG, T, KEY, EMBED, jget, jset, list, store, toast, renderAll, openPhone, closePhone,
    events, sampleEvents, userEvents, span, ymd, hhmm, startOfDay, addDays, placeOn, placeName,
    lastLook: () => store.get('sessionStorage', KEY.look) || 'neon'
  };
})();
