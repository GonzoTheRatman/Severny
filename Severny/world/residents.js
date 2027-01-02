// 13a · Residents. One dynamic instance stream per silhouette, shared by both cameras.
// Coordinates are metres, local +Z is forward. Reactions briefly override the timetable.
await loading("Расписание жителей",.92);
const life=await (async()=>{
 const cos=Math.cos,sin=Math.sin,abs=Math.abs,black=0x262529,cream=0xe6d9bd;
 const wool=[0x444854,0x765040,0x35616a,0x824138,0x777960,0x385177,0x95402e,0x615566,0x3f584c,0x997044,0x46525b,0x403634];
 const scarves=[0xb94929,0xb19850,0x905764,0x567976,0x596687,0xd7b994,0x8d2523];
 const porcelain=0xd6c9b3;
 const hair=[0x4a2d24,0x342928,0x947047,0x633f2c,0x382a23,0xac7740];
 // Four by four fabric and surface atlas, shared by every instance.
 const cloth=material(await atlasBoot(4,128,function tailoring(g,R,i,w){
  const dark='#342825',light='#fff9e2';
  const fleck=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  const glow=(x,y,rx,ry,c)=>{
   g.save();g.translate(x,y);g.scale(rx,ry);
   const p=g.createRadialGradient(0,0,0,0,0,1);p.addColorStop(0,c);p.addColorStop(1,'#00000000');
   rect(g,p,-1,-1,2,2);g.restore();
  };
  rect(g,i===2?'#eae2d8':'#fffefa',0,0,w,w);
  if(i===1){
   // No features, painted shadows or skin marks on the blank oval.
   grain(g,R,4);return;
  }
  if(i===2||i===15){
   for(let j=0;j<1100;j++){
    const x=R()*134-3,y=R()*154-23;
    line(g,R()<.5?'#26161061':'#fff7dd76',R()*.7+.25,x,y,x+sin(x*.6)*2+R(),y+(i===15?6:23));
   }
  }
  if(i===3||i===10){
   for(let y=9;y<128;y+=20){
    if(i===3)for(let k=-4;k<=4;k++)line(g,'#301c1a21',1.2,0,y+k,128,y+k);
    if(i===3){line(g,'#301a1466',1,0,y,128,y);line(g,'#fff7d9de',1,0,y+2,128,y+2)}
   }
   for(const x of [1,28,64,100,127])line(g,'#21160e65',.86,x,0,x,128);
   for(const y of [5,121,124])line(g,'#21160e59',1,0,y,128,y);
   for(let n=0;n<19;n++)glow(R()*128,R()*128,2,18,'#4021172c');
  }
  if(i===4||i===12){
   for(const y of (i===4?[33,91]:[62])){
    rect(g,'#4822225c',0,y-9,w,18);
    for(const s of [-1,1])rect(g,light,0,y+10*s,w,1.8);
    for(let x=0;x<130;x+=10){
     line(g,light,1.8,x-5,y,x,y-6,x+5,y,x,y+6,x-5,y);
     fleck(x,y,1.3,light);
    }
   }
  }
  if(i===8){
   for(let j=0;j<128;j+=16){
    for(const k of [0,1]){
     g.save();if(k){g.translate(128,0);g.rotate(Q)}
     rect(g,'#22192171',j,0,6,w);rect(g,'#fff1c697',j+1,0,.8,w);rect(g,'#7e2c29ae',j+11,0,1,w);g.restore();
    }
   }
  }
  if(i===11)for(let y=0;y<130;y+=12)for(let x=(y%24?6:0);x<130;x+=12){
   for(let j=0;j<5;j++)fleck(x+sin(j*1.257)*1.8,y+cos(j*1.257)*1.8,1.21,'#fffcca');
   fleck(x,y,1.27,'#803735');line(g,'#dbf590',1,x,y+2,x+3,y+5);
  }
  if(i===9||i===7||i===14){
   for(const y of [6,117])for(let x=0;x<128;x+=4)line(g,'#57281680',1.3,x,y,x+2.7,y);
   if(i===9)rect(g,'#684d424c',0,40,128,3);
  }
  if(i===13){
   rect(g,dark,6,9,116,2);rect(g,dark,6,33,116,1);g.font='bold 18px Georgia';g.fillStyle=dark;g.fillText('ИЗВЕСТИЯ',8,28);
   for(let j=0;j<3;j++)for(let y=38;y<119;y+=3)rect(g,'#473a37ce',7+j*39,y,30+R()*6,1);
   rect(g,'#776f66',45,39,36,31);glow(62,52,10,14,light);
  }
  if(i===5||i===6||i===4||i===12){
   for(let j=0;j<128;j+=1.46)line(g,'#2c21232a',.67,j,0,j,128);
   if(i===5)for(let y=-4;y<128;y+=3)for(let x=0;x<128;x+=8)line(g,'#3c313347',.74,x,y,x+4,y+2,x+8,y);
  }
  if(i!==0&&i!==13){
   glow(62,0,106,23,'#2b181470');glow(62,129,114,14,'#29172470');
  }
  grain(g,R,i===15?59:i===0?10:29);
 }),'CITIZEN',4);
 const dye=(c,f)=>Math.min(255,(c>>16)*f)<<16|Math.min(255,(c>>8&255)*f)<<8|Math.min(255,(c&255)*f);
 const people=new T.Group(),reflection=new T.Group(),rooms=new T.Group();
 people.userData.blastHide=true;scene.add(people);cockpit.rearScene.scene.add(reflection);
 function profile(path,n=10){
  return new T.LatheGeometry(path.map(([y,w])=>new T.Vector2(w*.5,y)),n);
 }
 function carPane(){
  const g=new T.PlaneGeometry(),p=g.attributes.position;
  p.setX(0,-.372);p.setX(1,.423);return g;
 }
 const forms=[
  new T.SphereGeometry(.5,10,7),new T.BoxGeometry(),
  profile([[-.5,0],[-.5,.74],[-.43,.88],[.24,1],[.41,.94],[.5,.67],[.5,0]],8),
  profile([[-.5,0],[-.5,.98],[-.19,.93],[.04,.89],[.28,1],[.4,.95],[.5,.53],[.5,0]],12),
  profile([[-.5,0],[-.487,.247],[-.451,.449],[-.391,.62],[-.278,.789],[-.146,.925],[.005,.991],[.126,1],[.254,.946],[.355,.829],[.434,.636],[.48,.384],[.5,0]],28),
  new T.TorusGeometry(.453,.047,5,14),new T.PlaneGeometry(),
  new T.CylinderGeometry(.5,.5,1,10),new T.SphereGeometry(.5,6,4),new T.BoxGeometry(),
  // Belted greatcoat, quilted jacket, boots and soft crown.
  profile([[-.5,0],[-.5,1.08],[-.47,1.1],[-.24,1.02],[-.026,.916],[.006,.863],[.17,.958],[.36,1.03],[.438,.929],[.50,.546],[.50,0]],14),
  profile([[-.5,0],[-.5,.866],[-.458,.872],[-.433,.988],[-.31,1.03],[-.03,.984],[.263,1.036],[.414,.963],[.493,.592],[.5,0]],14),
  profile([[-.5,0],[-.473,.921],[-.326,1],[-.107,.848],[.108,.87],[.395,.953],[.5,1],[.5,0]],10),
  profile([[-.5,0],[-.484,.99],[-.25,1.01],[.044,.98],[.27,.85],[.415,.558],[.5,0]],14),
  new T.PlaneGeometry(),carPane()
 ];
 const carShapeStart=forms.length,carPlate=carShapeStart+6,carLampStart=carShapeStart+zhiguli.shapes.length;
 const sizes=[3400,2900,2600,450,230,260,450,1450,2600,220,260,260,520,480,220,220,
  4600,1480,80,80,80,260,2,...Array(zhiguli.shapes.length-7).fill(80),120,120];
 const trafficForms=forms.concat(zhiguli.shapes,cube,zhiguli.shapes[1]);
 const ghostMaterials=new Map();
 function ghostMaterial(mat){
  if(ghostMaterials.has(mat))return ghostMaterials.get(mat);
  const m=mat.clone();m.uniforms=mat.uniforms;m.transparent=true;m.depthWrite=false;
  m.fragmentShader=mat.fragmentShader.replace('void main(){','void busSurface(){')+
   '\nvoid main(){busSurface();gl_FragColor.a='+ (mat.transparent?'gl_FragColor.a*.5':'.5') +';}';
  ghostMaterials.set(mat,m);return m;
 }
 function stream(holder,outdoor,ghost=false){
  return (outdoor&&!ghost?trafficForms:forms).map((src,i)=>{
   const geo=src.clone(),cap=ghost?Math.max(64,sizes[i]>>3):outdoor?sizes[i]:Math.max(32,sizes[i]>>4);
   const info=new T.InstancedBufferAttribute(new Float32Array(cap*4).fill(1),4);info.setUsage(T.DynamicDrawUsage);geo.setAttribute('info',info);
   const mat=i===carPlate?zhiguli.label:i===6?shade:i===9||i>=carLampStart?bulb:i>=carShapeStart?plain:i>=14?pane:cloth;
   const m=new T.InstancedMesh(geo,ghost?ghostMaterial(mat):mat,cap);
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3),3).setUsage(T.DynamicDrawUsage);
   m.count=0;m.frustumCulled=false;holder.add(m);
   if(outdoor){
    const copy=new T.InstancedMesh(geo,m.material,1);
    copy.instanceMatrix=m.instanceMatrix;copy.instanceColor=m.instanceColor;
    copy.frustumCulled=false;copy.count=0;reflection.add(copy);m.twin=copy;
   }
   return m;
  });
 }
 const mirrorPlayer=new T.Group();mirrorPlayer.visible=false;
 const street=stream(people,true),room=stream(rooms,false),ghostStreet=stream(people,true,true),mirrorBody=stream(mirrorPlayer,false);
 let batch=street,near=true,mid=true;
 const neck=new T.Matrix4(),root=new T.Matrix4(),point=new V(),Y=new V(0,1,0),spin=new T.Euler(),quat=new T.Quaternion(),scale=new V();
 // Limb poses are written straight to an instance buffer. A scene object
 // would also convert each limb quaternion back to unused Euler angles.
 const piece={position:new V(),scale:new V(),quaternion:new T.Quaternion(),matrix:new T.Matrix4()};
 function base(x,y,z,a,k=1,tilt=0,roll=0){
  root.compose(point.set(x,y,z),quat.setFromEuler(spin.set(tilt,a,roll,'YXZ')),scale.setScalar(k));
 }
 function push(i,c,fabric=0,aligned=false){
  const m=batch[i],j=m.count;
  if(j>=m.instanceMatrix.count)return;
  if(aligned){
   // Body-local axes already match the root. Scale its columns directly.
   piece.matrix.copy(root).scale(piece.scale);
   piece.matrix.setPosition(piece.position.applyMatrix4(root));
  }else{
   piece.matrix.compose(piece.position,piece.quaternion,piece.scale).premultiply(root);
  }
  m.setMatrixAt(j,piece.matrix);
  const data=m.geometry.attributes.info.array;
  data[j*4+2]=i===4?1:fabric;
  data[j*4+3]=c===porcelain?-1:i===6?(fabric||1):i===9?1:fabric;
  m.instanceColor.setXYZ(j,(c>>16)/255,(c>>8&255)/255,(c&255)/255);m.count++;
 }
 function part(i,c,x,y,z,w,h,d,p=0,a=0,b=0,fabric=0){
  piece.position.set(x,y,z);piece.scale.set(w,h,d);
  if(p||a||b){piece.quaternion.setFromEuler(spin.set(p,a,b,'YXZ'));push(i,c,fabric)}
  else push(i,c,fabric,true);
 }
 function oval(c,x,y,z,w,h,d,p=0,a=0,b=0){part(mid?0:8,c,x,y,z,w,h,d,p,a,b)}
 function box(c,x,y,z,w,h,d,p=0,a=0,b=0){part(1,c,x,y,z,w,h,d,p,a,b)}
 function limb(c,x,y,z,X,H,Z,w,d=w,shape=2,fabric=0){
  point.set(X-x,H-y,Z-z);const l=point.length();if(l<.0001)return;
  piece.quaternion.setFromUnitVectors(Y,point.multiplyScalar(1/l));piece.position.set((x+X)/2,(y+H)/2,(z+Z)/2);
  piece.scale.set(w,l+w*.33,d);push(shape,c,fabric);
 }
 const dot=(c,x,y,z,w,h,d)=>part(8,c,x,y,z,w,h,d);
 function dog(id,t,walk,hand,sniff){
  const c=[0xc68a4d,0x564641,0xceb797,0x403431][id%4],x=.804+.093*sin(time*1.52+id)+.106*sniff,z=.506+.095*sin(time*2.08+id);
  const nose=.622-.396*sniff+.023*sin(time*5.71),reach=.36+.152*sniff;
  part(6,black,x,.016,z,.807,1.48,1,-Q);
  const stride=walk?sin(t*1.87):0;
  oval(c,x,.422,z,.277,.332,.699);oval(cream,x,.428,z+.195,.228,.299,.228);
  limb(c,x,.43,z+.19,x,nose,z+reach,.221);
  part(0,c,x,nose,z+reach,.263,.26,.267,0,0,0,15);
  oval(cream,x,nose-.032-.072*sniff,z+reach+.128,.152,.117,.182,sniff*.6);
  dot(black,x,nose-.011-.099*sniff,z+reach+.212,.074,.054,.041);
  for(const s of [-1,1]){
   oval(0x513b30,x+s*.108,nose+.059,z+reach-.021,.078,.198,.115,-.2,0,s*.22);
   dot(black,x+s*.064,nose+.035,z+reach+.114,.029,.028,.026);
   if(near)dot(cream,x+s*.064,nose+.041,z+reach+.125,.008,.008,.008);
   for(const f of [-1,1]){
    const X=x+s*.079,Z=z+f*.224,m=s*f*stride*.123,h=.05+(walk?Math.max(0,cos(t*1.87)*s*f)*.083:0);
    limb(c,X,.408,Z,X,.203+h,Z+m*.45-f*.058,.105);
    limb(cream,X,.22+h,Z+m*.45-f*.058,X,h,Z+m,.062);
    oval(black,X,h,Z+m+.022,.075,.075,.125);
   }
  }
  limb(c,x,.417,z-.274,x+.075*sin(time*6),.573,z-.53,.081);
  limb(c,x+.075*sin(time*6),.573,z-.53,x+.14*sin(time*6),.72,z-.61,.052);
  const H=.451+(nose-.451)*.614,Z=z+.19+(reach-.19)*.614;
  part(7,0x992d21,x,H,Z,.246,.059,.243,Math.atan2(reach-.19,nose-.43));
  let prev=hand;
  for(let i=1;i<=5;i++){
   const k=i*.2,next=[mix(hand[0],x,k),mix(hand[1],H+.085,k)-sin(PI*k)*.113,mix(hand[2],Z,k)];
   limb(0x39251f,...prev,...next,.013,.013,7);prev=next;
  }
 }
 const attire=createWardrobe({part,box,limb,dye,cream,black});
 function person(id,x,y,z,a,job='',pose='',dist=0,k=1,prop='',motion=null,finalBody=false){
  if(!finalBody&&residentDowned(id,!!inside&&eye===player))return;
  if(!finalBody&&eye===player&&!onBus&&(reactions.people.size||reactions.absent.size||reactions.witnesses.size)){
   if(reactions.absent.has(id))return;
   const r=reactions.people.get(id);
   if(r&&motion!==r){
    r.home.x=x;r.home.z=z;r.home.y=y;return;
   }
   const w=reactions.witnesses.get(id);
   if(w){
    const t=smooth(0,.27,w.age)*(1-smooth(w.duration-.5,w.duration,w.age));
    const turn=Math.atan2(w.x-x,w.z-z)-a;
    const angle=Math.atan2(sin(turn),cos(turn))*t;
    if(!pose||pose==='walk')a+=angle*.68;
    motion={...motion,look:Math.max(-.85,Math.min(.85,angle*.45)),signal:t,nod:.17*t};
   }
  }
  if(!inside&&ruins.size)for(const s of ruins)if(!siteRange(s,x,z))return;
  if(!finalBody&&inside?.actions&&eye===player&&['eat','book','study','tv','sit'].includes(pose)){
   for(const seat of inside.actions)if(seat.seat&&Math.hypot(x-seat.point.x,z-seat.point.z)<.51){
    seat.occupied=true;
    if(inside.seated===seat)standUp();
   }
  }
  const dx=x-eye.x,dz=z-eye.z,d=dx*dx+dz*dz;
  const fall=eye===player&&!onBus&&contacts.falls.size?contacts.falls.get(id):null;
  if(d>92*92||abs(y-eye.y)>14||!fall&&offscreen(x,y,z,prop==='dog'?5:2.6))return;
  near=d<19*19;mid=d<42*42;
  const {kid,old,look,size:bodyScale,length:pace}=walkingCycle(id,job,k);
  const summer=summerActive()&&pose!=='sleep';
  const outside=!summer&&(job==='coat'||job==='child'||job==='shift');
  const girl=(id>=30000?id+1:id)%2===1,white=job==='chemist'||job==='chef';
  const military=job==='escort',worker=job==='worker'||job==='shift'||job==='mechanic';
  const sitting=pose==='eat'||pose==='book'||pose==='sit'||pose==='study'||pose==='tv',asleep=pose==='sleep';let walking=pose==='walk';
  const winter=outside&&!inside&&!(inShop(x,z)||inPharmacy(x,z)||inPost(x,z));
  const chill=winter?sat(wx.snow*.58+wx.wind*.62)*(.72+.28*sin(time*1.1+id)):0;
  const talking=motion?.talk||0,signal=motion?.signal||0,glance=motion?.look||0;
  const cut=(look>>>7)%6,size=asleep?k:bodyScale;
  if(fall){
   const landing=fall.nodes[0].pos;
   if(fall.final||fall.age<2.96){motion=null;prop=prop==='pack'?prop:''}
   if(!fall.final&&!sitting&&fall.age>2.25&&fall.age<5.52&&Math.hypot(x-landing.x,z-landing.z)>.4){
    const turnBack=Math.atan2(x-landing.x,z-landing.z)-a;
    a+=Math.atan2(sin(turnBack),cos(turnBack))*smooth(2.25,3,fall.age)*(1-smooth(4.8,5.52,fall.age));
    if(!walking&&fall.age>2.8){walking=true;dist=fall.age*1.52}
   }
  }
  let joints;
  if(!finalBody&&eye===player&&!onBus&&!asleep&&!motion?.fall&&d<14*14&&abs(y-eye.y)<3&&(!fall||fall.age>=2.96)){
   if(fall){
    const landing=fall.nodes[0].pos,t=fallFollow(fall);
    joints=registerResident(id,mix(landing.x,x,t),y,mix(landing.z,z,t),a,size,sitting,job,k,prop);
   }else joints=registerResident(id,x,y,z,a,size,sitting,job,k,prop);
  }
  const padded=outside&&(worker||kid||!old&&cut<3);
  const longCoat=(military&&!summer||outside&&!padded)&&!sitting;
  const locks=old?0xa29886:hair[(id*7+Math.floor(id/8)+(id>=30000?2:0))%6],scarf=scarves[id%7];
  const casual=summer&&(job==='coat'||job==='guest'||job==='child'||job==='junior');
  const dress=casual&&girl&&!kid&&(old||cut<4);
  const shorts=summer&&(job==='sport'||kid&&job!=='pupil');
  const coat=motion?.coatColor??(summer?attire.summerShirt(job,id,look):attire.coat(job,id,look,dye(wool[(look>>>21)%wool.length],1.145)));
  const trousers=dress?coat:summer?attire.summerPants(look,military,worker):military?0x252a23:asleep?0x758688:[0x303443,0x443938,0x36383c,0x2d3e50][id%4];
  const shoe=summer&&shorts?cream:0x302724,hand=motion?.gloveColor??(!summer&&(outside||military||worker)?shoe:porcelain);
  const stride=walking?motion?.stride??1:0,seat=motion?.seat??1;
  const cycle=dist/(pace*size),t=cycle*TAU;
  const swing=cos(t-.177)*(1-.28*chill)*stride,pulse=sin(time*(1.9+look%9*.1)+id*17);
  const hip=sitting?mix(.87,.115,seat):asleep?.842:mix(.87,.872-.031*cos(2*t+.45),stride);
  const sway=walking?.019*sin(t-.11)*stride:.005*pulse;
  base(x,y,z,a,size,motion?.fall?Q*motion.fall:asleep?-Q:0);
  if(fall)fallenPose(fall,root,hip,sway,x,y,z);
  if(!sitting&&!asleep&&!motion?.fall&&!fall?.weight)part(6,black,0,.017,0,.96,1.14,1,-Q);
  const W=((outside||military)?.488:.444)+((look>>>3)%6)*.014-(girl?.025:0);
  const trim=dye(coat,.65),leather=[0x56372b,0x684936,0x44332f][cut%3];
  const hem=dress&&!sitting?.342:longCoat?(old||girl?.346:.247):padded?.117:white&&!sitting?.194:.036;
  const shoulders=hip+.509+.005*pulse;
  if(joints){
   joints[0].set(sway,hip,0).applyMatrix4(root);
   joints[1].set(sway,shoulders-.05,0).applyMatrix4(root);
  }
  if(!asleep)for(const s of [-1,1]){
   let X=s*(.115-.017*stride);
   const foot=walking?walkingFoot(cycle,s,pace,stride):null;
   let Z=foot?.z??.039*s,H=foot?.y??.094;
   if(sitting){Z=mix(.039*s,.437,seat);H=.091-seat*(job==='pupil'?.48:pose==='eat'?.49:pose==='tv'?.51:job==='worker'?.70:.54)/size}
   if(sitting&&pose==='tv'){Z+=.081+.044*sin(id+s*1.1);H=.097-.515/size}
   const knee=walking?walkingKnee(hip,H,Z):null;
   let kneeY=knee?.y??(sitting?mix((hip+H)/2,hip-.015,seat):(hip+H)/2);
   let kneeZ=knee?mix(.057,knee.z,stride):sitting?mix(.057,.411,seat):.057;
   let kneeX=X+sway*.5;
   const hipX=X+sway;
   if(fall?.weight){
    const j=s<0?5:9,k=fall.nodes[j].local,f=fall.nodes[j+1].local,u=fall.weight;
    kneeX=mix(kneeX,k.x,u);kneeY=mix(kneeY,k.y,u);kneeZ=mix(kneeZ,k.z,u);
    X=mix(X,f.x,u);H=mix(H,f.y,u);Z=mix(Z,f.z,u);
    kneeZ+=fall.brace*(s>0?.25:.14);Z+=s*.18*fall.brace;
    H+=.19*fall.brace;
   }
   const leg=s<0?5:9;
   if(joints){
    joints[s<0?13:14].set(hipX,hip,0).applyMatrix4(root);
    joints[leg].set(kneeX,kneeY,kneeZ).applyMatrix4(root);
    joints[leg+1].set(X,H,Z).applyMatrix4(root);
   }
   if(fall?.cut===leg){
    const end=fall.nodes[13].local;
    limb(trousers,kneeX,kneeY,kneeZ,end.x,end.y,end.z,.183,.196);
    oval(0x751d1b,end.x,end.y,end.z,.172,.143,.175);
    oval(0x751d1b,hipX,hip,0,.18,.146,.18);
   }else limb(trousers,kneeX,kneeY,kneeZ,hipX,hip,0,.183,.196);
   limb(shorts||dress?porcelain:trousers,X,H,Z,kneeX,kneeY,kneeZ,.151,.165);
   const pitch=foot?.pitch??0;
   const boot=military||worker||outside&&(girl||cut===2||old),hide=military||worker?black:boot?leather:inside?dye(coat,.6):shoe;
   if(mid&&(!inside||summer&&shorts)&&(!summer||boot||shorts)){
    const len=boot?.733:.336,by=mix(H,kneeY,len),bz=mix(Z,kneeZ,len);
    limb(shorts?cream:hide,X,H,Z,shorts?mix(X,kneeX,len):X,by,bz,.178,.184,12,7);
    if(boot)limb(dye(hide,1.47),X,by-.033,bz,X,by,bz,.182,.197,7,15);
   }
   const cp=cos(pitch),sp=sin(pitch);
   part(mid?0:8,hide,X,H-.009*cp-.064*sp,Z+.064*cp-.009*sp,.175,.146,.325,pitch,0,0,7);
   if(near){
    part(0,0x242127,X,H-.066*cp-.065*sp,Z+.065*cp-.066*sp,.177,.056,.32,pitch);
    if(!sitting&&!fall?.weight)part(6,black,X,.009,Z+.047,.385,.487,1,-Q,0,0,1-(foot?.lift??0)*8);
   }
  }
  const fabric=summer?(dress?11:casual?[8,0,10,8,5,0][cut]:10):padded?3:longCoat?5:white||job==='pupil'||worker||job==='clerk'||job==='postal'?10:girl&&old?11:[0,8,4,6,5,10][cut];
  const turn=walking?swing*.079:.018*pulse;
  const front=outside?.197:.159;
  part(longCoat||(white||dress)&&!sitting?10:padded?11:3,coat,sway,hip+.265-hem*.5,.004,W,.629+hem,outside?.388:.311,0,turn,0,fabric);
  const collar=outside?scarf:job==='pupil'?0xb13221:coat;
  part(7,porcelain,sway,shoulders+.083,.014,.214,.145,.203);
  if(outside){
   if(padded)part(0,dye(coat,.9),sway,shoulders+.004,-.134,.482,.256,.281,.25,0,0,3);
   part(3,scarf,sway,shoulders+.034+chill*.027,.005,.396,.145,.397,-.127,.14,.12,6);
   part(7,dye(scarf,.89),sway,shoulders+.01,.008,.406,.072,.401,.036,-.1,-.114,6);
   if(mid){
    part(1,scarf,sway+.066,shoulders-.124,.203,.103,.313,.033,.014,turn,.103,kid?12:6);
    if(near)for(let j=0;j<6;j++)limb(scarf,sway+.041+j*.016,shoulders-.26,.204,sway+.046+j*.016+chill*.029,shoulders-.314-.007*sin(j*4),.203+.014*sin(time*5+j*.1),.009);
   }
  }else if(job==='pupil'||white||job==='clerk'||job==='postal'||summer&&!military&&!worker&&!shorts){
   for(const s of [-1,1])part(1,dye(coat,1.1),s*.073+sway,shoulders-.024,.124,.088,.148,.046,.53,0,-s*.574);
   if(job==='pupil'||job==='clerk'||job==='postal'){
    oval(job==='pupil'?collar:0x313e52,sway,shoulders-.05,.168,.093,.081,.072);
    for(const s of [-1,1])box(job==='pupil'?collar:0x313e52,sway+s*.036,shoulders-.154,.163,.053,.18,.027,0,0,s*.269);
   }
  }else part(7,dye(coat,.8),sway,shoulders+.037,.006,.311,.09,.288,0,0,0,6);
  if(mid){
   if(summer&&dress){
    part(7,trim,sway,hip+.125,.004,W*.97,.046,.33,0,turn,0,9);
    if(near)box(cream,sway,hip+.125,.174,.064,.043,.016);
   }else if(outside||fabric===10&&!(summer&&(worker||military))){
    box(trim,sway,hip+.206,front,.018,.481,.012,0,turn);
    for(let j=0;j<4;j++)dot(0xc5ac78,sway+.027,hip+.04+j*.105,front+.009,.024,.024,.013);
    for(const s of [-1,1]){
     const px=s*.147+sway;
     box(trim,px,hip+.036,front*.825,.123,.039,.037,0,s*.364,s*.29);
     if(near)dot(0xb1946e,px,hip+.033,front*.825+.022,.014,.014,.012);
    }
    if(longCoat){
     part(7,leather,sway,hip+.156,.003,W*.929,.056,.373,0,turn,0,7);
     box(0xb79562,sway,hip+.156,.195,.096,.061,.019);
     box(leather,sway,hip+.156,.206,.066,.037,.009);
     for(const s of [-1,1])part(2,cut===5?0xbca889:trim,sway+s*.121,shoulders-.034,.137,.103,.274,.086,.298,0,-s*.523,15);
    }
   }
   if(job==='clerk'||job==='chemist'||job==='postal'){
    box(cream,sway-.115,hip+.366,.157,.109,.059,.018,0,-.24);
    box(0x48494a,sway-.119,hip+.371,.168,.07,.009,.009,0,-.24);
   }
   if(job==='chef'||job==='cook')part(3,0xe4dec6,sway,hip+.109,.101,.379,.665,.162,0,0,0,5);
   if(prop==='pack'){
    const bag=[0x6a3728,0x714e32,0x244656,0x843d35][look%4];
    part(3,bag,sway,hip+.249,-.229,.431,.466,.26,0,turn,0,9);
    for(const s of [-1,1]){
     const top=s*.16+sway,strap=outside?.178:.135;
     limb(leather,top,shoulders+.031,.026,top,shoulders-.07,strap,.041,.038,2,7);
     limb(leather,top,shoulders+.031,.026,top,shoulders-.074,-.201,.041,.04,2,7);
     limb(leather,top,shoulders-.07,strap,s*.141+sway,hip+.134,strap,.043,.039,2,7);
     limb(leather,s*.141+sway,hip+.134,strap,s*.238+sway,hip+.161,-.102,.036,.03,2,7);
     box(leather,s*.103+sway,hip+.197,-.358,.028,.169,.032);
     box(0xb89453,s*.103+sway,hip+.19,-.381,.045,.045,.016);
    }
    part(1,dye(bag,1.28),sway,hip+.298,-.343,.355,.129,.054,0,turn,0,9);
   }
  }
  if(mid)attire.jacket(job,id,sway,hip,shoulders,W,coat,near,summer,trousers);
  for(const s of [-1,1]){
   // Counter-swing: a forward foot pulls the shoulder on its side back.
   const X=s*W*.474+sway,F=-s*swing;
   let ex=X+s*.05,ey=shoulders-.31,ez=-.026,hx=X+s*.063,hy=hip-.046,hz=.093;
   if(walking){
    const upper=F*(old?.244:.329)-.077,lower=upper+.319-.067*s*sin(t)*stride;
    ey=shoulders-.042-.277*cos(upper);ez=-s*turn*.23+.277*sin(upper);
    hy=ey-.259*cos(lower);hz=ez+.259*sin(lower);
   }
   if(sitting||pose==='work'||pose==='read'||motion?.score||pose==='eat'||pose==='cook'){
    const work=pose==='work'||pose==='cook';
    ex=X+s*.038;ey=hip+.222;ez=.132;hx=s*.149;hz=.346;hy=hip+(work?.26:.047);
    if(pose==='read'||pose==='book'||motion?.score)hy+=.139;
    if(seat<1){
     ex=mix(X+s*.062,ex,seat);ey=mix(shoulders-.288,ey,seat);ez=mix(-.029,ez,seat);
     hx=mix(X+s*.063,hx,seat);hy=mix(hip-.046,hy,seat);hz=mix(.093,hz,seat);
    }
    if(pose==='study'||pose==='eat'){
     hy=hip+(job==='pupil'||job==='junior'?.362:job==='worker'?.13:.289);hz=.437;
     if(s>0&&pose==='study'){hx+=.065*sin(time*4+id);hz+=.04*cos(time*2.7+id);limb(black,hx,hy+.072,hz-.062,hx+.02,hy-.047,hz+.065,.012)}
    }
    if(!motion?.paper&&(pose==='book'||pose==='read'&&job!=='coat'||motion?.score)){
     box(0x814937,s*.095,hy,hz+.032,.197,.235,.023,.47,-s*.2);
     box(cream,s*.095,hy+.014,hz+.009,.175,.221,.024,.47,-s*.2);
    }
    if(pose==='eat'&&s>0){
     const u=smooth(.03,.94,sin(time*1.14+id)*.86+.15);
     hy+=.319*u;hz-=.175*u;hx-=.066*u;
     const tipY=hy-.057+.033*u,tipZ=hz+.052-.151*u;
     limb(0xbbbdb6,hx+.037,hy+.014,hz-.026,hx-.084,tipY,tipZ,.014);
     oval(0xcccac4,hx-.088,tipY,tipZ,.058,.018,.076);
    }
    if(job==='cook'){
     hz=.485;hy=1.28/size;
     if(s===1){const X=.051+.064*sin(time*2.6),Z=.63+.064*cos(time*2.6);
      hx=X+.09;hz=Z-.16;limb(0x996543,hx,hy+.05,hz-.045,X,1.095/size,Z,.021)
     }
    }else if(work){hz+=.075*sin(time*3+id+s);hx+=.073*cos(time*3+id);hy+=.048*sin(time*4+s)}
   }
   if(winter&&walking&&!prop&&!kid&&(cut===0||old||chill>.2)){
    const pocket=old||cut===0?.89:smooth(.2,.8,chill);
    hx=mix(hx,s*.174+sway,pocket);hy=mix(hy,hip+.058,pocket);hz=mix(hz,.162,pocket);
    ey=mix(ey,hip+.218,pocket);ez=mix(ez,-.049,pocket);
   }
   if(s>0&&signal>0){
    // A raised hand in class, a teacher pointing, or an open palm in conversation.
    const high=job==='pupil',board=motion?.board;
    ex=mix(ex,.345,signal);ey=mix(ey,shoulders+(high?.141:-.135),signal);ez=mix(ez,.224,signal);
    hx=mix(hx,high?.326:board?.434:.347+.068*sin(time*3.1),signal);
    hy=mix(hy,shoulders+(high?.426:board?.15+.065*sin(time*6):-.023+.076*cos(time*4)),signal);
    hz=mix(hz,high?.204:board?.466:.421,signal);
    if(board)limb(cream,hx,hy,hz,hx,hy+.026,hz+.097,.019);
   }
   if(motion?.paper){
    hx=s*.195;hy=hip+.266+.009*pulse;hz=.377;
    part(1,0xf6e6c6,s*.116,hy,hz,.241,.331,.009,.49,-s*.29,0,13);
   }
   if(pose==='tv'&&s>0){hz=.251;hy=hip+.094;hx=.083}
   if(prop==='cigarette'&&s>0&&!kid){
    const phase=(time+id*.718)%9,draw=smooth(0,1.2,phase)*(1-smooth(2.45,3.8,phase));
    ex=.343;ey=shoulders-.302+.148*draw;ez=.14+.095*draw;
    hx=mix(.28,.067,draw);hy=shoulders-.23+.403*draw;hz=mix(.456,.238,draw);
    limb(0xeee2c9,hx-.047,hy+.019,hz-.052,hx+.037,hy+.013,hz+.102,.017);
    oval(draw>.9?0xff822c:0xbb5427,hx+.037,hy+.013,hz+.102,.022,.021,.022);
    for(let j=0;j<4;j++){
     const u=(time*.57+j*.25)%1;
     part(6,cream,hx+.037+.052*sin(6*u+time),hy+.04+u*.44,hz+.11+u*.078,.04+.115*u,.132+.11*u,1,0,0,0,-.17*(1-u));
    }
   }
   if(prop==='spanner'&&s>0&&mid){
    const X=hx+.08,Y=hy+.19,c=0xa9a89f;
    limb(c,hx-.04,hy-.1,hz,X,Y,hz,.036);
    for(const side of [-1,1])limb(c,X,Y,hz,X+.023+side*.046,Y+.067-side*.016,hz,.026);
   }
   if(asleep){hx=s*.212;hy=hip+.01;hz=.078;ez=.08}
   if(s>0&&prop==='dog'){hy=hip+.144;hz=.319;ez=.095;dog(id,t,walking,[hx,hy,hz],motion?.sniff||0)}
   if((prop==='bag'||prop==='tote')&&s<0){hz=.091+F*.087;hx=-.364;hy=hip-.02;
    const bag=id%3?0xc0ad7d:0x9b4432;
    part(3,bag,hx,hy-.274,hz,.207,.292,.348,0,0,0,8);
    if(near){
     oval(0xd0974c,hx-.018,hy-.107,hz+.081,.098,.279,.108,.334,0,.135);
     part(7,0x53785d,hx+.014,hy-.119,hz-.071,.074,.135,.074);
     part(7,cream,hx+.014,hy-.052,hz-.071,.076,.013,.076);
    }
    for(const l of [-1,1])limb(shoe,hx,hy,hz,hx,hy-.137,hz+l*.097,.016);
   }
   if(s>0&&motion?.punch){
    const u=motion.punch;
    ex=mix(ex,.235,u);ey=mix(ey,shoulders-.04,u);ez=mix(ez,.305,u);
    hx=mix(hx,.112,u);hy=mix(hy,shoulders+.065,u);hz=mix(hz,.615,u);
   }
   if(fall?.weight){
    const j=s<0?7:11,e=fall.nodes[j].local,h=fall.nodes[j+1].local,u=fall.weight;
    ex=mix(ex,e.x,u);ey=mix(ey,e.y,u);ez=mix(ez,e.z,u);
    hx=mix(hx,h.x,u);hy=mix(hy,h.y,u);hz=mix(hz,h.z,u)+.21*fall.brace;
   }
   const arm=s<0?7:11;
   if(joints){
    joints[s<0?2:3].set(X,shoulders-.042,-s*turn*.23).applyMatrix4(root);
    joints[arm].set(ex,ey,ez).applyMatrix4(root);
    joints[arm+1].set(hx,hy,hz).applyMatrix4(root);
   }
   if(fall?.cut===arm){
    const end=fall.nodes[13].local;
    limb(coat,ex,ey,ez,end.x,end.y,end.z,outside?.185:.159,outside?.201:.172,2,fabric);
    oval(0x751d1b,end.x,end.y,end.z,.153,.133,.154);
    oval(0x751d1b,X,shoulders-.054,-s*turn*.23,.165,.172,.163);
   }else{
    limb(coat,ex,ey,ez,X,shoulders-.042,-s*turn*.23,outside?.185:.159,outside?.201:.172,2,fabric);
    part(mid?0:8,coat,X,shoulders-.063,-s*turn*.23,.188,.207,.201,0,0,0,fabric);
   }
   limb(summer?porcelain:coat,mix(hx,ex,.197),mix(hy,ey,.197),mix(hz,ez,.197),ex,ey,ez,outside?.161:.137,outside?.17:.151,2,summer?1:fabric);
   if(near&&!asleep){
    if(summer)limb(worker?trousers:trim,ex,ey,ez,mix(ex,hx,.09),mix(ey,hy,.09),mix(ez,hz,.09),.166,.177,7,10);
    else limb(trim,mix(hx,ex,.185),mix(hy,ey,.185),mix(hz,ez,.185),mix(hx,ex,.263),mix(hy,ey,.263),mix(hz,ez,.263),outside?.157:.136,outside?.162:.141,7,6);
    oval(hand,hx-s*.049,hy+.019,hz+.039,.051,.081,.055,.31);
   }
   if(mid&&!asleep)limb(hand,hx,hy,hz,mix(hx,ex,.24),mix(hy,ey,.24),mix(hz,ez,.24),.094);
   oval(hand,hx,hy,hz,.115,.159,.124);
  }
  if(asleep){
   const quilt=[0x959590,0xa88e78,0x718694,0x918479][id%4];
   oval(quilt,0,.62,.039,.873,1.63,.365);
   oval(quilt,0,.602,-.068,.986,1.71,.222);
   oval(cream,0,1.261,.137,.748,.193,.216);
  }
  // All headgear shares the same head-local transform, including during
  // dialogue, stooping and sleep. No facial geometry or expressions.
  const Xh=sway,Yh=shoulders+.247,Zh=.026+(old?.037:0);
  const tilt=motion?.nod??(['study','book','cook','read'].includes(pose)?.201:0);
  const gaze=glance+(walking?.046:.113)*sin(time*.88+id)*(.55+.45*sin(time*1.17+id*3));
  const nod=tilt+.131*chill+.015*pulse+talking*.039*sin(time*5.7);
  neck.makeRotationFromEuler(spin.set(asleep?0:nod,asleep?0:gaze,asleep?0:.016*sin(time+id),'YXZ'));
  point.set(0,.15,0).applyMatrix4(neck);
  neck.setPosition(Xh+point.x,Yh-.15+point.y,Zh+point.z);
  root.multiply(neck);
  if(joints)joints[4].set(0,0,0).applyMatrix4(root);
  if(kid)root.scale(scale.setScalar(1.075));
  part(4,porcelain,0,0,0,.298,.378,.313);
  attire.head(job,id,look,old,girl,kid,asleep,locks,coat,scarf,near,mid,summer);
  if(prop==='cigarette'&&!kid){
   const u=((time+id*.718)%9-2.67)/2.36;
   if(u>0&&u<1)for(let j=0;j<3;j++)
    part(6,cream,.076*sin(j+u*5),-.072+u*u*.41,.175+u*(.39+j*.106),.079+.42*u,.071+.32*u,1,0,0,0,-.186*sin(PI*u));
  }
  if(near&&winter&&U.temperature.value<0){
   const u=((time+id*.718)%(walking?2.54:3.47))*.84;
   if(u<1)for(let j=0;j<3;j++){
    const f=u-j*.098;
    if(f<=0)continue;
    const alpha=.178*sin(PI*Math.sqrt(f))*sat(-U.temperature.value/12)*sat(2-d/128);
    part(6,cream,f*(.093*sin(time*3+id+j)+.308*chill*cos(a)),-.091+f*.236,.209+f*(walking?.205:.45),.074+.506*f,.051+.376*f,1,0,0,0,-alpha);
   }
  }
 }

 const now=()=>intro?14.5*50-18+filmTime:hour*50; // real seconds in one 20-minute town day
 const doors=town.doors.filter(d=>d.type==='enter'),routes=[],crossings=[],events=new Map(),residentialWalks=[];
 const homes=[...registry.values()].filter(a=>a.era!=='abandoned'&&a.blockId!==37&&a.id!==OWN_FLAT&&a.id!==GRAN);
 const resident=a=>a.blockId*100+a.num;
 const homeList=doors.map(d=>{
  const [b,e]=d.id.split(':').map(Number);
  return homes.filter(a=>a.blockId===b&&a.entrance===e);
 });
 function address(i,j){const h=homeList[i];return resident(h[j%h.length])}
 const doorBlocks=doors.map(d=>Number(d.id.split(':')[0]));
 // Check both ends of each walk across all entrances of the ground-floor block.
 function blockedWalk(departureBlock,arrivalBlock=null){
  return flat?.floor===1&&(flat.blockId===departureBlock||flat.blockId===arrivalBlock);
 }
 function path(points,departureBlock=null,arrivalBlock=null){
  const steps=[];let len=0;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[X,Z]=points[i],l=Math.hypot(X-x,Z-z);
   if(l<.01)continue;
   steps.push({x,z,dx:(X-x)/l,dz:(Z-z)/l,a:Math.atan2(X-x,Z-z),l,start:len});len+=l;
  }
  return {steps,len,departureBlock,arrivalBlock};
 }
 function sample(w,s,vehicle=false){
  const list=w.steps;let i=0;
  while(i+1<list.length&&list[i+1].start<=s)i++;
  const b=list[i],t=Math.min(b.l,Math.max(0,s-b.start));
  const x=b.x+b.dx*t,z=b.z+b.dz*t;
  if(vehicle){
   const next=list[i+1],diff=next?next.a-b.a:0;
   return [x,z,b.a+Math.atan2(sin(diff),cos(diff))*smooth(b.l-.48,b.l,t)];
  }
  // Round the corner on both sides of the waypoint. Limit the cut on short
  // indoor segments and keep the original route distance and schedule.
  const entering=t>b.l*.5,adjacent=list[entering?i+1:i-1];
  // Ease out of the side lane before turning. Rotating a large constant
  // offset around a tight corner can drag the walker backwards.
  const prev=list[i-1],next=list[i+1];
  const left=prev?Math.max(0,b.dx*prev.dx+b.dz*prev.dz):0;
  const right=next?Math.max(0,b.dx*next.dx+b.dz*next.dz):0;
  const lane=.17+.83*Math.min(mix(left,1,smooth(0,1.8,t)),mix(right,1,smooth(0,1.8,b.l-t)));
  if(!adjacent)return [x,z,b.a,lane];
  const radius=Math.min(.48,b.l*.5,adjacent.l*.5),edge=entering?b.l-t:t;
  if(edge>=radius)return [x,z,b.a,lane];
  const u=1-edge/radius,blend=.5*smooth(0,1,u);
  const diff=adjacent.a-b.a,cut=(entering?1:-1)*radius*u*u*.25;
  return [x+cut*(adjacent.dx-b.dx),z+cut*(adjacent.dz-b.dz),b.a+Math.atan2(sin(diff),cos(diff))*blend,lane];
 }
 function track(id,start,finish){
  if(!events.has(id))events.set(id,[]);
  const interval=[start,finish];events.get(id).push(interval);return interval;
 }
 function trip(id,route,start,pace,job='coat',prop=''){
  const finish=start+route.len/pace;
  routes.push({id,start,finish,route,pace,job,prop,interval:track(id,start,finish)});
  return finish;
 }
 function residentialWalk(i,kind,absence){
  const legs=routes.slice(-2),id=legs[0].id;
  const walk={i,kind,legs,absences:[{id,interval:absence}],rank:seed('residential outing',doors[i].id,id,kind)};
  for(const leg of legs)leg.residentialWalk=walk;
  residentialWalks.push(walk);
 }
 function porch(d){
  const x=sin(d.a),z=cos(d.a);
  let u=1;while(u<38&&!roadAt(d.x+x*u,d.z+z*u))u+=.1;
  return [[d.x-x*.29,d.z-z*.29],[d.x+x*(u-1.72),d.z+z*(u-1.72)]];
 }
 const paths=doors.map(porch);
 // Neighbours visit another entrance on the same side of the street.
 for(let i=0;i<doors.length;i++){
  await bootSlice("Расписание жителей",.92);
  const d=doors[i],p=paths[i],R=rng('neighbours',d.id);
  const j=doors.findIndex((o,k)=>k!==i&&o.id.split(':')[0]===d.id.split(':')[0]);
  if(j<0)continue;
  const w=path([...p,...paths[j].slice().reverse()],doorBlocks[i],doorBlocks[j]);
  for(let n=0;n<5;n++){
   const id=address(i,n+1),dogWalk=n===1||n===4;
   const start=[6.7,8.35,12.25,15.65,18.3][n]*50+(R()-.45)*(dogWalk?143:99);
   const pace=1.04+R()*.38,prop=dogWalk?'dog':n===2?'bag':'';
   const end=trip(id,w,start,pace,'coat',prop);
   const ret=dogWalk?end+3:end+31+R()*45;
   const finish=trip(id,path([...paths[j],...p.slice().reverse()],doorBlocks[j],doorBlocks[i]),ret,pace,'coat',prop);
   residentialWalk(i,'visit',track(id,start,finish));
  }
 }
 // Resolve shoulder room along busy stretches without feeding offsets back
 // into route time. The result is the same when revisiting a street.
 const walkers=[];
 function streetLife(){
  const t=now();crossings.length=0;walkers.length=0;
  for(const a of routes){
   // A walk home after the evening performance can span midnight.
   const clock=a.finish>1200&&t<a.start?t+1200:t;
   if(clock<a.start-9||clock>=a.finish+9)continue;
   // Skip the entire walk, including one already underway on entry.
   if(a.parking?.moving||blockedWalk(a.route.departureBlock,a.route.arrivalBlock))continue;
   const dt=localTime(a.id,clock)-a.start;
   if(dt<0||dt>=a.finish-a.start)continue;
   const u=a.pause?Math.min(a.pause,Math.max(0,dt-a.stop)):0;
   const s=(dt-u)*a.pace,[x,z,heading,lane]=sample(a.route,s);
   a.sniff=a.pause?smooth(0,.66,Math.min(u,a.pause-u)):0;
   if(abs(x-eye.x)>92||abs(z-eye.z)>92)continue;
   const side=(a.parking?0:a.pair ? .19+.417*a.pair:a.prop==='dog'?.03:a.job==='child'?-.73+((a.id*73)%17)*.098:.186+.136*(a.id%6))*lane;
   a.X=x-cos(heading)*side;a.Z=z+sin(heading)*side;
   a.heading=heading;a.s=s;walkers.push(a);
  }
  for(let pass=0;pass<2;pass++)for(let j=1;j<walkers.length;j++){
   const a=walkers[j];
   for(let k=0;k<j;k++){
    const b=walkers[k],x=a.X-b.X,z=a.Z-b.Z;
    if(abs(x)>.84||abs(z)>.84)continue;
    const r=a.job==='child'&&b.job==='child'?.61:.75,d=Math.hypot(x,z);
    if(d>=r)continue;
    const w=(r-d)*.49;
    const dx=d>.012?x*w/d:w,dz=d>.012?z*w/d:0;
    a.X+=dx;a.Z+=dz;b.X-=dx;b.Z-=dz;
   }
  }
  for(const a of walkers){
   const {X,Z,heading,s}=a;
   const y=groundLevel(X,Z);if(y<.09)crossings.push([X,Z]);
   if(ac&&active&&!indoorNow()&&!driving&&abs(X-player.x)<7&&abs(Z-player.z)<7){
    const gait=walkingCycle(a.id,a.job);
    const step=Math.floor(2*s/(gait.length*gait.size));
    if(a.foot!==step){
     const level=.048*sat(1-Math.hypot(X-player.x,Z-player.z)/7);
     if(level>.003)pulse('noise',0,0,1800,level,.157);
     a.foot=step;
    }
   }
   let motion=null;
   if(a.pair){
    const converse=smooth(.03,.74,sin(t*.76+a.id%10000));
    motion={look:a.pair*converse*.59,nod:a.pair===1?.193*converse:-.221*converse,talk:converse*.77};
   }else if(a.pause)motion={sniff:a.sniff,nod:.443*a.sniff,look:.639*a.sniff,stride:smooth(0,.34,abs(s-a.stop*a.pace))};
   person(a.id,X,y,Z,heading,a.job,a.sniff>.02?'wait':'walk',s,1,a.prop,motion);
  }
 }

 // A graph built from both curbs of every street, with the same setbacks
 // as the paved walks. Connect at real intersections, never across courtyards.
 const lines=[],nodes=[];
 for(const s of streets)for(const side of [-1,1]){
  const h=s.horizontal,r=s.width/2+1.68;
  lines.push({h,a:s.axis+side*r,l:s.start-r,b:s.end+r,list:[]});
 }
 function node(x,z){
  const n={x,z,links:[],index:nodes.length};nodes.push(n);return n;
 }
 for(const v of lines)if(!v.h)for(const h of lines)if(h.h&&v.a>=h.l-.01&&v.a<=h.b+.01&&h.a>=v.l-.01&&h.a<=v.b+.01){
  const n=node(v.a,h.a);v.list.push(n);h.list.push(n);
 }
 function attach(p){
  const [x,z]=p.at(-1);let best=1e6,L;
  for(const l of lines){
   const u=l.h?x:z,d=abs((l.h?z:x)-l.a)+Math.max(l.l-u,u-l.b,0);
   if(d<best){best=d;L=l}
  }
  const n=node(L.h?x:L.a,L.h?L.a:z);L.list.push(n);p[p.length-1]=[n.x,n.z];p.node=n;return p;
 }
 paths.forEach(attach);
 const stops={
  school:attach([[41,303.28],[41,326.32]]),
  market:attach([[-21.74,75],[-8.68,75]]),
  culture:attach([[27.06,119],[8.68,119]]),
  lunch:attach([[-213,-241.72],[-213,-218.68]]),
  mail:attach([[121,-253.55],[121,-240.68]]),
  clinic:attach([[35,-85.24],[35,-80],[8.68,-80]]),
  works:attach([[-73,-249.2],[-73,-218.68]])
 };
 for(const l of lines){
  await bootSlice("Расписание жителей",.92);
  l.list.sort((a,b)=>l.h?a.x-b.x:a.z-b.z);
  for(let j=1;j<l.list.length;j++){
   const a=l.list[j-1],b=l.list[j],d=Math.hypot(a.x-b.x,a.z-b.z);
   a.links.push([b,d]);b.links.push([a,d]);
  }
 }
 function directions(target){
  const queue=[target],result=new Map([[target,{d:0,next:null}]]);
  for(let i=0;i<queue.length;i++){
   const n=queue[i];
   for(const [b,d] of n.links){
    const len=result.get(n).d+d;
    if((result.get(b)?.d??Infinity)>len+.001){result.set(b,{d:len,next:n});queue.push(b)}
   }
  }
  return result;
 }
 function join(p,q,map){
  const pts=p.slice();let n=p.node;
  while(n!==q.node){
   n=map.get(n)?.next;if(!n)return;
   if(Math.hypot(pts.at(-1)[0]-n.x,pts.at(-1)[1]-n.z)>.02)pts.push([n.x,n.z]);
  }
  pts.push(...q.slice(0,-1).reverse());return pts;
 }
 // Join the closest reachable pavement, then follow the existing clinic
 // directions. This search happens once when a patient gets to their feet.
 let clinicDirections;
 function clinicRoute(r){
  const {x,z}=r;
  const walls=town.boxes.filter(o=>o.y<1.55&&o.top>.48&&o.l<x+65&&o.r>x-65&&o.b<z+65&&o.f>z-65&&!contains(o,x,z));
  const clear=(X,Z)=>reactionClear(walls,x,z,X,Z);
  if(Math.hypot(x-35,z+85.24)<22&&clear(35,-85.24))return [stops.clinic[0]];
  let best=65,via,entry;
  for(const [n,route] of clinicDirections){
   for(const [m,len] of n.links){
    if(n.index>m.index||len<.01)continue;
    const dx=m.x-n.x,dz=m.z-n.z;
    const t=sat(((x-n.x)*dx+(z-n.z)*dz)/(len*len));
    const X=n.x+t*dx,Z=n.z+t*dz,d=Math.hypot(X-x,Z-z);
    if(d>=best||!clear(X,Z))continue;
    best=d;entry=[X,Z];
    via=route.d+t*len<clinicDirections.get(m).d+(1-t)*len?n:m;
   }
  }
  if(!via)return [];
  const start=[entry,[via.x,via.z]];start.node=via;
  return join(start,stops.clinic,clinicDirections)||[];
 }
 const lists={};
 for(const [key,p] of Object.entries(stops)){
  await bootSlice("Расписание жителей",.92);
  const map=directions(p.node);
  if(key==='clinic')clinicDirections=map;
  lists[key]=paths.map((h,i)=>{
   const pts=join(h,p,map);if(!pts)return null;
   const out=path(pts,doorBlocks[i]);
   return {i,out,back:path(pts.reverse(),null,doorBlocks[i]),len:out.len};
  }).filter(Boolean).sort((a,b)=>a.len-b.len);
 }
 const duties=[],children=new Set(),appointments=rng('shift book');
 function visitor(where,from,to,job,x,y,z,a=0,pose='',prop='',route=null){
  const list=lists[where],child=job==='pupil',R=appointments;
  let id,l;
  // Assign individual households. No adult is sent to two jobs.
  for(let j=0;j<90;j++){
   l=list[Math.floor(R()*Math.min(list.length,(child?15:24)+Math.floor(j/3)))];
   if(!l)break;
   const h=homeList[l.i],A=h[Math.floor(R()*h.length)];
   if(!A)continue;
   if(child){
    if(children.has(resident(A))||!['two','three','kommunalka'].includes(A.floorplan))continue;
    children.add(resident(A));id=10000+resident(A);
   }else{
    if(events.has(resident(A)))continue;
    id=resident(A);
   }
   break;
  }
  if(!id)id=20000+duties.length;
  const start=from*50+(job==='worker'&&from>0&&from<18?duties.length%12:0),end=to*50,pace=(child?1.31:1.18)+R()*.33;
  if(l&&id<20000){
   if(start-l.len/pace>212)trip(id,l.out,start-l.len/pace,pace,child?'child':'coat',child?'pack':'');
   else if(start>0)track(id,Math.max(210,start-88),start);
   if(where==='culture'||end+l.len/pace<1185){
    const home=trip(id,l.back,end,pace,child?'child':'coat',child?'pack':prop);
    // Keep late theatre-goers away from home until they actually arrive.
    if(home>1200)track(id,0,home-1200);
   }
   else if(end<1200)track(id,end,Math.min(end+86,1185));
  }
  track(id,start,end);
  duties.push({id,start,end,where,job,x,y,z,a,pose,prop,walk:route?path(route):null,back:route?path(route.slice().reverse()):null});
 }
 const add=visitor;
 // Coordinates at the counter are relative to its working side.
 for(const x of [-4.6,-.46,2.1])add('market',7.9,20.55,'clerk',-33.41,.136,75-x,Q,'work');
 add('market',9.4,18.6,'clerk',-28.64,.136,83.5,PI,'work');
 for(const x of [-2.4,1.3,5.18])add('clinic',7.85,20.3,'chemist',35+x,.182,-94.01,0,'work');
 for(const x of [-7.5,-1.5,4.5,7.5])add('mail',8.4,19.1,'clerk',121+x,.304,-264.63,0,'work');
 for(const x of [-7,-2.5,1.52,6.82])add('lunch',6.55,19.33,'chef',-213+x,.182,-255.12,0,'cook');
 for(let wave=0;wave<7;wave++){
  for(let i=0;i<6;i++){
   const x=[-5,-2.4,.15,2.24,4.1,5.76][i],t=8+wave*1.72+i*.17;
   add('market',t,Math.min(20.3,t+1.22),'coat',-31.32,.136,75-x,-Q,'read',i%2?'bag':'',[[-22.39,75],[-30.49,75],[-30.49,75-x],[-31.32,75-x]]);shopping(duties.at(-1),i);
  }
  for(let i=0;i<3;i++){
   const x=[32.6,36.3,40.18][i],t=8.15+wave*1.69+i*.31;
   add('clinic',t,t+.98,'coat',x,.182,-91.75,PI,'','',[[35,-85.74],[35,-89],[x,-89],[x,-91.75]]);
   if(wave<6){
    const X=121+[-7.5,-1.5,4.5][i];
    add('mail',t+.26,t+1.72,'coat',X,.304,-262.34,PI,'read','bag',[[121,-255.28],[121,-260.93],[X,-260.93],[X,-262.34]]);
   }
  }
 }
 for(const t of [7.6,11.67,13.3,16.05,18])for(let i=0;i<(t===11.67?15:8);i++){
  const X=[-8.7,4.1,-4.1,8.7][i%4],Z=[-.61,2.47,5.56][Math.floor(i/4)%3],side=i<12?1:-1;
  add('lunch',t+i*.041,t+1.19+i*.038,'guest',-213+X+(i%3?-.51:.51),.681,-250+Z+.77*side,side===1?PI:0,'eat');
 }
 for(let i=0;i<3;i++)add('lunch',10.7+i*.42,16.8+i*.35,'guest',-218+i*4,.182,-252.63,PI,'read');
 // The street and aisle paths meet inside the opaque double doors.
 // Fill the far seats first, then empty each row in the opposite order.
 const hallGuests=new Set(),hallPace=1.28;
 function hallBooking(start,end,x,z,stage=false){
  const lane=119+Math.sign(z-119)*.43;
  const route=[stops.culture[0],[28.42,lane]];
  if(stage){
   // Pass on opposite sides of the microphone at (45.21,119.92).
   route.push([44.55,lane]);
   if(z>121)route.push([44.62,120.43]);
   else if(z>119)route.push([x,119.21]);
   route.push([x,z]);
  }else route.push([x+.59,lane],[x+.59,z]);
  visitor('culture',start,end,stage?'teacher':'guest',x,stage?1.53:1,z,stage?-Q:Q,stage?'read':'sit','',route);
  const p=duties.at(-1);
  p.stage=stage;p.travel=p.walk.len/hallPace+.55;
  hallGuests.add(p.id);
 }
 const hallSeats=Array.from({length:34},(_,i)=>{
  const row=i%8,k=(i*3+Math.floor(i/8))%7,side=i%2?1:-1;
  return [40.54-row*1.287,119+side*(1.61+k*.836)];
 });
 for(const n of [34,11]){
  const seats=hallSeats.slice(0,n).sort((a,b)=>abs(b[1]-119)-abs(a[1]-119));
  seats.forEach(([x,z],i)=>{
   const j=n-1-i;
   hallBooking(n===34?17.14+i*.031:12.15+i*.06,n===34?20.8+j*.02:14.4+j*.025,x,z);
  });
 }
 // Outer singers go up first, inner singers come down first.
 [0,3,1,2].forEach((mark,i)=>hallBooking(16.3+i*.028,20.68+(3-i)*.028,mark===2?45.86:45.67,116.5+mark*1.77,true));
 for(const [x,z,a,n] of [[20,-1.23,.38,9],[38,-6.84,0,9],[34,3,.04,8],[48,4.1,-.72,7]]){
  for(let j=0;j<n;j+=4){
   const X=(j-(n-1)*.5)*1.51;
   const pos=[-73+x+X*cos(a)+1.62*sin(a),.965,-266+z+1.62*cos(a)-X*sin(a),a+PI,'study'];
   add('works',6.93,19.15,'worker',...pos);
   if(!j){add('works',0,6.93,'worker',...pos);add('works',19.15,24,'worker',...pos)}
  }
 }
 // Pupils use individual seats; younger classes finish first.
 for(let level=0;level<3;level++)for(let row=-1;row<=1;row++){
  if(!level&&!row)continue;
  const x=schoolX+row*12,h=level*4.4;
  add('school',7.58+level*.12,16.24+level*.32,'teacher',x+.81,.24+h,287.29,0,'read');duties.at(-1).classX=x;
  for(let i=0;i<10;i++){
   const X=x+[-3.29,0,3.29][i%3]+(i%2?.41:-.41),Z=294-4.81+1.623*Math.floor(i/3)+.58;
   const t=7.25+.093*i+appointments()*.41+level*.084;
   add('school',t,13.31+level*1.18+i*.068+appointments()*.24,'pupil',X,.722+h,Z,PI,'study');corridor(duties.at(-1),x,level,i);
  }
 }
 add('school',8.23,17.33,'teacher',37.7,.24,286.7,0,'read');
 for(let i=0;i<5;i++)add('school',13.6+i*.16,17,'pupil',schoolX+(i%2?2.56:-2.56),.722,289.88+Math.floor(i/2)*3.25,PI,'study');
 for(let i=0;i<6;i++)add('school',14.45+i*.08,17.8,'sport',17+i*1.49,.24,267+(i%2)*2.65,i%2?PI:0,'');
 // Fill the longer pavements with staggered errands between nearby addresses.
 for(let i=0;i<paths.length;i++){
  await bootSlice("Расписание жителей",.92);
  const dest=directions(paths[i].node),R=rng('daily circuit',i);
  const candidates=paths.map((p,j)=>[j,dest.get(p.node)?.d]).filter(([j,d])=>d>42&&d<186);
  if(!candidates.length)continue;
  for(const A of homeList[i]){
   const id=resident(A);if(events.has(id)||R()<.32)continue;
   const [j]=pick(R,candidates),pts=join(paths[j],paths[i],dest);
   if(!pts)continue;
   const w=path(pts.reverse(),doorBlocks[i],doorBlocks[j]),pace=1.08+R()*.52;
   const start=Math.min(1080-2*w.len/pace,R()<.54?323+R()*102:420+R()*362);
   const dog=R()<.19,finish=trip(id,w,start,pace,'coat',dog?'dog':'');
   const back=Math.max(finish+19,Math.min(1105-w.len/pace,805+R()*185));
   trip(id,path(pts.reverse(),doorBlocks[j],doorBlocks[i]),back,pace,'coat',dog?'dog':R()<.4?'bag':'');
   residentialWalk(i,'errand',track(id,start,back));
  }
 }
 
 // A school trip continues through the cloakroom and up the actual stair
 // flights. Travel distance is horizontal, with height interpolated per flight.
 function corridor(p,cx,level,desk){
  const lane=((p.id*19)%11-5)*.136,stair=14.32+lane,landing=299.71+lane;
  const pts=[[41+lane,302.83,.24],[41+lane,landing,.24]];
  let h=.24;
  for(let f=0;f<level;f++){
   pts.push([stair,300.38+lane,h],[stair,299,h],[stair,291,h+4.4]);
   h+=4.4;
   pts.push([stair,289.52+lane,h],[19.17+lane,289.52+lane,h],[19.17+lane,landing,h]);
  }
  const side=p.x>cx?1:-1,aisle=cx+side*1.67;
  pts.push([cx+lane,landing,h],[cx+lane,295.52,h],[aisle,295.52,h],[aisle,p.z,h],[p.x+Math.sign(aisle-p.x)*.472,p.z,h]);
  const route=path(pts);
  route.steps.forEach((s,j)=>{s.y=pts[j][2];s.dy=pts[j+1][2]-s.y});
  p.corridor=route;p.desk=desk;p.classX=cx;
 }
 function inTransit(p,t){
  const w=p.corridor,u=t-p.start,v=p.end-t,s=Math.min(u,v)*(1.36+(p.id%5)*.053);
  if(s>=w.len)return false;
  const [x,z,yaw]=sample(w,s);
  let i=0;while(i+1<w.steps.length&&w.steps[i+1].start<=s)i++;
  const b=w.steps[i],y=b.y+b.dy*(s-b.start)/b.l;
  if(abs(eye.y-y)<4.03)person(p.id,x,y,z,yaw+(v<u?PI:0),'pupil','walk',v<u?w.len-s:s,1,'pack');
  return true;
 }
 function lesson(p,t){
  const {id,x,y,z,a,job}=p;
  const beat=t+p.classX*7+Math.round(y/4.4)*11,phase=beat%32;
  const lead=Math.floor(beat/32)%10;
  if(job==='teacher'){
   const board=smooth(0,1.3,phase)*(1-smooth(9,10.4,phase));
   const distance=1.145;
   if(board>0&&board<1){
    const toward=phase<5;
    const stride=smooth(0,.16,Math.min(board,1-board));
    const heading=toward?PI*smooth(0,.22,board):PI*(1-smooth(0,.22,1-board));
    person(id,x,y,z-distance*board,heading,job,'walk',toward?board*distance:(1-board)*distance,1,'',{stride});return;
   }
   if(board===1)person(id,x,y,z-distance,PI,job,'',0,1,'',{signal:1,board:true,nod:-.096});
   else{
    const speaking=phase>11&&phase<22;
    person(id,x,y,z,0,job,speaking?'':'read',0,1,'',{talk:speaking?1:0,signal:speaking?.52+.24*sin(t*2):0,look:.382*sin(phase*.66)});
   }
  }else{
   const hand=lead===p.desk?smooth(13,14,phase)*(1-smooth(18,19,phase)):0;
   const listen=phase<10||phase>12&&phase<21;
   person(id,x,y,z,a,job,listen?'sit':'study',0,1,'',{signal:hand,nod:listen?-.06:.31,look:listen?Math.atan2(x-p.classX-.81,z-287)*.71:0,talk:lead===p.desk&&phase>18&&phase<21?1:0});
  }
 }
 // Separate browse, order and leave legs, so customers don't walk in
 // carrying the purchase they are about to make.
 function shopping(p,i){
  const z=p.z,side=z>75?1:-1,lane=75+side*(.56+.31*(i%3));
  const order=i>=4?[-28.68+(i-4)*1.58,68.62]:[-31.44,z];
  const front=[-25.93,75+side*(2.92+(i%3)*.839)];
  const walk=path([[-22.31,75],[-24.99,lane],front]);
  const aisle=75+side*(.81+.24*(i%3));
  const line=path([front,[-25.6,aisle],[-30.06,aisle],[-30.06,order[1]],order]);
  const exit=path([order,[-30.04,order[1]],[-30.04,75.03],[-22.31,75]]);
  p.shopping={walk,line,exit,front,order,facing:i>=4?PI:-Q};
 }
 function shopVisit(p,t){
  const {id,y}=p,{walk,line,exit,front,order,facing}=p.shopping;
  let u=(t-p.start)*1.122;
  const wait=Math.max(0,(p.end-p.start)*1.122-walk.len-line.len-exit.len);
  function go(w,prop=''){
   const [x,z,a]=sample(w,u);person(id,x,y,z,a,'coat','walk',u,1,prop);
  }
  if(u<walk.len)return go(walk);
  u-=walk.len;
  if(u<wait*.29)return person(id,front[0],y,front[1],-Q,'coat','',0,1,'',{nod:.332,look:.237*sin(u),signal:.362});
  u-=wait*.29;
  if(u<line.len)return go(line);
  u-=line.len;
  if(u<wait*.71){
   const ask=smooth(0,1,u)*(1-smooth(4,5,u));
   return person(id,order[0],y,order[1],facing,'coat','',0,1,u>wait*.71-3?'bag':'',{talk:ask,signal:ask*.754,nod:ask?.04:.23});
  }
  u-=wait*.71;go(exit,'bag');
 }

 function hallVisit(p,t){
  const u=t-p.start,v=p.end-t,inbound=u<v,remaining=Math.min(u,v);
  const w=inbound?p.walk:p.back,turnTime=remaining-w.len/hallPace;
  if(remaining<p.travel){
   const s=Math.min(w.len,remaining*hallPace),dist=inbound?s:w.len-s;
   const [x,z,heading]=sample(w,dist);
   const turn=smooth(0,.55,turnTime),delta=p.a-heading;
   const a=heading+Math.atan2(sin(delta),cos(delta))*turn;
   // Walk up the six treads before fanning out to the stage marks.
   const y=p.stage?.45+1.08*sat((x-41.725)/2.1):.45;
   const stride=smooth(0,.45,w.len-s);
   // Step back as the turn finishes, then plant the feet to sit.
   const X=p.stage?x:x-.15*turn;
   person(p.id,X,y,z,a,p.job,'walk',dist,1,'',{stride,score:p.stage});
  }else if(!p.stage&&remaining<p.travel+.86){
   const seat=smooth(0,.86,remaining-p.travel);
   person(p.id,p.x+.44*(1-seat),mix(.45,p.y,seat),p.z,p.a,p.job,'sit',0,1,'',{seat});
  }else person(p.id,p.x,p.y,p.z,p.a,p.job,p.pose);
 }
 function civicLife(){
  if(inside)return;
  const x=eye.x,z=eye.z,clock=now();
  const here=inSchool(x,z)?'school':inShop(x,z)?'market':inPost(x,z)?'mail':inHall(x,z)?'culture':inCanteen(x,z)?'lunch':inPharmacy(x,z)?'clinic':inStation(x,z)?'works':'';
  if(!here)return;
  if(here==='culture'&&chapterSix()){
   if(hallJob()||story.chiefDown&&chapterSix()){
    const down=story.chiefDown?1:smooth(.205,.75,blow);
    person(27402,chief.x+.3*down,.45+.205*down,chief.z,Q,'escort','',0,1.04,'',{fall:down,talk:overhearing?.94:0,signal:overhearing?.66:0,look:.13*sin(time*1.12)});
   }
   return
  }
  for(const p of duties){
   if(p.where!==here)continue;
   const t=localTime(p.id,clock);if(t<p.start||t>=p.end)continue;
   if(p.corridor&&inTransit(p,t))continue;
   if(abs(eye.y-p.y)>3.93)continue;
   if(p.classX){lesson(p,clock);continue}
   if(p.shopping){shopVisit(p,t);continue}
   if(p.where==='culture'){hallVisit(p,t);continue}
   let {id,x,y,z,a,job,pose,prop}=p;
   if(job==='clerk'&&here==='mail')job='postal';
   if(p.walk){
    const u=t-p.start,v=p.end-t,w=u<v?p.walk:p.back;
    if(Math.min(u,v)<w.len){
     const dist=u<v?u:w.len-v;
     const [X,Z,A]=sample(w,dist);person(id,X,y,Z,A,job,'walk',dist,1,prop);continue;
    }
   }
   if(p.patrol){
    // Continuous walk back and forth: no pauses and no reading pose.
    const [[l,Z],[r]]=p.patrol,leg=patrolTurn((t+id)*1.13,r-l);
    person(id,l+leg.position,y,Z,Q+leg.turn,job,'walk',leg.dist,1,'',leg);
    continue;
   }
   if(job==='sport'){
    const leg=patrolTurn((t+id*3)*1.28,5.5*1.28);
    person(id,x,y,265+leg.position,leg.turn,job,'walk',leg.dist,.88,'',leg);continue;
   }
   const work=pose==='work',chat=job==='coat'||work||pose==='eat';
   const talk=chat?smooth(.45,.88,sin(t*.83+id))*smooth(.2,.8,sin(t*.26+id)):0;
   person(id,x,y,z,a,job,pose,0,1,prop,{talk,look:.185*sin(t*.71+id),signal:talk*.46});
  }
 }

 // Build a small walkable grid only when someone changes rooms in the loaded
 // flat. Rasterise the same walls, furniture and door openings used by move().
 function flatWalk(from,to){
  const paths=inside.walks??=new Map(),key=from+'>'+to;
  if(paths.has(key))return paths.get(key);
  const W=138,H=60,N=W*H,step=.181,X=j=>j%W*step-17,Z=j=>Math.floor(j/W)*step-5;
  if(!inside.free){
   const f=inside.free=new Uint8Array(N);
   for(let i=0;i<N;i++){
    const x=X(i),z=Z(i);
    if(x>7.16||z>5.04||z< -4.58||x< -1.64-(inside.bays.length-1)*4.28)continue;
    f[i]=!inside.boxes.some(b=>b.y<1.6&&b.top>.15&&x>b.l-.246&&x<b.r+.246&&z>b.b-.246&&z<b.f+.246);
   }
  }
  function nearest([x,z]){
   let best=1.69,n=-1;
   for(let i=0;i<N;i++)if(inside.free[i]){
    const d=(X(i)-x)**2+(Z(i)-z)**2;
    if(d<best){best=d;n=i}
   }
   return n;
  }
  const u=nearest(from),v=nearest(to);
  paths.set(key,null);
  if(u<0||v<0||u===v)return;
  const prev=new Int16Array(N).fill(-1),q=[u];prev[u]=u;
  for(let i=0;i<q.length&&prev[v]<0;i++){
   const j=q[i];
   for(const a of [-1,0,1])for(const b of [-W,0,W]){
    const k=j+a+b;
    if(prev[k]!==-1||!inside.free[k]||!inside.free[j+a]||!inside.free[j+b])continue;
    prev[k]=j;q.push(k);
   }
  }
  if(prev[v]<0)return;
  const pts=[];
  for(let i=v;i!==u;i=prev[i])pts.push(i);
  pts.push(u);pts.reverse();
  const corners=[pts[0]];
  for(let i=0;i<pts.length-1;){
   let j=Math.min(pts.length-1,i+16);
   for(;j>i+1;j--){
    let clear=true;
    for(let k=i+1;k<j;k++){
     const g=(k-i)/(j-i),r=Math.round(mix(pts[i]%W,pts[j]%W,g)),s=Math.round(mix(Math.floor(pts[i]/W),Math.floor(pts[j]/W),g));
     if(!inside.free[r+s*W]){clear=false;break}
    }
    if(clear)break;
   }
   corners.push(pts[j]);i=j;
  }
  const w=path(corners.map(i=>[X(i),Z(i)]));paths.set(key,w);return w;
 }

 // Use the furniture transforms recorded by this particular apartment build.
 function residence(){
  if(inside.actions)for(const d of inside.actions)if(d.seat)d.occupied=false;
  if(!flat){
   if(lift)return;
   // A stable four-hour window for each landing, including ground and top.
   const H=currentBlock.level,f=Math.round(player.y/H);
   for(let floor=Math.max(0,f-1);floor<=Math.min(currentBlock.floors-1,f+1);floor++){
    const n=seed('smoke break',currentBlock.id,entrance,floor,civilDay,Math.floor(hour/4));
    if(n%100<12)person(26000+n%900,-1.43,floor*H,4.94,PI-.51,'guest','wait',0,1,'cigarette');
   }
   return;
  }
  if(flat?.id===GRAN){if(returning())return;
   if(story.step==='council'){
    const elapsed=time-farewell;
    if(farewell<0||elapsed>19)return;
    const {x,z}=granSeat(),route=flatWalk([x-.51,z+.22],[.1,4.61]);
    const depart=smooth(0,1.3,elapsed);
    if(depart<1){
     person(28001,x-.51*depart,.488*(1-depart),z+.22*depart,Q+.08+depart,'guest','eat',0,.97,'',{seat:1-depart,talk:1,look:-.68});return;
    }
    const progress=(elapsed-1.3)*.95;
    if(route&&progress<route.len){
     const [X,Z,A]=sample(route,progress);
     person(28001,X,0,Z,A,'guest','walk',progress,.97,'bag');
    }
    return;
   }
   if(!grandmaAwake()){
    const b=inside.beds?.[0];
    if(b)person(28001,b.x,.827,b.z+.84,b.a,'guest','sleep',0,.97);
    return;
   }
   const {x,z}=granSeat();
   person(28001,x,.488,z,Q+.08,'guest','eat',0,.97,'',{look:-1.04,talk:speechTime>0?.85:0,nod:.13});
   return;
  }
  if(flat.era==='abandoned'||flat.id===OWN_FLAT||['camp','repair'].includes(flat.storyId))return;
  const id=resident(flat),family=children.has(id),t=localTime(id,now()),seat=inside.sofa,beds=inside.beds||[],tv=inside.screen;
  const shared=partners.has(id)&&beds.length>=2;
  const wake=5.86+id%13*.14,dusk=21.55+id%11*.183;
  function rest(i,kid=false){
   const b=beds[i!==id?1:0],size=kid?.803:.978;
   if(b){
    const shift=b.w>1.3?(i%2?.354:-.354):0;
    person(i,b.x+shift,.827,b.z+1.603*size-.725,b.a,'guest','sleep',0,size);
   }else if(seat){
    const u=kid?.54:.692;
    person(i,seat.x+u*cos(seat.a)+.095*sin(seat.a),.735,seat.z-u*sin(seat.a)+.095*cos(seat.a),seat.a+Q,'guest','sleep',0,kid?.79:.894);
   }
  }
  function tableSeat(i,kid=false){
   const {x,z}=diningSpot();
   const talk=smooth(.3,.84,sin(time*1.16+id)*(i===id?1:-1));
   if(i!==id)person(i,x-.04,.488,z+.9,PI-.12,kid?'junior':'guest',kid&&hour<18?'study':'eat',0,1,'',{look:.4*talk,talk,nod:.18});
   else person(i,x-1.024,.488,z+.01,Q+.08,'guest','eat',0,1,'',{look:shared||family?-.41*talk:0,talk:shared||family?talk:0,nod:.17});
  }
  let screenOn=false;
  function watch(i,book,kid){
   if(!seat)return tableSeat(i,kid);
   const {x,z,a}=seat,side=shared||family?(i===id?1:-1):0;
   const look=side*smooth(.65,1,cos(time*.695+id))*.51;
   const smoke=!kid&&!book&&!family&&!flat.storyId&&seed('sofa smoke',flat.id,i,civilDay,Math.floor(hour/3))%100<16;
   person(i,x+.132*sin(a)+side*.36*cos(a),.518,z+.132*cos(a)-side*.36*sin(a),a-side*.095,kid?'junior':'guest',book?'book':'tv',0,1,smoke?'cigarette':'',{look:-look,nod:book?.247:.068,paper:book&&!kid&&i%3===0,talk:abs(look)});
   if(book||!tv||screenOn)return;
   screenOn=true;
   // A miniature flickering broadcast with a skyline and a newsreader.
   const w=tv.w*(tv.old?.743:.924),h=tv.h*(tv.old?.778:.898);
   base(tv.x,tv.y,tv.z,tv.a);
   const plate=(c,x,y,d,W,H)=>part(9,c,x*w,y*h,(tv.old?.282:.043)+d*.0017,W*w,H*h,.002);
   plate(Math.floor(t/5)%2?0x344953:0x323751,0,0,0,1,1);
   for(let j=0;j<9;j++){
    const H=.16+.18*sin(j*4+t*.38)**2;
    plate(0x1a292f,j*.11-.44,-.36+H*.5,1,.1,H);
   }
   plate(0x18202d,-.14,-.207,2,.34,.36);
   plate(0x533e31,-.14,.122,3,.16,.297);
   plate(0x27201f,-.14,.269,4,.174,.091);
   plate(0x582018,0,-.344,5,.99,.109);
   plate(0x666456,.24,.221,5,.293,.051);
   plate(0x666456,((t*.27)% .76)-.38,-.344,6,.22,.022);
  }

  function member(i,kid){
   const outings=events.get(i)||[],b=beds[i!==id?1:0];
   const {x:kitchen,z:dining}=diningSpot();
   const spots={
    out:[0,4.87],cook:[6.69,-3.68],meal:i!==id?[kitchen-.52,dining+1.24]:[kitchen-1.42,dining-.22],
    sofa:seat?[seat.x+.85*sin(seat.a),seat.z+.85*cos(seat.a)]:null,
    sleep:b?[b.x+b.w/2+.39,b.z+.31]:null
   };
   spots.sleep??=spots.sofa;
   function act(t){
    t=(t+1200)%1200;
    if(outings.some(([s,e,visit])=>t>=s&&t<e&&(visit===undefined||(visit+civilDay)%5<3)))return 'out';
    const h=t/50;
    if(kid)return h<6.56||h>20.85?'sleep':seat&&h>18.91?'sofa':'meal';
    if(i!==id){
     if(h<wake+.39||h>=dusk-.3)return 'sleep';
     if(h<wake+1.15||abs(h-13.25-id%5*.26)<.61||abs(h-18.52-id%7*.411)<.53)return 'meal';
     return seat?'sofa':'meal';
    }
    if(h<wake||h>=dusk)return 'sleep';
    if(h<wake+.56||abs(h-12.14-id%5*.26)<.43||abs(h-17.52-id%7*.411)<.54)return 'cook';
    if(h<wake+1.12||abs(h-13.25-id%5*.26)<.44||abs(h-18.52-id%7*.411)<.45)return 'meal';
    return seat&&(!family||beds.length>1||h<20.85&&h>6.56)?'sofa':'meal';
   }
   const state=act(t);if(state==='out')return;
   const leaving=act(t+16)==='out',other=leaving?'out':act(t-16);
   if(other!==state&&spots[state]&&spots[other]){
    let lo=0,hi=16;
    for(let k=0;k<11;k++){
     const mid=(lo+hi)/2;
     if(act(t+(leaving?mid:-mid))===state)lo=mid;else hi=mid;
    }
    const route=leaving?flatWalk(spots[state],spots.out):flatWalk(spots[other],spots[state]);
    if(route){
     const dist=leaving?route.len-hi*1.14:hi*1.14;
     if(dist>=0&&dist<route.len){
      const [x,z,a]=sample(route,dist);
      person(i,x,.01,z,a,kid?'junior':'guest','walk',dist);return;
     }
    }
   }
   if(state==='sleep')rest(i,kid);
   if(state==='meal')tableSeat(i,kid);
   if(state==='sofa')watch(i,hour<17&&(i+Math.floor(hour*.52))%3!==0,kid);
   if(state==='cook'){
    person(id,6.69,.013,-3.68,PI,'cook','cook');
    base(6.638,1.034,-4.309,0);
    part(7,0x904e3a,0,.066,0,.294,.13,.294);
    part(7,cream,0,.132,0,.296,.019,.296);
    part(7,0xbb7139,0,.142,0,.267,.01,.267);
    box(black,-.228,.092,0,.206,.036,.048);
    for(let j=0;j<4;j++){
     const v=(time*.58+j*.25)%1;
     part(6,cream,.041*sin(time*3+j),.151+v*.409,.033*cos(time*2+j),.061+.165*v,.139+v*.165,1,0,0,0,-.153*(1-v));
    }
   }
  }
  member(id,false);
  if(family)member(id+10000,true);
  if(shared)member(id+30000,false);
  const outing=owners.get(id);
  if(outing&&seat&&(t<outing[0]||t>outing[1])){
   // The family dog curls up on a clear patch beside the sofa.
   if(inside.dogSpot===undefined){
    inside.dogSpot=null;
    for(const [u,v] of [[.93,1],[-.93,1],[1.14,1.58],[-1.14,1.58],[0,1.12],[0,2.1]]){
     const x=seat.x+u*cos(seat.a)+v*sin(seat.a),z=seat.z+v*cos(seat.a)-u*sin(seat.a);
     if(inside.boxes.some(b=>x>b.l-.48&&x<b.r+.48&&z>b.b-.48&&z<b.f+.48))continue;
     inside.dogSpot={x,z};break;
    }
   }
   if(inside.dogSpot){
    const c=[0xc68a4d,0x564641,0xceb797,0x403431][id%4],{x,z}=inside.dogSpot;
    const awake=hour>7&&hour<21? smooth(.01,.9,sin(time*.59+id)):0,H=.203+awake*.164;
    base(x,.017,z,seat.a+.76);mid=true;
    part(6,black,0,.022,0,1.24,1.09,1,-Q);
    part(0,c,0,.166,-.093,.702,.307+.012*sin(time*2),.408,0,0,0,15);
    oval(c,-.221,.162,.083,.301,.279,.318);oval(cream,-.108,.091,.224,.36,.132,.179);
    limb(c,.286,.164,-.094,.235,.12,.17,.13);
    limb(c,.235,.12,.17,.056,.121,.211,.098);
    part(7,0x972d22,-.164,H-.061,.091,.274,.047,.254,.782);
    oval(c,-.144,H,.114,.292,.272,.261);
    oval(cream,-.113,H-.046,.243,.18,.13,.151);
    dot(black,-.105,H-.039,.314,.073,.056,.033);
    for(const s of [-1,1]){
     oval(0x513b30,-.144+s*.118,H+.018,.112,.077,.19,.116);
     dot(black,-.144+s*.072,H+.027,.23,.039,.012+.019*awake,.025);
    }
   }
  }
 }

 // 13d · Civilian traffic. Lane centres are offset from the same road axes
 // used by routePlan. Round bends before measuring distance along the drive.
 const fleet=[],paints=[0xc0ad8e,0x79332b,0x415968,0x728277,0xac6c39,0x76483c,0x406462,0xbfbfb3];
 function bends(pts){
  const curve=[pts[0]];
  for(let i=1;i<pts.length-1;i++){
   const [x,z]=pts[i],[px,pz]=pts[i-1],[nx,nz]=pts[i+1];
   const p=Math.hypot(px-x,pz-z),n=Math.hypot(nx-x,nz-z),r=Math.min(5.8,p*.46,n*.46);
   if(r<.01)continue;
   for(let j=0;j<=10;j++){
    const u=j/10,v=1-u;
    curve.push([x+(px-x)*v*v*r/p+(nx-x)*u*u*r/n,z+(pz-z)*v*v*r/p+(nz-z)*u*u*r/n]);
   }
  }
  curve.push(pts.at(-1));return path(curve);
 }
 function journey(run,start,pts,speed){
  const route=bends(pts),times=[0];
  let dt=0,prev;
  for(const s of route.steps){
   const bend=prev&&abs(s.a-prev.a)>.04,lot=onLot(s.x,s.z);
   const v=Math.min(speed,lot?3.6:bend&&s.l<6?5.4:speed,Math.sqrt(4+4.8*Math.min(s.start+s.l,route.len-s.start)));
   s.v=v;dt+=s.l/v;times.push(dt);prev=s;
  }
  run.push({route,start,end:start+dt,times});
  return start+dt;
 }
 function vehicle(id,run){
  fleet.push({id,run,key:null,delay:0,x:0,z:0,s:0,c:1,a:0,npcCar:true,col:paints[id%8]});
 }
 const available=homes.filter(h=>!events.has(resident(h))&&!h.storyId);
 function driver(x,z){
  let best=Infinity,j=0;
  for(let i=0;i<available.length;i++){
   const h=available[i],b=blocks.find(b=>b.id===h.blockId),d=(b.x-x)**2+(b.z-z)**2;
   if(d<best){best=d;j=i}
  }
  return resident(available.splice(j,1)[0]);
 }
 // Plant shifts. Drive in nose first, then reverse to the aisle at closing time.
 const bays=[-127.5,-121.5,-118.5,-115.5,-112.5,-103.5,-97.5,-94.5,-91.5,-85.5];
 for(let i=0;i<bays.length;i++){
  const east=i%2,side=east?-1:1,hx=[-351,295,-310,250,-267,152,-232,118,-211,55][i],bay=bays[i];
  const id=driver(hx,0),run=[],from=302+i*10.4,to=795+i*14.5;
  const at=journey(run,from,[[hx,4.57*side],[hx+side*6,4.57*side],[hx+side*15,1.77*side],[-102.62,1.77*side],[-102.62,-198],[-106.45,-214],[-106.45,-233],[bay,-233],[bay,-240.7]],9.45);
  const pull=bay< -108?1:-1;
  const leave=journey(run,to,[[bay,-240.7],[bay,-233],[bay-pull*3,-233]],2.8);
  const end=journey(run,leave+.67,[[bay-pull*3,-233],[-109.65,-233],[-109.65,east?-209.28:-212.72],east?[358.66,-209.28]:[-411.42,-212.72],east?[358.66,-1.77]:[-411.42,1.77],[hx-side*15,1.77*side],[hx-side*6,4.57*side],[hx,4.57*side]],10.4);
  run[1].reverse=true;
  const foot=[[bay-1.19,-240.7],[bay-1.19,-233],[-83.1,-233],[-73,-233],[-73,-249.81]];
  const visit=path(foot),returning=path(foot.slice().reverse()),pace=1.458;
  trip(id,visit,at+.78,pace,'shift');
  trip(id,returning,to-returning.len/pace-.9,pace,'shift');
  vehicle(id,run);track(id,from,end);
  routes.at(-1).parking=routes.at(-2).parking=fleet.at(-1);
  const [x,z,a]=[[-59,-278,PI],[-27,-278,PI],[-16,-269,Q],[-98,-255.3,PI],[-108.82,-266,Q],[-86.5,-265,-Q],[-122,-266,PI],[-36,-278,PI],[-16,-258,Q],[-105,-255,PI]][i];
  // Only two of the arriving workers stay on the plant floor, walking a patrol route.
  // The rest still arrive by bus but do not stand or work on the floor.
  const patrol=i===0||i===7?[[-62+i*3,-277.3],[-44+i*3,-277.3]]:null;
  if(patrol)duties.push({id,start:at+visit.len/pace+1,end:to-returning.len/pace-1,where:'works',job:'worker',x,y:.253,z,a,pose:'walk',patrol});
 }
 // Stagger the arterial journeys through the working day. Each circuit has
 // its own kerb space. No new entries in the saved player vehicle registry.
 const corridors=[
  [-410,0,-211,0], [0,360,-211,0],[-410,0,0,201],[0,360,0,201],
  [-181,195,-211,201],[-181,360,201,332],[-104,0,-211,0],[-410,360,-317,-211]
 ];
 for(let i=0;i<40;i++){
  await bootSlice("Расписание жителей",.92);
  const [l,r,b,f]=corridors[i%8],dir=i%16<8?1:-1,run=[];
  const bottom=i%8===5||i%8===3||i%8===2;
  const z=bottom?b:f,left=l+1.32*dir,right=r-1.32*dir;
  const sign=bottom?dir:-dir,A=sign>0?right:left,B=sign>0?left:right;
  const other=bottom?f:b,far=other-sign*(other===332?.91:other===-317?1.32:1.72);
  let x=(l+r)*.5+(Math.floor(i/16)-1)*Math.min(49,(r-l)*.23);
  const clear=X=>!fleet.some(v=>{const p=v.run[0].route.steps[0];return abs(p.x-X)<8&&abs(p.z-z-4.57*sign)<3})&&!streets.some(s=>!s.horizontal&&abs(s.axis-X)<12&&z>=s.start&&z<=s.end)&&!zebras.some(p=>abs(p.x-X)<6&&abs(p.z-z)<9);
  for(let k=0;k<55&&!clear(x);k++)x=(l+r)*.5+((k*17)%(r-l-51))-(r-l-51)/2;
  if(!clear(x))continue;
  const id=driver(x,z),pts=[[x,z+4.57*sign],[x+sign*5,z+4.57*sign],[x+sign*14,z+1.72*sign],[A,z+1.72*sign],[A,far],[B,far],[B,z+1.72*sign],[x-sign*14,z+1.72*sign],[x-sign*5,z+4.57*sign],[x,z+4.57*sign]];
  let last=0;
  for(const t of [284+i*3.41,503+i*6.13,778+i*4.41]){
   if(t<last+14||t>500&&t<760&&i%3===0)continue;
   last=journey(run,t,pts,9.3+i%5*.59);track(id,t,last);
  }
  vehicle(id,run);
 }
 // Two customers circulate on the northern block, each returning to its
 // own pump. The third bay is never on a traffic route.
 for(let i=0;i<2;i++){
  const x=pumpLanes[i],run=[];
  const duration=journey(run,0,[[x,pumpZ],[x,-268],[1.72,-268],[1.72,-315.55],
   [74.6,-315.55],[74.6,-212.72],[1.72,-212.72],[1.72,-235],[x,-235],[x,pumpZ]],9.6);
  vehicle(52010+i,run);
  const v=fleet.at(-1);
  v.period=duration+16;v.offset=i*v.period*.5;
 }
 // Reuse the parked body parts, including bent panels. Skip small hardware
 // on distant traffic and upload only the transforms visible this frame.
 function sedan(v,moving){
  const driven=v===driving,d2=driven?0:(v.x-eye.x)**2+(v.z-eye.z)**2;
  if(!driven&&(d2>124*124||offscreen(v.x,0,v.z,4.6)))return;
  const tier=d2<21*21?2:d2<46*46?1:0;
  const lit=driven?headlights:moving&&(U.night.value>.09||wx.snow>.54);
  const braking=driven?keys.Space||keys.KeyS&&speed>0||keys.KeyW&&speed<0:moving&&v.braking;
  if(driven)base(player.x,player.y,player.z,yaw+PI);
  else base(v.x,.023,v.z,v.a);
  part(6,black,0,.026,0,3.54,6.17,1,-Q);
  const roll=tier===2?(driven?chase.travel:v.dist)/.314:0,turn=sin(roll),phase=cos(roll);
  for(const ref of zhiguli.parts){
   if(ref.tier>tier||ref.shape===6&&!driven)continue;
   const p=damagedSedanPart(v,ref);
   const lamp=p.light&&(lit||p.light===2&&braking);
   const m=batch[p.shape===6?carPlate:(lamp?carLampStart:carShapeStart)+p.shape],i=m.count;
   if(i>=m.instanceMatrix.count)continue;
   if(p.hub){
    const a=p.matrix.elements,h=a[13]-.318,z=a[14]-p.hub;
    piece.matrix.copy(p.matrix).setPosition(a[12],.318+h*phase+z*turn,p.hub+z*phase-h*turn).premultiply(root);
   }else piece.matrix.multiplyMatrices(root,p.matrix);
   m.setMatrixAt(i,piece.matrix);
   const c=p.c===-1?v.col:p.c;
   m.instanceColor.setXYZ(i,(c>>16)/255,(c>>8&255)/255,(c&255)/255);
   m.count++;
  }
 }

 let lastTick=-1,passingMotor,passingTires;
 function motorists(){
  const t=now(),dt=t-lastTick,reset=dt<0||dt>1||lastTick<0;lastTick=t;
  passingCars.length=0;
  if(!inside)passingCars.push(...transit.fleet);
  let nearest=32,tone=0;
  for(const v of fleet){
   if(reset){v.crashV=v.crashOffset=null;v.crashAngle=v.crashSpin=v.crashHold=0}
   const previous=v.crashV||v.crashOffset?{x:v.x,z:v.z,a:v.a}:null;
   let leg=v.run[0];
   for(const l of v.run)if(t>=l.start)leg=l;
   if(reset||leg!==v.key){v.delay=0;v.key=leg;v.braking=false;v.flow=1}
   let T=t-v.delay-leg.start;
   if(v.period){
    if(sitesById.get('petrol').down){v.replaced=true;continue}
    T=(T+v.offset)%v.period;
   }
   const moving=T>=0&&T<leg.end-leg.start;
   const steps=leg.route.steps;
   let j=0;
   while(j<steps.length-1&&leg.times[j+1]<T)j++;
   const b=steps[j],dist=b.start+Math.max(0,Math.min(b.l,(T-leg.times[j])*b.v));
   const [x,z,a]=sample(leg.route,dist,true);
   v.x=x;v.z=z;v.dist=leg.reverse?-dist:dist;v.moving=moving;v.v=moving?b.v:0;
   v.a=leg.reverse?PI+a:a;
   if(previous)recoverTrafficCar(v,active?frameDelta:0,previous,fleet);
   v.s=sin(v.a);v.c=cos(v.a);v.reverse=leg.reverse;
   v.replaced=npcCarReplaced(v);
   if(!v.replaced&&abs(v.x-eye.x)<12&&abs(v.z-eye.z)<12&&!inside)passingCars.push(v);
  }
  for(const v of fleet){
   const {x,z,moving}=v;
   if(v.replaced)continue;
   if(abs(x-eye.x)>136||abs(z-eye.z)>136)continue;
   if(moving&&dt>0&&!reset){
    let limit=v.crashHold>0?0:1;
    const s=v.reverse?-v.s:v.s,c=v.reverse?-v.c:v.c;
    function obstacle(X,Z,width,stop){
     const u=X-x,w=Z-z,d=u*s+w*c;
     if(d>.15&&d<stop+v.v*.95&&abs(u*c-w*s)<width)limit=Math.min(limit,smooth(stop,stop+v.v*.95,d));
    }
    if(!inside&&!inSchool(player.x,player.z))obstacle(player.x,player.z,driving?1.95:1.28,driving?5:3.34);
    for(const o of fleet){
     if(v===o||o.replaced||abs(o.x-x)>18||abs(o.z-z)>18)continue;
     const dot=s*o.s+c*o.c;
     if(dot>.77||!o.moving)obstacle(o.x,o.z,1.81,4.92);
     else if(dot>-.77&&o.id<v.id)obstacle(o.x+o.s*o.v*.38,o.z+o.c*o.v*.38,3.98,5.6);
    }
    for(const v of transit.fleet)obstacle(v.x,v.z,2.14,6.6);
    for(const p of crossings)obstacle(p[0],p[1],1.61,3.53);
    for(const o of cars)if(o.moved&&o!==driving)obstacle(o.x,o.z,1.87,4.95);
    // Cars ease back up to road speed after a pedestrian or queue clears.
    v.flow=Math.min(limit,v.flow+dt*3.65/Math.max(3,v.v));
    v.braking=limit<.72;v.delay+=dt*(1-v.flow);
   }
   if(moving&&!inside){
    const d=Math.hypot(x-player.x,z-player.z);
    if(d<nearest){
     nearest=d;
     tone=52+(v.id%8)*2.1+v.flow*v.v*2.9-((x-player.x)*v.s+(z-player.z)*v.c)*.36;
    }
   }
   sedan(v,moving);
  }
  if(ac&&(passingMotor||nearest<32)){
   if(!passingMotor){passingMotor=continuous(52,'sawtooth',188);passingTires=continuous(0,'noise',780)}
   const volume=active?(1-nearest/32)**2*(driving?.55:1):0;
   if(tone)passingMotor.n.frequency.setTargetAtTime(tone,ac.currentTime,.164);
   passingMotor.gain.setTargetAtTime(.052*volume,ac.currentTime,.127);
   passingTires.gain.setTargetAtTime(.098*volume,ac.currentTime,.106);
  }
 }

 // 13e · Household links. Book the extra outings against the same absence
 // calendar as the indoor scenes. Wardrobes are stable across visits.
 const social=[],drivers=new Set(fleet.map(v=>v.id));
 function localTime(id,t,day=civilDay){
  // One continuous clock per household. A few minutes of variation each day,
  // tapering to zero around midnight. Drivers and timed hall bookings follow the town clock.
  if(drivers.has(id%10000)||hallGuests.has(id%10000))return t;
  const h=((id%10000)*31+day*83)%193;
  return t+(h-96)*.091*Math.min(1,t/80,(1200-t)/80);
 }
 // The same duty and daily household offset drive the clerk and the transaction.
 const baker=duties.find(p=>p.where==='market'&&p.job==='clerk'&&p.z===83.5);
 breadShift=()=>{
  const t=localTime(baker.id,now());
  const day=civilDay+Number(t>=baker.end);
  // This daytime shift is outside the clock's midnight taper.
  const offset=localTime(baker.id,baker.start,day)-baker.start;
  return {open:t>=baker.start&&t<baker.end,next:(baker.start-offset)/50};
 };
 const pharmacist=duties.find(p=>p.where==='clinic'&&p.job==='chemist'&&p.x===36.3);
 clinicHours=()=>{
  const t=localTime(pharmacist.id,now());
  const offset=localTime(pharmacist.id,pharmacist.start,civilDay+Number(t>=pharmacist.end))-pharmacist.start;
  return {open:t>=pharmacist.start&&t<pharmacist.end,next:(pharmacist.start-offset)/50};
 };
 const free=(id,start,end)=>!events.get(id)?.some(([a,b])=>start<b+6&&end>a-6);
 const Rmeet=rng('tea on the steps');
 for(let i=0;i<doors.length;i++){
  await bootSlice("Расписание жителей",.92);
  const d=doors[i],bench=townBenches.find(b=>abs(b.x-d.x-3.2*cos(d.a)-.81*sin(d.a))<.05&&abs(b.z-d.z+3.2*sin(d.a)-.81*cos(d.a))<.05);
  if(!bench)continue;
  const {x,z,a}=bench;
  for(let j=0;j<2;j++){
   const start=(j?747:463)+Rmeet()*163,finish=start+62+Rmeet()*72;
   const options=homeList[i].filter(h=>!h.storyId&&!drivers.has(resident(h))&&free(resident(h),start-11,finish+12));
   if(!options.length)continue;
   const n=options.length>1&&Rmeet()<.65?2:1,visits=[];
   for(let k=0;k<n;k++){
    const [h]=options.splice(Math.floor(Rmeet()*options.length),1),id=resident(h),shift=n===1?-.14:k?-.49:.49;
    const px=x+shift*cos(a),pz=z-shift*sin(a);
    const pts=[[d.x,d.z],[d.x+1.83*sin(a),d.z+1.83*cos(a)],[px+.94*sin(a),pz+.94*cos(a)],[px+.56*sin(a),pz+.56*cos(a)]];
    const walk=path(pts),back=path(pts.reverse()),s=start+k*6,e=finish-k*5;
    track(id,s,e);events.get(id).at(-1).push(i*3+j);
    visits.push({id,s,e,px,pz,walk,back});
   }
   social.push({i,j,a,visits});
  }
 }
 // Some pupils make the morning walk with a parent who heads back again.
 const escorted=new Set();
 for(const kid of routes.slice()){
  await bootSlice("Расписание жителей",.92);
  if(kid.job!=='child'||kid.start>409||kid.route.len>247)continue;
  const parent=kid.id-10000,back=lists.school.find(b=>b.out===kid.route)?.back;
  if(!back||drivers.has(parent)||!free(parent,kid.start,kid.finish+back.len/1.49+3)||escorted.has(parent))continue;
  escorted.add(parent);kid.pair=-1;
  trip(parent,kid.route,kid.start,kid.pace);
  routes.at(-1).pair=1;
  trip(parent,back,kid.finish+3,1.49);track(parent,kid.finish,kid.finish+3);
 }
 // Short stops on a pedestrian stretch. Fit the pause inside the original
 // appointment so the return, sunset and indoor schedules stay in sync.
 for(const a of routes){
  await bootSlice("Расписание жителей",.92);
  if(a.prop!=='dog'||a.route.len<22)continue;
  const l=a.route.steps.find(s=>s.l>9&&!roadAt(s.x+s.dx*s.l*.48,s.z+s.dz*s.l*.48));
  if(!l)continue;
  const u=l.start+l.l*.48;
  a.pause=2.7+a.id%5*.43;a.pace=a.route.len/(a.finish-a.start-a.pause);
  a.stop=u/a.pace;
 }
 function neighbours(t){
  for(const {a,i,j,visits} of social){
   // Bench outings always return through the same door. Avoid a mid-visit disappearance.
   if(blockedWalk(doorBlocks[i])||(i*3+j+civilDay)%5>=3)continue;
   const pair=visits.length>1;
   for(let k=0;k<visits.length;k++){
    const {id,s,e,px,pz,walk,back}=visits[k];
    if(abs(eye.x-px)>80||abs(eye.z-pz)>80)continue;
    const u=localTime(id,t);if(u<s||u>=e)continue;
    const r=(u-s)*1.12,q=(e-u)*1.12;
    if(Math.min(r,q)<walk.len){
     const dist=r<q?r:back.len-q,[x,z,yaw]=sample(r<q?walk:back,dist);
     person(id,x,groundLevel(x,z),z,yaw,'coat','walk',dist);continue;
    }
    const other=visits[1-k],v=pair?localTime(other.id,t):0;
    const meet=pair&&v>other.s+5&&v<other.e-5;
    const talk=meet?smooth(-.2,.6,sin(t*.81+i)*(k?1:-1)):0;
    const angle=meet?(k?1:-1):0;
    person(id,px+.048*sin(a),.512,pz+.048*cos(a),a+.27*angle,'coat','sit',0,1,'',{
     talk,signal:talk*(.58+.21*sin(time*3+id)),look:angle*.648,nod:meet?.077:.241,paper:!meet
    });
   }
  }
 }

 // Larger flats can be shared. The second resident has a separate calendar
 // and sometimes accompanies their housemate on an existing walk.
 const partners=new Set(),owners=new Map();
 for(const a of routes)if(a.prop==='dog')owners.set(a.id,[Infinity,-Infinity]);
 for(let i=0;i<homeList.length;i++){
  await bootSlice("Расписание жителей",.92);
  const R=rng('housemates',i);
  for(const A of homeList[i]){
   const id=resident(A),partner=30000+id;
   if(A.storyId||children.has(id)||!['three','kommunalka'].includes(A.floorplan)||R()>.73)continue;
   partners.add(id);
   const visit=routes.filter(r=>r.id===id&&!r.pair&&r.prop!=='dog');
   if(visit.length===2&&!duties.some(p=>p.id===id)&&R()<.52&&visit[1].finish<1120){
    const outing=visit[0].residentialWalk===visit[1].residentialWalk?visit[0].residentialWalk:null;
    for(const r of visit){
     r.pair=1;trip(partner,r.route,r.start,r.pace);routes.at(-1).pair=-1;
     if(outing)outing.legs.push(routes.at(-1));
    }
    const absence=track(partner,visit[0].start,visit[1].finish);
    if(outing)outing.absences.push({id:partner,interval:absence});
   }else{
    const options=paths.map((h,k)=>[h,k]).filter(([h,k])=>k!==i&&doors[k].id.split(':')[0]===doors[i].id.split(':')[0]);
    if(!options.length)continue;
    const [p,k]=pick(R,options),pts=[...paths[i],...p.slice().reverse()];
    const start=382+R()*207,finish=trip(partner,path(pts,doorBlocks[i],doorBlocks[k]),start,1.17);
    const end=trip(partner,path(pts.reverse(),doorBlocks[k],doorBlocks[i]),finish+146+R()*107,1.23,'coat','bag');
    residentialWalk(i,'housemate',track(partner,start,end));
   }
  }
 }

 // Keep civic appointments and the already assigned household/driver IDs.
 // Quiet residential visits are optional, and their walks are booked into
 // less busy pavement cells across the whole daytime schedule.
 async function spreadResidentialWalks(){
  const byEntrance=new Map(),removed=new Set(),optionalLegs=new Set();
  for(const walk of residentialWalks){
   const key=walk.i+':'+walk.kind;
   if(!byEntrance.has(key))byEntrance.set(key,[]);
   byEntrance.get(key).push(walk);
   for(const leg of walk.legs){optionalLegs.add(leg);removed.add(leg.interval)}
   for(const a of walk.absences)removed.add(a.interval);
  }
  const selected=[];
  for(const group of byEntrance.values()){
   group.sort((a,b)=>a.rank-b.rank);
   if(group[0].kind==='visit'){
    // At most a couple of short visits per entrance, including a dog walk
    // where there is one. Other residents remain at home.
    const dog=group.find(w=>w.legs[0].prop==='dog'),other=group.find(w=>w.legs[0].prop!=='dog');
    if(dog)selected.push(dog);if(other)selected.push(other);
   }else{
    const count=Math.round(group.length*(group[0].kind==='errand'?.42:.30));
    selected.push(...group.slice(0,count));
   }
  }
  for(const [id,intervals] of events)events.set(id,intervals.filter(interval=>!removed.has(interval)));
  const traffic=new Map(),accepted=new Set();
  function marks(leg,offset=0){
   const duration=leg.finish-leg.start,result=[];
   if(leg.route.len<=.01)return result;
   for(let t=0;t<=duration+18;t+=18){
    const u=Math.min(duration,t),[x,z]=sample(leg.route,Math.min(leg.route.len,u*leg.pace));
    result.push([Math.floor(x/36)+','+Math.floor(z/36),offset+u]);
   }
   return result;
  }
  function cells(points,start){
   const result=new Set();
   for(const [cell,t] of points)result.add(cell+':'+Math.floor((start+t)/24));
   return result;
  }
  function reserve(keys,weight=1){for(const key of keys)traffic.set(key,(traffic.get(key)||0)+weight)}
  for(const leg of routes){
   if(!optionalLegs.has(leg)){
    await bootSlice('Расписание жителей',.92);
    reserve(cells(marks(leg),leg.start));
   }
  }
  selected.sort((a,b)=>a.rank-b.rank);
  for(const walk of selected){
   await bootSlice('Расписание жителей',.92);
   const [out,back]=walk.legs,oldStart=out.start,travel=out.finish-out.start,returnTravel=back.finish-back.start;
   const dog=out.prop==='dog';
   const dwell=dog?5+walk.rank%12:walk.kind==='visit'?24+walk.rank%48:48+walk.rank%83;
   const returnOffset=travel+dwell,duration=returnOffset+returnTravel;
   const points=[...marks(out),...marks(back,returnOffset)],weight=walk.legs.length/2;
   let best=null,score=Infinity;
   for(let start=330+walk.rank%21;start+duration<1090;start+=21){
    if(walk.absences.some(({id})=>events.get(id)?.some(([a,b])=>start<b+12&&start+duration>a-12)))continue;
    const keys=cells(points,start);
    let cost=0;
    for(const key of keys)cost+=(traffic.get(key)||0)**2;
    cost+=seed('residential departure',walk.rank,start)/4294967296;
    if(cost<score){score=cost;best={start,keys}}
   }
   if(!best)continue;
   reserve(best.keys,weight);
   for(const leg of walk.legs){
    const length=leg.finish-leg.start;
    leg.start=best.start+(leg.start===oldStart?0:returnOffset);leg.finish=leg.start+length;
    leg.interval[0]=leg.start;leg.interval[1]=leg.finish;
    events.get(leg.id).push(leg.interval);accepted.add(leg);
   }
   for(const {id,interval} of walk.absences){interval[0]=best.start;interval[1]=best.start+duration;events.get(id).push(interval)}
  }
  let count=0;
  for(const leg of routes){
   if(optionalLegs.has(leg)&&!accepted.has(leg))continue;
   routes[count++]=leg;
   if(leg.prop==='dog'){
    const span=owners.get(leg.id);span[0]=Math.min(span[0],leg.start);span[1]=Math.max(span[1],leg.finish);
   }
  }
  routes.length=count;
 }
 await spreadResidentialWalks();

 let eye=player,onBus=false;
 function draw(b,fn){
  batch=b;
  for(const m of b)m.count=0;
  fn();
  for(const m of b){
   m.visible=m.count>0;
   if(m.twin){m.twin.count=m.count;m.twin.visible=m.visible}
   if(m.visible){uploadInstances(m.instanceMatrix,m.count);uploadInstances(m.instanceColor,m.count);uploadInstances(m.geometry.attributes.info,m.count)}
  }
 }
 // Start and stop the music at the stage marks, excluding the aisle walks.
 stageShowing=()=>{
  const clock=now();
  for(const p of duties){
   if(!p.stage)continue;
   const t=localTime(p.id,clock);
   if(t>=p.start+p.travel&&t<p.end-p.travel)return true;
  }
  return false;
 };
 const exteriorEye=new V(),actorView=new T.Frustum(),mirrorActorView=new T.Frustum(),actorMatrix=new T.Matrix4(),bounds=new T.Sphere();
 let mirrorActors=false;
 function offscreen(x,y,z,r){
  if(inside&&eye!==exteriorEye)return false;
  // Keep the entire contact radius independent of mirror refresh timing.
  if(driving&&(x-player.x)**2+(z-player.z)**2<14*14)return false;
  bounds.center.set(x,y+.9,z);bounds.radius=r;
  if(actorView.intersectsSphere(bounds))return false;
  bounds.radius=r+3;
  return !mirrorActors||!mirrorActorView.intersectsSphere(bounds);
 }
 function drawInterruptedResidents(){
  drawReactions(person,clinicRoute);
  for(const f of contacts.falls.values())if(f.final&&f.visual)person(...f.visual,true);
 }
 function update(){
  if(!inside||flat&&apartmentWindowVisible()){
   const view=inside?prepareOutsideCamera():camera;
   actorView.setFromProjectionMatrix(actorMatrix.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse));
   mirrorActors=!!(!inside&&mirrorDue()&&cockpit?.rearCam);
   if(mirrorActors)mirrorActorView.setFromProjectionMatrix(actorMatrix.multiplyMatrices(cockpit.rearCam.projectionMatrix,cockpit.rearCam.matrixWorldInverse));
   eye=inside?exteriorEye.set(currentBlock.x,0,currentBlock.z):player;
   draw(street,()=>{
    if(!inside&&driving&&chase.enabled&&driving!==army)sedan(driving,true);
    if(story.step==='custody'){
     const t=story.transfer;
     for(const side of [-1,1]){
      const k=smooth(.6+(side>0?.49:0),4.45,t);
      person(side<0?27002:27004,33.44-k*3.23,.45,119+side*(1.51-1.19*k),-Q-side*.353,'escort','walk',k*3.442,1.045,'',{stride:smooth(0,.084,Math.min(k,1-k)),talk:side<0&&t>2.9?1:0,signal:smooth(2.94,4.3,t)});
     }
    }else{
     onBus=true;
     for(const v of transit.fleet)if(!(driving&&busCarOverlap(driving,v))&&abs(v.x-eye.x)<157&&abs(v.z-eye.z)<157&&!offscreen(v.x,0,v.z,6))drawBus(v,base,box,part,person);
     onBus=false;drawStopPassengers(eye,person);
     streetLife();neighbours(now());civicLife();motorists();
     person(28026,gymTrainer.x,gymTrainer.y,gymTrainer.z,gymTrainer.a,'escort','',0,1.04);
     if(selectedMode==='free'&&!sitesById.get(GARAGE_BLOCK).down)person(28024,ivanDoor.x,.17,ivanDoor.z+1.57,PI,'mechanic','work',0,1.04,'spanner',{talk:tool==='workshop'?.8:0});
    }
    if(!inside)drawInterruptedResidents();
   });
   draw(ghostStreet,()=>{
    if(!driving||inside)return;
    onBus=true;
    for(const v of transit.fleet)if(busCarOverlap(driving,v))drawBus(v,base,box,part,person);
    onBus=false;
   });
  }
  if(inside){
   if(rooms.parent!==inside.scene)inside.scene.add(rooms);
   eye=player;
   draw(room,()=>{residence();drawInterruptedResidents()});
  }
 }
 update.drawMirrorPlayer=w=>{
  if(mirrorPlayer.parent!==w.scene)w.scene.add(mirrorPlayer);
  const previousEye=eye,previousBatch=batch,previousNear=near,previousMid=mid;
  eye=player;mirrorPlayer.visible=true;
  try{
   const walking=keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD;
   draw(mirrorBody,()=>person(29998,player.x,player.y,player.z,yaw+PI,'coat',walking?'walk':'',stride,1.04,'',{
    gloveColor:parseInt(gloves.base.slice(1),16),coatColor:gloveKit.sleeve.color.getHex(),nod:-pitch
   },true));
  }finally{eye=previousEye;batch=previousBatch;near=previousNear;mid=previousMid}
  return mirrorPlayer;
 };
 update.prepareGraphics=async target=>{
  const warmRoom=new T.Scene();warmRoom.add(rooms,mirrorPlayer);mirrorPlayer.visible=true;
  try{
   for(const [b,w] of [[street,scene],[ghostStreet,scene],[room,warmRoom],[mirrorBody,warmRoom]]){
    await loading('Жители и транспорт',.94);
    for(const m of b){m.count=1;m.visible=true}
    renderer.setRenderTarget(target);
    if(renderer.compileAsync){
     const models=new T.Group();
     models.children=b;
     await renderer.compileAsync(models,camera,w);
    }
    renderer.render(w,camera);
    for(const m of b){m.count=0;m.visible=false}
   }
  }finally{rooms.removeFromParent();mirrorPlayer.visible=false;mirrorPlayer.removeFromParent()}
 };
 return update;
})();
