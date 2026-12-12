/* Statistiques de vues (GoatCounter) : sans cookie, sans IP stockée,
   sans profilage → pas de bandeau de consentement requis (RGPD).
   Tant que GC_CODE est vide, rien n'est chargé ni affiché.
   Le respect de « Do Not Track » est activé : le visiteur n'est pas compté. */
(function () {
    'use strict';

    var GC_CODE = '';   // ← ton identifiant GoatCounter (https://TON-CODE.goatcounter.com)

    var panel = document.getElementById('viewStats');
    if (!GC_CODE || !panel) return;

    var base = 'https://' + GC_CODE + '.goatcounter.com';
    var root = document.documentElement;
    var dnt = navigator.doNotTrack === '1' || window.doNotTrack === '1';

    /* 1. Comptage de la visite */
    if (!dnt) {
        var s = document.createElement('script');
        s.async = true;
        s.src = 'https://gc.zgo.at/count.js';
        s.setAttribute('data-goatcounter', base + '/count');
        document.head.appendChild(s);
    }

    /* 2. Panneau public (nécessite « Allow adding visitor counts » dans GoatCounter) */
    var data = null;
    var T = {
        fr: { views: 'vues', uniq: 'visiteurs', dash: 'Voir le détail', note: 'Statistiques anonymes (sans cookie ni IP stockée)' },
        en: { views: 'views', uniq: 'visitors', dash: 'See details', note: 'Anonymous stats (no cookie, no stored IP)' }
    };

    function draw() {
        if (!data) return;
        var t = T[root.lang === 'en' ? 'en' : 'fr'];
        panel.innerHTML =
            '<span class="vs-n">' + data.count + '</span> ' + t.views +
            ' · <span class="vs-n">' + data.count_unique + '</span> ' + t.uniq +
            ' · <a href="' + base + '" target="_blank" rel="noopener noreferrer">' + t.dash + '</a>' +
            '<small>' + t.note + '</small>';
        panel.hidden = false;
    }

    function load() {
        fetch(base + '/counter/TOTAL.json', { credentials: 'omit', referrerPolicy: 'no-referrer' })
            .then(function (r) { if (!r.ok) throw 0; return r.json(); })
            .then(function (d) {
                data = {
                    count: String(d.count).replace(/[^\d\s  ]/g, ''),
                    count_unique: String(d.count_unique).replace(/[^\d\s  ]/g, '')
                };
                draw();
            })
            .catch(function () { /* silencieux : le panneau reste caché */ });
    }

    window.addEventListener('langchange', draw);
    /* léger délai : laisse le compteur enregistrer la visite courante */
    window.addEventListener('load', function () { setTimeout(load, 1500); });
})();
