const lightbox=one('#lightbox');
if (lightbox) {
  const enlarged=one('#lightbox-image');
  const gallery=one('.photos');
  let visible=[],index=0;
  function show(next){
    index=(next+visible.length)%visible.length;
    const photo=visible[index];
    enlarged.src=photo.href;
    enlarged.alt=one('img',photo).alt;
    one('p',lightbox).textContent=one('span',photo).textContent+'　'+(index+1)+' / '+visible.length;
    if(!reduced.matches) enlarged.animate([{opacity:.2,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
  }
  function selectGroup(){
    const target=all('.tabs a').find(a=>a.hash===location.hash) || one('.tabs a');
    all('.tabs a').forEach(a=>{
      if (a===target) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    visible=all('.shot').filter(photo=>{
      photo.hidden=target.hash!=='#grid' && target.hash!=='#'+photo.dataset.group;
      return !photo.hidden;
    });
    gallery.classList.toggle('series',visible.length===4);
    if(!reduced.matches) visible.forEach((photo,i)=>one('img',photo).animate([
      {clipPath:'inset(0 0 96% 0)',scale:1.06},{clipPath:'inset(0)',scale:1}
    ],{duration:630,delay:i*30,fill:'backwards',easing:'cubic-bezier(.22,.7,.24,1)'}));
    if(lightbox.open)lightbox.close();
  }
  all('.shot').forEach(photo=>photo.onclick=event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||!lightbox.showModal)return;
    event.preventDefault();
    show(visible.indexOf(photo));
    lightbox.showModal();
  });
  one('.prev').onclick=()=>show(index-1);
  one('.next').onclick=()=>show(index+1);
  lightbox.onkeydown=event=>{
    if (event.key==='ArrowLeft')show(index-1);
    if (event.key==='ArrowRight')show(index+1);
  };
  gesture(enlarged,n=>show(index+n));
  addEventListener('hashchange',selectGroup);
  selectGroup();
}
one('[data-copy-email]')?.addEventListener('click',async event=>{
  const btn=event.currentTarget, status=one('.copy-status');
  try {
    await navigator.clipboard.writeText(one('.email a').textContent);
    btn.textContent='已复制';
    status.textContent='邮箱已复制';
    setTimeout(()=>{btn.textContent='复制邮箱';status.textContent=''},2500);
  } catch {
    status.textContent='请长按或选中邮箱地址复制';
  }
});
