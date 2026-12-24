/* Jharokha (our own design, Muslim Nikah; Wedding\combiend sites\demo site create by claude\jharokha-muslim) - link
   version. Template couple Mehr (bride) & Faiz (groom), Nikah Sunday 21 November 2027, 4:30 PM (Mehndi the evening
   before, Rukhsati after the Nikah, Walima the next day), Hyderabad. English / Urdu (right to left).
   The page reads ?groom=&bride=&date= itself (js\main.js); three small patches there use the helpers below: WLN()
   for the names, WLD() so DD-MM-YYYY (also / or .) works like YYYY-MM-DD, and a tab title that names the couple only
   when both names are given ("Wedding Invitation" otherwise). wedding-link.js only changes the few texts below that
   the page does not move itself (dateAttrs is empty: the page moves its own dates, nothing may move twice).
   Follows the link (page): names in the hero, plaque initials, invitation card, families heading, footer, #hashtag,
   RSVP message, calendar titles, share text; every function moves by the same number of days (weekdays worked out
   again), the crescent-moon date reveal, countdown, Google Calendar links and .ics files. In Urdu the names are shown
   as typed (Latin letters).
   Follows the link (here): the wedding year in the story ("2027 · Qubool hai"), also in Urdu digits.
   Exact edits (tools\sites\jharokha-muslim.json): neutral tab title "Nikah Invitation" and share tags, the share
   picture (names painted in) no longer named, "(placeholder)" / "(فرضی …)" removed from venues and addresses, the 3
   contact numbers and the RSVP WhatsApp go to +91 97142 57330, the "an original design" footer line is out.
   Still the template's: parents, grandparents, siblings (Siddiqui / Qureshi families), venues, times, Bismillah,
   earlier story years. */
(function () {
  // WLN: every word of a typed name starts with a capital (wedding-link.js does the same for the other designs).
  window.WLN = function (s) {
    return String(s || '').replace(/(^|[\s\-'])([a-z\u00e0-\u00fe])/g, function (m, a, b) { return a + b.toUpperCase(); });
  };
  // WLD: the link's date in any form wedding-link.js accepts (YYYY-MM-DD, DD-MM-YYYY, with - / or .) -> YYYY-MM-DD.
  window.WLD = function (s) {
    s = String(s || '').trim();
    var m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/.exec(s), y, mo, d;
    if (m) { y = m[1]; mo = m[2]; d = m[3]; } else {
      m = /^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4})$/.exec(s);
      if (!m) return s;
      d = m[1]; mo = m[2]; y = m[3];
    }
    return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
  };
  // the link's month (1-12) and year, or 0 when the link has no valid date
  var day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(window.WLD(new URLSearchParams(location.search).get('date') || ''));
  var linkMonth = day ? +day[2] : 0, linkYear = day ? +day[1] : 0;

  window.WL_CONFIG = {
    wedding: '2027-11-21',
    dateAttrs: [],
    rules: [
      { find: '2027', to: '{YYYY}', exact: true, sel: '.lt-year' }
    ].concat(linkYear ? [
      { find: '\u06f2\u06f0\u06f2\u06f7', to: String(linkYear).replace(/[0-9]/g, function (c) { return String.fromCharCode(0x06f0 + +c); }), exact: true, sel: '.lt-year' }
    ] : [])
  };
})();
