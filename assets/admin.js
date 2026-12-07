/* The demo editor: what the owners would use to add nights, photos and places.
   Everything is saved in this browser (localStorage, via window.SK from site.js) and shows
   on the demo site straight away. Photos are shrunk and re-encoded in the browser, which
   also drops their location data; nothing is uploaded. */
(() => {
  'use strict';
  const SK = window.SK;
  const app = document.getElementById('app');
  if (!SK || !app) return;
  const K = SK.KEY;

  const S = {
    en: {
      events: 'Events', newEvent: '+ New event', comingUp: 'Coming up', noneComing: 'Nothing coming up. Add the next night with New event.',
      sample: 'Sample', mine: 'Added by you', edit: 'Edit', remove: 'Remove', undo: 'Undo', removed: 'Removed from the site.',
      dropsOff: 'Past nights drop off the list, and the site, by themselves.',
      newTitle: 'New event', editTitle: 'Edit event', back: '‹ Events',
      fTitle: 'Title', fTitlePh: 'e.g. Friday Night Karaoke', fDate: 'Date', fFrom: 'Starts', fTo: 'Ends', fWhere: 'Where',
      fWhereHelp: 'Your saved places. Switch them on or off under Places.', fEntry: 'Entry', entries: ['Free', 'Reserve', 'Tickets'],
      publish: 'Publish', save: 'Save changes', cancel: 'Cancel',
      formHint: 'On the real site it is live about two minutes later; in this demo, straight away. It drops off by itself once the night is over.',
      errTitle: 'Give the night a title.', errDate: 'Pick a date.', errPast: 'That night would already be over. Pick a later date.',
      errPlace: 'Switch on at least one place under Places first.',
      published: 'Published. It is on the site now.', saved: 'Saved. The site shows the change now.', viewSite: 'View on site',
      photos: 'Photos', album: 'Album', albums: ['Friday nights', 'Themed nights', 'Private parties'], choose: '+ Choose photos', choosing: 'Preparing photos…',
      chosen: (n, m) => `${n} chosen · ${m} will be published. Tap a photo to leave it out.`,
      consent: 'Everyone recognisable in these photos has agreed to be online.',
      consentSmall: 'Crowd shots from behind, the host, the stage and the kit are always fine.',
      auto: '<b>Done for you:</b> location data removed and photos resized before anything is saved.',
      publishN: m => (m === 1 ? 'Publish 1 photo' : `Publish ${m} photos`),
      takeDown: 'Someone asks to be taken down? Find the photo below and press Remove.',
      onSite: 'On the site', noPhotos: 'No photos yet. The site shows sample pictures until some are added.',
      photosDemo: 'In this demo, photos stay in this browser. Nothing is uploaded.',
      photosPublished: n => (n === 1 ? '1 photo published.' : `${n} photos published.`), photoRemoved: 'Photo removed from the site.',
      full: 'The demo keeps 12 photos at most, so the oldest made room.', tooBig: 'This browser has no room for more photos. Remove some first.',
      badFile: 'That file could not be read as a photo.',
      places: 'Places', placesNote: 'Switched off, a place disappears from the site. Its past photos stay in the gallery.',
      placeOn: n => n + ' is on the site.', placeOff: n => n + ' is hidden from the site.',
      about: 'How it works',
      steps: [['On the phone', 'The owner fills in a form. There is no page layout to move, so nothing can be knocked out of place.'],
        ['Saved', "The entry is stored as a small file in the site's own account, which belongs to the business."],
        ['Rebuilt', 'The site rebuilds itself: photos resized, pages written, and each event listed in a form Google can show in its event results.'],
        ['Live', "About two minutes later, at the business's own domain."]],
      stale: 'When nobody updates for a while',
      staleText: "Past nights hide themselves on the visitor's phone by date, even if the site has not been rebuilt. When nothing is booked, visitors see this instead of an old date:",
      emptyH: 'No dates announced right now', emptyP: 'New nights go on Instagram first.', emptyB: 'Follow on Instagram',
      owns: 'Who owns it', ownsText: "The domain, the site's account and the editor log-ins are all in the business's name. Whoever builds it can hand it on without anything breaking.",
      cost: 'What it costs to run', costText: 'The domain and the email mailbox. Hosting and the editor are free, and there is no server or plugin to keep updated.',
      reset: 'Reset the demo', resetText: 'Clears the events, photos and place switches changed in this browser, and brings back the samples.',
      resetDone: 'Demo reset. The samples are back.', saveFail: 'This browser would not save that. Private browsing can block it.'
    },
    de: {
      events: 'Termine', newEvent: '+ Neuer Termin', comingUp: 'Demnächst', noneComing: 'Nichts geplant. Den nächsten Abend mit «Neuer Termin» eintragen.',
      sample: 'Beispiel', mine: 'Selbst eingetragen', edit: 'Bearbeiten', remove: 'Entfernen', undo: 'Rückgängig', removed: 'Von der Website entfernt.',
      dropsOff: 'Vergangene Abende verschwinden von selbst aus der Liste und von der Website.',
      newTitle: 'Neuer Termin', editTitle: 'Termin bearbeiten', back: '‹ Termine',
      fTitle: 'Titel', fTitlePh: 'z. B. Freitags-Karaoke', fDate: 'Datum', fFrom: 'Beginn', fTo: 'Ende', fWhere: 'Ort',
      fWhereHelp: 'Die gespeicherten Orte. Unter «Orte» lassen sie sich ein- und ausschalten.', fEntry: 'Eintritt', entries: ['Frei', 'Reservation', 'Tickets'],
      publish: 'Veröffentlichen', save: 'Änderungen speichern', cancel: 'Abbrechen',
      formHint: 'Auf der echten Website ist der Termin etwa zwei Minuten später online, in dieser Demo sofort. Nach dem Abend verschwindet er von selbst.',
      errTitle: 'Bitte einen Titel für den Abend eingeben.', errDate: 'Bitte ein Datum wählen.', errPast: 'Dieser Abend wäre schon vorbei. Bitte ein späteres Datum wählen.',
      errPlace: 'Zuerst unter «Orte» mindestens einen Ort einschalten.',
      published: 'Veröffentlicht. Der Termin ist jetzt auf der Website.', saved: 'Gespeichert. Die Website zeigt die Änderung jetzt.', viewSite: 'Auf der Website ansehen',
      photos: 'Fotos', album: 'Album', albums: ['Freitagabende', 'Themenabende', 'Private Anlässe'], choose: '+ Fotos auswählen', choosing: 'Fotos werden vorbereitet …',
      chosen: (n, m) => `${n} ausgewählt · ${m} werden veröffentlicht. Ein Foto antippen, um es wegzulassen.`,
      consent: 'Alle, die auf diesen Fotos erkennbar sind, sind einverstanden, online zu erscheinen.',
      consentSmall: 'Gäste von hinten, Moderation, Bühne und Technik gehen immer.',
      auto: '<b>Wird automatisch erledigt:</b> Standortdaten entfernt und Fotos verkleinert, bevor etwas gespeichert wird.',
      publishN: m => (m === 1 ? '1 Foto veröffentlichen' : `${m} Fotos veröffentlichen`),
      takeDown: 'Jemand möchte nicht online sein? Das Foto unten suchen und «Entfernen» drücken.',
      onSite: 'Auf der Website', noPhotos: 'Noch keine Fotos. Bis welche dazukommen, zeigt die Website Beispielbilder.',
      photosDemo: 'In dieser Demo bleiben die Fotos in diesem Browser. Es wird nichts hochgeladen.',
      photosPublished: n => (n === 1 ? '1 Foto veröffentlicht.' : `${n} Fotos veröffentlicht.`), photoRemoved: 'Foto von der Website entfernt.',
      full: 'Die Demo behält höchstens 12 Fotos, die ältesten haben Platz gemacht.', tooBig: 'In diesem Browser ist kein Platz für weitere Fotos. Bitte zuerst einige entfernen.',
      badFile: 'Diese Datei liess sich nicht als Foto lesen.',
      places: 'Orte', placesNote: 'Ausgeschaltet verschwindet ein Ort von der Website. Seine bisherigen Fotos bleiben in der Galerie.',
      placeOn: n => n + ' ist auf der Website.', placeOff: n => n + ' ist auf der Website ausgeblendet.',
      about: 'So geht’s',
      steps: [['Auf dem Handy', 'Die Inhaber füllen ein Formular aus. Es gibt kein Seitenlayout zum Verschieben, also kann nichts verrutschen.'],
        ['Gespeichert', 'Der Eintrag wird als kleine Datei im Konto der Website gespeichert, das der Firma gehört.'],
        ['Neu aufgebaut', 'Die Website baut sich selbst neu auf: Fotos verkleinert, Seiten geschrieben und jeder Termin so eingetragen, dass Google ihn in seinen Event-Ergebnissen zeigen kann.'],
        ['Online', 'Etwa zwei Minuten später, auf der eigenen Domain der Firma.']],
      stale: 'Wenn eine Weile niemand etwas einträgt',
      staleText: 'Vergangene Abende blenden sich auf dem Handy der Besucher nach Datum selbst aus, auch wenn die Website nicht neu aufgebaut wurde. Ist nichts geplant, sehen Besucher statt eines alten Datums dies:',
      emptyH: 'Im Moment sind keine Daten angekündigt', emptyP: 'Neue Abende gibt es zuerst auf Instagram.', emptyB: 'Auf Instagram folgen',
      owns: 'Wem es gehört', ownsText: 'Domain, Website-Konto und Editor-Zugänge laufen alle auf den Namen der Firma. Wer die Website baut, kann sie weitergeben, ohne dass etwas kaputtgeht.',
      cost: 'Was der Betrieb kostet', costText: 'Die Domain und das E-Mail-Postfach. Hosting und Editor sind gratis, und es gibt keinen Server und keine Plugins, die aktualisiert werden müssen.',
      reset: 'Demo zurücksetzen', resetText: 'Löscht die Termine, Fotos und Ort-Schalter, die in diesem Browser geändert wurden, und holt die Beispiele zurück.',
      resetDone: 'Demo zurückgesetzt. Die Beispiele sind wieder da.', saveFail: 'Dieser Browser hat das nicht gespeichert. Privates Surfen kann das verhindern.'
    }
  }[SK.lang];

  /* ---------- helpers ---------- */
  function h(tag, props, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : String(kid));
    return e;
  }
  const field = (label, control, help) => h('label', { class: 'field' }, h('span', { class: 'lbl', text: label }), control, help && h('span', { class: 'help', text: help }));
  const siteUrl = hash => '../' + SK.lastLook() + '/' + (hash || '');
  const done = (msg, hash) => SK.toast(msg, { label: '✓', action: hash != null ? { text: S.viewSite, href: siteUrl(hash) } : undefined });
  const tile = d => h('div', { class: 'tile', 'aria-label': SK.T.dateLong(d) },
    h('span', { class: 'dow', text: SK.T.dow[d.getDay()] }), h('span', { class: 'd', text: String(d.getDate()) }), h('span', { class: 'm', text: SK.T.mon[d.getMonth()] }));

  document.querySelectorAll('[data-view-site]').forEach(a => { a.href = siteUrl(); if (SK.EMBED) a.target = '_top'; });
  if (SK.EMBED) document.querySelectorAll('.ad-top .lang a').forEach(a => { a.target = '_top'; });

  /* ---------- events ---------- */
  function viewEvents() {
    const evs = SK.events(new Date());
    app.replaceChildren(
      h('div', { class: 'ad-head' }, h('h1', { text: S.events }), h('a', { class: 'btn-add', href: '#new', text: S.newEvent })),
      h('h2', { class: 'ad-h2', text: S.comingUp }),
      evs.length ? h('div', { class: 'rows' }, evs.map(eventRow)) : h('p', { class: 'empty-note', text: S.noneComing }),
      h('p', { class: 'hint', text: S.dropsOff }));
  }

  function eventRow(e) {
    return h('div', { class: 'row' },
      tile(e.start),
      h('div', { class: 'row-main' },
        h('b', { text: e.title }),
        h('small', { text: SK.hhmm(e.start) + '–' + SK.hhmm(e.end) + ' · ' + SK.placeName(e.place) }),
        h('span', { class: 'chip' + (e.sample ? '' : ' mine'), text: e.sample ? S.sample : S.mine })),
      h('div', { class: 'row-act' },
        h('a', { class: 'lnk', href: '#edit:' + e.id, text: S.edit, 'aria-label': S.edit + ': ' + e.title }),
        h('button', { class: 'lnk danger', type: 'button', text: S.remove, 'aria-label': S.remove + ': ' + e.title, onclick: () => removeEvent(e) })));
  }

  function removeEvent(e) {
    let undo;
    if (e.sample) {
      SK.jset(K.hidden, SK.list(K.hidden).concat([e.id]));
      undo = () => SK.jset(K.hidden, SK.list(K.hidden).filter(x => x !== e.id));
    } else {
      const item = SK.list(K.events).find(u => u.id === e.id);
      SK.jset(K.events, SK.list(K.events).filter(u => u.id !== e.id));
      undo = () => item && SK.jset(K.events, SK.list(K.events).concat([item]));
    }
    viewEvents();
    SK.toast(S.removed, { label: '✓', action: { text: S.undo, onClick: () => { undo(); viewEvents(); } } });
  }

  function viewForm(id) {
    const existing = id ? SK.events(new Date()).find(e => e.id === id) : null;
    if (id && !existing) { location.hash = '#events'; return; }
    const places = ['bar', 'room', 'terrace'].filter(SK.placeOn);
    if (existing && !places.includes(existing.place)) places.push(existing.place);
    const v = existing
      ? { title: existing.title, date: SK.ymd(existing.start), from: SK.hhmm(existing.start), to: SK.hhmm(existing.end), place: existing.place, entry: existing.entry }
      : { title: '', date: '', from: '20:00', to: '00:30', place: places[0], entry: 'free' };
    const err = h('p', { class: 'err', role: 'alert' });
    const form = h('form', { class: 'card form', novalidate: true },
      field(S.fTitle, h('input', { name: 'title', type: 'text', maxlength: '60', value: v.title, placeholder: S.fTitlePh, autocomplete: 'off', required: true })),
      field(S.fDate, h('input', { name: 'date', type: 'date', min: SK.ymd(new Date()), value: v.date, required: true })),
      h('div', { class: 'row2' },
        field(S.fFrom, h('input', { name: 'from', type: 'time', value: v.from, required: true })),
        field(S.fTo, h('input', { name: 'to', type: 'time', value: v.to, required: true }))),
      field(S.fWhere, h('select', { name: 'place' }, places.map(p => h('option', { value: p, selected: p === v.place, text: SK.placeName(p) }))), S.fWhereHelp),
      h('fieldset', { class: 'field' }, h('legend', { class: 'lbl', text: S.fEntry }),
        h('div', { class: 'seg' }, ['free', 'reserve', 'tickets'].map((k, i) =>
          h('label', {}, h('input', { type: 'radio', name: 'entry', value: k, checked: k === v.entry }), h('span', { text: S.entries[i] }))))),
      err,
      h('button', { class: 'primary', type: 'submit', text: existing ? S.save : S.publish }),
      h('p', { class: 'hint', text: S.formHint }));

    const fail = (msg, name) => {
      err.textContent = msg;
      if (name) form.elements.namedItem(name).focus();
    };
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const fd = new FormData(form);
      const title = String(fd.get('title') || '').trim().replace(/\s+/g, ' ');
      const date = String(fd.get('date') || ''), from = String(fd.get('from') || ''), to = String(fd.get('to') || '');
      const place = String(fd.get('place') || ''), entry = String(fd.get('entry') || 'free');
      if (!title) return fail(S.errTitle, 'title');
      if (!/^\d{4}-\d\d-\d\d$/.test(date)) return fail(S.errDate, 'date');
      if (!/^\d\d:\d\d$/.test(from)) return fail(S.errDate, 'from');
      if (!/^\d\d:\d\d$/.test(to)) return fail(S.errDate, 'to');
      if (!place) return fail(S.errPlace);
      const [y, m, d] = date.split('-').map(Number);
      if (SK.span(new Date(y, m - 1, d), from, to).end <= new Date()) return fail(S.errPast, 'date');
      const item = { id: existing && !existing.sample ? existing.id : 'u-' + Date.now().toString(36), title, date, from, to, place, entry };
      if (!SK.jset(K.events, SK.list(K.events).filter(u => u.id !== item.id).concat([item]))) return fail(S.saveFail);
      if (existing && existing.sample) SK.jset(K.hidden, SK.list(K.hidden).concat([existing.id]));
      location.hash = '#events';
      done(existing ? S.saved : S.published, '#dates');
    });

    app.replaceChildren(h('a', { class: 'back', href: '#events', text: S.back }), h('h1', { text: existing ? S.editTitle : S.newTitle }), form,
      h('a', { class: 'lnk cancel', href: '#events', text: S.cancel }));
  }

  /* ---------- photos ---------- */
  let draft = [];

  function shrink(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * scale));
        c.height = Math.max(1, Math.round(img.naturalHeight * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.78)); // a fresh JPEG: no EXIF, so no GPS position
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('not an image')); };
      img.src = url;
    });
  }

  function viewPhotos() {
    const published = SK.list(K.photos).filter(p => p && typeof p.src === 'string');
    const album = h('select', { name: 'album' }, S.albums.map(a => h('option', { text: a })));
    const file = h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'vh' });
    const pick = h('label', { class: 'pick' }, h('span', { text: S.choose }), file);
    const status = h('p', { class: 'hint', 'aria-live': 'polite' });
    const thumbs = h('div', { class: 'thumbs' });
    const count = h('p', { class: 'count' });
    const box = h('input', { type: 'checkbox' });
    const consent = h('label', { class: 'consent' }, box, h('span', {}, h('b', { text: S.consent }), h('small', { text: S.consentSmall })));
    const pub = h('button', { class: 'primary', type: 'button' });

    const refresh = () => {
      thumbs.replaceChildren(...draft.map(p => h('button', {
        type: 'button', class: 'thumb' + (p.keep ? '' : ' off'), 'aria-pressed': String(p.keep),
        onclick: () => { p.keep = !p.keep; refresh(); }
      }, h('img', { src: p.src, alt: '' }), h('span', { class: 'tick', text: p.keep ? '✓' : '' }))));
      thumbs.hidden = !draft.length;
      const keep = draft.filter(p => p.keep).length;
      count.textContent = draft.length ? S.chosen(draft.length, keep) : '';
      pub.textContent = S.publishN(keep);
      pub.disabled = !(keep > 0 && box.checked);
    };
    box.addEventListener('change', refresh);
    file.addEventListener('change', async () => {
      const files = [...file.files].slice(0, 12);
      file.value = '';
      status.textContent = S.choosing;
      for (const f of files) {
        try { draft.push({ id: 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), src: await shrink(f), keep: true }); }
        catch { SK.toast(S.badFile, { label: '!' }); }
        refresh();
      }
      status.textContent = '';
    });
    pub.addEventListener('click', () => {
      const add = draft.filter(p => p.keep).map(p => ({ id: p.id, src: p.src, album: album.value, added: Date.now() }));
      let all = add.concat(published);
      const trimmed = all.length > 12;
      all = all.slice(0, 12);
      while (!SK.jset(K.photos, all)) {
        if (all.length <= add.length) { SK.toast(S.tooBig, { label: '!' }); return; }
        all = all.slice(0, -1); // make room by dropping the oldest
      }
      draft = [];
      viewPhotos();
      done(S.photosPublished(add.length) + (trimmed ? ' ' + S.full : ''), '#photos');
    });
    refresh();

    const onSite = published.length
      ? h('div', { class: 'thumbs' }, published.map(p => h('div', { class: 'thumb pub' }, h('img', { src: p.src, alt: '' }),
        h('button', {
          type: 'button', class: 'rm', text: S.remove,
          onclick: () => { SK.jset(K.photos, SK.list(K.photos).filter(x => x.id !== p.id)); viewPhotos(); done(S.photoRemoved); }
        }))))
      : h('p', { class: 'empty-note', text: S.noPhotos });

    app.replaceChildren(
      h('h1', { text: S.photos }),
      h('div', { class: 'card' }, field(S.album, album), pick, status, thumbs, count, consent, h('div', { class: 'auto', html: S.auto }), pub,
        h('p', { class: 'hint', text: S.takeDown })),
      h('h2', { class: 'ad-h2', text: S.onSite }), onSite,
      h('p', { class: 'hint', text: S.photosDemo }));
  }

  /* ---------- places ---------- */
  function viewPlaces(focusId) {
    app.replaceChildren(
      h('h1', { text: S.places }),
      h('div', { class: 'rows' }, ['bar', 'room', 'terrace', 'home'].map(id => {
        const on = SK.placeOn(id);
        return h('div', { class: 'row' + (on ? '' : ' is-off') },
          h('div', { class: 'row-main' }, h('b', { text: SK.placeName(id) }), h('small', { text: SK.T.places[id].regular })),
          h('button', {
            type: 'button', class: 'sw', role: 'switch', 'aria-checked': String(on), 'aria-label': SK.placeName(id), 'data-id': id,
            onclick: () => {
              const p = SK.jget(K.places, {});
              const next = Object.assign({}, p && typeof p === 'object' && !Array.isArray(p) ? p : {}, { [id]: !on });
              SK.jset(K.places, next);
              viewPlaces(id);
              done(!on ? S.placeOn(SK.placeName(id)) : S.placeOff(SK.placeName(id)), '#where');
            }
          }));
      })),
      h('p', { class: 'hint', text: S.placesNote }));
    if (focusId) app.querySelector(`[data-id="${focusId}"]`).focus();
  }

  /* ---------- how it works ---------- */
  function viewAbout() {
    app.replaceChildren(
      h('h1', { text: S.about }),
      h('ol', { class: 'flow' }, S.steps.map(([b, t]) => h('li', {}, h('b', { text: b }), t))),
      h('div', { class: 'note-card' }, h('h3', { text: S.stale }), h('p', { text: S.staleText }),
        h('div', { class: 'empty-demo' }, h('b', { text: S.emptyH }), h('span', { text: S.emptyP }), h('i', { text: S.emptyB }))),
      h('div', { class: 'note-card' }, h('h3', { text: S.owns }), h('p', { text: S.ownsText })),
      h('div', { class: 'note-card' }, h('h3', { text: S.cost }), h('p', { text: S.costText })),
      h('div', { class: 'note-card' }, h('h3', { text: S.reset }), h('p', { text: S.resetText }),
        h('button', {
          type: 'button', class: 'reset', text: S.reset,
          onclick: () => { [K.events, K.hidden, K.places, K.photos].forEach(k => SK.jset(k, null)); draft = []; done(S.resetDone); }
        })));
  }

  /* ---------- routing ---------- */
  let first = true;
  function route() {
    const [view, arg] = decodeURIComponent(location.hash.slice(1) || 'events').split(':');
    const tab = view === 'new' || view === 'edit' ? 'events' : view;
    document.querySelectorAll('[data-tab]').forEach(a => a.setAttribute('aria-current', a.dataset.tab === tab ? 'page' : 'false'));
    const views = { events: viewEvents, new: () => viewForm(), edit: () => viewForm(arg), photos: viewPhotos, places: () => viewPlaces(), about: viewAbout };
    (views[view] || viewEvents)();
    if (!first) { window.scrollTo({ top: 0, behavior: 'instant' }); app.focus({ preventScroll: true }); }
    first = false;
  }
  window.addEventListener('hashchange', route);
  route();
})();
