const board = one('#board');
const cells=[];
function frame(t=performance.now()) {
  return Array.from({length:11},(_,y)=>Array.from({length:11},(_,x)=>glyphOn(x,y,t)));
}
function render(){
  const snapshot=frame(reduced.matches ? 0 : performance.now());
  cells.forEach(({dot,x,y})=>dot.setAttribute('aria-pressed',String(snapshot[y][x])));
  all('[data-icon]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.icon===(custom?'free':glyph))));
  drawMatrix(reduced.matches ? 0 : performance.now());
}
function clearBoard(){
  custom=Array.from({length:11},()=>Array(11).fill(false));
  render();
}
for(let y=0;y<11;y++) for(let x=0;x<11;x++){
  const dot=document.createElement('button');
  dot.disabled=Math.hypot(x-5,y-5)>5.5;
  dot.setAttribute('aria-label','第'+(y+1)+'行第'+(x+1)+'列');
  dot.addEventListener('click',event=>{
    if(event.detail!==0) return;
    if(!custom)custom=frame();
    custom[y][x]=!custom[y][x];
    render();
  });
  cells.push({dot,x,y});
  board.append(dot);
}
let stroke=null;
function paint(event){
  const bounds=board.getBoundingClientRect();
  const x=Math.floor((event.clientX-bounds.left)*11/bounds.width);
  const y=Math.floor((event.clientY-bounds.top)*11/bounds.height);
  if(Math.hypot(x-5,y-5)>5.5) return;
  if(!custom) custom=frame();
  if(stroke.value===undefined) stroke.value=!custom[y][x];
  const dx=x-(stroke.x??x),dy=y-(stroke.y??y);
  const n=Math.max(1,Math.abs(dx),Math.abs(dy));
  for(let i=0;i<n;i++) custom[y-Math.round(i*dy/n)][x-Math.round(i*dx/n)]=stroke.value;
  stroke.x=x;stroke.y=y;
  render();
}
board.onpointerdown=event=>{
  if(!event.isPrimary || event.button!==0) return;
  stroke={};
  board.setPointerCapture(event.pointerId);
  paint(event);
};
board.onpointermove=event=>{if(stroke && event.isPrimary)paint(event)};
board.onlostpointercapture=()=>stroke=null;
one('#clear').onclick=clearBoard;
all('[data-icon]').forEach(button=>button.onclick=()=>{
  if(button.dataset.icon==='free')return clearBoard();
  glyph=button.dataset.icon;
  custom=null;
  render();
});
setInterval(()=>{
  if(!document.hidden && !custom && !reduced.matches && glyph!=='heart')render();
},90);
render();

// Lay out the printed sleeve separately so the exported design is resolution independent.
one('#pack').onclick=()=>{
  const pixels=frame(reduced.matches ? 0 : performance.now());
  const canvas=one('#sleeve'),c=canvas.getContext('2d');
  const white='#f3f0e7',black='#161719',red='#ed3827';
  c.fillStyle=white;c.fillRect(0,0,1050,1400);
  c.fillStyle=black;c.fillRect(0,0,855,1400);
  c.fillStyle=red;c.fillRect(855,0,195,350);
  c.fillStyle=white;c.font='500 129px Geist,sans-serif';c.fillText('Nothing',42,152);
  c.font='500 34px Geist,sans-serif';c.fillText('Phone (3)',47,225);
  c.fillStyle=red;
  c.beginPath();c.arc(427,755,382,0,Math.PI*2);c.fill();
  pixels.forEach((row,y)=>row.forEach((on,x)=>{
    if(Math.hypot(x-5,y-5)>5.5) return;
    c.fillStyle=on?white:'#161719';
    c.beginPath();c.arc(427+61*(x-5),755+61*(y-5),on?25:6,0,Math.PI*2);c.fill();
  }));
  c.fillStyle=white;c.fillRect(44,1245,764,2);
  c.font='500 32px Geist,sans-serif';c.fillText('Daydreamer',44,1330);
  c.font='25px monospace';c.fillText('CONCEPT     /     03',506,1327);
  c.save();c.translate(927,66);c.rotate(Math.PI/2);
  c.fillStyle=black;c.font='500 63px Geist,sans-serif';c.fillText('( 3 )',0,0);
  c.font='500 59px Geist,sans-serif';c.fillText('Glyph Matrix',350,0);
  pixels.flat().forEach((on,i)=>{if(on)c.fillRect(927+i*3,-61,2,103)});
  c.restore();
  one('#package a').href=canvas.toDataURL('image/png');
  one('#package').showModal();
};
