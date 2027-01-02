// Cars share the town batches when parked. Each car owns one spatial group
// so it can move without rebuilding the other parked vehicles.
const cars=[],passingCars=[];
let ownCar=null; // the player's own parked car, set by parkCars()
let recentCar=null; // Last driven vehicle in Freeplay.
let headlights=false;
let driving=null,speed=0,steer=0,glance=0,drivingTip=0;
const driftDrive={charge:0,grace:0,active:false};
function carDrifting(rate,turn,brake){
 return rate>5&&Math.abs(turn)>.72||brake&&rate>4&&Math.abs(turn)>.35;
}
function updateDriftDrive(dt,forward,turn,brake){
 const d=driftDrive;
 d.active=forward>0&&carDrifting(forward,turn,brake);
 if(d.active){
  d.charge=Math.min(.30,d.charge+dt*.04);
  d.grace=4;
 }else{
  const decayTime=Math.max(0,dt-d.grace);
  d.grace=Math.max(0,d.grace-dt);
  d.charge=Math.max(0,d.charge-decayTime*.025);
 }
}
const crashSlip=new V();
let crashJolt=0,crashSoundAt=-Infinity;
const bumper={contacts:new WeakMap(),turn:0,roll:0,pitch:0,at:0,scrape:-Infinity,grind:0,pan:0};
function parkCars(){
 function park(s,side,t,model){
  if(t<s.start+7||t>s.end-7)return false;
  const axis=s.axis+side*(s.width*.5-1.22),x=s.horizontal?t:axis,z=s.horizontal?axis:t;
  if(!freeSpace(x,z,1.3)||streets.some(a=>a!==s&&contains(a,x,z,5)))return false;
  if(cars.some(c=>Math.hypot(c.x-x,c.z-z)<7.4)||zebras.some(p=>Math.hypot(x-p.x,z-p.z)<6))return false;
  const heading=s.horizontal?(side===1?-Q:Q):(side===1?0:PI);
  return placeCar(x,z,heading,model);
 }
 function placeCar(x,z,heading,model){
  // Every parked car uses the player's car model (model 1). Only the paint varies.
  model=1;
  const id=cars.length;
  zone(x,z,5,1);origin();
  const r=rng('parking',x,z),index=town.boxes.length;
  const col=car(r,x,z,heading+PI,model);
  const v={id,x,z,a:heading,col,w:model===2?1.93:1.73,l:model===2?4.6:model?3.9:4.32,model,
   bounds:town.boxes[index],group,moved:false,door:{type:'car',id,x,z,y:0}};
  group.vehicle=v;town.doors.push(v.door);cars.push(v);return true;
 }
 // Roadside parking is thinned: about 45% of the kerb spaces are kept.
 const thin=rng('parking thinned');
 const arrival=streets.find(a=>!a.horizontal&&a.axis===-104);
 for(const [side,t,model] of [[-1,-37,0],[1,-48,1],[-1,-64,2],[1,-86,0],[-1,-114,1],[1,-133,2],[-1,-155,0],[1,-180,0]])if(thin()<.45)park(arrival,side,t,model);
 for(const s of streets){
  if(s===arrival||s.width>=12||s.connector)continue;
  const r=rng('parking bays',s.axis,s.start,s.end);
  for(let t=s.start+14+r()*18;t<s.end-8;t+=63+r()*36){
   if(thin()>=.45)continue;
   const side=r()>.5?1:-1,model=Math.floor(r()*3);
   for(const shift of [0,8,-8,14])if(park(s,side,t+shift,model))break;
  }
 }
 // Append new bays so saved street vehicles keep their indices.
 for(const [x,z,model] of [[-130.5,-240.7,0],[-124.5,-240.7,2],[-100.5,-240.7,1],[-88.5,-240.7,0],[-118.5,-225.3,1],[-94.5,-225.3,0]])
  placeCar(x,z,z< -233?0:PI,model);
 // The player's own car: the nearest free kerb on a narrow street to their building.
 // Appended last, so every other car keeps its saved index.
 const home=town.doors.find(d=>d.id===OWN_DOOR);
 if(home){
  const reach=s=>{
   const u=Math.min(s.end,Math.max(s.start,s.horizontal?home.x:home.z));
   return s.horizontal?Math.hypot(home.x-u,home.z-s.axis):Math.hypot(home.x-s.axis,home.z-u);
  };
  let placed=false;
  for(const s of streets.filter(a=>a.width<12).sort((a,b)=>reach(a)-reach(b))){
   const along=s.horizontal?home.x:home.z;
   for(let k=0;k<60&&!placed;k++)
    for(const t of k?[along+k*1.5,along-k*1.5]:[along])
     for(const side of [1,-1])if(!placed)placed=park(s,side,t,1);
   if(placed)break;
  }
  if(placed)ownCar=cars.at(-1);
 }
}
const carMatrix=new T.Matrix4(),oldInverse=new T.Matrix4(),piecePose=new T.Matrix4();
// NPC traffic is drawn separately from the player's persistent vehicles.
function createNpcCar(npcId,x,z,a,col){
 const saved={build,group,detail,ox,oz,angle};
 const model=build=world(town.scene);
 zone(x,z,5,1);origin();
 car(rng('taken car',npcId),x,z,a+PI,1,col);
 const id=cars.length,v={id,npcId,col,x,z,a,w:1.73,l:3.9,model:1,moved:true,
  bounds:model.boxes[0],group,door:{type:'car',id,x,z,y:0}};
 group.vehicle=v;
 seal(model);
 town.groups.push(...model.groups);town.list.push(...model.list);town.boxes.push(v.bounds);
 town.doors.push(v.door);cars.push(v);
 ({build,group,detail}=saved);origin(saved.ox,saved.oz,saved.angle);
 relocate(v,x,z,a);
 if(!inside)interactables.push(v.door);
 return v;
}
function takeNpcCar(npc){
 if(selectedMode!=='free'||inside||npc.moving||!passingCars.includes(npc))return;
 const state=carState(npc);
 const v=createNpcCar(npc.id,npc.x,npc.z,npc.a+PI,npc.col);
 v.tune=state;v.factoryCol=npc.factoryCol;v.tuneCycle=inventory.cycle;npc.tune=null;
 setDents(v,npc.dents||0,npc.dentLevels);
 passingCars.splice(passingCars.indexOf(npc),1);
 startCar(v);
}
function npcCarReplaced(npc){
 return selectedMode==='free'&&cars.some(v=>v.npcId===npc.id&&
  Math.hypot((v===driving?player.x:v.x)-npc.x,(v===driving?player.z:v.z)-npc.z)<4.5);
}
function relocate(v,x,z,a){
 if(v===army)return positionTruck(x,z,a);
 v.revision=(v.revision||0)+1;
 const h=groundLevel(x,z);
 carMatrix.makeRotationY(a-v.a);carMatrix.setPosition(x,h-.023,z);
 oldInverse.makeTranslation(-v.x,-((v.y??.023)-.023),-v.z);carMatrix.multiply(oldInverse);
 for(const p of v.group.parts.values()){
  for(let i=0;i<p.matrices.length;i+=16){
   piecePose.fromArray(p.matrices,i).premultiply(carMatrix).toArray(p.matrices,i);
  }
  p.batch.dirty=true;
  if(p.reflection)p.reflection.dirty=true;
 }
 v.x=x;v.y=h;v.z=z;v.a=a;v.moved=true;
 v.group.sphere.center.set(x,h+1,z);v.door.x=x;v.door.z=z;v.door.y=h;
 const w=(Math.abs(Math.cos(a))*v.w+Math.abs(Math.sin(a))*v.l)*.5;
 const d=(Math.abs(Math.cos(a))*v.l+Math.abs(Math.sin(a))*v.w)*.5;
 Object.assign(v.bounds,{l:x-w,r:x+w,b:z-d,f:z+d,y:h-.02,top:h+1.91});
}
// Separating axes for the oriented body and any nearby world-space collision box.
function carContact(hit,v,x,z,a,X,Z,hw,hl,A,other=null){
 if(!hit)return;
 const c=Math.cos(a),s=Math.sin(a),C=Math.cos(A),S=Math.sin(A);
 let best=Infinity;
 for(const [nx,nz] of [[c,-s],[s,c],[C,-S],[S,C]]){
  const delta=(x-X)*nx+(z-Z)*nz;
  const extent=(v.w*.5+.047)*Math.abs(nx*c-nz*s)+(v.l*.5+.083)*Math.abs(nx*s+nz*c)+
   hw*Math.abs(nx*C-nz*S)+hl*Math.abs(nx*S+nz*C);
  const depth=extent-Math.abs(delta);
  if(depth<best){best=depth;hit.x=nx*Math.sign(delta||1);hit.z=nz*Math.sign(delta||1)}
 }
 hit.other=other;
 // Estimate where the obstacle overlaps the bumper, in car-local space.
 const span=hw*Math.abs(c*C+s*S)+hl*Math.abs(c*S-s*C);
 const offset=(x-X)*c-(z-Z)*s;
 hit.offset=(Math.max(-v.w/2,offset-span)+Math.min(v.w/2,offset+span))*.5;
 // Midpoint of the overlap along the contact tangent. A corner strike
 // should rotate the target, a centred bumper hit should push straight.
 const tx=-hit.z,tz=hit.x;
 const reach=v.w*.5*Math.abs(tx*c-tz*s)+v.l*.5*Math.abs(tx*s+tz*c);
 const width=hw*Math.abs(tx*C-tz*S)+hl*Math.abs(tx*S+tz*C);
 const gap=(X-x)*tx+(Z-z)*tz;
 hit.arm=(Math.max(-reach,gap-width)+Math.min(reach,gap+width))*.5;
 hit.lever=hit.arm-gap;
 hit.depth=best;
}
function carPoseBlocked(v,x,z,a,from,X,Z,hw,hl,A,other,hit){
 const contact={};carContact(contact,v,x,z,a,X,Z,hw,hl,A,other);
 if(contact.depth<=0)return false;
 // A rotating or displaced car can start a frame slightly interpenetrating
 // another body. Allow it to separate or slide out of that existing contact.
 if(from){
  const before={};carContact(before,v,from.x,from.z,from.a,X,Z,hw,hl,A);
  const away=(x-from.x)*before.x+(z-from.z)*before.z;
  if(before.depth>0&&(contact.depth<before.depth-.00001||contact.depth<=before.depth+.00001&&away>=-.00001))return false;
 }
 if(hit)Object.assign(hit,contact);
 return true;
}
// Landmark footprints share the same contact normals as walls and tree trunks.
const carLandmarks=[
 [35.5,294,23.5,9],[30,271.5,18,13.5],[-213,-250,12,8],[-73,-266,60,16],
 [121,-263,22.5,8.5],[35,-91,11.5,5.5],[35,119,15,17],[-29,75,7,10.5],[-38,153,19,7]
];
function carFits(v,x,z,a,hit=null,from=null,traffic=passingCars){
 const c=Math.cos(a),s=Math.sin(a),C=Math.abs(c),S=Math.abs(s);
 const w=v.w*.5+.047,d=v.l*.5+.083,W=w*C+d*S,D=w*S+d*C;
 const blocked=(X,Z,hw,hl,A,other=null)=>carPoseBlocked(v,x,z,a,from,X,Z,hw,hl,A,other,hit);
 // The driven car's stored parking box is stale while it is being driven.
 // Test its live pose when resolving a pushed vehicle instead.
 if(driving&&v!==driving&&Math.abs(x-player.x)<v.l+driving.l&&Math.abs(z-player.z)<v.l+driving.l&&
  blocked(player.x,player.z,driving.w/2,driving.l/2,yaw,driving))return false;
 for(const o of traffic){
  if(o===v||o.replaced||transit.fleet.includes(o))continue;
  const u=x-o.x,t=z-o.z;
  const hw=o.halfWidth||((o.w||1.73)*.5),hl=o.halfLength||((o.l||3.9)*.5);
  if(Math.abs(u)>9||Math.abs(t)>9)continue;
  const ca=Math.abs(c*o.c+s*o.s),sa=Math.abs(s*o.c-c*o.s);
  if(Math.abs(u*c-t*s)<w+hw*ca+hl*sa&&Math.abs(u*s+t*c)<d+hl*ca+hw*sa&&
     Math.abs(u*o.c-t*o.s)<hw+w*ca+d*sa&&Math.abs(u*o.s+t*o.c)<hl+d*ca+w*sa){
   if(blocked(o.x,o.z,hw,hl,o.a,o))return false;
  }
 }
 const edge=Math.max(Math.abs(x)+W-443,Math.abs(z)+D-342);
 if(edge>=0){
  if(!from)return false;
  const fc=Math.abs(Math.cos(from.a)),fs=Math.abs(Math.sin(from.a));
  const priorEdge=Math.max(Math.abs(from.x)+w*fc+d*fs-443,Math.abs(from.z)+w*fs+d*fc-342);
  if(priorEdge<0||edge>=priorEdge)return false;
 }
 for(const [X,Z,hw,hl] of carLandmarks){
  if(Math.abs(x-X)<hw+W&&Math.abs(z-Z)<hl+D&&blocked(X,Z,hw,hl,0))return false;
 }
 for(let j=0;j<town.boxes.length;j++){
  const o=town.boxes[j];
  if(o===v.bounds||v!==driving&&o===driving?.bounds||x+W<=o.l||x-W>=o.r||z+D<=o.b||z-D>=o.f)continue;
  const dx=x-(o.l+o.r)/2,dz=z-(o.f+o.b)/2,hx=(o.r-o.l)/2,hz=(o.f-o.b)/2;
  if(Math.abs(c*dx-s*dz)<w+C*hx+S*hz&&Math.abs(s*dx+c*dz)<d+S*hx+C*hz){
   const other=cars.find(c=>c!==v&&c.bounds===o);
   if(other?.w&&other.l){
    // The parking box is only a broad phase once a hit has rotated the car.
    if(blocked(other.x,other.z,other.w/2,other.l/2,other.a,other))return false;
   }else if(blocked((o.l+o.r)/2,(o.b+o.f)/2,hx,hz,0,other))return false;
  }
 }
 return true;
}
function crashImpact(v,vx,vz,hit){
 const length=Math.hypot(vx,vz)||1,other=hit.other;
 const nx=hit.x??-vx/length,nz=hit.z??-vz/length;
 const travel=other?.moving?other.v*other.flow*(other.reverse?-1:1):0;
 const dx=vx-(other?.crashV?.x||0)-(travel?other.s*travel:0);
 const dz=vz-(other?.crashV?.z||0)-(travel?other.c*travel:0);
 const closing=Math.max(0,-(dx*nx+dz*nz)),slide=Math.abs(dx*nz-dz*nx);
 const impact=Math.max(closing,slide*.24);
 // A contact stays latched while pushing, even across tiny solver gaps.
 // Adjacent wall segments share a latch. A different car has its own.
 const key=other||v,last=bumper.contacts.get(key);
 const fresh=!last||time-last.at>.36||last.nx*nx+last.nz*nz<.35;
 const contact=fresh?{nx,nz,peak:0}:last;
 contact.at=time;bumper.contacts.set(key,contact);
 const pan=Math.max(-.8,Math.min(.8,-(hit.offset||0)));
 if(slide>3&&slide>closing*1.6){
  bumper.scrape=time;bumper.grind=Math.min(1,slide/19);bumper.pan=pan;
 }
 const strike=impact>1.05&&(fresh||contact.peak<1.05||impact>contact.peak+5);
 if(strike){
  contact.peak=impact;
  if(impact>3){driftDrive.charge*=.5;driftDrive.grace=0}
  const power=Math.min(1,impact/16),scraping=slide>closing*2;
  const before=v.dents||0,was=other?.dents||0;
  dentCar(v,yaw,nx,nz,impact,hit.offset);
  if(other)dentCar(other,other.npcCar?other.a+PI:other.a,-nx,-nz,impact,hit.lever);
  crashJolt=Math.max(crashJolt,.083*power);
  bumper.at=time;
  bumper.pitch=nx*Math.sin(yaw)+nz*Math.cos(yaw);
  bumper.roll=nx*Math.cos(yaw)-nz*Math.sin(yaw)+pan*.45;
  if(time-crashSoundAt>.095){
   crashSoundAt=time;
   padRumble(75+160*power,.08+.48*power,.11+.35*power);
   if(fxEnabled()){
    const sound=scraping?'scrape':closing<4?'bump':other?'crumple':'crash';
    fxPlay(sound,.24+.72*power,null,1.12-.24*power,pan);
    const lamps=((v.dents||0)&~before)|((other?.dents||0)&~was);
    if(closing>9&&(lamps&60))fxPlay('break',.23,null,.91,pan);
   }else pulse('triangle',110,41,480,.09+.21*power,.2);
   if(impact>3.5)crashDebris(v,nx,nz,hit.arm||0,power,slide>5);
  }
  if(other)bumper.turn=Math.max(-.66,Math.min(.66,(hit.arm||0)*closing*.047));
 }
 if(other&&closing>0){
  const motion=other.crashV??=new V();
  const impulse=Math.min(28,closing*(other===army?.25:v===army?1.02:.82));
  motion.x-=nx*impulse;motion.z-=nz*impulse;
  other.crashSpin=Math.max(-2.8,Math.min(2.8,(other.crashSpin||0)-(hit.lever||0)*impulse*.123));
  if(other.npcCar&&strike){
   // Preserve the driver's existing momentum as route-following brakes.
   motion.x+=other.s*travel;motion.z+=other.c*travel;
   other.flow=0;other.crashHold=.46+Math.min(.85,closing*.052);
  }
 }
 // Lose only the inward component. A yielding vehicle carries the hit away.
 const rebound=other?closing*(other===army?.8:v===army?.19:.36):closing+(closing>4?Math.min(1.9,closing*.085):0);
 vx+=nx*rebound;vz+=nz*rebound;
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
 speed=vx*fx+vz*fz;crashSlip.set(vx-fx*speed,0,vz-fz*speed);
 if(Math.abs(speed)<.12)speed=0;
}
// One fixed pool for short metal flecks and broken trim. No collision boxes
// or persistent scene objects are created by repeated impacts.
let crashBits=null;
function prepareCrashBits(){
 crashBits={cursor:0,random:rng('bumper fragments'),matrix:new T.Matrix4(),scale:new V(),
  sparks:snowBatch(cube,bulb,32),trim:snowBatch(chipShape,plain,32),
  pieces:Array.from({length:32},()=>({life:0,p:new V(),v:new V(),colour:new T.Color()}))};
}
function crashDebris(v,nx,nz,arm,power,scraping){
 if(!crashBits)return;
 const pool=crashBits,r=pool.random,c=Math.cos(yaw),s=Math.sin(yaw);
 const reach=(v.w*Math.abs(nx*c-nz*s)+v.l*Math.abs(nx*s+nz*c))*.5;
 for(let i=0;i<4+power*10;i++){
  const e=pool.pieces[pool.cursor++%pool.pieces.length],u=arm+(r()-.5)*.51;
  e.hot=scraping?i%3!==0:i%4===0;
  e.life=e.hot?.11+r()*.19:.48+r()*.48;
  e.p.set(player.x-nx*reach-nz*u,player.y+.42+r()*.26,player.z-nz*reach+nx*u);
  const kick=1+r()*power*4,side=(r()-.5)*power*9;
  e.v.set(nx*kick-nz*side,1+r()*power*3,nz*kick+nx*side);
  e.colour.setHex(e.hot?0xffab49:i%2?0x343338:0xadbbc3);
 }
}
function updateCrashDebris(dt){
 if(!crashBits)return;
 const {sparks,trim,pieces,matrix,scale}=crashBits;
 if(!sparks.count&&!trim.count&&!pieces.some(e=>e.life>0))return;
 sparks.count=trim.count=0;
 for(const e of pieces){
  if(e.life<=0||(e.life-=dt)<=0)continue;
  e.v.y-=12*dt;e.p.addScaledVector(e.v,dt);
  const floor=groundLevel(e.p.x,e.p.z)+.04;
  if(e.p.y<floor){e.p.y=floor;e.v.y=Math.abs(e.v.y)*.31;e.v.x*=.68;e.v.z*=.68}
  const m=e.hot?sparks:trim,i=m.count++,size=Math.min(1,e.life*8);
  if(e.hot)scale.set(.014,.014,.114*size);else scale.set(.095,.023,.064).multiplyScalar(size);
  matrix.makeRotationY(e.hot?Math.atan2(e.v.x,e.v.z):e.life*19);
  m.setMatrixAt(i,matrix.scale(scale).setPosition(e.p));m.setColorAt(i,e.colour);
 }
 for(const m of [sparks,trim])if(m.count)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
}
function displacedCarImpact(v,a,hit,closing){
 if(closing<=2)return;
 dentCar(v,a+(v.npcCar?PI:0),hit.x,hit.z,closing,hit.offset);
 const other=hit.other;if(!other)return;
 const velocity=other===driving?crashSlip:other.crashV??=new V();
 velocity.x-=hit.x*closing*.58;velocity.z-=hit.z*closing*.58;
 if(other.npcCar&&other.moving)other.crashHold=Math.max(other.crashHold||0,.3);
 dentCar(other,other===driving?yaw:other.a+(other.npcCar?PI:0),-hit.x,-hit.z,closing);
}
function updateCrashCars(dt){
 updateCrashDebris(dt);
 for(const v of cars){
  const velocity=v.crashV;
  if(!velocity||v===driving)continue;
  let x=v.x,z=v.z,a=v.a;
  const steps=Math.max(1,Math.ceil((velocity.length()+Math.abs(v.crashSpin||0)*2)*dt/.15));
  const step=dt/steps;
  for(let i=0;i<steps;i++){
   const X=x+velocity.x*step,Z=z+velocity.z*step,A=a+(v.crashSpin||0)*step;
   const from={x,z,a};
   if(carFits(v,X,Z,A,null,from)){x=X;z=Z;a=A;continue}
   v.crashSpin=0;
   const hit={};
   if(carFits(v,X,Z,a,hit,from)){x=X;z=Z;continue}
   if(hit.x===undefined){velocity.setScalar(0);break}
   const closing=Math.max(0,-(velocity.x*hit.x+velocity.z*hit.z));
   displacedCarImpact(v,a,hit,closing);
   velocity.x+=hit.x*closing*1.07;velocity.z+=hit.z*closing*1.07;
   const slideX=x+velocity.x*step,slideZ=z+velocity.z*step;
   if(carFits(v,slideX,slideZ,a,null,from)){x=slideX;z=slideZ}
   break;
  }
  // Update the parked mesh once per frame, even on a high-speed impact.
  if(x!==v.x||z!==v.z||a!==v.a)relocate(v,x,z,a);
  velocity.multiplyScalar(Math.exp(-dt*2.15));
  v.crashSpin=(v.crashSpin||0)*Math.exp(-dt*2.7);
  if(velocity.lengthSq()<.025&&Math.abs(v.crashSpin)<.03){v.crashV=null;v.crashSpin=0}
 }
}
// Parked traffic stays where it was pushed. Only a moving car tries to
// rejoin its timetable, and it must take collision-checked steps to do so.
function recoverTrafficCar(v,dt,previous=null,traffic=passingCars){
 const o=v.crashOffset??=new V(),velocity=v.crashV;
 const baseX=v.x,baseZ=v.z,baseA=v.a,oldAngle=v.crashAngle||0;
 v.crashHold=Math.max(0,(v.crashHold||0)-dt);
 const recovering=v.moving&&!v.crashHold;
 const recovery=recovering?Math.max(Math.exp(-dt*1.35),1-dt*4/Math.max(.001,Math.hypot(o.x,o.z))):1;
 const angleRecovery=recovering?Math.exp(-dt*1.35):1;
 v.w=1.73;v.l=3.9;
 let x=previous?.x??baseX+o.x,z=previous?.z??baseZ+o.z,a=previous?.a??baseA+oldAngle;
 const goalX=baseX+o.x*recovery+(velocity?.x||0)*dt,goalZ=baseZ+o.z*recovery+(velocity?.z||0)*dt;
 const goalA=baseA+(oldAngle+(v.crashSpin||0)*dt)*angleRecovery;
 const turn=Math.atan2(Math.sin(goalA-a),Math.cos(goalA-a));
 const dx=goalX-x,dz=goalZ-z;
 if(Math.abs(dx)+Math.abs(dz)+Math.abs(turn)>.00001){
  const steps=Math.max(1,Math.ceil(Math.max(Math.hypot(dx,dz)/.15,Math.abs(turn)/.08)));
  const sx=dx/steps,sz=dz/steps,sa=turn/steps;
  for(let i=0;i<steps;i++){
   const from={x,z,a},X=x+sx,Z=z+sz,A=a+sa;
   if(carFits(v,X,Z,A,null,from,traffic)){x=X;z=Z;a=A;continue}
   const hit={};v.crashSpin=0;
   if(carFits(v,X,Z,a,hit,from,traffic)){x=X;z=Z;continue}
   if(hit.x!==undefined){
    const inward=Math.max(0,-(sx*hit.x+sz*hit.z));
    const slideX=X+hit.x*inward,slideZ=Z+hit.z*inward;
    if(carFits(v,slideX,slideZ,a,null,from,traffic)){x=slideX;z=slideZ}
    if(velocity){
     const closing=Math.max(0,-(velocity.x*hit.x+velocity.z*hit.z));
     displacedCarImpact(v,a,hit,closing);
     velocity.x+=closing*hit.x*1.07;velocity.z+=closing*hit.z*1.07;
    }
   }else if(velocity)velocity.setScalar(0);
   if(v.moving)v.crashHold=Math.max(v.crashHold,.15);
   break;
  }
 }
 if(velocity){velocity.multiplyScalar(Math.exp(-dt*2.35));if(velocity.lengthSq()<.025)v.crashV=null}
 v.crashSpin=(v.crashSpin||0)*Math.exp(-dt*3);
 if(Math.abs(v.crashSpin)<.03)v.crashSpin=0;
 o.set(x-baseX,0,z-baseZ);v.crashAngle=Math.atan2(Math.sin(a-baseA),Math.cos(a-baseA));
 v.x=x;v.z=z;v.a=a;
 if(!v.crashHold&&!v.crashV&&o.lengthSq()<.0004&&Math.abs(v.crashAngle||0)<.005){
  v.crashOffset=null;v.crashAngle=v.crashSpin=0;
 }
}
function busCarOverlap(v,b){
 const c=Math.cos(yaw),s=Math.sin(yaw),dx=player.x-b.x,dz=player.z-b.z;
 const ca=Math.abs(c*b.c+s*b.s),sa=Math.abs(s*b.c-c*b.s),w=v.w/2,l=v.l/2;
 return Math.abs(dx*c-dz*s)<w+b.halfWidth*ca+b.halfLength*sa&&Math.abs(dx*s+dz*c)<l+b.halfLength*ca+b.halfWidth*sa&&
  Math.abs(dx*b.c-dz*b.s)<b.halfWidth+w*ca+l*sa&&Math.abs(dx*b.s+dz*b.c)<b.halfLength+l*ca+w*sa;
}
function startCar(v,resume=false){
 if(selectedMode==='free'){recentCar=v;carState(v)}
 driving=v;speed=steer=glance=0;drivingTip=6;target=null;resetKeys();
 driftDrive.charge=driftDrive.grace=0;driftDrive.active=false;
 crashSlip.setScalar(0);crashJolt=0;v.crashV=null;v.crashSpin=0;
 bumper.contacts=new WeakMap();bumper.turn=0;bumper.scrape=crashSoundAt=-Infinity;
 $('hint').textContent='';$('hint').className='motor';
 if(!resume){spawn(v.x,groundLevel(v.x,v.z),v.z,v.a);pitch=-.081}
 drivingCamera(chase.enabled);chase.travel=0;
 if(!resume){
  if(!fxPlay('starter')){pulse('noise',0,0,320,.31,.29);pulse('triangle',47,118,270,.14,.53)}
  padRumble(140,.07,.15);
 }
 if(!cockpit)makeCockpit();
 resetDriverControls(cockpit);
 cockpit.paint.color.setHex(v.col);
 if(!resume&&selectedMode==='story')storyDrive(v);
 saveWalk();
}
function exitCar(){
 if(Math.abs(speed)>.48||crashSlip.length()>.48){$('hint').textContent=tr('Остановитесь, чтобы выйти');drivingTip=1.6;return}
 const v=driving,a=yaw,X=player.x,Z=player.z,c=Math.cos(a),s=Math.sin(a);
 let clear=false,x,z;
 // Allow room for the conservative walking AABB even when parked diagonally.
 for(let radius=1.55;radius<5.6&&!clear;radius+=.35){
  for(const angle of [PI,0,PI-.51,.51,PI+.51,-.51,Q,-Q]){
   const u=radius*Math.cos(angle),t=radius*Math.sin(angle);
   x=X+u*c+t*s;z=Z-u*s+t*c;
   if(Math.abs(x-X)<(Math.abs(c)*v.w+Math.abs(s)*v.l)/2+.34&&
      Math.abs(z-Z)<(Math.abs(s)*v.w+Math.abs(c)*v.l)/2+.34)continue;
   if(Math.abs(x)>443||Math.abs(z)>342||town.boxes.some(o=>o!==v.bounds&&contains(o,x,z,.365)))continue;
   clear=true;break;
  }
 }
 if(!clear){$('hint').textContent=tr('Переставьте машину на свободное место');drivingTip=2;return}
 relocate(v,X,Z,a);driving=null;speed=0;resetKeys();target=null;cockpit.root.visible=false;$('hint').className='';
 driftDrive.charge=driftDrive.grace=0;driftDrive.active=false;
 stopPadRumble();
 if(selectedMode==='free'&&garageParked()){
  setDents(v,0);
  workNotice(bi('Машина в боксе','Car parked in service bay'));
 }
 spawn(x,0,z,Math.atan2(x-X,z-Z));pitch=-.111;$('hint').textContent='';
 if(!fxPlay('carDoor')){pulse('noise',0,0,310,.27,.15);pulse('sine',91,48,140,.19,.19)}
 saveWalk();
}
function carThrottle(){
 return (keys.KeyW?(padOwned.KeyW?padIn.gas:1):0)-(keys.KeyS?(padOwned.KeyS?padIn.reverse:1):0);
}
function drive(dt){
 const v=driving,asphalt=onLot(player.x,player.z)||roadAt(player.x,player.z),brake=keys.Space;
 const oldX=player.x,oldZ=player.z;
 const targetSteer=Math.max(-1,Math.min(1,(keys.KeyA?1:0)-(keys.KeyD?1:0)-padIn.lx));
 const throttle=carThrottle();
 const tune=tuning(),power=tune?updateMotor(dt,throttle,brake,tune):1;
 const braking=tune?1+.18*tune.brakes:1;
 const grip=tune?tune.handling+(asphalt?0:.5*tune.terrain):0;
 steer=mix(steer,targetSteer,1-Math.exp(-dt*(6.2+grip*.61)));
 updateDriftDrive(dt,speed,steer,brake);
 let maxSpeed=v===army?(asphalt?16:7):asphalt?19:5.2;
 if(tune)maxSpeed=(maxSpeed+(asphalt?2.4*tune.speed:1.5*tune.terrain))*power;
 // Sliding unlocks up to 25 m/s (90 km/h), even on slow surfaces.
 maxSpeed+=Math.max(0,25-maxSpeed)*(driftDrive.charge/.30);
 if(brake||!throttle){
  const decel=brake?11.2*braking:asphalt?1.76:4.4;
  const remaining=Math.max(0,Math.abs(speed)-decel*dt);
  speed=remaining?Math.sign(speed)*remaining:0;
 }else{
  const changing=throttle*speed<0;
  const torque=(tune?4.65*(1+.13*tune.engine)*power:4.65)+(driftDrive.active?2.4:0);
  speed+=dt*throttle*(changing?8.6*braking:throttle>0?torque:3.26);
  if(changing&&throttle*speed>0)speed=0;
 }
 if(speed>maxSpeed)speed=Math.max(maxSpeed,speed-dt*(tune?21:10));
 speed=Math.max(-6.3,speed);
 crashSlip.multiplyScalar(Math.exp(-dt*3.8));crashJolt*=Math.exp(-dt*7);
 bumper.turn*=Math.exp(-dt*4.2);
 const distance=speed*dt,n=Math.max(1,Math.ceil((Math.abs(distance)+crashSlip.length()*dt)/.18)),step=distance/n;
 const curvature=Math.tan(steer*.555/(1+.0073*speed*speed/(1+.18*grip)))/(v.l*(v===army?.43:.579));
 for(let i=0;i<n;i++){
  const next=yaw+curvature*step+bumper.turn*dt/n;
  const vx=-Math.sin(next)*speed+crashSlip.x,vz=-Math.cos(next)*speed+crashSlip.z;
  const x=player.x+vx*dt/n,z=player.z+vz*dt/n,hit={};
  if(!carFits(v,x,z,next,hit,{x:player.x,z:player.z,a:yaw})){
   crashImpact(v,vx,vz,hit);
   // Spend the remaining frame sliding along the obstacle, checking corners.
   if(hit.x!==undefined){
    const along=vz*hit.x-vx*hit.z;
    for(let j=i;j<n&&Math.abs(along)>.05;j++){
     const X=player.x-hit.z*along*dt/n,Z=player.z+hit.x*along*dt/n;
     if(!carFits(v,X,Z,yaw,null,{x:player.x,z:player.z,a:yaw}))break;
     player.x=X;player.z=Z;
     movingBodyHit(X,Z,yaw,v.w*.5,v.l*.5,speed,true);
    }
   }
   break;
  }
  player.x=x;player.z=z;yaw=next;
  movingBodyHit(x,z,next,v.w*.5,v.l*.5,speed,true);
 }
 player.y=mix(player.y,groundLevel(player.x,player.z),1-Math.exp(-dt*11));
 chase.travel-=(player.x-oldX)*Math.sin(yaw)+(player.z-oldZ)*Math.cos(yaw);
 carSnowTracks(v,oldX,oldZ);
 // A soft motor buzz on roads, with more texture on snow and while sliding.
 const pace=Math.min(1,Math.hypot(player.x-oldX,player.z-oldZ)/Math.max(dt,.001)/19);
 if(pace>.025){
  const load=Math.abs(throttle),rough=asphalt?0:.06;
  padRumble(125,.025+pace*.035+(driftDrive.active?.045:0)+rough*.5,
   .035+pace*.045+load*.025+(driftDrive.active?.035:0)+rough, true);
 }
 if(selectedMode==='free'){
  updateGarageParking(dt);
  updatePump(dt);
 }
 if(!keys.KeyR)glance*=Math.exp(-dt*1.17);
 if(drivingTip>0&&(drivingTip-=dt)<=0)$('hint').textContent='';
}
// The speedometer needle, steering wheel and wiper linkage are live meshes.
let cockpit=null;
function makeCockpit(preparedRear=null){
 for(const step of cockpitSteps(preparedRear)){}
}
async function prepareCockpit(preparedRear){
 for(const step of cockpitSteps(preparedRear))await loading('Салон автомобиля',.895);
}
function* cockpitSteps(preparedRear){
 const root=new T.Group();scene.add(root);
 const dark=new T.MeshStandardMaterial({color:0x282929,roughness:.72});
 const trim=new T.MeshStandardMaterial({color:0x777874,metalness:.45,roughness:.47});
 const vinyl=new T.MeshStandardMaterial({color:0x574b3f,roughness:.73,map:textile.uniforms.tex.value});
 const paintwork=new T.MeshStandardMaterial({color:0x842f2a,metalness:.35,roughness:.41});
 function part(parent,geo,mat,x,y,z,w,h,d){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 const piece=(mat,x,y,z,w,h,d,shape=bevel)=>part(root,shape,mat,x,y,z,w,h,d);
 // A closed cabin shell, carpet, stitched cloth inserts and moulded rubber.
 const fabric=paint(512,512,(g,w,h)=>{
  rect(g,'#857a69',0,0,w,h);
  for(let i=0;i<w;i+=4){
   rect(g,'#33292244',i,0,1,h);rect(g,'#fff5ce37',0,i,w,1);
   if(i%64===0){
    rect(g,'#2c221f77',i,0,5,h);rect(g,'#d1ba98',i+6,0,2,h);
    for(let j=0;j<h;j+=11)rect(g,'#ddcbb1',i+10,j,1.8,6);
   }
  }
  grain(g,rng('car upholstery'),27);
 },false);
 yield;
 const rubber=paint(512,512,(g,w,h)=>{
  rect(g,'#282829',0,0,w,h);
  for(let i=14;i<500;i+=22){
   rect(g,'#141517',i,8,11,h-16);rect(g,'#575451',i+10,8,4,h-16);
  }
  for(const x of [6,503])rect(g,'#676059',x,3,3,h-6);
  grain(g,rng('ribbed rubber'),27);
 },false);
 yield;
 fabric.colorSpace=rubber.colorSpace=T.SRGBColorSpace;
 const cloth=new T.MeshStandardMaterial({map:fabric,roughness:.94});
 const mat=new T.MeshStandardMaterial({map:rubber,bumpMap:rubber,bumpScale:.0018,roughness:.88});
 const carpet=new T.MeshStandardMaterial({color:0x413d39,map:vinyl.map,roughness:.97});
 const latch=new T.MeshStandardMaterial({color:0xbc3826});
 piece(carpet,0,-.974,.24,1.87,.128,2.77,cube);
 piece(carpet,0,-.699,-.918,1.84,.6,.167,cube);
 piece(carpet,0,-.589,1.505,1.84,.8,.168,cube);
 piece(dark,0,-.211,1.48,1.84,.086,.37);
 piece(carpet,.049,-.838,.181,.268,.258,2.14);
 for(const side of [-1,1]){
  const X=side<0?-.34:.435;
  piece(carpet,side*.877,-.798,.235,.109,.44,2.69,cube);
  piece(dark,side*.795,-.416,.079,.114,.065,.431);
  piece(trim,side*.763,-.363,.171,.035,.092,.032);
  piece(trim,side*.763,-.363,-.033,.035,.092,.032);
  piece(vinyl,side*.763,-.321,.069,.047,.034,.237);
  piece(mat,X,-.897,-.391,.602,.026,.813,cube);
  piece(dark,X,-.764,.291,.536,.296,.47);
  piece(vinyl,X,-.607,.275,.648,.183,.613,seat);
  piece(cloth,X,-.535,.252,.459,.098,.563,seat);
  piece(vinyl,X,-.269,.614,.641,.687,.174,seat).rotation.x=.142;
  piece(cloth,X,-.272,.54,.457,.586,.098,seat).rotation.x=.142;
  for(const sign of [-1,1]){
   piece(vinyl,X+sign*.262,-.536,.255,.124,.152,.576,seat);
   piece(vinyl,X+sign*.263,-.29,.544,.122,.631,.179,seat).rotation.x=.142;
   piece(trim,X+sign*.091,.104,.675,.014,.159,.014,pole);
  }
  piece(vinyl,X,.156,.674,.357,.203,.158,seat);
  piece(dark,X-side*.344,-.571,.336,.058,.164,.087);
  piece(latch,X-side*.344,-.484,.336,.042,.019,.062);
  yield;
 }
 piece(vinyl,0,-.573,1.134,1.693,.277,.553,seat);
 piece(dark,.041,-.689,-.015,.207,.158,.878);
 piece(trim,.042,-.605,-.168,.155,.018,.193);
 for(let i=0;i<4;i++)piece(dark,.042,-.589+i*.021,-.168,.144-.025*i,.033,.171-.031*i);
 const gearLever=new T.Group();root.add(gearLever);gearLever.position.set(.042,-.565,-.168);
 part(gearLever,pole,trim,0,.088,.017,.022,.18,.022).rotation.x=.22;
 part(gearLever,round,vinyl,0,.171,.037,.084,.093,.083);
 part(gearLever,pole,trim,0,.212,.037,.046,.006,.046);
 piece(dark,.039,-.557,.161,.043,.049,.309).rotation.x=-.31;
 piece(trim,.039,-.51,.012,.024,.021,.029);
 piece(dark,-.34,-.404,-.404,.086,.275,.086,pole).rotation.x=1.28;
 // Clutch, brake and accelerator each pivot under the dashboard.
 const pedals=[];
 for(const [x,w,h] of [[-.556,.115,.091],[-.356,.126,.094],[-.178,.076,.152]]){
  const hinge=new T.Group();root.add(hinge);pedals.push(hinge);
  hinge.position.set(x,-.495,-.545);
  part(hinge,cube,trim,0,-.127,.043,.024,.282,.024).rotation.x=-.32;
  part(hinge,bevel,trim,0,-.261,.09,w+.009,h+.009,.024).rotation.x=-.49;
  part(hinge,cube,mat,0,-.253,.104,w,h,.014).rotation.x=-.49;
 }
 const footLight=new T.PointLight(0xffe6c6,.31,1.24,2);
 footLight.position.set(-.315,-.608,-.074);root.add(footLight);
 const trousers=new T.MeshStandardMaterial({color:0x354046,roughness:.94,map:gloveKit.weave});
 const leather=new T.MeshStandardMaterial({color:0x382d27,roughness:.65});
 const sole=new T.MeshStandardMaterial({color:0x191818,roughness:.88});
 const legs=[-.465,-.225].map(x=>{
  const leg=new T.Group();root.add(leg);
  const thigh=part(leg,round,trousers,0,0,0,.185,1,.181);
  const shin=part(leg,round,trousers,0,0,0,.153,1,.156);
  const foot=new T.Group();leg.add(foot);
  part(foot,bevel,sole,0,-.031,-.066,.143,.043,.278);
  part(foot,round,leather,0,.002,-.071,.136,.112,.268);
  part(foot,round,leather,0,.053,.025,.134,.176,.162);
  return {thigh,shin,foot,hip:new V(x,-.455,.225),knee:new V(),ankle:new V(),axis:new V(0,1,0),direction:new V()};
 });
 yield;
 const panel=yield* fitDashboard(root,part,piece,dark,trim,vinyl,paintwork);
 const {wheel}=panel;
 piece(vinyl,0,.365,.458,1.886,.112,2.15);
 piece(dark,0,.301,-.528,1.81,.069,.156);
 piece(dark,0,-.226,-.989,1.77,.046,.09);
 for(const s of [-1,1]){
  const X=s*.876;
  piece(dark,X,.034,-.731,.093,.751,.106).rotation.x=.668;
  piece(vinyl,X,-.443,0,.084,.5,2.973);
  piece(dark,X,-.195,0,.11,.064,2.842);
  piece(dark,X,.027,.529,.099,.622,.152);
  piece(dark,X,.019,1.244,.166,.621,.177);
  piece(paintwork,X*1.092,-.069,-.686,.221,.144,.082);
  piece(trim,X*1.092,-.069,-.64,.197,.119,.021);
  piece(dark,s*.444,-.161,1.362,.416,.192,.141,seat);
  piece(dark,s*.444,-.351,1.391,.823,.351,.231,seat);
 }
 piece(dark,0,.237,-.623,.038,.171,.035);
 piece(dark,0,.193,-.575,.334,.114,.046);
 // One horizontally reversed rear camera feeds the centre and side mirrors.
 // The sky dome is 480 m away. Mirrors need depth testing just like the main view.
 const rearCam=new T.PerspectiveCamera(29,3.8,.18,camera.far);
 const rearTarget=buffer(380,100);rearTarget.depthBuffer=true;
 const mirrorMat=new T.MeshBasicMaterial({map:rearTarget.texture,toneMapped:false});
 function mirror(x,y,z,w,h,from,to,tilt){
  const g=quad.clone(),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,mix(from,to,uv.getX(i)));
  piece(mirrorMat,x,y,z,w,h,1,g).rotation.y=tilt;
 }
 mirror(0,.193,-.544,.306,.088,.883,.117,0);
 for(const s of [-1,1])mirror(s*.944,-.069,-.621,.177,.106,s<0?1:.375,s<0?.625:0,-s*.038);
 const blades=[];
 for(const x of [-.25,.515]){
  const pivot=new T.Group();root.add(pivot);blades.push(pivot);
  pivot.position.set(x,-.216,-.986);pivot.rotation.x=.675;
  part(pivot,cube,dark,-.156,0,0,.324,.012,.013);
  part(pivot,bevel,dark,-.363,.017,0,.357,.015,.022);
 }
 const light=new T.HemisphereLight(0xffeddb,0x939ab4,1.51);
 root.add(light);
 yield;
 const grips=[wheelGrip(wheel,-1)];
 yield;
 grips.push(gearGrip(gearLever));
 // Only fixed, opaque siblings share a draw. Hinges, gauges, glass and the
 // deformable hood retain their own objects and local transforms.
 const fixed=new Map();
 for(const m of root.children){
  if(!m.isMesh||m.material.transparent||m===panel.beam||m===panel.reserve||m===panel.hood)continue;
  const key=m.geometry.id+'/'+m.material.id;
  if(!fixed.has(key))fixed.set(key,[]);
  fixed.get(key).push(m);
 }
 for(const parts of fixed.values()){
  if(parts.length<3)continue;
  const mesh=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length);
  for(const [i,m] of parts.entries()){
   m.updateMatrix();mesh.setMatrixAt(i,m.matrix);root.remove(m);
  }
  root.add(mesh);
 }
 cockpit={root,...panel,grips,blades,light,pedals,gearLever,legs,driver:{},paint:paintwork,rearCam,rearTarget,rearScene:preparedRear||makeRearScene()};
 resetDriverControls(cockpit);
}
// The gearbox is a visual automatic shift sequence. Road speed and actual
// throttle select the gear, with hysteresis so the lever never chatters.
const gearSpeeds=[4.7,8.7,13,18];
const gearGates=[[-.21,.19],[0,0],[.21,-.19],[.21,.19],[0,-.19],[0,.19],[-.21,-.19]];
function driverGear(velocity,throttle,gear){
 if(velocity<-.25||Math.abs(velocity)<=.25&&throttle<-.05)return -1;
 if(Math.abs(velocity)<=.25&&throttle<=.05)return 0;
 let next=Math.max(1,gear);
 while(next<5&&velocity>gearSpeeds[next-1]+.3)next++;
 while(next>1&&velocity<gearSpeeds[next-2]-.7)next--;
 return next;
}
function poseDriverLeg(leg,x,y,z,angle){
 const {foot,hip,knee,ankle,thigh,shin,axis,direction}=leg;
 foot.position.set(x,y,z);foot.rotation.x=angle;
 knee.set(mix(hip.x,x,.45),-.476,-.07);
 ankle.set(x,y+.045,z+.013);
 thigh.position.copy(hip).lerp(knee,.5);thigh.scale.y=hip.distanceTo(knee)+.11;
 thigh.quaternion.setFromUnitVectors(axis,direction.subVectors(knee,hip).normalize());
 shin.position.copy(knee).lerp(ankle,.5);shin.scale.y=knee.distanceTo(ankle)+.09;
 shin.quaternion.setFromUnitVectors(axis,direction.subVectors(ankle,knee).normalize());
}
function resetDriverControls(c){
 Object.assign(c.driver,{gear:0,target:0,age:.46,clutch:0,brake:0,gas:0,rightBrake:0});
 animateDriverControls(c,0,0,0,false);
}
function animateDriverControls(c,dt,velocity,throttle,braking){
 const d=c.driver;
 if(d.age>=.46){
  d.gear=d.target;
  const next=driverGear(velocity,throttle,d.gear);
  if(next!==d.gear){d.target=next;d.age=0}
 }
 d.age=Math.min(.46,d.age+dt);
 const from=gearGates[d.gear+1],to=gearGates[d.target+1];
 const out=1-smooth(.115,.22,d.age),into=smooth(.22,.34,d.age);
 c.gearLever.rotation.z=from[0]*out+to[0]*into;
 c.gearLever.rotation.x=from[1]*out+to[1]*into;
 const clutchReach=smooth(0,.075,d.age)*(1-smooth(.39,.46,d.age));
 d.clutch=smooth(.045,.115,d.age)*(1-smooth(.34,.40,d.age));
 const response=1-Math.exp(-dt*17);
 d.rightBrake=mix(d.rightBrake,braking?1:0,response);
 d.brake=mix(d.brake,braking?smooth(.3,.8,d.rightBrake):0,response);
 d.gas=mix(d.gas,braking?0:Math.abs(throttle)*(1-smooth(.2,.7,d.rightBrake)),response);
 c.pedals[0].rotation.x=.21*d.clutch;
 c.pedals[1].rotation.x=.19*d.brake;
 c.pedals[2].rotation.x=.16*d.gas;
 // Follow the pedal travel while bracing the heels on the carpet.
 poseDriverLeg(c.legs[0],mix(-.645,-.556,clutchReach),-.847,mix(-.21,-.271,clutchReach)-.044*d.clutch,.27-.13*d.clutch);
 const press=mix(d.gas,d.brake,d.rightBrake);
 poseDriverLeg(c.legs[1],mix(-.178,-.356,d.rightBrake),-.847,-.295-.044*press,.32-.12*press);
}
// Separate instance lists keep the main view intact while rendering the mirrors.
function* rearSceneSteps(){
 const w=world(new T.Scene());w.rear=true;
 w.sky=new T.Mesh(sky.geometry,sky.material);w.sky.renderOrder=-5;w.scene.add(w.sky,flurry.clone());
 for(const g of town.groups){
  if(g.school||g.station||g.postHall||g.auditorium)continue;
  const copy={renewed:g.renewed,site:g.site,sphere:g.sphere,range:g.range,mode:g.mode,vehicle:g.vehicle,horizon:g.horizon,layers:[false,false],parts:new Map()};
  for(const [key,p] of g.parts){
   if(p.layer||p.batch.mat===shade)continue;
   let b=w.batches.get(key);
   if(!b){
    const src=p.batch;
    b={geo:src.geo,mat:src.mat,parts:[],size:0,dirty:false};
    w.batches.set(key,b);
   }
   const part={...p,group:copy,batch:b,slot:-1};
   if(g.vehicle)p.reflection=b;
   copy.parts.set(key,part);b.parts.push(part);b.size+=p.colors.length/3;
  }
  if(copy.parts.size)w.groups.push(copy);
  yield;
 }
 w.list=Array.from(w.batches.values());
 // Reuse the same seeded branches and omit fine twigs below mirror resolution.
 w.trees=[];
 for(const [i,m] of treeBatches.entries()){
  if(i%4<1)continue;
  const tree=new T.InstancedMesh(m.geometry,bark,0);
  tree.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.array.length),16);
  tree.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.instanceColor.array.length),3);
  tree.frustumCulled=false;tree.treeOrder=[];w.scene.add(tree);w.trees.push(tree);yield;
 }
 return w;
}
function makeRearScene(){
 const steps=rearSceneSteps();let next=steps.next();while(!next.done)next=steps.next();return next.value;
}
async function prepareRearScene(){
 const steps=rearSceneSteps();let next=steps.next();
 while(!next.done){await bootSlice('Зеркала автомобиля',.895);next=steps.next()}
 return next.value;
}
let lastMirrorTime=-Infinity;
function mirrorDue(){
 return driving&&!chase.enabled&&!keys.KeyR&&(first||time-lastMirrorTime>=(refreshBudget<8?1/40:1/60));
}
function rearView(){
 if(!mirrorDue())return;
 lastMirrorTime=time;
 const {root,rearCam,rearTarget,rearScene:w}=cockpit;
 rearCam.position.set(player.x+.74*Math.sin(yaw),root.position.y+.1,player.z+.74*Math.cos(yaw));
 rearCam.rotation.set(-.087,yaw+PI,0,'YXZ');
 rearCam.updateMatrixWorld();w.sky.position.copy(rearCam.position);
 cull(w,rearCam);treesFor(rearCam,w.trees);
 renderer.setRenderTarget(rearTarget);renderer.render(w.scene,rearCam);
}
function drivingPose(){
 const throttle=carThrottle(),braking=keys.Space||throttle*speed<-.05;
 animateDriverControls(cockpit,active?frameDelta:0,speed,throttle,braking);
 if(chase.enabled){chasePose();return}
 if(driving===army)army.mesh.visible=false;
 const tune=tuning(),damping=tune?1-.13*tune.handling:1;
 const bob=Math.sin(time*17)*.002*Math.abs(speed)/10*damping;
 const eye=driving===army?2.23:driving.model===2?1.586:driving.model?1.32:1.168;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 cockpit.root.visible=true;cockpit.root.position.set(player.x,player.y+eye+bob,player.z);
 cockpit.root.rotation.y=yaw;cockpit.wheel.rotation.z=steer*.72;
 drivingGloves(cockpit.wheel,cockpit.grips);
 cockpit.light.intensity=.71+U.day.value*1.11;
 dashReadings(cockpit,tune);
 const t=wx.snow>.5?time*4.68:time*1.65;
 const a=.051+(wx.snow>.13?Math.max(0,Math.sin(t))*1.36:0);
 cockpit.blades[0].rotation.order=cockpit.blades[1].rotation.order='XYZ';
 cockpit.blades[0].rotation.z=cockpit.blades[1].rotation.z=-a;
 if(keys.KeyR){
  camera.position.set(player.x+.18*s,player.y+eye+.042,player.z+.18*c);
  camera.rotation.set(-.092,yaw+PI,0,'YXZ');
 }else{
  camera.position.set(player.x-.34*c+.177*s,player.y+eye+bob,player.z+.177*c+.34*s);
  const kick=crashJolt*Math.sin((time-bumper.at)*32);
  camera.rotation.set(pitch-kick*bumper.pitch,yaw+glance+kick*bumper.roll*.34,-steer*speed*.001*damping+kick*bumper.roll*.55,'YXZ');
 }
 camera.updateMatrixWorld();
}
