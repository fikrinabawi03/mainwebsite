document.addEventListener('DOMContentLoaded', () => {
    const part1Text = 'Scroll down if you are interested in discussing. or ';
    const linkText = 'click here';
    const part3Text = ' if you want to know me more';
    const totalChars = part1Text.length + linkText.length + part3Text.length;

    const twPart1 = document.getElementById('twPart1');
    const twLink = document.getElementById('twLink');
    const twPart3 = document.getElementById('twPart3');
    const twContainer = document.getElementById('typewriterText');
    const slide2 = document.getElementById('slide2');

    if (!twPart1 || !twLink || !twPart3 || !twContainer) return;

    const typingDuration = 3500;
    const eraseDuration = 1000;
    const pauseAtEnd = 2500;
    const pauseAtStart = 300;

    let isHovered = false;
    let isSlideVisible = false;
    let animationFrameId = null;
    let timeoutId = null;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    twContainer.addEventListener('mouseenter', () => { isHovered = true; });
    twContainer.addEventListener('mouseleave', () => { isHovered = false; });
    twLink.addEventListener('focus', () => { isHovered = true; });
    twLink.addEventListener('blur', () => { isHovered = false; });

    function renderChars(count) {
        if (count <= part1Text.length) {
            twPart1.textContent = part1Text.slice(0, count);
            twLink.textContent = '';
            twLink.style.display = 'none';
            twPart3.textContent = '';
        } else if (count <= part1Text.length + linkText.length) {
            twPart1.textContent = part1Text;
            twLink.style.display = 'inline';
            twLink.textContent = linkText.slice(0, count - part1Text.length);
            twPart3.textContent = '';
        } else {
            twPart1.textContent = part1Text;
            twLink.style.display = 'inline';
            twLink.textContent = linkText;
            twPart3.textContent = part3Text.slice(0, count - (part1Text.length + linkText.length));
        }
    }

    if (prefersReducedMotion) {
        renderChars(totalChars);
        return;
    }

    function startTyping() {
        cancelAnimationFrame(animationFrameId);
        clearTimeout(timeoutId);
        const startTime = performance.now();

        function typeStep(currentTime) {
            const progress = Math.min((currentTime - startTime) / typingDuration, 1);
            renderChars(Math.floor(progress * totalChars));

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(typeStep);
            } else {
                renderChars(totalChars);
                waitAndErase();
            }
        }

        animationFrameId = requestAnimationFrame(typeStep);
    }

    function waitAndErase() {
        clearTimeout(timeoutId);

        function tryErase() {
            if (isHovered) {
                timeoutId = setTimeout(tryErase, 500);
                return;
            }
            startErasing();
        }

        timeoutId = setTimeout(tryErase, pauseAtEnd);
    }

    function startErasing() {
        cancelAnimationFrame(animationFrameId);
        clearTimeout(timeoutId);
        const startEraseTime = performance.now();

        function eraseStep(currentTime) {
            if (isHovered) {
                waitAndErase();
                return;
            }

            const progress = Math.min((currentTime - startEraseTime) / eraseDuration, 1);
            renderChars(Math.floor((1 - progress) * totalChars));

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(eraseStep);
            } else {
                renderChars(0);
                timeoutId = setTimeout(() => {
                    if (isSlideVisible) startTyping();
                }, pauseAtStart);
            }
        }

        animationFrameId = requestAnimationFrame(eraseStep);
    }

    const slideObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    isSlideVisible = true;
                    startTyping();
                } else {
                    isSlideVisible = false;
                    cancelAnimationFrame(animationFrameId);
                    clearTimeout(timeoutId);
                }
            });
        },
        { threshold: 0.2 }
    );

    slideObserver.observe(slide2 || twContainer);
});
