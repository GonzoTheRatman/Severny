await loading('Текстуры',.163);
// 02 · Canvas texture workshop
function paint(w,h,fn,repeat=true){
 const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d',{willReadFrequently:true}),w,h);
 const t=new T.CanvasTexture(c);if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
 t.anisotropy=4;return t;
}
function rect(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
function line(g,c,w,...p){
 g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();
}
function dot(g,c,x,y,s){g.fillStyle=c;g.beginPath();g.arc(x,y,s,0,TAU);g.fill()}
function grain(g,r,amount){
 // Pixel reads ignore the canvas clip. Process the current atlas cell once.
 const cell=g.cellSize,m=g.getTransform(),x=cell?m.e:0,y=cell?m.f:0;
 const im=g.getImageData(x,y,cell||g.canvas.width,cell||g.canvas.height),d=im.data;
 for(let i=0;i<d.length;i+=4){let a=(r()-.5)*amount;d[i]+=a;d[i+1]+=a;d[i+2]+=a}
 g.putImageData(im,x,y);
}
async function grainBoot(g,r,amount){
 const w=g.canvas.width,h=g.canvas.height;
 for(let y=0;y<h;y+=32){
  await bootSlice('Зерно текстур',.25);
  const im=g.getImageData(0,y,w,Math.min(32,h-y)),d=im.data;
  for(let i=0;i<d.length;i+=4){const a=(r()-.5)*amount;d[i]+=a;d[i+1]+=a;d[i+2]+=a}
  g.putImageData(im,0,y);
 }
}
function stains(g,r,w,h,n){
 for(let i=0;i<n;i++){
  const x=r()*w,y=r()*h,s=r()*w*.125;
  dot(g,r()<.5?'#131a2210':'#fff9dc0d',x,y,s);
  for(let j=0;j<12;j++)dot(g,'#28201d0a',x+s*(r()-.5)*3,y+s*(r()-.5)*3,s*r()*.7);
 }
}
// Draw at twice the linear resolution. Grain and fine scratching work in
// physical texels while panel dimensions are specified in design units.
function fineSurface(size,fn){
 return paint(size*2,size*2,g=>{g.scale(2,2);fn(g,size,size)});
}
function atlas(n,s,fn){
 return paint(s*n*2,s*n*2,g=>{
  g.scale(2,2);g.cellSize=s*2;
  for(let i=0;i<n*n;i++){
   g.save();g.translate(i%n*s,Math.floor(i/n)*s);
   g.beginPath();g.rect(0,0,s,s);g.clip();fn(g,rng(fn.name,i),i,s);g.restore();
  }
 },false);
}
async function atlasBoot(n,s,fn){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=s*n*2;
 const g=canvas.getContext('2d',{willReadFrequently:true});g.scale(2,2);g.cellSize=s*2;
 for(let i=0;i<n*n;i++){
  await bootSlice('Текстуры атласов',.23);
  g.save();g.translate(i%n*s,Math.floor(i/n)*s);
  g.beginPath();g.rect(0,0,s,s);g.clip();fn(g,rng(fn.name,i),i,s);g.restore();
 }
 const t=new T.CanvasTexture(canvas);t.anisotropy=4;return t;
}
const panelTex=await atlasBoot(4,256,function panel(g,r,i,s){
 rect(g,'#e1dfd8',0,0,s,s);stains(g,r,s,s,44+i*3);
 for(let j=0;j<150;j++)rect(g,j%4?'#46362c0a':'#7737170f',r()*s,r()<.45?0:186,1+r()*10,r()*72);
 for(let j=0;j<6+i;j++){
  let x=r()*s,y=r()*s;
  for(let k=0;k<34;k++){
   x+=r()*7-3.5;y+=r()*5-2.5;
   rect(g,j%2?'#61574338':'#fffdeb55',x,y,r()*5,r()*4);
  }
 }
 // Mineral bloom, moss colonising seams and oxide leaching below fixings.
 for(let j=0;j<23;j++){
  const x=r()*s,y=s-r()*38;
  for(let k=0;k<14;k++)dot(g,'#575b2c2f',x+r()*18,y+r()*9,r()*3.5);
 }
 for(let j=0;j<4;j++){
  const x=j<2?50+j*155:14+r()*228,y=j<2?185:0;
  let grd=g.createLinearGradient(0,y,0,y+56+r()*48);
  grd.addColorStop(0,j<2?'#3e383568':'#9346217d');grd.addColorStop(1,'#70402200');
  for(let k=0;k<9;k++)rect(g,grd,x+r()*14,y,1+r()*2,22+r()*77);
 }
 if(i>9)line(g,'#463c3777',1,12,0,18,50,45,79,43,98,51,131);
 g.strokeStyle='#696660';g.lineWidth=5;g.strokeRect(0,0,s,s);
 g.strokeStyle='#ffffff88';g.lineWidth=2;g.strokeRect(4,4,s-8,s-8);grain(g,r,42);
});
await loading('Текстуры',.19);
const glassTex=await atlasBoot(4,192,function glass(g,r,i,s){
 rect(g,'#282625',0,0,s,s);
 let col=pick(r,['#c2b9a2','#f0efea','#c1c0b9','#776050']);
 rect(g,col,7,9,180,180);
 let panes=i%3===0?3:2;
 for(let k=0;k<panes;k++){
  let x=14+k*168/panes,w=168/panes-6;
  const gr=g.createLinearGradient(0,10,0,178);
  gr.addColorStop(0,'#1b2028');gr.addColorStop(1,'#646f78');rect(g,gr,x,16,w,164);
  if(r()<.7)for(let j=0,wid=r()*w*.84;j<wid;j+=3)rect(g,r()<.5?'#c5bfab58':'#c3c4b744',x+j,18,3,155);
  if(r()<.38)rect(g,col,x,62,w,6);
  if(r()<.3){rect(g,'#322c2a',x+6,161,19,19);for(let b=0;b<8;b++)dot(g,'#29312b',x+16+r()*16-8,157-r()*25,6)}
  rect(g,'#0c101944',x,16,w,11);
 }
 rect(g,'#eeeff0',1,185,190,7);grain(g,r,12);
});
async function groundTexture(road){
 const r=rng('terrain',road);
 const canvas=document.createElement("canvas");canvas.width=canvas.height=1536;
 const g=canvas.getContext("2d",{willReadFrequently:true}),w=768,h=768;g.scale(2,2);
  rect(g,road?'#a1a1a2':'#edeef1',0,0,w,h);stains(g,r,w,h,135);
  if(road){
   for(let i=0;i<21;i++){
    let x=r()*w,y=r()*h;
    for(let j=0;j<15;j++){
     let X=x+r()*40-18,Y=y+r()*22;
     line(g,'#28263188',r()*2,x,y,X,Y);x=X;y=Y;
    }
   }
   for(let i=0;i<1700;i++){
    let x=r()*w,edge=Math.abs(384-x)/384;
    rect(g,edge>.68||Math.abs(x-384)<32?'#e7e9ef3a':'#e7e9ef0b',x,r()*h-100,2+r()*13,r()*390);
   }
   for(let a of [104,250,474,626]){
    for(let j=0;j<120;j++)rect(g,'#20222c09',a+r()*64-32,0,r()*4,h);
    for(let j=0;j<h;j+=11)line(g,'#16182122',3,a-11,j,a,j+4,a+11,j);
   }
  }
  for(let i=0;i<28000;i++){if(i%512===0)await bootSlice('Текстуры земли',.25);rect(g,i%2?'#fff9':'#26202c33',r()*w,r()*h,r()*3,r()*2)}
  for(let j=0;j<47000;j++){
   if(j%512===0)await bootSlice("Текстуры земли",.25);
   const x=r()*w,y=r()*h;
   rect(g,r()<.5?'#16192128':'#ffffff48',x,y,.6+r(),.62);
  }
  await grainBoot(g,r,road?47:23);
 const texture=new T.CanvasTexture(canvas);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=4;return texture;
}
await loading('Текстуры',.215);
const snowTex=await groundTexture(false);
await loading('Текстуры',.25);
const roadTex=await groundTexture(true);
const birchTex=paint(256,1024,(g,w,h)=>{
 let r=rng('bark');rect(g,'#d7d4ca',0,0,w,h);
 for(let i=0;i<730;i++)rect(g,r()<.35?'#25252a':'#564f4955',r()*w,r()*h,2+r()*32,1+r()*6);
 grain(g,r,40);
});
function radial(shadow){
 return paint(128,128,g=>{
  let a=g.createRadialGradient(64,64,0,64,64,64);
  a.addColorStop(0,shadow?'#111522de':'#fffbee');a.addColorStop(.24,shadow?'#141521aa':'#ffb75770');
  a.addColorStop(1,shadow?'#171a2600':'#ff743000');rect(g,a,0,0,128,128);
 },false);
}
const labels=new Map();
function lettering(text,bg='#284059',ink='#f1eddb'){
 let key=text+bg+ink;if(labels.has(key))return labels.get(key);
 let t=paint(384,128,(g,w,h)=>{
  rect(g,bg,0,0,w,h);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
  g.font='bold 92px Arial';g.fillText(text,w/2,69,w-22);
 },false);
 labels.set(key,t);return t;
}

await loading('Материалы',.301);
// 03 · Materials and instancing. Shared uniforms allow a single clock and light rig.
const lights=Array.from({length:16},()=>new T.Vector4());
const uni=v=>({value:v});
const U={upheaval:uni(-100),clock:uni(0),ambient:uni(new V()),sun:uni(new V()),sunTint:uni(new V()),haze:uni(new V()),
 zenith:uni(new V()),density:uni(.01),night:uni(0),wind:uni(0),cloud:uni(0),
 blackout:uni(0),torch:uni(0),indoor:uni(0),lamps:uni(lights),warmth:uni(new V(1,.72,.44))};
// The companion canvas packs tangent normal XY, roughness and mineral height.
// All derivatives use the source albedo, with wrapped Sobel taps for tile edges.
const companions=new WeakMap(),pendingRelief=new Map();
let deferRelief=true;
function* reliefSteps(t,mode){
 if(companions.has(t))return companions.get(t);
 const {width:w,height:h}=t.image;
 const pixels=new Uint8ClampedArray(w*h*4);
 {
  const lum=new Uint8Array(w*h),out=pixels;
  const g=t.image.getContext('2d');
  for(let y=0;y<h;y+=32){
   const src=g.getImageData(0,y,w,Math.min(32,h-y)).data,offset=y*w;
   for(let i=0;i<src.length/4;i++)lum[offset+i]=(src[i*4]+2*src[i*4+1]+src[i*4+2])>>2;
   yield;
  }
  const strength=mode==='WINDOW'?.14:mode==='PANEL'?.7:mode==='ROAD'?1.1:.82;
  for(let y=0;y<h;y++){
   let a=((y+h-1)%h)*w,b=y*w,c=((y+1)%h)*w;
   for(let x=0;x<w;x++){
    const l=x?x-1:w-1,r=x===w-1?0:x+1;
    const dx=lum[a+r]+2*lum[b+r]+lum[c+r]-lum[a+l]-2*lum[b+l]-lum[c+l];
    const dy=lum[c+l]+2*lum[c+x]+lum[c+r]-lum[a+l]-2*lum[a+x]-lum[a+r];
    const m=lum[b+x]/255,k=(b+x)*4;
    const nx=-dx*strength/330,ny=dy*strength/330,inv=127/Math.sqrt(1+nx*nx+ny*ny);
    out[k]=128+nx*inv;out[k+1]=128+ny*inv;
    out[k+2]=255*(mode==='PANEL'?.6+.35*sat((m-.45)*2):.28+.65*m);
    out[k+3]=lum[b+x];
   }
   if(y%16===15)yield;
  }
   }
 // Upload packed bytes directly, avoiding canvas compositing and an extra readback.
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,h);
 map.wrapS=t.wrapS;map.wrapT=t.wrapT;map.flipY=true;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=true;map.anisotropy=t.anisotropy;map.needsUpdate=true;
 companions.set(t,map);return map;
}
function relief(t,mode){
 const steps=reliefSteps(t,mode);let next=steps.next();
 while(!next.done)next=steps.next();return next.value;
}
function reliefUniform(t,mode){
 if(companions.has(t))return uni(companions.get(t));
 if(!deferRelief)return uni(relief(t,mode));
 let job=pendingRelief.get(t);
 if(!job){job={mode,uniforms:[]};pendingRelief.set(t,job)}
 const uniform=uni(null);job.uniforms.push(uniform);return uniform;
}
async function flushRelief(){
 for(const [texture,job] of pendingRelief){
  const steps=reliefSteps(texture,job.mode);let next=steps.next();
  while(!next.done){await bootSlice('Рельеф материалов',.94);next=steps.next()}
  for(const uniform of job.uniforms)uniform.value=next.value;
  pendingRelief.delete(texture);
 }
}
const fleck=fineSurface(256,(g,w,h)=>{
 rect(g,'#f3f2ee',0,0,w,h);const r=rng('enamel');stains(g,r,w,h,34);grain(g,r,27);
});
const oxide=fineSurface(256,(g,w,h)=>{
 rect(g,'#8e4a29',0,0,w,h);const r=rng('oxide');stains(g,r,w,h,275);
 for(let i=0;i<1400;i++)dot(g,i%2?'#50251777':'#ffb2544a',r()*w,r()*h,r()*2.2);grain(g,r,70);
});
const noise=paint(256,256,g=>{
 const r=rng('sky');const a=g.createImageData(256,256);
 for(let i=0;i<a.data.length;i+=4){a.data[i]=r()*255;a.data[i+1]=r()*255;a.data[i+2]=r()*255;a.data[i+3]=255}
 g.putImageData(a,0,0);
});
Object.assign(U,{
 lampPower:uni(1),headlamps:uni(new T.Vector4()),inCar:uni(0),chassis:uni(new V()),snowField:uni(null),skyMap:uni(null),env:uni(null),probeSize:uni(new V()),keyDepth:uni(null),keyVP:uni(new T.Matrix4()),
 invShadow:uni(1/2048),flashDepth:uni(null),flashVP:uni(new T.Matrix4()),air:uni(noise),
 corrosion:uni(oxide),rustFinish:uni(relief(oxide,'RUST')),gust:uni(new T.Vector2()),
 cloudDrift:uni(new T.Vector2()),accumulation:uni(.72),temperature:uni(-18),summer:uni(0),day:uni(0),solar:uni(new V()),moon:uni(0),
 quality:uni(0),capture:uni(0),roomMask:uni(null),inFlat:uni(0)
});
const vertex=`
attribute vec4 info;
#ifdef TREE
attribute vec4 branch;
#endif
varying vec3 tint,N,P;
varying vec2 coord;
varying float variant;
uniform float wind,clock,upheaval;
uniform sampler2D finishMap,snowField;
uniform vec3 chassis;
uniform float inCar;
uniform vec2 gust;
void main(){
 vec4 world=instanceMatrix*vec4(position,1.);
 #ifdef LEAVES
 world.xz+=gust*position.y*position.y*(.32*sin(clock*1.52+world.z*.41)+.14*sin(clock*3.1+world.x*1.7));
 #endif
 #ifdef GRASS
 float fade=1.-smoothstep(12.,20.,distance(cameraPosition.xz,world.xz));
 world.y=texture2D(snowField,(world.xz+512.5)/1024.).r-.024+world.y*fade;
 world.xz+=gust*position.y*sin(clock*2.7+world.x+world.z)*.65;
 #endif
 #ifdef TREE
 // Keep every limb on its original axis, right through the detail transitions.
 float h=position.y;
 float range=length(instanceMatrix[3].xz-cameraPosition.xz);
 float fade=1.-smoothstep(branch.w-32.,branch.w,range);
 vec3 outward=normalize(mat3(instanceMatrix)*normal);
 vec3 axis=(instanceMatrix*vec4(branch.xyz,1.)).xyz;
 world.xyz=mix(axis,world.xyz+outward*min(.032,distance(world.xyz,cameraPosition)*.00079),fade);
 world.xz+=gust*h*h*(.32*sin(clock*1.52+axis.z*.41)+.14*sin(clock*3.1+axis.x*1.7));
 #endif
 #ifdef SHADOW
 if(info.w<0.)world=vec4(instanceMatrix[3].xyz+vec3(vec4(position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz)),0.,0.)*viewMatrix),1.);
 #endif
 #ifdef GLOW
 world=vec4(instanceMatrix[3].xyz+vec3(vec4(position.xy,0.,0.)*viewMatrix)*length(instanceMatrix[0].xyz),1.);
 #endif
 P=world.xyz;
 mat3 M=mat3(instanceMatrix);
 N=normalize(M*(normal/vec3(dot(M[0],M[0]),dot(M[1],M[1]),dot(M[2],M[2]))));
 tint=instanceColor;variant=info.w;
 #ifdef TREE
 tint*=mix(vec3(1.,.98,.99),vec3(.39,.38,.42),smoothstep(.2,.52,position.y));
 #endif
 coord=uv*info.xy;
 #if defined(RUIN) || defined(MONUMENT) || defined(CASTING) || defined(LANDING)
 // Project the concrete in metres, including the thin edges of floor slabs.
 vec3 side=abs(N);
 coord=(side.y>max(side.x,side.z)?world.xz:(side.x>side.z?world.zy:world.xy))*.39;
 #endif
 #if defined(WALL) || defined(FLOORING)
 // Align the pattern across separate pieces of the same wall.
 if(info.z==1. && abs(normal.z)>.5)coord=world.xy*info.xy;
 #endif
 #if GRID > 1
 coord=(uv*.984+.008+vec2(mod(info.z,float(GRID)),float(GRID)-1.-floor(info.z/float(GRID))))/float(GRID);
 #endif
 #ifdef POWDER
 vec2 address=(world.xz+512.5)/1024.;
 float stepSize=1./1024.;
 world.y+=texture2D(snowField,address).r;
 // Compress high snowbanks beneath the car so they cannot poke through the mats.
 if(inCar>.5){
  float under=1.-smoothstep(2.35,3.8,length(world.xz-chassis.xz));
  world.y=mix(world.y,min(world.y,chassis.y+.09),under);
 }
 float a=texture2D(snowField,address-vec2(stepSize,0.)).r-texture2D(snowField,address+vec2(stepSize,0.)).r;
 float b=texture2D(snowField,address-vec2(0.,stepSize)).r-texture2D(snowField,address+vec2(0.,stepSize)).r;
 N=normalize(vec3(a,1.66,b));P=world.xyz;
 coord=world.xz*.147;
 #endif
 #ifdef ROAD
 vec2 roadPos=info.x>1.5?world.zx:world.xz;
 coord=info.w<0.?world.xz*.093:vec2(.5+(roadPos.x-info.z)/info.w,roadPos.y*.082);
 #endif
 #ifdef FOOTWAY
 coord=world.xz*.48;
 #endif
 // Geometry displacement at panel joints, broken roadway and snow banks.
 #if defined(PANEL) || defined(ROAD) || defined(SNOW)
 float elevation=texture2D(finishMap,coord).a;
 float rangeFade=1.-smoothstep(27.,64.,distance(world.xyz,cameraPosition));
 #ifdef PANEL
 vec2 rim=min(uv,1.-uv);
 float joint=smoothstep(.0,.034,min(rim.x,rim.y));
 world.xyz+=N*rangeFade*(joint*(.013+elevation*.009)-.009);
 #elif defined(ROAD)
 world.y+=rangeFade*(elevation-.56)*.017;
 #else
 if(abs(world.y)>.033)world.xyz+=N*rangeFade*(elevation-.8)*.047;
 #endif
 P=world.xyz;
 #endif
 // The same instance buffers render both the intact city and its collapse.
 if(upheaval>0.){
  vec3 pivot=instanceMatrix[3].xyz;
  vec2 away=pivot.xz-vec2(-73.,-266.);
  float radius=length(away);
  float rnd=fract(dot(fract(pivot*vec3(.1031,.11369,.13787)),vec3(19.73,51.57,17.332)));
  float nearT=upheaval-radius/43.-rnd*.19;
  #if !defined(ROAD) && !defined(FOOTWAY) && !defined(POWDER) && !defined(SHADOW)
  float height=max(0.,max(pivot.y,world.y*.82));
  if(nearT>0. && height>.21){
   float mass=min(1.,height*.72);
   float fallTime=.58+sqrt(height)*.22;
   float t=clamp(nearT/fallTime,0.,1.);
   float p=t*t*(2.-t);
   vec2 push=away/max(radius,.01);
   float extent=max(length(instanceMatrix[0].xyz),max(length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)));
   float bulk=smoothstep(5.,12.,extent);
   float twist=(rnd-.5)*1.86*p*(1.-bulk*.97);
   vec3 piece=world.xyz-pivot;
   mat2 rot=mat2(cos(twist),sin(twist),-sin(twist),cos(twist));
   piece.xy=rot*piece.xy;piece.xz=rot*piece.xz;
   vec3 pos=pivot+piece;
   float loft=sin(t*3.14159265)*min(9.,(.25+rnd*rnd)*height*.52);
   float resting=max(.12,min(4.75,pivot.y*(.049+.138*rnd)+min(.94,height*.26)*rnd));
   float bed=mix(resting+piece.y*.52,.06+world.y*.062,bulk);
   pos.y=mix(world.y,max(-.19,bed),p)+loft*(1.-.94*bulk);
   pos.xz=mix(pos.xz,world.xz,bulk);
   pos.xz+=push*(.24+rnd*rnd*min(4.3,height*.32))*(1.-.97*bulk)*(1.-pow(1.-t,3.))+vec2(-push.y,push.x)*twist*1.6;
   world.xyz=mix(world.xyz,pos,mass);
   N.xy=rot*N.xy;N.xz=rot*N.xz;
   P=world.xyz;
  }
  #endif
 }


 gl_Position=projectionMatrix*viewMatrix*world;
}`;
const skySample=`
uniform sampler2D skyMap;
vec3 atmosphere(vec3 d){
 vec2 uv=vec2(atan(d.z,d.x)*.15915494,asin(clamp(d.y,-1.,1.))*.31830989)+.5;
 return texture2D(skyMap,uv).rgb;
}`;
const fogSample=`
float townFog(vec3 P,float d){
 float valley=smoothstep(290.,418.,P.x);
 float low=exp(-max(0.,P.y+cameraPosition.y)*.095);
 float fog=indoor>.5?0.:1.-exp(-density*max(d-2.,0.)*(.67+low*(.39+valley*1.55)));
 if(indoor<.5)fog=max(fog,upheaval> -5.?smoothstep(370.,560.,d):smoothstep(245.,435.,d));
 return fog;
}`;

// Outdoor story models use Three's standard and basic materials. Apply the same
// linear sky blend after their own lighting, including the truck's custom fill.
function fogOutdoorProps(...roots){
 const seen=new Set();
 for(const root of roots)root.traverse(o=>{
  const m=o.material;
  if(!m||seen.has(m))return;
  seen.add(m);
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-townFog';
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer);
   for(const name of ['skyMap','indoor','density','upheaval'])shader.uniforms[name]=U[name];
   shader.vertexShader='varying vec3 fogPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 localPoint=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     localPoint=instanceMatrix*localPoint;
    #endif
    fogPoint=(modelMatrix*localPoint).xyz;`);
   shader.fragmentShader=`
    varying vec3 fogPoint;
    uniform float indoor,density,upheaval;
    ${skySample}
    ${fogSample}
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 sight=fogPoint-cameraPosition;
    float rangeToEye=max(length(sight),.001);
    outgoingLight=mix(outgoingLight,atmosphere(sight/rangeToEye),townFog(fogPoint,rangeToEye));
    #include <opaque_fragment>`);
  };
 });
}
const fragment=`
uniform vec4 headlamps;
uniform float lampPower;
uniform sampler2D roomMask;
uniform float inFlat;
uniform sampler2D tex,finishMap,air,corrosion,rustFinish,env,keyDepth,flashDepth;
uniform vec3 ambient,sun,sunTint,haze,warmth,probeSize;
uniform mat4 keyVP,flashVP;
uniform vec2 gust;
uniform float blackout,upheaval,night,density,indoor,torch,clock,invShadow,accumulation,temperature,quality,capture,summer;
uniform vec4 lamps[16];
varying vec3 tint,N,P;
varying vec2 coord;
varying float variant;
${skySample}
${fogSample}
#define ENVMAP_TYPE_CUBE_UV
#define CUBEUV_MAX_MIP probeSize.z
#define CUBEUV_TEXEL_WIDTH probeSize.x
#define CUBEUV_TEXEL_HEIGHT probeSize.y
#include <cube_uv_reflection_fragment>
vec3 environment(vec3 d,float r){
 if(capture>.5)return ambient*.45;
 return textureCubeUV(env,d,r).rgb;
}
vec3 microNormal(vec3 n,vec2 xy){
 vec3 a=dFdx(P),b=dFdy(P);
 vec2 u=dFdx(coord),v=dFdy(coord);
 vec3 B=cross(b,n),A=cross(n,a);
 vec3 T=B*u.x+A*v.x,S=B*u.y+A*v.y;
 return normalize(n+(T*xy.x+S*xy.y)*inversesqrt(max(1.e-14,max(dot(T,T),dot(S,S)))));
}
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.zyx+31.71);return fract((p.x+p.y)*p.z);
}
// Blocker search then variable-penumbra PCF. Fade the edge of the local sun map.
float visibility(sampler2D depthTex,vec4 q,float bias,float texel){
 vec3 p=q.xyz/q.w*.5+.5;
 float edge=max(abs(p.x-.5),abs(p.y-.5));
 if(q.w<=0.||edge>=.5||p.z>1.||p.z<0.)return 1.;
 float z=p.z-bias;
 vec4 dist=z-vec4(texture2D(depthTex,p.xy+vec2(-1.,1.)*texel).r,texture2D(depthTex,p.xy+vec2(1.,1.)*texel).r,
                  texture2D(depthTex,p.xy+vec2(1.,-1.)*texel).r,texture2D(depthTex,p.xy-vec2(texel)).r);
 vec4 occlusion=step(.0,dist);
 float count=dot(occlusion,vec4(1.));
 if(count<.5)return 1.;
 float radius=texel*clamp(.85+dot(dist,occlusion)*135./count,1.,4.);
 float f=0.;
 vec2 tap=vec2(.866,.5);
 for(int i=0;i<8;i++){
  if(quality>1.5&&i>=4)break;
  f+=step(z,texture2D(depthTex,p.xy+tap*radius*(.4+float(i)*.1)).r);
  tap=mat2(-.737,.676,-.676,-.737)*tap;
 }
 return mix(f*(quality>1.5?.25:.125),1.,smoothstep(.41,.5,edge));
}
// Trace the baked height field in tangent space. Gradients are taken before
// the march, avoiding unstable mip selection at oblique camera angles.
vec2 reliefUV(vec3 viewDir,float d){
 #if defined(PANEL) || defined(ROAD) || defined(SNOW) || defined(WALL) || defined(FLOORING)
 vec3 normalW=normalize(N),px=dFdx(P),py=dFdy(P);
 vec2 du=dFdx(coord),dv=dFdy(coord);
 float denom=dot(cross(px,py),normalW);
 if(d>16.||abs(denom)<1.e-10)return coord;
 vec2 slope=(du*dot(cross(py,normalW),viewDir)+dv*dot(cross(normalW,px),viewDir))/denom;
 float scale=.012;
 #ifdef ROAD
 scale=.047;
 #elif defined(SNOW)
 scale=.038;
 #elif defined(PANEL)
 scale=.033;
 #elif defined(FLOORING)
 scale=.008;
 #elif defined(WALL)
 scale=.003;
 #endif
 int steps=quality>1.5?5:10;
 vec2 travel=slope*scale*(1.-smoothstep(6.,16.,d))/max(.24,abs(dot(normalW,viewDir)));
 vec2 at=coord-travel*.24;
 vec2 stride=travel/float(steps);
 float prev=1.;
 for(int i=0;i<=10;i++){
  if(i>steps)break;
  float height=textureGrad(finishMap,at,du,dv).a;
  float gap=1.-height-float(i)/float(steps);
  if(gap<=0.){at-=stride*clamp(-gap/(prev-gap+.00001),0.,1.);break;}
  prev=gap;at+=stride;
 }
 #ifdef PANEL
 vec2 cell=floor(coord*4.)*.25;
 at=clamp(at,cell+.0006,cell+.2494);
 #endif
 return at;
 #else
 return coord;
 #endif
}
void main(){
 vec3 ray=P-cameraPosition;
 float d=max(.001,length(ray));ray/=d;
 vec2 resolved=reliefUV(ray,d);
 vec4 img=texture2D(tex,resolved);
 bool hall=indoor<.5&&abs(cameraPosition.x-38.)<11.&&abs(cameraPosition.z-119.)<17.;
 bool schoolRoom=indoor<.5&&cameraPosition.x>12.&&cameraPosition.x<59.&&cameraPosition.z<303.&&(cameraPosition.z>=285.||(cameraPosition.x<48.&&cameraPosition.z>258.));
 bool lunch=indoor<.5&&abs(P.x+213.)<11.87&&abs(P.z+250.)<7.88&&P.y<4.24;
 bool chemist=indoor<.5&&abs(P.x-35.)<11.39&&abs(P.z+91.)<5.438&&P.y<3.96;
 bool generating=indoor<.5&&abs(cameraPosition.x+73.)<60.&&abs(cameraPosition.z+266.)<16.;
 bool postal=indoor<.5&&abs(cameraPosition.x-121.)<22.5&&abs(cameraPosition.z+263.)<8.5;
 bool shop=indoor<.5&&abs(P.x+29.)<6.96&&abs(P.z-75.)<10.49&&P.y<4.4;
 #ifdef PAINTLINE
 float wear=texture2D(air,P.xz*.096).r+.29*texture2D(air,P.xz*.031).g;
 if(wear<.43)discard;
 img.rgb*=.72+.22*wear;
 #endif
 float fog=townFog(P,d);
 if(schoolRoom||(lunch&&abs(cameraPosition.x+213.)<12.&&abs(cameraPosition.z+250.)<8.)||generating||postal||hall||(chemist&&abs(cameraPosition.x-35.)<11.5&&abs(cameraPosition.z+91.)<5.5))fog=0.;
 #ifdef DAYLIGHT
 gl_FragColor=vec4(mix(vec3(5.1,5.3,5.45),atmosphere(ray),fog),.43*(1.-fog));return;
 #endif
 #ifdef CROSS
 gl_FragColor=vec4(mix(vec3(.016,1.52,.484),atmosphere(ray),fog),.65*(1.-fog));return;
 #endif
 #ifdef CABINETGLASS
 vec3 reflected=reflect(ray,normalize(N));
 float band=pow(max(0.,reflected.y),5.);
 gl_FragColor=vec4(vec3(.31,.44,.47)+band,.079+.14*band);return;
 #endif
 if(shop&&abs(cameraPosition.x+29.)<7.1&&abs(cameraPosition.z-75.)<10.6)fog=0.;
 #ifdef SHOPGLASS
 vec3 skyFilm=environment(reflect(ray,normalize(N)),.17);
 float rim=min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y));
 float ice=(1.-smoothstep(.0,.09,rim))*texture2D(air,coord*.16).g;
 gl_FragColor=vec4(mix(skyFilm*.68,ambient,ice),.088+ice*.42);
 return;
 #endif
 #ifdef SCONCE
 gl_FragColor=vec4(mix(vec3(5.4,3.54,1.82),atmosphere(ray),fog),.41*(1.-fog));return;
 #endif
 #ifdef TUBE
 gl_FragColor=vec4(mix(vec3(2.6,2.52,2.16),atmosphere(ray),fog),.27*(1.-fog));return;
 #endif
 #ifdef POOLWATER
 vec2 basin=P.xz-vec2(39.,269.5);
 vec2 waves=texture2D(air,basin*.031+clock*vec2(.014,.007)).rg-.5;
 waves+=texture2D(air,basin.yx*.067-clock*.012).gb-.5;
 vec2 bottom=basin+waves*.19+ray.xz*.19;
 float lane=abs(mod(bottom.x,2.75)-1.375);
 float dark=1.-smoothstep(.082,.128,lane);
 vec3 water=mix(vec3(.026,.413,.591),vec3(.019,.087,.164),dark);
 water*=.91+.17*sin(bottom.x*9.+waves.y*5.)*sin(bottom.y*8.+waves.x*6.);
 vec3 ref=reflect(ray,normalize(vec3(waves.x*.123,1.,waves.y*.123)));
 vec2 lights=abs(mod(basin+ref.xz*6.96/max(.09,ref.y)+vec2(2.5,2.),vec2(5.,4.))-vec2(2.5,2.));
 float streak=(1.-smoothstep(.17,.48,lights.y))*(1.-smoothstep(.86,1.51,lights.x));
 gl_FragColor=vec4(water+vec3(.71,.91,1.)*(.04+.48*pow(1.-abs(ray.y),4.)+streak*.88),0.);return;
 #endif
 #ifdef GRIDLIGHT
 float pulse=.83+.17*sin(clock*2.7+P.x*.42+P.z*.29);
 if(tint.r>.94&&tint.g<.35)pulse=.21+1.5*pow(.5+.5*sin(clock*3.),6.);
 gl_FragColor=vec4(mix(tint*tint*3.1*pulse,atmosphere(ray),fog),.42*(1.-fog));return;
 #endif
 #ifdef SCOPES
 vec2 plot=coord*vec2(16.,10.);
 vec2 grid=abs(fract(plot)-.5);
 float sweep=fract(coord.x-clock*.18);
 float trace=5.+sin(plot.x+clock*2.)*1.35+.46*sin(plot.x*3.+clock*6.)+.24*cos(plot.x*8.+clock*5.);
 float beam=1.-smoothstep(.028,.127,abs(plot.y-trace));
 float glowLine=exp(-abs(plot.y-trace)*4.);
 vec3 crt=vec3(.012,.065,.052)+vec3(.025,.121,.09)*smoothstep(.46,.51,max(grid.x,grid.y));
 crt+=vec3(.19,1.,.51)*(beam+glowLine*.35)*(.63+sweep)+(1.-smoothstep(.0,.018,sweep))*.13;
 gl_FragColor=vec4(crt,.12);return;
 #endif
 #ifdef SYNOPTIC
 vec3 lcd=pow(img.rgb,vec3(1.7));
 lcd+=lcd*step(.54,img.g)*(.41+.26*sin(clock*3.+floor(P.x*5.)*3.));
 gl_FragColor=vec4(lcd,.062);return;
 #endif
 #ifdef CABIN
 gl_FragColor=vec4(pow(img.rgb,vec3(2.12))*(1.+smoothstep(.7,1.,img.r)*.88),0.);return;
 #endif
 #ifdef PANE
 // The street is already in HDR colour behind this opening. Only the edge
 // frost and a faint reflection from the room are composited onto it.
 vec2 rim=min(coord,1.-coord);
 float frostEdge=1.-smoothstep(0.,.09,min(rim.x,rim.y));
 float crystal=texture2D(air,coord*.38).g;
 vec3 room=environment(reflect(ray,normalize(N)),.31);
 vec3 frostColor=ambient*.9+vec3(.09,.115,.15);
 float film=frostEdge*(.18+.75*crystal)*clamp(-temperature/22.,.2,1.)*(1.-summer);
 if(variant>1.5){
  float rimView=pow(1.-abs(dot(normalize(N),ray)),3.);
  gl_FragColor=vec4(mix(vec3(.026,.043,.063)+room*.46,frostColor,film*.65),.37+.33*rimView+film*.28);
  return;
 }
 gl_FragColor=vec4(mix(room*.55,frostColor,film),.047+film*.67);
 return;
 #endif
 #ifdef SHADOW
 if(variant>1.5){gl_FragColor=vec4(vec3(.83,.51,.23),img.a*(variant-1.5)*(1.-fog));return;}
  if(variant<0.){gl_FragColor=vec4(ambient*.73+vec3(.29,.32,.37),img.a*(-variant)*(1.-fog));return;}
  gl_FragColor=vec4(img.rgb*.06,img.a*variant*(1.-fog)*.78);return;
 #endif
 #ifdef GLOW
 if(blackout>.5||variant==99.)discard;
 gl_FragColor=vec4(img.rgb*vec3(1.,.52,.15)*1.25,img.a*max(indoor,night)*(1.-fog)*variant*.59);return;
 #endif
 vec4 props=texture2D(finishMap,resolved);
 vec3 base=normalize(N);
 #ifdef DOUBLE_SIDED
 if(!gl_FrontFacing)base=-base;
 #endif
 vec3 n=microNormal(base,(props.rg-.502)*1.3);
 vec3 albedo=pow(max(img.rgb*tint,vec3(.001)),vec3(2.12));
 float rough=props.b,metalness=0.,wet=0.,snowMask=0.,frost=0.;
 vec3 patchNoise=texture2D(air,(P.xz+P.yy*.35)*.012).rgb;
 vec3 fine=texture2D(air,P.xz*.074).rgb;
 float fbm=.55*patchNoise.r+.31*fine.r+.14*texture2D(air,P.xz*.28).r;
 #ifdef LEAVES
 vec2 leafUV=P.xz+vec2(.73,-.51)*P.y;
 vec3 leaf=texture2D(air,leafUV*.034).rgb;
 float gaps=texture2D(air,leafUV*.16).r;
 if(leaf.r*.6+gaps*.4<.35)discard;
 albedo*=.49+.72*leaf.g+.5*gaps;
 n=normalize(base+vec3(leaf.r-.5,.46,leaf.b-.5));
 rough=.91;
 #endif
 #ifdef GRASS
 n=normalize(vec3(base.x*.33,1.,base.z*.33));
 albedo*=.48+.65*coord.y;
 #endif
 #ifdef MONUMENT
 vec2 wall=vec2(P.x+P.z,P.y);
 float runoff=texture2D(air,wall*vec2(.036,.0024)).r;
 float stain=smoothstep(.53,.8,runoff*.66+patchNoise.g*.34);
 albedo*=mix(vec3(1.),vec3(.39,.31,.22),stain);
 albedo*=.68+.32*smoothstep(.87,2.2,P.y);
 #endif
 #ifdef CASTING
 albedo=mix(albedo,vec3(.063,.151,.126),smoothstep(.48,.8,patchNoise.g)*.61);
 rough=.62;metalness=.31;
 #endif
 #ifdef METAL
 vec2 uvRust=coord*1.7;
 float rust=smoothstep(.53,.83,patchNoise.g*.65+texture2D(air,uvRust*.085).r*.52);
 vec3 patina=texture2D(corrosion,uvRust).rgb;
 vec4 faults=texture2D(rustFinish,uvRust);
 albedo=mix(albedo,patina*patina,rust);
 rough=mix(.29+.21*props.b,.63+.34*faults.b,rust);
 metalness=.64*(1.-rust);
 n=microNormal(base,mix(props.rg-.502,faults.rg-.502,rust)*1.5);
 #endif
 #ifdef PANEL
 float water=smoothstep(.7,.94,patchNoise.g)*.43;
 albedo*=1.-water*.32;rough=mix(rough,.60,water);
 #endif
 #ifdef WINDOW
 float border=length(fract(coord*4.)-.5);
 frost=smoothstep(.38,.72,border+patchNoise.g*.15)*clamp(-temperature*.018,0.,.39);
 rough=.095+frost;
 #endif
 if(indoor<.5){
  float catchment=smoothstep(.48,.94,base.y+dot(gust,base.xz)*.12);
  snowMask=catchment*smoothstep(.18,.69,accumulation+fbm-.54);
  #ifdef SNOW
  snowMask=max(.94,snowMask);
  #endif
  #ifdef POWDER
  // World-space, rotated noise octaves replace the repeated snow photograph.
  float bank=texture2D(air,P.xz*.00079).r;
  float billow=texture2D(air,mat2(.76,.65,-.65,.76)*P.xz*.00024).g;
  vec3 iceGrain=texture2D(air,P.xz*.212).rgb;
  float dune=texture2D(air,vec2(P.x*.007+P.z*.002,P.z*.0019)).r;
  fbm=bank*.32+billow*.32+dune*.22+iceGrain.r*.14;
  snowMask=1.;n=base;
  patchNoise=vec3(bank,dune,iceGrain.g);
  #endif
  #ifdef FOOTWAY
  vec2 tile=fract(P.xz*vec2(.8,.8));
  vec2 seam=min(tile,1.-tile);
  vec2 px=max(vec2(.001),fwidth(P.xz*.8));
  vec2 groove=(1.-smoothstep(.009-px*.5,.009+px*.5,seam))*min(vec2(1.),.018/px);
  float joint=1.-max(groove.x,groove.y);
  float scuff=texture2D(air,P.xz*.0033).r;
  albedo*=mix(.48,.93,joint);
  snowMask=smoothstep(.36,.88,.22*accumulation+scuff*.34+.39*fbm)*(.58+.42*joint);
  rough=.81;
  #endif
  #ifdef KERB
  vec2 seam=abs(fract(P.xz+.67)-.5),px=max(vec2(.001),fwidth(P.xz));
  vec2 groove=(1.-smoothstep(.011-px*.5,.011+px*.5,seam))*min(vec2(1.),.022/px);
  snowMask*=.57;albedo*=1.-.43*max(groove.x,groove.y);
  #endif
  #ifdef PAINTLINE
  snowMask=.07;rough=.85;
  #endif
  #ifdef ROAD
  float lip=variant<0.?0.:smoothstep(.30,.5,abs(coord.x-.5));
  float slush=texture2D(air,P.xz*.00115).g;
  snowMask=smoothstep(.41,.91,props.a*.44+fbm*.32+slush*.17+lip*.54+accumulation*.18);
  float rut=1.-smoothstep(.045,.126,abs(abs(coord.x-.5)-.196));
  wet=smoothstep(.47,.67,patchNoise.b*.29+texture2D(air,P.xz*vec2(.004,.0019)).r*.54+rut*.22)*(1.-snowMask);
  albedo*=mix(.67,.24,wet);rough=mix(rough,.095,wet);
  n=normalize(mix(n,base,wet*.88));
  #endif
  #ifdef ICE
  snowMask=.065;wet=.86;rough=.23+fbm*.14;albedo=mix(albedo,vec3(.35,.47,.56),.48);
  #endif
  #ifdef TREE
  snowMask*=.18;
  #endif
  vec3 snowColor=vec3(.78,.865,.98)*(.75+.31*fbm);
  #ifdef POWDER
  float slopeShade=1.-clamp(base.y,0.,1.);
  float grit=smoothstep(.49,.81,patchNoise.g*.34+fine.r*.46+iceGrain.g*.2);
  float exposed=smoothstep(.18,.69,P.y);
  snowColor*=.72+.29*exposed+.095*iceGrain.r+.068*dune;
  snowColor*=1.-min(.41,slopeShade*.87+grit*(.14+.15*exposed));
  snowColor=mix(snowColor,vec3(.39,.344,.302),grit*exposed*.26);
  snowColor*=tint; // Compacted tracks share the terrain displacement.
  #endif
  #ifdef SNOW
  snowColor*=mix(vec3(1.),albedo,.5);
  #endif
  #ifdef RUIN
  if(P.y<2.85&&P.z<268.)snowMask*=smoothstep(4.5,6.1,abs(P.x+365.));
  #endif
  if(schoolRoom||lunch||generating||postal||chemist||shop||hall)snowMask=0.;
  #ifdef CITIZEN
  snowMask=0.;rough=.84;n=base;
  #endif
  if(summer>.5){
   snowMask=0.;
   #if defined(POWDER) || defined(SNOW)
   vec3 blades=texture2D(air,P.xz*vec2(.105,.036)).rgb;
   float lawn=.46*fbm+.32*blades.r+.22*patchNoise.g;
   albedo=mix(vec3(.045,.098,.021),vec3(.23,.275,.065),smoothstep(.26,.73,lawn));
   albedo*=.72+.54*blades.b;
   #ifdef SNOW
   if(P.y>.06&&abs(P.x)<480.&&abs(P.z)<384.)albedo=tint*tint*(.16+.14*fbm);
   #endif
   rough=.94;
   #elif defined(ROAD)
   // The winter road texture includes white slush between the wheel tracks.
   // Keep its cracks and grit, with a tighter range of dry asphalt colours.
   float aggregate=clamp((img.r-.58)*.16,-.065,.038);
   albedo=vec3(.113,.108,.102)*( .76+.42*fbm)+vec3(aggregate-.012*rut);
   wet=0.;rough=.84;n=normalize(mix(base,n,.55));
   #elif defined(FOOTWAY)
   albedo*=vec3(.61,.58,.52);
   #endif
  }
  albedo=mix(albedo,snowColor,snowMask);
  metalness*=1.-snowMask;rough=mix(rough,.92,snowMask);
  vec2 slope=(patchNoise.gb-.5)*.11+(fine.gb-.5)*.06;
  n=normalize(mix(n,normalize(base+vec3(slope.x,0.,slope.y)),snowMask*.91));
 }
 float ndl=max(0.,dot(n,sun)),ndv=max(.001,dot(n,-ray));
 float lit=1.;
 if(!schoolRoom&&indoor<.5&&ndl>0.)lit=visibility(keyDepth,keyVP*vec4(P+base*.032,1.),.00015+.00036*(1.-ndl),invShadow);
 vec3 R=reflect(ray,n);
 vec3 fill=ambient*(.72+.28*n.y);
 vec3 radiance=indoor>.5?vec3(.107,.103,.106)*(1.-.86*blackout)+ambient*.075:fill+sunTint*ndl*lit;
 if(generating){
  vec3 q=P-vec3(-73.,0.,-266.);
  float bay=smoothstep(4.,8.,q.x);
  float nearCore=length(q.xz+vec2(25.,0.));
  float blue=exp(-abs(nearCore-7.)*.24)*(.9+.1*sin(clock*2.7));
  float wash=pow(max(0.,cos(q.x*1.0472)),6.);
  radiance=mix(vec3(.26,.35,.41),vec3(.64,.74,.72),bay)*(.89+.41*n.y+.16*wash);
  radiance+=vec3(.06,.68,1.3)*blue+vec3(.45,.24,.082)*exp(-abs(abs(q.z)-14.)*.53);
  if(q.y<.3)radiance*=.8+.17*sin(q.z*1.15);
 }
 if(postal){
  vec3 q=P-vec3(121.,0.,-263.);
  vec3 L=vec3(clamp(floor(q.x/4.29+.5),-2.,2.)*4.29,3.97,q.z<-.2?-2.48:q.z<4.14?2.11:6.17)-q;
  float shine=(.53+1.44*max(0.,dot(n,normalize(L))))/(1.+.129*dot(L,L));
  radiance=vec3(.39,.363,.302)+vec3(.92,.983,.94)*shine;
 }
 if(schoolRoom){
  vec3 q=P-vec3(${schoolX}.,0.,294.);
  q.y=mod(q.y,4.4);
  vec3 L=vec3(clamp(floor(q.x/5.+.5),-3.,3.)*5.,3.7,clamp(floor(q.z/4.),-2.,1.)*4.+2.)-q;
  float pool=(.52+1.24*max(0.,dot(n,normalize(L))))/(1.+.13*dot(L,L));
  radiance=radiance*.21+vec3(.39,.357,.293)+vec3(1.,.98,.879)*pool;
  if(P.x<23.||P.z<285.){
   vec3 lamp=vec3(mod(P.xz+2.,4.)-2.,P.y<8.5&&P.z<281.?7.1-P.y:3.64-q.y).xzy;
   float f=(.72+1.25*max(0.,dot(n,normalize(lamp))))/(1.+.045*dot(lamp,lamp));
   radiance=radiance*.26+(P.z<281.&&P.x>30.?vec3(.55,.78,.88):vec3(.86,.78,.67))*(.36+f);
  }
 }
 if(lunch){
  vec3 q=P-vec3(-213.,0.,-250.);
  vec3 L=vec3(clamp(floor(q.x/4.+.5),-2.,2.)*4.,3.54,clamp(floor(q.z/5.+.5),-1.,1.)*5.)-q;
  float pool=(.51+1.25*max(0.,dot(n,normalize(L))))/(1.+.113*dot(L,L));
  radiance=radiance*.26+vec3(1.,.865,.64)*(.39+pool);
 }
 if(chemist){
  vec3 q=P-vec3(35.,0.,-91.);
  vec3 L=vec3(clamp(floor(q.x/4.+.5),-2.,2.)*4.,3.4,q.z<-.79?-3.:1.42)-q;
  float pool=(.58+1.23*max(0.,dot(n,normalize(L))))/(1.+.118*dot(L,L));
  radiance=radiance*.31+vec3(.44,.408,.335)+vec3(.97,1.,1.02)*pool;
 }
 if(shop){
  vec2 nearest=mod(P.xz+vec2(29.15,-75.)+vec2(2.22,0.),vec2(4.44,4.66))-vec2(2.22,2.33);
  vec3 toLamp=vec3(-nearest.x,3.65-P.y,-nearest.y);
  float level=(.32+.92*max(0.,dot(n,normalize(toLamp))))/(1.+.077*dot(toLamp,toLamp));
  radiance=radiance*.42+vec3(1.,.945,.768)*(.34+level);
 }
 if(hall){
  vec3 q=P-vec3(38.,0.,119.);
  vec3 lamp=vec3(q.x> -1.86?1.4:-5.13,6.65,clamp(floor(q.z/10.36+.5),-1.,1.)*10.36)-q;
  float ceiling=(.52+max(0.,dot(n,normalize(lamp))))/(1.+.043*dot(lamp,lamp));
  float pool=exp(-.027*q.z*q.z-.023*(q.y-3.)*(q.y-3.))*smoothstep(3.,7.,q.x);
  float lower=smoothstep(.43,1.37,P.y);
  radiance=vec3(1.,.75,.48)*(.25+1.12*ceiling+pool*(.85+1.32*max(0.,-n.x)))*(.74+.26*lower);
 }
 vec3 spec=vec3(0.);
 float fresnel=.02+.98*pow(1.-ndv,5.);
 if(rough<.89||wet>.01){
  vec3 envLight=environment(R,rough);
  spec=envLight*mix(vec3(fresnel),albedo,metalness)*pow(1.-rough,2.)*(1.-wet);
  if(indoor<.5){
   float power=mix(220.,4.,rough*rough);
   spec+=sunTint*lit*pow(max(0.,dot(R,sun)),power)*(.025+wet*.38)*(1.-rough);
   if(wet>.01)spec+=mix(atmosphere(R),envLight,rough)*fresnel*wet*(1.-rough);
  }
 }else if(indoor>.5)radiance+=environment(n,.95)*.14;
 if(d<48.&&!hall&&!postal&&!generating){
  for(int i=0;i<16;i++){
   if(i>=8&&indoor<.5)break;
   vec3 L=lamps[i].xyz-P;
   float s=lamps[i].w,f=max(0.,1.-length(L)/(abs(s)+.0001));
   if(f>0.){
    vec3 col=s<0.?ambient*2.9:warmth*warmth;
    float incidence=max(0.,dot(normalize(L),n));
    radiance+=col*f*f*(indoor>.5?(.28+incidence*1.9):(.34+incidence*4.3));
    float specular=pow(max(0.,dot(normalize(L),R)),mix(78.,4.,rough));
    spec+=col*specular*f*(wet*5.7+.22*(1.-rough));
   }
  }
 }
 // Two overlapping pools, with a low cut-off and a longer central beam.
 // Only recover contrast on surfaces inside the beam. Leave the skyline,
 // mirrors and surrounding fog alone.
 if(headlamps.w>.5&&d<84.&&capture<.5){
  vec3 beam=P-headlamps.xyz;
  vec2 axis=vec2(-sin(headlamps.w-8.),-cos(headlamps.w-8.));
  float reach=dot(beam.xz,axis);
  if(reach>0.){
   float side=abs(dot(beam.xz,vec2(axis.y,-axis.x)));
   float spread=.48+.215*reach;
   float focus=abs(side-(.65+.045*reach))/spread;
   float core=1.-smoothstep(.15,1.3,focus);
   float shoulder=1.-smoothstep(.38,1.,side/(1.42+.59*reach));
   float height=1.-smoothstep(.26+.021*reach,.65+.119*reach,beam.y);
   float lobe=(.66*core+.34*shoulder)*height*smoothstep(.15,2.1,reach)
               *(1.-smoothstep(38.,80.,reach));
   float strike=.32+.68*max(0.,dot(n,-normalize(beam)));
   float mist=smoothstep(.008,.04,density);
   float intensity=lobe*lampPower*(1.+mist*.27)*mix(.57,1.,smoothstep(6.,31.,reach))/(1.+reach*reach*.0016);
   radiance+=vec3(1.,.809,.53)*strike*intensity*12.;
   fog*=1.-lobe*(.29+.42*mist);
  }
 }
 if(torch>.1){
  float cone=smoothstep(.86,.99,-normalize(mat3(viewMatrix)*ray).z);
  float mask=visibility(flashDepth,flashVP*vec4(P,1.),.00033,1./768.);
  radiance+=vec3(1.,.93,.77)*cone*mask*3.9/(1.+d*d*.055);
 }
  #ifdef CITIZEN
 // Soft reflected snow light and a fine cloth rim. Blank heads and
 // uncovered hands share a matte, desaturated finish.
 bool skinPart=variant<0.;
 n=base;
 albedo=pow(max(img.rgb*tint,vec3(.002)),vec3(skinPart?1.95:2.03));
 radiance+=vec3(.128,.114,.107)*(.8+.2*n.y);
 if(skinPart)radiance+=vec3(.108,.102,.099)*(.52+.48*max(0.,dot(base,-ray)));
 float edgeLight=pow(1.-clamp(dot(base,-ray),0.,1.),3.);
 spec=spec*.16+(.016+.034*max(0.,base.y))*edgeLight*(ambient+vec3(.16));
 if(variant>6.5&&variant<7.5)spec+=environment(R,.42)*(.021+.097*edgeLight);
 #endif
 vec3 color=albedo*radiance+spec;
 #ifdef RUIN
 // Shade the covered rooms, leaving the torn edge open to daylight.
 float edge=P.y<2.87?268.:P.y<5.62?265.:P.y<11.12?262.:259.;
 float cover=(1.-smoothstep(edge-3.,edge,P.z))*(1.-smoothstep(2.,6.,abs(P.x+365.)));
 if(P.y<13.8)color*=mix(1.,.55,cover);
 #endif
 if(snowMask>.42&&d<13.&&lit>.97&&ndl>.05&&indoor<.5){
  vec3 cell=floor(P/.03);
  vec3 facet=normalize(base+vec3(hash(cell),hash(cell+7.),hash(cell-2.))-.5);
  float glint=pow(max(dot(facet,normalize(sun-ray)),0.),360.);
  color+=sunTint*glint*3.*snowMask*(1.-smoothstep(6.,13.,d))*smoothstep(.15,.55,length(color));
 }
 if(indoor>.5&&inFlat>.5){
  // Low bounce near the skirting boards and soft contact under furniture.
  float occlusion=texture2D(roomMask,vec2(P.x/24.+.666667,.5-P.z/12.)).r;
  float floorBounce=smoothstep(.04,1.1,P.y);
  color*=mix(.56+.44*occlusion,1.,floorBounce);
  color*=.91+.09*smoothstep(0.,.35,P.y);
  #ifdef TWEED
  color+=radiance*albedo*.18*pow(1.-ndv,2.);
  #endif
  #ifdef VENEER
  color+=vec3(.029,.017,.007)*radiance;
  #endif
  #ifdef ENAMEL
  color+=environment(R,.25)*(.038+.16*fresnel);
  #endif
 }
 float luminous=0.;
 #ifdef WINDOW
 float pane=1.-smoothstep(.53,.78,img.r);
 vec3 reflection=environment(R,rough);
 color=mix(color,reflection*(.095+fresnel*.63)+albedo*.18,pane);
 if(indoor>.5){
  vec3 winterLight=atmosphere(normalize(vec3(ray.x,.08,ray.z)));
  color=mix(color,winterLight*(.48+img.b*.59)+reflection*.075,pane);
 }
 // Negative variants keep public-facing windows lit through daylight.
 float on=variant<0.?1.:smoothstep(variant,variant+.12,night);
 vec3 glow=mix(vec3(1.,.37,.092),vec3(1.,.76,.42),fract(abs(variant)*78.23));
 color+=on*glow*(1.15+img.r*4.1)*smoothstep(.18,.32,img.b);
 color=mix(color,ambient*1.18,frost*.68);
 luminous=on;
 #endif
 #ifdef FASCIA
 color+=albedo*night*.65;
 #endif
 #ifdef BULB
 luminous=blackout>.5||variant==99.?0.:max(indoor,night);
 color+=tint*tint*luminous*11.;
 luminous*=1.-indoor;
 #endif
  if(upheaval>0.){
  vec2 offset=P.xz-vec2(-73.,-266.);
  float radius=length(offset);
  float lag=upheaval-radius/43.;
  float hit=smoothstep(-.05,.82,lag);
  float front=exp(-abs(lag)*1.45);
  vec3 source=normalize(vec3(-offset.x,36.-P.y,-offset.y));
  float shine=max(0.,dot(normalize(N),source));
  float light=exp(-upheaval*.8)*13.+front*1.5;
  float soot=.165+.075*sin(P.x*.73+P.z*.14)*sin(P.y*1.6+P.z*.63);
  color=mix(color,soot*(color*.53+vec3(dot(color,vec3(.24,.62,.14)))*vec3(.68,.53,.45)),hit);
  color+=(.07+min(color,vec3(.9)))*light*(shine+.097)*vec3(1.,.345,.068);
  color+=vec3(.096,.048,.024)*front;
  luminous*=1.-hit;
 }


 if(indoor<.5)color=mix(color,atmosphere(ray),fog);if(upheaval>0.)color=mix(color,color*vec3(.69,.46,.32),smoothstep(4.,11.,upheaval));
 gl_FragColor=vec4(color,luminous*(1.-fog));
}`;
const white=fleck,materials=new Map();
// Texture labels which don't select a shader branch can share a compiled program.
const shaderModes=new Set((vertex+fragment).match(/[A-Z][A-Z_0-9]+/g));
const unlitModes=new Set(['CABIN','SYNOPTIC','GLOW','PANE','SHADOW','DAYLIGHT','CROSS','CABINETGLASS','SHOPGLASS','SCONCE','TUBE','GRIDLIGHT','SCOPES']);
function material(t=white,mode='NORMAL',grid=1){
 const key=t.uuid+mode;
 if(!materials.has(key)){
  const glow=mode==='GLOW',transparent=glow||mode==='SHADOW'||mode==='PANE';
  const m=new T.ShaderMaterial({uniforms:{...U,tex:uni(t),finishMap:unlitModes.has(mode)?uni(null):reliefUniform(t,mode)},defines:{[shaderModes.has(mode)?mode:'NORMAL']:1,GRID:grid},
   vertexShader:vertex,fragmentShader:fragment,transparent,depthWrite:!transparent,
   blending:glow?T.AdditiveBlending:T.NormalBlending,side:T.FrontSide});
  materials.set(key,m);m.key=key;
 }
 return materials.get(key);
}
const pane=material(fleck,'PANE'),plain=material(), panels=material(panelTex,'PANEL',4),glass=material(glassTex,'WINDOW',4),
 snow=material(snowTex,'SNOW'),road=material(roadTex,'ROAD'),iron=material(fleck,'METAL'),bark=material(birchTex,'TREE'),
 shade=material(radial(true),'SHADOW'),halo=material(radial(false),'GLOW'),bulb=material(white,'BULB'),ice=material(snowTex,'ICE');
// Resolve the last depth ties on distant window panes, without biasing walls.
glass.polygonOffset=true;glass.polygonOffsetUnits=-1;
const powder=material(snowTex,'POWDER'),footway=material(snowTex,'FOOTWAY'),
 curbstone=material(fleck,'KERB'),stripe=material(fleck,'PAINTLINE');
const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),pole=new T.CylinderGeometry(.5,.5,1,10),
 round=new T.SphereGeometry(.5,10,7), mound=new T.IcosahedronGeometry(.5,1);
// Concentrate panel vertices at the bevel, keeping distant batches light.
const slab=new T.PlaneGeometry(1,1,6,6),joints=[0,.014,.036,.5,.964,.986,1];
for(let i=0;i<49;i++){
 const u=joints[i%7],v=1-joints[Math.floor(i/7)];
 slab.attributes.uv.setXY(i,u,v);slab.attributes.position.setXYZ(i,u-.5,v-.5,0);
}
const paving=new Map();
function pavingMesh(length){
 const divisions=Math.max(12,Math.ceil(length*1.35));
 if(!paving.has(divisions))paving.set(divisions,new T.PlaneGeometry(1,1,12,divisions));
 return paving.get(divisions);
}
const dummy=new T.Object3D(),rot=new T.Quaternion(),up=new V(0,1,0),dir=new V();
let build,group,detail=0,ox=0,oz=0,angle=0,cs=1,sn=0;
function world(s){return {scene:s,groups:[],batches:new Map(),boxes:[],doors:[],lights:[],hums:[],steam:[],owned:[]}}
const town=world(scene);
function zone(x,z,r=32,h=8){
 group={sphere:new T.Sphere(new V(x,h,z),r),range:r,layers:[false,false],parts:new Map()};
 build.groups.push(group);detail=0;origin(x,z);
}
function origin(x=0,z=0,a=0){ox=x;oz=z;angle=a;cs=Math.cos(a);sn=Math.sin(a)}
function local(x,z,a,fn){
 const X=ox,Z=oz,A=angle;origin(X+x*cs+z*sn,Z+z*cs-x*sn,A+a);fn();origin(X,Z,A);
}
function instancePart(geo,mat,detail){
 const key=geo.id*100000+mat.id*2+detail;
 let part=group.parts.get(key);
 if(!part){
  let batch=build.batches.get(key);
  if(!batch){batch={geo,mat,parts:[],size:0,dirty:true};build.batches.set(key,batch)}
  part={batch,layer:detail,group,matrices:[],colors:[],info:[]};
  batch.parts.push(part);group.parts.set(key,part);
 }
 return part;
}
function put(geo,mat,c,x,y,z,w,h,d,a=0,b=0,index=0,value=1,u=1,v=1,axis=null){
 if(geo===quad&&mat===panels)geo=slab;
 if(geo===quad&&mat===road)geo=pavingMesh(h);
 if(build===town&&(mat===plain||mat===panels)&&(c===metal||c===rust||c===0x407176||c===0x656261||c===0x292a2a||c===0x743c2e||c===0x506660||c===0x504139||c===0x927969))mat=iron;
 const part=instancePart(geo,mat,detail);
 dummy.position.set(ox+x*cs+z*sn,y+schoolY,oz+z*cs-x*sn);
 dummy.scale.set(w,h,d);
 if(axis)dummy.quaternion.setFromAxisAngle(up,angle).multiply(axis);
 else dummy.rotation.set(b,angle+a,0,'YXZ');
 dummy.updateMatrix();
 const m=dummy.matrix.elements;
 for(let i=0;i<16;i++)part.matrices.push(m[i]);
 part.colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);
 part.info.push(u,v,index,value);part.batch.size++;
}
const whiteC=0xffffff,metal=0x494948,rust=0x904933,wood=0x80553e;
function box(x,y,z,w,h,d,c,mat=plain,a=0,b=0){put(cube,mat,c,x,y,z,w,h,d,a,b)}
function face(x,y,z,w,h,c,mat=plain,a=0,i=0,t=1,u=1,v=1){put(quad,mat,c,x,y,z,w,h,1,a,0,i,t,u,v)}
function floor(x,y,z,w,d,c,mat=plain,u=1,v=1,t=1){put(quad,mat,c,x,y,z,w,d,1,0,-Q,0,t,u,v)}
function cyl(x,y,z,w,h,c,mat=plain,b=0){put(pole,mat,c,x,y,z,w,h,w,0,b)}
function ball(x,y,z,w,h,d,c,mat=plain){put(round,mat,c,x,y,z,w,h,d)}
function bar(x,y,z,X,Y,Z,w,c=metal,mat=plain){
 dir.set(X-x,Y-y,Z-z);let l=dir.length();rot.setFromUnitVectors(up,dir.normalize());
 put(pole,mat,c,(x+X)/2,(y+Y)/2,(z+Z)/2,w,l,w,0,0,0,1,1,1,rot);
}
function ao(x,z,w,d,y=.034,t=.8){floor(x,y,z,w,d,whiteC,shade,1,1,t)}
function sign(x,y,z,w,h,name,bg,ink,a=0){face(x,y,z,w,h,whiteC,material(lettering(name,bg,ink)),a)}
function solid(x,z,w,d,y=0,h=80){
 const X=ox+x*cs+z*sn,Z=oz+z*cs-x*sn,W=(Math.abs(cs*w)+Math.abs(sn*d))/2,D=(Math.abs(sn*w)+Math.abs(cs*d))/2;
 if(group.schoolLevel!==undefined){y+=schoolY;h=Math.min(4.22,h)}
 const bounds={l:X-W,r:X+W,b:Z-D,f:Z+D,y,top:y+h};
 if((group.station||group.grocerBins)&&Math.abs(cs*sn)>1e-6)Object.assign(bounds,{cx:X,cz:Z,hw:w/2,hd:d/2,cos:cs,sin:sn});
 build.boxes.push(bounds);
}
function light(x,y,z,s,glow=0,flicker=false){
 build.lights.push({x:ox+x*cs+z*sn,y,z:oz+z*cs-x*sn,s,flicker});
 if(glow)face(x,y,z,glow,glow,whiteC,halo,0,0,.76);
}
function door(x,y,z,a,type,id){
 build.doors.push({x:ox+x*cs+z*sn,y,z:oz+z*cs-x*sn,a:a+angle,type,id});
}
function makeBatch(w,b,empty=false){
  // Permanent batches share static vertices. Only their instance data differs.
  const g=w===town||w.rear?new T.BufferGeometry():b.geo.clone();
  if(w===town||w.rear){
   g.setIndex(b.geo.index);
   for(const name in b.geo.attributes)g.setAttribute(name,b.geo.attributes[name]);
   g.setDrawRange(b.geo.drawRange.start,b.geo.drawRange.count);
  }
  const m=b.mesh=new T.InstancedMesh(g,b.mat,empty?0:b.size);
  // These batches already store world transforms in their instance buffers.
  m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;
  if(empty)m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(b.size*16),16);
  m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(b.size*3),3);
  b.info=new T.InstancedBufferAttribute(new Float32Array(b.size*4),4);g.setAttribute('info',b.info);
  // Frustum test per spatial group, before packing the visible instance ranges.
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);
  b.info.setUsage(T.DynamicDrawUsage);
  m.frustumCulled=false;w.scene.add(m);
  if(!b.mat.transparent&&!b.mat.defines.BULB)m.layers.enable(1);
   }
// Keep the GPU allocations from the furnished boot samples. Only empty
// meshes are shared, never a room's transforms, materials or gameplay state.
const roomBuffers=new Map();
let pooledRoomBytes=0;
function releaseRoomBatch(b){
 const m=b.mesh;
 if(!m.roomBytes||pooledRoomBytes+m.roomBytes>32*1024*1024)return false;
 let pool=roomBuffers.get(b.geo);
 if(!pool)roomBuffers.set(b.geo,pool=[]);
 if(pool.length>=48)return false;
 m.removeFromParent();m.count=0;m.material=plain;
 pooledRoomBytes+=m.roomBytes;
 pool.push(m);
 return true;
}
function roomBatch(w,b){
 const pool=roomBuffers.get(b.geo);
 let best=-1;
 if(pool)for(let i=0;i<pool.length;i++){
  const capacity=pool[i].instanceMatrix.count;
  if(capacity>=b.size&&(best<0||capacity<pool[best].instanceMatrix.count))best=i;
 }
 if(best<0){
  const size=b.size;
  b.size=2**Math.ceil(Math.log2(Math.max(8,size)));
  makeBatch(w,b,true);
  b.size=size;
  const g=b.mesh.geometry;
  b.mesh.roomBytes=b.mesh.instanceMatrix.count*92+(g.index?.array.byteLength||0);
  for(const a of Object.values(g.attributes))if(a!==b.info)b.mesh.roomBytes+=a.array.byteLength;
 }else{
  const m=b.mesh=pool.splice(best,1)[0];
  pooledRoomBytes-=m.roomBytes;
  m.material=b.mat;m.layers.set(0);
  if(!b.mat.transparent&&!b.mat.defines.BULB)m.layers.enable(1);
  b.info=m.geometry.attributes.info;
  w.scene.add(m);
 }
 b.mesh.visible=true;b.mesh.count=b.size;b.mesh.boundingSphere=null;
}
function seal(w){
 for(const b of w.batches.values()){
  if(w===inside)roomBatch(w,b);else makeBatch(w,b);
  for(const p of b.parts){
   p.matrices=new Float32Array(p.matrices);p.colors=new Float32Array(p.colors);p.info=new Float32Array(p.info);
  }
 }
 w.list=Array.from(w.batches.values());
}
async function sealBoot(w){
 for(const b of w.batches.values()){
  await bootSlice('Геометрия города',.676);
  makeBatch(w,b,true);
  for(const p of b.parts){
   p.matrices=new Float32Array(p.matrices);p.colors=new Float32Array(p.colors);p.info=new Float32Array(p.info);
   if(performance.now()>=bootSliceEnd)await bootSlice('Геометрия города',.676);
  }
 }
 w.list=Array.from(w.batches.values());
}
const frustum=new T.Frustum(),vp=new T.Matrix4();
function uploadInstances(attr,n,start=0){
 attr.clearUpdateRanges();attr.addUpdateRange(start*attr.itemSize,(n-start)*attr.itemSize);attr.needsUpdate=true;
}
function cull(w,cam=camera,exclude=0){
 const eye=cam.position;
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 for(let i=0;i<w.groups.length;i++){
  const g=w.groups[i],s=g.sphere;
  const d=Math.max(0,Math.sqrt((eye.x-s.center.x)**2+(eye.z-s.center.z)**2)-g.range);
  const eligible=(!g.stock||d<14&&(!g.school||Math.abs(eye.y-s.center.y)<4.35))&&(g.renewed===undefined||g.renewed===!!g.site.renewed)&&(!g.site?.down||g.site.assembling)&&(!g.mode||g.mode===(selectedMode||'story'))&&(!g.school||inSchool(eye.x,eye.z))&&(!g.station||inStation(eye.x,eye.z))&&(!g.postHall||inPost(eye.x,eye.z))&&(!g.auditorium||inHall(eye.x,eye.z))&&(!g.vehicle||g.vehicle!==driving)&&g.host!==exclude&&d<(U.upheaval.value> -5.&&U.upheaval.value<20.?430:g.horizon?470:w.rear?156:250);
  const inView=eligible&&frustum.intersectsSphere(s);
  if(w===town){g.nearSun=eligible&&(inView||d<111);g.closeSun=d<80}
  const visible=inView||eligible&&w===town&&d<6;
  for(let k=0;k<2;k++){
   let on=visible&&(k===0||d<80);
   if(g.layers[k]!==on){g.layers[k]=on;for(const p of g.parts.values())if(p.layer===k)p.batch.dirty=true}
  }
 }
 for(let j=0;j<w.list.length;j++){
  const b=w.list[j];if(!b.dirty)continue;
  if(!b.mesh)makeBatch(w,b);
  const m=b.mesh;let n=0,firstChanged=Infinity,lastChanged=0;
  // Only rewrite groups whose packed position or vehicle transform changed.
  for(let i=0;i<b.parts.length;i++){
   const p=b.parts[i];
   if(!p.group.layers[p.layer]){p.slot=-1;continue}
   const end=n+p.colors.length/3;
   if(p.slot!==n||p.revision!==p.group.vehicle?.revision){
    m.instanceMatrix.array.set(p.matrices,n*16);m.instanceColor.array.set(p.colors,n*3);b.info.array.set(p.info,n*4);
    if(p.unpowered)for(let k=n*4+3;k<end*4;k+=4)b.info.array[k]=99;
    p.slot=n;p.revision=p.group.vehicle?.revision;
    firstChanged=Math.min(firstChanged,n);lastChanged=end;
   }
   n=end;
  }
  m.count=n;m.visible=n>0;b.dirty=false;
  if(lastChanged){
   uploadInstances(m.instanceMatrix,lastChanged,firstChanged);
   uploadInstances(m.instanceColor,lastChanged,firstChanged);
   uploadInstances(b.info,lastChanged,firstChanged);
  }
 }
}
