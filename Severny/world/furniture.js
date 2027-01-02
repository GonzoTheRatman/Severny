// Interior furniture library, all dimensions in metres.
// Apartment design library. Meshes and material atlases are shared; a seeded
// household chooses a coherent finish, furniture family, hobby and daily routine.
let timber,cloth,rug,china=0xe7e2d7,home;
const brass=0xb39455,steel=0xa7adb0,ink=0x25272a;
// Upholstery, dark trim, accent, linen, paper, wood, kitchen enamel, carpet.
const homeColours=[
 [0x326161,0x293d48,0xe29b43,0xf5dfb7,0xead8b2,0x79462d,0x76a99b,0],
 [0x924541,0x532c30,0xd7ac61,0xe6cc9f,0xe6c7ad,0x673b2b,0xaab78c,0],
 [0x566944,0x34483e,0xc97942,0xe5ca94,0xced1a7,0x94582f,0xdbc682,2],
 [0x496186,0x273b56,0xc88c55,0xd6e0d9,0xc2d6d7,0x633f32,0x8eafc5,1],
 [0xb47732,0x513832,0x7faba0,0xecdcb6,0xe3cd9c,0x683824,0xc47547,4],
 [0x754966,0x452a41,0xd4a472,0xf1d6bd,0xdbc2bf,0x502f27,0xdfccae,5],
 [0x596e6b,0x32473f,0xc36038,0xcad3b7,0xd7daca,0xaa7246,0x589089,3],
 [0x9e5733,0x48322a,0xe7be78,0xe7d5b9,0xd9bf9f,0x835337,0xe0b058,1],
 [0x555f3d,0x3c3931,0xc99c53,0xe4cfbf,0xd7c8b7,0x5c3325,0xc9d2c4,5],
 [0x704237,0x3b4147,0xd5a456,0xe8cba0,0xb7cbc3,0x905632,0x89b4af,4]
];
function household(A,modern){
 const r=rng('household',movedFlat(A.id),A.signature);
 const own=A.id===OWN_FLAT,gran=A.id===GRAN;
 const colours=own?0:gran?1:seed(A.id,'colours')%homeColours.length;
 const [sofa,deep,accent,pale,paper,woodTone,kitchen,carpet]=homeColours[colours];
 const decor=rng('decor',A.signature);
 const theme=own?'study':gran?'needlework':pick(decor,['music','study','gardener','needlework','photography','tea','radio','chess']);
 const layout=own?0:seed(A.id,'seating')%(A.floorplan==='studio'?3:6);
 return {r,modern,own,gran,sofa,deep,accent,pale,paper,woodTone,kitchen,carpet,theme,layout,
   handle:modern?steel:brass,quiet:A.era==='abandoned'||['moving','camp','repair','paper','snow'].includes(A.storyId),
   edition:seed(A.id,"gallery"),art:Math.floor(r()*8),
   suite:Math.floor(r()*3),lamp:Math.floor(r()*3),full:A.era==='hoarder'?3:1+Math.floor(r()*2),
   hanging:own||gran||decor()<.41,curtain:pick(decor,[deep,pale,sofa,accent])};
}
// Quadrant fillets and a soft crown give cushions rolled edges rather than
// scaling a sphere. Independent normals preserve woven highlights at seams.
function filleted(rx,ry,rz,puff=0,n=9){
 const g=new T.BoxGeometry(1,1,1,n,n,n);
 const pos=g.attributes.position,norm=g.attributes.normal;
 const radii=[rx,ry,rz],v=[0,0,0],out=[0,0,0],slope=[0,0,0];
 for(let i=0;i<pos.count;i++){
  v[0]=pos.getX(i);v[1]=pos.getY(i);v[2]=pos.getZ(i);
  for(let j=0;j<3;j++){
   const k=Math.abs(v[j]),m=Math.sign(v[j]),r=radii[j];
   out[j]=m*Math.min(1,k*3)*(.5-r);
   slope[j]=m*Math.max(0,(k-1/3)*6);
  }
  const len=Math.hypot(...slope)||1;
  for(let j=0;j<3;j++){
   slope[j]/=len;
   out[j]+=slope[j]*(radii[j]+puff*(1-4*v[(j+1)%3]**2)*(1-4*v[(j+2)%3]**2));
  }
  pos.setXYZ(i,...out);norm.setXYZ(i,...slope);
 }
 if(puff)g.computeVertexNormals();
 return g;
}
const bevel=filleted(.048,.066,.048),seat=filleted(.11,.29,.15,.062),pillow=filleted(.23,.24,.31,.16);
const hoop=new T.TorusGeometry(.45,.05,7,28),dial=new T.CylinderGeometry(.5,.5,1,32);
function turned(path){
 const g=new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x,y)),28);
 return g;
}
const shadeForm=turned([[.49,0],[.5,.04],[.32,.93],[.27,1],[0,1]]);
const pottery=turned([[0,0],[.29,0],[.34,.04],[.5,.32],[.48,.57],[.24,.82],[.26,.98],[.23,1],[.18,.98],[.16,.83]]);
const bowlForm=turned([[0,0],[.21,0],[.42,.34],[.5,.9],[.49,1],[.46,1],[.365,.43],[.19,.17],[0,.17]]);
const tumbler=turned([[0,0],[.35,0],[.42,.04],[.5,.96],[.48,1],[.445,1],[.39,.17],[0,.15]]);
const legForm=turned([[0,0],[.32,0],[.27,.1],[.28,.61],[.43,.68],[.45,.78],[.32,.83],[.49,.91],[.5,1],[0,1]]);
const millwork=material(fineSurface(256,(g,w,h)=>{
 const r=rng('veneer');
 rect(g,'#f1dfca',0,0,w,h);
 for(let i=0;i<1700;i++){
  let x=r()*w,y=r()*h,L=6+r()*146;
  const dx=2*Math.sin(x*.23+y*.07);
  line(g,i%3?'#7f482722':'#ffedde60',.25+r()*1.7,x,y,x+dx,y+L*.55,x,y+L);
 }
 for(let i=0;i<14;i++){
  let x=r()*w,y=r()*h;
  for(let j=1;j<6;j++){g.strokeStyle='#69361824';g.lineWidth=.55;g.beginPath();g.ellipse(x,y,j*1.1,j*4,0,0,TAU);g.stroke()}
 }
 grain(g,r,17);
}),'VENEER');
const textile=material(fineSurface(256,(g,w,h)=>{
 const r=rng('tweed');
 rect(g,'#eee9df',0,0,w,h);
 for(let i=0;i<256;i++){
  rect(g,'#58342321',i,0,.53,h);rect(g,'#fff9e887',0,i,w,.64);
  for(let k=0;k<8;k++)rect(g,'#40201724',r()*w,i,2+r()*4,.76);
 }
 grain(g,r,38);
}),'TWEED');
const plaid=material(fineSurface(256,(g,w,h)=>{
 rect(g,'#f4e3bf',0,0,w,h);
 for(let j=0;j<2;j++){
  g.translate(w,0);g.rotate(Q);
  for(let x=0;x<w;x+=64){
   rect(g,'#33444989',x,0,22,h);rect(g,'#a3463085',x+34,0,8,h);
   for(let k=0;k<3;k++)rect(g,'#f8cb8fbb',x+5+k*6,0,1.2,h);
  }
 }
 grain(g,rng('wool'),37);
}),'TWEED');
const hangingPlaid=material(plaid.uniforms.tex.value,'DRAPE');
hangingPlaid.defines.TWEED=1;hangingPlaid.side=T.DoubleSide;
const enamel=material(fineSurface(96,(g,w,h)=>{
 rect(g,'#f8f6f1',0,0,w,h);grain(g,rng('glaze'),7);
}),'ENAMEL');
function soft(x,y,z,w,h,d,c,mat=millwork,a=0,b=0,geo=bevel){
 put(geo,mat,c,x,y,z,w,h,d,a,b);
}
function pad(x,y,z,w,h,d,c,mat=textile,a=0,b=0,geo=seat){soft(x,y,z,w,h,d,c,mat,a,b,geo)}
function vase(x,y,z,h,c){
 loose('vase',()=>{
  put(pottery,enamel,c,x,y,z,h*.67,h,h*.67);
  for(let i=0;i<5;i++){
   const t=i*2.39,X=x+.13*Math.cos(t),Y=y+h+.12+.064*(i%3),Z=z+.12*Math.sin(t);
   bar(x,y+h*.8,z,X,Y,Z,.006,0x576242);
   for(let j=0;j<4;j++)ball(X+.025*Math.cos(j*Q),Y+.014*(j%2),Z+.026*Math.sin(j*Q),.06,.051,.056,i%2?home.accent:0xe7d7be);
  }
 });
}
function ring(x,y,z,w,h,c,b=0,a=0){put(hoop,enamel,c,x,y,z,w,h,w,a,b)}
function mug(x,y,z,c=china){
 loose('mug',()=>{
  chinaCup(x,y,z,c,0x4f3022,c===china?0x33578a:brass);
  ao(x,z,.24,.19,y+.003,.63);
 });
}
function stack(x,y,z,n=3,a=0){
 local(x,z,a,()=>{
  for(let j=0;j<n;j++){
   const w=.26-j*.012,b=pick(home.r,[home.deep,home.sofa,rust,0x435f63,0x866541]);
   loose('book',()=>{
    local(0,0,(home.r()-.5)*.24,()=>{
     hardback(0,y+j*.05,0,w,.048,.188,b);
    });
   });
  }
 });
}
function lampStand(x,y,z,h=1.48){
 loose('lamp',()=>{
  const scale=h>1?1:.64,w=.47*scale;
  put(dial,enamel,home.handle,x,y+.017,z,w*.64,.034,w*.64);
  cyl(x,y+h*.43,z,.032,h*.86,home.handle);
  for(const u of [.047,.076,h-.364*scale])cyl(x,y+u,z,.065,.019,brass,enamel);
  bar(x,y+h-.29*scale,z,x+w*.29,y+h-.29*scale,z,.009,brass);
  cyl(x+w*.29,y+h-.39*scale,z,.005,.20*scale,brass);
  ball(x+w*.29,y+h-.49*scale,z,.024,.044,.024,ink);
  ball(x,y+h-.29*scale,z,.092,.14,.092,brass);
  put(shadeForm,linen,home.pale,x,y+h-.32*scale,z,w,.32*scale,w);
  ring(x,y+h-.312*scale,z,w,w,home.handle,Q);
  ball(x,y+h-.29*scale,z,.109,.118,.109,china,enamel);
  lampControl(x,y+h-.14*scale,z,()=>{
   ball(x,y+h-.29*scale,z,.117,.127,.117,0xffcb76,bulb);
   light(x,y+h-.34*scale,z,h>1?2.36:1.55,.29);
  });
 
 });
}
function table(x,z,w=1.45,d=.84,h=.79,c=timber){
 soft(x,h+.012,z,w,.066,d,c);
 soft(x,h-.048,z,w-.115,.095,d-.115,home.modern?home.deep:c);
 for(const s of [-1,1])for(const t of [-1,1]){
  const X=x+s*(w/2-.111),Z=z+t*(d/2-.111);
  if(home.modern)bar(X+s*.052,0,Z+t*.052,X,h-.03,Z,.046,ink);
  else put(legForm,millwork,c,X,0,Z,.089,h-.04,.089);
  ao(X,Z,.25,.23,.024,.68);
 }
 solid(x,z,w,d,0,h);build.boxes.at(-1).propTop=h+.044;ao(x,z,w*1.6,d*1.86,.027,.75);
}
function chair(x,z,a=0){
 local(x,z,a,()=>{
  seatControl(0,0);
  const modern=home.modern;
  for(const s of [-1,1]){
   for(const t of [-1,1])bar(.214*s,.01,t*.207,.17*s,.45,t*.16,.046,modern?ink:timber,millwork);
   bar(.17*s,.41,-.16,.201*s,.946,-.258,.043,timber,millwork);
  }
  soft(0,.419,0,.49,.063,.46,timber);
  pad(0,.478,.005,.483,.079,.455,home.sofa);
  if(home.suite===1)pad(0,.766,-.217,.467,.36,.076,cloth,textile,0,-.18,pillow);
  else{
   soft(0,.887,-.253,.471,.131,.058,timber,millwork,0,-.18);
   for(let j=-2;j<=2;j++)bar(j*.064,.469,-.165,j*.071,.867,-.244,.019,timber);
  }
  solid(0,0,.48,.506,0,.96);build.boxes.at(-1).propTop=.51;ao(0,0,.87,.87,.026);
 });
}
// A shared print sheet: painted landscapes, linocuts, family photographs,
// stationery, music sleeves and local newspapers.
function framePrint(x,y,z,w,h,i,a=0){
 const small=w<.31&&h<.39;
 // Choose once so packed paintings retain the same image on display.
 if(i<11)i=selectPrint(home,w,h,i,seed(x,y,z,a,i));
 loose(small?'frame':'painting',()=>{
  local(x,z,a,()=>{
   const edge=Math.min(.047,w*.084);
   soft(0,y,0,w,h,.043,home.modern?ink:timber);
   face(0,y,.024,w-edge,h-edge,0xe9ddc9);
   face(0,y,.027,w-edge*2.7,h-edge*2.7,whiteC,prints,0,i);
  });
 },null,!small,angle+a);
}
function journal(x,y,z,i=12,a=0){
 loose('journal',()=>{
  local(x,z,a,()=>{
   box(0,y+.008,0,.235,.016,.305,0xe2d7c2);
   box(-.116,y+.009,0,.006,.017,.306,0x806344);
   for(let k=0;k<3;k++)box(.117,y+.004+k*.004,0,.002,.001,.293,0xab9776);
   put(quad,prints,whiteC,0,y+.017,0,.235,.305,1,0,-Q,i);
  });
 });
}
// Clock faces share a texture, refreshed once per wristwatch minute.
const clockDisc=new T.CircleGeometry(.5,32);
let clockTexture=null,clockFaceMaterial=null,clockMinute=-1;
function clockHandsAt(h){
 return [h%12/12*TAU,(h*60%60)/60*TAU];
}
function updateClockFaces(){
 if(!clockTexture)return;
 const minute=Math.floor(hour*60)%1440;
 if(minute===clockMinute)return;
 clockMinute=minute;
 const g=clockTexture.image.getContext('2d'),[h,m]=clockHandsAt(minute/60);
 g.fillStyle='#e8dfca';g.fillRect(0,0,256,256);
 g.save();g.translate(128,128);
 for(let i=0;i<12;i++){
  const a=i*PI/6;
  line(g,'#262722',i%3?4:6,Math.sin(a)*98,-Math.cos(a)*98,Math.sin(a)*110,-Math.cos(a)*110);
 }
 for(const [a,len,width] of [[h,63,10],[m,91,6]])
  line(g,'#242520',width,0,0,Math.sin(a)*len,-Math.cos(a)*len);
 dot(g,'#242520',0,0,8);g.restore();clockTexture.needsUpdate=true;
}
function clockFace(x,y,z,diam){
 if(!clockTexture){
  clockTexture=paint(256,256,()=>{},false);
  clockFaceMaterial=material(clockTexture);
  updateClockFaces();
 }
 put(clockDisc,clockFaceMaterial,whiteC,x,y,z,diam,diam,1);
}
function timepiece(x,y,z,diam=.37){
 loose('clock',()=>{
 bar(x,y,z-.03,x,y,z+.016,diam,home.deep);
 bar(x,y,z+.011,x,y,z+.022,diam*.86,china);
  clockFace(x,y,z+.03,diam*.86);
 },null,'clock',angle);
}
function ceilingFixture(x,z,H,power,small=false){
 const y=H-(small?.235:.41);
 cyl(x,H-.031,z,.153,.062,china);cyl(x,(y+H)/2,z,.022,H-y,ink);
 if(!small&&home.lamp===0){
  for(let i=0;i<4;i++){
   const X=x+Math.sin(i*Q)*.34,Z=z+Math.cos(i*Q)*.34;
   bar(x,y+.053,z,X,y+.096,Z,.028,brass);
   cyl(X,y+.058,Z,.071,.104,brass);ball(X,y-.035,Z,.174,.166,.174,china,enamel);ball(X,y-.035,Z,.181,.174,.181,0xffd69a,bulb);
  }
 }else if(!small&&home.lamp===1){
  put(shadeForm,linen,home.pale,x,y-.091,z,.57,.292,.57);
  ring(x,y-.08,z,.57,.57,home.handle,Q);
  ball(x,y-.111,z,.126,.152,.126,china,enamel);
  ball(x,y-.111,z,.133,.16,.133,0xffc880,bulb);
 }else{
  cyl(x,y+.086,z,.284,.064,home.handle);
  ball(x,y,z,.361,.201,.361,china,enamel);ball(x,y,z,.371,.211,.371,0xffdbac,bulb);
 }
 light(x,y-.16,z,power,small?.38:.66);
}
// Folded fabric uses a real profile, so edges and highlights change as you pass.
const drape=new T.PlaneGeometry(1,1,48,10);
for(let i=0;i<drape.attributes.position.count;i++){
 const u=drape.attributes.uv.getX(i),v=drape.attributes.uv.getY(i);
 const phase=u*TAU*5+.42*Math.sin(v*4+u*5);
 drape.attributes.position.setXYZ(i,(u-.5)*(1.08-.2*v),v-.5+.005*Math.cos(phase),.041*Math.sin(phase));
}
drape.computeVertexNormals();
const linen=material(fineSurface(192,(g,w,h)=>{
 rect(g,'#e1d7bc',0,0,w,h);
 for(let i=0;i<w;i+=2){
  rect(g,'#78584622',i,0,.7,h);rect(g,'#fff9e951',0,i,w,.8);
 }
 for(let y of [5,8,183,186])rect(g,'#93725b75',0,y,w,1);
}),'WALL');
linen.side=T.DoubleSide;
const leaf=new T.PlaneGeometry(1,1,4,8);
for(let i=0;i<leaf.attributes.position.count;i++){
 const u=leaf.attributes.uv.getX(i)-.5,v=leaf.attributes.uv.getY(i);
 leaf.attributes.position.setXYZ(i,u*Math.sin(PI*v),v-.5,.07*Math.sin(v*PI)-.12*v*v-.038*Math.abs(u));
}
leaf.computeVertexNormals();
const foliage=material(fleck,'LEAF');foliage.side=T.DoubleSide;
function plant(x,z,y=0){
 loose('plant',()=>{
  cyl(x,y+.135,z,.288,.27,0xa55737);cyl(x,y+.271,z,.329,.065,0xc17b50);
  cyl(x,y+.308,z,.276,.016,0x382a23);
  cyl(x,y+.016,z,.339,.032,0x82422c,enamel);
  cyl(x,y+.22,z,.296,.016,0xe6bc81);
  for(let i=0;i<6;i++)ball(x+.106*Math.sin(i),y+.319,z+.106*Math.cos(i),.028,.017,.024,i%2?0x826348:0xc2a888);
  for(let i=0;i<12;i++){
   const a=i*2.4,H=.37+i*.028,X=.14*Math.sin(a),Z=.14*Math.cos(a);
   bar(x,y+.3,z,x+X,y+H,z+Z,.011,0x385531);
   put(leaf,foliage,[0x548049,0x435f34,0x78914e][i%3],x+X*1.27,y+H+.078,z+Z*1.27,.14,.305,1,a,.58);
  }
 });
}
function couch(x,z){
 const r=home.r,style=home.suite,seats=style===0?3:2;
 local(x,z,0,()=>{
  for(const side of [-1,1])seatControl(side*.48,.139,true);
  if(build!==town)build.sofa={x:ox,z:oz,a:angle};
  for(let s of [-1,1])for(let t of [-1,1])put(legForm,millwork,timber,s*.966,0,t*.329,.097,.225,.097);
  soft(0,.222,0,2.29,.194,.874,home.deep,textile);
  soft(0,.652,-.378,2.26,.842,.24,cloth,textile,0,-.074);
  for(let j=0;j<seats;j++){
   const w=1.906/seats,X=(j+.5-seats*.5)*w;
   pad(X,.405,.045,w-.008,.21,.811,cloth);
   pad(X,.775,-.244,w-.005,.61,.233,cloth,textile,0,-.16,pillow);
   if(style!==1)for(let k of [-1,1])ball(X+k*w*.21,.774,-.094,.038,.038,.017,home.deep);
   bar(X-w*.43,.438,.454,X+w*.43,.438,.454,.009,home.pale);
  }
  for(const s of [-1,1]){
   pad(s*1.065,.441,0,.235,.518,.963,cloth);
   if(style===0)bar(s*1.067,.681,-.395,s*1.067,.681,.391,.194,cloth,textile);
   else soft(s*1.067,.708,.02,.243,.058,.856,style===2?timber:cloth,style===2?millwork:textile);
   loose('pillow',()=>{
    pad(s*.743,.707,.042,.411,.436,.158,s>0?home.accent:home.pale,s<0&&style!==2?plaid:textile,-s*.29,-.29,pillow);
   });
  }
  if(r()<.83){
   const X=r()<.5?-.37:.37;
   pad(X,.539,.186,.494,.056,.524,home.pale,plaid);
   put(drape,hangingPlaid,home.pale,X,.334,.481,.485,.446,.47);
  }
  solid(0,0,2.4,1);build.boxes.at(-1).propTop=.533;ao(0,0,3.54,1.98,.029,1.04);
 });
}
function tv(x,z,w=1,a=0){
 local(x,z,a,()=>{
  const old=w<1.6,W=w+.24;
  soft(0,.277,0,W,.412,.516,timber);soft(0,.51,0,W+.045,.069,.57,timber);
  for(let s of [-1,1]){
   cyl(s*W*.38,.055,.17,.054,.11,ink);
   soft(s*W*.252,.279,.269,W*.47,.344,.037,timber);
   ball(s*.096,.27,.31,.043,.043,.048,home.handle);
  }
  const h=w*(old?.695:.578),y=.61+h*.5;
  if(build!==town)build.screen={x:ox,z:oz,a:angle,w,h,y,old};
  if(build!==town){
   // Power switch on the set, as with the radio. The picture only shows while it is on.
   const power=houseControl(.32*w,.64,old?.224:.042,.11,['Включить телевизор','Turn the TV on'],['Выключить телевизор','Turn the TV off']);
   power.needsPower=true;
   reveal(power,()=>old?face(-w*.058,y,.2785,w*.791,h*.832,0x9fc3d6,bulb):face(0,y,.041,w-.045,h-.044,0x9fc3d6,bulb));
  }
  if(old){
   soft(0,y,-.021,w,h,.473,0x373439,enamel);
   soft(-w*.058,y,.225,w*.791,h*.832,.105,0x27343d,enamel,0,0,seat);
   for(let j=0;j<11;j++)box(.409*w,y-.22*h+j*.023,.221,.106*w,.009,.012,ink);
   for(let j=0;j<2;j++)bar(.409*w,y+h*(.183+j*.141),.19,.409*w,y+h*(.183+j*.141),.24,.058,steel);
   box(0,.574,0,w*.7,.073,.333,ink);
  }else{
   for(let s of [-1,1])bar(s*w*.34,.55,.084,s*w*.285,.664,0,.029,ink);
   soft(0,y,0,w,h,.071,0x19191b,enamel);
   face(0,y,.039,w-.045,h-.044,0x263542,enamel);
  }
  ball(.32*w,.64,old?.224:.042,.013,.012,.01,0xca2512,bulb);
  solid(0,0,W,.56);build.boxes.at(-1).propTop=y+h/2;ao(0,0,W*1.6,1.06,.027);
 });
}
function bed(x,z,w=1.48){
 local(x,z,0,()=>{
  (build.beds??=[]).push({x:ox,z:oz,a:angle,w});
  if(build!==town)door(0,0,0,0,'bed','bed');
  const bedding=pick(home.r,[home.sofa,home.pale,0x758790,0xa69174]);
  for(let s of [-1,1])for(let t of [-1,1])put(legForm,millwork,timber,s*(w/2-.09),0,t*.926,.083,.32,.083);
  soft(0,.276,0,w,.193,2.09,timber);
  soft(0,.569,-1.018,w+.047,.818,.115,timber);
  pad(0,.471,0,w-.017,.221,2.035,0xf0edde);
  pad(0,.605,.278,w+.024,.149,1.51,bedding,home.suite===1?plaid:textile);
  pad(0,.703,-.375,w-.012,.079,.255,0xede5d4);
  const n=w>1.3?2:1;
  for(let i=0;i<n;i++)loose('pillow',()=>pad((i-.5*(n-1))*w*.46,.683,-.726,w*.9/n,.177,.405,0xebe6d9,textile,home.r()*.14-.07,.095,pillow));
  soft(0,.724,.678,w+.046,.091,.534,home.pale,plaid);
  for(const s of [-1,1])put(drape,hangingPlaid,home.pale,s*(w*.5+.018),.554,.679,.53,.408,.35,s*Q);
  solid(0,0,w,2.14);build.boxes.at(-1).propTop=.68;ao(0,0,w+1.23,3.26,.029,1.1);
 });
}
function spines(x,y,z,length,h){
 const r=home.r;
 let n=x;
 while(n<x+length-.048){
  const w=Math.min(x+length-n,.029+r()*.053),H=h*(.68+r()*.32);
  const c=pick(r,[home.deep,0x31535b,0x923f30,0x624130,0x63714c,0x3e3131,0x97805b,0xd1bb93]);
  loose('book',()=>{
   box(n+w*.5,y+H*.5,z,w-.003,H,.191,c);
   box(n+w*.5,y+H*.69,z+.098,w*.66,.013,.005,0xd8bd83);
   box(n+w*.5,y+H-.002,z-.004,w*.78,.006,.169,0xddcfab);
   box(n+w*.5,y+H*.87,z+.097,w*.94,.004,.004,0xc0a276);
   if(r()<.63)box(n+w*.5,y+H*.14,z+.098,w*.98,.006,.005,0xe6c89a);
  });
  n+=w;
 }
}
function cabinet(r,x,z,w,h,books=false,back=-.233){
 const low=h<1;
 local(x,z,0,()=>{
  if(books){
   box(0,h*.5,back+.003,w-.012,h-.01,.046,home.deep,millwork);
   for(let s of [-1,1])box(s*(w/2-.023),h*.5,0,.046,h,.49,timber,millwork);
   for(let j=0;j<5;j++){
    const y=.077+j*(h-.086)/5;
    box(0,y,0,w-.012,.033,.484,timber,millwork);
    const edge=-w*.5+.063;
    if(j===2&&!home.quiet){
     spines(edge,y+.018,.11,w*.39,.30);
     framePrint(.045*w,y+.168,.037,.254,.293,8+home.art%3);
     stack(w*.295,y+.018,.059,3);
    }else if(j===3&&home.suite===2){
     for(let k=0;k<6;k++)put(pottery,enamel,k%2?home.pale:home.accent,w*(k-2.5)*.136,y+.02,.05,.106,.227,.106);
    }else spines(edge,y+.018,.092,w-.126,.31);
   }
  }else{
   cupboard(0,0,0,w,h,.472,low?home.kitchen:timber,low?enamel:millwork,s=>{
    const X=w*.249*s;
    soft(X,h*.5,.249,w*.488,h-.075,.047,low?home.kitchen:timber,low?enamel:millwork);
    if(!home.modern&&!low){
     for(let t of [-1,1]){
      box(X+t*w*.194,h*.5,.28,.019,h-.267,.018,timber);
      box(X,h*.5+t*(h*.5-.133),.28,w*.39,.022,.018,timber);
     }
    }
    const a=low?h*.79:h*.47;
    bar(s*.073,a-.081,.311,s*.073,a+.081,.311,.019,home.handle);
    for(let t of [-1,1])bar(s*.073,a+t*.073,.267,s*.073,a+t*.073,.311,.017,home.handle);
   },low?'base'+x:null);
  }
  soft(0,h-.006,0,w+.047,.058,.549,low?home.kitchen:timber);
  box(0,.044,0,w-.068,.088,.441,timber);
  solid(0,0,w,.6);build.boxes.at(-1).propTop=h;ao(0,0,w+1,.99,.026);
 });
}
function tap(x,y,z,d){
 cyl(x,y+.13,z,.039,.266,steel);
 bar(x,y+.261,z,x,y+.261,z+.191,.034,steel);
 cyl(x,y+.24,z+.194,.039,.078,steel);
 for(const s of [-1,1]){
  const X=x+s*.115;
  cyl(X,y+.036,z,.058,.081,steel);
  movingParts(d,()=>{
   box(X,y+.081,z,.098,.019,.031,china);
   cyl(X,y+.095,z,.019,.01,s<0?0xb33e36:0x375692);
  },pivotMotion(housePoint(X,y,z),new V(0,1,0),s*1.35));
 }

}
function drinkBottle(draw){
 const b=loose('bottle',draw);
 if(b?.recipe)b.drinkable=b.recipe.drinkable=true;
}
function bottle(x,y,z,h,c,tableDrink=false){
 const label=seed(c,h)%4;
 const draw=()=>labelledBottle(x,y,z,h*.34,h,c,home.handle,houseLabels,label);
 if(tableDrink&&label!==2)drinkBottle(draw);else loose('bottle',draw);
}
function teapot(x,y,z){
 loose('teapot',()=>{
  const c=home.modern?steel:home.pale;
  cyl(x,y+.009,z,.144,.035,c,enamel);ball(x,y+.111,z,.254,.205,.251,c,enamel);
  ring(x,y+.1,z,.232,.232,home.handle,Q);
  cyl(x,y+.211,z,.16,.029,c);ball(x,y+.244,z,.062,.047,.06,ink);
  ring(x+.131,y+.126,z,.123,.155,home.handle);
  bar(x-.078,y+.068,z,x-.188,y+.176,z,.071,c,enamel);
  bar(x-.188,y+.176,z,x-.204,y+.193,z,.074,steel);
  bar(x-.204,y+.193,z,x-.206,y+.195,z,.053,ink);
  for(const a of [.072,.154])cyl(x,y+a,z,.239,.008,brass,enamel);
 });
}
// Small, ordinary tools use the same wood, steel and movable-object batches.
function kitchenKnife(x,y,z,a){
 loose('knife',()=>local(x,z,a,()=>{
  soft(-.105,y+.014,0,.125,.027,.037,0x513b2c,millwork);
  for(const X of [-.141,-.09])cyl(X,y+.029,0,.012,.004,steel);
  box(.058,y+.013,0,.2,.009,.038,steel);
  soft(.17,y+.013,-.009,.063,.009,.023,steel,enamel,0);
  box(.061,y+.015,.018,.194,.003,.004,0xd1d4d2);
 }));
}
function bedroomHockeyStick(x,z,a){
 loose('hockeyStick',()=>local(x,z,a,()=>{
  bar(0,.1,0,.115,1.43,-.075,.031,0xbd9866,millwork);
  bar(.088,1.11,-.057,.115,1.43,-.075,.035,0x4d483e);
  for(let i=0;i<5;i++)box(.103,1.27+i*.031,-.066,.034,.014,.036,0xe4ddca);
  soft(.112,.062,.015,.252,.077,.039,0xb18a54,millwork,-.07);
  box(.167,.06,.02,.145,.072,.04,0x3e3b36);
 }));
}
// Small, readable food shapes in the same enamel, wood and painted finish.
function kitchenItem(slot,kind,draw,dish=null,gate=null){
 const item=loose(kind,draw,gate,false,null,'kitchen-'+slot);
 if(item&&gate)item.served=true;
 if(item&&dish){
  item.served=true;
  (dish.servings??=[]).push(item);
 }
 return item;
}
function ryeSandwich(x,y,z,a=0){
 local(x,z,a,()=>{
  soft(0,y+.019,0,.132,.038,.102,0x81502b);
  soft(0,y+.038,0,.119,.012,.09,0xb3905d);
  box(-.006,y+.049,0,.104,.012,.082,0xf2dda0,plain,.12);
  cyl(-.026,y+.061,.012,.055,.013,0xb85749,enamel);
  cyl(.024,y+.061,-.013,.055,.013,0xb85749,enamel);
  for(const [X,Z] of [[-.039,.008],[-.018,.026],[.017,-.023],[.031,-.003]])ball(X,y+.068,Z,.009,.002,.008,0xf3c9a2);
 });
}
function preservedFood(x,y,z,gate){
 loose('parcel',()=>box(x,y+.008,z,.28,.016,.196,0xe9d9b8,enamel),gate);
 kitchenItem('sausage','sausage',()=>{
  for(let i=0;i<4;i++){
   const X=x-.09+i*.031;
   cyl(X,y+.025,z-.034,.067,.017,0x9c4339,enamel);
   cyl(X,y+.035,z-.034,.052,.005,0xcf7861,enamel);
   for(let j=0;j<3;j++)ball(X+(j-1)*.011,y+.038,z-.034+(j%2?.011:-.008),.007,.003,.008,0xf2c8a9);
  }
 },null,gate);
 kitchenItem('cheese','cheese',()=>{
  for(let i=0;i<3;i++)box(x+.054+i*.019,y+.026+i*.009,z+.038,.086,.013,.067,0xf4d98a,plain,-.14);
 },null,gate);
}
function fridgePantry(gate){
 // Pickled cucumbers in a jar and eggs in a cardboard tray.
 kitchenItem('pickles','bottle',()=>{
  cyl(3.83,.16,-4.58,.22,.174,0x697347,enamel);
  cyl(3.83,.25,-4.58,.23,.024,0xb4954f,enamel);
 },null,gate);
 kitchenItem('eggs','tray',()=>box(4.15,.095,-4.54,.36,.044,.23,0xa99a77,millwork),null,gate);
 for(let i=0;i<3;i++)for(let j=0;j<2;j++)kitchenItem('egg-'+i+j,'egg',()=>
  ball(4.04+i*.11,.134,-4.6+j*.11,.078,.099,.075,i%2?0xf0dfbb:0xe9c9a1),null,gate);
}
function bakedPirozhki(x,y,z,dish){
 for(let i=0;i<3;i++){
  const X=x+(i-1)*.074,Z=z+(i%2?.021:-.015);
  kitchenItem('pie-'+i,'pirozhok',()=>{
   ball(X,y+.028,Z,.086,.056,.104,i===1?0xcc8d3e:0xd9a44f,enamel);
   bar(X-.021,y+.053,Z,X+.021,y+.053,Z,.005,0xf3c888);
  },dish);
 }
}
function kitchen(r){
 const kc=home.kitchen;
 // Enamel fridge, divided door seals, magnets, a note and old snapshots.
 refrigerator();
 face(5.899,1.32,-4.897,2.911,.864,home.pale,home.tile,0,0,1,2.4,.74);
 for(let j=0;j<2;j++){
  const x=5+j*.92;
  cabinet(r,x,-4.65,.91,.86);
  if(j)soft(x,.902,-4.545,.916,.074,.751,0xc0b29e,enamel);
  else{
   // Leave a recess between the counter edges for the pressed-steel sink.
   for(const s of [-1,1]){
    box(x+s*.382,.902,-4.545,.153,.074,.751,0xc0b29e,enamel);
    box(x,.902,-4.545+s*.292,.616,.074,.167,0xc0b29e,enamel);
    soft(x+s*.316,.939,-4.545,.062,.032,.499,steel,enamel);
    soft(x,.939,-4.545+s*.219,.605,.032,.058,steel,enamel);
    box(x+s*.29,.917,-4.545,.02,.061,.4,0x697b81,enamel);
    box(x,.917,-4.545+s*.194,.58,.061,.02,0x738489,enamel);
   }
   soft(x,.889,-4.545,.606,.012,.401,0x81959a,enamel);
   cyl(x,.897,-4.585,.084,.006,0x46555c,enamel);
   for(let i=0;i<6;i++)cyl(x+.024*Math.cos(i*TAU/6),.902,-4.585+.024*Math.sin(i*TAU/6),.01,.005,ink);
  }
  cupboard(x,1.599,-4.706,.905,.71,.402,kc,enamel,s=>{
   soft(x+s*.224,1.949,-4.48,.436,.693,.062,kc,enamel);
   ball(x+s*.066,1.72,-4.427,.041,.045,.047,home.handle);
  },'wall'+j);
 }
 tap(5,.954,-4.779,waterControl(5,1.156,-4.585,.903));
 bottle(4.653,.944,-4.715,.236,0x617b53,true);
 cooker();
 for(let i of [-1,1])for(let j of [-1,1]){
  const X=6.84+i*.202,Z=-4.5+j*.187;
  cyl(X,.99,Z,.155,.049,ink);
  ring(X,1.021,Z,.249,.249,ink,Q);
  for(let a=0;a<2;a++)box(X,1.026,Z,.301,.02,.016,metal,plain,a*Q);
 }
 hoodControl();
 soft(6.84,1.832,-4.658,.865,.127,.53,steel,enamel);
 box(6.84,2.186,-4.748,.431,.68,.286,china,enamel);
 if(!home.quiet){
  bar(5.57,1.501,-4.792,6.23,1.501,-4.792,.025,steel);
  for(const x of [5.59,6.21])bar(x,1.501,-4.93,x,1.501,-4.792,.023,steel);
  for(let j=0;j<4;j++){
   const X=5.64+j*.159;
   kitchenItem('rack-'+j,'spoon',()=>{
    bar(X,1.498,-4.792,X,1.295,-4.736,.014,j%2?wood:steel);
    ball(X,1.265,-4.731,.057,.092,.032,j%2?wood:steel);
   });
  }
  const n=home.full+1;
  for(let j=0;j<n;j++){
   loose('tin',()=>{
    pantryTin(5.59+j*.188,.946,-4.58,.151,.239,j%2?0x88341f:0x687746,houseLabels,4+j);
    cyl(5.59+j*.188,1.196,-4.58,.16,.027,brass);
   });
  }
  const board=kitchenItem('board','board',()=>box(5.62,.952,-4.265,.28,.018,.175,0xb5834b,millwork));
  kitchenItem('counter','sandwich',()=>ryeSandwich(5.61,.962,-4.267,.1),board);
  if(home.modern)teapot(6.633,1.041,-4.31);
  else{
   loose('pot',()=>{
    cyl(7.044,1.128,-4.309,.284,.182,home.deep,enamel);
    cyl(7.044,1.226,-4.309,.305,.028,steel);
    ball(7.044,1.257,-4.309,.074,.035,.074,ink);
    for(let s of [-1,1])box(7.044+s*.171,1.181,-4.309,.067,.042,.044,ink);
   });
  }

 }
 const setting=home.r(),spot=diningSpot();
 local(spot.x,spot.z,0,()=>{
  table(0,0,1.43,1);chair(-1.08,.01,Q+.08);chair(-.04,.95,PI-.12);
  if(home.quiet)return;
  if(!home.modern){
   floor(0,.838,0,1.42,.97,0xe9d9ba,plaid);
   put(drape,hangingPlaid,0xe9d9ba,0,.737,.495,1.32,.204,.2);
  }
  if(home.gran){
   // The front half of this table is reserved for the carnations.
   samovar(.42,.845,-.2);
   mug(-.42,.845,-.18,home.deep);mug(.027,.845,-.257,china);
  }else if(setting<.36){
   const dish=loose('bowl',()=>put(bowlForm,enamel,china,.143,.845,-.076,.374,.108,.374));
   for(let j=0;j<5;j++){
    const x=.143+Math.sin(j*1.257)*.089,y=.947+j%2*.032,z=-.076+Math.cos(j*1.257)*.089;
    kitchenItem('fruit-'+j,'apple',()=>{
     ball(x,y,z,.11,.109,.112,[0xb63b2c,0xe3aa43,0x9fbd50,0xc85031,0xc1bd58][j],enamel);
     bar(x,y+.046,z,x+.007,y+.066,z-.003,.009,0x67452b);
    },dish);
   }
   mug(-.461,.843,.107,home.deep);journal(-.294,.843,-.221,13,.119);
   bottle(.542,.843,-.321,.324,0x597459,true);
  }else if(setting<.72){
   teapot(.327,.843,-.223);mug(-.436,.843,-.056,home.deep);
   if(home.full>1)mug(-.06,.843,.293,china);
   journal(-.199,.843,-.26,home.modern?15:13,.19);
   const dish=loose('bowl',()=>put(bowlForm,enamel,home.accent,.35,.845,.211,.201,.068,.201));
   bakedPirozhki(.35,.884,.211,dish);
  }else{
   vase(.377,.843,-.176,.298,home.deep);
   for(let k=0;k<2;k++){
    const X=k?.107:-.398,Z=k?.24:-.106;
    const plate=loose('plate',()=>{
     put(bowlForm,enamel,china,X,.844,Z,.288,.042,.288);
     ring(X,.885,Z,.254,.254,home.sofa,Q);
    });
    if(k){
     for(let j=0;j<4;j++)kitchenItem('potato-'+j,'potato',()=>{
      ball(X-.051+(j%2)*.103,.914,Z-.043+Math.floor(j/2)*.084,.08,.063,.071,0xf2d881,enamel);
      if(j>=2)cyl(X-.051+(j%2)*.103,.946,Z+.04,.018,.004,0x58763a);
     },plate);
    }else kitchenItem('table','sandwich',()=>ryeSandwich(X,.89,Z,-.18),plate);
    loose('spoon',()=>{
     bar(X+.184,.854,Z-.117,X+.184,.854,Z+.119,.011,steel);
     ball(X+.184,.856,Z-.078,.047,.012,.08,steel);
     ball(X+.184,.855,Z+.094,.026,.008,.068,steel);
    });
   }
   mug(-.527,.843,.236);mug(-.071,.843,-.289,home.accent);
  }
 });
 local(7.375,-1.574,-Q,()=>{timepiece(0,1.875,0)});
}
function bath(tile){
 bathroomControls();
 const basin=waterControl(4.79,1.067,5.124,.711);
 floor(5.36,.018,4.45,4.14,1.96,whiteC,tile,3,2);
 face(7.398,1.284,4.455,1.893,2.506,home.pale,tile,-Q,0,1,1.5,2);
 // A rolled rim, porcelain basin, exposed shower riser and a folded curtain.
 soft(6.96,.089,4.45,.853,.177,1.79,china,enamel);
 soft(6.96,.175,4.45,.791,.028,1.697,0xb7c9cd,enamel);
 cyl(6.955,.191,5.056,.098,.006,steel);
 solid(6.96,4.45,.88,1.79,0,.187);
 build.boxes.at(-1).tub=true;
 for(const s of [-1,1]){
  const X=6.96+s*.405,Z=4.45+s*.872;
  soft(X,.299,4.45,.085,.58,1.791,china,enamel);
  soft(X,.59,4.45,.119,.105,1.85,china,enamel);
  soft(6.96,.311,Z,.872,.61,.094,china,enamel);
  soft(6.96,.59,Z,.904,.108,.122,china,enamel);
  solid(6.96,Z,.904,.114,0,.64);
 }
 solid(6.56,4.45,.094,1.77,0,.64);build.boxes.at(-1).rim=true;
 bar(6.955,.735,5.339,6.955,2.214,5.339,.031,steel);
 bar(6.955,2.214,5.339,6.955,2.214,5.055,.028,steel);
 cyl(6.955,2.189,5.046,.151,.033,steel);
 bar(6.58,2.194,3.456,6.58,2.194,5.4,.031,steel);
 showerScreen();
 for(let j=0;j<4;j++)bottle(7.316,.65,4.7+j*.14,.16+.041*j,j%2?home.deep:china);
 ball(5.74,.129,4.99,.368,.226,.389,china);soft(5.74,.678,5.248,.539,.647,.27,china,enamel);
 put(bowlForm,enamel,china,5.74,.193,4.91,.533,.321,.691);ring(5.74,.537,4.909,.541,.683,china,Q);
 solid(5.74,4.99,.56,.743);build.boxes.at(-1).propTop=.54;
 cyl(4.79,.347,5.14,.242,.663,china);put(bowlForm,enamel,china,4.79,.663,5.075,.726,.231,.579);
 cyl(4.79,.705,5.124,.072,.005,steel);
 local(4.79,5.318,PI,()=>tap(0,.866,0,basin));
 soft(4.79,1.612,5.35,.719,.901,.051,0x94a7b3,enamel);
 apartmentMirror(4.79,1.612,5.319,.675,.857,PI);solid(4.79,5.08,.65,.53);build.boxes.at(-1).propTop=.9;
 box(4.79,1.119,5.273,.76,.035,.22,china);bottle(4.99,1.14,5.262,.193,home.sofa);
 soft(3.83,.48,5.01,.75,.96,.74,china,enamel);
 bar(3.83,.446,4.66,3.83,.446,4.6,.549,steel);
 ball(3.83,.447,4.599,.447,.443,.091,0x283641,enamel);
 bar(3.61,.812,4.65,3.61,.812,4.607,.121,china);box(3.98,.812,4.632,.234,.074,.016,ink);
 solid(3.83,5.01,.77,.74);build.boxes.at(-1).propTop=.98;
 for(let i=0;i<3;i++)loose('linen',()=>pad(3.82,1.013+i*.092,5,.539,.103,.362,i%2?home.pale:home.sofa));
 floor(5.652,.027,3.965,1.307,.625,home.sofa,textile);
}
