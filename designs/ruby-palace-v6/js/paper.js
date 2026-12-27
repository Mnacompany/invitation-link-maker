/* Ruby Palace — the paper kit: palace arches, letters and the calendar niche, cut and layered in code.
   Used by the envelope (main.js), the letters and the calendar.
   A drawing works in units: the piece is always 100 units wide, 0 is its middle, y runs down from its top edge. */
window.Paper = (function () {
  'use strict';
  var Q = Math.min(2, window.devicePixelRatio || 1), GOLD = ['#f8e6b6', '#c89b4c', '#f3dc9f', '#a97a33', '#ecd08e'];
  var sheet = new Image(), ready = false, waiting = [], IMG = {}, left = 1;
  function done() { if (--left) return; ready = true; waiting.forEach(function (f) { f(); }); waiting = []; }
  function need(im, src) { im.onload = im.onerror = done; im.src = src; }
  left++; IMG['bed-ruby'] = new Image(); need(IMG['bed-ruby'], 'assets/flowers/bed-ruby.webp');
  need(sheet, 'assets/paper-sheet.webp');

  // ---------- shapes ----------
  function arch(cx, w, top, bottom, n, rk) {                       // a cusped (many-leafed) palace arch
    var h = w / 2, rise = w * (rk || 0.64), spring = top + rise, pts = [], i, s, a;
    for (i = 0; i < n; i++) { a = i / n * Math.PI / 2; pts.push([h * Math.cos(a), spring - rise * 0.9 * Math.sin(a)]); }
    s = 'M' + (cx - h) + ',' + bottom + 'L' + (cx - h) + ',' + spring;
    function hop(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1]) * 0.56; }
    for (i = 1; i < n; i++) s += 'A' + hop(pts[i - 1], pts[i]) + ',' + hop(pts[i - 1], pts[i]) + ',0,0,1,' + (cx - pts[i][0]) + ',' + pts[i][1];
    var l = pts[n - 1];
    s += 'Q' + (cx - l[0] * 0.35) + ',' + (l[1] - rise * 0.1) + ',' + cx + ',' + top + 'Q' + (cx + l[0] * 0.35) + ',' + (l[1] - rise * 0.1) + ',' + (cx + l[0]) + ',' + l[1];
    for (i = n - 2; i >= 0; i--) s += 'A' + hop(pts[i + 1], pts[i]) + ',' + hop(pts[i + 1], pts[i]) + ',0,0,1,' + (cx + pts[i][0]) + ',' + pts[i][1];
    return { d: s + 'L' + (cx + h) + ',' + bottom + 'Z', cusps: pts.slice(1), cx: cx, h: h, spring: spring, rise: rise, bottom: bottom, top: top };
  }
  function star(x, y, r) { return 'M' + x + ',' + (y - r) + 'Q' + x + ',' + y + ',' + (x + r) + ',' + y + 'Q' + x + ',' + y + ',' + x + ',' + (y + r) + 'Q' + x + ',' + y + ',' + (x - r) + ',' + y + 'Q' + x + ',' + y + ',' + x + ',' + (y - r) + 'Z'; }
  function dot(x, y, r) { return 'M' + (x - r) + ',' + y + 'a' + r + ',' + r + ',0,1,0,' + 2 * r + ',0a' + r + ',' + r + ',0,1,0,' + -2 * r + ',0Z'; }
  function rect(x0, y0, x1, y1) { return 'M' + x0 + ',' + y0 + 'H' + x1 + 'V' + y1 + 'H' + x0 + 'Z'; }
  function gold(g) { [0, 0.28, 0.5, 0.72, 1].forEach(function (p, i) { g.addColorStop(p, GOLD[i]); }); return g; }

  // ---------- drawing helpers (c = canvas context already in units, c.u = pixels per unit) ----------
  function shadow(c, blur, dy, a) { c.shadowColor = 'rgba(44,8,18,' + a + ')'; c.shadowBlur = blur * c.u; c.shadowOffsetY = dy * c.u; }
  function flat(c) { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; }
  function goldOf(c, h) { return gold(c.createLinearGradient(-46, 0, 46, h)); }
  function grain(c, path, rule, a) {                                // the sheet's own handmade texture
    if (!ready) return;
    var p = c.createPattern(sheet, 'repeat'); p.setTransform(new DOMMatrix().scale(0.12));
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = a; c.fillStyle = p; c.fill(path, rule); c.restore();
  }
  function cut(c, d, near, far, h, blur, dy, sh) {                  // one sheet of paper with its shadow
    var p = new Path2D(d), g = c.createRadialGradient(0, h * 0.42, 12, 0, h * 0.42, Math.max(70, h * 0.72));
    g.addColorStop(0, near); g.addColorStop(1, far);
    c.save(); shadow(c, blur, dy, sh); c.fillStyle = g; c.fill(p, 'evenodd'); c.restore(); grain(c, p, 'evenodd', 0.7);
  }
  function line(c, d, w, h) { c.strokeStyle = goldOf(c, h); c.lineWidth = w; c.lineJoin = 'round'; c.stroke(new Path2D(d)); }

  function put(c, name, x, y, w, flip) {                            // a real flower piece: its middle at x, its top at y, w units wide
    var im = IMG[name]; if (!im || !im.naturalWidth) return 0; var h = w * im.naturalHeight / im.naturalWidth;
    c.save(); shadow(c, 1.5, 1, 0.42); c.translate(x, y); if (flip) c.scale(-1, 1); c.imageSmoothingQuality = 'high'; c.drawImage(im, -w / 2, 0, w, h); c.restore(); return h;
  }
  function bed(c, name, h, w) { put(c, name, 0, h - w * 0.209, w); }

  function canvas(host, W, H, pad, cls) {
    var e = document.createElement('canvas'); e.className = cls; e.width = Math.round((W + 2 * pad) * Q); e.height = Math.round((H + 2 * pad) * Q);
    e.style.cssText = 'left:' + -pad + 'px;top:' + -pad + 'px;width:' + (W + 2 * pad) + 'px;height:' + (H + 2 * pad) + 'px'; e.setAttribute('aria-hidden', 'true'); host.appendChild(e);
    var c = e.getContext('2d'), u = W / 100; c.u = u * Q; c.reset2 = function () { c.setTransform(u * Q, 0, 0, u * Q, (W / 2 + pad) * Q, pad * Q); }; c.reset2(); return c;
  }
  // the pierced stone screen (jaali) around the arches
  function jaali(arches, step, r, minX, maxX, minY, maxY, pad, skip) {
    var s = '', row = 0;
    for (var y = minY; y <= maxY; y += step / 2, row++) for (var x = -Math.ceil(maxX / step) * step + (row % 2 ? step / 2 : 0); x <= maxX; x += step) {
      if (Math.abs(x) > maxX || Math.abs(x) < minX || skip && skip(x, y)) continue;
      var clear = arches.every(function (a) {
        var dx = Math.abs(x - a.cx);
        if (y > a.spring) return dx > a.h + pad;
        return Math.pow(dx / (a.h + pad), 2) + Math.pow((a.spring - y) / (a.rise + pad), 2) > 1;
      });
      if (clear) s += row % 2 ? dot(x, y, r * 0.42) : star(x, y, r);
    }
    return s;
  }
  // the first screen: three paper arches stand in front of the palace. g: u (one unit in px), head (top of the first arch in px), niche (cx, w, top in units) on wide screens
  function facade(e, W, H, g) {
    var K = g.night ? [['#d99a92', '#6d2f52'], ['#8d3359', '#4a1536'], ['#64153c', '#26071c']] : [['#fbe3d3', '#dba09a'], ['#c75672', '#8a2346'], ['#9c2549', '#5c0e27']];
    var u = g.u, h = H / u, R = W / 2 / u + 3, T = g.head / u, RK = 0.46, c = e.getContext('2d'), far = Math.max(70, R);
    e.width = Math.round(W * Q); e.height = Math.round(H * Q); c.u = u * Q; c.setTransform(u * Q, 0, 0, u * Q, W / 2 * Q, 0);
    function hole(w, dy, inset) {
      var L = [arch(0, w, T + dy, h + 9, 6, RK)]; if (g.niche) [-1, 1].forEach(function (s) { L.push(arch(s * g.niche.cx, g.niche.w - inset * 2, g.niche.top + inset * 1.1, h + 9, 4, 0.56)); }); return L;
    }
    var A = hole(80, 5.2, 5), B = hole(86, 2.6, 2.5), C = hole(92, 0, 0), M = [arch(0, 96.4, T - 2.7, h + 9, 6, RK)];
    function join(L) { return L.map(function (a) { return a.d; }).join(''); }
    function layer(L, near, dark, holes) {
      var d = rect(-R, -6, R, h + 6) + join(L) + (holes || ''), p = new Path2D(d), f = c.createRadialGradient(0, h * 0.3, 16, 0, h * 0.4, far); f.addColorStop(0, near); f.addColorStop(1, dark);
      c.save(); shadow(c, 3.2, 1.3, 0.55); c.fillStyle = f; c.fill(p, 'evenodd'); c.restore(); grain(c, p, 'evenodd', 0.6); line(c, join(L), 0.62, h); if (holes) line(c, holes, 0.2, h);
    }
    if (g.niche) [-1, 1].forEach(function (s) {                    // warm light inside the two side windows
      var n = g.niche, p = new Path2D(arch(s * n.cx, n.w - 8, n.top + 4, h + 9, 4, 0.56).d), f = c.createRadialGradient(s * n.cx, n.top + n.w * 1.15, 1, s * n.cx, n.top + n.w * 1.15, n.w * 1.5);
      f.addColorStop(0, '#fff3d6'); f.addColorStop(0.35, '#f7cfa2'); f.addColorStop(1, '#a8485a'); c.fillStyle = f; c.fill(p); grain(c, p, 'nonzero', 0.6);
    });
    var head = function (x, y) { return y < T + 1 && Math.abs(x) < 30; };
    layer(A, K[0][0], K[0][1]);
    layer(B, K[1][0], K[1][1]);
    layer(C, K[2][0], K[2][1], jaali(M.concat(g.niche ? [arch(-g.niche.cx, g.niche.w + 5, g.niche.top - 3, h + 9, 4, 0.56), arch(g.niche.cx, g.niche.w + 5, g.niche.top - 3, h + 9, 4, 0.56)] : []), 6.4, 2.25, 0, R - 5, 3.4, M[0].spring + (g.niche ? 4 : -4), 3, head));
    line(c, M[0].d, 0.3, h); c.fillStyle = goldOf(c, h);
    [A, B, C].forEach(function (L) { var s = ''; L[0].cusps.forEach(function (q) { s += dot(q[0], q[1], 0.85) + dot(-q[0], q[1], 0.85); }); c.fill(new Path2D(s)); });
    return A[0];
  }
  // the two letters (a raised ivory sheet) and the calendar niche (an arch cut into the page)
  function panel(el, kind) {
    var w0 = 0, h0 = 0;
    function draw() {
      var W = el.clientWidth, H = el.clientHeight; if (!W || W === w0 && Math.abs(H - h0) < 1) return; w0 = W; h0 = H;
      var old = el.querySelector(':scope > canvas'); if (old) old.remove();
      var h = H / (W / 100), rk = 0.3, c = canvas(el, W, H, Math.max(34, Math.round(W * 0.15)), 'sheet');
      if (kind === 'letter') {
        var A = arch(0, 98, 1, h - 1, 9, rk), B = arch(0, 91.5, 5, h - 4.4, 9, rk), D = arch(0, 88.6, 7, h - 6, 9, rk);
        cut(c, A.d, '#fffcf5', '#f7ecd8', h, 8, 5, 0.5); line(c, A.d, 0.5, h); line(c, B.d, 0.75, h); line(c, D.d, 0.24, h);
        if (!el.classList.contains('reply')) bed(c, 'bed-ruby', h - 5.2, 84);
      } else {
        [[arch(0, 98, 1, h - 1, 9, rk), '#d98a92', '#b85a6e'], [arch(0, 92, 4.6, h - 4, 9, rk), '#f0c3b8', '#dd9c9b'], [arch(0, 86, 8.2, h - 7, 9, rk), '#fdf1e6', '#f6ddcf']].forEach(function (s) {
          var p = new Path2D(s[0].d), g = c.createRadialGradient(0, h * 0.45, 10, 0, h * 0.45, h * 0.62); g.addColorStop(0, s[1]); g.addColorStop(1, s[2]);
          c.save(); c.fillStyle = g; c.fill(p); grain(c, p, 'nonzero', 0.8); c.clip(p);
          c.save(); shadow(c, 3.4, 2, 0.62); c.fillStyle = '#5a1020'; c.fill(new Path2D(rect(-90, -40, 90, h + 40) + s[0].d), 'evenodd'); c.restore();     // the shadow the page throws into the hole
          c.restore(); line(c, s[0].d, 0.55, h);
        });
      }
      el.insertBefore(c.canvas, el.firstChild);
    }
    draw(); if (window.ResizeObserver) new ResizeObserver(draw).observe(el); return draw;
  }

  // a picture seen through a window cut into the page: two paper sheets step back towards it. The page itself is the front sheet
  var ROOM = { day: ['#f0c3b8', '#d98a92'], night: ['#6d3160', '#b06a86'], hall: ['#7c1738', '#c4566f'], venue: ['#eec0b4', '#c9718a'] };
  function windowIn(el, room) {
    var w0 = 0, h0 = 0, view = el.querySelector('.seen');
    function draw() {
      var W = el.clientWidth, H = el.clientHeight; if (!W || W === w0 && Math.abs(H - h0) < 1) return; w0 = W; h0 = H;
      var old = el.querySelector(':scope > canvas'); if (old) old.remove();
      var c = canvas(el, W, H, 12, 'cutout'), h = H / (W / 100), rk = Math.min(0.5, h * 0.42 / 94), K = ROOM[room], u = W / 100;
      var n = W > 800 ? 12 : 7, m = Math.min(1, 560 / W), s1 = 2.7 * m, s2 = 5.3 * m, lw = Math.min(0.5, 2.5 / u), all = rect(-60, -20, 60, h + 20);
      var O = arch(0, 94, 1.4, h - 1.4, n, rk), A = arch(0, 94 - 2 * s1, 1.4 + s1 * 1.18, h - 1.4 - s1, n, rk), B = arch(0, 94 - 2 * s2, 1.4 + s2 * 1.2, h - 1.4 - s2, n, rk);
      view.style.clipPath = 'path("' + inPx(arch(50, 94 - 2 * s2 + 1, 1.4 + s2 * 1.2 - 0.5, h - 1.4 - s2 + 0.5, n, rk).d, u) + '")';
      c.save(); c.clip(new Path2D(O.d));
      [[B, K[1]], [A, K[0]]].forEach(function (s) { var p = new Path2D(all + s[0].d); c.save(); shadow(c, 3.2 * m, 1.8 * m, 0.6); c.fillStyle = s[1]; c.fill(p, 'evenodd'); c.restore(); grain(c, p, 'evenodd', 0.8); line(c, s[0].d, lw, h); });
      c.save(); shadow(c, 3.2 * m, 1.8 * m, 0.55); c.fillStyle = '#5a1020'; c.fill(new Path2D(all + O.d), 'evenodd'); c.restore(); c.restore();
      line(c, O.d, lw * 1.2, h); c.fillStyle = goldOf(c, h);
      [O, A, B].forEach(function (L, i) { var s = '', r = (0.72 - i * 0.12) * m; L.cusps.forEach(function (q) { s += dot(q[0], q[1], r) + dot(-q[0], q[1], r); }); c.fill(new Path2D(s)); });
    }
    draw(); if (window.ResizeObserver) new ResizeObserver(draw).observe(el); return draw;
  }
  function inPx(d, u) {                                             // the same outline in CSS pixels
    return d.replace(/A([^A-Z]+)/g, function (m, a) { var n = a.split(','); return 'A' + n[0] * u + ',' + n[1] * u + ',0,0,1,' + n[5] * u + ',' + n[6] * u; })
      .replace(/([MLQ])([^A-Z]+)/g, function (m, k, a) { return k + a.split(',').map(function (n) { return n * u; }).join(','); });
  }

  return { arch: arch, windowIn: windowIn, star: star, dot: dot, gold: gold, jaali: jaali, facade: facade, panel: panel, whenReady: function (f) { if (ready) f(); else waiting.push(f); }, sheet: function () { return ready ? sheet : null; } };
})();
