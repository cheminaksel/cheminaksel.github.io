/* ════════════════════════════════════════════════════════════════
   MONTAGE — interactions partagées (aucune dépendance)
   · timecode lié au scroll (25 i/s, 1 écran = 4 secondes)
   · dock timeline (desktop) : séquences cliquables + tête de lecture
   · scrub au survol des plans (images ou vidéo)
   · transitions de page « coupe au noir »
   · visionneuse, filtres « pistes », copie d'e-mail, défilement doux
   ════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const doc = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const FPS = 25, SECONDS_PER_SCREEN = 4;
  const lang = () => (doc.lang === 'en' ? 'en' : 'fr');

  const pad = (n) => String(n).padStart(2, '0');
  function timecode(seconds) {
    const total = Math.max(0, Math.round(seconds * FPS));
    const f = total % FPS, s = Math.floor(total / FPS);
    return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60) + ':' + pad(f);
  }
  const scrollToTc = (y) => timecode((y / innerHeight) * SECONDS_PER_SCREEN);
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ── Défilement doux (molette, desktop uniquement) ─────────────
     On garde le scroll natif du navigateur (sticky, clavier,
     recherche, lecteurs d'écran) et on lisse seulement la molette. */
  const smooth = (function () {
    if (reduced || !finePointer) return null;
    doc.classList.add('has-smooth');
    let target = scrollY, current = scrollY, running = false;
    const max = () => doc.scrollHeight - innerHeight;
    function step() {
      current += (target - current) * 0.2;
      if (Math.abs(target - current) < 0.5) { current = target; running = false; }
      scrollTo(0, current);
      if (running) requestAnimationFrame(step);
    }
    function to(y) {
      target = Math.max(0, Math.min(max(), y));
      if (!running) { current = scrollY; running = true; requestAnimationFrame(step); }
    }
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.defaultPrevented) return;
      if (document.querySelector('dialog[open], .sheet.is-open')) return;
      let el = e.target;
      while (el && el !== document.body) {           // laisse défiler les zones internes
        const st = getComputedStyle(el);
        if (/(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight) return;
        el = el.parentElement;
      }
      e.preventDefault();
      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
      if (!running) target = scrollY;
      to(target + delta);
    }, { passive: false });
    addEventListener('scroll', () => { if (!running) { target = current = scrollY; } }, { passive: true });
    return { to };
  })();

  function goTo(el) {
    if (!el) return;
    const y = el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(doc).scrollPaddingTop) || 0);
    if (smooth) smooth.to(y);
    else scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  }

  // Ancres internes : défilement doux + focus accessible
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const el = document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    closeSheet();
    goTo(el);
    history.replaceState(null, '', a.getAttribute('href'));
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  /* ── En-tête : état, timecode, progression ─────────────────── */
  const topbar = $('.topbar');
  const tcEls = $$('.js-tc');
  const progress = $('.progress');
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = scrollY, max = Math.max(1, doc.scrollHeight - innerHeight);
      if (topbar) topbar.classList.toggle('is-scrolled', y > 24);
      const tc = scrollToTc(y);
      tcEls.forEach((el) => { el.textContent = tc; });
      if (progress) progress.style.setProperty('--p', (y / max).toFixed(4));
      updateDock(y, max);
      updateSections(y);
      updateSlips();
      updateShuttle(y);
      checkPending();
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); });

  /* ── Menu mobile ───────────────────────────────────────────── */
  const menuBtn = $('.menu-btn');
  const sheet = $('.sheet');
  function closeSheet() {
    if (!sheet || !sheet.classList.contains('is-open')) return;
    sheet.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.inert = true;
    document.body.style.overflow = '';
  }
  if (menuBtn && sheet) {
    sheet.inert = true;
    menuBtn.addEventListener('click', () => {
      const open = !sheet.classList.contains('is-open');
      if (!open) { closeSheet(); menuBtn.focus(); return; }
      sheet.classList.add('is-open');
      sheet.inert = false;
      sheet.setAttribute('aria-hidden', 'false');
      menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      const first = $('a', sheet); if (first) first.focus({ preventScroll: true });
    });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('is-open')) { closeSheet(); menuBtn.focus(); } });
    matchMedia('(min-width:1024px)').addEventListener('change', closeSheet);
  }

  /* ── Séquences : mesures, timecodes d'entrée, nav active ───── */
  const sections = $$('[data-seq]');
  let marks = [];
  function measure() {
    marks = sections.filter((s) => s.getClientRects().length).map((s) => {
      const top = s.getBoundingClientRect().top + scrollY;
      return { el: s, top, h: s.offsetHeight, id: s.id };
    });
    $$('[data-tc-in]').forEach((el) => {
      const s = el.closest('[data-seq]');
      if (!s) return;
      const m = marks.find((x) => x.el === s);
      if (!m) return;
      el.textContent = 'IN ' + scrollToTc(m.top);
      const out = el.parentElement.querySelector('[data-tc-out]');
      if (out) out.textContent = 'OUT ' + scrollToTc(m.top + m.h);
    });
    buildDock();
  }
  const navLinks = $$('.nav-links a[href^="#"], .sheet a[href^="#"]');
  function updateSections(y) {
    const probe = y + innerHeight * 0.4;
    let current = null;
    marks.forEach((m) => { if (probe >= m.top) current = m; });
    navLinks.forEach((a) => {
      const on = current && a.getAttribute('href') === '#' + current.id;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    if (dockClips.length) dockClips.forEach((c, i) => c.classList.toggle('is-active', marks[i] === current));
    cutTo(current);
  }

  /* ── COUPE : le nom de la séquence courante change dans l'en-tête ── */
  const seqNow = $('.seq-now');
  let seqShown = null;
  function seqLabel(m) {
    const i = marks.findIndex((x) => x.el === m.el);
    const label = m.el.getAttribute('data-seq-' + lang()) || m.el.getAttribute('data-seq');
    return (seqNow.dataset.prefix || 'SEQ ') + pad(Math.max(0, i)) + ' — ' + label;
  }
  let seqText = '';
  function cutTo(m, force) {
    if (!seqNow || !m) return;
    const txt = seqLabel(m);
    if (txt === seqText && !force) return;          // mêmes séquences après une nouvelle mesure
    const first = seqShown === null;
    seqShown = m;
    seqText = txt;
    const old = seqNow.firstElementChild;
    if (first || reduced || !old || !old.animate) {
      seqNow.innerHTML = '<span></span>';
      seqNow.firstElementChild.textContent = txt;
      return;
    }
    while (seqNow.children.length > 1) seqNow.lastElementChild.remove();   // coupe en cours interrompue
    old.getAnimations().forEach((a) => a.cancel());
    const next = document.createElement('span');
    next.textContent = txt;
    seqNow.appendChild(next);
    // coupe franche : l'ancien plan sort par le haut, le nouveau entre par le bas
    const opts = { duration: 320, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' };
    const frames = [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }];
    const nextAnim = next.animate(frames, opts);
    old.animate(frames, opts).onfinish = () => { old.remove(); nextAnim.cancel(); };
  }
  // à la bascule FR/EN, le libellé change : updateSections() déclenche la coupe

  /* ── Dock timeline (desktop) ───────────────────────────────── */
  const dock = $('.dock');
  const dockTrack = dock && $('.dock-track', dock);
  const dockHead = dock && $('.dock-head', dock);
  let dockClips = [];
  function buildDock() {
    if (!dockTrack || !marks.length) return;
    $$('.dock-clip', dockTrack).forEach((c) => c.remove());
    const total = doc.scrollHeight;
    dockClips = marks.map((m, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'dock-clip';
      const label = m.el.getAttribute('data-seq-' + lang()) || m.el.getAttribute('data-seq');
      b.textContent = pad(i) + ' ' + label;
      b.style.setProperty('--w', (Math.max(m.h / total, 0.04) * 100).toFixed(2));
      b.setAttribute('aria-label', (lang() === 'en' ? 'Go to ' : 'Aller à ') + label);
      b.addEventListener('click', () => goTo(m.el));
      dockTrack.insertBefore(b, dockHead);
      return b;
    });
  }
  function updateDock(y, max) {
    if (!dockTrack || !dockHead) return;
    const w = dockTrack.clientWidth;
    dockHead.style.setProperty('--x', ((y / max) * (w - 2)).toFixed(1) + 'px');
  }
  // Glisser sur le dock = scrubber la page
  if (dockTrack) {
    let drag = false;
    const seek = (e) => {
      const r = dockTrack.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      scrollTo(0, t * (doc.scrollHeight - innerHeight));
    };
    dockTrack.addEventListener('pointerdown', (e) => { if (e.target.closest('.dock-clip') && e.pointerType !== 'mouse') return; drag = true; dockTrack.setPointerCapture(e.pointerId); });
    dockTrack.addEventListener('pointermove', (e) => { if (drag) { e.preventDefault(); seek(e); } });
    ['pointerup', 'pointercancel'].forEach((ev) => dockTrack.addEventListener(ev, () => { drag = false; }));
  }

  /* ── TÊTE DE LECTURE : rendu des titres ────────────────────────
     Une tête orange traverse le titre ; le texte apparaît derrière elle.
     Animé avec WAAPI sur l'élément lui-même : indépendant du contenu,
     donc compatible avec la bascule FR/EN qui réécrit le HTML. */
  const SWEEP = { duration: 720, easing: 'cubic-bezier(.65,0,.35,1)' };
  function textBox(el) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const r = range.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return (r.width && r.height) ? r : b;
  }
  function sweep(el, delay = 0) {
    el.classList.add('is-in');
    if (reduced || !el.animate) return;
    const box = textBox(el);
    const outer = el.getBoundingClientRect();
    const head = document.createElement('span');
    head.className = 'sweep-head';
    head.setAttribute('aria-hidden', 'true');
    head.style.left = (box.left + scrollX) + 'px';
    head.style.top = (outer.top + scrollY) + 'px';
    head.style.height = outer.height + 'px';
    document.body.appendChild(head);
    // l'inset droit est exprimé par rapport au bloc entier : on convertit
    // la largeur du texte en pourcentage pour que tête et texte restent calés
    const startPct = 100 - ((box.left - outer.left) / outer.width) * 100;
    const endPct = Math.max(0, 100 - ((box.right - outer.left) / outer.width) * 100);
    const a = el.animate(
      [{ clipPath: `inset(-15% ${startPct.toFixed(2)}% -15% 0)` }, { clipPath: `inset(-15% ${endPct.toFixed(2)}% -15% 0)` }],
      { ...SWEEP, delay, fill: 'backwards' }
    );
    a.onfinish = () => a.cancel();
    const h = head.animate(
      [{ transform: 'translateX(0)', opacity: 1 }, { transform: `translateX(${box.width}px)`, opacity: 1, offset: 0.85 }, { transform: `translateX(${box.width}px)`, opacity: 0 }],
      { duration: SWEEP.duration + 160, delay, easing: SWEEP.easing, fill: 'both' }
    );
    h.onfinish = () => head.remove();
  }

  /* ── DÉCODAGE : les données techniques défilent à 25 i/s ─────── */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function decode() { /* simplification : plus d'effet de décodage */ }
  const DECODE_SEL = '.panel-bar > span, .props dt, .slate-meta span, .slate-tc span, .clip-num span, .prop dd, .eyebrow span, .tl-year, .meta-sheet dt, .meter-val, .poster-cap .h4 .mono';
  const decodeTargets = () => $$(DECODE_SEL).filter((el) => !el.children.length);

  /* ── Apparitions au scroll ─────────────────────────────────────
     Deux mécanismes : IntersectionObserver, plus un filet de sécurité
     à chaque frame de scroll (checkPending). Un élément ne peut donc
     jamais rester masqué alors qu'il est à l'écran. */
  const pending = new Set();
  function reveal(el) {
    if (!pending.has(el)) return;
    pending.delete(el);
    revealIO.unobserve(el);
    if (el.dataset.reveal === 'sweep') sweep(el, (parseFloat(getComputedStyle(el).getPropertyValue('--i')) || 0) * 90);
    else if (el.matches(DECODE_SEL) && !el.hasAttribute('data-reveal')) decode(el);
    else el.classList.add('is-in');
  }
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) reveal(e.target); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });   // seuil 0 : les éléments masqués par clip-path gardent 1 px visible
  function track(el) { pending.add(el); revealIO.observe(el); }
  $$('[data-reveal], .meter, .slate').forEach(track);
  decodeTargets().filter((el) => !el.closest('.hero')).forEach(track);
  function checkPending() {
    if (!pending.size) return;
    const limit = innerHeight * 0.95;
    pending.forEach((el) => {
      if (el.closest('.is-hidden')) return;
      const r = el.getBoundingClientRect();
      if (r.top < limit && r.bottom > 0 && (r.height || r.width)) reveal(el);
    });
  }

  /* ── ROLL : libellés qui roulent au survol ─────────────────── */
  function wrapRolls() {
    $$('.roll').forEach((el) => {
      if (el.firstElementChild && el.firstElementChild.classList.contains('roll-in')) return;
      el.innerHTML = '<span class="roll-in">' + el.innerHTML + '</span>';
    });
  }
  wrapRolls();
  document.addEventListener('langchange', wrapRolls);

  /* ── SLIP : l'image glisse dans son cadre au scroll ─────────── */
  const slips = new Set();
  const slipIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) slips.add(e.target); else slips.delete(e.target); });
  }, { rootMargin: '10% 0px' });
  if (!reduced) $$('[data-slip]').forEach((el) => slipIO.observe(el));
  function updateSlips() {
    const vh = innerHeight;
    slips.forEach((el) => {
      const r = el.getBoundingClientRect();
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);   // -1 → 1
      const amp = parseFloat(el.dataset.slip) || 4;                           // % de la hauteur
      el.style.setProperty('--py', (-p * r.height * amp / 100).toFixed(1) + 'px');
    });
  }

  /* ── SLIP au pointeur : l'affiche suit légèrement la souris ── */
  if (finePointer && !reduced) {
    $$('.poster-btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * -10).toFixed(1) + 'px');
        btn.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * -10).toFixed(1) + 'px');
      });
      btn.addEventListener('pointerleave', () => { btn.style.setProperty('--mx', '0px'); btn.style.setProperty('--my', '0px'); });
    });
  }

  /* ── SHUTTLE : vitesse de scroll affichée façon J/K/L ───────── */
  const shuttles = $$('.js-shuttle');
  let lastY = scrollY, lastT = performance.now(), idleTimer = null, shuttleTxt = '';
  function updateShuttle(y) {
    const now = performance.now();
    const v = (y - lastY) / Math.max(1, now - lastT);          // px/ms
    lastY = y; lastT = now;
    kickTrack(v);
    if (!shuttles.length) return;
    const speed = Math.abs(v) * 1000 / innerHeight;           // écrans / seconde
    const x = speed < 0.05 ? 0 : speed < 1.2 ? 1 : speed < 3 ? 2 : speed < 6 ? 4 : 8;
    const txt = x === 0 ? '❚❚' : (v > 0 ? (x > 1 ? '▶▶ ' : '▶ ') : (x > 1 ? '◀◀ ' : '◀ ')) + x + '×';
    if (txt !== shuttleTxt) {
      shuttleTxt = txt;
      shuttles.forEach((s) => { s.textContent = txt; s.classList.toggle('is-play', x > 0); });
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => { shuttleTxt = '❚❚'; shuttles.forEach((s) => { s.textContent = '❚❚'; s.classList.remove('is-play'); }); }, 260);
  }

  /* ── INTRO : l’intro « Ak. » (accueil) expose window.akIntro, une
     promesse résolue quand le hero peut s’animer. Ailleurs : immédiat. */
  const leaderDone = window.akIntro || Promise.resolve();

  /* ── Intro du hero : la tête de lecture traverse le moniteur ── */
  const hero = $('.hero');
  if (hero) {
    const lines = $$('.hero-title .line', hero);
    const headEl = $('.scrubber-head', hero);
    const track = $('.scrubber', hero);
    const heroTc = $('.js-hero-tc', hero);
    const cues = [0.18, 0.4, 0.62];
    let ready = false;
    const markReady = () => {
      if (ready) return;
      ready = true;
      hero.classList.add('is-ready');
      $$('.prop dd', hero).forEach((el, i) => setTimeout(() => decode(el), 120 + i * 90));
    };
    const finish = () => { lines.forEach((l) => l.classList.add('is-cut')); markReady(); };
    if (reduced || !track) { finish(); }
    else {
      const DURATION = 1250;
      let start = null;
      const run = (t) => {
        if (start === null) start = t;
        const p = Math.min(1, (t - start) / DURATION);
        const e = 1 - Math.pow(1 - p, 3);
        const w = track.clientWidth;
        headEl.style.setProperty('--h', (e * (w - 2)).toFixed(1));
        if (heroTc) heroTc.textContent = timecode(e * 6);
        cues.forEach((c, i) => { if (e >= c && lines[i]) lines[i].classList.add('is-cut'); });
        if (e > 0.7) markReady();
        if (p < 1) requestAnimationFrame(run); else finish();
      };
      // le moniteur s'allume dès le départ ; seuls les titres attendent la tête de lecture
      const begin = () => { markReady(); requestAnimationFrame(run); };
      leaderDone.then(() => setTimeout(finish, 2200)); // filet de sécurité si rAF est suspendu (onglet en arrière-plan)
      // on attend les polices au plus 300 ms : jamais d'écran vide prolongé
      const fontsOrTimeout = Promise.race([
        document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
        new Promise((r) => setTimeout(r, 300))
      ]);
      Promise.all([fontsOrTimeout, leaderDone]).then(() => setTimeout(begin, doc.classList.contains('is-entering') ? 220 : 120));
      addEventListener('resize', () => headEl.style.setProperty('--h', track.clientWidth - 2));
    }
  }

  /* ── Horloge locale (Blois) ────────────────────────────────── */
  const clocks = $$('.js-clock');
  if (clocks.length) {
    const fmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
    const tick = () => clocks.forEach((c) => { c.textContent = fmt.format(new Date()); });
    tick(); setInterval(tick, 15000);
  }

  /* ── Vidéos : lecture seulement à l'écran, bouton pause ────── */
  const videoIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting && !v.dataset.userPaused && !reduced) v.play().catch(() => {});
      else if (!e.isIntersecting) v.pause();
    });
  }, { threshold: 0.25 });
  $$('video[data-autoplay]').forEach((v) => {
    v.muted = true; v.loop = true; v.playsInline = true;
    videoIO.observe(v);
    const screen = v.closest('.screen');
    if (!screen) return;
    const bar = $('.screen-bar i', screen);
    if (bar) v.addEventListener('timeupdate', () => { if (v.duration) bar.style.setProperty('--r', (v.currentTime / v.duration).toFixed(3)); });
    const hudTc = $('.js-vtc', screen);
    if (hudTc) v.addEventListener('timeupdate', () => { hudTc.textContent = timecode(v.currentTime); });
    const ctl = $('.screen-ctl', screen);
    if (ctl) {
      const label = () => {
        const en = lang() === 'en';
        ctl.innerHTML = v.paused ? (en ? '▶ Play' : '▶ Lire') : (en ? '❚❚ Pause' : '❚❚ Pause');
        ctl.setAttribute('aria-label', v.paused ? (en ? 'Play the video' : 'Lire la vidéo') : (en ? 'Pause the video' : 'Mettre la vidéo en pause'));
        screen.classList.toggle('is-paused', v.paused);
      };
      ctl.addEventListener('click', () => {
        if (v.paused) { delete v.dataset.userPaused; v.play().catch(() => {}); }
        else { v.dataset.userPaused = '1'; v.pause(); }
      });
      v.addEventListener('play', label); v.addEventListener('pause', label);
      document.addEventListener('langchange', label);
      label();
    }
  });

  /* ── Vignettes vidéo du chutier : lecture au survol ─────────── */
  $$('video[data-hoverplay]').forEach((v) => {
    v.muted = true; v.loop = true; v.playsInline = true;
    const cell = v.closest('.cell');
    const tc = cell && $('.js-vtc', cell);
    if (tc) v.addEventListener('timeupdate', () => { tc.textContent = timecode(v.currentTime); });
    if (finePointer && cell) {
      cell.addEventListener('pointerenter', () => { if (!reduced) v.play().catch(() => {}); });
      cell.addEventListener('pointerleave', () => { v.pause(); });
      cell.addEventListener('focus', () => { if (!reduced) v.play().catch(() => {}); });
      cell.addEventListener('blur', () => v.pause());
    } else {
      videoIO.observe(v);   // écrans tactiles : lecture quand la vignette est visible
    }
  });

  /* ── Plans de l'accueil : scrub au survol ──────────────────── */
  $$('.clip-media').forEach((media) => {
    const frames = $$('.frames img', media);
    const video = $('video', media);
    const head = $('.clip-head', media);
    const hudTc = $('.js-ctc', media);
    const hudPlan = $('.js-plan', media);
    let r = 0;
    function show(ratio) {
      r = Math.min(0.999, Math.max(0, ratio));
      media.style.setProperty('--r', r.toFixed(3));
      if (frames.length) {
        const i = Math.floor(r * frames.length);
        frames.forEach((f, k) => f.classList.toggle('is-on', k === i));
        if (hudPlan) hudPlan.textContent = (lang() === 'en' ? 'Shot ' : 'Plan ') + pad(i + 1) + '/' + pad(frames.length);
        if (hudTc) hudTc.textContent = timecode(r * frames.length * 2);
      }
      if (video && video.duration) {
        video.currentTime = r * video.duration;
        if (hudTc) hudTc.textContent = timecode(video.currentTime);
      }
    }
    if (frames.length) show(0);
    if (finePointer) {
      media.addEventListener('pointerenter', () => { if (video) { video.pause(); if (video.preload !== 'auto') video.preload = 'auto'; } });
      media.addEventListener('pointermove', (e) => {
        const b = media.getBoundingClientRect();
        const x = e.clientX - b.left;
        if (head) head.style.setProperty('--x', x.toFixed(0) + 'px');
        show(x / b.width);
      });
      media.addEventListener('pointerleave', () => { if (video && !reduced) video.play().catch(() => {}); });
      if (video) {
        video.addEventListener('timeupdate', () => {
          if (!video.paused && video.duration) {
            media.style.setProperty('--r', (video.currentTime / video.duration).toFixed(3));
            if (hudTc) hudTc.textContent = timecode(video.currentTime);
          }
        });
      }
    }
    // Écrans tactiles : les plans défilent seuls quand ils sont visibles
    if (!finePointer && frames.length && !reduced) {
      let timer = null, k = 0;
      new IntersectionObserver(([e]) => {
        clearInterval(timer);
        if (e.isIntersecting) timer = setInterval(() => { k = (k + 1) % frames.length; show((k + 0.5) / frames.length); }, 1600);
      }, { threshold: 0.4 }).observe(media);
    }
    if (!finePointer && video) {
      video.addEventListener('timeupdate', () => { if (video.duration) media.style.setProperty('--r', (video.currentTime / video.duration).toFixed(3)); if (hudTc) hudTc.textContent = timecode(video.currentTime); });
    }
  });

  /* ── Filtres « pistes » ────────────────────────────────────── */
  $$('[data-filters]').forEach((group) => {
    const btns = $$('[data-filter]', group);
    btns.forEach((b) => b.addEventListener('click', () => {
      const cat = b.dataset.filter;
      btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      $$('[data-cat]').forEach((s) => s.classList.toggle('is-hidden', cat !== 'all' && s.dataset.cat !== cat));
      measure(); onScroll();
      const first = $('[data-cat]:not(.is-hidden)');
      if (first && cat !== 'all') goTo(first);
    }));
  });

  /* ── Visionneuse ───────────────────────────────────────────── */
  const viewer = $('#viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const img = $('.viewer-stage img', viewer);
    const cap = $('.viewer-cap', viewer);
    const count = $('.viewer-count', viewer);
    let group = [], idx = 0, opener = null;
    function render() {
      const el = group[idx];
      img.src = el.dataset.full;
      img.alt = el.dataset.alt || $('img', el)?.alt || '';
      cap.textContent = el.dataset.caption || img.alt;
      count.textContent = pad(idx + 1) + ' / ' + pad(group.length);
    }
    function open(el) {
      group = $$('[data-view="' + el.dataset.view + '"]').filter((x) => !x.closest('.is-hidden'));
      // une seule fois par image (le défilement continu duplique les vignettes)
      const seen = new Set();
      group = group.filter((x) => (seen.has(x.dataset.full) ? false : seen.add(x.dataset.full)));
      idx = Math.max(0, group.findIndex((x) => x.dataset.full === el.dataset.full));
      opener = el;
      render();
      viewer.showModal();
      document.body.style.overflow = 'hidden';
      $$('.film').forEach((f) => f.classList.add('is-paused'));
    }
    const go = (d) => { idx = (idx + d + group.length) % group.length; render(); };
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-view]');
      if (el) { e.preventDefault(); open(el); }
    });
    $('.viewer-nav.prev', viewer).addEventListener('click', () => go(-1));
    $('.viewer-nav.next', viewer).addEventListener('click', () => go(1));
    $('.viewer-close', viewer).addEventListener('click', () => viewer.close());
    viewer.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    $('.viewer-stage', viewer).addEventListener('click', (e) => { if (e.target === e.currentTarget) viewer.close(); });
    viewer.addEventListener('close', () => {
      document.body.style.overflow = '';
      $$('.film').forEach((f) => f.classList.remove('is-paused'));
      if (opener) opener.focus({ preventScroll: true });
    });
    // balayage tactile
    let sx = null;
    viewer.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    viewer.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); sx = null; });
  }

  /* ── Pellicule photo : duplication pour une boucle continue ── */
  $$('.film-run').forEach((run) => {
    $$('.frame', run).forEach((f) => {
      const c = f.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.tabIndex = -1;
      run.appendChild(c);
    });
  });

  /* ── VU-mètres : valeur arrondie au segment ────────────────── */
  $$('.meter-bar').forEach((b) => {
    const v = parseFloat(b.dataset.value) || 0;
    b.style.setProperty('--v', Math.max(0.05, Math.round(v / 5) * 5 / 100));
  });

  /* ── Copier l'e-mail ───────────────────────────────────────── */
  $$('[data-copy]').forEach((b) => {
    const label = $('.copy-label', b);
    const scope = b.closest('section, footer') || document;
    const toast = $('.copy-toast', scope);
    let t = null, saved = null;
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
      } catch (e) {
        location.href = 'mailto:' + b.dataset.copy;
        return;
      }
      const en = lang() === 'en';
      if (saved === null) saved = label.innerHTML;
      label.textContent = en ? 'Copied ✓' : 'Copié ✓';
      if (toast) { toast.textContent = b.dataset.copy + (en ? ' — in your clipboard' : ' — dans le presse-papiers'); toast.classList.add('is-on'); }
      clearTimeout(t);
      t = setTimeout(() => {
        label.innerHTML = saved; saved = null;
        if (toast) toast.classList.remove('is-on');
      }, 2200);
    });
  });

  /* ── Transitions de page : coupe au noir ───────────────────── */
  const cut = $('.cut');
  const cutLabel = cut && $('.cut-label', cut);
  if (cut && !reduced) {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
      if (url.pathname === location.pathname && url.search === location.search) return;   // ancre sur la même page
      e.preventDefault();
      if (cutLabel) cutLabel.textContent = a.dataset.slate || a.textContent.trim().replace(/\s+/g, ' ').slice(0, 48);
      try { sessionStorage.setItem('ak-cut', '1'); } catch (err) { /* stockage indisponible */ }
      // RACCORD : le visuel cliqué s'agrandit jusqu'à remplir l'écran, puis coupe au noir
      const img = a.querySelector('.work-media .work-img img, .idx-media img, .next-thumb img, :scope > img');
      const r = img && img.getBoundingClientRect();
      if (img && r.width > 40 && r.bottom > 0 && r.top < innerHeight) {
        const ghost = img.cloneNode();
        ghost.removeAttribute('srcset'); ghost.removeAttribute('loading');
        ghost.className = 'match-cut';
        ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
        document.body.appendChild(ghost);
        const s = Math.max(innerWidth / r.width, innerHeight / r.height);
        ghost.animate([
          { transform: 'none', clipPath: 'inset(0)' },
          { transform: `translate(${innerWidth / 2 - (r.left + r.width / 2)}px,${innerHeight / 2 - (r.top + r.height / 2)}px) scale(${s})`, clipPath: 'inset(0)' }
        ], { duration: 520, easing: 'cubic-bezier(.76,0,.24,1)', fill: 'forwards' });
        setTimeout(() => doc.classList.add('is-leaving'), 380);
        setTimeout(() => { location.href = url.href; }, 760);
        return;
      }
      doc.classList.add('is-leaving');
      setTimeout(() => { location.href = url.href; }, 380);
    });
  }
  addEventListener('pageshow', (e) => { if (e.persisted) { doc.classList.remove('is-leaving'); $$('.match-cut').forEach((g) => g.remove()); } });
  setTimeout(() => doc.classList.remove('is-entering'), 800);

  /* ── Parcours : position « aujourd'hui » + liens clip ↔ fiche ── */
  $$('.tl[data-origin]').forEach((tl) => {
    const origin = parseInt(tl.dataset.origin, 10);
    const months = parseFloat(getComputedStyle(tl).getPropertyValue('--months')) || 60;
    const d = new Date();
    const n = Math.min(months, Math.max(0, (d.getFullYear() - origin) * 12 + d.getMonth() + d.getDate() / 31));
    tl.style.setProperty('--n', n.toFixed(2));
    $$('.tl-now', tl).forEach((el) => el.style.setProperty('--n', n.toFixed(2)));
    $$('[data-to-now]', tl).forEach((el) => el.style.setProperty('--b', n.toFixed(2)));
    $$('[data-from-now]', tl).forEach((el) => {
      const b = parseFloat(el.style.getPropertyValue('--b')) || months;
      el.style.setProperty('--a', Math.min(n + 0.5, b - 1).toFixed(2));
    });
    $$('[data-pair]', tl).forEach((clip) => {
      const card = document.getElementById(clip.dataset.pair);
      if (!card) return;
      const on = (v) => { clip.classList.toggle('is-active', v); card.classList.toggle('is-active', v); };
      [clip, card].forEach((el) => {
        el.addEventListener('pointerenter', () => on(true));
        el.addEventListener('pointerleave', () => on(false));
      });
    });
  });

  /* ── VITESSE : la piste A1 suit l'élan du scroll ──────────────
     playbackRate de l'animation CSS : accélère, s'inverse en
     remontant, puis revient en douceur à sa vitesse de croisière. */
  const trackRun = $('.track-run');
  const trackAnim = (!reduced && trackRun && trackRun.getAnimations) ? trackRun.getAnimations()[0] : null;
  if (trackAnim) trackAnim.currentTime = 48000 * 400;   // marge : la lecture arrière n'atteint jamais 0
  let rate = 1, rateTarget = 1, rateLoop = false;
  function rateStep() {
    rateTarget += (1 - rateTarget) * 0.05;
    rate += (rateTarget - rate) * 0.14;
    trackAnim.playbackRate = rate;
    trackRun.style.setProperty('--skew', Math.max(-12, Math.min(12, (rate - 1) * -1.6)).toFixed(2) + 'deg');
    if (Math.abs(rate - 1) < 0.02 && Math.abs(rateTarget - 1) < 0.02) {
      trackAnim.playbackRate = 1; trackRun.style.setProperty('--skew', '0deg'); rateLoop = false; return;
    }
    requestAnimationFrame(rateStep);
  }
  function kickTrack(v) {
    if (!trackAnim || !v) return;
    const t = Math.max(-7, Math.min(9, 1 + v * 6));
    if (Math.abs(t - 1) > Math.abs(rateTarget - 1)) rateTarget = t;
    if (!rateLoop) { rateLoop = true; requestAnimationFrame(rateStep); }
  }

  /* ── VISEUR : curseur contextuel + boutons aimantés ──────────── */
  if (finePointer && !reduced) {
    const cur = document.createElement('div');
    cur.className = 'cursor'; cur.setAttribute('aria-hidden', 'true'); cur.innerHTML = '<i></i>';
    const tag = document.createElement('div');
    tag.className = 'cursor-tag'; tag.setAttribute('aria-hidden', 'true'); tag.innerHTML = '<span></span>';
    const tagTxt = tag.firstElementChild;
    document.body.append(cur, tag);
    let mx = -100, my = -100, cx = -100, cy = -100, tx = -100, ty = -100, moving = false, seen = false;
    const LABELS = {
      view: ['Voir', 'View'], play: ['Lire', 'Play'], open: ['Ouvrir', 'Open'], drag: ['Déplacer', 'Drag'], copy: ['Copier', 'Copy']
    };
    function kind(t) {
      if (!t || !t.closest) return null;
      const own = t.closest('[data-cursor]');
      if (own) return own.dataset.cursor;
      if (t.closest('[data-view]')) return 'view';
      const cell = t.closest('.cell');
      if (t.closest('.clip-media, .screen') || (cell && $('video', cell))) return 'play';
      if (t.closest('.cell, .project-title a, .next, .next-link')) return 'open';
      if (t.closest('.dock-track')) return 'link';
      if (t.closest('a, button, [role="button"], label, summary')) return 'link';
      return null;
    }
    function loop() {
      cx = mx; cy = my;                       // le point suit sans retard ; l'étiquette garde son inertie
      tx += (mx - tx) * 0.16; ty += (my - ty) * 0.16;
      cur.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      tag.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0)`;
      if (Math.abs(mx - cx) + Math.abs(my - cy) + Math.abs(mx - tx) + Math.abs(my - ty) > 0.4) requestAnimationFrame(loop);
      else moving = false;
    }
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      if (!seen) { seen = true; cx = tx = mx; cy = ty = my; doc.classList.add('has-cursor'); }
      cur.classList.remove('is-hidden');
      if (!moving) { moving = true; requestAnimationFrame(loop); }
    }, { passive: true });
    let lastKind = undefined;
    document.addEventListener('pointerover', (e) => {
      const k = kind(e.target);
      if (k === lastKind) return;
      lastKind = k;
      const isTag = !!(k && LABELS[k]);
      cur.classList.toggle('is-link', k === 'link');
      cur.classList.toggle('is-tag', isTag);
      tag.classList.toggle('is-on', isTag);
      if (isTag) tagTxt.textContent = LABELS[k][lang() === 'en' ? 1 : 0];
    });
    document.documentElement.addEventListener('pointerleave', () => { cur.classList.add('is-hidden'); tag.classList.remove('is-on'); lastKind = undefined; });
    addEventListener('pointerdown', () => cur.classList.add('is-down'));
    addEventListener('pointerup', () => cur.classList.remove('is-down'));

  }

  /* ── GÉNÉRIQUE : les lettres du nom montent une à une ──────── */
  if (!reduced) {
    $$('.fin').forEach((fin) => {
      const word = $('.word', fin);
      if (!word || word.dataset.split) return;
      word.dataset.split = '1';
      word.setAttribute('aria-label', word.textContent.trim());
      let i = 0;
      Array.from(word.childNodes).forEach((node) => {
        if (node.nodeType === 3) {
          const frag = document.createDocumentFragment();
          for (const c of node.textContent) {
            const s = document.createElement('span');
            s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i++);
            s.textContent = c;
            frag.appendChild(s);
          }
          node.replaceWith(frag);
        } else if (node.nodeType === 1) {
          const s = document.createElement('span');
          s.className = 'ch'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i++);
          node.replaceWith(s); s.appendChild(node);
        }
      });
      fin.dataset.reveal = 'letters';
      track(fin);
    });
  }

  /* ── J / L : séquence précédente / suivante, comme en montage ── */
  // (raccourcis indiqués dans l'infobulle des boutons ◀ ▶ du dock, plus de pastilles J/L en doublon)
  addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const k = (e.key || '').toLowerCase();
    if (k !== 'j' && k !== 'l') return;
    if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
    if (doc.classList.contains('is-intro') || document.querySelector('dialog[open], .sheet.is-open')) return;
    if (!marks.length) return;
    const y = scrollY, probe = y + innerHeight * 0.4;
    let i = -1;
    marks.forEach((m, idx) => { if (probe >= m.top) i = idx; });
    const t = k === 'l'
      ? marks[Math.min(marks.length - 1, i + 1)]
      : (i >= 0 && y - marks[i].top > 40 ? marks[i] : marks[Math.max(0, i - 1)]);
    if (!t) return;
    e.preventDefault();
    goTo(t.el);
  });

  /* ── TIMELINE INTERACTIVE (dock) ───────────────────────────────
     Boutons début / précédent / lecture / suivant, aperçu au survol,
     tête de lecture saisissable, progression, lecture auto (jamais
     lancée seule, interrompue par toute action de l'utilisateur).
     Clavier : J / K / L comme dans un logiciel de montage. */
  if (dock && dockTrack) {
    // aperçu au survol : nom de la séquence et vignette
    const peek = document.createElement('div');
    peek.className = 'dock-peek'; peek.setAttribute('aria-hidden', 'true');
    peek.innerHTML = '<span class="pk-img"><img alt=""></span><span class="pk-t"></span>';
    dock.appendChild(peek);
    const pkImg = $('img', peek), pkT = $('.pk-t', peek);
    const thumbOf = (m) => {
      if (m.thumb !== undefined) return m.thumb;
      const t = m.el.getAttribute('data-thumb');
      const im = t ? null : m.el.querySelector('img[src]:not([src=""])');
      m.thumb = t || (im ? im.getAttribute('src') : '');
      return m.thumb;
    };
    const markAt = (y) => { let c = marks[0]; marks.forEach((m) => { if (y >= m.top - 2) c = m; }); return c; };
    function showPeek(e) {
      if (!marks.length) return;
      const r = dockTrack.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = t * (doc.scrollHeight - innerHeight);
      const m = markAt(y + innerHeight * 0.4);
      pkT.textContent = m.el.getAttribute('data-seq-' + lang()) || m.el.getAttribute('data-seq');
      const src = thumbOf(m);
      peek.classList.toggle('no-img', !src);
      if (src && pkImg.getAttribute('src') !== src) pkImg.src = src;
      const pw = peek.offsetWidth || 180;
      peek.style.left = Math.min(innerWidth - pw - 8, Math.max(8, e.clientX - pw / 2)) + 'px';
      peek.classList.add('is-on');
    }
    if (finePointer) {
      dockTrack.addEventListener('pointermove', showPeek);
      dockTrack.addEventListener('pointerleave', () => peek.classList.remove('is-on'));
    }
  }

  /* ── Langue : reconstruire les libellés générés ────────────── */
  document.addEventListener('langchange', () => { measure(); onScroll(); });

  /* ── Démarrage ─────────────────────────────────────────────── */
  measure(); onScroll();
  setTimeout(checkPending, 400);
  addEventListener('load', () => { measure(); onScroll(); checkPending(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { measure(); onScroll(); });
})();
