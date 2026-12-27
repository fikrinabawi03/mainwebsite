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

    // 4. Horizontal Infinite-Loop Works Carousel (Render DOM before ScrollTrigger Setup)
    app.showcase.init();
    app.showcase.render(false);

    // 5. Global Keyboard Navigation
    const worksViewport = document.getElementById('worksViewport');
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (app.detailPanel.isOpen()) {
                app.detailPanel.close();
                return;
            }
            if (app.menu.isOpen()) {
                app.menu.close();
                return;
            }
            return;
        }

        if (app.menu.isOpen() || app.detailPanel.isOpen()) return;
        if (e.target && e.target.matches('input, textarea, select')) return;

        if (e.key === 'ArrowRight') {
            e.preventDefault();
            app.worksCarousel.goToStep(1);
        } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            app.worksCarousel.goToStep(-1);
        } else if (
            e.key === 'Enter' &&
            worksViewport &&
            (document.activeElement === worksViewport ||
                (document.activeElement && document.activeElement.classList.contains('works-slide')))
        ) {
            e.preventDefault();
            app.worksCarousel.openActiveDetail(document.activeElement);
        }
    });

    // 6. Preloader & Sequential ScrollTrigger Timelines
    app.motion.initMotionAnimations();
});
