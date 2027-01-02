// Short interruptions to the resident timetable. Only victims need an independent
// position. Witnesses turn and gesture on their existing animation tracks.
const reactions={people:new Map(),witnesses:new Map(),absent:new Set(),dt:0,random:rng('resident reactions')};
function outsideForClinic(x,z){
 return !inside&&!inShop(x,z)&&!inPharmacy(x,z)&&!inPost(x,z)&&!inSchool(x,z)&&
  !inCanteen(x,z)&&!inHall(x,z)&&!inStation(x,z)&&!inRuin(x,z)&&
  !(selectedMode==='free'&&garageShell&&x>=garageShell.l&&x<=garageShell.r+2*bayHalf&&z>=garageShell.b&&z<=garageShell.f);
}
function reactionClear(walls,x,z,X,Z){
 const dx=X-x||1e-7,dz=Z-z||1e-7;
 for(const o of walls){
  const a=(o.l-x)/dx,b=(o.r-x)/dx,c=(o.b-z)/dz,d=(o.f-z)/dz;
  if(Math.max(0,Math.min(a,b),Math.min(c,d))<Math.min(1,Math.max(a,b),Math.max(c,d)))return false;
 }
 return true;
}
function reactToHit(b,f){
 const {people,witnesses,random}=reactions;
 witnesses.delete(b.id);
 const previous=people.get(b.id);
 people.delete(b.id);
 for(let i=0;i<contacts.count&&witnesses.size<16;i++){
  const w=contacts.near[i];
  if(w.id===b.id||people.has(w.id)||contacts.falls.has(w.id)||Math.abs(w.floor-b.floor)>.8||
   (w.x-b.x)**2+(w.z-b.z)**2>49||!reactionClear(f.walls,b.x,b.z,w.x,w.z))continue;
  witnesses.set(w.id,{x:b.x,z:b.z,age:0,duration:1.75+random()*1.7});
 }
 if(f.final||people.size>=16)return;
 const {job,k,prop}=b,roll=random(),child=job==='child'||job==='pupil';
 const kind=roll<.25&&outsideForClinic(b.x,b.z)?'clinic':roll>.64&&!child&&!driving?'fight':'run';
 people.set(b.id,{id:b.id,kind,x:b.x,y:b.floor,z:b.z,a:b.a,job,k,prop,age:0,dist:0,
  home:previous?.home||{x:b.x,z:b.z,y:b.floor},walls:f.walls,step:0,punch:0,signal:0});
}
function reactionSpace(r,x,z){
 for(const o of r.walls)if(contains(o,x,z,.19)&&!contains(o,r.x,r.z,.19))return false;
 return true;
}
function reactStep(r,dx,dz,speed,dt){
 const distance=Math.hypot(dx,dz);
 if(distance<.01)return;
 const step=Math.min(speed*dt,distance),x=r.x+dx/distance*step,z=r.z+dz/distance*step;
 const oldX=r.x,oldZ=r.z;
 if(r.kind==='clinic'){r.x=x;r.z=z}
 else{
  // Resolve each axis separately so short runs slide along walls.
  if(reactionSpace(r,x,r.z))r.x=x;
  if(reactionSpace(r,r.x,z))r.z=z;
 }
 if(inside&&!flat){
  const h=stairHeight(r.x,r.z,r.y);
  if(!Number.isFinite(h)){r.x=oldX;r.z=oldZ;return}
  r.y=h;
 }else if(!inside)r.y=groundLevel(r.x,r.z);
 const moved=Math.hypot(r.x-oldX,r.z-oldZ);
 if(moved>0){
  r.walk=true;r.dist+=moved;
  const turn=Math.atan2(r.x-oldX,r.z-oldZ)-r.a;
  r.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*15);
 }
}
function tickReactions(dt){
 reactions.dt=dt;
 for(const [id,w] of reactions.witnesses)if((w.age+=dt)>w.duration)reactions.witnesses.delete(id);
}
function advanceReaction(r,clinicRoute,dt){
 const dx=player.x-r.x,dz=player.z-r.z,d=Math.hypot(dx,dz);
 if(d>90)return false;
 r.age+=dt;r.walk=false;r.signal=0;r.punch=0;
 if(r.kind==='clinic'){
  r.route??=clinicRoute(r);
  if(!r.route.length){r.kind='run'}
  else{
   const [x,z]=r.route[r.step];
   reactStep(r,x-r.x,z-r.z,2.38,dt);
   if(Math.hypot(x-r.x,z-r.z)<.06&&++r.step===r.route.length){
    reactions.absent.add(r.id);return false;
   }
   return true;
  }
 }
 if(r.kind==='fight'){
  if(r.age>3.7||d>8||driving||riding||Math.abs(player.y-r.y)>.75)r.kind='run';
  else if(d>1.02&&!r.swing){
   reactStep(r,dx,dz,2.96,dt);r.signal=.68;
  }else{
   r.a=Math.atan2(dx,dz);r.swing=(r.swing||0)+dt;
   r.signal=1;r.punch=smooth(.08,.24,r.swing)*(1-smooth(.24,.47,r.swing));
   if(!r.hit&&r.swing>=.22){
    r.hit=true;
    if(d<1.38&&canStrike()&&strikeClear(r.x,r.y+1.23,r.z)){
     topplePlayer(r.a);
    }
   }
   if(r.swing>.65)r.kind='return';
  }
 }
 if(r.kind==='run'){
  if(r.age<2.1)reactStep(r,-dx,-dz,3.55,dt);
  else if(r.age<3.25){r.a=Math.atan2(dx,dz);r.signal=.8}
  else r.kind='return';
 }
 if(r.kind==='return'){
  const x=r.home.x-r.x,z=r.home.z-r.z;
  if(Math.hypot(x,z)<.14||r.age>11)return false;
  reactStep(r,x,z,2.15,dt);
 }
 return true;
}
function drawReactions(person,clinicRoute){
 for(const [id,r] of reactions.people){
  const f=contacts.falls.get(id);
  if(f){
   const p=f.nodes[0].pos;
   r.x=p.x;r.z=p.z;
   if(!inside)r.y=groundLevel(p.x,p.z);
  }else if(reactions.dt&&!advanceReaction(r,clinicRoute,reactions.dt)){
   reactions.people.delete(id);continue;
  }
  person(id,r.x,r.y,r.z,r.a,r.job,r.walk?'walk':'',r.dist,r.k,r.prop,r);
 }
}
