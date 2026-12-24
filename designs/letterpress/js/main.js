/* main.js - "Letterpress & Foil" wedding invitation (original design).
   No couple-specific words live here: every word comes from index.html (page text, data-hi="..." for Hindi and the
   settings block <script type="application/json" id="site-data">). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const D = JSON.parse($('#site-data').textContent);
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine) root.classList.add('fine');
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };

  // ---------- link values ----------
  const clean = s => (s || '').replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const linkBride = (window.WLN||String)(clean(q.get('bride'))), linkGroom = (window.WLN||String)(clean(q.get('groom'))), guest = clean(q.get('to'));
  const custom = !!(linkBride || linkGroom);
  if (custom) root.classList.add('custom');
  let lang = (q.get('lang') || store.get('lp-lang') || 'en').toLowerCase();
  if (lang !== 'hi') lang = 'en';
  if (q.get('lang')) store.set('lp-lang', lang);

  // ---------- dates (all event times are India time, IST = UTC+5:30) ----------
  const DAY = 864e5, IST = 330;
  const utcDay = (y, m, d) => { const t = Date.UTC(y, m - 1, d), x = new Date(t); return x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === d ? t : NaN; };
  const ymd = s => { const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s || ''); return m ? utcDay(+m[1], +m[2], +m[3]) : NaN; };
  const linkDate = s => { const m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/.exec(s || ''); return m ? utcDay(+m[3], +m[2], +m[1]) : ymd(s); };
  const mainSrc = D.events.find(e => e.main) || D.events[0];
  const asked = linkDate((window.WLD||String)(q.get('date') || ''));
  const shift = isNaN(asked) ? 0 : Math.round((asked - ymd(mainSrc.date)) / DAY);
  const events = D.events.filter(e => !e.hidden).map(e => {
    const day = ymd(e.date) + shift * DAY;
    const [sh, sm] = e.start.split(':').map(Number), [eh, em] = (e.end || e.start).split(':').map(Number);
    const start = day + (sh * 60 + sm - IST) * 6e4;
    let end = day + (eh * 60 + em - IST) * 6e4; if (end <= start) end += DAY;
    return Object.assign({}, e, { day, sh, sm, start, end });
  });
  const W = events.find(e => e.main) || events[0];
  const rsvpDay = ymd(D.rsvp_by) + shift * DAY;

  // ---------- words ----------
  const L = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] != null ? o[lang] : o.en || '');
  const loc = () => lang === 'hi' ? 'hi-IN' : 'en-GB';
  const fmt = (t, o) => new Intl.DateTimeFormat(loc(), Object.assign({ timeZone: 'UTC' }, o)).format(t);
  const fmtDate = t => fmt(t, { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtWeekday = t => fmt(t, { weekday: 'long' });
  function fmtTime(h, m) {
    const mm = String(m).padStart(2, '0'), h12 = h % 12 || 12;
    if (lang !== 'hi') return h12 + ':' + mm + ' ' + (h < 12 ? 'AM' : 'PM');
    const parts = D.labels.dayparts.hi, p = h < 4 ? 3 : h < 12 ? 0 : h < 16 ? 1 : h < 20 ? 2 : 3;
    return (parts[p] + ' ' + h12 + ':' + mm + ' ' + D.labels.o_clock.hi).trim();
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cap = s => { s = (s || '').replace(/[^\p{L}\p{N}]/gu, ''); return s.charAt(0).toUpperCase() + s.slice(1); };
  let T = {}, rsvpName = '';
  function tokens() {
    const b = D.couple.bride, g = D.couple.groom;
    const bf = linkBride || L(b.first), gf = linkGroom || L(g.first);
    const bl = custom ? '' : L(b.last), gl = custom ? '' : L(g.last);
    const be = linkBride || b.first.en, ge = linkGroom || g.first.en;
    T = { bride: bf, groom: gf, brideFull: (bf + ' ' + bl).trim(), groomFull: (gf + ' ' + gl).trim(),
      b: be.charAt(0).toUpperCase(), g: ge.charAt(0).toUpperCase(), to: guest, name: rsvpName || guest,
      city: L(D.city), venue: L(D.venue), address: L(D.address), weekday: fmtWeekday(W.day), date: fmtDate(W.day),
      time: fmtTime(W.sh, W.sm), rsvpBy: fmtWeekday(rsvpDay) + ', ' + fmtDate(rsvpDay),
      hashtag: D.hashtag.replace('{Bride}', cap(be)).replace('{Groom}', cap(ge)) };
  }
  const fill = (s, x) => s.replace(/\{(\w+)\}/g, (m, k) => { const v = x && k in x ? x[k] : T[k]; return v == null ? m : esc(v); });
  const fillText = (s, x) => s.replace(/\{(\w+)\}/g, (m, k) => { const v = x && k in x ? x[k] : T[k]; return v == null ? m : String(v); });

  const EN = new Map(), ATTRS = ['aria-label', 'placeholder', 'alt', 'title'];
  function render() {
    root.lang = lang;
    tokens();
    for (const el of $$('[data-hi],[data-x]')) {
      if (!EN.has(el)) EN.set(el, el.innerHTML);
      const src = lang === 'hi' && el.hasAttribute('data-hi') ? el.getAttribute('data-hi') : EN.get(el);
      el.innerHTML = fill(src);
    }
    for (const a of ATTRS) for (const el of $$('[data-hi-' + a + ']')) {
      el._en = el._en || {};
      if (!(a in el._en)) el._en[a] = el.getAttribute(a) || '';
      el.setAttribute(a, fillText(lang === 'hi' ? el.getAttribute('data-hi-' + a) : el._en[a]));
    }
    $('#langBtn').lang = lang === 'hi' ? 'en' : 'hi';
    document.title = (linkBride && linkGroom) ? fillText(L(D.title)) : 'Wedding Invitation';
    $('#dear').hidden = !guest;
    $('#forLine').hidden = !guest;
    renderClear(); renderEvents(); renderNotes(); renderRsvpEvents();
    fitAll();
  }

  // ---------- fit long names on one line ----------
  function fit(el) {
    el.style.fontSize = '';
    const max = el.parentElement.clientWidth;
    if (max && el.scrollWidth > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / el.scrollWidth * 0.97).toFixed(1) + 'px';
  }
  const fitAll = () => $$('.names .fn, .dn, .fname, .cdm, .for').forEach(fit);

  // ---------- calendar links and .ics files ----------
  const enc = encodeURIComponent;
  const z = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const pageUrl = () => location.href.split('#')[0];
  const evTitle = e => fillText(L(D.calendar.title), { event: L(e.name) });
  const evDetails = () => fillText(L(D.calendar.details), { url: pageUrl() });
  const evPlace = e => L(e.place) + ', ' + L(D.city);
  const mapsUrl = s => 'https://www.google.com/maps/search/?api=1&query=' + enc(s);
  const evMap = e => mapsUrl(e.map || (e.place.en + ', ' + D.map));
  const gcal = e => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(evTitle(e)) + '&dates=' + z(e.start) + '/' + z(e.end) +
    '&details=' + enc(evDetails()) + '&location=' + enc(evPlace(e));
  function icsText(e) {
    const t = s => String(s).replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Letterpress and Foil//Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + e.id + '-' + z(e.start) + '@invitation', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(e.start), 'DTEND:' + z(e.end),
      'SUMMARY:' + t(evTitle(e)), 'LOCATION:' + t(evPlace(e)), 'DESCRIPTION:' + t(evDetails()), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }
  function downloadIcs(i) {
    const e = events[i];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([icsText(e)], { type: 'text/calendar;charset=utf-8' }));
    a.download = (e.id + '-' + cap(T.bride) + '-' + cap(T.groom)).toLowerCase() + '.ics';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  }
  function localLine(t) {
    if (new Date(t).getTimezoneOffset() === -IST) return '';
    const s = new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(t);
    return fillText(L(D.labels.local), { time: s });
  }

  // ---------- render parts made from the settings block ----------
  function renderClear() {
    const html = '<span class="cw">' + esc(T.weekday) + '</span><span class="cdm">' + esc(fmt(W.day, { day: 'numeric', month: 'long' })) +
      '</span><span class="cy">' + esc(fmt(W.day, { year: 'numeric' })) + ' · ' + esc(T.time) + ' ' + esc(L(D.labels.ist)) + '</span>';
    $$('.cl').forEach(el => { el.innerHTML = html; });
  }
  const swatches = e => e.swatches.map(s => '<i class="sw" style="--c:' + esc(s.c) + '" title="' + esc(L(s.n)) + '" role="img" aria-label="' + esc(L(s.n)) + '"></i>').join('');
  function renderEvents() {
    const lb = D.labels;
    $('#timeline').innerHTML = events.map((e, i) => {
      const local = localLine(e.start);
      return '<li class="ev' + (e.main ? ' main' : '') + '"><div class="ev-date"><b>' + esc(fmt(e.day, { day: 'numeric' })) + '</b><span>' +
        esc(fmt(e.day, { month: 'short' })) + '</span><span>' + esc(fmt(e.day, { weekday: 'short' })) + '</span></div><div class="ev-body">' +
        '<h3' + (e.main ? ' class="foil"' : '') + '>' + esc(L(e.name)) + '</h3>' +
        '<p class="ev-time">' + esc(fmtWeekday(e.day)) + ', ' + esc(fmtDate(e.day)) + ' · ' + esc(fmtTime(e.sh, e.sm)) + ' ' + esc(L(lb.ist)) + '</p>' +
        (local ? '<p class="ev-local">' + esc(local) + '</p>' : '') +
        '<p class="ev-place">' + esc(L(e.place)) + '</p><p class="ev-about">' + esc(L(e.about)) + '</p>' +
        '<div class="ev-dress"><span class="lbl">' + esc(L(lb.dress)) + '</span>' + swatches(e) + '<span class="dtext">' + esc(L(e.dress)) + '</span></div>' +
        '<div class="ev-btns"><a class="lnk" href="' + esc(evMap(e)) + '" target="_blank" rel="noopener">' + esc(L(lb.directions)) + '</a>' +
        '<a class="lnk" href="' + esc(gcal(e)) + '" target="_blank" rel="noopener">' + esc(L(lb.gcal)) + '</a>' +
        '<button class="lnk" type="button" data-ics="' + i + '">' + esc(L(lb.ics)) + '</button></div></div></li>';
    }).join('');
  }
  function renderNotes() {
    $('#swatchList').innerHTML = events.map(e => '<li><b>' + esc(L(e.name)) + '</b>' + swatches(e) + '</li>').join('');
    const hideName = c => custom && c.family;   // a name link shows another couple: the template family's names are left out
    $('#contacts').innerHTML = D.contacts.map(c => '<li><div><span class="c-name">' + esc(L(hideName(c) ? c.role : c.name)) + '</span><span class="c-role">' + (hideName(c) ? '' : esc(L(c.role)) + ' · ') + esc(c.phone) +
      '</span></div><a class="btn sm" href="tel:' + esc(c.phone.replace(/[^\d+]/g, '')) + '">' + esc(L(D.labels.call)) + '</a></li>').join('');
    $('#mapBtn').href = mapsUrl(D.venue.en + ', ' + D.map);
  }
  const picked = new Set(events.map(e => e.id));
  function renderRsvpEvents() {
    const fs = $('#rsvpEvents'), legend = fs.querySelector('legend');
    $$('label', fs).forEach(l => l.remove());
    events.forEach(e => {
      const l = document.createElement('label');
      l.innerHTML = '<input type="checkbox" value="' + esc(e.id) + '"' + (picked.has(e.id) ? ' checked' : '') + '><span>' + esc(L(e.name)) + '</span>';
      fs.appendChild(l);
    });
    fs.insertBefore(legend, fs.firstChild);
  }

  // ---------- sound: soft piano + strings pad and the press sounds, all made in the browser ----------
  const Sound = (() => {
    let ctx = null, out, music, fx, verb, noise, muted = false, started = false, timer = 0, nextT = 0, bar = 0, song = null;
    const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
    function init() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      out = ctx.createGain(); out.gain.value = 0.85;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3;
      out.connect(comp); comp.connect(ctx.destination);
      const len = ctx.sampleRate * 3.2, ir = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8); }
      verb = ctx.createConvolver(); verb.buffer = ir;
      const vg = ctx.createGain(); vg.gain.value = 0.34; verb.connect(vg); vg.connect(out);
      music = ctx.createGain(); music.gain.value = 0; music.connect(out); music.connect(verb);
      fx = ctx.createGain(); fx.gain.value = 0.9; fx.connect(out);
      const fv = ctx.createGain(); fv.gain.value = 0.2; fx.connect(fv); fv.connect(verb);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      return true;
    }
    function hiss(t, dur, type, f0, f1, qv, gain, att) {
      const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
      const bq = ctx.createBiquadFilter(); bq.type = type; bq.frequency.setValueAtTime(f0, t); if (f1) bq.frequency.exponentialRampToValueAtTime(f1, t + dur); bq.Q.value = qv;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + (att || 0.003)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(bq); bq.connect(g); g.connect(fx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    }
    function tone(t, f, dur, gain, type, dest, f2) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.6);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest || fx); o.start(t); o.stop(t + dur + 0.05);
    }
    // a soft felt-piano note: a few partials, a quick attack and a long, darkening decay
    function piano(t, midi, dur, vel) {
      const f = mtof(midi), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(7000, f * 7), t); lp.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.6), t + 1.8);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.01); g.gain.exponentialRampToValueAtTime(vel * 0.4, t + 0.4);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 2.2);
      [[1, 1, 'triangle'], [2, 0.32, 'sine'], [3, 0.1, 'sine'], [1.0025, 0.45, 'sine']].forEach(([m, a, type]) => {
        const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = f * m; og.gain.value = a;
        o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur + 2.3);
      });
      lp.connect(g); g.connect(music);
    }
    // a strings pad: detuned saws through a soft filter, slow swell
    function pad(t, notes, dur) {
      const g = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 950; lp.Q.value = 0.4;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.022, t + 1.4); g.gain.setValueAtTime(0.022, t + dur - 0.3); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.6);
      lp.connect(g); g.connect(music);
      notes.forEach(m => [-8, 8].forEach(d => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + 1.7); }));
    }
    // original tune in D major, 64 beats a minute, 8 bars; pads, a broken-chord left hand and a quiet melody on top
    const BEAT = 60 / 64, BAR = BEAT * 4;
    const CH = [[38, [54, 57, 61, 64]], [47, [57, 59, 62, 66]], [43, [55, 59, 62, 66]], [45, [57, 62, 64, 69]],
      [42, [54, 57, 61, 62]], [47, [57, 59, 62, 66]], [40, [55, 59, 62, 66]], [45, [55, 57, 62, 64]]];
    const MEL = [[[0, 78, 1.5], [1.5, 76, .5], [2, 74, 1], [3, 69, 1]], [[0, 71, 1], [1, 73, .5], [1.5, 74, .5], [2, 78, 2]],
      [[0, 79, 1.5], [1.5, 78, .5], [2, 74, 1], [3, 71, 1]], [[0, 76, 2], [2, 73, 1], [3, 76, 1]],
      [[0, 78, 1], [1, 81, 1], [2, 83, .5], [2.5, 81, .5], [3, 78, 1]], [[0, 86, 1.5], [1.5, 85, .5], [2, 83, 1], [3, 78, 1]],
      [[0, 79, 1], [1, 78, .5], [1.5, 76, .5], [2, 71, 2]], [[0, 76, 1], [1, 74, 1], [2, 73, 2]]];
    const ARP = [0, 2, 1, 3, 2, 1, 3, 2];
    function scheduleBar(n, t) {
      const i = n % 8, cycle = Math.floor(n / 8) % 3, [bass, notes] = CH[i];
      pad(t, notes, BAR);
      piano(t, bass, 3, 0.13); piano(t + BEAT * 2, bass + 7, 1.5, 0.06);
      ARP.forEach((k, j) => piano(t + j * BEAT / 2, notes[k] + 12, 0.5, 0.035 + (j === 0 ? 0.015 : 0)));
      if (cycle > 0) MEL[i].forEach(([b, m, d]) => piano(t + b * BEAT, m + (cycle === 2 ? -12 : 0), d * BEAT, cycle === 2 ? 0.1 : 0.15));
    }
    function loop() { while (nextT < ctx.currentTime + 1.2) { scheduleBar(bar++, nextT); nextT += BAR; } }
    return {
      start() {
        if (D.song) {
          if (!song) { song = new Audio(D.song); song.loop = true; song.volume = 0.7; }
          if (!muted) song.play().catch(() => {});
        }
        if (!init()) return;
        if (ctx.state === 'suspended') ctx.resume();
        if (started || D.song) return;
        started = true; nextT = ctx.currentTime + 1.6;
        music.gain.setValueAtTime(0, ctx.currentTime); music.gain.linearRampToValueAtTime(1, ctx.currentTime + 6);
        loop(); timer = setInterval(loop, 250);
      },
      setMuted(m) {
        muted = m;
        if (song) { if (m) song.pause(); else song.play().catch(() => {}); }
        if (ctx) out.gain.setTargetAtTime(m ? 0 : 0.85, ctx.currentTime, 0.12);
      },
      get muted() { return muted; },
      pause(p) { if (!ctx) { if (song && p) song.pause(); return; } if (p) { ctx.suspend(); if (song) song.pause(); } else if (!muted) { ctx.resume(); if (song) song.play().catch(() => {}); } },
      thud() { if (!ctx) return; const t = ctx.currentTime; tone(t, 130, 0.5, 0.9, 'sine', fx, 36); hiss(t, 0.18, 'lowpass', 700, 120, 0.7, 0.5); hiss(t, 0.04, 'bandpass', 2600, 0, 1.6, 0.18); },
      whoosh() { if (!ctx) return; hiss(ctx.currentTime, 0.7, 'bandpass', 320, 1500, 0.9, 0.08, 0.25); },
      peel() { if (!ctx) return; const t = ctx.currentTime; for (let i = 0; i < 34; i++) hiss(t + Math.random() * 0.85, 0.012 + Math.random() * 0.025, 'highpass', 2200 + Math.random() * 3500, 0, 0.7, 0.03 + Math.random() * 0.07, 0.001); },
      chime() { if (!ctx) return; const t = ctx.currentTime; tone(t, 1318.5, 2.4, 0.05); tone(t + 0.09, 1975.5, 2.2, 0.03); tone(t + 0.16, 2637, 1.8, 0.014); },
      tap() { if (!ctx) return; tone(ctx.currentTime, 420, 0.16, 0.16, 'sine', fx, 260); }
    };
  })();
  const musicBtn = $('#musicBtn');
  musicBtn.addEventListener('click', () => { const m = !Sound.muted; Sound.setMuted(m); root.classList.toggle('muted', m); musicBtn.setAttribute('aria-pressed', String(!m)); });
  document.addEventListener('visibilitychange', () => Sound.pause(document.hidden));

  // ---------- the opening: press and hold, the die comes down, lifts, the foil peels away ----------
  const card = $('#card'), die = $('#die'), shadow = $('#dieShadow'), film = $('#film'), impress = $('#impress'), stage = $('#stage');
  let pressing = false, opened = false, held = false;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const anim = (el, k, o) => el.animate(k, Object.assign({ fill: 'forwards' }, o)).finished.catch(() => {});
  if (!reduce) die.classList.add('idle');
  async function press() {
    if (pressing || opened) return;
    pressing = true; root.classList.add('pressing'); $('#hint').classList.add('gone');
    Sound.start();
    if (reduce) { impress.classList.add('on'); [die, shadow, film].forEach(el => { el.style.display = 'none'; }); Sound.thud(); return finish(); }
    die.classList.remove('idle');
    const down = { duration: 640, easing: 'cubic-bezier(.55,0,.9,.45)' };
    anim(shadow, [{ opacity: 0.28, transform: 'translate3d(0,-42%,0) scale(1.08)' }, { opacity: 0.7, transform: 'translate3d(0,-3%,0) scale(1.01)' }], down);
    await anim(die, [{ transform: 'translate3d(0,-102%,0) scale(1.1)' }, { transform: 'translate3d(0,0,0) scale(1)' }], down);
    // contact
    Sound.thud();
    try { if (navigator.vibrate) navigator.vibrate(26); } catch (e) { /* no vibration */ }
    anim(shadow, [{ opacity: 0 }], { duration: 60 });
    impress.classList.add('on', 'deep');
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
    card.animate([{ transform: 'scale(1)' }, { transform: 'scale(.986)', offset: 0.35 }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' });
    const t0 = performance.now();
    await sleep(420);
    while (held && performance.now() - t0 < 2400) await sleep(40);
    // lift
    Sound.whoosh();
    impress.classList.remove('deep');
    anim(die, [{ transform: 'translate3d(0,0,0) scale(1)', opacity: 1 }, { transform: 'translate3d(0,-110%,0) scale(1.15)', opacity: 1, offset: 0.7 }, { transform: 'translate3d(0,-135%,0) scale(1.2)', opacity: 0 }],
      { duration: 950, easing: 'cubic-bezier(.3,0,.2,1)' });
    await sleep(420);
    Sound.peel();
    await anim(film, [{ transform: 'translate3d(0,0,0) rotate(0deg)', opacity: 0.96 }, { transform: 'translate3d(5%,-1%,0) rotate(-1.2deg)', opacity: 0.96, offset: 0.22 },
      { transform: 'translate3d(140%,-5%,0) rotate(5deg)', opacity: 0.85 }], { duration: 980, easing: 'cubic-bezier(.5,0,.75,.4)' });
    finish();
  }
  function finish() {
    opened = true; pressing = false;
    [die, shadow, film].forEach(el => { el.style.display = 'none'; });
    root.classList.add('opened'); root.classList.remove('pressing');
    impress.classList.remove('sweep'); void impress.offsetWidth; impress.classList.add('sweep');
    setTimeout(() => Sound.chime(), 500);
    $('#forLine').classList.add('show');
    musicBtn.hidden = false;
  }
  function openNow() {
    if (opened) return;
    Sound.start();
    impress.classList.add('on'); $('#hint').classList.add('gone');
    finish();
  }
  card.addEventListener('pointerdown', e => {
    if (opened) { impress.classList.remove('sweep'); void impress.offsetWidth; impress.classList.add('sweep'); Sound.tap(); return; }
    held = true; try { card.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ } press();
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => card.addEventListener(t, () => { held = false; }));
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!opened) press(); } });
  card.addEventListener('contextmenu', e => e.preventDefault());
  $('#skip').addEventListener('click', openNow);

  // ---------- the light: mouse or phone tilt moves it over every foil; it uncovers the clear-foil date ----------
  const clear = $('#clear'), seen = new Set();
  let revealed = false, clearVisible = false, gxFrame = 0, gx = 50;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const setGx = v => { gx = v; if (!gxFrame) gxFrame = requestAnimationFrame(() => { gxFrame = 0; root.style.setProperty('--gx', gx.toFixed(1)); }); };
  function light(x, y, count) {
    clear.style.setProperty('--lx', x.toFixed(1) + '%'); clear.style.setProperty('--ly', y.toFixed(1) + '%');
    if (count && !revealed && y > -15 && y < 115 && x >= 0 && x <= 100) { seen.add(Math.min(9, Math.floor(x / 10))); if (seen.size >= 7) revealDate(); }
  }
  function revealDate() {
    if (revealed) return;
    revealed = true; clear.classList.add('revealed');
    const set = $('#clSet'); set.classList.remove('sweep'); void set.offsetWidth; set.classList.add('sweep');
    Sound.chime(); $('#showDate').hidden = true; $('#tiltBtn').hidden = true;
    toast(L(D.labels.date_set));
  }
  const fromPointer = e => { const r = clear.getBoundingClientRect(); light((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100, true); };
  clear.addEventListener('pointermove', fromPointer);
  clear.addEventListener('pointerdown', fromPointer);
  window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') setGx(20 + 60 * e.clientX / innerWidth); }, { passive: true });
  function onTilt(e) {
    if (e.gamma == null) return;
    $('#tiltBtn').hidden = true;
    const x = clamp(50 + e.gamma * 1.7, 0, 100), y = clamp((e.beta - 18) * 1.5, 0, 100);
    setGx(20 + x * 0.6);
    if (clearVisible) light(x, y, true);
  }
  // phones: tilting moves the light (iPhone asks permission first, behind the "Tilt" button); computers: the mouse does
  const DOE = window.DeviceOrientationEvent;
  if (DOE && !fine) {
    window.addEventListener('deviceorientation', onTilt);
    if (typeof DOE.requestPermission === 'function') {
      const tb = $('#tiltBtn'); tb.hidden = false;
      tb.addEventListener('click', () => DOE.requestPermission().then(s => { if (s === 'granted') tb.hidden = true; }).catch(() => {}));
    }
  }
  $('#showDate').addEventListener('click', revealDate);

  // ---------- countdown ----------
  function tick() {
    const ms = W.start - Date.now();
    if (ms <= 0) { $('#cd').hidden = true; $('#cdDone').hidden = false; return; }
    const v = [Math.floor(ms / DAY), Math.floor(ms % DAY / 36e5), Math.floor(ms % 36e5 / 6e4), Math.floor(ms % 6e4 / 1e3)];
    ['#cdD', '#cdH', '#cdM', '#cdS'].forEach((id, i) => { const el = $(id), s = i ? String(v[i]).padStart(2, '0') : String(v[i]); if (el.textContent !== s) el.textContent = s; });
  }

  // ---------- small helpers: toast, copy, share ----------
  let toastTimer = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }
  function copy(text, msg) {
    const done = () => toast(msg);
    const old = () => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* nothing */ } ta.remove(); done(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, old); else old();
  }
  $('#shareBtn').addEventListener('click', async () => {
    const url = pageUrl(), title = fillText(L(D.share.title)), text = fillText(L(D.share.text));
    if (navigator.share) { try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copy(text + ' ' + url, L(D.labels.copied_link));
  });
  $('#hashtag').addEventListener('click', () => copy(T.hashtag, L(D.labels.copied_tag)));
  $('#copyAddr').addEventListener('click', () => copy(L(D.venue) + ', ' + L(D.address), L(D.labels.copied_addr)));
  document.addEventListener('click', e => { const b = e.target.closest('[data-ics]'); if (b) downloadIcs(+b.dataset.ics); });

  // ---------- RSVP: builds a WhatsApp message; nothing is sent or stored by the page ----------
  const form = $('#rsvpForm'), nameIn = $('#rName');
  let count = 2, lastYes = true, lastUrl = '';
  if (guest) nameIn.value = guest;
  form.addEventListener('change', e => {
    if (e.target.name === 'att') form.classList.toggle('no', e.target.value === 'no');
    if (e.target.type === 'checkbox') { if (e.target.checked) picked.add(e.target.value); else picked.delete(e.target.value); }
  });
  const setCount = n => { count = clamp(n, 1, 12); $('#count').textContent = count; };
  $('#minus').addEventListener('click', () => setCount(count - 1));
  $('#plus').addEventListener('click', () => setCount(count + 1));
  function rsvpMessage(name, yes) {
    const M = D.message, none = L(M.none);
    const evs = yes ? events.filter(e => picked.has(e.id)).map(e => L(e.name)).join(', ') || none : none;
    return fillText(L(M), { name, answer: L(yes ? M.yes : M.no), count: yes ? String(count) : '0', events: evs, note: $('#rNote').value.trim() || none });
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = clean(nameIn.value).slice(0, 80);
    if (!name) { $('#rErr').hidden = false; nameIn.focus(); return; }
    $('#rErr').hidden = true;
    lastYes = form.querySelector('input[name=att]:checked').value === 'yes';
    lastUrl = 'https://wa.me/' + D.whatsapp + '?text=' + enc(rsvpMessage(name, lastYes));
    window.open(lastUrl, '_blank');
    showThanks(name);
  });
  function showThanks(name) {
    rsvpName = name; tokens();
    const th = $('#thanks'), title = $('#tyTitle');
    title.innerHTML = fill(lang === 'hi' ? title.getAttribute('data-hi') : EN.get(title));
    th.classList.toggle('no', !lastYes); $('#waAgain').href = lastUrl; th.hidden = false;
    title.classList.remove('sweep'); void title.offsetWidth; title.classList.add('sweep');
    setTimeout(() => Sound.chime(), 350);
    $('#tyClose').focus();
  }
  const closeThanks = () => { $('#thanks').hidden = true; };
  $('#tyClose').addEventListener('click', closeThanks);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#thanks').hidden) closeThanks(); });

  // ---------- language ----------
  $('#langBtn').addEventListener('click', () => { lang = lang === 'hi' ? 'en' : 'hi'; store.set('lp-lang', lang); render(); if (!$('#thanks').hidden) showThanks(rsvpName); });

  // ---------- start ----------
  render();
  tick(); setInterval(tick, 1000);
  root.classList.add('ready');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  addEventListener('resize', fitAll);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
    new IntersectionObserver(es => { clearVisible = es[0].isIntersecting; }).observe(clear);
  } else $$('.reveal').forEach(el => el.classList.add('in'));
  window.__invite = { events, icsText, gcal, rsvpMessage, get lang() { return lang; } };
})();
