/* Lotus Pond Baby Shower (invitation-media.in "Seemant Sanskar" baby shower of Virat & Rinkle, Sunday 18 October 2026,
   9 AM, Embassy Grand Convention Centre, Brampton, Ontario; grandparents-to-be Chhotalal & Meenaben Patel and
   Maheshkumar & Vimlaben Gor) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   Link values for a baby shower: groom = the father-to-be (Virat), bride = the mother-to-be (Rinkle), date = the
   baby shower day.
   Follows the link: the names (card 1 "Virat & Rinkle", the decline pop-up, tab title), the "VR" initials painted on
   the envelope's gold wax seal (covered with matching gold and redrawn with the new initials, see below; the picture
   description too), the date line on the envelope page and card 2 (weekday too), "Kindly confirm by" (13 days
   before) and the tab title.
   Stays the template's: the grandparents and "Patel & Gor Families", the blessings, venue, time, map, the gifts box
   with its charity link; no other picture has names or dates painted in.
   The page draws its text in the browser (no pre-rendered HTML): no hydrate step.
   Code changes in tools\sites\lotus-pond-baby-shower.json: neutral head title, the share picture (og.png = the "VR"
   envelope) and its tags out of the head, neutral tab title (the names come back from `title` below), and the RSVP no
   longer writes to the family's Supabase table and Google-Sheet function: their address and key are removed and
   WLRSVP below opens WhatsApp to 919714257330 with the guest's answers (not tested - owner's rule). The page's own
   copy of the answer in the guest's browser (localStorage) stays. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-10-18',          // the Seemant Sanskar (Sunday, 9:00 AM onwards)
    groom: ['Virat'],
    bride: ['Rinkle'],
    rules: [
      ['with VR Seal', 'with {g}{b} Seal'],
      ['with VR Seal', 'with {g}R Seal'],
      ['with VR Seal', 'with V{b} Seal'],
      ['Sunday, 18th October 2026', '{Day}, {Do} {Month} {YYYY}'],       // envelope page (+ " • Brampton, ON") and card 2
      ['October 5th, 2026', '{-13:Month} {-13:Do}, {-13:YYYY}']          // "Kindly confirm by"
    ],
    title: ['{groom} & {bride} — Seemant Sanskar Ceremony', '{groom} & Rinkle — Seemant Sanskar Ceremony',
      'Virat & {bride} — Seemant Sanskar Ceremony']
  };

  // The envelope picture (884x677) has "VR" (groom, bride) engraved in the centre of its gold wax seal. With a name in
  // the link the letters are covered by a soft patch in the seal's own gold and the initials are engraved again (a
  // given name's initial, the template's letter for the other); the wreath, lotus and rim stay. The picture is drawn as
  // the lower background layer, the img itself is moved out of its box (same size and place, so nothing moves).
  function seal() {
    var W = window.WL;
    if (!W || (!W.groom && !W.bride)) return;
    var first = function (s) { return (Array.from(s)[0] || '').toUpperCase(); };
    var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var g = esc(W.groom ? first(W.groom) : 'V'), b = esc(W.bride ? first(W.bride) : 'R');
    var letter = function (x, y, t) {
      return "<text x='" + (x + 0.9) + "' y='" + (y + 0.9) + "' fill='#f4e7cd' opacity='.75'>" + t + '</text>' +
        "<text x='" + x + "' y='" + y + "' fill='#6c5334'>" + t + '</text>';
    };
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 884 677'><defs>" +
      "<linearGradient id='f' gradientUnits='userSpaceOnUse' x1='0' y1='340' x2='0' y2='398'>" +
      "<stop offset='0' stop-color='#dac5a5'/><stop offset='.5' stop-color='#cfb896'/><stop offset='1' stop-color='#bfa683'/>" +
      "</linearGradient><filter id='s' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='2'/></filter>" +
      "</defs><rect x='407' y='340' width='64' height='57' rx='17' fill='url(#f)' filter='url(#s)'/>" +
      "<g font-family='Georgia,Times New Roman,serif' font-size='42' text-anchor='middle'>" +
      letter(425, 386, g) + letter(452, 389, b) + '</g></svg>';
    var css = 'img[src*="envelope-vr-seal-clean"]{object-position:-99999px 0!important;' +
      'background:url("data:image/svg+xml,' + encodeURIComponent(svg) + '") center/contain no-repeat,' +
      'url("./assets/envelope-vr-seal-clean-11Dn4NIy.png") center/contain no-repeat!important}';
    var st = document.createElement('style');
    st.setAttribute('data-wedding-link', '');
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', seal); else seal();

  // The RSVP form's answers as a WhatsApp message (the original wrote them into the family's database and sheet).
  window.WLRSVP = function (r) {
    try {
      var W = window.WL || {};
      var who = (W.groom || 'Virat') + ' & ' + (W.bride || 'Rinkle');
      var lines = ["RSVP - " + who + "'s Seemant Sanskar", 'Name: ' + r.name,
        r.attending === 'yes' ? 'Attending: Yes - ' + r.adults + ' adult(s), ' + r.kids + ' kid(s)' :
          'Attending: No - sending our blessings'];
      var url = 'https://wa.me/919714257330?text=' + encodeURIComponent(lines.join('\n'));
      var w = window.open(url, '_blank');
      if (w) w.opener = null; else location.href = url;
    } catch (e) { /* the form still thanks the guest */ }
  };
})();
