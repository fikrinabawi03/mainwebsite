(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasGsap = typeof window.gsap !== 'undefined';
    const hasScrollTrigger = typeof window.ScrollTrigger !== 'undefined';

    let lenisInstance = null;

    function initSmoothScroll() {
        if (hasGsap && hasScrollTrigger) {
            gsap.registerPlugin(ScrollTrigger);
        }

        if (!prefersReducedMotion && typeof window.Lenis !== 'undefined') {
            lenisInstance = new Lenis({
                duration: 1.15,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                smoothWheel: true,
                touchMultiplier: 1.5,
            });

            if (hasGsap && hasScrollTrigger) {
                lenisInstance.on('scroll', ScrollTrigger.update);
                gsap.ticker.add((time) => {
                    lenisInstance.raf(time * 1000);
                });
                gsap.ticker.lagSmoothing(0);
            } else {
                function raf(time) {
                    lenisInstance.raf(time);
                    requestAnimationFrame(raf);
                }
                requestAnimationFrame(raf);
            }
        }
    }

    function syncScrollEngines() {
        if (hasScrollTrigger) {
            ScrollTrigger.refresh();
        }
        if (lenisInstance && typeof lenisInstance.resize === 'function') {
            lenisInstance.resize();
        }
    }

    function smoothScrollToTarget(target) {
        if (!target) return;
        if (lenisInstance) {
            lenisInstance.scrollTo(target, { offset: -72 });
        } else if (typeof target === 'number') {
            window.scrollTo({ top: target, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        } else {
            const el = typeof target === 'string' ? document.querySelector(target) : target;
            if (el) {
                el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            }
        }
    }

    function initPillarSpotlight() {
        document.querySelectorAll('[data-pillar]').forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const rect = card.getBoundingClientRect();
                card.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
                card.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
            });
        });
    }

    app.motion = app.motion || {};
    Object.assign(app.motion, {
        prefersReducedMotion,
        hasGsap,
        hasScrollTrigger,
        getLenis: () => lenisInstance,
        initSmoothScroll,
        syncScrollEngines,
        smoothScrollToTarget,
        stopLenis: () => {
            if (lenisInstance) lenisInstance.stop();
        },
        startLenis: () => {
            if (lenisInstance) lenisInstance.start();
        },
        initPillarSpotlight,
    });
})();
