// Re-applies the search finishing (seo-finish.cjs) after app.js redraws a page in the browser.
(function () {
  var staticTitle = document.querySelector('meta[property="og:title"]');
  staticTitle = staticTitle ? staticTitle.getAttribute('content') : null;
  var swaps = window.CS_SEO_SWAPS || {};
  var ribbon = window.CS_SEO_RIBBON || null;
  var busy = false;
  function apply() {
    if (busy) return; busy = true;
    try {
      if (staticTitle && document.title !== staticTitle && !location.hash) document.title = staticTitle;
      document.querySelectorAll('a[href$=".html"], a[href*=".html#"]').forEach(function (a) {
        var h = a.getAttribute('href'), m = h.match(/^(?:\.\/|\/)?([a-z0-9][a-z0-9-]*)\.html(#.*)?$/);
        if (m) a.setAttribute('href', (m[1] === 'index' ? '/' : '/' + m[1]) + (m[2] || ''));
      });
      document.querySelectorAll('img[src]').forEach(function (img) {
        var rel = img.getAttribute('src').split('?')[0].replace(/^\.?\//, '');
        if (swaps[rel]) img.setAttribute('src', img.getAttribute('src').replace(rel, swaps[rel]));
      });
      if (window.CS_PAGE_DATES && !document.querySelector('.page-dates')) {
        var h1 = document.querySelector('#main h1');
        if (h1) h1.insertAdjacentHTML('afterend', window.CS_PAGE_DATES);
      }
      if (window.CS_FOOTER_EXTRA && !document.querySelector('.footer-studio')) {
        var fw = document.querySelector('.footer-welcome .hand') || document.querySelector('.footer-welcome');
        if (fw) fw.insertAdjacentHTML(fw.classList.contains('hand') ? 'afterend' : 'beforeend', window.CS_FOOTER_EXTRA);
      }
      document.querySelectorAll('img[alt=""]').forEach(function (img) {
        var n = (img.getAttribute('src') || '').split('/').pop().replace(/\.(webp|png|jpe?g|svg|gif)$/, '').replace(/-(opt|lite|thumb|v\d+|\d{3,4})$/g, '').replace(/^\d+-[a-z-]+--/, '').replace(/[-_]+/g, ' ').trim();
        img.setAttribute('alt', 'Chaotic Sunshine illustration' + (n ? ': ' + n : ''));
      });
      if (ribbon && !document.querySelector('.season-ribbon')) {
        var main = document.getElementById('main');
        if (main && main.parentNode) {
          var wrap = document.createElement('div'); wrap.className = 'cs';
          var a = document.createElement('a'); a.className = 'season-ribbon'; a.href = ribbon.href; a.textContent = ribbon.text;
          wrap.appendChild(a); main.parentNode.insertBefore(wrap, main);
        }
      }
    } finally { busy = false; }
  }
  apply();
  var queued = false;
  new MutationObserver(function () { if (queued) return; queued = true; requestAnimationFrame(function () { queued = false; apply(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  window.addEventListener('hashchange', function () { setTimeout(apply, 0); });
})();
