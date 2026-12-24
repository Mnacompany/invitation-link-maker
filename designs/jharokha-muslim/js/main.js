/* Jharokha — page script (original). It holds no couple-specific words: every guest-facing word comes from
   index.html (the <span lang="en"> / <span lang="ur"> pairs and the settings block #site-data). */
(() => {
  'use strict';
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const S = JSON.parse($('#site-data').textContent);
  const W = S.words || {};
  const Q = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  const clean = v => (v || '').replace(/[<>{}]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- link values ----------
  const guest = clean(Q.get('to'));
  const link = { bride: (window.WLN||String)(clean(Q.get('bride'))), groom: (window.WLN||String)(clean(Q.get('groom'))) };
  let lang = (Q.get('lang') || store.get('jharokha-lang') || 'en').toLowerCase() === 'ur' ? 'ur' : 'en';
  if (Q.get('lang')) store.set('jharokha-lang', lang);

  // ---------- words ----------
  const pick = (o, l = lang) => (o == null ? '' : typeof o === 'string' ? o : (o[l] != null ? o[l] : (o.en || '')));
  const fill = (s, v) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const t = (k, v = {}, l = lang) => fill(pick(W[k], l), v);
  const digits = (s, l = lang) => (l === 'ur' && S.digits && S.digits.ur ? String(s).replace(/[0-9]/g, d => S.digits.ur[d]) : String(s));
  const nm = (who, l = lang) => link[who] || pick(S.couple[who], l);
  const full = (who, l = lang) => link[who] || (pick(S.couple[who], l) + ' ' + pick(S.couple[who + '_surname'], l)).trim();
  const first = s => Array.from(String(s).trim())[0] || '';

  // ---------- dates: settings hold India time (IST, UTC+5:30); the link's date moves every event together ----------
  const IST = 330 * 60000, DAY = 864e5;
  const parseLocal = s => { const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(s); return Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) - IST; };
  const mainSrc = S.events.find(e => e.id === S.main_event) || S.events[0];
  let shift = 0;
  (() => {
    const v = (window.WLD||String)(Q.get('date') || '').trim();
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v), y, mo, d;
    if (m) [y, mo, d] = [+m[1], +m[2], +m[3]];
    else if ((m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/.exec(v))) [y, mo, d] = [+m[3], +m[2], +m[1]];
    if (!y) return;
    const target = Date.UTC(y, mo - 1, d), chk = new Date(target);
    if (chk.getUTCMonth() !== mo - 1 || chk.getUTCDate() !== d) return;
    const x = new Date(parseLocal(mainSrc.start) + IST);
    shift = target - Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate());
  })();
  const events = S.events.map(e => Object.assign({}, e, { s: parseLocal(e.start) + shift, e: parseLocal(e.end) + shift }));
  const main = events.find(e => e.id === mainSrc.id);
  const ist = ms => new Date(ms + IST); // read with getUTC*()
  const fmtDate = (ms, l = lang, withDay = true) => {
    const x = ist(ms), sep = l === 'ur' ? '، ' : ', ';
    const core = digits(x.getUTCDate(), l) + ' ' + pick(S.months, l)[x.getUTCMonth()] + ' ' + digits(x.getUTCFullYear(), l);
    return withDay ? pick(S.weekdays, l)[x.getUTCDay()] + sep + core : core;
  };
  const fmtTime = (ms, l = lang) => {
    const x = ist(ms), h = x.getUTCHours(), mm = String(x.getUTCMinutes()).padStart(2, '0');
    const hm = digits(((h + 11) % 12 + 1) + ':' + mm, l), ap = t(h < 12 ? 'am' : 'pm', {}, l);
    return hm + ' ' + ap;
  };
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const abroad = tz ? !/^Asia\/(Kolkata|Calcutta)$/.test(tz) : new Date().getTimezoneOffset() !== -330;
  const localTime = ms => {
    try {
      return new Date(ms).toLocaleString(lang === 'ur' ? 'ur' : 'en-GB',
        { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZoneName: 'short' });
    } catch (e) { return new Date(ms).toString(); }
  };

  // ---------- calendar: Google link + .ics file, both in UTC ----------
  const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const shareUrl = () => { const u = new URL(location.href); u.searchParams.delete('to'); u.hash = ''; return u.toString(); };
  const calVars = (ev, l = lang) => ({ event: pick(ev.name, l), bride: nm('bride', l), groom: nm('groom', l), url: shareUrl() });
  const enc = encodeURIComponent;
  const gcal = ev => 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + enc(t('cal_title', calVars(ev))) +
    '&dates=' + stamp(ev.s) + '/' + stamp(ev.e) + '&details=' + enc(t('cal_details', calVars(ev))) + '&location=' + enc(pick(ev.venue));
  const mapUrl = q => 'https://www.google.com/maps/search/?api=1&query=' + enc(q);
  function icsText(ev) {
    const x = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    const fold = line => { const out = []; let rest = line; while (rest.length > 60) { out.push(rest.slice(0, 60)); rest = ' ' + rest.slice(60); } out.push(rest); return out.join('\r\n'); };
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jharokha//Invitation//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
      'UID:' + ev.id + '-' + stamp(ev.s) + '@jharokha', 'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(ev.s), 'DTEND:' + stamp(ev.e),
      'SUMMARY:' + x(t('cal_title', calVars(ev))), 'LOCATION:' + x(pick(ev.venue)), 'DESCRIPTION:' + x(t('cal_details', calVars(ev))),
      'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  }
  function downloadIcs(ev) {
    const blob = new Blob([icsText(ev)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = ev.id + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // ---------- render ----------
  function bind() {
    const b = nm('bride'), g = nm('groom');
    const v = {
      bride: b, groom: g, and: t('and'), brideFull: full('bride'), groomFull: full('groom'),
      mono: first(b) + ' ✦ ' + first(g),
      dateCity: t('date_city', { date: fmtDate(main.s), city: pick(S.city) }),
      mainWhen: t('when', { date: fmtDate(main.s), time: fmtTime(main.s) }),
      mainVenue: pick(main.venue),
    };
    $$('[data-bind]').forEach(el => { const k = el.dataset.bind; if (k in v) { el.textContent = v[k]; el.dir = 'auto'; } });
    $('#plaqueBig').textContent = guest || t('plaque_big');
    $('#plaqueSmall').textContent = guest ? t('plaque_small_to') : t('plaque_small');
    $('#plaqueBig').dir = 'auto';
    const heroTo = $('#heroTo');
    heroTo.hidden = !guest;
    if (guest) heroTo.textContent = t('hero_to', { name: guest });
    document.title = (link.bride && link.groom) ? t('title', { bride: b, groom: g, date: fmtDate(main.s, lang, false) }) : 'Nikah Invitation';
    $('#hashtag').textContent = fill(S.hashtag || '', { bride: nm('bride', 'en').replace(/\s+/g, ''), groom: nm('groom', 'en').replace(/\s+/g, '') });
    $('#venueName').textContent = pick(S.venue.name);
    $('#venueAddr').textContent = pick(S.venue.address);
    $('#venueMap').href = mapUrl(S.venue.map);
    $$('[data-ph-en]').forEach(el => { el.placeholder = lang === 'ur' ? el.dataset.phUr : el.dataset.phEn; });
  }
  function renderEvents() {
    $('#evGrid').innerHTML = events.map(ev => `
      <article class="ev">
        <img class="ev-cap" src="assets/art/arch-cap.svg" alt="">
        <img class="ev-icon" src="assets/art/icon-${esc(ev.icon)}.svg" alt="">
        <div class="ev-body">
          <h3 class="ev-name">${esc(pick(ev.name))}</h3>
          <p class="ev-date">${esc(fmtDate(ev.s))}</p>
          <p class="ev-time">${esc(t('time_ist', { time: fmtTime(ev.s) }))}</p>
          ${abroad ? `<p class="ev-abroad">${esc(t('abroad', { time: localTime(ev.s) }))}</p>` : ''}
          <p class="ev-venue">${esc(pick(ev.venue))}</p>
          <p class="ev-about">${esc(pick(ev.about))}</p>
          <p class="ev-dress"><b>${esc(t('dress'))}</b>${(ev.colors || []).map(c => `<i class="dot" style="background:${esc(c)}"></i>`).join('')}<span>${esc(pick(ev.dress))}</span></p>
          <div class="btns">
            <a class="btn btn-primary" href="${esc(mapUrl(ev.map || pick(ev.venue, 'en')))}" target="_blank" rel="noopener">${esc(t('directions'))}</a>
            <a class="btn btn-ghost" href="${esc(gcal(ev))}" target="_blank" rel="noopener">${esc(t('gcal'))}</a>
            <button class="btn btn-ghost" type="button" data-ics="${esc(ev.id)}">${esc(t('ics'))}</button>
          </div>
        </div>
      </article>`).join('');
  }
  function renderChecks() {
    const box = $('#rEvents'), was = {};
    $$('input', box).forEach(i => { was[i.value] = i.checked; });
    box.innerHTML = events.map(ev => `<label><input type="checkbox" value="${esc(ev.id)}"${was[ev.id] === false ? '' : ' checked'}><span>${esc(pick(ev.name))}</span></label>`).join('');
  }
  function renderContacts() {
    $('#contacts').innerHTML = (S.contacts || []).map(c => `<li><span class="who">${esc(pick(c.name))}<small>${esc(pick(c.role))} · <span dir="ltr">${esc(c.phone)}</span></small></span>` +
      `<a class="btn btn-gold" href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(t('call'))}</a></li>`).join('');
  }

  // ---------- language ----------
  function setLang(l, save) {
    lang = l === 'ur' ? 'ur' : 'en';
    doc.lang = lang; doc.dataset.lang = lang; doc.dir = lang === 'ur' ? 'rtl' : 'ltr';
    if (save) store.set('jharokha-lang', lang);
    bind(); renderEvents(); renderChecks(); renderContacts(); moonText(); tick(); sound.label();
    if (!$('#thanks').hidden) thanksText();
    if (moonDone) moonAfter();
  }
  $('#langBtn').addEventListener('click', () => setLang(lang === 'ur' ? 'en' : 'ur', true));

  // ---------- sound: generated fountain + night breeze + oud-like plucks (Web Audio), only after the first tap ----------
  const sound = (() => {
    const cfg = S.sound || {};
    let ctx = null, master = null, wet = null, started = false, muted = false, song = null, timer = 0;
    const cache = {};
    const btn = $('#soundBtn');
    const F = { D2: 73.42, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196, A3: 220, Bb3: 233.08, C4: 261.63, Cs4: 277.18, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392, A4: 440, D5: 587.33 };
    // original phrases (note, beats; "t" = tremolo, as an oud player's risha)
    const PHRASES = [
      [['A3', 1], ['Bb3', .5], ['A3', .5], ['G3', 1], ['F3', .5], ['E3', .5], ['D3', 2]],
      [['D4', 1, 't'], ['C4', .5], ['Bb3', .5], ['A3', 1.5], ['G3', .5], ['A3', 2]],
      [['F3', .5], ['G3', .5], ['A3', 1], ['D4', 1.5], ['Cs4', .5], ['D4', 2.5, 't']],
      [['E4', .5], ['D4', .5], ['Cs4', .5], ['Bb3', .5], ['A3', 1], ['G3', .5], ['F3', .5], ['E3', 1], ['D3', 2]],
      [['A3', .5], ['D4', .5], ['F4', 1], ['E4', .5], ['D4', .5], ['Cs4', 1], ['D4', .5], ['A3', 2]],
      [['G3', 1], ['A3', .5], ['Bb3', .5], ['A3', 1, 't'], ['F3', .5], ['G3', .5], ['E3', 1], ['D3', 2.5]],
    ];
    function noiseBuffer(sec) {
      const b = ctx.createBuffer(2, ctx.sampleRate * sec, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      return b;
    }
    function pluckBuffer(freq) { // Karplus-Strong string, computed once per note
      if (cache[freq]) return cache[freq];
      const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / freq)), len = Math.floor(sr * 2.6);
      const buf = ctx.createBuffer(1, len, sr), out = buf.getChannelData(0), ring = new Float32Array(N);
      let prev = 0;
      for (let i = 0; i < N; i++) { prev = prev * .55 + (Math.random() * 2 - 1) * .45; ring[i] = prev; }
      let idx = 0;
      for (let i = 0; i < len; i++) {
        const cur = ring[idx], nxt = ring[(idx + 1) % N];
        ring[idx] = .4975 * (cur + nxt);
        out[i] = cur * Math.min(1, (len - i) / (sr * .3));
        idx = (idx + 1) % N;
      }
      return (cache[freq] = buf);
    }
    let body = null;
    function pluck(note, when, vel = .5) {
      if (!ctx || cfg.melody === false) return;
      for (const det of [0, 3]) {
        const src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = pluckBuffer(F[note]); src.detune.value = det;
        g.gain.value = vel * (det ? .45 : .7);
        src.connect(g); g.connect(body);
        src.start(when + (det ? .009 : 0));
      }
    }
    function phrase() {
      if (!ctx) return;
      const p = PHRASES[Math.floor(Math.random() * PHRASES.length)], beat = .46;
      let at = ctx.currentTime + .2;
      if (Math.random() < .5) pluck('D2', at, .35);
      for (const [n, b, tr] of p) {
        if (tr) for (let i = 0; i < 4; i++) pluck(n, at + i * .085, .38 - i * .05);
        else pluck(n, at, .42 + Math.random() * .12);
        at += b * beat;
      }
      timer = setTimeout(phrase, (at - ctx.currentTime + 3 + Math.random() * 4) * 1000);
    }
    function droplets() {
      if (!ctx) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 4; i++) {
        const when = now + Math.random() * .5, o = ctx.createOscillator(), g = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        const f0 = 1300 + Math.random() * 2400;
        o.frequency.setValueAtTime(f0, when); o.frequency.exponentialRampToValueAtTime(f0 * 1.7, when + .05);
        g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(.007 + Math.random() * .008, when + .006); g.gain.exponentialRampToValueAtTime(.0001, when + .07);
        o.connect(g);
        if (pan) { pan.pan.value = Math.random() * 1.4 - .7; g.connect(pan); pan.connect(master); pan.connect(wet); } else { g.connect(master); }
        o.start(when); o.stop(when + .09);
      }
      setTimeout(droplets, 500);
    }
    function start() {
      if (started) return;
      started = true;
      btn.hidden = false;
      if (cfg.song) { song = new Audio(cfg.song); song.loop = true; song.volume = .7; song.play().catch(() => {}); label(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { btn.hidden = true; return; }
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      master.gain.setTargetAtTime(1, ctx.currentTime, 1.4);
      // a courtyard echo
      const ir = ctx.createBuffer(2, ctx.sampleRate * 2.6, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
      const verb = ctx.createConvolver(); verb.buffer = ir;
      wet = ctx.createGain(); wet.gain.value = .32; wet.connect(verb); verb.connect(master);
      // oud body: warm low-pass + a hollow resonance
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 210; pk.Q.value = 1.1; pk.gain.value = 5;
      body = ctx.createGain(); body.gain.value = .55; body.connect(lp); lp.connect(pk); pk.connect(master); pk.connect(wet);
      // fountain water: band-passed noise that babbles
      const noise = noiseBuffer(3);
      const water = ctx.createBufferSource(); water.buffer = noise; water.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = .6;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 350;
      const wg = ctx.createGain(); wg.gain.value = .045;
      for (const [hz, depth] of [[.23, .012], [.71, .01], [1.9, .006]]) {
        const lfo = ctx.createOscillator(), d = ctx.createGain(); lfo.frequency.value = hz; d.gain.value = depth; lfo.connect(d); d.connect(wg.gain); lfo.start();
      }
      water.connect(bp); bp.connect(hp); hp.connect(wg); wg.connect(master); wg.connect(wet); water.start();
      // night breeze: low rumble that swells slowly
      const breeze = ctx.createBufferSource(); breeze.buffer = noise; breeze.loop = true; breeze.playbackRate.value = .7;
      const bl = ctx.createBiquadFilter(); bl.type = 'lowpass'; bl.frequency.value = 420; bl.Q.value = .3;
      const bg = ctx.createGain(); bg.gain.value = .05;
      const sw = ctx.createOscillator(), sd = ctx.createGain(); sw.frequency.value = .07; sd.gain.value = .035; sw.connect(sd); sd.connect(bg.gain); sw.start();
      breeze.connect(bl); bl.connect(bg); bg.connect(master); breeze.start(.5);
      droplets();
      if (cfg.melody !== false) { pluck('D3', ctx.currentTime + .1, .5); pluck('A3', ctx.currentTime + .45, .45); pluck('D4', ctx.currentTime + .8, .5); timer = setTimeout(phrase, 3500); }
      label();
    }
    function toggle() {
      muted = !muted;
      if (song) { if (muted) song.pause(); else song.play().catch(() => {}); }
      if (ctx) {
        if (muted) { master.gain.setTargetAtTime(0, ctx.currentTime, .15); setTimeout(() => muted && ctx.suspend(), 600); }
        else { ctx.resume(); master.gain.setTargetAtTime(1, ctx.currentTime, .3); }
      }
      label();
    }
    function label() { btn.classList.toggle('muted', muted); btn.setAttribute('aria-label', t(muted ? 'sound_on' : 'sound_off')); btn.title = btn.getAttribute('aria-label'); }
    function chime() { if (!ctx || muted) return; const n = ctx.currentTime + .05; ['D4', 'F4', 'A4', 'D5'].forEach((k, i) => pluck(k, n + i * .13, .5)); }
    function soft(note) { if (!ctx || muted) return; pluck(note, ctx.currentTime + .02, .3); }
    document.addEventListener('visibilitychange', () => {
      if (song) { if (document.hidden) song.pause(); else if (!muted) song.play().catch(() => {}); }
      if (ctx) { if (document.hidden) ctx.suspend(); else if (!muted) ctx.resume(); }
    });
    btn.addEventListener('click', toggle);
    return { start, label, chime, soft, get muted() { return muted; } };
  })();

  // ---------- OPENING: swipe or tap the jaali shutters open ----------
  const jk = $('#jk'), opening = $('#opening');
  let opened = false, drag = null, p = 0;
  const setP = v => { p = Math.max(0, Math.min(1, v)); jk.style.setProperty('--p', p.toFixed(4)); };
  function openWindow() {
    if (opened) return;
    opened = true;
    sound.start();
    jk.classList.add('opening-now');
    jk.classList.remove('back');
    if (reduced) { finish(); return; }
    jk.classList.add('auto');
    requestAnimationFrame(() => requestAnimationFrame(() => setP(1)));
    setTimeout(finish, 1250);
  }
  function finish() {
    const r = jk.getBoundingClientRect();
    opening.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height * .5}px`;
    doc.classList.add('opened'); doc.classList.remove('locked');
    opening.classList.add('exit');
    setTimeout(() => opening.classList.add('gone'), reduced ? 50 : 1500);
  }
  jk.addEventListener('pointerdown', e => {
    if (opened) return;
    drag = { x: e.clientX, p, moved: false };
    try { jk.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ }
    jk.classList.remove('auto', 'back');
  });
  jk.addEventListener('pointermove', e => {
    if (!drag || opened) return;
    const dx = Math.abs(e.clientX - drag.x);
    if (!drag.moved && dx < 8) return;
    drag.moved = true;
    jk.classList.add('opening-now');
    setP(drag.p + dx / (jk.offsetWidth * .85));
  });
  jk.addEventListener('pointerup', () => {
    if (!drag || opened) return;
    const d = drag; drag = null;
    if (!d.moved || p > .28) openWindow();
    else { jk.classList.add('back'); jk.classList.remove('opening-now'); setP(0); }
  });
  jk.addEventListener('pointercancel', () => { if (opened) return; drag = null; jk.classList.add('back'); jk.classList.remove('opening-now'); setP(0); });
  jk.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openWindow(); } });
  $('#opSkip').addEventListener('click', openWindow);

  // ---------- DATE: the crescent waxes into a full moon ----------
  const moonWrap = $('.moon-wrap'), moon = $('#moon'), lit = $('#litPath'), litClip = $('#litClipPath');
  let phase = .15, moonDone = false, moonRaf = 0, mdrag = null;
  const moonD = ph => {
    const rx = (110 * Math.abs(Math.cos(Math.PI * ph))).toFixed(2), sweep = ph < .5 ? 0 : 1;
    return `M150 40A110 110 0 0 1 150 260A${rx} 110 0 0 ${sweep} 150 40Z`;
  };
  function setPhase(ph) {
    phase = Math.max(.15, Math.min(1, ph));
    const d = moonD(phase);
    lit.setAttribute('d', d); litClip.setAttribute('d', d);
    moonWrap.style.setProperty('--p', phase.toFixed(3));
    if (phase >= .999 && !moonDone) moonFull();
  }
  function waxTo(target, ms) {
    cancelAnimationFrame(moonRaf);
    if (reduced || ms <= 0) { setPhase(target); return; }
    const from = phase, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      setPhase(from + (target - from) * e);
      if (k < 1) moonRaf = requestAnimationFrame(step);
    };
    moonRaf = requestAnimationFrame(step);
  }
  function moonText() {
    const x = ist(main.s);
    $('#mWeek').textContent = pick(S.weekdays)[x.getUTCDay()];
    $('#mDay').textContent = digits(x.getUTCDate());
    $('#mMonth').textContent = pick(S.months)[x.getUTCMonth()];
    $('#mYear').textContent = digits(x.getUTCFullYear());
    moon.setAttribute('aria-label', fmtDate(main.s));
  }
  function moonAfter() {
    const el = $('#moonAfter');
    el.hidden = false;
    el.textContent = t('moon_after', { event: pick(main.name), time: fmtTime(main.s), venue: pick(main.venue) });
  }
  function moonFull() {
    moonDone = true;
    moonWrap.classList.add('full');
    $('#moonHint').hidden = true; $('#moonBtn').hidden = true;
    moonAfter();
    sound.chime();
    if (navigator.vibrate) { try { navigator.vibrate(25); } catch (e) { /* not allowed */ } }
    if (!reduced) for (let i = 0; i < 14; i++) {
      const s = document.createElement('i'), a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 90;
      s.className = 'sparkle';
      s.style.left = s.style.top = 'calc(50% - 4px)';
      s.style.setProperty('--dx', (Math.cos(a) * r).toFixed(0) + 'px'); s.style.setProperty('--dy', (Math.sin(a) * r).toFixed(0) + 'px');
      s.style.animationDelay = (Math.random() * .3).toFixed(2) + 's';
      moonWrap.appendChild(s);
      setTimeout(() => s.remove(), 2000);
    }
  }
  moon.addEventListener('pointerdown', e => {
    if (moonDone) return;
    mdrag = { x: e.clientX, y: e.clientY, dist: 0, moved: false };
    try { moon.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ }
    cancelAnimationFrame(moonRaf);
  });
  moon.addEventListener('pointermove', e => {
    if (!mdrag || moonDone) return;
    const d = Math.hypot(e.clientX - mdrag.x, e.clientY - mdrag.y);
    mdrag.x = e.clientX; mdrag.y = e.clientY; mdrag.dist += d;
    if (mdrag.dist > 8) mdrag.moved = true;
    if (mdrag.moved) setPhase(phase + d / (moon.getBoundingClientRect().width * 1.6));
  });
  moon.addEventListener('pointerup', () => { if (!mdrag) return; const d = mdrag; mdrag = null; if (!moonDone && (!d.moved || phase > .8)) waxTo(1, d.moved ? 600 : 2200); });
  moon.addEventListener('pointercancel', () => { mdrag = null; });
  moon.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); waxTo(1, 1600); } });
  $('#moonBtn').addEventListener('click', () => waxTo(1, 1600));

  // ---------- countdown ----------
  function tick() {
    const diff = main.s - Date.now();
    $('#cdDL').textContent = t('days'); $('#cdHL').textContent = t('hours'); $('#cdML').textContent = t('minutes'); $('#cdSL').textContent = t('seconds');
    const done = $('#cdDone');
    if (diff <= 0) { ['cdD', 'cdH', 'cdM', 'cdS'].forEach(id => { $('#' + id).textContent = digits(0); }); done.hidden = false; done.textContent = t('cd_done'); return; }
    done.hidden = true;
    const s = Math.floor(diff / 1000);
    $('#cdD').textContent = digits(Math.floor(s / 86400));
    $('#cdH').textContent = digits(String(Math.floor(s / 3600) % 24).padStart(2, '0'));
    $('#cdM').textContent = digits(String(Math.floor(s / 60) % 60).padStart(2, '0'));
    $('#cdS').textContent = digits(String(s % 60).padStart(2, '0'));
  }

  // ---------- events: calendar file ----------
  $('#evGrid').addEventListener('click', e => {
    const b = e.target.closest('[data-ics]');
    if (b) downloadIcs(events.find(ev => ev.id === b.dataset.ics));
  });

  // ---------- reveal on scroll, lanterns light one by one ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(list => list.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target;
    if (el.classList.contains('lt')) { el.classList.add('lit'); sound.soft(['A3', 'D4', 'F4', 'A4'][$$('.lt').indexOf(el) % 4]); } else el.classList.add('in');
    io.unobserve(el);
  }), { threshold: .4 }) : null;
  $$('.reveal, .lt').forEach(el => (io ? io.observe(el) : el.classList.add('in', 'lit')));

  // ---------- toast, copy ----------
  let toastT = 0;
  function toast(msg) { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200); }
  function copy(text, msg) {
    const fallback = () => { const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } ta.remove(); };
    const p2 = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : Promise.reject();
    p2.catch(fallback).then(() => toast(msg));
  }
  $('#copyAddr').addEventListener('click', () => copy(pick(S.venue.address), t('addr_copied')));
  $('#shareBtn').addEventListener('click', async () => {
    const data = { title: document.title, text: t('share_text', { bride: nm('bride'), groom: nm('groom'), date: fmtDate(main.s, lang, false), city: pick(S.city) }), url: shareUrl() };
    if (navigator.share) { try { await navigator.share(data); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    copy(data.url, t('copied'));
  });

  // ---------- RSVP: builds a WhatsApp message, stores nothing ----------
  let guests = 2;
  const setGuests = n => { guests = Math.max(1, Math.min(30, n)); $('#gCount').textContent = digits(guests); };
  $('#gMinus').addEventListener('click', () => setGuests(guests - 1));
  $('#gPlus').addEventListener('click', () => setGuests(guests + 1));
  const answer = () => ($('input[name="ans"]:checked') || {}).value || 'yes';
  const syncAns = () => { const no = answer() === 'no'; $('#guestsRow').hidden = no; $('#evChecks').hidden = no; };
  $$('input[name="ans"]').forEach(r => r.addEventListener('change', syncAns));
  if (guest) $('#rName').value = guest;
  let lastName = '';
  function thanksText() {
    $('#thanksTitle').textContent = t('thanks_title', { name: lastName });
    $('#thanksText').textContent = t(answer() === 'yes' ? 'thanks_yes' : 'thanks_no');
  }
  $('#rsvpForm').addEventListener('submit', e => {
    e.preventDefault();
    const err = $('#rErr'), name = $('#rName').value.replace(/\s+/g, ' ').trim().slice(0, 80);
    const yes = answer() === 'yes';
    const picked = $$('#rEvents input:checked').map(i => pick(events.find(ev => ev.id === i.value).name));
    if (!name) { err.hidden = false; err.textContent = t('rsvp_need_name'); $('#rName').focus(); return; }
    if (yes && !picked.length) { err.hidden = false; err.textContent = t('rsvp_need_event'); return; }
    err.hidden = true;
    const note = $('#rNote').value.trim().slice(0, 400);
    const msg = t('rsvp_message', {
      bride: nm('bride'), groom: nm('groom'), name, answer: t(yes ? 'rsvp_yes' : 'rsvp_no'),
      guests: yes ? digits(guests) : '—', events: yes ? picked.join(lang === 'ur' ? '، ' : ', ') : '—', note: note ? t('rsvp_note', { note }) : '',
    });
    const url = 'https://wa.me/' + String(S.whatsapp).replace(/\D/g, '') + '?text=' + enc(msg);
    const w = window.open(url, '_blank');
    if (!w) location.href = url;
    lastName = name;
    $('#rsvpForm').hidden = true;
    const th = $('#thanks'); th.hidden = false; thanksText();
    th.focus({ preventScroll: true }); th.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  });
  $('#thanksEdit').addEventListener('click', () => { $('#thanks').hidden = true; $('#rsvpForm').hidden = false; });

  // ---------- start ----------
  setLang(lang, false);
  setPhase(.15);
  setGuests(2);
  syncAns();
  tick();
  setInterval(tick, 1000);
})();
