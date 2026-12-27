(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    const state = {
        layoutMode: 'spotlight',
        category: 'all',
        search: '',
        activeTag: '',
        activeSlide: 0,
        expandedIds: new Set([1]),
    };

    function getFilteredExperiences() {
        const q = state.search.trim().toLowerCase();
        const tag = state.activeTag.trim().toLowerCase();

        return app.EXPERIENCES.filter((item) => {
            const matchCategory = state.category === 'all' || item.category === state.category;
            const matchTag = !tag || item.skills.some((s) => s.toLowerCase() === tag);

            const searchable = [
                item.role,
                item.organization,
                item.sector,
                item.categoryLabel,
                item.period,
                item.summary.replace(/<[^>]+>/g, ''),
                item.contributions.join(' ').replace(/<[^>]+>/g, ''),
                item.skills.join(' '),
                item.keywords,
            ]
                .join(' ')
                .toLowerCase();

            const matchSearch = !q || searchable.includes(q);
            return matchCategory && matchTag && matchSearch;
        });
    }

    function renderSkillButtons(skills) {
        return skills
            .map((skill) => {
                const isSelected = state.activeTag.toLowerCase() === skill.toLowerCase();
                return `<button type="button" data-skill-tag="${skill}"
                    class="skill-pill ${isSelected ? 'is-selected' : ''} px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em]">
                    ${skill}
                </button>`;
            })
            .join('');
    }

    function renderExternalLink(item) {
        if (!item.externalUrl) return '';
        return `<a href="${item.externalUrl}" target="_blank" rel="noopener noreferrer"
            class="roll-trigger shrink-0 px-4 py-2 border border-[#d4af37]/40 bg-[#d4af37]/10 text-[#d4af37] font-mono text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#d4af37] hover:text-[#0d1321] transition-colors">
            <span class="roll-wrap">
                <span class="roll-layer-1">${item.externalLabel}</span>
                <span class="roll-layer-2">${item.externalLabel}</span>
            </span>
        </a>`;
    }

    app.showcase = app.showcase || {};
    Object.assign(app.showcase, {
        getState: () => state,
        getFilteredExperiences,
        renderSkillButtons,
        renderExternalLink,
    });
})();
