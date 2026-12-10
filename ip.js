/* « Scan de visiteur » humoristique.
   RGPD : rien n'est stocké (ni cookie, ni localStorage, ni envoi à mon serveur).
   L'IP n'est demandée qu'après un clic explicite, affichée puis oubliée
   avec la page. Le reste (navigateur, écran, fuseau) est lu localement. */
(function () {
    'use strict';

    var API = 'https://api.ipify.org?format=json';
    var root = document.documentElement;
    var L = function () { return root.lang === 'en' ? 'en' : 'fr'; };

    var T = {
        fr: {
            title: 'visitor@portfolio:~$',
            ask: 'Psst, recruteur·se… tu veux voir ce que ton IP dit de toi ?',
            go: 'Lancer le scan',
            no: 'Non merci',
            load: 'Scan en cours… (aucune panique)',
            fail: 'Scan impossible : ton navigateur ou ton bloqueur de pub protège bien ton IP. Respect. 🕶️',
            ip: 'Ton IP',
            rgpd: 'RGPD : rien n\'est enregistré ni stocké. L\'IP est juste lue le temps d\'un sourire, puis oubliée en fermant l\'onglet. Elle est obtenue via api.ipify.org uniquement après ton clic.',
            labels: { os: 'Système', br: 'Navigateur', sc: 'Écran', tz: 'Fuseau', lg: 'Langue' },
            v6: [
                'IPv6 : tu es déjà dans le futur. Moi aussi, je cherche un stage dedans. 🚀',
                'Une IPv6 ! Seul le Wi-Fi de ton entreprise ne l\'a pas encore compris.'
            ],
            v4: [
                'Cette IP a l\'air honnête. Ça tombe bien, moi aussi : je ne fais du pentest que sur mes labs. 😇',
                'J\'ai tracé ton IP jusqu\'à… ta box. Elle est au salon, derrière la plante verte. 🌿',
                'Bonne nouvelle : ton IP est valide. Mauvaise nouvelle : elle est aussi lisible par tout le monde. D\'où l\'intérêt de recruter un technicien cybersécurité.',
                'Cette adresse a déjà envoyé 0 mail de phishing. Vérifié. Probablement.',
                'Ton IP finit par un nombre. Mon CV aussi finit bien : « Disponible avril → juillet 2027 ». 😉',
                'Alerte : 127.0.0.1 c\'est chez moi, mais toi tu es bienvenu·e chez moi quand même.',
                'Ton FAI te surveille moins bien que moi je surveille mes logs avec Grafana. 📊',
                'J\'ai tenté nmap sur ton IP… je plaisante. Je ne scanne que ce qui m\'appartient (ou que l\'on m\'autorise). 🛡️'
            ],
            hour: {
                night: 'Il est tard (ou tôt) : tu recrutes la nuit ? Respect, dévouement digne d\'un SOC 24/7. 🦉',
                morning: 'Café en main ? Moi je suis déjà en train de lire des logs. ☕',
                lunch: 'Pause déj\' ? Mon portfolio se digère très bien. 🍕',
                eve: 'Fin de journée : parfait, il reste juste le temps de m\'écrire. 📬'
            },
            bye: 'Aucune donnée n\'a été conservée. Tu peux fermer ce panneau.'
        },
        en: {
            title: 'visitor@portfolio:~$',
            ask: 'Psst, recruiter… want to see what your IP says about you?',
            go: 'Run scan',
            no: 'No thanks',
            load: 'Scanning… (don\'t panic)',
            fail: 'Scan failed: your browser or ad-blocker is protecting your IP nicely. Respect. 🕶️',
            ip: 'Your IP',
            rgpd: 'GDPR: nothing is recorded or stored. The IP is just read for a smile, then forgotten when you close the tab. It is fetched from api.ipify.org only after your click.',
            labels: { os: 'System', br: 'Browser', sc: 'Screen', tz: 'Timezone', lg: 'Language' },
            v6: [
                'IPv6: you\'re already living in the future. I\'m looking for an internship there too. 🚀',
                'An IPv6! Only your company Wi-Fi hasn\'t figured it out yet.'
            ],
            v4: [
                'This IP looks honest. Same here: I only pentest my own labs. 😇',
                'I traced your IP to… your router. It\'s in the living room, behind the plant. 🌿',
                'Good news: your IP is valid. Bad news: everyone can read it. Hence hiring a cybersecurity technician.',
                'This address has sent 0 phishing emails so far. Verified. Probably.',
                'Your IP ends with a number. My CV ends well too: "Available April → July 2027". 😉',
                'Fun fact: 127.0.0.1 is my place, but you\'re welcome anyway.',
                'Your ISP watches you less closely than I watch my logs with Grafana. 📊',
                'I tried nmap on your IP… kidding. I only scan what I own (or am authorized to). 🛡️'
            ],
            hour: {
                night: 'It\'s late (or early): recruiting at night? Respect, SOC 24/7 level dedication. 🦉',
                morning: 'Coffee in hand? I\'m already reading logs. ☕',
                lunch: 'Lunch break? My portfolio digests well. 🍕',
                eve: 'End of the day: just enough time to email me. 📬'
            },
            bye: 'No data was kept. You can close this panel.'
        }
    };

    function hash(s) {
        var h = 0;
        for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return h;
    }

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function getOS() {
        var u = navigator.userAgent;
        if (/Windows/.test(u)) return 'Windows';
        if (/Android/.test(u)) return 'Android';
        if (/iPhone|iPad|iPod/.test(u)) return 'iOS';
        if (/Mac OS X|Macintosh/.test(u)) return 'macOS';
        if (/CrOS/.test(u)) return 'ChromeOS';
        if (/Linux/.test(u)) return 'Linux';
        return '?';
    }

    function getBrowser() {
        var u = navigator.userAgent;
        if (/Edg\//.test(u)) return 'Edge';
        if (/OPR\/|Opera/.test(u)) return 'Opera';
        if (/Firefox\//.test(u)) return 'Firefox';
        if (/Chrome\//.test(u)) return 'Chrome';
        if (/Safari\//.test(u)) return 'Safari';
        return '?';
    }

    function hourJoke(t) {
        var h = new Date().getHours();
        if (h < 6 || h >= 23) return t.hour.night;
        if (h < 11) return t.hour.morning;
        if (h < 14) return t.hour.lunch;
        return t.hour.eve;
    }

    var box = document.createElement('aside');
    box.className = 'ip-scan';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-live', 'polite');
    box.hidden = true;
    document.body.appendChild(box);

    var state = 'ask';   // ask | load | done | fail
    var ip = null;       // gardée en mémoire uniquement

    function render() {
        var t = T[L()];
        var html = '<div class="ip-bar"><span>' + t.title + '</span>' +
            '<button type="button" class="ip-x" aria-label="close">×</button></div><div class="ip-body">';

        if (state === 'ask') {
            html += '<p>' + t.ask + '</p><div class="ip-actions">' +
                '<button type="button" class="ip-go">' + t.go + '</button>' +
                '<button type="button" class="ip-no">' + t.no + '</button></div>' +
                '<p class="ip-small">' + t.rgpd + '</p>';
        } else if (state === 'load') {
            html += '<p class="ip-cursor">' + t.load + '</p>';
        } else if (state === 'fail') {
            html += '<p>' + t.fail + '</p>';
        } else {
            var isV6 = ip.indexOf(':') !== -1;
            var pool = isV6 ? t.v6 : t.v4;
            var joke = pool[hash(ip) % pool.length];
            var info = [
                [t.labels.os, getOS()],
                [t.labels.br, getBrowser()],
                [t.labels.sc, screen.width + '×' + screen.height],
                [t.labels.tz, (Intl.DateTimeFormat().resolvedOptions().timeZone || '?')],
                [t.labels.lg, navigator.language || '?']
            ];
            html += '<p class="ip-line"><span class="ip-k">' + t.ip + '</span> <span class="ip-v">' + esc(ip) + '</span></p>';
            html += '<ul class="ip-info">' + info.map(function (r) {
                return '<li><span class="ip-k">' + r[0] + '</span> ' + esc(r[1]) + '</li>';
            }).join('') + '</ul>';
            html += '<p>' + joke + '</p><p>' + hourJoke(t) + '</p>';
            html += '<p class="ip-small">' + t.rgpd + ' ' + t.bye + '</p>';
        }
        box.innerHTML = html + '</div>';
    }

    function close() { box.hidden = true; ip = null; }

    function run() {
        state = 'load'; render();
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 6000);
        fetch(API, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ctrl ? ctrl.signal : undefined })
            .then(function (r) { return r.json(); })
            .then(function (d) {
                if (!d || !d.ip) throw new Error('no ip');
                ip = String(d.ip); state = 'done'; render();
            })
            .catch(function () { state = 'fail'; render(); })
            .then(function () { clearTimeout(timer); });
    }

    /* Discret au scroll : dès qu'on quitte le haut de page, le panneau
       descend et ne laisse dépasser que sa barre (clic sur la barre = ouvrir). */
    var opened = false;
    function onScroll() {
        var low = window.scrollY > 120 && !opened;
        box.classList.toggle('ip-low', low);
        if (window.scrollY <= 120) opened = false;
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    box.addEventListener('click', function (e) {
        if (box.classList.contains('ip-low') && e.target.closest('.ip-bar') && !e.target.closest('.ip-x')) {
            opened = true; box.classList.remove('ip-low'); return;
        }
        var c = e.target.closest('button');
        if (!c) return;
        if (c.classList.contains('ip-go')) run();
        else close();
    });

    window.addEventListener('langchange', function () { if (!box.hidden) render(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });

    setTimeout(function () { render(); box.hidden = false; onScroll(); }, 3000);
})();
