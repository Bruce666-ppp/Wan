import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';

const base = '/Wan/';
const { cv } = JSON.parse(await readFile(new URL('../content.json', import.meta.url), 'utf8'));
const destinations = {
  personalab: ['PersonaLab', 'https://bruce666-ppp.github.io/PersonaLab/', 'https://github.com/Bruce666-ppp/PersonaLab'],
  'competition-explorer': ['Competition-Explorer', 'https://bruce666-ppp.github.io/Competition-Explorer/', 'https://github.com/Bruce666-ppp/Competition-Explorer'],
  'network-101': ['Network 101','https://bruce666-ppp.github.io/network-101-animation/','https://github.com/Bruce666-ppp/network-101-animation'],
  qingtodo: ['QingToDo', 'https://bruce666-ppp.github.io/QingToDo/?lang=en', 'https://github.com/Bruce666-ppp/QingToDo'],
  quadrotor: ['Quadrotor Trajectory Planning & Control Simulation', 'https://bruce666-ppp.github.io/Quadrotor-Motion-Planning/', 'https://github.com/Bruce666-ppp/Quadrotor-Motion-Planning'],
  'uav-motion-planning-skill': ['UAV Motion Planning and Simulation Skill', 'https://github.com/Bruce666-ppp/uav-motion-planning-skill/blob/main/SKILL.md', 'https://github.com/Bruce666-ppp/uav-motion-planning-skill'],
  warpgo: ['WarpGo', 'https://bruce666-ppp.github.io/WarpGo/', 'https://github.com/Bruce666-ppp/WarpGo'],
  'sign-madness': ['Sign Madness', 'https://bruce666-ppp.github.io/sign-madness/', 'https://github.com/Bruce666-ppp/sign-madness'],
  kneeup: ['KneeUp', 'https://bruce666-ppp.github.io/KneeUp/', 'https://github.com/Bruce666-ppp/KneeUp'],
  calmpa: ['Calmpa', 'https://bruce666-ppp.github.io/Calmpa/', 'https://github.com/Bruce666-ppp/Calmpa'],
  'cargo-commander': ['Cargo Commander', 'https://bruce666-ppp.github.io/Cargo-Commander/', 'https://github.com/Bruce666-ppp/Cargo-Commander'],
  pico: ['Pico', 'https://bruce666-ppp.github.io/PICO-Pet-AI/', 'https://github.com/Bruce666-ppp/PICO-Pet-AI'],
  torras: ['TORRAS Industry Intelligence Automation'],
  polyband: ['PolyBand'],
  metrolab: ['MetroLab', 'https://bruce666-ppp.github.io/MetroLab/', 'https://github.com/Bruce666-ppp/MetroLab'],
  'digital-self': ['Digital Self'],
};
const navItems = [['Home', ''], ['Work', 'work/'], ['Research', 'research/'], ['Lab', 'lab/'], ['About', 'about/'], ['Contact', 'contact/']];
const projectRoutes = Object.keys(destinations).map(slug => `${['metrolab', 'digital-self'].includes(slug) ? 'lab' : 'work'}/${slug}/`);
const listedRoutes = projectRoutes.filter(route => !['lab/digital-self/', 'lab/metrolab/', 'work/warpgo/', 'work/polyband/'].includes(route));
const directory = slug => ({ 'network-101': 'lab/videos/', 'uav-motion-planning-skill': 'lab/skills/' }[slug] ?? 'work/');
const pageRoutes = ['lab/skills/', 'lab/videos/', ...navItems.map(([, route]) => route), ...projectRoutes];
const menu = page => page.locator('.mobile-menu');
const browserErrors = page => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  return errors;
};

test('all main navigation routes and active states', async ({ page }) => {
  await page.goto(base);
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  for (const [label, route] of navItems) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(page).toHaveURL(base + route);
    await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'page');
  }
  await page.goBack();
  await expect(page).toHaveURL(base + 'about/');
  await expect(nav.getByRole('link', { name: 'About', exact: true })).toHaveAttribute('aria-current', 'page');
});

test('homepage identity, portrait and actions fit above the desktop fold', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  const hero = page.getByRole('region', { name: 'Wan Boyang AI product development' });
  await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(hero.getByText('Design × Engineering × AI')).toBeInViewport({ ratio: 1 });
  await expect(hero.getByText(/I studied industrial design and now/)).toBeInViewport({ ratio: 1 });
  const portrait = hero.getByRole('img', { name: 'Wan Boyang in front of the University of Hong Kong sign on campus' });
  await expect(portrait).toBeInViewport({ ratio: 1 });
  await expect(portrait).toHaveAttribute('srcset', /home-portrait-600\.webp.*home-portrait-1080\.webp/);
  await expect(page.locator('.about-preview img')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2, name: 'From industrial design to intelligent interaction.' })).toBeVisible();
  await expect(page.locator('.research-preview dt')).toHaveCount(3);
  const capabilities = page.getByRole('region', { name: 'Capabilities and project evidence' });
  await expect(capabilities.locator('dt')).toHaveText(['AI product management','Technical product management','Intelligent hardware','Product development']);
  await expect(capabilities.getByRole('link', { name: 'Cargo Commander' })).toHaveAttribute('href', base + 'work/cargo-commander/');
  for (const [name, route] of [['Explore My Work', 'work/'], ['Research & Interests', 'research/'], ['About Me', 'about/']]) {
    const action = hero.getByRole('link', { name, exact: true });
    await expect(action).toBeInViewport({ ratio: 1 });
    await action.click();
    await expect(page).toHaveURL(base + route);
    await page.goBack();
    await expect(page).toHaveURL(base);
  }
  for (const [name, route] of [['View all work', 'work/'], ['Explore research', 'research/'], ['Explore the Lab', 'lab/'], ['More About Me', 'about/'], ['Get in touch', 'contact/']]) {
    await page.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(base + route);
    await page.goBack();
  }
});

test('featured links, all case cards, external URLs and deep refresh', async ({ page }) => {
  await page.goto(base);
  const featuredKnee = page.locator('#selected-work [data-project="kneeup"]');
  await expect(featuredKnee.locator('img')).toHaveAttribute('src', /knee-exploded/);
  await expect(page.locator('#selected-work h3')).toHaveText([destinations.torras[0],'Pico', 'KneeUp', 'QingToDo']);
  await expect(featuredKnee.getByText(/Team project/)).toBeVisible();
  await expect(featuredKnee.getByRole('link', { name: 'Open live showcase' })).toHaveAttribute('href', destinations.kneeup[1]);
  await page.goto(base + 'work/');
  for (const slug of ['calmpa', 'cargo-commander']) await expect(page.locator(`[data-project="${slug}"]`).getByText(/Individual project/)).toBeVisible();
  for (const route of listedRoutes) {
    const [section, slug] = route.split('/');
    await page.goto(base + directory(slug));
    const [, official, repository] = destinations[slug];
    const card = page.locator(`[data-project="${slug}"]`);
    await expect(card.locator('.project-card__contribution')).not.toBeEmpty();
    await expect(card.getByRole('link', { name: 'Read the case study', exact: true })).toHaveAttribute('href', `${base}${section}/${slug}/`);
    if (official) {
      await expect(card.locator('.card-actions a').nth(directory(slug) === 'work/' ? 1 : 0)).toHaveAttribute('href', official);
      await expect(card.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', repository);
    } else {
      await expect(card.locator('.card-actions a')).toHaveCount(1);
    }
  }
  const mainNav = page.getByRole('navigation', { name: 'Main navigation' });

  for (const route of listedRoutes) {
    const [section, slug] = route.split('/');
    const [title, official, repository] = destinations[slug];
    await page.goto(base + directory(slug));
    const card = page.locator(`[data-project="${slug}"]`);
    await card.getByRole('link', { name: `${slug === 'uav-motion-planning-skill' ? 'SKILL.md · Agent workflow · ' : ''}Read the ${title} case study`, exact: true }).click();
    await expect(page).toHaveURL(base + route);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(mainNav.getByRole('link', { name: directory(slug) === 'work/' ? 'Work' : 'Lab', exact: true })).toHaveAttribute('aria-current', 'location');
    if (official) {
      await expect(page.locator('.case-hero__actions a').first()).toHaveAttribute('href', official);
      await expect(page.locator('.case-hero__actions').getByRole('link', { name: 'View source on GitHub' })).toHaveAttribute('href', repository);
    }
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(page.locator('.case-sections > section').first()).toHaveAttribute('id', 'contribution');
    await expect(page.locator('.verdict dt')).toHaveText(['Design decision','Evidence','Next test']);
    const contribution = page.locator('#contribution');
    await expect(contribution.getByRole('heading', { level: 2, name: slug === 'network-101' ? 'Project scope' : 'My contributions' })).toBeVisible();
    await expect(contribution.locator('dl > div').first()).not.toBeEmpty();
    await expect(page.getByRole('heading', { name: 'Related projects' })).toBeVisible();
    expect((await page.reload()).status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
  }

  await page.goto(base + 'lab/digital-self/');
  await expect(page.getByText('In Development', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Explore the architecture' })).toHaveAttribute('href', '#architecture');
  await page.goto(base + 'work/kneeup/');
  await expect(page.locator('a[href*="kingkazmax" i]')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Project navigation' }).locator('a[rel="next"]')).toHaveAttribute('href', base + 'work/competition-explorer/');
});

test('quantified impact shows internship results and keeps observed and simulated data distinct', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base + 'work/');
  const torras = page.locator('[data-work-grid] [data-project="torras"]');
  const pico = page.locator('[data-work-grid] [data-project="pico"]');
  await expect(torras.locator('.impact-metrics dt')).toHaveText(['Reduction in manual processing time', 'Intelligence channels launched']);
  await expect(torras.locator('.impact-metrics dd')).toHaveText(['≈60%', '3']);
  await expect(pico.locator('.impact-metrics dt')).toHaveText(['Valid questionnaire responses', 'Simulated profiles']);
  await expect(pico.locator('.impact-metrics dd')).toHaveText(['156', '6,000']);
  await torras.getByRole('link', { name: 'Read the case study' }).click();
  await expect(page.locator('.case-hero .impact-metrics dd')).toHaveText(['≈60%', '3']);
  await expect(page.locator('#outcomes')).toContainText('reduced manual processing time by approximately 60%');
  await expect(page.locator('#outcomes')).toContainText('The team launched three intelligence channels.');
  await expect(page.locator('#outcomes')).toContainText('Final sending remained manual.');
  await page.goto(base + 'work/pico/');
  await expect(page.locator('.case-hero .impact-metrics dd')).toHaveText(['156', '6,000']);
  await expect(page.locator('#research')).toContainText('156 valid responses through an exploratory questionnaire');
  await expect(page.locator('#research')).toContainText('generate 6,000 simulated profiles');
  await expect(page.locator('#research').getByRole('link', { name: 'Read the survey and simulation data notes' })).toHaveAttribute('href', destinations.pico[2] + '/blob/main/docs/DATA_PROVENANCE.md');
});

test('KneeUp prioritises the film, personal contributions and prototype boundaries', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = browserErrors(page);
  await page.goto(base + 'work/kneeup/');
  const film = page.locator('.case-hero #film video');
  await expect(film).toBeInViewport({ ratio: 0.8 });
  await expect(film).toHaveAttribute('preload', 'none');
  await expect(film).toHaveAttribute('controls', '');
  await expect(film).toHaveAttribute('playsinline', '');
  await expect(film).not.toHaveAttribute('autoplay', '');
  await expect(page.getByRole('link', { name: 'Open video file' })).toHaveAttribute('href', base + 'assets/kneeup-promo.mp4');
  const description = page.locator('.film-description');
  await description.locator('summary').click();
  await expect(description).toHaveAttribute('open', '');
  await expect(description.locator('p')).toContainText('Arduino UNO');
  await expect(page.locator('#at-a-glance dt')).toHaveText(['Project type', 'My role', 'Hardware', 'Software', 'Key deliverables', 'Prototype status']);
  await expect(page.locator('#at-a-glance')).toContainText('separate digital prototype');
  await expect(page.locator('#contribution h3')).toHaveText(['Work I completed individually', 'Collaborative contributions']);
  await expect(page.locator('#contribution')).toContainText('55-second project film');
  await expect(page.locator('#structure')).toContainText('Early hackathon concept');
  await expect(page.locator('#structure')).toContainText('Third Prize at the 2026 AIx Origin Hackathon');
  await expect(page.locator('#system')).toContainText('bench');
  await expect(page.locator('#interface')).toContainText('simulated');
  await expect(page.getByRole('link', { name: 'Try the simulated training demo' })).toHaveAttribute('href', destinations.kneeup[1] + 'demo.html#demo');
  expect(await film.evaluate(element => element.paused)).toBe(true);
  await film.evaluate(async element => {
    element.muted = true;
    await element.play();
  });
  await expect.poll(() => film.evaluate(element => element.currentTime)).toBeGreaterThan(0);
  const duration = await film.evaluate(element => {
    element.pause();
    return element.duration;
  });
  expect(duration).toBeGreaterThan(53);
  expect(duration).toBeLessThan(57);
  expect(errors).toEqual([]);
});

test('research evidence, publication details and optional CV links', async ({ page }) => {
  await page.goto(base + 'research/');
  const directions = page.locator('#interests article');
  await expect(directions.locator('h3')).toHaveText([
    'Physical Computing & Intelligent Interactive Systems', 'Human–AI Interaction', 'Interactive Learning & Simulation',
  ]);
  await expect(directions.nth(0).getByRole('link')).toHaveText(['KneeUp', 'Calmpa']);
  await expect(directions.nth(1).getByRole('link')).toHaveText(['Pico', destinations['uav-motion-planning-skill'][0]]);
  await expect(directions.nth(2).getByRole('link')).toHaveText(['Cargo Commander', destinations.quadrotor[0]]);
  await expect(directions.getByRole('link', { name: 'Pico' })).toHaveAttribute('href', base + 'work/pico/');
  const paper = page.locator('#publications');
  await expect(paper).toContainText('Yufeng Huang, Boyang Wan, Baoxun Guo, Wenbin Dang, and Yuxin Qian');
  await expect(paper).toContainText('Co-first author, listed second.');
  await expect(paper).toContainText('ZL 202530414023.6');
  await expect(paper.locator('.impact-metrics dt')).toHaveText('Valid questionnaires in the romantic attachment analysis');
  await expect(paper.locator('.impact-metrics dd')).toHaveText('197');
  await expect(paper.getByRole('link', { name: 'Sample methods (PDF)' })).toHaveAttribute('href', 'https://bcpublication.org/index.php/SJOHSS/article/download/8779/8722/11549#page=6');
  await expect(paper.getByRole('link', { name: 'DOI 10.54691/y5wz4756' })).toHaveAttribute('href', 'https://doi.org/10.54691/y5wz4756');
  await page.goto(base + 'about/');
  await expect(page.locator('.award-stack')).toContainText('Early-stage team award');
  await expect(page.locator('.award-stack')).toContainText('AIx Origin Hackathon · Third Prize');
  await expect(page.locator('.award-stack')).toContainText('PolyBand · Design patent holder');
  await expect(page.locator('main').getByRole('link', { name: 'Download portfolio PDF' })).toHaveCount(0);
  for (const route of ['about/', '']) {
    await page.goto(base + route);
    const download = page.getByRole('link', { name: 'Download CV' });
    if (cv) await expect(download).toHaveAttribute('href', base + cv);
    else await expect(download).toHaveCount(0);
  }
});

test('Work tiers, uniform covers and independent Lab directories', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base + 'work/');
    await expect(page.locator('.desktop-nav a')).toHaveText(navItems.map(([label]) => label));
    for (const [tier, slugs] of [
      ['featured', ['torras', 'pico', 'personalab', 'quadrotor', 'qingtodo', 'kneeup']],
      ['selected', ['competition-explorer', 'calmpa', 'sign-madness', 'cargo-commander']],
    ]) {
      await page.locator('a[href="#' + tier + '-work"]').click();
      const cards = page.locator('#' + tier + '-work [data-project]');
      expect(await cards.evaluateAll(nodes => nodes.map(node => node.dataset.project))).toEqual(slugs);
      const heights = await cards.evaluateAll(nodes => nodes.map(node => node.offsetHeight));
      expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(1);
      for (const ratio of await cards.locator('.project-media').evaluateAll(nodes => nodes.map(node => node.offsetWidth / node.offsetHeight))) {
        expect(Math.abs(ratio - 16 / 9)).toBeLessThan(.02);
      }
    }
    await page.goto(base + 'lab/');
    await expect(page.locator('.lab-entry h2')).toHaveText(['Skill Lab →', 'Video Lab →']);
    await page.locator('#videos-lab').click();
    await expect(page).toHaveURL(base + 'lab/videos/');
    const films = page.locator('[data-project]');
    await expect(films).toHaveCount(2);
    await expect(films.first()).toHaveAttribute('data-project', 'network-101');
    await expect(films.first().locator('.card-actions .button')).toHaveAttribute('href', destinations['network-101'][1]);
    const ai = films.nth(1);
    await expect(ai).toHaveAttribute('data-project', 'ai-101');
    const release = 'https://github.com/Bruce666-ppp/AI-101/releases/download/ep01-final/';
    await expect(ai.getByRole('link', { name: 'Download MP4' })).toHaveAttribute('href', release + 'EP01.mp4');
    await expect(ai.getByRole('link', { name: 'Download bilingual subtitles' })).toHaveAttribute('href', release + 'EP01.zh-en.srt');
    await expect(ai.locator('.card-actions .button')).toHaveAttribute('href', 'https://bruce666-ppp.github.io/AI-101/#watch');
    await expect(ai.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', 'https://github.com/Bruce666-ppp/AI-101');
    await expect(ai.getByRole('link', { name: 'Read the case study', exact: true })).toHaveAttribute('href', 'https://github.com/Bruce666-ppp/AI-101/blob/main/README.md');
  }
});

test('Work filters persist through refresh, direct URL and history', async ({ page }) => {
  await page.goto(base + 'work/');
  const filters = page.getByRole('group', { name: 'Filter work by field' });
  await expect(page.locator('[data-project]:visible')).toHaveCount(10);
  for (const [label, count] of [['Hardware & Product Design', 2], ['Software', 8], ['AI & Automation', 3], ['Engineering Research', 1], ['Creative Computing', 2], ['Professional Experience', 1]]) {
    const button = filters.getByRole('button', { name: label, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-project]:visible')).toHaveCount(count);
    await expect(page.getByRole('status')).toHaveText(`${count} ${count === 1 ? 'project' : 'projects'}`);
  }
  await page.reload();
  await expect(filters.getByRole('button', { name: 'Professional Experience' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('[data-project]:visible')).toHaveCount(1);
  await page.locator('[data-project="torras"] .title-link').click();
  await page.goBack();
  await expect(page.locator('[data-project]:visible')).toHaveCount(1);
  await filters.getByRole('button', { name: 'All', exact: true }).click();
  await expect(page).toHaveURL(base + 'work/');
  await expect(page.locator('[data-project]:visible')).toHaveCount(10);
  await page.goto(base + 'work/?filter=unrecognised');
  await expect(page.locator('[data-project]:visible')).toHaveCount(10);
});

test('mobile discovery, simulation evidence and agent documentation', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(base + 'work/');
  await page.getByRole('button', { name: 'Engineering Research' }).click();
  await expect(page.locator('[data-project]:visible h3')).toHaveText([destinations.quadrotor[0]]);
  await page.locator('[data-project="quadrotor"] .title-link').click();
  await expect(page.locator('#return')).toContainText('6.54 s');
  await expect(page.locator('#return')).toContainText('6.90 s');
  await page.goBack();
  await page.goto(base + 'lab/');
  await expect(page.locator('[data-project]')).toHaveCount(0);
  await page.locator('#skills-lab').click();
  await expect(page).toHaveURL(base + 'lab/skills/');
  await page.locator('[data-project="uav-motion-planning-skill"] .title-link').click();
  await expect(page.getByRole('link', { name: 'Installation guide' })).toHaveAttribute('href', destinations['uav-motion-planning-skill'][2] + '/#install');
  for (const route of ['', 'work/', 'research/', 'lab/', ...listedRoutes]) {
    await page.goto(base + route);
    await expect(page.locator('a[href*="digital-self"]')).toHaveCount(0);
  }
});

test('mobile keyboard menu, skip link and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(base);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const toggle = menu(page).locator('summary');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(menu(page)).toHaveAttribute('open', '');
  await page.keyboard.press('Tab');
  await expect(menu(page).getByRole('link', { name: 'Home', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(menu(page)).not.toHaveAttribute('open', '');
  await toggle.click();
  await menu(page).getByRole('link', { name: 'Research', exact: true }).click();
  await expect(page).toHaveURL(base + 'research/');
  await expect(menu(page)).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await page.getByRole('link', { name: 'Publication & patent', exact: true }).click();
  await expect(page).toHaveURL(base + 'research/#publications');
  expect(await page.locator('#publications').evaluate(section => section.getBoundingClientRect().top)).toBeGreaterThanOrEqual(63);
});

for (const [name, width, height] of [['wide desktop', 1920, 1080], ['desktop', 1440, 900], ['laptop', 1280, 800], ['tablet', 768, 1024], ['phone', 390, 844], ['small phone', 320, 568]]) {
  test(`${name} renders every route, decodes images and avoids overflow`, async ({ page }) => {
    test.setTimeout(65000);
    await page.setViewportSize({ width, height });
    const errors = browserErrors(page);
    for (const route of pageRoutes) {
      expect((await page.goto(base + route)).status(), route).toBe(200);
      const audit = await page.evaluate(async () => {
        await document.fonts.ready;
        const images = [...document.images];
        for (const img of images) img.loading = 'eager';
        const failed = (await Promise.all(images.map(img => img.decode().then(() => null, () => img.currentSrc || img.src)))).filter(Boolean);
        return { width: document.documentElement.scrollWidth, failed, title: document.querySelector('h1').getBoundingClientRect().width };
      });
      expect(audit.failed, route).toEqual([]);
      expect(audit.width, route).toBeLessThanOrEqual(width);
      expect(audit.title, route).toBeGreaterThan(0);
    }
    expect(errors).toEqual([]);
  });
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`axe accessibility across ${pageRoutes.length} routes at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(85000);
    await page.setViewportSize(viewport);
    for (const route of pageRoutes) {
      await page.goto(base + route);
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), route).toEqual([]);
    }
  });
}

test('legacy URLs, custom nested 404, retired PDF and partial video download', async ({ page, request }) => {
  for (const [legacy, canonical] of [['kneeup.html', 'work/kneeup/'], ['polyband.html', 'work/polyband/'], ['torras.html', 'work/torras/'], ['about.html', 'about/'], ['contact.html', 'contact/'], ['work/pawthfinder/', 'work/pico/']]) {
    expect((await page.goto(base + legacy)).status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://bruce666-ppp.github.io/Wan/' + canonical);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  }
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pico');
  await expect(page).toHaveTitle('Pico — Wan Boyang');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Pico — Wan Boyang');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /^Pico helps/);
  const sitemap = await (await request.get(base + 'sitemap.xml')).text();
  expect(sitemap).toContain('https://bruce666-ppp.github.io/Wan/work/pico/');
  expect(sitemap).not.toContain('work/pawthfinder/');
  expect(sitemap).not.toContain('lab/digital-self/');
  for (const route of listedRoutes) expect(sitemap).toContain(base + route);
  expect((await page.goto(base + 'work/missing/another/')).status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found.' })).toBeVisible();
  await page.getByRole('link', { name: 'Return home' }).click();
  await expect(page).toHaveURL(base);
  expect((await request.head(base + 'assets/Portfolio.pdf')).status()).toBe(404);
  const sample = await request.get(base + 'assets/kneeup-promo.mp4', { headers: { Range: 'bytes=0-1023' } });
  expect(sample.status()).toBe(206);
  expect((await sample.body()).length).toBe(1024);
});

test('contact form validity, retry and resetting after acceptance', async ({ page }) => {
  const endpoint = 'https://formspree.io/f/moevzgwj';
  const requests = [];
  await page.route(endpoint, async route => {
    requests.push({ method: route.request().method(), payload: route.request().postData() });
    const first = requests.length === 1;
    await route.fulfill({ status: first ? 422 : 200, json: { ok: !first } });
  });
  await page.goto(base + 'contact/');
  const button = page.getByRole('button', { name: 'Send message' });
  const email = page.getByLabel('Your email');
  const message = page.getByLabel('Message');
  await button.click();
  expect(requests).toHaveLength(0);
  await expect(email).toBeFocused();
  await email.fill('portfolio-qa@example.invalid');
  await message.fill('Isolated QA message');
  await button.click();
  await expect(page.getByRole('status')).toContainText('Unable to send');
  await expect(message).toHaveValue('Isolated QA message');
  await button.click();
  await expect(page.getByRole('status')).toContainText('Message sent');
  await expect(message).toHaveValue('');
  expect(requests).toHaveLength(2);
  expect(requests[1].method).toBe('POST');
  expect(requests[1].payload).toContain('portfolio-qa@example.invalid');
  expect(requests[1].payload).toContain('name="subject"');
});

test('navigation and case content work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto(base);
    await menu(page).locator('summary').click();
    await menu(page).getByRole('link', { name: 'Work', exact: true }).click();
    await expect(page.locator('[data-project]:visible')).toHaveCount(10);
    await page.locator('[data-project="calmpa"] .title-link').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calmpa' })).toBeVisible();
  } finally {
    await context.close();
  }
});
