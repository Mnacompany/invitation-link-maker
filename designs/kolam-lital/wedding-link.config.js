/* Kolam (our own design, Wedding\combiend sites\demo site create by claude\kolam-lital) - link version.
   Template couple Janani (bride) & Karthik (groom), Muhurtham Sunday 14 March 2027, 6:00 AM (Vratham and
   Nichayathartham 13 March; Kashi Yatra, Oonjal, Muhurtham and Reception 14 March), Madurai. English / Tamil.
   The page reads ?groom=&bride=&date= itself (js\main.js); three small patches there use the helpers below: WLN()
   for the names, WLD() so DD-MM-YYYY (also / or .) works like YYYY-MM-DD, and a tab title that names the couple only
   when both names are given ("Wedding Invitation" otherwise). wedding-link.js only changes the few texts below that
   the page does not move itself (dateAttrs is empty: the page moves its own dates, nothing may move twice).
   (The page itself read only 2027-03-14 before.)
   Follows the link (page): names in the hero, kolam monogram (initials), invitation card (full names become the link's
   names), footer, #hashtag, RSVP message, calendar titles; every ceremony moves by the same number of days (weekdays
   worked out again), the palm-leaf scroll, countdown, footer date, Google Calendar links and .ics files. In Tamil the
   names are shown as typed.
   Follows the link (here): the wedding year in the story ("2027 · Madurai"), and the "Mid-March in Madurai" weather
   sentence is left out when the link's date is not in March.
   Exact edits (tools\sites\kolam-lital.json): neutral tab title and share tags, the share picture (names painted in)
   no longer named, "(placeholder)" / "(மாதிரி)" removed from the address, the 3 help-desk numbers and the RSVP WhatsApp
   go to +91 97142 57330, the "an original design" footer line is out.
   Still the template's: parents and grandparents (Raghavan / Subramanian families), mandapam, times, earlier story
   years. */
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
    wedding: '2027-03-14',
    dateAttrs: [],
    rules: [{"find":"2027 · Madurai","to":"{YYYY} · Madurai","exact":true},{"find":"2027 · மதுரை","to":"{YYYY} · மதுரை","exact":true}].concat(linkMonth && linkMonth !== 3 ? [["Mid-March in Madurai is warm: about 24 °C at dawn and 35 °C by afternoon. ",""],["மார்ச் நடுவில் மதுரை வெப்பமாக இருக்கும்: விடியலில் சுமார் 24°C, மதியம் 35°C. ",""]] : [])
  };
})();
