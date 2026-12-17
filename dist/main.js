const albumViews = [...document.querySelectorAll("[data-album]")];
const albumIndex = document.querySelector("#album-index");
const lightbox = document.querySelector(".lightbox");
let currentGroup = [];
let currentPhoto = 0;
let photoTrigger;

const viewControls = document.querySelector(".view-switch");
const sheet = document.querySelector(".contact-sheet");

function prepareIndex() {
  const groups = [...albumIndex.querySelectorAll(".album-card")];
  for (const card of groups) {
    const album = document.getElementById(card.hash.slice(1));
    const pictures = [...album.querySelectorAll("figure")];
    const cover = card.querySelector(".album-cover");
    const lead = cover.querySelector("img");
    const scrim = document.createElement("span");
    scrim.className = "peek-progress";
    scrim.setAttribute("aria-hidden", "true");
    const peek = pictures.map(figure => {
      const thumb = figure.cloneNode(true);
      const thumbnail = thumb.querySelector("img");
      thumbnail.loading = "lazy";
      thumb.querySelector(".photo-open").removeAttribute("data-editorial-motion");
      sheet.append(thumb);
      scrim.append(document.createElement("i"));
      if (thumbnail.src === lead.src) return null;
      const image = thumbnail.cloneNode();
      image.className = "peek";
      image.alt = "";
      cover.append(image);
      return image;
    });
    cover.append(scrim);
    let last = -1;
    const reset = () => {
      peek[last]?.classList.remove("shown");
      scrim.children[last]?.classList.remove("active");
      last = -1;
    };
    cover.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const bounds = cover.getBoundingClientRect();
      const index = Math.max(0, Math.min(peek.length-1, Math.floor((event.clientX-bounds.left)/bounds.width*peek.length)));
      if (last === index) return;
      reset();
      last = index;
      peek[index]?.classList.add("shown");
      scrim.children[index].classList.add("active");
    });
    cover.addEventListener("pointerleave",reset);
  }
  viewControls.hidden = false;
  viewControls.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      const url = new URL(location.href);
      url.hash = button.dataset.view === "grid" ? "grid" : "";
      history.replaceState(null,"",url);
      renderAlbum();
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const gallery = sheet.hidden ? albumIndex.querySelector(".album-grid") : sheet;
        gallery.animate([{opacity:.35,clipPath:"inset(0 0 20%)"},{opacity:1,clipPath:"inset(0)"}],
          {duration:520,easing:"cubic-bezier(.22,.8,.24,1)"});
      }
    });
  });
}
if (albumIndex) prepareIndex();

function renderAlbum() {
  if (!albumIndex) return;
  const id = location.hash.slice(1);
  const showGrid = id === "grid";
  sheet.hidden = !showGrid;
  albumIndex.querySelector(".album-grid").hidden = showGrid;
  viewControls.querySelectorAll("button").forEach(button => {
    button.setAttribute("aria-pressed", String((button.dataset.view === "grid") === showGrid));
  });
  const selected = albumViews.find(view => view.id === id);
  albumIndex.hidden = Boolean(selected);
  albumViews.forEach(view => { view.hidden = view !== selected; });
  document.title = selected ? selected.querySelector("h1").textContent + "｜苗志国 Daydreamer" : "摄影｜苗志国 Daydreamer";
}
renderAlbum();
window.addEventListener("hashchange", () => {
  renderAlbum();
  if (albumIndex) window.scrollTo({top: 0, behavior: "instant"});
});

function displayPhoto(index) {
  currentPhoto = (index + currentGroup.length) % currentGroup.length;
  const trigger = currentGroup[currentPhoto];
  const image = trigger.querySelector("img");
  const target = document.querySelector("#lightbox-image");
  if (lightbox.open && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    target.animate([{opacity:.45,scale:.987},{opacity:1,scale:1}],{duration:350,easing:"ease-out"});
  }
  target.src = image.src;
  target.alt = image.alt;
  document.querySelector("#lightbox-title").textContent = trigger.closest("figure").querySelector("figcaption span").textContent;
  document.querySelector("#lightbox-count").textContent = String(currentPhoto + 1).padStart(2, "0") + " / " + String(currentGroup.length).padStart(2, "0");
}
document.querySelectorAll(".photo-open").forEach(button => {
  button.addEventListener("click", () => {
    photoTrigger = button;
    currentGroup = [...button.closest("[data-album], .contact-sheet").querySelectorAll(".photo-open")];
    displayPhoto(currentGroup.indexOf(button));
    lightbox.showModal();
  });
});
if (lightbox) {
  document.querySelector("[data-close-photo]").addEventListener("click", () => lightbox.close());
  document.querySelector("[data-prev-photo]").addEventListener("click", () => displayPhoto(currentPhoto - 1));
  document.querySelector("[data-next-photo]").addEventListener("click", () => displayPhoto(currentPhoto + 1));
  lightbox.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") { event.preventDefault(); displayPhoto(currentPhoto + 1); }
    if (event.key === "ArrowLeft") { event.preventDefault(); displayPhoto(currentPhoto - 1); }
  });
  lightbox.addEventListener("close", () => photoTrigger?.focus({preventScroll: true}));
  let touchStart;
  const image = document.querySelector("#lightbox-image");
  image.addEventListener("touchstart", event => { touchStart = event.changedTouches[0].clientX; }, {passive: true});
  image.addEventListener("touchend", event => {
    const distance = event.changedTouches[0].clientX - touchStart;
    if (Math.abs(distance) > 50) displayPhoto(currentPhoto + (distance < 0 ? 1 : -1));
  }, {passive: true});
}

document.querySelector("[data-copy-email]")?.addEventListener("click", async event => {
  const button = event.currentTarget;
  const status = document.querySelector(".copy-status");
  try {
    await navigator.clipboard.writeText("2466256412@qq.com");
    button.textContent = "已复制";
    status.textContent = "邮箱已复制，可以粘贴到邮件或聊天中。";
  } catch {
    status.textContent = "请长按或选中上方邮箱地址复制。";
  }
});
