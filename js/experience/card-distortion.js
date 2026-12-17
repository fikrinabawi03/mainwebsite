(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    const VELOCITY_THRESHOLD = 1.25;
    const MAX_VELOCITY = 32;
    const MAX_SHIFT_PX = 9;
    const MAX_TILT_DEG = 6.5;

    let wasDistorting = false;

    function reset(slides) {
        if (!wasDistorting || !slides) return;
        wasDistorting = false;
        slides.forEach((slide) => {
            slide.classList.remove('is-distorting');
            slide.style.setProperty('--card-tilt', '0deg');
            slide.style.setProperty('--chroma-shift', '0px');
            slide.style.setProperty('--chroma-opacity', '0');
        });
    }

    function apply(slides, velocityPx, prefersReducedMotion) {
        if (!slides || !slides.length) return;

        if (prefersReducedMotion || Math.abs(velocityPx) <= VELOCITY_THRESHOLD) {
            reset(slides);
            return;
        }

        wasDistorting = true;
        const speed = Math.abs(velocityPx);
        const norm = Math.min(1, (speed - VELOCITY_THRESHOLD) / (MAX_VELOCITY - VELOCITY_THRESHOLD));
        const tiltDeg = Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, -velocityPx * 0.22));
        const shiftPx = (velocityPx > 0 ? 1 : -1) * norm * MAX_SHIFT_PX;
        const chromaOpacity = (0.28 + norm * 0.56).toFixed(3);

        slides.forEach((slide) => {
            slide.classList.add('is-distorting');
            slide.style.setProperty('--card-tilt', `${tiltDeg.toFixed(2)}deg`);
            slide.style.setProperty('--chroma-shift', `${shiftPx.toFixed(2)}px`);
            slide.style.setProperty('--chroma-opacity', chromaOpacity);
        });
    }

    app.cardDistortion = {
        apply,
        reset,
    };
})();
