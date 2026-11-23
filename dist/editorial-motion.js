(() => {
  const main = document.querySelector("main.site-main:not(.home-page)");
  if (!main || !("IntersectionObserver" in window)) return;

  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const targets = new Set();
  const filmAnimations = new Set();
  let observer;
  let enabled = false;

  const groups = [
    ["heading", ".compact-heading h1, .design-heading h1, .design-case-heading h1, .album-heading h1"],
    ["caption", ".compact-heading > p, .design-heading > p, .design-case-heading > p, .design-case-heading .case-facts, .album-heading > p"],
    ["frame", ".album-cover, .album-photos .photo-open, .design-project-art, .design-case-gallery .design-zoom, .film-screen, .about-portrait > img, .editing-study video"],
    ["caption", ".album-card-title, .album-card > p, .album-photos figcaption, .design-project-title, .design-project-description, .design-case-gallery figcaption, .about-portrait figcaption"],
    ["text", ".study-copy, .film-information, .about-text > h2, .about-text > p, .about-text > .inline-link, .about-facts, .profile-contact-intro, .design-brief, .design-prototype, .design-decisions article, .design-provenance, .design-credit-line"],
  ];

  const isShown = element => !element.closest("[hidden]") && element.getClientRects().length > 0;
  const isInView = element => {
    const rect = element.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  };

  function reveal(element, immediate = false) {
    if (element.dataset.editorialMotion !== "pending") return;
    if (immediate) element.style.setProperty("--editorial-delay", "0ms");
    element.dataset.editorialMotion = "visible";
    observer?.unobserve(element);
  }

  function release() {
    enabled = false;
    observer?.disconnect();
    filmAnimations.forEach(animation => animation.cancel());
    filmAnimations.clear();
    root.classList.remove("editorial-motion");
    for (const element of targets) {
      element.removeAttribute("data-editorial-motion");
      element.removeAttribute("data-editorial-kind");
      element.style.removeProperty("--editorial-delay");
    }
    targets.clear();
  }

  function arm(scope = main, entering = false) {
    if (!enabled) return;
    let frameIndex = 0;
    for (const [kind, selector] of groups) {
      for (const element of scope.querySelectorAll(selector)) {
        if (!isShown(element) || targets.has(element)) continue;
        // A slow connection must never make an already-read screen disappear.
        if (!entering && performance.now() > 1400 && isInView(element)) continue;
        targets.add(element);
        element.dataset.editorialKind = kind;
        element.dataset.editorialMotion = "pending";
        const delay = kind === "heading" ? 0
          : kind === "frame" ? Math.min(frameIndex++ * 70, 210)
          : kind === "caption" ? 110 : 70;
        element.style.setProperty("--editorial-delay", `${delay}ms`);
        observer.observe(element);
      }
    }
  }

  function enable() {
    if (enabled || preference.matches) return;
    try {
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target;
          // Keep a one-frame separation so an arriving frame has a real start.
          requestAnimationFrame(() => reveal(element));
        }
      }, {threshold: 0.06, rootMargin: "0px 0px -5% 0px"});
      enabled = true;
      arm();
      root.classList.add("editorial-motion");
    } catch {
      // The complete site remains usable if motion cannot be initialized.
      release();
    }
  }

  enable();

  // main.js changes album visibility first; register its new exhibition next frame.
  window.addEventListener("hashchange", () => {
    if (!enabled) return;
    requestAnimationFrame(() => arm(main, true));
  });

  main.addEventListener("focusin", event => {
    if (!event.target.matches(":focus-visible")) return;
    const element = event.target.closest("[data-editorial-motion]");
    if (element) reveal(element, true);
  });

  let selectedFilm = main.querySelector('[data-film][aria-pressed="true"]')?.dataset.film;
  main.addEventListener("click", event => {
    const button = event.target.closest("[data-film]");
    if (!button || button.dataset.film === selectedFilm) return;
    selectedFilm = button.dataset.film;
    if (!enabled || preference.matches) return;
    for (const selector of ["#film-title", "#film-description"]) {
      const element = main.querySelector(selector);
      if (!element?.animate) continue;
      element.getAnimations().forEach(animation => animation.cancel());
      const animation = element.animate([
        {opacity: 0.35, translate: "0 7px"},
        {opacity: 1, translate: "0 0"},
      ], {duration: 480, easing: "cubic-bezier(.22, 1, .36, 1)"});
      filmAnimations.add(animation);
      animation.finished.then(
        () => filmAnimations.delete(animation),
        () => filmAnimations.delete(animation),
      );
    }
  });

  preference.addEventListener("change", () => {
    if (preference.matches) release();
    else enable();
  });

  window.addEventListener("pageshow", event => {
    if (event.persisted) release();
  });
})();
