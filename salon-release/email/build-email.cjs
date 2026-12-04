// Builds the Sunshine Mail email files for Kit from ../sunshine-sample-issue.json.
//   kit-template.html      paste once into Kit > Send > Email Templates > New > HTML template
//   kit-issue-content.html paste into one HTML block in a Kit broadcast (or rebuild with Kit blocks)
//   preview.html           what the finished email looks like (template + issue merged)
// Run: node salon-release/email/build-email.cjs
const fs = require('fs'), path = require('path');
const d = JSON.parse(fs.readFileSync(path.join(__dirname, '../sunshine-sample-issue.json'), 'utf8'));
const IMG = process.env.EMAIL_IMG_BASE || 'https://chaoticsunshine.com/email/';
const OUT = process.env.EMAIL_OUT_DIR || __dirname;
const C = { ink: '#1b1726', pink: '#d6337f', magenta: '#b0246b', teal: '#0e8c8c', sapphire: '#1d3c8c', emerald: '#0b5d4a', gold: '#e0a526', plum: '#5e2a84', cream: '#fffaf0' };
const serif = "Fraunces,Georgia,'Times New Roman',serif", sans = "Jost,'Helvetica Neue',Helvetica,Arial,sans-serif";
const mark = s => s.replace(/<mark>/g, `<span style="background-color:#f6d681;padding:0 3px;">`).replace(/<\/mark>/g, '</span>');
const P = t => `<p style="margin:0 0 16px;font-family:${sans};font-size:17px;line-height:1.65;color:${C.ink};">${mark(t)}</p>`;
const banner = (file, alt) => `<p style="margin:30px 0 14px;"><img src="${IMG}${file}" width="600" alt="${alt}" style="display:block;width:100%;max-width:600px;height:auto;border:0;"></p>`;
const H3 = t => `<h3 style="margin:0 0 12px;font-family:${serif};font-size:23px;line-height:1.25;color:${C.ink};">${t}</h3>`;
const small = (t, color) => `<p style="margin:0 0 12px;font-family:${sans};font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;color:${color};">${t}</p>`;
const box = (inner, border, bg) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td style="padding:20px 22px 8px;background-color:${bg};border:2px ${border};border-radius:10px;">${inner}</td></tr></table>`;
const list = (items, tag, color) => `<${tag} style="margin:0 0 12px;padding-left:22px;font-family:${sans};font-size:17px;line-height:1.6;color:${C.ink};">${items.map(i => `<li style="margin:0 0 10px;padding-left:4px;">${mark(i)}</li>`).join('')}</${tag}>`;

// Kit merge tag: greets subscribers by name, falls back to the brand greeting.
const hello = `<p style="margin:0 0 14px;font-family:${serif};font-size:28px;line-height:1.2;font-style:italic;color:${C.magenta};">Hey {{ subscriber.first_name | default: "Sunshine Friend" }}!</p>`;

const content = [
  `<p style="margin:0 0 6px;font-family:${sans};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:bold;color:${C.teal};text-align:center;">${d.issue} · ${d.passage}</p>`,
  `<h1 style="margin:0 0 20px;font-family:${serif};font-size:32px;line-height:1.15;color:${C.ink};text-align:center;">${d.title}</h1>`,
  `<p style="margin:0 0 6px;"><img src="${IMG}${d.artEmail}" width="600" alt="${d.artAlt}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:6px;"></p>`,
  `<p style="margin:0 0 8px;font-family:${serif};font-size:16px;font-style:italic;color:${C.plum};text-align:center;">${d.caption}</p>`,
  banner('band-1-letter.png', '1. The letter'),
  hello, ...d.letter.paragraphs.map(P),
  banner('band-2-discovery.png', '2. A Bible discovery'),
  H3(d.discovery.title), ...d.discovery.paragraphs.map(P),
  box(`<p style="margin:0 0 10px;font-family:${serif};font-size:19px;font-style:italic;color:${C.teal};">${d.discovery.questionsTitle}</p>` + list(d.discovery.questions, 'ol'), `solid ${C.teal}`, '#eef7f6'),
  banner('band-3-make.png', '3. Make something'),
  `<p style="margin:0 0 16px;text-align:center;"><img src="${IMG}${d.make.artEmail}" width="480" alt="${d.make.artAlt}" style="display:inline-block;width:480px;max-width:100%;height:auto;border:0;"></p>`,
  `<p style="margin:8px 0 6px;font-family:${serif};font-size:20px;font-style:italic;color:${C.magenta};text-align:center;">${d.make.sampleCaption}</p>`,
  `<p style="margin:0 0 16px;text-align:center;"><img src="${IMG}${d.make.sampleArtEmail}" width="480" alt="${d.make.sampleAlt}" style="display:inline-block;width:480px;max-width:100%;height:auto;border:0;"></p>`,
  banner('band-4-quest.png', '4. Side quest'),
  H3(d.quest.title),
  `<p style="margin:0 0 16px;text-align:center;"><img src="${IMG}${d.quest.artEmail}" width="520" alt="${d.quest.artAlt}" style="display:inline-block;width:520px;max-width:100%;height:auto;border:0;"></p>`,
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:32px 0 18px;"><tr><td style="padding:22px 24px 16px;background-color:#ffffff;border:3px solid ${C.pink};border-radius:12px;text-align:center;">` +
    `<p style="margin:0 0 10px;font-family:${sans};font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:bold;color:${C.pink};">A verse to carry</p>` +
    `<p style="margin:0 0 12px;font-family:${serif};font-size:21px;line-height:1.4;font-style:italic;color:${C.ink};">“${d.verse.text}”</p>` +
    `<p style="margin:0;font-family:${sans};font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-weight:bold;color:${C.teal};">${d.verse.ref}</p></td></tr></table>`,
  `<p style="margin:10px 0 0;"><img src="${IMG}signoff.png" width="360" alt="Till next time, Amy" style="display:block;width:360px;max-width:80%;height:auto;border:0;"></p>`,
  `<p style="margin:14px 0 0;padding-top:14px;border-top:2px dotted #c9b8d6;font-family:${sans};font-size:15px;line-height:1.6;color:#3a3348;">${d.ps}</p>`,
].join('\n');

const template = (body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting">
<title>Sunshine Mail</title>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,700;1,400&family=Jost:wght@400;700&display=swap" rel="stylesheet">
<style>
 body{margin:0;padding:0;background-color:#2b1f4f;}
 a{color:${C.magenta};}
 .content p,.content li{font-family:${sans};font-size:17px;line-height:1.65;color:${C.ink};}
 .content h2,.content h3{font-family:${serif};color:${C.ink};}
 .content img{max-width:100%;height:auto;}
 @media (max-width:620px){ .paper{padding:22px 18px 26px !important;} .content h1{font-size:27px !important;} }
</style></head>
<body style="margin:0;padding:0;background-color:#2b1f4f;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#2b1f4f;"><tr><td align="center" style="padding:24px 10px;">
 <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:${C.cream};border-radius:8px;">
  <tr><td style="padding:0;"><img src="${IMG}masthead.png" width="600" alt="Chaotic Sunshine · Sunshine Mail" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:8px 8px 0 0;"></td></tr>
  <tr><td class="paper content" style="padding:8px 40px 34px;">
${body}
  </td></tr>
  <tr><td style="padding:0;"><img src="${IMG}footer-art.png" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:0 0 8px 8px;"></td></tr>
 </table>
 <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;"><tr><td style="padding:20px 20px 8px;text-align:center;font-family:${sans};font-size:13px;line-height:1.6;color:#e9e2f5;">
  You’re getting Sunshine Mail because you signed up at <a href="https://chaoticsunshine.com" style="color:#f6d681;">chaoticsunshine.com</a>.<br>
  <a href="{{ unsubscribe_url }}" style="color:#f6d681;">Unsubscribe</a> anytime. No hard feelings.<br>
  {{ address }}
 </td></tr></table>
</td></tr></table>
</body></html>
`;

fs.writeFileSync(path.join(OUT, 'kit-template.html'), template('{{ message_content }}'));
fs.writeFileSync(path.join(OUT, 'kit-issue-content.html'), content + '\n');
fs.writeFileSync(path.join(OUT, 'preview.html'),
  template(content).replaceAll(IMG, 'images/').replace('{{ subscriber.first_name | default: "Sunshine Friend" }}', 'Sunshine Friend').replace('{{ unsubscribe_url }}', '#').replace('{{ address }}', '[Your mailing address from Kit settings]'));
console.log('EMAIL_BUILD ok', { contentBytes: content.length });
