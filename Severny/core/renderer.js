// 13 · Linear HDR pipeline. Alpha of the opaque scene marks light emitters.
// All intermediate buffers stay on the GPU, including the exposure history.
const screen=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const screenMesh=new T.Mesh(new T.PlaneGeometry(2,2));screenMesh.frustumCulled=false;screen.add(screenMesh);
const fullVertex=`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`;
function pass(code,uniforms){
 return new T.ShaderMaterial({vertexShader:fullVertex,fragmentShader:code,uniforms,depthTest:false,depthWrite:false,toneMapped:false});
}
function blit(shader,dest){
 screenMesh.material=shader;renderer.setRenderTarget(dest);renderer.render(screen,screenCam);
}
function buffer(w=1,h=1,type=T.HalfFloatType,depth=false){
 const rt=new T.WebGLRenderTarget(w,h,{type,depthBuffer:depth});
 if(depth)rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 return rt;
}
function renderBuffers(){return {hdr:buffer(1,1,T.HalfFloatType,true),occluded:buffer(),bloomA:buffer(),bloomB:buffer(),graded:buffer(1,1,T.UnsignedByteType)}}
const qualityBuffers=Array.from({length:5},renderBuffers);
let {hdr,occluded,bloomA,bloomB,graded}=qualityBuffers[0];
const skyRT=buffer(512,256),paintSky=pass(skyEquation,U);
skyRT.texture.mapping=T.EquirectangularReflectionMapping;
skyRT.texture.wrapS=T.RepeatWrapping;U.skyMap.value=skyRT.texture;
const pmrem=new T.PMREMGenerator(renderer),probeRT=new T.WebGLCubeRenderTarget(64,{type:T.HalfFloatType});
const probeCam=new T.CubeCamera(.08,38,probeRT);
// Only one interior is active. Refill its filtered reflection target in place.
let indoorProbe=null;
let phase=-1,skyTick=-10,outsideMap=null;
function setProbe(rt,world){
 world.scene.environment=rt.texture;
 U.env.value=rt.texture;
 U.probeSize.value.set(1/rt.width,1/rt.height,Math.log2(rt.height)-2);
}
function atmosphereProbe(w){
 const edge=daylightEdge();
 const key=100*U.summer.value+(wx.age<20?wx.from:wx.to)*10+(edge< -1.3?0:edge<-.5?1:edge<.4?2:edge<1.6?3:4)+(hour<12.75?50:0);
 if(time-skyTick>.35||(!inside&&phase!==key)){
  blit(paintSky,skyRT);skyTick=time;
  renderer.setRenderTarget(null);
 }
 if(w===town){
  if(phase!==key){
   // Sky resolution is constant. Keep the filtered target and its GPU storage.
   outsideMap=pmrem.fromEquirectangular(skyRT.texture,outsideMap);phase=key;
  }
  setProbe(outsideMap,w);
 }else if(!w.probe){
  // Capture before assigning the new map so indirect light cannot feed back.
  U.capture.value=1;probeCam.position.copy(camera.position);
  probeCam.update(renderer,w.scene);U.capture.value=0;
  w.probe=indoorProbe=pmrem.fromCubemap(probeRT.texture,indoorProbe);setProbe(w.probe,w);
 }
}
// Independent depth passes keep the directional shadow stable as the view rotates.
// Only solid casters occupy layer one. The sky, floating flakes and glows never do.
const keyCam=new T.OrthographicCamera(-48,48,48,-48,.1,310),torchCam=new T.PerspectiveCamera(68,1,.045,44);
const sunShadows=[buffer(2048,2048,T.UnsignedByteType,true),buffer(1024,1024,T.UnsignedByteType,true)],torchShadow=buffer(768,768,T.UnsignedByteType,true);
let sunShadow=sunShadows[0];
const caster=new T.MeshDepthMaterial({side:T.DoubleSide});
caster.colorWrite=false;keyCam.layers.set(2);torchCam.layers.set(1);
U.keyDepth.value=sunShadow.depthTexture;U.flashDepth.value=torchShadow.depthTexture;
const shadowCenter=new V(900,0,0),shadowAim=new V();
let shadowTime=-1,shadowTier=-1;
// Pack only transforms for directional depth. The colour pass can then cull
// anything outside the view without losing shadows from behind the camera.
const sunBatches=[],lightVolume=new T.Frustum(),lightVP=new T.Matrix4();
async function prepareSun(){
 const shapes=new Map();
 for(const b of town.list){
  await bootSlice('Подготовка теней',.915);
  if(!(b.mesh.layers.mask&2))continue;
  let band=shapes.get(b.geo);
  if(!band){band={parts:[],capacity:0};shapes.set(b.geo,band)}
  band.parts.push(...b.parts);band.capacity+=b.size;
 }
 for(const [shape,band] of shapes){
  await bootSlice('Подготовка теней',.915);
  const m=band.mesh=new T.InstancedMesh(shape,caster,0);
  m.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(band.capacity*16),16);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);
  m.count=0;m.visible=false;m.frustumCulled=false;m.layers.set(2);
  m.matrixAutoUpdate=false;scene.add(m);sunBatches.push(band);
 }
}
function packSun(cam){
 lightVolume.setFromProjectionMatrix(lightVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 for(const g of town.groups)g.sunlit=g.nearSun&&lightVolume.intersectsSphere(g.sphere);
 for(const band of sunBatches){
  const m=band.mesh;let n=0,lo=Infinity,hi=0;
  for(const p of band.parts){
   if(!p.group.sunlit||p.layer&&!p.group.closeSun){p.sunSlot=-1;continue}
   const end=n+p.matrices.length/16;
   if(p.sunSlot!==n||p.sunRevision!==p.group.vehicle?.revision){
    m.instanceMatrix.array.set(p.matrices,n*16);
    p.sunSlot=n;p.sunRevision=p.group.vehicle?.revision;
    lo=Math.min(lo,n);hi=end;
   }
   n=end;
  }
  m.count=n;m.visible=n>0;
  if(hi)uploadInstances(m.instanceMatrix,hi,lo);
 }
}
function depthPass(w,cam,dest,matrix){
 if(w===town){cam.updateMatrixWorld();if(cam===keyCam)packSun(cam);treesFor(cam)}
 w.scene.overrideMaterial=caster;renderer.setRenderTarget(dest);renderer.render(w.scene,cam);
 matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 w.scene.overrideMaterial=null;
}
function shadows(w,pos=player){
 const travel=(pos.x-shadowCenter.x)**2+(pos.z-shadowCenter.z)**2;
 // At high refresh, stagger the two secondary town passes by one frame.
 // Large movements, a new tier or a stale shadow still refresh immediately.
 const stagger=driving&&refreshBudget<8&&mirrorDue()&&travel<10&&time-shadowTime<.45;
 if(w===town&&(shadowTier!==tier||!stagger&&(time-shadowTime>.43||travel>6))){
  if(shadowTier!==tier){
   const n=tier>1?1024:2048;
   sunShadow=sunShadows[tier>1?1:0];U.keyDepth.value=sunShadow.depthTexture;U.invShadow.value=1/n;shadowTier=tier;
  }
  shadowCenter.set(Math.round(pos.x),6,Math.round(pos.z));
  shadowAim.copy(shadowCenter).addScaledVector(U.sun.value,160);
  keyCam.position.copy(shadowAim);keyCam.lookAt(shadowCenter);
  depthPass(w,keyCam,sunShadow,U.keyVP.value);shadowTime=time;
 }
 if(flash&&!driving&&(w!==town||!inside)){
  torchCam.position.copy(camera.position);torchCam.translateY(-.115);torchCam.quaternion.copy(camera.quaternion);
  depthPass(w,torchCam,torchShadow,U.flashVP.value);
 }
}
const meter=buffer(16,16),history=[buffer(),buffer()];
meter.texture.generateMipmaps=true;meter.texture.minFilter=T.LinearMipmapLinearFilter;
const FX={
 src:uni(hdr.texture),depthImage:uni(hdr.depthTexture),aoImage:uni(occluded.texture),clipNear:uni(camera.near),
 scenePixel:uni(new T.Vector2()),aoPixel:uni(new T.Vector2()),bloomPixel:uni(new T.Vector2()),
 inverseFocal:uni(new T.Vector2()),bloom:uni(bloomA.texture),inputImage:uni(null),axis:uni(new T.Vector2()),
 previous:uni(null),exposure:uni(null),meter:uni(meter.texture),rate:uni(1),
 toneMappingExposure:uni(1),grade:uni(graded.texture),quality:U.quality,clock:U.clock,indoor:U.indoor
};
const shared=`
 varying vec2 st;
 uniform sampler2D src;
 uniform highp sampler2D depthImage;
 uniform vec2 scenePixel,aoPixel,inverseFocal;
 uniform float quality;
 uniform float clipNear;
 float viewZ(float depth){return clipNear*620./(620.*(1.-depth)+clipNear*depth);}
 float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`;
const ambientPass=pass(shared+`
 // At half resolution st falls on depth texel boundaries. Fetch exact
 // neighbours and reconstruct every point at its actual pixel centre.
 vec3 pointAt(ivec2 p){
  float z=viewZ(texelFetch(depthImage,p,0).r);
  vec2 uv=(vec2(p)+.5)*scenePixel;
  return vec3((uv*2.-1.)*z*inverseFocal,-z);
 }
 void main(){
  ivec2 size=textureSize(depthImage,0);
  ivec2 p=clamp(ivec2(gl_FragCoord.xy*(vec2(size)*aoPixel)),ivec2(1),size-2);
  vec3 center=pointAt(p);
  float z=-center.z;
  if(z>75.){gl_FragColor=vec4(1.,z,0.,1.);return;}
  vec3 dx=pointAt(p+ivec2(1,0))-center;
  vec3 dy=pointAt(p+ivec2(0,1))-center;
  vec3 ax=center-pointAt(p-ivec2(1,0));
  vec3 ay=center-pointAt(p-ivec2(0,1));
  vec3 n=normalize(cross(abs(dx.z)<abs(ax.z)?dx:ax,abs(dy.z)<abs(ay.z)?dy:ay));
  float a=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
  vec2 dir=vec2(cos(a),sin(a));
  float samples=quality>.5?(quality>1.5?4.:6.):10.;
  float occ=0.;
  for(int i=0;i<10;i++){
   if(float(i)>=samples)break;
   vec2 offset=dir*(float(i)+1.)/samples*min(vec2(.13),.44/(z*inverseFocal));
   ivec2 tap=p+ivec2(round(offset*vec2(size)));
   vec3 delta=pointAt(clamp(tap,ivec2(0),size-1))-center;
   float len=length(delta);
   occ+=max(0.,dot(n,delta)/(len+.0001)-.13)*(1.-smoothstep(.06,1.05,len));
   dir=mat2(-.737,.676,-.676,-.737)*dir;
  }
  gl_FragColor=vec4(1.-min(.36,occ*.92/samples)*(1.-smoothstep(42.,75.,z)),z,0.,1.);
 }`,FX);
const extract=pass(shared+`
 uniform vec2 bloomPixel;
 void main(){
  vec3 sum=vec3(0.);float count=0.;
  for(int j=0;j<4;j++){
   vec2 uv=st+vec2(j%2,j/2)*bloomPixel*.5-bloomPixel*.25;
   vec4 c=texture2D(src,uv);
   float lum=max(max(c.r,c.g),c.b);
   float weight=1./(1.+.21*luminance(c.rgb));
   sum+=c.rgb*c.a*smoothstep(1.47,3.8,lum)*weight;
   count+=weight;
  }
  gl_FragColor=vec4(sum/count,1.);
 }`,FX);
const spread=pass(`
 varying vec2 st;uniform sampler2D inputImage;uniform vec2 axis;uniform float quality;
 void main(){
  vec3 c=texture2D(inputImage,st).rgb*.227;
  c+=(texture2D(inputImage,st+1.385*axis).rgb+texture2D(inputImage,st-1.385*axis).rgb)*.3162;
  if(quality<1.5)c+=(texture2D(inputImage,st+3.23*axis).rgb+texture2D(inputImage,st-3.23*axis).rgb)*.07027;
  else c*=1.164;
  gl_FragColor=vec4(c,1.);
 }`,FX);
const measure=pass(shared+`
 void main(){
  vec3 c=texture2D(src,st).rgb;
  gl_FragColor=vec4(log2(clamp(luminance(c),.012,2.4)),0.,0.,1.);
 }`,FX);
const adapt=pass(`
 varying vec2 st;uniform sampler2D previous,meter;uniform float rate;
 void main(){
  float avg=exp2(textureLod(meter,vec2(.5),4.).r);
  float exposure=clamp(.39/pow(max(avg,.01),.61),.74,1.56);
  float last=texture2D(previous,vec2(.5)).r;
  gl_FragColor=vec4(mix(last,exposure,rate),0.,0.,1.);
 }`,FX);
const gradePass=pass(shared+`
 #include <tonemapping_pars_fragment>
 uniform sampler2D aoImage,bloom,exposure;
 uniform float indoor;
 void main(){
  float z=viewZ(texture2D(depthImage,st).r);
  vec2 pixel=st/aoPixel-.5;
  vec2 f=fract(pixel);
  float ao=.0001,weight=.0001;
  for(int j=0;j<4;j++){
   vec2 stepXY=vec2(j%2,j/2);
   vec2 pair=texture2D(aoImage,(floor(pixel)+stepXY+.5)*aoPixel).rg;
   vec2 w=mix(1.-f,f,stepXY);
   float b=w.x*w.y/(1.+abs(z-pair.g)*32./max(1.,z*.13));
   ao+=pair.r*b;weight+=b;
  }
  vec3 c=texture2D(src,st).rgb*(ao/weight)+texture2D(bloom,st).rgb*.19;
  c*=texture2D(exposure,vec2(.5)).r;
  c=${T.AgXToneMapping!==undefined?'AgXToneMapping':'ACESFilmicToneMapping'}(max(c,vec3(0.)));
  c=mix(vec3(luminance(c)),c,1.17);
  c=(c-.18)*1.06+.176;
  c+=vec3(.0,.001,.004)*(1.-smoothstep(.03,.38,luminance(c)))*(1.-indoor);
  gl_FragColor=vec4(sRGBTransferOETF(vec4(max(c,vec3(0.)),1.)).rgb,1.);
 }`,FX);
const finishPass=pass(`
 varying vec2 st;
 uniform vec2 scenePixel;uniform float clock;uniform sampler2D grade;
 float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
 float rnd(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
  vec2 x=vec2(scenePixel.x,0.),y=vec2(0.,scenePixel.y);
  vec3 m=texture2D(grade,st).rgb;
  vec3 a=texture2D(grade,st-x-y).rgb,b=texture2D(grade,st+x-y).rgb;
  vec3 c=texture2D(grade,st-x+y).rgb,d=texture2D(grade,st+x+y).rgb;
  float lo=min(lum(m),min(min(lum(a),lum(b)),min(lum(c),lum(d))));
  float hi=max(lum(m),max(max(lum(a),lum(b)),max(lum(c),lum(d))));
  vec3 result=m;
  if(hi-lo>max(.043,hi*.105)){
   vec2 dir=vec2(lum(c+d-a-b),lum(a+c-b-d));
   float reduction=max(.008,lum(a+b+c+d)*.033);
   dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+reduction),-6.,6.)*scenePixel;
   vec3 one=.5*(texture2D(grade,st-dir/6.).rgb+texture2D(grade,st+dir/6.).rgb);
   vec3 two=.5*one+.25*(texture2D(grade,st-dir*.5).rgb+texture2D(grade,st+dir*.5).rgb);
   result=lum(two)<lo||lum(two)>hi?one:two;
  }
  result+=clamp((m-(a+b+c+d)*.25)*.14,-.024,.024);
  float grain=rnd(gl_FragCoord.xy+fract(clock*.723)*231.)-.5;
  float dither=(rnd(gl_FragCoord.yx)-.5)/255.;
  gl_FragColor=vec4(result+grain*.021+dither,1.);
 }`,FX);
let tier=refreshBudget<8?3:refreshBudget<12?1:0,frameDelta=0,historyIdx=0,first=true,avgFrame=refreshBudget,frames=0;
const size=new T.Vector2(),scales=[1,.88,.77,.65,.53];
function sizeBuffers(index){
 renderer.getDrawingBufferSize(size);
 const w=Math.ceil(size.x*scales[index]),h=Math.ceil(size.y*scales[index]);
 const down=index>1?3:2,blur=index>1?5:index===1?4:3;
 const b=qualityBuffers[index];
 b.hdr.setSize(w,h);b.graded.setSize(w,h);
 b.occluded.setSize(Math.ceil(w/down),Math.ceil(h/down));
 b.bloomA.setSize(Math.ceil(w/blur),Math.ceil(h/blur));b.bloomB.setSize(b.bloomA.width,b.bloomA.height);
}
function selectRenderQuality(){
 ({hdr,occluded,bloomA,bloomB,graded}=qualityBuffers[tier]);
 FX.src.value=hdr.texture;FX.depthImage.value=hdr.depthTexture;FX.aoImage.value=occluded.texture;
 FX.bloom.value=bloomA.texture;FX.grade.value=graded.texture;
 FX.bloomPixel.value.set(1/bloomA.width,1/bloomA.height);
 FX.aoPixel.value.set(1/occluded.width,1/occluded.height);
 FX.scenePixel.value.set(1/hdr.width,1/hdr.height);U.quality.value=tier;
 FX.inverseFocal.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
}
resizePipeline=()=>{for(let i=0;i<qualityBuffers.length;i++)sizeBuffers(i);selectRenderQuality()};
resizePipeline();
function adjustQuality(ms){
 if(document.hidden||fading||ms<=0)return;
 avgFrame+=.052*(Math.min(ms,65)-avgFrame);
 if(++frames<65)return;
 if(avgFrame>refreshBudget*1.2&&tier<scales.length-1)tier++;
 // Avoid repeated full framebuffer reallocations when driving between
 // crowded and quiet streets. Recover resolution once the car stops.
 else if(avgFrame<refreshBudget*1.035&&tier>0&&frames>Math.ceil(10000/refreshBudget)&&(!driving||Math.abs(speed)<.5))tier--;
 else return;
 frames=0;avgFrame=refreshBudget;selectRenderQuality();
}
// Window portal. Render once for all visible bays with a camera whose local
// origin is registered to the resident's landing, elevation and facade.
// Clear depth only, then draw the rooms over the courtyard in the same HDR target.
const outsideCam=new T.PerspectiveCamera(),facadeOrigin=new V(),roomWarmth=new V();
const projectedBay=new T.Box3(),bayBounds=new T.Box3();
const windowView=new T.Frustum(),windowVP=new T.Matrix4();
function apartmentWindowVisible(){
 if(!inside?.bays?.length)return false;
 windowView.setFromProjectionMatrix(windowVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 return inside.bays.some(b=>windowView.intersectsBox(b));
}
function windowArea(room){
 // Use the room camera before culling resets vp for the outside camera.
 // Projection across the near plane is unbounded, so keep the full view there.
 bayBounds.makeEmpty();
 for(const bay of room.bays){
  if(!frustum.intersectsBox(bay))continue;
  if(frustum.planes[5].intersectsBox(bay))return true;
  bayBounds.union(projectedBay.copy(bay).applyMatrix4(vp));
 }
 if(bayBounds.isEmpty())return false;
 const {min,max}=bayBounds,w=hdr.width,h=hdr.height;
 const x=Math.max(0,Math.floor((min.x+1)*w*.5)-2),y=Math.max(0,Math.floor((min.y+1)*h*.5)-2);
 const r=Math.min(w,Math.ceil((max.x+1)*w*.5)+2),t=Math.min(h,Math.ceil((max.y+1)*h*.5)+2);
 if(r<=x||t<=y)return false;
 hdr.scissor.set(x,y,r-x,t-y);
 hdr.scissorTest=true;
 return true;
}
function prepareOutsideCamera(){
 const p=facadePoint(flat,camera.position.x,camera.position.z,camera.position.y);
 outsideCam.position.set(p.x,p.y,p.z);
 outsideCam.rotation.set(pitch,yaw+p.a+PI,0,'YXZ');
 outsideCam.projectionMatrix.copy(camera.projectionMatrix);
 outsideCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);outsideCam.updateMatrixWorld();
 return outsideCam;
}
function streetThroughGlass(room){
 if(!room.bays||U.capture.value||!windowArea(room))return false;
 const b=currentBlock;prepareOutsideCamera();
 facadeOrigin.copy(outsideCam.position);facadeOrigin.y-=1.625;
 roomWarmth.copy(U.warmth.value);U.warmth.value.set(1,.58,.235);
 U.indoor.value=0;U.torch.value=0;sky.position.copy(outsideCam.position);
 cull(town,outsideCam,b.id);treeLOD(facadeOrigin);illumination(town,facadeOrigin);
 atmosphereProbe(town);shadows(town,facadeOrigin);
 treesFor(outsideCam);
 renderer.setRenderTarget(hdr);renderer.render(scene,outsideCam);
 hdr.scissorTest=false;
 U.indoor.value=1;U.torch.value=flash?1:0;U.warmth.value.copy(roomWarmth);
 setProbe(room.probe,room);illumination(room);
 return true;
}
function renderView(w,trace=null){
 const started=trace?performance.now():0;
 if(!inside)treeLOD(U.upheaval.value> -5?camera.position:player);
 atmosphereProbe(w);if(U.upheaval.value<=-5){shadows(w);rearView()}
 if(w!==town&&w.mirrors?.length){
  const mirrorStarted=trace?performance.now():0;
  if(renderApartmentMirrors(w)&&trace)trace.apartmentMirror=performance.now()-mirrorStarted;
 }
 if(w===town)treesFor(camera);
 const backdrop=flat&&streetThroughGlass(w);
 if(trace)trace.auxiliaryViews=performance.now()-started;
 renderer.setRenderTarget(hdr);
 if(backdrop){renderer.autoClear=false;renderer.clearDepth()}
 renderer.render(w.scene,camera);renderer.autoClear=true;
 if(trace)trace.sceneDraw=performance.now()-started-trace.auxiliaryViews;
 blit(ambientPass,occluded);blit(extract,bloomA);
 FX.inputImage.value=bloomA.texture;FX.axis.value.set(FX.bloomPixel.value.x*1.41,0);blit(spread,bloomB);
 FX.inputImage.value=bloomB.texture;FX.axis.value.set(0,FX.bloomPixel.value.y*1.41);blit(spread,bloomA);
 blit(measure,meter);
 FX.previous.value=history[historyIdx].texture;historyIdx=1-historyIdx;
 FX.rate.value=first?1:1-Math.exp(-frameDelta*.83);first=false;
 blit(adapt,history[historyIdx]);FX.exposure.value=history[historyIdx].texture;
 FX.toneMappingExposure.value=renderer.toneMappingExposure;
 blit(gradePass,graded);blit(finishPass,null);
 if(trace)trace.postProcessing=performance.now()-started-trace.auxiliaryViews-trace.sceneDraw;
}

// Submit a tiny draw of each outdoor batch before play. compileAsync alone
// doesn't allocate instance buffers, upload textures or build mip chains.
const uploadedMaterialTextures=new WeakSet();
async function gpuBootYield(label,share){
 const gl=renderer.getContext();
 const sync=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
 if(sync){try{
  gl.flush();
  while(gl.clientWaitSync(sync,0,0)===gl.TIMEOUT_EXPIRED)await loading(label,share);
 }finally{gl.deleteSync(sync)}}
 await loading(label,share);
}
async function prepareMaterialTextures(){
 let uploads=0;
 for(const mat of materials.values())for(const tex of [mat.uniforms.tex.value,mat.uniforms.finishMap.value]){
  if(!tex||uploadedMaterialTextures.has(tex))continue;
  await bootSlice('Загрузка текстур',.91);
  renderer.initTexture(tex);uploadedMaterialTextures.add(tex);
  if(++uploads%6===0)await gpuBootYield('Загрузка текстур',.91);
 }
}
async function prepareStreets(){
 await prepareMaterialTextures();
 const rear= !cockpit?await prepareRearScene():null;
 await loading('Салон автомобиля',.895);
 if(!cockpit)await prepareCockpit(rear);
 const {root,rearScene,rearTarget}=cockpit;
 const warm=buffer(4,4,T.HalfFloatType,true);
 pose();daylight(0);atmosphereProbe(town);
 // Initialize the actual mirror target before the dashboard samples it.
 renderer.setRenderTarget(rearTarget);renderer.clear();
 renderer.setRenderTarget(warm);
 try{
  for(const w of [rearScene,town]){
   renderer.setRenderTarget(w===rearScene?rearTarget:warm);
   const batches=[];
   for(const b of w.list){
    await bootSlice('Буферы улиц',.9);
    if(!b.mesh)makeBatch(w,b,true);
    const m=b.mesh;
    const p=b.parts.find(p=>!p.group.station&&!p.group.auditorium&&!p.group.postHall)||b.parts[0];
    m.visible=false;m.count=p?1:0;
    if(!p)continue;
    m.instanceMatrix.array.set(p.matrices.subarray(0,16));
    m.instanceColor.array.set(p.colors.subarray(0,3));
    b.info.array.set(p.info.subarray(0,4));
    batches.push(m);
   }
   if(w===town){
    root.visible=true;
    root.position.copy(camera.position);root.rotation.y=yaw;
    await loading('Улица и транспорт',.91);
   }
   // Compile a few renderables per turn. The real scene still supplies the
   // lighting and environment. Leave every object's parent and pose intact.
   if(renderer.compileAsync){
    const draws=[],pending=[];
    w.scene.traverse(m=>{if(m.isMesh||m.isPoints||m.isLine||m.isSprite)draws.push(m)});
    for(let i=0;i<draws.length;i+=16){
     await bootSlice('Компиляция улиц',.91);
     const slice=new T.Group();
     slice.children=draws.slice(i,i+16);
     pending.push(renderer.compileAsync(slice,camera,w.scene));
     if(pending.length===4)await Promise.all(pending.splice(0));
    }
    await Promise.all(pending);
   }
   for(let i=0;i<batches.length;i+=4){
    await loading('Улица и транспорт',.91);
    const slice=batches.slice(i,i+4);
    for(const m of slice)m.visible=true;
    renderer.render(w.scene,camera);
    if(w===town)root.visible=false;
    for(const m of slice)m.visible=false;
    await gpuBootYield('Улица и транспорт',.91);
   }
   for(const b of w.list){b.mesh.visible=false;b.mesh.count=0;b.dirty=true}
  }
 }finally{
  root.visible=!!driving;
  renderer.setRenderTarget(null);warm.dispose();
 }
}
// Upload the first-use effects and allocate every resolution tier before play.
async function prepareRuntimeGraphics(){
 await prepareTravelSounds();
 const warm=buffer(8,8,T.HalfFloatType,true),previousTier=tier;
 try{
  await loading('Эффекты и снаряжение',.94);
  await prepareMaterialTextures();
  snowMeshes();
  prepareCrashBits();
  prepareRailway();
  // The excursion renders straight to the display. Compile its display
  // variants too, since the town's warm-up target uses linear HDR.
  renderer.setRenderTarget(null);
  if(renderer.compileAsync)await renderer.compileAsync(railStop.pass.scene,railStop.pass.cam);
  renderer.setRenderTarget(warm);mountainShot(0);mountainShot(10);
  if(renderer.compileAsync)await renderer.compileAsync(railStop.train,camera,scene);
  if(!town.props)prepareOutdoorItems();
  await flushRelief();
  if(!launcher.model)createLauncher();
  const gun=launcher.model;
  gun.position.set(.26,-.25,-.55).applyQuaternion(camera.quaternion).add(camera.position);
  gun.quaternion.copy(camera.quaternion);gun.scale.setScalar(.81);
  gun.visible=launcher.grips.visible=true;
  try{
   await loading('Эффекты и снаряжение',.94);
   renderer.setRenderTarget(warm);
   if(renderer.compileAsync)await renderer.compileAsync(gun,camera,scene);
   renderer.render(scene,camera);
   await gpuBootYield('Эффекты и снаряжение',.94);
  }finally{gun.visible=launcher.grips.visible=false}
  await prepareStrikeGraphics();
  await prepareApartmentMirrorGraphics(warm);
  const views=[{scene:wrist.world,camera:wrist.cam},{scene:atlasView.world,camera:atlasView.cam}];
  for(const {scene:w,camera:cam} of views){
   await loading('Эффекты и снаряжение',.95);
   renderer.setRenderTarget(warm);
   if(renderer.compileAsync)await renderer.compileAsync(w,cam);
   renderer.render(w,cam);
   await gpuBootYield('Эффекты и снаряжение',.95);
  }
  for(const mesh of [snowPlay.tracks,snowPlay.lumps,crashBits.sparks,crashBits.trim]){
   mesh.count=1;mesh.visible=true;
   mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(0,-50,0));mesh.instanceMatrix.needsUpdate=true;
  }
  await life.prepareGraphics(warm);
  for(const mesh of [snowPlay.tracks,snowPlay.lumps,crashBits.sparks,crashBits.trim])mesh.count=0;
  for(const m of sunBatches.map(b=>b.mesh)){m.visible=true;m.count=1}
  for(const target of [...sunShadows,torchShadow]){
   await loading('Освещение и тени',.965);
   renderer.setRenderTarget(target);renderer.clear();
  }
  renderer.setRenderTarget(warm);renderer.render(scene,keyCam);
  for(const m of sunBatches.map(b=>b.mesh)){m.visible=false;m.count=0}
  for(let i=0;i<qualityBuffers.length;i++){
   await loading('Буферы изображения',.97+i*.004);
   for(const target of Object.values(qualityBuffers[i])){renderer.setRenderTarget(target);renderer.clear()}
  }
  // Compile and submit each fullscreen program separately. Combining all
  // first-time GPU driver allocations in one render delays loading UI paints.
  for(const shader of [paintSky,ambientPass,extract,spread,measure,adapt,gradePass,finishPass]){
   await loading('Шейдеры изображения',.99);
   screenMesh.material=shader;
   if(renderer.compileAsync)await renderer.compileAsync(screen,screenCam);
   renderer.setRenderTarget(warm);renderer.render(screen,screenCam);
   await gpuBootYield('Шейдеры изображения',.99);
  }
  await loading('Подготовка изображения',.99);
  pose();daylight(0);cull(town);
  await loading('Подготовка изображения',.99);
  treeLOD(player);atmosphereProbe(town);shadows(town);treesFor(camera);
  await gpuBootYield('Подготовка теней',.99);
  // Exercise the real render targets, cockpit lights and instrument materials
  // before the player enters a car. No vehicle, input or save state is touched.
  const {root,rearCam,rearScene,rearTarget}=cockpit;
  rearCam.position.copy(camera.position);rearCam.rotation.set(-.087,yaw+PI,0,'YXZ');
  rearCam.updateMatrixWorld();rearScene.sky.position.copy(rearCam.position);
  cull(rearScene,rearCam);treesFor(rearCam,rearScene.trees);
  renderer.setRenderTarget(rearTarget);renderer.render(rearScene.scene,rearCam);
  await gpuBootYield('Зеркала автомобиля',.99);
  const driver=camera.clone();
  root.position.copy(camera.position);root.rotation.y=yaw;root.visible=true;
  driver.rotation.set(-.081,yaw,0,'YXZ');
  driver.position.add(new V(-.34,0,.177).applyAxisAngle(up,yaw));
  try{
   renderer.setRenderTarget(hdr);renderer.render(town.scene,driver);
   await gpuBootYield('Салон автомобиля',.99);
   // The gear lever and boots can be outside the forward-facing frustum.
   driver.rotation.set(-1.06,yaw-.43,0,'YXZ');
   renderer.render(town.scene,driver);
   await gpuBootYield('Салон автомобиля',.99);
  }finally{root.visible=false}
  renderer.setRenderTarget(hdr);renderer.render(town.scene,camera);
  await gpuBootYield('Подготовка кадра',.99);
  blit(ambientPass,occluded);await gpuBootYield('Подготовка кадра',.99);
  blit(extract,bloomA);
  await gpuBootYield('Подготовка кадра',.99);
  FX.inputImage.value=bloomA.texture;FX.axis.value.set(FX.bloomPixel.value.x*1.41,0);blit(spread,bloomB);
  await gpuBootYield('Подготовка кадра',.99);
  FX.inputImage.value=bloomB.texture;FX.axis.value.set(0,FX.bloomPixel.value.y*1.41);blit(spread,bloomA);
  await gpuBootYield('Подготовка кадра',.99);
  blit(measure,meter);FX.previous.value=history[historyIdx].texture;historyIdx=1-historyIdx;
  await gpuBootYield('Подготовка кадра',.99);
  FX.rate.value=1;blit(adapt,history[historyIdx]);FX.exposure.value=history[historyIdx].texture;
  await gpuBootYield('Подготовка кадра',.99);
  FX.toneMappingExposure.value=renderer.toneMappingExposure;
  blit(gradePass,graded);await gpuBootYield('Подготовка кадра',.99);
  blit(finishPass,null);await gpuBootYield('Подготовка кадра',.99);first=true;
 }finally{
  tier=previousTier;selectRenderQuality();renderer.setRenderTarget(null);warm.dispose();
 }
}

// Assemble the town before initializing residents and the title camera.
advanceBootPhase(2);
await loading('Строим город',.499);
await townscape();
await loading('Сажаем деревья',.677);
await plantForest();vapour();interactables.push(...town.doors);
U.warmth.value.set(1,.58,.235);

// Populate the finite finish library before play. Preflight one furnished
// room and stairwell without using any door, mission or save handlers.
async function prepareHomes(){
 let count=0;
 for(const [kind,n] of Object.entries(finishSets))for(let i=0;i<n;i++){
  await loading('Отделка квартир',.92+(++count)*.0016);
  const m=finish(kind,i);
  await flushRelief();
  renderer.initTexture(m.uniforms.tex.value);
  renderer.initTexture(m.uniforms.finishMap.value);
 }
 await loading('Мебель и предметы',.94);
 const warm=buffer(4,4,T.HalfFloatType,true),warmth=U.warmth.value.clone();
 const saved={inside,flat,build,group,home,cloth,timber,rug,ox,oz,angle,detail,mask:U.roomMask.value};
 const homes=new Set([registry.get(OWN_FLAT)]);
 // Warm the exact Free Roam apartment and entrance without restoring or
 // modifying the save. Actual restoration still happens only after selection.
 let roamHome=null,roamEntry=null;
 try{
  const saved=JSON.parse(localStorage.getItem(roamKey));
  roamHome=saved?.flat?registry.get(saved.flat):null;
  if(roamHome&&saved.door===roamHome.blockId+':'+roamHome.entrance){
   homes.add(roamHome);
   roamEntry=[blocks[roamHome.blockId-1],roamHome.entrance];
  }
 }catch{}
 for(const plan of plans)homes.add([...registry.values()].find(a=>a.floorplan===plan&&!a.storyId));
 for(const era of eras)homes.add([...registry.values()].find(a=>a.era===era&&!a.storyId));
 for(const a of registry.values())if(a.storyId)homes.add(a);
 const samples=[...new Set(blocks.map(b=>b.floors))].map(f=>()=>stairwell(blocks.find(b=>b.floors===f),1));
 if(roamEntry?.[0])samples.push(()=>stairwell(...roamEntry));
 for(const A of homes)if(A)samples.push(()=>{flat=A;apartmentScene(A)});
 renderer.setRenderTarget(warm);
 try{
  for(let i=0;i<samples.length;i++){
   await loading('Мебель и предметы',.94+.04*i/samples.length);
   flat=null;
   const w=inside=build=world(new T.Scene());
   samples[i]();seal(w);
   await flushRelief();
   await prepareMaterialTextures();
   for(const g of w.groups)g.layers.fill(true);
   for(const b of w.list){
    const p=b.parts[0],m=b.mesh;
    m.count=1;m.instanceMatrix.array.set(p.matrices.subarray(0,16));
    m.instanceColor.array.set(p.colors.subarray(0,3));b.info.array.set(p.info.subarray(0,4));
   }
   renderer.setRenderTarget(warm);
   await bootSlice('Мебель и предметы',.98);
   if(renderer.compileAsync)await renderer.compileAsync(w.scene,camera);
   await bootSlice('Мебель и предметы',.98);
   renderer.render(w.scene,camera);
   if(i===0){
    // Warm the indoor cube capture and filtering path before first entry.
    await gpuBootYield('Мебель и предметы',.98);
    U.capture.value=1;
    try{probeCam.update(renderer,w.scene)}finally{U.capture.value=0}
    await gpuBootYield('Мебель и предметы',.98);
    indoorProbe=pmrem.fromCubemap(probeRT.texture);
    await gpuBootYield('Мебель и предметы',.98);
   }
   for(const b of w.list){
    await bootSlice('Мебель и предметы',.98);
    if(!releaseRoomBatch(b)){b.mesh.geometry.dispose();b.mesh.dispose()}
   }
   for(const m of w.owned){m.uniforms.tex.value.dispose();m.uniforms.finishMap.value?.dispose();materials.delete(m.key);m.dispose()}
   w.contact?.dispose();disposeApartmentMirrors(w);w.scene.clear();
  }
 }finally{
  renderer.setRenderTarget(null);warm.dispose();
  ({inside,flat,build,group,home,cloth,timber,rug,detail}=saved);
  origin(saved.ox,saved.oz,saved.angle);
  U.warmth.value.copy(warmth);U.roomMask.value=saved.mask;
 }
}
