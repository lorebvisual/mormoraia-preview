(() => {
  const main = node(1780);
  const introMark = document.querySelector('.offer-intro-mark img');
  presentHero(main, introMark?.currentSrc);

  const films = main.querySelector('.stay-hub-films');
  if (films) {
    setupStayFilms(films);
    const story = main.querySelector('.stay-hub-card-story p');
    if (story) prepareStoryWords(story);
    const cards = [...main.querySelectorAll('.stay-hub-card')];
    for (const card of cards) {
      [...card.querySelectorAll('[data-card-fade]')].forEach((item, index) => {
        item.style.setProperty('--stay-card-item-delay', (230 + index * 260) + 'ms');
      });
    }
    revealInOrder(cards.map(card => ({element:card, anchor:card, after:360})), 'stay-hub-card-motion');
    return;
  }

  for (const section of main.querySelectorAll('.offer-intro, .offer-card-copy')) {
    [...section.children].forEach((element, index) =>
      reveal(element, index * .18, element.classList.contains('stay-rule') ? 'line' : 'reveal', section));
  }

  function prepareStoryWords(paragraph) {
    const words = paragraph.textContent.trim().split(/\s+/);
    const fragment = document.createDocumentFragment();
    words.forEach((text, index) => {
      const word = document.createElement('span');
      word.className = 'stay-hub-story-word';
      if (index === 0) word.classList.add('stay-hub-drop-cap');
      word.style.setProperty('--story-word-index', index);
      word.textContent = text;
      if (index > 0) fragment.append(' ');
      fragment.append(word);
    });
    paragraph.replaceChildren(fragment);
  }

  function setupStayFilms(films) {
    const stage = films.querySelector('.stay-hub-stage');
    const residence = stage.querySelector('.stay-hub-residence');
    stage.querySelectorAll('video').forEach(playWhenVisible);
    let frame = 0;

    function paintCurtain() {
      frame = 0;
      const start = films.getBoundingClientRect().top;
      const travel = Math.max(1, films.offsetHeight - stage.offsetHeight);
      const progress = clamp(-start / travel);
      stage.style.setProperty('--stay-curtain', (progress * 100) + '%');
      return progress;
    }

    function scheduleCurtain() {
      if (!reduce.matches && !frame) frame = requestAnimationFrame(paintCurtain);
    }

    function syncCurtain() {
      cancelAnimationFrame(frame);
      frame = 0;
      films.toggleAttribute('data-curtain', !reduce.matches);
      if (!reduce.matches) paintCurtain();
    }

    // Keep a link reached by keyboard on the exposed side of the curtain.
    films.addEventListener('focusin', ({target}) => {
      if (reduce.matches || !target.matches(':focus-visible')) return;
      cancelAnimationFrame(frame);
      const progress = paintCurtain();
      const stageBounds = stage.getBoundingClientRect();
      const edge = stageBounds.bottom - stageBounds.height * progress;
      const bounds = target.getBoundingClientRect();
      const front = residence.contains(target);
      if (front ? bounds.bottom <= edge : bounds.top >= edge) return;
      const end = front ? 0 : films.offsetHeight - stage.offsetHeight;
      window.scrollBy({top:films.getBoundingClientRect().top + end, behavior:'instant'});
      scheduleCurtain();
    });

    addEventListener('scroll', scheduleCurtain, {passive:true});
    addEventListener('resize', scheduleCurtain);
    addEventListener('pageshow', scheduleCurtain);
    new ResizeObserver(scheduleCurtain).observe(stage);
    reduce.addEventListener('change', syncCurtain);
    syncCurtain();
  }
})();
