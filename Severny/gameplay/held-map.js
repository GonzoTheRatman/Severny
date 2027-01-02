// Near-field model, like the wristwatch. The printed canvas stays in map
// coordinates. Only the hands, markers and paper transform move each frame.
let atlasView=null,mapRaise=0,mapFocus=0;
const mapRay=new T.Raycaster(),mapPointer=new T.Vector2();
function paperDepth(x,y){
 const ridge=Math.abs(Math.abs(x)/135-2)-1;
 return 20*ridge-32*(x/540)**2+15*Math.abs(y/450)
  +6*Math.sin(x/107+y/152)+9*Math.cos(y/84)*Math.pow(x/540,4);
}
function mapGlove(parent,side){
 const k=gloveKit,hand=new T.Group();parent.add(hand);
 hand.position.set(side*540,side===1?-221:-185,paperDepth(side*540,-210));
 hand.scale.x=side;
 // The four curled fingers support the sheet from behind. Only the thumb
 // crosses its front face. Keep the printed area clear at both grips.
 const wrist=new T.Group();hand.add(wrist);
 wrist.position.set(57,-88,-22);wrist.rotation.z=.39;
 gloveForm(wrist,k.sleeve,[[0,-565,16,125,124],[0,-315,12,123,110],[0,-232,8,105,98],
  [0,-188,6,115,95],[0,-138,1,92,86],[0,-93,0,105,92],[0,-62,0,95,84],[0,-48,0,78,67]]);
 gloveForm(wrist,k.edge,[[0,-83,0,103,91],[0,-71,0,105,92],[0,-57,0,94,83]]);
 gloveForm(wrist,k.cuff,[[0,-57,0,76,65],[0,-38,0,78,66],[0,2,0,76,65],[0,23,0,70,62]]);
 gloveForm(hand,k.body,[[56,-105,-40,42,38],[42,-65,-46,63,52],[22,-15,-50,69,55],
  [14,33,-48,65,41],[4,72,-41,49,32],[0,90,-42,27,19],[0,95,-42,0,0]]);
 for(let j=0;j<4;j++){
  const finger=new T.Group();hand.add(finger);
  finger.position.set(35-j*3,98-j*39,-36);finger.rotation.z=1.42;
  gloveForm(finger,k.body,[[0,-24,0,0,0],[0,-15,2,16,18],[0,9,0,21,24],
   [0,42,-5,21,21],[0,89,-8,17,18],[0,130-j*6,-15,0,0]]);
 }
 const thumb=new T.Group();hand.add(thumb);
 thumb.rotation.z=.81;thumb.position.set(15,9,27);
 gloveForm(thumb,k.body,[[0,-94,-47,0,0],[0,-71,-30,37,29],[0,-41,-6,39,36],[0,-8,4,34,32],
  [0,20,6,29,26],[0,57,3,28,24],[0,77,0,22,18],[0,88,0,0,0]]);
 gloveForm(thumb,k.welt,[[0,14,6,31,29],[0,21,6,31,28],[0,29,5,30,27]]);
 gloveForm(thumb,k.piping,[[0,18,6,32,29.4],[0,22,6,32,29]]);
 return hand;
}
function makeHeldMap(){
 const world=new T.Scene(),group=new T.Group(),cam=new T.PerspectiveCamera(28,1,100,4500);
 cam.fov=360/PI*Math.atan(540/2200);cam.position.z=2200;
 const key=new T.DirectionalLight(0xffefd7,2.1);
 key.position.set(-4,5,6);
 world.add(group,key,new T.HemisphereLight(0xecf3ff,0xa99887,1.9));
 const left=mapGlove(group,-1);
 mapGlove(group,1);
 const sheet=$('sheet');sheet.width=1080;sheet.height=900;
 const ink=new T.CanvasTexture(sheet);
 ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=4;
 const geo=new T.PlaneGeometry(1080,900,72,60),p=geo.attributes.position,shades=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i);
  p.setZ(i,paperDepth(x,y));
  // Darken the contact patch beneath each thumb and the worn edges.
  const grip=Math.hypot((Math.abs(x)-517)/49,(y+(x>0?189:153))/72);
  const c=1-.56*Math.exp(-grip*grip)-.11*Math.pow(Math.max(Math.abs(x)/540,Math.abs(y)/450),18);
  shades.push(c,c,c);
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 geo.computeVertexNormals();
 const page=new T.Mesh(geo,new T.MeshLambertMaterial({map:ink,vertexColors:true,side:T.DoubleSide,toneMapped:false}));
 group.add(page);
 const overlay=new T.Mesh(geo,new T.MeshLambertMaterial({map:ink,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}));
 overlay.position.z=1;overlay.renderOrder=1;group.add(overlay);
 // Small independent ink stamps avoid re-uploading the full map each frame.
 function stamp(size,draw){
  const tex=paint(128,128,g=>{g.translate(64,64);g.scale(128/size,128/size);draw(g)},false);
  tex.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(quad,new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false}));
  mesh.scale.set(size,size,1);group.add(mesh);return mesh;
 }
 const playerPin=stamp(68,g=>{
  dot(g,'#aa291344',0,0,18);
  g.beginPath();g.moveTo(0,-29);g.lineTo(11,-7);g.lineTo(-11,-7);g.closePath();
  g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#fff8df';g.stroke();g.fillStyle='#c71d16';g.fill();
  dot(g,'#fff8df',0,0,12);dot(g,'#c71d16',0,0,9);dot(g,'#f95939',-2,-2,3);
 });
 const cursor=stamp(36,g=>{
  for(const [color,width] of [['#fff9db',6],['#422e29',3]]){
   g.beginPath();g.arc(0,0,12,0,TAU);g.lineWidth=width;g.strokeStyle=color;g.stroke();
  }
  dot(g,'#a93222',0,0,3);
 });
 cursor.renderOrder=3;playerPin.renderOrder=2;
 const floorInk=paint(320,80,()=>{},false);floorInk.colorSpace=T.SRGBColorSpace;
 const floorPin=new T.Mesh(quad,new T.MeshBasicMaterial({map:floorInk,transparent:true,depthWrite:false,toneMapped:false}));
 floorPin.scale.set(144,36,1);floorPin.renderOrder=4;floorPin.visible=false;group.add(floorPin);
 const linework=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0x72409c,side:T.DoubleSide,toneMapped:false}));
 linework.visible=false;group.add(linework);
 return {world,cam,group,key,ink,page,left,playerPin,cursor,linework,floorPin,floorInk,floorText:'',
  reduced:matchMedia('(prefers-reduced-motion: reduce)')};
}
function paperRoute(m,path){
 if(m.path===path)return;
 m.path=path;m.linework.visible=path.length>1;
 if(!m.linework.visible)return;
 const points=[];
 // Subdivide long road segments so the ink follows every fold.
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],x=b.x-a.x,z=b.z-a.z,len=Math.hypot(x,z);
  if(!len)continue;
  const n=Math.ceil(len/12),dx=-2*z/len,dy=-2*x/len;
  for(let j=0;j<n;j++){
   for(const [t,s] of [[0,1],[1,1],[0,-1],[0,-1],[1,1],[1,-1]]){
    const X=a.x+x*(j+t)/n+s*dx,Y=6-a.z-z*(j+t)/n+s*dy;
    points.push(X,Y,paperDepth(X,Y)+2);
   }
  }
 }
 m.linework.geometry.dispose();
 m.linework.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
}
function placeStamp(pin,x,z,a=0){
 pin.position.set(x,6-z,paperDepth(x,6-z)+10);
 pin.rotation.z=a;
}
function showMapFloor(m,x,z){
 let floor=floorHere();
 if(!currentBlock&&inSchool(player.x,player.z))floor=Math.round((player.y-.24)/4.4)+1;
 if(!currentBlock&&balconyVisit)floor=registry.get(balconyVisit.id)?.floor||floor;
 const tunnel=tunnelHere();
 m.floorPin.visible=floor<0||floor>1;
 if(!m.floorPin.visible)return;
 const text=bi('Этаж ','Floor ')+String(floor).replace('-','−')+(tunnel?' → № '+tunnel.to.split(':')[0]:'');
 if(text!==m.floorText){
  m.floorText=text;const g=m.floorInk.image.getContext('2d');g.clearRect(0,0,320,80);
  rect(g,'#f7efd5',3,5,314,70);rect(g,'#38605e',3,5,5,70);
  g.font='bold 35px Arial';g.fillStyle='#283c3b';g.textAlign='center';g.textBaseline='middle';g.fillText(text,160,40,300);
  m.floorInk.needsUpdate=true;
 }
 placeStamp(m.floorPin,x+(x>415?-86:86),z+18);
}
function drawHeldMap(dt){
 if(!active){mapRaise=mapFocus=0;return}
 if(!mapRaise&&tool!=='map')return;
 const open=tool==='map',reduced=atlasView.reduced.matches;
 mapRaise=sat(mapRaise+(open?1:-1)*dt*(reduced?30:3.9));
 if(!mapRaise)return;
 const m=atlasView,{group,cam}=m,aspect=camera.aspect;
 mapFocus=mix(mapFocus,open&&(keys.KeyZ||keys.mapMouse)?1:0,1-Math.exp(-dt*15));
 const f=smooth(0,1,mapRaise),low=driving?1-mapFocus:0;
 const sway=reduced?0:Math.sin(time*1.7)+.55*Math.sin(bob*2);
 const w=1080*aspect,scale=mix(Math.min(driving?.636:.987,aspect*.87),1.62,mapFocus);
 cam.aspect=aspect;cam.updateProjectionMatrix();
 const panX=Math.max(0,540*scale-w*.46),panY=Math.max(0,450*scale-496);
 group.scale.setScalar(scale);
 group.position.set(low*Math.min(w*.25,Math.max(0,w*.5-465))-panX*survey.x/502,
  -182*low-25-1230*(1-f)+sway*3+panY*survey.z/364,0);
 group.rotation.set(-.105-.105*low-.48*(1-f)+sway*.004,.055+.09*low,-.017-.045*low+.17*(1-f)+sway*.004);
 m.left.visible=!driving;
 m.key.intensity=inside?2.1:1.55+.87*U.day.value;
 const [x,z]=mapPosition();
 placeStamp(m.playerPin,x,z,mapHeading());
 showMapFloor(m,x,z);
 placeStamp(m.cursor,survey.x,survey.z);
 paperRoute(m,navigation.path);
 renderer.autoClear=false;renderer.clearDepth();renderer.render(m.world,cam);renderer.autoClear=true;
}
async function prepareHeldMap(){
 atlasView=makeHeldMap();
 await prepareMapBases();
 const saved=selectedMode;selectedMode='free';
 try{drawMap()}finally{selectedMode=saved}
 renderer.initTexture(atlasView.ink);
 if(renderer.compileAsync)await renderer.compileAsync(atlasView.world,atlasView.cam);
 await loading('Карта и перчатки',.93);
 renderer.setRenderTarget(null);renderer.render(atlasView.world,atlasView.cam);
}
