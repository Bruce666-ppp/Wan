import assert from 'node:assert/strict';
import { access, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../dist/', import.meta.url));
const origin = 'https://preview.invalid';
const prefix = '/Wan/';
const contentRoot = new URL('../', import.meta.url);
const config = JSON.parse(await readFile(new URL('content.json', contentRoot), 'utf8'));
const allFiles = (await readdir(dir, { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => path.relative(dir, path.join(entry.parentPath ?? entry.path, entry.name)).split(path.sep).join('/'));
const files = allFiles.filter(file => file.endsWith('.html'));
const docs = new Map(await Promise.all(files.map(async file => [file, await readFile(path.join(dir, file), 'utf8')])));
const titles = new Set();
const canonicals = new Set();
const deployedAssetTypes = /\.(?:svg|ico|png|jpe?g|webp|woff2|mp4|vtt|pdf|txt)$/i;
const suspiciousNames = /(^|\/)(?:\.git|\.env|node_modules|credentials|secrets?|private|datasets?|embeddings?|logs?)(?=[./_-]|$)|\.(?:sqlite3?|db|pem|key|pfx)$/i;
const secretPattern = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\b(?:ghp_|github_pat_|sk-proj-|sk-ant-)[\w-]{20,}|\bAKIA[A-Z0-9]{16}\b/;
let checked = 0;

const baseFiles = new Set(['.nojekyll', 'robots.txt', 'sitemap.xml', 'styles.css', 'site.js', 'contact.js']);
for (const file of allFiles) {
  assert.doesNotMatch(file, suspiciousNames, `Unexpected private or source material in dist: ${file}`);
  assert.ok(docs.has(file) || baseFiles.has(file) || (file.startsWith('assets/') && deployedAssetTypes.test(file)), `Unexpected deploy output: ${file}`);
  if (/\.(?:html|js|css|xml|txt|vtt)$/.test(file)) {
    assert.ok(!secretPattern.test(await readFile(path.join(dir, file), 'utf8')), `Possible credential in ${file}`);
  }
}

const fromMarkup = value => value.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');
async function checkReference(file, raw) {
  const reference = fromMarkup(raw);
  assert.ok(reference && reference !== '#', `${file}: empty link`);
  const address = new URL(reference, origin + prefix + file);
  if (address.origin !== origin) {
    assert.ok(address.protocol === 'https:' || address.protocol === 'mailto:', `${file}: unexpected scheme for ${reference}`);
    assert.ok(!address.username && !address.password, `${file}: credentials in URL`);
    return;
  }
  assert.ok(address.pathname.startsWith(prefix), `${file}: link outside the Pages subpath`);
  const pathname = decodeURIComponent(address.pathname.slice(prefix.length));
  const target = address.pathname.endsWith('/') ? pathname + 'index.html' : pathname;
  assert.ok(allFiles.includes(target), `${file}: missing ${reference}`);
  if (address.hash) {
    const id = decodeURIComponent(address.hash.slice(1));
    assert.ok(docs.get(target)?.includes(`id="${id}"`), `${file}: missing anchor ${reference}`);
  }
  checked += 1;
}

for (const [file, html] of docs) {
  assert.doesNotMatch(html, /file:\/\/|[A-Z]:[\\/]Users|\/Users\/|\/home\/|assets\/Portfolio\.pdf|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i, file);
  assert.match(html, /<html lang="en">/, file);
  assert.match(html, /name="viewport"/, file);
  assert.match(html, /name="description" content="[^"]+"/, `${file}: missing description`);
  assert.match(html, /property="og:image" content="https:\/\//, `${file}: missing Open Graph image`);
  assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, `${file}: expected a single h1`);
  assert.equal((html.match(/<main[ >]/g) ?? []).length, 1, `${file}: expected a single main element`);
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
  const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1];
  const noIndex = /name="robots" content="noindex/.test(html);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size, `${file}: duplicate IDs`);
  assert.ok(title && canonical?.startsWith(config.siteUrl), `${file}: missing title or canonical`);
  if (!noIndex) {
    assert.ok(!titles.has(title) && !canonicals.has(canonical), `${file}: duplicate title or canonical`);
    titles.add(title);
    canonicals.add(canonical);
  }
  const media = [...html.matchAll(/<img\b[^>]*>/g)].map(match => match[0]);
  for (const img of media) {
    assert.match(img, /\balt="[^"]*"/, `${file}: missing image alternative`);
    assert.match(img, /\bwidth="\d+" height="\d+"/, `${file}: missing intrinsic image dimensions`);
  }
  for (const [, reference] of html.matchAll(/\b(?:href|src|poster|action)="([^"]*)"/g)) await checkReference(file, reference);
  for (const [, srcset] of html.matchAll(/\bsrcset="([^"]+)"/g)) {
    for (const candidate of srcset.split(',')) await checkReference(file, candidate.trim().split(/\s+/)[0]);
  }
}

const xml = await readFile(path.join(dir, 'sitemap.xml'), 'utf8');
assert.deepEqual(new Set([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])), canonicals, 'Sitemap differs from indexable pages');
assert.ok(!/kingkazmax\.github\.io\/kneeup|kneeup-aix-origin|IDAT7220FinalGame/i.test([...docs.values()].join('')), 'Deprecated project URL in published HTML');
for (const location of ['index.html', 'work/index.html', 'work/kneeup/index.html', 'kneeup.html']) {
  const page = docs.get(location);
  assert.ok(page?.includes('href="https://bruce666-ppp.github.io/KneeUp/"'), `${location}: missing KneeUp live action`);
}
assert.match(docs.get('work/kneeup/index.html'), /href="https:\/\/github\.com\/Bruce666-ppp\/KneeUp"/);
assert.match(docs.get('lab/digital-self/index.html'), /In Development/);
assert.doesNotMatch(docs.get('lab/digital-self/index.html'), /Digital-Self\.git|\/Bruce666-ppp\/Digital-Self|Synthetic Demo Data/);
await access(path.join(dir, '.nojekyll'));
const css = await readFile(path.join(dir, 'styles.css'), 'utf8');
for (const [, asset] of css.matchAll(/url\("([^"]+)"\)/g)) {
  assert.ok((await stat(path.join(dir, asset))).isFile(), `Missing CSS asset ${asset}`);
}

console.log(`PASS: ${docs.size} HTML files, ${canonicals.size} canonical routes, ${checked} local references, sitemap and public-file scan.`);
