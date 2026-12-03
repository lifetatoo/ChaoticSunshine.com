// Renders a filled-in sample journal page: what "Untie the knot" looks like after you do it.
const path = require('path'), fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../node_modules/playwright'));
const A = 'file://' + path.resolve(__dirname, '../assets');
const html = `<!doctype html><style>
@font-face{font-family:Hand;src:url(${A}/nanum-pen-script-400-subset.ttf)}
@font-face{font-family:Marker;src:url(${A}/permanent-marker-400.ttf)}
body{margin:0}
#pg{position:relative;width:600px;height:700px;background:#fffaf0}
.page{position:absolute;left:30px;right:30px;top:26px;bottom:22px;background:#fffdf6;
 background-image:radial-gradient(#d9cdb6 1.1px,transparent 1.5px);background-size:22px 22px;
 box-shadow:0 12px 26px #1b172633,0 2px 4px #1b172622;transform:rotate(1deg);border-radius:3px}
.tape{position:absolute;width:110px;height:30px;opacity:.9;box-shadow:0 1px 3px #0002;z-index:3}
.ink{position:absolute;inset:0;transform:rotate(1deg);color:#2b2140}
.date{position:absolute;left:62px;top:52px;font:400 26px/1 Hand;color:#5e2a84}
.ref{position:absolute;right:62px;top:50px;font:400 22px/1 Marker;color:#0e8c8c}
h2{position:absolute;left:62px;top:86px;margin:0;font:400 34px/1 Marker;color:#b0246b}
.lbl{position:absolute;font:400 27px/1 Hand;color:#2b2140}
.hl{background:linear-gradient(100deg,transparent 2%,#f6d681cc 4%,#f6d681cc 96%,transparent 98%);padding:0 4px}
.pk{background:linear-gradient(100deg,transparent 2%,#ef7fb466 4%,#ef7fb466 96%,transparent 98%);padding:0 4px}
.prayer{position:absolute;left:62px;right:62px;top:470px;font:400 30px/1.15 Hand;color:#2b2140}
.box{position:absolute;left:52px;right:52px;top:452px;height:120px;border:2.5px dashed #0e8c8c;border-radius:10px}
.boxlbl{position:absolute;left:66px;top:440px;background:#fffdf6;padding:0 8px;font:400 22px/1 Hand;color:#0e8c8c}
.done{position:absolute;left:62px;top:600px;font:400 28px/1 Hand;color:#0b5d4a}
svg{position:absolute;inset:0}
</style><div id="pg"><div class="page"></div>
<div class="tape" style="left:70px;top:168px;transform:rotate(-8deg);background:radial-gradient(#fff9 2.5px,transparent 3px) 0 0/12px 12px,#ef7fb4"></div>
<div class="tape" style="right:22px;top:186px;width:70px;transform:rotate(12deg);background:repeating-linear-gradient(90deg,#e0a526 0 10px,#f6d681 10px 17px)"></div>
<div class="ink">
<div class="date">Sunday, Dec 7</div><div class="ref">Luke 13:12</div>
<h2>My knots</h2>
<svg viewBox="0 0 600 700" fill="none" stroke-linecap="round" stroke-linejoin="round">
 <path d="M110 200 C150 186 170 214 196 198 c8 -14 28 -12 25 2 c-3 12 -22 10 -16 -4 c5 -9 24 -5 31 4 C262 212 286 186 312 200 c8 -14 28 -12 25 2 c-3 12 -22 10 -16 -4 c5 -9 24 -5 31 4 C378 214 398 190 420 200 c14 -26 42 -22 38 0 c-4 22 -36 20 -30 -2 M462 200 C480 210 500 196 530 204" stroke="#d6337f" stroke-width="5"/>
 <path d="M206 222 C200 250 180 268 150 280" stroke="#5e2a84" stroke-width="2" stroke-dasharray="4 5"/>
 <path d="M322 222 C326 250 330 266 330 290" stroke="#5e2a84" stroke-width="2" stroke-dasharray="4 5"/>
 <path d="M442 226 C452 262 462 300 470 330" stroke="#0b5d4a" stroke-width="2" stroke-dasharray="4 5"/>
 <path d="M436 170 l6 -10 M452 168 l2 -12 M466 174 l9 -8" stroke="#e0a526" stroke-width="3"/>
 <g transform="translate(110,388)"><path d="M0 34 V8" stroke="#0b5d4a" stroke-width="3"/><circle cy="4" r="5" fill="#e0a526"/><g fill="#b0246b"><ellipse cy="-6" rx="3.5" ry="5.5"/><ellipse cx="8" cy="0" rx="3.5" ry="5.5" transform="rotate(72 8 0)"/><ellipse cx="5" cy="10" rx="3.5" ry="5.5" transform="rotate(144 5 10)"/><ellipse cx="-5" cy="10" rx="3.5" ry="5.5" transform="rotate(216 -5 10)"/><ellipse cx="-8" cy="0" rx="3.5" ry="5.5" transform="rotate(288 -8 0)"/></g></g>
</svg>
<div class="lbl" style="left:60px;top:286px;width:170px;text-align:center">the never-ending<br>to-do list</div>
<div class="lbl" style="left:262px;top:296px;width:140px;text-align:center">an old hurt I<br>keep replaying</div>
<div class="lbl" style="left:384px;top:336px;width:180px;text-align:center;font-size:24px"><span class="hl">untied today!</span><br>comparing myself</div>
<div class="lbl" style="left:132px;top:386px;width:360px"><span class="pk">Jesus saw her first.</span><br>He sees me first, too.</div>
<div class="box"></div><div class="boxlbl">my one honest sentence</div>
<div class="prayer">Lord, I keep measuring my life against hers. I’m setting it down. Help me stand up straight.</div>
<div class="done">♡ 1 untied. 2 to go. No rush.</div>
</div></div>`;
(async () => {
  const tmp = require('os').tmpdir() + '/jsample.html'; fs.writeFileSync(tmp, html);
  const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome' });
  const p = await b.newPage({ viewport: { width: 640, height: 760 }, deviceScaleFactor: 2 });
  await p.goto('file://' + tmp, { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.locator('#pg').screenshot({ path: '/tmp/journal-sample.png' });
  await b.close(); console.log('JSAMPLE ok');
})();
