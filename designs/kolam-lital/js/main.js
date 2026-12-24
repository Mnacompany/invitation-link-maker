/* Kolam - behaviour of the invitation. All couple-specific words are in index.html (page text, data-ta attributes and
   the settings block <script id="site-data">); this file only reads them. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const S = JSON.parse($('#site-data').textContent);
  const Q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');
  const API = (window.KOLAM = {});

  // ---------------- link values ----------------
  const clean = v => (v || '').replace(/[<>{}"\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  const guest = clean(Q.get('to'));
  const linkBride = (window.WLN||String)(clean(Q.get('bride'))), linkGroom = (window.WLN||String)(clean(Q.get('groom')));
  let lang = (Q.get('lang') || '').toLowerCase();
  if (lang !== 'ta' && lang !== 'en') { try { lang = localStorage.getItem('kolam-lang') || 'en'; } catch (e) { lang = 'en'; } }
  if (lang !== 'ta') lang = 'en';

  const T = k => (S.text[lang] && S.text[lang][k] != null ? S.text[lang][k] : S.text.en[k]) || '';
  const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in o ? o[k] : m));
  const L = o => (o == null ? '' : typeof o === 'string' ? o : (o[lang] != null ? o[lang] : o.en) || '');
  const names = () => {
    const b = S.couple.bride, g = S.couple.groom;
    return { bride: linkBride || L(b), groom: linkGroom || L(g),
      brideFull: linkBride || (lang === 'ta' ? b.full_ta : b.full_en), groomFull: linkGroom || (lang === 'ta' ? g.full_ta : g.full_en) };
  };
  const couple = () => { const n = names(); return n.bride + ' ' + T('and') + ' ' + n.groom; };
  API.names = names;

  // ---------------- dates (all events are India time, UTC+5:30, no daylight saving) ----------------
  const OFF = 330 * 60000, DAY = 864e5;
  const evs = S.events.map(e => Object.assign({}, e));
  const main = evs.find(e => e.main) || evs.find(e => e.id === S.main_event) || evs[0];
  const ist = (date, time) => { const [y, m, d] = date.split('-').map(Number), [h, mi] = time.split(':').map(Number); return Date.UTC(y, m - 1, d, h, mi) - OFF; };
  let shift = 0;
  const want = /^(\d{4})-(\d{2})-(\d{2})$/.exec((window.WLD||String)(Q.get('date') || ''));
  if (want) {
    const a = Date.UTC(+want[1], +want[2] - 1, +want[3]);
    const [y, m, d] = main.date.split('-').map(Number);
    if (new Date(a).getUTCDate() === +want[3]) shift = Math.round((a - Date.UTC(y, m - 1, d)) / DAY);
  }
  evs.forEach(e => { e.t0 = ist(e.date, e.start) + shift * DAY; e.t1 = ist(e.date, e.end) + shift * DAY; if (e.t1 <= e.t0) e.t1 += DAY; });
  API.events = evs; API.shift = shift;

  const loc = () => (lang === 'ta' ? 'ta-IN' : 'en-GB');
  const part = (t, o) => new Intl.DateTimeFormat(loc(), Object.assign({ timeZone: 'Asia/Kolkata' }, o)).format(t);
  const weekday = t => part(t, { weekday: 'long' });
  const dateStr = t => part(t, { day: 'numeric' }) + ' ' + part(t, { month: 'long' }) + ' ' + part(t, { year: 'numeric' });
  const hm = t => { const d = new Date(t + OFF); return [d.getUTCHours(), d.getUTCMinutes()]; };
  const pad = n => String(n).padStart(2, '0');
  const taPeriod = h => (h < 6 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு');
  function timeRange(e) {
    const [h0, m0] = hm(e.t0), [h1, m1] = hm(e.t1), c0 = (h0 % 12 || 12) + ':' + pad(m0), c1 = (h1 % 12 || 12) + ':' + pad(m1);
    if (lang === 'ta') { const p0 = taPeriod(h0), p1 = taPeriod(h1); return p0 + ' ' + c0 + ' – ' + (p1 !== p0 ? p1 + ' ' : '') + c1 + ' ' + T('ist'); }
    const a0 = h0 < 12 ? 'AM' : 'PM', a1 = h1 < 12 ? 'AM' : 'PM';
    return c0 + (a0 !== a1 ? ' ' + a0 : '') + ' – ' + c1 + ' ' + a1 + ' ' + T('ist');
  }
  // guests abroad: "that is ... where you are" (?tz=America/Toronto shows it for testing)
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old browser */ }
  const tzTest = Q.get('tz');
  if (tzTest) { try { new Intl.DateTimeFormat('en', { timeZone: tzTest }); tz = tzTest; } catch (e) { /* ignore a wrong name */ } }
  const abroad = tzTest ? !/Kolkata|Calcutta/.test(tz) : (new Date().getTimezoneOffset() !== -330 && !/Kolkata|Calcutta/.test(tz));
  function abroadLine(e) {
    if (!abroad) return '';
    const o = { hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }; if (tz) o.timeZone = tz;
    const p = {}; new Intl.DateTimeFormat('en-US', o).formatToParts(e.t0).forEach(x => { p[x.type] = x.value; });
    const h = +p.hour % 24, c = (h % 12 || 12) + ':' + p.minute;
    const wd = new Intl.DateTimeFormat(loc(), tz ? { weekday: 'short', timeZone: tz } : { weekday: 'short' }).format(e.t0);
    let s = lang === 'ta' ? wd + ' ' + taPeriod(h) + ' ' + c : wd + ' ' + c + ' ' + (h < 12 ? 'AM' : 'PM');
    const city = tz.split('/').pop().replace(/_/g, ' ');
    if (city) s += ' (' + city + ')';
    return fill(T('abroad'), { time: s });
  }

  // ---------------- calendar ----------------
  const z = t => new Date(t).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const shareUrl = () => { const u = new URL(location.href); u.searchParams.delete('to'); u.hash = ''; return u.toString(); };
  const calTitle = e => fill(T('cal_title'), { event: L(e.name), couple: couple() });
  function gcal(e) {
    const p = new URLSearchParams({ action: 'TEMPLATE', text: calTitle(e), dates: z(e.t0) + '/' + z(e.t1),
      details: fill(T('cal_details'), { url: shareUrl() }), location: L(e.venue) });
    return 'https://calendar.google.com/calendar/render?' + p.toString();
  }
  function icsText(e) {
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kolam invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + e.id + '-' + z(e.t0) + '@kolam-invitation', 'DTSTAMP:' + z(Date.now()), 'DTSTART:' + z(e.t0), 'DTEND:' + z(e.t1),
      'SUMMARY:' + esc(calTitle(e)), 'LOCATION:' + esc(L(e.venue)), 'DESCRIPTION:' + esc(fill(T('cal_details'), { url: shareUrl() })),
      'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function downloadIcs(e) {
    const text = icsText(e); API.lastIcs = text;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
    a.download = e.id + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  API.gcal = gcal; API.icsText = icsText;
  const mapUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const byId = id => evs.find(e => e.id === id) || main;
  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-cal]'); if (!a) return;
    const e = byId(a.dataset.event);
    if (a.dataset.cal === 'ics') { ev.preventDefault(); downloadIcs(e); } else a.href = gcal(e);
  });

  // ---------------- toast / copy ----------------
  let toastT = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }
  function copy(text, msg) {
    const done = () => toast(msg);
    const old = () => { const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* nothing */ } ta.remove(); done(); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, old); else old();
  }

  // ---------------- language + filling the page ----------------
  function fillPage() {
    const n = names();
    $$('[data-name]').forEach(el => { el.textContent = n[el.dataset.name] || ''; });
    $$('[data-initial]').forEach(el => { el.textContent = Array.from(n[el.dataset.initial] || '?')[0].toUpperCase(); });
    $$('[data-guest]').forEach(el => { el.textContent = guest; });
    $$('.op-dear, .hero-dear').forEach(el => { el.hidden = !guest; });
    document.title = (linkBride && linkGroom) ? fill(T('page_title'), { couple: couple() }) : 'Wedding Invitation';
    const slot = (k, v) => $$('[data-slot="' + k + '"]').forEach(el => { el.textContent = v; });
    const t = main.t0, d = new Date(t + OFF);
    slot('heroDate', fill(T('date_line'), { weekday: weekday(t), date: dateStr(t) }));
    slot('cardWhen', fill(T('card_when'), { weekday: weekday(t), date: dateStr(t) }));
    slot('cardTime', timeRange(main));
    slot('olaiDay', weekday(t)); slot('olaiDate', dateStr(t)); slot('olaiTime', timeRange(main));
    const ab = abroadLine(main); slot('olaiAbroad', ab); $$('[data-slot="olaiAbroad"]').forEach(el => { el.hidden = !ab; });
    slot('footDate', fill(T('foot_date'), { dd: pad(d.getUTCDate()), mm: pad(d.getUTCMonth() + 1), yyyy: d.getUTCFullYear(), city: L(S.city) }));
    const tag = s => s.replace(/[^\p{L}\p{N}]/gu, '');
    const en = { bride: linkBride || S.couple.bride.en, groom: linkGroom || S.couple.groom.en };
    slot('hashtag', fill(S.hashtag, { bride: tag(en.bride), groom: tag(en.groom) }));
    $('#venueMap').href = mapUrl(S.venue.map);
    renderEvents(); renderChips();
  }
  function applyLang() {
    document.documentElement.lang = lang;
    $$('[data-ta]').forEach(el => { if (el.dataset.en === undefined) el.dataset.en = el.innerHTML; el.innerHTML = lang === 'ta' ? el.dataset.ta : el.dataset.en; });
    $$('[data-ta-aria]').forEach(el => { if (el.dataset.enAria === undefined) el.dataset.enAria = el.getAttribute('aria-label') || ''; el.setAttribute('aria-label', lang === 'ta' ? el.dataset.taAria : el.dataset.enAria); });
    $$('[data-ta-ph]').forEach(el => { if (el.dataset.enPh === undefined) el.dataset.enPh = el.placeholder || ''; el.placeholder = lang === 'ta' ? el.dataset.taPh : el.dataset.enPh; });
    fillPage();
    try { localStorage.setItem('kolam-lang', lang); } catch (e) { /* private mode */ }
  }
  $('#langBtn').addEventListener('click', () => { lang = lang === 'ta' ? 'en' : 'ta'; applyLang(); });
  API.lang = () => lang;

  // ---------------- events: palm-leaf cards ----------------
  function renderEvents() {
    const box = $('#eventList'); box.textContent = '';
    for (const e of evs) {
      const el = document.createElement('article');
      el.className = 'ev' + (e === main ? ' main' : '');
      el.innerHTML = '<span class="ev-hole" aria-hidden="true"></span><h3 class="ev-name"></h3><p class="ev-alt"></p><p class="ev-when"></p>' +
        '<p class="ev-time"></p><p class="abroad"></p><p class="ev-venue"></p><p class="ev-about"></p>' +
        '<p class="ev-dress"><b></b><span></span><span class="dots" aria-hidden="true"></span></p>' +
        '<div class="ev-btns"><a class="btn leaf" target="_blank" rel="noopener"></a><a class="btn leaf" target="_blank" rel="noopener" data-cal="google"></a><a class="btn leaf" href="#" data-cal="ics"></a></div>';
      const set = (s, v) => { $(s, el).textContent = v; };
      set('.ev-name', L(e.name)); set('.ev-alt', lang === 'ta' ? e.name.en : e.name.ta);
      set('.ev-when', weekday(e.t0) + ', ' + dateStr(e.t0)); set('.ev-time', timeRange(e));
      const ab = abroadLine(e); set('.abroad', ab); $('.abroad', el).hidden = !ab;
      set('.ev-venue', L(e.venue)); set('.ev-about', L(e.about));
      set('.ev-dress b', T('dress') + ':'); set('.ev-dress span', L(e.dress));
      (e.colours || []).forEach(c => { const i = document.createElement('i'); i.style.background = c; $('.dots', el).appendChild(i); });
      const [m, g, i] = $$('.ev-btns a', el);
      m.href = mapUrl(e.map || S.venue.map); m.textContent = T('directions');
      g.href = gcal(e); g.dataset.event = e.id; g.textContent = T('google');
      i.dataset.event = e.id; i.textContent = T('ics');
      box.appendChild(el);
    }
  }

  // ---------------- countdown ----------------
  function tick() {
    const left = main.t0 - Date.now();
    if (left <= 0) { $('#countdown').hidden = true; $('#cdDone').hidden = false; return; }
    const v = { d: Math.floor(left / DAY), h: Math.floor(left / 36e5) % 24, m: Math.floor(left / 6e4) % 60, s: Math.floor(left / 1e3) % 60 };
    $$('[data-cd]').forEach(b => { b.textContent = b.dataset.cd === 'd' ? v.d : pad(v[b.dataset.cd]); });
  }

  // ---------------- music: generated nadaswaram + thavil (raga Hamsadhwani), or an optional song file ----------------
  const Music = (() => {
    let ctx = null, master = null, drums = null, noise = null, voice = null, playing = false, muted = false, timer = 0, next = 0, step = 0, audio = null;
    try { muted = localStorage.getItem('kolam-muted') === '1'; } catch (e) { /* private mode */ }
    const btn = $('#sndBtn'), SA = 293.66, SIX = 0.18, VOL = 0.15;
    const ui = () => { const on = playing && !muted; btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); };
    function unlock() {
      if (S.song || muted) return;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ctx = new AC();
        const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; comp.connect(ctx.destination);
        master = ctx.createGain(); master.gain.value = 0.85; master.connect(comp);
        drums = ctx.createGain(); drums.gain.value = 0.55; drums.connect(master);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume();
    }
    const env = (g, t, peak, a, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); };
    function bell(f, t, gain, dec) {
      [[1, 1], [2.76, 0.22], [5.4, 0.07]].forEach(([r, k]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * r;
        env(g, t, gain * k, 0.006, dec / r); o.connect(g); g.connect(master); o.start(t); o.stop(t + dec + 0.1);
      });
    }
    const CH = [0, 2, 4, 7, 11, 12, 14, 16, 19, 23, 24, 23, 19, 16, 14, 12, 11, 7, 4, 2];
    function chime(i) { if (!ctx || muted) return; bell(SA * 2 * 2 ** (CH[i % CH.length] / 12), ctx.currentTime + 0.01, 0.07, 1.6); }
    function chord() { if (!ctx || muted) return; const t = ctx.currentTime + 0.02; [0, 4, 7, 12, 16].forEach((s, k) => bell(SA * 2 ** (s / 12), t + k * 0.07, 0.08, 3)); }
    // thavil strokes and the talam cymbals
    function hit(t, f0, f1, g, dec, type) { const o = ctx.createOscillator(), e = ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec * 0.6); env(e, t, g, 0.004, dec); o.connect(e); e.connect(drums); o.start(t); o.stop(t + dec + 0.05); }
    function hiss(t, type, f, q, g, dec) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; env(e, t, g, 0.002, dec); s.connect(b); b.connect(e); e.connect(drums); s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.05); }
    const stroke = {
      D: t => { hit(t, 150, 50, 0.9, 0.42); hiss(t, 'lowpass', 400, 0.7, 0.25, 0.04); },          // dhom - the bass side, played with a stick
      T: t => { hiss(t, 'bandpass', 2700, 0.9, 0.55, 0.08); hit(t, 560, 380, 0.25, 0.1, 'triangle'); }, // tha - the capped fingers
      k: t => { hiss(t, 'bandpass', 3200, 1.2, 0.22, 0.05); hit(t, 600, 450, 0.08, 0.06, 'triangle'); },
      o: t => { hit(t, 340, 300, 0.3, 0.28); hiss(t, 'bandpass', 2000, 1, 0.15, 0.06); },          // open ring
      C: t => { hiss(t, 'highpass', 6500, 0.7, 0.09, 0.28); hit(t, 3150, 3100, 0.012, 0.22, 'square'); hit(t, 4470, 4400, 0.01, 0.2, 'square'); }
    };
    // the melody in raga Hamsadhwani (S R2 G3 P N3), semitones above Sa, lengths in eighth notes; null = rest
    const LINES = {
      I: [[7, 2], [11, 2], [12, 8], [14, 1], [12, 1], [11, 1], [7, 1]],
      A: [[4, 2], [7, 2], [11, 2], [12, 4], [11, 1], [7, 1], [4, 2], [2, 2]],
      B: [[0, 2], [2, 2], [4, 2], [7, 1], [4, 1], [2, 4], [0, 2], [-1, 2]],
      C: [[7, 2], [11, 2], [12, 2], [14, 2], [16, 3], [14, 1], [12, 2], [11, 2]],
      D: [[7, 2], [11, 1], [7, 1], [4, 2], [2, 2], [0, 6], [null, 2]],
      E: [[0, 1], [2, 1], [4, 2], [7, 2], [11, 2], [7, 2], [4, 2], [2, 4]],
      F: [[4, 2], [2, 1], [0, 1], [-1, 2], [0, 8], [null, 2]]
    };
    const DRUM = { I: 'TkTkTkTkTkTkTkTkD.TkD.TkDDTkTTD.', N: 'C..kT.kTD.kTo.kTC..kT.kTD.kTT.TT', F: 'C..kT.kTD.kTo.kTD.TkD.TkTkTkTTD.' };
    const ORDER = [['A', 'N'], ['B', 'N'], ['C', 'N'], ['D', 'F'], ['A', 'N'], ['E', 'N'], ['C', 'N'], ['F', 'F']];
    const lineAt = s => { if (s < 32) return { mel: LINES.I, drum: DRUM.I, at: s }; const k = Math.floor((s - 32) / 32) % ORDER.length; return { mel: LINES[ORDER[k][0]], drum: DRUM[ORDER[k][1]], at: (s - 32) % 32 }; };
    function makeVoice() {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), mix = ctx.createGain(), g2 = ctx.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 7; g2.gain.value = 0.3; mix.gain.value = 1;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 260;
      const p1 = ctx.createBiquadFilter(); p1.type = 'peaking'; p1.frequency.value = 1500; p1.Q.value = 1.1; p1.gain.value = 9;
      const p2 = ctx.createBiquadFilter(); p2.type = 'peaking'; p2.frequency.value = 3000; p2.Q.value = 1.6; p2.gain.value = 4;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4600;
      const e = ctx.createGain(); e.gain.value = 0.0001;
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.6; lg.gain.value = 3; lfo.connect(lg); lg.connect(o1.frequency); lg.connect(o2.frequency);
      o1.connect(mix); o2.connect(g2); g2.connect(mix); mix.connect(hp); hp.connect(p1); p1.connect(p2); p2.connect(lp); lp.connect(e); e.connect(master);
      o1.frequency.value = o2.frequency.value = SA * 2;
      // the ottu: a soft drone on Sa and Pa
      const dr = ctx.createGain(), dl = ctx.createBiquadFilter(); dr.gain.value = 0.0001; dl.type = 'lowpass'; dl.frequency.value = 1100; dl.connect(dr); dr.connect(master);
      [SA, SA * 1.5, SA / 2].forEach((f, i) => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = i * 3; o.connect(dl); o.start(); });
      dr.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 2.5);
      [o1, o2, lfo].forEach(o => o.start());
      return { os: [o1, o2], e };
    }
    function play(t, semi, dur) {
      const v = voice, g = v.e.gain;
      g.cancelScheduledValues(t);
      if (semi === null) { g.setTargetAtTime(0.0001, t, 0.05); return; }
      const f = SA * 2 ** (semi / 12), up = f * 2 ** (0.7 / 12);
      v.os.forEach(o => { o.frequency.cancelScheduledValues(t); o.frequency.setTargetAtTime(f, t, 0.035); });
      g.setTargetAtTime(VOL * 0.5, t, 0.008); g.setTargetAtTime(VOL, t + 0.03, 0.03);
      if (dur > 0.9) for (let k = 0, tt = t + dur * 0.45; tt < t + dur - 0.15; k++, tt += 0.16) v.os.forEach(o => o.frequency.setTargetAtTime(k % 2 ? f : up, tt, 0.03));   // kampita gamaka
    }
    function schedule() {
      while (next < ctx.currentTime + 0.3) {
        const L1 = lineAt(step);
        let acc = 0;
        for (const [semi, len] of L1.mel) { if (acc * 2 === L1.at) play(next, semi, len * 2 * SIX); acc += len; }
        const c = L1.drum[L1.at]; if (stroke[c]) stroke[c](next);
        next += SIX; step++;
      }
    }
    function start() {
      if (S.song) { if (!audio) { audio = new Audio(S.song); audio.loop = true; } playing = true; if (!muted) audio.play().catch(() => {}); ui(); return; }
      if (playing) return;
      playing = true; ui();
      if (muted) return;
      unlock(); if (!ctx) return;
      if (!voice) { voice = makeVoice(); next = ctx.currentTime + 0.12; step = 0; }
      clearInterval(timer); timer = setInterval(schedule, 60); schedule();
    }
    function toggle() {
      if (!playing) { muted = false; start(); }
      else {
        muted = !muted;
        if (S.song) { if (muted) audio.pause(); else audio.play().catch(() => {}); }
        else if (muted) { if (ctx) ctx.suspend(); }
        else { unlock(); if (!voice) { voice = makeVoice(); next = ctx.currentTime + 0.12; step = 0; clearInterval(timer); timer = setInterval(schedule, 60); } else ctx.resume(); }
      }
      try { localStorage.setItem('kolam-muted', muted ? '1' : '0'); } catch (e) { /* private mode */ }
      ui(); toast(T(muted ? 'music_off' : 'music_on'));
    }
    document.addEventListener('visibilitychange', () => {
      if (S.song) { if (audio && playing && !muted) { if (document.hidden) audio.pause(); else audio.play().catch(() => {}); } return; }
      if (!ctx) return;
      if (document.hidden) ctx.suspend(); else if (playing && !muted) ctx.resume();
    });
    btn.addEventListener('click', toggle);
    ui();
    return { unlock, chime, chord, start, state: () => ({ playing, muted, ctx: ctx && ctx.state }) };
  })();
  API.music = Music.state;

  // ---------------- the opening: draw the kolam ----------------
  const op = $('#opening');
  const ksvg = $('.kolam-svg', op);
  // copies of the finished kolam for the hero and the thank-you
  const heroCopy = ksvg.cloneNode(true); $('.k-tip', heroCopy).remove(); $('#heroKolam').appendChild(heroCopy);
  const thanksCopy = ksvg.cloneNode(true); $('.k-tip', thanksCopy).remove(); $('#thanksKolam').appendChild(thanksCopy);
  const line = $('.k-line', ksvg), glow = $('.k-glow', ksvg), tip = $('.k-tip', ksvg);
  const LEN = line.getTotalLength();
  $('#thanksKolam').style.setProperty('--len', LEN.toFixed(2));
  [line, glow].forEach(p => { p.style.strokeDasharray = LEN + ' ' + LEN; p.style.strokeDashoffset = LEN; });
  const dots = $$('.pulli', ksvg).map(el => ({ el, f: +el.dataset.f, lit: false }));
  let prog = 0, target = 0, down = false, started = false, finished = false, fast = false, last = null, lastMove = 0, lastT = 0, lit = 0;
  const viewW = ksvg.viewBox.baseVal.width;
  function draw() {
    const off = LEN * (1 - prog);
    line.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
    const pt = line.getPointAtLength(LEN * prog); tip.setAttribute('cx', pt.x.toFixed(3)); tip.setAttribute('cy', pt.y.toFixed(3));
    for (const d of dots) if (!d.lit && prog >= d.f) { d.lit = true; d.el.classList.add('lit'); Music.chime(lit++); }
  }
  function frame(now) {
    if (finished) return;
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (fast) target += dt / 1.4;                                   // "Open invitation": finish it for the guest
    else if (down) target += dt / 9;                                // holding a finger still keeps drawing slowly
    else if (started && now - lastMove > 900) target += dt / 22;    // a gentle helping hand
    target = Math.min(1, target);
    prog += (target - prog) * Math.min(1, dt * 7);
    if (target >= 1 && 1 - prog < 0.003) prog = 1;
    draw();
    if (prog >= 1) { complete(); return; }
    requestAnimationFrame(frame);
  }
  function begin() {
    if (started) return; started = true;
    op.classList.add('is-drawing'); Music.unlock();
    if (reduce) { complete(); return; }
    requestAnimationFrame(frame);
  }
  function complete() {
    if (finished) return; finished = true; prog = 1; draw();
    op.classList.add('is-done'); Music.chord();
    if (navigator.vibrate && navigator.userActivation && navigator.userActivation.isActive) { try { navigator.vibrate(30); } catch (e) { /* not allowed */ } }
    setTimeout(bloom, reduce ? 150 : 1100);
  }
  function bloom() {
    Music.start();
    op.classList.add('is-bloom'); document.body.classList.add('is-open');
    window.scrollTo(0, 0);
    setTimeout(() => { op.classList.add('is-gone'); document.body.classList.remove('is-opening'); }, reduce ? 200 : 1300);
    setTimeout(() => { op.hidden = true; }, reduce ? 500 : 2400);
  }
  API.opening = () => ({ prog, started, finished });
  op.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    e.preventDefault(); begin(); down = true; last = [e.clientX, e.clientY]; target += 0.035; lastMove = performance.now();
    try { op.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  });
  op.addEventListener('pointermove', e => {
    if (!down || !last) return;
    const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY];
    const unit = ksvg.getBoundingClientRect().width / viewW;
    target += d / (LEN * unit) * 2.6; lastMove = performance.now();
  });
  const up = () => { down = false; last = null; };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => op.addEventListener(t, up));
  $('#opSkip').addEventListener('click', () => { begin(); fast = true; });
  if (reduce) { prog = 1; draw(); dots.forEach(d => d.el.classList.add('lit')); }

  // ---------------- the palm-leaf olai ----------------
  const olai = $('#olai');
  const setW = () => olai.style.setProperty('--w', olai.offsetWidth + 'px');
  setW(); addEventListener('resize', setW);
  $('#olaiKnot').addEventListener('click', () => {
    if (olai.classList.contains('untied')) return;
    olai.classList.add('untied'); Music.unlock(); Music.chime(4);
    setTimeout(() => { olai.classList.add('open'); Music.chime(9); }, reduce ? 0 : 450);
  });

  // ---------------- RSVP: WhatsApp only, then a warm thank-you ----------------
  const form = $('#rsvpForm'), thanks = $('#thanks');
  let count = 2; const off = new Set();
  if (guest) $('#rName').value = guest;
  function renderChips() {
    const box = $('#rEvents'); box.textContent = '';
    evs.filter(e => e.rsvp).forEach(e => {
      const l = document.createElement('label'); l.className = 'pill';
      l.innerHTML = '<input type="checkbox"><span></span>';
      const i = $('input', l); i.value = e.id; i.checked = !off.has(e.id);
      i.addEventListener('change', () => { if (i.checked) off.delete(e.id); else off.add(e.id); });
      $('span', l).textContent = L(e.name); box.appendChild(l);
    });
  }
  $$('.step', form).forEach(b => b.addEventListener('click', () => { count = Math.max(1, Math.min(25, count + +b.dataset.step)); $('#rCount').textContent = count; }));
  const att = () => (form.querySelector('input[name=att]:checked') || {}).value || 'yes';
  form.addEventListener('change', () => { $('.when-yes', form).hidden = att() !== 'yes'; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#rName').value.trim().slice(0, 60);
    $('#rNameErr').hidden = !!name;
    if (!name) { $('#rName').focus(); return; }
    const yes = att() === 'yes', note = $('#rNote').value.trim().slice(0, 300);
    const chosen = evs.filter(x => x.rsvp && !off.has(x.id)).map(x => L(x.name));
    const msg = fill(T(yes ? 'rsvp_yes' : 'rsvp_no'), {
      name, couple: couple(), people: count === 1 ? T('people_one') : fill(T('people_many'), { n: count }),
      events: chosen.length ? chosen.join(', ') : T('rsvp_all'), note: note ? fill(T('rsvp_note'), { note }) : '' });
    const url = 'https://wa.me/' + String(S.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(msg);
    API.lastRsvp = { url, msg };
    window.open(url, '_blank', 'noopener');
    showThanks(yes, name);
  });
  function showThanks(yes, name) {
    form.hidden = true; thanks.hidden = false;
    $('[data-slot="thanksName"]', thanks).textContent = name;
    $('.t-yes', thanks).hidden = !yes; $('.t-no', thanks).hidden = yes;
    thanks.classList.remove('go'); void thanks.offsetWidth; thanks.classList.add('go');
    thanks.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); thanks.focus({ preventScroll: true });
    if (!reduce && yes) for (let i = 0; i < 22; i++) {
      const p = document.createElement('span'); p.className = 'petal';
      p.style.left = Math.random() * 100 + 'vw'; p.style.animationDuration = 3.5 + Math.random() * 3 + 's'; p.style.animationDelay = Math.random() * 1.2 + 's';
      p.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.transform = 'scale(' + (0.6 + Math.random() * 0.7) + ')';
      document.body.appendChild(p); setTimeout(() => p.remove(), 8500);
    }
    if (yes) Music.chord();
  }
  $('#rsvpAgain').addEventListener('click', () => { thanks.hidden = true; form.hidden = false; $('#rName').focus(); });

  // ---------------- share, copy address ----------------
  $('#shareBtn').addEventListener('click', () => {
    const data = { title: fill(T('share_title'), { couple: couple() }), text: fill(T('share_text'), { couple: couple(), date: dateStr(main.t0), city: L(S.city) }), url: shareUrl() };
    if (navigator.share) navigator.share(data).catch(() => {}); else copy(data.url, T('copied'));
  });
  $('#copyAddr').addEventListener('click', () => copy(lang === 'ta' ? S.venue.address_ta : S.venue.address_en, T('addr_copied')));

  // ---------------- start ----------------
  applyLang();
  tick(); setInterval(tick, 1000);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' }) : null;
  $$('.reveal').forEach(el => (io ? io.observe(el) : el.classList.add('in')));
})();
