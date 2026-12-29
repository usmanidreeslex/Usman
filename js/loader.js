/* Lightweight animated page loader with smooth 0% -> 100% progress and curtain exit */
(() => {
  const loader = document.getElementById('site-loader');
  if (!loader) return;

  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) {
    root.classList.remove('is-loading');
    loader.classList.add('is-done');
    return;
  }

  /* Match the site owner's name dynamically from content.js */
  const word = loader.querySelector('[data-loader-name]');
  const siteName = (window.SITE && window.SITE.name) ? window.SITE.name : 'Usman';
  if (word) {
    const chars = [...siteName].map((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      s.style.setProperty('--i', i);
      return s;
    });
    const dot = document.createElement('span');
    dot.textContent = '.';
    dot.className = 'ld-dot';
    dot.style.setProperty('--i', chars.length);
    word.replaceChildren(...chars, dot);
  }

  const fill = loader.querySelector('[data-loader-fill]');
  const pctEl = loader.querySelector('[data-loader-pct]');
  const MIN_MS = 950;
  const MAX_MS = 2600;
  const start = performance.now();

  let pageReady = document.readyState === 'complete';
  let shown = 0;
  let finished = false;

  addEventListener('load', () => { pageReady = true; }, { once: true });
  setTimeout(() => { pageReady = true; }, MAX_MS);

  const render = value => {
    const v = Math.max(0, Math.min(100, value));
    if (fill) fill.style.transform = `scaleX(${(v / 100).toFixed(4)})`;
    if (pctEl) pctEl.textContent = `${Math.round(v)}%`;
  };

  const finish = () => {
    if (finished) return;
    finished = true;
    render(100);
    /* Short pause at 100% then lift the curtain and unpause the hero animations */
    setTimeout(() => {
      root.classList.remove('is-loading');
      loader.classList.add('is-leaving');
      setTimeout(() => {
        loader.classList.add('is-done');
        loader.setAttribute('aria-hidden', 'true');
      }, 680);
    }, 180);
  };

  const tick = now => {
    if (finished) return;
    const elapsed = now - start;
    const minProgress = Math.min(1, elapsed / MIN_MS) * 100;
    const target = pageReady ? Math.max(minProgress, 100) : Math.min(88, minProgress);
    const speed = pageReady ? 0.16 : 0.1;
    shown += (target - shown) * speed;
    if (pageReady && elapsed >= MIN_MS && shown >= 98.5) {
      finish();
      return;
    }
    render(shown);
    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
})();
