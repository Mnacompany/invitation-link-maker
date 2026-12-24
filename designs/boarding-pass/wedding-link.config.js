/* Boarding Pass (our own design, destination beach wedding; Wedding\combiend sites\demo site create by claude\
   boarding-pass) - link version. Template couple Maya (bride) & Neil (groom), pheras Monday 20 December 2027 at sunset
   (Mehendi 18 Dec, Sangeet 19 Dec, wedding and after-party 20 Dec), South Goa. English / Hindi.
   The page reads ?groom=&bride=&date= itself (js\main.js); three small patches there use the helpers below: WLN()
   for the names, WLD() so DD-MM-YYYY (also / or .) works like YYYY-MM-DD, and a tab title that names the couple only
   when both names are given ("Wedding Invitation" otherwise). wedding-link.js only changes the few texts below that
   the page does not move itself (dateAttrs is empty: the page moves its own dates, nothing may move twice).
   Follows the link (page): names on the boarding pass, hero, letter, story stamps, footer, #hashtag, RSVP message,
   calendar titles, share text; every event moves by the same number of days (weekdays worked out again), the
   split-flap departures board, pass date, postmark, countdown, "weather in <month>" (the page has a table for every
   month), pick-up days, Google Calendar links and .ics files. In Hindi the names are shown as typed.
   Follows the link (here): the year in the flight number "FW 2027".
   Exact edits (tools\sites\boarding-pass.json): neutral tab title and share tags, the share picture (names painted in)
   no longer named, "(placeholder)" / "(नमूना नाम)" and the "(placeholder - not a real place)" line removed, the 3 crew
   numbers and the RSVP WhatsApp go to +91 97142 57330, "- an original design" cut from the closing line.
   Still the template's: parents (Fernandes / Kapoor), resort and hotels (fictional), times, earlier story years. */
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
    wedding: '2027-12-20',
    dateAttrs: [],
    rules: [
      ['FW 2027', 'FW {YYYY}']
    ]
  };
})();
