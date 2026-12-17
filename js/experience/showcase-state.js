(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    const state = {
        category: 'all',
        activeTag: '',
    };

    function getFilteredExperiences() {
        const tag = state.activeTag.trim().toLowerCase();

        return app.EXPERIENCES.filter((item) => {
            const matchCategory = state.category === 'all' || item.category === state.category;
            const matchTag = !tag || item.skills.some((s) => s.toLowerCase() === tag);
            return matchCategory && matchTag;
        });
    }

    app.showcase = app.showcase || {};
    Object.assign(app.showcase, {
        getState: () => state,
        getFilteredExperiences,
    });
})();
