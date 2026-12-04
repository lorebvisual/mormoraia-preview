(() => {
  const desktopDropdownsEnabled = false;
  const shell = document.querySelector('.navigation');
  const mast = shell.querySelector('.masthead');
  const toggle = shell.querySelector('.burger');
  const menu = document.getElementById('estate-menu');
  const page = document.getElementById('n1780');
  const quick = shell.querySelector('.quick-links');
  const dropdown = shell.querySelector('.mast-dropdown');
  const quickLinks = quick.querySelectorAll('[data-nav-section]');
  const desktop = matchMedia('(width > 1024px)');
  const compact = matchMedia('(max-width:720px)');
  const desktopTopZone = 200;
  const menuContent = menu.querySelector('.menu-content');
  const menuItems = menuContent.querySelector('.menu-items');
  const menuFooter = menuContent.querySelector('.menu-footer');
  const menuGroups = new Map([...menuContent.querySelectorAll('[data-menu-group]')].map(row => {
    const key = row.dataset.menuGroup;
    const panel = document.getElementById('full-' + key);
    return [key, {key, row, title:row.querySelector('.menu-title'), panel, choices:panel.querySelector('.menu-choices')}];
  }));
  const sections = new Map();
  let currentGroup = null;
  let currentSection = null;
  let hoveredTitle = null;

  function setExpanded(control, panel, expanded) {
    control.setAttribute('aria-expanded', String(expanded));
    panel.inert = !expanded;
    panel.setAttribute('aria-hidden', String(!expanded));
  }

  function showGroup(group) {
    if (group === currentGroup) return;
    if (currentGroup) setExpanded(currentGroup.title, currentGroup.panel, false);
    currentGroup = group;
    if (group) setExpanded(group.title, group.panel, true);
    syncMenuPhoto();
  }
  function returnToMenu() {
    const title = currentGroup?.title;
    showGroup(null);
    title?.focus();
  }
  function syncMenuPhoto() {
    const preview = hoveredTitle?.dataset.menuPhoto ?? currentGroup?.key;
    if (desktop.matches && preview) menu.dataset.menuPhoto = preview;
    else delete menu.dataset.menuPhoto;
  }

  function markCurrentLink(link) {
    if (link.origin === location.origin && link.pathname === location.pathname && link.hash === location.hash) {
      link.setAttribute('aria-current', link.hash ? 'location' : 'page');
    }
  }

  function showDropdown(section) {
    if (section === currentSection || (section && (open || !desktop.matches || mast.inert))) return;
    if (currentSection) setExpanded(currentSection.link, currentSection.panel, false);
    currentSection = section;
    if (section) setExpanded(section.link, section.panel, true);
    mast.classList.toggle('dropdown-open', Boolean(section));
  }
  dropdown.hidden = !desktopDropdownsEnabled;
  if (desktopDropdownsEnabled) {
    const dropdownScrim = document.createElement('div');
    dropdownScrim.className = 'mast-dropdown-scrim';
    dropdownScrim.setAttribute('aria-hidden', 'true');
    mast.before(dropdownScrim);
    const dropdownClip = dropdown.firstElementChild;

    for (const link of quickLinks) {
      const key = link.dataset.navSection;
      const title = document.createElement('a');
      title.className = 'mast-dropdown-title';
      title.href = link.href;
      title.textContent = link.textContent;
      const list = menuGroups.get(key).choices.cloneNode(true);
      list.className = 'mast-dropdown-links';
      list.querySelectorAll('[data-drawer-only]').forEach(item => item.remove());
      list.querySelectorAll('a').forEach(markCurrentLink);
      const panel = document.createElement('div');
      panel.className = 'mast-dropdown-panel';
      panel.id = 'quick-' + key;
      link.setAttribute('aria-controls', panel.id);
      panel.append(title, list);
      dropdownClip.append(panel);
      setExpanded(link, panel, false);
      const section = {link,panel};
      sections.set(link, section);
      link.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') showDropdown(section);
      });
      link.addEventListener('keydown', event => {
        if (event.key !== 'ArrowDown') return;
        event.preventDefault();
        showDropdown(section);
        if (currentSection === section) list.querySelector('a').focus();
      });
    }

    // The backdrop follows the revealed height, including when a list wraps.
    new ResizeObserver(([entry]) => {
      mast.style.setProperty('--mast-dropdown-height', entry.contentRect.height + 'px');
    }).observe(dropdown);
    mast.addEventListener('pointerleave', event => {
      if (event.pointerType !== 'mouse') return;
      if (currentSection?.panel.contains(document.activeElement)) return;
      showDropdown(null);
    });
    document.addEventListener('focusin', event => {
      if (sections.has(event.target) || dropdown.contains(event.target)) return;
      showDropdown(null);
    });
    document.addEventListener('pointerdown', event => {
      if (!mast.contains(event.target)) showDropdown(null);
    });
  } else {
    for (const link of quickLinks) {
      link.removeAttribute('aria-expanded');
      link.removeAttribute('aria-controls');
    }
  }
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize[0].blockSize;
    shell.style.setProperty('--drawer-header-height', height + 'px');
  }).observe(mast, {box: 'border-box'});

  // The quick navigation uses the original lists. The full-screen menu lays out
  // the same destinations inline, with the additional choices from its design.
  const stay = menuGroups.get('stay');
  const experiences = menuGroups.get('experiences');
  const restaurant = menuGroups.get('restaurant');
  const winery = menuGroups.get('winery');
  const packages = menuGroups.get('offers');

  const [historicResidence, ilPalagio, stayPackages, wellness, facilities, gallery] = stay.choices.children;
  stay.choices.replaceChildren(historicResidence, ilPalagio, wellness, stayPackages);

  function menuChoice(label, href) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.textContent = label;
    link.href = href;
    item.append(link);
    return item;
  }
  const experienceLinks = new Map([...experiences.choices.children].map(item => [item.firstElementChild.getAttribute('href'), item]));
  const wineTasting = experienceLinks.get('experience-wine-tasting.html');
  const dinner = experienceLinks.get('experience-romantic-dinner.html');
  const sunset = experienceLinks.get('experience-sunset-aperitif.html');
  dinner.firstElementChild.textContent = 'Dinner for Two';
  sunset.firstElementChild.textContent = 'Sunset Aperitivo';
  experiences.choices.replaceChildren(
    wineTasting,
    experienceLinks.get('experience-cooking-class.html'),
    experienceLinks.get('experience-truffle-hunting.html'),
    experienceLinks.get('experience-elopement-wedding.html'),
    dinner, sunset, menuChoice('Stay Packages', packages.title.href)
  );
  const [bookTable, restaurantMenu] = restaurant.choices.querySelectorAll('a');
  bookTable.textContent = 'Book a table';
  restaurantMenu.textContent = 'Chef’s Creations';
  const shop = winery.choices.firstElementChild;
  winery.choices.replaceChildren(menuChoice('Winery', winery.title.href), wineTasting.cloneNode(true), shop);
  packages.title.textContent = 'Packages';

  for (const group of [stay, experiences, restaurant, winery]) {
    const {row, panel, choices} = group;
    const hub = group === stay || group === experiences ? group.title.href : null;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = group.title.className;
    button.textContent = group.title.textContent;
    button.id = panel.getAttribute('aria-labelledby');
    button.setAttribute('aria-controls', panel.id);
    group.title.replaceWith(button);
    group.title = button;
    button.dataset.menuPhoto = group.key;
    panel.firstElementChild.replaceChildren(choices);
    row.append(panel);
    setExpanded(button, panel, false);
    choices.querySelectorAll('a').forEach(markCurrentLink);
    button.addEventListener('click', () => {
      if (currentGroup === group && hub) {
        showMenu(false);
        location.assign(hub);
      } else {
        showGroup(currentGroup === group ? null : group);
      }
    });
    button.addEventListener('keydown', event => {
      if (event.key !== 'ArrowDown') return;
      event.preventDefault();
      showGroup(group);
      choices.querySelector('a').focus();
    });
  }
  packages.title.dataset.menuPhoto = 'packages';
  menuItems.querySelector(':scope > .menu-title').dataset.menuPhoto = 'our-story';
  for (const title of menuItems.querySelectorAll('.menu-title')) {
    title.addEventListener('pointerenter', event => {
      if (!desktop.matches || event.pointerType !== 'mouse') return;
      hoveredTitle = title;
      syncMenuPhoto();
    });
    title.addEventListener('pointerleave', () => {
      if (hoveredTitle !== title) return;
      hoveredTitle = null;
      syncMenuPhoto();
    });
  }

  const auxiliary = document.createElement('nav');
  auxiliary.className = 'menu-utility';
  auxiliary.setAttribute('aria-label', 'Visitor information');
  const galleryLink = gallery.firstElementChild;
  galleryLink.textContent = 'Photogallery';
  const policies = menuFooter.querySelector('.menu-bottom');
  auxiliary.append(galleryLink, facilities.firstElementChild, policies.querySelector('a'));
  const [faq, cookie, privacy] = policies.children;
  const credits = document.createElement('span');
  credits.textContent = 'Credits';
  credits.setAttribute('aria-disabled', 'true');
  policies.replaceChildren(faq, privacy, cookie, credits);
  const supportingLinks = document.createElement('div');
  supportingLinks.className = 'menu-supporting-links';
  supportingLinks.append(auxiliary, policies);
  menuFooter.prepend(supportingLinks);
  menuFooter.append(menuContent.querySelector('.menu-tagline'));
  menuContent.replaceChildren(menuItems);

  const menuBody = document.createElement('div');
  menuBody.className = 'menu-body';
  menuBody.append(menuContent, menuFooter);
  const photos = document.createElement('div');
  photos.className = 'menu-photos';
  photos.setAttribute('aria-hidden', 'true');
  for (const key of ['stay','experiences','restaurant','winery','our-story','packages']) {
    const photo = document.createElement('div');
    photo.dataset.menuPhoto = key;
    photos.append(photo);
  }
  menu.replaceChildren(photos, menuBody);

  desktop.addEventListener('change', () => {
    showDropdown(null);
    hoveredTitle = null;
    syncMenuPhoto();
    const focused = document.activeElement;
    if (open && menuBody.contains(focused)) focused.scrollIntoView({block:'nearest'});
  });

  const gentleHeader = matchMedia('(max-width:1024px) and (prefers-reduced-motion:no-preference)');
  let headerMotion = null;
  gentleHeader.addEventListener('change', () => headerMotion?.cancel());
  const languages = [...shell.querySelectorAll('.language')];
  let open = false;
  let lastScroll = 0;
  let frame = 0;

  function syncHeader() {
    frame = 0;
    if (open) return;
    const isDesktop = desktop.matches;
    // Clamp elastic overscroll so releasing at either edge is not a reversal.
    const y = Math.min(Math.max(0, scrollY), Math.max(0,document.scrollingElement.scrollHeight-innerHeight));
    const delta = y - lastScroll;
    const moved = Math.abs(delta) > 6;
    if (!isDesktop && y >= 6 && !moved) return;
    const wasAway = mast.classList.contains('away');
    const pastHeader = y > (isDesktop ? desktopTopZone : mast.offsetHeight);
    const away = isDesktop ? pastHeader && (moved ? delta > 0 : wasAway)
      : y >= 6 && delta > 0 && (pastHeader || wasAway);
    const wasSticky = mast.classList.contains('scrolled');
    // Keep the hero styling on the first downward exit. Use the white header on return.
    const sticky = isDesktop ? y > 0 && (wasSticky || (!away && delta < -6))
      : y >= 6 && (wasSticky || (!away && (pastHeader || wasAway)));
    const animate = gentleHeader.matches && wasAway !== away;
    let from;
    if (animate) {
      const style = getComputedStyle(mast);
      from = {transform:style.transform, opacity:style.opacity};
      headerMotion?.cancel();
    }
    mast.classList.toggle('scrolled',sticky);
    mast.classList.toggle('away',away);
    mast.inert = away;
    if (away) showDropdown(null);
    if (animate) {
      headerMotion = mast.animate([from, {
        transform:away?'translate3d(0,-102%,0)':'translate3d(0,0,0)',
        opacity:away?0:1
      }], {
        duration:away ? 640 : compact.matches ? 720 : 1800,
        easing:away?'ease-in-out':'cubic-bezier(.42,.02,.32,1)'
      });
    }
    if (!isDesktop || moved || y === 0) lastScroll = y;
  }
  function scheduleHeader() {
    if (!frame) frame = requestAnimationFrame(syncHeader);
  }
  addEventListener('scroll', scheduleHeader, {passive:true});
  addEventListener('resize', scheduleHeader);
  syncHeader();

  function showMenu(next, returnFocus = true) {
    if (next === open) return;
    open = next;
    if (open) showDropdown(null);
    else {
      hoveredTitle = null;
      showGroup(null);
      syncMenuPhoto();
    }
    headerMotion?.cancel();
    if (!open && returnFocus) toggle.focus({preventScroll:true});
    shell.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.setAttribute('aria-expanded', String(open));
    menu.inert = !open;
    menu.setAttribute('aria-hidden', String(!open));
    quick.inert = open;
    page.inert = open;
    if (open) {
      mast.inert = false;
      menuBody.scrollTop = menuContent.scrollTop = 0;
    } else syncHeader();
  }
  toggle.addEventListener('click', () => showMenu(!open));
  shell.querySelector('#back-to-top').addEventListener('click', () => showMenu(false, false), {capture:true});
  shell.addEventListener('click', event => {
    if (event.defaultPrevented) return;
    const anchor = event.target.closest('a');
    if (!anchor || (!open && !dropdown.contains(anchor))) return;
    if (open) showMenu(false);
    else {
      currentSection?.link.focus({preventScroll:true});
      showDropdown(null);
    }
    if (anchor.hash && anchor.origin === location.origin && anchor.pathname === location.pathname) {
      if (anchor.hash === location.hash && anchor.hash.startsWith('#experience-')) window.dispatchEvent(new Event('experience-select'));
      const destination = document.getElementById(anchor.hash.slice(1));
      const target = destination?.closest('.experience-anchors')?.parentElement || destination;
      if (target) {
        target.tabIndex = -1;
        target.focus({preventScroll:true});
      }
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (currentSection) {
        currentSection.link.focus({preventScroll:true});
        showDropdown(null);
      } else if (currentGroup) {
        returnToMenu();
      } else if (open) showMenu(false);
      return;
    }
    if (event.key !== 'Tab') return;
    // The dropdown is laid out beside the mast row but follows its trigger by keyboard.
    if (currentSection) {
      const {link, panel} = currentSection;
      const links = panel.querySelectorAll('a');
      const focused = document.activeElement;
      if (!event.shiftKey && focused === link) {
        event.preventDefault();
        links[0].focus();
      } else if (event.shiftKey && focused === links[0]) {
        event.preventDefault();
        link.focus();
      } else if (!event.shiftKey && focused === links[links.length - 1]) {
        event.preventDefault();
        (link.nextElementSibling || shell.querySelector('.mast-logo')).focus();
        showDropdown(null);
      }
      return;
    }
    if (!open) return;
    const items = [...shell.querySelectorAll('a[href],button')].filter(el =>
      !el.closest('[inert]') && el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
    if (event.shiftKey && document.activeElement === items[0]) {
      event.preventDefault(); items.at(-1).focus();
    } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
      event.preventDefault(); items[0].focus();
    }
  });
  for (const language of languages) language.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    for (const selector of languages) {
      selector.classList.toggle('italian', button.textContent === 'IT');
      for (const item of selector.querySelectorAll('button')) item.setAttribute('aria-pressed', String(item.textContent === button.textContent));
    }
  });
})();
