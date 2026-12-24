/* Temple Doors Birthday (invitation-media.in "Kshitij's 1st Birthday", 21st September 2026, 7 PM, at home in Bahraich;
   Lovable + Vite + React Router) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   A birthday has no couple: groom= / bride= in the link change nothing. Only the date follows the link: the date on
   the scratch card, in the party details ("21st September 2026", written with a raised "st") and in the footer, and
   the countdown (code change in tools\sites\temple-doors-birthday.json). The page shows no weekday.
   Code changes there also: neutral head and tab titles ("Birthday Invitation", "1st Birthday Invitation"), no share
   picture, a gold heart as the tab icon (the template's is the maker's logo), the two call buttons (the family's
   mobile numbers) become one button to 9714257330, and the preload list that downloaded 16 unused pictures of the
   maker's wedding templates (another couple's caricature and monogram among them) keeps only the pictures shown.
   Stays the template's: the child's name Kshitij and his age, parents, grandparents, "Adv Shikher Shukla" with his
   address, the hashtag #KshitijTurnsOne, time, venue, map. No form or RSVP. */
(function () {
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

  var rules = [
    ['21st September 2026', '{Do} {Month} {YYYY}'],
    // party details: "📅 21" | <sup>st</sup> | " September 2026"
    { find: '\ud83d\udcc5 21', to: '\ud83d\udcc5 {D}', exact: true },
    { find: 'September 2026', to: '{Month} {YYYY}', exact: true }
  ];
  var t = linkDay();
  if (t !== null) rules.push({ find: 'st', to: sfx(new Date(t).getUTCDate()), exact: true, sel: 'sup.lowercase' });

  window.WL_CONFIG = {
    wedding: '2026-09-21',          // the birthday party (the only date on the page)
    groom: [],
    bride: [],
    rules: rules
  };
})();
