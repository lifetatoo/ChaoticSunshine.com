// Renders the Make Something journal page (readable handwriting, drawn knot doodle) for web and email.
// Run: node salon-release/email/render-journal.cjs  (needs Chrome)
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../node_modules/playwright'));
const A = 'file://' + path.resolve(__dirname, '../assets');
const steps = [
  'Cut a piece of string about as long as your hand.',
  'Tie one knot for each thing you have carried too long.',
  'Read Luke 13:12. Jesus sees you first.',
  'Untie one knot. Pray one honest sentence.',
  'Tape it in your Bible, knots and all.'
];
const html = `<!doctype html><style>
@font-face{font-family:Hand;src:url(${A}/nanum-pen-script-400-subset.ttf)}
@font-face{font-family:Marker;src:url(${A}/permanent-marker-400.ttf)}
body{margin:0;background:transparent}
#pg{position:relative;width:600px;height:640px;padding:26px 0 0;box-sizing:border-box}
.page{position:absolute;left:34px;right:34px;top:30px;bottom:24px;background:#fffdf6;
 background-image:linear-gradient(90deg,transparent 62px,#e8a0b8 62px,#e8a0b8 64px,transparent 64px),repeating-linear-gradient(#fffdf6 0 33px,#c9dcea 33px 34px);
 box-shadow:0 12px 26px #1b172633,0 2px 4px #1b172622;transform:rotate(-1.2deg);border-radius:3px}
.tape{position:absolute;width:120px;height:32px;opacity:.9;box-shadow:0 1px 3px #0002;z-index:3}
.t1{left:14px;top:14px;transform:rotate(-24deg);background:radial-gradient(#fff9 2.5px,transparent 3px) 0 0/12px 12px,#ef7fb4}
.t2{right:12px;top:18px;transform:rotate(22deg);background:repeating-linear-gradient(90deg,#e0a526 0 10px,#f6d681 10px 17px)}
.t3{right:20px;bottom:6px;transform:rotate(-18deg);background:repeating-linear-gradient(45deg,#bfe6dc 0 7px,#e9f7f2 7px 14px)}
.ink{position:absolute;left:112px;right:40px;top:58px;color:#2b2140;transform:rotate(-1.2deg)}
h1{margin:0;font:400 46px/1 Marker;color:#b0246b;letter-spacing:.5px}
.sub{font:400 26px/34px Hand;color:#0e8c8c;margin:6px 0 10px}
ol{margin:0;padding:0;list-style:none;counter-reset:s}
li{counter-increment:s;position:relative;font:400 29px/34px Hand;margin:0 0 0 0;padding-left:34px;margin-bottom:8px}
li::before{content:counter(s);position:absolute;left:0;top:2px;width:26px;height:26px;border:2px solid #1d3c8c;border-radius:50%;font:400 20px/26px Hand;text-align:center;color:#1d3c8c}
.knot{position:absolute;left:96px;right:40px;bottom:40px;height:110px}
.note{position:absolute;left:6px;top:270px;width:58px;font:400 22px/24px Hand;color:#5e2a84;transform:rotate(-90deg);transform-origin:left top;white-space:nowrap}
.heart{position:absolute;right:54px;top:70px;font:34px/1 serif;color:#d6337f}
</style>
<div id="pg"><div class="page"></div><div class="tape t1"></div><div class="tape t2"></div><div class="tape t3"></div>
<div class="ink"><h1>Untie the knot</h1><div class="sub">5 minutes. A string and a pen.</div>
<ol>${steps.map(s => `<li>${s}</li>`).join('')}</ol></div>
<div class="heart">♡</div>
<svg class="knot" viewBox="0 0 460 110" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="M8 62 C60 40 90 80 130 58" stroke="#d6337f" stroke-width="5"/>
 <path d="M130 58 c10 -18 34 -16 30 2 c-4 16 -28 12 -20 -6 c6 -12 30 -6 40 6" stroke="#d6337f" stroke-width="5"/>
 <path d="M180 60 C210 76 230 44 258 58" stroke="#d6337f" stroke-width="5"/>
 <path d="M258 58 c10 -18 34 -16 30 2 c-4 16 -28 12 -20 -6 c6 -12 30 -6 40 6" stroke="#d6337f" stroke-width="5"/>
 <path d="M308 60 C330 70 340 52 356 56" stroke="#d6337f" stroke-width="5"/>
 <path d="M356 56 c18 -34 52 -30 46 0 c-6 28 -44 26 -36 -2" stroke="#d6337f" stroke-width="5" stroke-dasharray="1 0"/>
 <path d="M402 58 C420 70 436 54 452 62" stroke="#d6337f" stroke-width="5"/>
 <path d="M370 24 l10 -14 M388 22 l2 -16 M404 26 l12 -10" stroke="#e0a526" stroke-width="3"/>
 <text x="300" y="104" font-family="Hand" font-size="24" fill="#0e8c8c" stroke="none">one knot, loosened</text>
</svg>
<div class="note">Luke 13:12</div></div>`;
(async () => {
  const tmp = require('os').tmpdir() + '/journal.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 640, height: 820 }, deviceScaleFactor: 2 });
  await p.goto('file://' + tmp, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.locator('#pg').screenshot({ path: '/tmp/journal-page.png', omitBackground: true });
  await b.close(); console.log('JOURNAL ok');
})();
