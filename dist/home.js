const stage = one('.stage');
const slides = all('.slide');
const screenDialog = one('#screen');
const movie = one('video',screenDialog);
let current = 0;
function select(next, direction = 1) {
  current = (next + slides.length) % slides.length;
  stage.style.setProperty('--dir',direction);
  all('.picks button').forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===current)));
  slides.forEach((slide,i) => {
    slide.inert = i !== current;
    slide.toggleAttribute('data-active',i === current);
  });
  drawMatrix();
}
function step(direction) {
  one('.initial')?.classList.remove('initial');
  select(current + direction,Math.sign(direction));
  history.replaceState(null,'',location.pathname + location.search + (current ? '#'+slides[current].dataset.slide : ''));
}
function restore() {
  const index = Math.max(0, slides.findIndex(slide => location.hash === '#'+slide.dataset.slide));
  slides[index].classList.add('initial');
  select(index);
}
restore();
all('.picks button').forEach((btn,i)=>btn.onclick=()=>{ if(i!==current) step(i-current) });
addEventListener('hashchange',restore);
one('.next').onclick=()=>step(1);
one('.prev').onclick=()=>step(-1);
gesture(stage,step);
addEventListener('keydown', event => {
  if(screenDialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if(event.key==='ArrowRight') step(1);
  if(event.key==='ArrowLeft') step(-1);
});
all('.supra a').forEach(link => link.onclick = event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || !screenDialog.showModal) return;
  event.preventDefault();
  screenDialog.showModal();
  movie.play().catch(()=>movie.focus());
});
const rays = one('.rays');
for(let i=0; i<38; i++){
  const line = document.createElement('i');
  line.style.cssText = '--y:'+ (i*37%100)+'%;--o:'+(i%4+1)*.15+';--b:'+(i%3)*.9+'px;--h:'+(i%7===0 ? 5 : 1)+'px;--wait:-'+(i%11)*.45+'s;--speed:'+(4+i%4)+'s';
  rays.append(line);
}
// Dragging moves the poster, but a click on it still opens the selected work.
let drag=null;
stage.addEventListener("dragstart",event=>{ if(event.target.closest(".art"))event.preventDefault() });
stage.addEventListener('pointerdown',event=>{
  const target=event.target.closest('.art');
  if (!target || event.pointerType!=='mouse' || event.button!==0) return;
  drag={start:event.clientX,moved:false};
  target.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointermove',event=>{
  if(!drag) return;
  const delta=event.clientX-drag.start;
  if(Math.abs(delta)>7) drag.moved=true;
  if(!drag.moved || reduced.matches)return;
  stage.classList.add('dragging');
  stage.style.setProperty('--pull',delta*.35+'px');
});
function release(event){
  if(!drag)return;
  stage.classList.remove('dragging');
  stage.style.removeProperty('--pull');
  const delta=event.clientX-drag.start;
  if(drag.moved && event.type==='pointerup'){
    const stop=click=>{click.preventDefault();click.stopImmediatePropagation()};
    stage.addEventListener('click',stop,{capture:true,once:true});
    setTimeout(()=>stage.removeEventListener('click',stop,true),100);
    if(Math.abs(delta)>55)step(-Math.sign(delta));
  }
  drag=null;
}
stage.addEventListener('pointerup',release);
stage.addEventListener('pointercancel',release);
