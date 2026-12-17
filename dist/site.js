const readingBar = document.querySelector(".site-progress");

const localClock = document.querySelector(".local-time");
if (localClock) {
  const format = new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Shanghai", hourCycle: "h23"
  });
  const tellTime = () => { localClock.querySelector("time").textContent = format.format(Date.now()); };
  tellTime();
  localClock.hidden = false;
  setInterval(tellTime, 15000);
}

const cover = document.querySelector(".exhibition");
if (readingBar) {
  let queued = false;

  const measureProgress = () => {
    queued = false;
    if (cover) document.body.classList.toggle("past-cover", scrollY > 40);
    const remaining = document.documentElement.scrollHeight - innerHeight;
    const progress = remaining > 0 ? Math.max(0, Math.min(1, scrollY / remaining)) : 0;
    readingBar.style.setProperty("--reading-progress", progress);
  };

  const scheduleProgress = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(measureProgress);
  };

  window.addEventListener("scroll", scheduleProgress, { passive: true });
  window.addEventListener("resize", scheduleProgress, { passive: true });
  window.addEventListener("pageshow", scheduleProgress);
  if ("ResizeObserver" in window) new ResizeObserver(scheduleProgress).observe(document.body);
  measureProgress();
}

const artworkCases = {
  "design-duo.html": { key: "waist", indexes: ["", "index.html", "design.html"] },
  "design-nothing.html": { key: "nothing", indexes: ["design.html"] },
};

function matchArtwork(otherUrl, transition) {
  if (!otherUrl || !transition) return;
  const other = new URL(otherUrl, location.href);
  if (other.origin !== location.origin) return;

  const page = location.pathname.split("/").pop();
  const destination = other.pathname.split("/").pop();
  const artwork = artworkCases[page] ?? artworkCases[destination];
  const index = artworkCases[page] ? destination : page;
  if (!artwork?.indexes.includes(index)) return;

  const image = document.querySelector(`[data-portfolio-art="${artwork.key}"]`);
  if (!image) return;
  const bounds = image.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  const reveal = image.closest('[data-editorial-motion="pending"]');
  if (reveal) reveal.dataset.editorialMotion = "visible";
  image.style.viewTransitionName = "portfolio-artwork";
  const reset = () => image.style.removeProperty("view-transition-name");
  transition.finished.then(reset, reset);
}

window.addEventListener("pageswap", event => {
  matchArtwork(event.activation?.entry?.url, event.viewTransition);
});
window.addEventListener("pagereveal", event => {
  matchArtwork(window.navigation?.activation?.from?.url, event.viewTransition);
});
