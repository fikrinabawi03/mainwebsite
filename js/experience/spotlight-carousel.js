(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    function initSpotlight() {
        const spotlightViewport = document.getElementById('spotlightViewport');
        const spotlightTrack = document.getElementById('spotlightTrack');
        const spotlightDots = document.getElementById('spotlightDots');
        const spotlightActiveOdo = document.getElementById('spotlightActiveOdo');
        const spotlightTotalOdo = document.getElementById('spotlightTotalOdo');
        const prevSlideBtn = document.getElementById('prevSlideBtn');
        const nextSlideBtn = document.getElementById('nextSlideBtn');

        const { getState, getFilteredExperiences, renderSkillButtons, renderExternalLink } = app.showcase;
        const state = getState();

        function updateHud(totalCount) {
            const activeDisplay = totalCount > 0 ? String(state.activeSlide + 1).padStart(2, '0') : '00';
            const totalDisplay = String(totalCount).padStart(2, '0');
            app.odometer.set(spotlightActiveOdo, activeDisplay);
            app.odometer.set(spotlightTotalOdo, totalDisplay);

            if (prevSlideBtn) prevSlideBtn.disabled = totalCount <= 1 || state.activeSlide === 0;
            if (nextSlideBtn) nextSlideBtn.disabled = totalCount <= 1 || state.activeSlide >= totalCount - 1;

            if (prevSlideBtn) prevSlideBtn.classList.toggle('opacity-35', prevSlideBtn.disabled);
            if (nextSlideBtn) nextSlideBtn.classList.toggle('opacity-35', nextSlideBtn.disabled);
        }

        function getSlideOffsetPx(index) {
            if (!spotlightViewport || !spotlightTrack) return 0;
            const slides = spotlightTrack.children;
            if (!slides.length || !slides[index]) return 0;
            const viewportWidth = spotlightViewport.clientWidth;
            const slideEl = slides[index];
            const slideCenter = slideEl.offsetLeft + slideEl.offsetWidth / 2;
            const maxScroll = Math.max(0, spotlightTrack.scrollWidth - viewportWidth);
            const centeredOffset = slideCenter - viewportWidth / 2;
            return -Math.max(0, Math.min(maxScroll, centeredOffset));
        }

        function updatePosition(animate = true) {
            if (!spotlightTrack) return;
            Array.from(spotlightTrack.children).forEach((el, idx) => {
                el.classList.toggle('is-active', idx === state.activeSlide);
            });

            if (spotlightDots) {
                Array.from(spotlightDots.children).forEach((dot, idx) => {
                    dot.className = `h-1.5 transition-[width,background-color] duration-300 cursor-pointer ${
                        idx === state.activeSlide ? 'w-6 bg-[#d4af37]' : 'w-2 bg-white/20 hover:bg-white/40'
                    }`;
                });
            }

            spotlightTrack.style.transition = animate ? '' : 'none';
            const offsetX = getSlideOffsetPx(state.activeSlide);
            spotlightTrack.style.transform = `translate3d(${offsetX}px, 0, 0)`;

            if (!animate) {
                void spotlightTrack.offsetHeight;
                spotlightTrack.style.transition = '';
            }
        }

        function goToSlide(index) {
            const items = getFilteredExperiences();
            if (!items.length) return;
            const nextIndex = Math.max(0, Math.min(items.length - 1, index));
            const didChange = nextIndex !== state.activeSlide;
            state.activeSlide = nextIndex;
            updatePosition(true);
            updateHud(items.length);
            if (didChange) {
                app.motion.markSpotlightEntered();
                app.motion.animateActiveSpotlightCard();
            }
        }

        function renderSpotlight(items) {
            if (!spotlightTrack) return;
            spotlightTrack.innerHTML = '';
            if (spotlightDots) spotlightDots.innerHTML = '';

            if (state.activeSlide >= items.length) {
                state.activeSlide = Math.max(0, items.length - 1);
            }

            items.forEach((item, idx) => {
                const slide = document.createElement('div');
                slide.className = `spotlight-slide ${idx === state.activeSlide ? 'is-active' : ''}`;
                slide.dataset.slideIndex = String(idx);

                slide.innerHTML = `
                    <article class="spotlight-card p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
                        <div>
                            <div data-spotlight-stagger class="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-white/[0.08]">
                                <div class="flex flex-col gap-2.5">
                                    <div class="flex flex-wrap items-center gap-2.5">
                                        <span class="font-mono text-xs font-bold tracking-[0.18em] text-[#d4af37]">[ ${item.index} ]</span>
                                        <span class="px-2.5 py-0.5 border font-mono text-[10px] uppercase tracking-[0.16em] ${item.badgeClass}">
                                            ${item.categoryLabel}
                                        </span>
                                        <span class="font-mono text-[11px] uppercase tracking-[0.14em] text-[#6b7280]">
                                            <i class="far fa-calendar-alt text-[#d4af37] mr-1"></i>${item.period}
                                        </span>
                                    </div>
                                    <h3 class="text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-white">
                                        ${item.role}
                                    </h3>
                                    <div class="flex flex-wrap items-center gap-2 text-sm">
                                        <span class="font-semibold text-[#d4af37]">${item.organization}</span>
                                        <span class="text-white/25">•</span>
                                        <span class="text-[#d1d5db]">${item.sector}</span>
                                    </div>
                                </div>
                                ${renderExternalLink(item)}
                            </div>

                            <p data-spotlight-stagger class="mt-6 text-sm sm:text-base text-[#d1d5db] leading-relaxed">
                                ${item.summary}
                            </p>

                            <div data-spotlight-stagger class="mt-6 p-4 sm:p-5 bg-white/[0.02] border border-white/[0.06]">
                                <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6b7280] mb-3">
                                    [ KEY CONTRIBUTIONS ]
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
                        </div>

                        <div data-spotlight-stagger class="pt-4 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
                            <span class="font-mono text-[10px] uppercase tracking-[0.18em] text-[#6b7280] mr-1">
                                SKILLS:
                            </span>
                            ${renderSkillButtons(item.skills)}
                        </div>
                    </article>
                `;

                slide.addEventListener('click', (e) => {
                    if (e.target.closest('a, button')) return;
                    if (idx !== state.activeSlide) goToSlide(idx);
                });

                spotlightTrack.appendChild(slide);

                if (spotlightDots) {
                    const dot = document.createElement('button');
                    dot.type = 'button';
                    dot.setAttribute('aria-label', `Go to experience ${item.index}`);
                    dot.className = `h-1.5 transition-[width,background-color] duration-300 cursor-pointer ${
                        idx === state.activeSlide ? 'w-6 bg-[#d4af37]' : 'w-2 bg-white/20 hover:bg-white/40'
                    }`;
                    dot.addEventListener('click', () => goToSlide(idx));
                    spotlightDots.appendChild(dot);
                }
            });

            updatePosition(false);
            updateHud(items.length);
        }

        // Drag & Swipe Physics for Spotlight Carousel
        if (spotlightViewport && spotlightTrack) {
            let isPointerDown = false;
            let startX = 0;
            let startY = 0;
            let baseTranslate = 0;
            let currentDeltaX = 0;
            let isHorizontalSwipe = null;

            spotlightViewport.addEventListener('pointerdown', (e) => {
                if (e.target.closest('a, button')) return;
                isPointerDown = true;
                isHorizontalSwipe = null;
                startX = e.clientX;
                startY = e.clientY;
                currentDeltaX = 0;
                baseTranslate = getSlideOffsetPx(state.activeSlide);
                spotlightViewport.classList.add('is-dragging');
            });

            window.addEventListener('pointermove', (e) => {
                if (!isPointerDown) return;
                const dx = e.clientX - startX;
                const dy = e.clientY - startY;

                if (isHorizontalSwipe === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
                    isHorizontalSwipe = Math.abs(dx) >= Math.abs(dy);
                }

                if (!isHorizontalSwipe) return;
                currentDeltaX = dx;
                spotlightTrack.style.transform = `translate3d(${baseTranslate + currentDeltaX}px, 0, 0)`;
            });

            function endPointerDrag() {
                if (!isPointerDown) return;
                isPointerDown = false;
                spotlightViewport.classList.remove('is-dragging');

                const threshold = 55;
                if (currentDeltaX < -threshold) {
                    goToSlide(state.activeSlide + 1);
                } else if (currentDeltaX > threshold) {
                    goToSlide(state.activeSlide - 1);
                } else {
                    updatePosition(true);
                }
                currentDeltaX = 0;
                isHorizontalSwipe = null;
            }

            window.addEventListener('pointerup', endPointerDrag);
            window.addEventListener('pointercancel', endPointerDrag);
        }

        if (prevSlideBtn) prevSlideBtn.addEventListener('click', () => goToSlide(state.activeSlide - 1));
        if (nextSlideBtn) nextSlideBtn.addEventListener('click', () => goToSlide(state.activeSlide + 1));

        window.addEventListener('resize', () => {
            if (state.layoutMode === 'spotlight') {
                updatePosition(false);
            }
        });

        app.showcase.renderSpotlight = renderSpotlight;
        app.showcase.goToSlide = goToSlide;
    }

    app.showcase = app.showcase || {};
    app.showcase.initSpotlight = initSpotlight;
})();
