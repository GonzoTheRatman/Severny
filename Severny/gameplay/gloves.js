// Keep the save IDs stable while using the same fabric for every colour.
const gloveStyles=[
 {id:'depot',name:['Коричневые','Brown'],base:'#885837'},
 {id:'polar',name:['Синие','Blue'],base:'#275373'},
 {id:'rally',name:['Красные','Red'],base:'#b32e24'},
 {id:'atom',name:['Охристые','Ochre'],base:'#c27c22'},
 {id:'guard',name:['Оливковые','Olive'],base:'#626841'},
 {id:'night',name:['Тёмно-серые','Charcoal'],base:'#363941'},
 {id:'black',name:['Чёрные','Black'],base:'#18191b'},
 {id:'white',name:['Белые','White'],base:'#ffffff'},
 {id:'dark-green',name:['Тёмно-зелёные','Dark green'],base:'#243e2b'},
 {id:'purple',name:['Фиолетовые','Purple'],base:'#64417c'}
];
let gloves=gloveStyles[0];
const gloveKit=(()=>{
 const mat=()=>new T.MeshStandardMaterial({roughness:.8,vertexColors:true});
 const kit={back:mat(),cuff:mat(),body:mat(),welt:mat(),piping:mat(),sleeve:mat(),edge:mat()};
 kit.sleeve.color.set(0x36434d);kit.edge.color.set(0x202c38);
 const weave=paint(128,128,g=>{
  rect(g,'#eeeeee',0,0,128,128);
  for(let i=0;i<128;i+=4)line(g,'#00000022',2,i,0,i,128);
  grain(g,rng('weave'),28);
 });
 weave.colorSpace=T.SRGBColorSpace;
 kit.weave=weave;
 kit.snowflake=paint(512,256,g=>{
  g.drawImage(weave.image,0,0,512,256);
  g.globalCompositeOperation='multiply';
  rect(g,gloveStyles.find(s=>s.id==='polar').base,0,0,512,256);
  g.globalCompositeOperation='source-over';
  g.fillStyle='#e0eee9';g.textAlign='center';g.font='900 62px Arial';g.fillText('❄',256,136);
 });
 kit.snowflake.colorSpace=T.SRGBColorSpace;
 for(const mat of [kit.back,kit.cuff,kit.body,kit.welt,kit.piping,kit.sleeve])mat.map=weave;
 renderer.initTexture(weave);renderer.initTexture(kit.snowflake);
 return kit;
})();
function wearGloves(id){
 gloves=gloveStyles.find(s=>s.id===id)||gloveStyles[0];
 const k=gloveKit,polar=gloves.id==='polar';
 for(const mat of [k.body,k.welt,k.piping,k.cuff])mat.color.set(gloves.base);
 k.back.color.set(polar?'#ffffff':gloves.base);
 k.back.map=polar?k.snowflake:k.weave;
}
wearGloves(gloves.id);
function cycleGloves(dir){
 const i=gloveStyles.indexOf(gloves);
 wearGloves(gloveStyles[(i+dir+gloveStyles.length)%gloveStyles.length].id);
 click();saveWalk();
}

// Cross sections in millimetres [x,y,z,half width,half depth]. Their normals
// turn with the finger as it curls around the far side of the rim.
function gloveForm(parent,material,rows){
 const verts=[],uv=[],colors=[],indices=[],n=24;
 let mirror=false;
 for(let p=parent;p;p=p.parent)if(p.scale.x<0)mirror=!mirror;
 for(let i=0;i<rows.length;i++){
  const [x,y,z,w,d]=rows[i],a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)];
  const angle=Math.atan2(b[2]-a[2],b[1]-a[1]);
  for(let j=0;j<=n;j++){
   const t=(j/n-.5)*TAU,r=d*Math.cos(t);
   verts.push(x+w*Math.sin(t),y-r*Math.sin(angle),z+r*Math.cos(angle));
   // Mirror the texture along with the right glove's pose.
   uv.push(mirror?1-j/n:j/n,i/(rows.length-1));
   const facing=Math.max(0,Math.cos(t));
   const ao=(.35+.65*facing**.55)*(i===0||i===rows.length-1?.69:1);
   colors.push(ao,ao,ao);
   const k=i*(n+1)+j;
   if(i&&j)indices.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,material);parent.add(mesh);return mesh;
}
function wheelGrip(wheel,side){
 const k=gloveKit,hand=new T.Group();
 wheel.add(hand);
 const a=-side*.76;
 const grip=new V(-.193*Math.sin(a),.193*Math.cos(a),0);
 hand.position.copy(grip);
 hand.rotation.z=a;hand.scale.set(-side*.001,.001,.001);
 gloveForm(hand,k.back,[
  [0,-87,58,32,20],[0,-68,51,39,23],[0,-49,42,45,24],
  [0,-28,32,49,22],[0,-7,26,48,18],[0,6,24,46,14],[0,13,22,42,8]
 ]);
 for(let i=0;i<4;i++){
  const x=(i-1.5)*22,h=[-6,-1,2,0][i],w=i?12:10;
  gloveForm(hand,k.body,[[x,-6,25,w,13],[x,10,26,w,13],[x,22+h,18,w,12],
   [x,27+h,4,w,11],[x,25+h,-9,w,11],[x,15,-21,w,11],[x,3,-24,w,10],[x,-6,-22,5,5],[x,-8,-21,0,0]]);
  gloveForm(hand,k.welt,[[x,21+h,19,w+.4,12.4],[x,24+h,15,w+.4,12.4]]);
 }
 gloveForm(hand,k.body,[[24,-57,40,16,13],[36,-40,34,19,17],[48,-27,22,16,15],
  [54,-19,8,14,13],[57,-16,-6,13,12],[56,-12,-15,10,9],[55,-9,-18,0,0]]);
 const arm=new T.Group();hand.add(arm);arm.position.set(0,-70,51);
 gloveForm(arm,k.cuff,[[0,-46,12,42,31],[0,-32,8,43,32],[0,-15,4,43,32],[0,2,0,41,31],[0,9,-2,39,28]]);
 gloveForm(arm,k.sleeve,[[0,-275,155,78,68],[0,-155,72,73,65],[0,-120,55,64,59],[0,-90,35,69,57],
  [0,-72,23,61,51],[0,-54,16,64,49],[0,-40,12,56,41],[0,-32,9,39,30]]);
 gloveForm(arm,k.edge,[[0,-50,15,62,47],[0,-43,12,61,45],[0,-37,11,53,39]]);
 return {hand,arm,side,grip};
}
// A cupped palm over a round knob. Local +Y points along the fingers,
// +Z out of the back of the glove. Measurements are in millimetres.
function gearGrip(lever){
 const k=gloveKit,hand=new T.Group(),arm=new T.Group();
 lever.add(hand);hand.add(arm);
 const grip=new V(0,.171,.037);
 hand.position.copy(grip);hand.scale.setScalar(.001);
 gloveForm(hand,k.back,[
  [0,-82,35,32,21],[0,-68,37,36,23],[0,-51,40,41,23],
  [0,-31,45,46,21],[1,-10,48,47,18],[1,4,47,45,15],[1,13,44,41,10],[1,18,42,34,4]
 ]);
 for(let i=0;i<4;i++){
  const x=[-31,-10,12,32][i],w=[11,11.8,11,9.5][i],h=[-4,0,-3,-12][i];
  gloveForm(hand,k.body,[[x,-9,48,w,13],[x,7,48,w,13],[x,24+h,41+h*.35,w,12],
   [x,39+h,29,w,11],[x,47+h,12,w,10],[x*.96,47+h,-4,w,10],
   [x*.91,40+h,-18,w*.93,9],[x*.84,32+h,-24,w*.66,6],[x*.8,29+h,-26,0,0]]);
  gloveForm(hand,k.welt,[[x,14+h,46,w+.55,13],[x,18+h,44,w+.5,13],[x,21+h,42,w+.35,12.5]]);
 }
 gloveForm(hand,k.body,[[-21,-60,32,15,14],[-32,-44,27,19,18],[-44,-27,18,16,16],
  [-49,-12,7,14,14],[-49,5,-1,13,13],[-44,16,-7,11,11],[-40,21,-8,5,6],[-38,23,-8,0,0]]);
 arm.position.set(0,-71,36);
 gloveForm(arm,k.cuff,[[0,-54,0,40,34],[0,-38,0,39,32],[0,-20,0,38,30],[0,1,0,37,27],[0,10,0,33,23]]);
 gloveForm(arm,k.welt,[[0,-19,0,39,31],[0,-16,0,40,31],[0,-13,0,39,30]]);
 const folds=[[0,-352,0,0,0],[0,-339,0,49,46],[0,-309,0,72,65],
  [0,-254,0,69,62],[2,-228,0,68,61],[1,-208,0,62,56],[-2,-192,0,66,59],
  [-2,-177,0,65,58],[0,-154,0,60,55],[1,-137,0,61,56],[-1,-125,0,56,51],
  [1,-112,0,59,54],[2,-96,0,56,50],[0,-84,0,50,45],[0,-73,0,55,49],
  [0,-62,0,53,47],[0,-52,0,45,38],[0,-43,0,38,32]];
 gloveForm(arm,k.sleeve,folds);
 gloveForm(arm,k.edge,[[0,-64,0,54,48],[0,-60,0,54,47],[0,-48,0,46,39],[0,-44,0,40,34]]);
 // A raised seam follows the sleeve's outer folds.
 gloveForm(arm,k.edge,folds.slice(2,-2).map(([x,y,z,w,d])=>[x-.64*w,y,z+.77*d,1.4,1.3]));
 for(const x of [-17,0,17])gloveForm(hand,k.welt,[[x,-52,62,.3,.3],[x,-38,65,1.3,1.3],
  [x,-23,66,1.3,1.3],[x,-8,66,.3,.3]]);
 const elbow=new V(-.147,-.328,.263),axis=new V(0,-1,0),dir=new V(),inverse=new T.Quaternion();
 function pose(release){
  hand.position.copy(grip);
  hand.position.x-=release*.115;hand.position.y-=release*.124;hand.position.z+=release*.18;
  // Cancel the lever's tilt. The wrist follows its arc while the elbow stays by the seat.
  dir.copy(hand.position).applyQuaternion(lever.quaternion).add(lever.position).sub(elbow).negate();
  const yaw=Math.atan2(dir.x,dir.z);
  hand.rotation.set(-Q-.105,yaw,-.16,'YXZ');
  dir.applyQuaternion(inverse.copy(hand.quaternion).invert()).multiplyScalar(1000).sub(arm.position);
  hand.quaternion.premultiply(inverse.copy(lever.quaternion).invert());
  arm.scale.y=dir.length()/310;
  arm.quaternion.setFromUnitVectors(axis,dir.normalize());
 }
 pose(0);
 return {hand,arm,side:1,grip,pose};
}
function drivingGloves(wheel,grips){
 for(const {hand,arm,side,grip,pose} of grips){
  const reach=side<0?raise:mapRaise;
  const release=smooth(0,.52,reach);
  hand.visible=release<1;
  if(pose){pose(release);continue}
  hand.position.set(grip.x-Math.sin(wheel.rotation.z)*release*.34,
   grip.y-Math.cos(wheel.rotation.z)*release*.34,release*.12);
  // Counter-rotate the forearm about the wrist as the wheel turns.
  arm.rotation.z=-.84+side*wheel.rotation.z*.55;
 }
}
