/* Fond animé (réseau de points) + effets liés au défilement.
   Partagé par index.html et cv.html. */
(function () {
    'use strict';

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ---------- Barre de progression du défilement ----------
    var bar = document.createElement('div');
    bar.className = 'scroll-progress';
    document.body.appendChild(bar);

    // ---------- Canvas du fond ----------
    var canvas = document.createElement('canvas');
    canvas.id = 'bg-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    var ctx = canvas.getContext('2d');

    var w = 0, h = 0, dpr = 1, nodes = [];
    var mouse = { x: -9999, y: -9999 };
    var scrollY = window.scrollY || 0;
    var smoothScroll = scrollY;
    var ACCENT = '74, 222, 128';
    var LINK = 140;

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = w + 'px';
        canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        var count = Math.round(Math.min(110, Math.max(36, (w * h) / 15000)));
        nodes = [];
        for (var i = 0; i < count; i++) {
            nodes.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.28,
                vy: (Math.random() - 0.5) * 0.28,
                z: 0.3 + Math.random() * 0.9,   // profondeur : décale plus ou moins au scroll
                r: 0.8 + Math.random() * 1.4
            });
        }
    }

    function draw() {
        smoothScroll += (scrollY - smoothScroll) * 0.08;
        ctx.clearRect(0, 0, w, h);

        var pos = nodes.map(function (n) {
            if (!reduce) {
                n.x += n.vx;
                n.y += n.vy;
                if (n.x < -20) n.x = w + 20;
                if (n.x > w + 20) n.x = -20;
                if (n.y < -20) n.y = h + 20;
                if (n.y > h + 20) n.y = -20;
            }
            // parallaxe : les points montent à des vitesses différentes quand on défile
            var py = ((n.y - smoothScroll * 0.35 * n.z) % (h + 40) + (h + 40)) % (h + 40) - 20;
            return { x: n.x, y: py, r: n.r, z: n.z };
        });

        for (var i = 0; i < pos.length; i++) {
            var a = pos[i];
            for (var j = i + 1; j < pos.length; j++) {
                var b = pos[j];
                var dx = a.x - b.x, dy = a.y - b.y;
                var d = Math.sqrt(dx * dx + dy * dy);
                if (d < LINK) {
                    ctx.strokeStyle = 'rgba(' + ACCENT + ',' + (0.16 * (1 - d / LINK)).toFixed(3) + ')';
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
            // liens vers le curseur
            var mx = a.x - mouse.x, my = a.y - mouse.y;
            var md = Math.sqrt(mx * mx + my * my);
            if (md < 170) {
                ctx.strokeStyle = 'rgba(' + ACCENT + ',' + (0.4 * (1 - md / 170)).toFixed(3) + ')';
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
            ctx.fillStyle = 'rgba(' + ACCENT + ',' + (0.35 + 0.35 * a.z).toFixed(2) + ')';
            ctx.beginPath();
            ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
            ctx.fill();
        }

        if (!reduce) requestAnimationFrame(draw);
    }

    // ---------- Effets liés au défilement ----------
    var hero = document.querySelector('.hero-content');
    var header = document.getElementById('header');
    var links = [].slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
    var sections = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var ticking = false;

    function onScroll() {
        scrollY = window.scrollY || 0;
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            ticking = false;
            var max = document.documentElement.scrollHeight - window.innerHeight;
            bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';

            if (header) header.classList.toggle('scrolled', scrollY > 10);

            // le bloc d'accueil glisse et s'estompe pendant le défilement
            if (hero && !reduce) {
                var p = Math.min(scrollY / (window.innerHeight * 0.7), 1);
                hero.style.transform = 'translateY(' + (p * 60).toFixed(1) + 'px)';
                hero.style.opacity = (1 - p * 0.9).toFixed(2);
            }

            // lien de menu actif selon la section visible
            var current = -1;
            sections.forEach(function (s, i) {
                if (s && s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = i;
            });
            links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
        });
    }

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener('mouseleave', function () { mouse.x = mouse.y = -9999; });

    resize();
    draw();
    onScroll();
})();
