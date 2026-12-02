(() => {
  const layouts = [...document.querySelectorAll('.offer-module')].map(module => {
    const slot = module.querySelector('.room-panel-slot');
    const panel = slot.firstElementChild;
    panel.classList.add('panel-mask', 'panel-sequence');
    return {module, slot, panel, media:module.querySelector('.offer-module-media'), photoProgress:0};
  });
  const separator = document.querySelector('.offer-separator');
  const separatorMark = separator.querySelector('img');

  const targets = new Map();
  for (const layout of layouts) {
    const {slot,media} = layout;
    targets.set(slot,layout);
    targets.set(media,layout);
  }

  const mobileEntrance = new IntersectionObserver((entries,observer) => {
    if (desktopBooking.matches || reduce.matches) return;
    for (const {target,isIntersecting,time} of entries) {
      if (!isIntersecting) continue;
      const layout = targets.get(target);
      layout.copyStart ??= time;
      layout.slot.classList.add('is-visible');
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
  function paint() {
    frame = 0;
    if (reduce.matches) return;
    const viewport = window.visualViewport;
    const height = viewport?.height || innerHeight;
    if (desktopBooking.matches) {
      const opening = document.documentElement.hasAttribute('data-site-opening');
      const updates = layouts.filter(layout => !layout.panel.classList.contains('seen') || layout.photoProgress < 1)
        .map(layout => {
          const panelTop = opening || layout.panel.classList.contains('seen')
            ? Infinity
            : layout.slot.getBoundingClientRect().top;
          const photoTop = layout.media.getBoundingClientRect().top;
          return {
            layout,
            panelTop,
            photo:Math.max(layout.photoProgress, phase(photoTop, height * .98, height * .58))
          };
        });
      for (const {layout,panelTop,photo} of updates) {
        if (panelTop <= height * .94) {
          layout.panel.toggleAttribute('data-panel-fast', panelTop < height * .35);
          layout.panel.classList.add('seen');
        }
        if (photo !== layout.photoProgress) {
          layout.photoProgress = photo;
          layout.media.style.setProperty('--offer-photo-progress', photo);
        }
      }
      return;
    }
    if (compact.matches) {
      if (document.documentElement.hasAttribute('data-site-opening')) return;
      const entry = (viewport?.offsetTop || 0) + height * .92;
      if (separatorMark.getBoundingClientRect().top <= entry) separator.classList.add('seen');
      return;
    }
    const progress = phase(separator.getBoundingClientRect().top, height * .92, height * .5);
    if (progress === previous) return;
    previous = progress;
    separator.style.setProperty('--offer-separator-progress', progress);
  }

  function schedule() {
    if (frame || reduce.matches || (compact.matches && separator.classList.contains('seen'))) return;
    frame = requestAnimationFrame(paint);
  }

  function sync() {
    mobileEntrance.disconnect();
    const active = !desktopBooking.matches && !reduce.matches;
    separator.toggleAttribute('data-motion',active);
    for (const {module,slot,media} of layouts) {
      module.toggleAttribute('data-motion',active);
      module.toggleAttribute('data-offer-scroll',desktopBooking.matches && !reduce.matches);
      if (active && !media.classList.contains('is-visible')) {
        mobileEntrance.observe(slot);
        mobileEntrance.observe(media);
      }
    }
    schedule();
  }

  desktopBooking.addEventListener('change', sync);
  reduce.addEventListener('change', sync);
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  afterSiteOpening(schedule);
  sync();
})();
