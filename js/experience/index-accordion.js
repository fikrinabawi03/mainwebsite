(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    function renderIndexList(items) {
        const indexList = document.getElementById('indexList');
        if (!indexList) return;
        indexList.innerHTML = '';

        const { getState, renderSkillButtons, renderExternalLink } = app.showcase;
        const state = getState();

        items.forEach((item) => {
            const isExpanded = state.expandedIds.has(item.id);
            const row = document.createElement('article');
            row.className = `index-row exp-index-row ${isExpanded ? 'is-expanded' : ''}`;

            const marqueeContent = item.skills
                .map((s) => `<span class="font-mono text-[10px] uppercase tracking-[0.18em] text-[#d4af37]">• ${s}</span>`)
                .join('');

            row.innerHTML = `
                <button type="button" aria-expanded="${isExpanded ? 'true' : 'false'}"
                    class="w-full text-left py-6 px-3 sm:px-5 flex flex-col gap-3 cursor-pointer focus-visible:outline-none">
                    <div class="grid grid-cols-1 md:grid-cols-12 items-start md:items-center gap-3 md:gap-4 w-full">
                        <div class="md:col-span-1 font-mono text-sm font-bold text-[#d4af37]">
                            ${item.index}
                        </div>
                        <div class="md:col-span-5">
                            <h3 class="text-lg sm:text-xl font-bold text-white tracking-tight">
                                ${item.role}
                            </h3>
                            <div class="text-xs sm:text-sm text-[#d1d5db] mt-0.5">
                                <span class="text-[#d4af37] font-medium">${item.organization}</span>
                                <span class="text-white/25 mx-1.5">•</span>
                                <span>${item.sector}</span>
                            </div>
                        </div>
                        <div class="md:col-span-3">
                            <span class="inline-block px-2.5 py-0.5 border font-mono text-[10px] uppercase tracking-[0.16em] ${item.badgeClass}">
                                ${item.categoryLabel}
                            </span>
                        </div>
                        <div class="md:col-span-2 font-mono text-xs uppercase tracking-[0.14em] text-[#6b7280]">
                            ${item.period}
                        </div>
                        <div class="md:col-span-1 flex md:justify-end">
                            <span class="index-chevron w-8 h-8 inline-flex items-center justify-center border border-white/[0.1] text-[#d1d5db] font-mono text-sm">
                                +
                            </span>
                        </div>
                    </div>

                    <div class="row-marquee-wrap" aria-hidden="true">
                        <div class="row-marquee-track pt-1">
                            ${marqueeContent}${marqueeContent}${marqueeContent}${marqueeContent}
                        </div>
                    </div>
                </button>

                <div class="index-panel">
                    <div class="index-panel-inner">
                        <div class="px-3 sm:px-5 pb-7 pt-2 md:pl-[8.333333%] space-y-5">
                            <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <p class="text-sm sm:text-base text-[#d1d5db] leading-relaxed max-w-3xl">
                                    ${item.summary}
                                </p>
                                <div class="shrink-0">${renderExternalLink(item)}</div>
                            </div>

                            <div class="p-4 sm:p-5 bg-white/[0.02] border border-white/[0.06]">
                                <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6b7280] mb-3">
                                    [ KEY CONTRIBUTIONS ]
                                </div>
                                <ul class="space-y-2 text-xs sm:text-sm text-[#d1d5db]">
                                    ${item.contributions
                                        .map(
                                            (c) => `<li class="exp-contrib-item flex items-start gap-2.5">
                                                <i class="fas fa-check text-[#d4af37] text-[11px] mt-1 shrink-0"></i>
                                                <span>${c}</span>
                                            </li>`
                                        )
                                        .join('')}
                                </ul>
                            </div>

                            <div class="flex flex-wrap items-center gap-2">
                                <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6b7280] mr-1">
                                    SKILLS:
                                </span>
                                ${renderSkillButtons(item.skills)}
                            </div>
                        </div>
                    </div>
                </div>
            `;

            const toggleBtn = row.querySelector('button[aria-expanded]');
            toggleBtn.addEventListener('click', () => {
                if (state.expandedIds.has(item.id)) {
                    state.expandedIds.delete(item.id);
                    row.classList.remove('is-expanded');
                    toggleBtn.setAttribute('aria-expanded', 'false');
                } else {
                    state.expandedIds.add(item.id);
                    row.classList.add('is-expanded');
                    toggleBtn.setAttribute('aria-expanded', 'true');
                    app.motion.animateAccordionContribs(row);
                }
                app.motion.syncScrollEngines();
                setTimeout(app.motion.syncScrollEngines, 460);
            });

            indexList.appendChild(row);
        });
    }

    app.showcase = app.showcase || {};
    app.showcase.renderIndexList = renderIndexList;
})();
