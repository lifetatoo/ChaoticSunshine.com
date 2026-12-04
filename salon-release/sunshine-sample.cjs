// /sunshine-mail-sample: one complete illustrated Sunshine Mail letter with every section a subscriber gets.
// Content lives in sunshine-sample-issue.json, which also feeds the Kit email build (email/build-email.cjs),
// so the web sample and the email stay word-for-word the same.
const fs = require('fs'), path = require('path');

module.exports = function sunshineSample(out) {
  const file = path.join(out, 'sunshine-mail-sample.html');
  if (!fs.existsSync(file)) return;
  const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'sunshine-sample-issue.json'), 'utf8'));
  const p = list => list.map(t => `<p>${t}</p>`).join('');
  const band = (cls, num, label, kicker) =>
    `<header class="ssl-band ssl-${cls}"><span class="ssl-band-paint" aria-hidden="true"></span><span class="ssl-band-num" aria-hidden="true">${num}</span><h2>${label}</h2><p class="ssl-kicker">${kicker}</p></header>`;

  const letter =
    `<article class="ssl-letter" aria-labelledby="ssl-title">` +
    `<div class="ssl-paper">` +
    `<header class="ssl-mast"><img class="ssl-mast-art" src="assets/sunshine-mail-header-art.webp" alt="Watercolor Sunshine Mail header with a tall flower and sun" width="2048" height="1024">` +
    `<p class="ssl-brand"><img src="assets/wordmark-opt.webp" alt="Chaotic Sunshine" width="900" height="300"></p>` +
    `<p class="ssl-mast-title" aria-hidden="true"><span>Sunshine Mail</span><span class="ssl-sun">✷</span></p>` +
    `<p class="ssl-issue">${d.issue} · A monthly letter from Amy Grace · ${d.passage}</p>` +
    `<h1 id="ssl-title">${d.title.replace(/(\.\s)([^.]+\.)$/, '$1<em>$2</em>')}</h1>` +
    `</header>` +
    `<figure class="ssl-art"><img src="${d.art}" alt="${d.artAlt}" width="1200" height="960" loading="lazy" decoding="async"><figcaption>${d.caption}</figcaption></figure>` +

    `<section class="ssl-section" aria-labelledby="ssl-letter-h">` +
    `<header class="ssl-band ssl-pink"><span class="ssl-band-paint" aria-hidden="true"></span><span class="ssl-band-num" aria-hidden="true">1</span><h2 id="ssl-letter-h">The letter</h2><p class="ssl-kicker">${d.letter.kicker}</p></header>` +
    `<p class="ssl-hello">${d.letter.hello}</p>${p(d.letter.paragraphs)}</section>` +

    `<section class="ssl-section" aria-labelledby="ssl-disc-h">` +
    band('teal', '2', 'A Bible discovery', d.discovery.kicker).replace('<h2>', '<h2 id="ssl-disc-h">') +
    `<h3 class="ssl-title">${d.discovery.title}</h3>${p(d.discovery.paragraphs)}` +
    `<div class="ssl-questions"><h4>${d.discovery.questionsTitle}</h4><ol>${d.discovery.questions.map(q => `<li>${q}</li>`).join('')}</ol></div></section>` +

    `<section class="ssl-section" aria-labelledby="ssl-make-h">` +
    band('sapphire', '3', 'Make something', d.make.kicker).replace('<h2>', '<h2 id="ssl-make-h">') +
    `<figure class="ssl-journal"><img src="${d.make.art}" alt="${d.make.artAlt}" width="1200" height="1280" loading="lazy" decoding="async"></figure><p class="ssl-after">${d.make.sampleCaption}</p><figure class="ssl-journal ssl-filled"><img src="${d.make.sampleArt}" alt="${d.make.sampleAlt}" width="1200" height="1400" loading="lazy" decoding="async"></figure></section>` +

    `<section class="ssl-section" aria-labelledby="ssl-quest-h">` +
    band('emerald', '4', 'Side quest', d.quest.kicker).replace('<h2>', '<h2 id="ssl-quest-h">') +
    `<h3 class="ssl-title">${d.quest.title}</h3><figure class="ssl-quests"><img src="${d.quest.art}" alt="${d.quest.artAlt}" width="1200" height="1314" loading="lazy" decoding="async"></figure></section>` +

    `<aside class="ssl-verse" aria-label="A verse to carry"><p class="ssl-verse-label">A verse to carry</p><blockquote><p>“${d.verse.text}”</p></blockquote><p class="ssl-verse-ref">${d.verse.ref}</p></aside>` +
    `<div class="ssl-sign"><p class="ssl-signoff">${d.signoff}</p><p class="ssl-name">${d.name} <span class="ssl-flower"><svg viewBox="-24 -32 48 84" width="30" height="52" aria-hidden="true"><path d="M0 50 V-2" stroke="#0b5d4a" stroke-width="3.5" fill="none"/><path d="M0 30 c-14 -3 -20 -12 -18 -20 c11 2 17 9 18 20z M0 40 c14 -3 20 -12 18 -20 c-11 2 -17 9 -18 20z" fill="#1c8a6a"/><circle cx="0" cy="-14" r="7.5" fill="#e0a526"/><g fill="#b0246b"><ellipse cx="0" cy="-27" rx="5.5" ry="8"/><ellipse cx="12" cy="-18" rx="5.5" ry="8" transform="rotate(72 12 -18)"/><ellipse cx="8" cy="-3" rx="5.5" ry="8" transform="rotate(144 8 -3)"/><ellipse cx="-8" cy="-3" rx="5.5" ry="8" transform="rotate(216 -8 -3)"/><ellipse cx="-12" cy="-18" rx="5.5" ry="8" transform="rotate(288 -12 -18)"/></g></svg></span></p><p class="ssl-ps">${d.ps}</p></div><img class="ssl-foot-art" src="assets/sunshine-mail-footer-art.webp" alt="" width="2048" height="1024" loading="lazy">` +
    `</div></article>`;

  const body =
    `<section class="ssl-stage"><div class="wrap">` +
    `<p class="ssl-intro">Here’s a whole Sunshine Mail letter, start to finish. Every month brings a letter from Amy, a Bible discovery, something to make and a side quest.</p>` +
    letter +
    `<p class="ssl-cta"><a class="button" href="/subscribe#sunday-letter">Send me Sunshine Mail, free →</a><small>One letter a month. Unsubscribe anytime.</small></p>` +
    `</div></section>`;

  let html = fs.readFileSync(file, 'utf8');
  const start = html.indexOf('<div class="cs legacy-content">');
  const end = html.indexOf('</main>', start);
  if (start < 0 || end < 0) throw Error('sunshine-sample: page structure changed');
  html = html.slice(0, start) + `<div class="cs legacy-content ssl-page">${body}</div>` + html.slice(end);
  html = html.replace('</head>', '<link rel="stylesheet" href="/sunshine-sample.css"></head>');
  fs.writeFileSync(file, html);
  fs.copyFileSync(path.join(__dirname, 'sunshine-sample.css'), path.join(out, 'sunshine-sample.css'));
  const emailDir = path.join(__dirname, 'email', 'images');
  if (fs.existsSync(emailDir)) {
    fs.mkdirSync(path.join(out, 'email'), { recursive: true });
    for (const f of fs.readdirSync(emailDir)) fs.copyFileSync(path.join(emailDir, f), path.join(out, 'email', f));
  }
};
