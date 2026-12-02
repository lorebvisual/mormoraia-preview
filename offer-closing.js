(() => {
  const section = document.querySelector('.offer-closing');
  if (!section) return;

  const layers = new ResizeObserver(entries => {
    for (const {target} of entries) {
      target.style.setProperty('--offer-layer-height', target.offsetHeight + 'px');
    }
  });
  document.querySelectorAll('[data-offer-sticky]').forEach(layer => layers.observe(layer));

  const title = section.querySelector('h2');
  const letters = [];
  let frame = 0;
  let previous;

  function prepareTitle() {
    title.setAttribute('aria-label', title.textContent.trim().replace(/\s+/g,' '));
    for (const line of title.children) {
      const fragment = document.createDocumentFragment();
      for (const piece of line.textContent.split(/(\s+)/)) {
        if (!piece.trim()) {
          fragment.append(piece);
          continue;
        }
        const word = document.createElement('span');
        word.className = 'offer-closing-word';
        for (const character of piece) {
          const letter = document.createElement('span');
          letter.className = 'offer-closing-letter';
          letter.textContent = character;
          letters.push(letter);
          word.append(letter);
        }
        fragment.append(word);
      }
      line.setAttribute('aria-hidden', 'true');
      line.replaceChildren(fragment);
    }
    section.dataset.motion = '';
  }

  function paint() {
    frame = 0;
    if (reduce.matches) return;
    if (!letters.length) prepareTitle();
    const viewport = window.visualViewport;
    const height = viewport?.height || innerHeight;
    const bottom = (viewport?.offsetTop || 0) + height;
    const bounds = section.getBoundingClientRect();
    const coverage = Math.min(bounds.height, height * (desktopBooking.matches ? .45 : .5));
    const pastCoverage = bottom - coverage - bounds.top;
    const titleInView = bottom - Math.min(64, height * .12) - title.getBoundingClientRect().top;
    const progress = clamp(Math.min(pastCoverage, titleInView) / (height * .6));
    if (progress === previous) return;
    previous = progress;

    letters.forEach((letter, index) => {
      const start = index * .34 / Math.max(1, letters.length - 1);
      letter.style.setProperty('--closing-letter', phase(progress, start, start + .13));
    });
    section.style.setProperty('--closing-copy', phase(progress, .49, .72));
    section.style.setProperty('--closing-cta', phase(progress, .74, .94));
    section.toggleAttribute('data-cta-visible', progress > .79);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  reduce.addEventListener('change', schedule);
  document.fonts.ready.then(schedule);
  paint();
})();
