(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const make = (tag, attrs = {}, ...kids) => {
    const el = Object.assign(document.createElement(tag), attrs);
    el.append(...kids);
    return el;
  };
  /* small line icons (static markup, no user text goes in here) */
  const icon = paths => {
    const holder = document.createElement('div');
    holder.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
    return holder.firstChild;
  };

  /* identity */
  $$('[data-name]').forEach(el => el.textContent = S.name);
  document.title = `${S.name} | Graphic Designer and Video Editor`;
  $('[data-year]').textContent = new Date().getFullYear();

  /* shrink the big name until it fits its column, whatever its length */
  const big = $('[data-big]');
  function fitName() {
    big.style.removeProperty('--big');
    const room = $('.hero-copy').clientWidth * .96;
    const size = parseFloat(getComputedStyle(big).fontSize);
    big.style.display = 'inline-block';
    const wide = big.offsetWidth;
    big.style.removeProperty('display');
    if (wide > room) big.style.setProperty('--big', `${Math.floor(size * room / wide)}px`);
  }
  addEventListener('resize', fitName);
  document.fonts.ready.then(fitName);

  /* the owner's cartoon: first file that exists wins, otherwise the empty slot shows */
  const found = src => new Promise(done => {
    const img = new Image();
    img.onload = () => done(src);
    img.onerror = () => done(null);
    img.src = src;
  });
  (async () => {
    const tries = S.character ? [S.character] : ['png', 'webp', 'jpg', 'jpeg'].map(x => `images/character.${x}`);
    let pick = 'images/character-slot.svg';
    for (const src of tries) {
      if (await found(src)) { pick = src; break; }
    }
    $$('[data-character]').forEach(img => {
      img.src = pick;
      img.classList.toggle('framed', /\.jpe?g$/i.test(pick)); // photos without transparency get a frame
    });
  })();

  /* skills */
  $('[data-tools]').append(...S.tools.map(t => {
    const { glow, use, svg } = window.toolIcon(t);
    const app = make('span', { className: 'app' });
    app.innerHTML = svg; // fixed artwork from icons.js
    const item = make('li', {}, app, make('strong', { textContent: t }));
    if (use) item.append(make('small', { textContent: use }));
    item.style.setProperty('--glow', glow);    return item;
  }));

  /* contact lines and social icons */
  const reach = $('[data-reach]');
  const mail = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>';
  const phone = '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>';
  reach.append(make('li', {}, icon(mail), S.email
    ? make('a', { href: `mailto:${S.email}`, textContent: S.email })
    : 'your@email.com'));
  if (S.whatsapp) {
    const digits = S.whatsapp.replace(/\D/g, '');
    reach.append(make('li', {}, icon(phone),
      make('a', { href: `https://wa.me/${digits}`, target: '_blank', rel: 'noopener', textContent: `+${digits}` })));
  }
  if (S.location) reach.append(make('li', {}, icon('<path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'), S.location));

  const logos = {
    Facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    Instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><path d="M16.5 7.5h.01"/>',
    YouTube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="m10 9.5 4.5 2.5-4.5 2.5z"/>',
    Behance: '<path d="M3 6h5a2.8 2.8 0 0 1 0 6H3zm0 6h5.5a3 3 0 0 1 0 6H3zM14 15h7a3.5 3.8 0 1 0-1 2.5M15 7h5"/>',
    LinkedIn: '<path d="M6 10v9M6 6v.01M11 19v-9m0 3c0-4 7-4 7 0v6"/>'
  };
  const links_ = Object.entries(S.social);
  const anyLink = links_.some(([, url]) => url);
  $('[data-social]').append(...links_.filter(([, url]) => url || !anyLink).map(([label, url]) => {
    const art = icon(logos[label] || '<circle cx="12" cy="12" r="8"/>');
    return url
      ? make('a', { href: url, ariaLabel: label, target: '_blank', rel: 'noopener' }, art)
      : make('span', { title: `${label} link not added yet` }, art);
  }));

  /* video helpers: accepts a local file path or a YouTube link */
  const youtubeId = url => (url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
  function player(url) {
    const id = youtubeId(url);
    return id
      ? make('iframe', { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`, allow: 'autoplay; fullscreen; encrypted-media', title: 'Video player' })
      : make('video', { src: url, controls: true, autoplay: true, playsInline: true });
  }

  /* projects: four featured until "View All" is pressed */
  const grid = $('[data-projects]');
  S.projects.forEach((p, i) => {
    const thumb = make('span', { className: 'thumb' }, make('img', { src: p.image, alt: '' }));
    if (p.sample) thumb.append(make('span', { className: 'badge', textContent: 'Sample' }));
    const card = make('button', { type: 'button', className: 'card' }, thumb,
      make('span', { className: 'cap' }, make('strong', { textContent: p.title }), make('small', { textContent: p.tag })));
    card.dataset.type = p.type;
    card.dataset.index = i;
    card.onclick = () => openProject(i);
    grid.append(card);
  });
  const viewAll = $('[data-viewall]');
  let filter = 'all', expanded = false;
  const matches = () => $$('.card', grid).filter(c => filter === 'all' || c.dataset.type === filter);
  function showCards() {
    const list = matches();
    $$('.card', grid).forEach(c => c.hidden = true);
    list.slice(0, expanded ? list.length : 4).forEach(c => c.hidden = false);
    viewAll.hidden = list.length <= 4;
    viewAll.textContent = expanded ? 'Show Fewer ↑' : 'View All Projects →';
    viewAll.setAttribute('aria-expanded', expanded);
  }
  $$('[data-filter]').forEach(btn => btn.onclick = () => {
    $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b === btn));
    filter = btn.dataset.filter;
    showCards();
  });
  viewAll.onclick = () => { expanded = !expanded; showCards(); };
  showCards();

  /* viewer, used by projects and the showreel */
  const viewer = $('.viewer');
  let current = 0;
  function show({ title, text, image, video, isVideo }, steps) {
    const media = $('.v-media');
    if (isVideo && video) media.replaceChildren(player(video));
    else {
      media.replaceChildren(make('img', { src: image, alt: title }));
      if (isVideo) media.append(make('p', { className: 'v-note', textContent: 'The video has not been added yet.' }));
    }
    $('h3', viewer).textContent = title;
    $('.v-info p', viewer).textContent = text;
    $('.v-nav').hidden = !steps;
    if (!viewer.open) viewer.showModal();
  }
  function openProject(i) {
    current = i;
    const p = S.projects[i];
    show({ ...p, isVideo: p.type === 'video', text: p.tag + (p.sample ? ' (sample project)' : '') }, true);
  }
  function step(dir) {
    if ($('.v-nav').hidden) return;
    const ids = matches().map(c => +c.dataset.index);
    openProject(ids[(ids.indexOf(current) + dir + ids.length) % ids.length]);
  }
  $$('[data-step]').forEach(b => b.onclick = () => step(+b.dataset.step));
  viewer.onclose = () => { if (!viewer.open) $('.v-media').replaceChildren(); };
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  };
  $('[data-poster]').src = S.showreel.poster;
  $$('[data-watch]').forEach(b => b.onclick = () =>
    show({ title: 'Showreel', text: `A short look at ${S.name}’s work.`, image: S.showreel.poster, video: S.showreel.video, isVideo: true }, false));

  /* contact modal with multi-select services + direct email (FormSubmit) and WhatsApp fallback */
  const hire = $('.hire');
  const hireBody = $('[data-hire-body]');
  const hireSuccess = $('[data-hire-success]');
  const form = $('[data-form]');
  const status = $('[data-status]');
  const submitEmailBtn = $('[data-submit-email]');
  const submitLabel = $('[data-submit-label]');
  const fallbackMail = $('[data-fallback-mail]');
  const servicePicker = $('[data-hire-services]', form);
  const serviceCount = $('[data-service-count]', form);
  const selectedServices = () => $$('input[name="services"]:checked', form);
  const updateServiceCount = () => {
    const count = selectedServices().length;
    serviceCount.textContent = count ? `${count} selected` : 'Select services';
  };
  servicePicker.addEventListener('change', updateServiceCount);
  let lastMailto = '';

  const say = (msg, error) => {
    status.textContent = msg;
    status.classList.toggle('error', !!error);
  };
  const showFormView = () => {
    hireBody.hidden = false;
    hireSuccess.hidden = true;
    fallbackMail.hidden = true;
    say('');
  };
  const preselectService = hint => {
    if (!hint) return;
    const lower = hint.toLowerCase();
    const target = lower.includes('video')
      ? 'Reels / Shorts'
      : lower.includes('design') ? 'Logo & Branding' : '';
    if (!target) return;
    $$('input[name="services"]', form).forEach(cb => {
      if (cb.value === target) cb.checked = true;
    });
  };
  $$('[data-hire]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    showFormView();
    preselectService(b.dataset.hire);
    updateServiceCount();
    if (!hire.open) hire.showModal();
  }));
  $('[data-close-hire]').onclick = () => hire.close();
  const closeX = $('[data-close-x]');
  if (closeX) closeX.onclick = () => hire.close();
  $('[data-reset-hire]').onclick = () => {
    form.reset();
    servicePicker.open = false;
    updateServiceCount();
    showFormView();
    form.elements.name.focus();
  };
  fallbackMail.onclick = () => {
    if (lastMailto) location.href = lastMailto;
  };
  $$('dialog').forEach(d => {
    const x = $('.x', d);
    if (x) x.onclick = () => d.close();
    d.addEventListener('mousedown', e => {
      if (e.target !== d || e.button !== 0) return;
      // Native scrollbar presses can also target the dialog itself.
      const bounds = d.getBoundingClientRect();
      const inside = e.clientX >= bounds.left && e.clientX <= bounds.right
        && e.clientY >= bounds.top && e.clientY <= bounds.bottom;
      if (!inside) d.close();
    });
  });

  form.onsubmit = async e => {
    e.preventDefault();
    fallbackMail.hidden = true;

    const nameEl = form.elements.name;
    const emailEl = form.elements.email;
    const msgEl = form.elements.message;
    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    const message = msgEl.value.trim();
    const selected = selectedServices().map(cb => cb.value);

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    nameEl.classList.toggle('invalid', !name);
    emailEl.classList.toggle('invalid', !emailOk);
    msgEl.classList.toggle('invalid', !message);

    if (!name) { nameEl.focus(); return say('Please enter your name.', true); }
    if (!emailOk) { emailEl.focus(); return say('Please enter a valid email address.', true); }
    if (!selected.length) {
      servicePicker.open = true;
      $('summary', servicePicker).focus();
      return say('Please select at least one service.', true);
    }
    if (!message) { msgEl.focus(); return say('Please write a short message.', true); }

    const servicesText = selected.join(', ');
    const fullBody = `Hello ${S.name},\n\nServices: ${servicesText}\n\n${message}\n\nName: ${name}\nEmail: ${email}`;
    const subject = `New Project Inquiry: ${servicesText} (${name})`;
    const via = e.submitter ? e.submitter.value : 'email';

    if (via === 'whatsapp') {
      if (!S.whatsapp) return say('WhatsApp is not set up on this site yet.', true);
      window.open(`https://wa.me/${S.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(fullBody)}`, '_blank', 'noopener');
      return say('Opening WhatsApp. Press send to finish.');
    }

    if (!S.email) return say('Email is not set up on this site yet.', true);
    lastMailto = `mailto:${S.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

    if (location.protocol === 'file:') {
      fallbackMail.hidden = false;
      return say('Direct email works on http/https. Click below to use your email app.', true);
    }

    submitEmailBtn.disabled = true;
    submitLabel.textContent = 'Sending...';
    say('Sending...', false);

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(S.email)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: subject,
          _replyto: email,
          _template: 'table',
          _captcha: 'false',
          Name: name,
          Email: email,
          Services: servicesText,
          Message: message
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === 'false' || data.success === false) {
        throw new Error(data.message || 'Could not send email right now.');
      }
      $('[data-ok-name]').textContent = name;
      $('[data-ok-to]').textContent = S.email;
      hireBody.hidden = true;
      hireSuccess.hidden = false;
    } catch (err) {
      fallbackMail.hidden = false;
      say(err.message || 'Failed to send. Try email app or WhatsApp.', true);
    } finally {
      submitEmailBtn.disabled = false;
      submitLabel.textContent = 'Send Message';
    }
  };

  /* mobile side-slide drawer menu */
  const menuBtn = $('.menu-btn'), nav = $('#nav'), backdrop = $('[data-nav-backdrop]');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    if (backdrop) backdrop.classList.toggle('open', open);
    document.documentElement.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  menuBtn.onclick = () => setMenu(!nav.classList.contains('open'));
  if (backdrop) backdrop.onclick = () => setMenu(false);
  nav.onclick = e => { if (e.target.closest('a, .nav-cta')) setMenu(false); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  addEventListener('resize', () => { if (innerWidth > 940 && nav.classList.contains('open')) setMenu(false); });

  /* header background and current section */
  const links = $$('a', nav);
  function onScroll() {
    $('#top').classList.toggle('scrolled', scrollY > 10);
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    let now = atEnd ? links[links.length - 1] : null;
    if (!atEnd) links.forEach(a => { if ($(a.getAttribute('href')).getBoundingClientRect().top < innerHeight * .4) now = a; });
    links.forEach(a => a.setAttribute('aria-current', a === now));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
