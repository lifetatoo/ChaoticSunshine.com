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
