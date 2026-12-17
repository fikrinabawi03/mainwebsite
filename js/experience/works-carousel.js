(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    // Exact cubic-bezier(0.76, 0, 0.24, 1) solver for per-character roll animations
    function cubicBezierEase(p1x, p1y, p2x, p2y) {
        return function (x) {
            if (x <= 0) return 0;
            if (x >= 1) return 1;
            let t = x;
            for (let i = 0; i < 6; i++) {
                const u = 1 - t;
                const xEst = 3 * u * u * t * p1x + 3 * u * t * t * p2x + t * t * t;
                const dx = 3 * u * u * p1x + 6 * u * t * (p2x - p1x) + 3 * t * t * (1 - p2x);
                if (Math.abs(dx) < 1e-5) break;
                t = Math.max(0, Math.min(1, t - (xEst - x) / dx));
            }
            const u = 1 - t;
            return 3 * u * u * t * p1y + 3 * u * t * t * p2y + t * t * t;
        };
    }

    const rollEase = cubicBezierEase(0.76, 0, 0.24, 1);

    function initCarousel() {
        const sectionEl = document.getElementById('experiences');
        const viewport = document.getElementById('worksViewport');
        const track = document.getElementById('worksTrack');
        const giantTitleEl = document.getElementById('worksGiantTitle');
        const giantTitleSr = document.getElementById('worksGiantTitleSr');
        const titleStage = document.getElementById('worksTitleStage');
        const nextAnchor = document.getElementById('worksNextAnchor');
        const prevBtn = document.getElementById('worksPrevBtn');
        const nextBtn = document.getElementById('worksNextBtn');
        const activeOdo = document.getElementById('worksActiveOdo');
        const totalOdo = document.getElementById('worksTotalOdo');

        const detailsWrap = document.getElementById('worksDetailsSwap');
        const detailCategory = document.getElementById('worksDetailCategory');
        const detailSummary = document.getElementById('worksDetailSummary');
        const detailProjectBtn = document.getElementById('worksProjectDetailsBtn');
        const detailExternalBtn = document.getElementById('worksExternalBtn');
        const detailPeriodStart = document.getElementById('worksPeriodStart');
        const detailPeriodDash = document.getElementById('worksPeriodDash');
        const detailPeriodEnd = document.getElementById('worksPeriodEnd');
        const detailOrg = document.getElementById('worksOrgValue');

        if (!viewport || !track) return;

        let items = [];
        let activeIndex = 0;
        let clonesPerSide = 0;
        let stepWidth = 0;
        let setWidth = 0;
        let currentX = 0;
        let targetX = 0;
        let prevX = 0;
        let rafId = null;
        let isInView = false;
        let isDragging = false;
        let wheelSnapTimer = null;
        let detailSwapTl = null;
        let titleRollTl = null;
        let lastTitleText = '';

        const isLoopingEnabled = () => items.length > 2;

        function buildMediaInner(item) {
            if (item.image) {
                return `<img src="${item.image}" alt="${item.role}" loading="lazy" class="w-full h-full object-cover" draggable="false" />`;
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
                        <div class="min-w-0">
                            <div class="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6b7280] mb-1 truncate">
                                ${item.displayOrg}
                            </div>
                            <div class="text-xl sm:text-3xl font-black tracking-tight text-white truncate">
                                ${item.shortTitle}
                            </div>
                        </div>
                        <span class="works-placeholder-index shrink-0">[${item.index}]</span>
                    </div>
                </div>
            `;
        }

        function createSlideElement(item, realIdx, isClone) {
            const slide = document.createElement('div');
            slide.className = 'works-slide';
            slide.dataset.realIndex = String(realIdx);
            slide.dataset.isClone = isClone ? 'true' : 'false';

            if (isClone) {
                slide.setAttribute('aria-hidden', 'true');
                slide.setAttribute('inert', '');
            } else {
                slide.setAttribute('role', 'group');
                slide.setAttribute('aria-roledescription', 'slide');
                slide.setAttribute('aria-label', `${realIdx + 1} of ${items.length}: ${item.shortTitle}`);
                slide.setAttribute('tabindex', realIdx === activeIndex ? '0' : '-1');
            }

            const mediaHtml = buildMediaInner(item);

            slide.innerHTML = `
                <div class="works-card-frame">
                    <div class="works-card-media">
                        <div class="works-card-layer works-card-base">${mediaHtml}</div>
                        <div class="works-card-layer works-card-rgb works-card-rgb--r" aria-hidden="true">${mediaHtml}</div>
                        <div class="works-card-layer works-card-rgb works-card-rgb--b" aria-hidden="true">${mediaHtml}</div>
                    </div>
                    <div class="works-card-overlay" aria-hidden="true"></div>
                </div>
            `;

            return slide;
        }

        function measureGeometry() {
            const slides = Array.from(track.children);
            if (!slides.length) return;
            const vpWidth = viewport.clientWidth || window.innerWidth;
            const firstSlide = slides[0];
            if (slides.length > 1) {
                stepWidth = slides[1].offsetLeft - slides[0].offsetLeft;
            } else {
                stepWidth = firstSlide.offsetWidth;
            }
            if (isLoopingEnabled()) {
                const startEl = slides[clonesPerSide];
                const endEl = slides[clonesPerSide + items.length];
                setWidth = startEl && endEl ? endEl.offsetLeft - startEl.offsetLeft : items.length * stepWidth;
            } else {
                setWidth = items.length * stepWidth;
            }
            return vpWidth;
        }

        function centerOffsetForDomIdx(domIdx) {
            const slideEl = track.children[domIdx];
            if (!slideEl) return 0;
            const vpWidth = viewport.clientWidth || window.innerWidth;
            const slideCenter = slideEl.offsetLeft + slideEl.offsetWidth / 2;
            return vpWidth / 2 - slideCenter;
        }

        function updateActiveClassesByPosition() {
            const slides = Array.from(track.children);
            if (!slides.length) return;

            if (!isLoopingEnabled()) {
                slides.forEach((s) => {
                    const rIdx = Number(s.dataset.realIndex);
                    const isAct = rIdx === activeIndex;
                    s.classList.toggle('is-active', isAct);
                    if (s.dataset.isClone !== 'true') {
                        s.setAttribute('tabindex', isAct ? '0' : '-1');
                    }
                });
                return;
            }

            const vpCenter = (viewport.clientWidth || window.innerWidth) / 2;
            let closestDomIdx = clonesPerSide + activeIndex;
            let bestDist = Infinity;

            slides.forEach((s, idx) => {
                const centerInVp = currentX + s.offsetLeft + s.offsetWidth / 2;
                const dist = Math.abs(centerInVp - vpCenter);
                if (dist < bestDist) {
                    bestDist = dist;
                    closestDomIdx = idx;
                }
            });

            slides.forEach((s, idx) => {
                const isCenterCard = idx === closestDomIdx;
                s.classList.toggle('is-active', isCenterCard);
                if (s.dataset.isClone !== 'true') {
                    const isLogicalActive = Number(s.dataset.realIndex) === activeIndex;
                    s.setAttribute('tabindex', isLogicalActive ? '0' : '-1');
                }
            });

            const nextRealIdx = Number(slides[closestDomIdx].dataset.realIndex);
            if (nextRealIdx !== activeIndex) {
                activeIndex = nextRealIdx;
                onActiveItemChange(true);
            }
        }

        function wrapTrackIfNeeded() {
            if (!isLoopingEnabled() || setWidth <= 0) return;
            const minPrimaryX = centerOffsetForDomIdx(clonesPerSide + items.length - 1);
            const maxPrimaryX = centerOffsetForDomIdx(clonesPerSide);

            if (currentX > maxPrimaryX + stepWidth * 0.5) {
                currentX -= setWidth;
                targetX -= setWidth;
                prevX -= setWidth;
            } else if (currentX < minPrimaryX - stepWidth * 0.5) {
                currentX += setWidth;
                targetX += setWidth;
                prevX += setWidth;
            }
        }

        function findNearestTargetX() {
            const slides = Array.from(track.children);
            const vpCenter = (viewport.clientWidth || window.innerWidth) / 2;
            let bestTarget = targetX;
            let bestDist = Infinity;

            slides.forEach((s, idx) => {
                const centerInVp = targetX + s.offsetLeft + s.offsetWidth / 2;
                const dist = Math.abs(centerInVp - vpCenter);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestTarget = centerOffsetForDomIdx(idx);
                }
            });
            return bestTarget;
        }

        function stopRaf() {
            if (rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            app.cardDistortion.reset(Array.from(track.children));
        }

        function tick() {
            rafId = null;
            if (!isInView || !isLoopingEnabled()) {
                app.cardDistortion.reset(Array.from(track.children));
                return;
            }

            const { prefersReducedMotion } = app.motion;
            const lerpFactor = prefersReducedMotion ? 1 : 0.09;

            prevX = currentX;
            currentX += (targetX - currentX) * lerpFactor;
            wrapTrackIfNeeded();

            const vx = currentX - prevX;
            track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;

            const slides = Array.from(track.children);
            app.cardDistortion.apply(slides, vx, prefersReducedMotion);
            updateActiveClassesByPosition();

            const remaining = Math.abs(targetX - currentX);
            if (isDragging || remaining > 0.08 || Math.abs(vx) > 0.08) {
                rafId = requestAnimationFrame(tick);
            } else {
                currentX = targetX;
                track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
                app.cardDistortion.reset(slides);
                updateActiveClassesByPosition();
            }
        }

        function startRaf() {
            if (rafId === null && isInView && isLoopingEnabled()) {
                rafId = requestAnimationFrame(tick);
            }
        }

        function fitGiantTitle() {
            if (!giantTitleEl || !titleStage) return;
            giantTitleEl.style.fontSize = '';
            const maxW = titleStage.clientWidth - 16;
            if (maxW <= 0) return;

            let currentSize = parseFloat(getComputedStyle(giantTitleEl).fontSize);
            let safety = 0;
            while (giantTitleEl.scrollWidth > maxW && currentSize > 24 && safety < 24) {
                currentSize *= Math.max(0.75, maxW / giantTitleEl.scrollWidth);
                giantTitleEl.style.fontSize = `${Math.floor(currentSize)}px`;
                safety++;
            }
        }

        function setGiantTitleChars(text) {
            if (!giantTitleEl) return;
            giantTitleEl.innerHTML = '';
            const line = document.createElement('span');
            line.className = 'works-title-line';
            line.setAttribute('aria-hidden', 'true');

            for (const ch of text) {
                const clip = document.createElement('span');
                clip.className = 'works-char-clip';
                const inner = document.createElement('span');
                inner.className = 'works-char-inner';
                inner.textContent = ch === ' ' ? '\u00A0' : ch;
                clip.appendChild(inner);
                line.appendChild(clip);
            }
            giantTitleEl.appendChild(line);
            fitGiantTitle();
        }

        function animateGiantTitle(nextText, immediate = false) {
            if (!giantTitleEl) return;
            if (giantTitleSr) giantTitleSr.textContent = nextText;

            const { prefersReducedMotion, hasGsap } = app.motion;
            if (titleRollTl) {
                titleRollTl.kill();
                titleRollTl = null;
            }

            if (immediate || prefersReducedMotion || !hasGsap || lastTitleText === '') {
                lastTitleText = nextText;
                setGiantTitleChars(nextText);
                return;
            }

            if (lastTitleText === nextText) return;
            lastTitleText = nextText;

            const oldChars = giantTitleEl.querySelectorAll('.works-char-inner');
            titleRollTl = gsap.timeline();

            if (oldChars.length) {
                titleRollTl.to(oldChars, {
                    yPercent: -108,
                    duration: 0.38,
                    stagger: 0.02,
                    ease: 'power2.in',
                });
            }

            titleRollTl.call(() => {
                setGiantTitleChars(nextText);
                const newChars = giantTitleEl.querySelectorAll('.works-char-inner');
                if (newChars.length) {
                    gsap.fromTo(
                        newChars,
                        { yPercent: 108 },
                        {
                            yPercent: 0,
                            duration: 0.8,
                            stagger: 0.03,
                            ease: rollEase,
                            clearProps: 'transform',
                        }
                    );
                }
            });
        }

        function updateDetailContent(item) {
            if (!item) return;
            if (detailCategory) detailCategory.textContent = item.categoryLabel;
            if (detailSummary) detailSummary.innerHTML = item.summary;
            if (detailOrg) detailOrg.textContent = item.displayOrg;

            if (detailExternalBtn) {
                if (item.externalUrl) {
                    detailExternalBtn.href = item.externalUrl;
                    detailExternalBtn.classList.remove('hidden');
                    const l1 = detailExternalBtn.querySelector('.roll-layer-1');
                    const l2 = detailExternalBtn.querySelector('.roll-layer-2');
                    if (l1) l1.textContent = item.externalLabel;
                    if (l2) l2.textContent = item.externalLabel;
                } else {
                    detailExternalBtn.classList.add('hidden');
                }
            }

            if (detailPeriodStart) app.odometer.set(detailPeriodStart, item.periodStart, true);
            if (detailPeriodDash) detailPeriodDash.classList.toggle('hidden', !item.periodEnd);
            if (detailPeriodEnd) app.odometer.set(detailPeriodEnd, item.periodEnd || '', true);
        }

        function animateDetails(item, immediate = false) {
            if (!item) return;
            const { prefersReducedMotion, hasGsap } = app.motion;

            if (detailSwapTl) {
                detailSwapTl.kill();
                detailSwapTl = null;
            }

            if (immediate || prefersReducedMotion || !hasGsap || !detailsWrap) {
                updateDetailContent(item);
                if (detailsWrap) {
                    detailsWrap.style.opacity = '1';
                    detailsWrap.style.transform = 'none';
                    detailsWrap.style.filter = 'none';
                }
                return;
            }

            detailSwapTl = gsap.timeline();
            detailSwapTl
                .to(detailsWrap, {
                    opacity: 0,
                    y: -8,
                    filter: 'blur(4px)',
                    duration: 0.25,
                    ease: 'power2.in',
                })
                .call(() => updateDetailContent(item))
                .fromTo(
                    detailsWrap,
                    { opacity: 0, y: 16, filter: 'blur(6px)' },
                    {
                        opacity: 1,
                        y: 0,
                        filter: 'blur(0px)',
                        duration: 0.5,
                        delay: 0.15,
                        ease: 'power3.out',
                        clearProps: 'transform,filter',
                    }
                );
        }

        function onActiveItemChange(animate = true) {
            const item = items[activeIndex];
            if (!item) return;
            const activeStr = String(activeIndex + 1).padStart(2, '0');
            const totalStr = String(items.length).padStart(2, '0');
            app.odometer.set(activeOdo, activeStr);
            app.odometer.set(totalOdo, totalStr);
            animateGiantTitle(item.shortTitle, !animate);
            animateDetails(item, !animate);
        }

        function goToStep(delta) {
            if (!isLoopingEnabled()) return;
            targetX -= delta * stepWidth;
            startRaf();
        }

        function goToRealIndex(realIdx) {
            if (!items.length) return;
            const targetReal = ((realIdx % items.length) + items.length) % items.length;
            if (!isLoopingEnabled()) {
                activeIndex = targetReal;
                updateActiveClassesByPosition();
                onActiveItemChange(true);
                return;
            }

            // Pick nearest DOM slide matching targetReal to avoid spinning across clones
            const slides = Array.from(track.children);
            const vpCenter = (viewport.clientWidth || window.innerWidth) / 2;
            let bestDomIdx = clonesPerSide + targetReal;
            let bestDist = Infinity;

            slides.forEach((s, idx) => {
                if (Number(s.dataset.realIndex) !== targetReal) return;
                const centerInVp = currentX + s.offsetLeft + s.offsetWidth / 2;
                const dist = Math.abs(centerInVp - vpCenter);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestDomIdx = idx;
                }
            });

            targetX = centerOffsetForDomIdx(bestDomIdx);
            startRaf();
        }

        function build(filteredItems, animateSwap = false) {
            stopRaf();
            items = filteredItems.slice();
            activeIndex = 0;
            track.innerHTML = '';

            if (!items.length) return;

            const loop = isLoopingEnabled();
            viewport.classList.toggle('is-static', !loop);
            track.classList.toggle('is-centered-static', !loop);

            // Edge cases: <= 2 items disable looping/cloning & next/prev controls; 1 item hides controls
            if (nextAnchor) nextAnchor.classList.toggle('hidden', !loop);
            if (prevBtn) {
                prevBtn.disabled = !loop;
                prevBtn.classList.toggle('hidden', items.length <= 1);
                prevBtn.classList.toggle('opacity-35', !loop);
            }
            if (nextBtn) {
                nextBtn.disabled = !loop;
                nextBtn.classList.toggle('hidden', items.length <= 1);
                nextBtn.classList.toggle('opacity-35', !loop);
            }

            if (loop) {
                // Measure single-card width first, then compute clones dynamically for ultrawide screens
                const probe = createSlideElement(items[0], 0, false);
                track.appendChild(probe);
                const probeStep = probe.offsetWidth + (window.innerWidth >= 768 ? 36 : 20);
                track.innerHTML = '';

                const vpWidth = viewport.clientWidth || window.innerWidth;
                const setsPerSide = Math.max(1, Math.ceil((vpWidth * 1.35) / (items.length * probeStep)));
                clonesPerSide = setsPerSide * items.length;

                for (let s = 0; s < setsPerSide; s++) {
                    items.forEach((item, idx) => track.appendChild(createSlideElement(item, idx, true)));
                }
                items.forEach((item, idx) => track.appendChild(createSlideElement(item, idx, false)));
                for (let s = 0; s < setsPerSide; s++) {
                    items.forEach((item, idx) => track.appendChild(createSlideElement(item, idx, true)));
                }

                measureGeometry();
                currentX = centerOffsetForDomIdx(clonesPerSide);
                targetX = currentX;
                prevX = currentX;
                track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
            } else {
                clonesPerSide = 0;
                items.forEach((item, idx) => track.appendChild(createSlideElement(item, idx, false)));
                track.style.transform = 'none';
                measureGeometry();
            }

            updateActiveClassesByPosition();
            lastTitleText = '';
            onActiveItemChange(!animateSwap ? false : true);
        }

        // Pointer drag + directional touch swipe lock + 5px click-vs-drag threshold
        let pointerDown = false;
        let activePointerId = null;
        let startX = 0;
        let startY = 0;
        let startTrackX = 0;
        let hasDragged = false;
        let gestureLock = null;
        let downSlideEl = null;

        viewport.addEventListener('pointerdown', (e) => {
            if (e.button && e.button !== 0) return;
            if (e.target.closest('button, a')) return;
            downSlideEl = e.target.closest('.works-slide');
            pointerDown = true;
            activePointerId = e.pointerId;
            startX = e.clientX;
            startY = e.clientY;
            startTrackX = targetX;
            hasDragged = false;
            gestureLock = e.pointerType === 'touch' ? null : 'horizontal';

            if (isLoopingEnabled()) {
                viewport.classList.add('is-dragging');
            }
        });

        window.addEventListener('pointermove', (e) => {
            if (!pointerDown || e.pointerId !== activePointerId) return;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            if (gestureLock === null) {
                if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
                if (Math.abs(dx) > Math.abs(dy) * 1.2) {
                    gestureLock = 'horizontal';
                } else {
                    // Vertical scroll intent on touch: release drag immediately
                    pointerDown = false;
                    viewport.classList.remove('is-dragging');
                    return;
                }
            }

            if (Math.abs(dx) > 5) hasDragged = true;
            if (!isLoopingEnabled() || gestureLock !== 'horizontal') return;

            isDragging = true;
            targetX = startTrackX + dx;
            startRaf();
        });

        function handlePointerEnd(e) {
            if (!pointerDown || e.pointerId !== activePointerId) return;
            pointerDown = false;
            isDragging = false;
            viewport.classList.remove('is-dragging');

            if (!hasDragged && downSlideEl) {
                const clickedIdx = Number(downSlideEl.dataset.realIndex);
                if (clickedIdx === activeIndex) {
                    app.detailPanel.open(items[activeIndex], downSlideEl);
                } else {
                    goToRealIndex(clickedIdx);
                }
            } else if (isLoopingEnabled()) {
                targetX = findNearestTargetX();
                startRaf();
            }
            downSlideEl = null;
        }

        window.addEventListener('pointerup', handlePointerEnd);
        window.addEventListener('pointercancel', handlePointerEnd);

        // Horizontal trackpad wheel support without hijacking vertical Lenis scroll
        viewport.addEventListener(
            'wheel',
            (e) => {
                if (!isLoopingEnabled()) return;
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
                    e.preventDefault();
                    targetX -= e.deltaX * 1.1;
                    startRaf();
                    clearTimeout(wheelSnapTimer);
                    wheelSnapTimer = setTimeout(() => {
                        targetX = findNearestTargetX();
                        startRaf();
                    }, 140);
                }
            },
            { passive: false }
        );

        if (prevBtn) prevBtn.addEventListener('click', () => goToStep(-1));
        if (nextBtn) nextBtn.addEventListener('click', () => goToStep(1));
        const anchorBtn = nextAnchor ? nextAnchor.querySelector('button') : null;
        if (anchorBtn) anchorBtn.addEventListener('click', () => goToStep(1));

        if (detailProjectBtn) {
            detailProjectBtn.addEventListener('click', () => {
                app.detailPanel.open(items[activeIndex], detailProjectBtn);
            });
        }

        // Viewport visibility observer to pause rAF when off-screen
        if ('IntersectionObserver' in window && sectionEl) {
            const io = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        isInView = entry.isIntersecting;
                        if (isInView) {
                            startRaf();
                        } else {
                            stopRaf();
                        }
                    });
                },
                { threshold: 0.05 }
            );
            io.observe(sectionEl);
        } else {
            isInView = true;
        }

        // Reflow on fonts ready, ResizeObserver & orientationchange
        function recalcLayout() {
            if (!items.length) return;
            fitGiantTitle();
            if (isLoopingEnabled()) {
                const prevStep = stepWidth;
                measureGeometry();
                if (Math.abs(stepWidth - prevStep) > 1) {
                    build(items, false);
                } else {
                    currentX = centerOffsetForDomIdx(clonesPerSide + activeIndex);
                    targetX = currentX;
                    prevX = currentX;
                    track.style.transform = `translate3d(${currentX.toFixed(2)}px, 0, 0)`;
                }
            }
        }

        if ('ResizeObserver' in window) {
            resizeObserver = new ResizeObserver(() => recalcLayout());
            resizeObserver.observe(viewport);
        }
        window.addEventListener('orientationchange', () => setTimeout(recalcLayout, 180));
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(fitGiantTitle).catch(() => {});
        }

        app.worksCarousel.build = build;
        app.worksCarousel.goToStep = goToStep;
        app.worksCarousel.openActiveDetail = (trigger) => app.detailPanel.open(items[activeIndex], trigger);
        app.worksCarousel.getActiveCount = () => items.length;
    }

    app.worksCarousel = {
        init: initCarousel,
        build: () => {},
        goToStep: () => {},
        openActiveDetail: () => {},
        getActiveCount: () => 0,
    };
})();
