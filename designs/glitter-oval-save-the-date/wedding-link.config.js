/* Glitter Oval Save the Date (invitationmedia.in save-the-date "Viraj & Vithika", 14 March 2027, 1 PM; Lovable + Vite +
   React Router) - what wedding-link.js changes. Copied into the site as wedding-link.config.js.
   Follows the link: the names on the card, the date "14 MARCH 2027", the countdown, "Add to calendar" (Google link and
   the .ics file: title, details, day; code changes in tools\sites\glitter-oval-save-the-date.json, which also write the
   calendar times in UTC - the template's "+0530" times were not valid) and the tab title.
   The envelope has the template's monogram embossed in (two V's with a heart, reads like "W"): with a name in the link
   it is covered by a patch of the envelope's own paper (cut from just above it) with the new initials embossed in the
   page's serif (below). The envelope film shows the same monogram on the moving flap until the film ends, so with a
   name in the link the film is not shown: on the tap the envelope fades to white and the card opens (code changes:
   WLKEEP). Without names the film plays as in the template.
   Neutral without values: head and share texts "Save the Date", no share picture, a gold heart as the tab icon (the
   template's icon is another couple's caricature); the maker's "Made with love by Invitation Media" line is removed.
   Stays the template's: the couple photo painted into the frame picture, the calendar place "Raipur, India", wording.
   The template's unused wedding data in the script (hashtag, hosts, venue, events) is never shown. No form or RSVP. */
(function () {
  window.WL_CONFIG = {
    wedding: '2027-03-14',          // the one date of this save the date (countdown to 1 PM India time)
    groom: ['Viraj'],
    bride: ['Vithika'],
    title: '{groom} & {bride} \u00b7 Save the Date',
    rules: [
      ['14 MARCH 2027', '{D} {MONTH} {YYYY}']
    ]
  };

  // true when a name is in the link: the page's code then keeps the envelope picture and skips the film
  Object.defineProperty(window, 'WLKEEP', { get: function () { return !!(window.WL && (WL.groom || WL.bride)); } });

  // envelope-poster.png is 941x1672, shown with object-fit:cover over the whole screen. The monogram sits in
  // x 365-580, y 815-975 of the picture. PATCH = the box covered (feathered polygon), taken from 190 px higher up on
  // the same flap; TEXT = the box the new initials are centred in.
  var PW = 941, PH = 1672, PATCH = [345, 795, 260, 205], LIFT = 190, TEXT = [350, 800, 240, 190];
  var MASK = 'url("data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 260 205' " +
    "preserveAspectRatio='none'><filter id='b' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='7'/>" +
    "</filter><polygon points='12,12 248,12 248,55 198,193 62,193 12,55' filter='url(#b)'/></svg>") + '")';
  function first(s) { return (Array.from(s)[0] || '').toUpperCase(); }
  function monogram() {
    var W = window.WL;
    if (!W) return setTimeout(monogram, 100);
    if (!W.groom && !W.bride) return;
    var img = document.querySelector('img[src="./envelope-poster.png"]');
    if (!img) return setTimeout(monogram, 100);
    var box = img.parentNode && img.parentNode.parentNode;
    if (!box) return;
    var patch = document.createElement('div'), text = document.createElement('div');
    patch.setAttribute('data-wedding-link', '');
    text.setAttribute('data-wedding-link', '');
    patch.style.cssText = 'position:absolute;z-index:5;pointer-events:none;background-image:url("./envelope-poster.png");' +
      'background-repeat:no-repeat;-webkit-mask-image:' + MASK + ';mask-image:' + MASK + ';-webkit-mask-size:100% 100%;' +
      'mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat';
    text.style.cssText = "position:absolute;z-index:6;pointer-events:none;display:flex;align-items:center;" +
      "justify-content:center;white-space:nowrap;line-height:1;font-family:'Playfair Display',Georgia,'Times New Roman',serif;" +
      'font-weight:400;color:#e6d3cd;text-shadow:-1px -1px 1px rgba(255,255,255,.75),1px 1px 1px rgba(120,85,75,.45)';
    text.textContent = (W.groom ? first(W.groom) : 'V') + (W.bride ? first(W.bride) : 'V');
    function place() {
      var r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var s = Math.max(r.width / PW, r.height / PH), ox = (r.width - PW * s) / 2, oy = (r.height - PH * s) / 2;
      patch.style.left = (ox + PATCH[0] * s) + 'px';
      patch.style.top = (oy + PATCH[1] * s) + 'px';
      patch.style.width = (PATCH[2] * s) + 'px';
      patch.style.height = (PATCH[3] * s) + 'px';
      patch.style.backgroundSize = (PW * s) + 'px ' + (PH * s) + 'px';
      patch.style.backgroundPosition = (-PATCH[0] * s) + 'px ' + (-(PATCH[1] - LIFT) * s) + 'px';
      text.style.left = (ox + TEXT[0] * s) + 'px';
      text.style.top = (oy + TEXT[1] * s) + 'px';
      text.style.width = (TEXT[2] * s) + 'px';
      text.style.height = (TEXT[3] * s) + 'px';
      text.style.fontSize = (118 * s) + 'px';
    }
    place();
    box.appendChild(patch);
    box.appendChild(text);
    window.addEventListener('resize', place);
    // the envelope (and these two with it) is removed by the page when the card opens
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', monogram); else monogram();
})();
