// Search and speed finishing pass. Runs last in every build, on the generated HTML only.
// Every change here is driven by salon-release/seo-overrides.json or a rule listed below, so it can be
// reviewed in one place and switched off by removing the require() line in build.cjs.
//
// 1. Search titles and descriptions (overrides file; devotion titles get their Bible passage).
// 2. Internal links point to clean URLs (/page) instead of /page.html, removing a redirect per click.
// 3. Feeling hubs open with a direct answer and show each devotion's takeaway.
// 4. Teaching pages get a readable text version of the illustrated sheet and group questions.
// 5. FAQPage data for pages already written as visible questions and answers.
// 6. Devotion pages: the 90-reading menu moves below the article; a button at the top opens it.
// 7. Images: lighter derivative files for heavy display art (originals untouched), width/height,
//    and lazy loading below the top of the page.
// 8. Stylesheets: one combined file per page type instead of 12 or 13 render-blocking requests.
// 9. Author profile links (sameAs) when listed in the overrides file, and a seasonal homepage ribbon.
const fs = require('fs'), path = require('path'), crypto = require('crypto');

module.exports = function seoFinish(out, review) {
  const cfg = require('./seo-overrides.json');
  const posts = require('../source/devotions/devotions.json');
  const guides = require('../source/content-library/products.json');
  const bySlug = new Map(posts.map(p => [p.slug, p]));
  const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const unesc = s => String(s).replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const files = fs.readdirSync(out).filter(f => f.endsWith('.html'));
  const routes = new Set(files.map(f => f.replace(/\.html$/, '')));
  const report = { titles: 0, descriptions: 0, links: 0, hubs: 0, teaching: 0, faq: 0, menus: 0, imgSize: 0, imgLazy: 0, imgSwap: 0, bundles: 0 };

  // ---------- 1. titles and descriptions ----------
  const chapterOf = reading => {
    const first = String(reading).split(/ and |;/)[0].trim();
    const m = first.match(/^(.+?\d+)(?::[\d\-–, ]+)?$/);
    return m ? m[1].trim() : first;
  };
  function searchTitle(slug) {
    const o = cfg.pages[slug];
    if (o && o.title) return o.title;
    const post = bySlug.get(slug);
    if (!post) return null;
    const chapter = chapterOf(post.reading);
    for (const t of [`${post.title} | ${chapter} Devotion`, `${post.title}: ${chapter} Devotion`, `${post.title} | ${chapter}`]) if (t.length <= 64) return t;
    return `${post.title} | ${chapter}`;
  }
  function setMeta(html, slug) {
    const o = cfg.pages[slug] || {};
    const title = searchTitle(slug), description = o.description || null;
    const oldTitle = unesc((html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '');
    const oldDesc = unesc((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '');
    if (title && title !== oldTitle) {
      html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
        .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, `$1${esc(title)}$2`);
      report.titles++;
    }
    if (description && description !== oldDesc) {
      html = html.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g, `$1${esc(description)}$2`);
      report.descriptions++;
    }
    // Keep structured data in step with the visible metadata.
    html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (whole, json) => {
      let data; try { data = JSON.parse(json.replace(/\\u003c/g, '<')); } catch { return whole; }
      const walk = v => {
        if (Array.isArray(v)) return v.map(walk);
        if (v && typeof v === 'object') { for (const k of Object.keys(v)) v[k] = walk(v[k]); return v; }
        if (typeof v === 'string') { if (title && v === oldTitle) return title; if (description && v === oldDesc) return description; }
        return v;
      };
      data = walk(data);
      addProfiles(data);
      return `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script>`;
    });
    return html;
  }

  // ---------- 9a. author and brand profile links ----------
  const profiles = (cfg.profiles || []).filter(p => /^https:\/\//.test(p.url));
  function addProfiles(data) {
    if (!profiles.length) return;
    const nodes = data['@graph'] || [data];
    for (const n of nodes) {
      if (n['@type'] === 'Person' && /amy-grace/.test(n['@id'] || '')) n.sameAs = profiles.filter(p => p.who !== 'brand').map(p => p.url);
      if (n['@type'] === 'Organization') n.sameAs = profiles.filter(p => p.who !== 'person').map(p => p.url);
    }
  }
  const footerProfiles = profiles.length
    ? `<p class="footer-profiles">Find Chaotic Sunshine on ${profiles.map(p => `<a href="${esc(p.url)}" rel="me noopener" target="_blank">${esc(p.label)}</a>`).join(' · ')}</p>`
    : '';

  // ---------- 2. clean internal links ----------
  function cleanLinks(html) {
    return html.replace(/(<a\b[^>]*?\bhref=")(?:\.\/|\/)?([a-z0-9][a-z0-9-]*)\.html((?:#[^"]*)?")/g, (whole, start, slug, rest) => {
      if (!routes.has(slug)) return whole;
      report.links++;
      return start + (slug === 'index' ? '/' : '/' + slug) + rest;
    });
  }

  // ---------- 3. feeling hubs ----------
  function hub(html, slug) {
    const o = cfg.pages[slug];
    if (!o || !o.verseHeading || !html.includes('<h2>A page for the time you have.</h2>')) return html;
    html = html.replace('<h2>A page for the time you have.</h2>', `<h2>${esc(o.verseHeading)}</h2><p class="hub-answer">${esc(o.answer)}</p>`);
    html = html.replace(/(<li><a href="\/(soul-snack-\d+)#journal">[\s\S]*?)<\/li>/g, (whole, inner, s) => {
      const p = bySlug.get(s);
      return p && p.takeaway ? `${inner}<span class="hub-takeaway">${esc(p.takeaway)}</span></li>` : whole;
    });
    report.hubs++;
    return html;
  }

  // ---------- 4. teaching pages ----------
  function teaching(html, slug) {
    const t = cfg.teaching && cfg.teaching[slug];
    if (!t || html.includes('class="teaching-text"')) return html;
    const steps = t.steps ? `<ol class="teaching-text-steps">${t.steps.map(([h, b]) => `<li><b>${esc(h)}.</b> ${esc(b)}</li>`).join('')}</ol>` : '';
    const pairs = t.pairs ? `<table class="teaching-ledger"><thead><tr><th scope="col">The lie</th><th scope="col">The truth</th></tr></thead><tbody>${t.pairs.map(([lie, truth, ref]) => `<tr><td>${esc(lie)}</td><td>“${esc(truth)}” <cite>${esc(ref)}</cite></td></tr>`).join('')}</tbody></table>` : '';
    const verse = t.verse ? `<blockquote class="teaching-text-verse"><p>“${esc(t.verse[0])}”</p><cite>${esc(t.verse[1])}</cite></blockquote>` : '';
    const note = t.note ? `<p class="hand">${esc(t.note)}</p>` : '';
    const block = `<section class="teaching-text" aria-labelledby="teaching-text-title"><h2 id="teaching-text-title">What this teaching page says</h2>${t.intro ? `<p>${esc(t.intro)}</p>` : ''}${steps}${pairs}${verse}${note}` +
      `<h2>Use it on your own or with a group</h2><p>Print the page and keep it beside your Bible, or bring it to a friend or small group. Read the Scripture on the page in context first, then talk through one question.</p><ul>${(t.questions || []).map(q => `<li>${esc(q)}</li>`).join('')}</ul></section>`;
    const marker = '</div></div></article>';
    const at = html.indexOf(marker, html.indexOf('class="teaching-share-page"'));
    if (at < 0) return html;
    report.teaching++;
    return html.slice(0, at + '</div></div>'.length) + block + html.slice(at + '</div></div>'.length);
  }

  // ---------- 5. FAQPage for visible question-and-answer pages ----------
  function faq(html, slug) {
    if (!/^(creative-faith|pray-when-you-feel-unworthy|taking-thoughts-captive|when-you-are-exhausted)$/.test(slug)) return html;
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const pairs = [];
    const re = /<h2[^>]*>([^<]*\?)<\/h2>([\s\S]*?)(?=<h2|<\/article>|<\/section>)/g;
    let m;
    while ((m = re.exec(main))) {
      const answer = unesc(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      if (answer.split(' ').length >= 12) pairs.push([unesc(m[1]).trim(), answer]);
    }
    if (pairs.length < 2) return html;
    const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const data = { '@context': 'https://schema.org', '@type': 'FAQPage', '@id': canonical + '#faq', url: canonical, mainEntity: pairs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
    report.faq++;
    return html.replace('</head>', `<script type="application/ld+json">${JSON.stringify(data).replaceAll('<', '\\u003c')}</script></head>`);
  }

  // ---------- 6. devotion menu below the article ----------
  function balancedDetails(html, start) {
    let depth = 0, i = start;
    const re = /<details\b|<\/details>/g;
    re.lastIndex = start;
    let m;
    while ((m = re.exec(html))) {
      depth += m[0] === '</details>' ? -1 : 1;
      if (depth === 0) return m.index + '</details>'.length;
    }
    return -1;
  }
  function menuBelow(html, slug) {
    if (!/^soul-snack-\d+$/.test(slug)) return html;
    const start = html.indexOf('<details id="journal-contents"');
    if (start < 0) return html;
    const end = balancedDetails(html, start);
    const controls = html.indexOf('<nav class="journal-page-controls"');
    if (end < 0 || controls < 0) return html;
    const menu = html.slice(start, end);
    const controlsEnd = html.indexOf('</nav>', controls) + '</nav>'.length;
    const jump = '<a class="journal-contents-jump" href="#journal-contents" data-open-journal-contents>Choose another journal page <span aria-hidden="true">▾</span></a>';
    report.menus++;
    return html.slice(0, start) + jump + html.slice(end, controlsEnd) + `<div class="journal-contents-below">${menu}</div>` + html.slice(controlsEnd);
  }

  // ---------- 7. images ----------
  const swaps = {
    'assets/wordmark.webp': 'assets/wordmark-opt.webp',
    'assets/salon.webp': 'assets/salon-opt.webp',
    'assets/prayer-cover-letter-illustration.webp': 'assets/prayer-cover-letter-illustration-opt.webp',
    'assets/sunshine-envelope-shell-v1.webp': 'assets/sunshine-envelope-shell-v1-opt.webp',
    'assets/welcome-letter-v3.webp': 'assets/welcome-letter-v3-opt.webp',
    'assets/30-journal-studio/hand-drawn-lessons-v2.webp': 'assets/30-journal-studio/hand-drawn-lessons-v2-opt.webp',
    'assets/29-editorial-refresh/prayer-cover-letter-illustration.webp': 'assets/29-editorial-refresh/prayer-cover-letter-illustration-opt.webp',
    // Dec 2026 speed pass: lighter "-lite" copies (originals untouched). Later entries win.
    'assets/salon-opt.webp': 'assets/salon-lite.webp',
    'assets/prayer-cover-letter-illustration-opt.webp': 'assets/prayer-cover-letter-illustration-lite.webp',
    'assets/sunshine-envelope-shell-v1-opt.webp': 'assets/sunshine-envelope-shell-v1-lite.webp',
    'assets/welcome-letter-v3-opt.webp': 'assets/welcome-letter-v3-lite.webp',
    'assets/11-devotions/original-teaching-grid.png': 'assets/original-teaching-grid-lite.webp',
    'assets/31-side-quest-art/mission-sheet-1.webp': 'assets/mission-sheet-1-lite.webp',
    'assets/31-side-quest-art/mission-sheet-2.webp': 'assets/mission-sheet-2-lite.webp',
    'assets/31-side-quest-art/mission-sheet-3.webp': 'assets/mission-sheet-3-lite.webp',
    'assets/31-side-quest-art/mission-sheet-4.webp': 'assets/mission-sheet-4-lite.webp',
    'assets/mission-sheet-1.webp': 'assets/mission-sheet-1-lite.webp',
    'assets/19-web-optimized/20-author-illustration--amy-grace-tucker-addie-green-tracksuit.webp': 'assets/author-amy-grace-tucker-addie-lite.webp',
    'assets/teaching-grid.webp': 'assets/teaching-grid-lite.webp',
    'assets/studio-products/cover.webp': 'assets/studio-products-cover-lite.webp'
  };
  for (const [from, to] of Object.entries(swaps)) if (swaps[to]) swaps[from] = swaps[to];
  swaps['assets/30-journal-studio/hand-drawn-lessons-v2.webp'] = 'assets/hand-drawn-lessons-v2-lite.webp';
  const thumbs = { // small doorway images that display at 96px
    'assets/prayer-cover-letter-illustration.webp': 'assets/prayer-cover-letter-illustration-thumb.webp',
    'assets/beloved-first-cover-v4.webp': 'assets/beloved-first-cover-v4-thumb.webp'
  };
  const sizeCache = new Map();
  function imageSize(rel) {
    if (sizeCache.has(rel)) return sizeCache.get(rel);
    let size = null;
    try {
      const b = fs.readFileSync(path.join(out, rel));
      if (b.slice(0, 8).toString('hex') === '89504e470d0a1a0a') size = [b.readUInt32BE(16), b.readUInt32BE(20)];
      else if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') {
        const kind = b.slice(12, 16).toString();
        if (kind === 'VP8X') size = [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
        else if (kind === 'VP8 ') size = [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
        else if (kind === 'VP8L') { const n = b.readUInt32LE(21); size = [(n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1]; }
      } else if (b[0] === 0xff && b[1] === 0xd8) {
        let i = 2;
        while (i < b.length) {
          if (b[i] !== 0xff) break;
          const marker = b[i + 1], len = b.readUInt16BE(i + 2);
          if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) { size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; break; }
          i += 2 + len;
        }
      }
    } catch { size = null; }
    sizeCache.set(rel, size);
    return size;
  }
  function images(html) {
    const bodyStart = html.indexOf('<body');
    const headerEnd = html.indexOf('</header>', bodyStart);
    let count = 0;
    const head = html.slice(0, bodyStart), body = html.slice(bodyStart);
    const fixed = body.replace(/<img\b[^>]*>/g, (tag, offset) => {
      const abs = bodyStart + offset;
      const srcMatch = tag.match(/\bsrc="([^"]+)"/);
      if (!srcMatch) return tag;
      let src = srcMatch[1];
      const rel = src.split('?')[0].replace(/^\.?\//, '');
      const w = (tag.match(/\bwidth="(\d+)"/) || [])[1];
      let target = rel;
      if (thumbs[rel] && w && +w <= 160 && fs.existsSync(path.join(out, thumbs[rel]))) target = thumbs[rel];
      else if (swaps[rel] && fs.existsSync(path.join(out, swaps[rel]))) target = swaps[rel];
      if (target !== rel) { tag = tag.replace(srcMatch[0], `src="${src.replace(rel, target)}"`); report.imgSwap++; }
      if (!/\bwidth="/.test(tag) && !/\bheight="/.test(tag) && !/style="[^"]*(?:width|height)/.test(tag)) {
        const size = imageSize(target);
        if (size) { tag = tag.replace(/^<img\b/, `<img width="${size[0]}" height="${size[1]}"`); report.imgSize++; }
      }
      count++;
      const inHeader = headerEnd > 0 && abs < headerEnd;
      if (!inHeader && count > 3 && !/\bloading="/.test(tag)) { tag = tag.replace(/^<img\b/, '<img loading="lazy" decoding="async"'); report.imgLazy++; }
      return tag;
    });
    const styled = fixed.replace(/url\((['"]?)([^'")]+)\1\)/g, (whole, q, u) => {
      const rel = u.replace(/^\.?\//, '');
      return swaps[rel] && fs.existsSync(path.join(out, swaps[rel])) ? `url(${q}${u.replace(rel, swaps[rel])}${q})` : whole;
    });
    return head + styled;
  }

  // ---------- 8. stylesheet bundles ----------
  const bundles = new Map();
  const extraCss = `.cs .journal-toolbar>.journal-contents-jump,.cs .journal-contents-jump{display:inline-flex;align-items:center;padding:10px 15px;border:1px solid #5B3A8C;background:#FFFCF6;border-radius:22px;color:#1F3A8A;font:700 14px/1.5 Jost,Arial,sans-serif;min-height:43px;text-decoration:none}.cs .journal-contents-jump span{margin-left:6px}.cs .journal-contents-below{margin-top:28px}.cs .journal-contents-below .journal-contents{max-width:100%;width:100%}.cs .journal-contents-below .journal-contents-panel{position:static;margin-top:12px;max-height:none}.cs .hub-takeaway{display:block;font-size:15px;color:#5B3A8C;margin-top:4px}.cs .hub-answer{font-size:19px}.cs .teaching-text{margin-top:40px;max-width:760px}.cs .teaching-text-steps li{margin-bottom:12px}.cs .teaching-text-verse{margin:24px 0;padding:18px 22px;border-left:4px solid #7A1F4B;background:#FFFCF6}.cs .teaching-text-verse p{font:18px/1.6 Georgia,serif;margin-bottom:8px}.cs .teaching-text-verse cite,.cs .teaching-ledger cite{font:12px/1.5 Jost,Arial,sans-serif;font-style:normal;display:block}.cs .teaching-ledger{border-collapse:collapse;width:100%;margin:20px 0}.cs .teaching-ledger th,.cs .teaching-ledger td{border-bottom:1px solid #d0baa5;padding:12px 10px;text-align:left;vertical-align:top;font-size:16px}.cs .teaching-ledger td:first-child{text-decoration:line-through;color:#7A1F4B}.cs .season-ribbon{display:block;padding:12px 6%;background:#0F5C63;color:#FFFCF6;text-align:center;font:700 15px/1.5 Jost,Arial,sans-serif;text-decoration:none}.cs .season-ribbon:hover{text-decoration:underline}.cs .footer-profiles a{color:inherit}.signup-inline-thanks{padding:8px 0;outline:none}.signup-inline-thanks h2{margin:0 0 10px}.signup-inline-thanks p{margin:0;font-size:17px;line-height:1.55}`;
  function cssFor(href) {
    const rel = href.split('?')[0].replace(/^\.?\//, '');
    const file = path.join(out, rel);
    if (!fs.existsSync(file)) return null;
    const dir = path.posix.dirname(rel);
    return fs.readFileSync(file, 'utf8').replace(/url\((['"]?)([^'")]+)\1\)/g, (whole, q, u) => {
      if (/^(data:|https?:|\/|#)/.test(u)) return whole;
      const resolved = path.posix.normalize(path.posix.join(dir === '.' ? '' : dir, u));
      return `url(${q}/${swaps[resolved] && fs.existsSync(path.join(out, swaps[resolved])) ? swaps[resolved] : resolved}${q})`;
    });
  }
  function bundle(html) {
    const headEnd = html.indexOf('</head>');
    const head = html.slice(0, headEnd);
    // Only the first unbroken run of local stylesheets is combined, so the cascade order
    // against any inline <style> or later stylesheet stays exactly as before.
    const all = [...head.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)];
    const links = [];
    for (const m of all) {
      if (/^https?:/.test(m[1])) break;
      if (links.length) { const prev = links[links.length - 1]; if (head.slice(prev.index + prev[0].length, m.index).trim()) break; }
      links.push(m);
    }
    if (links.length < 2) return html;
    const key = links.map(m => m[1]).join('|');
    if (!bundles.has(key)) {
      const parts = links.map(m => cssFor(m[1]));
      if (parts.some(p => p === null)) { bundles.set(key, null); }
      else {
        const css = parts.map((p, i) => `/* ${links[i][1]} */\n${p}`).join('\n') + '\n' + extraCss;
        const name = 'assets/css/bundle-' + crypto.createHash('sha256').update(css).digest('hex').slice(0, 12) + '.css';
        fs.mkdirSync(path.join(out, 'assets/css'), { recursive: true });
        fs.writeFileSync(path.join(out, name), css);
        bundles.set(key, name); report.bundles++;
      }
    }
    const name = bundles.get(key);
    if (!name) return html;
    let newHead = head;
    const includes = links.map(m => m[1].split('?')[0].replace(/^\.?\//, '')).join(' ');
    links.forEach((m, i) => { newHead = newHead.replace(m[0], i === 0 ? `<link rel="stylesheet" href="/${name}" data-includes="${esc(includes)}">` : ''); });
    return newHead + html.slice(headEnd);
  }

  // ---------- 9b. seasonal ribbon ----------
  // Each devotion links to its feeling hub, so hubs are not one click from nowhere.
  function hubLink(html, slug) {
    const post = bySlug.get(slug);
    const o = post && cfg.pages['for-' + post.readerTopic];
    const anchor = '<section class="journal-context-section"><div class="wrap">';
    if (!o || !o.verseHeading || !html.includes(anchor)) return html;
    return html.replace(anchor, `${anchor}<p class="hub-link">More for this kind of day: <a href="/for-${post.readerTopic}">${esc(o.verseHeading.charAt(0).toUpperCase() + o.verseHeading.slice(1))}</a></p>`);
  }
  function ribbon(html, slug) {
    const s = cfg.seasonal;
    if (slug !== 'index' || !s || new Date() > new Date(s.until)) return html;
    // Outside <main>: the homepage script re-renders main after load.
    return html.replace(/<main id="main" tabindex="-1">/, m => `<div class="cs"><a class="season-ribbon" href="${esc(s.href)}">${esc(s.text)}</a></div>${m}`);
  }

  for (const f of files) {
    const slug = f.replace(/\.html$/, '');
    let html = fs.readFileSync(path.join(out, f), 'utf8');
    html = setMeta(html, slug);
    html = cleanLinks(html);
    html = hub(html, slug);
    html = teaching(html, slug);
    html = faq(html, slug);
    html = menuBelow(html, slug);
    html = hubLink(html, slug);
    html = ribbon(html, slug);
    if (footerProfiles) html = html.replace(/(<footer\b[^>]*>)/, `$1${footerProfiles}`);
    html = images(html);
    html = bundle(html);
    if (html.includes('src="app.js"') || html.includes('app.kit.com/forms/')) {
      html = html.replace('</body>', '<script defer src="/signup-inline.js"></script></body>');
    }
    if (html.includes('src="app.js"')) {
      const s = cfg.seasonal && new Date() <= new Date(cfg.seasonal.until) && slug === 'index' ? { href: cfg.seasonal.href, text: cfg.seasonal.text } : null;
      const swapMap = Object.fromEntries(Object.entries(swaps).filter(([, v]) => fs.existsSync(path.join(out, v))));
      html = html.replace('</body>', `<script>window.CS_SEO_SWAPS=${JSON.stringify(swapMap)};window.CS_SEO_RIBBON=${JSON.stringify(s).replaceAll('<', '\\u003c')};</script><script defer src="/seo-runtime.js"></script></body>`);
    }
    fs.writeFileSync(path.join(out, f), html);
  }
  fs.copyFileSync(path.join(__dirname, 'seo-runtime.js'), path.join(out, 'seo-runtime.js'));
  fs.copyFileSync(path.join(__dirname, 'signup-inline.js'), path.join(out, 'signup-inline.js'));
  if (!review) {
    const lines = ['# Chaotic Sunshine', '', '> Illustrated Christian devotions, free printable Bible study guides, and creative faith practices by Amy Grace.', '',
      '## Start here', '- [Soul Snacks: 90 short devotions](https://chaoticsunshine.com/soul-snacks)', '- [Browse devotions by topic](https://chaoticsunshine.com/start)', '- [Scripture index](https://chaoticsunshine.com/scripture-index)', '- [Free Bible study guides](https://chaoticsunshine.com/freebies)', '- [Teaching Shelf](https://chaoticsunshine.com/teaching-shelf)', '- [Creative faith and Bible journaling](https://chaoticsunshine.com/creative-faith)', '- [About Amy Grace](https://chaoticsunshine.com/about)', '',
      '## Free guides', ...guides.map(g => `- [${g.title}](https://chaoticsunshine.com/${g.slug}): ${(cfg.pages[g.slug] && cfg.pages[g.slug].description) || g.description}`)];
    fs.writeFileSync(path.join(out, 'llms.txt'), lines.join('\n') + '\n');
  }
  console.log('SEO_FINISH ' + JSON.stringify(report));
};
