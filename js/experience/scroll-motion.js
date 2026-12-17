(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    function initMotionAnimations() {
        const {
            prefersReducedMotion,
            hasGsap,
            hasScrollTrigger,
            getLenis,
            syncScrollEngines,
            forceAllRevealsVisible,
        } = app.motion;

        if (prefersReducedMotion || !hasGsap) {
            document.body.classList.remove('is-preloading');
            forceAllRevealsVisible();
            return;
        }

        // Pre-set initial offscreen states before preloader lifts
        const heroReveals = document.querySelectorAll('.hero-reveal');
        const heroMetaBar = document.getElementById('heroMetaBar');
        const heroCtas = document.querySelectorAll('.hero-cta-stagger');

        gsap.set(heroReveals, { yPercent: 110, rotation: 1.5, opacity: 0 });
        if (heroMetaBar) gsap.set(heroMetaBar, { y: 18, opacity: 0 });
        if (heroCtas.length) gsap.set(heroCtas, { y: 22, opacity: 0 });

        const pillarsTopHairline = document.getElementById('pillarsTopHairline');
        const pillarReveals = document.querySelectorAll('.pillar-reveal');
        const pillarFade = document.querySelectorAll('.pillar-reveal-fade');
        const pillarCards = document.querySelectorAll('[data-pillar]');
        const pillarLines = document.querySelectorAll('.pillar-hairline');

        if (pillarsTopHairline) gsap.set(pillarsTopHairline, { scaleX: 0 });
        if (pillarReveals.length) gsap.set(pillarReveals, { yPercent: 110, rotation: 1.5, opacity: 0 });
        if (pillarFade.length) gsap.set(pillarFade, { y: 20, opacity: 0 });
        if (pillarCards.length) gsap.set(pillarCards, { y: 45, opacity: 0 });
        if (pillarLines.length) gsap.set(pillarLines, { scaleX: 0 });

        const expTitleReveal = document.querySelectorAll('.exp-title-reveal');
        const expHeaderStagger = document.querySelectorAll('.exp-header-stagger');
        const worksTitleStage = document.getElementById('worksTitleStage');
        const worksTrack = document.getElementById('worksTrack');
        const worksDetailsSwap = document.getElementById('worksDetailsSwap');

        if (expTitleReveal.length) gsap.set(expTitleReveal, { yPercent: 110, rotation: 1.5, opacity: 0 });
        if (expHeaderStagger.length) gsap.set(expHeaderStagger, { y: 26, opacity: 0 });
        if (worksTitleStage) gsap.set(worksTitleStage, { y: 28, opacity: 0 });
        if (worksTrack) {
            gsap.set(worksTrack.querySelectorAll('.works-slide'), { y: 48, opacity: 0 });
        }
        if (worksDetailsSwap) gsap.set(worksDetailsSwap, { y: 20, opacity: 0 });

        const footerReveals = document.querySelectorAll('.footer-reveal');
        const footerCards = document.querySelectorAll('.footer-card-stagger');
        const footerMetaBar = document.getElementById('footerMetaBar');
        if (footerReveals.length) gsap.set(footerReveals, { yPercent: 110, rotation: 1.5, opacity: 0 });
        if (footerCards.length) gsap.set(footerCards, { y: 30, opacity: 0 });
        if (footerMetaBar) gsap.set(footerMetaBar, { y: 18, opacity: 0 });

        function playHeroEntrance() {
            const heroTl = gsap.timeline();
            heroTl.to(
                heroReveals,
                { yPercent: 0, rotation: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power4.out', clearProps: 'transform' },
                0
            );

            if (heroMetaBar) {
                heroTl.to(
                    heroMetaBar,
                    { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: 'transform' },
                    0.18
                );
            }

            if (heroCtas.length) {
                heroTl.to(
                    heroCtas,
                    { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' },
                    0.28
                );
            }
        }

        function initSectionScrollTriggers() {
            if (!hasScrollTrigger) return;

            const progressBar = document.getElementById('scrollProgressBar');
            if (progressBar) {
                gsap.to(progressBar, {
                    scaleX: 1,
                    ease: 'none',
                    scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true },
                });
            }

            gsap.to('#glow1', {
                yPercent: 18,
                xPercent: 8,
                ease: 'none',
                scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true },
            });
            gsap.to('#glow2', {
                yPercent: -16,
                xPercent: -6,
                ease: 'none',
                scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true },
            });

            if (pillarCards.length) {
                const pillarsTl = gsap.timeline({
                    scrollTrigger: { trigger: '#pillars', start: 'top 82%', once: true },
                });

                if (pillarsTopHairline) {
                    pillarsTl.to(pillarsTopHairline, { scaleX: 1, duration: 0.7, ease: 'power3.out' }, 0);
                }
                if (pillarReveals.length) {
                    pillarsTl.to(
                        pillarReveals,
                        { yPercent: 0, rotation: 0, opacity: 1, duration: 0.85, stagger: 0.08, ease: 'power4.out', clearProps: 'transform' },
                        0.08
                    );
                }
                if (pillarFade.length) {
                    pillarsTl.to(
                        pillarFade,
                        { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', clearProps: 'transform' },
                        0.16
                    );
                }
                if (pillarLines.length) {
                    pillarsTl.to(
                        pillarLines,
                        { scaleX: 1, duration: 0.7, stagger: 0.14, ease: 'power3.out' },
                        0.22
                    );
                }
                pillarsTl.to(
                    pillarCards,
                    { y: 0, opacity: 1, duration: 0.75, stagger: 0.14, ease: 'power3.out', clearProps: 'transform' },
                    0.24
                );
            }

            // Selected Experiences (#experiences) — Single-Run Viewport Entrance (Title + Cards Stagger)
            if (document.getElementById('experiences')) {
                const expTl = gsap.timeline({
                    scrollTrigger: { trigger: '#experiences', start: 'top 82%', once: true },
                });

                if (expTitleReveal.length) {
                    expTl.to(
                        expTitleReveal,
                        { yPercent: 0, rotation: 0, opacity: 1, duration: 0.85, ease: 'power4.out', clearProps: 'transform' },
                        0
                    );
                }
                if (expHeaderStagger.length) {
                    expTl.to(
                        expHeaderStagger,
                        { y: 0, opacity: 1, duration: 0.65, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' },
                        0.08
                    );
                }
                if (worksTitleStage) {
                    expTl.to(
                        worksTitleStage,
                        { y: 0, opacity: 1, duration: 0.75, ease: 'power3.out', clearProps: 'transform' },
                        0.18
                    );
                }
                if (worksTrack) {
                    const slides = worksTrack.querySelectorAll('.works-slide');
                    if (slides.length) {
                        expTl.to(
                            slides,
                            { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' },
                            0.24
                        );
                    }
                }
                if (worksDetailsSwap) {
                    expTl.to(
                        worksDetailsSwap,
                        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
                        0.36
                    );
                }
            }

            app.odometer.initScrollTriggers(hasScrollTrigger, prefersReducedMotion);

            if (document.getElementById('contact')) {
                const footerTl = gsap.timeline({
                    scrollTrigger: { trigger: '#contact', start: 'top 88%', once: true },
                });

                if (footerReveals.length) {
                    footerTl.to(
                        footerReveals,
                        { yPercent: 0, rotation: 0, opacity: 1, duration: 0.85, stagger: 0.1, ease: 'power4.out', clearProps: 'transform' },
                        0
                    );
                }
                if (footerCards.length) {
                    footerTl.to(
                        footerCards,
                        { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out', clearProps: 'transform' },
                        0.2
                    );
                }
                if (footerMetaBar) {
                    footerTl.to(
                        footerMetaBar,
                        { y: 0, opacity: 1, duration: 0.65, ease: 'power3.out', clearProps: 'transform' },
                        0.36
                    );
                }
            }

            let bottomFallbackTimer = null;
            function checkBottomFallback() {
                if (bottomFallbackTimer) return;
                const scrollBottom = window.innerHeight + (window.scrollY || window.pageYOffset);
                const docHeight = document.documentElement.scrollHeight;
                if (docHeight > 0 && scrollBottom >= docHeight - 180) {
                    bottomFallbackTimer = setTimeout(() => {
                        forceAllRevealsVisible();
                    }, 4000);
                }
            }
            window.addEventListener('scroll', checkBottomFallback, { passive: true });
            const lenis = getLenis();
            if (lenis) {
                lenis.on('scroll', checkBottomFallback);
            }
        }

        function finalizeAfterFonts() {
            const runRefresh = () => {
                initSectionScrollTriggers();
                requestAnimationFrame(() => {
                    syncScrollEngines();
                });
            };

            if (document.fonts && document.fonts.ready) {
                document.fonts.ready.then(runRefresh).catch(runRefresh);
            } else {
                runRefresh();
            }
        }

        // Preloader Curtain: 100% -> 0% countdown over 5.5s
        const preloader = document.getElementById('preloader');
        const preloaderOdo = document.getElementById('preloaderOdo');
        const preloaderBar = document.getElementById('preloaderBar');

        if (preloader && preloaderOdo && preloaderBar) {
            const counter = { val: 100 };
            app.odometer.set(preloaderOdo, '100', true);

            const tl = gsap.timeline({
                onComplete: () => {
                    document.body.classList.remove('is-preloading');
                    preloader.style.display = 'none';
                    playHeroEntrance();
                    finalizeAfterFonts();
                },
            });

            tl.to(
                counter,
                {
                    val: 0,
                    duration: 5.5,
                    ease: 'none',
                    onUpdate: () => {
                        const padded = String(Math.max(0, Math.round(counter.val))).padStart(3, '0');
                        app.odometer.set(preloaderOdo, padded, true);
                    },
                },
                0
            )
                .fromTo(preloaderBar, { scaleX: 1 }, { scaleX: 0, duration: 5.5, ease: 'none' }, 0)
                .to(preloader, { yPercent: -100, duration: 0.65, ease: 'expo.inOut' }, '+=0.08');
        } else {
            document.body.classList.remove('is-preloading');
            playHeroEntrance();
            finalizeAfterFonts();
        }
    }

    app.motion = app.motion || {};
    app.motion.initMotionAnimations = initMotionAnimations;
})();
