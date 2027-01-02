// Planar apartment reflections share a small pool of preallocated HDR targets.
const apartmentMirrorTargets=[],apartmentMirrorCamera=new T.PerspectiveCamera();
const apartmentMirrorPlane=new T.Plane(),apartmentMirrorNormal=new V(),apartmentMirrorLook=new V(),apartmentMirrorUp=new V();
const apartmentMirrorClip=new T.Vector4(),apartmentMirrorCorner=new T.Vector4();
const apartmentMirrorView=new T.Frustum(),apartmentMirrorVP=new T.Matrix4();
const apartmentMirrorBias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
function apartmentMirrorTarget(i){
 return apartmentMirrorTargets[i]??=new T.WebGLRenderTarget(640,384,{type:T.HalfFloatType,depthBuffer:true});
}
function apartmentMirrorMaterial(target){
 return new T.ShaderMaterial({toneMapped:false,uniforms:{reflection:{value:target.texture},mirrorMatrix:{value:new T.Matrix4()},ready:{value:0}},
  vertexShader:`uniform mat4 mirrorMatrix;varying vec4 projected;
   void main(){projected=mirrorMatrix*modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D reflection;uniform float ready;varying vec4 projected;
   void main(){vec2 uv=projected.xy/max(projected.w,.0001);vec3 c=texture2D(reflection,clamp(uv,vec2(0.),vec2(1.))).rgb;
    gl_FragColor=vec4(mix(vec3(.12,.16,.19),c*.92+vec3(.012,.017,.02),ready),0.);}`});
}
function apartmentMirror(x,y,z,w,h,a=0){
 const mirrors=build.mirrors??=[],target=apartmentMirrorTarget(mirrors.length);
 const mesh=new T.Mesh(quad,apartmentMirrorMaterial(target));
 mesh.position.copy(housePoint(x,y,z));mesh.rotation.y=angle+a;mesh.scale.set(w,h,1);
 build.scene.add(mesh);
 mirrors.push({mesh,target,normal:new V(Math.sin(angle+a),0,Math.cos(angle+a)),last:-Infinity});
}
function poseApartmentMirror(m,source){
 const cam=apartmentMirrorCamera,point=m.mesh.position,normal=m.normal;
 apartmentMirrorPlane.setFromNormalAndCoplanarPoint(normal,point);
 cam.position.copy(source.position).addScaledVector(normal,-2*apartmentMirrorPlane.distanceToPoint(source.position));
 source.getWorldDirection(apartmentMirrorLook).reflect(normal);
 apartmentMirrorUp.set(0,1,0).applyQuaternion(source.quaternion).reflect(normal);
 cam.up.copy(apartmentMirrorUp);cam.lookAt(apartmentMirrorLook.add(cam.position));cam.updateMatrixWorld(true);
 cam.near=source.near;cam.far=source.far;cam.projectionMatrix.copy(source.projectionMatrix);
 // Oblique near-plane clipping removes the wall behind the looking glass.
 apartmentMirrorPlane.applyMatrix4(cam.matrixWorldInverse);
 const n=apartmentMirrorPlane.normal,p=cam.projectionMatrix.elements;
 apartmentMirrorClip.set(n.x,n.y,n.z,apartmentMirrorPlane.constant);
 apartmentMirrorCorner.set((Math.sign(n.x)+p[8])/p[0],(Math.sign(n.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
 apartmentMirrorClip.multiplyScalar(2/apartmentMirrorClip.dot(apartmentMirrorCorner));
 p[2]=apartmentMirrorClip.x;p[6]=apartmentMirrorClip.y;p[10]=apartmentMirrorClip.z+1-.003;p[14]=apartmentMirrorClip.w;
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
 m.mesh.material.uniforms.mirrorMatrix.value.copy(apartmentMirrorBias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
 return cam;
}
function renderApartmentMirrors(w){
 if(!w.mirrors?.length||U.capture.value)return;
 const now=performance.now();
 apartmentMirrorView.setFromProjectionMatrix(apartmentMirrorVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 let next=null;
 for(const m of w.mirrors){
  const {mesh,normal}=m;
  if(now-m.last<1000/30||camera.position.distanceToSquared(mesh.position)>36||
   apartmentMirrorNormal.subVectors(camera.position,mesh.position).dot(normal)<=.04||
   !apartmentMirrorView.intersectsObject(mesh)||!clearHouseView(mesh.position))continue;
  if(!next||m.last<next.last)next=m;
 }
 if(!next)return;
 const previousTarget=renderer.getRenderTarget(),autoClear=renderer.autoClear,cam=poseApartmentMirror(next,camera);
 const avatar=life.drawMirrorPlayer(w);
 for(const m of w.mirrors)m.mesh.visible=false;
 try{
  cull(w,cam);renderer.setRenderTarget(next.target);renderer.autoClear=true;renderer.render(w.scene,cam);
  next.mesh.material.uniforms.ready.value=1;next.last=now;
 }finally{
  avatar.visible=false;
  for(const m of w.mirrors)m.mesh.visible=true;
  cull(w);renderer.setRenderTarget(previousTarget);renderer.autoClear=autoClear;
 }
 return true;
}
function disposeApartmentMirrors(w){for(const m of w.mirrors||[])m.mesh.material.dispose()}
async function prepareApartmentMirrorGraphics(warm){
 // Allocate the reflection targets and sample their textures in the actual
 // HDR colour pipeline while the loading cover is visible.
 for(let i=0;i<Math.max(6,apartmentMirrorTargets.length);i++){
  renderer.setRenderTarget(apartmentMirrorTarget(i));renderer.clear();
  await gpuBootYield('Зеркала квартир',.95);
 }
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(60,1,.1,10);
 const material=apartmentMirrorMaterial(apartmentMirrorTarget(0)),plane=new T.Mesh(quad,material);
 material.uniforms.ready.value=1;scene.add(plane);eye.position.z=2;
 renderer.setRenderTarget(warm);
 try{
  if(renderer.compileAsync)await renderer.compileAsync(scene,eye);
  renderer.render(scene,eye);await gpuBootYield('Зеркала квартир',.95);
 }finally{material.dispose()}
}
