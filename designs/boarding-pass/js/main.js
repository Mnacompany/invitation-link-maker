/* Flight to Forever - page logic: boarding-pass tear, split-flap boards, passport stamps, check-in on WhatsApp, music.
   No couple-specific words live here: they are in index.html (page text, data-hi attributes and the #site-data block). */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const S = JSON.parse($('#site-data').textContent);
  const Q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  const clean = v => (v || '').replace(/[<>{}\u0000-\u001f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const seg = window.Intl && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
  const graphemes = s => seg ? Array.from(seg.segment(s), x => x.segment) : Array.from(s);
  const isDev = ch => /[\u0900-\u097F]/.test(ch);

  // ---------- link values ----------
  const linkBride = (window.WLN||String)(clean(Q.get('bride'))), linkGroom = (window.WLN||String)(clean(Q.get('groom'))), guest = clean(Q.get('to'));
  let lang = (Q.get('lang') || store.get('fw-lang') || 'en') === 'hi' ? 'hi' : 'en';
  const L = o => (o && typeof o === 'object') ? (o[lang] != null ? o[lang] : o.en) : o;
  const ui = () => S.ui[lang] || S.ui.en;

  // ---------- dates: every day is "UTC midnight" of the India date; times are IST ----------
  const DAY = 864e5, IST = 330;
  function parseDay(s) {
    if (!s) return null;
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else { m = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(s); if (!m) return null; d = +m[1]; mo = +m[2]; y = +m[3]; }
    const t = Date.UTC(y, mo - 1, d), c = new Date(t);
    return c.getUTCMonth() === mo - 1 && c.getUTCDate() === d ? t : null;
  }
  const mainSrc = S.events.find(e => e.id === S.main_event) || S.events[0];
  const linkDay = parseDay((window.WLD||String)(Q.get('date') || ''));
  const shift = linkDay != null ? Math.round((linkDay - parseDay(mainSrc.date)) / DAY) : 0;
  const EV = S.events.map(e => {
    const day = parseDay(e.date) + shift * DAY;
    const [sh, sm] = e.start.split(':').map(Number), [eh, em] = e.end.split(':').map(Number);
    const start = day + (sh * 60 + sm - IST) * 6e4;
    let end = day + (eh * 60 + em - IST) * 6e4;
    if (end <= start) end += DAY;
    return Object.assign({}, e, { day, start, end, sh, sm });
  });
  const MAIN = EV.find(e => e.id === mainSrc.id);
  const FIRST = EV.reduce((a, e) => e.day < a.day ? e : a, EV[0]);

  const D = t => new Date(t);
  const mon = t => S.months[lang][D(t).getUTCMonth()];
  const monLong = t => S.months_long[lang][D(t).getUTCMonth()];
  const wd = t => S.weekdays[lang][D(t).getUTCDay()];
  const wdLong = t => S.weekdays_long[lang][D(t).getUTCDay()];
  const dateLong = t => D(t).getUTCDate() + ' ' + monLong(t) + ' ' + D(t).getUTCFullYear();
  const pad = n => (n < 10 ? '0' : '') + n;
  function fmtTime(h, m) {
    if (lang === 'hi') {
      const p = S.dayparts_hi, part = h < 5 ? p.night : h < 12 ? p.morning : h < 16 ? p.afternoon : h < 20 ? p.evening : p.night;
      return part + ' ' + ((h % 12) || 12) + ':' + pad(m) + ' ' + p.suffix;
    }
    return ((h % 12) || 12) + ':' + pad(m) + ' ' + (h < 12 ? ui().am : ui().pm);
  }
  const timeIST = e => lang === 'hi' ? fmtTime(e.sh, e.sm) + ' (IST)' : fmtTime(e.sh, e.sm) + ' IST';
  const nm = w => (w === 'bride' ? linkBride : linkGroom) || L(S[w]);
  const initial = s => (graphemes(s)[0] || '').toUpperCase();
  const zulu = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

  // all values the page fills into [data-f] elements and {tokens}
  function fields() {
    const b = nm('bride'), g = nm('groom'), dd = D(MAIN.day), u = ui();
    const cap = s => s.replace(/[^\p{L}\p{N}]+/gu, '').replace(/^./, c => c.toUpperCase());
    const m = dd.getUTCMonth(), wx = S.weather[m] || {};
    const wxs = /(\d+):(\d+)\s*(AM|PM)/i.exec(wx.sunset || '');
    return {
      bride: b, groom: g, B: initial(b), G: initial(g), guest: guest || u.fav_guest, flight: S.flight,
      passDate: dd.getUTCDate() + ' ' + mon(MAIN.day), passTime: fmtTime(MAIN.sh, MAIN.sm),
      dateDots: pad(dd.getUTCDate()) + ' · ' + pad(m + 1) + ' · ' + dd.getUTCFullYear(),
      weddingWeekday: wdLong(MAIN.day), weddingDate: dateLong(MAIN.day), weddingTime: timeIST(MAIN),
      postmark: fillText(u.postmark, { date: dd.getUTCDate() + ' ' + mon(MAIN.day).toUpperCase() + ' ' + dd.getUTCFullYear() }),
      hashtag: S.hashtag.replace('{bride}', cap(linkBride || S.bride.en)).replace('{groom}', cap(linkGroom || S.groom.en)),
      arrive1: D(FIRST.day - DAY).getUTCDate() + ' ' + monLong(FIRST.day - DAY), arrive2: D(FIRST.day).getUTCDate() + ' ' + monLong(FIRST.day),
      weatherMonth: monLong(MAIN.day), wxTemp: wx.temp || '', wxText: L(wx) || '',
      wxSunset: wxs ? fmtTime((+wxs[1] % 12) + (/pm/i.test(wxs[3]) ? 12 : 0), +wxs[2]) : (wx.sunset || ''),
      cdDays: String(Math.max(0, Math.floor((MAIN.start - Date.now()) / DAY))), rsvpName: rsvpName, year: String(dd.getUTCFullYear())
    };
  }
  let F = {}, rsvpName = '';
  // {token} -> plain text (messages, titles)
  function fillText(str, extra) {
    return String(str).replace(/\{(\w+)\}/g, (all, k) => extra && extra[k] != null ? extra[k] : F[k] != null ? F[k] : all);
  }
  // {token} -> <span data-f> (page text from data-hi)
  const fillHTML = str => String(str).replace(/\{(\w+)\}/g, (all, k) => '<span data-f="' + k + '"></span>');

  // ---------- language: remember the English versions once ----------
  const TX = $$('[data-hi]').map(el => ({ el, en: el.innerHTML, hi: el.getAttribute('data-hi') }));
  const TA = $$('[data-hi-label]').map(el => ({ el, en: el.getAttribute('aria-label'), hi: el.getAttribute('data-hi-label') }));
  const TP = $$('[data-hi-ph]').map(el => ({ el, en: el.getAttribute('placeholder'), hi: el.getAttribute('data-hi-ph') }));

  function render() {
    F = fields();
    document.documentElement.lang = lang;
    const lb = $('#langBtn');
    lb.innerHTML = '<span lang="' + (lang === 'en' ? 'hi' : 'en') + '">' + esc(lb.getAttribute(lang === 'en' ? 'data-to-hi' : 'data-to-en')) + '</span>';
    TX.forEach(x => { x.el.innerHTML = lang === 'hi' ? fillHTML(x.hi) : x.en; });
    TA.forEach(x => x.el.setAttribute('aria-label', lang === 'hi' ? x.hi : x.en));
    TP.forEach(x => x.el.setAttribute('placeholder', lang === 'hi' ? x.hi : x.en));
    $('#dear').hidden = !guest;
    renderTags(); renderStamps(); renderPack(); renderRsvpOptions(); renderEventBoard();
    fillFields();
    document.title = (linkBride && linkGroom) ? fillText(L(S.title)) + ' · ' + dateLong(MAIN.day) : 'Wedding Invitation';
    const v = $('#venueMap'); v.href = mapsUrl(MAIN.map);
    if (S.live_url) { $('#liveCard').hidden = false; $('#liveBtn').href = S.live_url; }
    if (boardState.revealed) { $('#boardPrompt').textContent = ui().on_time; revealDate(true); }
    else setRowBlank($('#dateRow1'), dateLines()[0]), setRowBlank($('#dateRow2'), dateLines()[1]);
    tick(true);
  }
  function fillFields(root) { $$('[data-f]', root).forEach(el => { const v = F[el.dataset.f]; if (v != null) el.textContent = v; }); }

  // ---------- links: maps, calendar, .ics ----------
  const mapsUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const evTitle = e => fillText(ui().ics_title, { event: L(e.name) });
  const evDetails = e => fillText(ui().ics_details, { event: L(e.name), dress: L(e.dress) });
  const gcalUrl = e => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(evTitle(e)) +
    '&dates=' + zulu(e.start) + '/' + zulu(e.end) + '&details=' + encodeURIComponent(evDetails(e)) + '&location=' + encodeURIComponent(L(e.venue));
  function icsText(list) {
    const ie = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const fold = line => { const ch = Array.from(line), out = []; for (let i = 0; i < ch.length; i += 60) out.push((i ? ' ' : '') + ch.slice(i, i + 60).join('')); return out.join('\r\n'); };
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Flight to Forever//Wedding invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    list.forEach(e => lines.push('BEGIN:VEVENT', 'UID:' + e.id + '-' + zulu(e.start) + '@flight-to-forever', 'DTSTAMP:' + zulu(Date.now()),
      'DTSTART:' + zulu(e.start), 'DTEND:' + zulu(e.end), 'SUMMARY:' + ie(evTitle(e)), 'LOCATION:' + ie(L(e.venue)), 'DESCRIPTION:' + ie(evDetails(e)), 'END:VEVENT'));
    lines.push('END:VCALENDAR');
    return lines.map(fold).join('\r\n') + '\r\n';
  }
  function download(list, name) {
    const slug = (nm('bride') + '-' + nm('groom') + '-' + name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'wedding';
    const url = URL.createObjectURL(new Blob([icsText(list)], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = slug + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
  window.__fw = { icsText: () => icsText(EV), gcal: () => EV.map(gcalUrl), events: () => EV.map(e => ({ id: e.id, start: zulu(e.start), end: zulu(e.end) })) };

  // guests abroad: "that is ... where you are"
  function abroadLine(e) {
    const d = new Date(e.start);
    if (d.getTimezoneOffset() === -IST) return '';
    let place = '';
    try { place = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').split('/').pop().replace(/_/g, ' '); } catch (x) { /* none */ }
    const lt = S.weekdays[lang][d.getDay()] + ' ' + d.getDate() + ' ' + S.months[lang][d.getMonth()] + ', ' + fmtTime(d.getHours(), d.getMinutes());
    return fillText(ui().abroad, { time: lt, place: place || '—' });
  }
  function status(e) {
    const now = Date.now();
    if (now > e.end) return ['landed', ui().landed];
    return e.id === MAIN.id ? ['boarding', ui().boarding] : ['', ui().on_time];
  }

  // ---------- luggage tags (events) ----------
  function renderTags() {
    const u = ui();
    $('#tags').innerHTML = EV.map((e, i) => {
      const st = status(e), ab = abroadLine(e);
      return '<article class="tag"><div class="tag-body">' +
        '<div class="tag-top"><span>' + esc(S.flight) + ' · ' + esc(u.gate) + ' ' + esc(e.gate) + '</span><span class="pill ' + st[0] + '">' + esc(st[1]) + '</span></div>' +
        '<h3>' + esc(L(e.name)) + '</h3>' +
        '<p class="tag-when">' + esc(wdLong(e.day) + ', ' + dateLong(e.day)) + '<br>' + esc(timeIST(e)) + '</p>' +
        (ab ? '<p class="abroad">' + esc(ab) + '</p>' : '') +
        '<p class="tag-where"><svg class="ic"><use href="#i-pin"/></svg><span>' + esc(L(e.venue)) + '</span></p>' +
        '<div class="dress"><span class="dots">' + e.colours.map(c => '<i style="background:' + esc(c) + '"></i>').join('') + '</span><span><b>' + esc(u.dress) + ':</b> ' + esc(L(e.dress)) + '</span></div>' +
        '<p class="tag-note">' + esc(L(e.note)) + '</p>' +
        '<div class="tag-actions"><a class="btn" href="' + esc(mapsUrl(e.map)) + '" target="_blank" rel="noopener"><svg class="ic"><use href="#i-pin"/></svg>' + esc(u.directions) + '</a>' +
        '<a class="btn" href="' + esc(gcalUrl(e)) + '" target="_blank" rel="noopener"><svg class="ic"><use href="#i-cal"/></svg>' + esc(u.gcal) + '</a>' +
        '<button type="button" class="btn" data-ics="' + i + '"><svg class="ic"><use href="#i-cal"/></svg>' + esc(u.ics) + '</button></div>' +
        '</div></article>';
    }).join('');
  }
  $('#tags').addEventListener('click', ev => { const b = ev.target.closest('[data-ics]'); if (b) { const e = EV[+b.dataset.ics]; download([e], e.id); } });
  $('#icsAll').addEventListener('click', () => download(EV, 'all-events'));

  // ---------- passport stamps (story) ----------
  const ROT = [-9, 7, -4, 10, -7];
  function stampSVG(s, i) {
    const ink = esc(s.ink), place = esc(L(s.place)), year = esc(fillText(s.year)), arr = esc(ui().arrived), id = 'sa' + i;
    const T = (x, y, size, txt, w) => '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + size + '" font-weight="' + (w || 700) + '" style="font-family:var(--mono)" fill="' + ink + '" stroke="none">' + txt + '</text>';
    const plane = '<use href="#i-plane" x="88" y="' + (s.shape === 'rect' ? 132 : 124) + '" width="24" height="24" style="color:' + ink + '" transform="rotate(45 100 ' + (s.shape === 'rect' ? 144 : 136) + ')"/>';
    let body = '';
    if (s.shape === 'rect' || s.shape === 'octagon') {
      const outer = s.shape === 'rect' ? '<rect x="10" y="28" width="180" height="144" rx="12" stroke-width="6"/><rect x="20" y="38" width="160" height="124" rx="6" stroke-width="2"/>'
        : '<polygon points="62,14 138,14 186,62 186,138 138,186 62,186 14,138 14,62" stroke-width="6"/><polygon points="68,28 132,28 172,68 172,132 132,172 68,172 28,132 28,68" stroke-width="2"/>';
      body = outer + T(100, s.shape === 'rect' ? 70 : 64, place.length > 7 ? 18 : 22, place) + T(100, 112, 38, year, 800) + T(100, s.shape === 'rect' ? 152 : 158, 13, arr, 600) + (s.shape === 'rect' ? '' : '');
    } else {
      const rx = s.shape === 'oval' ? 94 : 90, ry = s.shape === 'oval' ? 70 : 90, trx = rx - 14, try_ = ry - 14;
      body = '<ellipse cx="100" cy="100" rx="' + rx + '" ry="' + ry + '" stroke-width="6"/><ellipse cx="100" cy="100" rx="' + (rx - 26) + '" ry="' + (ry - 26) + '" stroke-width="2"/>' +
        '<path id="' + id + '" d="M' + (100 - trx) + ' 100 A' + trx + ' ' + try_ + ' 0 1 1 ' + (100 + trx) + ' 100" fill="none" stroke="none"/>' +
        '<text font-size="15" font-weight="700" style="font-family:var(--mono)" fill="' + ink + '" stroke="none" letter-spacing="2"><textPath href="#' + id + '" startOffset="50%" text-anchor="middle">' + place + ' · ' + arr + '</textPath></text>' +
        T(100, 112, 34, year, 800) + plane;
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><g filter="url(#ink)" fill="none" stroke="' + ink + '">' + body + '</g></svg>';
  }
  function renderStamps() {
    $('#stamps').innerHTML = S.story.map((s, i) =>
      '<li class="' + (s.final ? 'final' : '') + (stampsSeen[i] ? ' in' : '') + '"><div class="stamp" style="--r:' + ROT[i % ROT.length] + 'deg">' + stampSVG(s, i) + '</div>' +
      '<div class="stamp-txt"><p class="where">' + esc(L(s.place)) + ' · ' + esc(fillText(s.year)) + '</p><h3>' + esc(L(s.title)) + '</h3><p>' + esc(L(s.text)) + '</p></div></li>').join('');
    watchStamps();
  }
  const stampsSeen = {};
  let stampIO = null;
  function watchStamps() {
    if (!('IntersectionObserver' in window)) { $$('#stamps li').forEach(li => li.classList.add('in')); return; }
    if (stampIO) stampIO.disconnect();
    stampIO = new IntersectionObserver(list => list.forEach(x => {
      if (!x.isIntersecting) return;
      const i = $$('#stamps li').indexOf(x.target);
      if (!stampsSeen[i]) { stampsSeen[i] = 1; x.target.classList.add('in'); setTimeout(() => sfx.thump(), 120); }
      stampIO.unobserve(x.target);
    }), { threshold: .55 });
    $$('#stamps li').forEach(li => { if (!li.classList.contains('in')) stampIO.observe(li); });
  }

  // ---------- packing checklist ----------
  function renderPack() {
    const u = ui(), saved = JSON.parse(store.get('fw-pack') || '{}');
    const items = EV.map(e => ({ k: 'ev-' + e.id, t: fillText(u.pack_title, { event: L(e.name), dress: L(e.dress) }), c: e.colours }))
      .concat((S.essentials[lang] || S.essentials.en).map((t, i) => ({ k: 'es-' + i, t })));
    $('#packList').innerHTML = items.map(it => '<li><label><input type="checkbox" data-k="' + it.k + '"' + (saved[it.k] ? ' checked' : '') + '>' +
      '<span class="box"><svg class="ic"><use href="#i-check"/></svg></span><span class="txt">' + esc(it.t) + '</span>' +
      (it.c ? '<span class="dots">' + it.c.map(c => '<i style="background:' + esc(c) + '"></i>').join('') + '</span>' : '') + '</label></li>').join('');
  }
  $('#packList').addEventListener('change', ev => {
    const s = JSON.parse(store.get('fw-pack') || '{}'); s[ev.target.dataset.k] = ev.target.checked ? 1 : 0; store.set('fw-pack', JSON.stringify(s));
    if (ev.target.checked) { sfx.tick(); vib(8); }
  });

  // ================= AUDIO: Web Audio sound effects and an original bossa groove with waves =================
  const A = { ctx: null, muted: false, playing: false, timer: 0, step: 0, next: 0, el: null };
  // browsers allow sound and vibration only after a real tap; a finger that is still dragging is not one yet
  const activated = () => !navigator.userActivation || navigator.userActivation.hasBeenActive;
  const vib = p => { if (navigator.vibrate && activated()) navigator.vibrate(p); };
  function ac() {
    if (!A.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !activated()) return null;
      const c = A.ctx = new AC();
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(c.destination);
      A.out = c.createGain(); A.out.connect(comp);
      A.music = c.createGain(); A.music.gain.value = 0; A.music.connect(A.out);
      A.sfx = c.createGain(); A.sfx.gain.value = .9; A.sfx.connect(A.out);
      const n = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      A.noise = n;
    }
    if (A.ctx.state === 'suspended' && !document.hidden) A.ctx.resume().catch(() => {});
    return A.ctx;
  }
  const live = () => A.ctx && !A.muted && A.ctx.state !== 'closed';
  function noiseHit(t, dur, type, freq, q, vol, dest, rate) {
    const c = A.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = A.noise; s.playbackRate.value = rate || 1; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || A.sfx);
    s.start(t, Math.random() * 2.5, dur + .05);
    return f;
  }
  function tone(t, f0, f1, dur, vol, type, dest) {
    const c = A.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(dest || A.sfx); o.start(t); o.stop(t + dur + .05);
  }
  let lastCrack = 0, lastClick = 0;
  const sfx = {
    crackle(amount) {
      if (!live()) return; const t = A.ctx.currentTime; if (t - lastCrack < .022) return; lastCrack = t;
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) noiseHit(t + i * .007, .012 + Math.random() * .03, 'bandpass', 1400 + Math.random() * 3200, 1.4, clamp(.12 + amount * 6, .12, .5), A.sfx, .7 + Math.random() * .6);
    },
    rip() {
      if (!live()) return; const t = A.ctx.currentTime;
      const f = noiseHit(t, .36, 'bandpass', 900, .9, .55); f.frequency.exponentialRampToValueAtTime(3600, t + .3);
      for (let i = 0; i < 9; i++) noiseHit(t + i * .03 + Math.random() * .02, .02, 'highpass', 2500, .7, .3);
    },
    click() {
      if (!live()) return; const t = A.ctx.currentTime; if (t - lastClick < .014) return; lastClick = t;
      noiseHit(t, .016, 'highpass', 1700 + Math.random() * 900, .8, .22, A.sfx, .8 + Math.random() * .5);
      tone(t, 190 + Math.random() * 60, 90, .03, .12);
    },
    thump() { if (!live()) return; const t = A.ctx.currentTime; tone(t, 160, 52, .16, .5); noiseHit(t, .06, 'lowpass', 500, .7, .35); },
    tick() { if (!live()) return; tone(A.ctx.currentTime, 1400, 1100, .05, .12, 'triangle'); },
    whoosh(dur) {
      if (!live()) return; const c = A.ctx, t = c.currentTime;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner ? c.createStereoPanner() : null;
      s.buffer = A.noise; f.type = 'bandpass'; f.Q.value = .9;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1500, t + dur * .55); f.frequency.exponentialRampToValueAtTime(450, t + dur);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.45, t + dur * .5); g.gain.linearRampToValueAtTime(0, t + dur);
      s.connect(f); f.connect(g);
      if (p) { p.pan.setValueAtTime(-.9, t); p.pan.linearRampToValueAtTime(.9, t + dur); g.connect(p); p.connect(A.sfx); } else g.connect(A.sfx);
      s.start(t, 0, dur + .1);
    },
    chime() { // the airport "ding-dong"
      if (!live()) return; const t = A.ctx.currentTime + .05;
      [[659.25, 0], [523.25, .42]].forEach(([f, d]) => { tone(t + d, f, f, 1.4, .26); tone(t + d, f * 2, f * 2, .6, .05); });
    }
  };

  // --- the groove: Karplus-Strong nylon guitar, thumb bass, shaker, rim click, a flute-like tune, and the sea ---
  const BPM = 126, STEP = 60 / BPM / 4;
  const CH = [[41, 48, [57, 60, 64, 67]], [43, 50, [58, 62, 65, 69]], [45, 52, [55, 60, 64, 67]], [38, 45, [54, 60, 64, 69]],
    [43, 50, [58, 62, 65, 69]], [36, 43, [58, 62, 64, 69]], [41, 48, [57, 60, 64, 67]], [36, 43, [58, 60, 65, 67]]];
  const COMP = [[0, 3, 6, 10, 12], [2, 6, 9, 12]];
  const TUNE = [[[2, 81, 3], [6, 79, 2], [8, 77, 6]], [[2, 74, 2], [4, 77, 2], [6, 81, 4], [12, 79, 4]], [[2, 76, 6], [10, 72, 2], [12, 74, 4]],
    [[0, 78, 4], [6, 76, 2], [8, 74, 8]], [[2, 82, 3], [6, 81, 2], [8, 79, 6]], [[2, 76, 2], [4, 79, 2], [6, 81, 4], [12, 82, 4]],
    [[0, 81, 6], [8, 77, 2], [10, 76, 2], [12, 77, 4]], [[0, 72, 8], [10, 79, 6]]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const plucks = {};
  function pluckBuf(m) {
    if (plucks[m]) return plucks[m];
    const c = A.ctx, sr = c.sampleRate, N = Math.max(2, Math.round(sr / hz(m))), len = Math.floor(sr * (m < 50 ? 1.6 : 1.3));
    const b = c.createBuffer(1, len, sr), d = b.getChannelData(0), decay = m < 50 ? .997 : .9955;
    let last = 0;
    for (let i = 0; i < N; i++) { last = last * .55 + (Math.random() * 2 - 1) * .45; d[i] = last; }
    for (let i = N; i < len; i++) d[i] = decay * .5 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
    let peak = 0; for (let i = 0; i < len; i++) peak = Math.max(peak, Math.abs(d[i]));
    for (let i = 0; i < len; i++) d[i] /= peak || 1;
    return (plucks[m] = b);
  }
  function pluck(m, t, vol, dur) {
    const c = A.ctx, s = c.createBufferSource(), g = c.createGain();
    s.buffer = pluckBuf(m); g.gain.setValueAtTime(vol, t); g.gain.setTargetAtTime(0, t + dur, .07);
    s.connect(g); g.connect(A.gtr); s.start(t); s.stop(t + dur + .5);
  }
  function flute(m, t, dur) {
    const c = A.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    o.type = 'sine'; o2.type = 'triangle'; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 2; g2.gain.value = .12;
    lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(hz(m) * .006, t + .25);
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.075, t + .05); g.gain.setValueAtTime(.075, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(A.lead);
    [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + .05); });
  }
  function playStep(s, t) {
    const bar = Math.floor(s / 16) % 8, pos = s % 16, loop = Math.floor(s / 128) % 2, ch = CH[bar];
    t += (Math.random() - .5) * .006;
    if (pos === 0 || pos === 6) pluck(ch[0], t, .5, pos ? STEP * 2 : STEP * 5);
    if (pos === 8 || pos === 14) pluck(ch[1], t, .42, pos === 8 ? STEP * 5 : STEP * 2);
    if (COMP[bar % 2].indexOf(pos) >= 0) ch[2].forEach((m, i) => pluck(m, t + i * .009, .17, STEP * (pos === 12 ? 3 : 2)));
    noiseHit(t, .035, 'highpass', 7000, .7, pos % 4 === 0 ? .05 : pos % 2 === 0 ? .032 : .018, A.music);
    if ([[0, 6, 12], [4, 10]][bar % 2].indexOf(pos) >= 0) { tone(t, 1750, 1650, .03, .05, 'triangle', A.music); }
    if (loop === 1) TUNE[bar].forEach(n => { if (n[0] === pos) flute(n[1], t, n[2] * STEP); });
  }
  function startGroove() {
    const c = A.ctx;
    A.gtr = c.createBiquadFilter(); A.gtr.type = 'lowpass'; A.gtr.frequency.value = 2800; A.gtr.connect(A.music);
    A.lead = c.createGain(); A.lead.connect(A.music);
    const dl = c.createDelay(1), fb = c.createGain(), wet = c.createGain();
    dl.delayTime.value = STEP * 3; fb.gain.value = .28; wet.gain.value = .22;
    A.lead.connect(dl); A.gtr.connect(wet); wet.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(A.music);
    // the sea: low rumble that swells and fades like waves, plus a soft hiss
    const sea = c.createBufferSource(), lp = c.createBiquadFilter(), sg = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
    sea.buffer = A.noise; sea.loop = true; lp.type = 'lowpass'; lp.frequency.value = 520; sg.gain.value = .11;
    lfo.frequency.value = .085; lg.gain.value = .09; lfo.connect(lg); lg.connect(sg.gain);
    sea.connect(lp); lp.connect(sg); sg.connect(A.music);
    const hiss = c.createBufferSource(), hp = c.createBiquadFilter(), hg = c.createGain(), lg2 = c.createGain();
    hiss.buffer = A.noise; hiss.loop = true; hiss.playbackRate.value = .9; hp.type = 'bandpass'; hp.frequency.value = 2400; hp.Q.value = .5; hg.gain.value = .02;
    lg2.gain.value = .02; lfo.connect(lg2); lg2.connect(hg.gain);
    hiss.connect(hp); hp.connect(hg); hg.connect(A.music);
    sea.start(); hiss.start(); lfo.start();
    for (const ch of CH) { pluckBuf(ch[0]); pluckBuf(ch[1]); ch[2].forEach(pluckBuf); }
    A.next = c.currentTime + .12; A.step = 0;
  }
  function scheduler() { const c = A.ctx; while (A.next < c.currentTime + .2) { playStep(A.step, A.next); A.next += STEP; A.step = (A.step + 1) % 256; } }
  function startMusic() {
    if (A.playing || A.muted) return;
    A.want = true;
    if (S.song) {
      if (!A.el) { A.el = new Audio(S.song); A.el.loop = true; A.el.volume = .7; }
      A.el.play().catch(() => {}); A.playing = true; setMusicBtn(); return;
    }
    const c = ac(); if (!c) return;
    if (!A.gtr) startGroove();
    A.next = Math.max(A.next, c.currentTime + .08);
    A.music.gain.cancelScheduledValues(c.currentTime); A.music.gain.setValueAtTime(A.music.gain.value, c.currentTime); A.music.gain.linearRampToValueAtTime(.6, c.currentTime + 2.5);
    clearInterval(A.timer); A.timer = setInterval(scheduler, 25); scheduler();
    A.playing = true; setMusicBtn();
  }
  function stopMusic() {
    A.playing = false; setMusicBtn();
    if (A.el) { A.el.pause(); return; }
    if (!A.ctx) return;
    const c = A.ctx; A.music.gain.cancelScheduledValues(c.currentTime); A.music.gain.setTargetAtTime(0, c.currentTime, .15);
    setTimeout(() => { if (!A.playing) clearInterval(A.timer); }, 600);
  }
  function setMusicBtn() { $('#musicBtn').setAttribute('aria-pressed', A.playing ? 'true' : 'false'); }
  $('#musicBtn').addEventListener('click', () => {
    if (A.playing) { A.muted = true; stopMusic(); }
    else { A.muted = false; ac(); startMusic(); }
  });
  // the first real tap (finger lifted, click, key) starts the music if the opening already asked for it
  ['pointerup', 'touchend', 'click', 'keydown'].forEach(type => addEventListener(type, () => setTimeout(() => {
    if (A.want && !A.playing && !A.muted) startMusic();
    else if (A.ctx && A.ctx.state === 'suspended' && !A.muted && !document.hidden) A.ctx.resume().catch(() => {});
  }, 0), true));
  document.addEventListener('visibilitychange', () => {
    if (A.el) { if (document.hidden) A.el.pause(); else if (A.playing) A.el.play().catch(() => {}); return; }
    if (!A.ctx) return;
    if (document.hidden) A.ctx.suspend().catch(() => {}); else if (!A.muted) A.ctx.resume().catch(() => {});
  });

  // ================= SPLIT-FLAP =================
  const LAT = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:·-&';
  const DEVS = 'कखगचजटडतदनपबमयरलवसह';
  function makeCell() {
    const el = document.createElement('span'); el.className = 'flap';
    el.innerHTML = '<span class="h t"><b></b></span><span class="h b"><b></b></span><span class="h ft"><b></b></span><span class="h fb"><b></b></span>';
    el._c = ' '; return el;
  }
  function setCell(el, ch) { el._c = ch; el.children[0].firstChild.textContent = ch; el.children[1].firstChild.textContent = ch; el.classList.toggle('dev', isDev(ch)); }
  function flip(el, ch, dur, sound) {
    return new Promise(res => {
      if (!el.animate || reduce) { setCell(el, ch); return res(); }
      const old = el._c, [t, b, ft, fb] = el.children;
      ft.firstChild.textContent = old; fb.firstChild.textContent = ch; t.firstChild.textContent = ch;
      el.classList.toggle('dev', isDev(ch) || isDev(old));
      ft.style.visibility = fb.style.visibility = 'visible';
      const h = dur / 2;
      const a1 = ft.animate([{ transform: 'perspective(260px) rotateX(0deg)', filter: 'brightness(1)' }, { transform: 'perspective(260px) rotateX(-90deg)', filter: 'brightness(.55)' }], { duration: h, easing: 'ease-in', fill: 'forwards' });
      const a2 = fb.animate([{ transform: 'perspective(260px) rotateX(90deg)' }, { transform: 'perspective(260px) rotateX(-8deg)', offset: .75 }, { transform: 'perspective(260px) rotateX(0deg)' }], { duration: h * 1.2, delay: h, easing: 'ease-out', fill: 'both' });
      if (sound) setTimeout(sfx.click, h);
      a2.onfinish = () => {
        b.firstChild.textContent = ch; el._c = ch; el.classList.toggle('dev', isDev(ch));
        ft.style.visibility = fb.style.visibility = 'hidden'; a1.cancel(); a2.cancel(); res();
      };
    });
  }
  function sequence(from, to) {
    if (from === to) return [];
    const out = [], n = 3 + Math.floor(Math.random() * 6);
    if (!isDev(to) && LAT.indexOf(to) >= 0) {
      const i = LAT.indexOf(to);
      for (let k = n; k >= 1; k--) out.push(LAT[(i - k + LAT.length * 3) % LAT.length]);
    } else for (let k = 0; k < n; k++) out.push(DEVS[Math.floor(Math.random() * DEVS.length)]);
    out.push(to); return out;
  }
  function cellsFor(row, n) {
    if (row.children.length !== n) { row.innerHTML = ''; for (let i = 0; i < n; i++) row.appendChild(makeCell()); }
    return Array.from(row.children);
  }
  function setRowBlank(row, text) { cellsFor(row, graphemes(text).length).forEach(c => setCell(c, ' ')); }
  function setRowNow(row, text) { const g = graphemes(text); cellsFor(row, g.length).forEach((c, i) => setCell(c, g[i])); }
  function flipRow(row, text, opt) {
    const g = graphemes(text), cells = cellsFor(row, g.length), o = Object.assign({ speed: 120, stagger: 55, sound: true }, opt);
    return Promise.all(cells.map((c, i) => new Promise(res => setTimeout(async () => {
      for (const ch of sequence(c._c, g[i])) await flip(c, ch, o.speed, o.sound);
      res();
    }, i * o.stagger))));
  }

  // ---------- date board (the date reveal) ----------
  const boardState = { revealed: false, busy: false, timer: 0 };
  function dateLines() {
    const d = D(MAIN.day);
    return [pad(d.getUTCDate()) + ' ' + mon(MAIN.day).toUpperCase() + ' ' + d.getUTCFullYear(),
      fillText(ui().board_date_2, { weekday: wd(MAIN.day).toUpperCase(), time: pad(MAIN.sh) + ':' + pad(MAIN.sm) })];
  }
  function revealDate(again) {
    if (boardState.busy) return;
    clearTimeout(boardState.timer);
    boardState.revealed = true; boardState.busy = true;
    const board = $('#dateBoard'), sec = $('#board'), [l1, l2] = dateLines();
    board.classList.add('revealed'); $('#boardPrompt').textContent = ui().on_time;
    $('#dateSr').textContent = F.weddingWeekday + ', ' + F.weddingDate + ', ' + F.weddingTime;
    if (!again) sfx.chime();
    Promise.all([flipRow($('#dateRow1'), l1, { speed: 105, stagger: 60 }), flipRow($('#dateRow2'), l2, { speed: 85, stagger: 40 })])
      .then(() => { boardState.busy = false; sec.classList.add('revealed-all'); });
  }
  $('#dateBoard').addEventListener('click', () => { ac(); revealDate(boardState.revealed); });
  $('#dateBoard').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(); revealDate(boardState.revealed); } });
  $('#flipBtn').addEventListener('click', () => {
    if (boardState.busy) return;
    const [l1, l2] = dateLines();
    // scramble a little, then land on the date again
    $$('#dateRow1 .flap, #dateRow2 .flap').forEach(c => setCell(c, ' '));
    setRowBlank($('#dateRow1'), l1); setRowBlank($('#dateRow2'), l2);
    ac(); revealDate(true);
  });

  // ---------- event board ----------
  let evBoardShown = false;
  function renderEventBoard() {
    const rows = $('#eventRows'), n = Math.max(5, ...EV.map(e => graphemes(L(e.board)).length));
    rows.innerHTML = EV.map(e => { const st = status(e); return '<div class="ev-row"><div class="flaprow ev-date"></div><div class="flaprow ev-name"></div><span class="ev-status ' + st[0] + '">' + esc(st[1]) + '</span></div>'; }).join('');
    $$('.ev-row', rows).forEach((r, i) => {
      const e = EV[i], dt = pad(D(e.day).getUTCDate()) + ' ' + mon(e.day).toUpperCase(), name = L(e.board);
      const nameP = name + ' '.repeat(Math.max(0, n - graphemes(name).length));
      r._t = [dt, nameP];
      setRowBlank(r.children[0], dt); setRowBlank(r.children[1], nameP);
    });
    if (evBoardShown) flipEvents();
  }
  function flipEvents() {
    $$('#eventRows .ev-row').forEach((r, i) => setTimeout(() => {
      flipRow(r.children[0], r._t[0], { speed: 90, stagger: 30 }); flipRow(r.children[1], r._t[1], { speed: 90, stagger: 35 });
    }, i * 260));
  }

  // ---------- countdown ("Boarding in X days") ----------
  let cdVisible = false;
  function tick(force) {
    const left = MAIN.start - Date.now(), done = $('#cdDone'), cells = $('.cd-cells'), title = $('#cdTitle');
    if (left <= 0) {
      cells.hidden = true; title.hidden = true; done.hidden = false;
      done.textContent = Date.now() < MAIN.end + 6 * 36e5 ? ui().boarding_now : ui().landed_msg; return;
    }
    const s = Math.floor(left / 1000), parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    const txt = [String(parts[0]).padStart(3, '0'), pad(parts[1]), pad(parts[2]), pad(parts[3])];
    ['#cdD', '#cdH', '#cdM', '#cdS'].forEach((id, k) => {
      const row = $(id), g = txt[k].split(''), cells2 = cellsFor(row, g.length);
      cells2.forEach((c, i) => { if (c._c !== g[i]) { if (cdVisible && !force && !document.hidden) flip(c, g[i], 180, false); else setCell(c, g[i]); } });
    });
    const dd = String(parts[0]);
    $$('[data-f="cdDays"]').forEach(el => { el.textContent = dd; });
  }
  setInterval(tick, 1000);

  // ---------- observers: reveal the boards when they come into view ----------
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(l => l.forEach(x => {
      if (x.isIntersecting && !boardState.revealed) { clearTimeout(boardState.timer); boardState.timer = setTimeout(() => revealDate(false), 3200); }
    }), { threshold: .6 }).observe($('#dateBoard'));
    new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting && !evBoardShown) { evBoardShown = true; flipEvents(); } }), { threshold: .4 }).observe($('#eventBoard'));
    new IntersectionObserver(l => l.forEach(x => { cdVisible = x.isIntersecting; }), { threshold: .1 }).observe($('#countdown'));
  } else { evBoardShown = true; cdVisible = true; }

  // ================= OPENING: tear the boarding pass =================
  const gate = $('#gate'), pass = $('#pass'), perf = $('#perf'), knob = $('#knob'), stubWrap = $('#stubWrap');
  let prog = 0, torn = false, drag = null, lastBuzz = 0;
  document.documentElement.classList.add('locked');

  // torn paper edges: the main part and the stub share one jagged line, with round notches at both ends
  (function edges() {
    let s = 41; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const r = 13, n = 46, P = (xp, xx, yp, yy) => 'calc(' + xp + '% + ' + xx.toFixed(1) + 'px) calc(' + yp + '% + ' + yy.toFixed(1) + 'px)';
    const jag = []; for (let i = 0; i <= n; i++) jag.push(1 + rnd() * 4.5);
    const X = t => 'calc(' + r + 'px + (100% - ' + 2 * r + 'px) * ' + t.toFixed(4) + ')';
    const main = ['0 0', '100% 0'], stub = [];
    for (let k = 0; k <= 6; k++) { const a = Math.PI / 2 * k / 6; main.push(P(100, -r * Math.sin(a), 100, -r * Math.cos(a))); }
    for (let i = n; i >= 0; i--) main.push(X(i / n) + ' calc(100% - ' + jag[i].toFixed(1) + 'px)');
    for (let k = 6; k >= 0; k--) { const a = Math.PI / 2 * k / 6; main.push(P(0, r * Math.sin(a), 100, -r * Math.cos(a))); }
    for (let k = 0; k <= 6; k++) { const a = Math.PI / 2 * k / 6; stub.push(P(0, r * Math.sin(a), 0, 5 + r * Math.cos(a))); }
    for (let i = 0; i <= n; i++) stub.push(X(i / n) + ' ' + (5 - jag[i]).toFixed(1) + 'px');
    for (let k = 6; k >= 0; k--) { const a = Math.PI / 2 * k / 6; stub.push(P(100, -r * Math.sin(a), 0, 5 + r * Math.cos(a))); }
    stub.push('100% 100%', '0 100%');
    $('#passClip').style.clipPath = 'polygon(' + main.join(',') + ')';
    $('#passStub').style.clipPath = 'polygon(' + stub.join(',') + ')';
  })();
  // a barcode drawn from the guest's name (the same name always gives the same bars)
  (function barcode() {
    let h = 7; for (const ch of (guest || 'guest') + S.flight) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
    let x = 4, d = '';
    while (x < 294) { const w = 1 + Math.floor(rnd() * 3.6); d += 'M' + x + ' 0h' + w + 'v46h-' + w + 'z'; x += w + 1 + Math.floor(rnd() * 3); }
    $('#barcode').innerHTML = '<path d="' + d + '" fill="#14323f"/>';
  })();

  function setProg(p) {
    prog = p;
    const w = perf.getBoundingClientRect().width;
    knob.style.transform = 'translateX(' + (p * (w - 38)).toFixed(1) + 'px)';
    stubWrap.style.transform = 'rotate(' + (-p * 7.5).toFixed(2) + 'deg) translate(' + (-p * 3).toFixed(1) + 'px,' + (p * 9).toFixed(1) + 'px)';
  }
  function buzz() { const t = performance.now(); if (t - lastBuzz > 70) { lastBuzz = t; vib(5); } }
  function down(e) {
    if (torn || (e.button && e.button !== 0)) return;
    ac(); pass.classList.add('started');
    drag = { x: e.clientX, w: perf.getBoundingClientRect().width, id: e.pointerId };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
    e.preventDefault();
  }
  function move(e) {
    if (!drag || torn || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x; drag.x = e.clientX;
    if (dx <= 0) return;
    const add = dx / (drag.w * .86);
    setProg(clamp(prog + add, 0, 1)); sfx.crackle(add); buzz();
    if (prog >= .985) finishTear();
  }
  function up() {
    if (!drag) return; drag = null;
    if (torn) return;
    if (prog > .5) finishTear();
    else if (prog > 0) $('#tearHint').classList.add('again');
  }
  [perf, stubWrap].forEach(el => { el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); });

  function tweenProg(to, ms, done) {
    const from = prog, t0 = performance.now();
    (function f(now) {
      const k = clamp((now - t0) / ms, 0, 1), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const p = from + (to - from) * e; sfx.crackle(p - prog); setProg(p);
      if (k < 1) requestAnimationFrame(f); else done();
    })(t0);
  }
  function finishTear() {
    if (torn) return; torn = true; drag = null;
    tweenProg(1, Math.max(120, (1 - prog) * 520), () => {
      sfx.rip(); vib([12, 30, 18]);
      pass.classList.add('torn');
      const cur = stubWrap.style.transform || 'none';
      if (stubWrap.animate && !reduce) stubWrap.animate([{ transform: cur }, { transform: 'translate(-60px, 115vh) rotate(-40deg)' }], { duration: 1150, easing: 'cubic-bezier(.45,0,.85,.45)', fill: 'forwards' });
      else stubWrap.style.visibility = 'hidden';
      setTimeout(() => sfx.thump(), 160);
      setTimeout(takeOff, reduce ? 0 : 520);
    });
  }
  function autoTear() {
    if (torn) return; ac(); pass.classList.add('started');
    if (reduce) { prog = 1; torn = true; pass.classList.add('torn'); stubWrap.style.visibility = 'hidden'; takeOff(); return; }
    torn = true; tweenProg(1, 950, () => { torn = false; finishTear(); });
  }
  $('#tearBtn').addEventListener('click', autoTear);
  $('#skipBtn').addEventListener('click', () => { ac(); torn = true; closeGate(true); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!gate.hidden && !gate.classList.contains('leaving')) { ac(); torn = true; closeGate(true); } else if (!$('#thanks').hidden) closeThanks(); }
  });

  function takeOff() {
    startMusic();
    if (!reduce) flyPlane();
    setTimeout(() => closeGate(false), reduce ? 0 : 280);
  }
  function closeGate(quick) {
    if (gate.classList.contains('leaving')) return;
    startMusic();
    gate.classList.add('leaving');
    if (quick) gate.style.transitionDelay = '0s';
    setTimeout(() => {
      gate.hidden = true; document.documentElement.classList.remove('locked');
      document.body.classList.add('landed');
      const h = $('.names'); try { h.focus({ preventScroll: true }); } catch (x) { h.focus(); }
    }, reduce ? 50 : quick ? 900 : 1350);
  }
  function flyPlane() {
    const W = innerWidth, H = innerHeight, layer = $('#fly');
    const d = 'M-70 ' + (H * .8).toFixed(0) + ' C' + (W * .28).toFixed(0) + ' ' + (H * .98).toFixed(0) + ' ' + (W * .5).toFixed(0) + ' ' + (H * .22).toFixed(0) + ' ' + (W + 90) + ' ' + (H * .1).toFixed(0);
    layer.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><path class="tr1" d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="16" stroke-linecap="round"/>' +
      '<path class="tr2" d="' + d + '" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="4" stroke-linecap="round"/><g class="pl" style="color:#fff"><use href="#i-plane" x="-24" y="-24" width="48" height="48"/></g></svg>';
    const p1 = $('.tr1', layer), p2 = $('.tr2', layer), pl = $('.pl', layer), len = p2.getTotalLength();
    [p1, p2].forEach(p => { p.style.strokeDasharray = len; p.style.strokeDashoffset = len; });
    sfx.whoosh(1.7);
    const t0 = performance.now(), dur = 1750;
    (function f(now) {
      const k = clamp((now - t0) / dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, l = len * e;
      const a = p2.getPointAtLength(l), b = p2.getPointAtLength(Math.min(len, l + 2));
      const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90, sc = .8 + e * .7;
      pl.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + a.y.toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + sc.toFixed(2) + ')');
      p1.style.strokeDashoffset = p2.style.strokeDashoffset = (len - l).toFixed(1);
      if (k < 1) requestAnimationFrame(f);
      else { layer.style.transition = 'opacity 1.4s'; layer.style.opacity = '0'; setTimeout(() => { layer.innerHTML = ''; layer.style.cssText = ''; }, 1500); }
    })(t0);
  }

  // ================= CHECK-IN (RSVP on WhatsApp) =================
  const form = $('#rsvpForm');
  function renderRsvpOptions() {
    const keep = {}; $$('#rEvents input').forEach(i => { keep[i.value] = i.checked; });
    $('#rEvents').innerHTML = EV.map(e => '<label><input type="checkbox" value="' + esc(e.id) + '"' + (keep[e.id] === false ? '' : ' checked') + '><span>' + esc(L(e.name)) + '</span></label>').join('');
    const sel = $('#rArrive'), was = sel.value, u = ui(), opts = [];
    for (let t = FIRST.day - 2 * DAY; t <= MAIN.day; t += DAY) opts.push('<option value="' + t + '">' + esc(fillText(u.arrive_option, { day: wdLong(t), date: dateLong(t) })) + '</option>');
    sel.innerHTML = opts.join('');
    sel.value = was || String(FIRST.day - DAY);
  }
  $$('input[name=coming]').forEach(r => r.addEventListener('change', () => form.classList.toggle('no', form.coming.value === 'no')));
  $$('.step').forEach(b => b.addEventListener('click', () => { const o = $('#rCount'); o.textContent = clamp(+o.textContent + +b.dataset.step, 1, 20); sfx.tick(); }));
  if (guest) $('#rName').value = guest;
  let waUrl = '';
  function openWA(url) { const w = window.open(url, '_blank'); if (!w) location.href = url; }
  form.addEventListener('submit', ev => {
    ev.preventDefault(); ac();
    const name = clean($('#rName').value).slice(0, 60), u = ui(), err = $('#rErr');
    if (!name) { err.textContent = u.need_name; err.hidden = false; $('#rName').focus(); return; }
    err.hidden = true;
    const yes = form.coming.value !== 'no', note = $('#rNote').value.trim().slice(0, 300) || u.none;
    const evs = $$('#rEvents input:checked').map(i => L(EV.find(e => e.id === i.value).name));
    const msg = fillText(L(yes ? S.rsvp_yes : S.rsvp_no), {
      name, note, count: $('#rCount').textContent,
      events: evs.length === EV.length ? u.rsvp_events_all : evs.length ? evs.join(', ') : u.none,
      arrival: $('#rArrive').selectedOptions[0] ? $('#rArrive').selectedOptions[0].textContent : u.none,
      flight: clean($('#rFlight').value) || u.none, meal: $('#rMeal').selectedOptions[0].textContent
    });
    waUrl = 'https://wa.me/' + S.whatsapp + '?text=' + encodeURIComponent(msg);
    openWA(waUrl);
    showThanks(yes, name);
  });
  function showThanks(yes, name) {
    rsvpName = name; F.rsvpName = name;
    const t = $('#thanks'); t.classList.toggle('no', !yes); t.hidden = false; fillFields(t);
    $('#waAgain').href = waUrl;
    sfx.chime(); setTimeout(() => sfx.thump(), 280);
    if (yes && !reduce) confetti();
    setTimeout(() => $('#thanksClose').focus(), 60);
  }
  function closeThanks() { $('#thanks').hidden = true; $('#confetti').innerHTML = ''; form.querySelector('button[type=submit]').focus(); }
  $('#thanksClose').addEventListener('click', closeThanks);
  function confetti() {
    const box = $('#confetti'), cols = ['#ff6f59', '#0f7c7b', '#ffc768', '#fffaf2', '#ff4fa3', '#8fd0c8'];
    box.innerHTML = '';
    for (let i = 0; i < 44; i++) {
      const p = document.createElement('i'), plane = i % 6 === 0;
      if (plane) { p.className = 'plane'; p.innerHTML = '<svg viewBox="-20 -20 40 40"><use href="#i-plane"/></svg>'; } else p.style.background = cols[i % cols.length];
      p.style.left = (Math.random() * 100) + '%';
      box.appendChild(p);
      const x = (Math.random() - .5) * 160, r = (Math.random() - .5) * 900, dur = 2200 + Math.random() * 1800;
      p.animate([{ transform: 'translate(0,0) rotate(0deg)' }, { transform: 'translate(' + x + 'px,' + (innerHeight + 80) + 'px) rotate(' + r + 'deg)' }],
        { duration: dur, delay: Math.random() * 500, easing: 'cubic-bezier(.25,.5,.5,1)', fill: 'both' });
    }
  }

  // ================= share, copy address, toast, language =================
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* no */ } ta.remove(); return ok;
    }
  }
  $('#shareBtn').addEventListener('click', async () => {
    const u = new URL(location.href); u.searchParams.delete('to'); u.hash = '';
    const data = { title: fillText(L(S.title)), text: fillText(L(S.share_text)), url: u.toString() };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    if (await copy(data.text + ' ' + data.url)) toast(ui().copied); else window.prompt('', data.url);
  });
  $('#copyAddr').addEventListener('click', async () => { if (await copy($('#venueAddr').textContent.trim())) toast(ui().address_copied); });
  $('#langBtn').addEventListener('click', () => { lang = lang === 'en' ? 'hi' : 'en'; store.set('fw-lang', lang); render(); });

  render();
})();
