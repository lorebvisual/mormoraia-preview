(() => {
  const page = document.querySelector('.offer-page');
  const intro = page.querySelector('.offer-page-intro');
  const lead = page.querySelector('.offer-lead');
  const leadPhoto = lead.querySelector('.offer-lead-photo');
  const infoCopy = page.querySelector('.offer-info-copy');
  const steps = [...infoCopy.querySelectorAll('.offer-step')];
  const introCopy = intro.querySelector('.offer-intro-copy');
  const introButton = intro.querySelector('.offer-package-button');

  presentHero(page, leadPhoto.querySelector('img').currentSrc);
  [...intro.querySelector('.offer-page-title').children].forEach((line,index) => {
    reveal(line, index * .14, 'stay-heading-reveal', intro);
  });
  reveal(intro.querySelector('.offer-page-rule'), .88, 'line', intro);
  reveal(introCopy, .9, 'offer-intro-cta', intro);
  reveal(introButton, 1.04, 'offer-intro-cta', intro);
  revealInOrder([
    {anchor:intro, after:0},
    {element:introCopy, anchor:introCopy, after:1870},
    {element:introButton, anchor:introButton, after:640}
  ], 'offer-compact-intro-fade');
  reveal(leadPhoto, 0, 'offer-curtain', lead);
  reveal(lead.querySelector('p'), 1.68, 'offer-lead-caption', lead);

  const disclosures = [...infoCopy.querySelectorAll('.offer-step-toggle')].map(button => {
    const content = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => {
      const expanded = button.getAttribute('aria-expanded') === 'false';
      button.setAttribute('aria-expanded', expanded);
      content.hidden = !expanded;
      content.classList.toggle('offer-disclosure-open', expanded);
    });
    return {button, content};
  });
  function syncDisclosures() {
    for (const {button, content} of disclosures) {
      content.hidden = desktopBooking.matches && button.getAttribute('aria-expanded') === 'false';
    }
  }
  syncDisclosures();
  infoCopy.dataset.disclosures = '';
  desktopBooking.addEventListener('change', syncDisclosures);

  const cues = steps.flatMap((step, index) => {
    const heading = step.querySelector('.offer-step-title');
    const content = step.querySelector('.offer-step-content');
    return [
      {element:heading, anchor:heading, after:index ? 460 : 0},
      {element:content, anchor:heading, after:420}
    ];
  });
  const infoButton = infoCopy.querySelector('.offer-info-book');
  cues.push({element:infoButton, anchor:infoButton, after:460});
  revealInOrder(cues, 'offer-info-entry');
})();
