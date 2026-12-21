/* ════════════════════════════════════════════════════════════════
   PROJETS — gabarit unique (projet.html)
   · projet.html            → index de tous les projets, filtres
   · projet.html?f=uiux     → index filtré
   · projet.html?id=<id>    → étude de cas, construite depuis data/projects.js
   Le rendu se fait AVANT lang.js et montage.js (ordre des scripts) :
   chaque texte porte son data-en, la traduction et les apparitions
   s'appliquent donc comme sur les autres pages.
   ════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const root = document.querySelector('[data-project-root]');
  if (!root || !window.AK || !AK.projects) return;
  const doc = document.documentElement;
  // draft: true = projet préparé mais hors ligne (ni index, ni filtres, ni navigation)
  const P = AK.projects.filter((p) => !p.draft);
  const CASES = P.filter((p) => !p.simple);   // les projets « simples » n'ont pas de page dédiée
  const q = new URLSearchParams(location.search);
  const storedLang = 'fr';   // bouton FR/EN retiré : le site reste en français

  /* ── petits outils ─────────────────────────────────────────── */
  const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fr = (v) => (v == null ? '' : typeof v === 'string' ? v : v.fr || '');
  const en = (v) => (v == null ? '' : typeof v === 'string' ? v : v.en || v.fr || '');
  // élément bilingue : FR dans le HTML, EN dans data-en (lang.js fait la bascule)
  const bi = (tag, v, cls = '', extra = '') => {
    if (!v) return '';
    const a = fr(v), b = en(v);
    return `<${tag}${cls ? ` class="${cls}"` : ''}${b && b !== a ? ` data-en="${esc(b)}"` : ''}${extra}>${esc(a)}</${tag}>`;
  };
  const pad = (n) => String(n).padStart(2, '0');
  const ratioNum = (r) => { const m = String(r || '').split('/').map(parseFloat); return m.length === 2 && m[1] ? m[0] / m[1] : 1; };
  const src = (p) => encodeURI(p);
  const titleOf = (p, l) => (l === 'en' ? en(p.title) : fr(p.title));
  const href = (p) => 'projet.html?id=' + encodeURIComponent(p.id);
  const catLabel = (id) => AK.filters.find((f) => f.id === id) || { fr: id, en: id };

  /* ── médias ────────────────────────────────────────────────── */
  function media(m, i, p) {
    const cap = m.cap ? `<figcaption class="mono">${bi('span', m.cap)}</figcaption>` : '';
    const ratio = m.w && m.h ? `${m.w} / ${m.h}` : '16 / 9';
    const alt = m.cap ? fr(m.cap) : fr(p.alt) || titleOf(p, 'fr');
    const style = ` style="--i:${i % 3};${m.bg ? '--m-bg:' + m.bg : ''}"`;
    let inner;
    if (m.video) {
      inner = `<video src="${src(m.video)}" poster="${esc(m.poster || '')}" muted loop playsinline preload="none" data-autoplay aria-label="${esc(alt)}"></video>`;
    } else {
      inner = `<img src="${esc(m.src)}" alt="${esc(alt)}" width="${m.w || ''}" height="${m.h || ''}" loading="lazy" decoding="async">`;
    }
    const viewable = !m.video;
    const viewAttrs = viewable ? ` data-view="cs" data-full="${esc(m.full || m.src)}" data-caption="${esc(fr(m.cap) || titleOf(p, 'fr'))}" role="button" tabindex="0" aria-label="${esc('Agrandir — ' + alt)}"` : '';
    let framed;
    switch (m.frame) {
      case 'browser':
        framed = `<div class="mk-browser"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="mk-screen" style="aspect-ratio:${ratio}"${viewAttrs}>${inner}</div></div>`;
        break;
      case 'long':
        framed = `<div class="mk-browser mk-long"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="mk-scroll" tabindex="0" role="region" aria-label="${esc(alt)} — page complète, faire défiler" data-cursor="drag">${inner}</div></div>`;
        break;
      case 'phone':
        framed = `<div class="mk-phone"><div class="mk-phone-screen"${viewAttrs}>${inner}</div></div>`;
        break;
      default:
        framed = `<div class="mk-plain" style="aspect-ratio:${ratio}"${viewAttrs}>${inner}</div>`;
    }
    return `<figure class="cs-media size-${m.size || 'full'} frame-${m.frame || 'plain'}"${style} data-reveal="rise">${framed}${cap}</figure>`;
  }

  /* ── affiche mise en scène (projets d'affiche) ─────────────── */
  function posterStage(p, details) {
    const pins = (details || []).map((d, i) => `<span class="pin" style="--x:${d.x}%;--y:${d.y}%;--i:${i}"><i aria-hidden="true"></i>${bi('span', d, 'pin-label mono')}</span>`).join('');
    return `<div class="poster-stage stage-${p.stage || 'concrete'}" data-reveal="fade">
      <div class="ps-light" aria-hidden="true"></div>
      <figure class="ps-print${ratioNum(p.ratio) < 0.6 ? ' is-tall' : ''}" data-view="cs" data-full="${esc(p.full || p.cover)}" data-caption="${esc(titleOf(p, 'fr'))}" role="button" tabindex="0" aria-label="${esc('Agrandir — ' + fr(p.alt))}" data-cursor="view" style="aspect-ratio:${p.ratio}">
        <span class="tape t1" aria-hidden="true"></span><span class="tape t2" aria-hidden="true"></span>
        <img src="${esc(p.cover)}" alt="${esc(fr(p.alt))}" loading="lazy" decoding="async">
        ${pins}
      </figure>
    </div>`;
  }

  /* ═════════════════ ÉTUDE DE CAS ═════════════════ */
  function renderCase(p) {
    const i = CASES.indexOf(p);
    const next = CASES[(i + 1) % CASES.length];
    const meta = [
      ['Année', 'Year', p.period ? null : p.year],
      ['Période', 'Period', p.period],
      ['Rôle', 'Role', p.role],
      ['Outils', 'Tools', p.tools && p.tools.join(' · ')],
      ['Cadre', 'Setting', p.status]
    ].filter((m) => m[2]).map((m) => `<div><dt data-en="${m[1]}">${m[0]}</dt>${bi('dd', m[2])}</div>`).join('');


    // visuel d'ouverture
    let heroVis;
    if (p.cover && p.stage) heroVis = posterStage(p, null);
    else if (p.cover) heroVis = `<figure class="cs-cover${p.contain ? ' is-contain' : ''}" style="aspect-ratio:${p.ratio};${p.coverBg ? '--m-bg:' + p.coverBg : ''}" data-view="cs" data-full="${esc(p.full || p.cover)}" data-caption="${esc(titleOf(p, 'fr'))}" role="button" tabindex="0" aria-label="${esc('Agrandir — ' + fr(p.alt))}"><img src="${esc(p.cover)}" alt="${esc(fr(p.alt))}" fetchpriority="high" decoding="async"></figure>`;
    else heroVis = `<div class="cs-slate" aria-hidden="true"><span class="mono">${esc(fr(p.period) || p.year || '')}</span><strong>${esc(titleOf(p, 'fr'))}</strong><span class="mono">${(p.missions || []).length} missions</span></div>`;

    let n = 0;
    const chapters = [];
    const push = (seqFr, seqEn, html, cls = '') => {
      n++;
      chapters.push(`<section class="cs-ch ${cls}" data-seq="${esc(seqFr)}" data-seq-en="${esc(seqEn)}" aria-labelledby="ch-${n}">${html.replace('%N%', pad(n)).replace('%ID%', 'ch-' + n)}</section>`);
    };
    const head = (title) => `<header class="cs-ch-head">${bi('h2', title, 'cs-ch-title', ' id="%ID%" data-reveal="sweep"')}</header>`;

    // le film du projet (montage des planches Figma)
    if (p.film) {
      const label = { fr: 'Le film du projet — ' + titleOf(p, 'fr'), en: 'Project film — ' + titleOf(p, 'en') };
      push('Le film', 'The film', `<div class="wrap">${head({ fr: 'Le film du projet', en: 'The project film' })}
        <div class="screen cs-film" data-reveal="trim">
          <video src="${esc(p.film.src)}" poster="${esc(p.film.poster || '')}" muted loop playsinline preload="metadata" data-autoplay aria-label="${esc(label.fr)}" data-en-aria="${esc(label.en)}"></video>
          <button class="screen-ctl" type="button">❚❚ Pause</button>
          <button class="screen-fs mono" type="button" aria-label="Voir en plein écran" data-en-aria="Watch full screen" data-en="Full screen">Plein écran</button>
          <div class="screen-bar" aria-hidden="true"><i></i></div>
        </div>
        <p class="cs-film-cap mono" data-en="Edit made from my Figma boards · no sound">Montage réalisé à partir de mes planches Figma · sans son</p></div>`, 'ch-film');
    }

    // missions (CERTeM)
    if (p.missions) {
      const rows = p.missions.map((m, k) => `<li class="mission" data-reveal="up" style="--i:${k % 3}">
          <span class="mission-n mono">${m.n}</span>
          ${bi('h3', { fr: m.fr, en: m.en }, 'mission-t')}
          ${bi('p', { fr: m.dFr, en: m.dEn }, 'mission-d')}
        </li>`).join('');
      push('Missions', 'Missions', `<div class="wrap">${head({ fr: 'Les missions', en: 'The missions' })}<ol class="missions">${rows}</ol></div>`);
    }

    (p.chapters || []).forEach((c) => {
      let body = '';
      if (c.text) body += `<div class="cs-text">${bi('p', c.text, '', ' data-reveal="up"')}</div>`;
      if (c.goals) {
        const g = c.goals.fr.map((t, k) => `<li data-reveal="up" style="--i:${k}">${bi('span', { fr: t, en: c.goals.en[k] })}</li>`).join('');
        body += `<div class="cs-goals"><h3 class="mono" data-en="Goals">Objectifs</h3><ol>${g}</ol></div>`;
      }
      if (c.palette) {
        body += `<ul class="cs-palette">${c.palette.map((s, k) => `<li style="--c:${s.c};--i:${k}" data-reveal="rise"><span class="sw"></span><span class="mono">${esc(s.y)}</span><strong>${esc(s.t)}</strong><span class="mono faint">${esc(s.c)}</span></li>`).join('')}</ul>`;
      }
      if (c.details && p.stage) body += posterStage(p, c.details);
      if (c.journey) {
        const steps = c.journey.map((s, k) => `<li><button type="button" class="j-step${k === 0 ? ' is-on' : ''}" data-j="${k}"><span class="mono">${pad(k + 1)}</span>${bi('span', s)}</button></li>`).join('');
        const screens = c.journey.map((s, k) => `<img src="${esc(s.src)}" alt="${esc("Écran — " + s.fr)}" decoding="async" class="${k === 0 ? 'is-on' : ''}" data-j="${k}">`).join('');
        body += `<div class="journey" data-journey>
          <div class="j-phones" aria-live="polite"><div class="mk-phone j-ghost j-ghost--l" aria-hidden="true"><div class="mk-phone-screen"></div></div><div class="mk-phone j-main"><div class="mk-phone-screen">${screens}</div></div><div class="mk-phone j-ghost j-ghost--r" aria-hidden="true"><div class="mk-phone-screen"></div></div></div>
          <div class="j-side"><ol class="j-steps">${steps}</ol>
            <div class="j-ctl mono"><button type="button" class="j-play" aria-pressed="true" data-en="Pause">Pause</button><span class="j-bar" aria-hidden="true"><i></i></span></div></div>
        </div>`;
      }
      if (c.media) body += `<div class="cs-grid">${c.media.map((m, k) => media(m, k, p)).join('')}</div>`;
      if (c.note) body += bi('p', c.note, 'cs-note cs-ch-note mono');
      if (!body) return;
      push(fr(c.title), en(c.title), `<div class="wrap">${head(c.title)}${body}</div>`, 'ch-' + c.k);
    });

    // compétences + bilan
    if (p.skills) {
      const s = p.skills.fr.map((t, k) => `<li data-reveal="up" style="--i:${k % 4}">${bi('span', { fr: t, en: p.skills.en[k] })}</li>`).join('');
      push('Compétences', 'Skills', `<div class="wrap">${head({ fr: 'Compétences mobilisées', en: 'Skills used' })}<ul class="cs-skills">${s}</ul></div>`, 'ch-skills');
    }

    const nextVis = next.coverSmall || next.cover;
    root.innerHTML = `
      <article class="cstudy" style="--cs-bg:${p.bg || '#0E0D0B'};--cs-accent:${p.accent || 'var(--rust)'}">
        <section class="cs-hero" data-seq="${esc(titleOf(p, 'fr'))}" data-seq-en="${esc(titleOf(p, 'en'))}">
          <div class="wrap">
            <nav class="cs-crumbs mono" aria-label="Fil d'Ariane" data-en-aria="Breadcrumb">
              <a class="link" href="index.html#projets" data-back data-en="Home">Accueil</a><span aria-hidden="true">/</span><a class="link" href="projet.html" data-en="All work">Tous les projets</a><span aria-hidden="true">/</span><span aria-current="page">${esc(titleOf(p, 'fr'))}</span>
            </nav>
            <div class="cs-head">
              <h1 class="cs-title" data-reveal="sweep"${titleOf(p, 'en') !== titleOf(p, 'fr') ? ` data-en="${esc(titleOf(p, 'en'))}"` : ''}>${esc(titleOf(p, 'fr'))}</h1>
            </div>
            <div class="cs-open">
              ${bi('p', p.intro, 'cs-lead', ' data-reveal="up"')}
              <dl class="cs-meta mono" data-reveal="up" style="--i:1">${meta}</dl>
            </div>
            ${p.note ? bi('p', p.note, 'cs-note mono') : ''}
            ${p.team ? bi('p', p.team, 'cs-note cs-team mono') : ''}
          </div>
          <div class="cs-vis">${heroVis}</div>
        </section>
        ${chapters.join('')}
        <nav class="cs-next" aria-label="Projet suivant" data-en-aria="Next project">
          <div class="wrap">
            <a class="next-big" href="${href(next)}" data-slate="${esc(titleOf(next, 'fr'))}">
              <span class="mono" data-en="Next project">Projet suivant</span>
              <strong${titleOf(next, 'en') !== titleOf(next, 'fr') ? ` data-en="${esc(titleOf(next, 'en'))}"` : ''}>${esc(titleOf(next, 'fr'))}</strong>
              ${nextVis ? `<span class="next-thumb" aria-hidden="true"><img src="${esc(nextVis)}" alt="" loading="lazy"></span>` : ''}
              <span class="arr" aria-hidden="true">↗</span>
            </a>
            <div class="next-row mono">
              <a class="link" href="projet.html" data-en="All work">Tous les projets</a>
            </div>
          </div>
        </nav>
      </article>`;

    setMeta(p);
    document.body.classList.add('is-case');
  }

  /* ═════════════════ INDEX ═════════════════ */
  function renderIndex(missing) {
    const active = AK.filters.some((f) => f.id === q.get('f')) ? q.get('f') : 'all';
    const count = (id) => (id === 'all' ? P.length : P.filter((p) => (p.filters || []).includes(id)).length);
    const btns = AK.filters.filter((f) => count(f.id) > 0).map((f) =>
      `<button type="button" class="f-btn" data-f="${f.id}" aria-pressed="${f.id === active}"><span data-en="${esc(f.en)}">${esc(f.fr)}</span></button>`).join('');
    const cards = CASES.map((p, i) => {
      const wide = ratioNum(p.ratio) > 1.25;
      const vis = p.card || p.coverSmall || p.cover;
      // plusieurs tailles : le navigateur prend la plus petite qui reste nette à la largeur de la carte
      const sizes = i === 0 ? '(max-width: 640px) 100vw, 94vw' : (wide ? '(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 62vw' : '(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 32vw');
      const set = p.cardSet ? ` srcset="${esc(p.cardSet)}" sizes="${sizes}"` : '';
      const clip = (p.film && p.film.src) || p.video;   // aperçu vidéo au survol
      const fig = vis
        ? `<div class="idx-media${p.contain ? ' is-contain' : ''}" style="aspect-ratio:${wide ? '16 / 10' : '4 / 5'};${p.coverBg ? '--m-bg:' + p.coverBg : ''}"><img src="${esc(vis)}"${set} alt="${esc(fr(p.alt))}" loading="${i < 4 ? 'eager' : 'lazy'}" decoding="async">${clip ? `<video data-src="${esc(clip)}"${p.film ? ' data-start="2.8"' : ''} muted loop playsinline preload="none" aria-hidden="true"></video>` : ''}</div>`
        : `<div class="idx-media idx-slate" style="aspect-ratio:${wide ? '16 / 10' : '4 / 5'}"><strong>${esc(titleOf(p, 'fr'))}</strong><span class="mono">${esc(fr(p.period) || '')}</span></div>`;
      const tag = p.simple ? 'div' : 'a';
      return `<${tag} class="idx-card${p.simple ? ' is-simple' : (wide ? ' is-wide' : '')}"${p.simple ? '' : ` href="${href(p)}"`} data-id="${p.id}" data-cats="${(p.filters || []).join(' ')}" ${p.simple ? '' : `data-cursor="${clip ? 'play' : 'view'}"`} data-slate="${esc(titleOf(p, 'fr'))}" style="--bg:${p.bg || '#0E0D0B'}">
        ${fig}
        <div class="idx-meta">${bi('h2', p.title, 'idx-title')}${p.year ? `<span class="mono idx-y">${esc(p.year)}</span>` : ''}
        ${bi('span', p.kind, 'idx-cats')}</div>
      </${tag}>`;
    }).join('');
    // « À côté » : petits projets sans étude de cas (logo, avatars, TSA)
    const sides = P.filter((p) => p.simple).map((p) => {
      const clip = p.video;
      const vids = (p.chapters || []).flatMap((c) => c.media || []).filter((m) => m.video);
      if (vids.length > 1) {   // série de clips : tous côte à côte
        return `<div class="idx-card is-simple is-trio" data-id="${p.id}" data-cats="${(p.filters || []).join(' ')}">
        <div class="side-trio">${vids.map((m) => `<figure class="side-clip"><div class="idx-media"><img src="${esc(m.poster)}" alt="" loading="lazy" decoding="async"><video data-src="${esc(m.video)}" muted loop playsinline preload="none" aria-hidden="true"></video></div>${m.cap ? bi('figcaption', m.cap, 'side-cap') : ''}</figure>`).join('')}</div>
        <div class="side-meta">${bi('h3', p.title, 'idx-title')}${bi('span', p.kind, 'idx-cats')}${p.blurb ? bi('p', p.blurb, 'side-blurb') : ''}</div>
      </div>`;
      }
      return `<div class="idx-card is-simple" data-id="${p.id}" data-cats="${(p.filters || []).join(' ')}">
        <div class="idx-media${p.contain ? ' is-contain' : ''}" style="${p.coverBg ? '--m-bg:' + p.coverBg : ''}"><img src="${esc(p.coverSmall || p.cover)}" alt="${esc(fr(p.alt))}" loading="lazy" decoding="async">${clip ? `<video data-src="${esc(clip)}" muted loop playsinline preload="none" aria-hidden="true"></video>` : ''}</div>
        <div class="side-meta">${bi('h3', p.title, 'idx-title')}${bi('span', p.kind, 'idx-cats')}${p.blurb ? bi('p', p.blurb, 'side-blurb') : ''}</div>
      </div>`;
    }).join('');
    root.innerHTML = `
      <section class="section idx" data-seq="Index" aria-labelledby="idx-title">
        <div class="wrap">
          <header class="idx-head">
            <h1 class="idx-h" id="idx-title" data-reveal="sweep" data-en="All &lt;em&gt;work&lt;/em&gt;">Tous les <em>projets</em></h1>
          </header>
          ${missing ? `<p class="idx-missing mono" role="status" data-en="This project doesn't exist (anymore). Here is the full index.">Ce projet n'existe pas (ou plus). Voici l'index complet.</p>` : ''}
          <div class="idx-filters" role="group" aria-label="Filtrer par catégorie" data-en-aria="Filter by category"><span class="f-ind" aria-hidden="true"></span>${btns}</div>
          <div class="idx-grid">${cards}</div>
          ${sides ? `<section class="idx-side" aria-labelledby="side-title"><h2 class="idx-side-h" id="side-title" data-en="On the side">À côté</h2><div class="idx-side-grid">${sides}</div></section>` : ''}
          <p class="idx-empty mono" hidden data-en="Nothing in this category yet.">Rien dans cette catégorie pour l'instant.</p>
        </div>
      </section>`;

    const grid = root.querySelector('.idx-grid');
    const bar = root.querySelector('.idx-filters'), ind = bar.querySelector('.f-ind');
    // l'indicateur glisse d'un filtre à l'autre (transform seulement pour la position)
    function moveInd() {
      const b = bar.querySelector('.f-btn[aria-pressed="true"]');
      if (!b) return;
      ind.style.width = b.offsetWidth + 'px';
      ind.style.height = b.offsetHeight + 'px';
      ind.style.transform = `translate(${b.offsetLeft}px,${b.offsetTop}px)`;
      bar.classList.add('has-ind');
    }
    function apply(f, push) {
      root.querySelectorAll('.f-btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      moveInd();
      let shown = 0;
      root.querySelectorAll('.idx-card').forEach((c) => {
        const on = f === 'all' || c.dataset.cats.split(' ').includes(f);
        c.classList.toggle('is-hidden', !on);
        c.hidden = !on;
        c.classList.remove('is-lead');
        if (on) shown++;
      });
      // la première carte visible s'étale sur toute la largeur ; les autres sont centrées
      const lead = grid.querySelector('.idx-card:not([hidden])');
      if (lead) lead.classList.add('is-lead');
      grid.classList.toggle('is-sub', f !== 'all');
      const side = root.querySelector('.idx-side');
      if (side) side.hidden = !side.querySelector('.idx-card:not([hidden])');
      root.querySelector('.idx-empty').hidden = shown > 0;
      if (push) {
        const u = new URL(location.href);
        if (f === 'all') u.searchParams.delete('f'); else u.searchParams.set('f', f);
        history.replaceState(null, '', u.pathname.split('/').pop() + u.search);
      }
      grid.classList.remove('is-filtering'); void grid.offsetWidth; grid.classList.add('is-filtering');
    }
    root.querySelector('.idx-filters').addEventListener('click', (e) => { const b = e.target.closest('.f-btn'); if (b) apply(b.dataset.f, true); });
    apply(active, false);
    // survol : la vidéo du projet remplace la vignette (souris seulement, chargée au premier survol)
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.querySelectorAll('.idx-card video').forEach((v) => {
        const card = v.closest('.idx-card');
        card.addEventListener('pointerenter', () => {
          if (!v.src) {
            v.src = v.dataset.src;
            v.addEventListener('loadedmetadata', () => { v.currentTime = parseFloat(v.dataset.start) || 0; }, { once: true });
          }
          v.play().then(() => card.classList.add('is-playing')).catch(() => {});
        });
        card.addEventListener('pointerleave', () => { v.pause(); card.classList.remove('is-playing'); });
      });
    }
    addEventListener('resize', moveInd, { passive: true });
    document.addEventListener('langchange', () => requestAnimationFrame(moveInd));
    if (document.fonts) document.fonts.ready.then(moveInd);
    requestAnimationFrame(() => bar.classList.add('ind-ready'));
    document.title = (storedLang === 'en' ? 'All work' : 'Tous les projets') + ' — Aksel Chemin';
    document.body.classList.add('is-index');
  }

  /* ── titre et description de la page ───────────────────────── */
  function setMeta(p) {
    const set = (l) => {
      document.title = titleOf(p, l) + ' — ' + (l === 'en' ? en(p.kind) : fr(p.kind)) + ' · Aksel Chemin';
      const d = document.querySelector('meta[name="description"]');
      if (d) d.setAttribute('content', l === 'en' ? en(p.intro) : fr(p.intro));
    };
    set(storedLang);
    document.addEventListener('langchange', (e) => set(e.detail.lang));
    const og = document.querySelector('meta[property="og:title"]'); if (og) og.setAttribute('content', titleOf(p, 'fr') + ' — Aksel Chemin');
    const can = document.querySelector('link[rel="canonical"]'); if (can) can.href = 'https://akselchemin.fr/' + href(p);
  }

  /* ── aiguillage ────────────────────────────────────────────── */
  const id = q.get('id');
  const proj = id && CASES.find((p) => p.id === id);
  if (proj) renderCase(proj); else renderIndex(!!id && !P.some((p) => p.id === id));

  /* ── interactions (après rendu) ────────────────────────────── */
  // retour vers l'accueil : on y retrouvera sa position
  root.addEventListener('click', (e) => {
    const back = e.target.closest('[data-back]');
    if (back) { try { sessionStorage.setItem('ak-return', '1'); } catch (err) {} }
    const card = e.target.closest('.idx-card, .next-big');
    if (card) {
      try { sessionStorage.setItem('ak-last-id', card.dataset.id || ''); } catch (err) {}
      const m = card.querySelector('.idx-media, .next-thumb');
      if (m) m.style.viewTransitionName = 'work-media';
    }
  });
  // agrandir au clavier (Entrée / Espace) les éléments « role=button »
  root.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-view][role="button"]')) { e.preventDefault(); e.target.click(); }
  });
  // film du projet : plein écran + clic sur la barre pour se placer dans le film
  root.querySelectorAll('.cs-film').forEach((scr) => {
    const v = scr.querySelector('video'), fs = scr.querySelector('.screen-fs'), bar = scr.querySelector('.screen-bar');
    if (fs) fs.addEventListener('click', () => {
      const go = v.requestFullscreen || v.webkitRequestFullscreen || v.webkitEnterFullscreen;
      if (go) { const r = go.call(v); if (r && r.catch) r.catch(() => {}); }
      delete v.dataset.userPaused; v.play().catch(() => {});
    });
    if (bar) {
      bar.setAttribute('data-cursor', 'drag');
      bar.addEventListener('click', (e) => {
        if (!v.duration) return;
        const r = bar.getBoundingClientRect();
        v.currentTime = Math.min(v.duration - 0.05, Math.max(0, (e.clientX - r.left) / r.width * v.duration));
      });
    }
  });
  // pages longues : l'indice disparaît dès qu'on fait défiler
  root.querySelectorAll('.mk-scroll').forEach((s) => s.addEventListener('scroll', () => s.classList.add('is-scrolled'), { passive: true, once: true }));

  // parcours joueur : lecture automatique quand il est visible
  root.querySelectorAll('[data-journey]').forEach((j) => {
    const imgs = [...j.querySelectorAll('.j-main img')], steps = [...j.querySelectorAll('.j-step')];
    const playBtn = j.querySelector('.j-play'), bar = j.querySelector('.j-bar i');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let k = 0, timer = null, playing = !reduced, visible = false;
    const DUR = 2600;
    function show(n) {
      k = (n + imgs.length) % imgs.length;
      imgs.forEach((im, x) => { im.classList.toggle('is-on', x === k); im.classList.toggle('is-prev', x === (k - 1 + imgs.length) % imgs.length); });
      steps.forEach((s, x) => { s.classList.toggle('is-on', x === k); s.setAttribute('aria-current', x === k ? 'step' : 'false'); });
      const l = j.querySelector('.j-ghost--l .mk-phone-screen'), r = j.querySelector('.j-ghost--r .mk-phone-screen');
      l.style.backgroundImage = `url("${imgs[(k - 1 + imgs.length) % imgs.length].getAttribute('src')}")`;
      r.style.backgroundImage = `url("${imgs[(k + 1) % imgs.length].getAttribute('src')}")`;
      if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = playing && visible ? `jbar ${DUR}ms linear forwards` : 'none'; }
    }
    function tick() { clearTimeout(timer); if (playing && visible) timer = setTimeout(() => { show(k + 1); tick(); }, DUR); }
    steps.forEach((s, x) => s.addEventListener('click', () => { playing = false; playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = doc.lang === 'en' ? 'Play' : 'Lecture'; show(x); tick(); }));
    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.textContent = playing ? 'Pause' : (doc.lang === 'en' ? 'Play' : 'Lecture');
      show(k); tick();
    });
    if (!playing) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = 'Lecture'; }
    new IntersectionObserver((es) => es.forEach((e) => { visible = e.isIntersecting; show(k); tick(); }), { threshold: 0.35 }).observe(j);
    show(0);
  });

  // année du pied de page
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
  // disponibilité
  const av = AK.site && AK.site.availability;
  if (av) document.querySelectorAll('[data-avail]').forEach((el) => { el.textContent = av.fr; el.setAttribute('data-en', av.en); });
})();
