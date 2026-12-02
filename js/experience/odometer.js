(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    function build(el, initialStr) {
        if (!el) return;
        const val = String(initialStr ?? el.getAttribute('data-odo-value') ?? '00');
        el.innerHTML = '';
        el.dataset.currentOdo = val;

        for (const ch of val) {
            if (/\d/.test(ch)) {
                const mask = document.createElement('span');
                mask.className = 'odo-digit-mask';
                const strip = document.createElement('span');
                strip.className = 'odo-strip';
                for (let d = 0; d <= 9; d++) {
                    const cell = document.createElement('span');
                    cell.textContent = d;
                    strip.appendChild(cell);
                }
                strip.style.transform = `translateY(-${Number(ch) * 10}%)`;
                mask.appendChild(strip);
                el.appendChild(mask);
            } else {
                const sep = document.createElement('span');
                sep.className = 'odo-sep';
                sep.textContent = ch;
                el.appendChild(sep);
            }
        }
    }

    function set(el, nextStr) {
        if (!el) return;
        const str = String(nextStr);
        if (!el.children.length || el.dataset.currentOdo?.length !== str.length) {
            build(el, str);
            return;
        }
        el.dataset.currentOdo = str;
        const children = Array.from(el.children);
        str.split('').forEach((ch, idx) => {
            const node = children[idx];
            if (!node) return;
            if (/\d/.test(ch) && node.classList.contains('odo-digit-mask')) {
                const strip = node.firstElementChild;
                if (strip) {
                    strip.style.transform = `translateY(-${Number(ch) * 10}%)`;
                }
            } else {
                node.textContent = ch;
            }
        });
    }

    function initAll() {
        document.querySelectorAll('.odometer').forEach((el) => {
            build(el, el.getAttribute('data-odo-value') || '00');
        });
    }

    app.odometer = { build, set, initAll };
})();
