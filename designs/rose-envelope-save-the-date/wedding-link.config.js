/* Rose Envelope Save the Date (invitationmedia.in save-the-date "Sahebaa & Pramit", 26th January 2027; Lovable + Vite
   + React Router; bride first) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   Follows the link: the names (photo section, picture descriptions), the monogram on the envelope's wax seal (the
   painted "PS" picture is covered by a drawn monogram of the new initials: groom's letter in gold, bride's in red, as
   in the template), the date on the scratch card and in the footer, the countdown (code change in
   tools\sites\rose-envelope-save-the-date.json), the hashtag "#Prasa" and the tab title.
   Neutral without values: head title and share texts "Save the Date", no share picture, a gold heart as the tab icon
   (the template's icon is the couple's "SP" seal).
   Stays the template's: the families' line "Mukherjees & Salwans", the couple photo (a real couple's selfie), the
   wording. No form, RSVP, phone number or WhatsApp on this design. */
(function () {
  function svg(inner) {
    var s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1254 1254'><defs>" +
      "<linearGradient id='a' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f3cf86'/>" +
      "<stop offset='.55' stop-color='#c9973f'/><stop offset='1' stop-color='#94651f'/></linearGradient>" +
      "<linearGradient id='r' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#d8562c'/>" +
      "<stop offset='1' stop-color='#9a2306'/></linearGradient></defs>" +
      "<rect width='1254' height='1254' fill='#faecdf'/>" +
      "<path d='M478 207A430 430 0 0 0 355 866M776 207A430 430 0 0 1 930 852' fill='none' stroke='#b98a3e' stroke-width='4'/>" +
      "<path d='M627 232c-28-22-50-36-50-58a25 25 0 0 1 50-6a25 25 0 0 1 50 6c0 22-22 36-50 58z' fill='url(#a)'/>" +
      "<g font-family='Georgia,Times New Roman,serif' text-anchor='middle'>" + inner + '</g></svg>';
    return encodeURIComponent(s).replace(/%7B(g|b)%7D/g, '{$1}');
  }
  var G = "<text x='545' y='800' font-size='560' fill='url(#a)' stroke='#8a5e1c' stroke-width='4'>",
    B = "<text x='745' y='1000' font-size='560' font-style='italic' fill='url(#r)' stroke='#c9973f' stroke-width='5'>";
  function mono(g, b) {
    return 'img[src*="logo-BMMNJYk3"]{object-position:-99999px 0!important;background:#faecdf url("data:image/svg+xml,' +
      svg(G + g + '</text>' + B + b + '</text>') + '") center/cover no-repeat!important}';
  }
  window.WL_CONFIG = {
    wedding: '2027-01-26',          // the one date of this save the date
    groom: ['Pramit'],
    bride: ['Sahebaa'],
    title: '{bride} & {groom} \u00b7 Save the Date',
    // seal monogram: one name only keeps the template's other letter; with both names the last rule wins
    css: [mono('{g}', 'S'), mono('P', '{b}'), mono('{g}', '{b}')],
    rules: [
      ['26th January 2027', '{Do} {Month} {YYYY}'],
      // hashtag (template "#Prasa" = PRAmit + SAhebaa): the first rule whose names are all in the link is used
      ['#Prasa', '#{brideTag}Weds{groomTag}'],
      ['#Prasa', '#SahebaaWeds{groomTag}'],
      ['#Prasa', '#{brideTag}WedsPramit']
    ]
  };
})();
