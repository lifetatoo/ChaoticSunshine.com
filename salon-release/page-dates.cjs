// Keeps salon-release/page-dates.json, the published and updated dates shown on every page.
//   npm run dates          build, then record today as "updated" for every page whose words changed.
//   npm run dates -- --seed  first-time fill: "published" from the first git commit that mentions the page.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const file = path.join(__dirname, 'page-dates.json');
const built = path.join(__dirname, 'page-dates.build.json');
const seed = process.argv.includes('--seed');
execFileSync('node', [path.join(__dirname, 'build.cjs')], { cwd: root, stdio: 'inherit', env: { ...process.env, CS_STAGING: '', CF_PAGES_BRANCH: '' } });
const fresh = JSON.parse(fs.readFileSync(built, 'utf8'));
const stored = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const today = new Date().toISOString().slice(0, 10);
const map = require('./url-map.json');
const oldOf = Object.fromEntries(Object.entries(map).map(([a, b]) => [b, a]));
const posts = require('../source/devotions/devotions.json');
const titleOf = Object.fromEntries(posts.map(p => [p.slug, p.title]));
const git = args => { try { return execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim(); } catch { return ''; } };
const firstCommit = git(['log', '--reverse', '--format=%aI']).split('\n')[0].slice(0, 10) || today;
const result = {};
let changed = 0;
for (const [slug, now] of Object.entries(fresh)) {
  const prev = stored[slug];
  let published = prev && prev.published;
  if (!published || seed) {
    const old = oldOf[slug] || slug;
    const needle = titleOf[old] || (slug === 'index' ? '' : old);
    const found = needle ? git(['log', '--reverse', '-S' + needle, '--format=%aI']).split('\n')[0].slice(0, 10) : firstCommit;
    published = found || (prev ? prev.published : today);
  }
  const same = prev && prev.hash === now.hash;
  if (!same) changed++;
  result[slug] = { published, modified: same ? prev.modified : today, hash: now.hash };
}
fs.writeFileSync(file, JSON.stringify(result, null, 1) + '\n');
console.log(`page-dates.json: ${Object.keys(result).length} pages, ${changed} marked updated ${today}.`);
