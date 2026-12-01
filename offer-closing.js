(() => {
  const section = document.querySelector('.offer-closing');
  if (!section || reduce.matches) return;
  const title = section.querySelector('h2');
  const copy = section.querySelector('p');
  const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
  const words = [];
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  for (const node of textNodes) {
    const fragment = document.createDocumentFragment();
    for (const piece of node.data.split(/(\s+)/)) {
      if (!piece.trim()) {
        fragment.append(piece);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'offer-closing-word';
      word.textContent = piece;
      words.push(word);
      fragment.append(word);
    }
    node.replaceWith(fragment);
  }

  section.dataset.motion = '';
  let frame = 0;
  let previous = -1;
  function paint() {
    frame = 0;
    if (!section.getClientRects().length) return;
    const height = window.visualViewport?.height ?? innerHeight;
    const progress = clamp((height * .94 - title.getBoundingClientRect().top) / (height * .65));
    if (progress <= previous) return;
    previous = progress;
    section.style.setProperty('--closing-title', phase(progress, 0, .28));
    words.forEach((word, index) => {
      const start = .24 + .62 * index / Math.max(1, words.length - 1);
      word.style.setProperty('--closing-word', phase(progress, start, start + .14));
    });
  }

  function schedule() {
    if (!frame && previous < 1) frame = requestAnimationFrame(paint);
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  paint();
})();
