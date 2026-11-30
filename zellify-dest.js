/* Single source of truth for the Zellify CTA destination across get.lucid.now.
   Change ZELLIFY_DEST here once; every page's CTAs pick it up on next load.
   Rewrites every <a href="https://contact.lucid.now/..."> to this value, keeping
   each link's own query string (cta=, utm_*, fbclid, etc.) intact. */
window.ZELLIFY_DEST = 'https://contact.lucid.now/zc/382';
(function () {
  function rewrite() {
    document.querySelectorAll('a[href*="contact.lucid.now/"]').forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var qIdx = href.indexOf('?');
      var qs = qIdx === -1 ? '' : href.slice(qIdx);
      a.setAttribute('href', window.ZELLIFY_DEST + qs);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', rewrite);
  } else {
    rewrite();
  }
})();
