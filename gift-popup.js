(() => {
  const popup = document.querySelector('#gift-popup');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const delay = 7000;
  let dismissing = false;

  function showWhenVisible() {
    if (document.hidden || document.documentElement.hasAttribute('data-site-opening')) return;
    document.removeEventListener('visibilitychange', showWhenVisible);
    window.removeEventListener('site-opening-reveal', showWhenVisible);
    popup.showModal();
  }

  function dismiss() {
    if (dismissing) return;
    dismissing = true;
    if (reducedMotion.matches) {
      popup.close();
      return;
    }

    const fade = popup.animate([{opacity: 1}, {opacity: 0}], {
      duration: 360,
      easing: 'cubic-bezier(.39,.03,.20,1)',
      fill: 'forwards'
    });
    const close = () => {
      popup.close();
      fade.cancel();
    };
    fade.finished.then(close, close);
  }

  popup.querySelector('.gift-popup-close').addEventListener('click', dismiss);
  popup.addEventListener('cancel', event => {
    event.preventDefault();
    dismiss();
  });
  popup.addEventListener('click', event => {
    if (event.target.closest('.gift-popup-cta')) popup.close();
  });

  // The dialog handles its own keyboard and scrolling while the homepage is inert.
  popup.addEventListener('keydown', event => event.stopPropagation());
  popup.addEventListener('wheel', event => event.stopPropagation(), {passive: true});

  window.setTimeout(() => {
    document.addEventListener('visibilitychange', showWhenVisible);
    window.addEventListener('site-opening-reveal', showWhenVisible);
    showWhenVisible();
  }, Math.max(0, delay - performance.now()));
})();
