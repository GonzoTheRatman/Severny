// The last resident pass supplies nearby hit capsules. Only fallen residents
// own a simulated skeleton. Their ordinary schedules continue in the background.
const contacts={world:null,near:[],count:0,falls:new Map()};
const fallStep=1/90,fallLimit=12;
const fallDelta=new V(),fallUp=new V(),fallSide=new V(),fallForward=new V();
const fallBasis=new T.Matrix4(),fallInverse=new T.Matrix4(),fallRotation=new T.Quaternion();
const residentFallView=new T.Frustum(),residentMirrorView=new T.Frustum(),residentFallMatrix=new T.Matrix4(),residentFallSphere=new T.Sphere(new V(),1.1);
function residentHitKey(id,indoors=!!inside){
 return (indoors?(flat?.id||'stairs/'+currentBlock?.id+'/'+entrance):'street')+':'+id;
}
function residentDowned(id,indoors){return (inventory.residentHits[residentHitKey(id,indoors)]||0)>=3}
function registerResident(id,x,y,z,a,size,sitting,job,k,prop){
 const i=contacts.count++,b=contacts.near[i]??={};
 b.id=id;b.x=x;b.y=y;b.z=z;b.a=a;b.size=size;b.sitting=sitting;b.job=job;b.k=k;b.prop=prop;
 b.floor=sitting?y-.48:y;
 b.top=y+(sitting?1.07:1.81)*size;
 b.tracked=false;
 if(melee.tracking&&(time<melee.trackUntil||(x-player.x)**2+(z-player.z)**2<16)){
  b.tracked=true;
  return b.joints??=Array.from({length:16},()=>new V());
 }
}
function knockDown(b,dx,dz,force,low=false,countHit=true,instant=false,cut=0){
 const falls=contacts.falls;
 const previous=falls.get(b.id);
 if(previous?.final||previous?.age<2.96||residentDowned(b.id)||contacts.world!==(inside||town))return false;
 if(!previous&&falls.size>=fallLimit){
  let activeFalls=0;
  for(const f of falls.values())if(f.age<1.78)activeFalls++;
  if(activeFalls>=fallLimit)return false;
 }
 const fall=makeFall(b,dx,dz,force,low,cut);
 const key=residentHitKey(b.id);
 if(instant)inventory.residentHits[key]=3;
 else if(countHit)inventory.residentHits[key]=(inventory.residentHits[key]||0)+1;
 fall.final=inventory.residentHits[key]>=3;
 if(fall.final)fall.visual=[b.id,b.x,b.floor,b.z,b.a,b.job,'',0,b.k,b.prop,null];
 falls.set(b.id,fall);
 reactToHit(b,fall);
 if(fall.final)saveWalk();
 if(!fxPlay('impact',1.18,b)){pulse('noise',0,0,480,.18,.11);pulse('sine',91,37,240,.15,.13)}
 return true;
}
function makeFall(b,dx,dz,force,low,cut=0){
 const k=b.size,s=Math.sin(b.a),c=Math.cos(b.a),len=Math.hypot(dx,dz)||1;
 dx/=len;dz/=len;
 const nodes=[],links=[],floor=b.floor;
 const power=Math.min(force,11),twist=b.id%2?1:-1;
 function joint(x,h,z,r,weight){
  const pos=new V(b.x+k*(x*c+z*s),floor+k*h,b.z+k*(z*c-x*s));
  const kick=power*weight,side=twist*(x+h*.11)*power*.44;
  const prev=pos.clone().sub(new V(dx*kick-dz*side,Math.min(4,power*.42)*weight,dz*kick+dx*side).multiplyScalar(fallStep));
  nodes.push({pos,prev,local:new V(),r:r*k});
 }
 function link(i,j,dist,limit=false){
  const a=nodes[i],b=nodes[j];
  links.push({a:a.pos,b:b.pos,d:dist?dist*k:a.pos.distanceTo(b.pos),limit});
 }
 const hip=b.sitting?.59:.87;
 joint(0,hip,0,.18,low?1.06:.58);
 joint(0,hip+.5,0,.185,low?.32:1);
 for(const side of [-1,1])joint(side*.225,hip+.47,0,.103,low?.3:1);
 joint(0,hip+.75,.022,.184,low?.28:1.09);
 // Braced pelvis, chest, shoulder girdle and neck.
 for(let i=0;i<5;i++)for(let j=i+1;j<5;j++)link(i,j);
 for(const side of [-1,1]){
  const n=nodes.length,shoulder=side<0?2:3;
  joint(side*.125,b.sitting?.55:.49,b.sitting?.38:.085,.105,low?1.24:.25);
  joint(side*.13,.097,b.sitting?.43:side*.08,.096,low?.92:.08);
  joint(side*.32,hip+.18,.035,.092,.7+side*.13);
  joint(side*.36,hip-.025,.22,.077,.42-side*.15);
  link(0,n,.418);link(n,n+1,.415);link(shoulder,n+2,.306);link(n+2,n+3,.282);
  // Minimum separation prevents joints folding completely through the body.
  link(0,n+1,.39,true);link(shoulder,n+3,.2,true);
  link(0,n+2,.29,true);link(0,n+3,.265,true);link(1,n,.51,true);link(4,n+3,.244,true);
 }
 link(5,9,.21,true);link(6,10,.18,true);
 const walls=fallWalls(b.x,b.z,floor);
 const f={nodes,links,walls,floor,age:0,carry:0,k,home:new V(b.x,floor,b.z),sitting:b.sitting,cut};
 if(cut)detachLimb(f,b,dx,dz);
 return f;
}
function fallWalls(x,z,floor){
 return contacts.world.boxes.filter(o=>o.l<x+9&&o.r>x-9&&o.b<z+9&&o.f>z-9&&
  o.top>floor+.32&&o.y<floor+2.2&&!(x>o.l-.12&&x<o.r+.12&&z>o.b-.12&&z<o.f+.12)&&o!==driving?.bounds);
}
// Give the whole skeleton the car's momentum, on top of the leg-first
// tumble. Deflect toward the nearer wing so the car can pass underneath.
function launchResident(f,velocity,s,c,side){
 const forward=velocity*1.17-3,up=Math.min(5.8,1+velocity*.17);
 const outward=side*(4.8+Math.min(2,velocity*.06));
 fallDelta.set(c*outward-s*forward,up,-s*outward-c*forward).multiplyScalar(fallStep);
 for(const n of f.nodes)n.prev.sub(fallDelta);
 f.launchSide=side;
 f.wallCenter=f.home.clone();
}
// Keep the entire linked pose outside the moving body even when a frame
// ends between physics steps. Translate both positions to preserve velocity.
function clearMovingCar(f){
 const hip=f.nodes[0].pos;
 if(!driving||Math.hypot(hip.x-player.x,hip.z-player.z)>driving.l*.5+2.5)return;
 const c=Math.cos(yaw),s=Math.sin(yaw),side=f.launchSide;
 let front=0,rear=0,lateral=0,lift=0;
 for(const {pos:p,r} of f.nodes){
  const x=p.x-player.x,z=p.z-player.z;
  front=Math.max(front,driving.l*.5+.09+r+x*s+z*c);
  rear=Math.max(rear,driving.l*.5+.09+r-x*s-z*c);
  lateral=Math.max(lateral,driving.w*.5+.07+r-side*(x*c-z*s));
  lift=Math.max(lift,player.y+(driving===army?3.36:1.55)+r-p.y);
 }
 if(!front||!rear||!lateral||!lift)return;
 if(lift<Math.min(front,rear,lateral))fallDelta.set(0,lift,0);
 else if(rear<Math.min(front,lateral))fallDelta.set(s*rear,0,c*rear);
 else if(front<lateral)fallDelta.set(-s*front,0,-c*front);
 else fallDelta.set(side*c*lateral,0,-side*s*lateral);
 for(const n of f.nodes){n.pos.add(fallDelta);n.prev.add(fallDelta)}
}
function solveFall(f){
 for(const n of f.nodes){
  const {pos:p,prev}=n;
  fallDelta.subVectors(p,prev).multiplyScalar(.988);
  prev.copy(p);p.add(fallDelta);p.y-=12*fallStep*fallStep;
 }
 for(let pass=0;pass<5;pass++){
  for(const {a,b,d,limit} of f.links){
   fallDelta.subVectors(b,a);const l=fallDelta.length();
   if(l<.00001||limit&&l>=d)continue;
   fallDelta.multiplyScalar(.5*(1-d/l));a.add(fallDelta);b.sub(fallDelta);
  }
  for(const n of f.nodes){
   const {pos:p,prev,r}=n;
   if(pass===0||pass===4){
    for(const o of f.walls){
     if(p.x<=o.l-r||p.x>=o.r+r||p.z<=o.b-r||p.z>=o.f+r||p.y+r<=o.y||p.y-r>=o.top)continue;
     const x=Math.min(p.x-o.l,o.r-p.x),z=Math.min(p.z-o.b,o.f-p.z);
     if(o.top-p.y<Math.min(x,z))p.y=o.top+r;
     else if(x<z)p.x=p.x*2<o.l+o.r?o.l-r:o.r+r;
     else p.z=p.z*2<o.b+o.f?o.b-r:o.f+r;
    }
    if(!pass)n.ground=inside?f.floor:groundLevel(p.x,p.z);
   }
   if(p.y<n.ground+r){
    p.y=n.ground+r;
    if(pass===4){prev.x=mix(prev.x,p.x,.36);prev.z=mix(prev.z,p.z,.36);prev.y=p.y}
   }
  }
 }
}
function beginResidentFrame(dt){
 if(contacts.world!==(inside||town)||reactions.cycle!==inventory.cycle||reactions.mode!==selectedMode){
  contacts.world=inside||town;contacts.falls.clear();
  reactions.cycle=inventory.cycle;reactions.mode=selectedMode;
  reactions.people.clear();reactions.witnesses.clear();reactions.absent.clear();
 }
 contacts.count=0;
 melee.tracking=!!heldWeapon()||time<melee.trackUntil;
 tickReactions(dt);
 if(!contacts.falls.size)return;
 residentFallView.setFromProjectionMatrix(residentFallMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const mirror=driving&&!chase.enabled&&!keys.KeyR&&cockpit?.rearCam;
 if(mirror)residentMirrorView.setFromProjectionMatrix(residentFallMatrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse));
 for(const [id,f] of contacts.falls){
  f.age+=dt;
  if(f.final){
   residentFallSphere.center.copy(f.nodes[0].pos);
   if(f.age>.15&&(f.home.distanceToSquared(player)>92*92||
    !residentFallView.intersectsSphere(residentFallSphere)&&!(mirror&&residentMirrorView.intersectsSphere(residentFallSphere)))){
    contacts.falls.delete(id);continue;
   }
  }else if(reactions.people.has(id)?f.age>=2.96:f.age>5.6||f.home.distanceToSquared(player)>55*55){contacts.falls.delete(id);continue}
  if(f.age<1.78){
   if(f.launchSide&&f.wallCenter.distanceToSquared(f.nodes[0].pos)>36){
    const p=f.wallCenter.copy(f.nodes[0].pos);
    f.walls=fallWalls(p.x,p.z,f.floor);
   }
   f.carry+=dt;
   while(f.carry>=fallStep){solveFall(f);f.carry-=fallStep}
   if(f.launchSide)clearMovingCar(f);
  }
 }
}
// The normal resident renderer supplies the coat, accessories, head and
// boots. Express the simulated limb endpoints in its tilted torso frame.
function fallFollow(f){return f.final?0:smooth(2.42,f.sitting?3.16:5.52,f.age)}
function fallenPose(f,root,hip,sway,x,y,z){
 const p=f.nodes,base=p[0].pos,stand=f.final?0:smooth(1.78,2.96,f.age);
 f.weight=1-stand;
 f.brace=Math.sin(PI*stand);
 if(f.weight>0){
  fallUp.subVectors(p[1].pos,base).normalize();
  fallSide.subVectors(p[3].pos,p[2].pos).normalize();
  fallForward.crossVectors(fallSide,fallUp).normalize();
  fallSide.crossVectors(fallUp,fallForward).normalize();
  fallBasis.makeBasis(fallSide,fallUp,fallForward);
  fallRotation.setFromRotationMatrix(fallBasis).normalize();
  fallInverse.copy(fallBasis).transpose();
  for(const n of p){
   n.local.subVectors(n.pos,base).applyMatrix4(fallInverse).multiplyScalar(1/f.k);
   n.local.x+=sway;n.local.y+=hip;
  }
  fallBasis.extractRotation(root);
  fallRotation.slerp(fallTargetRotation.setFromRotationMatrix(fallBasis),stand);
  root.makeRotationFromQuaternion(fallRotation).scale(fallDelta.setScalar(f.k));
 }
 // Rise at the landing point, then walk back into the moving route.
 const follow=fallFollow(f);
 root.setPosition(0,0,0);
 fallDelta.set(-sway,-hip,0).applyMatrix4(root);
 fallDelta.x+=mix(base.x,x,follow);fallDelta.z+=mix(base.z,z,follow);
 fallDelta.y+=mix(base.y,y+hip*f.k,stand)-.18*f.brace*f.k;
 root.setPosition(fallDelta);
}
const fallTargetRotation=new T.Quaternion();
function movingBodyHit(x,z,a,w,l,velocity,car){
 if(contacts.world!==(inside||town)||Math.abs(velocity)<.45)return;
 const s=Math.sin(a),c=Math.cos(a),sign=Math.sign(velocity);
 for(let i=0;i<contacts.count;i++){
  const b=contacts.near[i],dx=b.x-x,dz=b.z-z;
  if(Math.abs(b.floor-player.y)>.69||Math.abs(dx*c-dz*s)>w+.235)continue;
  const ahead=-(dx*s+dz*c)*sign;
  if(ahead<0||ahead>l+.23)continue;
  const hit=knockDown(b,-s*sign,-c*sign,car?Math.min(11,3.8+Math.abs(velocity)*.48):Math.min(7,velocity*1.14),car,false,car&&Math.abs(velocity)*3.6>50);
  if(hit&&car&&velocity>=7){
   const offset=dx*c-dz*s;
   launchResident(contacts.falls.get(b.id),velocity,s,c,Math.sign(offset)||(b.id%2?1:-1));
  }
 }
}
function projectileHit(p,r,v,weapon=null){
 if(contacts.world!==(inside||town)||v.lengthSq()<5.76)return false;
 for(let i=0;i<contacts.count;i++){
  const b=contacts.near[i];
  if(weapon&&b.tracked){
   if(p.distanceToSquared(b.joints[1])<4&&weaponProjectile(b,p,r,v,weapon))return true;
   continue;
  }
  if(p.y<b.floor-r||p.y>b.top+r||(p.x-b.x)**2+(p.z-b.z)**2>(r+.215*b.size)**2)continue;
  if(weapon){
   if(weaponImpact(b,weapon,p,v.x,v.z,0))return true;
   continue;
  }
  if(knockDown(b,v.x,v.z,Math.min(7,2.9+v.length()*.28),p.y<b.floor+.7))return true;
 }
 return false;
}

// The first-person camera follows one temporary skeleton. Keep horizontal
// displacement collision checked by move(), and limit the camera's roll.
let playerFall=null;
function topplePlayer(a){
 if(playerFall||!canStrike())return;
 for(let i=0;i<3;i++)move(Math.sin(a)*.135,Math.cos(a)*.135);
 playerFall=makeFall({id:0,x:player.x,z:player.z,floor:player.y,a:yaw+PI,size:1},Math.sin(a),Math.cos(a),4.3,false);
 playerFall.world=inside||town;playerFall.mode=selectedMode;
 playerFall.side=Math.sin(a-yaw)<0?-1:1;
 resetKeys();strike.duration=0;target=null;$('hint').textContent='';
 pulse('noise',0,0,410,.23,.12);
}
function tickPlayerFall(dt){
 const f=playerFall;
 if(!f)return;
 if(f.world!==(inside||town)||selectedMode!==f.mode||intro||fading||driving||riding||lift||windowFall||blow){
  playerFall=null;return;
 }
 f.age+=dt;
 if(f.age>=2.46){playerFall=null;return}
 if(f.age<1.45){
  f.carry+=dt;
  while(f.carry>=fallStep){solveFall(f);f.carry-=fallStep}
 }
}
function fallenCamera(){
 const f=playerFall,weight=1-smooth(1.37,2.46,f.age),lean=smooth(.08,.72,f.age)*weight;
 const head=f.nodes[4].pos;
 camera.position.y=mix(camera.position.y,Math.max(player.y+.25,head.y),weight);
 camera.rotation.z=f.side*.68*lean;
 camera.rotation.x=mix(pitch,.16,lean);
}
