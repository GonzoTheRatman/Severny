// Lens positions and look targets in town coordinates.
const shots=[
 [[-105,23,-14],[-101,19,-24],[-86,14,-56]],
 [[-44,2.1,177],[-38,2.6,174],[-38,8.5,153]],
 [[-135,27,-200],[-118,31,-204],[-109,29,-266]],
 [[-108,6,-29],[-103,3,-34],[-87,7,-46]]
];
function shot(t){
 const [a,b,c]=shots[Math.min(shots.length-1,Math.floor(t/4.5))],u=(t%4.5)/4.5;
 const [x,y,z]=a.map((v,i)=>mix(v,b[i],u));
 player.set(x,y-1.625,z);yaw=Math.atan2(x-c[0],z-c[2]);
 pitch=Math.atan2(c[1]-y,Math.hypot(x-c[0],z-c[2]));
}
function finishIntro(){
 if(!intro)return;
 intro=false;fading=true;$('black').style.opacity=1;resetKeys();
 setTimeout(()=>{
  spawnAtHome();
  weather(0);story.started=true;saveWalk();
  setTimeout(()=>{
   fading=false;$('black').style.opacity=0;
   if(autoFilm){autoFilm=false;syncPointer()}
   fieldSound('phone');say('14:30　·　Бабушка по телефону','«Забежишь за хлебом? Мне бы буханку ржаного. А я поставлю чайник».',10);reflectOn('call');
  },420);
 },300);
}


// Chapter IV — a self-contained pair of small three-dimensional sets.
// Both use the town renderer. All geometry and textures are generated offline.
function makeWinterSet(seedName){
 const s=new T.Scene(),cam=new T.PerspectiveCamera(64,camera.aspect,.038,180),r=rng(seedName);
 const cubeGeo=new T.BoxGeometry(),tubeGeo=new T.CylinderGeometry(1,1,1,16),bulbGeo=new T.SphereGeometry(1,14,9);
 const palette=new Map();
 function mat(c){
  if(typeof c==='object')return c;
  if(!palette.has(c))palette.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}));
  return palette.get(c);
 }
 const glow=c=>new T.MeshBasicMaterial({color:c});
 function mesh(g,c,x,y,z,w,h,d,parent=s){
  const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);m.castShadow=m.receiveShadow=true;return m;
 }
 const block=(...p)=>mesh(cubeGeo,...p),tube=(c,x,y,z,r,h,parent)=>mesh(tubeGeo,c,x,y,z,r,h,r,parent);
 function surface(color,style='plaster',u=1,v=1){
  const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');
  g.fillStyle=color;g.fillRect(0,0,512,512);
  for(let i=0;i<2200;i++){
   const x=r()*512,y=r()*512;
   g.fillStyle=i%2?'#ffffff0b':'#0a0c0f0d';
   g.fillRect(x,y,r()*19,r()*(style==='wood'?2:12));
   if(i<220)g.fillRect(x,y,r()*2,r()*75);
  }
  if(style==='brick')for(let j=0;j<8;j++){
   rect(g,'#0c101735',0,j*64,512,4);rect(g,'#ffffff28',0,j*64+4,512,2);
   for(let i=0;i<4;i++)rect(g,'#080c1433',i*128+(j%2)*64,j*64,3,64);
  }
  if(style==='cloth')for(let i=0;i<512;i+=4){rect(g,'#0000001c',0,i,512,2);rect(g,'#ffffff1c',i,0,1,512)}
  const data=g.getImageData(0,0,512,512);
  for(let j=0;j<data.data.length;j+=4){const a=(r()-.5)*36;for(let i=0;i<3;i++)data.data[j+i]+=a}
  g.putImageData(data,0,0);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(u,v);
  return new T.MeshStandardMaterial({map,roughness:.92,bumpMap:map,bumpScale:.012});
 }
 function snowField(range,y,z,count){
  const geo=new T.BufferGeometry(),pts=new Float32Array(count*3);
  for(let i=0;i<pts.length;i+=3){pts[i]=(r()-.5)*range;pts[i+1]=r()*y;pts[i+2]=z+(r()-.5)*range}
  const a=new T.BufferAttribute(pts,3);geo.setAttribute('position',a);
  const dust=new T.Points(geo,new T.PointsMaterial({color:0xe9f8ff,size:.043,transparent:true,opacity:.8,depthWrite:false}));dust.frustumCulled=false;s.add(dust);
  return (dt,speed=0)=>{
   for(let i=0;i<pts.length;i+=3){
    pts[i+1]-=dt*(.9+(i%13)*.11);if(pts[i+1]<0)pts[i+1]+=y;
    pts[i]+=dt*.35;if(pts[i]>range/2)pts[i]-=range;
    pts[i+2]+=speed*dt;if(pts[i+2]>z+range/2)pts[i+2]-=range;
   }
   a.needsUpdate=true;
  };
 }
 function lightAt(x,y,z,c,p,dist){
  const l=new T.PointLight(c,p,dist);l.position.set(x,y,z);s.add(l);return l;
 }
 function render(){
  cam.aspect=camera.aspect;cam.updateProjectionMatrix();renderer.setRenderTarget(null);renderer.autoClear=true;renderer.render(s,cam);
 }
 function dispose(){
  const resources=new Set();
  s.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material){resources.add(o.material);if(o.material.map)resources.add(o.material.map)}if(o.shadow)o.shadow.dispose()});
  for(const item of resources)item.dispose();
 }
 return {s,cam,r,block,tube,mesh,bulbGeo,surface,snowField,lightAt,glow,render,dispose};
}
function transportSet(modelOnly=false){
 const {s,cam,r,block,tube,mesh,bulbGeo,surface,snowField,lightAt,glow,render,dispose}=makeWinterSet('winter transfer');
 const night=hour<9||hour>=16;
 s.background=new T.Color(night?0x18283c:0x899dab);s.fog=new T.FogExp2(night?0x1b2b42:0x869ba9,.036);
 s.add(new T.HemisphereLight(0xdce9ff,0x8292aa,night?.49:1.55));
 const sun=new T.DirectionalLight(0xcee2ff,night?.54:1.45);sun.position.set(-5,9,3);s.add(sun);
 const truck=new T.Group();s.add(truck);
 const olive=surface('#515741'),canvasMat=surface('#454939','cloth',2,1),timber=surface('#73583f','wood'),steel=0x202827,tire=0x15191a;
 const B=(c,x,y,z,w,h,d)=>block(c,x,y,z,w,h,d,truck);
 const red=glow(0xff3524),lit=glow(0xffefbf);
 B(steel,0,.84,0,1.82,.38,6.65);B(olive,0,1.16,.85,2.38,.22,4.87);
 B(olive,0,1.43,-2.16,2.3,.86,1.62);B(olive,0,2.14,-2.21,2.16,.83,1.3);
 B(0x1d343b,0,2.24,-2.88,2.02,.58,.06);B(olive,0,2.24,-2.94,.07,.63,.05);
 B(olive,0,2.69,-2.21,2.29,.19,1.58);B(olive,0,1.38,-3.36,1.67,.67,.91);
 B(steel,0,1.33,-3.832,1.3,.56,.05);B(steel,0,.85,-3.98,2.41,.2,.24);
 for(let i=-5;i<=5;i++)B(olive,i*.103,1.33,-3.87,.044,.53,.035);
 for(let i=0;i<14;i++)B(timber,0,1.282,-1.34+i*.337,2.28,.046,.33);
 const wheels=[];
 for(const side of [-1,1]){
  B(0x1a3033,side*1.092,2.22,-2.2,.03,.56,1.09);
  B(steel,side*1.14,1.58,-2.3,.04,.055,.27);
  B(olive,side*1.15,1.19,-1.98,.082,.66,1.16);
  B(steel,side*1.24,.86,-1.8,.26,.06,.65);
  B(steel,side*1.26,2.1,-2.61,.062,.28,.14);
  B(steel,side*1.165,2.12,-2.61,.19,.04,.044);
  for(let k=0;k<4;k++)B(steel,side*1.218,1.4+k*.143,.86,.032,.019,4.76);
  const mark=document.createElement('canvas');mark.width=256;mark.height=128;
  const g=mark.getContext('2d');g.fillStyle='#efe7ca';g.beginPath();
  for(let j=0;j<10;j++){const a=j*Math.PI/5-Q,rad=j%2?18:45;g.lineTo(58+rad*Math.cos(a),63+rad*Math.sin(a))}
  g.fill();g.font='bold 64px monospace';g.fillText('412',111,86);
  const logo=new T.CanvasTexture(mark);logo.colorSpace=T.SRGBColorSpace;
  mesh(new T.PlaneGeometry(1,.5),new T.MeshStandardMaterial({map:logo,transparent:true,opacity:.81}),side*1.196,1.272,-1.98,1,1,1,truck).rotation.y=side*Q;
  const head=new T.SpotLight(0xffdfaa,132,21,.41,.62,1.43);
  head.position.set(side*.96,1.27,-3.91);head.target.position.set(side*1.61,.02,-12);
  s.add(head,head.target);
  B(olive,side*.985,1.39,-3.21,.48,.21,1.22);
  B(lit,side*.96,1.27,-3.803,.257,.205,.048);
  B(olive,side*1.17,1.7,.87,.09,.91,4.84);
  B(canvasMat,side*1.17,2.44,.87,.076,.95,4.84);
  B(canvasMat,side*.6,3.027,.87,1.25,.092,4.91).rotation.z=-side*.237;
  B(timber,side*.87,1.72,.87,.47,.104,4.63);
  B(timber,side*1.09,2.046,.87,.077,.32,4.64);
  for(let j=0;j<6;j++){
   const z=-1.42+j*.926;
   B(steel,side*1.105,2.088,z,.047,1.61,.053);B(steel,side*.56,2.974,z,1.16,.056,.053).rotation.z=-side*.237;
   B(steel,side*1.23,1.7,z,.054,.94,.114);B(steel,side*.83,1.49,z,.065,.445,.07);
  }
  for(const z of [-2.64,1.04,2.43]){
   const w=new T.Group();truck.add(w);w.position.set(side*1.02,.581,z);wheels.push(w);
   tube(tire,0,0,0,.569,.428,w).rotation.z=Q;
   tube(olive,side*.22,0,0,.303,.068,w).rotation.z=Q;
   tube(steel,side*.27,0,0,.14,.08,w).rotation.z=Q;
   for(let k=0;k<22;k++){const a=k*TAU/22;block(tire,0,.567*Math.cos(a),.567*Math.sin(a),.462,.061,.123,w).rotation.x=a}
  }
  B(red,side*.93,1.075,3.33,.27,.112,.063);B(steel,side*.935,.69,3.13,.478,.7,.089);
 }
 B(canvasMat,0,2.22,-1.47,2.3,1.82,.082);B(canvasMat,0,2.985,3.286,2.3,.367,.09);
 for(let i=0;i<3;i++)B(steel,0,.38+i*.242,3.62-i*.116,.89,.074,.286);
 const gate=new T.Group();truck.add(gate);gate.position.set(0,1.278,3.3);
 block(olive,0,.365,0,2.27,.73,.081,gate);
 for(const x of [-.99,-.42,.42,.99])block(steel,x,.36,.065,.076,.71,.043,gate);
 if(modelOnly){
  // Match the parked truck to the town's linear HDR buffer, independent of yard lights.
  const converted=new Set();
  truck.traverse(o=>{
   const m=o.material;if(!m?.isMeshStandardMaterial||converted.has(m))return;
   converted.add(m);
   m.onBeforeCompile=shader=>{
    shader.uniforms.streetDay=U.day;
    shader.fragmentShader='uniform float streetDay;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',[
     'vec3 wn=inverseTransformDirection(normal,viewMatrix);',
     'float faceLight=.5+.5*dot(wn,normalize(vec3(-.44,.78,.62)));',
     'vec3 fill=mix(vec3(.58,.68,.94),vec3(1.63,1.72,1.83),streetDay);',
     'outgoingLight=outgoingLight*.46+diffuseColor.rgb*fill*(.49+faceLight*1.14)+vec3(.008,.011,.016)*(.38+faceLight);',
     '#include <opaque_fragment>'
    ].join('\n'));
   };
  });return truck;
 }
 B(lit,0,3,-.74,.22,.057,.128);lightAt(0,2.8,-.52,0xff9a52,2.3,4);
 lightAt(0,2.5,4.6,0xffb16c,8,7);
 const road=surface('#65717b','plaster',2,24);
 block(road,0,-.116,0,12,.2,188);
 for(const a of [-1,1])block(0xd6e0e5,a*15,-.065,0,20,.19,188);
 mesh(bulbGeo,0x252b30,0,.014,-.12,1.53,.014,4.32);
 const lampGlow=lightAt(-3.1,5,0,0xffbb75,night?56:23,13);
 const scenery=[];
 const boughs=new T.BufferGeometry(),verts=[],colors=[];
 for(let j=0;j<13;j++){
  const y=.14+.06*j,rad=.24*(1-.065*j);
  for(let k=0;k<11;k++){
   const a=k*TAU/11+j*1.23,X=Math.cos(a)*rad,Z=Math.sin(a)*rad;
   const tipY=y-r()*.06;
   for(const cap of [0,1]){
    const c=cap?[.47,.56,.63]:[.018,.046,.048],d=cap?.915:1,up=cap?.026:0;
    verts.push(0,y+.138+up,0,d*(X-Z*.39),tipY+up,d*(Z+X*.39),d*(X+Z*.38),tipY+up+.027,d*(Z-X*.38));
    colors.push(...c,...c,...c);
   }
  }
 }
 boughs.setAttribute('position',new T.Float32BufferAttribute(verts,3));boughs.setAttribute('color',new T.Float32BufferAttribute(colors,3));boughs.computeVertexNormals();
 const pine=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 for(let i=0;i<16;i++){
  const g=new T.Group();s.add(g);scenery.push(g);
  const side=i%2?1:-1;g.position.x=side*6.7;
  tube(0x464449,0,3.3,0,.101,6.6,g);block(steel,-side*.64,6.54,0,1.48,.083,.086,g);
  block(lit,-side*1.21,6.42,0,.73,.132,.307,g);
  for(let j=0;j<4;j++){
   const x=side*(2+r()*9),z=3*j-4,h=4+r()*6;
   tube(0x383633,x,h/2,z,.113,h,g);
   mesh(boughs,pine,x,0,z,h,h,h,g).rotation.y=r()*6;
  }
  block(0x606666,side*12,1.34,0,.25,2.7,15,g);
  block(0xd5dade,side*12,2.75,0,.38,.12,15,g);
 }
 const fall=snowField(38,13,0,2200);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 return {dispose,draw(t,dt){
  const drive=Math.max(0,t-3.6),distance=drive*8.15*smooth(0,3.2,drive);
  const j=reduced?0:smooth(0,2,drive)*(.017*Math.sin(t*23)+.011*Math.sin(t*37));
  truck.position.y=j;truck.rotation.z=j*.41;gate.rotation.x=Q*(1-smooth(2.45,3.19,t));
  for(const w of wheels)w.rotation.x=-distance/.59;
  scenery.forEach((g,i)=>g.position.z=((i*7.5+distance+62)%120)-60);
  lampGlow.position.z=(distance+6)%15-7.5;lampGlow.intensity=(night?58:21)*(.75+.25*Math.cos(lampGlow.position.z*.42));
  road.map.offset.y+=dt*Math.min(1,drive/2)*1.1;
  fall(dt,drive?8:0);
  if(t<3.65){
   const push=smooth(.23,2.54,t);
   cam.position.set(-.37+.53*push,1.56+push*.59+.65*Math.sin(push*PI),9.4-7.77*push);
   cam.lookAt(0,1.87-.13*push,.51);cam.rotateZ(reduced?0:Math.sin(push*PI)*.145);
  }else if(t<8.5){
   const k=(t-3.65)/4.85;
   cam.position.set(-6.52-k,2.05+k*1.7,-6.8+12.1*k);cam.lookAt(0,1.37,0);
  }else{
   cam.position.set(.56,2.26+j*1.68,-.71);cam.lookAt(-.15,2.13+j,4.8);cam.rotateZ(j*.54);
  }
  render();
 }};
}


function makeCell(){
 const {s,cam,r,block,tube,mesh,bulbGeo,surface,snowField,lightAt,glow,render}=makeWinterSet('block D');
 s.background=new T.Color(0xacc7df);s.fog=new T.FogExp2(0x9eb7d2,.044);
 const plaster=surface('#918f80','brick',1.8,1.15),painted=surface('#375554','brick',1.8,1.15),stone=surface('#675f58','plaster',2,2);
 const steel=surface('#343938'),rust=surface('#633e29'),linen=surface('#b9b197','cloth'),wool=surface('#4c5760','cloth'),enamel=0x9d9a83;
 const dark=0x181e23,ice=0xd7e2e4;
 s.add(new T.HemisphereLight(0xb4cae5,0x64686e,.87));
 block(stone,0,-.08,0,3.54,.16,4.52);block(stone,0,3.12,0,3.53,.24,4.52);
 for(const side of [-1,1]){
  for(const [y,h,material] of [[.67,1.34,painted],[2.17,1.66,plaster]]){
   block(material,side*1.72,y,0,.24,h,4.54);
   if(y<1)block(material,0,y,side*2.22,3.22,h,.24);
   else if(side===1)block(material,0,y,2.22,3.22,h,.24);
   else block(material,0,y,-2.22,0.001,.001,.001);
  }
  block(dark,side*1.58,.075,0,.054,.15,4.21);
  block(rust,side*1.58,1.34,0,.04,.034,4.2);
  block(plaster,side*1.16,2.17,-2.22,.91,1.66,.25);
  for(let i=0;i<42;i++){
   const h=.025+r()*.77;
   block(0x55544a,side*1.597,3-h/2,4.21*(r()-.5),.008,h,.004+r()*.024);
  }
 }
 block(plaster,0,1.492,-2.22,1.42,.305,.25);block(plaster,0,2.855,-2.22,1.42,.295,.25);
 block(stone,0,1.63,-2.22,1.64,.119,.66);block(ice,0,1.706,-2.36,1.43,.051,.37);
 for(const side of [-1,1]){
  block(steel,.693*side,2.168,-2.32,.081,1.062,.12);
  block(steel,0,2.168+.49*side,-2.32,1.44,.079,.12);
  
 }
 const bars=new T.Group();s.add(bars);bars.position.set(-.68,2.175,-2.105);
 for(let i=-3;i<=3;i++)tube(dark,.68+i*.174,0,0,.019,1.09,bars);
 for(const side of [-1,1])block(steel,.68,side*.267,0,1.42,.042,.049,bars);
 for(let i=0;i<29;i++){
  const h=r()*.15;
  mesh(new T.ConeGeometry(.019+r()*.024,h,6),ice,r()*1.34-.67,2.65-h/2,-2.414,1,1,1).rotation.z=PI;
 }
 block(ice,0,-.12,-15.31,34,.21,26);
 block(0x677786,0,1.69,-13,36,3.6,.4);
 for(let i=-9;i<=9;i++){
  block(0x484e52,i*2,2.15,-12.69,.13,4.3,.14);
  for(let h of [3.74,4.12])block(0x25313c,i*2,h,-12.69,2,.017,.024);
 }
 for(let i=0;i<38;i++){
  const h=4+r()*8;
  mesh(new T.ConeGeometry(1.7,h,7),0x445661,r()*38-19,h/2,-17-r()*4,1,1,1);
 }
 for(const x of [-2.9,-1.47])for(const z of [-11.4,-9.9])block(steel,x,2.64,z,.17,5.3,.17);
 block(steel,-2.19,4.5,-10.65,2.4,.91,2.16);block(glow(0xffcc79),-2.19,5.39,-10.65,2.18,.85,2);
 for(let i=-1;i<=1;i++)block(steel,-2.19+i,5.39,-9.62,.075,.94,.099);
 block(steel,-2.19,5.91,-10.65,2.67,.24,2.7);block(ice,-2.19,6.08,-10.65,2.7,.11,2.71);
 const snow=snowField(18,9,-11.85,1560);
 // Steel bunk with a worn mattress, striped folded blanket and a stamped tin mug.
 for(const x of [-1.485,-.728])for(const z of [-1.68,.3]){
  tube(steel,x,.46,z,.033,.92);mesh(bulbGeo,steel,x,.933,z,.049,.048,.049);
 }
 for(const z of [-1.68,.3])for(const y of [.37,.71,.892])block(steel,-1.11,y,z,.795,.039,.043);
 for(const x of [-1.485,-.728])block(steel,x,.385,-.69,.055,.122,2.02);
 block(dark,-1.1,.36,-.69,.77,.033,2.03);
 block(linen,-1.1,.487,-.69,.765,.178,1.94);
 mesh(bulbGeo,linen,-1.1,.614,-1.34,.365,.129,.288);
 block(wool,-1.1,.593,-.401,.795,.088,1.34);
 block(wool,-.714,.479,-.39,.047,.237,1.35);
 for(const z of [-.087,-.002,.117]){
  block(linen,-1.1,.641,z,.8,.008,.032);block(linen,-.683,.499,z,.012,.279,.032);
 }
 for(let j=0;j<21;j++)block(steel,-1.11,.302,-1.657+j*.097,.77,.025,.018);
 block(steel,.89,.773,-1.84,.85,.063,.48);
 for(let x of [.55,1.24])block(steel,x,.63,-2,.052,.29,.12);
 tube(enamel,.754,.888,-1.8,.079,.17);tube(dark,.754,.977,-1.8,.081,.012);
 mesh(new T.TorusGeometry(.048,.011,7,18),enamel,.83,.904,-1.8,1,1,1);
 for(const z of [-1.31,-1.12]){
  tube(rust,1.493,1.51,z,.047,3.02);
  for(const h of [.14,.58,1.81,2.74])tube(steel,1.493,h,z,.064,.071);
 }
 // Basin, exposed trap, cracked mirror.
 block(steel,1.572,1.56,1.07,.041,.59,.489);
 block(0x788890,1.549,1.56,1.07,.017,.535,.435);
 for(let j=0;j<3;j++)block(dark,1.533,1.55+j*.061,1+j*.035,.004,.191,.008).rotation.x=.64-j*.71;
 mesh(bulbGeo,enamel,1.372,.794,1.077,.255,.17,.323);
 tube(steel,1.37,.352,1.08,.039,.708);tube(steel,1.495,.99,1.079,.023,.24);
 block(steel,1.419,1.105,1.079,.176,.038,.045);
 // Observation hatch and corridor light leaking beneath the door.
 block(dark,0,1.055,2.072,1.167,2.15,.095);
 block(steel,0,1.045,2.014,1.04,2.071,.059);
 for(const x of [-.468,.468]){
  block(rust,x,1.05,1.965,.059,2.05,.062);
  for(let i=0;i<9;i++)mesh(bulbGeo,steel,x,.124+.23*i,1.922,.018,.018,.014);
 }
 for(let y of [.29,.865,1.371,1.733])block(dark,0,y,1.97,.94,.048,.034);
 const amber=glow(0xffbb60);
 block(amber,0,.022,1.965,.91,.029,.035);block(amber,0,1.558,1.955,.321,.135,.022);
 for(let i=-2;i<=2;i++)block(dark,i*.057,1.56,1.934,.012,.151,.02);
 lightAt(0,1.53,1.75,0xffa05d,.76,3.3);
 const lamp=lightAt(-.36,2.71,.56,0xf5c49b,1.32,4.7);
 const beam=new T.SpotLight(0xc0e5ff,83,10,.61,.48,1.65);
 beam.position.set(.13,2.48,-3.22);beam.target.position.set(.48,.04,.68);beam.castShadow=true;
 beam.shadow.mapSize.set(1024,1024);beam.shadow.bias=-.00035;beam.shadow.normalBias=.012;
 s.add(beam,beam.target);
 lightAt(0,2.075,-1.72,0x9ccfff,3.1,5);
 for(let i=0;i<5;i++){
  const x=-1.574,y=1.39,z=.74+i*.052;
  block(0xc0bca7,x,y,z,.008,.117,.012).rotation.x=i===4?-1.03:.11;
 }
 return {draw(dt){
  if(story.escape===3)bars.rotation.y=Math.min(1.48,bars.rotation.y+dt*2.7);snow(dt);lamp.intensity=1.19+.08*Math.sin(time*17)-.53*Math.pow(Math.max(0,Math.sin(time*2.3)),28);
  beam.target.position.x=.42+Math.sin(time*.25)*.21;
  cam.position.set(player.x,1.576+Math.sin(bob*2)*.018+Math.sin(time*2)*.006,player.z);
  cam.rotation.set(pitch,yaw,0,'YXZ');render();
 }};
}
