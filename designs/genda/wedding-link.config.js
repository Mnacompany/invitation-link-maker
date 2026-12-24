/* Genda (our own design, Wedding\combiend sites\demo site create by claude\genda) - link version.
   Template couple Pihu (bride) & Shaurya (groom), Shaadi Sunday 7 February 2027 (Haldi 5 Feb, Mehendi and Sangeet
   6 Feb, Reception 8 Feb), Lucknow. English / Hindi.
   The page reads ?groom=&bride=&date= itself (js\main.js); three small patches there use the helpers below: WLN()
   for the names, WLD() so DD-MM-YYYY (also / or .) works like YYYY-MM-DD, and a tab title that names the couple only
   when both names are given ("Wedding Invitation" otherwise). wedding-link.js only changes the few texts below that
   the page does not move itself (dateAttrs is empty: the page moves its own dates, nothing may move twice).
   Follows the link (page): names on the curtain, hero, monogram wreath (initials), invitation card (full names become
   the link's names), who's who, story kites, footer, #hashtag, RSVP message, calendar titles and .ics file names, share
   text; every function moves by the same number of days (weekdays worked out again), the dhol date reveal, tear-off
   countdown, "please reply by", Google Calendar links and .ics files. In Hindi the names are shown as typed.
   Follows the link (here): the "February in Lucknow is 10-24 °C" weather tip becomes a neutral line when the link's
   date is not in February.
   Exact edits (tools\sites\genda.json): neutral tab title and share tags (no names, no date), the share picture
   share.jpg (template names painted in) is no longer named, "(placeholder)" removed from the venue and its address,
   the 3 help-line numbers and the RSVP WhatsApp go to +91 97142 57330, the "an original invitation design" line is out.
   Still the template's: grandparents, parents, siblings and families (Agarwal / Mehra), the venue (fictional), times,
   story years. */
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
    wedding: '2027-02-07',
    dateAttrs: [],
    rules: linkMonth && linkMonth !== 2 ? [["February in Lucknow is 10–24 °C. Evenings get cold — bring a shawl for the pheras.","Evenings can get cool — bring a shawl for the pheras."],["फ़रवरी में लखनऊ का मौसम 10–24 °C रहता है। शामें ठंडी होती हैं — फेरों के लिए शॉल साथ रखिए।","शामें ठंडी हो सकती हैं — फेरों के लिए शॉल साथ रखिए।"]] : []
  };
})();
