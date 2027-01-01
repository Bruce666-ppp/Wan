import { esc, paragraphs, projectPath, sectionHeading } from './render.mjs';

const button = 'button button--secondary';
const primary = 'button button--primary';
const collaborationCopy = 'I’m looking for product roles in AI applications, technical product management and intelligent hardware. I welcome conversations about product development and research.';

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

export function createPages({ site, renderer: r, work, directories, byId, contactForm }) {
  const knee = byId.get('kneeup');
  const selected = work.filter(project => project.featured);
  const labs = [
    ['skills', 'Skill Lab', 'Reusable agent skills and workflows for engineering tasks.', 'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18'],
    ['videos', 'Video Lab', 'Short films that explain technology through everyday scenes.', 'M5 3v18l15-9Z'],
  ];
  const homePortrait = 'home-portrait';
  const downloadCv = site.cv ? `<a class="${button}" href="${r.asset(site.cv)}" download>Download CV</a>` : '';
  const linkToProject = (id, compact = false) => {
    const project = byId.get(id);
    return r.link(projectPath(project), compact ? project.shortTitle ?? project.title : project.title);
  };

  const homeBody = `
<section class="shell home-hero" aria-labelledby="home-title">
  <div class="home-hero__copy">
    <p class="label hero-kicker">${esc(site.tagline)}</p>
    <h1 id="home-title">Wan Boyang<span>AI product development</span></h1>
    <p class="home-bio">I studied industrial design and now study engineering at the University of Hong Kong. ${esc(site.bio)}</p>
    <div class="actions">${r.link('work/', 'Explore My Work', primary)}${r.link('research/', 'Research & Interests', button)}${r.link('about/', 'About Me', 'text-link hero-about')}${downloadCv}</div>
  </div>
  <figure class="hero-portrait image-frame">
    ${r.image(homePortrait, { eager: true, sizes: '(max-width: 53rem) min(90vw, 640px), (max-width: 85rem) 36vw, 490px' })}
    <figcaption>The University of Hong Kong · Hong Kong SAR</figcaption>
  </figure>
</section>
<section class="shell capabilities" aria-label="Capabilities and project evidence">
  <dl>${site.capabilities.map(([title, detail, ids]) => `<div>
    <dt>${esc(title)}</dt><dd>${esc(detail)}<ul aria-label="Related projects">${ids.map(id => `<li>${linkToProject(id,true)}</li>`).join('')}</ul></dd>
  </div>`).join('')}</dl>
</section>
<section class="section shell selected-work" aria-labelledby="work-title" id="selected-work">
  ${sectionHeading('', 'Selected Projects', 'work-title', r.link('work/', 'View all work'))}
  <div class="project-grid">${selected.map(project => r.projectCard(project, project === knee ? { imageId: 'knee-exploded' } : {})).join('')}</div>
</section>
<section class="research-preview band" aria-labelledby="research-preview" id="research-interests">
  <div class="shell research-preview__inner">
    <div><h2 id="research-preview">Research &amp; Interests</h2><p>I ask how people interpret feedback, make decisions and stay in control.</p>${r.link('research/', 'Explore research', button)}</div>
    <dl>${site.researchDirections.map(({ title, question }) => `<div><dt>${esc(title)}</dt><dd>${esc(question)}</dd></div>`).join('')}</dl>
  </div>
</section>
<section class="shell section" aria-labelledby="lab-preview">
  ${sectionHeading('', 'Exploring Next', 'lab-preview', r.link('lab/', 'Explore the Lab'))}
  <p class="section-intro">I’m curious about how people work with AI agents on personal devices, and how physical controls can make those interactions easier to understand.</p>
  <ul class="tags interests">${['Human–AI Interaction', 'AI Agents & Personal Computing', 'Intelligent Hardware & Physical Interaction', 'Creative Technology'].map(topic => `<li>${topic}</li>`).join('')}</ul>
</section>
<section class="section shell about-preview" aria-labelledby="about-preview">
  <div><p class="label">About Me</p><h2 id="about-preview">From industrial design to intelligent interaction.</h2></div>
  <div class="prose">
    <p>I studied industrial design at Southern University of Science and Technology, where I learned to connect product form with the way people use it. My engineering studies at HKU extend that practice to systems that sense, respond and offer recommendations.</p>
    <p>I use working prototypes to investigate what people can understand and control, whether the feedback comes from a moving mechanism or an intelligent interface.</p>
    ${r.link('about/', 'More About Me', button)}
  </div>
</section>
${callout(r, 'Contact', 'Let’s work together.', collaborationCopy, r.external(site.github, 'GitHub'))}`;

  const workBody = `
${pageIntro('Work', 'Explore AI workflows, desktop and web applications, physical prototypes and engineering research. Choose a field to narrow the list.', '<nav class="actions" aria-label="Work sections"><a class="text-link" href="#featured-work">Featured Work ↓</a><a class="text-link" href="#selected-work">Selected Work ↓</a></nav>')}
<section class="shell directory" aria-label="Project directory">
  <div class="filter-bar" data-filter-group hidden>
    <div class="filters" role="group" aria-label="Filter work by field">
      ${[['all', 'All'], ...site.workFilters].map(([key, label]) => `<button type="button" aria-pressed="${key === 'all'}" data-filter="${esc(key)}">${esc(label)}</button>`).join('')}
    </div>
    <p class="filter-result" role="status" aria-live="polite" data-filter-result></p>
  </div>
  <div data-work-grid>
    ${[['featured', 'Featured Work'], ['selected', 'Selected Work']].map(([key, title]) => `
      <section id="${key}-work" class="work-tier" aria-labelledby="${key}-heading">
        ${sectionHeading('', title, key + '-heading')}
        <div class="project-grid ${key}-grid">${directories[key].map(project => r.projectCard(project)).join('')}</div>
      </section>`).join('')}
  </div>
</section>`;

  const labIntro = 'A personal space for exploring AI skills, building reusable tools and creating technology-driven media.';
  const labBody = `
${pageIntro('Personal Lab', 'Tools, Skills & Creative Media', `<p>${labIntro}</p>`)}
<nav class="shell directory project-grid" aria-label="Personal Lab collections">
  ${labs.map(([key, title, description, path]) => `
    <a class="lab-entry" id="${key}-lab" href="${r.local('lab/' + key + '/')}">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>
      <h2>${title} <span aria-hidden="true">→</span></h2><p>${description}</p>
    </a>`).join('')}
</nav>`;

  const researchBody = `
${pageIntro('Research', 'I explore how people understand and shape their experiences with interactive and intelligent systems. The questions here guide my design and prototyping practice.')}
<div class="shell">
  <nav class="jump-nav" aria-label="Research sections">
    <a href="#interests">Research directions</a><a href="#publications">Publication &amp; patent</a><a href="#ongoing">Ongoing exploration</a>
  </nav>
  <section class="content-section editorial-split" id="interests">
    <div><h2>Research directions</h2></div>
    <div class="research-directions" id="research-projects">${site.researchDirections.map(({ title, question, projects }) => `<article>
      <h3>${esc(title)}</h3><p>${esc(question)}</p>
      <ul class="research-evidence" aria-label="Related project evidence">${projects.map(([id, detail]) => `<li>${linkToProject(id)}<p>${esc(detail)}</p></li>`).join('')}</ul>
    </article>`).join('')}</div>
  </section>
  <section class="content-section editorial-split" id="publications">
    <div><h2 id="publication-title">Publication &amp; patent</h2></div>
    <div>${site.publications.map(paper => `<article class="publication">
      <p class="label">${esc(paper.journal)} · ${paper.year} · ${esc(paper.issue)}</p><h3>${esc(paper.title)}</h3>
      <p>${esc(paper.authors)}</p><p class="publication-contribution">${esc(paper.contribution)}</p><p>${esc(paper.summary)}</p>
      ${r.metrics(paper.metrics)}
      <div class="actions">${r.external(paper.url, 'Read publication', button)}${paper.methodsUrl ? r.external(paper.methodsUrl, 'Sample methods (PDF)') : ''}${r.external('https://doi.org/' + paper.doi, 'DOI ' + paper.doi)}</div>
    </article>`).join('')}
    <article class="publication">
      <p class="label">Chinese design patent · Granted ${site.patent.year}</p>
      <h3>${esc(site.patent.title)}</h3>
      <p>${esc(site.patent.number)}</p>
      <div class="actions">${r.link(projectPath(byId.get('polyband')), 'Explore PolyBand')}</div>
    </article></div>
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
  <div><h1 id="about-title">${esc(site.name)}</h1><p class="lead">Multidisciplinary product developer studying engineering at The University of Hong Kong.</p>
    <p>At SUSTech, I learned to study how people use everyday objects and translate those observations into product form and interaction. At HKU, I’m bringing electronics, software and AI into that practice.</p>
    <p>My interest in AI product management starts with how people work. I interview users, write product requirements and build prototypes to test specific decisions, such as when to automate a task and when to ask someone to review the result.</p>
    <div class="actions">${downloadCv}${r.link('contact/', 'Get in touch')}</div>
  </div>
  <figure class="image-frame">${r.image(site.portrait, { eager: true, sizes: '(max-width: 38rem) calc(100vw - 2.5rem), 490px' })}<figcaption>Wan Boyang at the University of Hong Kong</figcaption></figure>
</section>
<div class="shell">
  <section class="content-section editorial-split" aria-labelledby="education-title">
    <div><h2 id="education-title">Education</h2></div>
    <ol class="timeline">${site.education.map(([date, institution, program, detail]) => `<li><h3>${esc(institution)}</h3><p class="program">${esc(program)}</p><p class="education-degree">${esc(date)}</p><p class="education-focus"><strong>Focus:</strong> ${esc(detail)}</p></li>`).join('')}</ol>
  </section>
  <section class="content-section editorial-split" aria-labelledby="experience-title">
    <div><h2 id="experience-title">Experience</h2></div><div class="prose">
      <h3>TORRAS · AI Product Intern</h3>
      <p>I wrote the requirements for a briefing workflow using Feishu AI Agents, WorkBuddy and Lovart. The project reported approximately 60% less manual processing time. The team still sent the final briefs. I led three rounds of user feedback and iteration, helped launch three intelligence channels and supported their internal rollout.</p>
      ${r.link(projectPath(byId.get('torras')), 'Explore the TORRAS workflow')}
      <h3>UBTECH Robotics · Interaction Design Intern</h3>
      <p>I developed a framework for defining AI personas through personality, behaviour and emotion. I built five agent prototypes in Coze and refined prompts and interactions over 32 rounds of dialogue testing. I also helped integrate and debug the agents on physical robots.</p>
    </div>
  </section>
  <section class="content-section editorial-split" aria-labelledby="research-title">
    <div><h2 id="research-title">Research</h2></div><div class="prose">
      <p>My current interests include physical and digital feedback, human–AI interaction, and learning through simulation.</p>
      <div class="actions about-research-links">${r.link('research/', 'Research interests')}<a class="text-link" id="publication-title" href="${r.local('research/#publications')}">Publication and patent</a></div>
    </div>
  </section>
  <section class="content-section editorial-split" aria-labelledby="skills-title">
    <div><h2 id="skills-title">Skills</h2></div>${listRows(site.skills)}
  </section>
  <section class="content-section editorial-split" aria-labelledby="achievements-title">
    <div><h2 id="achievements-title">Recognition</h2></div>
    <div class="award-stack">
      <article><p class="label">2026 · Early-stage team award</p><h3>AIx Origin Hackathon · Third Prize</h3><p>The ${r.link(projectPath(knee), 'KneeUp')} team earned this award for its initial concept. I developed the I-shaped motion structure and produced the team film.</p></article>
      <article><p class="label">Research recognition</p><h3>Challenge Cup · University-level First Prize</h3><p>For ${r.link('research/#publications', 'research on interpersonal relationships and psychological exhaustion')}. I am an equal-contribution co-author of the related paper.</p></article>
      <article><p class="label">Design patent</p><h3>PolyBand · Design patent holder</h3><p>I am listed as a patentee on a design patent related to ${r.link(projectPath(byId.get('polyband')), 'PolyBand')}. I led the project’s concept direction and team collaboration.</p></article>
    </div>
  </section>
  <section class="content-section editorial-split" aria-labelledby="beyond-title">
    <div><h2 id="beyond-title">Beyond the work</h2></div><div class="prose"><p>I’m an ENTJ who enjoys turning ideas into things people can discuss, try and experience. Outside project work I make time for city walks and art exhibitions.</p></div>
  </section>
</div>`;

  const contactBody = `<section class="shell contact-page" aria-labelledby="contact-title">
    <div><h1 id="contact-title">Let’s talk.</h1><p class="lead">${esc(collaborationCopy)}</p><div class="actions">${r.external(site.github, 'Find me on GitHub')}${r.external(site.linkedin, 'LinkedIn')}</div></div>
    <div class="form-panel"><h2>Send a message</h2>${contactForm}</div>
  </section>`;

  const missingBody = `<section class="shell missing-page"><p class="label">404</p><h1>Page not found.</h1><p class="lead">The address may have changed. You can return home or browse the current projects.</p><div class="actions">${r.link('', 'Return home', primary)}${r.link('work/', 'Browse work', button)}</div></section>`;

  return [
    { route: '', title: `${site.name} — AI Product Management, Software & Hardware`, description: site.description, body: homeBody, imageId: homePortrait, pageClass: 'home-page' },
    { route: 'work/', title: `Work — ${site.name}`, description: 'AI and automation, product design, software, engineering research and creative computing projects by Wan Boyang.', body: workBody },
    { route: 'research/', title: `Research — ${site.name}`, description: 'Wan Boyang’s research interests in physical computing, human–AI interaction and learning through simulation, with project evidence and publication details.', body: researchBody },
    { route: 'lab/', title: `Personal Lab — Tools, Skills & Creative Media — ${site.name}`, description: labIntro, body: labBody },
    ...labs.map(([key, title, description]) => ({
      route: `lab/${key}/`, title: `${title} — ${site.name}`, description, active: 'lab/', inSection: true,
      body: `${pageIntro(title, description, r.link('lab/', '← Personal Lab'))}
        <section class="shell directory" aria-label="${title} entries">
          ${directories[key].map(project => r.projectCard(project, { featured: true })).join('')}
        </section>`,
    })),
    { route: 'about/', title: `About — ${site.name}`, description: 'Wan Boyang’s path from industrial design at SUSTech to engineering at HKU and human-centred hardware and software prototypes.', body: aboutBody, imageId: site.portrait, legacyPath: 'about.html' },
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
  const film = r.asset('assets/kneeup-promo.mp4');
  return `<figure class="video-figure">
    <video controls playsinline preload="none" poster="${r.asset('assets/kneeup-video-poster.jpg')}" width="1280" height="720" aria-label="KneeUp project film by Wan Boyang" src="${film}"></video>
    <figcaption><span>55 seconds · Film by Wan Boyang</span><a class="text-link" href="${film}">Open video file</a></figcaption>
  </figure>`;
}

function renderContributions(project) {
  const className = 'list-rows contribution-rows';
  return `<section class="case-section prose" id="contribution">
    <h2>${esc(project.credit ?? "My contributions")}</h2>
    ${project.individualContributions ? `<h3>Work I completed individually</h3>${listRows(project.individualContributions, className)}<h3>Collaborative contributions</h3>` : ''}
    ${listRows(project.contributions, className)}
    ${project.teamDeliverables ? `<p class="case-note"><strong>Team deliverables</strong> ${esc(project.teamDeliverables)}</p>` : ''}
  </section>`;
}

export function createCase({ site, renderer: r, project, collection, byId }) {
  const route = projectPath(project);
  const skill = site.directories.skills.includes(project.id);
  const film = site.directories.videos.includes(project.id);
  const [parent, parentLabel] = skill ? ['lab/skills/', 'Skill Lab'] : film ? ['lab/videos/', 'Video Lab'] : project.collection === 'lab' ? ['lab/', 'Lab'] : ['work/', 'Work'];
  const index = collection.indexOf(project);
  const previous = collection[index - 1];
  const next = collection[index + 1];
  const openingFilm = project.sections.find(section => section.video);
  const sectionList = project.sections.filter(section => section !== openingFilm);
  const showGallery = project.gallery?.length > 0;
  const hasActions = Boolean(project.liveUrl || project.githubUrl);
  const accentCase = project.slug === 'digital-self' ? ' case--digital' : '';
  const caseActions = `<div class="actions case-hero__actions">
    ${hasActions ? r.projectActions(project) : project.slug === 'digital-self' ? '<a class="button button--secondary" href="#architecture">Explore the architecture</a>' : ''}
    <a class="text-link" href="#contribution">${esc(project.credit ?? "My contributions")}</a>
  </div>`;
  const openingMedia = openingFilm ? `<section class="case-hero__film" id="${esc(openingFilm.id)}" aria-labelledby="film-title">
    <h2 id="film-title">${esc(openingFilm.heading)}</h2>
    ${video(r, openingFilm.video)}
    ${paragraphs(openingFilm.paragraphs)}
    ${openingFilm.description ? `<details class="film-description"><summary>Film description</summary>${paragraphs(openingFilm.description)}</details>` : ''}
  </section>` : `<figure class="case-hero__image">
    ${r.cover(project, { eager: true, sizes: '(max-width: 53rem) 90vw, (max-width: 82rem) 47vw, 610px' })}
    ${r.coverCaption(project) ? `<figcaption>${esc(r.coverCaption(project))}</figcaption>` : ''}
  </figure>`;
  const projectGlance = project.glance ? `<section class="shell case-glance" id="at-a-glance" aria-labelledby="glance-title">
    <h2 id="glance-title">Project at a glance</h2>
    ${listRows([['Project type', project.projectType], ['My role', project.role], ...project.glance, ['Prototype status', project.prototypeScope]], 'list-rows glance-rows')}
  </section>` : '';
  const body = `<article class="case-page${accentCase}" data-case="${esc(project.slug)}">
  <header class="shell case-hero">
    <nav class="breadcrumb" aria-label="Breadcrumb"><ol>
      <li>${r.link('', 'Home')}</li><li>${r.link(parent, parentLabel)}</li><li><span aria-current="page">${esc(project.title)}</span></li>
    </ol></nav>
    <div class="case-hero__intro${openingFilm ? ' case-hero__intro--film' : ''}">
      <div class="case-hero__copy">
        <div class="project-card__meta"><p class="label">${esc(project.category)} · ${esc(project.projectType)}</p>${r.status(project)}</div>
        <h1>${esc(project.title)}</h1><p class="lead">${esc(project.subtitle)}</p>
        <div class="case-hero__aside">
          <p>${esc(project.summary)}</p>
          ${r.metrics(project.metrics)}
          <p class="case-role"><strong>${esc(project.credit ?? "My role")}</strong> ${esc(project.role)}</p>
        </div>
        ${openingFilm ? '' : caseActions}
      </div>
      ${openingMedia}
      ${openingFilm ? caseActions : ''}
    </div>
    <div class="case-meta">${project.status && project.collection === 'work' ? `<span>${esc(project.status)}</span>` : ''}${r.tags(project.tags)}</div>
  </header>
  <dl class="shell verdict">${[["Design decision",project.decision],["Evidence",project.evidence],["Next test",project.next]].map(([label,text])=>`<div><dt>${label}</dt><dd>${esc(text)}</dd></div>`).join("")}</dl>
  ${projectGlance}
  <div class="shell case-layout">
    <aside class="case-toc" id="contents">
      <nav aria-label="On this page"><p class="label">On this page</p><ul>
        ${openingFilm ? `<li><a href="#${esc(openingFilm.id)}">${esc(openingFilm.heading)}</a></li>` : ''}
        ${project.glance ? '<li><a href="#at-a-glance">Project at a glance</a></li>' : ''}
        <li><a href="#contribution">${esc(project.credit ?? "My contributions")}</a></li>
        ${sectionList.map(section => `<li><a href="#${esc(section.id)}">${esc(section.heading)}</a></li>`).join('')}
        ${showGallery ? '<li><a href="#gallery">Gallery</a></li>' : ''}
      </ul></nav>
    </aside>
    <div class="case-sections">
      ${renderContributions(project)}
      ${sectionList.map(section => `<section class="case-section prose" id="${esc(section.id)}">
        <h2>${esc(section.heading)}</h2>
        ${paragraphs(section.paragraphs)}
        ${section.flow ? listRows(section.flow, 'list-rows process-rows') : ''}
        ${section.notice ? `<p class="case-note">${esc(section.notice)}</p>` : ''}
        ${figures(r, section.images)}
        ${section.video ? video(r, section.video) : ''}
        ${section.links?.length ? `<ul class="case-resources">${section.links.map(entry => `<li>${projectResource(r, project, entry)}</li>`).join('')}</ul>` : ''}
      </section>`).join('')}
      ${showGallery ? `<section class="case-section" id="gallery"><h2>Gallery</h2>${figures(r, project.gallery)}</section>` : ''}
      <a class="text-link" href="#contents">Back to contents ↑</a>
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
  ${collection.length > 1 ? `<nav class="shell project-pager" aria-label="Project navigation">
    ${previous ? `<a rel="prev" href="${r.local(projectPath(previous))}"><span>Previous project</span><strong>${esc(previous.title)}</strong></a>` : r.link(parent, `Back to ${parentLabel}`)}
    ${next ? `<a rel="next" href="${r.local(projectPath(next))}"><span>Next project</span><strong>${esc(next.title)}</strong></a>` : r.link(parent, `All ${parentLabel} projects`)}
  </nav>` : ''}
</article>`;
  return { route, title: `${project.title} — ${site.name}`, description: project.summary, body, active: skill || film ? 'lab/' : parent, imageId: project.coverImage, inSection: true, legacyPath: project.legacyPath };
}
