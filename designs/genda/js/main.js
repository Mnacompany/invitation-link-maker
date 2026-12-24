/* Genda Phool - page script. It holds no couple-specific words: every word guests read lives in index.html
   (page text, data-hi attributes and the settings block <script id="site-data">). */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  document.documentElement.classList.add('js');
  const D = JSON.parse($('#site-data').textContent);
  const Q = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STRANDS = ['assets/art/strand-a.svg', 'assets/art/strand-b.svg', 'assets/art/strand-c.svg'];
  const LS = 'genda-lang';
  const DAY = 864e5, OFF = (D.utc_offset_minutes == null ? 330 : D.utc_offset_minutes) * 60000;

  // ---------- link values: ?to= ?groom= ?bride= ?date= ?lang= ----------
  const clean = v => (v || '').replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  function parseDate(v) {
    if (!v) return null;
    v = v.trim();
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v), y, mo, d;
    if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
    else { m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(v); if (!m) return null; [d, mo, y] = [+m[1], +m[2], +m[3]]; }
    const c = new Date(Date.UTC(y, mo - 1, d));
    return c.getUTCFullYear() === y && c.getUTCMonth() === mo - 1 && c.getUTCDate() === d ? [y, mo, d] : null;
  }
  const link = { to: clean(Q.get('to')), groom: (window.WLN||String)(clean(Q.get('groom'))), bride: (window.WLN||String)(clean(Q.get('bride'))), date: parseDate((window.WLD||String)(Q.get('date') || '')) };
  let lang = (Q.get('lang') || '').toLowerCase();
  if (lang !== 'hi' && lang !== 'en') { try { lang = localStorage.getItem(LS); } catch (e) { lang = ''; } }
  if (lang !== 'hi') lang = 'en';

  // ---------- words ----------
  const pick = o => o == null ? '' : typeof o === 'string' ? o : (o[lang] != null ? o[lang] : (o.en || ''));
  const T = k => pick(D.text[k]);
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const initial = s => (Array.from(String(s).trim())[0] || '').toUpperCase();
  let rsvpName = '';
  const nm = {
    bride: () => link.bride || pick(D.couple.bride), groom: () => link.groom || pick(D.couple.groom),
    bride_full: () => link.bride || pick(D.couple.bride_full), groom_full: () => link.groom || pick(D.couple.groom_full),
    bi: () => initial(link.bride || D.couple.bride.en), gi: () => initial(link.groom || D.couple.groom.en),
    guest: () => link.to, rsvpname: () => rsvpName || T('thanks_name'),
  };
  const NAMES = () => ({ bride: nm.bride(), groom: nm.groom() });
  const latin = k => link[k] || D.couple[k].en;
  const slug = s => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
  const tagWord = s => s.replace(/[^\p{L}\p{N}]+/gu, '').replace(/^./, c => c.toUpperCase());
  const hashtag = () => fill(D.hashtag, { bride: tagWord(latin('bride')), groom: tagWord(latin('groom')) });

  // ---------- dates (all event times are India time; the main day can move with ?date=) ----------
  const dayMs = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
  const main = D.events.find(e => e.id === D.main_event) || D.events[0];
  const shift = link.date ? Math.round((Date.UTC(link.date[0], link.date[1] - 1, link.date[2]) - dayMs(main.date)) / DAY) : 0;
  const at = (date, hm) => { const [h, mi] = hm.split(':').map(Number); return new Date(dayMs(date) + shift * DAY + (h * 60 + mi) * 60000 - OFF); };
  const evStart = e => at(e.date, e.start);
  const evEnd = e => { const s = evStart(e); let en = at(e.date, e.end); if (en <= s) en = new Date(en.getTime() + DAY); return en; };
  const noon = e => at(e.date, '12:00');
  const dfmt = (d, o) => new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-IN', Object.assign({ timeZone: 'UTC' }, o)).format(new Date(d.getTime() + OFF));
  function tfmt(d) {
    const x = new Date(d.getTime() + OFF), h = x.getUTCHours(), mm = String(x.getUTCMinutes()).padStart(2, '0'), h12 = (h % 12) || 12;
    if (lang === 'hi') {
      const p = T('dayparts').split('|');
      return `${h < 4 ? p[0] : h < 12 ? p[1] : h < 16 ? p[2] : h < 20 ? p[3] : p[4]} ${h12}:${mm}`;
    }
    return `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`;
  }
  const zone = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const abroad = !/^Asia\/(Kolkata|Calcutta)$/.test(zone) && new Date().getTimezoneOffset() !== -OFF / 60000;
  const localTime = d => new Intl.DateTimeFormat(lang === 'hi' ? 'hi-IN' : 'en-US', { weekday: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(d);
  function dateText(k) {
    const n = noon(main);
    switch (k) {
      case 'main-long': return dfmt(n, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      case 'main-day': return dfmt(n, { day: '2-digit' });
      case 'main-month': return dfmt(n, { month: 'long' });
      case 'main-year': return dfmt(n, { year: 'numeric' });
      case 'rsvp-by': return dfmt(new Date(n.getTime() - (D.rsvp_days_before || 0) * DAY), { day: 'numeric', month: 'long', year: 'numeric' });
    }
    return '';
  }

  // ---------- calendar links and .ics files (UTC) ----------
  const z = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const mapUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  function shareUrl() { const u = new URL(location.href); u.searchParams.delete('to'); u.hash = ''; return u.toString(); }
  const calTitle = e => fill(T('cal_title'), Object.assign({ event: pick(e.name) }, NAMES()));
  const calLoc = e => pick(e.place) + ', ' + pick(D.city);
  const calDetails = e => fill(T('cal_details'), { about: pick(e.about), dress: pick(e.dress), url: shareUrl() });
  const gcal = e => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(calTitle(e)) +
    '&dates=' + z(evStart(e)) + '/' + z(evEnd(e)) + '&details=' + encodeURIComponent(calDetails(e)) + '&location=' + encodeURIComponent(calLoc(e));
  const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  function fold(line) {
    const enc = new TextEncoder(), out = []; let cur = '', max = 73;
    for (const ch of line) { if (enc.encode(cur + ch).length > max) { out.push(cur); cur = ' '; max = 74; } cur += ch; }
    out.push(cur); return out.join('\r\n');
  }
  function ics(e) {
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Genda Phool//Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + e.id + '-' + z(evStart(e)) + '@genda-phool.invite', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(evStart(e)), 'DTEND:' + z(evEnd(e)),
      'SUMMARY:' + icsEsc(calTitle(e)), 'LOCATION:' + icsEsc(calLoc(e)), 'DESCRIPTION:' + icsEsc(calDetails(e)), 'END:VEVENT', 'END:VCALENDAR']
      .map(fold).join('\r\n') + '\r\n';
  }
  function downloadIcs(e) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics(e)], { type: 'text/calendar;charset=utf-8' }));
    a.download = slug(latin('bride') + '-' + latin('groom') + '-' + e.id) + '.ics';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const calButtons = (e, i) => `<a class="btn" href="${esc(gcal(e))}" target="_blank" rel="noopener">${esc(T('gcal'))}</a>` +
    `<button class="btn" type="button" data-ics="${i}">${esc(T('ics'))} (.ics)</button>`;

  // ---------- rendering ----------
  const lum = h => { const n = parseInt(h.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };
  let evDone = false;
  function renderEvents() {
    $('#events-list').innerHTML = D.events.map((e, i) => {
      const c = e.colours && e.colours.length ? e.colours : ['#FF8A1F'], n = noon(e);
      return `<article class="ev reveal-up${evDone ? ' in' : ''}${lum(c[0]) < .5 ? ' ev--dark' : ''}" style="--c1:${esc(c[0])}">` +
        `<header class="ev__top"><div class="ev__cal"><span class="ev__wd">${esc(dfmt(n, { weekday: 'short' }))}</span><span class="ev__d">${esc(dfmt(n, { day: 'numeric' }))}</span>` +
        `<span class="ev__mo">${esc(dfmt(n, { month: 'short' }))}</span></div><div><h3 class="ev__name">${esc(pick(e.name))}</h3>` +
        `<p class="ev__time">${esc(fill(T('time_range'), { start: tfmt(evStart(e)), end: tfmt(evEnd(e)) }))}</p>` +
        (abroad ? `<p class="ev__abroad">${esc(fill(T('abroad'), { time: localTime(evStart(e)) }))}</p>` : '') + `</div></header>` +
        `<div class="ev__body"><p class="ev__place">${esc(pick(e.place))}</p><p class="ev__about">${esc(pick(e.about))}</p>` +
        `<div class="swatch"><span class="swatch__chips">${c.map(x => `<i style="--c:${esc(x)}"></i>`).join('')}</span>` +
        `<div><b>${esc(T('dress'))}</b><p>${esc(pick(e.dress))}</p></div></div>` +
        `<div class="btn-row"><a class="btn" href="${esc(mapUrl(e.map || D.venue.map))}" target="_blank" rel="noopener">${esc(T('directions'))}</a>${calButtons(e, i)}</div></div></article>`;
    }).join('');
    evDone = true;
    $('#save-date').innerHTML = calButtons(main, D.events.indexOf(main)).replace(/class="btn"/g, 'class="btn btn--mari"');
    const box = $('#r-events'), prev = new Map($$('input', box).map(x => [x.value, x.checked]));
    box.innerHTML = D.events.map(e => `<label class="tag"><input type="checkbox" value="${esc(e.id)}"${prev.has(e.id) && !prev.get(e.id) ? '' : ' checked'}><span>${esc(pick(e.name))}</span></label>`).join('');
  }
  const tokens = s => s.replace(/\{(\w+)\}/g, '<span data-name="$1"></span>');
  function render() {
    for (const el of $$('[data-name]')) { const f = nm[el.dataset.name]; if (f) el.textContent = f(); }
    for (const el of $$('[data-t]')) el.textContent = pick(el.dataset.t.split('.').reduce((o, k) => o && o[k], D));
    for (const el of $$('[data-date]')) el.textContent = dateText(el.dataset.date);
    for (const el of $$('[data-show]')) el.hidden = el.dataset.show === 'guest' ? !link.to : !!link.to;
    $('#hashtag').textContent = hashtag();
    document.title = (link.groom && link.bride) ? fill(T('page_title'), Object.assign({ date: dateText('main-long') }, NAMES())) : 'Wedding Invitation';
    const og = link.groom && link.bride && $('meta[property="og:title"]'); if (og) og.content = fill(T('share_title'), NAMES());
    const desc = fill(T('share_text'), Object.assign({ date: dateText('main-long'), city: pick(D.city) }, NAMES()));
    if (link.groom && link.bride) for (const m of $$('meta[name="description"], meta[property="og:description"]')) m.content = desc;
    $('#venue-map').href = mapUrl(D.venue.map);
    renderEvents(); observe();
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.body.classList.toggle('is-hi', lang === 'hi');
    for (const el of $$('[data-hi]')) { if (el._en === undefined) el._en = el.innerHTML; el.innerHTML = lang === 'hi' ? tokens(el.dataset.hi) : el._en; }
    for (const el of $$('[data-hi-label]')) { if (el._l === undefined) el._l = el.getAttribute('aria-label') || ''; el.setAttribute('aria-label', lang === 'hi' ? el.dataset.hiLabel : el._l); }
    for (const el of $$('[data-hi-placeholder]')) { if (el._p === undefined) el._p = el.placeholder; el.placeholder = lang === 'hi' ? el.dataset.hiPlaceholder : el._p; }
    render();
  }

  // ---------- scroll reveal ----------
  const io = 'IntersectionObserver' in window && !reduced ? new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
  }), { rootMargin: '0px 0px -6% 0px' }) : null;
  function observe() { $$('.reveal-up:not(.in)').forEach(el => (io ? io.observe(el) : el.classList.add('in'))); }

  // ---------- sound: everything is made in the browser (Web Audio); starts only after the guest's first tap ----------
  const audio = (() => {
    let ctx = null, master, music, sfx, drums, noise, on = true, started = false, songEl = null, V = null, step = 0, next = 0;
    function init() {
      if (ctx) { if (ctx.state === 'suspended' && on && !document.hidden) ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ctx = new AC(); } catch (e) { ctx = null; return; }
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ctx.destination);
      master = ctx.createGain(); master.gain.value = .9; master.connect(comp);
      music = ctx.createGain(); music.gain.value = 0; music.connect(master);
      sfx = ctx.createGain(); sfx.gain.value = .8; sfx.connect(master);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    }
    const env = (g, t, peak, a, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(peak, .0002), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
    function tone(type, f, t, d, out, peak, a = .004) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
      env(g, t, peak, a, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + a + d + .05); return o;
    }
    function hiss(t, d, out, peak, type, f, q = 1) {
      const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, peak, .002, d);
      s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .05);
    }
    // brass bell: a few out-of-tune partials that ring out
    function bell(t, f, v, out = sfx) {
      [[1, 1, 2.2], [2.01, .5, 1.5], [2.76, .34, 1], [5.4, .16, .5], [8.93, .07, .25]].forEach(([r, a, d]) => f * r < ctx.sampleRate / 2.4 && tone('sine', f * r, t, d, out, v * a, .003));
      hiss(t, .03, out, v * .25, 'highpass', 6000);
    }
    function boom(t, v, out, f0 = 150, f1 = 58, d = .42) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + .16);
      env(g, t, v, .004, d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .1);
      hiss(t, .05, out, v * .35, 'lowpass', 900);
    }
    const tak = (t, v, out) => { tone('triangle', 520, t, .1, out, v * .5, .002); hiss(t, .07, out, v * .45, 'bandpass', 3200, 1.4); };
    const manjeera = (t, v, out) => { [2210, 3320, 4870].forEach(f => tone('sine', f, t, .35, out, v * .05, .002)); hiss(t, .12, out, v * .12, 'highpass', 8000); };

    // melody: an original shehnai tune (swaras S R G M P D N, komal ni = n; ',' lower octave, "'" upper), over a dholak groove
    const SA = 293.66, SW = { S: 0, r: 1, R: 2, g: 3, G: 4, M: 5, m: 6, P: 7, d: 8, D: 9, n: 10, N: 11 };
    const PH = {
      A: "P,:.5 S:.5 R:.5 G:.5 M:1 G:.5 R:.5 G:2 R:.5 G:.5 M:.5 P:.5 D:1 P:.5 M:.5 G:1 R:.5 G:.5 R:1.5 S:.5 S:1.5 -:.5",
      B: "G:.5 M:.5 P:1 P:.5 D:.5 N:.5 S':.5 S':2 N:.5 S':.5 R':.5 S':.5 N:.5 D:.5 P:1 D:.5 P:.5 M:.5 G:.5 M:1 G:.5 R:.5 G:1.5 -:.5",
      C: "P:.5 n:.5 D:.5 P:.5 M:.5 P:.5 n:.5 D:.5 P:1.5 M:.5 G:1 R:.5 G:.5 S:.5 G:.5 M:.5 P:.5 n:.5 D:.5 P:.5 M:.5 G:1 R:.5 S:.5 S:1.5 -:.5",
      D: "S':.5 N:.5 D:.5 P:.5 D:.5 N:.5 S':1 R':.5 S':.5 N:.5 D:.5 P:2 M:.5 P:.5 D:.5 P:.5 M:.5 G:.5 R:.5 G:.5 S:3 -:1",
      I: "-:4",
    };
    const SONG = 'I A B A C B D'.split(' ');
    const freq = tok => { let o = 0, t = tok; while (/[,']$/.test(t)) { o += t.endsWith("'") ? 1 : -1; t = t.slice(0, -1); } return SA * Math.pow(2, (SW[t] + 12 * o) / 12); };
    const toks = SONG.flatMap(p => PH[p].split(' ')).map(x => { const [s, d] = x.split(':'); return { s, steps: Math.round(parseFloat(d) * 4) }; });
    const MEL = {}; let L = 0;
    toks.forEach((x, i) => {
      if (x.s !== '-') MEL[L] = { f: freq(x.s), steps: x.steps, pr: i === 0 || toks[i - 1].s === '-', nr: i === toks.length - 1 || toks[i + 1].s === '-' };
      L += x.steps;
    });
    const BPM = 100, STEP = 60 / BPM / 4;
    const BASS = { 0: 1, 2: .55, 7: .35, 10: .3, 12: .9 }, TAK = { 0: .4, 4: .9, 6: .35, 8: .7, 10: .35, 12: .4, 14: .85, 15: .3 }, MAN = { 0: .5, 4: .3, 8: .5, 12: .3 };
    function voice() {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g2 = ctx.createGain(), bp = ctx.createBiquadFilter(), pk = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), vca = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o1.type = 'sawtooth'; o2.type = 'square'; o2.detune.value = 7; g2.gain.value = .35;
      bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = .8; pk.type = 'peaking'; pk.frequency.value = 2800; pk.gain.value = 5; pk.Q.value = 1.5;
      lp.type = 'lowpass'; lp.frequency.value = 4200; vca.gain.value = 0; lfo.frequency.value = 5.6; lg.gain.value = 0;
      lfo.connect(lg); lg.connect(o1.detune); lg.connect(o2.detune);
      o1.connect(bp); o2.connect(g2); g2.connect(bp); bp.connect(pk); pk.connect(lp); lp.connect(vca); vca.connect(music);
      [o1, o2, lfo].forEach(o => o.start());
      return { o: [o1, o2], vca, lg };
    }
    function note(t, f, dur, pr, nr) {
      const P = .3, kan = !pr && dur >= .3 && Math.random() < .45;
      for (const o of V.o) {
        if (pr) o.frequency.setValueAtTime(f, t);
        else if (kan) { o.frequency.setValueAtTime(f * 1.1225, t); o.frequency.setTargetAtTime(f, t + .045, .012); }
        else o.frequency.setTargetAtTime(f, t, .018);
      }
      V.vca.gain.setTargetAtTime(pr ? P : P * .7, t, .012); V.vca.gain.setTargetAtTime(P, t + .04, .03);
      if (nr) V.vca.gain.setTargetAtTime(0, t + dur - .07, .035);
      V.lg.gain.setTargetAtTime(0, t, .03); if (dur > .45) V.lg.gain.setTargetAtTime(16, t + .22, .12);
    }
    function drone() {
      const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 650; g.gain.value = .05; lp.connect(g); g.connect(music);
      [SA / 2, SA * .75, SA].forEach((f, i) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = (i - 1) * 4; og.gain.value = i === 2 ? .4 : 1; o.connect(og); og.connect(lp); o.start(); });
    }
    function sched() {
      while (next < ctx.currentTime + .3) {
        const i = step % L, b = i % 16, t = next + (b % 2 ? STEP * .18 : 0);
        if (BASS[b]) boom(t, BASS[b] * .5, drums);
        if (TAK[b]) tak(t, TAK[b] * .45, drums);
        if (MAN[b]) manjeera(t, MAN[b], drums);
        const m = MEL[i]; if (m) note(next, m.f, m.steps * STEP, m.pr, m.nr);
        next += STEP; step++;
      }
    }
    function setBtn() { const b = $('#music-btn'); if (b) b.setAttribute('aria-pressed', on && started ? 'true' : 'false'); }
    function startMusic() {
      if (!ctx || started) return; started = true;
      if (D.song) { songEl = new Audio(D.song); songEl.loop = true; songEl.volume = .7; if (on) songEl.play().catch(() => {}); setBtn(); return; }
      drums = ctx.createGain(); drums.gain.value = .9; drums.connect(music);
      V = voice(); drone();
      music.gain.setValueAtTime(0, ctx.currentTime); music.gain.linearRampToValueAtTime(.55, ctx.currentTime + 2.5);
      next = ctx.currentTime + .1; setInterval(sched, 60); sched(); setBtn();
    }
    function toggle() {
      init(); if (!ctx && !D.song) return;
      on = !on;
      if (!started) startMusic();
      if (songEl) { if (on) songEl.play().catch(() => {}); else songEl.pause(); }
      if (ctx) { master.gain.setTargetAtTime(on ? .9 : 0, ctx.currentTime, .08); if (on && ctx.state === 'suspended') ctx.resume(); }
      setBtn();
    }
    document.addEventListener('visibilitychange', () => {
      if (ctx) { if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); }
      if (songEl) { if (document.hidden) songEl.pause(); else if (on) songEl.play().catch(() => {}); }
    });
    const now = () => ctx.currentTime + .02;
    return {
      init, startMusic, toggle,
      chime() { if (!ctx) return; const t = now(); bell(t, 784, .22); [1568, 2349, 1976, 2637, 3136].forEach((f, i) => bell(t + .1 + i * .11 + Math.random() * .04, f, .12)); },
      jingle() { if (!ctx) return; const t = now(); [2637, 3136, 3520].forEach((f, i) => bell(t + i * .05, f, .06)); },
      dhol() { if (!ctx) return; const t = now(); boom(t, .95, sfx, 125, 45, .8); hiss(t, .12, sfx, .4, 'lowpass', 500); tak(t + .09, .7, sfx); boom(t + .18, .5, sfx, 140, 60, .4); },
      state: () => ({ ctx: !!ctx, state: ctx && ctx.state, started, on, loopSteps: L }),
    };
  })();

  // ---------- falling marigold petals ----------
  const PC = ['#FF8A1F', '#FFC21A', '#E8590C', '#E0115F', '#FFB347', '#2BB24C'];
  function petal(cls, vars) {
    const p = document.createElement('i'); p.className = 'petal ' + cls;
    for (const k in vars) p.style.setProperty(k, vars[k]);
    p.addEventListener('animationend', () => p.remove());
    $('#petals').append(p);
  }
  function rain(n) {
    if (reduced) return;
    const w = innerWidth;
    for (let i = 0; i < n; i++) petal('petal--fall', { '--x0': (Math.random() * w).toFixed(0) + 'px', '--dx': ((Math.random() - .5) * 160).toFixed(0) + 'px',
      '--r': (Math.random() * 720 - 360).toFixed(0) + 'deg', '--t': (3 + Math.random() * 3).toFixed(2) + 's', '--dl': (Math.random() * 1.4).toFixed(2) + 's',
      '--s': (9 + Math.random() * 8).toFixed(1) + 'px', '--pc': PC[i % 5] });
  }
  function burst(x, y, n) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 110;
      petal('petal--burst', { '--x0': x.toFixed(0) + 'px', '--y0': y.toFixed(0) + 'px', '--dx': (Math.cos(a) * r).toFixed(0) + 'px', '--dy': (Math.sin(a) * r - 40).toFixed(0) + 'px',
        '--r': (Math.random() * 540 - 270).toFixed(0) + 'deg', '--t': (1 + Math.random() * .6).toFixed(2) + 's', '--s': (8 + Math.random() * 7).toFixed(1) + 'px', '--pc': PC[i % 6] });
    }
  }

  // ---------- 1. the curtain: pull the string (or tap, or the button) ----------
  const curtain = $('#curtain');
  let opened = false, pull = 0, startY = null, moved = false, raf = 0;
  (function buildStrands() {
    const box = $('#strands'), w = innerWidth, gap = w < 600 ? 22 : 26, n = Math.ceil(w / gap) + 2, frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const im = document.createElement('img'), x = i * gap - gap / 2 - 4;
      im.src = STRANDS[(i * 2 + (i >> 2)) % 3]; im.alt = ''; im.className = 'strand'; im.draggable = false;
      im.style.left = x + 'px'; im.style.top = (-Math.random() * 14).toFixed(1) + '%';
      im.style.setProperty('--sw', (4 + Math.random() * 3).toFixed(2) + 's'); im.style.setProperty('--sd', (-Math.random() * 5).toFixed(2) + 's');
      im._x = x + 15; frag.append(im);
    }
    box.append(frag);
  })();
  const setPull = v => { pull = v; curtain.style.setProperty('--pull', v.toFixed(1)); };
  function springBack() {
    audio.jingle(); cancelAnimationFrame(raf);
    let x = pull, v = 0;
    const tick = () => { v = (v - x * .16) * .8; x += v; setPull(x); if (Math.abs(x) > .3 || Math.abs(v) > .3) raf = requestAnimationFrame(tick); else setPull(0); };
    raf = requestAnimationFrame(tick);
  }
  function openCurtain() {
    if (opened) return; opened = true; audio.init(); cancelAnimationFrame(raf);
    const from = pull, t0 = performance.now();
    const tug = now => { const k = Math.min(1, (now - t0) / 170); setPull(from + (130 - from) * k); if (k < 1) raf = requestAnimationFrame(tug); else part(); };
    if (reduced) part(); else raf = requestAnimationFrame(tug);
  }
  function part() {
    curtain.classList.add('is-opening'); document.body.classList.add('is-open');
    audio.chime(); setTimeout(() => audio.startMusic(), 700);
    rain(46);
    const w = innerWidth, cx = w / 2;
    if (!reduced && curtain.animate) {
      for (const s of $$('.strand', curtain)) {
        const side = s._x < cx ? -1 : 1, edge = side < 0 ? s._x : w - s._x, tx = side * (edge + 40 + Math.random() * 30), dist = Math.abs(s._x - cx) / cx;
        s.style.animation = 'none';
        s.animate([{ transform: 'translateX(0) rotate(0deg)' }, { transform: `translateX(${tx * .72}px) rotate(${side * 9}deg)`, offset: .45 },
          { transform: `translateX(${tx * 1.03}px) rotate(${-side * 3.5}deg)`, offset: .78 }, { transform: `translateX(${tx}px) rotate(0deg)` }],
          { duration: 1350 + Math.random() * 250, delay: dist * 260, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' });
      }
    }
    setTimeout(() => curtain.classList.add('is-gone'), reduced ? 50 : 1750);
    setTimeout(() => {
      curtain.hidden = true; document.body.classList.remove('is-locked');
      $$('.strand', curtain).forEach(s => s.remove());
    }, reduced ? 400 : 2300);
  }
  curtain.addEventListener('pointerdown', e => {
    if (opened || e.target.closest('button')) return;
    startY = e.clientY; moved = false; curtain.classList.add('is-drag'); cancelAnimationFrame(raf);
    try { curtain.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
    audio.init();
  });
  curtain.addEventListener('pointermove', e => {
    if (startY === null) return;
    const dy = e.clientY - startY; if (Math.abs(dy) > 8) moved = true;
    const d = Math.max(0, dy); setPull(d < 150 ? d : 150 + (d - 150) * .3);
  });
  curtain.addEventListener('pointerup', () => {
    if (startY === null) return; startY = null; curtain.classList.remove('is-drag');
    if (!moved || pull > 60) openCurtain(); else springBack();
  });
  curtain.addEventListener('pointercancel', () => { if (startY === null) return; startY = null; curtain.classList.remove('is-drag'); springBack(); });
  $('#open-btn').addEventListener('click', () => { audio.init(); openCurtain(); });
  document.addEventListener('keydown', e => {
    if (!opened && ['Enter', ' ', 'ArrowDown'].includes(e.key) && !(document.activeElement && document.activeElement.closest('button'))) { e.preventDefault(); openCurtain(); }
    if (e.key === 'Escape' && !$('#thanks').hidden) closeThanks();
  });

  // ---------- 4. date reveal: beat the dhol ----------
  const slots = $$('.slot');
  let beats = 0;
  $('#dhol').addEventListener('click', () => {
    audio.init(); audio.dhol();
    const d = $('#dhol'); d.classList.remove('is-hit'); void d.offsetWidth; d.classList.add('is-hit');
    if (beats < slots.length) {
      const s = slots[beats], r = s.getBoundingClientRect();
      s.classList.add('is-open'); burst(r.left + r.width / 2, r.top + r.height / 2, 20);
      $$('#beats i')[beats].classList.add('on'); beats++;
      if (beats === slots.length) { d.classList.add('is-done'); $('#date').classList.add('is-done'); setTimeout(() => { audio.chime(); rain(30); }, 380); }
    } else { const r = d.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 3, 12); }
  });

  // ---------- countdown: a hanging tear-off calendar ----------
  const target = evStart(main).getTime(), cd = ['#cd-d', '#cd-h', '#cd-m', '#cd-s'].map(s => $(s));
  function flip(el, v) {
    if (el.textContent === v) return;
    if (!reduced && opened && el.textContent) {
      const p = document.createElement('span'); p.className = 'leaf__page'; p.textContent = el.textContent; p.setAttribute('aria-hidden', 'true');
      p.style.color = getComputedStyle(el).color; p.addEventListener('animationend', () => p.remove()); el.parentNode.append(p);
    }
    el.textContent = v;
  }
  function countdown() {
    let ms = target - Date.now();
    if (ms <= 0) { $('#count-done').hidden = false; $('.count__cards').hidden = true; return; }
    const d = Math.floor(ms / DAY); ms -= d * DAY;
    const h = Math.floor(ms / 36e5); ms -= h * 36e5;
    const m = Math.floor(ms / 6e4), s = Math.floor((ms - m * 6e4) / 1000);
    [String(d), h, m, s].forEach((v, i) => flip(cd[i], i ? String(v).padStart(2, '0') : v));
  }

  // ---------- toast, copy, share ----------
  let toastT = 0;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2800); }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; } ta.remove(); return ok;
    }
  }
  $('#share-btn').addEventListener('click', async () => {
    const url = shareUrl(), data = { title: fill(T('share_title'), NAMES()), text: fill(T('share_text'), Object.assign({ date: dateText('main-long'), city: pick(D.city) }, NAMES())), url };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    await copy(data.text + ' ' + url); toast(T('copied'));
  });
  $('#venue-copy').addEventListener('click', async () => { await copy(pick(D.venue.name) + ', ' + pick(D.venue.address)); toast(T('address_copied')); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-ics]'); if (b) downloadIcs(D.events[+b.dataset.ics]); });

  // ---------- RSVP: builds a WhatsApp message; nothing is stored or sent anywhere else ----------
  const form = $('#rsvp-form'), nameIn = $('#r-name');
  let count = 2;
  const setCount = n => { count = Math.max(1, Math.min(30, n)); $('#r-count').textContent = count; };
  $('#r-minus').addEventListener('click', () => setCount(count - 1));
  $('#r-plus').addEventListener('click', () => setCount(count + 1));
  if (link.to) nameIn.value = link.to;
  form.addEventListener('change', () => form.classList.toggle('is-no', form.elements.answer.value === 'no'));
  function waText() {
    const yes = form.elements.answer.value !== 'no', name = clean(nameIn.value), msg = $('#r-msg').value.trim();
    const evs = yes ? $$('#r-events input:checked').map(x => pick((D.events.find(e => e.id === x.value) || {}).name)).join(', ') : '';
    return fill(T('wa_message'), Object.assign({ name, answer: T(yes ? 'answer_yes' : 'answer_no'), count: yes ? count : 0, events: evs || T('none'), message: msg || T('none') }, NAMES()));
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = clean(nameIn.value);
    if (!name) { toast(T('name_needed')); nameIn.focus(); return; }
    window.open('https://wa.me/' + String(D.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(waText()), '_blank', 'noopener');
    rsvpName = name; $$('[data-name="rsvpname"]').forEach(el => { el.textContent = name; });
    const th = $('#thanks'); th.classList.toggle('is-no', form.elements.answer.value === 'no'); th.hidden = false;
    $('#thanks-close').focus(); audio.init(); audio.chime(); rain(54);
  });
  function closeThanks() { $('#thanks').hidden = true; $('#rsvp-title').scrollIntoView({ block: 'start' }); }
  $('#thanks-close').addEventListener('click', closeThanks);

  // ---------- language + music buttons ----------
  $('#lang-btn').addEventListener('click', () => { lang = lang === 'hi' ? 'en' : 'hi'; try { localStorage.setItem(LS, lang); } catch (e) { /* private mode */ } applyLang(); });
  $('#music-btn').addEventListener('click', () => audio.toggle());

  // ---------- start ----------
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  applyLang();
  countdown(); setInterval(countdown, 1000);
  window.GENDA = { link, shift, lang: () => lang, abroad, ics: i => ics(D.events[i]), gcal: i => gcal(D.events[i]), waText, audio: audio.state, hashtag, shareUrl };
})();
