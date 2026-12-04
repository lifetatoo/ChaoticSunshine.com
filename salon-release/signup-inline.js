// Sunshine Mail signup without leaving the site.
// Any form that posts to a Kit form endpoint is sent in the background and thanked in place.
// If Kit refuses it for any reason other than a mistyped email, or the network fails,
// the form falls back to its normal submit (the reader goes to Kit), so no signup is lost.
(function () {
  var KIT = /^https:\/\/app\.kit\.com\/forms\/\d+\/subscriptions$/;
  function statusFor(form) {
    var el = form.querySelector('[role="status"]') || (form.id && document.getElementById(form.id.replace('sunshine-signup', 'signup-status')));
    if (!el) {
      el = document.createElement('p');
      el.className = 'notice signup-inline-status';
      el.setAttribute('role', 'status');
      form.appendChild(el);
    }
    return el;
  }
  function thank(form, name) {
    var box = document.createElement('div');
    box.className = 'signup-inline-thanks';
    box.setAttribute('tabindex', '-1');
    box.setAttribute('role', 'status');
    var h = document.createElement('h2');
    h.textContent = name ? 'You’re in, ' + name + '!' : 'You’re in!';
    var p = document.createElement('p');
    p.textContent = 'Check your inbox for a note from Amy Grace. If it asks you to confirm, tap the button and you’re all set. Not there in a few minutes? Peek in Promotions or spam.';
    box.appendChild(h); box.appendChild(p);
    form.replaceChildren(box);
    box.focus();
  }
  // Spam protection: when a Turnstile site key is set, each signup form gets a quiet Cloudflare check
  // and signups go through /api/subscribe, which verifies the check before adding anyone to Kit.
  var SITEKEY = window.CS_TURNSTILE_SITEKEY || '';
  var widgets = new WeakMap(), protectedMode = !!SITEKEY;
  function mountChecks() {
    if (!window.turnstile) return;
    document.querySelectorAll('form').forEach(function (form) {
      if (!KIT.test(form.action) || widgets.has(form)) return;
      var slot = document.createElement('div');
      slot.className = 'signup-check';
      var button = form.querySelector('button[type="submit"], button:not([type])');
      if (button && button.parentNode) button.parentNode.insertBefore(slot, button); else form.appendChild(slot);
      try { widgets.set(form, window.turnstile.render(slot, { sitekey: SITEKEY, action: 'subscribe', appearance: 'interaction-only', size: 'flexible' })); } catch (e) {}
    });
  }
  if (protectedMode) {
    window.csTurnstileReady = mountChecks;
    var tag = document.createElement('script');
    tag.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=csTurnstileReady';
    tag.async = true; tag.defer = true;
    document.head.appendChild(tag);
    new MutationObserver(function () { mountChecks(); }).observe(document.documentElement, { childList: true, subtree: true });
  }
  function sendProtected(form, button, label, status, name, fallback) {
    var data = new FormData(form), id = widgets.get(form);
    var token = id !== undefined && window.turnstile ? window.turnstile.getResponse(id) : '';
    if (!token) {
      if (button) { button.disabled = false; button.textContent = label; }
      status.textContent = 'One moment while a quick spam check finishes, then tap the button again.';
      return;
    }
    fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: String(data.get('email_address') || ''), first_name: String(data.get('fields[first_name]') || ''), website: String(data.get('website') || ''), token: token }) })
      .then(function (r) { return r.json().then(function (res) { return { code: r.status, res: res }; }); })
      .then(function (x) {
        if (x.res && x.res.ok) { thank(form, name); return; }
        if (x.code === 503 && x.res && x.res.error === 'not-configured') { protectedMode = false; fallback(); return; }
        if (button) { button.disabled = false; button.textContent = label; }
        status.textContent = (x.res && x.res.error) || 'Something went sideways. Please try again.';
        try { window.turnstile.reset(id); } catch (e) {}
      })
      .catch(function () {
        if (button) { button.disabled = false; button.textContent = label; }
        status.textContent = 'Sunshine Mail could not be reached. Please try again in a minute.';
      });
  }
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!(form instanceof HTMLFormElement) || !KIT.test(form.action) || event.defaultPrevented) return;
    if (!window.fetch || !window.FormData) return;
    event.preventDefault();
    var button = form.querySelector('button[type="submit"], button:not([type])');
    var label = button ? button.textContent : '';
    var status = statusFor(form);
    if (button) { button.disabled = true; button.textContent = 'Sending…'; }
    status.textContent = '';
    var data = new FormData(form);
    var name = String(data.get('fields[first_name]') || '').trim().split(/\s+/)[0];
    function fallback() { HTMLFormElement.prototype.submit.call(form); }
    if (protectedMode) { sendProtected(form, button, label, status, name, fallback); return; }
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.status === 'success') { thank(form, name); return; }
        var fields = (res && res.errors && res.errors.fields) || [];
        if (fields.indexOf('email_address') >= 0 && fields.indexOf('bot_quarantine') < 0) {
          if (button) { button.disabled = false; button.textContent = label; }
          status.textContent = 'That email address doesn’t look quite right. Could you check it?';
          var email = form.querySelector('[name="email_address"]');
          if (email) email.focus();
          return;
        }
        fallback();
      })
      .catch(fallback);
  });
})();
