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
  function baraat(ev) {          // the groom's procession walks to the wedding doors: cut-paper figures that move as the guest scrolls
    var b = ev.baraat, at = new Date(span(ev).start.getTime() - b.minutes_before * 6e4 + 330 * 6e4), sp = span(ev);
    return '<article class="ev scene baraat" id="baraat"><div class="pic" data-window="day" aria-hidden="true"><div class="seen"><img class="land" src="assets/baraat-land.webp" alt="" loading="lazy"><div class="walk">' +
      ['guest-1', 'guest-2', 'elephant', 'drummer', 'dancer'].map(function (f) { return '<img class="fig ' + f + '" src="assets/baraat-' + f + '.webp" alt="" loading="lazy">'; }).join('') + '</div></div></div>' +
      '<div class="ev-body"><p class="plaque" lang="hi">' + esc(b.hindi) + '</p><h3 class="ev-name">' + esc(b.name) + '</h3>' +
      '<p class="ev-when"><span class="ev-time">' + esc(timeText(two(at.getUTCHours()) + ':' + two(at.getUTCMinutes()))) + '</span><span class="ev-date">' + esc(W.days[sp.day.getUTCDay()] + ', ' + longDate(sp.day)) + '</span></p>' +
      '<p class="ev-place">' + esc(b.place) + '</p><p class="ev-text">' + esc(fill(b.text)) + '</p></div></article>';
  }
  (function events() {
    var html = '';
    D.events.forEach(function (ev) {
      var sp = span(ev), dayName = W.days[sp.day.getUTCDay()];
      var film = ev.film && '<video class="view" muted loop playsinline preload="none" poster="assets/' + ev.film + '.webp" aria-hidden="true"><source data-src="assets/' + ev.film + '.mp4" type="video/mp4"></video>';
      var body = '<div class="ev-body"><p class="plaque" lang="hi">' + esc(ev.hindi) + '</p>' +
        '<h3 class="ev-name">' + esc(ev.name) + '</h3>' +
        '<p class="ev-when"><span class="ev-time">' + esc(timeText(ev.time)) + '</span><span class="ev-date">' + esc(dayName + ', ' + longDate(sp.day)) + '</span></p>' +
        '<p class="ev-place">' + esc(ev.place) + '</p>' +
        '<p class="ev-text">' + esc(ev.ritual) + '</p>' +
        '<p class="ev-wear"><span class="sw" aria-hidden="true">' + ev.colours.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</span><span><b>' + esc(W.wear) + '</b>' + esc(ev.wear) + '</span></p>' +
        '</div>';
      function edge(d, list) { return '<div class="edge ' + d + '" aria-hidden="true">' + list.map(function (c) { return '<i class="' + c + '"></i>'; }).join('') + '</div>'; }
      function pic(inside) { return '<div class="pic" data-window="' + ev.look + '" aria-hidden="true"><div class="seen">' + inside + '</div></div>'; }
      if (ev.baraat) html += baraat(ev);
      if (ev.look === 'day') html += '<article class="ev scene day">' + pic(film) + body + '</article>';
      else if (ev.look === 'night') html += '<article class="ev scene night">' + edge('up', ['blush', 'mauve', 'plum']) + '' + pic(film) + body + edge('down', ['blush', 'mauve', 'plum']) + '</article>';
      else if (ev.look === 'hall') html += '<article class="ev scene hall">' + edge('up', ['blush', 'rose', 'wine']) + '' + pic('<img src="assets/' + ev.picture + '.webp" alt="" width="1080" height="1446" loading="lazy">') + body + '</article>';
      else html += '<article class="ev door-ev"><div class="doorway" id="doorway" aria-hidden="true"><div class="beyond">' + film + '</div><div class="leaf l"><img src="assets/haveli-leaf-l.webp" alt=""></div><div class="leaf r"><img src="assets/haveli-leaf-r.webp" alt=""></div><img class="front" src="assets/haveli-doorway.webp" alt=""></div>' + body + '</article>';
    });
    $('event-list').innerHTML = html;
    $('r-events').innerHTML = D.events.map(function (ev) {
      return '<label class="tick"><input type="checkbox" value="' + ev.key + '" checked><span>' + esc(ev.short || ev.name) + '</span></label>';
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

  // ---- one calendar button for all the celebrations ----
  function where(ev) { return ev.place + ', ' + D.venue + ', ' + D.address + ', ' + CITY; }
  $('save-date').addEventListener('click', function () {
    if (/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) {                       // Apple Calendar takes all of them in one file
      var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ruby Palace//EN'];
      D.events.forEach(function (ev) {
        var sp = span(ev);
        ics.push('BEGIN:VEVENT', 'UID:' + ev.key + '-' + stamp(sp.start) + '@ruby-palace', 'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(sp.start), 'DTEND:' + stamp(sp.end),
          'SUMMARY:' + fill(W.cal_title, { E: ev.name }).replace(/,/g, '\\,'), 'LOCATION:' + where(ev).replace(/,/g, '\\,'), 'END:VEVENT');
      });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics.concat('END:VCALENDAR').join('\r\n')], { type: 'text/calendar' })); a.download = 'wedding.ics';
      document.body.appendChild(a); a.click(); a.remove(); return;
    }
    var w = span(WEDDING), list = D.events.map(function (ev) { var sp = span(ev); return ev.name + ': ' + W.days[sp.day.getUTCDay()] + ' ' + longDate(sp.day) + ', ' + timeText(ev.time) + ', ' + ev.place; });
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(fill(W.cal_wedding)) + '&dates=' + stamp(w.start) + '/' + stamp(w.end) +
      '&location=' + encodeURIComponent(where(WEDDING)) + '&details=' + encodeURIComponent(W.all_events + '\n' + list.join('\n') + '\n\n' + location.href), '_blank', 'noopener');
  });

  // ---- the wedding doors open as the guest arrives ----
  var doorway = $('doorway');
  function doors() {
    var b = doorway.getBoundingClientRect(), vh = innerHeight; if (b.bottom < -80 || b.top > vh + 80) return;
    doorway.style.setProperty('--open', reduce ? 1 : inOut(clamp((vh * 0.8 - (b.top + b.height / 2)) / (vh * 0.4))).toFixed(3));
  }
  addEventListener('scroll', doors, { passive: true });
  var parade = document.querySelector('.baraat .pic'), walk = document.querySelector('.baraat .walk');
  function march() {
    if (!parade) return; var b = parade.getBoundingClientRect(), vh = innerHeight; if (b.bottom < -60 || b.top > vh + 60) return;
    var p = reduce ? 0.5 : clamp((vh - b.top) / (vh + b.height)); walk.style.setProperty('--go', ((p - 0.5) * 1.5).toFixed(4));
  }
  addEventListener('scroll', march, { passive: true });

  // ---- the envelope: its two doors swing open, a paper-cut palace stands up inside, and the guest travels through
  //      its arches into the palace. Every frame is drawn from the time t, so it can also run backwards: the page
  //      opens with it and closes with it (js/paper.js holds the shared paper shapes). ----
  var arch = Paper.arch, star = Paper.star, dot = Paper.dot, jaali = Paper.jaali, SECONDS = 4.3, GAP = 0.17, CAM_END = 1.72, layers = [], petals = [];
  function clamp(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function part(t, a, b) { return clamp((t - a) / (b - a)); }
  function inOut(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }
  function smooth(p) { return p * p * (3 - 2 * p); }
  function out(p) { return 1 - Math.pow(1 - p, 3); }
  function gold(g) { return Paper.gold(g); }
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
  var IMG = {}; [['a', 'petal-1'], ['b', 'petal-2']].forEach(function (x) { var i = new Image(); i.onload = function () { IMG[x[0]] = i; }; i.src = 'assets/' + x[1] + '.webp'; });

  // o: box (the screen it fills), env, back (silk), cv, inner (the palace page seen through the arches), top, hint, seal
  function Envelope(o) {
    var ctx = o.cv.getContext('2d'), Vw = 1, Vh = 1, dpr = 1, u = 3, ey = 300, paper = null;
    var doorL = o.env.querySelector('.door.left'), doorR = o.env.querySelector('.door.right'), shades = o.env.querySelectorAll('.shade');
    this.size = function () {
      Vw = o.box.clientWidth || innerWidth; Vh = o.box.clientHeight || innerHeight; dpr = Math.min(2, window.devicePixelRatio || 1);
      o.cv.width = Math.round(Vw * dpr); o.cv.height = Math.round(Vh * dpr);
      var topEnd = o.top.offsetTop + o.top.offsetHeight, hint = o.hint.offsetHeight || 60;
      var room = Vh - topEnd - 20 - 20 - hint - Math.max(18, Vh * 0.035);
      u = Math.min(Vw * 0.9, 460, room / 1.34) / 100; ey = topEnd + 20 + u * 67 + Math.max(0, (room - u * 134) * 0.42);
      [o.box, o.back].forEach(function (el) { el.style.setProperty('--u', u + 'px'); el.style.setProperty('--ey', ey + 'px'); });
      o.env.querySelectorAll('.d-name, .d-date b').forEach(function (n) {     // long names and dates get smaller, never cut
        n.style.fontSize = ''; var max = u * (n.className ? 42 : 40), w = n.offsetWidth; if (w > max) n.style.fontSize = (parseFloat(getComputedStyle(n).fontSize) * max / w) + 'px';
      });
    };
    function drawTunnel(t, cam, spread, px, py) {
      if (!paper && Paper.sheet()) paper = ctx.createPattern(Paper.sheet(), 'repeat');
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, o.cv.width, o.cv.height);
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
        if (paper) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = a * 0.55; paper.setTransform(new DOMMatrix().scale(0.12)); ctx.fillStyle = paper; ctx.fill(L.sheet, 'evenodd'); ctx.restore(); }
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


    this.render = function (t) {
      var s = part(t, 0, 0.6), door = inOut(part(t, 0.32, 1.75)), spread = out(part(t, 0.75, 2.3)), cam = CAM_END * smooth(part(t, 1.5, 4.8));
      var px = Vw / 2, py = ey + (Vh / 2 - ey) * smooth(part(t, 1.5, 3)), k1 = cam < 0.94 ? 1 / (1 - cam) : 99;
      // words and seal
      var gone = 1 - part(t, 0, 0.4); o.top.style.opacity = o.hint.style.opacity = gone; o.hint.style.visibility = gone ? '' : 'hidden';
      var press = s < 0.25 ? 1 - 0.09 * Math.sin(s / 0.25 * Math.PI) : 1 + 0.85 * out((s - 0.25) / 0.75);
      o.seal.style.transform = 'translateY(' + (-u * 7 * Math.max(0, s - 0.25)) + 'px) scale(' + press + ') rotate(' + (-16 * Math.max(0, s - 0.25)) + 'deg)';
      o.seal.style.opacity = 1 - part(s, 0.45, 1); o.seal.style.visibility = s >= 1 ? 'hidden' : '';
      // the doors
      var th = 158 * door, sh = 0.34 * Math.sin(Math.min(th, 90) * Math.PI / 180);
      doorL.style.transform = 'rotateY(' + -th + 'deg)'; doorR.style.transform = 'rotateY(' + th + 'deg)';
      shades.forEach(function (e) { e.style.opacity = sh; });
      o.env.style.transform = t > 0 ? 'translateY(' + (py - ey) + 'px) scale(' + Math.min(k1, 30) + ')' : '';
      o.env.style.visibility = k1 > 4 ? 'hidden' : '';
      o.back.style.transform = t > 0 ? 'translateY(' + (py - ey) + 'px) scale(' + Math.min(k1, 30) + ')' : '';
      o.back.style.visibility = 97 * u * k1 > Vw && 130 * u * k1 > Vh && Math.abs(py - Vh / 2) < 1 || k1 > 6 ? 'hidden' : '';
      drawTunnel(t, cam, spread, px, py);
      // the real first page, seen small through the last arch, grows to its full size
      if (t > 0) {
        var z4 = 1 + 3 * GAP * spread - cam, k4 = z4 > 0.02 ? 1 / z4 : 50, W4 = 92, H4 = 100;
        var need = Math.max(W4 * u * k4 / Vw, H4 * u * k4 / Vh) * 1.05, base = Math.max(W4 * u / 1.51 / Vw, H4 * u / 1.51 / Vh) * 1.05;
        var kh = Math.min(1, Math.max(need, base + (1 - base) * smooth(part(t, 1.6, 3.95)))), left = 1 - clamp((kh - base) / (1 - base));
        var slack = Math.max(0, (Vh * kh - H4 * u * k4) / 2 - 6);                       // the names sit above the middle of the page: bring them into the arch
        var ty = (py + 2 * u * k4 - Vh / 2 + Math.min(slack, 0.02 * Vh * kh)) * left, hx = 48.6 * u * k1 / kh, hy = 65.4 * u * k1 / kh, midY = Vh / 2 + (py - Vh / 2 - ty) / kh;
        o.inner.style.zIndex = 45; o.inner.style.transformOrigin = '50% ' + Vh / 2 + 'px'; o.inner.style.transform = 'translateY(' + ty + 'px) scale(' + kh + ')';
        var H = o.inner.offsetHeight, ix = Math.max(0, Vw / 2 - hx), it = Math.max(0, midY - hy), ib = Math.max(0, H - (midY + hy));
        o.inner.style.clipPath = 'inset(' + it + 'px ' + ix + 'px ' + ib + 'px ' + ix + 'px)';
      }
      if (o.hides) o.inner.style.visibility = t > 0 ? '' : 'hidden';
    };
  }

  var gate = $('gate'), back = $('gate-back'), seal = $('seal'), hero = document.querySelector('.hero'), opened = false, raf = 0, t0 = 0;
  var opening = new Envelope({ box: gate, back: back, env: $('env'), cv: $('tunnel'), inner: hero, top: $('gate-top'), hint: $('gate-hint'), seal: seal });
  function frame(now) { var t = (now - t0) / 1000; if (t > 1.6) t = 1.6 + (t - 1.6) * 0.73; if (gate.hidden) return; if (t >= SECONDS) { finishGate(); return; } opening.render(t); heroWords(part(t, 3.2, 4)); raf = requestAnimationFrame(frame); }
  function heroWords(v) { hero.querySelectorAll('.shloka, .hero-text, .hang-f').forEach(function (e) { e.style.opacity = v; }); }      // the palace first, then the names
  function finishGate() {
    if (gate.hidden) return;
    cancelAnimationFrame(raf); gate.hidden = back.hidden = true; document.body.classList.remove('gated');
    ['zIndex', 'transform', 'transformOrigin', 'clipPath'].forEach(function (k) { hero.style[k] = ''; }); heroWords('');
    doors(); march(); farewell();
  }
  function playHero() { videos.forEach(function (v) { if (v.closest('.hero') && getComputedStyle(v).display !== 'none') { loadVideo(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); } }); }
  function openEnvelope(fast) {
    if (opened) return; opened = true; gate.classList.add('open');
    if (!playing) toggleMusic();
    playHero();
    if (fast || reduce || document.hidden) { gate.classList.add('gone'); back.classList.add('gone'); document.body.classList.remove('gated'); setTimeout(finishGate, 720); return; }
    t0 = performance.now(); raf = requestAnimationFrame(frame);
    setTimeout(finishGate, (1.6 + (SECONDS - 1.6) / 0.73) * 1000 + 500);                          // even if the page is put aside half-way
  }
  // ---- the farewell: scrolling walks back out through the arches, the doors close and the seal is set ----
  var end = $('farewell'), endStage = $('last-stage'), closing = new Envelope({ box: endStage, back: $('last-back'), env: $('last-env'), cv: $('last-tunnel'), inner: $('last-palace'), top: $('last-top'), hint: $('last-hint'), seal: $('last-seal'), hides: true });
  function farewell() {
    if (reduce) { closing.render(0); return; }
    var b = end.getBoundingClientRect(); if (b.top > innerHeight + 40) return;
    var p = clamp(-b.top / Math.max(1, b.height - endStage.clientHeight)), t = SECONDS * (1 - part(p, 0.05, 0.93));
    closing.render(t); $('last-words').style.opacity = part(t, 3.0, 3.6); night.run(t > 1.7 && b.bottom > 0);
  }
  addEventListener('scroll', farewell, { passive: true });

  // ---- the palace at night: fireworks behind the pavilion, and every lamp flickers ----
  var night = (function () {
    var sky = $('sky'), lights = $('lights'), a = sky.getContext('2d'), b = lights.getContext('2d'), dpr = 1, box = null, on = false, raf = 0, sparks = [], next = 0, last = 0, stars = [], spot = null;
    var LAMPS = [[0.307, 0.745, 0.8], [0.242, 0.776, 1], [0.687, 0.765, 0.8], [0.774, 0.783, 1], [0.185, 0.9, 1.7], [0.825, 0.92, 1.7]];
    var ROW = [0.235, 0.765, 0.706, 11, 0.03], SKY = [0.26, 0.74, 0.215, 0.4], INK = ['255,214,132', '255,170,120', '255,236,200', '246,130,150'];
    function halo() { var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,220,150,.9)'); g.addColorStop(0.3, 'rgba(255,180,90,.34)'); g.addColorStop(1, 'rgba(255,170,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; }
    function at(m) {
      box = m; dpr = Math.min(2, window.devicePixelRatio || 1); var W0 = endStage.clientWidth, H0 = endStage.clientHeight; [sky, lights].forEach(function (c) { c.width = Math.round(W0 * dpr); c.height = Math.round(H0 * dpr); });
      var z = SKY; stars = []; for (var i = 0; i < 46; i++) stars.push([z[0] + (z[1] - z[0]) * ((i * 0.6180339) % 1), z[2] + (z[3] - z[2]) * ((i * 0.7548776) % 1), 0.4 + (i % 5) * 0.22, i]); draw(performance.now());
    }
    function burst(now) {
      var z = SKY, x = box.x + box.w * (z[0] + (z[1] - z[0]) * (0.1 + Math.random() * 0.8)), y = box.y + box.h * (z[2] + (z[3] - z[2]) * (0.12 + Math.random() * 0.42)), n = 38, ink = INK[Math.random() * 4 | 0], v = box.w * 0.15 * (0.75 + Math.random() * 0.5);
      for (var i = 0; i < n; i++) { var g = i / n * 6.283 + Math.random() * 0.2, s = v * (i % 3 ? 0.78 + Math.random() * 0.3 : 0.35 + Math.random() * 0.25); sparks.push({ x: x, y: y, vx: Math.cos(g) * s, vy: Math.sin(g) * s, t: now, ink: ink, life: 1.15 + Math.random() * 0.75, r: 0.6 + Math.random() * 0.6 }); }
    }
    function draw(now) {
      if (!box) return; var i, p, t; spot = spot || halo();
      a.setTransform(dpr, 0, 0, dpr, 0, 0); a.clearRect(0, 0, sky.width, sky.height);
      stars.forEach(function (s) { a.fillStyle = 'rgba(255,244,220,' + (0.35 + 0.45 * Math.abs(Math.sin(now / 1400 + s[3]))).toFixed(2) + ')'; a.beginPath(); a.arc(box.x + s[0] * box.w, box.y + s[1] * box.h, s[2] * 0.9, 0, 7); a.fill(); });
      // the pavilion is lit from inside: warm light behind its open windows
      [[0.375, 0.402], [0.445, 0.402], [0.5, 0.402], [0.555, 0.402], [0.63, 0.402]].forEach(function (q, n) { var r = box.w * 0.048; a.globalAlpha = 0.86 + 0.14 * Math.sin(now / 380 + n * 1.7); for (var g = 0; g < 2; g++) a.drawImage(spot, box.x + q[0] * box.w - r, box.y + q[1] * box.h - r, 2 * r, 2 * r); }); a.globalAlpha = 1;
      sparks = sparks.filter(function (q) { return now - q.t < q.life * 1000; });
      a.lineCap = 'round'; a.globalCompositeOperation = 'lighter';
      function pos(q, s) { s = Math.max(0, s); var d = 1 - Math.pow(1 - Math.min(1, s / 1.7), 3.4); return [q.x + q.vx * d, q.y + q.vy * d + 15 * s * s]; }
      for (i = 0; i < sparks.length; i++) {          // a bright head, and a tail that thins out behind it
        p = sparks[i]; t = (now - p.t) / 1000; var f = 1 - t / p.life, h = pos(p, t), q = pos(p, t - 0.26), g = a.createLinearGradient(q[0], q[1], h[0], h[1]);
        f = Math.min(1, f * 1.8) * (f < 0.45 ? 0.6 + 0.4 * Math.sin(now / 38 + i * 2.4) : 1);
        g.addColorStop(0, 'rgba(' + p.ink + ',0)'); g.addColorStop(1, 'rgba(' + p.ink + ',' + (f * 0.8).toFixed(2) + ')');
        a.strokeStyle = g; a.lineWidth = 1.1 * p.r + 0.3; a.beginPath(); a.moveTo(q[0], q[1]); a.lineTo(h[0], h[1]); a.stroke();
        a.fillStyle = 'rgba(255,246,222,' + f.toFixed(2) + ')'; a.beginPath(); a.arc(h[0], h[1], p.r * 1.15, 0, 7); a.fill();
        if (t < 0.22 && i % 38 === 0) { var fr = box.w * 0.1 * (1 - t); a.globalAlpha = 1 - t / 0.22; a.drawImage(spot, p.x - fr, p.y - fr, 2 * fr, 2 * fr); a.globalAlpha = 1; }
      }
      a.globalCompositeOperation = 'source-over';
      b.setTransform(dpr, 0, 0, dpr, 0, 0); b.clearRect(0, 0, lights.width, lights.height); var u = Math.min(box.w, box.h) * 0.052;
      function lamp(x, y, r, n) { b.globalAlpha = 0.34 + 0.3 * Math.sin(now / 260 + n * 2.1) * Math.sin(now / 410 + n * 1.3) + 0.12; b.drawImage(spot, box.x + x * box.w - r, box.y + y * box.h - r, 2 * r, 2 * r); }
      LAMPS.forEach(function (q, n) { lamp(q[0], q[1] - 0.004, u * q[2] * 1.5, n); });
      var R = ROW; for (i = 0; i < R[3]; i++) lamp(R[0] + (R[1] - R[0]) * i / (R[3] - 1), R[2], Math.min(box.w, box.h) * R[4] * 1.5, i + 20);
      b.globalAlpha = 1;
    }
    function loop(now) { if (!on) { raf = 0; return; } raf = requestAnimationFrame(loop); if (now - last < 30) return; last = now; if (now > next) { burst(now); next = now + 480 + Math.random() * 620; } draw(now); }
    return { at: at, run: function (yes) { on = yes && !reduce; if (on && !raf) raf = requestAnimationFrame(loop); } };
  })();
  // the music button steps aside while the guest reads on, and returns on the way up
  var lastY = 0, rest = 0;
  function stepAside() { if (scrollY > innerHeight * 0.5) $('music').classList.add('away'); }
  addEventListener('scroll', function () { var y = scrollY; if (Math.abs(y - lastY) < 6) return; $('music').classList.toggle('away', y > lastY && y > innerHeight * 0.5); lastY = y; clearTimeout(rest); rest = setTimeout(stepAside, 2600); }, { passive: true });

  // the palace stands behind three paper arches, at dawn on the first screen and at night in the farewell. Its spires, its mist and the
  // lotus pool are at fixed heights of the picture (0.207, 0.386, 0.7), so the words always stand in the mist: --y1 to --y2
  function stage(el, cv, night) {
    var W0 = el.clientWidth, H0 = el.clientHeight, wide = W0 >= 900, A = Math.min(W0 * 0.8, H0 * (wide ? 0.66 : 0.62), 640), u = A / 80, head = wide ? Math.max(56, Math.min(92, H0 * 0.076)) : Math.max(62, Math.min(96, H0 * 0.095));
    var pw = A / 0.915, ph = pw * 2974 / 1021, spire = head + 5.2 * u + Math.max(12, H0 * (wide ? 0.014 : 0.045)), top = Math.min(0, spire - 0.207 * ph); if (top + ph < H0) { ph = H0 - top; pw = ph * 1021 / 2974; }
    var y1 = top + 0.386 * ph, y2 = Math.min(top + 0.7 * ph, H0 - (night ? 40 : wide ? 92 : 82)), k = Math.max(0.7, Math.min(1.3, (y2 - y1) / 300)), niche = null;
    var side = (W0 / 2 - 48 * u) / u; if (side * u > 190) niche = { cx: 48 + side / 2 - 1, w: Math.min(side * 0.56, 40), top: head / u + 17 };
    var a = Paper.facade(cv, W0, H0, { u: u, head: head, niche: niche, night: night }), S = { '--y1': y1, '--y2': y2, '--head': head, '--a': A, '--pw': pw, '--ph': ph, '--pt': top, '--ly': a.spring * u - 0.9 * a.rise * u * 0.56 };
    if (niche) { S['--nx'] = niche.cx * u; S['--ny'] = (niche.top + 3) * u; S['--nw'] = niche.w * u; }
    for (var n in S) el.style.setProperty(n, S[n].toFixed(1) + 'px'); el.style.setProperty('--k', k.toFixed(3)); el.classList.toggle('wide', !!niche); front = A;
    var w = pw / 0.54, h = ph / 0.885; return { x: W0 / 2 - pw * 0.4972 - 0.235 * w, y: top - 0.1 * h, w: w, h: h };      // where the whole palace picture would lie (for the night lights)
  }
  var front = 300;

  // long names: every place the couple is written large shrinks until it fits, never cut and never wider than the phone
  function fitNames() {
    document.querySelectorAll('.names, .letter-name, .last-tag, .last-names').forEach(function (el) {
      var top = el.matches('.names, .last-names'); el.style.fontSize = '';
      function width() {
        var lo = 1e9, hi = -1e9, walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, r = document.createRange();
        while ((n = walk.nextNode())) { if (!n.data.trim()) continue; r.selectNodeContents(n); [].forEach.call(r.getClientRects(), function (b) { lo = Math.min(lo, b.left); hi = Math.max(hi, b.right); }); }
        return hi - lo;
      }
      if (!top) el.style.whiteSpace = 'nowrap';
      var room = top ? front * 0.9 : Math.min(el.clientWidth, document.documentElement.clientWidth - 56), size = parseFloat(getComputedStyle(el).fontSize), w = width();
      if (w <= room || room < 60) return;
      el.style.fontSize = Math.max(size < 16 ? 9 : 16, size * room / w * 0.98) + 'px';
    });
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  function sizeAll() {
    stage(hero, $('front'), false); night.at(stage($('last-palace'), $('last-front'), true));
    if (!gate.hidden) opening.size(); closing.size();
  }
  scrollTo(0, 0); makeLayers(); sizeAll(); fitNames(); opening.render(0); closing.render(0);
  Paper.whenReady(function () {                                          // the paper front of the first screen and the letters
    sizeAll();
    document.querySelectorAll('[data-paper]').forEach(function (el) { Paper.panel(el, el.getAttribute('data-paper')); });
    document.querySelectorAll('[data-window]').forEach(function (el) { Paper.windowIn(el, el.getAttribute('data-window')); });
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!opened) sizeAll(); else closing.size(); fitNames(); farewell(); });
  addEventListener('resize', function () { sizeAll(); doors(); if (!opened) opening.render(0); if (!opened || gate.hidden) fitNames(); farewell(); });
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
