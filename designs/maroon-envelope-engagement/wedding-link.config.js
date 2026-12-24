/* Maroon Envelope Engagement (Dr Gaythri & Baranitharan, 30 August 2026, the bride's home in Sendayan, Malaysia;
   invitationmedia.in, Lovable + Vite + React Router) - what wedding-link.js changes. Copied into the site as
   wedding-link.config.js.
   Follows the link: the names (invitation, "Meet the Couple" photo caption and cards, "Our Family", picture
   descriptions, tab title, WhatsApp RSVP message), the scratch card's "30th August 2026", the programme's
   "Sunday · August 30, 2026" and the countdown (code change in tools\sites\maroon-envelope-engagement.json).
   With a bride's name the "Dr" before it goes and her card text no longer says she is a doctor.
   The envelope seal (a "GB" monogram picture from a stock site, with its watermark) is drawn here instead: the couple's
   initials, bride first as in the template, in gold on white - always, so the watermark never shows (no values: G B).
   Stays the template's: parents, grandparents, family lists, the programme times and items, venue, maps, the
   couple photo, the song.
   RSVP: the form sent name, phone and car plate to the maker's Supabase function; now WLRSVP (below) opens WhatsApp
   919714257330 with the answers and the Supabase address and key are gone from the code (not tested - owner's rule).
   Sites json: neutral head title/description, share picture, "Lovable" author tags and the reused caricature icon
   replaced by the gold heart. */
window.WL_CONFIG = {
  wedding: '2026-08-30',          // the engagement evening (countdown 18:30 Malaysia time)
  groom: ['Baranitharan'],
  bride: ['Gaythri'],
  rules: [
    ['"Gaythri is the intellectual and caring one. As a doctor, she brings warmth and healing to everyone she meets, always ready to share a smile and spread happiness."',
      '"{bride} is the intellectual and caring one. She brings warmth to everyone she meets, always ready to share a smile and spread happiness."'],
    ['Dr Gaythri', '{bride}'],
    ['30th August 2026', '{Do} {Month} {YYYY}'],
    ['Sunday \u00b7 August 30, 2026', '{Day} \u00b7 {Month} {D}, {YYYY}']
  ],
  title: ['{bride} & {groom} - Engagement Invitation', 'Dr Gaythri & {groom} - Engagement Invitation',
    '{bride} & Baranitharan - Engagement Invitation', 'Engagement Invitation | {D} {Month} {YYYY}']
};

// The envelope seal: called by the bundle instead of the stock "GB" picture (sites json). Gold initials on white,
// in a system serif (a picture cannot use the page's web fonts), sized to stay inside the round frame.
window.WLSEAL = function () {
  var W = window.WL || {};
  function first(s) { return (Array.from(s || '')[0] || '').toUpperCase(); }
  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  var a = esc(first(W.bride) || 'G'), b = esc(first(W.groom) || 'B');
  var font = "font-family=\"Georgia,'Times New Roman',serif\"";
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9c7a3c"/>' +
    '<stop offset=".5" stop-color="#d9bd78"/><stop offset="1" stop-color="#a5843f"/></linearGradient></defs>' +
    '<rect width="240" height="240" fill="#fff"/>' +
    '<text x="96" y="142" font-size="138" text-anchor="middle" fill="url(#g)" ' + font + '>' + a + '</text>' +
    '<text x="150" y="198" font-size="120" text-anchor="middle" fill="url(#g)" stroke="#fff" stroke-width="6" ' +
    'paint-order="stroke" ' + font + '>' + b + '</text></svg>';
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
};

// RSVP: called by the form instead of the maker's Supabase function (sites json). Nothing is sent from the page:
// WhatsApp opens with the guest's answers and the guest presses Send there.
window.WLRSVP = function (f) {
  try {
    var W = window.WL || {};
    var who = (W.bride || 'Gaythri') + ' & ' + (W.groom || 'Baranitharan');
    var lines = ['RSVP - ' + who + ' engagement', 'Name: ' + (f.name || ''), 'Contact: ' + (f.contact || '')];
    if (f.carPlate) lines.push('Car plate: ' + f.carPlate);
    window.open('https://wa.me/919714257330?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  } catch (e) { /* the form still thanks the guest */ }
};
