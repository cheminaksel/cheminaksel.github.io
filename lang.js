/* ──────────────────────────────────────────────
   Langue : le site est en français.
   Le bouton FR / EN a été retiré : les navigateurs proposent
   eux-mêmes la traduction (la page déclare lang="fr").
   Ce script efface l'ancien choix mémorisé (ak_lang) pour
   qu'aucun visiteur ne reste bloqué sur l'ancienne version anglaise.
   Les attributs data-en restent dans le HTML, sans effet :
   ils permettent de remettre la bascule plus tard si besoin.
─────────────────────────────────────────────── */
(function () {
  try { localStorage.removeItem('ak_lang'); } catch (e) { /* stockage indisponible */ }
})();
