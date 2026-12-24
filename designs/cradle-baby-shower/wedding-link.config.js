/* Cradle Baby Shower (invitationmedia.in Gujarati baby shower, "સીમંત વિધિ" of the mother-to-be ક્રિષ્ના (Krishna),
   wife of ચિ. હીરેન (Hiren); Snatra puja + khodo bharvo Thursday 16 July 2026 morning, Simant Vidhi + dinner Friday
   17 July 2026, Mota Varachha, Surat) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   Link values for a baby shower: groom = the father-to-be (ચિ. હીરેન), bride = the mother-to-be (અ.સૌ. ક્રિષ્ના),
   date = the baby shower day (the Simant Vidhi, 17 July 2026; the puja is the day before).
   Follows the link: the names everywhere (slide-out card "ચિ. હીરેન & ક્રિષ્ના", the invitation's name lines, the
   footer "© 2026 KRISHNA BABY SHOWER CELEBRATION", tab title) - the link's names are shown in Latin letters inside the
   Gujarati text (a name cannot be turned into Gujarati script reliably); the wax-seal initials "KH" (live text,
   mother first); both event dates and weekdays and the dinner line "શુક્રવાર, તા. 17-07-2026" (worked out here in
   Gujarati, because the date tokens are English) and the footer year.
   Stays the template's: the Sonani family and the six hosts' names, the family deities, venues, times and maps;
   no picture has names or dates painted in. "Baby Krishna" (picture description) and "જય શ્રી કૃષ્ણ" are the god,
   not the mother, and stay. The page draws its text in the browser (no pre-rendered HTML): no hydrate step.
   Code changes in tools\sites\cradle-baby-shower.json: neutral tab title the page sets (the names come back from
   `title` below), the share picture and maker's author tag out of the head, and the wishes card no longer touches
   the family's Supabase database: its address and key are removed, nothing is read (the wall shows only what this
   guest sent during this visit - none of the family's guests' wishes), and "અભિનંદન પાઠવો" opens WhatsApp to
   919714257330 with the wish (WLWISH below; not tested - owner's rule). */
(function () {
  // the link's date, read the same way as wedding-link.js does (only needed for the Gujarati dates)
  function param(names) {
    try { var q = new URLSearchParams(location.search); for (var i = 0; i < names.length; i++) { var v = q.get(names[i]); if (v) return v; } } catch (e) { }
    return '';
  }
  function parseDay(s) {
    s = String(s || '');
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
  var GDAYS = ['રવિવાર', 'સોમવાર', 'મંગળવાર', 'બુધવાર', 'ગુરુવાર', 'શુક્રવાર', 'શનિવાર'];
  var GMONTHS = ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર',
    'નવેમ્બર', 'ડિસેમ્બર'];

  var rules = [
    // wax seal (mother's initial first); the first rule whose names are all in the link is used
    { find: 'KH', to: '{b}{g}', exact: true },
    { find: 'KH', to: '{b}H', exact: true },
    { find: 'KH', to: 'K{g}', exact: true },
    // footer
    ['© 2026 KRISHNA BABY SHOWER CELEBRATION', '© {YYYY} {BRIDE} BABY SHOWER CELEBRATION'],
    ['© 2026 KRISHNA BABY SHOWER CELEBRATION', '© {YYYY} KRISHNA BABY SHOWER CELEBRATION'],
    ['© 2026 KRISHNA BABY SHOWER CELEBRATION', '© 2026 {BRIDE} BABY SHOWER CELEBRATION']
  ];

  // dates in Gujarati: event 1 (puja) the day before, event 2 + dinner on the day
  var day = parseDay(param(['date', 'd']));
  if (day !== null) {
    var at = function (off) { return new Date(day + off * 864e5); };
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var GD = function (off) { var x = at(off); return x.getUTCDate() + ' ' + GMONTHS[x.getUTCMonth()] + ' ' + x.getUTCFullYear(); };
    var GW = function (off) { return GDAYS[at(off).getUTCDay()]; };
    var x0 = at(0);
    rules.push(
      ['16 જુલાઈ 2026', GD(-1)],
      ['17 જુલાઈ 2026', GD(0)],
      { find: 'ગુરુવાર', to: GW(-1), exact: true },
      { find: 'શુક્રવાર', to: GW(0), exact: true },
      { find: 'શુક્રવાર, તા. 17-07-2026', exact: true,
        to: GW(0) + ', તા. ' + pad(x0.getUTCDate()) + '-' + pad(x0.getUTCMonth() + 1) + '-' + x0.getUTCFullYear() }
    );
  }

  window.WL_CONFIG = {
    wedding: '2026-07-17',          // Simant Vidhi (Friday 5 PM) and dinner; the Snatra puja is the day before
    groom: ['હીરેન'],
    bride: ['ક્રિષ્ના'],
    rules: rules,
    title: ['{bride} & {groom} — સીમંત વિધિ આમંત્રણ', '{bride} & હીરેન — સીમંત વિધિ આમંત્રણ',
      'ક્રિષ્ના & {groom} — સીમંત વિધિ આમંત્રણ']
  };

  // The wishes card's "send" (the original wrote the wish into the family's database): a WhatsApp message to
  // 919714257330. The page then shows the wish on this guest's own wall only (nothing is stored anywhere).
  window.WLWISH = function (name, guess, message) {
    try {
      var W = window.WL || {};
      var who = (W.bride || 'ક્રિષ્ના') + ' & ' + (W.groom || 'હીરેન');
      var lines = ['શુભેચ્છા - ' + who + ' (સીમંત)', 'Name: ' + name,
        'Guess: ' + (guess === 'Girl' ? '👧 બેબી (Girl)' : '👦 બાબો (Boy)'), 'Message: ' + message];
      var url = 'https://wa.me/919714257330?text=' + encodeURIComponent(lines.join('\n'));
      var w = window.open(url, '_blank');
      if (w) w.opener = null; else location.href = url;
    } catch (e) { /* the wish still shows on the guest's wall */ }
  };
})();
