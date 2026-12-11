(() => {
  if (!window.matchMedia('(max-width: 800px)').matches) return;
  const opensAtTop = () => !window.location.hash || window.location.hash === '#home';
  window.history.scrollRestoration = 'manual';

  const navigationEvents = ['touchmove', 'pointerdown', 'wheel', 'keydown', 'hashchange'];

  function keepAtTop() {
    if (opensAtTop() && window.scrollY !== 0) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }

  function release() {
    window.removeEventListener('scroll', keepAtTop);
    navigationEvents.forEach(type => window.removeEventListener(type, release, true));
  }

  function startOpening() {
    if (!opensAtTop()) return;
    // Mobile browsers can restore a saved offset after the page has loaded.
    // Keep the top visible until the visitor interacts or follows a section link.
    navigationEvents.forEach(type => window.addEventListener(type, release, { capture: true, passive: true }));
    window.addEventListener('scroll', keepAtTop, { passive: true });
    keepAtTop();
  }

  startOpening();
  window.addEventListener('pageshow', startOpening);
  window.addEventListener('pagehide', release);
})();
