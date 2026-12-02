document.addEventListener('DOMContentLoaded', () => {
    const reveals = document.querySelectorAll('.reveal, .image-reveal');
    if (!reveals.length) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                } else {
                    entry.target.classList.remove('active');
                }
            });
        },
        { threshold: 0.15 }
    );

    reveals.forEach((reveal) => {
        observer.observe(reveal);
    });
});
