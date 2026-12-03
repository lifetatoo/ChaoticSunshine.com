// Renders the Side Quest as three pick-one cards (readable, for web and email). Words come from the issue JSON.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../node_modules/playwright'));
const A = 'file://' + path.resolve(__dirname, '../assets');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../sunshine-sample-issue.json'), 'utf8')).quest;
const icons = {
  sun: '<circle cx="40" cy="40" r="15" fill="#e0a526"/><g stroke="#e0a526" stroke-width="4" stroke-linecap="round"><path d="M40 8v10M40 62v10M8 40h10M62 40h10M17 17l7 7M56 56l7 7M63 17l-7 7M24 56l-7 7"/></g>',
  tag: '<path d="M14 26h40l14 14-14 14H14z" fill="#ef7fb4" stroke="#b0246b" stroke-width="3" stroke-linejoin="round"/><circle cx="56" cy="40" r="4" fill="#fffaf0"/><path d="M22 36h22M22 44h16" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>',
  cal: '<rect x="14" y="18" width="52" height="48" rx="6" fill="#fff" stroke="#1d3c8c" stroke-width="3"/><rect x="14" y="18" width="52" height="14" rx="6" fill="#1d3c8c"/><path d="M26 12v12M54 12v12" stroke="#1d3c8c" stroke-width="4" stroke-linecap="round"/><path d="M30 48l7 7 14-15" stroke="#0e8c8c" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
};
const colors = [['#fff4d6', '#e0a526', 'repeating-linear-gradient(90deg,#e0a526 0 10px,#f6d681 10px 17px)', -1.6], ['#ffe8f1', '#d6337f', 'radial-gradient(#fff9 2.5px,transparent 3px) 0 0/12px 12px,#ef7fb4', 1.4], ['#e6f2fb', '#1d3c8c', 'repeating-linear-gradient(45deg,#bfe6dc 0 7px,#e9f7f2 7px 14px)', -1]];
const html = `<!doctype html><style>
@font-face{font-family:Hand;src:url(${A}/nanum-pen-script-400-subset.ttf)}
@font-face{font-family:Marker;src:url(${A}/permanent-marker-400.ttf)}
body{margin:0}
#q{width:600px;padding:14px 0 18px;background:#fffaf0;position:relative}
.top{text-align:center;font:400 30px/1.1 Hand;color:#0b5d4a;margin:0 0 10px}
.card{position:relative;margin:22px 36px 0;padding:18px 22px 16px 112px;border-radius:12px;border:2px solid;box-shadow:4px 6px 0 #1b17261a;min-height:96px}
.tape{position:absolute;top:-12px;left:50%;width:100px;height:26px;margin-left:-50px;opacity:.92;box-shadow:0 1px 2px #0002}
.icon{position:absolute;left:18px;top:50%;margin-top:-40px;width:80px;height:80px}
.num{position:absolute;right:14px;top:10px;font:400 18px/1 Marker;opacity:.5}
h3{margin:0 0 4px;font:400 26px/1.1 Marker}
p{margin:0;font:400 27px/1.15 Hand;color:#2b2140}
.stamp{margin:24px auto 0;width:max-content;padding:8px 18px;border:3px solid #0b5d4a;border-radius:8px;font:400 18px/1 Marker;color:#0b5d4a;transform:rotate(-3deg);letter-spacing:1px}
</style><div id="q"><div class="top">Pick one. Do it this week.</div>
${d.options.map((o, i) => { const [bg, ink, tape, r] = colors[i]; return `<div class="card" style="background:${bg};border-color:${ink};transform:rotate(${r}deg)"><div class="tape" style="background:${tape}"></div><svg class="icon" viewBox="0 0 80 80">${icons[o.icon]}</svg><div class="num" style="color:${ink}">0${i + 1}</div><h3 style="color:${ink}">${o.title}</h3><p>${o.text}</p></div>`; }).join('')}
<div class="stamp">BRING BACK A STORY</div></div>`;
(async () => {
  const tmp = require('os').tmpdir() + '/quests.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 640, height: 900 }, deviceScaleFactor: 2 });
  await p.goto('file://' + tmp, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.locator('#q').screenshot({ path: '/tmp/quest-cards.png' });
  await b.close(); console.log('QUESTS ok');
})();
