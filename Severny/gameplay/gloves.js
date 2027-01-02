// Stable save IDs. New designs only need a palette, finish and stitched motif.
const gloveStyles=[
 {id:'depot',name:['Автобаза','Motor pool'],base:'#885837',trim:'#392c27',thread:'#e8c287',mark:'23',finish:'hide'},
 {id:'polar',name:['Полярник','Polar expedition'],base:'#275373',trim:'#142d41',thread:'#e0eee9',mark:'❄',finish:'knit'},
 {id:'rally',name:['Ралли','Rally team'],base:'#b32e24',trim:'#361f21',thread:'#fff1d2',mark:'01',finish:'race'},
 {id:'atom',name:['Атом','Atom'],base:'#c27c22',trim:'#252e31',thread:'#fff0b6',mark:'⚛',finish:'work'},
 {id:'guard',name:['Полевые','Field issue'],base:'#626841',trim:'#303524',thread:'#e6d19b',mark:'★',finish:'work'},
 {id:'night',name:['Ночная смена','Night shift'],base:'#363941',trim:'#17191e',thread:'#97c4c6',mark:'С',finish:'hide'}
];
let gloves=gloveStyles[0];
function glovePrint(style,cuff){
 const {base,thread,trim,mark,finish}=style;
 const tex=paint(512,256,g=>{
  const r=rng('gloves',style.id);
  rect(g,base,0,0,512,256);
  if(cuff){
   rect(g,trim,0,0,512,256);
   for(let x=0;x<512;x+=8)rect(g,'#ffffff28',x,0,3,256);
   rect(g,base,0,46,512,135);
   for(const y of [26,194])rect(g,thread,0,y,512,9);
   if(finish==='race')for(let j=0;j<3;j++)for(let i=0;i<32;i++)
    rect(g,(i+j)%2?thread:trim,i*16,80+j*32,16,32);
   else for(let i=0;i<4;i++){
    g.fillStyle=thread;g.font='900 62px Arial';g.textAlign='center';g.fillText(mark,64+i*128,138);
   }
  }else{
   // Leave the palm dark. Centre the patch on the back of the hand.
   for(const x of [0,380])rect(g,trim,x,0,132,256);
   for(const x of [140,362])rect(g,thread,x,0,6,256);
   for(let i=-1;i<=1;i++){
    const x=256+i*48;
    line(g,trim,6,x,0,x,66,x+i*11,85);
    for(let j=0;j<7;j++)rect(g,thread,x-1,4+j*9,2,5);
   }
   if(finish==='race')for(let i=0;i<12;i++)
    rect(g,i%2?thread:trim,160+i*16,178,16,16);
   if(finish==='work')for(let j=0;j<3;j++)line(g,thread,6,174,155+j*12,256,180+j*12,338,155+j*12);
   if(finish==='knit')for(let i=0;i<16;i++){
    const x=i*32;
    line(g,thread,5,x,175,x+16,195,x+32,175);
    line(g,thread,5,x,175,x+16,155,x+32,175);
   }
   dot(g,trim,256,119,51);
   g.beginPath();g.arc(256,119,44,0,TAU);g.setLineDash([5,4]);g.strokeStyle=thread;g.lineWidth=2;g.stroke();
   g.fillStyle=thread;g.textAlign='center';g.font='900 '+(mark.length>1?44:62)+'px Arial';g.fillText(mark,256,136);
  }
  if(finish==='knit'||cuff)for(let y=0;y<256;y+=5)for(let x=0;x<512;x+=8)
   line(g,'#ffffff25',1.8,x,y,x+4,y+3,x+8,y);
  grain(g,r,finish==='hide'?34:22);
 });
 tex.colorSpace=T.SRGBColorSpace;return tex;
}
const gloveKit=(()=>{
 const mat=()=>new T.MeshStandardMaterial({roughness:.8,vertexColors:true});
 const kit={back:mat(),cuff:mat(),body:mat(),welt:mat(),piping:mat(),sleeve:mat(),edge:mat()};
 kit.sleeve.color.set(0x36434d);kit.edge.color.set(0x202c38);
 const weave=paint(128,128,g=>{
  rect(g,'#eeeeee',0,0,128,128);
  for(let i=0;i<128;i+=4)line(g,'#00000022',2,i,0,i,128);
  grain(g,rng('weave'),28);
 });
 for(const mat of [kit.body,kit.welt,kit.sleeve])mat.map=weave;
 for(const style of gloveStyles){
  style.back=glovePrint(style,false);style.cuff=glovePrint(style,true);
  renderer.initTexture(style.back);renderer.initTexture(style.cuff);
 }
 return kit;
})();
function wearGloves(id){
 gloves=gloveStyles.find(s=>s.id===id)||gloveStyles[0];
 const k=gloveKit;
 k.body.color.set(gloves.base);k.welt.color.set(gloves.trim);k.piping.color.set(gloves.thread);
 k.back.map=gloves.back;k.cuff.map=gloves.cuff;
 k.body.roughness=k.back.roughness=gloves.finish==='hide'?.49:.85;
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
   // The right glove mirrors the pose but keeps its lettering readable.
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
