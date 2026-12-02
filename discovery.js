(() => {
  const main = node(1780);
  const feature = main.querySelector('.experience-feature');
  const openingImage = feature?.querySelector('.experience-feature-spa img');
  presentHero(main, compact.matches ? openingImage?.currentSrc : undefined);

  function revealHeading(heading, delay = 0, trigger = heading) {
    [...heading.children].forEach((line, index) => {
      reveal(line, delay + index * .14, 'stay-heading-reveal', trigger);
    });
  }

  function revealFeatureWords(copy) {
    let order = 0;
    for (const sentence of copy.children) {
      const words = sentence.textContent.split(/(\s+)/).map(part => {
        if (!part.trim()) return part;
        const word = document.createElement('span');
        word.className = 'experience-feature-word';
        word.textContent = part;
        word.style.setProperty('--delay', .35 + order++ * .042 + 's');
        return word;
      });
      sentence.replaceChildren(...words);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .55) return;
      copy.classList.add('experience-words-visible');
      observer.disconnect();
    }, {rootMargin:'0px 0px -64px 0px',threshold:.55});
    observer.observe(copy);
  }

  if (feature) {
    const title = feature.querySelector('.experience-feature-title');
    const copy = feature.querySelector('.experience-feature-copy');
    const frames = [...feature.querySelectorAll('.experience-feature-frame')];
    frames.forEach((frame, index) => {
      reveal(frame.firstElementChild, 0, 'feature-curtain', frame);
      reveal(index === 0 ? title : copy, .06, 'feature-fade', frame);
    });
    revealHeading(title, 0);
    feature.dataset.featureMotion = '';

    function syncFeatureWords() {
      if (compact.matches && !copy.querySelector('.experience-feature-word')) revealFeatureWords(copy);
    }
    syncFeatureWords();
    compact.addEventListener('change', syncFeatureWords);

    let frameId = 0;
    function paintTabletFeature(height) {
      const y = scrollY;
      const bounds = frames.map(frame => frame.getBoundingClientRect());
      const photoTravel = height * .38;
      const spaStart = Math.max(0, y + bounds[0].top - height * .76);
      const copyStart = Math.max(spaStart + photoTravel * .8, y + copy.getBoundingClientRect().top - height * .8);
      const copyEnd = copyStart + height * .24;
      const estateStart = Math.max(copyEnd - height * .04, y + bounds[1].top - height * .72);
      const starts = [spaStart, estateStart];

      frames.forEach((frame, index) => {
        const progress = phase(y, starts[index], starts[index] + photoTravel);
        frame.style.setProperty('--feature-scale', .6 + .4 * progress);
      });
      copy.style.setProperty('--feature-copy-opacity', phase(y, copyStart, copyEnd));
    }
    function paintFeature() {
      frameId = 0;
      if (compact.matches || reduce.matches) return;
      const height = innerHeight;
      const region = feature.getBoundingClientRect();
      if (region.top > height || region.bottom < 0) return;
      if (!desktopBooking.matches) {
        paintTabletFeature(height);
        return;
      }
      const travel = smooth(clamp(scrollY / (height * .38)));
      for (const [index, frame] of frames.entries()) {
        const bounds = frame.getBoundingClientRect();
        const progress = clamp((height - bounds.top) / (height + bounds.height));
        const offset = travel * phase(progress, .18, .90) * (index ? 1 : -1) * Math.min(64, bounds.height * .08);
        const pan = travel * (progress - .5) * Math.min(152, bounds.height * .20);
        frame.style.setProperty('--feature-shift', offset + 'px');
        frame.style.setProperty('--feature-pan', pan + 'px');
        frame.style.setProperty('--feature-zoom', 1 + 2 * Math.abs(pan) / bounds.height + .025 * travel);
      }
    }
    function scheduleFeature() {
      if (!frameId) frameId = requestAnimationFrame(paintFeature);
    }
    addEventListener('scroll', scheduleFeature, {passive:true});
    addEventListener('resize', scheduleFeature);
    addEventListener('pageshow', scheduleFeature);
    document.fonts.ready.then(scheduleFeature);
    compact.addEventListener('change', scheduleFeature);
    desktopBooking.addEventListener('change', scheduleFeature);
    reduce.addEventListener('change', scheduleFeature);
    scheduleFeature();

    const heading = main.querySelector('.experience-showcase > .discovery-heading');
    revealHeading(heading);
    const carouselEntrance = new IntersectionObserver((entries, observer) => {
      for (const {target, isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add('seen');
        observer.unobserve(target);
      }
    });
    main.querySelectorAll('.experience-showcase .discovery-card').forEach((card, index) => {
      card.classList.add('discovery-card-enter');
      if (index === 1) card.style.setProperty('--delay', '.16s');
      carouselEntrance.observe(card);
    });
  }

  const offers = main.querySelector('.offers-discovery-intro');
  if (offers) {
    revealHeading(offers.querySelector('h1'), 0, offers);
    offers.querySelectorAll('p').forEach((paragraph, index) => reveal(paragraph, 1 + .2 * index, 'reveal', offers));
  }

  const detail = main.querySelector('.experience-detail-intro');
  if (detail) {
    const copy = detail.querySelector(':scope > .discovery-copy');
    const facts = detail.querySelector('.experience-detail-facts');
    const actions = detail.querySelector('.experience-detail-actions');
    reveal(detail.querySelector('.experience-back'), 0, 'reveal', detail);
    revealHeading(detail.querySelector('h1'), .14, detail);
    reveal(copy, 1.05, 'reveal', detail);
    reveal(facts, 1.25, 'reveal', detail);
    reveal(actions, 1.45, 'reveal', detail);
    if (typeof revealInOrder === 'function') {
      revealInOrder([
        {anchor:detail, after:0},
        {element:copy, anchor:copy, after:1240},
        {element:facts, anchor:facts, after:580},
        {element:actions, anchor:actions, after:580}
      ], 'experience-intro-fade');
    }
  }

  function closestSlide(stops, left) {
    return stops.reduce((nearest, stop, index) =>
      Math.abs(stop - left) < Math.abs(stops[nearest] - left) ? index : nearest, 0);
  }

  function mountExperienceList(showcase, cards) {
    const introStart = new WeakMap();
    const photoCue = 960;
    const observer = new IntersectionObserver(entries => {
      if (!compact.matches || reduce.matches) return;
      for (const {target, isIntersecting, time} of entries) {
        if (!isIntersecting) continue;
        const card = target.closest('.discovery-card');
        if (!introStart.has(card)) {
          const copy = card.querySelector('.discovery-card-copy');
          introStart.set(card, time);
          copy.classList.add('experience-copy-visible');
          observer.unobserve(copy);
        }
        if (!target.matches('.discovery-photo')) continue;
        // Wait for the text sequence and for the photo to reach the viewport.
        const delay = Math.max(0, photoCue - (time - introStart.get(card)));
        target.style.setProperty('--experience-photo-delay', delay + 'ms');
        target.classList.add('experience-photo-visible');
        observer.unobserve(target);
      }
    }, {rootMargin:'0px 0px -8% 0px'});

    function sync() {
      const active = compact.matches && !reduce.matches;
      showcase.toggleAttribute('data-list-motion', active);
      if (!active) {
        observer.disconnect();
        return;
      }
      for (const card of cards) {
        if (!introStart.has(card)) observer.observe(card.querySelector('.discovery-card-copy'));
        const photo = card.querySelector('.discovery-photo');
        if (!photo.classList.contains('experience-photo-visible')) observer.observe(photo);
      }
    }
    compact.addEventListener('change', sync);
    reduce.addEventListener('change', sync);
    sync();
  }

  function mountPageCarousel(root, viewport, slides, updateSlide) {
    const runway = document.createElement('div');
    runway.className = 'experience-scroll-runway';
    viewport.before(runway);
    runway.append(viewport);
    const active = () => desktopBooking.matches && !reduce.matches;
    let distance = 0, pinTop = 0, stops = [], frame = 0, visibleSlide = -1;

    function paint() {
      if (!active()) return;
      const offset = Math.max(0, Math.min(distance, pinTop - runway.getBoundingClientRect().top));
      if (Math.abs(viewport.scrollLeft - offset) > .5) viewport.scrollLeft = offset;
      const next = closestSlide(stops, offset);
      if (visibleSlide === next) return;
      visibleSlide = next;
      updateSlide(next);
    }

    function schedule() {
      if (!active() || frame) return;
      frame = requestAnimationFrame(() => { frame = 0; paint(); });
    }

    function measure() {
      if (!active()) return;
      const available = innerHeight - viewport.offsetHeight;
      // On short screens, let the card scroll far enough to show its button before pinning.
      pinTop = Math.min(available / 2, available);
      distance = viewport.scrollWidth - viewport.clientWidth;
      const first = slides[0].offsetLeft;
      stops = slides.map(slide => slide.offsetLeft - first);
      runway.style.setProperty('--experience-pin-top', pinTop + 'px');
      runway.style.setProperty('--experience-scroll-distance', distance + 'px');
      paint();
    }

    function sync() {
      root.toggleAttribute('data-scroll-carousel', active());
      visibleSlide = -1;
      measure();
    }

    function select(index) {
      const entry = scrollY + runway.getBoundingClientRect().top - pinTop;
      scrollTo({top:entry + Math.min(distance, stops[index]), behavior:'instant'});
      paint();
    }

    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', measure);
    addEventListener('pageshow', schedule);
    viewport.addEventListener('scroll', schedule, {passive:true});
    viewport.addEventListener('focusin', event => {
      if (!active() || !event.target.matches(':focus-visible')) return;
      const next = slides.indexOf(event.target.closest('.discovery-card'));
      if (next !== -1 && next !== visibleSlide) select(next);
    });
    return {active, measure, select, sync};
  }

  function mountCarousel(root) {
    const viewport = root.querySelector('.discovery-viewport');
    const track = root.querySelector('.discovery-track');
    const slides = [...track.children];
    const isFilmstrip = root.classList.contains('experience-filmstrip');
    const isExperienceShowcase = root.classList.contains('experience-showcase');
    const loops = isFilmstrip || isExperienceShowcase;
    const stackedOnDesktop = root.classList.contains('offers-showcase');
    const counter = root.querySelector('[data-slide-current]');
    const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
    let index = 0, requested = null, settleTimer = 0, pointer = null;
    let cursor = null, lastWidth = 0;

    function cloneSlides(side) {
      return slides.map(slide => {
        const clone = slide.cloneNode(true);
        clone.removeAttribute('id');
        clone.setAttribute('aria-hidden', 'true');
        clone.classList.remove('discovery-card-enter');
        clone.classList.add('discovery-loop-copy', side);
        clone.querySelectorAll('a,button').forEach(control => { control.tabIndex = -1; });
        return clone;
      });
    }
    if (loops) {
      track.prepend(...cloneSlides('is-leading'));
      track.append(...cloneSlides('is-trailing'));
    }
    root.classList.toggle('is-centered-opening', isExperienceShowcase);
    const frames = [...track.children];
    const stacked = () => stackedOnDesktop && desktopBooking.matches;
    const experienceList = () => isExperienceShowcase && compact.matches;
    const fullscreen = () => !isFilmstrip && !desktopBooking.matches && !experienceList();
    const pageCarousel = isExperienceShowcase ? mountPageCarousel(root, viewport, slides, updateSlide) : null;
    const manualScroll = () => !stacked() && !experienceList() && !pageCarousel?.active();
    const logicalIndex = frame => loops ? frame % slides.length : frame;
    const originalFrame = slide => slide + (loops ? slides.length : 0);

    function positions() {
      const box = viewport.getBoundingClientRect();
      const inset = isFilmstrip ? parseFloat(getComputedStyle(viewport).getPropertyValue('--strip-inset')) || 0 : 0;
      return frames.map(slide => {
        const rect = slide.getBoundingClientRect();
        const alignment = isFilmstrip ? inset : (box.width - rect.width) / 2;
        return viewport.scrollLeft + rect.left - box.left - alignment;
      });
    }
    function frameAtCurrentPosition() {
      return closestSlide(positions(), viewport.scrollLeft);
    }
    function updateSlide(next) {
      index = next;
      if (counter && counter.textContent !== String(next + 1)) counter.textContent = String(next + 1);
      slides.forEach((slide, i) => { slide.inert = fullscreen() && i !== next; });
    }
    function moveTo(frame, instant = false) {
      viewport.scrollTo({left:positions()[frame],behavior:instant || reduce.matches ? 'instant' : 'smooth'});
    }
    function settle() {
      if (!manualScroll() || pointer?.dragging) return;
      const frame = frameAtCurrentPosition();
      requested = null;
      updateSlide(logicalIndex(frame));
      if (loops && frame !== originalFrame(index)) moveTo(originalFrame(index), true);
    }
    function advance(direction) {
      if (stacked() || experienceList()) return;
      if (pageCarousel?.active()) {
        pageCarousel.select(Math.max(0, Math.min(slides.length - 1, index + direction)));
        return;
      }
      root.classList.remove('is-centered-opening');
      const previous = requested ?? frameAtCurrentPosition();
      const candidate = previous + direction;
      requested = (candidate + frames.length) % frames.length;
      moveTo(requested, candidate !== requested);
    }
    function selectHash() {
      const target = slides.findIndex(slide => slide.id && '#' + slide.id === location.hash);
      if (target === -1 || stacked() || experienceList()) return;
      if (target !== 0) root.classList.remove('is-centered-opening');
      if (pageCarousel?.active()) {
        pageCarousel.select(target);
        return;
      }
      updateSlide(target);
      moveTo(originalFrame(target), true);
    }
    function sync() {
      requested = null;
      viewport.tabIndex = stacked() || experienceList() ? -1 : 0;
      updateSlide(index);
      pageCarousel?.sync();
      if (manualScroll()) moveTo(originalFrame(index), true);
      lastWidth = viewport.clientWidth;
    }

    viewport.addEventListener('scroll', () => {
      if (!manualScroll()) return;
      if (viewport.clientWidth !== lastWidth) {
        sync();
        return;
      }
      const current = frameAtCurrentPosition();
      if (current !== originalFrame(0)) root.classList.remove('is-centered-opening');
      updateSlide(logicalIndex(current));
      clearTimeout(settleTimer);
      settleTimer = setTimeout(settle, 145);
    }, {passive:true});
    viewport.addEventListener('scrollend', settle);
    viewport.addEventListener('wheel', () => { requested = null; }, {passive:true});
    viewport.addEventListener('keydown', event => {
      if (event.defaultPrevented || !['ArrowLeft','ArrowRight'].includes(event.key) || stacked() || experienceList()) return;
      event.preventDefault();
      advance(event.key === 'ArrowLeft' ? -1 : 1);
    });
    root.querySelectorAll('[data-slide-step]').forEach(button => {
      button.addEventListener('click', () => advance(Number(button.dataset.slideStep)));
    });

    function cursorDirection(x) {
      const box = viewport.getBoundingClientRect();
      return x < box.left + box.width / 2 ? -1 : 1;
    }
    function onPhoto(target) {
      return target.closest(isFilmstrip ? '.discovery-frame img' : '.discovery-photo');
    }
    function hideCursor() {
      cursor?.classList.remove('is-visible');
      viewport.classList.remove('has-carousel-cursor');
    }
    addEventListener('scroll', hideCursor, {passive:true});
    viewport.addEventListener('pointerdown', event => {
      requested = null;
      if (event.pointerType !== 'mouse' || event.button !== 0 || !manualScroll() || event.target.closest('a,button')) return;
      pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,dragging:false};
    });
    viewport.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || !manualScroll()) return;
      const dx = pointer ? event.clientX - pointer.x : 0;
      if (pointer?.id === event.pointerId && Math.abs(dx) > 5 && !pointer.dragging) {
        pointer.dragging = true;
        viewport.setPointerCapture(event.pointerId);
        viewport.classList.add('is-dragging');
      }
      if (pointer?.dragging) {
        viewport.scrollLeft = pointer.left - dx;
        hideCursor();
        return;
      }
      if (!desktopBooking.matches || !finePointer.matches || !onPhoto(event.target)) {
        hideCursor();
        return;
      }
      if (!cursor) {
        cursor = document.createElement('img');
        cursor.className = 'discovery-cursor';
        cursor.alt = '';
        cursor.src = 'assets/187b4.svg';
        document.body.append(cursor);
      }
      cursor.style.left = event.clientX + 'px';
      cursor.style.top = event.clientY + 'px';
      cursor.classList.toggle('is-previous', cursorDirection(event.clientX) < 0);
      cursor.classList.add('is-visible');
      viewport.classList.add('has-carousel-cursor');
    });
    function releasePointer(event) {
      if (pointer?.id !== event.pointerId) return;
      const wasClick = !pointer.dragging && Math.abs(event.clientY - pointer.y) < 6 &&
        event.type === 'pointerup' && onPhoto(event.target);
      pointer = null;
      viewport.classList.remove('is-dragging');
      if (wasClick && desktopBooking.matches) advance(cursorDirection(event.clientX));
      else settle();
    }
    viewport.addEventListener('pointerleave', () => {
      hideCursor();
      if (!pointer?.dragging) pointer = null;
    });
    viewport.addEventListener('dragstart', event => { if (!event.target.closest('a')) event.preventDefault(); });
    for (const event of ['pointerup','pointercancel','lostpointercapture']) viewport.addEventListener(event, releasePointer);

    function syncMode() {
      hideCursor();
      pointer = null;
      viewport.classList.remove('is-dragging');
      sync();
    }
    desktopBooking.addEventListener('change', syncMode);
    new ResizeObserver(() => {
      if (viewport.clientWidth !== lastWidth) sync();
      else pageCarousel?.measure();
    }).observe(viewport);
    if (isExperienceShowcase) {
      compact.addEventListener('change', syncMode);
      reduce.addEventListener('change', syncMode);
      addEventListener('hashchange', selectHash);
      addEventListener('experience-select', selectHash);
      mountExperienceList(root, slides);
    }
    sync();
    selectHash();
  }

  function alignMobileDeckOnEntry(deck) {
    const isExperienceShowcase = deck.classList.contains('experience-showcase');
    let restingTop, aligned;
    function reset() {
      restingTop = deck.getBoundingClientRect().top;
      aligned = Math.abs(restingTop) <= 1;
    }
    function alignAfterScroll() {
      if (desktopBooking.matches || (isExperienceShowcase && compact.matches) || reduce.matches ||
          document.documentElement.classList.contains('menu-open') ||
          (window.visualViewport?.scale ?? 1) > 1) {
        reset();
        return;
      }

      const {top, bottom} = deck.getBoundingClientRect();
      const previousTop = restingTop;
      restingTop = top;
      const captureDistance = Math.min(140, innerHeight * .18);
      // A new approach starts beyond the entry band or after passing the whole deck.
      if (top > captureDistance || bottom <= 0) {
        aligned = false;
        return;
      }
      const distance = Math.abs(top);
      if (distance <= 1) {
        aligned = true;
        return;
      }
      const approaching = Math.abs(previousTop) > distance || Math.sign(previousTop) !== Math.sign(top);
      if (aligned || !approaching || distance > captureDistance) return;
      aligned = true;
      scrollBy({top, behavior:'smooth'});
    }

    addEventListener('pageshow', reset);
    compact.addEventListener('change', reset);
    desktopBooking.addEventListener('change', reset);
    reduce.addEventListener('change', reset);
    reset();

    if ('onscrollend' in document) {
      document.addEventListener('scrollend', event => {
        if (event.target === document) alignAfterScroll();
      });
      return;
    }

    // Older mobile browsers need to wait for both the finger and the coast.
    let timer, touching = false, pending = false;
    function waitForRest() {
      clearTimeout(timer);
      if (!pending || touching) return;
      timer = setTimeout(() => {
        pending = false;
        alignAfterScroll();
      }, 150);
    }
    addEventListener('scroll', () => {
      pending = true;
      waitForRest();
    }, {passive:true});
    for (const event of ['touchstart','touchend','touchcancel']) {
      addEventListener(event, ({touches}) => {
        touching = touches.length > 0;
        waitForRest();
      }, {passive:true});
    }
  }

  main.querySelectorAll('.discovery-carousel').forEach(mountCarousel);
  const fullscreenDeck = main.querySelector('.experience-showcase,.offers-showcase');
  if (fullscreenDeck) alignMobileDeckOnEntry(fullscreenDeck);
})();
