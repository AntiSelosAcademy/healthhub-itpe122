// Mobile menu: shared by every page.
(function () {
  const toggle = document.getElementById('mobile-menu');
  const links = document.getElementById('nav-links');
  if (!toggle || !links) return;

  function setOpen(open) {
    links.classList.toggle('active', open);
    toggle.classList.toggle('is-active', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setOpen(!links.classList.contains('active')));

  // Close after choosing a link (the Cart button opens its own drawer)
  links.querySelectorAll('a, button').forEach((el) =>
    el.addEventListener('click', () => setOpen(false))
  );

  // Close with Escape, and reset when the window grows past the mobile breakpoint
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  window.matchMedia('(min-width: 769px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
})();
