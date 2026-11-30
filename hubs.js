(() => {
  const main = node(1780);
  const stayHub = document.documentElement.classList.contains('stay-hub');
  const introMark = document.querySelector('.offer-intro-mark img');
  const poster = stayHub && desktopBooking.matches ? document.getElementById('residence-film').poster : introMark?.currentSrc;
  presentHero(main, poster);

  if (stayHub) {
    setupAccommodations();
    let frame = 0;
    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        paintAccommodationOffset(innerHeight, 0);
      });
    }
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule);
    reduce.addEventListener('change', schedule);
    schedule();
    return;
  }

  for (const section of main.querySelectorAll('.offer-intro, .offer-card-copy')) {
    [...section.children].forEach((element, index) =>
      reveal(element, index * .18, element.classList.contains('stay-rule') ? 'line' : 'reveal', section));
  }
})();
