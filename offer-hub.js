(() => {
  const layouts = [...document.querySelectorAll('.offer-module')].map(module => ({
    module,
    slot:module.querySelector('.room-panel-slot'),
    media:module.querySelector('.offer-module-media'),
    panelProgress:0,
    photoProgress:0
  }));
  const separator = document.querySelector('.offer-separator');

  const targets = new Map();
  for (const layout of layouts) {
    const {slot,media} = layout;
    slot.firstElementChild.classList.add('panel-mask');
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
    const height = window.visualViewport?.height || innerHeight;
    if (desktopBooking.matches) {
      const updates = layouts.filter(layout => layout.panelProgress < 1 || layout.photoProgress < 1)
        .map(layout => {
          const panelTop = layout.slot.getBoundingClientRect().top;
          const photoTop = layout.media.getBoundingClientRect().top;
          return {
            layout,
            panel:Math.max(layout.panelProgress, clamp((height * .98 - panelTop) / (height * .50))),
            photo:Math.max(layout.photoProgress, phase(photoTop, height * .98, height * .58))
          };
        });
      for (const {layout,panel,photo} of updates) {
        if (panel !== layout.panelProgress) {
          layout.panelProgress = panel;
          layout.slot.style.setProperty('--offer-panel-progress', panel);
          if (panel >= .12 && !layout.slot.hasAttribute('data-panel-visible')) {
            const duration = Math.round(620 - 160 * phase(panel, .12, 1));
            layout.slot.style.setProperty('--offer-copy-duration', duration + 'ms');
            layout.slot.dataset.panelVisible = '';
          }
        }
        if (photo !== layout.photoProgress) {
          layout.photoProgress = photo;
          layout.media.style.setProperty('--offer-photo-progress', photo);
        }
      }
      return;
    }
    const progress = phase(separator.getBoundingClientRect().top, height * .92, height * .5);
    if (progress === previous) return;
    previous = progress;
    separator.style.setProperty('--offer-separator-progress', progress);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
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
  sync();
})();
