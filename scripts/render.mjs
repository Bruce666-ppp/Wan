export const esc = value => String(value).replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));
const navItems = [
  ['', 'Home'], ['work/', 'Work'], ['research/', 'Research'],
  ['lab/', 'Lab'], ['about/', 'About'], ['contact/', 'Contact'],
];
const icon = '<span class="external-mark" aria-hidden="true">↗</span>';
const statusKeys = { Active: 'active', 'In Development': 'development', Experimental: 'experimental', Archived: 'archived' };
export const projectPath = project => `${project.collection}/${project.slug}/`;
export const workCardSizes = '(max-width: 38rem) calc(100vw - 2.5rem), (max-width: 82rem) 48vw, 570px';
export const featureSizes = '(max-width: 54rem) calc(100vw - 2.5rem), (max-width: 82rem) 55vw, 680px';

export function createRenderer({ site, media, basePath, assets }) {
  const local = route => esc(basePath + route);
  const primaryUrl = new URL(site.siteUrl);

  function asset(source) {
    if (!/^assets\/(?:[\w-]+\/)*[\w.-]+\.(?:svg|ico|png|jpe?g|webp|woff2|mp4|vtt|pdf|txt)$/i.test(source) || source.includes('..')) {
      throw new Error(`Invalid public asset path: ${source}`);
    }
    assets.add(source);
    return local(source);
  }

  function external(url, label, className = 'text-link') {
    const address = new URL(url);
    if (address.protocol !== 'https:' || address.username || address.password) throw new Error(`Invalid public link: ${address.origin}`);
    return `<a class="${className}" href="${esc(address.href)}">${esc(label)}${icon}</a>`;
  }

  function link(route, label, className = 'text-link') {
    return `<a class="${className}" href="${local(route)}">${esc(label)}</a>`;
  }

  function image(id, { eager = false, sizes = workCardSizes, decorative = false } = {}) {
    const item = media[id];
    if (!item?.alt) throw new Error(`Missing image or alt text: ${id}`);
    const srcset = item.variants?.map(variant => `${asset(variant.src)} ${variant.width}w`).join(', ');
    return `<img src="${asset(item.src)}"${srcset ? ` srcset="${srcset}" sizes="${esc(sizes)}"` : ''} alt="${decorative ? '' : esc(item.alt)}" width="${item.width}" height="${item.height}" decoding="async" ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'}>`;
  }

  function figure(id, options = {}) {
    const item = media[id];
    if (!item) throw new Error(`Missing figure: ${id}`);
    const url = asset(item.original ?? item.src);
    const isPortrait = item.layout === 'portrait';
    return `<figure class="case-figure${isPortrait ? ' case-figure--portrait' : ''}">
      <a class="figure-frame" href="${url}" aria-label="Open larger image. ${esc(item.alt)}">
        ${image(id, { sizes: options.wide ? '(max-width: 84rem) 92vw, 1120px' : isPortrait ? '(max-width: 38rem) 65vw, 300px' : '(max-width: 38rem) 86vw, 480px' })}
      </a>
      ${item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : ''}
    </figure>`;
  }

  function cover(project, options = {}) {
    const id = options.id ?? project.coverImage;
    if (!id && project.slug === 'digital-self') {
      return `<div class="project-media digital-visual" aria-hidden="true">
        <div class="digital-visual__orbit"><i></i><i></i><i></i></div>
        <div class="digital-visual__copy"><span>Digital Self</span>${options.decorative ? '' : '<small>Memory · Evidence · Identity</small>'}</div>
      </div>`;
    }
    if (!id) return `<div class="project-media type-cover" aria-hidden="true"><span>${esc(project.title)}</span></div>`;
    const layout = media[id]?.layout === 'contain' ? ' project-media--contain' : '';
    return `<div class="project-media project-media--${esc(project.slug)}${layout}">
      ${project.coverLabel ? `<span class="skill-label">${esc(project.coverLabel)}</span>` : ''}
      ${(project.coverSet ?? [id]).map(source => image(source, options)).join('')}
    </div>`;
  }

  function status(project) {
    return project.collection === 'lab'
      ? `<span class="status status--${statusKeys[project.status]}">${esc(project.status)}</span>`
      : '';
  }

  function tags(list) {
    return `<ul class="tags" aria-label="Project topics">${list.map(tag => `<li>${esc(tag)}</li>`).join('')}</ul>`;
  }

  function metrics(list) {
    return list?.length ? `<dl class="impact-metrics">${list.map(([value, label]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>` : '';
  }

  function projectActions(project, location = 'hero') {
    return [
      project.liveUrl && external(project.liveUrl, project.liveLabel ?? 'Open project', location === 'hero' || location === 'lab' ? 'button button--primary' : 'text-link'),
      project.downloadMp4 && external(project.downloadMp4, 'Download MP4'),
      project.githubUrl && external(project.githubUrl, location === 'card' || location === 'lab' ? 'GitHub' : 'View source on GitHub', location === 'hero' ? 'button button--secondary' : 'text-link'),
    ].filter(Boolean).join('');
  }

  function projectCard(project, { featured = false, imageId } = {}) {
    const route = projectPath(project);
    const classes = featured ? 'project-card project-card--feature' : 'project-card';
    const filters = project.filters?.join(' ') ?? '';
    const caseHref = project.caseUrl ? esc(new URL(project.caseUrl).href) : local(route);
    const coverLink = `<a class="project-card__image image-link" href="${caseHref}" aria-label="${project.coverLabel ? esc(project.coverLabel) + ' · ' : ''}Read the ${esc(project.title)} case study">${cover(project, { id: imageId, decorative: true, sizes: featured ? featureSizes : workCardSizes })}</a>`;
    const caption = imageId && media[imageId]?.caption;
    const usage = project.usageLink ? link(route + '#' + project.usageLink, 'Install & try an example') : '';
    const caseLink = project.caseUrl ? external(project.caseUrl, 'Read the case study') : link(route, 'Read the case study');
    const title = project.caseUrl ? `<a class="title-link" href="${caseHref}">${esc(project.title)}</a>` : link(route, project.title, 'title-link');
    const filmHeading = project.filmTitle ? `<p><strong>${esc(project.filmTitle)}</strong><br><span lang="zh-CN">${esc(project.filmTitleZh)}</span></p>` : '';
    const actions = featured
      ? projectActions(project, 'lab') + usage + caseLink + (project.downloadSubtitles ? external(project.downloadSubtitles, 'Download bilingual subtitles') : '')
      : caseLink + projectActions(project, 'card');
    return `<article class="${classes}" data-project="${esc(project.slug)}" data-filters="${esc(filters)}">
      ${caption ? `<figure class="project-card__figure">${coverLink}<figcaption>${esc(caption)}</figcaption></figure>` : coverLink}
      <div class="project-card__body">
        <div class="project-card__meta"><p class="label">${esc(project.category)} <span class="meta-divider">·</span> ${esc(project.projectType)}</p>${status(project)}</div>
        <${featured ? 'h2' : 'h3'}>${title}</${featured ? 'h2' : 'h3'}>${filmHeading}
        <p>${esc(project.summary)}</p>${project.filmTitle ? tags(project.tags) : ''}
        <p class="project-card__contribution">${esc(project.cardContribution)}</p>
        ${metrics(project.metrics)}

        <div class="actions card-actions">${actions}</div>
      </div>
    </article>`;
  }

  function nav(active, inSection, mobile = false) {
    return `<nav aria-label="Main navigation" class="${mobile ? 'mobile-nav' : 'desktop-nav'}"><ul>${navItems.map(([route, label]) => {
      const current = active === route ? ` aria-current="${inSection ? 'location' : 'page'}"` : '';
      return `<li><a class="nav-link${route === 'contact/' ? ' nav-link--contact' : ''}" href="${local(route)}"${current}>${label}</a></li>`;
    }).join('')}</ul></nav>`;
  }

  function brand() {
    return `<a class="brand" href="${local('')}" aria-label="Wan. Home"></a>`;
  }

  function footer() {
    return `<footer class="site-footer"><div class="shell">
      <div class="footer-content">
        <div class="footer-identity">${brand()}<p>${esc(site.name)}<br>${esc(site.tagline)}</p></div>
        <nav aria-label="Footer navigation"><ul>${navItems.slice(1).map(([route, label]) => `<li>${link(route, label, 'footer-link')}</li>`).join('')}</ul></nav>
        <div class="footer-links">${external(site.github, 'GitHub', 'footer-link')}${external(site.linkedin, 'LinkedIn', 'footer-link')}</div>
      </div>
      <p class="footer-bottom">© <span data-year>${new Date().getFullYear()}</span> ${esc(site.name)}</p>
    </div></footer>`;
  }

  function page({ title, description, route, active = route, body, imageId, inSection = false, noIndex = false, pageClass = '' }) {
    const canonical = esc(new URL(route, primaryUrl).href);
    const socialId = imageId ?? site.ogImage;
    const social = media[socialId];
    if (!social?.alt) throw new Error(`Missing social image or alt text: ${socialId}`);
    asset(social.src);
    const og = esc(new URL(social.src, primaryUrl).href);
    const completeTitle = esc(title);
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${esc(description)}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta name="theme-color" content="#0c1016">
  ${noIndex ? '<meta name="robots" content="noindex, follow">' : ''}
  <meta property="og:site_name" content="Wan.">
  <meta property="og:type" content="${inSection && !noIndex ? 'article' : 'website'}">
  <meta property="og:title" content="${completeTitle}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${og}">
  <meta property="og:image:alt" content="${esc(social.alt)}">
  <meta property="og:image:width" content="${social.width}">
  <meta property="og:image:height" content="${social.height}">
  <meta name="twitter:image:alt" content="${esc(social.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <title>${completeTitle}</title>
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="${asset('assets/favicon.ico')}" type="image/x-icon">
  <link rel="icon" href="${asset('assets/favicon.svg')}" type="image/svg+xml" sizes="any">
  <link rel="preload" href="${asset('assets/fonts/space-grotesk-latin.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${local('styles.css')}">
  <script src="${local('site.js')}" defer></script>
  ${active === 'contact/' ? `<script src="${local('contact.js')}" defer></script>` : ''}
</head>
<body${pageClass ? ` class="${pageClass}"` : ''}>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header"><div class="shell header-inner">
    ${brand()}
    ${nav(active, inSection)}
    <details class="mobile-menu">
      <summary><span>Menu</span><span class="menu-icon" aria-hidden="true"></span></summary>
      ${nav(active, inSection, true)}
    </details>
  </div></header>
  <main id="main" tabindex="-1">${body}</main>
  ${footer()}
</body>
</html>
`;
  }

  const coverCaption = project => media[project.coverImage]?.caption;
  return { asset, cover, coverCaption, external, figure, image, link, local, metrics, page, projectActions, projectCard, status, tags };
}

export const paragraphs = (values = []) => values.map(text => `<p>${esc(text)}</p>`).join('\n');

export function sectionHeading(label, title, id, action = '') {
  return `<div class="section-heading"><div>${label ? `<p class="label">${esc(label)}</p>` : ''}<h2 id="${esc(id)}">${esc(title)}</h2></div>${action}</div>`;
}
