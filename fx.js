/* Effets « signature » du portfolio : décodage du nom, rôles tapés,
   compteurs, lueur des cartes. */
(function () {
    'use strict';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1. Nom qui se « décode » ---------- */
    var nameEl = document.getElementById('nameText');
    var GLYPHS = '!<>-_\\/[]{}=+*^?#01';

    function scramble(el, finalText, duration) {
        if (reduce) { el.textContent = finalText; return; }
        var start = performance.now();
        (function frame(now) {
            var p = Math.min((now - start) / duration, 1);
            var out = '';
            for (var i = 0; i < finalText.length; i++) {
                var c = finalText[i];
                if (c === ' ' || i < finalText.length * p) out += c;
                else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
            }
            el.textContent = out;
            if (p < 1) requestAnimationFrame(frame);
        })(start);
    }

    if (nameEl) {
        var finalName = nameEl.textContent;
        scramble(nameEl, finalName, 1100);
        nameEl.addEventListener('mouseenter', function () { scramble(nameEl, finalName, 600); });
    }

    /* ---------- 2. Rôles tapés au clavier ---------- */
    var roleEl = document.getElementById('roleText');
    if (roleEl) {
        var rolesByLang = {
            fr: [
                'technicien cybersécurité',
                'pentester en formation',
                'développeur web',
                'passionné de sécurité de l’IA'
            ],
            en: [
                'cybersecurity technician',
                'pentester in training',
                'web developer',
                'AI security enthusiast'
            ]
        };
        var roles = rolesByLang.fr;
        if (reduce) {
            roleEl.textContent = roles[0];
        } else {
            var ri = 0, ci = 0, deleting = false;
            (function tick() {
                roles = rolesByLang[document.documentElement.lang === 'en' ? 'en' : 'fr'];
                var word = roles[ri % roles.length];
                ci += deleting ? -1 : 1;
                roleEl.textContent = word.slice(0, ci);
                var delay = deleting ? 35 : 70;
                if (!deleting && ci === word.length) { deleting = true; delay = 1600; }
                else if (deleting && ci === 0) { deleting = false; ri = (ri + 1) % roles.length; delay = 350; }
                setTimeout(tick, delay);
            })();
        }
    }

    /* ---------- 3. Compteurs ---------- */
    var counters = document.querySelectorAll('[data-count]');
    function runCounter(el) {
        var target = parseInt(el.getAttribute('data-count'), 10);
        if (reduce) { el.textContent = target; return; }
        var start = performance.now(), dur = 1400;
        (function frame(now) {
            var p = Math.min((now - start) / dur, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(frame);
        })(start);
    }
    if ('IntersectionObserver' in window) {
        var cio = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { runCounter(en.target); cio.unobserve(en.target); }
            });
        }, { threshold: 0.6 });
        counters.forEach(function (c) { cio.observe(c); });
    } else {
        counters.forEach(runCounter);
    }

    /* ---------- 4. Lueur qui suit la souris sur les cartes ---------- */
    var cards = document.querySelectorAll('.skill-card, .project-card, .hobby-card, .stat');
    cards.forEach(function (card) {
        card.classList.add('spot');
        card.addEventListener('mousemove', function (e) {
            var r = card.getBoundingClientRect();
            card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            card.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });
})();
