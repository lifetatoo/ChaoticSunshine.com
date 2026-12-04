// Advent calendar for /advent: 25 doors from "O Come, All Ye Tired", one devotion behind each.
// Content lives in advent-days.json (extracted from the guide PDF). Every day is rendered as real HTML
// so it reads without JavaScript and can be found by search; advent-calendar.js adds the doors,
// date locks, stars, snow and bells.
const fs = require('fs'), path = require('path');

module.exports = function adventCalendar(out) {
  const file = path.join(out, 'advent.html');
  if (!fs.existsSync(file)) return;
  const data = require('./advent-days.json');
  const esc = s => String(s == null ? '' : s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const year = data.year;
  const weekday = n => new Date(Date.UTC(year, 11, n)).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  const colors = ['teal', 'pink', 'sapphire', 'peacock', 'pink', 'teal', 'peacock', 'sapphire', 'teal', 'sapphire', 'pink', 'peacock', 'sapphire', 'teal', 'pink', 'peacock', 'teal', 'pink', 'sapphire', 'peacock', 'pink', 'sapphire', 'teal', 'peacock', 'gold'];
  const gateway = ref => 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref) + '&version=NIV';
  const g = data.gatherings;

  const doorStar = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M50 4l12.6 29.4 31.9 2.9-24.2 21 7.3 31.2L50 72.1 22.4 88.5l7.3-31.2-24.2-21 31.9-2.9z"/></svg>';
  const snippet = v => { const t = String(v).replace(/^["“]|["”]$/g, '').split(/(?<=[.;!?])\s/)[0]; if (t.length <= 70) return t; const cut = t.slice(0, 66); return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:]$/, '') + '…'; };
  const doors = data.days.map(d => {
    const n = d.day, nn = String(n).padStart(2, '0');
    return `<li class="adv-slot"><button type="button" class="adv-door adv-${colors[n - 1]}" data-adv-door="${n}" aria-label="Door ${n}: ${esc(weekday(n))}, December ${n}" aria-controls="day-${n}">` +
      `<span class="adv-band" aria-hidden="true"><span class="adv-star-badge" data-adv-star="${n}">${doorStar}<span class="adv-star-num">${n}</span></span></span>` +
      `<span class="adv-door-box"><span class="adv-door-inside" aria-hidden="true"><span class="adv-in-title">${esc(d.title)}</span><span class="adv-in-verse">“${esc(snippet(d.verse))}”</span><span class="adv-in-ref">${esc(d.ref)}</span></span>` +
      `<span class="adv-door-front" aria-hidden="true"><img src="assets/advent-door-${nn}.webp" alt="Painted Advent door number ${n}" width="430" height="448" decoding="async"${n > 10 ? ' loading="lazy"' : ''}></span></span></button></li>`;
  }).join('');

  const weekOf = n => n <= 7 ? 1 : n <= 14 ? 2 : n <= 21 ? 3 : n <= 24 ? 4 : 5;
  const weekStart = [0, 1, 8, 15, 22, 25];
  const candles = n => {
    const w = weekOf(n);
    const c = [['Hope', 'purple'], ['Peace', 'purple'], ['Joy', 'pink'], ['Love', 'purple']].map(([name, tone], i) =>
      `<span class="adv-candle adv-candle-${tone}${i < w ? ' is-lit' : ''}"><span class="adv-flame"></span></span>`).join('');
    return `<div class="adv-candles" role="img" aria-label="${w === 5 ? 'All five candles lit' : w + ' of 4 Advent candles lit'}">${c}<span class="adv-candle adv-candle-white${w === 5 ? ' is-lit' : ''}"><span class="adv-flame"></span></span></div>`;
  };
  function ritual(n) {
    if (g[String(n)]) return '';
    const w = weekOf(n), x = g[String(weekStart[w])];
    const lit = ['Hope', 'Hope and Peace', 'Hope, Peace and the pink Joy', 'Hope, Peace, Joy and Love'][w - 1];
    const say = `<dl class="adv-say">${x.say.map(([who, line]) => `<dt>${esc(who)}</dt><dd>${esc(line)}</dd>`).join('')}</dl>`;
    return `<section class="adv-ritual" aria-label="Tonight's ritual"><div class="adv-ritual-head">${candles(n)}<div><p class="adv-gtag">Tonight's ritual</p><h3>Light the ${esc(lit)} candle${w > 1 ? 's' : ''}</h3><p>Gather whoever's around, even if that's just you and the dog. Light the candle${w > 1 ? 's' : ''}, read today's verse out loud, and say it together.</p></div></div>` +
      `<h4>Say it together</h4>${say}<div class="adv-gcols"><div><h4>This week's memory verse</h4><p>“${esc(x.verse[0])}” <cite>${esc(x.verse[1])}</cite></p></div><div><h4>No candle?</h4><p>${esc(x.noCandle.replace(/^No candle\? /, ''))}</p></div></div></section>`;
  }
  function gathering(n) {
    const x = g[String(n)];
    if (!x) return '';
    const say = `<dl class="adv-say">${x.say.map(([who, line]) => `<dt>${esc(who)}</dt><dd>${esc(line)}</dd>`).join('')}</dl>`;
    if (x.party) return `<section class="adv-gathering adv-party" aria-label="${esc(x.title)}">${candles(n)}<p class="adv-gtag">Christmas Day</p><h3>${esc(x.title)}</h3><p>${esc(x.setup)}</p><h4>Say it together</h4>${say}<h4>Your Christmas Day party list</h4><ul>${x.party.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>`;
    return `<section class="adv-gathering" aria-label="This week's gathering">${candles(n)}<p class="adv-gtag">This week's gathering · the ${esc(x.candle)} candle</p><h3>${esc(x.title)}</h3><p>${esc(x.setup)}</p><h4>Say it together</h4>${say}` +
      `<div class="adv-gcols"><div><h4>Memory verse</h4><p>“${esc(x.verse[0])}” <cite>${esc(x.verse[1])}</cite></p><h4>Tiny practice · ${esc(x.practice[0])}</h4><p>${esc(x.practice[1])}</p></div>` +
      `<div><h4>For little ones</h4><p>${esc(x.little)}</p><h4>The treat path</h4><p>${esc(x.treat)}. ${esc(x.noCandle)} The full recipe is in the free guide.</p><h4>Make it merry</h4><p>${esc(x.merry)}</p></div></div></section>`;
  }

  const articles = data.days.map(d => {
    const n = d.day, sleeps = 25 - n;
    const passText = `${d.passOn} (From O Come, All Ye Tired, a free Advent calendar: https://chaoticsunshine.com/advent#day-${n})`;
    return `<article class="adv-day adv-${colors[n - 1]}" id="day-${n}" data-adv-day="${n}" aria-labelledby="day-${n}-title">` +
      `<button type="button" class="adv-close" data-adv-close aria-label="Close and go back to the doors">×</button>` +
      `<img class="adv-day-door" src="assets/advent-door-${String(n).padStart(2, '0')}.webp" alt="Painted Advent door number ${n}" width="430" height="448" loading="lazy" decoding="async">` +
      `<div class="adv-day-top"><span class="adv-pill adv-${colors[n - 1]}">Day ${n} of 25 · ${esc(d.theme)}</span><span class="adv-sleeps">${sleeps ? `${sleeps} sleep${sleeps === 1 ? '' : 's'} till Christmas` : 'Merry Christmas!'}</span></div>` +
      `<h2 id="day-${n}-title" tabindex="-1">No. ${n}: ${esc(d.title)}</h2>` +
      `<p class="adv-date">${esc(weekday(n))}, December ${n} · about 5 minutes${d.story ? ` · Whole story: <a href="${gateway(d.story)}" target="_blank" rel="noopener">${esc(d.story)}</a>` : ''}</p>` +
      `<blockquote class="adv-verse"><p>“${esc(d.verse.replace(/^["“]|["”]$/g, ''))}”</p><cite>${esc(d.ref)} (NIV)</cite></blockquote>` +
      `<div class="adv-grid"><div class="adv-main"><h3>Soul Snack</h3><p>${esc(d.snack)}</p>` +
      `<div class="adv-sit"><h3>Sit with this</h3><p>${esc(d.sit)}</p></div>` +
      `<div class="adv-pray"><h3>Pray</h3><p>${esc(d.pray)}</p></div></div>` +
      `<aside class="adv-side" aria-label="More for today"><div class="adv-card adv-little"><h3>For little ones</h3><p>${esc(d.little)}</p></div>` +
      `<div class="adv-card adv-know"><h3>Did you know?</h3><p>${esc(d.know)}</p></div>` +
      `<div class="adv-card adv-step"><h3>Today's tiny step</h3><p>${esc(d.step)}</p></div></aside></div>` +
      (d.margin ? `<p class="adv-margin">Margin note: ${esc(d.margin)}</p>` : '') +
      `<div class="adv-delight"><p class="adv-delight-tag">Surprise! Today's Christmas delight</p><p class="adv-delight-text">${esc(d.delight)}</p></div>` +
      gathering(n) + ritual(n) +
      `<div class="adv-pass"><h3>Pass it on</h3><p class="adv-pass-line">“${esc(d.passOn)}”</p><div class="adv-pass-actions"><button type="button" class="adv-btn" data-adv-copy="${esc(passText)}">Copy it for a tired friend</button><a class="adv-btn adv-btn-quiet" href="sms:?&amp;body=${encodeURIComponent(passText)}">Text it</a></div></div>` +
      `<div class="adv-done"><button type="button" class="adv-btn adv-star-btn" data-adv-done="${n}" aria-pressed="false"><span aria-hidden="true">★</span> <span class="adv-done-label">Color this door's star</span></button><span class="adv-done-note">Color me when you're done.</span></div>` +
      `</article>`;
  }).join('');

  const bulbs = Array.from({ length: 22 }, (_, i) => `<span class="adv-bulb" style="--i:${i}"></span>`).join('');

  const calendar = `<div class="adv-page" data-adv-year="${year}">` +
    `<section class="adv-hero"><div class="adv-garland" aria-hidden="true">${bulbs}</div><div class="wrap adv-head">` +
    `<p class="adv-kicker">The Chaotic Sunshine Advent Calendar · ${year}</p><h1 data-brand-title>O Come, All Ye Tired</h1>` +
    `<p class="adv-sub">25 little doors, December 1 to 25. Behind each one: five minutes with God, an honest laugh, a tiny step, and a Christmas delight. Come tired. He came anyway.</p>` +
    `<p class="adv-count"><span data-adv-count>Christmas is coming.</span> <span class="adv-hm" data-adv-hm></span></p>` +
    `<div class="adv-tools"><button type="button" class="adv-chip" data-adv-snow aria-pressed="false">Let it snow</button><button type="button" class="adv-chip" data-adv-bells aria-pressed="false">Jingle bells</button><button type="button" class="adv-chip" data-adv-share>Share the calendar</button><a class="adv-chip" href="#adv-take-home">Get the free 44-page guide</a></div>` +
    `</div></section>` +
    `<section class="adv-wall" aria-labelledby="adv-wall-title"><div class="wrap"><h2 id="adv-wall-title" class="adv-wall-title">Open today's door</h2>` +
    `<ol class="adv-doors">${doors}</ol>` +
    `<p class="adv-status" data-adv-status role="status" aria-live="polite"></p><p class="adv-trk-count" data-adv-trk aria-live="polite"></p>` +
    `<p class="adv-hint">Read a door, then color its star. Missed a day? Every past door stays open, and so does your permission slip to skip without guilt. Future doors stay shut until their morning. No peeking.</p></div></section>` +
    `<section class="adv-story" id="adv-story" aria-label="Today's devotion"><div class="wrap">${articles}` +
    `<nav class="adv-nav" aria-label="Move between doors" data-adv-nav hidden><button type="button" class="adv-btn adv-btn-quiet" data-adv-prev>← <span class="adv-nav-long">Previous </span>Door</button><button type="button" class="adv-btn" data-adv-today>Today</button><button type="button" class="adv-btn adv-btn-quiet" data-adv-next><span class="adv-nav-long">Next </span>Door →</button><button type="button" class="adv-btn adv-btn-quiet" data-adv-close>All 25 doors</button></nav></div></section>` +
    `</div>`;

  let html = fs.readFileSync(file, 'utf8');
  const start = html.indexOf('<section class="">', html.indexOf('class="cs legacy-content"'));
  const keep = html.indexOf('<section class="gold">', start);
  if (start < 0 || keep < 0) throw Error('advent-calendar: page structure changed');
  const old = html.slice(start, keep);
  const cover = (old.match(/<img src="([^"]*o-come-all-ye-tired[^"]*)"/) || [])[1] || 'assets/19-web-optimized/01-guide-product-cards--o-come-all-ye-tired-product-1200.webp';
  const takeHome = `<section class="adv-take" id="adv-take-home"><div class="wrap split"><div><p class="eyebrow">The whole thing, on paper</p><h2>Take the free guide home.</h2><p>All 25 days plus four weekend gatherings, four recipes (Hope Cider, Fancy Hot Chocolate, Night Shift Star Cookies, Christmas Eve Crinkles), 25 Little Christmas Delights, a tracker to color, a 4-week group plan, and invite cards. Print every copy you want.</p><div class="actions"><a class="button" href="guides/advent-print.pdf" download>Download the print-friendly PDF</a><a class="text-link" href="guides/advent.pdf" download>Download the full-color PDF</a></div><small>Free PDF · 44 pages</small></div><img src="${esc(cover)}" alt="O Come, All Ye Tired illustrated cover" width="1100" height="1100" loading="lazy" decoding="async"></div></section>`;
  html = html.slice(0, start) + calendar + takeHome + html.slice(keep);
  html = html.replace('</head>', '<link rel="stylesheet" href="/advent-calendar.css"></head>')
    .replace('</body>', '<script defer src="/advent-calendar.js"></script></body>');
  fs.writeFileSync(file, html);
  for (const f of ['advent-calendar.css', 'advent-calendar.js']) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
  console.log('ADVENT_CALENDAR ' + JSON.stringify({ days: data.days.length, gatherings: Object.keys(g).length }));
};
