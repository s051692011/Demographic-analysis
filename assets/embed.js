// Same-site frame height synchronization; works with local file URLs too.
(() => { if (window.parent === window) return; let last=0, scheduled=false;const measure=()=>{scheduled=false;const h=Math.ceil(document.body.getBoundingClientRect().height + (parseFloat(getComputedStyle(document.body).marginTop)||0) + (parseFloat(getComputedStyle(document.body).marginBottom)||0));if(h!==last&&h>0){last=h;parent.postMessage({type:'population-view-height',height:h+4},'*');}};const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(measure);}};new ResizeObserver(schedule).observe(document.body);window.addEventListener('load',schedule);window.addEventListener('resize',schedule);schedule();})();

(()=>{let enabled=false;window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='comparison-enable')enabled=true;});window.addEventListener('wheel',e=>{if(!enabled)return;e.preventDefault();parent.postMessage({type:'comparison-wheel',delta:e.deltaY},'*');},{passive:false});})();
// Comparison-only reverse panning; ordinary clicks remain available.
(()=>{let enabled=false,gesture=null,suppress=false;
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.type!=='comparison-pan-state')return;enabled=!!e.data.enabled;document.documentElement.style.cursor=enabled?'grab':'';if(!enabled)gesture=null;});
window.addEventListener('pointerdown',e=>{suppress=false;if(!enabled||e.button!==0||e.target.closest('input,select,textarea,button,[contenteditable=true]'))return;gesture={id:e.pointerId,x:e.screenX,y:e.screenY,startX:e.screenX,startY:e.screenY,drag:false};},true);
window.addEventListener('pointermove',e=>{if(!gesture||gesture.id!==e.pointerId)return;if(!(e.buttons&1)){gesture=null;return;}if(!gesture.drag&&Math.hypot(e.screenX-gesture.startX,e.screenY-gesture.startY)<5)return;gesture.drag=true;e.preventDefault();e.stopImmediatePropagation();document.documentElement.style.cursor='grabbing';parent.postMessage({type:'comparison-pan',dx:e.screenX-gesture.x,dy:e.screenY-gesture.y},'*');gesture.x=e.screenX;gesture.y=e.screenY;},true);
window.addEventListener('pointerup',e=>{if(!gesture||gesture.id!==e.pointerId)return;suppress=gesture.drag;gesture=null;document.documentElement.style.cursor=enabled?'grab':'';if(suppress){e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('pointercancel',()=>{gesture=null;document.documentElement.style.cursor=enabled?'grab':'';},true);
window.addEventListener('click',e=>{if(suppress){suppress=false;e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('dragstart',e=>{if(gesture)e.preventDefault();},true);window.addEventListener('selectstart',e=>{if(gesture)e.preventDefault();},true);
})();
