/* Marigold Baby Shower (invitationmedia.in "Simoni & Rushabh", Lovable + Vite + React Router; a Gujarati Jain baby
   shower: Snatra Puja Mahotsav on Saturday 18 July 2026, Simant vidhi on Sunday 19 July 2026) - what wedding-link.js
   changes. Copied into the site as wedding-link.config.js.
   Link values: groom = the father-to-be (template "ઋષભ", Rushabh), bride = the mother-to-be (template "સીમોની",
   Simoni), date = the baby shower day = the Simant vidhi (card 2); the Snatra Puja (card 1) stays the day before.
   Follows the link: the names on the invitation card ("ચિ. ઋષભ", "અ.સૌ. સીમોની" keep their honorifics; the link's
   names are shown in Latin letters), the envelope initials "SR" (bride first, as on the template), both cards' dates
   and weekdays written in Gujarati (month and weekday names worked out below), the tab title.
   Stays the template's: the husband's parents (શ્રીમતી વૈશાલીબેન તથા અશોકભાઈ), the family's kuldevi line, the ceremony
   names, times, venues and map links, the couple illustration (no names or dates are painted into any picture).
   Head (sites json): neutral title and description, the maker's author tag and Lovable's share picture removed; the
   page's own tab-title line is neutral too. The page draws its text in the browser (no pre-rendered HTML), so no
   hydrate step is needed. No RSVP, form, WhatsApp, calendar or countdown on this page.
   Envelope: the template loaded its envelope picture from the maker's Cloudinary account, which is disabled (401,
   broken on the live site too). The bundle now shows WL_ENVELOPE below instead - an envelope drawn here in the page's
   maroon, cream and gold with a gold seal at its centre, where the page writes the initials. No request leaves the
   site for it. */
(function () {
  var GU_MONTHS = ['\u0A9C\u0ABE\u0AA8\u0ACD\u0AAF\u0AC1\u0A86\u0AB0\u0AC0', '\u0AAB\u0AC7\u0AAC\u0ACD\u0AB0\u0AC1\u0A86\u0AB0\u0AC0',
    '\u0AAE\u0ABE\u0AB0\u0ACD\u0A9A', '\u0A8F\u0AAA\u0ACD\u0AB0\u0ABF\u0AB2', '\u0AAE\u0AC7', '\u0A9C\u0AC2\u0AA8',
    '\u0A9C\u0AC1\u0AB2\u0ABE\u0A88', '\u0A93\u0A97\u0AB8\u0ACD\u0A9F', '\u0AB8\u0AAA\u0ACD\u0A9F\u0AC7\u0AAE\u0ACD\u0AAC\u0AB0',
    '\u0A93\u0A95\u0ACD\u0A9F\u0ACB\u0AAC\u0AB0', '\u0AA8\u0AB5\u0AC7\u0AAE\u0ACD\u0AAC\u0AB0', '\u0AA1\u0ABF\u0AB8\u0AC7\u0AAE\u0ACD\u0AAC\u0AB0'];
  var GU_DAYS = ['\u0AB0\u0AB5\u0ABF\u0AB5\u0ABE\u0AB0', '\u0AB8\u0ACB\u0AAE\u0AB5\u0ABE\u0AB0', '\u0AAE\u0A82\u0A97\u0AB3\u0AB5\u0ABE\u0AB0',
    '\u0AAC\u0AC1\u0AA7\u0AB5\u0ABE\u0AB0', '\u0A97\u0AC1\u0AB0\u0AC1\u0AB5\u0ABE\u0AB0', '\u0AB6\u0AC1\u0A95\u0ACD\u0AB0\u0AB5\u0ABE\u0AB0',
    '\u0AB6\u0AA8\u0ABF\u0AB5\u0ABE\u0AB0'];

  // The link's date, read the same way as wedding-link.js does (YYYY-MM-DD or DD-MM-YYYY; an impossible date is ignored).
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

  var rules = [
    // envelope initials, bride first like the template ("SR"); one name only works too
    { find: 'SR', to: '{b}{g}', exact: true },
    { find: 'SR', to: '{b}R', exact: true },
    { find: 'SR', to: 'S{g}', exact: true }
  ];
  var day = linkDay();
  if (day !== null) {
    var at = function (off) { return new Date(day + off * 864e5); };
    var gu = function (off) { var x = at(off); return x.getUTCDate() + ' ' + GU_MONTHS[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); };
    // card 1: Snatra Puja the day before; card 2: Simant vidhi on the link's day (each date + its weekday line)
    rules.push(['18 \u0A9C\u0AC1\u0AB2\u0ABE\u0A88 2026', gu(-1)]);
    rules.push(['19 \u0A9C\u0AC1\u0AB2\u0ABE\u0A88 2026', gu(0)]);
    rules.push({ find: '\u0AB6\u0AA8\u0ABF\u0AB5\u0ABE\u0AB0', to: GU_DAYS[at(-1).getUTCDay()], exact: true });
    rules.push({ find: '\u0AB0\u0AB5\u0ABF\u0AB5\u0ABE\u0AB0', to: GU_DAYS[at(0).getUTCDay()], exact: true });
  }

  window.WL_CONFIG = {
    wedding: '2026-07-19',          // Simant vidhi (Sunday); Snatra Puja Mahotsav the day before
    groom: ['\u0A8B\u0AB7\u0AAD'],                    // ઋષભ (Rushabh), "ચિ. ઋષભ"
    bride: ['\u0AB8\u0AC0\u0AAE\u0ACB\u0AA8\u0AC0'],  // સીમોની (Simoni), "અ.સૌ. સીમોની"
    rules: rules,
    title: ['{bride} & {groom} \u2014 Baby Shower Invitation', '{bride} \u2014 Baby Shower Invitation',
      '{groom} \u2014 Baby Shower Invitation']
  };

  // The envelope picture (the template's Cloudinary picture no longer exists): cream envelope, maroon lining, gold
  // edges, a gold wax seal in the exact centre for the initials the page writes over it.
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 300">' +
    '<defs>' +
    '<linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf7ea"/><stop offset="1" stop-color="#f3e4c6"/></linearGradient>' +
    '<linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ead2"/><stop offset="1" stop-color="#ead5b0"/></linearGradient>' +
    '<radialGradient id="s" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fbeec4"/><stop offset=".55" stop-color="#e2c071"/><stop offset="1" stop-color="#b8892f"/></radialGradient>' +
    '</defs>' +
    '<rect x="8" y="34" width="404" height="258" rx="12" fill="#710927"/>' +
    '<rect x="13" y="39" width="394" height="248" rx="9" fill="url(#p)" stroke="#c9a14a" stroke-width="2"/>' +
    '<rect x="24" y="50" width="372" height="226" rx="6" fill="none" stroke="#710927" stroke-opacity=".35" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round"/>' +
    '<path d="M15 284 L210 168 L405 284" fill="none" stroke="#d6bd8e" stroke-width="1.6"/>' +
    '<path d="M15 42 L210 178 L405 42 Z" fill="url(#f)" stroke="#c9a14a" stroke-width="2" stroke-linejoin="round"/>' +
    '<path d="M34 50 L210 166 L386 50" fill="none" stroke="#710927" stroke-opacity=".55" stroke-width="1.2"/>' +
    '<g fill="#c9a14a"><circle cx="70" cy="84" r="2"/><circle cx="110" cy="111" r="2"/><circle cx="150" cy="138" r="2"/>' +
    '<circle cx="350" cy="84" r="2"/><circle cx="310" cy="111" r="2"/><circle cx="270" cy="138" r="2"/></g>' +
    '<g fill="#710927" fill-opacity=".8"><path d="M60 250 c-6-6 0-12 4-6 c4-6 10 0 4 6 l-4 4z"/><path d="M352 250 c-6-6 0-12 4-6 c4-6 10 0 4 6 l-4 4z"/></g>' +
    '<circle cx="210" cy="150" r="52" fill="#a8782a" fill-opacity=".35"/>' +
    '<circle cx="210" cy="150" r="49" fill="#c9a14a" stroke="#9c7027" stroke-width="1.5" stroke-dasharray="3 2.2"/>' +
    '<circle cx="210" cy="150" r="43" fill="url(#s)" stroke="#a87a2c" stroke-width="1.2"/>' +
    '<circle cx="210" cy="150" r="37" fill="none" stroke="#fff8e2" stroke-opacity=".7" stroke-width="1"/>' +
    '</svg>';
  window.WL_ENVELOPE = 'data:image/svg+xml,' + encodeURIComponent(svg);
})();
