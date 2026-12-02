(() => {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const site = new URL('./', document.baseURI);
  const internal = referrer?.origin === site.origin && referrer.pathname.startsWith(site.pathname);
  if (reducedMotion.matches || navigationType === 'back_forward' ||
      (internal && navigationType !== 'reload')) return;

  root.dataset.siteOpening = 'pending';
  const logo = new Image(680,68);
  logo.alt = '';
  logo.fetchPriority = 'high';
  logo.src = 'assets/site-opening-wordmark.svg';
  const artworkReady = logo.decode().catch(() => {});
  let overlay, curtain, frame = 0, finished = false;
  const loadingTimeout = setTimeout(finish, 3200);

  function revealSite() {
    if (!root.hasAttribute('data-site-opening')) return;
    root.removeAttribute('data-site-opening');
    window.dispatchEvent(new Event('site-opening-reveal'));
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(loadingTimeout);
    cancelAnimationFrame(frame);
    curtain?.cancel();
    overlay?.remove();
    document.removeEventListener('visibilitychange', playWhenVisible);
    document.removeEventListener('keydown', dismiss, true);
    reducedMotion.removeEventListener('change', finish);
    window.removeEventListener('pagehide', finish);
    revealSite();
  }

  function dismiss(event) {
    if (event.key === 'Escape' || event.key === 'Tab') finish();
  }

  function playWhenVisible() {
    if (document.hidden || finished) return;
    document.removeEventListener('visibilitychange', playWhenVisible);

    overlay = document.createElement('div');
    overlay.className = 'site-opening';
    overlay.setAttribute('aria-hidden', 'true');
    const wordmark = document.createElement('div');
    wordmark.className = 'site-opening-wordmark';
    const picture = document.createElement('picture');
    picture.append(logo);
    wordmark.append(picture);
    overlay.append(wordmark);
    document.body.prepend(overlay);
    root.dataset.siteOpening = 'playing';

    const draw = typeof createWordmark === 'function' ? createWordmark(wordmark, 1) : null;
    let startTime;
    function expand(time) {
      startTime ??= time;
      const progress = Math.min(1, (time - startTime) / 1500);
      draw?.(progress);
      if (progress < 1) {
        frame = requestAnimationFrame(expand);
        return;
      }
      overlay.classList.add('is-lifting');
      curtain = overlay.animate([{transform:'translateY(0)'},{transform:'translateY(-101%)'}], {
        duration:480, easing:'cubic-bezier(.76,0,.24,1)', fill:'forwards'
      });
      revealSite();
      curtain.finished.then(finish, finish);
    }

    draw?.(0);
    frame = requestAnimationFrame(expand);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    clearTimeout(loadingTimeout);
    await Promise.race([artworkReady, new Promise(resolve => setTimeout(resolve, 180))]);
    if (finished) return;
    document.addEventListener('visibilitychange', playWhenVisible);
    playWhenVisible();
  }, {once:true});
  document.addEventListener('keydown', dismiss, true);
  reducedMotion.addEventListener('change', finish);
  window.addEventListener('pagehide', finish, {once:true});
})();
