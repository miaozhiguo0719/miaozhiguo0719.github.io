const exhibitTabs = document.querySelector("[data-exhibit-tabs]");
const exhibitStage = document.querySelector("[data-exhibit-stage]");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const compactLayout = matchMedia("(max-width: 740px)");

if (exhibitTabs && exhibitStage) {
  const tabs = [...exhibitTabs.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  let selected = 0;
  let touchOrigin = null;

  function selectExhibit(index, { focus = false, animate = true } = {}) {
    const previous = selected;
    selected = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, position) => {
      const active = position === selected;
      const panel = panels[position];
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panel.hidden = !active;
      panel.classList.toggle("is-entering", active && previous !== selected && animate && !motionPreference.matches);
    });
    if (focus) tabs[selected].focus({ preventScroll: true });
  }

  panels.forEach((panel, index) => {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabs[index].id);
  });
  tabs.forEach((tab, index) => tab.addEventListener("click", () => selectExhibit(index)));

  function setOrientation() {
    exhibitTabs.setAttribute("aria-orientation", compactLayout.matches ? "horizontal" : "vertical");
  }

  setOrientation();
  compactLayout.addEventListener("change", setOrientation);
  exhibitTabs.addEventListener("keydown", event => {
    const horizontal = compactLayout.matches;
    let next;
    if (event.key === (horizontal ? "ArrowRight" : "ArrowDown")) next = selected + 1;
    if (event.key === (horizontal ? "ArrowLeft" : "ArrowUp")) next = selected - 1;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    if (next === undefined) return;
    event.preventDefault();
    selectExhibit(next, { focus: true });
  });

  exhibitStage.addEventListener("touchstart", event => {
    const touch = event.touches[0];
    touchOrigin = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });

  exhibitStage.addEventListener("touchend", event => {
    if (!touchOrigin) return;
    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchOrigin.x;
    const deltaY = touch.clientY - touchOrigin.y;
    touchOrigin = null;
    if (Math.abs(deltaX) < 56 || Math.abs(deltaX) < Math.abs(deltaY) * 1.3) return;
    if (event.cancelable) event.preventDefault();
    selectExhibit(selected + (deltaX < 0 ? 1 : -1));
  }, { passive: false });

  exhibitStage.addEventListener("touchcancel", () => { touchOrigin = null; }, { passive: true });
  selectExhibit(0, { animate: false });
  exhibitTabs.hidden = false;
}

const hero = document.querySelector(".screening-hero");
const exhibition = document.querySelector(".exhibition");
if (hero && exhibition) {
  let scheduled = false;

  function updateHero() {
    scheduled = false;
    if (motionPreference.matches) {
      hero.style.removeProperty("--moon-y");
      hero.style.removeProperty("--moon-scale");
      hero.style.removeProperty("--heading-y");
      return;
    }
    const progress = Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / hero.offsetHeight));
    hero.style.setProperty("--moon-y", `${progress * (compactLayout.matches ? 28 : 98)}px`);
    hero.style.setProperty("--moon-scale", String(1 + progress * .09));
    hero.style.setProperty("--heading-y", `${progress * 26}px`);
  }

  function scheduleHeroUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(updateHero);
  }

  window.addEventListener("scroll", scheduleHeroUpdate, { passive: true });
  window.addEventListener("resize", scheduleHeroUpdate, { passive: true });
  motionPreference.addEventListener("change", scheduleHeroUpdate);
  scheduleHeroUpdate();

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      if (!motionPreference.matches) exhibition.classList.add("has-arrived");
      observer.disconnect();
    }, { threshold: .12 });
    observer.observe(exhibition);
  }
}
