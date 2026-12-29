/* Animations and hover effects. The site works without this file. */
(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, className, text = '') => Object.assign(document.createElement(tag), { className, textContent: text });
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  /* position of the pointer inside an element */
  const at = (e, el) => {
    const r = el.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  const track = el => el.addEventListener('pointermove', e => {
    const p = at(e, el);
    el.style.setProperty('--x', `${p.x}px`);
    el.style.setProperty('--y', `${p.y}px`);
  });

  /* name split into letters so each one can drop in and jump */
  const name = $('[data-big]');
  name.closest('h1').setAttribute('aria-label', `Hi, I’m ${S.name}`);
  name.setAttribute('aria-hidden', 'true');
  name.replaceChildren(...[...S.name].map((ch, i) => {
    const s = make('span', '', ch === ' ' ? '\u00a0' : ch);
    s.style.setProperty('--i', i);
    return s;
  }));

  /* "I create ..." word swapper */
  const words = S.does && S.does.length ? S.does : ['bold designs', 'sharp edits'];
  const word = $('[data-rotor]'), box = word.parentElement;
  let turn = 0;
  const fit = () => box.style.width = `${word.offsetWidth}px`;
  word.textContent = words[0];
  document.fonts.ready.then(fit);
  addEventListener('resize', fit);
  if (!calm && words.length > 1) setInterval(async () => {
    if (document.hidden) return;
    const out = word.animate({ translate: ['0 0', '0 -110%'] }, { duration: 220, easing: 'ease-in', fill: 'forwards' });
    await out.finished;
    word.textContent = words[turn = (turn + 1) % words.length];
    fit();
    out.cancel();
    word.animate({ translate: ['0 110%', '0 0'] }, { duration: 320, easing: 'cubic-bezier(.2,1.5,.4,1)' });
  }, 2400);

  /* moving ribbon */
  const items = ['Graphic Design', 'Video Editing', 'Reels', 'Posters', 'Branding', 'Thumbnails', 'Motion'];
  $('[data-ribbon]').append(...[0, 1, 2, 3].flatMap(() => items.map(t => make('span', '', t))));

  /* Lottie: play only while on screen */
  const players = new Map();
  const seen = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    const a = players.get(target);
    if (a && !calm) isIntersecting ? a.play() : a.pause();
  }));
  if (window.lottie) $$('[data-lottie]').forEach(el => {
    const key = el.dataset.lottie, own = S.lottie && S.lottie[key], once = el.dataset.loop === 'false';
    el.replaceChildren();
    const a = lottie.loadAnimation({ container: el, renderer: 'svg', loop: !once, autoplay: false, ...(own ? { path: own } : { animationData: window.ANIM[key]() }) });
    players.set(el, a);
    if (!once) seen.observe(el);
    const rest = () => a.goToAndStop(Math.floor(a.totalFrames * .6), true);
    if (calm && key !== 'confetti') own ? a.addEventListener('DOMLoaded', rest) : rest();
  });
  const replay = (trigger, key) => {
    const a = players.get($(`[data-lottie="${key}"]`));
    if (a && !calm) trigger.addEventListener('pointerenter', () => a.goToAndPlay(0, true));
    return a;
  };
  const under = replay(name, 'underline');
  if (under && !calm) setTimeout(() => under.goToAndPlay(0, true), 500);
  replay($('.talk'), 'confetti');
  /* service cards: animation speeds up while hovered */
  $$('.services article').forEach(card => {
    const a = players.get($('[data-lottie]', card));
    card.addEventListener('pointerenter', () => a && a.setSpeed(2));
    card.addEventListener('pointerleave', () => a && a.setSpeed(1));
  });

  /* buttons: colour spreads from the pointer, and they lean towards it */
  $$('.btn').forEach(b => {
    track(b);
    if (calm || !mouse) return;
    b.addEventListener('pointermove', e => {
      const p = at(e, b);
      b.style.translate = `${(p.x - p.w / 2) * .12}px ${(p.y - p.h / 2) * .28}px`;
    });
    b.addEventListener('pointerleave', () => b.style.translate = '');
  });

  /* menu: a pill slides behind the hovered or focused link */
  const nav = $('#nav'), pill = make('span', 'nav-pill');
  nav.prepend(pill);
  const movePill = a => {
    const nr = nav.getBoundingClientRect();
    const ar = a.getBoundingClientRect();
    const padX = 14, padY = 4;
    pill.style.width = `${ar.width + padX * 2}px`;
    pill.style.height = `${ar.height + padY * 2}px`;
    pill.style.left = `${ar.left - nr.left - padX}px`;
    pill.style.top = `${ar.top - nr.top - padY}px`;
    pill.classList.add('on');
  };
  $$('a', nav).forEach(a => {
    a.addEventListener('pointerenter', () => movePill(a));
    a.addEventListener('focus', () => movePill(a));
  });
  nav.addEventListener('pointerleave', () => pill.classList.remove('on'));
  nav.addEventListener('focusout', e => {
    if (!nav.contains(e.relatedTarget)) pill.classList.remove('on');
  });

  /* project cards: 3D tilt and a colour reveal */
  $$('.card').forEach((card, i) => {
    const project = S.projects[card.dataset.index];
    $('.thumb', card).append(make('span', 'peek', project.type === 'video' ? '▶ Play' : 'View ↗'));
    card.style.setProperty('--i', i % 4);
    track(card);
    if (calm || !mouse) return;
    card.addEventListener('pointermove', e => {
      const p = at(e, card);
      card.style.transform = `perspective(600px) rotateX(${(.5 - p.y / p.h) * 14}deg) rotateY(${(p.x / p.w - .5) * 16}deg) translateY(-8px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });

  /* spotlight that follows the pointer */
  $$('.services article, .panel').forEach(track);

  /* hero drifts with the pointer */
  const hero = $('.hero');
  if (!calm && mouse) hero.addEventListener('pointermove', e => {
    const p = at(e, hero);
    hero.style.setProperty('--mx', (p.x / p.w - .5).toFixed(3));
    hero.style.setProperty('--my', (p.y / p.h - .5).toFixed(3));
  });

  /* panels pop in as they are reached */
  $$('.skills li').forEach((li, i) => li.style.setProperty('--i', i));
  $$('.services article').forEach((el, i) => el.style.setProperty('--i', i * 2));
  if (!calm) {
    const reveal = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add('in');
      reveal.unobserve(target);
    }), { threshold: .12 });
    $$('.stack > .panel').forEach(p => { p.classList.add('reveal'); reveal.observe(p); });
  }

  /* reading progress */
  const bar = make('div', 'progress');
  document.body.append(bar);
  const progress = () => bar.style.scale = `${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)} 1`;
  addEventListener('scroll', progress, { passive: true });
  progress();
})();
