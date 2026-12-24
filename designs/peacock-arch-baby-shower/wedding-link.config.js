/* Peacock Arch Baby Shower (invitationmedia.in baby shower of Nidhi and Vrajesh, Sunday 11 October 2026, 10 AM,
   Hotel Anthracite, Carbondale PA, USA; grandparents-to-be Bharatbhai and Gitaben) - what wedding-link.js changes.
   Copied into the site as wedding-link.config.js.
   Link values for a baby shower: groom = the father-to-be (Vrajesh), bride = the mother-to-be (Nidhi), date = the
   baby shower day.
   Follows the link: the names everywhere ("Nidhi and Vrajesh", "Nidhi’s baby shower", the contact name, the message
   placeholder, the description the page writes, tab title), the wax-seal initials "N & V" (live text), the date
   revealed under the scratch card (weekday too), "Kindly rsvp by" (30 days before) and the tab title.
   Stays the template's: the grandparents-to-be, "Baby Patel" (the family name), the venue, time and map link; no
   picture has names or dates painted in (the Ganapati / Shreenathji pictures carry only stock-card words).
   The page draws its text in the browser (no pre-rendered HTML): no hydrate step.
   Code changes in tools\sites\peacock-arch-baby-shower.json: neutral head title / descriptions, the share picture,
   Lovable's author and X tags out, the site icon (a caricature of another couple) replaced by the gold heart, neutral
   tab title (the names come back from `title` below), the contact's call link and number go to +91 97142 57330, and
   the RSVP no longer calls the family's Supabase function: its address and key are removed and WLRSVP below opens
   WhatsApp to 919714257330 with the guest's answers (not tested - owner's rule); the thank-you says to press Send. */
(function () {
  window.WL_CONFIG = {
    wedding: '2026-10-11',          // the baby shower (Sunday, 10:00 AM onwards)
    groom: ['Vrajesh'],
    bride: ['Nidhi'],
    rules: [
      // wax seal (mother first); the first rule whose names are all in the link is used
      { find: 'N & V', to: '{b} & {g}', exact: true },
      { find: 'N & V', to: '{b} & V', exact: true },
      { find: 'N & V', to: 'N & {g}', exact: true },
      ['Sunday, October 11, 2026', '{Day}, {Month} {D}, {YYYY}'],
      ['October 11, 2026', '{Month} {D}, {YYYY}'],                       // the description the page writes
      ['September 11, 2026', '{-30:Month} {-30:D}, {-30:YYYY}']          // "Kindly rsvp by ..."
    ],
    title: ['{bride} & {groom} — Baby Shower', '{bride} & Vrajesh — Baby Shower', 'Nidhi & {groom} — Baby Shower']
  };

  // The RSVP form's answers as a WhatsApp message (the original sent them to the family's Supabase function).
  window.WLRSVP = function (r) {
    try {
      var W = window.WL || {};
      var who = (W.bride || 'Nidhi') + ' & ' + (W.groom || 'Vrajesh');
      var lines = ['RSVP - ' + who + ' Baby Shower', 'Name: ' + r.name, 'Phone: ' + r.phone,
        'Reply: ' + (r.attendance === 'accept' ? 'Joyfully accept' : 'Regretfully decline'), 'Guests: ' + r.guests];
      if (r.message) lines.push('Message: ' + r.message);
      var url = 'https://wa.me/919714257330?text=' + encodeURIComponent(lines.join('\n'));
      var w = window.open(url, '_blank');
      if (w) w.opener = null; else location.href = url;
    } catch (e) { /* the form still thanks the guest */ }
  };
})();
