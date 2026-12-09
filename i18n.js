/* Bascule FR / EN : les textes anglais sont dans les attributs data-en. */
(function () {
    'use strict';

    var KEY = 'siteLang';
    var root = document.documentElement;
    var btn = document.getElementById('langToggle');
    var titleFr = document.title;

    function setLang(lang, silent) {
        root.lang = lang;

        document.querySelectorAll('[data-en]').forEach(function (el) {
            if (el.dataset.fr === undefined) el.dataset.fr = el.innerHTML;
            el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.fr;
        });

        document.querySelectorAll('[data-ph-en]').forEach(function (el) {
            if (el.dataset.phFr === undefined) el.dataset.phFr = el.getAttribute('placeholder') || '';
            el.setAttribute('placeholder', lang === 'en' ? el.dataset.phEn : el.dataset.phFr);
        });

        document.querySelectorAll('[data-href-en]').forEach(function (el) {
            if (el.dataset.hrefFr === undefined) el.dataset.hrefFr = el.getAttribute('href');
            el.setAttribute('href', lang === 'en' ? el.dataset.hrefEn : el.dataset.hrefFr);
        });

        if (root.dataset.titleEn) document.title = lang === 'en' ? root.dataset.titleEn : titleFr;
        if (btn) btn.textContent = lang === 'en' ? 'FR' : 'EN';

        try { localStorage.setItem(KEY, lang); } catch (e) { }
        if (!silent) window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
    }

    if (btn) {
        btn.addEventListener('click', function () {
            setLang(root.lang === 'en' ? 'fr' : 'en');
        });
    }

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) { }
    if (saved === 'en') setLang('en', true);
})();
