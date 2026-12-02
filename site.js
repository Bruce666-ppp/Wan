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
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === active));
    result.textContent = `${count} ${count === 1 ? 'project' : 'projects'}`;
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      const url = new URL(location.href);
      if (button.dataset.filter === 'all') url.searchParams.delete('filter');
      else url.searchParams.set('filter', button.dataset.filter);
      history.pushState(null, '', url);
      displayFilter();
    });
  }

  displayFilter();
  controls.hidden = false;
  window.addEventListener('popstate', displayFilter);
}

const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if (!motion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || !entry.target.getClientRects().length) continue;
      observer.unobserve(entry.target);
      if (!motion.matches) entry.target.animate(
        [{ opacity: .82, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 300, easing: 'cubic-bezier(.2, .7, .25, 1)' },
      );
    }
  }, { threshold: .12 });

  for (const element of document.querySelectorAll('.home-page .selected-work, .home-page .research-preview, .home-page .about-preview')) observer.observe(element);
  motion.addEventListener('change', () => {
    if (motion.matches) {
      for (const animation of document.getAnimations()) animation.cancel();
    }
  });
}
