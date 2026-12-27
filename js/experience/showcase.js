(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    function init() {
        app.detailPanel.init();
        app.worksCarousel.init();

        const stageWrap = document.getElementById('worksStageWrap');
        const emptyState = document.getElementById('emptyState');
        const filterStatusText = document.getElementById('filterStatusText');
        const activeTagBadge = document.getElementById('activeTagBadge');
        const activeTagLabel = document.getElementById('activeTagLabel');
        const clearTagBtn = document.getElementById('clearTagBtn');
        const resetFiltersBtn = document.getElementById('resetFiltersBtn');
        const emptyResetBtn = document.getElementById('emptyResetBtn');
        const categoryButtons = document.querySelectorAll('#categoryFilters [data-filter]');

        const { getState, getFilteredExperiences } = app.showcase;
        const state = getState();

        function applyRender(animateSwap) {
            const items = getFilteredExperiences();
            const countNum = items.length;
            const noun = countNum === 1 ? 'experience' : 'experiences';

            if (filterStatusText) {
                filterStatusText.textContent = `Showing ${countNum} ${noun}`;
            }

            const hasFilters = state.category !== 'all' || state.activeTag !== '';
            if (resetFiltersBtn) resetFiltersBtn.classList.toggle('hidden', !hasFilters);

            if (activeTagBadge && activeTagLabel) {
                if (state.activeTag) {
                    activeTagLabel.textContent = state.activeTag.toUpperCase();
                    activeTagBadge.classList.remove('hidden');
                } else {
                    activeTagBadge.classList.add('hidden');
                }
            }

            if (items.length === 0) {
                if (stageWrap) stageWrap.classList.add('hidden');
                if (emptyState) emptyState.classList.remove('hidden');
            } else {
                if (emptyState) emptyState.classList.add('hidden');
                if (stageWrap) stageWrap.classList.remove('hidden');
                app.worksCarousel.build(items, animateSwap);
            }

            requestAnimationFrame(() => {
                app.motion.syncScrollEngines();
            });
        }

        function render(animateSwap = false) {
            const { prefersReducedMotion, hasGsap } = app.motion;
            if (!animateSwap || prefersReducedMotion || !hasGsap || !stageWrap) {
                applyRender(false);
                return;
            }

            gsap.killTweensOf(stageWrap);
            gsap.to(stageWrap, {
                opacity: 0,
                y: 12,
                duration: 0.22,
                ease: 'power2.in',
                onComplete: () => {
                    applyRender(true);
                    gsap.fromTo(
                        stageWrap,
                        { opacity: 0, y: 16 },
                        { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' }
                    );
                },
            });
        }

        categoryButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextCat = btn.getAttribute('data-filter');
                if (state.category === nextCat) return;
                categoryButtons.forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                state.category = nextCat;
                render(true);
            });
        });

        if (clearTagBtn) {
            clearTagBtn.addEventListener('click', () => {
                state.activeTag = '';
                render(true);
            });
        }

        function resetAllFilters() {
            state.category = 'all';
            state.activeTag = '';
            categoryButtons.forEach((b) => {
                b.classList.toggle('is-active', b.getAttribute('data-filter') === 'all');
            });
            render(true);
        }

        if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetAllFilters);
        if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

        app.showcase.render = render;
        app.showcase.filterByTag = (tag) => {
            state.activeTag = state.activeTag.toLowerCase() === tag.toLowerCase() ? '' : tag;
            render(true);
        };
    }

    app.showcase = app.showcase || {};
    app.showcase.init = init;
})();
