// Measure the untransformed layout as AOS does. Observing a moving card directly
// shifts its own threshold, particularly on the way back through a timeline.
export function scrollEntry(c,selector,{offset=60,once=false}={}){
  const items=[...document.querySelectorAll(selector)];
  let frame=0,resize;
  function update(){
    frame=0;
    const top=window.scrollY,bottom=top+window.innerHeight;
    for(const node of items){
      if(once&&node.classList.contains('entry-in'))continue;
      let y=0;
      for(let el=node;el;el=el.offsetParent)y+=el.offsetTop;
      const inside=y+offset<bottom&&(once||y+node.offsetHeight>top+offset);
      node.classList.toggle('entry-in',inside);
    }
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  function sync(){
    resize?.disconnect();
    window.removeEventListener('scroll',schedule);
    window.removeEventListener('resize',schedule);
    cancelAnimationFrame(frame);frame=0;
    const enabled=!c.reduced&&!c.effectsOff;
    for(const el of items){
      el.classList.remove('entry-live','entry-in');
      el.classList.toggle('entry-start',enabled);
    }
    if(!enabled)return;
    document.body.getBoundingClientRect();
    items.forEach(el=>el.classList.add('entry-live'));
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    if(window.ResizeObserver){
      resize=new ResizeObserver(schedule);
      resize.observe(document.body);
    }
    schedule();
  }
  c.on('motion',sync);c.on('effects',sync);sync();
}

// Mount once per invitation. CSS defines how each theme enters.
export function revealSectionsOnce(_el,c){
  scrollEntry(c,'.sh-scene:not(#doi-uyen-uong)',{once:true,offset:0});
}
