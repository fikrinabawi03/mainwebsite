(() => {
    const app = (window.ExperienceApp = window.ExperienceApp || {});

    app.initClockAndToast = function initClockAndToast() {
        const liveClockEl = document.getElementById('liveClock');
        const drawerClockEl = document.getElementById('drawerClock');
        const timeFormatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Jakarta',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
        });

        function updateWibClock() {
            const formatted = timeFormatter.format(new Date());
            if (liveClockEl) {
                liveClockEl.textContent = `Sumedang, Indonesia • ${formatted} GMT+7`;
            }
            if (drawerClockEl) {
                drawerClockEl.textContent = `SUMEDANG • ${formatted} GMT+7`;
            }
        }

        updateWibClock();
        setInterval(updateWibClock, 1000);

        const copyEmailBtn = document.getElementById('copyEmailBtn');
        const copyToast = document.getElementById('copyToast');
        let toastTimer = null;

        function showCopyToast() {
            if (!copyToast) return;
            copyToast.classList.add('is-visible');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                copyToast.classList.remove('is-visible');
            }, 2600);
        }

        if (copyEmailBtn) {
            copyEmailBtn.addEventListener('click', async () => {
                const email = 'fikrinabawi02@gmail.com';
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(email);
                    } else {
                        const temp = document.createElement('textarea');
                        temp.value = email;
                        temp.style.position = 'fixed';
                        temp.style.opacity = '0';
                        document.body.appendChild(temp);
                        temp.select();
                        document.execCommand('copy');
                        document.body.removeChild(temp);
                    }
                    showCopyToast();
                } catch (_) {
                    showCopyToast();
                }
            });
        }
    };
})();
