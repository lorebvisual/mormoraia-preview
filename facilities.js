for (const section of document.querySelectorAll('.stay-facilities')) {
  const content = section.querySelector('.stay-facilities-content');
  [...content.children].forEach((element, index) =>
    reveal(element, index * .2, 'reveal', content));

  let setPrevious;
  for (const button of section.querySelectorAll('.stay-facility-toggle')) {
    const description = document.getElementById(button.getAttribute('aria-controls'));
    const setExpanded = mountDisclosure(button, description);
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') === 'true';
      if (open) setPrevious?.(false);
      setPrevious = open ? setExpanded : undefined;
    });
  }
}
