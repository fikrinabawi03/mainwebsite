(() => {
  const app = (window.ExperienceApp = window.ExperienceApp || {});

  function prepareTyping(el, speed = 30, pause = 5000) {
    if (!el) return () => {};
    const text = el.textContent.replace(/\s+/g, " ").trim();

    el.classList.add("type-box");
    el.innerHTML =
      '<span class="type-ghost"></span><span aria-hidden="true"><span></span><span class="type-caret"></span></span>';
    el.firstElementChild.textContent = text;
    const output = el.lastElementChild.firstElementChild;

    let i = 0;
    function type() {
      output.textContent = text.slice(0, ++i);
      if (i < text.length) {
        setTimeout(type, speed);
      } else {
        setTimeout(() => {
          i = 0;
          type();
        }, pause);
      }
    }
    return type;
  }

  function initMotionAnimations() {
    const {
      prefersReducedMotion,
      hasGsap,
      hasScrollTrigger,
      getLenis,
      syncScrollEngines,
      forceAllRevealsVisible,
    } = app.motion;

    if (prefersReducedMotion || !hasGsap) {
      document.body.classList.remove("is-preloading");
      forceAllRevealsVisible();
      return;
    }

    // Pre-set initial offscreen states before preloader lifts
    const heroReveals = document.querySelectorAll(".hero-reveal");
    const heroMetaBar = document.getElementById("heroMetaBar");
    const heroCtas = document.querySelectorAll(".hero-cta-stagger");

    gsap.set(heroReveals, { y: 50, opacity: 0, filter: "blur(14px)" });
    const startTyping = prepareTyping(document.getElementById("aboutDesc"));
    if (heroMetaBar) gsap.set(heroMetaBar, { y: 18, opacity: 0 });
    if (heroCtas.length) gsap.set(heroCtas, { y: 22, opacity: 0 });

    const pillarsTopHairline = document.getElementById("pillarsTopHairline");
    const pillarReveals = document.querySelectorAll(".pillar-reveal");
    const pillarFade = document.querySelectorAll(".pillar-reveal-fade");
    const pillarCards = document.querySelectorAll("[data-pillar]");
    const pillarLines = document.querySelectorAll(".pillar-hairline");

    if (pillarsTopHairline) gsap.set(pillarsTopHairline, { scaleX: 0 });
    if (pillarReveals.length)
      gsap.set(pillarReveals, { y: 50, opacity: 0, filter: "blur(14px)" });
    if (pillarFade.length) gsap.set(pillarFade, { y: 20, opacity: 0 });

    const pillarStack = document.getElementById("pillarStack");
    const [firstCard, secondCard] = pillarCards;
    const secondOdo = secondCard?.querySelector(".odometer");
    const secondNumber = secondOdo?.getAttribute("data-target");
    const canStack = hasScrollTrigger && pillarStack && secondCard;

    if (firstCard)
      gsap.set(firstCard, { y: 60, opacity: 0, filter: "blur(14px)" });
    if (canStack) {
      pillarStack.classList.add("is-stacked");
      gsap.set(secondCard, {
        xPercent: 110,
        scale: 0.82,
        opacity: 0,
        filter: "blur(14px)",
      });
      secondOdo?.removeAttribute("data-target"); // angkanya dijalankan saat card muncul
    }
    if (pillarLines.length) gsap.set(pillarLines, { scaleX: 0 });

    const expTitleReveal = document.querySelectorAll(".exp-title-reveal");
    const expHeaderStagger = document.querySelectorAll(".exp-header-stagger");
    const worksTitleStage = document.getElementById("worksTitleStage");
    const worksTrack = document.getElementById("worksTrack");

    if (expTitleReveal.length)
      gsap.set(expTitleReveal, { y: 50, opacity: 0, filter: "blur(14px)" });
    if (expHeaderStagger.length)
      gsap.set(expHeaderStagger, { y: 50, opacity: 0, filter: "blur(14px)" });
    if (worksTitleStage)
      gsap.set(worksTitleStage, { y: 50, opacity: 0, filter: "blur(14px)" });
    if (worksTrack) {
      gsap.set(worksTrack.querySelectorAll(".works-slide"), {
        y: 48,
        opacity: 0,
      });
    }

    // Animasi ulang keterangan jumlah experience setiap kali filter berubah
    const filterStatus = document.getElementById("filterStatusText");
    if (filterStatus) {
      let lastStatus = filterStatus.textContent.trim();
      new MutationObserver(() => {
        const nextStatus = filterStatus.textContent.trim();
        if (nextStatus === lastStatus) return;
        lastStatus = nextStatus;
        gsap.fromTo(
          filterStatus,
          { display: "inline-block", y: 16, opacity: 0, filter: "blur(8px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.8,
            ease: "power3.out",
            overwrite: true,
            clearProps: "transform,filter,display",
          },
        );
      }).observe(filterStatus, {
        childList: true,
        characterData: true,
        subtree: true,
      });
    }

    const footerReveals = document.querySelectorAll(".footer-reveal");
    const footerCards = document.querySelectorAll(".footer-card-stagger");
    const footerMetaBar = document.getElementById("footerMetaBar");
    const footerItems = [
      ...footerReveals,
      ...footerCards,
      footerMetaBar,
    ].filter(Boolean);
    if (footerItems.length)
      gsap.set(footerItems, { y: 50, opacity: 0, filter: "blur(14px)" });

    function playHeroEntrance() {
      const heroTl = gsap.timeline();
      startTyping();

      heroTl.to(
        heroReveals,
        {
          y: 0,
          opacity: 1,
          filter: "blur(0px)",
          duration: 1.4,
          stagger: 0.12,
          ease: "power3.out",
          clearProps: "transform,filter",
        },
        0,
      );

      if (heroMetaBar) {
        heroTl.to(
          heroMetaBar,
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.18,
        );
      }

      if (heroCtas.length) {
        heroTl.to(
          heroCtas,
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
          },
          0.28,
        );
      }
    }

    function initSectionScrollTriggers() {
      if (!hasScrollTrigger) return;

      const progressBar = document.getElementById("scrollProgressBar");
      if (progressBar) {
        gsap.to(progressBar, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.body,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        });
      }

      gsap.to("#glow1", {
        yPercent: 18,
        xPercent: 8,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
      gsap.to("#glow2", {
        yPercent: -16,
        xPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: document.body,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });

      if (pillarCards.length) {
        const pillarsTl = gsap.timeline({
          scrollTrigger: { trigger: "#pillars", start: "top 82%", once: true },
        });

        if (pillarsTopHairline) {
          pillarsTl.to(
            pillarsTopHairline,
            { scaleX: 1, duration: 0.7, ease: "power3.out" },
            0,
          );
        }
        if (pillarLines.length) {
          pillarsTl.to(
            pillarLines,
            { scaleX: 1, duration: 0.7, stagger: 0.14, ease: "power3.out" },
            0.22,
          );
        }
        if (canStack) {
          let counted = false;
          gsap
            .timeline({
              scrollTrigger: {
                trigger: pillarStack,
                start: "top 96px",
                end: "+=100%",
                pin: true,
                scrub: 0.8,
                onUpdate: (self) => {
                  if (!counted && self.progress > 0.2 && secondOdo) {
                    counted = true;
                    app.odometer.set(secondOdo, secondNumber, true);
                  }
                },
              },
            })
            .to(secondCard, {
              xPercent: 0,
              opacity: 1,
              filter: "blur(0px)",
              duration: 0.6,
              ease: "power2.out",
            })
            .to(secondCard, { scale: 1, duration: 0.4, ease: "power2.out" })
            .to({}, { duration: 0.3 }); // tahan sebentar sebelum lanjut scroll
        }
      }

      // Selected Experiences (#experiences) — Single-Run Viewport Entrance (Title + Cards Stagger)
      if (document.getElementById("experiences")) {
        const expTl = gsap.timeline({
          scrollTrigger: {
            trigger: "#experiences",
            start: "top 82%",
            once: true,
          },
        });

        if (worksTrack) {
          const slides = worksTrack.querySelectorAll(".works-slide");
          if (slides.length) {
            expTl.to(
              slides,
              {
                y: 0,
                opacity: 1,
                duration: 0.8,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform",
              },
              0.24,
            );
          }
        }
      }

      app.odometer.initScrollTriggers(hasScrollTrigger, prefersReducedMotion);

      // Animasi slide up + blur yang terulang setiap elemen masuk layar lagi
      function replayReveal(
        el,
        {
          delay = 0,
          trigger = el,
          start = "top 95%",
          end = "bottom 5%",
          playOnEnter = true,
        } = {},
      ) {
        if (!el) return;
        const tween = gsap.fromTo(
          el,
          { y: 50, opacity: 0, filter: "blur(14px)" },
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 1.4,
            delay,
            ease: "power3.out",
            paused: true,
            immediateRender: false,
          },
        );
        const replay = () => tween.restart(true);
        const reset = () => tween.pause(0);
        ScrollTrigger.create({
          trigger,
          start,
          end,
          onEnter: playOnEnter ? replay : undefined,
          onEnterBack: replay,
          onLeave: reset,
          onLeaveBack: reset,
        });
      }

      // About Me (animasi pertamanya tetap dijalankan setelah preloader)
      [...heroReveals, heroMetaBar, ...heroCtas].forEach((el, i) =>
        replayReveal(el, { delay: i * 0.08, playOnEnter: false }),
      );

      // Core Pillars
      pillarReveals.forEach((el, i) => replayReveal(el, { delay: i * 0.12 }));
      pillarFade.forEach((el) => replayReveal(el, { delay: 0.16 }));
      if (canStack) {
        replayReveal(firstCard, {
          delay: 0.24,
          trigger: "#pillars",
          start: "top 82%",
          end: "bottom top",
        });
      } else {
        pillarCards.forEach((el) => replayReveal(el));
      }

      // Selected Experiences
      expTitleReveal.forEach((el) => replayReveal(el));
      expHeaderStagger.forEach((el) => replayReveal(el, { delay: 0.1 }));
      replayReveal(worksTitleStage, { delay: 0.18 });

      // Connect
      footerItems.forEach((el) =>
        replayReveal(el, el === footerMetaBar ? { start: "top bottom" } : {}),
      );

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }

    function finalizeAfterFonts() {
      const runRefresh = () => {
        initSectionScrollTriggers();
        requestAnimationFrame(() => {
          syncScrollEngines();
        });
      };

      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(runRefresh).catch(runRefresh);
      } else {
        runRefresh();
      }
    }

    // Preloader Curtain: 100% -> 0% countdown over 5.5s
    const preloader = document.getElementById("preloader");
    const preloaderOdo = document.getElementById("preloaderOdo");
    const preloaderBar = document.getElementById("preloaderBar");

    if (preloader && preloaderOdo && preloaderBar) {
      const counter = { val: 100 };
      app.odometer.set(preloaderOdo, "100", true);

      const tl = gsap.timeline({
        onComplete: () => {
          document.body.classList.remove("is-preloading");
          preloader.style.display = "none";
          playHeroEntrance();
          finalizeAfterFonts();
        },
      });

      tl.to(
        counter,
        {
          val: 0,
          duration: 5.5,
          ease: "none",
          onUpdate: () => {
            const padded = String(
              Math.max(0, Math.round(counter.val)),
            ).padStart(3, "0");
            app.odometer.set(preloaderOdo, padded, true);
          },
        },
        0,
      )
        .fromTo(
          preloaderBar,
          { scaleX: 1 },
          { scaleX: 0, duration: 5.5, ease: "none" },
          0,
        )
        .to(
          preloader,
          { yPercent: -100, duration: 0.65, ease: "expo.inOut" },
          "+=0.08",
        );
    } else {
      document.body.classList.remove("is-preloading");
      playHeroEntrance();
      finalizeAfterFonts();
    }
  }

  app.motion = app.motion || {};
  app.motion.initMotionAnimations = initMotionAnimations;
})();
