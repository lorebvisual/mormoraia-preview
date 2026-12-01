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

    let frameId = 0;
    function paintFeature() {
      frameId = 0;
      if (reduce.matches) return;
      const height = innerHeight;
      const region = feature.getBoundingClientRect();
      if (region.bottom < 0 || region.top > height) return;
      const desktop = desktopBooking.matches;
      const travel = smooth(clamp(scrollY / (height * .38)));
      for (const [index, frame] of frames.entries()) {
        const bounds = frame.getBoundingClientRect();
        if (desktop) {
          const progress = clamp((height - bounds.top) / (height + bounds.height));
          const offset = travel * phase(progress, .18, .90) * (index ? 1 : -1) * Math.min(64, bounds.height * .08);
          const pan = travel * (progress - .5) * Math.min(152, bounds.height * .20);
          frame.style.setProperty('--feature-shift', offset + 'px');
          frame.style.setProperty('--feature-pan', pan + 'px');
          frame.style.setProperty('--feature-zoom', 1 + 2 * Math.abs(pan) / bounds.height + .025 * travel);
        } else {
          const progress = smooth(clamp((height * .68 - bounds.top) / (height * .48)));
          frame.style.setProperty('--feature-scale', .6 + .4 * progress);
        }
      }
      if (!desktop) {
        const progress = smooth(clamp((height * .85 - copy.getBoundingClientRect().top) / (height * .29)));
        copy.style.setProperty('--feature-copy-opacity', progress);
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
    main.querySelectorAll('.experience-showcase .discovery-card').forEach((card, index) => {
      reveal(card, index < 2 ? .96 + index * .16 : .14, 'discovery-card-enter', card);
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
      const stops = positions();
      return stops.reduce((nearest, stop, frame) =>
        Math.abs(stop - viewport.scrollLeft) < Math.abs(stops[nearest] - viewport.scrollLeft) ? frame : nearest, 0);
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
      if (stacked() || pointer?.dragging) return;
      const frame = frameAtCurrentPosition();
      requested = null;
      updateSlide(logicalIndex(frame));
      if (loops && frame !== originalFrame(index)) moveTo(originalFrame(index), true);
    }
    function advance(direction) {
      if (stacked()) return;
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
      updateSlide(target);
      moveTo(originalFrame(target), true);
    }
    function sync() {
      requested = null;
      viewport.tabIndex = stacked() ? -1 : 0;
      updateSlide(index);
      if (!stacked()) moveTo(originalFrame(index), true);
      lastWidth = viewport.clientWidth;
    }

    viewport.addEventListener('scroll', () => {
      if (stacked()) return;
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
      if (event.pointerType !== 'mouse' || event.button !== 0 || stacked() || event.target.closest('a,button')) return;
      pointer = {id:event.pointerId,x:event.clientX,y:event.clientY,left:viewport.scrollLeft,dragging:false};
    });
    viewport.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' || stacked()) return;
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

    desktopBooking.addEventListener('change', () => { hideCursor();sync(); });
    new ResizeObserver(() => { if (viewport.clientWidth !== lastWidth) sync(); }).observe(viewport);
    if (isExperienceShowcase) {
      addEventListener('hashchange', selectHash);
      addEventListener('experience-select', selectHash);
    }
    sync();
    selectHash();
  }

  main.querySelectorAll('.discovery-carousel').forEach(mountCarousel);
})();
