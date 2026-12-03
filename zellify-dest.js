/* Single source of truth for the Zellify CTA destination across get.lucid.now.
   Change ZELLIFY_DEST here once; every page's CTAs pick it up on next load.
   Rewrites every <a href="https://contact.lucid.now/..."> to this value, keeping
   each link's own query string (cta=, utm_*, fbclid, etc.) intact. */
window.ZELLIFY_DEST = 'https://contact.lucid.now/zc/382';

/* First-touch capture cookie (added 2026-12-03, same mechanism as www.lucid.now's script.js) --
   captures utm params/click-ids plus document.referrer ONCE per visitor, into a cookie scoped
   to .lucid.now (shared with www), so a later page/iframe on this site can still forward real
   attribution even if the visitor's current URL carries none of it. Never overwrites a value
   already captured. See www.lucid.now's script.js for the matching lucidCtaUrl fallback. */
(function () {
  var CAPTURE_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id',
    'fbclid', 'gclid', 'gclsrc', 'gad_source', 'msclkid', 'ttclid'];
  function readCookie(name) {
    var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
    return m ? decodeURIComponent(m[1]) : null;
  }
  function writeCookie(name, value) {
    var oneYear = 60 * 60 * 24 * 365;
    document.cookie = name + '=' + encodeURIComponent(value) + '; Max-Age=' + oneYear +
      '; Path=/; Domain=.lucid.now; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  }
  try {
    if (readCookie('lucid_ft')) return;
    var qs = new URLSearchParams(location.search);
    var captured = {};
    var hasAny = false;
    CAPTURE_KEYS.forEach(function (k) {
      if (qs.has(k)) { captured[k] = qs.get(k); hasAny = true; }
    });
    if (document.referrer) captured.referrer = document.referrer;
    if (hasAny || document.referrer) {
      captured.landing_url = location.href;
      captured.ts = new Date().toISOString();
      writeCookie('lucid_ft', JSON.stringify(captured));
    }
  } catch (e) { /* cookies disabled or blocked -- fail silent */ }
})();

/* Reads the first-touch cookie for a fallback value -- used by this file's own rewrite() and
   available as window.lucidFirstTouch() for any page's inline iframe-src builder. */
window.lucidFirstTouch = function () {
  try {
    var m = document.cookie.match('(?:^|; )lucid_ft=([^;]*)');
    return m ? JSON.parse(decodeURIComponent(m[1])) : {};
  } catch (e) { return {}; }
};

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
