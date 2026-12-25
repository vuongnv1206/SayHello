// Positions use CSS pixels, y points up and z points towards the guest.
const columns=34, rows=44, stride=columns+1;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};

function fabric(geometry,rect,wall){
  const {width:w,height:h}=rect;
  const xyz=geometry.attributes.position.array;
  const previous=new Float32Array(xyz.length);
  const links=[];
  const dx=w/columns*1.045,dy=h/rows;
  const connect=(a,b,length,weight)=>links.push(a,b,length,weight);
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const k=(j*stride+i)*3,u=i/columns,v=j/rows;
    xyz[k]=rect.left-wall.width/2+w*(.5+(u-.5)*(.97+.03*v));
    xyz[k+1]=wall.height/2-rect.top-h*v-Math.abs(Math.sin(u*4*Math.PI))*h*.009;
    xyz[k+2]=w*(.045+(.016+.034*v)*Math.sin(28*u+.6)*Math.cos(6*u+.4));
    if(i)connect(k,k-3,dx,1);
    if(j)connect(k,k-stride*3,dy,1);
    if(i&&j){
      const diagonal=Math.hypot(dx,dy);
      connect(k,k-3*stride-3,diagonal,.35);
      connect(k-3,k-3*stride,diagonal,.35);
    }
    if(i>1)connect(k,k-6,2*dx,.18);
    if(j>1)connect(k,k-stride*6,2*dy,.12);
  }
  previous.set(xyz);
  const pinned=stride*3;
  let grab=-1,base,anchor;
  function step(time){
    const wind=Math.max(0,Math.sin(time*1.25-1.2))**6;
    for(let k=pinned;k<xyz.length;k+=3){
      if(k===grab)continue;
      for(let axis=k;axis<k+3;axis++){
        const now=xyz[axis];
        xyz[axis]+=(now-previous[axis])*.982;
        previous[axis]=now;
      }
      xyz[k+1]-=wall.height*.00043;
      if(grab<0&&wind>0){
        const corner=Math.max(0,k/xyz.length-.79)*Math.max(0,(k/3%stride)/columns-.75);
        xyz[k+2]+=wind*corner*w*.036;
      }
    }
    // Relax stretch, diagonal shear and two-edge bend constraints separately.
    for(let pass=0;pass<7;pass++){
      for(let n=0;n<links.length;n+=4){
        const a=links[n],b=links[n+1],rest=links[n+2],stiff=links[n+3];
        const ax=xyz[b]-xyz[a],ay=xyz[b+1]-xyz[a+1],az=xyz[b+2]-xyz[a+2];
        const length=Math.sqrt(ax*ax+ay*ay+az*az);
        const freeA=a>=pinned&&a!==grab,freeB=b>=pinned&&b!==grab;
        if(!length||(!freeA&&!freeB))continue;
        const strain=1-rest/length;
        const shift=stiff*strain*(freeA && freeB ? .5 : 1)*(stiff<.3 && strain<0 ? .25 : 1);
        if(freeA){xyz[a]+=ax*shift;xyz[a+1]+=ay*shift;xyz[a+2]+=az*shift;}
        if(freeB){xyz[b]-=ax*shift;xyz[b+1]-=ay*shift;xyz[b+2]-=az*shift;}
      }
      for(let z=pinned+2;z<xyz.length;z+=3)xyz[z]=Math.max(w*.018,xyz[z]);
    }
  }
  for(let i=0;i<36;i++)step(0);
  previous.set(xyz);
  const rest=xyz.slice();
  let start;
  return {
    step,
    hold(x,y){
      let nearest=Infinity;
      for(let k=pinned;k<xyz.length;k+=3){
        const distance=(xyz[k]-x+wall.width/2)**2+(xyz[k+1]+y-wall.height/2)**2;
        if(distance<nearest){nearest=distance;grab=k;}
      }
      anchor=[x,y];
      base=xyz.slice(grab,grab+3);
    },
    move(x,y){
      if(grab<0)return;
      const dx=x-anchor[0],dy=y-anchor[1];
      xyz[grab]=base[0]+.9*dx;
      xyz[grab+1]=base[1]-.9*dy;
      xyz[grab+2]=base[2]+Math.min(w*.3,Math.hypot(dx,dy)*1.15);
      previous.set(xyz.subarray(grab,grab+3),grab);
    },
    release(){grab=-1;},
    drop(t){
      start??=xyz.slice();
      const back=smooth(t/.22);
      const floor=-wall.height*.4+h*.2;
      for(let k=0;k<xyz.length;k+=3){
        const u=(k/3%stride)/columns,v=Math.floor(k/3/stride)/rows;
        const fall=Math.max(0,(t-.13+.1*u-.05*v)/.9);
        const f=clamp(fall);
        const y=start[k+1]+back*(rest[k+1]-start[k+1])-h*2.6*fall*fall*(.6+.4*f);
        const pile=Math.max(0,floor-y);
        xyz[k]=start[k]+back*(rest[k]-start[k])+(u-.5)*w*.07*f;
        xyz[k+1]=y+.72*pile;
        xyz[k+2]=start[k+2]+back*(rest[k+2]-start[k+2])+.3*pile+h*(.035*(1-v)*Math.sin(Math.PI*clamp(t/.75))+.02*f*Math.sin(9*u+2*v));
      }
    }
  };
}

function linen(T){
  const swatch=document.createElement('canvas');
  swatch.width=swatch.height=512;
  const g=swatch.getContext('2d');
  g.fillStyle='#f1eee7';g.fillRect(0,0,512,512);
  for(let i=0;i<26000;i++){
    g.fillStyle=i%2?'#735b4113':'#ffffff1a';
    const len=1+Math.random()*5;
    g.fillRect(Math.random()*512,Math.random()*512,i%4<2?len:1,i%4<2?1:len);
  }
  const texture=new T.CanvasTexture(swatch);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(1.5,2);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function mountCloth(T,host,cover,onLost){
  const view=document.createElement('canvas');
  const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(28,1,1,10000);
  const texture=linen(T);
  const cloth=new T.Mesh(new T.PlaneGeometry(1,1,columns,rows),
    new T.MeshStandardMaterial({map:texture,side:T.DoubleSide,roughness:1,transparent:true}));
  cloth.castShadow=true;
  cloth.receiveShadow=true;
  cloth.frustumCulled=false;
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShadowMaterial({opacity:.3}));
  shadow.receiveShadow=true;
  const lamp=new T.DirectionalLight(0xfff8ee,1.95);
  const fill=new T.HemisphereLight(0xffffff,0xb0aca4,.95);
  lamp.castShadow=true;
  lamp.shadow.mapSize.set(1024,1024);
  lamp.shadow.bias=-.0006;
  lamp.shadow.normalBias=2;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.add(cloth,shadow,lamp,lamp.target,fill);
  view.className='ex-webgl';
  view.setAttribute('aria-hidden','true');
  const events=new AbortController();
  let mesh,frame,closed=false,played,last=performance.now(),elapsed=0;
  function resize(){
    const wall=host.getBoundingClientRect(),box=cover.getBoundingClientRect();
    if(!wall.height||!box.width||played!==undefined)return;
    const {width:w,height:h}=wall;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setSize(w,h,false);
    camera.position.z=h/(2*Math.tan(14*Math.PI/180));
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const center=box.left+box.width/2-w/2;
    lamp.position.set(center-box.width*1.1,h*.5,h*1.3);
    lamp.target.position.set(center,0,0);
    const radius=Math.max(w,h);
    Object.assign(lamp.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:1,far:radius*4});
    lamp.shadow.camera.updateProjectionMatrix();
    shadow.scale.set(w,h,1);
    mesh=fabric(cloth.geometry,box,wall);
  }
  function dispose(){
    if(closed)return;
    closed=true;
    cancelAnimationFrame(frame);
    events.abort();
    view.remove();
    for(const object of [cloth,shadow]){object.geometry.dispose();object.material.dispose();}
    lamp.shadow.dispose();
    texture.dispose();
    renderer.dispose();
  }
  function fail(){dispose();onLost();}
  function tick(now){
    if(closed)return;
    try{
      if(!host.isConnected||host.closest('[hidden]'))return dispose();
      if(played!==undefined){
        const t=(now-played)/1000;
        if(t>=1.32)return dispose();
        mesh.drop(t);
        lamp.intensity=1.95+.55*smooth((t-.34)/.76);
        fill.intensity=.95+.55*smooth((t-.34)/.76);
        cloth.material.opacity=1-smooth((t-.86)/.44);
        shadow.material.opacity=.3*(1-smooth((t-.5)/.45));
      }else{
        elapsed=Math.min(elapsed+now-last,4000/90);
        while(elapsed>=1000/90){mesh.step(now/1000);elapsed-=1000/90;}
      }
      last=now;
      cloth.geometry.attributes.position.needsUpdate=true;
      cloth.geometry.computeVertexNormals();
      renderer.render(scene,camera);
      frame=requestAnimationFrame(tick);
    }catch{fail();}
  }
  try{
    resize();
    const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal});
    listen(host,'pointerdown',e=>{if(e.isPrimary&&e.button===0)mesh.hold(e.clientX,e.clientY);});
    listen(host,'pointermove',e=>{if(e.isPrimary)mesh.move(e.clientX,e.clientY);});
    for(const type of ['pointerup','lostpointercapture','pointercancel'])listen(host,type,()=>mesh.release());
    listen(view,'webglcontextlost',fail);
    listen(window,'pagehide',e=>{if(!e.persisted)dispose();});
    host.prepend(view);
    tick(performance.now());
    if(closed)return null;
    return {resize,dispose,play(){played=performance.now();}};
  }catch(error){dispose();throw error;}
}
