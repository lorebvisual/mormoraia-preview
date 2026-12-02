(() => {
  const layouts = [...document.querySelectorAll('.offer-module')].map(module => ({
    module,
    slot:module.querySelector('.room-panel-slot'),
    media:module.querySelector('.offer-module-media'),
    copyStart:undefined
  }));
  const compactLayout = matchMedia('(max-width:1024px)');
  const separator = document.querySelector('.offer-separator');

  const targets = new Map();
  for (const layout of layouts) {
    const {slot,media} = layout;
    animateEditorialPanel(slot.firstElementChild, slot);
    reveal(media, 0, 'room-photo-entrance');
    targets.set(slot,layout);
    targets.set(media,layout);
  }

  const mobileEntrance = new IntersectionObserver((entries,observer) => {
    if (!compactLayout.matches || reduce.matches) return;
    for (const {target,isIntersecting,time} of entries) {
      if (!isIntersecting) continue;
      const layout = targets.get(target);
      layout.copyStart ??= time;
      if (target === layout.media) {
        const wait = Math.max(0, 760 - (time - layout.copyStart));
        target.style.setProperty('--offer-photo-delay', wait + 'ms');
        target.classList.add('is-visible');
      }
      observer.unobserve(target);
    }
  }, {rootMargin:'0px 0px -8% 0px'});

  let frame = 0;
  let previous;
  function paintSeparator() {
    frame = 0;
    if (!compactLayout.matches || reduce.matches) return;
    const height = window.visualViewport?.height || innerHeight;
    const progress = phase(separator.getBoundingClientRect().top, height * .92, height * .5);
    if (progress === previous) return;
    previous = progress;
    separator.style.setProperty('--offer-separator-progress', progress);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paintSeparator);
  }

  function sync() {
    mobileEntrance.disconnect();
    const active = compactLayout.matches && !reduce.matches;
    separator.toggleAttribute('data-motion',active);
    for (const {module,slot,media} of layouts) {
      module.toggleAttribute('data-motion',active);
      if (active && !media.classList.contains('is-visible')) {
        mobileEntrance.observe(slot);
        mobileEntrance.observe(media);
      }
    }
    schedule();
  }

  compactLayout.addEventListener('change', sync);
  reduce.addEventListener('change', sync);
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  sync();
})();
