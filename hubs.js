(() => {
  const main = node(1780);
  const introMark = document.querySelector('.offer-intro-mark img');
  presentHero(main, introMark?.currentSrc);

  const films = main.querySelector('.stay-hub-films');
  if (films) {
    films.querySelectorAll('video').forEach(playWhenVisible);
    mountScrollCurtains(films);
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

})();
