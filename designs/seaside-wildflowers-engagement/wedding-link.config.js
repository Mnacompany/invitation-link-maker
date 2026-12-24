/* Seaside Wildflowers Gol Dhana (Rumit & Mahek, Gol Dhana = Gujarati engagement, 20 July 2026, Ahmedabad;
   invitationmedia.in, Lovable + Vite + React Router) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js.
   Follows the link: the names (invitation "Rumit with Mahek", tab title, calendar file title and file name), the scratch
   heart's date ("20th July 2026" / "MONDAY"), the event card's "Monday, 20th of July, 2026", the calendar file's dates
   and the hidden countdown (code changes in tools\sites\seaside-wildflowers-engagement.json).
   Painted pictures: the "RM" monogram and the script "Rumit & Mahek" in the hero picture (hero-bg.png) are covered
   with the picture's paper colour and rewritten (initials in gold Cormorant Garamond, names in Great Vibes); the same
   "RM" on the wax seal of the envelope film (env.mp4 + poster 1s.png) is covered while the guest waits to tap, and on
   the tap the film goes on from 4.0 s (seal already lifted out of the picture) behind a soft flash. The infinity swash
   under the letters and the rest of the art stay.
   Stays the template's: the hosts (Mrs. Shilpa & Mr. Bharat Mehta), the bride's parents, "Mehta's & Shah's", time,
   venue and map, the Ganesh shloka, the song.
   Sites json: neutral head title/description, share picture removed, the unused Adobe Typekit kit and the video
   preload (console warnings) removed, the preload list cut to the pictures the page shows (the other 19 files stay in
   the folder but are never requested), the calendar file no longer names the maker. No form or contact button. */
(function () {
  // The link's date, read the same way as wedding-link.js (needed for the "th" / "st" after the day on the heart).
  function linkDate() {
    var s = '';
    try { var q = new URLSearchParams(location.search); s = q.get('date') || q.get('d') || ''; } catch (e) { return null; }
    var m = /^\s*(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else {
      m = /^\s*(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\s*$/.exec(s);
      if (!m) return null;
      d = +m[1]; mo = +m[2]; y = +m[3];
    }
    var x = new Date(Date.UTC(y, mo - 1, d));
    if (y < 1900 || x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return null;
    return x;
  }
  var day = linkDate(), dd = day ? day.getUTCDate() : 20;
  var sfx = (dd % 100 >= 11 && dd % 100 <= 13) ? 'th' : (['th', 'st', 'nd', 'rd'][dd % 10] || 'th');

  window.WL_CONFIG = {
    wedding: '2026-07-20',          // the Gol Dhana (Monday), 9:30 AM onwards
    groom: ['Rumit'],
    bride: ['Mahek'],
    rules: [
      // scratch heart: "20" "th" " July 2026" are three tspans, "MONDAY" a text of its own
      { find: '20', to: '{D}', exact: true, sel: 'tspan' },
      { find: 'th', to: sfx, exact: true, sel: 'tspan' },
      { find: 'July 2026', to: '{Month} {YYYY}', exact: true, sel: 'tspan' },
      { find: 'MONDAY', to: '{DAY}', exact: true },
      ['Monday, 20th of July, 2026', '{Day}, {Do} of {Month}, {YYYY}']
    ],
    title: ['{groom} & {bride} - Gol Dhana Invitation', '{groom} & Mahek - Gol Dhana Invitation',
      'Rumit & {bride} - Gol Dhana Invitation', 'Gol Dhana Invitation | {D} {Month} {YYYY}']
  };

  // ---------- the painted monogram ----------
  // The hero picture (941 x 1672) and the seal of the envelope film (1080 x 1920) carry the same vignette at the same
  // size: the seal's letters are the hero's moved by (68, 219). Everything below is drawn in hero-picture pixels.
  var NS = 'http://www.w3.org/2000/svg', PAPER = '#fbf4ea', SEAL_PAPER = '#f8ebdd';   // paper colour of the hero picture and of the seal
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function first(s) { return (Array.from(s)[0] || '').toUpperCase(); }
  function fit(t, max) {                 // shrinks a text until it is at most max wide
    try {
      var w = t.getComputedTextLength(), fs = parseFloat(t.getAttribute('font-size'));
      if (w > max) t.setAttribute('font-size', (fs * max / w).toFixed(1));
    } catch (e) { /* not laid out yet */ }
  }
  function fonts(then) {
    var f = document.fonts, done = false;
    function once() { if (!done) { done = true; then(); } }
    if (!f || !f.load) { once(); return; }
    Promise.all([f.load('600 100px "Cormorant Garamond"'), f.load('400 40px "Great Vibes"')]).then(once, once);
    setTimeout(once, 4000);
  }
  // paper patch over the old letters + the new initials, groom's letter left, bride's right, on one line
  function monogram(svg, id, W, names, paper) {
    var defs = el('defs', {}, svg);
    var blur = el('filter', { id: id + 'b', x: '-10%', y: '-10%', width: '120%', height: '120%' }, defs);
    el('feGaussianBlur', { stdDeviation: '2.2' }, blur);
    var gold = el('linearGradient', { id: id + 'g', x1: '0', y1: '655', x2: '0', y2: '765', gradientUnits: 'userSpaceOnUse' }, defs);
    el('stop', { offset: '0', 'stop-color': '#c4904a' }, gold);
    el('stop', { offset: '.45', 'stop-color': '#dcae66' }, gold);
    el('stop', { offset: '1', 'stop-color': '#a5722f' }, gold);
    var g = el('g', {}, svg);
    el('path', { d: 'M396 651 L551 651 L551 760 L541 760 L541 761 L521 761 L521 760 L443 760 L425 744 L402 708 L396 700 Z', fill: paper, filter: 'url(#' + id + 'b)' }, g);
    var a = el('text', { x: '437', y: '757', 'font-size': '110', 'text-anchor': 'middle', fill: 'url(#' + id + 'g)',
      'font-family': "'Cormorant Garamond', Georgia, serif", 'font-weight': '600' }, g);
    a.textContent = W.groom ? first(W.groom) : 'R';
    var b = el('text', { x: '513', y: '757', 'font-size': '110', 'text-anchor': 'middle', fill: 'url(#' + id + 'g)',
      stroke: paper, 'stroke-width': '3', 'paint-order': 'stroke', 'font-family': "'Cormorant Garamond', Georgia, serif",
      'font-weight': '600' }, g);
    b.textContent = W.bride ? first(W.bride) : 'M';
    var n = null;
    if (names) {
      el('rect', { x: '350', y: '863', width: '252', height: '41', rx: '12', fill: paper, filter: 'url(#' + id + 'b)' }, g);
      n = el('text', { x: '472', y: '892', 'font-size': '40', 'text-anchor': 'middle', fill: '#a47b45',
        'font-family': "'Great Vibes', cursive" }, g);
      n.textContent = (W.groom || 'Rumit') + ' & ' + (W.bride || 'Mahek');
    }
    fonts(function () { fit(a, 76); fit(b, 76); if (n) fit(n, 236); });
    return g;
  }

  function hero() {
    var W = window.WL;
    if (!W) return setTimeout(hero, 100);
    if (!W.groom && !W.bride) return;
    var box = document.querySelector('#hero > div[style*="hero-bg"]');
    if (!box) return setTimeout(hero, 150);
    var svg = el('svg', { viewBox: '0 0 941 1672', 'aria-hidden': 'true', 'data-wedding-link': '' });
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    monogram(svg, 'wlh', W, true, PAPER);
    box.appendChild(svg);
    // the picture is "cover" on phones and "contain" on wide screens (lg:bg-contain): the drawing follows it
    function fitBox() {
      svg.setAttribute('preserveAspectRatio', 'xMidYMid ' + (getComputedStyle(box).backgroundSize === 'contain' ? 'meet' : 'slice'));
    }
    fitBox();
    window.addEventListener('resize', fitBox);
  }

  // The envelope film waits on its first frame (poster 1s.png) until the guest taps: the seal's letters are covered
  // there. On the tap the film jumps to 4.0 s (envelope open, seal gone) behind a short blush flash.
  var JUMP = 4.0;
  function seal() {
    var W = window.WL;
    if (!W) return setTimeout(seal, 100);
    if (!W.groom && !W.bride) return;
    var v = document.querySelector('video[src*="env.mp4"]');
    if (!v) {                              // cover the seal as soon as React puts the film in the page
      var mo = new MutationObserver(function () {
        if (document.querySelector('video[src*="env.mp4"]')) { mo.disconnect(); seal(); }
      });
      mo.observe(document.body, { childList: true, subtree: true });
      return;
    }
    var svg = el('svg', { viewBox: '0 0 1080 1920', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true',
      'data-wedding-link': '' });
    svg.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:51;pointer-events:none;opacity:0';
    var g = monogram(svg, 'wls', W, false, SEAL_PAPER);
    g.setAttribute('transform', 'translate(68 219)');
    var flash = document.createElement('div');
    flash.setAttribute('data-wedding-link', '');
    flash.style.cssText = 'position:fixed;inset:0;z-index:52;pointer-events:none;background:#f7ece4;opacity:0;' +
      'transition:opacity .16s ease-out';
    document.body.appendChild(svg);
    document.body.appendChild(flash);
    var poster = new Image(), jumped = false;
    poster.onload = function () { if (!jumped) svg.style.opacity = '1'; };   // with the seal picture, not before
    poster.src = v.getAttribute('poster') || './assets/1s.png';
    if (poster.complete) svg.style.opacity = '1';                             // preloaded: at once
    (function watch() {                    // the intro is removed after the second film: so is the drawing
      if (!v.isConnected) { svg.remove(); flash.remove(); return; }
      setTimeout(watch, 300);
    })();
    v.addEventListener('play', function () {
      if (jumped) return;
      jumped = true;
      flash.style.opacity = '1';
      setTimeout(function () {
        svg.style.opacity = '0';
        try { v.currentTime = JUMP; } catch (e) { /* not seekable yet: the film simply plays on */ }
        flash.style.transition = 'opacity .55s ease-in';
        flash.style.opacity = '0';
      }, 170);
    });
  }

  function start() { hero(); seal(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
