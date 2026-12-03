(() => {
  const sections = document.querySelectorAll('.offer-closing, [data-letter-intro]');
  if (!sections.length) return;

  const layers = new ResizeObserver(entries => {
    for (const {target,borderBoxSize} of entries) {
      target.style.setProperty('--offer-layer-height', (borderBoxSize?.[0]?.blockSize ?? target.offsetHeight) + 'px');
    }
  });
  document.querySelectorAll('[data-offer-sticky]').forEach(layer => layers.observe(layer));

  if (reduce.matches) return;
  sections.forEach(setupLetterEntrance);

  function prepareTitle(title, spread) {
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
      letter.style.setProperty('--offer-letter-delay', spread * index / Math.max(1, letters.length - 1) + 'ms');
    });
    return letters.at(-1);
  }

  function setupLetterEntrance(section) {
    const titles = [...section.querySelectorAll('h1,h2')];
    const controls = [...section.querySelectorAll('.offer-closing-cta')];
    const viewport = window.visualViewport;
    const entrance = new AbortController();
    const {signal} = entrance;
    const sectionSize = new ResizeObserver(schedule);
    let frame = 0;

    function finish() {
      section.removeAttribute('data-motion');
    }

    function stopWatching() {
      entrance.abort();
      sectionSize.disconnect();
    }

    function checkEntrance() {
      frame = 0;
      if (reduce.matches) {
        finish();
        stopWatching();
        return;
      }
      if (document.documentElement.hasAttribute('data-site-opening')) return;

      const title = titles.find(title => title.offsetHeight);
      if (!title) return;
      const height = viewport?.height || innerHeight;
      const top = viewport?.offsetTop || 0;
      const bottom = top + height;
      const bounds = section.getBoundingClientRect();
      const coverage = Math.min(bounds.height, height * (desktopBooking.matches ? .45 : .5));
      const pastCoverage = bottom - coverage - bounds.top;
      const titleInView = bottom - Math.min(64, height * .12) - bounds.top - title.offsetTop;
      if (pastCoverage < 0 || titleInView < 0) return;

      if (bounds.bottom <= top) finish();
      else section.classList.add('seen');
      stopWatching();
    }

    function schedule() {
      if (!frame && !signal.aborted) frame = requestAnimationFrame(checkEntrance);
    }

    const spread = section.hasAttribute('data-letter-intro') ? 660 : 440;
    const finalLetters = titles.map(title => prepareTitle(title, spread));
    for (const element of controls.length ? controls : finalLetters) {
      element.addEventListener('animationend', finish, {once:true});
      element.addEventListener('animationcancel', finish, {once:true});
    }
    section.dataset.motion = '';
    addEventListener('scroll', schedule, {passive:true,signal});
    addEventListener('resize', schedule, {signal});
    addEventListener('pageshow', schedule, {signal});
    viewport?.addEventListener('resize', schedule, {signal});
    reduce.addEventListener('change', schedule, {signal});
    sectionSize.observe(section);
    document.fonts.ready.then(schedule);
    afterSiteOpening(schedule);
  }
})();
