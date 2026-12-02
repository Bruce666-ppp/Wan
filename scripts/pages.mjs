import { esc, paragraphs, projectPath, sectionHeading } from './render.mjs';

const button = 'button button--secondary';
const primary = 'button button--primary';
const collaborationCopy = 'I’m interested in research collaboration, assistantships and product teams exploring interaction, learning or intelligent systems.';

function listRows(items, className = 'list-rows') {
  return `<dl class="${className}">${items.map(([title, detail]) => `<div><dt>${esc(title)}</dt><dd>${esc(detail)}</dd></div>`).join('')}</dl>`;
}

function pageIntro(title, description, content = '', className = '') {
  return `<header class="shell page-intro ${className}"><h1>${esc(title)}</h1><div><p class="lead">${esc(description)}</p>${content}</div></header>`;
}

function callout(renderer, label, heading, copy, secondary = '') {
  return `<section class="contact-callout"><div class="shell contact-callout__inner">
    <div><p class="label">${esc(label)}</p><h2>${esc(heading)}</h2></div>
    <div><p>${esc(copy)}</p><div class="actions">${renderer.link('contact/', 'Get in touch', primary)}${secondary}</div></div>
  </div></section>`;
}

export function createPages({ site, renderer: r, work, lab, byId, contactForm }) {
  const knee = byId.get('kneeup');
  const selected = work.filter(project => project.featured && project !== knee);
  const homePortrait = 'home-portrait';

  const homeBody = `
<section class="shell home-hero" aria-labelledby="home-title">
  <div class="home-hero__copy">
    <p class="label hero-kicker">Design <span>×</span> Technology <span>×</span> Research</p>
    <h1 id="home-title">Hi, I'm <span class="hero-name">${esc(site.name)}.</span></h1>
    <p class="hero-statement">Designing interactions. <span>Building intelligent systems.</span></p>
    <p class="hero-education">Postgraduate Student at The University of Hong Kong</p>
    <p class="hero-fields">Industrial Design <span>·</span> HCI <span>·</span> Human–AI Interaction</p>
    <p class="home-bio">${esc(site.bio)}</p>
    <div class="actions">${r.link('work/', 'Explore My Work', primary)}${r.link('research/', 'Research & Interests', button)}${r.link('about/', 'About Me', 'text-link hero-about')}</div>
  </div>
  <figure class="hero-portrait image-frame">
    ${r.image(homePortrait, { eager: true, sizes: '(max-width: 53rem) min(90vw, 640px), (max-width: 85rem) 36vw, 490px' })}
    <figcaption>The University of Hong Kong · Hong Kong SAR</figcaption>
  </figure>
</section>
<section class="section shell selected-work" aria-labelledby="work-title" id="selected-work">
  ${sectionHeading('', 'Selected Work', 'work-title', r.link('work/', 'View all work'))}
  ${r.projectCard(knee, { featured: true, imageId: 'knee-exploded' })}
  <div class="project-grid">${selected.map(project => r.projectCard(project, { preview: true })).join('')}</div>
</section>
<section class="research-preview band" aria-labelledby="research-preview">
  <div class="shell research-preview__inner">
    <div><h2 id="research-preview">Research &amp; Interests</h2><p>I’m interested in how feedback shapes what people can understand, create, and control across physical and intelligent systems.</p>${r.link('research/', 'Explore research', button)}</div>
    <dl>${site.interests.map(([title, question]) => `<div><dt>${esc(title)}</dt><dd>${esc(question)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="shell section" aria-labelledby="lab-preview">
  ${sectionHeading('', 'Lab & Experiments', 'lab-preview', r.link('lab/', 'Explore the Lab'))}
  <p class="section-intro">Personal experiments with interactive systems, simulation and emerging technologies.</p>
  <div class="project-grid">${lab.filter(project => project.featured).map(project => r.projectCard(project, { preview: true })).join('')}</div>
</section>
<section class="section shell about-preview" aria-labelledby="about-preview">
  <div><p class="label">About Me</p><h2 id="about-preview">From industrial design to intelligent interaction.</h2></div>
  <div class="prose">
    <p>I began with industrial design and the question of how a product’s form tells someone what to do. At The University of Hong Kong, I’m exploring how that question changes when an interface can sense, adapt, or offer a recommendation.</p>
    <p>I work across digital interfaces, AI systems, and prototypes that connect hardware and software. I’m drawn to collaborations where a research question can become an interaction people can try and respond to.</p>
    ${r.link('about/', 'More About Me', button)}
  </div>
</section>
${callout(r, 'Contact', 'Let’s work together.', collaborationCopy, r.external(site.github, 'GitHub'))}`;

  const workBody = `
${pageIntro('Work', 'Selected projects and professional practice across industrial design, human–AI interaction, product operations and learning technology.')}
<section class="shell directory" aria-label="Project directory">
  <div class="filter-bar" data-filter-group hidden>
    <div class="filters" role="group" aria-label="Filter work by field">
      ${[['all', 'All'], ...site.workFilters].map(([key, label]) => `<button type="button" aria-pressed="${key === 'all'}" data-filter="${esc(key)}">${esc(label)}</button>`).join('')}
    </div>
    <p class="filter-result" role="status" aria-live="polite" data-filter-result></p>
  </div>
  <div class="project-grid" data-work-grid>${work.map(project => r.projectCard(project)).join('')}</div>
</section>`;

  const labBody = `
${pageIntro('Experimental Lab', 'A space for personal experiments, emerging technologies, interactive systems, and ideas in development.')}
<section class="shell directory" aria-label="Lab projects"><div class="project-grid lab-grid">${lab.map(project => r.projectCard(project)).join('')}</div></section>`;

  const researchBody = `
${pageIntro('Research', 'I explore how people understand and shape their experiences with interactive and intelligent systems. The questions here guide my design and prototyping practice.')}
<div class="shell">
  <nav class="jump-nav" aria-label="Research sections">
    <a href="#interests">Interests & questions</a><a href="#publications">Publications</a><a href="#research-projects">Research-oriented projects</a><a href="#ongoing">Ongoing exploration</a>
  </nav>
  <section class="content-section editorial-split" id="interests">
    <div><p class="label">Research directions</p><h2>Interests & questions</h2></div>
    <div class="research-directions">${site.interests.map(([title, question, topics]) => `<article><p class="label">${esc(topics)}</p><h3>${esc(title)}</h3><p>${esc(question)}</p></article>`).join('')}</div>
  </section>
  <section class="content-section editorial-split" id="publications">
    <div><h2 id="publication-title">Publications</h2></div>
    <div>${site.publications.map(paper => `<article class="publication">
      <p class="label">${esc(paper.journal)} · ${paper.year} · ${esc(paper.issue)}</p><h3>${esc(paper.title)}</h3>
      <p>${esc(paper.authors)}</p><p class="publication-contribution">${esc(paper.contribution)}</p><p>${esc(paper.summary)}</p>
      <div class="actions">${r.external(paper.url, 'Read publication', button)}${r.external('https://doi.org/' + paper.doi, 'DOI ' + paper.doi)}</div>
    </article>`).join('')}</div>
  </section>
  <section class="content-section editorial-split" id="research-projects">
    <div><h2>Research-oriented projects</h2></div>
    <div class="research-projects">${site.researchProjects.map(([id, title, detail]) => {
      const project = byId.get(id);
      return `<article><p class="label">${esc(project.title)}</p><h3>${r.link(projectPath(project), title, 'title-link')}</h3><p>${esc(detail)}</p></article>`;
    }).join('')}</div>
  </section>
  <section class="content-section editorial-split" id="ongoing">
    <div><h2 id="research-title">Ongoing exploration</h2></div><div class="prose">
      <h3>Lighting, short breaks and perceived control</h3><p>During a short break, how do different ways of controlling lighting affect relaxation and perceived control? I’m exploring how to study this through interaction design.</p>
      <p>I’m also interested in how interaction design shapes exploration in virtual and cultural spaces.</p>
    </div>
  </section>
</div>
${callout(r, 'Research collaboration', 'Compare questions and methods.', 'I welcome conversations about physical interaction, human–AI interaction and how people learn through prototypes and simulations.')}`;

  const aboutBody = `
<section class="shell about-intro" aria-labelledby="about-title">
  <div><h1 id="about-title">${esc(site.name)}</h1><p class="lead">Postgraduate student at the University of Hong Kong.<br>Background in industrial design.</p><p>I’m interested in how people make sense of products, interfaces and emerging technologies. My practice moves between research, design and building prototypes people can use and discuss.</p>
    <div class="actions"><a class="${button}" href="${r.asset(site.portfolio)}" download>Download portfolio PDF</a>${r.link('contact/', 'Get in touch')}</div>
  </div>
  <figure class="image-frame">${r.image(site.portrait, { eager: true, sizes: '(max-width: 38rem) calc(100vw - 2.5rem), 490px' })}<figcaption>Wan Boyang at the University of Hong Kong</figcaption></figure>
</section>
<div class="shell">
  <section class="content-section editorial-split" aria-labelledby="education-title">
    <div><h2 id="education-title">Education</h2></div>
    <ol class="timeline">${site.education.map(([date, institution, program, detail]) => `<li><p class="label">${esc(date)}</p><h3>${esc(institution)}</h3><p class="program">${esc(program)}</p><p>${esc(detail)}</p></li>`).join('')}</ol>
  </section>
  <section class="content-section editorial-split" aria-labelledby="experience-title">
    <div><h2 id="experience-title">Experience</h2></div><div class="prose">
      <p class="label">Internship · TORRAS</p><h3>${r.link(projectPath(byId.get('torras')), byId.get('torras').title, 'title-link')}</h3>
      <p>Evaluated AI tools, structured information outputs and prototyped a visual reporting workflow for charging-industry updates.</p>
    </div>
  </section>
  <section class="content-section editorial-split" aria-labelledby="research-title">
    <div><h2 id="research-title">Research</h2></div><div class="prose">
      <p>My current interests include physical and digital feedback, human–AI interaction, and learning through simulation.</p>
      <div class="actions about-research-links">${r.link('research/', 'Research interests')}<a class="text-link" id="publication-title" href="${r.local('research/#publications')}">Publication and contribution</a></div>
    </div>
  </section>
  <section class="content-section editorial-split" aria-labelledby="skills-title">
    <div><h2 id="skills-title">Skills</h2></div>${listRows(site.skills)}
  </section>
  <section class="content-section editorial-split" aria-labelledby="achievements-title">
    <div><h2 id="achievements-title">Recognition</h2></div>
    <div class="award-stack">
      <article><p class="label">2026 · Team award</p><h3>AIX Origin Hackathon · Third Place</h3><p>For ${r.link(projectPath(knee), 'KneeUp')}. I contributed the I-shaped motion structure concept and produced the team film.</p></article>
      <article><p class="label">Research recognition</p><h3>Challenge Cup · University-level First Prize</h3><p>For ${r.link('research/#publications', 'research on interpersonal relationships and psychological exhaustion')}. I am an equal-contribution co-author of the related paper.</p></article>
      <article><p class="label">Design patent</p><h3>PolyBand · Design patent holder</h3><p>I am listed as a patentee on a design patent related to ${r.link(projectPath(byId.get('polyband')), 'PolyBand')}. I led the project’s concept direction and team collaboration.</p></article>
    </div>
  </section>
  <section class="content-section editorial-split" aria-labelledby="beyond-title">
    <div><h2 id="beyond-title">Beyond the work</h2></div><div class="prose"><p>I’m an ENTJ who enjoys turning ideas into things people can discuss, try and experience. Outside project work I make time for city walks and art exhibitions.</p></div>
  </section>
</div>`;

  const contactBody = `<section class="shell contact-page" aria-labelledby="contact-title">
    <div><h1 id="contact-title">Let’s talk.</h1><p class="lead">${esc(collaborationCopy)}</p>${r.external(site.github, 'Find me on GitHub')}</div>
    <div class="form-panel"><h2>Send a message</h2>${contactForm}</div>
  </section>`;

  const missingBody = `<section class="shell missing-page"><p class="label">404</p><h1>Page not found.</h1><p class="lead">The address may have changed. You can return home or browse the current projects.</p><div class="actions">${r.link('', 'Return home', primary)}${r.link('work/', 'Browse work', button)}</div></section>`;

  return [
    { route: '', title: `${site.name} — Industrial Design, HCI & Human–AI Interaction`, description: site.description, body: homeBody, imageId: homePortrait, pageClass: 'home-page' },
    { route: 'work/', title: `Work — ${site.name}`, description: 'Portfolio projects in product design, HCI, AI systems, learning technology and professional practice.', body: workBody },
    { route: 'research/', title: `Research — ${site.name}`, description: 'Research interests, publication and ongoing work in HCI, human–AI interaction, intelligent products and learning.', body: researchBody },
    { route: 'lab/', title: `Experimental Lab — ${site.name}`, description: 'A collection of personal experiments in simulation, interaction and privacy-first intelligent systems.', body: labBody },
    { route: 'about/', title: `About — ${site.name}`, description: 'Education, industry experience and design practice of Wan Boyang, postgraduate student at the University of Hong Kong.', body: aboutBody, imageId: site.portrait, legacyPath: 'about.html' },
    { route: 'contact/', title: `Contact — ${site.name}`, description: 'Contact Wan Boyang about design and research collaboration, new opportunities or a portfolio project.', body: contactBody, legacyPath: 'contact.html' },
    { route: '404.html', title: `Page not found — ${site.name}`, description: 'This portfolio address could not be found.', body: missingBody, noIndex: true },
  ];
}

function figures(r, ids) {
  return ids?.length ? `<div class="case-figures${ids.length === 1 ? ' case-figures--single' : ''}">
    ${ids.map(id => r.figure(id, { wide: ids.length === 1 })).join('')}</div>` : '';
}

function projectResource(r, project, entry) {
  if (entry.livePath) return r.external(new URL(entry.livePath, project.liveUrl), entry.label);
  if (entry.repoPath) return r.external(new URL(entry.repoPath, project.githubUrl + '/'), entry.label);
  if (entry.url) return r.external(entry.url, entry.label);
  return `<a class="text-link" href="${r.asset(entry.asset)}">${esc(entry.label)}</a>`;
}

function video(r, key) {
  if (key !== 'knee') throw new Error(`Unrecognised case-study video: ${key}`);
  return `<figure class="video-figure">
    <video controls playsinline preload="none" poster="${r.asset('assets/kneeup-video-poster.jpg')}" width="1280" height="720" aria-label="KneeUp project film by Wan Boyang" src="${r.asset('assets/kneeup-promo.mp4')}">
      <a href="${r.asset('assets/kneeup-promo.mp4')}">Download the KneeUp project film</a>
    </video>
    <figcaption>Concept and prototype footage · 55 seconds · Film by Wan Boyang</figcaption>
  </figure>`;
}

export function createCase({ site, renderer: r, project, collection, byId }) {
  const route = projectPath(project);
  const [parent, parentLabel] = project.collection === 'lab' ? ['lab/', 'Lab'] : ['work/', 'Work'];
  const index = collection.indexOf(project);
  const previous = collection[index - 1];
  const next = collection[index + 1];
  const sectionList = [...project.sections, {
    id: 'contribution', heading: 'My contributions', flow: project.contributions, isContribution: true,
  }];
  const showGallery = project.gallery?.length > 0;
  const hasActions = Boolean(project.liveUrl || project.githubUrl);
  const accentCase = project.slug === 'digital-self' ? ' case--digital' : '';
  const body = `<article class="case-page${accentCase}">
  <header class="shell case-hero">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol>
      <li>${r.link('', 'Home')}</li><li>${r.link(parent, parentLabel)}</li><li><span aria-current="page">${esc(project.title)}</span></li>
    </ol></nav>
    <div class="case-hero__intro">
      <div><div class="project-card__meta"><p class="label">${esc(project.category)}${project.year ? ` · ${project.year}` : ''}</p>${r.status(project)}</div><h1>${esc(project.title)}</h1><p class="lead">${esc(project.subtitle)}</p></div>
      <div class="case-hero__aside"><p>${esc(project.summary)}</p><p class="case-role">${esc(project.role)}</p><div class="actions">
        ${hasActions ? r.projectActions(project) : project.slug === 'digital-self' ? '<a class="button button--secondary" href="#architecture">Explore the architecture</a>' : ''}
      </div></div>
    </div>
    <figure class="case-hero__image">${r.cover(project, { eager: true, sizes: '(max-width: 84rem) 94vw, 1200px' })}
      ${r.coverCaption(project) ? `<figcaption>${esc(r.coverCaption(project))}</figcaption>` : ''}
    </figure>
    <div class="case-meta">${project.collection === 'work' ? `<span>${esc(project.status)}</span>` : ''}${r.tags(project.tags)}</div>
  </header>
  <div class="shell case-layout">
    <aside class="case-toc">
      <nav aria-label="On this page"><p class="label">On this page</p><ul>
        ${sectionList.map(section => `<li><a href="#${esc(section.id)}">${esc(section.heading)}</a></li>`).join('')}
        ${showGallery ? '<li><a href="#gallery">Gallery</a></li>' : ''}
      </ul></nav>
    </aside>
    <div class="case-sections">
      ${sectionList.map(section => `<section class="case-section prose" id="${esc(section.id)}">
        <h2>${esc(section.heading)}</h2>
        ${paragraphs(section.paragraphs)}
        ${section.flow ? listRows(section.flow, section.isContribution ? 'list-rows contribution-rows' : 'list-rows process-rows') : ''}
        ${section.notice ? `<p class="case-note">${esc(section.notice)}</p>` : ''}
        ${figures(r, section.images)}
        ${section.video ? video(r, section.video) : ''}
        ${section.links?.length ? `<ul class="case-resources">${section.links.map(entry => `<li>${projectResource(r, project, entry)}</li>`).join('')}</ul>` : ''}
      </section>`).join('')}
      ${showGallery ? `<section class="case-section" id="gallery"><h2>Gallery</h2>${figures(r, project.gallery)}</section>` : ''}
      ${hasActions ? `<section class="case-section case-end"><h2>Explore the project</h2><div class="actions">${r.projectActions(project, 'end')}</div></section>` : ''}
    </div>
  </div>
  <section class="shell section related" aria-labelledby="related-title">
    ${sectionHeading('', 'Related projects', 'related-title', r.link(parent, `Back to ${parentLabel}`))}
    <div class="related-grid">${project.relatedProjects.map(id => {
      const related = byId.get(id);
      return `<article><p class="label">${esc(related.category)}</p><h3>${r.link(projectPath(related), related.title, 'title-link')}</h3><p>${esc(related.summary)}</p></article>`;
    }).join('')}</div>
  </section>
  <nav class="shell project-pager" aria-label="Project navigation">
    ${previous ? `<a rel="prev" href="${r.local(projectPath(previous))}"><span>Previous project</span><strong>${esc(previous.title)}</strong></a>` : r.link(parent, `Back to ${parentLabel}`)}
    ${next ? `<a rel="next" href="${r.local(projectPath(next))}"><span>Next project</span><strong>${esc(next.title)}</strong></a>` : r.link(parent, `All ${parentLabel} projects`)}
  </nav>
</article>`;
  return { route, title: `${project.title} — ${site.name}`, description: project.summary, body, active: parent, imageId: project.coverImage, inSection: true, legacyPath: project.legacyPath };
}
