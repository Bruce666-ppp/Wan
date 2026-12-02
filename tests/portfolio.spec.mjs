import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const base = '/Wan/';
const destinations = {
  kneeup: ['KneeUp', 'https://bruce666-ppp.github.io/KneeUp/', 'https://github.com/Bruce666-ppp/KneeUp'],
  pawthfinder: ['Pawthfinder', 'https://bruce666-ppp.github.io/PICO-Pet-AI/', 'https://github.com/Bruce666-ppp/PICO-Pet-AI'],
  'cargo-commander': ['Cargo Commander', 'https://bruce666-ppp.github.io/Cargo-Commander/', 'https://github.com/Bruce666-ppp/Cargo-Commander'],
  calmpa: ['Calmpa', 'https://bruce666-ppp.github.io/Calmpa/', 'https://github.com/Bruce666-ppp/Calmpa'],
  torras: ['TORRAS Industry Intelligence Automation'],
  polyband: ['PolyBand'],
  metrolab: ['MetroLab', 'https://bruce666-ppp.github.io/MetroLab/', 'https://github.com/Bruce666-ppp/MetroLab'],
  'digital-self': ['Digital Self'],
};
const navItems = [['Home', ''], ['Work', 'work/'], ['Research', 'research/'], ['Lab', 'lab/'], ['About', 'about/'], ['Contact', 'contact/']];
const projectRoutes = Object.keys(destinations).map(slug => `${['metrolab', 'digital-self'].includes(slug) ? 'lab' : 'work'}/${slug}/`);
const pageRoutes = [...navItems.map(([, route]) => route), ...projectRoutes];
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
  const hero = page.getByRole('region', { name: "Hi, I'm Wan Boyang." });
  await expect(hero.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(hero.getByText('Postgraduate Student at The University of Hong Kong')).toBeInViewport({ ratio: 1 });
  const portrait = hero.getByRole('img', { name: 'Wan Boyang in front of the University of Hong Kong sign on campus' });
  await expect(portrait).toBeInViewport({ ratio: 1 });
  await expect(portrait).toHaveAttribute('srcset', /home-portrait-600\.webp.*home-portrait-1080\.webp/);
  await expect(page.locator('.about-preview img')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 2, name: 'From industrial design to intelligent interaction.' })).toBeVisible();
  await expect(page.locator('.research-preview dt')).toHaveCount(5);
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
  for (const [section, slug] of [['work', 'kneeup'], ['work', 'pawthfinder'], ['work', 'cargo-commander'], ['lab', 'metrolab'], ['lab', 'digital-self']]) {
    const [, official, repository] = destinations[slug];
    const card = page.locator(`[data-project="${slug}"]`);
    await expect(card.getByRole('link', { name: 'Read the case study', exact: true })).toHaveAttribute('href', `${base}${section}/${slug}/`);
    if (official) {
      await expect(card.locator('.card-actions a').nth(1)).toHaveAttribute('href', official);
      await expect(card.getByRole('link', { name: 'GitHub', exact: true })).toHaveAttribute('href', repository);
    } else {
      await expect(card.getByText('In Development', { exact: true })).toBeVisible();
      await expect(card.locator('.card-actions a')).toHaveCount(1);
    }
  }
  await expect(featuredKnee.getByRole('link', { name: 'Open live showcase' })).toHaveAttribute('href', destinations.kneeup[1]);
  const mainNav = page.getByRole('navigation', { name: 'Main navigation' });

  for (const route of projectRoutes) {
    const [section, slug] = route.split('/');
    const [title, official, repository] = destinations[slug];
    await page.goto(base + section + '/');
    const card = page.locator(`[data-project="${slug}"]`);
    await card.getByRole('link', { name: `Read the ${title} case study`, exact: true }).click();
    await expect(page).toHaveURL(base + route);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
    await expect(mainNav.getByRole('link', { name: section === 'work' ? 'Work' : 'Lab', exact: true })).toHaveAttribute('aria-current', 'location');
    if (official) {
      await expect(page.locator('.case-hero__aside a').first()).toHaveAttribute('href', official);
      await expect(page.locator('.case-hero__aside').getByRole('link', { name: 'View source on GitHub' })).toHaveAttribute('href', repository);
    }
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Related projects' })).toBeVisible();
    expect((await page.reload()).status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
  }

  await page.goto(base + 'lab/digital-self/');
  await expect(page.getByText('In Development', { exact: true }).first()).toBeVisible();
  await expect(page.locator('.case-hero__aside a')).toHaveAttribute('href', '#architecture');
  await page.goto(base + 'work/kneeup/');
  await expect(page.locator('a[href*="kingkazmax" i]')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Project navigation' }).locator('a[rel="next"]')).toHaveAttribute('href', base + 'work/pawthfinder/');
});

test('Work filters persist through refresh, direct URL and history', async ({ page }) => {
  await page.goto(base + 'work/');
  const filters = page.getByRole('group', { name: 'Filter work by field' });
  await expect(page.locator('[data-project]:visible')).toHaveCount(6);
  for (const [label, count] of [['Product Design', 3], ['HCI', 3], ['AI Systems', 1], ['Learning Technology', 1], ['Professional Experience', 1]]) {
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
  await expect(page.locator('[data-project]:visible')).toHaveCount(6);
  await page.goto(base + 'work/?filter=unrecognised');
  await expect(page.locator('[data-project]:visible')).toHaveCount(6);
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
  await page.getByRole('link', { name: 'Publications', exact: true }).click();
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
  test(`axe accessibility across 14 routes at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(85000);
    await page.setViewportSize(viewport);
    for (const route of pageRoutes) {
      await page.goto(base + route);
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), route).toEqual([]);
    }
  });
}

test('legacy URLs, custom nested 404, PDF and partial video download', async ({ page, request }) => {
  for (const [legacy, canonical] of [['kneeup.html', 'work/kneeup/'], ['polyband.html', 'work/polyband/'], ['torras.html', 'work/torras/'], ['about.html', 'about/'], ['contact.html', 'contact/']]) {
    expect((await page.goto(base + legacy)).status()).toBe(200);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://bruce666-ppp.github.io/Wan/' + canonical);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  }
  expect((await page.goto(base + 'work/missing/another/')).status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found.' })).toBeVisible();
  await page.getByRole('link', { name: 'Return home' }).click();
  await expect(page).toHaveURL(base);
  expect((await request.head(base + 'assets/Portfolio.pdf')).headers()['content-type']).toBe('application/pdf');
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
    await expect(page.locator('[data-project]:visible')).toHaveCount(6);
    await page.locator('[data-project="calmpa"] .title-link').click();
    await expect(page.getByRole('heading', { level: 1, name: 'Calmpa' })).toBeVisible();
  } finally {
    await context.close();
  }
});
