(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    function init() {
        const shell = document.getElementById('navbarShell');
        if (!shell) return;

        const inner = shell.querySelector('.navbar-inner');
        const navLinks = document.getElementById('navbarNavLinks');
        const domainTags = shell.querySelectorAll('.nav-domain-tag');
        const { prefersReducedMotion, hasGsap, hasScrollTrigger } = app.motion;

        if (prefersReducedMotion || !hasGsap || !hasScrollTrigger) {
            const toggleFloating = () => {
                shell.classList.toggle('is-floating', window.scrollY > 80);
            };
            toggleFloating();
            window.addEventListener('scroll', toggleFloating, { passive: true });
            return;
        }

        const mm = gsap.matchMedia();

        // Desktop: shrinks smoothly on all 4 sides into a centered 740px floating capsule
        mm.add('(min-width: 768px)', () => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: document.documentElement,
                    start: 'top top',
                    end: '+=180',
                    scrub: 0.25,
                    invalidateOnRefresh: true,
                },
            });

            tl.fromTo(
                shell,
                {
                    y: 0,
                    maxWidth: () => window.innerWidth,
                    height: 80,
                    borderRadius: 0,
                    borderColor: 'rgba(255, 255, 255, 0)',
                    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
                    backgroundColor: 'rgba(13, 19, 33, 0.8)',
                    boxShadow: '0 0 0 0 rgba(0, 0, 0, 0)',
                },
                {
                    y: 14,
                    maxWidth: 740,
                    height: 52,
                    borderRadius: 28,
                    borderColor: 'rgba(212, 175, 55, 0.3)',
                    borderBottomColor: 'rgba(212, 175, 55, 0.3)',
                    backgroundColor: 'rgba(10, 17, 40, 0.92)',
                    boxShadow: '0 18px 44px -12px rgba(0, 0, 0, 0.72)',
                    ease: 'none',
                },
                0
            );

            if (inner) {
                tl.fromTo(
                    inner,
                    { paddingLeft: 32, paddingRight: 32, gap: 16 },
                    { paddingLeft: 20, paddingRight: 20, gap: 12, ease: 'none' },
                    0
                );
            }

            if (navLinks) {
                tl.fromTo(
                    navLinks,
                    { gap: 28 },
                    { gap: 18, ease: 'none' },
                    0
                );
            }

            if (domainTags.length) {
                tl.fromTo(
                    domainTags,
                    { opacity: 1, maxWidth: 260 },
                    { opacity: 0, maxWidth: 0, ease: 'none' },
                    0
                );
            }
        });

        // Mobile: shrinks symmetrically into a centered floating capsule with 12px side margin
        mm.add('(max-width: 767px)', () => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: document.documentElement,
                    start: 'top top',
                    end: '+=160',
                    scrub: 0.25,
                    invalidateOnRefresh: true,
                },
            });

            tl.fromTo(
                shell,
                {
                    y: 0,
                    maxWidth: () => window.innerWidth,
                    height: 64,
                    borderRadius: 0,
                    borderColor: 'rgba(255, 255, 255, 0)',
                    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
                    backgroundColor: 'rgba(13, 19, 33, 0.8)',
                    boxShadow: '0 0 0 0 rgba(0, 0, 0, 0)',
                },
                {
                    y: 12,
                    maxWidth: () => Math.max(280, window.innerWidth - 24),
                    height: 48,
                    borderRadius: 24,
                    borderColor: 'rgba(212, 175, 55, 0.3)',
                    borderBottomColor: 'rgba(212, 175, 55, 0.3)',
                    backgroundColor: 'rgba(10, 17, 40, 0.92)',
                    boxShadow: '0 16px 38px -12px rgba(0, 0, 0, 0.72)',
                    ease: 'none',
                },
                0
            );

            if (inner) {
                tl.fromTo(
                    inner,
                    { paddingLeft: 20, paddingRight: 20 },
                    { paddingLeft: 16, paddingRight: 16, ease: 'none' },
                    0
                );
            }
        });
    }

    app.navbar = { init };
})();
