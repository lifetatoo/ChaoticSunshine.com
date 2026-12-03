// One-time tool: paints the Sunshine Mail email banners as PNGs (2x, 600px display width).
// Email apps drop web fonts and CSS painting, so the handwriting and brush bands ship as images.
// Run: node salon-release/email/render-banners.cjs   (needs Chrome; output goes to email/images/)
const path = require('path');
const { chromium } = require(path.resolve(__dirname, '../../node_modules/playwright'));
const assets = 'file://' + path.resolve(__dirname, '../assets');
const src = 'file://' + path.join(__dirname, 'src');
const css = `
@font-face{font-family:Fraunces;src:url(${assets}/fraunces-700.ttf)}
@font-face{font-family:Jost;src:url(${assets}/jost-700.ttf)}
@font-face{font-family:Marker;src:url(${assets}/permanent-marker-400.ttf)}
@font-face{font-family:Hand;src:url(${assets}/nanum-pen-script-400-subset.ttf)}
body{margin:0;background:#fffaf0}
.shot{width:600px;background:#fffaf0;position:relative;overflow:hidden}
.mast{height:300px;text-align:center}
.mast .edge{display:none;background:linear-gradient(90deg,#d6337f,#b0246b 25%,#0e8c8c 55%,#1d3c8c 80%,#5e2a84);
 clip-path:polygon(0 0,100% 0,100% 55%,92% 85%,80% 60%,66% 95%,52% 62%,38% 100%,24% 64%,11% 92%,0 60%)}
.mast img{width:170px;margin-top:118px}
.mast .t{font:700 58px/1 Fraunces;margin-top:8px;background:linear-gradient(95deg,#d6337f,#b0246b 40%,#5e2a84 75%,#1d3c8c);-webkit-background-clip:text;color:transparent;display:inline-block}
.mast .t span{font-size:32px;color:#e0a526;-webkit-text-fill-color:#e0a526;vertical-align:top;margin-left:6px}
.band{height:96px}
.band .paint{position:absolute;left:12px;right:12px;top:12px;bottom:10px;transform:rotate(-.7deg);
 clip-path:polygon(0 18%,3% 4%,30% 9%,55% 0,80% 7%,99% 2%,100% 40%,98% 88%,72% 100%,44% 93%,18% 100%,1% 92%)}
.pink .paint{background:radial-gradient(70% 140% at 15% 30%,#ef5ba1,transparent 70%),linear-gradient(100deg,#d6337f,#b0246b 60%,#5e2a84)}
.teal .paint{background:radial-gradient(70% 140% at 20% 30%,#27b5ad,transparent 70%),linear-gradient(100deg,#0e8c8c,#0b6f7d 60%,#1d3c8c)}
.sapphire .paint{background:radial-gradient(70% 140% at 20% 30%,#3d63c9,transparent 70%),linear-gradient(100deg,#1d3c8c,#2a2f86 60%,#5e2a84)}
.emerald .paint{background:radial-gradient(70% 140% at 20% 30%,#1c8a6a,transparent 70%),linear-gradient(100deg,#0b5d4a,#0d6f5c 60%,#0e8c8c)}
.num{position:absolute;left:28px;top:30px;width:40px;height:40px;border-radius:50%;background:#e0a526;color:#1b1726;font:700 21px/40px Fraunces;text-align:center;transform:rotate(-6deg);box-shadow:2px 3px 0 #1b172633}
.lab{position:absolute;left:84px;top:22px;color:#fff;font:400 30px/1 Marker}
.kick{position:absolute;left:85px;top:60px;color:#fff;font:700 11.5px/1 Jost;letter-spacing:.09em;text-transform:uppercase}
.tape{position:absolute;top:2px;width:96px;height:26px;opacity:.92;z-index:3;box-shadow:0 1px 2px #0002}
.tape.r{right:26px;transform:rotate(6deg)}.tape.l{left:440px;transform:rotate(-4deg)}
.t-gold{background:repeating-linear-gradient(90deg,#e0a526 0 9px,#f6d681 9px 15px)}
.t-pink{background:radial-gradient(#fff9 2px,transparent 2.5px) 0 0/10px 10px,#ef7fb4}
.t-mint{background:repeating-linear-gradient(45deg,#bfe6dc 0 6px,#e9f7f2 6px 12px)}
.t-plum{background:radial-gradient(#f6d681 2px,transparent 2.5px) 0 0/12px 12px,#7b4aa0}
.mast{background:url(${src}/header-art.png) center top/cover no-repeat #fffaf0}
.foot{height:300px;background:url(${src}/footer-art.png) center bottom/cover no-repeat #fffaf0}
.sign{height:150px}
.sign .a{position:absolute;left:40px;top:8px;font:400 46px/1 Hand;color:#0e8c8c}
.sign .b{position:absolute;left:40px;top:56px;font:400 60px/1 Marker;color:#b0246b}
.sign .h{position:absolute;left:190px;top:50px}
`;
const bands = [
  ['band-1-letter', 'pink', '1', 'The letter', 'Thoughtful devotions for messy, beautiful days'],
  ['band-2-discovery', 'teal', '2', 'A Bible discovery', 'Beautifully unexpected Bible discoveries'],
  ['band-3-make', 'sapphire', '3', 'Make something', 'Creative experiments for ordinary days'],
  ['band-4-quest', 'emerald', '4', 'Side quest', 'Real-life faith, side quests & encouragement'],
];
const html = `<!doctype html><style>${css}</style>
<div class="shot mast" id="masthead"><div class="edge"></div><img src="${assets}/wordmark.webp"><br><div class="t">Sunshine Mail<span>✷</span></div></div>
${bands.map(([id, c, n, l, k]) => `<div class="shot band ${c}" id="${id}"><div class="paint"></div><div class="tape ${['r t-gold','l t-pink','r t-mint','l t-plum'][Number(n)-1]}"></div><div class="num">${n}</div><div class="lab">${l}</div><div class="kick">${k}</div></div>`).join('')}
<div class="shot foot" id="footer-art"></div><div class="shot sign" id="signoff"><div class="a">Till next time,</div><div class="b">Amy</div><div class="h"><svg viewBox="-24 -32 48 84" width="40" height="70" aria-hidden="true"><path d="M0 50 V-2" stroke="#0b5d4a" stroke-width="3.5" fill="none"/><path d="M0 30 c-14 -3 -20 -12 -18 -20 c11 2 17 9 18 20z M0 40 c14 -3 20 -12 18 -20 c-11 2 -17 9 -18 20z" fill="#1c8a6a"/><circle cx="0" cy="-14" r="7.5" fill="#e0a526"/><g fill="#b0246b"><ellipse cx="0" cy="-27" rx="5.5" ry="8"/><ellipse cx="12" cy="-18" rx="5.5" ry="8" transform="rotate(72 12 -18)"/><ellipse cx="8" cy="-3" rx="5.5" ry="8" transform="rotate(144 8 -3)"/><ellipse cx="-8" cy="-3" rx="5.5" ry="8" transform="rotate(216 -8 -3)"/><ellipse cx="-12" cy="-18" rx="5.5" ry="8" transform="rotate(288 -12 -18)"/></g></svg></div></div>`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 640, height: 1200 }, deviceScaleFactor: 2 });
  const tmp = require('os').tmpdir() + '/sunshine-banners.html'; require('fs').writeFileSync(tmp, html); await p.goto('file://' + tmp, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  for (const id of ['masthead', ...bands.map(x => x[0]), 'footer-art', 'signoff'])
    await p.locator('#' + id).screenshot({ path: path.join(__dirname, 'images', id + '.png') });
  await b.close();
  console.log('EMAIL_BANNERS ok');
})();
