(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    let hasRenderedShowcaseOnce = false;

    function init() {
        app.showcase.initSpotlight();

        const spotlightModeContainer = document.getElementById('spotlightModeContainer');
        const indexModeContainer = document.getElementById('indexModeContainer');
        const spotlightTrack = document.getElementById('spotlightTrack');
        const indexList = document.getElementById('indexList');
        const emptyState = document.getElementById('emptyState');

        const filteredCountOdo = document.getElementById('filteredCountOdo');
        const filterStatusText = document.getElementById('filterStatusText');
        const activeTagBadge = document.getElementById('activeTagBadge');
        const activeTagLabel = document.getElementById('activeTagLabel');
        const clearTagBtn = document.getElementById('clearTagBtn');
        const resetFiltersBtn = document.getElementById('resetFiltersBtn');
        const emptyResetBtn = document.getElementById('emptyResetBtn');

        const searchInput = document.getElementById('searchInput');
        const clearSearchBtn = document.getElementById('clearSearchBtn');
        const categoryButtons = document.querySelectorAll('#categoryFilters [data-filter]');
        const modeButtons = document.querySelectorAll('[data-layout-mode]');

        const { getState, getFilteredExperiences, renderSpotlight, renderIndexList } = app.showcase;
        const state = getState();

        function render(animateImmediately = false) {
            const items = getFilteredExperiences();
            const countStr = String(items.length).padStart(2, '0');
            app.odometer.set(filteredCountOdo, countStr);

            const hasFilters = state.category !== 'all' || state.search.trim() !== '' || state.activeTag !== '';
            if (filterStatusText) {
                filterStatusText.textContent = hasFilters
                    ? `SHOWING ${countStr} OF 06 EXPERIENCES`
                    : 'SHOWING ALL 06 EXPERIENCES';
            }
            if (resetFiltersBtn) resetFiltersBtn.classList.toggle('hidden', !hasFilters);

            if (activeTagBadge && activeTagLabel) {
                if (state.activeTag) {
                    activeTagLabel.textContent = state.activeTag.toUpperCase();
                    activeTagBadge.classList.remove('hidden');
                } else {
                    activeTagBadge.classList.add('hidden');
                }
            }
            if (clearSearchBtn) {
                clearSearchBtn.classList.toggle('hidden', state.search.trim() === '');
            }

            app.motion.killIndexBatchTriggers();
            app.motion.killShowcaseTweens();

            if (items.length === 0) {
                spotlightModeContainer.classList.add('hidden');
                indexModeContainer.classList.add('hidden');
                emptyState.classList.remove('hidden');
            } else {
                emptyState.classList.add('hidden');
                if (state.layoutMode === 'spotlight') {
                    spotlightModeContainer.classList.remove('hidden');
                    indexModeContainer.classList.add('hidden');
                    renderSpotlight(items);
                    if (animateImmediately && spotlightTrack) {
                        const activeSlide = spotlightTrack.children[state.activeSlide];
                        const els = activeSlide ? activeSlide.querySelectorAll('[data-spotlight-stagger]') : [];
                        app.motion.animateImmediateShowcase(els);
                    }
                } else {
                    spotlightModeContainer.classList.add('hidden');
                    indexModeContainer.classList.remove('hidden');
                    renderIndexList(items);
                    if (animateImmediately && indexList) {
                        app.motion.animateImmediateShowcase(indexList.querySelectorAll('.exp-index-row'));
                    } else if (hasRenderedShowcaseOnce) {
                        app.motion.initIndexBatchTriggers();
                    }
                }
            }

            hasRenderedShowcaseOnce = true;
            requestAnimationFrame(() => {
                app.motion.syncScrollEngines();
            });
        }

        // Event Delegation for Skill Tag Filtering
        document.getElementById('experiences').addEventListener('click', (e) => {
            const tagBtn = e.target.closest('[data-skill-tag]');
            if (!tagBtn) return;
            e.stopPropagation();
            const skill = tagBtn.getAttribute('data-skill-tag');
            state.activeTag = state.activeTag.toLowerCase() === skill.toLowerCase() ? '' : skill;
            state.activeSlide = 0;
            render(true);
        });

        categoryButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                categoryButtons.forEach((b) => b.classList.remove('is-active'));
                btn.classList.add('is-active');
                state.category = btn.getAttribute('data-filter');
                state.activeSlide = 0;
                render(true);
            });
        });

        modeButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                const nextMode = btn.getAttribute('data-layout-mode');
                if (state.layoutMode === nextMode) return;
                modeButtons.forEach((b) => {
                    const isTarget = b === btn;
                    b.classList.toggle('is-active', isTarget);
                    b.setAttribute('aria-selected', isTarget ? 'true' : 'false');
                });
                state.layoutMode = nextMode;
                render(true);
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                state.search = e.target.value;
                state.activeSlide = 0;
                render(true);
            });
        }

        if (clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                state.search = '';
                if (searchInput) searchInput.value = '';
                state.activeSlide = 0;
                render(true);
            });
        }

        if (clearTagBtn) {
            clearTagBtn.addEventListener('click', () => {
                state.activeTag = '';
                state.activeSlide = 0;
                render(true);
            });
        }

        function resetAllFilters() {
            state.category = 'all';
            state.search = '';
            state.activeTag = '';
            state.activeSlide = 0;
            if (searchInput) searchInput.value = '';
            categoryButtons.forEach((b) => {
                b.classList.toggle('is-active', b.getAttribute('data-filter') === 'all');
            });
            render(true);
        }

        if (resetFiltersBtn) resetFiltersBtn.addEventListener('click', resetAllFilters);
        if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

        app.showcase.render = render;
    }

    app.showcase = app.showcase || {};
    app.showcase.init = init;
})();
