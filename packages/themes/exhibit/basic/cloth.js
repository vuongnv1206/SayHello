// Positions use CSS pixels, y points up and z points towards the guest.
const columns=34, rows=44, stride=columns+1;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{const t=clamp(x);return t*t*(3-2*t);};

// Convert the source camera's three scene units to screen pixels.
const focal=1/(2*Math.tan(14*Math.PI/180));
function fabric(geometry,rect,wall,floorY){
  const unit=wall.height*focal/3;
  const {width:w,height:h}=rect;
  const xyz=geometry.attributes.position.array;
  const previous=new Float32Array(xyz.length);
  const links=[];
  const dx=w*1.09/columns*1.045,dy=h*1.05/rows;
  const connect=(a,b,length,weight)=>links.push(a,b,length,weight);
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const k=(j*stride+i)*3,u=i/columns,v=j/rows;
    const fold=(Math.sin(Math.PI*9*u+.6)+Math.sin(Math.PI*4.3*u))/2;
    xyz[k]=rect.left-wall.width/2+w*(.5+1.09*(u-.5)*(.97+.03*v));
    xyz[k+1]=wall.height/2-rect.top+h*(.014-1.05*v-(j?0:.01*Math.abs(Math.sin(4*Math.PI*u))));
    xyz[k+2]=unit*(.085+fold*(.02+.045*v));
    const below=k+stride*3;
    if(i<columns)connect(k,k+3,dx,1);
    if(j<rows)connect(k,below,dy,1);
    if(i<columns&&j<rows){
      const diagonal=Math.hypot(dx,dy);
      connect(k,below+3,diagonal,.35);
      connect(k+3,below,diagonal,.35);
    }
    if(i+1<columns)connect(k,k+6,2*dx,.18);
    if(j+1<rows)connect(k,k+stride*6,2*dy,.12);
  }
  previous.set(xyz);
  const pinned=stride*3;
  let grab=-1,base,anchor,dxFinger=0,dyFinger=0,lift=0;
  function step(){
    for(let k=pinned;k<xyz.length;k+=3){
      for(let axis=k;axis<k+3;axis++){
        const now=xyz[axis];
        xyz[axis]+=(now-previous[axis])*.982;
        previous[axis]=now;
      }
      xyz[k+1]-=5.2*unit/(90*90);
    }
    // Relax stretch, diagonal shear and two-edge bend constraints separately.
    for(let pass=0;pass<7;pass++){
      if(grab>=0){
        xyz[grab]=base[0]+.9*dxFinger;
        xyz[grab+1]=base[1]-.9*dyFinger;
        xyz[grab+2]=base[2]+unit*(.05+.2*clamp(lift*2.2));
      }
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
      if(pass===2||pass===5||pass===6){
        const left=rect.left-wall.width/2,top=wall.height/2-rect.top;
        for(let k=pinned;k<xyz.length;k+=3){
          const inside=xyz[k]>left&&xyz[k]<left+w&&xyz[k+1]<top&&xyz[k+1]>top-h;
          xyz[k+2]=Math.max(unit*(inside ? .04 : -.02),xyz[k+2]);
        }
      }
    }
  }
  for(let i=0;i<70;i++)step();
  previous.set(xyz);
  const rest=xyz.slice();
  let start,elapsed=0;
  return {
    advance(progress,dt){
      lift+=(progress-lift)*(1-Math.exp(-dt/.06));
      elapsed+=dt;
      let steps=0;
      while(elapsed>=1/90&&steps<4){
        step();
        elapsed-=1/90;
        steps++;
      }
      if(steps===4)elapsed=0;
    },
    gust(time){
      if(grab>=0)return;
      const force=unit*.00042*.06*Math.max(0,Math.sin(time*1.25-1.2))**6;
      if(!force)return;
      for(let j=0;j<10;j++)for(let i=0;i<10;i++){
        previous[((rows-j)*stride+columns-i)*3+2]-=force*(10-i)*(10-j);
      }
    },
    hold(x,y){
      let nearest=Infinity;
      for(let k=2*pinned;k<xyz.length;k+=3){
        const perspective=1/(1-xyz[k+2]/(3*unit));
        const distance=(xyz[k]*perspective-x+wall.width/2)**2+(xyz[k+1]*perspective+y-wall.height/2)**2;
        if(distance<nearest){nearest=distance;grab=k;}
      }
      anchor=[x,y];
      base=xyz.slice(grab,grab+3);
      this.move(x,y);
    },
    move(x,y){
      if(grab<0)return;
      dxFinger=x-anchor[0];
      dyFinger=y-anchor[1];
    },
    release(){grab=-1;},
    drop(t){
      start??=xyz.slice();
      const back=smooth(t/.22);
      const floor=floorY+h*.2;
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
  const random=T.MathUtils.seededRandom;
  random(5);
  for(let i=0;i<26000;i++){
    g.fillStyle=random()<.5?'#6c604a':'#fffdf6';
    const vertical=random()<.5,length=2+random()*7;
    g.globalAlpha=.03+random()*.07;
    g.fillRect(random()*512,random()*512,vertical?1:length,vertical?length:1);
  }
  g.fillStyle='#78623e';
  for(let i=0;i<90;i++){
    g.globalAlpha=.1+random()*.16;
    g.fillRect(random()*512,random()*512,4+random()*18,1);
  }
  const texture=new T.CanvasTexture(swatch);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(1.6,2);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

export function mountCloth(T,host,cover,onLost,pull){
  const view=document.createElement('canvas');
  const renderer=new T.WebGLRenderer({canvas:view,alpha:true,antialias:true});
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(28,1,1,10000);
  const texture=linen(T);
  const cloth=new T.Mesh(new T.PlaneGeometry(1,1,columns,rows),
    new T.MeshStandardMaterial({
      map:texture,bumpMap:texture,bumpScale:.6,roughness:.93,
      emissive:0x2b2923,emissiveIntensity:.3,
      side:T.DoubleSide,shadowSide:T.DoubleSide,transparent:true
    }));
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
  lamp.shadow.radius=6;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.add(cloth,shadow,lamp,lamp.target,fill);
  view.className='ex-webgl';
  view.setAttribute('aria-hidden','true');
  const events=new AbortController();
  let mesh,frame,closed=false,played,last=performance.now();
  function resize(){
    const bounds=host.getBoundingClientRect(),art=cover.getBoundingClientRect();
    if(!bounds.height||!art.width||played!==undefined)return;
    const box={left:art.left-bounds.left,top:art.top-bounds.top,width:art.width,height:art.height};
    // The Xitie mobile stage includes the ticket and floor below the frame.
    const w=bounds.width,desktop=matchMedia('(min-width:960px) and (min-height:560px)').matches;
    const floor=desktop?bounds.height-Math.max(89.6,bounds.height*.1):box.top+box.height+161.6;
    const h=desktop?bounds.height:Math.min(bounds.height*1.2,Math.max(bounds.height,floor+121.6));
    view.style.height=h+'px';
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    renderer.setSize(w,h,false);
    camera.position.z=h*focal;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const center=box.left+box.width/2-w/2;
    const cy=h/2-box.top-box.height/2;
    lamp.position.set(center-box.width*1.1,cy+box.height*.9,camera.position.z*.7);
    lamp.target.position.set(center,cy,0);
    shadow.position.z=-.01*camera.position.z;
    const radius=Math.max(box.width,box.height)*1.1;
    const unit=camera.position.z/3;
    lamp.shadow.normalBias=.02*unit;
    Object.assign(lamp.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1*unit,far:8*unit});
    lamp.shadow.camera.updateProjectionMatrix();
    shadow.scale.set(w,h,1);
    mesh=fabric(cloth.geometry,box,{width:w,height:h},h/2-floor);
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
  const epoch=performance.now();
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
        mesh.advance(pull.value,Math.max(0,Math.min(.05,(now-last)/1000)));
        mesh.gust((now-epoch)/1000);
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
    let origin;
    listen(host,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      origin=host.getBoundingClientRect();
      mesh.hold(e.clientX-origin.left,e.clientY-origin.top);
    });
    listen(host,'pointermove',e=>{if(e.isPrimary&&origin)mesh.move(e.clientX-origin.left,e.clientY-origin.top);});
    for(const type of ['pointerup','lostpointercapture','pointercancel'])listen(host,type,()=>mesh.release());
    listen(view,'webglcontextlost',fail);
    listen(window,'pagehide',e=>{if(!e.persisted)dispose();});
    host.prepend(view);
    tick(performance.now());
    if(closed)return null;
    return {resize,dispose,play(){played=performance.now();}};
  }catch(error){dispose();throw error;}
}
