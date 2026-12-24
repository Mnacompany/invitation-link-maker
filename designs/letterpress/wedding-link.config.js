/* Letterpress (our own design, modern minimal; Wedding\combiend sites\demo site create by claude\letterpress) - link
   version. Template couple Ananya (bride) & Vivaan (groom), wedding Friday 12 February 2027 (Mehendi 10 Feb, Sangeet
   11 Feb, wedding and reception 12 Feb), New Delhi. English / Hindi.
   The page reads ?groom=&bride=&date= itself (js\main.js); three small patches there use the helpers below: WLN()
   for the names, WLD() so DD-MM-YYYY (also / or .) works like YYYY-MM-DD, and a tab title that names the couple only
   when both names are given ("Wedding Invitation" otherwise). wedding-link.js only changes the few texts below that
   the page does not move itself (dateAttrs is empty: the page moves its own dates, nothing may move twice).
   Follows the link (page): names pressed into the card (opening), the die, hero, invitation, footer monogram, #hashtag,
   RSVP message, calendar titles, share text (full names become the link's names); every event moves by the same
   number of days (weekdays worked out again), the foil date, countdown, "please reply by", Google Calendar links and
   .ics files. In Hindi the names are shown as typed.
   Follows the link (here): the "February evenings are cool (8-14 °C)" tip becomes a neutral line when the link's date
   is not in February.
   Exact edits (tools\sites\letterpress.json): neutral tab title and share tags, the share picture (names painted in) no
   longer named, the made-up "14 Placeholder Marg" and "(placeholder address)" removed, the 3 contact numbers and the
   RSVP WhatsApp go to +91 97142 57330, the "an original design" colophon is out.
   Still the template's: parents (Kapoor / Malhotra families), the venue (fictional), times, story. */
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
    wedding: '2027-02-12',
    dateAttrs: [],
    rules: linkMonth && linkMonth !== 2 ? [["February evenings are cool (8–14 °C) — bring a shawl.","Evenings can be cool — bring a shawl."],["फ़रवरी की शामें ठंडी होती हैं (8–14 °C) — शॉल साथ रखें।","शामें ठंडी हो सकती हैं — शॉल साथ रखें।"]] : []
  };
})();
