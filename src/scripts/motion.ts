const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

if (prefersMotion) {
  document.documentElement.classList.add('motion-ready');

  const targets = document.querySelectorAll(
    '.reveal, .reveal-scale, .reveal-left, .reveal-right, .reveal-rule, [data-beam-parent]',
  );

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            revealObs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -6% 0px' },
    );

    targets.forEach((el) => revealObs.observe(el));

    // Seguridad: revelar cualquier elemento ya sobre o dentro del viewport tras layout inicial
    requestAnimationFrame(() => {
      const vh = window.innerHeight || 800;
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 1.02) {
          el.classList.add('is-inview');
          revealObs.unobserve(el);
        }
      });
    });
  } else {
    targets.forEach((el) => el.classList.add('is-inview'));
  }
}

// Header vivo (sombra al scrollear) + fallback de barra de progreso si falta animation-timeline: scroll()
const header = document.getElementById('site-header');
const progress = document.getElementById('scroll-progress');
const needsProgressFallback =
  prefersMotion &&
  progress instanceof HTMLElement &&
  !CSS.supports('animation-timeline', 'scroll()');

let ticking = false;
const updateChrome = () => {
  ticking = false;
  if (header) header.classList.toggle('is-scrolled', window.scrollY > 28);
  if (needsProgressFallback && progress) {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
};

window.addEventListener(
  'scroll',
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateChrome);
    }
  },
  { passive: true },
);
updateChrome();

// Enlace activo en navegación según sección visible
const navLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.nav-link'));
if (navLinks.length && 'IntersectionObserver' in window) {
  const linkById = new Map(
    navLinks
      .map((a) => {
        const href = a.getAttribute('href') || '';
        return href.startsWith('#') ? ([href.slice(1), a] as const) : null;
      })
      .filter((x): x is readonly [string, HTMLAnchorElement] => x !== null),
  );

  const navObs = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        navLinks.forEach((a) => a.classList.remove('is-active'));
        const active = linkById.get(entry.target.id);
        if (active) active.classList.add('is-active');
      }
    },
    { rootMargin: '-32% 0px -56% 0px', threshold: 0 },
  );

  const inicio = document.getElementById('inicio');
  if (inicio) navObs.observe(inicio);
  linkById.forEach((_, id) => {
    const sec = document.getElementById(id);
    if (sec) navObs.observe(sec);
  });
}
