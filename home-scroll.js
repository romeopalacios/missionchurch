(() => {
  if (!window.matchMedia('(max-width: 800px), (hover: none) and (pointer: coarse)').matches) return;

  // An old bookmark or shared homepage link can still carry the About anchor.
  // Keep About links from another page on this site working as section links.
  const navigation = performance.getEntriesByType('navigation')[0];
  const fromSite = document.referrer.startsWith(window.location.origin + '/');
  function clearAboutAnchor() {
    if (window.location.hash !== '#about') return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, '', pathname + search);
  }

  if (!fromSite || navigation?.type === 'reload') clearAboutAnchor();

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
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    // Reopening a browser tab can make it visible without firing pageshow.
    clearAboutAnchor();
    startOpening();
  });
})();
