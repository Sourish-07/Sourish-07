const filter = document.querySelector('.filter');
if (filter) {
  const buttons = [...filter.querySelectorAll('button')];
  const projects = [...document.querySelectorAll('[data-category]')];
  const status = document.querySelector('.filter-status');
  filter.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    const category = button.dataset.filter;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    projects.forEach(project => {
      const visible = category === 'All' || project.dataset.category === category;
      project.hidden = !visible;
      if (visible) count++;
    });
    status.textContent = count + (count === 1 ? ' project' : ' projects');
  });
}
// Serve clean directory URLs in production and make local file previews navigable too.
if (location.protocol === 'file:') {
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (href && !href.startsWith('http') && !href.startsWith('#') && href.endsWith('/')) {
      link.setAttribute('href', href + 'index.html');
    }
  }
}
