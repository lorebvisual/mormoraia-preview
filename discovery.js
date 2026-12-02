(() => {
  const main = node(1780);
  presentHero(main);

  function revealHeading(heading, delay = 0, trigger = heading) {
    [...heading.children].forEach((line, index) => {
      reveal(line, delay + index * .14, 'stay-heading-reveal', trigger);
    });
  }

  const feature = main.querySelector('.experience-feature');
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

    let frameId = 0, lastMobileY = -1;
    const mobileProgress = frames.map(() => 0);
    function paintMobileFeature(height) {
      const y = scrollY;
      const bounds = frames.map(frame => frame.getBoundingClientRect());
      const photoTravel = height * .38;
      const spaStart = Math.max(0, y + bounds[0].top - height * .76);
      const copyStart = Math.max(spaStart + photoTravel * .8, y + copy.getBoundingClientRect().top - height * .8);
      const copyEnd = copyStart + height * .24;
      const estateStart = Math.max(copyEnd - height * .04, y + bounds[1].top - height * .72);
      const starts = [spaStart, estateStart];
      const mobile = compact.matches;
      const movingDown = y > lastMobileY;
      if (mobile) lastMobileY = y;

      frames.forEach((frame, index) => {
        const progress = phase(y, starts[index], starts[index] + photoTravel);
        let scale = .6 + .4 * progress;
        if (mobile) {
          if (movingDown) mobileProgress[index] = Math.max(mobileProgress[index], progress);
          const small = Math.min(1, 128 / bounds[index].height);
          scale = small + (1 - small) * mobileProgress[index];
        }
        frame.style.setProperty('--feature-scale', scale);
      });
      copy.style.setProperty('--feature-copy-opacity', phase(y, copyStart, copyEnd));
    }
    function paintFeature() {
      frameId = 0;
      if (reduce.matches) return;
      const height = innerHeight;
      const region = feature.getBoundingClientRect();
      const photosStillGrowing = compact.matches && mobileProgress.some(progress => progress < 1);
      if (region.top > height || (region.bottom < 0 && !photosStillGrowing)) return;
      if (!desktopBooking.matches) {
        paintMobileFeature(height);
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
    reveal(detail.querySelector('.experience-back'), 0, 'reveal', detail);
    revealHeading(detail.querySelector('h1'), .14, detail);
    reveal(detail.querySelector('.discovery-copy'), 1.05, 'reveal', detail);
    reveal(detail.querySelector('.experience-detail-facts'), 1.25, 'reveal', detail);
    reveal(detail.querySelector('.experience-detail-actions'), 1.45, 'reveal', detail);
  }

  function closestSlide(stops, left) {
    return stops.reduce((nearest, stop, index) =>
      Math.abs(stop - left) < Math.abs(stops[nearest] - left) ? index : nearest, 0);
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
    const fullscreen = () => !isFilmstrip && !desktopBooking.matches;
    const pageCarousel = isExperienceShowcase ? mountPageCarousel(root, viewport, slides, updateSlide) : null;
    const manualScroll = () => !stacked() && !pageCarousel?.active();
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
      if (stacked()) return;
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
      if (target === -1 || stacked()) return;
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
      viewport.tabIndex = stacked() ? -1 : 0;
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
      if (event.defaultPrevented || !['ArrowLeft','ArrowRight'].includes(event.key) || stacked()) return;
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
      reduce.addEventListener('change', syncMode);
      addEventListener('hashchange', selectHash);
      addEventListener('experience-select', selectHash);
    }
    sync();
    selectHash();
  }

  function alignMobileDeckOnEntry(deck) {
    let restingTop, aligned;
    function reset() {
      restingTop = deck.getBoundingClientRect().top;
      aligned = Math.abs(restingTop) <= 1;
    }
    function alignAfterScroll() {
      if (desktopBooking.matches || reduce.matches || document.documentElement.classList.contains('menu-open') ||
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
