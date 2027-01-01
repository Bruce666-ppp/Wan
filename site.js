const mobileMenu = document.querySelector('.mobile-menu');
const summary = mobileMenu.querySelector('summary');
const compactHeader = window.matchMedia('(max-width: 46rem)');

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && mobileMenu.open) {
    mobileMenu.open = false;
    summary.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (mobileMenu.open && !mobileMenu.contains(event.target)) mobileMenu.open = false;
});
compactHeader.addEventListener('change', () => { mobileMenu.open = false; });

document.querySelector('[data-year]').textContent = new Date().getFullYear();

const grid = document.querySelector('[data-work-grid]');
if (grid) {
  const controls = document.querySelector('[data-filter-group]');
  const result = controls.querySelector('[data-filter-result]');
  const buttons = [...controls.querySelectorAll('[data-filter]')];
  const projects = [...grid.querySelectorAll('[data-project]')];
  const filterKeys = new Set(buttons.map(button => button.dataset.filter));

  function displayFilter() {
    const key = new URL(location.href).searchParams.get('filter');
    const active = filterKeys.has(key) ? key : 'all';
    let count = 0;
    for (const project of projects) {
      project.hidden = active !== 'all' && !project.dataset.filters.split(' ').includes(active);
      if (!project.hidden) count += 1;
    }
    for (const tier of grid.querySelectorAll('.work-tier')) {
      tier.hidden = !tier.querySelector('[data-project]:not([hidden])');
      document.querySelector('a[href="#' + tier.id + '"]').hidden = tier.hidden;
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === active));
    result.textContent = `${count} ${count === 1 ? 'project' : 'projects'}`;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const url = new URL(location.href);
      if (button.dataset.filter === 'all') url.searchParams.delete('filter');
      else url.searchParams.set('filter', button.dataset.filter);
      try { history.pushState(null, '', url); } catch { location.href = url.href; return; }
      displayFilter();
    });
  }

  displayFilter();
  controls.hidden = false;
  window.addEventListener('popstate', displayFilter);
}

// Keep a native, accessible outline even if scripts are unavailable.
const outline = document.querySelector('.case-toc nav');
if (outline) {
  const links = [...outline.querySelectorAll('a')];
  const targets = links.map(link => document.getElementById(link.hash.slice(1)));
  let scheduled = false;
  function refresh() {
    scheduled = false;
    const current = targets.filter(node => node && node.getBoundingClientRect().top <= 145).at(-1);
    links.forEach((link,i) => {
      if (targets[i] === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) requestAnimationFrame(refresh);
    scheduled = true;
  }, {passive:true});
  refresh();
}
