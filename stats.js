/* Comptage des visites (GoatCounter) : sans cookie, sans IP stockée,
   sans profilage → pas de bandeau de consentement requis (RGPD).
   Rien n'est affiché aux visiteurs : les statistiques ne sont visibles
   que dans ton tableau de bord privé GoatCounter (après connexion).
   Tant que GC_CODE est vide, rien n'est chargé.
   « Do Not Track » est respecté : le visiteur n'est pas compté. */
(function () {
    'use strict';

    var GC_CODE = 'lucalass';   // ← ton identifiant GoatCounter (https://TON-CODE.goatcounter.com)

    if (!GC_CODE) return;
    if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter', 'https://' + GC_CODE + '.goatcounter.com/count');
    document.head.appendChild(s);
})();
