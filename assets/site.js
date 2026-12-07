/* Sihl Karaoke design demo: the working parts.
   - Sample dates roll forward with today's date, and past nights drop off by themselves.
   - The "on now" panel and queue button appear only while a night is on (or when the
     demo's Event night switch is pressed).
   - Add to calendar, song search, and a song list kept on the visitor's phone.
   Every page root is a .s element; /compare/ has eight of them, so nothing here assumes one. */
(() => {
  'use strict';

  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const PLACE_BAR = 'Partner bar, Adliswil';
  const PLACE_ROOM = 'Event room, Langnau am Albis';
  // One themed Saturday a month, named by month.
  const THEMES = ['Après-Ski Hits Night', 'Love Songs Night', 'Schlager Night', 'Musicals Night', 'Eurovision Night', 'Summer Hits Night',
    'Summer Hits Night', '90s Night', '80s Night', 'Halloween Karaoke', 'Duets Night', 'Christmas Classics Night'];
  const SONGS_KEY = 'sk-mysongs';
  const NIGHT_KEY = 'sk-night';
  const SCROLL_KEY = 'sk-scroll';

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const hhmm = d => pad(d.getHours()) + ':' + pad(d.getMinutes());
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const at = (day, time) => { const [h, m] = time.split(':').map(Number); const x = new Date(day); x.setHours(h, m, 0, 0); return x; };

  function night(day, from, to, title, place, tag) {
    const start = at(day, from);
    let end = at(day, to);
    if (end <= start) end = at(addDays(day, 1), to); // runs past midnight
    return { start, end, title, place, tag };
  }

  function thirdSaturday(year, month) {
    const first = new Date(year, month, 1);
    return new Date(first.getFullYear(), first.getMonth(), 1 + ((6 - first.getDay() + 7) % 7) + 14);
  }

  function sampleEvents(now) {
    const today = startOfDay(now);
    const list = [];
    // Every Friday at the partner bar (yesterday included, so a night past midnight still counts).
    for (let i = -1; i < 63; i++) {
      const d = addDays(today, i);
      if (d.getDay() !== 5) continue;
      const md = (d.getMonth() + 1) * 100 + d.getDate();
      if ([1224, 1225, 1226, 1231, 101].includes(md)) continue; // the bar is closed over the holidays
      list.push(night(d, '20:00', '00:30', 'Friday Night Karaoke', PLACE_BAR, 'Free entry'));
    }
    // A themed night on the third Saturday of each month.
    for (let k = -1; k < 3; k++) {
      const d = thirdSaturday(today.getFullYear(), today.getMonth() + k);
      list.push(night(d, '19:30', '00:00', THEMES[d.getMonth()], PLACE_ROOM, 'Reserve a table'));
    }
    // New Year's Eve, listed through December.
    if (today.getMonth() === 11) {
      list.push(night(new Date(today.getFullYear(), 11, 31), '21:00', '02:00', "New Year's Eve Karaoke", PLACE_BAR, 'Tickets'));
    }
    return list.filter(e => e.end > now).sort((a, b) => a.start - b.start);
  }

  const isLive = (e, now) => now >= e.start - 30 * 60000 && now < e.end;

  /* ---------- small helpers ---------- */
  const el = (tag, cls, text) => {
    const x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text != null) x.textContent = text;
    return x;
  };
  const store = {
    get(area, key) { try { return window[area].getItem(key); } catch { return null; } },
    set(area, key, v) { try { v == null ? window[area].removeItem(key) : window[area].setItem(key, v); } catch { /* private mode */ } }
  };
  const searchUrl = q => 'https://www.karafun.com/search/?query=' + encodeURIComponent(q).replace(/%20/g, '+');

  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = el('div', 'sk-toast');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.replaceChildren(el('b', null, 'Demo'), document.createTextNode(msg));
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 4500);
  }

  /* ---------- add to calendar (.ics made on the phone) ---------- */
  function downloadIcs(e) {
    const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = s => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const text = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sihl Karaoke design demo//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + z(e.start) + '-demo@sihlkaraoke',
      'DTSTAMP:' + z(new Date()),
      'DTSTART:' + z(e.start),
      'DTEND:' + z(e.end),
      'SUMMARY:' + esc(e.title + ' (demo sample)'),
      'LOCATION:' + esc(e.place),
      'DESCRIPTION:' + esc('A sample date from the Sihl Karaoke website demo. Not a real booking.'),
      'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar' }));
    const a = el('a');
    a.href = url;
    a.download = 'karaoke-' + e.start.getFullYear() + pad(e.start.getMonth() + 1) + pad(e.start.getDate()) + '.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  /* ---------- the event list and the "on now" panel ---------- */
  function eventCard(e) {
    const card = el('article', 'ev');
    const date = el('div', 'date');
    date.append(el('span', 'dow', DAY_NAMES[e.start.getDay()].slice(0, 3).toUpperCase()),
      el('span', 'd', String(e.start.getDate())),
      el('span', 'm', MONTH_NAMES[e.start.getMonth()].slice(0, 3).toUpperCase()));
    date.setAttribute('aria-label', DAY_NAMES[e.start.getDay()] + ' ' + e.start.getDate() + ' ' + MONTH_NAMES[e.start.getMonth()]);
    const body = el('div', 'ev-body');
    const act = el('div', 'ev-act');
    const cal = el('a', 'cal', 'Add to calendar');
    cal.href = '#';
    cal.addEventListener('click', ev => { ev.preventDefault(); downloadIcs(e); });
    act.append(el('span', 'tag', e.tag), cal);
    body.append(el('h3', null, e.title), el('p', 'meta', hhmm(e.start) + '–' + hhmm(e.end) + ' · ' + e.place), act);
    card.append(date, body);
    return card;
  }

  const nightOn = () => store.get('sessionStorage', NIGHT_KEY) === '1';

  function renderRoot(root, now) {
    let events = sampleEvents(now);

    // On now: a real sample night in progress, or the demo switch.
    const panel = root.querySelector('[data-tonight]');
    let shown = events.find(e => isLive(e, now));
    let preview = false;
    if (!shown && nightOn() && events.length) { shown = events[0]; preview = true; }
    if (panel) {
      panel.hidden = !shown;
      if (shown) {
        panel.querySelector('[data-tn-title]').textContent = shown.title;
        panel.querySelector('[data-tn-meta]').textContent = 'Until ' + hhmm(shown.end) + ' · ' + shown.place;
        panel.querySelector('[data-tn-demo]').hidden = !preview;
        events = events.filter(e => e !== shown);
      }
    }

    const box = root.querySelector('[data-events]');
    if (box) {
      const all = root.dataset.allDates === '1';
      box.replaceChildren(...events.slice(0, all ? 8 : 3).map(eventCard));
      root.querySelector('[data-empty]').hidden = events.length > 0;
      const more = root.querySelector('[data-all-dates]');
      more.hidden = events.length <= 3;
      more.textContent = all ? 'Fewer dates ↑' : 'All dates →';
    }

    const sticker = root.querySelector('[data-sticker]');
    if (sticker) sticker.textContent = 'New ' + MONTH_NAMES[now.getMonth()] + ' dates!';
  }

  /* ---------- my songs (this phone only) ---------- */
  function getSongs() {
    try {
      const v = JSON.parse(store.get('localStorage', SONGS_KEY) || '[]');
      return Array.isArray(v) ? v.filter(s => typeof s === 'string').slice(0, 50) : [];
    } catch { return []; }
  }
  function setSongs(list) {
    store.set('localStorage', SONGS_KEY, JSON.stringify(list));
    document.querySelectorAll('.s').forEach(renderSongs);
  }
  function renderSongs(root) {
    const ul = root.querySelector('[data-mylist-items]');
    if (!ul) return;
    const songs = getSongs();
    ul.replaceChildren(...songs.map(s => {
      const li = el('li');
      const find = el('a', null, 'Find');
      find.href = searchUrl(s);
      find.target = '_blank';
      find.rel = 'noopener';
      find.setAttribute('aria-label', 'Find ' + s + ' on KaraFun');
      const x = el('button', null, '×');
      x.type = 'button';
      x.setAttribute('aria-label', 'Remove ' + s);
      x.addEventListener('click', () => setSongs(getSongs().filter(t => t !== s)));
      li.append(el('span', null, s), find, x);
      return li;
    }));
    root.querySelector('[data-mylist-empty]').hidden = songs.length > 0;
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
    document.querySelectorAll('.s').forEach(r => renderRoot(r, now));
    document.querySelectorAll('[data-night]').forEach(b => b.setAttribute('aria-pressed', String(nightOn())));
  }

  // ?night=1 or ?night=0 in a shared link sets the Event night switch.
  const q = new URLSearchParams(location.search).get('night');
  if (q === '1' || q === '0') store.set('sessionStorage', NIGHT_KEY, q === '1' ? '1' : null);

  document.querySelectorAll('.s').forEach(initRoot);
  renderAll();
  setInterval(renderAll, 60000);

  document.querySelectorAll('[data-night]').forEach(b => b.addEventListener('click', () => {
    const on = !nightOn();
    store.set('sessionStorage', NIGHT_KEY, on ? '1' : null);
    renderAll();
    if (on && !document.querySelector('.frame-body')) window.scrollTo({ top: 0, behavior: 'smooth' });
    toast(on ? 'Event night preview: the page as it looks while a night is on, with the queue button at the top.'
      : 'Back to a normal day: the queue button is gone until the next night starts.');
  }));

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') document.querySelectorAll('.s.menu-open').forEach(closeMenu);
  });
  document.addEventListener('click', ev => {
    document.querySelectorAll('.s.menu-open').forEach(r => { if (!r.querySelector('.nav').contains(ev.target)) closeMenu(r); });
  });

  // Switching look keeps your place on the page.
  document.querySelectorAll('[data-look]').forEach(a => a.addEventListener('click', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    store.set('sessionStorage', SCROLL_KEY, String(max > 0 ? scrollY / max : 0));
  }));
  const ratio = parseFloat(store.get('sessionStorage', SCROLL_KEY));
  store.set('sessionStorage', SCROLL_KEY, null);
  if (ratio > 0) requestAnimationFrame(() => window.scrollTo({ top: ratio * (document.documentElement.scrollHeight - innerHeight), behavior: 'instant' }));

  // The owner's screens borrow the same sample dates.
  const od = document.querySelectorAll('[data-od]');
  if (od.length) {
    const now = new Date();
    const themed = sampleEvents(now).find(e => e.tag === 'Reserve a table');
    let fri = startOfDay(now);
    do { fri = addDays(fri, -1); } while (fri.getDay() !== 5);
    const values = {
      'theme-title': themed && themed.title,
      'theme-date': themed && DAY_NAMES[themed.start.getDay()].slice(0, 3) + ' ' + themed.start.getDate() + ' ' + MONTH_NAMES[themed.start.getMonth()].slice(0, 3) + ' ' + themed.start.getFullYear(),
      'last-friday': 'Friday, ' + fri.getDate() + ' ' + MONTH_NAMES[fri.getMonth()]
    };
    od.forEach(x => { const v = values[x.getAttribute('data-od')]; if (v) x.textContent = v; });
  }
})();
