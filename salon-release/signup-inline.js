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
