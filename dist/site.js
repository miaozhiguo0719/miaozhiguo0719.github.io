const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

all('dialog').forEach(dialog => {
  one('[data-close]', dialog)?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => one('video',dialog)?.pause());
});
addEventListener('pagehide', () => all('video').forEach(media => media.pause()));

function gesture(node, step) {
  let start;
  node.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  node.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(start.clientY - end.clientY)*1.35) {
      step(Math.sign(dx));
      if (event.cancelable) event.preventDefault();
    }
    start = null;
  }, {passive:false});
  node.addEventListener('touchcancel', () => start = null);
}
all('.stage,.diptych>a,.model,.portrait').forEach(node => {
  function update(x,y){
    node.style.setProperty('--mx', x.toFixed(3));
    node.style.setProperty('--my', y.toFixed(3));
  }
  node.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const box = node.getBoundingClientRect();
    update(2*(event.clientX-box.left)/box.width-1, 2*(event.clientY-box.top)/box.height-1);
  });
  node.addEventListener('pointerleave', () => update(0,0));
});
