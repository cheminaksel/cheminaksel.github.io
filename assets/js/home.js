/* ════════════════════════════════════════════════════════════════
   ACCUEIL — interactions propres à index.html (aucune dépendance)
   · intro « Ak. » · scène du hero (Créer / Penser / Raconter)
   · projets (vidéo au survol) · expertises (aperçu flottant)
   · parcours (rail de progression) · playground (table de travail)
   · disponibilité, année, retour de page, easter eggs
   Le contenu reste lisible sans JavaScript : tout ici est un bonus.
   ════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const doc = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lang = () => (doc.lang === 'en' ? 'en' : 'fr');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const src = (p) => encodeURI(p);
  const pad = (n) => String(n).padStart(2, '0');

  /* ── Textes « modifiables » : bilingue, piloté par data/projects.js ── */
  function bilingual(el, fr, en) {
    if (!el || fr == null) return;
    el.dataset.fr = fr;
    el.setAttribute('data-en', en || fr);
    el.innerHTML = lang() === 'en' ? (en || fr) : fr;
  }
  const av = window.AK && AK.site && AK.site.availability;
  if (av) {
    $$('[data-avail]').forEach((el) => { bilingual(el, av.fr, av.en); el.classList.toggle('is-off', !av.open); });
    $$('[data-avail-title]').forEach((el) => bilingual(el, av.titleFr, av.titleEn));
    $$('[data-avail-detail]').forEach((el) => bilingual(el, av.detailFr, av.detailEn));
  }
  $$('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ── Compteur de la sélection : toujours égal au nombre de cartes ── */
  $$('.js-works-n').forEach((el) => { el.textContent = pad($$('.works .work').length); });

  /* ── CV : bouton créé seulement si AK.site.cv est renseigné ─────── */
  const cv = window.AK && AK.site && AK.site.cv;
  if (cv && (cv.fr || cv.en)) {
    const links = $$('[data-cv-slot]').map((slot) => {
      const a = document.createElement('a');
      a.className = 'btn btn--cv';
      a.target = '_blank';
      a.rel = 'noopener';
      slot.appendChild(a);
      return a;
    });
    const setCv = () => {
      const en = lang() === 'en' && cv.en;
      const href = en ? cv.en : (cv.fr || cv.en);
      links.forEach((a) => {
        a.href = href;
        a.innerHTML = `<span class="roll">${lang() === 'en' ? 'My CV' : 'Mon CV'}</span> <span class="arr" aria-hidden="true">↓</span>`;
        a.setAttribute('aria-label', lang() === 'en' ? 'Download my CV (PDF)' : 'Télécharger mon CV (PDF)');
      });
    };
    setCv();
    document.addEventListener('langchange', setCv);
  }

  /* ── Retour depuis une page projet : on retrouve sa place ───── */
  try {
    if (sessionStorage.getItem('ak-return')) {
      sessionStorage.removeItem('ak-return');
      const y = parseFloat(sessionStorage.getItem('ak-home-y'));
      if (!isNaN(y) && !location.hash) {
        if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
        requestAnimationFrame(() => scrollTo(0, y));
        addEventListener('load', () => scrollTo(0, y), { once: true });
      }
    }
    addEventListener('pagehide', () => { try { sessionStorage.setItem('ak-home-y', String(scrollY)); } catch (e) {} });
  } catch (e) { /* stockage indisponible */ }

  /* ── 0. INTRO « Ak. » ─────────────────────────────────────────
     Le CSS joue la séquence ; ici on libère le hero au bon moment,
     on permet de passer l'intro, et on garantit qu'elle ne bloque jamais. */
  const intro = $('.intro');
  const release = () => { if (window.akIntroDone) window.akIntroDone(); };
  if (intro && doc.classList.contains('is-intro')) {
    let ended = false;
    const end = () => { if (ended) return; ended = true; release(); setTimeout(() => doc.classList.remove('is-intro'), 650); };
    const t1 = setTimeout(end, 2150);                                         // le rideau se lève : le hero entre
    const skip = () => { clearTimeout(t1); doc.classList.add('intro-skip'); release(); setTimeout(() => { ended = true; doc.classList.remove('is-intro'); }, 300); };
    intro.addEventListener('click', skip);
    addEventListener('keydown', function k(e) { if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { skip(); } removeEventListener('keydown', k); });
    setTimeout(() => { release(); doc.classList.remove('is-intro'); }, 3600);   // filet de sécurité
  } else release();

  /* ── 1. HERO : scène Créer / Penser / Raconter ──────────────── */
  const hero = $('.hero2');
  const stage = $('#stage');
  const title = $('.hero2-title');
  const words = $$('.hw');
  const ready = window.akIntro || Promise.resolve();
  if (hero) {
    const go = () => requestAnimationFrame(() => hero.classList.add('is-ready'));
    const fonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve();
    Promise.all([ready, fonts]).then(() => setTimeout(go, doc.classList.contains('is-entering') ? 200 : 40));
    setTimeout(() => hero.classList.add('is-ready'), 3200);                   // jamais bloqué
  }

  /* Bobine « Raconter » : mes motions, enchaînés avec un volet orange */
  const reel = stage && $('.reel-screen', stage);
  const reelVideo = reel && $('video', reel);
  const reelWipe = reel && $('.reel-wipe', reel);
  const CLIPS = [
    { src: 'TSA.mp4', poster: 'assets/posters/tsa.webp', name: 'TSA', at: 0, id: 'motion-tsa' },
    { src: 'oeil motion design.mp4', poster: 'assets/posters/oeil-1.webp', name: 'Œil', at: 0.4, id: 'motion-tsa' },
    { src: 'Eye tracking.mp4', poster: 'assets/posters/eye-tracking-1.webp', name: 'Eye tracking', at: 0, id: 'motion-tsa' },
    { src: 'fondation-du-doute.mp4', poster: 'assets/posters/fondation-du-doute-header-900.webp', name: 'Fondation du Doute', at: 1, id: 'fondation-du-doute' },
    { src: 'cap-ciné.mp4', poster: 'assets/posters/cap-cine.webp', name: "Cap'Ciné", at: 2, id: 'cap-cine' }
  ];
  let clip = -1, reelTimer = null, reelOn = false;
  function nextClip() {
    if (!reelOn) return;
    clip = (clip + 1) % CLIPS.length;
    const c = CLIPS[clip];
    const swap = () => {
      reelVideo.poster = c.poster;
      reelVideo.src = src(c.src);
      reelVideo.currentTime = c.at;
      if (!reduced) reelVideo.play().catch(() => {});
      reel.href = c.id === 'motion-tsa' ? 'projet.html?f=motion' : 'projet.html?id=' + c.id; reel.dataset.slate = c.name;
    };
    if (clip === 0 && !reelVideo.currentSrc) swap();
    else if (reelWipe && !reduced) {
      reelWipe.classList.remove('is-on'); void reelWipe.offsetWidth; reelWipe.classList.add('is-on');
      setTimeout(swap, 340);                                                    // la coupe se fait sous le volet
    } else swap();
    clearTimeout(reelTimer);
    reelTimer = setTimeout(nextClip, 3200);
  }
  if (reelVideo) {
    reelVideo.muted = true; reelVideo.playsInline = true;
  }
  function reelStart() { if (!reelVideo || reelOn) return; reelOn = true; clip = -1; nextClip(); }
  function reelStop() { if (!reelVideo) return; reelOn = false; clearTimeout(reelTimer); reelVideo.pause(); }

  let mode = 'rest', leaveTimer = null;
  function setMode(m) {
    clearTimeout(leaveTimer);
    if (!stage || m === mode) return;
    mode = m;
    stage.dataset.mode = m;
    title.classList.toggle('has-on', m !== 'rest');
    words.forEach((w) => { const on = w.dataset.mode === m; w.classList.toggle('is-on', on); w.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (m === 'tell') reelStart(); else reelStop();
  }
  words.forEach((w) => {
    w.setAttribute('aria-pressed', 'false');
    if (fine) w.addEventListener('pointerenter', () => setMode(w.dataset.mode));
    w.addEventListener('focus', () => setMode(w.dataset.mode));
    w.addEventListener('click', () => { if (!fine) setMode(mode === w.dataset.mode ? 'rest' : w.dataset.mode); else setMode(w.dataset.mode); });
  });
  if (title && fine) title.addEventListener('pointerleave', () => { leaveTimer = setTimeout(() => setMode('rest'), 260); });
  words.forEach((w) => w.addEventListener('blur', () => { leaveTimer = setTimeout(() => { if (!title.contains(document.activeElement)) setMode('rest'); }, 60); }));
  // Hors écran : la scène se repose (et la bobine s'arrête)
  if (hero) new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) setMode('rest'); }), { threshold: 0.05 }).observe(hero);

  /* Parallaxe à inertie : la table s'incline avec la souris */
  const rig = stage && $('.stage-rig', stage);
  if (rig && fine && !reduced) {
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const loop = () => {
      x += (tx - x) * 0.075; y += (ty - y) * 0.075;
      rig.style.setProperty('--ry', (x * 3).toFixed(2) + 'deg');
      rig.style.setProperty('--rx', (y * -2).toFixed(2) + 'deg');
      rig.style.setProperty('--tx', (x * 6).toFixed(1) + 'px');
      rig.style.setProperty('--ty', (y * 4).toFixed(1) + 'px');
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.002) requestAnimationFrame(loop); else running = false;
    };
    hero.addEventListener('pointermove', (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 2; ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!running) { running = true; requestAnimationFrame(loop); } });
  }

  /* ── 2. PROJETS : titre en masque + vidéo au survol ─────────── */
  function labelWorks() { $$('.work').forEach((w) => { const t = $('.work-title', w); const m = $('.work-media', w); if (t && m) m.dataset.label = t.textContent.trim(); }); }
  labelWorks();
  document.addEventListener('langchange', labelWorks);
  if (fine && !reduced) {
    $$('.work').forEach((w) => {
      const v = $('video[data-src]', w);
      if (!v) return;
      const play = () => {
        if (!v.src) {
          v.src = src(v.dataset.src); v.muted = true;
          // les films commencent après leur carton-titre : on entre directement dans les écrans
          if (v.dataset.start) v.addEventListener('loadedmetadata', () => { v.currentTime = +v.dataset.start; }, { once: true });
        }
        v.play().then(() => w.classList.add('is-playing')).catch(() => {});
      };
      const stop = () => { w.classList.remove('is-playing'); v.pause(); };
      w.addEventListener('pointerenter', play);
      w.addEventListener('pointerleave', stop);
      w.addEventListener('focus', play);
      w.addEventListener('blur', stop);
    });
  }

  /* Teinte : le fond de la section prend la couleur du projet au centre de l'écran */
  const worksSec = $('.works-section');
  if (worksSec && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) worksSec.style.setProperty('--tint', e.target.dataset.tint || '');
    }), { rootMargin: '-45% 0px -45% 0px' });
    $$('.work[data-tint]').forEach((w) => io.observe(w));
    new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) worksSec.style.removeProperty('--tint'); }), { threshold: 0 }).observe($('.works', worksSec) || worksSec);
  }

  /* ── 3. EXPERTISES : les aperçus (colonne réservée) s'inclinent avec la souris ── */
  if (fine && !reduced) {
    $$('.xp').forEach((li) => {
      li.addEventListener('pointermove', (e) => {
        const r = li.getBoundingClientRect();
        li.style.setProperty('--mx', (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(2));
        li.style.setProperty('--my', (((e.clientY - r.top) / r.height - 0.5) * 2).toFixed(2));
      }, { passive: true });
      li.addEventListener('pointerleave', () => { li.style.setProperty('--mx', 0); li.style.setProperty('--my', 0); });
    });
  }

  /* ── 3b. EXPERTISES : l'aplat entre et sort du côté de la souris ── */
  if (fine) {
    const side = (li, e) => { const r = li.getBoundingClientRect(); return e.clientY < r.top + r.height / 2 ? 'top' : 'bottom'; };
    $$('.xp').forEach((li) => {
      li.addEventListener('pointerenter', (e) => { li.dataset.from = side(li, e); });
      li.addEventListener('pointerleave', (e) => { li.dataset.from = side(li, e); });
    });
  }

  /* ── 5. PARCOURS : le rail se remplit avec la lecture ───────── */
  const path = $('.path');
  const rail = path && $('.path-rail i', path);
  function updateRail() {
    if (!rail) return;
    const r = path.getBoundingClientRect();
    const p = clamp((innerHeight * 0.62 - r.top) / Math.max(1, r.height), 0, 1);
    rail.style.setProperty('--p', p.toFixed(3));
  }
  let railTick = false;
  addEventListener('scroll', () => { if (railTick) return; railTick = true; requestAnimationFrame(() => { railTick = false; updateRail(); }); }, { passive: true });
  addEventListener('resize', updateRail);
  updateRail();

  /* ── 6. PLAYGROUND : la table de travail ────────────────────── */
  const table = $('.table');
  const tableMode = () => !matchMedia('(max-width: 759px), (hover: none)').matches;
  if (table) {
    let z = 10, drag = null, suppress = false;
    const num = (el, p) => parseFloat(el.style.getPropertyValue(p)) || 0;
    // bornes du déplacement : l'élément peut déborder un peu, jamais sortir de la table
    function bounds(pg) {
      const dx = num(pg, '--dx'), dy = num(pg, '--dy');
      const er = pg.getBoundingClientRect(), tr = table.getBoundingClientRect();
      return {
        minX: dx + (tr.left - er.left) - er.width * 0.3, maxX: dx + (tr.right - er.right) + er.width * 0.3,
        minY: dy + (tr.top - er.top) - er.height * 0.2, maxY: dy + (tr.bottom - er.bottom) + er.height * 0.2
      };
    }
    const flights = new Map();
    // inertie : l'élément lâché continue sur sa lancée, frotte sur la table et rebondit sur les bords
    function fly(pg, vx, vy, b) {
      if (reduced || Math.hypot(vx, vy) < 0.15) { pg.style.setProperty('--tilt', '0deg'); return; }
      let x = num(pg, '--dx'), y = num(pg, '--dy'), last = performance.now();
      pg.classList.add('is-flying');
      const id = {};
      flights.set(pg, id);
      const step = (now) => {
        if (flights.get(pg) !== id) return;
        const dt = Math.min(32, now - last); last = now;
        x += vx * dt; y += vy * dt;
        if (x < b.minX) { x = b.minX; vx = -vx * 0.45; } else if (x > b.maxX) { x = b.maxX; vx = -vx * 0.45; }
        if (y < b.minY) { y = b.minY; vy = -vy * 0.45; } else if (y > b.maxY) { y = b.maxY; vy = -vy * 0.45; }
        const f = Math.pow(0.9935, dt); vx *= f; vy *= f;
        pg.style.setProperty('--dx', x.toFixed(1) + 'px');
        pg.style.setProperty('--dy', y.toFixed(1) + 'px');
        pg.style.setProperty('--tilt', clamp(vx * 5, -6, 6).toFixed(2) + 'deg');
        if (Math.hypot(vx, vy) > 0.02) requestAnimationFrame(step);
        else { flights.delete(pg); pg.classList.remove('is-flying'); pg.style.setProperty('--tilt', '0deg'); }
      };
      requestAnimationFrame(step);
    }
    $$('.pg', table).forEach((pg) => {
      pg.addEventListener('pointerdown', (e) => {
        if (!tableMode() || e.button !== 0) return;
        flights.delete(pg); pg.classList.remove('is-flying');
        drag = Object.assign({ el: pg, sx: e.clientX, sy: e.clientY, dx: num(pg, '--dx'), dy: num(pg, '--dy'), moved: false, id: e.pointerId, vx: 0, vy: 0, lx: e.clientX, ly: e.clientY, lt: performance.now() }, bounds(pg));
        pg.style.zIndex = ++z;
      });
    });
    addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const mx = e.clientX - drag.sx, my = e.clientY - drag.sy;
      if (!drag.moved && Math.hypot(mx, my) < 5) return;
      if (!drag.moved) { drag.moved = true; drag.el.classList.add('is-drag'); try { drag.el.setPointerCapture(e.pointerId); } catch (err) {} }
      const now = performance.now(), dt = Math.max(1, now - drag.lt);
      drag.vx = drag.vx * 0.6 + ((e.clientX - drag.lx) / dt) * 0.4;
      drag.vy = drag.vy * 0.6 + ((e.clientY - drag.ly) / dt) * 0.4;
      drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
      drag.el.style.setProperty('--dx', clamp(drag.dx + mx, drag.minX, drag.maxX).toFixed(1) + 'px');
      drag.el.style.setProperty('--dy', clamp(drag.dy + my, drag.minY, drag.maxY).toFixed(1) + 'px');
      drag.el.style.setProperty('--tilt', clamp(drag.vx * 4, -6, 6).toFixed(2) + 'deg');
    }, { passive: true });
    const drop = () => {
      if (!drag) return;
      if (drag.moved) {
        suppress = true; setTimeout(() => { suppress = false; }, 0);
        // une vitesse « fraîche » seulement : un lâcher après une pause ne relance rien
        const idle = performance.now() - drag.lt > 80;
        fly(drag.el, idle ? 0 : drag.vx, idle ? 0 : drag.vy, drag);
      }
      drag.el.classList.remove('is-drag');
      drag = null;
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    // un glisser n'ouvre pas la visionneuse (on intercepte avant montage.js)
    table.addEventListener('click', (e) => { if (suppress) { e.stopPropagation(); e.preventDefault(); suppress = false; } }, true);
    // clavier : flèches pour déplacer l'élément ciblé
    table.addEventListener('keydown', (e) => {
      const pg = e.target.closest('.pg');
      if (!pg || !tableMode()) return;
      const d = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
      if (!d) return;
      e.preventDefault();
      pg.style.setProperty('--dx', ((parseFloat(pg.style.getPropertyValue('--dx')) || 0) + d[0]) + 'px');
      pg.style.setProperty('--dy', ((parseFloat(pg.style.getPropertyValue('--dy')) || 0) + d[1]) + 'px');
      pg.style.zIndex = ++z;
    });
    const stagger = (fn) => $$('.pg', table).forEach((pg, i) => {
      flights.delete(pg); pg.classList.remove('is-flying');
      pg.style.transitionDelay = (i * 30) + 'ms';
      fn(pg, i);
      setTimeout(() => { pg.style.transitionDelay = ''; }, 900);
    });
    const reset = $('.play-reset');
    if (reset) reset.addEventListener('click', () => {
      stagger((pg) => { pg.style.removeProperty('--dx'); pg.style.removeProperty('--dy'); pg.style.removeProperty('--tilt'); pg.style.zIndex = ''; });
      if (!tableMode()) table.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
    // mélanger : chaque élément part ailleurs sur la table (jamais en dehors)
    const shuffle = $('.play-shuffle');
    if (shuffle) shuffle.addEventListener('click', () => {
      if (!tableMode()) {                                   // mobile : on mélange l'ordre de la pellicule
        $$('.pg', table).sort(() => Math.random() - 0.5).forEach((pg) => table.appendChild(pg));
        table.scrollTo({ left: 0, behavior: reduced ? 'auto' : 'smooth' });
        return;
      }
      stagger((pg) => {
        const b = bounds(pg);
        pg.style.setProperty('--dx', (b.minX + Math.random() * (b.maxX - b.minX)).toFixed(1) + 'px');
        pg.style.setProperty('--dy', (b.minY + Math.random() * (b.maxY - b.minY)).toFixed(1) + 'px');
        pg.style.setProperty('--tilt', ((Math.random() - 0.5) * 16).toFixed(1) + 'deg');
        pg.style.zIndex = ++z;
      });
    });
  }

  /* ── FIN : « Revoir depuis le début » — rembobinage du montage ── */
  const rewind = $('[data-rewind]');
  if (rewind) rewind.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();                                    // pas le défilement d'ancre de montage.js
    const from = scrollY;
    const done = () => {
      doc.classList.remove('is-rewinding');
      try { sessionStorage.removeItem('ak-seen'); } catch (err) {}
      history.replaceState(null, '', location.pathname + location.search);
      const top = $('#top'); if (top) { top.setAttribute('tabindex', '-1'); top.focus({ preventScroll: true }); }
    };
    if (reduced || from < 10) { scrollTo(0, 0); done(); return; }
    doc.classList.add('is-rewinding');
    const dur = clamp(from / 5, 900, 2200), t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      scrollTo(0, from * (1 - ease(t)));
      if (t < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  }, true);

  /* ── EASTER EGGS ─────────────────────────────────────────────
     1. Cinq clics rapides sur le logo Ak. : le point fait des siennes.
     2. Taper « invert » : les couleurs s'inversent (et reviennent).
     3. Taper « 911 » : une Porsche traverse l'écran (passion auto).
     4. Clic sur le point orange de « Raconter. » : éclaboussure de points.
     5. Un mot dans la console. */
  function burst(x, y, n = 14) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('span');
      d.className = 'egg-burst';
      d.style.left = x - 6 + 'px'; d.style.top = y - 6 + 'px';
      document.body.appendChild(d);
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.4, r = 60 + Math.random() * 120, s = 0.4 + Math.random() * 0.9;
      d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 40}px) scale(${s})`, opacity: 0 }],
        { duration: 700 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }).onfinish = () => d.remove();
    }
  }
  const brand = $('.brand');
  if (brand) {
    let clicks = [];
    brand.addEventListener('click', (e) => {
      const now = Date.now();
      clicks = clicks.filter((t) => now - t < 1800); clicks.push(now);
      if (clicks.length >= 5) {
        clicks = [];
        brand.classList.remove('is-egg'); void brand.offsetWidth; brand.classList.add('is-egg');
        const dot = $('.brand-mark i', brand).getBoundingClientRect();
        setTimeout(() => burst(dot.left + dot.width / 2, dot.top + dot.height / 2, 18), 650);
      }
    });
  }
  const signal = $('.hw-dot--signal');
  if (signal) signal.addEventListener('click', (e) => { e.stopPropagation(); const r = signal.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * 0.7); });
  let typed = '';
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input, textarea, [contenteditable]'))) return;
    if (!e.key || e.key.length !== 1) return;
    typed = (typed + e.key.toLowerCase()).slice(-12);
    if (typed.endsWith('invert')) { doc.classList.toggle('is-inverted'); typed = ''; }
    if (typed.endsWith('911') && !reduced) {
      typed = '';
      const car = document.createElement('img');
      car.src = 'assets/img/porsche-900.webp'; car.alt = ''; car.className = 'egg-drive';
      document.body.appendChild(car);
      car.animate([{ transform: 'translate(-110%,-50%) rotate(-90deg)' }, { transform: `translate(${innerWidth + 40}px,-50%) rotate(-90deg)` }],
        { duration: 1400, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).onfinish = () => car.remove();
    }
  });
  if (window.console && console.log) {
    console.log('%cAk.%c\n\nSalut, curieux·se. Ce site est fait main — HTML, CSS et JS, sans framework.\nIndices : cliquez 5 fois sur le logo, tapez « invert », ou « 911 ».\n→ cheminaksel07@gmail.com',
      'font:800 42px Syne,sans-serif;color:#E8521A', 'font:12px "Syne Mono",monospace;color:inherit');
  }
})();
