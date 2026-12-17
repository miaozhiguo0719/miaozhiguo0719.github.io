const films = {
  s2000: {
    name: "本田 S2000", title: "升挡后为什么还在飙高音？", duration: 32.8,
    description: "从三声轰油开始，跟着鼓点走进发动机。对照两次升挡，听听转速落在哪里。",
    chapters: [[4.8, "凸轮怎样让气门开得更大"], [16.8,"对比 8000 转和 9000 转升挡"], [24,"听一次完整的升挡"]],
  },
  supra: {
    name: "丰田 Supra", title: "松开油门，嘟嘟声从哪来？", duration: 28,
    description: "沿着红蓝两条气路，看一脚油门怎样带动涡轮。最后六秒，听一听喘振和泄压的区别。",
    chapters: [[2,"跟着气流穿过涡轮"],[13,"松油门，气流发生了什么"],[22,"对比喘振和泄压的声音"]],
  },
  hellcat: {
    name: "道奇地狱猫", title: "加速时，为什么像一声猫叫？", duration: 32,
    description: "从发动机的低吼里，找出那条越来越高的声音。镜头沿着皮带，走进机械增压器的两根转子之间。",
    chapters: [[3,"皮带把动力传到哪里"],[8.5,"打开双螺杆增压器"],[16.8,"听啸叫升起，再慢慢消失"]],
  },
  aperture: {
    name: "光圈与虚化", title: "光圈一开，背景为什么就化了？", duration: 44,
    description: "从一束光聚焦到远处的光斑，看看光圈大小怎样改变背景虚化。",
  },
  shutter: {
    name: "快门与时间", title: "一张照片，能留下多长的时间？", duration: 40,
    description: "同一辆自行车经过镜头，改变快门速度，看它从定格的一瞬变成一条连续的光轨。",
  },
  iso: {
    name: "ISO 与亮度", title: "亮度变了，光也变了吗？", duration: 44,
    description: "用同一份传感器采样，观察亮度和噪点的变化，再看光圈、快门与 ISO 怎样配合。",
  },
};

// Each bin is the relative RMS level of the finished soundtrack.
const waveforms = {
  s2000: [97,76,90,74,84,92,91,87,86,91,90,82,75,77,100,89,87,82,82,80,33,91,69,76,80,66,84,52,90,67,76,66,61,67,57,66,70,67,61,71,96,65,99,73,94,81,83,88,68,84,87,85,78,74,80,81,82,80,76,75,66,91,73,85,65,97,80,70,81,57,69,64,65,76,95,93,94,72,58,95,83,83,86,77,95,88,87,89,58,93,91,90,84,84,62,49,53,38,100,74,99,73,91,82,74,81,75,79,77,80,78,79,81,80,83,84,88,87,85,81,76,86,98,96,96,93,88,83,81,84,84,83,84,83,68,72,79,87,87,81,67,48,18,3],
  supra: [66,60,71,67,59,69,51,58,62,59,65,58,61,76,69,62,57,42,46,3,76,89,76,79,44,66,92,82,96,94,82,98,85,91,94,78,100,88,87,97,80,97,90,83,98,84,95,93,82,99,85,76,59,48,45,51,52,59,51,49,44,50,70,81,61,64,92,85,46,82,67,33,91,50,77,74,30,73,72,68,55,71,74,70,64,64,77,70,70,56,60,53,51,56,48,59,52,70,67,58,63,54,55,57,55,62,59,55,75,58,58,56,53,60,54,59,59,61,72,65,52,61,54,61,57,54,65,64,63,47,33,62,58,58,58,53,69,60,73,67,57,58,57,34],
  hellcat: [59,79,71,81,87,84,85,78,96,92,81,87,90,98,60,68,61,49,85,48,96,49,83,53,72,63,48,86,47,94,51,80,53,74,63,48,82,53,96,52,83,56,70,64,49,81,46,82,76,77,71,70,71,70,69,72,96,54,84,56,65,62,44,77,46,68,70,66,65,56,68,68,72,81,80,88,59,48,54,57,62,67,70,80,89,90,71,74,66,62,62,64,76,71,79,85,86,85,78,89,97,84,82,86,70,55,54,52,54,53,83,82,86,80,77,86,100,95,88,83,68,58,58,56,57,57,60,55,55,50,50,46,46,42,38,38,33,30,25,23,18,14,10,4],
  aperture: [68,44,33,32,28,24,35,33,27,28,34,26,33,89,64,47,41,36,35,38,42,36,34,42,36,29,77,49,32,44,39,39,43,50,42,36,46,39,40,48,41,44,40,38,40,50,69,48,45,46,36,34,46,43,36,44,43,32,34,47,38,34,45,36,41,100,89,68,55,49,46,47,59,50,53,53,48,51,59,54,53,49,53,52,44,73,51,34,31,28,32,33,35,33,27,38,30,29,38,34,32,37,35,32,65,70,37,35,52,43,38,51,44,45,47,45,46,47,54,46,39,47,42,41,62,53,36,32,30,27,29,43,32,28,35,27,24,50,48,35,27,18,10,3],
  shutter: [60,39,30,24,24,25,23,30,23,25,25,24,22,24,61,55,39,34,34,28,30,33,34,32,29,33,32,32,46,62,35,24,35,33,34,29,37,34,35,38,39,34,35,40,29,30,30,34,32,30,60,50,35,30,36,33,34,36,39,32,30,44,34,28,30,37,32,33,37,30,29,35,100,66,51,48,43,39,37,50,37,41,40,45,38,38,48,45,40,34,45,37,43,27,22,27,20,31,26,25,27,31,26,27,33,29,27,23,32,25,27,30,31,26,27,66,49,31,34,41,36,29,37,32,32,32,42,35,35,52,53,33,29,34,29,31,40,52,34,26,22,19,13,4],
  iso: [60,35,24,22,23,21,26,24,25,26,20,18,25,72,47,32,33,28,26,32,35,33,30,36,33,26,32,29,29,38,34,24,53,62,35,30,40,30,27,35,31,37,39,34,29,34,35,34,31,37,30,36,100,79,53,50,45,37,45,51,42,48,52,38,37,53,51,42,46,47,36,34,34,19,17,15,14,15,13,15,20,19,19,15,15,21,16,14,13,15,25,89,90,52,42,50,41,36,53,47,46,53,47,38,46,52,43,40,53,39,37,68,49,30,39,42,35,32,38,39,41,45,32,31,45,36,33,36,35,36,34,40,28,24,21,23,24,50,42,29,25,20,12,4],
};
const player = document.querySelector("#player");
const timeline = document.querySelector(".wave-track input");
const surface = document.querySelector(".wave-track canvas");
const pen = surface.getContext("2d");
const elapsed = document.querySelector(".elapsed");
const listen = document.querySelector(".listen");
const chapters = document.querySelector(".chapters");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const styles = getComputedStyle(document.documentElement);
const ink = styles.getPropertyValue("--ink").trim();
const accent = styles.getPropertyValue("--accent").trim();
let selected;
let animation;
let hoverPosition = null;

function stamp(seconds) {
  return "00:" + String(Math.floor(seconds)).padStart(2, "0");
}

function draw() {
  const samples = waveforms[selected];
  const seconds = player.currentTime;
  const ratio = seconds / films[selected].duration;
  const width = surface.width / samples.length;
  pen.clearRect(0,0,surface.width,surface.height);
  samples.forEach((value,i) => {
    const point = i / samples.length;
    pen.fillStyle = point < ratio ? accent : point < hoverPosition ? ink : "#ffffff47";
    pen.fillRect(i*width,(surface.height-value)/2,width*.62,value);
  });
  elapsed.textContent = stamp((hoverPosition ?? ratio) * films[selected].duration);
  timeline.value = seconds;
  timeline.setAttribute("aria-valuetext", stamp(seconds));
}

function sync() {
  draw();
  const active = (films[selected].chapters ?? []).filter(([start]) => start <= player.currentTime).length - 1;
  Array.from(chapters.children).forEach((button,i) => {
    if (i === active) button.setAttribute("aria-current","true");
    else button.removeAttribute("aria-current");
  });
}

function play() {
  player.play().catch(error => {
    if (error.name !== "AbortError") player.focus();
  });
}

function loadFilm() {
  const hash = location.hash.slice(1);
  const key = Object.hasOwn(films,hash) ? hash : "supra";
  if (selected === key) return;
  const film = films[key];
  const resume = !player.paused;
  const isCar = Boolean(film.chapters);
  const category = isCar ? "cars" : "cameras";
  const file = "./assets/videos/" + (isCar ? key : "photography-" + key);
  const url = file + (key === "supra" ? "-final.mp4" : ".mp4");
  const poster = file + "-poster.jpg";
  selected = key;
  one(".cinema").dataset.show = key;
  hoverPosition = null;
  player.pause();
  if (player.getAttribute("src") !== url) {
    player.poster = poster;
    player.src = url;
    player.load();
  }
  player.setAttribute("aria-label",film.name + "，" + film.title);
  document.title = film.name + "｜短片 · 苗志国 Daydreamer";
  document.querySelector("#film-source").href = url;
  document.querySelector("#film-title").textContent = film.title;
  document.querySelector("#production").textContent = film.name + (isCar ? "　/　2026.12" : "　/　2026.10");
  document.querySelector("#film-description").textContent = film.description;
  document.querySelector(".notes").close();
  const source = document.getElementById((isCar ? key : "cameras") + "-credits");
  document.querySelector("#credits").replaceChildren(source.content.cloneNode(true));
  document.querySelectorAll("[data-collection]").forEach(list => { list.hidden = list.dataset.collection !== category; });
  document.querySelectorAll("[data-category],[data-film]").forEach(link => {
    const active = link.dataset.category === category || link.dataset.film === key;
    if (active) link.setAttribute("aria-current","true");
    else link.removeAttribute("aria-current");
  });

  timeline.max = film.duration;
  chapters.replaceChildren();
  for (const [start,label] of film.chapters ?? []) {
    const button = document.createElement("button");
    const time = document.createElement("time");
    time.textContent = stamp(start);
    button.append(time, label);
    button.addEventListener("click", () => {
      player.currentTime = start;
      play();
    });
    chapters.append(button);
  }
  document.querySelector(".audio-guide").hidden = false;
  sync();
  if (!reduce.matches) {
    animation?.cancel();
    animation = document.querySelector(".film-intro").animate(
      [{opacity:.25,transform:"translateY(10px)"},{opacity:1,transform:"translateY(0)"}],
      {duration:510,easing:"cubic-bezier(.2,.8,.3,1)"});
  }
  if (resume) play();
}

function reflectPlayback() {
  listen.classList.toggle("playing", !player.paused);
  listen.setAttribute("aria-label", player.paused ? "播放短片" : "暂停短片");
}

listen.addEventListener("click", () => player.paused ? play() : player.pause());
timeline.addEventListener("input", () => {
  player.currentTime = Number(timeline.value);
  draw();
});
timeline.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse") return;
  hoverPosition = Math.min(1,Math.max(0,event.offsetX / timeline.clientWidth));
  draw();
});
timeline.addEventListener("pointerleave", () => { hoverPosition = null; draw(); });
player.addEventListener("play", reflectPlayback);
player.addEventListener("pause", reflectPlayback);
player.addEventListener("timeupdate", sync);
player.addEventListener("seeked", sync);
window.addEventListener("hashchange", loadFilm);
loadFilm();
one('[data-credits]').onclick=()=>one('.notes').showModal();
addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || one('.notes').open || event.target.matches('video,input,button,a')) return;
  if (event.code==='Space') {
    event.preventDefault();
    listen.click();
  }
  if (event.key==='ArrowRight' || event.key==='ArrowLeft') {
    event.preventDefault();
    player.currentTime=Math.min(films[selected].duration,Math.max(0,player.currentTime+(event.key==='ArrowRight'?5:-5)));
  }
});
