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
function drivingGloves(wheel,grips){
 for(const {hand,arm,side,grip} of grips){
  const reach=side<0?raise:mapRaise;
  const release=smooth(0,.52,reach);
  hand.visible=release<1;
  hand.position.set(grip.x-Math.sin(wheel.rotation.z)*release*.34,
   grip.y-Math.cos(wheel.rotation.z)*release*.34,release*.12);
  // Counter-rotate the forearm about the wrist as the wheel turns.
  arm.rotation.z=-.84+side*wheel.rotation.z*.55;
 }
}
