(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    let isOpen = false;
    let lastTriggerEl = null;

    function renderMediaHtml(item) {
        if (item.image) {
            return `<img src="${item.image}" alt="${item.role}" loading="lazy" class="w-full h-full object-cover" />`;
        }
        return `
            <div class="works-placeholder" data-cat="${item.category}">
                <div class="flex items-center justify-between gap-2 relative z-10">
                    <span class="px-2.5 py-0.5 border font-mono text-[10px] uppercase tracking-[0.16em] ${item.badgeClass}">
                        ${item.categoryLabel}
                    </span>
                    <span class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d1d5db]">
                        ${item.period}
                    </span>
                </div>
                <div class="relative z-10 flex items-end justify-between gap-4">
                    <span class="text-2xl sm:text-3xl font-black tracking-tight text-white">${item.shortTitle}</span>
                    <span class="works-placeholder-index">[${item.index}]</span>
                </div>
            </div>
        `;
    }

    function init() {
        const modal = document.getElementById('experienceDetailModal');
        const backdrop = document.getElementById('detailModalBackdrop');
        const closeBtn = document.getElementById('detailModalCloseBtn');
        const bodyEl = document.getElementById('detailModalBody');
        const siteHeader = document.getElementById('siteHeader');
        const mainEl = document.getElementById('top');

        if (!modal || !bodyEl) return;

        function setBackgroundInert(inertActive) {
            [siteHeader, mainEl].forEach((el) => {
                if (!el) return;
                if (inertActive) {
                    el.setAttribute('inert', '');
                    el.setAttribute('aria-hidden', 'true');
                } else {
                    el.removeAttribute('inert');
                    el.removeAttribute('aria-hidden');
                }
            });
        }

        function getFocusableElements() {
            return Array.from(
                modal.querySelectorAll(
                    'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
                )
            ).filter((el) => el.offsetParent !== null);
        }

        function handleKeyDown(e) {
            if (!isOpen) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                close();
                return;
            }
            if (e.key === 'Tab') {
                const focusables = getFocusableElements();
                if (!focusables.length) return;
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        }

        function open(item, triggerEl) {
            if (!item) return;
            lastTriggerEl = triggerEl || document.activeElement;

            const orgLine = [item.organization, item.sector].filter(Boolean).join(' • ') || item.displayOrg;
            const externalBtn = item.externalUrl
                ? `<a href="${item.externalUrl}" target="_blank" rel="noopener noreferrer"
                    class="roll-trigger roll-btn-gold inline-flex px-5 py-3 bg-[#d4af37] text-[#0d1321] font-mono text-xs font-bold uppercase tracking-[0.16em] hover:bg-white transition-colors">
                    <span class="roll-wrap">
                        <span class="roll-layer-1">${item.externalLabel}</span>
                        <span class="roll-layer-2">${item.externalLabel}</span>
                    </span>
                </a>`
                : '';

            bodyEl.innerHTML = `
                <div class="space-y-6">
                    <div class="w-full aspect-[16/10] rounded-xl overflow-hidden border border-white/[0.1]">
                        ${renderMediaHtml(item)}
                    </div>

                    <div class="flex flex-wrap items-center gap-2.5">
                        <span class="font-mono text-xs font-bold tracking-[0.18em] text-[#d4af37]">[ ${item.index} ]</span>
                        <span class="px-2.5 py-0.5 border font-mono text-[10px] uppercase tracking-[0.16em] ${item.badgeClass}">
                            ${item.categoryLabel}
                        </span>
                        <span class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6b7280]">
                            <i class="far fa-calendar-alt text-[#d4af37] mr-1"></i>${item.period}
                        </span>
                    </div>

                    <div>
                        <h3 id="detailModalTitle" class="text-2xl sm:text-3xl font-black tracking-tight text-white">
                            ${item.role}
                        </h3>
                        <p class="text-sm font-medium text-[#d4af37] mt-1">${orgLine}</p>
                    </div>

                    <p class="text-sm sm:text-base text-[#d1d5db] leading-relaxed">
                        ${item.summary}
                    </p>

                    <div class="p-4 sm:p-5 bg-white/[0.025] border border-white/[0.08]">
                        <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6b7280] mb-3">
                            [ KEY ROLES ]
                        </div>
                        <ul class="space-y-2.5 text-xs sm:text-sm text-[#d1d5db]">
                            ${item.contributions
                                .map(
                                    (c) => `<li class="flex items-start gap-2.5">
                                        <i class="fas fa-check text-[#d4af37] text-[11px] mt-1 shrink-0"></i>
                                        <span>${c}</span>
                                    </li>`
                                )
                                .join('')}
                        </ul>
                    </div>

                    <div class="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-2">
                        <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6b7280] mr-1">
                            SKILLS:
                        </span>
                        ${item.skills
                            .map(
                                (skill) => `<span class="skill-pill px-3 py-1 font-mono text-[11px] uppercase tracking-[0.1em]">${skill}</span>`
                            )
                            .join('')}
                    </div>

                    ${externalBtn ? `<div class="pt-2">${externalBtn}</div>` : ''}
                </div>
            `;

            isOpen = true;
            document.body.classList.add('menu-open');
            app.motion.stopLenis();
            setBackgroundInert(true);

            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');
            document.addEventListener('keydown', handleKeyDown);

            requestAnimationFrame(() => {
                if (closeBtn) closeBtn.focus();
            });
        }

        function close() {
            if (!isOpen) return;
            isOpen = false;
            modal.classList.remove('is-open');
            modal.setAttribute('aria-hidden', 'true');
            document.body.classList.remove('menu-open');
            setBackgroundInert(false);
            app.motion.startLenis();
            document.removeEventListener('keydown', handleKeyDown);

            if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
                lastTriggerEl.focus();
            }
        }

        if (closeBtn) closeBtn.addEventListener('click', close);
        if (backdrop) backdrop.addEventListener('click', close);

        app.detailPanel.open = open;
        app.detailPanel.close = close;
    }

    app.detailPanel = {
        init,
        open: () => {},
        close: () => {},
        isOpen: () => isOpen,
    };
})();
