(() => {
  const footer = node(1433);
  const footerStage = footer.firstElementChild;
  const flowFooter = matchMedia('(max-width:720px)');
  const compactFooter = matchMedia('(max-width:1024px)');
  footer.dataset.footerMotion = '';

  // Clip the original artwork along its inter-letter spaces. The diagonal
  // between the reflected R and A follows the actual gap between their strokes.
  const cuts = [[0,0],[229,229],[428,428],[569,569],[806,806],[1002,1002],
                [1142,1116],[1316,1316],[1409,1409],[1600,1600]];
  const percent = n => (n / 16) + '%';
  function createWordmark(mark) {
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
    return progress => {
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
  const drawFooter = createWordmark(footer.querySelector('.footer-wordmark'));
  const footerRows = [...footer.querySelectorAll('[data-footer-row]')];
  const desktopRows = [0, 0, 1, 1, 2];
  let stageHeight, progressBefore, compactBefore, frame = 0;
  function write(element, name, value) {
    const next = String(value);
    if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
  }
  function paint() {
    frame = 0;
    const viewport = window.visualViewport;
    const viewHeight = viewport?.height || innerHeight;
    const viewTop = viewport?.offsetTop || 0;
    const bounds = footer.getBoundingClientRect();
    const mobile = flowFooter.matches;
    const compact = compactFooter.matches;
    const lead = viewTop + viewHeight * (mobile ? .90 : .70);
    const finish = viewTop + viewHeight - bounds.height + 1;
    const progress = reduce.matches ? 1 : clamp((lead - bounds.top) / Math.max(1, lead - finish));
    if (!mobile && !reduce.matches && stageHeight) {
      // Reproduce the rising sticky inset on a transform so scrolling leaves layout alone.
      const base = Math.min(0, viewHeight - stageHeight);
      const ceiling = bounds.bottom - stageHeight;
      const rise = (1 - phase(progress,.05,.96)) * Math.min(160, Math.max(80,viewHeight * .18));
      const rest = Math.max(bounds.top, Math.min(base,ceiling));
      const top = Math.max(bounds.top, Math.min(base + rise,ceiling));
      write(footerStage,'--footer-stage-offset',(top - rest) + 'px');
    }
    if (progress === progressBefore && compact === compactBefore) return;
    progressBefore = progress;
    compactBefore = compact;
    write(footer,'--footer-emblem',phase(progress,0,.22));
    write(footer,'--footer-lines',phase(progress,0,.29));
    const wordmarkStart = compact ? .22 : .28;
    const wordmarkProgress = clamp((progress - wordmarkStart) / (compact ? .49 : .32));
    write(footer,'--footer-wordmark',phase(progress,wordmarkStart,compact ? .32 : .34));
    drawFooter(wordmarkProgress);
    footerRows.forEach((row, index) => {
      const start = compact ? .60 + index * .07 : .63 + (desktopRows[index] ?? index) * .10;
      write(row,'--footer-row',phase(progress,start,start + .12));
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  new ResizeObserver(([entry]) => {
    stageHeight = entry.borderBoxSize?.[0]?.blockSize ?? footerStage.offsetHeight;
    write(footer,'--footer-stage-height',stageHeight + 'px');
    schedule();
  }).observe(footerStage);
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('pageshow', schedule);
  window.visualViewport?.addEventListener('resize', schedule);
  flowFooter.addEventListener('change', schedule);
  compactFooter.addEventListener('change', schedule);
  reduce.addEventListener('change', schedule);
  paint();
})();
