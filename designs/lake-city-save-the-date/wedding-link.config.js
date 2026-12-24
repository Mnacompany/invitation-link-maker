/* Lake City Save the Date (invitation-media.in save-the-date "Shreya & Shubham", 20th - 22nd February 2027, Taj Lalit
   Bagh, Udaipur; Lovable + TanStack, pre-rendered; bride first) - what wedding-link.js changes. Copied into the site
   as wedding-link.config.js.
   Follows the link: the names in the hero, the dates on the scratch card ("20th - 22nd February 2027": the first day
   is two days before the link's date, the last day is the link's date; two months are written when needed), the
   countdown (code change in tools\sites\lake-city-save-the-date.json), the tab title and the "S|S" initials on the
   wax seal of the intro film (covered and redrawn; with a name in the link the part of the film where the seal moves
   is skipped, see below).
   Neutral without values: head and share texts, no share picture, no address of the original site, a gold heart as
   the tab icon (the template's icon is a cat photo).
   Stays the template's: "Taj Lalit Bagh, Udaipur", "Agrawal Family", the wording. No form or RSVP. */
(function () {
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
    'November', 'December'];
  // the link's date, read the same way as wedding-link.js does (YYYY-MM-DD or DD-MM-YYYY, also with / or .)
  function linkDay() {
    var s = '';
    try { var q = new URLSearchParams(location.search); s = q.get('date') || q.get('d') || ''; } catch (e) { return null; }
    var m = /^\s*(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/.exec(s), y, mo, d;
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; } else {
      m = /^\s*(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})\s*$/.exec(s);
      if (!m) return null;
      d = +m[1]; mo = +m[2]; y = +m[3];
    }
    var t = Date.UTC(y, mo - 1, d), x = new Date(t);
    if (y < 1900 || x.getUTCFullYear() !== y || x.getUTCMonth() !== mo - 1 || x.getUTCDate() !== d) return null;
    return t;
  }
  function sfx(d) { return (d % 100 >= 11 && d % 100 <= 13) ? 'th' : (['th', 'st', 'nd', 'rd'][d % 10] || 'th'); }

  var rules = [];
  var t = linkDay();
  if (t !== null) {
    // "20<sup>th</sup> - 22<sup>nd</sup> February 2027" is five texts: 20 | th | " - 22" | nd | " February 2027"
    var a = new Date(t - 2 * 864e5), b = new Date(t), A = a.getUTCDate(), B = b.getUTCDate();
    var two = a.getUTCMonth() !== b.getUTCMonth() || a.getUTCFullYear() !== b.getUTCFullYear();
    var S = 'div.font-script';
    rules.push({ find: '20', to: String(A), exact: true, sel: S });
    rules.push({ find: 'th', to: sfx(A), exact: true, sel: S + ' > sup:first-of-type' });
    rules.push({ find: '- 22', to: (two ? MONTHS[a.getUTCMonth()] + (a.getUTCFullYear() !== b.getUTCFullYear() ?
      ' ' + a.getUTCFullYear() : '') + ' - ' : '- ') + B, exact: true, sel: S });
    rules.push({ find: 'nd', to: sfx(B), exact: true, sel: S + ' > sup:last-of-type' });
    rules.push({ find: 'February 2027', to: MONTHS[b.getUTCMonth()] + ' ' + b.getUTCFullYear(), exact: true, sel: S });
  }

  window.WL_CONFIG = {
    wedding: '2027-02-22',          // the last of the three days (the countdown runs to 4 PM that day)
    hydrate: true,                  // pre-rendered React page: change each text only after React took it over
    groom: ['Shubham'],
    bride: ['Shreya'],
    title: '{bride} & {groom} \u00b7 Save the Date',
    rules: rules
  };

  // The intro film (720x1280, shown with object-fit:cover) waits on its frame at 0.1 s until the guest taps; its gold
  // heart seal has "S|S" pressed in. With a name in the link the letters are covered by a soft patch of the seal's
  // gold with the new initials (bride | groom, as the template's order). The film shows the seal, growing and then
  // lifting, until 6.4 s, and at 8.8 s it writes garbled "names" (the page ends the intro at 7-8 s). So with a name the
  // tap jumps to 6.45 s behind a soft cream flash (seal gone, the lake and the Ganesha card follow) and the intro ends
  // after 1.6 s instead of 7 (code changes WLJUMP / WLINTRO in tools\sites\lake-city-save-the-date.json); the film runs
  // at 0.75 speed so it reaches about 8.4 s when it has faded. Without names the intro is the template's.
  var VW = 720, VH = 1280, SEAL = { x: 364, y: 982, rx: 52, ry: 30 }, JUMP = 6.45;
  function named() { return !!(window.WL && (WL.groom || WL.bride)); }
  Object.defineProperty(window, 'WLINTRO', { get: function () { return named() ? 1.6 : 0; } });
  var disc = null;
  window.WLJUMP = function (v) {
    if (!named()) return 0;
    var flash = document.createElement('div');
    flash.setAttribute('data-wedding-link', '');
    flash.style.cssText = 'position:fixed;inset:0;z-index:101;pointer-events:none;background:#fbf4e8;opacity:1;' +
      'transition:opacity .6s ease-out';
    document.body.appendChild(flash);
    if (disc) { disc.remove(); disc = null; }
    try { v.playbackRate = 0.75; } catch (e) { /* ignore */ }
    var gone = false;
    function fade() {
      if (gone) return; gone = true;
      requestAnimationFrame(function () { flash.style.opacity = '0'; });
      setTimeout(function () { flash.remove(); }, 900);
    }
    v.addEventListener('seeked', function () { setTimeout(fade, 60); }, { once: true });
    setTimeout(fade, 500);
    return JUMP;
  };
  function first(s) { return (Array.from(s)[0] || '').toUpperCase(); }
  function reactOwns(n) { return Object.keys(n).some(function (k) { return k.indexOf('__reactFiber$') === 0; }); }
  function seal() {
    if (!window.WL) return setTimeout(seal, 100);
    if (!named()) return;
    var v = document.querySelector('video[src*="vid-DOwwVPYp"]');
    if (!v || !reactOwns(v)) return setTimeout(seal, 150);
    if (v.currentTime > 1 || !v.paused) return;          // already tapped
    disc = document.createElement('div');
    disc.setAttribute('data-wedding-link', '');
    disc.style.cssText = 'position:fixed;z-index:101;pointer-events:none;display:flex;align-items:center;' +
      'justify-content:center;white-space:nowrap;line-height:1;border-radius:50%;' +
      'background:radial-gradient(ellipse at 40% 38%,#e8b672 0%,#e0ad69 40%,rgba(214,160,92,.92) 62%,rgba(208,154,85,0) 100%);' +
      "font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;font-weight:600;color:#8e5c20;" +
      'text-shadow:0 1px 0 rgba(255,236,180,.65)';
    disc.textContent = (W_b() + '|' + W_g());
    function W_b() { return WL.bride ? first(WL.bride) : 'S'; }
    function W_g() { return WL.groom ? first(WL.groom) : 'S'; }
    function place() {
      if (!disc) return;
      var r = v.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var s = Math.max(r.width / VW, r.height / VH), ox = r.left + (r.width - VW * s) / 2, oy = r.top + (r.height - VH * s) / 2;
      disc.style.left = (ox + (SEAL.x - SEAL.rx) * s) + 'px';
      disc.style.top = (oy + (SEAL.y - SEAL.ry) * s) + 'px';
      disc.style.width = (2 * SEAL.rx * s) + 'px';
      disc.style.height = (2 * SEAL.ry * s) + 'px';
      disc.style.fontSize = (38 * s) + 'px';
    }
    place();
    document.body.appendChild(disc);
    window.addEventListener('resize', place);
    // gone with the intro (also if the page removes the film some other way)
    var timer = setInterval(function () {
      if (!disc) return clearInterval(timer);
      if (!v.isConnected || v.currentTime > 1) { disc.remove(); disc = null; clearInterval(timer); }
    }, 200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', seal); else seal();
})();
