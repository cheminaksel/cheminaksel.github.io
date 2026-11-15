/* ──────────────────────────────────────────────
   Bascule de langue FR / EN (partagé sur tout le site)
   - Le texte FR reste dans le HTML par défaut.
   - Chaque élément traduit porte un attribut data-en="..."
   - Le choix est mémorisé dans localStorage et appliqué
     automatiquement sur toutes les pages.
   - Le style du bouton est défini dans assets/css/montage.css.
   - Un événement "langchange" est émis à chaque bascule pour que
     les libellés générés en JS (timeline, boutons) se mettent à jour.
─────────────────────────────────────────────── */
(function () {
  const STORE = 'ak_lang';
  const getLang = () => { try { return localStorage.getItem(STORE) || 'fr'; } catch (e) { return 'fr'; } };
  const setLang = (l) => { try { localStorage.setItem(STORE, l); } catch (e) { /* stockage indisponible */ } };

  function apply(l) {
    document.querySelectorAll('[data-en]').forEach((el) => {
      if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML;
      el.innerHTML = (l === 'en') ? el.getAttribute('data-en') : el.dataset.fr;
    });
    document.querySelectorAll('[data-en-aria]').forEach((el) => {
      if (el.dataset.frAria === undefined) el.dataset.frAria = el.getAttribute('aria-label') || '';
      el.setAttribute('aria-label', (l === 'en') ? el.getAttribute('data-en-aria') : el.dataset.frAria);
    });
    document.documentElement.lang = l;
    document.querySelectorAll('.lang-toggle').forEach((b) => {
      b.textContent = (l === 'en') ? 'FR' : 'EN';
      b.setAttribute('aria-label', (l === 'en') ? 'Passer en français' : 'Switch to English');
    });
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: l } }));
  }

  function init() {
    apply(getLang());
    document.querySelectorAll('.lang-toggle').forEach((b) => {
      b.addEventListener('click', () => {
        const next = (getLang() === 'en') ? 'fr' : 'en';
        setLang(next);
        apply(next);
      });
    });
  }

  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
