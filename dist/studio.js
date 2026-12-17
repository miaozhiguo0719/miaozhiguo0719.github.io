// Glyphs are rendered on the display itself, with a circular aperture.
const glyphs = {
  heart: ['00000000000','00110001100','01111011110','11111111111','11111111111','01111111110','00111111100','00011111000','00001110000','00000100000','00000000000'],
  wink: ['00000000000','00000000000','00000000000','00010001000','00010001000','00000000000','00100000100','00010001000','00001110000','00000000000','00000000000'],
  music: ['00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','00000000000','00000000000']
};
let glyph = 'heart';
let custom = null;
const displays = all('.matrix');
function glyphOn(x,y,t) {
  if (custom) return custom[y][x];
  if (glyph === 'music') return x%2 === 1 && Math.abs(5-y) < 2+1.9*Math.sin(t/225 + x);
  if (glyph === 'wink' && x===7 && y===3 && t%2300>2020) return false;
  return glyphs[glyph][y][x]==='1';
}
function drawMatrix(t=0) {
  displays.forEach(display => {
    const ctx=display.getContext('2d');
    ctx.clearRect(0,0,300,300);
    if (display.closest('[inert]')) return;
    const pulse= !custom && glyph==='heart' && !reduced.matches ? Math.pow(Math.max(0,Math.cos(t/215)),6) : 0;
    for (let y=0;y<11;y++) for(let x=0;x<11;x++) {
      if(Math.hypot(x-5,y-5)>5.5) continue;
      const on=glyphOn(x,y,t);
      ctx.fillStyle=on?'white':'#292a2c';
      ctx.shadowColor='#fff';
      ctx.shadowBlur=on?5+pulse*10:0;
      ctx.beginPath();
      ctx.arc(150+(x-5)*24,150+(y-5)*24,on?9+pulse*2:8,0,Math.PI*2);ctx.fill();
    }
  });
}
drawMatrix();
if (displays.length) setInterval(()=>{
  if(!document.hidden && !reduced.matches && !custom && !displays[0].closest('[inert]')) drawMatrix(performance.now());
},65);
one('[data-original]')?.addEventListener('click', () => one('.sources').showModal());
