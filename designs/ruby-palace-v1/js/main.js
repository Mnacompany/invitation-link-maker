/* Ruby Palace — page logic. All words live in index.html (text and the site-data block). */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var D = JSON.parse($('site-data').textContent), W = D.words;
  var Q = new URLSearchParams(location.search);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- couple, date, city from the link (else the settings block) ----
  function cap(s) { return String(s || '').trim().replace(/\s+/g, ' ').slice(0, 40).replace(/(^|[\s\-'])([a-z\u00e0-\u00fe])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function isoDate(s) {
    s = String(s || '').trim();
    var m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/.exec(s), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
    else { m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(s); if (!m) return null; d = +m[1]; mo = +m[2]; y = +m[3]; }
    var t = new Date(Date.UTC(y, mo - 1, d));
    return t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? t : null;
  }
  var B = cap(Q.get('bride')) || D.bride, G = cap(Q.get('groom')) || D.groom, CITY = cap(Q.get('city')) || D.city;
  var TO = String(Q.get('to') || '').trim().slice(0, 60);
  var WED = isoDate(Q.get('date')) || isoDate(D.wedding);           // UTC midnight standing for the day in India
  function fill(s, x) { return String(s).replace(/\{B\}/g, B).replace(/\{G\}/g, G).replace(/\{(\w)\}/g, function (m, k) { return x && x[k] != null ? x[k] : m; }); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function two(n) { return ('0' + n).slice(-2); }
  function addDays(d, n) { return new Date(d.getTime() + n * 864e5); }
  function longDate(d) { return d.getUTCDate() + ' ' + W.months[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
  function timeText(hm) { var p = hm.split(':'), h = +p[0]; return (h % 12 || 12) + ':' + p[1] + ' ' + (h < 12 ? W.am : W.pm); }
  function span(ev) {      // start and end in UTC; times in the settings are India time (UTC+5:30)
    var day = addDays(WED, ev.day), p = ev.time.split(':');
    var start = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), +p[0], +p[1]) - 330 * 6e4);
    return { day: day, start: start, end: new Date(start.getTime() + ev.hours * 36e5) };
  }
  function stamp(t) { return t.getUTCFullYear() + two(t.getUTCMonth() + 1) + two(t.getUTCDate()) + 'T' + two(t.getUTCHours()) + two(t.getUTCMinutes()) + '00Z'; }
  var WEDDING = D.events.filter(function (e) { return e.day === 0; })[0] || D.events[D.events.length - 1];
  var WSTART = span(WEDDING).start;

  // ---- fill in the words ----
  function set(k, v) { document.querySelectorAll('[data-f="' + k + '"]').forEach(function (el) { el.textContent = v; }); }
  set('bride', B); set('groom', G); set('city', CITY);
  set('to-or-you', TO || W.you);
  set('weekday', W.days[WED.getUTCDay()]);
  set('date-long', longDate(WED));
  set('day-month', WED.getUTCDate() + ' ' + W.months[WED.getUTCMonth()]);
  set('date-short', two(WED.getUTCDate()) + ' · ' + two(WED.getUTCMonth() + 1) + ' · ' + WED.getUTCFullYear());
  set('month-name', W.months[WED.getUTCMonth()]); set('year', WED.getUTCFullYear());
  set('reply-by', longDate(addDays(WED, -D.reply_days_before)));
  var clean = function (s) { return s.replace(/[^\p{L}\p{N}]/gu, ''); };
  set('hashtag', D.hashtag.replace('{B}', clean(B)).replace('{G}', clean(G)));
  document.title = fill(W.doc_title);
  if (TO) $('r-name').value = TO;
  $('r-note').placeholder = 'A few words for ' + B + ' and ' + G;
  var mapUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D.venue + ', ' + D.address + ', ' + CITY);
  $('map-venue').href = mapUrl;

  // ---- calendar month (the wedding day ringed) ----
  (function calendar() {
    var y = WED.getUTCFullYear(), m = WED.getUTCMonth(), first = new Date(Date.UTC(y, m, 1)).getUTCDay();
    var n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), html = '';
    W.dow.forEach(function (d) { html += '<span class="dow" aria-hidden="true">' + d + '</span>'; });
    for (var i = 0; i < first; i++) html += '<span class="d muted" aria-hidden="true"></span>';
    for (var d = 1; d <= n; d++) {
      var wed = d === WED.getUTCDate();
      html += '<span class="d' + (wed ? ' wed' : '') + '"' + (wed ? ' aria-label="' + esc(longDate(WED)) + ', the wedding day"' : '') + '>' + d +
        (wed ? '<svg viewBox="0 0 56 56" aria-hidden="true"><path d="M30,4 C44,5 53,16 52,29 C51,43 39,52 26,51 C13,50 4,40 5,27 C6,15 16,6 29,6 C33,6 37,7 40,9"/></svg>' : '') + '</span>';
    }
    $('cal-grid').innerHTML = html;
  })();

  // ---- countdown to the wedding ceremony ----
  function tick() {
    var ms = WSTART.getTime() - Date.now();
    if (ms <= 0) {
      $('countdown').hidden = true; $('cd-done').hidden = false;
      $('cd-done').textContent = ms > -12 * 36e5 ? W.today : W.married;
      return;
    }
    $('cd-d').textContent = Math.floor(ms / 864e5);
    $('cd-h').textContent = two(Math.floor(ms / 36e5) % 24);
    $('cd-m').textContent = two(Math.floor(ms / 6e4) % 60);
  }
  tick(); setInterval(tick, 30000);

  // ---- the celebrations ----
  (function events() {
    var html = '';
    D.events.forEach(function (ev, i) {
      var sp = span(ev), dayName = W.days[sp.day.getUTCDay()];
      html += '<article class="ev">' +
        '<div class="ev-film"><span class="ev-day">' + esc(dayName) + '</span>' +
        '<video muted loop playsinline preload="none" poster="assets/' + ev.film + '.webp" aria-hidden="true"><source data-src="assets/' + ev.film + '.mp4" type="video/mp4"></video></div>' +
        '<div class="ev-body">' +
        '<p class="ev-hindi" lang="hi">' + esc(ev.hindi) + '</p>' +
        '<h3 class="ev-name">' + esc(ev.name) + '</h3>' +
        '<p class="ev-when"><span class="ev-time">' + esc(timeText(ev.time)) + '</span><span class="ev-date">' + esc(dayName + ', ' + longDate(sp.day)) + '</span></p>' +
        '<p class="ev-place">' + esc(ev.place) + ' · ' + esc(D.venue) + '</p>' +
        '<span class="ev-label">' + esc(W.ritual) + '</span><p class="ev-text">' + esc(ev.ritual) + '</p>' +
        '<span class="ev-label">' + esc(W.wear) + '</span><p class="ev-text">' + esc(ev.wear) + '</p>' +
        '<div class="sw" aria-hidden="true">' + ev.colours.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>' +
        '<div class="ev-btns"><a class="btn line" target="_blank" rel="noopener" href="' + esc(mapUrl) + '">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/></svg>' + esc(W.map) + '</a>' +
        '<button class="btn line" type="button" data-cal="' + i + '"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>' + esc(W.calendar) + '</button></div>' +
        '</div></article>';
    });
    $('event-list').innerHTML = html;
    $('r-events').innerHTML = D.events.map(function (ev) {
      return '<label class="chip"><input type="checkbox" value="' + ev.key + '" checked><span>' + esc(ev.name) + '</span></label>';
    }).join('');
  })();

  // films play only while on screen (the poster picture shows otherwise)
  function loadVideo(v) {
    var s = v.querySelector('source[data-src]');
    if (s) { s.src = s.getAttribute('data-src'); s.removeAttribute('data-src'); v.load(); }
  }
  function visibleVideo(v) { return v.offsetParent !== null || getComputedStyle(v).display !== 'none'; }
  var videos = [].slice.call(document.querySelectorAll('video'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && getComputedStyle(v).display !== 'none') { loadVideo(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { io.observe(v); });
  }

  // ---- calendar buttons ----
  function addToCalendar(ev) {
    var sp = span(ev), title = ev === WEDDING ? fill(W.cal_wedding) : fill(W.cal_title, { E: ev.name });
    var where = ev.place + ', ' + D.venue + ', ' + D.address + ', ' + CITY;
    if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) {
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruby Palace//EN', 'BEGIN:VEVENT', 'UID:' + ev.key + '-' + stamp(sp.start) + '@ruby-palace',
        'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(sp.start), 'DTEND:' + stamp(sp.end), 'SUMMARY:' + title,
        'LOCATION:' + where.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = ev.key + '.ics';
      document.body.appendChild(a); a.click(); a.remove(); return;
    }
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + stamp(sp.start) + '/' + stamp(sp.end) +
      '&location=' + encodeURIComponent(where) + '&details=' + encodeURIComponent(location.href), '_blank', 'noopener');
  }
  $('event-list').addEventListener('click', function (e) { var b = e.target.closest('[data-cal]'); if (b) addToCalendar(D.events[+b.getAttribute('data-cal')]); });
  $('save-date').addEventListener('click', function () { addToCalendar(WEDDING); });
  $('save-date-2').addEventListener('click', function () { addToCalendar(WEDDING); });

  // ---- the opening: a sealed envelope. Its two doors swing open, a paper-cut palace stands up inside,
  //      and the guest travels through its arches into the real first page. Every frame is drawn from the time t. ----
  var gate = $('gate'), back = $('gate-back'), env = $('env'), doorL = $('door-l'), doorR = $('door-r'), seal = $('seal');
  var hero = document.querySelector('.hero'), cv = $('tunnel'), ctx = cv.getContext('2d');
  var opened = false, raf = 0, t0 = 0, Vw, Vh, dpr, u, ey, SECONDS = 4.3;
  var GAP = 0.17, CAM_END = 1.72, layers = [], petals = [], paper = null;
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function part(t, a, b) { return clamp((t - a) / (b - a)); }
  function inOut(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function smooth(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }

  // a cusped palace arch in envelope units (the envelope is 100 wide, 134 high, its middle is 0,0)
  function arch(cx, w, top, bottom, n) {
    var h = w / 2, rise = w * 0.64, spring = top + rise, pts = [], i, s, a;
    for (i = 0; i < n; i++) { a = i / n * Math.PI / 2; pts.push([h * Math.cos(a), spring - rise * 0.9 * Math.sin(a)]); }
    s = 'M' + (cx - h) + ',' + bottom + 'L' + (cx - h) + ',' + spring;
    function hop(p, q) { var c = Math.hypot(p[0] - q[0], p[1] - q[1]); return c * 0.56; }
    for (i = 1; i < n; i++) s += 'A' + hop(pts[i - 1], pts[i]) + ',' + hop(pts[i - 1], pts[i]) + ',0,0,1,' + (cx - pts[i][0]) + ',' + pts[i][1];
    var l = pts[n - 1];
    s += 'Q' + (cx - l[0] * 0.35) + ',' + (l[1] - rise * 0.1) + ',' + cx + ',' + top + 'Q' + (cx + l[0] * 0.35) + ',' + (l[1] - rise * 0.1) + ',' + (cx + l[0]) + ',' + l[1];
    for (i = n - 2; i >= 0; i--) s += 'A' + hop(pts[i + 1], pts[i]) + ',' + hop(pts[i + 1], pts[i]) + ',0,0,1,' + (cx + pts[i][0]) + ',' + pts[i][1];
    return { d: s + 'L' + (cx + h) + ',' + bottom + 'Z', cusps: pts.slice(1), cx: cx, h: h, spring: spring, rise: rise, bottom: bottom };
  }
  function star(x, y, r) { return 'M' + x + ',' + (y - r) + 'Q' + x + ',' + y + ',' + (x + r) + ',' + y + 'Q' + x + ',' + y + ',' + x + ',' + (y + r) + 'Q' + x + ',' + y + ',' + (x - r) + ',' + y + 'Q' + x + ',' + y + ',' + x + ',' + (y - r) + 'Z'; }
  function dot(x, y, r) { return 'M' + (x - r) + ',' + y + 'a' + r + ',' + r + ',0,1,0,' + 2 * r + ',0a' + r + ',' + r + ',0,1,0,' + -2 * r + ',0Z'; }
  // the pierced stone screen (jaali) around the arches
  function jaali(arches, step, r, minX, maxX, minY, maxY, pad) {
    var s = '', row = 0;
    for (var y = minY; y <= maxY; y += step / 2, row++) for (var x = -Math.ceil(maxX / step) * step + (row % 2 ? step / 2 : 0); x <= maxX; x += step) {
      if (Math.abs(x) > maxX || Math.abs(x) < minX) continue;
      var clear = arches.every(function (a) {
        var dx = Math.abs(x - a.cx);
        if (y > a.spring) return dx > a.h + pad;
        return Math.pow(dx / (a.h + pad), 2) + Math.pow((a.spring - y) / (a.rise + pad), 2) > 1;
      });
      if (clear) s += row % 2 ? dot(x, y, r * 0.42) : star(x, y, r);
    }
    return s;
  }
  function lamp(x, y0, len, r) {      // a hanging lamp, cut from the same paper
    var y = y0 + len;
    return { chain: 'M' + x + ',' + y0 + 'L' + x + ',' + y,
      body: 'M' + x + ',' + y + 'Q' + (x + r * 0.5) + ',' + (y + r * 0.3) + ',' + (x + r) + ',' + (y + r * 1.2) + 'Q' + (x + r * 1.1) + ',' + (y + r * 2.5) + ',' + (x + r * 0.35) + ',' + (y + r * 3) + 'L' + x + ',' + (y + r * 3.9) + 'L' + (x - r * 0.35) + ',' + (y + r * 3) + 'Q' + (x - r * 1.1) + ',' + (y + r * 2.5) + ',' + (x - r) + ',' + (y + r * 1.2) + 'Q' + (x - r * 0.5) + ',' + (y + r * 0.3) + ',' + x + ',' + y + 'Z', light: [x, y + r * 1.7, r * 0.55] };
  }
  function makeLayers() {
    var A = arch(0, 66, -56, 59, 5), B = arch(0, 64, -52, 50, 6), C = arch(0, 58, -48, 60, 5), D0 = arch(0, 48, -47, 51, 5), D1 = arch(-37, 16, -20, 51, 3), D2 = arch(37, 16, -20, 51, 3);
    layers = [
      { open: [A], cut: jaali([A], 6.4, 2.3, 0, 45, -61.4, -14, 4.5), near: '#a22a50', far: '#5a0d25', line: arch(0, 71, -59.5, 59, 5), frame: true },
      { open: [B], cut: jaali([B], 5.6, 1.9, 0, 70, -78, -16, 4) + jaali([B], 5.2, 1.9, 0, 34, 53.4, 58.8, -40), near: '#c2546f', far: '#741634', line: arch(0, 68.5, -55, 50, 6) },
      { open: [C], cut: jaali([C], 5.6, 1.9, 0, 70, -78, -16, 4), near: '#ecc0b4', far: '#b05a69', line: arch(0, 62, -51, 60, 5), lamps: [lamp(-15.5, -39, 5, 2.4), lamp(15.5, -39, 5, 2.4)] },
      { open: [D0, D1, D2], cut: jaali([D0, D1, D2], 5.6, 1.9, 0, 80, -80, -14, 4) + jaali([D0], 5.2, 1.9, 0, 48, 54.4, 59.8, -40), near: '#fdf5e4', far: '#d8bd97', line: arch(0, 52, -50, 51, 5) }
    ].map(function (L, i) {
      var hole = L.open.map(function (a) { return a.d; }).join('');
      var o = { i: i, near: L.near, far: L.far, hole: new Path2D(hole), line: new Path2D(L.line.d), lamps: L.lamps };
      o.sheet = new Path2D((i ? 'M-400,-400H400V400H-400Z' : 'M-48.6,-65.4H48.6V65.4H-48.6Z') + hole + L.cut);
      if (L.frame) o.frame = new Path2D('M-46.8,-63.6H46.8V63.6H-46.8ZM-45.6,-62.4H45.6V62.4H-45.6Z');
      var beads = ''; L.open.forEach(function (a) { a.cusps.forEach(function (c) { beads += dot(a.cx + c[0], c[1], 0.95) + dot(a.cx - c[0], c[1], 0.95); }); }); o.beads = new Path2D(beads);
      if (L.lamps) { o.chain = new Path2D(L.lamps.map(function (l) { return l.chain; }).join('')); o.body = new Path2D(L.lamps.map(function (l) { return l.body; }).join('')); }
      return o;
    });
    petals = [];
    for (var j = 0; j < 16; j++) {
      var a = j * 2.4, r = 19 + (j * 7.3) % 18;
      petals.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 1.5 - 6, d: 1.62 - j * 0.052, s: 5 + (j * 3.7) % 4, a: j * 1.7, v: (j % 2 ? 1 : -1) * (0.8 + (j % 5) * 0.22), img: j % 2 ? 'b' : 'a' });
    }
  }
  var IMG = {}; [['a', 'petal-1'], ['b', 'petal-2'], ['paper', 'paper-texture']].forEach(function (x) { var i = new Image(); i.onload = function () { IMG[x[0]] = i; if (x[0] === 'paper') paper = ctx.createPattern(i, 'repeat'); }; i.src = 'assets/' + x[1] + '.webp'; });

  function size() {
    Vw = gate.clientWidth || innerWidth; Vh = gate.clientHeight || innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(Vw * dpr); cv.height = Math.round(Vh * dpr);
    var topEnd = $('gate-top').getBoundingClientRect().bottom, hint = $('gate-hint').offsetHeight || 60;
    var room = Vh - topEnd - 20 - 20 - hint - Math.max(18, Vh * 0.035);
    u = Math.min(Vw * 0.9, 460, room / 1.34) / 100; ey = topEnd + 20 + u * 67 + Math.max(0, (room - u * 134) * 0.42);
    [gate, back].forEach(function (el) { el.style.setProperty('--u', u + 'px'); el.style.setProperty('--ey', ey + 'px'); });
    document.querySelectorAll('.d-name').forEach(function (n) {            // long names get smaller, never cut
      n.style.fontSize = ''; var max = u * 33, w = n.offsetWidth; if (w > max) n.style.fontSize = (u * 15 * max / w) + 'px';
    });
  }
  function gold(g) { g.addColorStop(0, '#f8e6b6'); g.addColorStop(0.28, '#c89b4c'); g.addColorStop(0.5, '#f3dc9f'); g.addColorStop(0.72, '#a97a33'); g.addColorStop(1, '#ecd08e'); return g; }

  function drawTunnel(t, cam, spread, px, py) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (t <= 0) return;
    var k1 = cam < 0.94 ? 1 / (1 - cam) : 0;
    ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (k1) { ctx.beginPath(); ctx.rect(px - 49 * u * k1, py - 66 * u * k1, 98 * u * k1, 132 * u * k1); ctx.clip(); }
    function flying(from, to) {
      petals.forEach(function (p) {
        if (p.d <= from || p.d > to || cam > p.d - 0.07 || !IMG[p.img]) return;
        var k = 1 / (1 + (p.d - 1) * spread - cam); if (k <= 0 || k > 14) return;
        var im = IMG[p.img], s = p.s * u * k, drift = t * 2.2;
        ctx.save(); ctx.globalAlpha = spread * Math.min(1, (14 - k) / 6); ctx.translate(px + (p.x + Math.sin(t * p.v + p.a) * 2) * u * k, py + (p.y + drift) * u * k); ctx.rotate(p.a + t * p.v);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(t * 1.6 * p.v + p.a))); ctx.drawImage(im, -s / 2, -s / 2, s, s * im.height / im.width); ctx.restore();
      });
    }
    for (var i = layers.length - 1; i >= 0; i--) {
      var L = layers[i], d = 1 + i * GAP * spread, z = d - cam;
      flying(1 + (i + 0.5) * GAP, i === layers.length - 1 ? 9 : 1 + (i + 1.5) * GAP);
      if (z < 0.05) continue;
      var k = 1 / z, a = k > 7 ? Math.max(0, 1 - (k - 7) / 9) : 1;
      if (!a) continue;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(px, py); ctx.scale(u * k, u * k);
      // its soft shadow falls on whatever stands behind
      if (spread > 0.01) {
        ctx.save(); ctx.translate(0, 1.1 * spread); ctx.lineJoin = 'round'; var steps = k > 1.7 ? 14 : 6; ctx.strokeStyle = 'rgba(48,8,18,' + (0.42 / steps).toFixed(4) + ')';
        for (var j = 1; j <= steps; j++) { ctx.lineWidth = j / steps * 8.6 * spread; ctx.stroke(L.hole); }
        ctx.restore();
      }
      var f = ctx.createRadialGradient(0, -4, 18, 0, -4, 82); f.addColorStop(0, L.near); f.addColorStop(1, L.far);
      ctx.fillStyle = f; ctx.fill(L.sheet, 'evenodd');
      if (paper) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a * 0.55; paper.setTransform(new DOMMatrix().scale(0.17)); ctx.fillStyle = paper; ctx.fill(L.sheet, 'evenodd'); ctx.restore(); }
      var g = gold(ctx.createLinearGradient(-50, -60, 50, 60));
      ctx.strokeStyle = g; ctx.lineWidth = 0.95; ctx.stroke(L.hole); ctx.lineWidth = 0.32; ctx.stroke(L.line);
      if (L.frame) { ctx.fillStyle = g; ctx.fill(L.frame, 'evenodd'); }
      if (L.body) { ctx.lineWidth = 0.4; ctx.stroke(L.chain); ctx.fillStyle = L.far; ctx.fill(L.body); ctx.lineWidth = 0.45; ctx.stroke(L.body);
        L.lamps.forEach(function (l) { var q = l.light, lg = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], q[2] * 3.4); lg.addColorStop(0, 'rgba(255,246,210,1)'); lg.addColorStop(0.3, 'rgba(255,220,140,.75)'); lg.addColorStop(1, 'rgba(255,210,120,0)'); ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(q[0], q[1], q[2] * 3.4, 0, 7); ctx.fill(); }); }
      ctx.fillStyle = g; ctx.fill(L.beads);
      ctx.restore();
    }
    // light spilling out as the doors part
    var glow = Math.sin(Math.PI * part(t, 0.3, 2.1));
    if (glow > 0.01) { var r = 60 * u * (k1 || 1), lg2 = ctx.createRadialGradient(px, py, 0, px, py, r); lg2.addColorStop(0, 'rgba(255,238,196,' + (0.75 * glow).toFixed(3) + ')'); lg2.addColorStop(1, 'rgba(255,226,170,0)'); ctx.fillStyle = lg2; ctx.fillRect(px - r, py - r, 2 * r, 2 * r); }
    ctx.restore();
  }

  function render(t) {
    var s = part(t, 0, 0.6), door = inOut(part(t, 0.32, 1.75)), spread = out(part(t, 0.75, 2.3)), cam = CAM_END * smooth(part(t, 1.5, 4.8));
    var px = Vw / 2, py = ey + (Vh / 2 - ey) * smooth(part(t, 1.5, 3)), k1 = cam < 0.94 ? 1 / (1 - cam) : 99;
    // words and seal
    var gone = 1 - part(t, 0, 0.4); $('gate-top').style.opacity = $('gate-hint').style.opacity = gone;
    var press = s < 0.25 ? 1 - 0.09 * Math.sin(s / 0.25 * Math.PI) : 1 + 0.85 * out((s - 0.25) / 0.75);
    seal.style.transform = 'translateY(' + (-u * 7 * Math.max(0, s - 0.25)) + 'px) scale(' + press + ') rotate(' + (-16 * Math.max(0, s - 0.25)) + 'deg)';
    seal.style.opacity = 1 - part(s, 0.45, 1); seal.style.visibility = s >= 1 ? 'hidden' : '';
    // the doors
    var th = 158 * door, sh = 0.34 * Math.sin(Math.min(th, 90) * Math.PI / 180);
    doorL.style.transform = 'rotateY(' + -th + 'deg)'; doorR.style.transform = 'rotateY(' + th + 'deg)';
    document.querySelectorAll('.shade').forEach(function (e) { e.style.opacity = sh; });
    env.style.transform = t > 0 ? 'translateY(' + (py - ey) + 'px) scale(' + Math.min(k1, 30) + ')' : '';
    env.style.visibility = k1 > 4 ? 'hidden' : '';
    back.style.transform = t > 0 ? 'translateY(' + (py - ey) + 'px) scale(' + Math.min(k1, 30) + ')' : '';
    back.style.visibility = 97 * u * k1 > Vw && 130 * u * k1 > Vh && Math.abs(py - Vh / 2) < 1 || k1 > 6 ? 'hidden' : '';
    drawTunnel(t, cam, spread, px, py);
    // the real first page, seen small through the last arch, grows to its full size
    if (t > 0) {
      var z4 = 1 + 3 * GAP * spread - cam, k4 = z4 > 0.02 ? 1 / z4 : 50, W4 = 92, H4 = 100;
      var need = Math.max(W4 * u * k4 / Vw, H4 * u * k4 / Vh) * 1.05, base = Math.max(W4 * u / 1.51 / Vw, H4 * u / 1.51 / Vh) * 1.05;
      var kh = Math.min(1, Math.max(need, base + (1 - base) * smooth(part(t, 1.6, 3.95)))), left = 1 - clamp((kh - base) / (1 - base));
      var slack = Math.max(0, (Vh * kh - H4 * u * k4) / 2 - 6);                       // the names sit above the middle of the page: bring them into the arch
      var ty = (py + 2 * u * k4 - Vh / 2 + Math.min(slack, 0.17 * Vh * kh)) * left, hx = 48.6 * u * k1 / kh, hy = 65.4 * u * k1 / kh, midY = Vh / 2 + (py - Vh / 2 - ty) / kh;
      hero.style.zIndex = 45; hero.style.transformOrigin = '50% ' + Vh / 2 + 'px'; hero.style.transform = 'translateY(' + ty + 'px) scale(' + kh + ')';
      var H = hero.offsetHeight, ix = Math.max(0, Vw / 2 - hx), it = Math.max(0, midY - hy), ib = Math.max(0, H - (midY + hy));
      hero.style.clipPath = 'inset(' + it + 'px ' + ix + 'px ' + ib + 'px ' + ix + 'px)';
    }
  }
  function frame(now) { var t = (now - t0) / 1000; if (gate.hidden) return; if (t >= SECONDS) { finishGate(); return; } render(t); raf = requestAnimationFrame(frame); }
  function finishGate() {
    if (gate.hidden) return;
    cancelAnimationFrame(raf); gate.hidden = back.hidden = true; document.body.classList.remove('gated');
    ['zIndex', 'transform', 'transformOrigin', 'clipPath'].forEach(function (k) { hero.style[k] = ''; });
  }
  function playHero() { videos.forEach(function (v) { if (v.closest('.hero') && getComputedStyle(v).display !== 'none') { loadVideo(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); } }); }
  function openEnvelope(fast) {
    if (opened) return; opened = true; gate.classList.add('open');
    if (!playing) toggleMusic();
    playHero();
    if (fast || reduce || document.hidden) { gate.classList.add('gone'); back.classList.add('gone'); document.body.classList.remove('gated'); setTimeout(finishGate, 720); return; }
    t0 = performance.now(); raf = requestAnimationFrame(frame);
    setTimeout(finishGate, SECONDS * 1000 + 500);                          // even if the page is put aside half-way
  }
  // long names: every place the couple is written large shrinks until it fits, never cut and never wider than the phone
  function fitNames() {
    document.querySelectorAll('.names, .letter-name, .closing-names, .closing-tag').forEach(function (el) {
      el.style.fontSize = ''; el.style.whiteSpace = 'nowrap';
      var cs = getComputedStyle(el), lo = 1e9, hi = -1e9, walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, r = document.createRange();
      while ((n = walk.nextNode())) { if (!n.data.trim()) continue; r.selectNodeContents(n); var b = r.getBoundingClientRect(); lo = Math.min(lo, b.left); hi = Math.max(hi, b.right); }
      var room = Math.min(el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), document.documentElement.clientWidth - 56), size = parseFloat(cs.fontSize);
      if (hi - lo > room && room > 60) el.style.fontSize = Math.max(16, size * room / (hi - lo) * 0.98) + 'px';
    });
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0); makeLayers(); size(); fitNames(); render(0);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!opened) { size(); fitNames(); } });
  addEventListener('resize', function () { if (!gate.hidden) { size(); if (!opened) render(0); } if (!opened || gate.hidden) fitNames(); });
  gate.addEventListener('click', function (e) { openEnvelope(!!e.target.closest('#gate-skip')); });
  setTimeout(function () { try { seal.focus({ preventScroll: true }); } catch (e) { /* old browser */ } }, 400);

  // ---- reply on WhatsApp (nothing stored) ----
  var guests = 2;
  function setGuests(n) { guests = Math.max(1, Math.min(20, n)); $('g-n').textContent = guests; }
  $('g-minus').addEventListener('click', function () { setGuests(guests - 1); });
  $('g-plus').addEventListener('click', function () { setGuests(guests + 1); });
  document.querySelectorAll('input[name="come"]').forEach(function (r) {
    r.addEventListener('change', function () { var yes = document.querySelector('input[name="come"]:checked').value === 'yes'; $('count-field').hidden = !yes; $('which-field').hidden = !yes; });
  });
  $('reply').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('r-name').value.trim();
    if (!name) { $('r-error').hidden = false; $('r-name').focus(); return; }
    $('r-error').hidden = true;
    var yes = document.querySelector('input[name="come"]:checked').value === 'yes';
    var evs = [].slice.call($('r-events').querySelectorAll('input:checked')).map(function (c) { return D.events.filter(function (x) { return x.key === c.value; })[0].name; });
    var lines = [fill(W.wa_hello), '', W.wa_name + ': ' + name, W.wa_coming + ': ' + (yes ? W.wa_yes : W.wa_no)];
    if (yes) { lines.push(W.wa_guests + ': ' + guests); if (evs.length) lines.push(W.wa_events + ': ' + evs.join(', ')); }
    var note = $('r-note').value.trim(); if (note) lines.push(W.wa_note + ': ' + note);
    window.open('https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    $('thanks-name').textContent = name; $('reply').hidden = true; $('thanks').hidden = false;
  });

  // ---- copy, share, toast ----
  var tt;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2600); }
  function copy(text, msg) {
    function fallback() { var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } t.remove(); toast(msg); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast(msg); }, fallback); else fallback();
  }
  $('copy-address').addEventListener('click', function () { copy(D.venue + ', ' + D.address + ', ' + CITY, W.toast_copied); });
  $('share').addEventListener('click', function () {
    var data = { title: document.title, text: fill(W.share_text), url: location.href };
    if (navigator.share) navigator.share(data).catch(function () {}); else copy(location.href, W.toast_link);
  });

  // ---- music ----
  var audio = new Audio('assets/music.mp3'), playing = false;
  audio.loop = true; audio.preload = 'none'; audio.volume = 0.6;
  function toggleMusic() {
    playing = !playing;
    if (playing) { var p = audio.play(); if (p && p.catch) p.catch(function () { playing = false; mark(); }); } else audio.pause();
    mark();
  }
  function mark() { $('music').setAttribute('aria-pressed', playing ? 'true' : 'false'); $('music').setAttribute('aria-label', playing ? W.music_off : W.music_on); }
  $('music').addEventListener('click', toggleMusic);
  document.addEventListener('visibilitychange', function () { if (document.hidden && playing) { audio.pause(); } else if (!document.hidden && playing) { audio.play().catch(function () {}); } });
})();
