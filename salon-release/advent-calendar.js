// O Come, All Ye Tired: Advent calendar behavior. Doors open on their morning (visitor's local date),
// past doors stay open, stars and opened doors are remembered in this browser only.
(function () {
  var page = document.querySelector('.adv-page');
  if (!page) return;
  document.documentElement.classList.add('js-adv');
  var YEAR = +page.getAttribute('data-adv-year') || new Date().getFullYear();
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var opened = store.get('cs-adv-open-' + YEAR) || [];
  var done = store.get('cs-adv-done-' + YEAR) || [];

  // Which door is today's? Before Dec 1: none. After Dec 25 (or a later year): all 25.
  var now = new Date();
  var today = 0;
  if (now.getFullYear() > YEAR || (now.getFullYear() === YEAR && now.getMonth() === 11 && now.getDate() > 25)) today = 25;
  else if (now.getFullYear() === YEAR && now.getMonth() === 11) today = now.getDate();
  var dayName = function (n) { return new Date(YEAR, 11, n).toLocaleDateString('en-US', { weekday: 'long' }); };

  // Countdown
  function countdown() {
    var el = $('[data-adv-count]'), hm = $('[data-adv-hm]');
    var t = new Date(), xmas = new Date(YEAR, 11, 25);
    var sleeps = Math.ceil((xmas - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    if (sleeps > 1) el.textContent = sleeps + ' sleeps till Christmas';
    else if (sleeps === 1) el.textContent = 'One more sleep. Christmas Eve!';
    else if (sleeps === 0) el.textContent = 'Merry Christmas!';
    else el.textContent = 'The doors stay open. Come back anytime.';
    if (sleeps >= 0 && sleeps <= 30 && hm) {
      var mid = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1) - t;
      var h = Math.floor(mid / 36e5), m = Math.floor((mid % 36e5) / 6e4);
      hm.textContent = today < 25 ? 'Next door opens in ' + h + 'h ' + m + 'm' : '';
    }
  }
  countdown(); setInterval(countdown, 30000);

  var doors = $$('[data-adv-door]');
  var status = $('[data-adv-status]');
  var nav = $('[data-adv-nav]');
  var current = 0;
  var story = document.getElementById('adv-story');
  function close() {
    if (!story.classList.contains('is-open')) return;
    story.classList.remove('is-open'); document.body.classList.remove('adv-locked');
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    var d = doors[current - 1]; if (d) d.focus();
  }
  $$('[data-adv-close]').forEach(function (b) { b.addEventListener('click', close); });
  story.addEventListener('click', function (e) { if (e.target === story) close(); });
  addEventListener('keydown', function (e) {
    if (!story.classList.contains('is-open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the card
      var f = $$('button, a[href]', story).filter(function (el) { return el.offsetParent !== null && !el.disabled; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  function paint() {
    doors.forEach(function (b) {
      var n = +b.getAttribute('data-adv-door');
      var isOpen = opened.indexOf(n) >= 0 && n <= today;
      b.classList.toggle('is-open', isOpen);
      b.classList.toggle('is-locked', n > today);
      b.classList.toggle('is-today', n === today && !isOpen);
      b.classList.toggle('is-done', done.indexOf(n) >= 0);
      b.classList.toggle('is-current', n === current);
      b.setAttribute('aria-label', 'Door ' + n + ': ' + dayName(n) + ', December ' + n + (n > today ? ' (opens that morning)' : isOpen ? ' (open)' : ' (ready to open)'));
    });
    $$('[data-adv-star]').forEach(function (s) { s.classList.toggle('is-on', done.indexOf(+s.getAttribute('data-adv-star')) >= 0); });
    var c = done.length, trk = $('[data-adv-trk]');
    if (trk) trk.textContent = c === 25 ? 'All 25 stars. You came tired, and He came anyway. Merry Christmas!' : c ? c + ' of 25 stars colored. Walking counts.' : 'No stars yet. Open today’s door to color your first one.';
  }

  // Doors are all visible; with script running, only one devotion shows at a time.
  $$('.adv-day').forEach(function (a) { a.hidden = true; });

  function show(n, focus) {
    $$('.adv-day').forEach(function (a) { a.hidden = +a.getAttribute('data-adv-day') !== n; a.classList.remove('is-revealed'); });
    var art = document.getElementById('day-' + n);
    if (!art) return;
    current = n;
    nav.hidden = false;
    story.classList.add('is-open'); document.body.classList.add('adv-locked');
    $('[data-adv-prev]').disabled = n <= 1;
    $('[data-adv-next]').disabled = n >= Math.min(25, Math.max(today, 1)) || n >= 25;
    void art.offsetWidth; art.classList.add('is-revealed');
    if (history.replaceState) history.replaceState(null, '', '#day-' + n);
    paint();
    story.scrollTop = 0;
    if (focus) {
      setTimeout(function () { var h = art.querySelector('h2'); if (h) h.focus({ preventScroll: true }); }, reduce ? 0 : 650);
    }
  }

  function open(n, from) {
    var b = doors[n - 1];
    if (n > today) {
      b.classList.remove('is-wiggle'); void b.offsetWidth; b.classList.add('is-wiggle');
      status.textContent = today === 0
        ? 'The doors start opening Tuesday, December 1. No peeking!'
        : 'Door ' + n + ' opens ' + dayName(n) + ', December ' + n + '. No peeking!';
      bells(true);
      return;
    }
    status.textContent = n === 25 ? 'Merry Christmas! The whole wall is open.' : '';
    if (opened.indexOf(n) < 0) { opened.push(n); store.set('cs-adv-open-' + YEAR, opened); }
    paint(); bells();
    if (n === 25) confetti();
    show(n, from !== 'load');
  }

  doors.forEach(function (b) { b.addEventListener('click', function () { open(+b.getAttribute('data-adv-door'), 'tap'); }); });
  $('[data-adv-prev]').addEventListener('click', function () { if (current > 1) open(current - 1); });
  $('[data-adv-next]').addEventListener('click', function () { if (current < 25) open(current + 1); });
  story.setAttribute('role', 'dialog'); story.setAttribute('aria-modal', 'true');
  $('[data-adv-today]').addEventListener('click', function () { if (today) open(today); });

  // Color the star
  $$('[data-adv-done]').forEach(function (btn) {
    var n = +btn.getAttribute('data-adv-done');
    function label() {
      var on = done.indexOf(n) >= 0;
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.querySelector('.adv-done-label').textContent = on ? 'Star colored. Well done.' : 'Color today’s star';
    }
    label();
    btn.addEventListener('click', function () {
      var i = done.indexOf(n);
      if (i >= 0) done.splice(i, 1); else { done.push(n); bells(); }
      store.set('cs-adv-done-' + YEAR, done);
      label(); paint();
      if (done.length === 25 && i < 0) confetti();
    });
  });

  // Copy the Pass It On line
  $$('[data-adv-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-adv-copy');
      var ok = function () { var t = btn.textContent; btn.textContent = 'Copied. Go make someone’s day.'; setTimeout(function () { btn.textContent = t; }, 2400); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(ok, function () {}); else ok();
    });
  });

  // Share the calendar
  $('[data-adv-share]').addEventListener('click', function () {
    var url = location.origin + location.pathname, title = 'O Come, All Ye Tired: a free Advent calendar';
    if (navigator.share) navigator.share({ title: title, text: '25 little doors, five minutes each. For anyone running Christmas on fumes.', url: url }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { status.textContent = 'Link copied. Send it to a tired friend.'; });
  });

  // Jingle bells, made in the browser (no audio file). Off until asked for.
  var bellsOn = false, ctx = null;
  var bellBtn = $('[data-adv-bells]');
  function bells(small) {
    if (!bellsOn) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      var notes = small ? [1568] : [1319, 1568, 1760, 2093, 1568];
      notes.forEach(function (f, i) {
        var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.09;
        o.type = 'triangle'; o.frequency.value = f + Math.random() * 30;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.5);
      });
    } catch (e) {}
  }
  bellBtn.addEventListener('click', function () {
    bellsOn = !bellsOn; bellBtn.setAttribute('aria-pressed', bellsOn ? 'true' : 'false');
    bellBtn.textContent = bellsOn ? 'Bells on' : 'Jingle bells';
    bells();
  });

  // Snow and confetti share one canvas layer.
  var sky = null, sctx = null, flakes = [], bits = [], snowing = false, raf = 0;
  function layer() {
    if (sky) return;
    sky = document.createElement('canvas'); sky.className = 'adv-sky'; sky.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sky); sctx = sky.getContext('2d'); size(); addEventListener('resize', size);
  }
  function size() { if (sky) { sky.width = innerWidth; sky.height = innerHeight; } }
  function frame() {
    sctx.clearRect(0, 0, sky.width, sky.height);
    flakes.forEach(function (f) {
      f.y += f.s; f.x += Math.sin((f.y + f.p) / 40) * 0.6;
      if (f.y > sky.height + 5) { f.y = -5; f.x = Math.random() * sky.width; }
      sctx.beginPath(); sctx.arc(f.x, f.y, f.r, 0, 6.3); sctx.fillStyle = 'rgba(255,255,255,' + f.a + ')'; sctx.fill();
    });
    bits = bits.filter(function (b) { return b.life > 0; });
    bits.forEach(function (b) {
      b.vy += 0.12; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life--;
      sctx.save(); sctx.translate(b.x, b.y); sctx.rotate(b.r); sctx.fillStyle = b.c; sctx.fillRect(-4, -2, 8, 4); sctx.restore();
    });
    if (snowing || bits.length) raf = requestAnimationFrame(frame); else { sctx.clearRect(0, 0, sky.width, sky.height); raf = 0; }
  }
  function run() { if (!raf) raf = requestAnimationFrame(frame); }
  var snowBtn = $('[data-adv-snow]');
  snowBtn.addEventListener('click', function () {
    snowing = !snowing; snowBtn.setAttribute('aria-pressed', snowing ? 'true' : 'false');
    snowBtn.textContent = snowing ? 'Snow on' : 'Let it snow';
    layer();
    if (snowing) {
      var count = reduce ? 40 : 110;
      flakes = Array.from({ length: count }, function () { return { x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 3, s: reduce ? 0 : 0.5 + Math.random() * 1.4, p: Math.random() * 100, a: 0.5 + Math.random() * 0.5 }; });
    } else flakes = [];
    if (reduce && snowing) { frame(); return; }
    run();
  });
  function confetti() {
    if (reduce) return;
    layer();
    var colors = ['#0F7C80', '#0B5D74', '#1F3A8A', '#D9467F', '#E0A526', '#F4CD70'];
    for (var i = 0; i < 160; i++) bits.push({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 9 - 3, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: colors[i % colors.length], life: 120 + Math.random() * 60 });
    run();
  }

  // Start: deep link, else today's door if already opened, else wait for a tap.
  paint();
  var m = location.hash.match(/^#day-(\d+)$/);
  var start = m ? +m[1] : 0;
  if (start && start <= today) { if (opened.indexOf(start) < 0) opened.push(start); show(start, true); }
  else if (start > today && start <= 25) { status.textContent = 'Door ' + start + ' opens ' + dayName(start) + ', December ' + start + '. No peeking!'; }
  else if (today) status.textContent = 'Door ' + today + ' is ready. Go on, open it.';
  else status.textContent = 'The doors start opening Tuesday, December 1.';
  paint();
  addEventListener('hashchange', function () { var h = location.hash.match(/^#day-(\d+)$/); if (h && +h[1] !== current) open(+h[1], 'hash'); });
})();
