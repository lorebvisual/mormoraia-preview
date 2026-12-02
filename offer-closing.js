(() => {
  const section = document.querySelector('.offer-closing');
  if (!section) return;

  const layers = new ResizeObserver(entries => {
    for (const {target,borderBoxSize} of entries) {
      target.style.setProperty('--offer-layer-height', (borderBoxSize?.[0]?.blockSize ?? target.offsetHeight) + 'px');
    }
  });
  document.querySelectorAll('[data-offer-sticky]').forEach(layer => layers.observe(layer));

  const title = section.querySelector('h2');
  let frame = 0;
  let previous;
  let titleInset;

  function prepareTitle() {
    const letters = [];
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
    letters.forEach((letter, index) => {
      letter.style.setProperty('--offer-letter-start', index * .34 / Math.max(1, letters.length - 1));
    });
    section.dataset.motion = '';
  }

  function paint() {
    frame = 0;
    if (reduce.matches) return;
    if (!section.hasAttribute('data-motion')) prepareTitle();
    const viewport = window.visualViewport;
    const height = viewport?.height || innerHeight;
    const bottom = (viewport?.offsetTop || 0) + height;
    const bounds = section.getBoundingClientRect();
    const coverage = Math.min(bounds.height, height * (desktopBooking.matches ? .45 : .5));
    const pastCoverage = bottom - coverage - bounds.top;
    titleInset ??= title.offsetTop;
    const titleInView = bottom - Math.min(64, height * .12) - bounds.top - titleInset;
    const progress = clamp(Math.min(pastCoverage, titleInView) / (height * .6));
    if (progress === previous) return;
    previous = progress;

    section.style.setProperty('--offer-closing-progress', progress);
    section.style.setProperty('--closing-copy', phase(progress, .49, .72));
    section.style.setProperty('--closing-cta', phase(progress, .74, .94));
    section.toggleAttribute('data-cta-visible', progress > .79);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function measure() {
    titleInset = undefined;
    schedule();
  }

  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', measure);
  addEventListener('pageshow', measure);
  window.visualViewport?.addEventListener('resize', measure);
  reduce.addEventListener('change', schedule);
  document.fonts.ready.then(measure);
  new ResizeObserver(measure).observe(section);
  paint();
})();
