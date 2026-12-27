(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    let isMenuOpen = false;
    let lastFocusedEl = null;

    function init() {
        const fullMenuOverlay = document.getElementById('fullMenuOverlay');
        const menuOpenBtn = document.getElementById('menuOpenBtn');
        const menuCloseBtn = document.getElementById('menuCloseBtn');
        const overlayNavLinks = document.querySelectorAll('[data-overlay-link]');
        const { prefersReducedMotion, hasGsap, stopLenis, startLenis } = app.motion;

        function open() {
            if (isMenuOpen || !fullMenuOverlay) return;
            isMenuOpen = true;
            lastFocusedEl = document.activeElement;
            document.body.classList.add('menu-open');
            stopLenis();

            fullMenuOverlay.classList.add('is-open');
            fullMenuOverlay.setAttribute('aria-hidden', 'false');
            if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'true');

            if (!prefersReducedMotion && hasGsap) {
                gsap.set(overlayNavLinks, { yPercent: 100, opacity: 0 });
                gsap.fromTo(
                    fullMenuOverlay,
                    { yPercent: -100, y: 0 },
                    { yPercent: 0, y: 0, duration: 0.55, ease: 'expo.out' }
                );
                gsap.to(overlayNavLinks, {
                    yPercent: 0,
                    opacity: 1,
                    duration: 0.55,
                    stagger: 0.06,
                    delay: 0.15,
                    ease: 'power4.out',
                });
            } else {
                fullMenuOverlay.style.transform = 'translateY(0%)';
            }

            setTimeout(() => {
                if (menuCloseBtn) menuCloseBtn.focus();
            }, 100);
        }

        function close() {
            if (!isMenuOpen || !fullMenuOverlay) return;
            isMenuOpen = false;
            document.body.classList.remove('menu-open');
            startLenis();

            fullMenuOverlay.setAttribute('aria-hidden', 'true');
            if (menuOpenBtn) menuOpenBtn.setAttribute('aria-expanded', 'false');

            if (!prefersReducedMotion && hasGsap) {
                gsap.to(fullMenuOverlay, {
                    yPercent: -100,
                    duration: 0.48,
                    ease: 'expo.inOut',
                    onComplete: () => {
                        fullMenuOverlay.classList.remove('is-open');
                    },
                });
            } else {
                fullMenuOverlay.style.transform = 'translateY(-100%)';
                fullMenuOverlay.classList.remove('is-open');
            }

            if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
                lastFocusedEl.focus();
            }
        }

        if (menuOpenBtn) menuOpenBtn.addEventListener('click', open);
        if (menuCloseBtn) menuCloseBtn.addEventListener('click', close);

        overlayNavLinks.forEach((link) => {
            link.addEventListener('click', () => {
                if (!link.hasAttribute('data-scroll-to')) {
                    close();
                }
            });
        });

        app.menu.open = open;
        app.menu.close = close;
    }

    app.menu = {
        init,
        open: () => {},
        close: () => {},
        isOpen: () => isMenuOpen,
    };
})();
