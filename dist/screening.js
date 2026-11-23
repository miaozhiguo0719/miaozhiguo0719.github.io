const finder = document.querySelector(".finder");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

if (finder) {
  const screen = finder.querySelector("[data-finder-screen]");
  const images = [...screen.querySelectorAll(".finder-image")];
  const buttons = [...finder.querySelectorAll("[data-finder-frame]")];
  const counter = finder.querySelector("#finder-count");
  const caption = finder.querySelector("#finder-link");
  const announcement = finder.querySelector("#finder-announcement");
  const albums = ["in-transit", "in-transit", "encounters", "traces"];
  let current = 0;
  let requested = 0;
  let transition;
  let touchOrigin;

  async function selectFrame(index) {
    const next = (index + images.length) % images.length;
    requested = next;
    if (next === current) return;

    const incoming = images[next];
    incoming.loading = "eager";
    try {
      await incoming.decode();
    } catch {
      if (requested === next) requested = current;
      return;
    }
    if (requested !== next || current === next) return;

    const previous = images[current];
    transition?.cancel();
    images.forEach(image => {
      image.hidden = image !== previous && image !== incoming;
      image.setAttribute("aria-hidden", String(image !== incoming));
      image.style.removeProperty("z-index");
    });
    incoming.style.zIndex = "2";
    // Keep the departing frame in view until the new photograph is ready.
    current = next;
    buttons.forEach((button, position) => button.setAttribute("aria-pressed", String(position === next)));
    const title = buttons[next].getAttribute("aria-label");
    counter.textContent = String(next + 1).padStart(2, "0") + " / " + String(images.length).padStart(2, "0");
    caption.textContent = title;
    caption.href = "./works.html#" + albums[next];
    announcement.textContent = title + "，" + counter.textContent;

    if (reducedMotion.matches || typeof incoming.animate !== "function") {
      previous.hidden = true;
      return;
    }

    transition = incoming.animate(
      [{ opacity: 0, transform: "scale(1.035)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 470, easing: "cubic-bezier(.22,.83,.28,1)" },
    );
    transition.finished.then(
      () => { if (current === next) previous.hidden = true; },
      () => {},
    );
  }

  buttons.forEach((button, index) => button.addEventListener("click", () => selectFrame(index)));
  finder.querySelector("[data-finder-prev]").addEventListener("click", () => selectFrame(requested - 1));
  finder.querySelector("[data-finder-next]").addEventListener("click", () => selectFrame(requested + 1));
  finder.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    selectFrame(requested + (event.key === "ArrowRight" ? 1 : -1));
  });

  screen.addEventListener("touchstart", event => {
    const touch = event.touches[0];
    touchOrigin = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  screen.addEventListener("touchend", event => {
    if (!touchOrigin) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - touchOrigin.x;
    const y = touch.clientY - touchOrigin.y;
    touchOrigin = null;
    if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.4) selectFrame(requested + (x < 0 ? 1 : -1));
  }, { passive: true });
  screen.addEventListener("touchcancel", () => { touchOrigin = null; }, { passive: true });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    transition?.cancel();
    images.forEach((image, index) => { image.hidden = index !== current; });
  });
  finder.querySelector("[data-finder-controls]").hidden = false;
  finder.querySelector("[data-finder-frames]").hidden = false;
}

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in-view");
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll("[data-reveal]").forEach(element => observer.observe(element));
}
