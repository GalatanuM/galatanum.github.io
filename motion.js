(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const control = document.querySelector('.motion-control');
  const skills = document.querySelector('.skills ul');
  const copy = skills.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  skills.after(copy);

  let paused = false;
  try {
    paused = localStorage.getItem('motion-paused') === 'true';
  } catch { /* The control also works when storage is disabled. */ }

  function updateMotion() {
    const enabled = !reduced.matches && !paused;
    root.classList.toggle('moving', enabled);
    if (!enabled) root.classList.remove('intro-motion');
    control.hidden = reduced.matches;
    control.title = paused ? 'Play animations' : 'Pause animations';
    control.setAttribute('aria-label', control.title);
  }

  control.addEventListener('click', () => {
    paused = !paused;
    updateMotion();
    try {
      localStorage.setItem('motion-paused', String(paused));
    } catch { /* Keep the choice for this page only. */ }
  });
  reduced.addEventListener('change', updateMotion);
  updateMotion();

  if (!paused && !reduced.matches && !location.hash) {
    root.classList.add('intro-motion');
  }

  // Animate once on entry. Content remains visible if observation is unavailable.
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (root.classList.contains('moving')) {
        target.classList.add('reveal');
        target.addEventListener('animationend', () => target.classList.remove('reveal'), { once: true });
      }
    }
  });

  document.querySelectorAll('.section-heading, .feature, .project, .role, .contact')
    .forEach(element => observer.observe(element));
})();
