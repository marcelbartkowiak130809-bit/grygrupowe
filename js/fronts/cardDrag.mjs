export function bindCardDrag(root,{signal,layer,startDrag,getDrop,playDrop}) {
  let drag, frame, pending, suppressClick = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const listen = (type,handler,options={})=>root.addEventListener(type,handler,{...options,signal});

  function cancel(keepGhost=false) {
    if (!drag) return;
    const {source,id,ghost,highlight} = drag;
    drag = undefined;
    cancelAnimationFrame(frame);
    frame = undefined;
    if (!keepGhost) ghost?.remove();
    highlight?.classList.remove('tf-drop-hover');
    root.querySelectorAll('.tf-drop-zone').forEach(node=>node.classList.remove('tf-drop-zone'));
    source.classList.remove('tf-drag-source');
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
  }

  function moveGhost() {
    const highlight = getDrop(drag.plan,document.elementFromPoint(drag.x,drag.y))?.element;
    drag.ghost.style.transform = `translate3d(${drag.x-drag.offsetX}px,${drag.y-drag.offsetY}px,0)`;
    if (highlight===drag.highlight) return;
    drag.highlight?.classList.remove('tf-drop-hover');
    highlight?.classList.add('tf-drop-hover');
    drag.highlight = highlight;
  }

  function scrollAtEdge() {
    frame = undefined;
    if (!drag?.ghost) return;
    const edge = 62;
    const delta = drag.y < edge ? drag.y-edge : Math.max(0,drag.y-innerHeight+edge);
    const scroll = window.scrollY;
    if (delta) window.scrollBy(0,Math.round(delta*.24));
    moveGhost();
    if (scroll!==window.scrollY) frame = requestAnimationFrame(scrollAtEdge);
  }

  listen('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0 || drag || pending) return;
    const source = event.target.closest('[data-do="hand"],[data-do="clue-card"]');
    const plan = source && startDrag(source);
    if (!plan) return;
    const bounds = source.getBoundingClientRect();
    drag = {source,plan,id:event.pointerId,x:event.clientX,y:event.clientY,
      offsetX:event.clientX-bounds.left,offsetY:event.clientY-bounds.top,bounds};
    const hand = source.closest('.tf-hand');
    if (event.pointerType==='touch' && hand && hand.scrollWidth>hand.clientWidth) {
      drag.hand = hand;
      drag.scrollLeft = hand.scrollLeft;
    }
  });
  listen('pointermove',event=>{
    if (!drag || drag.id!==event.pointerId) return;
    const {source,bounds} = drag;
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
    if (!drag.ghost && drag.hand && (drag.scrolling || (Math.abs(dx)>12 && Math.abs(dx)>Math.abs(dy)*2))) {
      if (!drag.scrolling) {
        drag.scrolling = true;
        source.setPointerCapture(event.pointerId);
      }
      drag.hand.scrollLeft = drag.scrollLeft-dx;
      return;
    }
    if (!drag.ghost) {
      if (Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<8) return;
      source.setPointerCapture(event.pointerId);
      drag.ghost = source.cloneNode(true);
      drag.ghost.classList.add('tf-drag-ghost');
      drag.ghost.setAttribute('aria-hidden','true');
      drag.ghost.tabIndex = -1;
      drag.ghost.style.width = bounds.width+'px';
      drag.ghost.style.height = bounds.height+'px';
      drag.ghost.style.transform = `translate3d(${event.clientX-drag.offsetX}px,${event.clientY-drag.offsetY}px,0)`;
      layer.append(drag.ghost);
      source.classList.add('tf-drag-source');
      drag.plan.zones.forEach(node=>node.classList.add('tf-drop-zone'));
    }
    event.preventDefault();
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (frame===undefined) frame = requestAnimationFrame(scrollAtEdge);
  });
  listen('pointerup',event=>{
    if (!drag || drag.id!==event.pointerId) return;
    const {ghost,plan,source,scrolling} = drag;
    const drop = ghost && getDrop(plan,document.elementFromPoint(event.clientX,event.clientY));
    const origin = ghost && new DOMRect(event.clientX-drag.offsetX,event.clientY-drag.offsetY,drag.bounds.width,drag.bounds.height);
    if (ghost || scrolling) {
      suppressClick = true;
      setTimeout(()=>{ suppressClick = false; },0);
    }
    const returnToHand = ghost && !drop && !reduced.matches && source.isConnected;
    cancel(Boolean(drop || returnToHand));
    if (!drop && !returnToHand) return;
    pending = ghost;
    source.classList.add('tf-drag-source');
    const cleanup = ()=>{
      ghost.remove();
      source.classList.remove('tf-drag-source');
      if (pending===ghost) pending = undefined;
    };
    const start = `translate3d(${origin.left}px,${origin.top}px,0)`;
    ghost.style.transform = start;
    if (returnToHand) {
      const end = source.getBoundingClientRect();
      const animation = ghost.animate([
        {transform:start},
        {transform:`translate3d(${end.left}px,${end.top}px,0)`},
      ],{duration:225,easing:'cubic-bezier(.2,.72,.28,1)',fill:'forwards'});
      animation.finished.then(cleanup,cleanup);
    } else {
      Promise.resolve().then(()=>playDrop(plan,drop,origin)).then(cleanup,cleanup);
    }
  });
  listen('dragstart',event=>{ if (event.target.closest('[data-do="hand"],[data-do="clue-card"]')) event.preventDefault(); });
  listen('pointerleave',()=>{ if (drag && !drag.ghost && !drag.scrolling) cancel(); });
  listen('pointercancel',event=>{
    if (drag?.id===event.pointerId) cancel();
  });
  listen('lostpointercapture',event=>{
    if (drag?.id===event.pointerId && event.target===drag.source) cancel();
  });
  listen('click',event=>{
    if (event.detail && suppressClick) {
      suppressClick = false;
      event.stopImmediatePropagation();
      event.preventDefault();
    }
  },{capture:true});
  listen('keydown',event=>{ if (event.key==='Escape') cancel(); });
  signal.addEventListener('abort',()=>{ cancel(); pending?.remove(); },{once:true});
  return cancel;
}
