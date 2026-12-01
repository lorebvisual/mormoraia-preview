(() => {
  const page = document.querySelector('.offer-page');
  const intro = page.querySelector('.offer-page-intro');
  const lead = page.querySelector('.offer-lead');
  const leadPhoto = lead.querySelector('.offer-lead-photo');
  const info = page.querySelector('.offer-info');
  const stage = info.querySelector('.offer-info-stage');
  const steps = [...stage.querySelectorAll('.offer-step')].map(section => ({
    section,
    toggle:section.querySelector('.offer-step-toggle'),
    panel:section.querySelector('.offer-step-panel'),
    photo:section.querySelector('.offer-step-photo')
  }));

  presentHero(page, leadPhoto.querySelector('img').currentSrc);
  [...intro.querySelector('.offer-page-title').children].forEach((line,index) => {
    reveal(line, index * .14, 'stay-heading-reveal', intro);
  });
  reveal(intro.querySelector('.offer-page-rule'), 1.10, 'line', intro);
  reveal(intro.querySelector('.offer-package-button'), 2.08, 'stay-intro-fade', intro);
  reveal(leadPhoto, 0, 'offer-curtain', lead);
  reveal(lead.querySelector('p'), 1.68, 'offer-lead-caption', lead);

  for (const {section, panel, photo} of steps) {
    const copy = section.querySelector('.offer-step-copy');
    reveal(copy.querySelector('h2'), 0, 'offer-copy-enter', copy);
    reveal(panel, .16, 'offer-copy-enter', copy);
    reveal(photo.querySelector('img'), 0, 'offer-photo-enter', photo);
  }

  let activeIndex = -1;
  let panelMode;
  function showStep(index) {
    const desktop = desktopBooking.matches;
    if (activeIndex === index && panelMode === desktop) return;
    activeIndex = index;
    panelMode = desktop;
    for (const [stepIndex, {section, toggle, panel, photo}] of steps.entries()) {
      const active = stepIndex === index;
      section.toggleAttribute('data-active', active);
      toggle.setAttribute('aria-expanded', String(active));
      panel.inert = desktop && !active;
      photo.setAttribute('aria-hidden', String(desktop && !active));
    }
  }

  let frame = 0;
  function updateFromScroll() {
    frame = 0;
    if (!desktopBooking.matches || reduce.matches) {
      showStep(Math.max(0, activeIndex));
      return;
    }
    const travel = Math.max(1, info.offsetHeight - stage.offsetHeight);
    const progress = clamp(-info.getBoundingClientRect().top / travel);
    info.style.setProperty('--offer-rail-progress', progress);
    showStep(Math.min(steps.length - 1, Math.floor(progress * steps.length)));
  }
  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateFromScroll);
  }

  for (const [index, {toggle}] of steps.entries()) {
    toggle.addEventListener('click', () => {
      if (reduce.matches) {
        info.style.setProperty('--offer-rail-progress', index / (steps.length - 1));
        showStep(index);
        return;
      }
      if (activeIndex === index) return;
      const start = scrollY + info.getBoundingClientRect().top;
      const travel = info.offsetHeight - stage.offsetHeight;
      scrollTo({top:start + travel * (index + .5) / steps.length, behavior:'smooth'});
    });
  }

  info.dataset.offerReady = '';
  addEventListener('scroll', scheduleUpdate, {passive:true});
  addEventListener('resize', scheduleUpdate);
  addEventListener('pageshow', scheduleUpdate);
  desktopBooking.addEventListener('change', scheduleUpdate);
  reduce.addEventListener('change', scheduleUpdate);
  updateFromScroll();
})();
