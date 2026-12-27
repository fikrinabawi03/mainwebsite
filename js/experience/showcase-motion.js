(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    let indexRowTriggers = [];
    let hasSpotlightEntered = false;

    function killIndexBatchTriggers() {
        if (indexRowTriggers.length) {
            indexRowTriggers.forEach((t) => {
                if (t && typeof t.kill === 'function') t.kill();
            });
            indexRowTriggers = [];
        }
    }

    function killShowcaseTweens() {
        if (!app.motion.hasGsap) return;
        gsap.killTweensOf('.exp-index-row');
        gsap.killTweensOf('[data-spotlight-stagger]');
    }

    function animateActiveSpotlightCard() {
        const { prefersReducedMotion, hasGsap } = app.motion;
        if (prefersReducedMotion || !hasGsap) return;

        const spotlightTrack = document.getElementById('spotlightTrack');
        if (!spotlightTrack) return;
        const activeIdx = app.showcase ? app.showcase.getState().activeSlide : 0;

        gsap.killTweensOf('[data-spotlight-stagger]');
        gsap.set(spotlightTrack.querySelectorAll('[data-spotlight-stagger]'), { clearProps: 'opacity,transform' });
        const activeSlide = spotlightTrack.children[activeIdx];
        if (!activeSlide) return;
        const els = activeSlide.querySelectorAll('[data-spotlight-stagger]');
        if (!els.length) return;
        gsap.fromTo(
            els,
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.06, duration: 0.55, ease: 'power3.out', clearProps: 'transform', overwrite: true }
        );
    }

    function animateImmediateShowcase(nodes) {
        const { prefersReducedMotion, hasGsap } = app.motion;
        if (prefersReducedMotion || !hasGsap || !nodes || !nodes.length) return;
        gsap.fromTo(
            nodes,
            { y: 20, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.06, duration: 0.45, ease: 'power3.out', clearProps: 'transform', overwrite: true }
        );
    }

    function animateAccordionContribs(row) {
        const { prefersReducedMotion, hasGsap } = app.motion;
        if (prefersReducedMotion || !hasGsap || !row) return;
        const contribs = row.querySelectorAll('.exp-contrib-item');
        if (!contribs.length) return;
        gsap.fromTo(
            contribs,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.06, duration: 0.45, ease: 'power3.out', clearProps: 'transform', overwrite: true }
        );
    }

    function initIndexBatchTriggers() {
        const { prefersReducedMotion, hasGsap, hasScrollTrigger } = app.motion;
        if (prefersReducedMotion || !hasGsap || !hasScrollTrigger) return;

        killIndexBatchTriggers();
        const rows = document.querySelectorAll('.exp-index-row');
        if (!rows.length) return;
        gsap.set(rows, { y: 35, opacity: 0 });
        indexRowTriggers = ScrollTrigger.batch('.exp-index-row', {
            start: 'top 88%',
            once: true,
            onEnter: (batch) =>
                gsap.fromTo(
                    batch,
                    { y: 35, opacity: 0 },
                    { y: 0, opacity: 1, stagger: 0.12, duration: 0.75, ease: 'power3.out', clearProps: 'transform', overwrite: true }
                ),
        });
    }

    function forceAllRevealsVisible() {
        const { hasGsap } = app.motion;
        const selectors = [
            '.hero-reveal',
            '#heroMetaBar',
            '.hero-cta-stagger',
            '#pillarsTopHairline',
            '.pillar-reveal',
            '.pillar-reveal-fade',
            '.pillar-hairline',
            '[data-pillar]',
            '.exp-title-reveal',
            '.exp-header-stagger',
            '.exp-index-row',
            '.exp-contrib-item',
            '[data-spotlight-stagger]',
            '.footer-reveal',
            '.footer-card-stagger',
            '#footerMetaBar',
        ];
        document.querySelectorAll(selectors.join(',')).forEach((el) => {
            if (hasGsap) {
                gsap.set(el, { opacity: 1, x: 0, y: 0, yPercent: 0, rotation: 0, scaleX: 1, clearProps: 'transform' });
            } else {
                el.style.opacity = '1';
                el.style.transform = 'none';
            }
        });
        document.querySelectorAll('.pillar-odo').forEach((odo) => {
            app.odometer.set(odo, odo.getAttribute('data-target') || '01');
        });
        app.odometer.set(document.getElementById('heroYearStart'), '2022');
        app.odometer.set(document.getElementById('heroYearEnd'), '2026');
    }

    app.motion = app.motion || {};
    Object.assign(app.motion, {
        killIndexBatchTriggers,
        killShowcaseTweens,
        initIndexBatchTriggers,
        animateActiveSpotlightCard,
        animateImmediateShowcase,
        animateAccordionContribs,
        forceAllRevealsVisible,
        hasSpotlightEntered: () => hasSpotlightEntered,
        markSpotlightEntered: () => {
            hasSpotlightEntered = true;
        },
    });
})();
