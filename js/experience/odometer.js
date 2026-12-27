(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    let odoTriggers = [];

    function build(el, initialStr) {
        if (!el) return;
        const val = String(initialStr ?? el.getAttribute('data-odo-value') ?? '00');
        el.innerHTML = '';
        el.dataset.currentOdo = val;

        // Pure non-numeric text (e.g. "Present") renders as a crossfading span instead of digit strips
        if (val && !/\d/.test(val)) {
            const textNode = document.createElement('span');
            textNode.className = 'odo-text-token';
            textNode.textContent = val;
            el.appendChild(textNode);
            return;
        }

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

    function set(el, nextStr, force = false) {
        if (!el) return;
        const str = String(nextStr);

        if (el.hasAttribute('data-target') && el.id !== 'preloaderOdo') {
            el.setAttribute('data-target', str);
            if (!force && el.dataset.odoRevealed !== 'true') {
                return;
            }
        }

        // Handle pure text values (e.g. "Present" or empty "") with smooth crossfade
        if (!str || !/\d/.test(str)) {
            const prev = el.dataset.currentOdo ?? '';
            el.dataset.currentOdo = str;
            if (!str) {
                el.innerHTML = '';
                return;
            }
            const existing = el.querySelector('.odo-text-token');
            if (existing && prev === str) return;
            el.innerHTML = '';
            const span = document.createElement('span');
            span.className = 'odo-text-token';
            span.textContent = str;
            el.appendChild(span);
            requestAnimationFrame(() => span.classList.add('is-visible'));
            return;
        }

        // Rebuild if switching from text token or digit count changed
        const hasTextToken = Boolean(el.querySelector('.odo-text-token'));
        if (hasTextToken || !el.children.length || el.dataset.currentOdo?.length !== str.length) {
            const prevVal = el.dataset.currentOdo || '0'.repeat(str.length);
            const startSeed = /\d/.test(prevVal) && prevVal.length === str.length ? prevVal : '0'.repeat(str.length);
            build(el, startSeed);
            // Force layout before rolling to target digits
            void el.offsetHeight;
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

    function killScrollTriggers() {
        if (odoTriggers.length) {
            odoTriggers.forEach((t) => {
                if (t && typeof t.kill === 'function') t.kill();
            });
            odoTriggers = [];
        }
    }

    function revealAll() {
        document.querySelectorAll('.odometer[data-target]').forEach((odo) => {
            if (odo.id === 'preloaderOdo') return;
            odo.dataset.odoRevealed = 'true';
            set(odo, odo.getAttribute('data-target') || '00', true);
        });
    }

    function initScrollTriggers(hasScrollTrigger, prefersReducedMotion) {
        killScrollTriggers();
        const scrollOdos = Array.from(document.querySelectorAll('.odometer[data-target]')).filter(
            (el) => el.id !== 'preloaderOdo'
        );

        if (prefersReducedMotion || !hasScrollTrigger) {
            revealAll();
            return;
        }

        scrollOdos.forEach((odo) => {
            if (odo.dataset.odoRevealed === 'true') {
                set(odo, odo.getAttribute('data-target') || '00', true);
                return;
            }

            const trigger = ScrollTrigger.create({
                trigger: odo,
                start: 'top 90%',
                once: true,
                onEnter: () => {
                    odo.dataset.odoRevealed = 'true';
                    set(odo, odo.getAttribute('data-target') || '00', true);
                },
            });
            odoTriggers.push(trigger);
        });
    }

    function initAll() {
        document.querySelectorAll('.odometer').forEach((el) => {
            build(el, el.getAttribute('data-odo-value') || '00');
        });
    }

    app.odometer = {
        build,
        set,
        initAll,
        initScrollTriggers,
        killScrollTriggers,
        revealAll,
    };
})();
