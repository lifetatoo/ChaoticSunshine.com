// Renders the issue's hero sketchnote: the story from struggle to freedom, no portraits, no religious symbols.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../node_modules/playwright'));
const A = 'file://' + path.resolve(__dirname, '../assets');
const html = `<!doctype html><style>
@font-face{font-family:Hand;src:url(${A}/nanum-pen-script-400-subset.ttf)}
@font-face{font-family:Marker;src:url(${A}/permanent-marker-400.ttf)}
@font-face{font-family:F;src:url(${A}/fraunces-700.ttf)}
body{margin:0}
#s{position:relative;width:600px;height:480px;background:#fffdf6;overflow:hidden;
 background-image:radial-gradient(#e7dcc8 1px,transparent 1.4px);background-size:18px 18px}
.t{position:absolute;font:400 22px/1 Marker;letter-spacing:.5px}
.h{position:absolute;font:400 27px/1 Hand;color:#2b2140;text-align:center}
.title{position:absolute;left:0;right:0;top:14px;text-align:center;font:700 24px/1 F;color:#1b1726}
.title span{background:linear-gradient(transparent 55%,#f6d68199 55%)}
svg{position:absolute;inset:0}
</style><div id="s">
<div class="title"><span>From bent over to standing tall</span></div>
<svg viewBox="0 0 600 480" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <!-- 1 bent flower, eyes on the floor -->
 <path d="M70 230 C70 180 80 150 112 140 C135 133 140 160 128 176" stroke="#0b5d4a" stroke-width="4"/>
 <g transform="translate(128,184) rotate(160)"><circle r="9" fill="#e0a526"/><g fill="#b0246b"><ellipse cx="0" cy="-15" rx="6" ry="9"/><ellipse cx="14" cy="-4" rx="6" ry="9" transform="rotate(72 14 -4)"/><ellipse cx="9" cy="12" rx="6" ry="9" transform="rotate(144 9 12)"/><ellipse cx="-9" cy="12" rx="6" ry="9" transform="rotate(216 -9 12)"/><ellipse cx="-14" cy="-4" rx="6" ry="9" transform="rotate(288 -14 -4)"/></g></g>
 <path d="M40 232 h70" stroke="#8a7f6c" stroke-width="3"/>
 <path d="M40 250 v14 M48 250 v14 M56 250 v14 M64 250 v14 M36 262 l34 -10" stroke="#5e2a84" stroke-width="2.5"/>
 <!-- arrow -->
 <path d="M150 200 C175 190 190 190 205 198 m-10 -9 l10 9 -12 5" stroke="#1d3c8c" stroke-width="3"/>
 <!-- 2 seen: eye -->
 <path d="M220 190 C245 165 285 165 310 190 C285 215 245 215 220 190Z" stroke="#0e8c8c" stroke-width="4"/>
 <circle cx="265" cy="190" r="12" fill="#0e8c8c"/><circle cx="269" cy="186" r="4" fill="#fffdf6"/>
 <path d="M230 160 l8 10 M265 150 v12 M300 160 l-8 10" stroke="#e0a526" stroke-width="3"/>
 <path d="M320 200 C345 190 360 190 375 198 m-10 -9 l10 9 -12 5" stroke="#1d3c8c" stroke-width="3"/>
 <!-- 3 called: speech bubble -->
 <path d="M392 150 h160 a14 14 0 0 1 14 14 v44 a14 14 0 0 1 -14 14 h-110 l-22 20 v-20 h-28 a14 14 0 0 1 -14 -14 v-44 a14 14 0 0 1 14 -14z" stroke="#d6337f" stroke-width="4" fill="#ffe8f1"/>
 <!-- swoop down to row 2 -->
 <path d="M478 262 C430 300 250 280 170 316 m4 -14 l-4 14 14 2" stroke="#1d3c8c" stroke-width="3"/>
 <!-- 4 untied rope -->
 <path d="M60 390 C80 370 100 410 122 388 C134 376 148 380 150 392 C152 406 134 410 128 398 M140 386 C160 370 182 408 202 384" stroke="#b8862e" stroke-width="6"/>
 <path d="M208 376 l10 -8 M212 390 l12 0 M208 402 l10 8" stroke="#e0a526" stroke-width="3"/>
 <path d="M240 392 C270 382 290 382 310 390 m-10 -9 l10 9 -12 5" stroke="#1d3c8c" stroke-width="3"/>
 <!-- 5 standing tall flower in sun -->
 <circle cx="372" cy="338" r="30" fill="#f6d681"/>
 <g stroke="#e0a526" stroke-width="3"><path d="M372 296 v-10 M412 338 h10 M332 338 h-10 M400 310 l7 -7 M344 310 l-7 -7"/></g>
 <path d="M372 460 V368" stroke="#0b5d4a" stroke-width="4"/>
 <path d="M372 426 c-18 -4 -26 -16 -24 -26 c14 2 22 12 24 26z M372 440 c18 -4 26 -16 24 -26 c-14 2 -22 12 -24 26z" fill="#1c8a6a"/>
 <g transform="translate(372,352)"><circle r="10" fill="#e0a526"/><g fill="#b0246b"><ellipse cx="0" cy="-17" rx="7" ry="10"/><ellipse cx="16" cy="-5" rx="7" ry="10" transform="rotate(72 16 -5)"/><ellipse cx="10" cy="14" rx="7" ry="10" transform="rotate(144 10 14)"/><ellipse cx="-10" cy="14" rx="7" ry="10" transform="rotate(216 -10 14)"/><ellipse cx="-16" cy="-5" rx="7" ry="10" transform="rotate(288 -16 -5)"/></g></g>
 <path d="M336 462 h72" stroke="#8a7f6c" stroke-width="3"/>
</svg>
<div class="t" style="left:34px;top:94px;color:#5e2a84">1. BENT OVER</div>
<div class="h" style="left:78px;top:236px;width:150px;text-align:left;font-size:24px">18 years of<br>looking down</div>
<div class="t" style="left:232px;top:110px;color:#0e8c8c">2. SEEN</div>
<div class="h" style="left:208px;top:220px;width:120px">Jesus sees<br>her first</div>
<div class="t" style="left:420px;top:112px;color:#d6337f">3. CALLED</div>
<div class="h" style="left:396px;top:162px;width:170px;color:#b0246b;font-size:24px">“Woman, you are<br>set free.”</div>
<div class="t" style="left:70px;top:322px;color:#b8862e">4. UNTIED</div>
<div class="h" style="left:44px;top:420px;width:190px">the same word as<br>untying a donkey</div>
<div class="t" style="left:430px;top:330px;color:#0b5d4a">5. STANDING<br>TALL</div>
<div class="h" style="left:430px;top:384px;width:150px;text-align:left">named “daughter<br>of Abraham”</div>
</div>`;
(async () => {
  const tmp = require('os').tmpdir() + '/sketch.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 2 });
  await p.goto('file://' + tmp, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.locator('#s').screenshot({ path: '/tmp/sketchnote.png' });
  await b.close(); console.log('SKETCH ok');
})();
