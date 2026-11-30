(() => {
  const hero = node(986);
  const image = hero.querySelector('.stay-hero-media');
  const intro = document.querySelector('.experience-intro');
  const list = document.querySelector('.experience-list');
  const cards = [...list.querySelectorAll('.experience-scene')];
  const pending = new Map();
  const desktop = matchMedia('(width > 1024px)');
  const updateIntro = trackEditorialIntro(document.getElementById('experience-intro-title'));
  let frame = 0;

  const mobilePoster = hero.querySelector('picture source');
  presentHero(hero, compact.matches ? mobilePoster.srcset : image.src);
  document.documentElement.classList.add('experience-scroll');

  function setupCards() {
    for (const card of cards) {
      const body = card.querySelector('.experience-card');
      body.classList.toggle('alternating-card-entrance', compact.matches && !reduce.matches);
      if (compact.matches && !reduce.matches && !body.classList.contains('seen')) pending.set(card, body);
      else pending.delete(card);
    }
    schedule();
  }

  function paint() {
    frame = 0;
    const height = innerHeight;
    updateIntro(height);
    updateHeroBooking(desktop.matches ? scrollY : 0, height);
    paintCardEntrances(pending, height);

    if (!desktop.matches || reduce.matches) return;
    const introBox = intro.getBoundingClientRect();
    const overlap = introBox.bottom - list.getBoundingClientRect().top;
    const shade = smooth(clamp(overlap / Math.min(introBox.height, height * .54)));
    intro.parentElement.style.setProperty('--experience-overlap', shade);
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  compact.addEventListener('change', setupCards);
  reduce.addEventListener('change', setupCards);
  setupCards();
})();
