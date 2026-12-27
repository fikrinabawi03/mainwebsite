document.addEventListener('DOMContentLoaded', () => {
    const app = window.ExperienceApp;
    if (!app) return;

    // 1. Static Odometer & Clock/Toast Init
    app.odometer.initAll();
    app.initClockAndToast();

    // 2. Smooth Scroll (Lenis) & Pillar Spotlight
    app.motion.initSmoothScroll();
    app.motion.initPillarSpotlight();

    // 3. Floating Scroll Navbar, Full-Screen Menu Overlay & Anchor Smooth Scrolling
    app.navbar.init();
    app.menu.init();

    document.querySelectorAll('[data-scroll-to]').forEach((link) => {
        link.addEventListener('click', (e) => {
            const selector = link.getAttribute('data-scroll-to');
            if (selector && selector.startsWith('#')) {
                e.preventDefault();
                if (app.menu.isOpen()) app.menu.close();
                app.motion.smoothScrollToTarget(selector);
            }
        });
    });

    const backToTopBtn = document.getElementById('backToTopBtn');
    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => app.motion.smoothScrollToTarget(0));
    }

    // 4. Dual-Mode Experience Showcase (Render DOM before ScrollTrigger Setup)
    app.showcase.init();
    app.showcase.render(false);

    // 5. Global Keyboard Navigation
    const searchInput = document.getElementById('searchInput');
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (app.menu.isOpen()) {
                app.menu.close();
                return;
            }
            if (document.activeElement === searchInput) {
                searchInput.blur();
            }
            return;
        }

        if (app.menu.isOpen()) return;
        if (e.target && e.target.matches('input, textarea, select')) return;

        if (app.showcase.getState().layoutMode === 'spotlight') {
            const { activeSlide } = app.showcase.getState();
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                app.showcase.goToSlide(activeSlide + 1);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                app.showcase.goToSlide(activeSlide - 1);
            }
        }
    });

    // 6. Preloader & Sequential ScrollTrigger Timelines
    app.motion.initMotionAnimations();
});
