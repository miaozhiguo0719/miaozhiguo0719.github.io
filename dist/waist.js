const scene = one('.viewfinder img');
const frames = ['08-old-building','02-squirrel','01-in-transit','11-tree-light'];
const looks = {
  classic:['400','Classic','sepia(.12) saturate(.92) contrast(1.06)'],
  fade:['200','Soft','sepia(.23) saturate(.65) contrast(.82)'],
  mono:['100','Mono','grayscale(1) contrast(1.15)']
};
let frame=0, look='classic', photoUrl;
const angle = one('#angle'), ev = one('#ev');
const shutter = one('#shutter');
function exposure(){
  return (ev.value>0 ? '+' : '') + ev.value + ' EV';
}
function adjust(){
  one('.fold').style.setProperty('--open',angle.value+'deg');
  one('.lid i').textContent=one('[for=angle]').textContent=angle.value+'°';
  one('.camera-ui span').textContent=one('[for=ev]').textContent=exposure();
  one('.camera-ui b').textContent=looks[look][0];
  scene.style.filter=looks[look][2]+' brightness('+Math.pow(2, Number(ev.value))+')';
  all('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.look===look)));
}
angle.oninput=ev.oninput=adjust;
all('[data-look]').forEach(b=>b.onclick=()=>{look=b.dataset.look;adjust()});
one('#scene').onclick=()=>{
  frame=(frame+1)%frames.length;
  scene.src='./assets/photos/'+frames[frame]+'.webp';
  if(!reduced.matches)scene.animate([{opacity:0},{opacity:1}],{duration:450});
};
shutter.onclick=async ()=>{
  shutter.disabled=true;
  try{
    await scene.decode();
    const canvas=document.createElement('canvas');
    canvas.width=1440;
    canvas.height=1080;
    const ctx=canvas.getContext('2d');
    const w=Math.min(scene.naturalHeight*4/3, scene.naturalWidth),h=w*.75;
    ctx.filter=scene.style.filter;
    ctx.drawImage(scene,(scene.naturalWidth-w)/2,(scene.naturalHeight-h)/2,w,h,0,0,1440,1080);
    // Implement the same color operations in browsers without Canvas filters.
    if (!('filter' in CanvasRenderingContext2D.prototype)){
      const pixels=ctx.getImageData(0,0,1440,1080),data=pixels.data;
      const [sep,sat,con]={classic:[.12,.92,1.06],fade:[.23,.65,.82],mono:[0,0,1.15]}[look];
      const brightness=2**Number(ev.value);
      for(let i=0;i<data.length;i+=4){
        const r=data[i],g=data[i+1],b=data[i+2];
        const a=r+sep*(-.607*r+.769*g+.189*b);
        const c=g+sep*(.349*r-.314*g+.168*b);
        const d=b+sep*(.272*r+.534*g-.869*b);
        const offset=(.2126*a+.7152*c+.0722*d)*(1-sat);
        data[i]=((sat*a+offset-127.5)*con+127.5)*brightness;
        data[i+1]=((sat*c+offset-127.5)*con+127.5)*brightness;
        data[i+2]=((sat*d+offset-127.5)*con+127.5)*brightness;
      }
      ctx.putImageData(pixels,0,0);
    }
    const label='WAIST     '+looks[look][1]+' '+looks[look][0]+'     '+exposure();
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));
    if(photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl=URL.createObjectURL(blob);
    one('#print img').src=one('#print a').href=photoUrl;
    one('#print figcaption').textContent=label;
    if (!reduced.matches) one('.viewfinder').animate([{opacity:.1},{opacity:1}],{duration:380});
    one('#print').showModal();
  }catch{
    shutter.textContent='重试拍摄';
  }finally{shutter.disabled=false}
};
adjust();
