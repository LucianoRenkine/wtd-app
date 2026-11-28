/* ── Decoración navideña: fondo ambiente (8/12 → 6/1) ──
   Estrellas, nieve y una guirnalda de luces arriba de la página, sin
   bloquear nada ni tapar el contenido. Un solo script para sumarlo a
   cualquier página — no hace falta tocar su HTML.
   ?xmasPreview=1 en la URL la fuerza, sin esperar a la fecha real
   (para probarla). El popup de "¡Feliz Navidad!" / "¡Feliz Año Nuevo!"
   es aparte y vive solo en Home (index.html), con su propia lógica. */
(function () {
    function inSeason(today) {
        const m = today.getMonth() + 1, d = today.getDate();
        return (m === 12 && d >= 8) || (m === 1 && d <= 6);
    }

    function buildStarsAndSnow(container) {
        for (let i = 0; i < 40; i++) {
            const s = document.createElement('div');
            s.className = 'xmas-star';
            s.textContent = Math.random() < 0.5 ? '✦' : '✧';
            s.style.left = Math.random() * 100 + '%';
            s.style.top = Math.random() * 100 + '%';
            s.style.fontSize = (0.6 + Math.random() * 1.1) + 'em';
            s.style.animationDelay = (Math.random() * 2.4) + 's';
            container.appendChild(s);
        }
        for (let i = 0; i < 34; i++) {
            const f = document.createElement('div');
            f.className = 'xmas-snow';
            f.textContent = '❄';
            f.style.left = Math.random() * 100 + '%';
            f.style.fontSize = (0.7 + Math.random() * 1) + 'em';
            f.style.animationDuration = (7 + Math.random() * 6) + 's';
            f.style.animationDelay = (Math.random() * 8) + 's';
            container.appendChild(f);
        }
    }

    function buildLights(box) {
        const colors = ['#ff5a5a', '#5aff8a', '#ffd35a', '#5ab8ff', '#ff5ad1'];
        const n = Math.ceil(window.innerWidth / 36);
        let html = '<svg width="100%" height="60" style="position:absolute;top:0;left:0">';
        for (let i = 0; i < n; i++) {
            const x = i * 36 + 18;
            html += `<path d="M${x - 18} 6 Q${x} 26 ${x + 18} 6" stroke="#2a2a2a" stroke-width="2" fill="none"/>`;
        }
        for (let i = 0; i < n; i++) {
            const x = i * 36 + 18;
            html += `<circle class="xmas-bulb" cx="${x}" cy="18" r="5" fill="${colors[i % colors.length]}" style="animation-delay:${(i % 5) * 0.2}s"/>`;
        }
        box.innerHTML = html + '</svg>';
    }

    function init() {
        const preview = new URLSearchParams(location.search).get('xmasPreview');
        if (!(preview || inSeason(new Date()))) return;

        const bg = document.createElement('div');
        bg.className = 'xmas-bg';
        document.body.insertBefore(bg, document.body.firstChild);
        buildStarsAndSnow(bg);

        const lights = document.createElement('div');
        lights.className = 'xmas-bg-lights';
        document.body.insertBefore(lights, document.body.firstChild);
        buildLights(lights);

        // Un frame después, para que la transición de opacity se vea.
        requestAnimationFrame(() => {
            bg.classList.add('active');
            lights.classList.add('active');
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
