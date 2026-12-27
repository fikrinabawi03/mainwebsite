document.addEventListener('DOMContentLoaded', () => {
    const slide1 = document.getElementById('slide1');
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    function toggleMobileMenu(forceState) {
        if (!mobileMenuBtn || !mobileMenu) return;
        const isCurrentlyOpen = mobileMenu.classList.contains('is-open');
        const shouldOpen = typeof forceState === 'boolean' ? forceState : !isCurrentlyOpen;

        if (shouldOpen) {
            mobileMenuBtn.classList.add('is-active');
            mobileMenuBtn.setAttribute('aria-expanded', 'true');
            mobileMenu.classList.add('is-open');
        } else {
            mobileMenuBtn.classList.remove('is-active');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('is-open');
        }
    }

    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMobileMenu();
        });

        mobileMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                toggleMobileMenu(false);
            });
        });

        document.addEventListener('click', (e) => {
            if (navbar && !navbar.contains(e.target)) {
                toggleMobileMenu(false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                toggleMobileMenu(false);
            }
        });
    }

    if (slide1 && navbar) {
        const navObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        navbar.style.opacity = '1';
                        navbar.style.pointerEvents = 'auto';
                    } else {
                        navbar.style.opacity = '0';
                        navbar.style.pointerEvents = 'none';
                        toggleMobileMenu(false);
                    }
                });
            },
            { threshold: 0.5 }
        );
        navObserver.observe(slide1);
    }
});
