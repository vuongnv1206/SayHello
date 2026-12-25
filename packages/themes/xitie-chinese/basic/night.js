// Coordinates in scene units. The camera travels from the entrance to the portrait.
const clamp = x => Math.min(1, Math.max(0, x));
const smooth = x => { const u = clamp(x); return u*u*(3-2*u); };
const mix = (a,b,t) => a+(b-a)*t;

function stage(T, host, fov, lost) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!gl) return null;
  const renderer = new T.WebGLRenderer({canvas,context:gl,alpha:true});
  const camera = new T.PerspectiveCamera(fov,1,.1,260);
  const scene = new T.Scene();
  const box = new T.BoxGeometry(), ball = new T.SphereGeometry(1,20,12);
  const materials = new Map();
  function mesh(parent, shape, color, x,y,z,w,h,d) {
    if (!materials.has(color)) materials.set(color,new T.MeshBasicMaterial({color}));
    const m = new T.Mesh(shape,materials.get(color));
    m.scale.set(w,h,d);
    m.position.set(x,y,z);
    parent.add(m);
    return m;
  }
  function block(...args) {
    const [parent,...rest] = args;
    return mesh(parent,box,...rest);
  }
  function lantern(parent,x,y,z,size) {
    const g = new T.Group();
    g.position.set(x,y,z);
    g.scale.setScalar(size);
    parent.add(g);
    mesh(g,ball,0xe64118,0,0,0,.49,.55,.49);
    for (const side of [-1,1]) block(g,0xffcc67,0,side*.52,0,.39,.1,.39);
    block(g,0xffab38,0,-.78,0,.05,.42,.05);
    return g;
  }
  let frame,stopped=false,quality=1,drops=0;
  let previous=null,elapsed=0,samples=0,clock=0;
  function resetTiming(){
    previous=null;
    elapsed=samples=0;
  }
  const fit = () => {
    const w=host.clientWidth,h=host.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(quality*Math.min(devicePixelRatio,1.5,1200/Math.max(w,h)));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
  };
  let tick;
  const wake=()=>{
    if(!stopped && !frame)frame=requestAnimationFrame(tick);
  };
  const resize=new ResizeObserver(()=>{fit();wake()});
  function dispose(){
    if(stopped)return;
    stopped=true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    document.removeEventListener('visibilitychange',resetTiming);
    canvas.removeEventListener('webglcontextlost',lost);
    canvas.remove();
    const shapes=new Set([box,ball]),paints=new Set(materials.values()),maps=new Set();
    scene.traverse(obj=>{
      if(obj.geometry)shapes.add(obj.geometry);
      if(obj.material)paints.add(obj.material);
    });
    paints.forEach(m=>{if(m.map)maps.add(m.map);m.dispose()});
    maps.forEach(m=>m.dispose());
    shapes.forEach(g=>g.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
  }
  function run(className,paint){
    canvas.className=className;
    canvas.setAttribute('aria-hidden','true');
    canvas.addEventListener('webglcontextlost',lost);
    document.addEventListener('visibilitychange',resetTiming);
    fit();
    resize.observe(host);
    tick=now=>{
      frame=0;
      if(stopped)return;
      try {
        // Do not skip the entire courtyard after a long GPU stall or a tab switch.
        if(previous!==null){
          const delta=Math.max(0,now-previous);
          clock+=Math.min(delta,50);
          elapsed+=delta;
          samples++;
          if(samples>=4 && elapsed/samples>700){dispose();lost();return}
          if(samples===24){
            if(elapsed/samples>26 && drops<2){
              quality*=.72;
              drops++;
              fit();
            }
            elapsed=samples=0;
          }
        }
        previous=now;
        const animate=paint(clock);
        if(stopped)return;
        renderer.render(scene,camera);
        if(animate!==false)wake();
        else resetTiming();
      }catch{dispose();lost()}
    };
    host.prepend(canvas);
    tick(performance.now());
  }
  return {scene,camera,block,lantern,mesh,ball,run,dispose,wake};
}

export function buildCourtyard(T,host,lost,finish) {
  const s=stage(T,host,36,lost);
  if(!s)return null;
  const {scene,camera,block,lantern,mesh,ball}=s;
  scene.background=new T.Color(0x180914);
  scene.fog=new T.FogExp2(0x370d12,.024);
  block(scene,0x481316,0,-.1,-12,90,.2,100);
  block(scene,0x410f13,0,.015,-20,3.8,.025,65);
  const doors=[],rings=[];
  const sun=new T.DirectionalLight(0xffe7c3,2.1);
  sun.position.set(-3,7,6);
  scene.add(sun,new T.HemisphereLight(0xffdfc3,0xff9c68,1.15));
  const light=new T.PointLight(0xffad51,0,21);
  light.position.set(0,3,-4);
  scene.add(light);
  mesh(scene,ball,0xffdf9c,0,10,-49,5,5,.4);
  const gold=new T.MeshPhongMaterial({color:0xe8a44c,specular:0xffefd0,shininess:26});
  const wood=new T.MeshPhongMaterial({color:0xa6190f,shininess:10});
  block(scene,0x281114,0,7.35,0,22,2.7,1.2);
  for(let j=-14;j<=14;j++){
    const tile=block(scene,0x41191a,j*.36,7.35,.92,.26,2.6,.38);
    tile.rotation.x=-.3;
    mesh(scene,ball,0xecaa4e,j*.36,6.27,1.47,.115,.115,.08);
  }
  block(scene,0x76120e,0,3,-46.6,24,8,.3);
  const flare=document.createElement('canvas');
  flare.width=flare.height=128;
  const brush=flare.getContext('2d'),gradient=brush.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#fff4ba');gradient.addColorStop(.28,'#ffb53c88');gradient.addColorStop(1,'#ff780000');
  brush.fillStyle=gradient;brush.fillRect(0,0,128,128);
  const glowMap=new T.CanvasTexture(flare);
  function glow(parent,size){
    const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    glow.scale.setScalar(size);glow.position.z=.55;parent.add(glow);
    return glow;
  }
  const flash=glow(scene,9);flash.position.set(0,3,-1);
  for(let row=0;row<8;row++){
    const z=-5-row*5;
    for(let j=-2;j<=2;j++){
      const l=lantern(scene,j*1.2,4.85+Math.abs(j)*.22,z,.65);
      glow(l,2.2);
    }
  }
  for(const side of [-1,1]){
    block(scene,0x6d1716,side*9,3,0,14,6,.8);
    const pivot=new T.Group();
    pivot.position.x=side*1.95;
    scene.add(pivot);
    doors.push(pivot);
    block(pivot,0x9f2118,-side*.975,2.7,0,1.95,5.4,.16);
    for(const x of [.07,1.88])block(pivot,0xecaa4e,-side*x,2.7,.09,.045,5.39,.04);
    for(const y of [.14,5.25])block(pivot,0xe1a24c,-side*.975,y,.09,1.88,.05,.03);
    for(let j=0;j<9;j++)for(let i=0;i<4;i++)
      mesh(pivot,ball,0xffbf57,-side*(.28+i*.45),.55+j*.54,.1,.055,.055,.05);
    const ring=mesh(pivot,new T.TorusGeometry(.19,.036,8,24),0xffc968,-side*1.56,2.45,.2,1,1,1);
    rings.push(ring);
    for(let i=0;i<9;i++){
      const z=-i*5;
      block(scene,0x851710,side*3.55,3,z,.45,6,.46);
      block(scene,0xe4a34c,side*3.55,5.45,z,.62,.19,.62);
      glow(lantern(scene,side*(i?2.85:1.58),4.57,z+.85,i?1:.78),2.3);
      if(i)glow(lantern(scene,side*2.3,.41,z,.48),2.5);
      block(scene,0x40101a,side*5,3,z,.25,6,5);
    }
    for(let j=0;j<7;j++){
      const eave=block(scene,j%2?0x471a19:0x29171a,side*3.2,6.1+j*.18,0,6.65-j*.24,.25,2.9-j*.33);
      eave.rotation.z=side*.09;
    }
    block(scene,0xf2b257,side*1.95,.05,-19,.06,.035,60);
  }
  block(scene,0xc48132,0,5.52,.2,10,.2,1.45);
  const plaque=document.createElement('canvas');
  plaque.width=plaque.height=256;
  const ink=plaque.getContext('2d');
  ink.fillStyle='#741514';ink.fillRect(0,0,256,256);
  ink.strokeStyle=ink.fillStyle='#ffe19c';ink.lineWidth=9;ink.strokeRect(8,8,240,240);
  ink.font='bold 194px serif';ink.textAlign='center';ink.textBaseline='middle';ink.fillText('囍',128,130);
  const map=new T.CanvasTexture(plaque);map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(1.16,1.16),new T.MeshBasicMaterial({map}));
  sign.position.set(0,5.85,1.6);scene.add(sign);
  for(const side of [-1,1]){
    for(const x of [2.15,5.4,8.65]){
      block(scene,0x731411,side*x,2.87,.57,.38,5.74,.55);
      for(const y of [.25,5.32])block(scene,0xd99942,side*x,y,.57,.49,.12,.64);
    }
    for(const x of [3.78,7.04]){
      const frame=block(scene,0x4d1014,side*x,2.68,.48,2.12,2.42,.18);
      for(let n=-5;n<=5;n++){
        block(frame,0xb05c25,n*.085,0,.55,.009,.92,.05);
        block(frame,0xb05c25,0,n*.085,.55,.92,.009,.05);
      }
      const emblem=sign.clone();
      emblem.position.set(side*x,2.68,.61);
      emblem.scale.setScalar(.6);
      scene.add(emblem);
      glow(lantern(scene,side*x,4.67,1,.76),2.3);
    }
    for(let j=0;j<9;j++){
      const reflection=glow(scene,1);
      reflection.position.set(side*2.3,.04,-j*5+1.1);
      reflection.scale.set(.65, .13,1);
      reflection.material.opacity=.42;
    }
  }
  for(const [i,door] of doors.entries()){
    const disk=new T.Mesh(new T.CircleGeometry(.68,48,i?Math.PI*1.5:Math.PI/2,Math.PI),new T.MeshBasicMaterial({map}));
    disk.position.set(i?-1.95:1.95,3.45,.21);
    door.add(disk);
    door.traverse(obj=>{
      if(obj.material?.color.getHex()===0xffbf57 || obj===rings[i])obj.material=gold;
      else if(obj.material?.color.getHex()===0x9f2118)obj.material=wood;
    });
  }
  const photo=document.querySelector('.cn-scroll img');
  let portrait,frame,viewport='';
  // Project the CSS image onto the wall six units beyond the camera's final position.
  function alignPortrait(){
    if(!photo?.complete || !photo.naturalWidth || !host.clientHeight)return;
    const b=photo.getBoundingClientRect(),gate=host.getBoundingClientRect();
    if(!b.width || !b.height)return;
    if(!portrait){
      const surface=document.createElement('canvas');
      const ratio=Math.min(1,1536/Math.max(photo.naturalWidth,photo.naturalHeight));
      surface.width=Math.max(1,Math.round(photo.naturalWidth*ratio));
      surface.height=Math.max(1,Math.round(photo.naturalHeight*ratio));
      surface.getContext('2d').drawImage(photo,0,0,surface.width,surface.height);
      const map=new T.CanvasTexture(surface);
      map.colorSpace=T.SRGBColorSpace;
      map.needsUpdate=true;
      portrait=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map}));
      scene.add(portrait);
      frame=block(scene,0xe9bc71,0,0,-46.05,1,1,.04);
    }
    const cover=getComputedStyle(photo).objectFit==='cover';
    const ratio=(cover?Math.max:Math.min)(b.width/photo.naturalWidth,b.height/photo.naturalHeight);
    const w=ratio*photo.naturalWidth,h=ratio*photo.naturalHeight;
    const map=portrait.material.map;
    map.repeat.set(Math.min(1,b.width/w),Math.min(1,b.height/h));
    map.offset.set((1-map.repeat.x)/2,(1-map.repeat.y)/2);
    const units=12*Math.tan(camera.fov*Math.PI/360)/gate.height;
    const x=(b.left-gate.left+(b.width-gate.width)/2)*units;
    const y=2.6-(b.top-gate.top+(b.height-gate.height)/2)*units;
    portrait.position.set(x,y,-46);
    portrait.scale.set(Math.min(w,b.width)*units,Math.min(h,b.height)*units,1);
    frame.position.set(x,y,-46.05);
    frame.scale.set((b.width+12)*units,(b.height+24)*units,.04);
  }
  let start=null,current=0,goal=0,last=0,from=0;
  s.run('cn-stage',now=>{
    const playing=start!==null,t=playing?(now-start)/1000:0;
    const size=camera.aspect+':'+host.clientHeight;
    if(size!==viewport || (!portrait && photo?.naturalWidth)){
      alignPortrait();
      viewport=size;
    }
    if(t>=4.5){finish();return}
    current=mix(current,goal,1-Math.exp(-(now-last)/70));last=now;
    const p=clamp(t/1.75),u=clamp((t-.3)/4.2);
    const open=playing?mix(from,1,p<.5?4*p**3:1-4*(1-p)**3):current;
    const travel=mix(u**3*(10-15*u+6*u*u),1-(1-u)**3.2,.85*u);
    flash.material.opacity=.78*Math.sin(open*Math.PI);
    light.intensity=32*Math.sin(open*Math.PI);
    scene.fog.density=.024*(1-travel);
    doors.forEach((d,i)=>{
      d.rotation.y=(i?-1:1)*open*(playing?1.86:1.62);
      rings[i].rotation.x=-.05-(playing ? .4*Math.sin(t*9)*Math.exp(-2*t) : open*.3);
    });
    const vertical=camera.aspect<1,k=2*Math.tan(Math.PI/10);
    const distance=(vertical?Math.max(4.95/camera.aspect,9.4):9)/k;
    const z=distance+1.6*(1-clamp(now/2400))**3-.9*(playing?from*(1-clamp(t)):current);
    camera.position.set(0,mix(vertical?3.7:3.55,2.6,smooth(travel/.42))-.35*Math.sin(travel*Math.PI),mix(z,-40,travel));
    camera.lookAt(0,mix(vertical?3.8:3.53,2.6,smooth(travel/.5)),camera.position.z-20);
    host.style.setProperty('--yard-alpha',String(1-smooth((travel-.88)/.12)));
    return playing || now<2400 || Math.abs(current-goal)>.001;
  });
  return {
    dispose:s.dispose,
    pull(v){goal=v;s.wake()},
    play(){viewport='';from=current;start=last;s.wake()},
  };
}

export function buildSky(T,host,lost){
  const s=stage(T,host,42,lost);
  if(!s)return null;
  const {scene,camera,lantern}=s;
  const lake=new T.Mesh(new T.PlaneGeometry(220,90),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{clock:{value:0}},
    vertexShader:`
      varying vec3 world;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader:`
      varying vec3 world;
      uniform float clock;
      void main(){
        float z=world.z;
        float wave=sin(z*9.+clock*1.6)+sin(z*21.-clock+world.x*2.);
        float center=exp(-abs(world.x+wave*.35)*.85);
        float glint=smoothstep(.95,1.8,wave)*center;
        vec3 base=mix(vec3(.065,.018,.06),vec3(.42,.1,.08),center*.7);
        gl_FragColor=vec4(base+vec3(.95,.64,.26)*glint,.94);
      }`,
  }));
  lake.rotation.x=-Math.PI/2;
  lake.position.z=-33;
  scene.add(lake);
  const lights=Array.from({length:32},(_,i)=>lantern(scene,0,0,0,i ? .32 : 1.05));
  s.run('cn-sky',now=>{
    const t=now/1000;
    lake.material.uniforms.clock.value=t;
    camera.position.set(0,2.1+.5*smooth(t/7),11);
    camera.rotation.x=.11*smooth((t-.5)/6.5);
    lights.forEach((l,i)=>{
      const a=Math.max(0,t-(i%9)*.49);
      const z=i?-4-i%11*2:2;
      const x=i?Math.sin(i*17)*camera.aspect*(11-z)*.36:0;
      l.position.set(x+Math.sin(a+i)*.12,i?-4+a*(.8+i%4*.22):2.1+13*(1-Math.exp(-.28*t**1.9/13)),z);
    });
  });
  return s;
}
