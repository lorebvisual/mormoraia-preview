(() => {
  const page = document.querySelector('.offer-page');
  const intro = page.querySelector('.offer-page-intro');
  const lead = page.querySelector('.offer-lead');
  const leadPhoto = lead.querySelector('.offer-lead-photo');
  const infoCopy = page.querySelector('.offer-info-copy');
  const steps = [...infoCopy.querySelectorAll('.offer-step')];

  presentHero(page, leadPhoto.querySelector('img').currentSrc);
  [...intro.querySelector('.offer-page-title').children].forEach((line,index) => {
    reveal(line, index * .14, 'stay-heading-reveal', intro);
  });
  reveal(intro.querySelector('.offer-page-rule'), .88, 'line', intro);
  reveal(intro.querySelector('.offer-intro-copy'), .9, 'offer-intro-cta', intro);
  reveal(intro.querySelector('.offer-package-button'), 1.04, 'offer-intro-cta', intro);
  reveal(leadPhoto, 0, 'offer-curtain', lead);
  reveal(lead.querySelector('p'), 1.68, 'offer-lead-caption', lead);

  steps.forEach((step, index) => reveal(step, index * .18, 'offer-info-entry', step));
  reveal(infoCopy.querySelector('.offer-info-book'), .6, 'offer-info-entry', steps.at(-1));
})();
