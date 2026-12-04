const node = id => document.getElementById('n' + id);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width:720px)');
const desktopBooking = matchMedia('(width > 1024px)');
const clamp = value => Math.min(1, Math.max(0, value));

function afterSiteOpening(callback) {
  if (document.documentElement.hasAttribute('data-site-opening')) {
    window.addEventListener('site-opening-reveal', callback, {once:true});
  } else callback();
}

// Observe the unmasked layout box. A closed clip-path can have no visible intersection.
const entrances = new Map();
const observer = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    for (const element of entrances.get(target)) element.classList.add('seen');
    observer.unobserve(target);
    entrances.delete(target);
  }
}, {rootMargin: '0px 0px -9% 0px', threshold: 0});

function reveal(element, delay = 0, type = 'reveal', trigger = element) {
  element.classList.add(type);
  element.style.setProperty('--delay', delay + 's');
  if (!entrances.has(trigger)) {
    entrances.set(trigger, []);
    afterSiteOpening(() => observer.observe(trigger));
  }
  entrances.get(trigger).push(element);
}

function revealInOrder(cues, type) {
  let next = 0;
  let lastStart;
  const sequenceObserver = new IntersectionObserver(([entry]) => {
    const bottom = entry.rootBounds?.bottom ?? innerHeight;
    const now = performance.now();
    while (next < cues.length && cues[next].anchor.getBoundingClientRect().top < bottom) {
      const {element, anchor, after} = cues[next++];
      lastStart = Math.max(now, (lastStart ?? now) + after);
      if (element) {
        element.style.setProperty('--sequence-delay', Math.round(lastStart - now) + 'ms');
        element.classList.add('sequence-seen');
      }
      sequenceObserver.unobserve(anchor);
    }
  }, {rootMargin:'0px 0px -9% 0px'});
  for (const {element, anchor} of cues) {
    element?.classList.add(type);
    afterSiteOpening(() => sequenceObserver.observe(anchor));
  }
}

function sequence(ids, step, trigger) {
  ids.forEach((id, i) => reveal(node(id), i * step, 'reveal', trigger));
}
const smooth = t => t*t*(3-2*t);
const phase = (progress,start,end) => smooth(clamp((progress-start)/(end-start)));

function mountScrollCurtains(stack) {
  const stage = stack.querySelector('.curtain-stage');
  const panels = [...stage.children];
  const curtains = panels.slice(0, -1);
  let frame = 0, panelHeight, pinTop, previous;

  curtains.forEach((panel, index) => {
    panel.style.setProperty('--curtain-layer', curtains.length - index);
  });

  function paint() {
    frame = 0;
    const progress = (pinTop - stack.getBoundingClientRect().top) / panelHeight;
    const position = Math.max(0, Math.min(curtains.length, progress));
    if (position !== previous) {
      curtains.forEach((panel, index) => {
        panel.style.setProperty('--curtain-progress', (clamp(position - index) * 100) + '%');
      });
      previous = position;
    }
    return position;
  }

  function schedule() {
    if (!reduce.matches && !frame) frame = requestAnimationFrame(paint);
  }

  function measure() {
    if (reduce.matches) return;
    cancelAnimationFrame(frame);
    panelHeight = Math.max(1, stage.offsetHeight);
    pinTop = Math.min(0, innerHeight - panelHeight);
    stack.style.setProperty('--curtain-runway', (panelHeight * curtains.length) + 'px');
    stack.style.setProperty('--curtain-top', pinTop + 'px');
    paint();
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    stack.toggleAttribute('data-scroll-curtain', !reduce.matches);
    measure();
  }

  // Bring a covered link into view when navigating between panels by keyboard.
  stage.addEventListener('focusin', ({target}) => {
    if (reduce.matches || !target.matches(':focus-visible')) return;
    const index = panels.findIndex(panel => panel.contains(target));
    cancelAnimationFrame(frame);
    const progress = paint();
    const bottom = stage.getBoundingClientRect().bottom;
    const bounds = target.getBoundingClientRect();
    const coveredAbove = index > 0 && bounds.top < bottom - panelHeight * clamp(progress - index + 1);
    const clippedBelow = index < curtains.length && bounds.bottom > bottom - panelHeight * clamp(progress - index);
    if (!coveredAbove && !clippedBelow) return;
    scrollBy({top:stack.getBoundingClientRect().top - pinTop + index * panelHeight, behavior:'instant'});
    schedule();
  });

  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', measure);
  addEventListener('pageshow', schedule);
  new ResizeObserver(measure).observe(stage);
  reduce.addEventListener('change', sync);
  sync();
}

function mountDisclosure(button, content, breakpoint) {
  const panel = document.createElement('div');
  panel.className = 'disclosure-panel';
  const clip = document.createElement('div');
  clip.className = 'disclosure-clip';
  content.before(panel);
  panel.append(clip);
  clip.append(content);
  content.hidden = false;

  let expanded = button.getAttribute('aria-expanded') === 'true';
  function sync() {
    const open = expanded || breakpoint?.matches === false;
    button.setAttribute('aria-expanded', open);
    panel.inert = !open;
  }
  function setExpanded(next) {
    expanded = next;
    sync();
  }
  button.addEventListener('click', () => setExpanded(!expanded));
  breakpoint?.addEventListener('change', sync);
  sync();
  return setExpanded;
}

// Match the CSS carousel easing for explicit steps on native scroll tracks.
function galleryEase(progress) {
  const cubic = (t, a, b) => 3 * t * (1 - t) * (a * (1 - t) + b * t) + t * t * t;
  let low = 0, high = 1;
  for (let i = 0; i < 12; i++) {
    const t = (low + high) / 2;
    if (cubic(t, .645, .355) < progress) low = t;
    else high = t;
  }
  return cubic((low + high) / 2, .045, 1);
}

function glideSlide(from, to, draw, finish) {
  if (reduce.matches || Math.abs(to - from) < 1) {
    draw(to);
    finish();
    return null;
  }
  const start = performance.now();
  let frame = requestAnimationFrame(paint);
  function paint(now) {
    const progress = reduce.matches ? 1 : clamp((now - start) / 600);
    if (progress < 1) {
      draw(from + (to - from) * galleryEase(progress));
      frame = requestAnimationFrame(paint);
    } else {
      draw(to);
      finish();
    }
  }
  return () => cancelAnimationFrame(frame);
}

// Clip the original artwork along its inter-letter spaces. The diagonal
// between the reflected R and A follows the actual gap between their strokes.
function createWordmark(mark, fullProgress = .77) {
  const cuts = [[0,0],[229,229],[428,428],[569,569],[806,806],[1002,1002],
                [1142,1116],[1316,1316],[1409,1409],[1600,1600]];
  const percent = n => (n / 16) + '%';
  const scale = .77 / fullProgress;
  const original = mark.querySelector('picture');
  const groups = ['outer','adjacent','core','inner','inner','core','adjacent','outer','outer'];
  const left = 234.18, right = -208.67;
  const shifts = [left,left,left,left * .28,right * .28,right,right,right,right];
  cuts.slice(1).forEach(([rightTop,rightBottom],index) => {
    const [leftTop,leftBottom] = cuts[index];
    const layer = document.createElement('span');
    layer.className = 'wordmark-glyph';
    layer.setAttribute('aria-hidden','true');
    layer.style.setProperty('--glyph-travel',percent(shifts[index]));
    if (groups[index] !== 'core') {
      layer.style.setProperty('--glyph-opacity','var(--wordmark-' + groups[index] + ',0)');
    }
    const art = original.cloneNode(true);
    art.querySelector('img').alt = '';
    art.style.clipPath = 'polygon('+percent(leftTop)+' 0,'+percent(rightTop)+' 0,'+
      percent(rightBottom)+' 100%,'+percent(leftBottom)+' 100%)';
    layer.append(art);
    mark.append(layer);
  });
  mark.dataset.wordmarkMotion = '';
  let lastProgress;
  return value => {
    const progress = value * scale;
    if (progress === lastProgress || (progress >= .77 && lastProgress >= .77)) return;
    lastProgress = progress;
    const complete = progress >= .77;
    mark.toggleAttribute('data-wordmark-complete',complete);
    if (complete) return;
    mark.style.setProperty('--wordmark-spread',1 - phase(progress,.015,.73));
    mark.style.setProperty('--wordmark-inner',phase(progress,.16,.47));
    mark.style.setProperty('--wordmark-adjacent',phase(progress,.38,.65));
    mark.style.setProperty('--wordmark-outer',phase(progress,.53,.77));
  };
}

function playWhenVisible(video) {
  let inView = false;
  function sync() {
    if (!inView || document.hidden || reduce.matches) video.pause();
    else if (video.paused) video.play().catch(() => {});
  }
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(video);
  video.addEventListener('loadeddata',sync);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
}
function animateEditorialPanel(panel, anchor) {
  reveal(panel, .04, 'panel-mask', anchor);
  [...panel.children].forEach((element, index) =>
    reveal(element, 1.04 + index * .25, 'reveal', anchor));
}

function trackEditorialIntro(heading) {
  const intro = heading.closest('.stay-intro');
  let target = 0, progress = null, frame = 0, lastTime = 0;
  intro.classList.add('stay-intro-motion');

  function follow(now) {
    const elapsed = lastTime ? Math.min(64, now - lastTime) : 16.7;
    const factor = reduce.matches ? 1 : 1 - Math.exp(-elapsed / 155);
    progress += (target - progress) * factor;
    const settled = Math.abs(target - progress) < .001;
    if (settled) progress = target;
    intro.style.setProperty('--intro-first', phase(progress, 0, .82));
    intro.style.setProperty('--intro-second', phase(progress, .09, .91));
    intro.style.setProperty('--intro-copy', phase(progress, .58, 1));
    lastTime = settled ? 0 : now;
    frame = settled ? 0 : requestAnimationFrame(follow);
  }

  return height => {
    const next = clamp((height * .98 - heading.getBoundingClientRect().top) / (height * .82));
    if (progress !== null && next === target) return;
    target = next;
    progress ??= next;
    if (!frame) frame = requestAnimationFrame(follow);
  };
}

function paintCardEntrances(pending, height) {
  const revealLine = (window.visualViewport?.height ?? height) * .82;
  for (const [scene, card] of pending) {
    if (scene.getBoundingClientRect().top > revealLine) continue;
    card.classList.add('seen');
    pending.delete(scene);
  }
}

// Start the shared hero entrance after the first image and fonts settle.
function presentHero(hero, source) {
  const ready = [document.fonts.load('400 96px Boska'), document.fonts.load('400 24px "Satoshi UI"')];
  if (source) {
    const poster = new Image();
    poster.src = source;
    ready.push(poster.decode());
  }
  const firstPaint = Promise.race([
    Promise.allSettled(ready),
    new Promise(resolve => setTimeout(resolve, 1000))
  ]);
  function startHero() {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', startHero);
    requestAnimationFrame(() => { hero.classList.add('entered'); document.documentElement.classList.add('page-entered'); });
  }
  firstPaint.then(() => afterSiteOpening(() => {
    document.addEventListener('visibilitychange', startHero);
    startHero();
  }));
}

function updateHeroBooking(distance, viewportHeight) {
  const fade = smooth(clamp(distance / Math.min(185, viewportHeight * .24)));
  const booking = node(1051);
  booking.style.setProperty('--booking-visibility', 1 - fade);
  booking.style.filter = !desktopBooking.matches && fade > 0 && fade < 1 && !reduce.matches ? 'blur(' + fade * 9 + 'px)' : 'none';
  node(1050).inert = fade >= .995;
}

function setupAccommodations() {
  document.querySelectorAll('.stay-media video').forEach(playWhenVisible);
  const stayHeading = node(1135);
  const stayIntroTrigger = document.querySelector('.stay-intro-trigger');
  const stayIntroCopy = node(1138);
  [...stayHeading.querySelectorAll('p')].forEach((line, index) =>
    reveal(line, index * .12, 'stay-heading-reveal', stayIntroTrigger));
  reveal(node(1137), 1.02, 'stay-intro-fade', stayIntroTrigger);
  reveal(stayIntroCopy, 1.18, 'stay-intro-fade', stayIntroTrigger);

  // Observe the title itself, including when scroll restoration brings it into view.
  const stayHeadingObserver = new IntersectionObserver(entries => {
    const entry = entries.at(-1);
    if (!entry.isIntersecting) {
      stayHeading.classList.remove('stay-heading-in-view');
    } else if (entry.intersectionRatio >= .8 || entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0)) {
      stayHeading.classList.add('stay-heading-in-view');
    }
  }, {rootMargin: '0px 0px -5% 0px', threshold: [0, .8]});
  stayHeadingObserver.observe(stayHeading);

  const stayFrames = [node(1141), node(1159)];
  const stayCards = node(1139);
  let frameRequest = 0;
  let compactEntries = [];
  function paintStayEntries() {
    frameRequest = 0;
    if (desktopBooking.matches || reduce.matches) return;
    const height = innerHeight;
    compactEntries = compactEntries.filter(frame => {
      const top = frame.getBoundingClientRect().top;
      // Follow the distance travelled so a fast swipe can finish the whole entrance.
      const progress = smooth(clamp((height * 1.04 - top) / (height * .5)));
      const previous = Number(frame.style.getPropertyValue('--stay-entry-progress'));
      if (progress <= previous) return previous < 1;
      frame.style.setProperty('--stay-entry-progress', progress);
      frame.parentElement.style.setProperty('--stay-entry-distance', 1 - progress);
      frame.style.setProperty('--stay-entry-caption', phase(progress, .64, 1));
      return progress < 1;
    });
  }
  function scheduleStayEntries() {
    if (compactEntries.length && !frameRequest) frameRequest = requestAnimationFrame(paintStayEntries);
  }
  function syncStayEntries() {
    const enabled = !desktopBooking.matches && !reduce.matches;
    stayCards.classList.toggle('stay-compact-motion', enabled);
    compactEntries = enabled ? stayFrames.slice() : [];
    scheduleStayEntries();
  }
  desktopBooking.addEventListener('change', syncStayEntries);
  reduce.addEventListener('change', syncStayEntries);
  addEventListener('scroll', scheduleStayEntries, {passive:true});
  addEventListener('resize', scheduleStayEntries);
  addEventListener('pageshow', scheduleStayEntries);
  syncStayEntries();
  for (const details of [node(1148), document.getElementById('ds11-3180')]) {
    [...details.children].forEach((item, index) =>
      reveal(item, .12 + index * .18, 'stay-detail-fade', details));
  }
  sequence([1140,1158], .24);
  for (const id of [1143,1161]) {
    const caption=node(id);
    [...caption.children].forEach((el,i)=>reveal(el,i*.2,i===1?'line':'reveal',caption));
  }
}

function paintAccommodationOffset(height, entersAt) {
  const bounds = node(1139).getBoundingClientRect();
  const stagger = reduce.matches || !desktopBooking.matches ? 0
    : smooth(clamp((entersAt - bounds.top) / (height * .55 + bounds.height * .45)));
  const distance = Math.min(90, innerWidth * .052);
  node(1140).style.transform = 'translate3d(0,' + (-distance * stagger) + 'px,0)';
  node(1158).style.transform = 'translate3d(0,' + (distance * stagger) + 'px,0)';
}
