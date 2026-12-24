/* Ivory Doves Engagement (Nisha & Hussain, 27 September 2026, President Resort, Latuda, Gujarat; theinvitationmedia.in,
   Lovable + Vite + React Router) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   Follows the link: the names (spaced capitals "N I S H A" / "H U S S A I N", picture descriptions, tab title, the
   WhatsApp RSVP message), the dates "27 . 09 . 2026" (hero, timing card with the weekday, footer), the message's
   "27th September 2026" and the hidden countdown (code changes in tools\sites\ivory-doves-engagement.json).
   The white "NH" monogram picture (opening screen and hero) is hidden when a name is given and the couple's initials
   are drawn in its place in the page's Bodoni Moda (bride first, as the template), white with the same shadow.
   Stays the template's: parents, "Nayani Family", time, venue and map, the couple photos, the song.
   RSVP: "Send RSVP" opened WhatsApp to the family's number; now 919714257330 with the same message (not tested -
   owner's rule). Sites json: neutral head title/description, share picture and author removed, the reused caricature
   icon replaced by the gold heart. */
(function () {
  // the link's names, read the same way as wedding-link.js (needed for the spaced capitals)
  function param(names) {
    try {
      var q = new URLSearchParams(location.search);
      for (var i = 0; i < names.length; i++) { var v = q.get(names[i]); if (v) return v; }
    } catch (e) { /* no values */ }
    return '';
  }
  function cleanName(s) {
    s = String(s || '').replace(/[<>"\\{}`\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    return s.replace(/(^|[\s\-])([a-z\u00e0-\u00fe])/g, function (m, a, b) { return a + b.toUpperCase(); });
  }
  // "Rahul Kumar" -> "R A H U L  K U M A R": letters joined by no-break spaces, so a name never breaks mid-word
  function spaced(s) {
    return s.toUpperCase().split(' ').map(function (w) { return Array.from(w).join('\u00a0'); }).join(' \u2003 ');
  }
  var groom = cleanName(param(['groom', 'g'])), bride = cleanName(param(['bride', 'b']));

  var rules = [
    ['27 . 09 . 2026 \u00b7 SUNDAY', '{DD} . {MM} . {YYYY} \u00b7 {DAY}'],
    ['27 . 09 . 2026', '{DD} . {MM} . {YYYY}'],
    ['27th September 2026', '{Do} {Month} {YYYY}']
  ];
  if (bride) rules.push({ find: 'N I S H A', to: spaced(bride), exact: true });
  if (groom) rules.push({ find: 'H U S S A I N', to: spaced(groom), exact: true });

  window.WL_CONFIG = {
    wedding: '2026-09-27',          // the engagement ceremony, 11:00 AM (Sunday)
    groom: ['Hussain'],
    bride: ['Nisha'],
    rules: rules,
    title: ['{bride} & {groom} \u2014 Engagement Invitation', '{bride} & Hussain \u2014 Engagement Invitation',
      'Nisha & {groom} \u2014 Engagement Invitation', 'Engagement Invitation | {D} {Month} {YYYY}']
  };

  // ---------- the monogram ----------
  if (!groom && !bride) return;
  var SEL = 'img[src*="nh-serif-logo-white"]';
  var style = document.createElement('style');
  style.setAttribute('data-wedding-link', '');
  style.textContent = SEL + '{object-position:-99999px 0!important}';     // the old letters never show
  (document.head || document.documentElement).appendChild(style);

  function first(s) { return (Array.from(s)[0] || '').toUpperCase(); }
  function draw() {
    // same size as the picture (888 x 1024): two tall, narrow capitals side by side, like the template's
    var c = document.createElement('canvas'), x = c.getContext('2d');
    if (!x) return;
    c.width = 888; c.height = 1024;
    var a = first(bride || 'Nisha'), b = first(groom || 'Hussain');
    var font = '500 840px "Bodoni Moda", "Didot", "Bodoni MT", Georgia, serif';
    x.font = font;
    var wa = x.measureText(a).width, wb = x.measureText(b).width, gap = 36;
    var sx = Math.min(0.62, 760 / (wa + gap + wb));                    // narrow the letters, fit 760 px
    var total = (wa + gap + wb) * sx, left = (888 - total) / 2, base = 840;
    var g = x.createLinearGradient(0, 180, 0, 840);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#dedede');
    x.fillStyle = g;
    x.save();
    x.translate(left, 0);
    x.scale(sx, 1);
    x.fillText(a, 0, base);
    x.fillText(b, wa + gap, base);
    x.restore();
    style.textContent = SEL + '{object-position:-99999px 0!important;background:url("' + c.toDataURL('image/png') +
      '") center/contain no-repeat!important}';
  }
  // The page's Google Fonts sheet comes after this script: wait for it, load Bodoni Moda, then draw (again after
  // the page has loaded if the font was not there the first time).
  var FONT = '500 100px "Bodoni Moda"', TEXT = first(bride || 'N') + first(groom || 'H');
  function fontReady() { try { return document.fonts.check(FONT, TEXT); } catch (e) { return true; } }
  function start() {
    var f = document.fonts;
    if (!f || !f.load) { draw(); return; }
    f.load(FONT, TEXT).then(draw, draw);
    window.addEventListener('load', function () { if (!fontReady()) f.load(FONT, TEXT).then(draw, draw); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
