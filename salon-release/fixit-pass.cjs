// December 2026 fix-it pass. Runs after seo-finish.cjs, on the finished output only.
// Every rule is listed here so it can be reviewed in one place.
//
// 1. Descriptive URLs: numbered devotion addresses (/soul-snack-07) and code-name topic pages
//    (/for-too-many-tabs) move to title words. Old addresses 301 straight to the new ones.
// 2. Brand: Organization schema says Chaotic Sunshine Studio, with a description and topics.
// 3. Better search snippets: devotion descriptions lose the repeated boilerplate; long titles shortened.
// 4. Dates: every page carries datePublished and dateModified (schema + visible line).
//    Dates live in salon-release/page-dates.json. Run `npm run dates` after content changes.
// 5. Alt text: any image still without words gets a description.
// 6. Stylesheets: unused rules removed, files minified, the navigation sheet folded in,
//    so each page loads one small stylesheet instead of two large ones.
const fs = require('fs'), path = require('path'), crypto = require('crypto');

module.exports = function fixitPass(out, review) {
  const posts = require('../source/devotions/devotions.json');
  const datesFile = path.join(__dirname, 'page-dates.json');
  const stored = fs.existsSync(datesFile) ? JSON.parse(fs.readFileSync(datesFile, 'utf8')) : {};
  const report = { renamed: 0, refs: 0, descriptions: 0, titles: 0, dated: 0, stale: [], alts: 0, cssBefore: 0, cssAfter: 0 };
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const unesc = s => String(s).replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const slugify = t => t.toLowerCase().replace(/[’']/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  // ---------- 1. descriptive URLs ----------
  const topicHubs = {
    'for-cranky-yes': 'bible-verses-for-people-pleasers',
    'for-old-labels': 'bible-verses-about-identity-in-christ',
    'for-quiet-growth': 'bible-verses-for-weariness-and-waiting',
    'for-room-for-me': 'bible-verses-about-loneliness-and-friendship',
    'for-something-steady': 'bible-verses-for-uncertainty-and-change',
    'for-something-to-give': 'bible-verses-about-using-your-gifts',
    'for-stop-auditioning': 'bible-verses-about-earning-gods-love',
    'for-the-replay': 'bible-verses-for-shame-and-forgiveness',
    'for-too-many-tabs': 'bible-verses-for-overthinking-and-anxiety'
  };
  const renames = { ...topicHubs,
    'teaching-journey-days-01-50': 'teaching-nine-movements-one-aim-part-one',
    'teaching-journey-days-51-90': 'teaching-nine-movements-one-aim-part-two' };
  for (const p of posts) {
    let s = slugify(p.title);
    if (s.length > 60) s = s.slice(0, 60).replace(/-[^-]*$/, '');
    renames[p.slug] = s;
  }
  const newSlugs = Object.values(renames);
  if (new Set(newSlugs).size !== newSlugs.length) throw Error('fixit-pass: two pages would share one address');
  for (const [from, to] of Object.entries(renames)) {
    if (!fs.existsSync(path.join(out, from + '.html'))) throw Error('fixit-pass: missing page ' + from);
    if (fs.existsSync(path.join(out, to + '.html'))) throw Error('fixit-pass: address already taken ' + to);
  }
  const devotionNew = posts.map(p => renames[p.slug]);
  const alt = devotionNew.map(s => s.replace(/-/g, '\\-')).join('|');
  // Regular expressions in the browser scripts that recognized a devotion by its number.
  const codeSwaps = [
    ['/^soul-snack-\\d+$/', `/^(?:${alt})$/`],
    ['/^soul-snack-\\d{2}\\.html$/', `/^(?:${alt})(?:\\.html)?$/`],
    ['/\\/soul-snack-\\d+(?:\\.html)?$/', `/\\/(?:${alt})(?:\\.html)?$/`]
  ];
  const oldPattern = new RegExp(`(?<!share-cards/)(?<![\\w-])(${Object.keys(renames).map(k => k.replace(/-/g, '\\-')).join('|')})(?![\\w-]|-v\\d)`, 'g');
  const textFiles = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!(dir === out && ['assets', 'guides'].includes(e.name))) walk(p); }
      else if (/\.(html|js|xml|txt|json|webmanifest)$/.test(e.name) || e.name === '_headers') textFiles.push(p);
    }
  })(out);
  for (const file of textFiles) {
    if (/_redirects$/.test(file)) continue;
    let s = fs.readFileSync(file, 'utf8'), before = s;
    for (const [a, b] of codeSwaps) s = s.split(a).join(b);
    s = s.replace(oldPattern, m => { report.refs++; return renames[m]; });
    if (s !== before) fs.writeFileSync(file, s);
  }
  for (const [from, to] of Object.entries(renames)) { fs.renameSync(path.join(out, from + '.html'), path.join(out, to + '.html')); report.renamed++; }
  const redirects = Object.entries(renames).flatMap(([from, to]) => [`/${from}  /${to}  301`, `/${from}.html  /${to}  301`]);
  const rPath = path.join(out, '_redirects');
  fs.writeFileSync(rPath, fs.readFileSync(rPath, 'utf8').trimEnd() + '\n# Dec 2026: numbered and code-name addresses moved to descriptive ones.\n' + redirects.join('\n') + '\n');

  // ---------- 2. brand in structured data ----------
  const org = {
    name: 'Chaotic Sunshine Studio',
    alternateName: 'Chaotic Sunshine',
    description: 'Creative Bible study for women: illustrated devotions, Bible discoveries, printable study guides, creative faith practices and side quests by Amy Grace.',
    knowsAbout: ['Bible study', 'Christian devotionals for women', 'Bible journaling', 'Creative faith practices', 'Printable Bible study guides', 'Advent devotionals']
  };
  const footerStudio = '<p class="footer-studio">Chaotic Sunshine Studio · creative Bible study, devotions and printables by Amy Grace</p>';

  // ---------- 3. search snippets ----------
  const topicWords = {
    'cranky-yes': 'people pleasing and healthy limits', 'old-labels': 'identity in Christ', 'quiet-growth': 'weariness, rest, and waiting',
    'room-for-me': 'friendship and loneliness', 'something-steady': 'uncertainty and change', 'something-to-give': 'using your gifts',
    'stop-auditioning': 'grace when you feel you must earn God’s love', 'the-replay': 'shame and forgiveness', 'too-many-tabs': 'overthinking and worry'
  };
  const postBySlug = new Map(posts.map(p => [renames[p.slug], p]));
  function devotionDescription(p) {
    const topic = topicWords[p.readerTopic] || 'everyday faith';
    const opts = [
      `${p.reading}: ${p.takeaway} A ${p.readingMinutes}-minute devotion on ${topic}, with a question, a practice, and a prayer.`,
      `${p.reading}: ${p.takeaway} A ${p.readingMinutes}-minute devotion on ${topic} with a practice and prayer.`,
      `${p.reading}: ${p.takeaway} A devotion on ${topic}.`
    ];
    return opts.find(d => d.length <= 160) || opts[2].slice(0, 157) + '…';
  }
  function shorterTitle(t, p) {
    if (t.length <= 60) return t;
    const cands = [t.replace(/ \| Free (PDF|Teaching Page|Printable)$/, ''), t.replace(/:? (Devotion)$/, ''), p && `${p.title} | ${String(p.reading).split(':')[0]}`, p && p.title, t.split(/ \| |: /)[0]].filter(Boolean);
    return cands.find(c => c.length <= 60) || t;
  }

  // ---------- 4. dates ----------
  const today = new Date().toISOString().slice(0, 10);
  const human = d => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
  const mainText = html => ((html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/) || [])[1] || html)
    .replace(/<p class="page-dates">[\s\S]*?<\/p>/g, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const isArticle = slug => postBySlug.has(slug) || (/^teaching-|^bible-verses-/.test(slug) && slug !== 'teaching-shelf') || ['advent', 'sunshine-mail-sample'].includes(slug)
    || require('../source/content-library/products.json').some(g => g.slug === slug);
  const datesOut = {};

  // ---------- 5. alt text ----------
  const altFor = src => {
    const name = src.split('/').pop().replace(/\.(webp|png|jpe?g|svg|gif)$/, '').replace(/-(opt|lite|thumb|v\d+|\d{3,4})$/g, '').replace(/^\d+-[a-z-]+--/, '');
    const words = name.replace(/[-_]+/g, ' ').replace(/\b(v\d+|opt|lite|thumb)\b/g, '').replace(/\s+/g, ' ').trim();
    return words ? 'Chaotic Sunshine illustration: ' + words : 'Chaotic Sunshine illustration';
  };

  const files = fs.readdirSync(out).filter(f => f.endsWith('.html'));
  for (const f of files) {
    const slug = f.replace(/\.html$/, '');
    const file = path.join(out, f);
    let html = fs.readFileSync(file, 'utf8');
    const post = postBySlug.get(slug);

    // 3. snippets
    const curDesc = unesc((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
    let desc = curDesc;
    if (post && /with a practical response\.$/.test(curDesc)) desc = devotionDescription(post);
    const curTitle = unesc((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const title = shorterTitle(curTitle, post);
    if (desc !== curDesc) { html = html.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, `$1${esc(desc)}$2`); report.descriptions++; }
    if (title !== curTitle) { html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`).replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, `$1${esc(title)}$2`); report.titles++; }

    // 4. dates
    const hash = crypto.createHash('sha1').update(mainText(html)).digest('hex').slice(0, 12);
    const rec = stored[slug] || {};
    const published = rec.published || today;
    let modified = rec.modified || today;
    if (rec.hash && rec.hash !== hash) { modified = today; report.stale.push(slug); }
    if (modified < published) modified = published;
    datesOut[slug] = { published, modified, hash };

    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (whole, json) => {
      let data; try { data = JSON.parse(json.replace(/\\u003c/g, '<')); } catch { return whole; }
      const nodes = data['@graph'] || [data];
      for (const n of nodes) {
        if (n['@type'] === 'Organization') {
          Object.assign(n, org);
        }
        if (['WebPage', 'BlogPosting', 'Article', 'CollectionPage', 'AboutPage', 'FAQPage', 'ItemList'].includes(n['@type'])) {
          n.datePublished = published; n.dateModified = modified;
          if (title !== curTitle && (n.name === curTitle || n.headline === curTitle)) { if (n.name === curTitle) n.name = title; }
          if (desc !== curDesc && n.description === curDesc) n.description = desc;
        }
        if (n.publisher && typeof n.publisher === 'object' && n.publisher.name === 'Chaotic Sunshine') n.publisher.name = org.name;
      }
      return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
    });
    if (!/"datePublished"/.test(html) && !['404', 'offline', 'something-went-wobbly'].includes(slug)) {
      const url = 'https://chaoticsunshine.com/' + (slug === 'index' ? '' : slug);
      html = html.replace('</head>', `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description: desc, datePublished: published, dateModified: modified, publisher: { '@id': 'https://chaoticsunshine.com/#organization' } }).replaceAll('<', '\\u003c')}</script></head>`);
    }
    html = html.replace(/<meta property="article:(?:published|modified)_time"[^>]*>/g, '')
      .replace('</head>', `<meta property="article:published_time" content="${published}"><meta property="article:modified_time" content="${modified}"></head>`);
    const line = `<p class="page-dates">Published <time datetime="${published}">${human(published)}</time>${modified !== published ? ` · Updated <time datetime="${modified}">${human(modified)}</time>` : ''}</p>`;
    if (isArticle(slug) && /<main\b[\s\S]*?<\/h1>/.test(html)) {
      html = html.replace(/(<main\b[\s\S]*?<\/h1>)/, `$1${line}`);
    }
    const footerDates = isArticle(slug) ? '' : `<p class="footer-dates">This page: published <time datetime="${published}">${human(published)}</time>${modified !== published ? `, updated <time datetime="${modified}">${human(modified)}</time>` : ''}.</p>`;
    if (html.includes('seo-runtime.js')) html = html.replace('<script defer src="/seo-runtime.js">', `<script>window.CS_PAGE_DATES=${JSON.stringify(isArticle(slug) ? line : '')};window.CS_FOOTER_EXTRA=${JSON.stringify(footerStudio + footerDates)};</script><script defer src="/seo-runtime.js">`);
    report.dated++;

    // Spam check key for the signup forms (public). Previews use Cloudflare's always-pass test key.
    const sitekey = process.env.TURNSTILE_SITEKEY || (review ? '1x00000000000000000000AA' : '');
    if (sitekey && html.includes('/signup-inline.js')) html = html.replace('<script defer src="/signup-inline.js">', `<script>window.CS_TURNSTILE_SITEKEY=${JSON.stringify(sitekey)};</script><script defer src="/signup-inline.js">`);

    // 2. studio line in the footer
    html = html.replace(/(<div class="footer-welcome">[\s\S]*?<\/p>)/, `$1${footerStudio}${footerDates}`);

    // 5. alt text safety net
    html = html.replace(/<img\b[^>]*>/g, tag => {
      const src = (tag.match(/\bsrc="([^"]+)"/) || [])[1];
      if (!src) return tag;
      if (/\balt="[^"]+"/.test(tag)) return tag;
      report.alts++;
      return /\balt=""/.test(tag) ? tag.replace(/\balt=""/, `alt="${esc(altFor(src))}"`) : tag.replace(/^<img\b/, `<img alt="${esc(altFor(src))}"`);
    });

    fs.writeFileSync(file, html);
  }
  const smPath = path.join(out, 'sitemap.xml');
  if (fs.existsSync(smPath)) fs.writeFileSync(smPath, fs.readFileSync(smPath, 'utf8').replace(/<url>\s*<loc>https:\/\/chaoticsunshine\.com\/([^<]*)<\/loc>(?:\s*<lastmod>[^<]*<\/lastmod>)?/g, (m, u) => {
    const d = datesOut[u.replace(/\.html$/, '') || 'index'];
    return d ? `<url><loc>https://chaoticsunshine.com/${u}</loc><lastmod>${d.modified}</lastmod>` : m;
  }));
  if (!review) fs.writeFileSync(path.join(__dirname, 'page-dates.build.json'), JSON.stringify(datesOut, null, 1) + '\n');

  // ---------- 6. stylesheets ----------
  const tokens = new Set();
  const scanned = [...new Set(textFiles.filter(f => fs.existsSync(f)).concat(fs.readdirSync(out).filter(f => f.endsWith('.html')).map(f => path.join(out, f))))];
  for (const file of scanned)
    if (/\.(html|js)$/.test(file)) for (const t of fs.readFileSync(file, 'utf8').match(/[A-Za-z_][\w-]*/g) || []) tokens.add(t);
  const navCss = fs.existsSync(path.join(out, 'release-navigation.css')) ? fs.readFileSync(path.join(out, 'release-navigation.css'), 'utf8') : '';
  const cssDir = path.join(out, 'assets', 'css');
  const renamed = new Map();
  for (const name of fs.readdirSync(cssDir).filter(n => /^bundle-[0-9a-f]+\.css$/.test(n))) {
    const src = fs.readFileSync(path.join(cssDir, name), 'utf8') + '\n' + navCss;
    const css = minify(prune(src, tokens));
    report.cssBefore += Buffer.byteLength(src); report.cssAfter += Buffer.byteLength(css);
    const next = 'site-' + crypto.createHash('sha1').update(css).digest('hex').slice(0, 12) + '.css';
    fs.writeFileSync(path.join(cssDir, next), css);
    renamed.set(name, next);
  }
  for (const f of files) {
    const file = path.join(out, f);
    let html = fs.readFileSync(file, 'utf8'), had = false;
    html = html.replace(/<link rel="stylesheet" href="\/assets\/css\/(bundle-[0-9a-f]+\.css)"([^>]*)>/g, (m, n, rest) => { had = true; return renamed.has(n) ? `<link rel="stylesheet" href="/assets/css/${renamed.get(n)}"${rest.replace(/data-includes="([^"]*)"/, (x, l) => `data-includes="${l} release-navigation.css"`)}>` : m; });
    if (had) html = html.replace(/<link rel="stylesheet" href="\/release-navigation\.css">/, '');
    fs.writeFileSync(file, html);
  }

  if (!review) fs.writeFileSync(path.join(__dirname, 'url-map.json'), JSON.stringify(renames, null, 1) + '\n');
  console.log('FIXIT_PASS ' + JSON.stringify({ ...report, stale: report.stale.length }));
  if (report.stale.length) console.log('FIXIT_PASS pages changed since page-dates.json; dated today: ' + report.stale.join(', ') + '. Run `npm run dates` to record.');
};

// Remove rules whose classes or ids never appear in any page or script. Conservative: classes inside
// :not(), :is(), :where(), :has() and attribute selectors never cause removal.
function prune(css, tokens) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const keepSelector = sel => {
    const s = sel.replace(/:(?:not|is|where|has|matches)\((?:[^()]|\([^()]*\))*\)/g, '').replace(/\[[^\]]*\]/g, '').replace(/::?[\w-]+(\([^)]*\))?/g, '');
    if (/\\/.test(s)) return true;
    for (const m of s.matchAll(/[.#](-?[A-Za-z_][\w-]*)/g)) if (!tokens.has(m[1])) return false;
    return true;
  };
  function block(text) {
    let outText = '', i = 0;
    while (i < text.length) {
      const open = text.indexOf('{', i);
      if (open < 0) { outText += text.slice(i); break; }
      const prelude = text.slice(i, open);
      let depth = 1, j = open + 1, q = null;
      for (; j < text.length && depth; j++) {
        const c = text[j];
        if (q) { if (c === q && text[j - 1] !== '\\') q = null; continue; }
        if (c === '"' || c === "'") q = c; else if (c === '{') depth++; else if (c === '}') depth--;
      }
      const body = text.slice(open + 1, j - 1);
      const pre = prelude.trim();
      if (pre.startsWith('@')) {
        if (/^@(media|supports|layer|container|document)\b/.test(pre)) {
          const inner = block(body);
          if (inner.trim()) outText += pre + '{' + inner + '}';
        } else outText += pre + '{' + body + '}';
      } else if (/^(from|to|\d+(\.\d+)?%)(\s*,\s*(from|to|\d+(\.\d+)?%))*$/.test(pre)) {
        outText += pre + '{' + body + '}';
      } else {
        const sels = splitTop(pre).filter(keepSelector);
        if (sels.length) outText += sels.join(',') + '{' + body + '}';
      }
      i = j;
    }
    return outText;
  }
  return block(css);
}
function splitTop(s) {
  const out = []; let depth = 0, cur = '';
  for (const c of s) { if (c === '(' || c === '[') depth++; if (c === ')' || c === ']') depth--; if (c === ',' && !depth) { out.push(cur.trim()); cur = ''; } else cur += c; }
  if (cur.trim()) out.push(cur.trim());
  return out;
}
function minify(css) {
  // Leave quoted strings (content:"…") exactly as written.
  return css.split(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/).map((part, i) => i % 2 ? part
    : part.replace(/\s+/g, ' ').replace(/\s*([{};,>])\s*/g, '$1').replace(/;}/g, '}')).join('').trim();
}
