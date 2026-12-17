(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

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
            '#worksTitleStage',
            '#worksTrack .works-slide',
            '#worksDetailsSwap',
            '.footer-reveal',
            '.footer-card-stagger',
            '#footerMetaBar',
        ];
        document.querySelectorAll(selectors.join(',')).forEach((el) => {
            if (hasGsap) {
                gsap.set(el, { opacity: 1, x: 0, y: 0, yPercent: 0, rotation: 0, scaleX: 1, clearProps: 'transform,filter' });
            } else {
                el.style.opacity = '1';
                el.style.transform = 'none';
            }
        });
        if (app.odometer && typeof app.odometer.revealAll === 'function') {
            app.odometer.revealAll();
        }
    }

    app.motion = app.motion || {};
    Object.assign(app.motion, {
        forceAllRevealsVisible,
    });
})();
