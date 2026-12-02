(() => {
  const footer = node(1433);
  const footerStage = footer.firstElementChild;
  const flowFooter = matchMedia('(max-width:720px)');
  const compactFooter = matchMedia('(max-width:1024px)');
  footer.dataset.footerMotion = '';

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
