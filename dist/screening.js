const exhibition = document.querySelector(".exhibition");
const frames = [...exhibition.querySelectorAll(".scene")];
const previews = [...exhibition.querySelectorAll(".previews button")];
const action = exhibition.querySelector(".cover-action");
const headline = exhibition.querySelector("h1");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const fraction = exhibition.querySelector(".fraction");
const controls = exhibition.querySelector(".cover-controls");
let current = 0;
let requested = 0;
let wipe;
let touch;

async function choose(index, direction) {
  const next = (index + frames.length) % frames.length;
  requested = next;
  if (next === current) return;
  const incoming = frames[next];
  const image = incoming.querySelector("img");
  try {
    await image.decode();
  } catch {
    if (requested === next) requested = current;
    return;
  }
  if (requested !== next || next === current) return;

  const previous = frames[current];
  wipe?.cancel();
  frames.forEach(frame => {
    frame.hidden = frame !== previous && frame !== incoming;
    frame.classList.remove("is-current");
    frame.style.zIndex = frame === incoming ? "2" : "1";
    frame.setAttribute("aria-hidden", String(frame !== incoming));
  });
  current = next;
  const {kind,title,series,url,action:label} = incoming.dataset;
  previews.forEach((button,i) => button.setAttribute("aria-pressed", String(i === next)));
  document.querySelector("#medium").textContent = kind;
  document.querySelector("#series").textContent = series;
  headline.textContent = title;
  action.href = url;
  action.querySelector("span").textContent = label;
  document.querySelector("#frame-number").textContent = String(next + 1).padStart(2,"0");
  fraction.style.setProperty("--proportion", (next + 1) / frames.length);
  document.querySelector("#announcement").textContent = kind + "，" + title;

  if (reduced.matches || !incoming.animate) {
    previous.hidden = true;
    return;
  }
  const duration = 840;
  const easing = "cubic-bezier(.68,0,.17,1)";
  wipe = incoming.animate([
    {clipPath: direction > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)"},
    {clipPath: "inset(0 0 0 0)"}
  ], {duration,easing});
  image.animate([{transform:"scale(1.08)"},{transform:"scale(1)"}],{duration:1250,easing:"ease-out"});
  [exhibition.querySelector(".cover-series"), headline].forEach((element,i) => {
    element.animate([{opacity:0, translate:"0 14px"},{opacity:1, translate:"0 0"}],
      {duration:600,delay:130+i*55,fill:"backwards",easing:"ease-out"});
  });
  wipe.onfinish = () => { if (current === next) previous.hidden = true; };
}

function step(direction) {
  choose(requested + direction, direction);
}

previews.forEach((button,i) => button.addEventListener("click", () => choose(i,i - current)));
exhibition.querySelector("[data-previous]").addEventListener("click", () => step(-1));
exhibition.querySelector("[data-next]").addEventListener("click", () => step(1));
controls.hidden = false;
document.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey || scrollY > exhibition.offsetHeight * .5) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  step(event.key === "ArrowRight" ? 1 : -1);
});
exhibition.addEventListener("touchstart", event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
exhibition.addEventListener("touchend", event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  touch = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.4) step(dx < 0 ? 1 : -1);
}, {passive:true});
exhibition.addEventListener("touchcancel", () => { touch = null; }, {passive:true});

const scenes = exhibition.querySelector(".scenes");
exhibition.addEventListener("pointermove", event => {
  if (reduced.matches || event.pointerType !== "mouse") return;
  scenes.style.setProperty("--drift-x", (0.5 - event.clientX / innerWidth) * 1.9 + "%");
  scenes.style.setProperty("--drift-y", (0.5 - event.clientY / innerHeight) * 1.9 + "%");
});

const reelVideos = document.querySelectorAll(".reel video");
reelVideos.forEach(video => {
  const card = video.closest("a");
  const play = () => {
    if (reduced.matches || navigator.connection?.saveData) return;
    if (!video.src) video.src = video.dataset.src;
    video.muted = true;
    video.play().catch(() => {});
  };
  card.addEventListener("pointerenter", event => { if (event.pointerType === "mouse") play(); });
  card.addEventListener("focus", () => { if (card.matches(":focus-visible")) play(); });
  card.addEventListener("pointerleave", () => video.pause());
  card.addEventListener("blur", () => video.pause());
});
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add("visible");
      else entry.target.querySelector("video")?.pause();
    }
  });
  document.querySelectorAll(".work-link").forEach(card => observer.observe(card));
}
reduced.addEventListener("change", () => {
  if (!reduced.matches) return;
  wipe?.finish();
  scenes.removeAttribute("style");
  reelVideos.forEach(video => video.pause());
});
