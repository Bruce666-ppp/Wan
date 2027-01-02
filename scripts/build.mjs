import { copyFile, lstat, mkdir, readFile, readdir, realpath, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRenderer, esc } from './render.mjs';
import { createCase, createPages } from './pages.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const output = path.join(root, 'dist');
const basePath = '/Wan/';
const read = file => readFile(path.join(root, file), 'utf8');
const json = async file => JSON.parse(await read(file));
const projectDir = 'content/projects';
const projectFiles = (await readdir(path.join(root, projectDir))).filter(file => file.endsWith('.json'));
const [site, media, contactForm, ...projects] = await Promise.all([
  json('content.json'), json('content/media.json'), read('contact-form.html'),
  ...projectFiles.map(file => json(`${projectDir}/${file}`)),
]);

const work = projects.filter(project => project.collection === 'work').sort((left, right) => left.order - right.order);
const lab = projects.filter(project => project.collection === 'lab' && !project.unlisted).sort((left, right) => left.order - right.order);
// Films with production notes hosted in their own repositories have no local case page.
const externalFilms = site.externalFilms ?? [];
const byId = new Map([...projects, ...externalFilms].map(project => [project.id, project]));
for (const film of externalFilms) {
  if (!site.directories.videos.includes(film.id) || !film.caseUrl || !film.liveUrl || !film.githubUrl) {
    throw new Error('Incomplete external film: ' + film.id);
  }
}
const directoryIds = Object.values(site.directories).flat();
if (new Set(directoryIds).size !== directoryIds.length ||
    directoryIds.some(id => !byId.has(id) || byId.get(id).unlisted)) {
  throw new Error('Duplicate, missing or unlisted directory entry');
}
const directories = Object.fromEntries(Object.entries(site.directories)
  .map(([key, ids]) => [key, ids.map(id => byId.get(id))]));
const portfolio = [...directories.featured, ...directories.selected];
const slugs = new Set();
const filters = new Set(site.workFilters.map(([id]) => id));
const statuses = new Set(['Active', 'In Development', 'Experimental', 'Archived']);

for (const project of projects) {
  const id = `${project.collection}/${project.slug}`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) || slugs.has(id)
    || !project.title || !project.summary || !project.subtitle || !project.role || !project.tags?.length
    || !project.projectType || !project.cardContribution
    || !Number.isInteger(project.order) || !project.sections?.length || !project.contributions?.length
    || !['work', 'lab'].includes(project.collection) || byId.size !== projects.length + externalFilms.length) {
    throw new Error(`Incomplete or duplicate project: ${id}`);
  }
  if (!project.decision || !project.evidence || !project.next) throw new Error('Missing decision or validation for ' + id);
  slugs.add(id);
  if (project.collection === 'lab' && !statuses.has(project.status)) throw new Error(`Unknown Lab status: ${id}`);
  if (project.collection === 'work' && (!project.filters?.length || !project.filters.every(key => filters.has(key)))) {
    throw new Error(`Unknown portfolio filter: ${id}`);
  }
  if (!project.relatedProjects?.every(related => related !== project.id && byId.has(related))) {
    throw new Error(`Unknown related project: ${id}`);
  }
}

if (site.cv && (!/\.pdf$/i.test(site.cv) || site.cv.toLowerCase() === site.portfolio.toLowerCase())) {
  throw new Error('The CV must be a separate public PDF.');
}

const assets = new Set([
  'assets/fonts/space-grotesk-OFL.txt',
  'assets/wan-logo-dark.svg', 'assets/wan-logo-light.svg',
  'assets/wan-boyang.jpg', 'assets/wan-logo.png', 'assets/social-card.png',
]);
const renderer = createRenderer({ site, media, basePath, assets });
const pages = [
  ...createPages({ site, renderer, work, directories, byId, contactForm }),
  // Keep existing Lab bookmarks working without listing paused projects in discovery or search.
  ...projects.filter(project => project.unlisted).map(project => ({
    ...createCase({ site, renderer, project, collection: [project], byId }), noIndex: true,
  })),
  ...[...work, ...lab].map(project => createCase({ site, renderer, project, collection: portfolio.includes(project) ? portfolio : [project], byId })),
];

const files = new Map();
for (const page of pages) {
  const filename = page.route.endsWith('.html') ? page.route : `${page.route}index.html`;
  files.set(filename, renderer.page(page));
  if (page.legacyPath) {
    files.set(page.legacyPath, renderer.page({ ...page, noIndex: true }));
  }
}

files.set('.nojekyll', '');
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter(page => !page.noIndex).map(({ route }) => `  <url><loc>${esc(new URL(route, site.siteUrl).href)}</loc></url>`).join('\n')}
</urlset>
`);
files.set('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap.xml', site.siteUrl).href}\n`);

const existingOutput = await lstat(output).catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
if (existingOutput) {
  if (path.dirname(output) !== root || !existingOutput.isDirectory() || await realpath(output) !== output) {
    throw new Error('Expected a regular dist directory inside the portfolio checkout.');
  }
  await rm(output, { recursive: true });
}
await mkdir(output);

async function destination(file) {
  const target = path.join(output, file);
  if (!target.startsWith(output + path.sep)) throw new Error(`Output path is outside dist: ${file}`);
  await mkdir(path.dirname(target), { recursive: true });
  return target;
}

await Promise.all([
  ...[...files].map(async ([filename, content]) => writeFile(await destination(filename), content)),
  ...['styles.css', 'site.js', 'contact.js', ...assets].map(async filename => {
    const input = path.join(root, filename);
    if (!(await realpath(input)).startsWith(root + path.sep)) throw new Error(`Public asset resolves outside the checkout: ${filename}`);
    await copyFile(input, await destination(filename));
  }),
]);
console.log(`Built ${pages.length} static pages, ${files.size - pages.length - 3} legacy routes and ${assets.size} public assets under ${basePath}.`);
