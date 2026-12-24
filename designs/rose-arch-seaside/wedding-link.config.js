/* Rose Arch Seaside (invitationmedia.in "Sinita & Chethan" baby shower, Lovable + Vite + React Router; Sunday
   16 August 2026, 10:30 AM, Bangalore) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   Link values: groom = the father-to-be (template Chethan), bride = the mother-to-be (template Sinita), date = the
   baby shower day. The page shows the mother-to-be first, as the template does.
   Follows the link: the names over the intro film and in the hero ("Sinita and Chethan"), the parents-to-be on the
   family card (full names "Sinita Roberts" / "Chethan Shivaram" become the link's names), the countdown line, the
   event card's weekday and date, the countdown itself (sites json: it now counts to the link's day 10:30 AM IST for
   every guest - the template's own sum depended on the guest's time zone), the tab title; the painted "SC" wax seal
   of the intro film and the painted card of the announcement photo (both below).
   Stays the template's: the grandparents' names, the time, venue, address and map link, the photos, the venue
   drawing (it shows a hotel named "THE PENINSULA"), the ultrasound print's own date (16/03/2026, tiny).
   Head (sites json): neutral title and description, Lovable's author / X tags and share picture removed, the gold
   heart icon instead of the "SC" seal icon. Admin pages /admin and /admin/dashboard removed and the maker's database
   address and key emptied (sites json); the page has no RSVP, form or WhatsApp button.
   The page draws its text in the browser (no pre-rendered HTML), so no hydrate step is needed. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-08-16',          // the baby shower (Sunday)
    groom: ['Chethan'],
    bride: ['Sinita'],
    rules: [
      ['Sinita Roberts', '{bride}'],
      ['Chethan Shivaram', '{groom}'],
      ['16 August 2026', '{D} {Month} {YYYY}'],          // "Until 16 August 2026" and the event card
      { find: 'Sunday,', to: '{Day},', exact: true }      // event card weekday ("SUNDAY," + line break + date)
    ],
    title: ['{bride} & {groom} \u2013 Baby Shower', '{bride} & Chethan \u2013 Baby Shower',
      'Sinita & {groom} \u2013 Baby Shower'],
    // the big names over the film and in the hero are kept on one line by the template; longer names than
    // "Sinita and Chethan" ran off a phone screen, so they may wrap (template-length names still fit on one line)
    css: '.whitespace-nowrap.text-5xl.drop-shadow-sm{white-space:normal!important;max-width:calc(100vw - 2rem);' +
      'margin-left:auto;margin-right:auto;text-wrap:balance}'
  };

  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  // ---- 1. The intro film's wax seal ----
  // The film (720x1280, 30 frames a second) opens on a green wax seal with "SC" pressed in; the seal moves up and,
  // as the flap folds back, gets flatter until it leaves the top edge at frame 100. Measured on every frame: the
  // seal's centre (x 353, y below) and its height (its width stays 286). With a name in the link the seal's inner
  // field is covered by a disc in the wax colour with the new initials pressed in, squashed and moved with the seal,
  // frame by frame (requestVideoFrameCallback where the browser has it). Added outside React's elements.
  var SEAL_X = 353, SEAL_W = 286, FIELD = 0.75;    // the disc covers 75% of the seal (the letters reach ~66%)
  var SEAL_Y = [715, 714, 713, 712, 712, 710, 708, 705, 703, 700, 698, 693, 691, 688, 684, 680, 676, 673, 669, 665, 662,
    658, 654, 651, 648, 643, 641, 636, 634, 631, 629, 626, 624, 621, 620, 619, 618, 618, 617, 616, 615, 612, 610, 607, 602,
    597, 593, 587, 580, 574, 566, 558, 549, 541, 532, 523, 513, 503, 493, 482, 471, 459, 448, 435, 425, 413, 402, 391, 377,
    363, 352, 336, 323, 310, 297, 285, 270, 255, 242, 229, 215, 202, 188, 175, 160, 145, 134, 119, 106, 93, 78, 66, 53, 41,
    29, 17, 5, -8, -20, -33];
  var SEAL_H = [298, 296, 298, 296, 296, 296, 296, 294, 294, 292, 292, 290, 290, 288, 288, 284, 284, 282, 282, 278, 280,
    276, 276, 274, 276, 274, 274, 272, 272, 270, 270, 268, 268, 266, 268, 266, 264, 264, 266, 264, 266, 264, 264, 262, 260,
    258, 258, 254, 252, 252, 252, 248, 246, 242, 240, 234, 234, 230, 226, 224, 222, 214, 212, 206, 202, 198, 196, 198, 190,
    186, 184, 176, 174, 168, 166, 162, 156, 150, 148, 142, 138, 136, 128, 122, 120, 114, 112, 106, 104, 98, 92, 88, 86, 82,
    78, 74, 70, 66, 62, 58];

  function seal() {
    var W = window.WL;
    if (!W) return setTimeout(seal, 100);
    if (!W.groom && !W.bride) return;
    var v = document.querySelector('video[src*="3.mp4"]');
    if (!v) return setTimeout(seal, 100);
    var letters = (W.bride ? W.bride.charAt(0).toUpperCase() : 'S') + (W.groom ? W.groom.charAt(0).toUpperCase() : 'C');
    var disc = document.createElement('div'), txt = document.createElement('span');
    disc.setAttribute('data-wedding-link', ''); disc.setAttribute('aria-hidden', 'true');
    disc.style.cssText = 'position:fixed;left:0;top:0;z-index:51;pointer-events:none;border-radius:50%;display:flex;' +
      'align-items:center;justify-content:center;box-sizing:border-box;will-change:transform;' +
      'background:radial-gradient(circle at 44% 40%,#acb579 0,#a1ab6c 38%,#95a062 70%,#87924f 92%,#7c8746 100%);' +
      'box-shadow:inset 0 0 0 1.5px rgba(96,106,52,.55),inset 2px 3px 5px rgba(238,242,206,.35),' +
      'inset -3px -4px 7px rgba(70,80,36,.35),0 0 2px 1px rgba(125,136,74,.6)';
    txt.textContent = letters;
    txt.style.cssText = "display:block;white-space:nowrap;font-family:mrs-eaves,'Cormorant Garamond',Georgia,serif;" +
      'font-weight:400;line-height:1;letter-spacing:-0.12em;padding-right:0.12em;color:#a6af72;' +
      'text-shadow:-1px -1px 1px rgba(236,240,204,.6),1px 1.5px 1.5px rgba(62,70,30,.7)';
    disc.appendChild(txt);
    document.body.appendChild(disc);
    var frame = 0, timed = false;
    function onFrame(now, meta) { frame = Math.round(meta.mediaTime * 30); timed = true; v.requestVideoFrameCallback(onFrame); }
    if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(onFrame);
    function place() {
      if (!v.isConnected) { disc.remove(); return; }
      var now = Math.floor(v.currentTime * 30);   // the frame callback is exact; the clock is the fallback
      var f = v.paused && v.currentTime < 0.02 ? 0 : (timed && Math.abs(frame - now) < 3 ? frame : now);
      if (f >= SEAL_Y.length) { disc.remove(); return; }
      var b = v.getBoundingClientRect(), vw = v.videoWidth || 720, vh = v.videoHeight || 1280;
      var s = Math.max(b.width / vw, b.height / vh) * (vw / 720);
      var ox = b.left + (b.width - 720 * s) / 2, oy = b.top + (b.height - 1280 * s) / 2;
      var d = FIELD * SEAL_W * s;
      disc.style.width = disc.style.height = d + 'px';
      txt.style.fontSize = (0.5 * d) + 'px';
      disc.style.transform = 'translate(' + (ox + SEAL_X * s - d / 2) + 'px,' + (oy + SEAL_Y[f] * s - d / 2) + 'px) scaleY(' +
        (SEAL_H[f] / SEAL_H[0]) + ')';
      requestAnimationFrame(place);
    }
    // also when animation frames are paused (a page in the background): leave with the film or after its frame 100
    var check = setInterval(function () {
      if (!v.isConnected || v.currentTime > SEAL_Y.length / 30 + 0.1) { disc.remove(); clearInterval(check); }
    }, 250);
    place();
  }

  // ---- 2. The announcement photo ----
  // Its card reads "A LITTLE Love Story ARRIVING November 2026 (heart) BABY SINCHED" (the due month, three months
  // after the shower, and a nickname made of the template names). The card is turned 5 degrees. With a date in the
  // link "November 2026" becomes the month three months after the link's day; with names "BABY SINCHED" becomes the
  // parents-to-be's names. Each line is first painted out with the card's own colours (every row blended from the
  // card on both sides of the text), then written again in the card's fonts; the picture is swapped for the result.
  var PIVOT = [310, 470], TILT = -5 * Math.PI / 180;
  function announcement() {
    var W = window.WL;
    if (!W) return setTimeout(announcement, 100);
    var names = !!(W.groom || W.bride), date = !!W.shift;
    if ((!names && !date) || !window.URL || !document.createElement('canvas').toBlob) return;
    var due = null;
    if (W.date) { var x = new Date(Date.parse(W.date + 'T00:00:00Z')); var m = x.getUTCMonth() + 3; due = { M: m % 12, Y: x.getUTCFullYear() + Math.floor(m / 12) }; }
    var src = './assets/image-riqH-Nnn.png', img = new Image(), done = null;
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load("52px 'Great Vibes'"),
      document.fonts.load('24px mrs-eaves')]).catch(function () {}) : Promise.resolve();
    img.onload = function () {
      fonts.then(function () {
        var c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
        c.width = img.naturalWidth; c.height = img.naturalHeight;
        g.drawImage(img, 0, 0);
        var cos = Math.cos(TILT), sin = Math.sin(TILT);
        function at(u, v) { return [PIVOT[0] + u * cos - v * sin, PIVOT[1] + u * sin + v * cos]; }
        // paint out the card between v0 and v1 (card coordinates: u along the lines, v down), u inside +-ue
        function blank(v0, v1, ue) {
          var box = [at(-ue, v0), at(ue, v0), at(-ue, v1), at(ue, v1)];
          var x0 = Math.floor(Math.min.apply(null, box.map(function (p) { return p[0]; }))) - 3;
          var x1 = Math.ceil(Math.max.apply(null, box.map(function (p) { return p[0]; }))) + 3;
          var y0 = Math.floor(Math.min.apply(null, box.map(function (p) { return p[1]; }))) - 3;
          var y1 = Math.ceil(Math.max.apply(null, box.map(function (p) { return p[1]; }))) + 3;
          var all = g.getImageData(0, 0, c.width, c.height), d = all.data, out = g.getImageData(x0, y0, x1 - x0, y1 - y0);
          function px(p) {   // average of 3x3 pixels of the original around p
            var r = 0, gg = 0, b = 0, n = 0;
            for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
              var i = ((Math.round(p[1]) + dy) * c.width + Math.round(p[0]) + dx) * 4;
              r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++;
            }
            return [r / n, gg / n, b / n];
          }
          for (var y = y0; y < y1; y++) for (var xx = x0; xx < x1; xx++) {
            var dx0 = xx - PIVOT[0], dy0 = y - PIVOT[1];
            var u = dx0 * cos + dy0 * sin, v = -dx0 * sin + dy0 * cos;
            var fu = Math.min(1, Math.max(0, (ue + 3 - Math.abs(u)) / 3)), fv = Math.min(1, Math.max(0, Math.min(v - v0 + 3, v1 + 3 - v) / 3));
            var a = fu * fv;
            if (a <= 0) continue;
            var L = px(at(-ue - 3, v)), R = px(at(ue + 3, v)), t = (u + ue + 3) / (2 * ue + 6);
            var o = ((y - y0) * (x1 - x0) + (xx - x0)) * 4, noise = (Math.random() - 0.5) * 3;
            for (var k = 0; k < 3; k++) out.data[o + k] = out.data[o + k] * (1 - a) + (L[k] * (1 - t) + R[k] * t + noise) * a;
          }
          g.putImageData(out, x0, y0);
        }
        function write(text, font, v, max, spacing) {
          g.save();
          g.translate(PIVOT[0], PIVOT[1]); g.rotate(TILT);
          g.font = font; g.fillStyle = 'rgba(96,84,74,0.93)'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
          if ('letterSpacing' in g) g.letterSpacing = spacing || '0px';
          var w = g.measureText(text).width;
          if (w > max) g.scale(max / w, max / w);
          g.fillText(text, 0, w > max ? v * w / max : v);
          g.restore();
        }
        if (date && due) {
          blank(-59, 15, 82);
          write(MONTHS[due.M], "48px 'Great Vibes', cursive", -15, 150);
          write(String(due.Y), "25px mrs-eaves, Georgia, serif", 13, 120, '3px');
        }
        if (names) {
          blank(49, 70, 80);
          write(((W.bride || 'Sinita') + ' & ' + (W.groom || 'Chethan')).toUpperCase(), "17px mrs-eaves, Georgia, serif", 66, 150, '2px');
        }
        c.toBlob(function (b) { if (b) { done = URL.createObjectURL(b); swap(); } }, 'image/jpeg', 0.92);
      });
    };
    img.src = src;
    function swap() {
      if (!done) return;
      var el = document.querySelector('img[src$="image-riqH-Nnn.png"]');
      if (el) el.src = done;
      if (!el || document.querySelector('img[src$="image-riqH-Nnn.png"]')) setTimeout(swap, 150);
    }
  }

  ready(function () { seal(); announcement(); });
})();
