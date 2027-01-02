// A self-contained stretch of line. Nothing here enters the town's collision,
// save, weather or resident lists. Heights and track are in metres.
const passTrack=x=>27*Math.sin(x*.009)+13*Math.cos(x*.014);
const passSpan=x=>smooth(370,470,x)*(1-smooth(765,865,x));
// One reusable crown. Each spray has an uneven cap of snow over dark needles.
function snowBoughs(){
 const r=rng('fir branches'),pos=[],colors=[],g=new T.BufferGeometry();
 function triangle(a,b,c,k){
  pos.push(...a,...b,...c);
  for(let i=0;i<3;i++)colors.push(...(k?[k*.81,k*.91,k]:[.017,.064,.06]));
 }
 for(let i=0;i<9;i++){
  const y=.08+i*.1,w=.53-i*.051;
  for(let j=0;j<7;j++){
   const a=j*TAU/7+i*2.7,l=w*(.76+r()*.29);
   const tip=(angle,length,h)=>[Math.cos(angle)*length,h,Math.sin(angle)*length];
   const top=[0,Math.min(1,y+.22),0],base=[0,y-.025,0];
   const left=tip(a-.54,l*.68,y+.04),right=tip(a+.54,l*.68,y+.04),point=tip(a,l,y-r()*.04);
   const cap=r()<.2?0:.32+.54*r();
   triangle(top,right,point,cap);triangle(top,point,left,cap);
   triangle(base,left,point,0);triangle(base,point,right,0);
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return g;
}
function buildMountainPass(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.045,3600),random=rng('mountain pass');
 const haze=0xffdaca;
 scene.fog=new T.FogExp2(haze,.00158);
 const sun=new T.DirectionalLight(0xffd69a,4.7);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-136,right:136,bottom:-124,top:124,near:1,far:530});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.122;sun.shadow.bias=-.00015;
 scene.add(sun,sun.target,new T.HemisphereLight(0xb9d7ff,0x929ec8,1.34));
 const sky=new T.Mesh(new T.SphereGeometry(2900,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;
  void main(){
   vec3 d=normalize(dir);float y=max(0.,d.y);
   float sun=max(0.,dot(d,normalize(vec3(.81,.39,.29))));
   vec3 sky=mix(vec3(1.34,.81,.62),vec3(.27,.49,.79),smoothstep(.0,.43,y));
   sky=mix(sky,vec3(.052,.15,.35),smoothstep(.3,1.,y));
   sky+=vec3(1.,.61,.3)*(pow(sun,9.)*.45+pow(sun,90.)*1.1+pow(sun,560.)*.68+12.*smoothstep(.99979,.99984,sun));
   gl_FragColor=vec4(sky,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }));
 scene.add(sky);
 const {part,block:b,finish}=railBatch(scene);
 const hash=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;
  return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v);
 }
 function ground(x,z){
  const d=Math.abs(z-passTrack(x)),shore=passSpan(x+.16*z);
  const vale=(noise(x/51,z/60)-.49)*13+noise(x/12,z/12)*1.5;
  return -.27+smooth(3,62,d)*vale-54*shore+smooth(67,240,d)*(17+noise(x/60,z/54)*95);
 }
 // Faceted ridgelines with exposed rock on the steeper faces.
 const stone=new T.Color(0x515e72),snow=new T.Color(0xf7fbff),tint=new T.Color();
 function surface(x0,n,step,m,point,far){
  const pos=[],colors=[],rows=[];
  for(let i=0;i<=n;i++){
   const row=[];
   for(let j=0;j<=m;j++)row.push(point(x0+i*step,j));
   rows.push(row);
  }
  const face=(a,b,c)=>{
   let ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,vx=c.x-a.x,vy=c.y-a.y,vz=c.z-a.z;
   const X=uy*vz-uz*vy,Y=uz*vx-ux*vz,Z=ux*vy-uy*vx;
   const slope=Math.abs(Y)/Math.hypot(X,Y,Z);
   tint.copy(stone).lerp(snow,smooth(.42,.74,slope+random()*.14+(far?.065:0)));
   for(const p of Y>0?[a,b,c]:[a,c,b]){
    pos.push(p.x,p.y,p.z);colors.push(tint.r,tint.g,tint.b);
   }
  };
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=rows[i],b=rows[i+1];
   face(a[j],a[j+1],b[j]);face(a[j+1],b[j+1],b[j]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.receiveShadow=!far;scene.add(mesh);
 }
 for(const s of [-1,1]){
  surface(-1100,200,11,45,(z,j)=>{
   const x=(s>0?1440:-165)+s*j*10;
   const h=Math.max(0,1-Math.abs(j-25+5*Math.sin(z*.019))/22);
   const ridge=-89+h*(175+noise(x/80,z/110)*289+noise(x/23,z/22)*52);
   const portal=s>0?-3+smooth(1,4,j)*(26+noise(x/70,z/50)*49):ridge;
   return new V(x,Math.max(portal,ridge),z);
  },true);
  surface(-340,400,5,39,(x,j)=>{
   const z=passTrack(x)+s*(j<5?j*2:10+(j-5)*6);
   return new V(x,ground(x,z),z);
  });
  for(const layer of [0,1]){
   const h=layer?520:300;
   surface(-1060,320,11,45,(x,j)=>{
    const z=s*(145+layer*325+j*10);
    const crest=22+8*Math.sin(x*.007+layer*7+s);
    let rough=0;
    for(const scale of [245,105,49,22,10]){
     const v=noise((x+z*.37)/scale,z/scale);
     rough+=scale*.54*(.45-Math.abs(2*v-1));
    }
    const rise=Math.max(0,1-Math.abs(j-crest)/23);
    return new V(x,-75+rise*(h+rough*1.65),z);
   },true);
  }
 }
 // The line crosses a deep glacial inlet on granite piers.
 b(615,-38,0,790,.19,620,0x548ea1);
 for(let i=0;i<1800;i++)b(434+random()*390,-37.88,random()*400-200,.8+random()*11,.05,.12+random()*.45,random()<.92?0x6399b0:0xc2dcdf,0,random()*.1);
 for(let x=-201;x<1473;x+=3){
  const z=passTrack(x),dz=passTrack(x+1.5)-passTrack(x-1.5),a=-Math.atan(dz/3),len=Math.hypot(3,dz);
  const beam=(y,side,w,h,d,c)=>b(x+side*Math.sin(a),y,z+side*Math.cos(a),w,h,d,c,0,a);
  beam(-.26,0,len+.18,.53,4.2,0x585561);
  for(const s of [-1,1])beam(.135,s*.81,len+.035,.1,.095,0xbab9ad);
  for(let j=-1;j<=1;j++)b(x+j,.047,passTrack(x+j),.24,.088,3,0x453531,0,a);
  if(x>=363&&x<=867){
   beam(-1.3,0,len+.19,2,5.4,0x696977);
   for(const s of [-1,1]){
    beam(.13,s*2.39,len+.16,.32,.61,0xe5edfa);
    beam(1.04,s*2.51,len+.16,.085,.085,0x313741);
    beam(.56,s*2.51,.115,1,.12,0x343643);
   }
   if(x%24===0){
    beam(-21,0,5.3,41,6.8,0x777683);beam(-3,0,7.4,1.15,7.2,0xa9a4a2);
    for(let i=0;i<26;i++)beam(-2.44-i*.34,0,24-18*Math.sqrt(1-(1-i/26)**2),.36,5.4,0x797985);
   }
  }else if(x%39===0&&x>950&&x<1450){
   beam(3.1,4.5,.24,7,.25,0x634737);beam(6,4.5,.16,.15,2.1,0x594534);
   for(const j of [3.7,4.2,4.8,5.3])beam(6.2,j,.15,.27,.15,0x6d8184);
  }
 }
 // The final pullback leads the eye to the tunnel under the ridge.
 const mouth=passTrack(1450);
 b(1468,3,mouth,34,11,23,0x646374);
 b(1468,8.65,mouth,35,.62,24,0xe9eff5);
 b(1450.8,1.9,mouth,.6,4.6,7.5,0x080e17);
 part('round',0x080e17,1450.8,4,mouth,7.5,.65,7.5,0,0,Q);
 for(let i=0;i<13;i++){
  const a=PI*(i+.5)/13;
  b(1450.3,4+4.18*Math.sin(a),mouth+4.18*Math.cos(a),1.5,1.06,1.04,0xa9a5a4,-a);
 }
 for(const s of [-1,1])b(1450.3,1.95,mouth+4.18*s,1.51,4.3,1.09,0x969493);
 for(let i=0;i<3050;i++){
  const x=random()*1920-255,d=10+random()*162,z=passTrack(x)+(random()<.5?-d:d),y=ground(x,z);
  if(y<-34||d<35&&z>passTrack(x)&&x<230||d<62&&x>290&&x<975||x>887&&x<1110&&z<0&&z>-110)continue;
  const h=3+random()*11,w=h*(.28+random()*.18);
  if(d<60)b(x,y+.9,z,.32,4,.32,0x3f3937);
  part('fir',random()<.42?0xb8dae8:0xffffff,x,y-.27,z,w,h,w,0,random()*TAU);
 }
 // A hamlet seen through the compartment glass after the crossing.
 for(let i=0;i<18;i++){
  const x=906+(i%6)*34+random()*9,z=-45-Math.floor(i/6)*24,y=ground(x,z);
  b(x,y+1,z,10,5.8,6.9,i%2?0x7d4230:0xb17946);
  for(const s of [-1,1])b(x,y+4.78,z+s*2,11.4,.51,4.97,0xeaf0ff,s*.5);
  for(const dx of [-3,0,3])b(x+dx,y+2.25,z+3.46,1.25,1.53,.1,0xffcb71,0,0,0,true);
  b(x+3,y+5.88,z,1,2.35,.93,0x713b33);
 }
 finish();
 const stock=passengerTrain(scene,false);
 const cabin=new T.Group();scene.add(cabin);
 const trim=railBatch(cabin);
 // Camera and window move together, while the line and landscape pass outside.
 for(const s of [-1,1]){
  trim.block(s*4.37,2.8,-1.47,6,3.8,.26,0x7c4527);
  trim.block(s*1.35,2.8,-1.44,.095,2.2,.19,0xd3a364);
  for(let j=0;j<7;j++)trim.block(s*(1.09+j*.053),2.87,-1.26+Math.sin(j*2)*.047,.07,2.18,.093,j%2?0x873936:0xad5941);
 }
 trim.block(0,.48,-1.47,15,3,.24,0x764731);
 trim.block(0,5.33,-1.47,15,3,.24,0x70412a);
 trim.block(0,3.54,-1.47,3,.046,.09,0x544238);
 trim.block(0,1.99,-1.3,3.1,.12,.58,0xb37a41);
 trim.block(0,1.64,-.91,1.61,.1,1.13,0xe7d2ab);
 // Tea glass in a chased brass holder on the window ledge.
 trim.part('round',0x8e4721,-.68,2.2,-1.23,.21,.3,.21);
 for(const y of [2.055,2.1,2.22,2.35])trim.part('round',0xd7b471,-.68,y,-1.23,.23,.019,.23);
 trim.part('round',0x997345,-.68,2.147,-1.23,.222,.12,.222);
 for(const y of [2.09,2.23])trim.block(-.83,y,-1.23,.12,.021,.024,0xefbf78);
 trim.block(-.89,2.16,-1.23,.02,.16,.024,0xefbf78);
 trim.block(-.631,2.38,-1.23,.017,.24,.017,0xdddddd,0,0,-.24);
 trim.finish();
 scene.traverse(m=>{if(m.isInstancedMesh)m.castShadow=m.receiveShadow=true});
 return {scene,cam,stock,cabin,sky,sun};
}
