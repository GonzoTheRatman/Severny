// Temporary outdoor play. Keep tracks and flying snow bounded even on long walks.
const snowTrackLimit=768;
const snowPlay={balls:[],flakes:[],held:null,foot:1,cursor:0,random:rng('snow play'),tires:new Map(),snowCover:0,fadeAt:0,tireCar:null,tireDistance:0};
function resetSnowPlay(){
 const s=snowPlay;
 s.balls.length=s.flakes.length=s.cursor=0;s.held=null;
 s.tires.clear();s.snowCover=s.fadeAt=s.tireDistance=0;s.tireCar=null;
 if(s.tracks)s.tracks.count=s.lumps.count=0;
}
function snowBatch(geo,mat,size){
 const b={geo,mat,size};makeBatch(town,b);
 for(let i=0;i<size;i++)b.info.setXYZW(i,1,1,0,1);
 b.mesh.count=0;return b.mesh;
}
function snowMeshes(){
 const s=snowPlay;if(s.tracks)return;
 s.tracks=snowBatch(new T.CircleGeometry(1,12).rotateX(-Q),powder,snowTrackLimit);
 const geo=new T.IcosahedronGeometry(1,2),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const v=new V().fromBufferAttribute(p,i);
  v.multiplyScalar(1+.036*Math.sin(v.x*7+v.z*4)*Math.cos(v.y*9-v.z*3));
  p.setXYZ(i,v.x,v.y,v.z);
 }
 geo.computeVertexNormals();
 s.lumps=snowBatch(geo,plain,64);
 for(let i=0;i<64;i++)s.lumps.setColorAt(i,new T.Color(.89,.94,1));
}
const tireMatrix=new T.Matrix4(),tireColor=new T.Color(),tireScale=new V();
function snowStamp(x,z,a,w,d,track=false,tire=false){
 snowMeshes();
 const m=snowPlay.tracks,i=snowPlay.cursor++%snowTrackLimit;
 // The powder shader adds the snowfield height to the base plane at -0.021.
 m.setMatrixAt(i,tireMatrix.makeRotationY(a).scale(tireScale.set(w,1,d)).setPosition(x,track?-.011:-.008,z));
 m.setColorAt(i,tire?tireColor.setRGB(.79,.83,.88):track?tireColor.setRGB(.64,.72,.81):tireColor.setRGB(.38,.47,.59));
 if(tire)snowPlay.tires.set(i,snowPlay.snowCover);else snowPlay.tires.delete(i);
 m.count=Math.min(snowTrackLimit,m.count+1);m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
}
function looseSnow(x,z){
 return surface(x,z)==='snow'&&!stationWalk.some(p=>contains(p,x,z))&&Math.abs(z-trackZ(x))>2.1;
}
function snowFootprint(){
 if(!looseSnow(player.x,player.z)||story.step==='ashes'||blow)return;
 const side=snowPlay.foot*=-1,c=Math.cos(yaw),s=Math.sin(yaw);
 const x=player.x+side*.104*c,z=player.z-side*.104*s,a=yaw-side*.1;
 snowStamp(x-s*.062,z-c*.062,a,.066,.102);
 snowStamp(x+s*.105,z+c*.105,a,.055,.052);
}
function carSnowTracks(v,oldX,oldZ){
 if(summerActive())return;
 const s=snowPlay,dx=player.x-oldX,dz=player.z-oldZ,distance=Math.hypot(dx,dz);
 if(s.tireCar!==v){s.tireCar=v;s.tireDistance=0}
 if(distance<.001||story.step==='ashes'||blow)return;
 const spacing=.55,c=Math.cos(yaw),a=Math.sin(yaw),heading=Math.atan2(-dx,-dz);
 let along=spacing-s.tireDistance;
 for(;along<=distance;along+=spacing){
  const u=along/distance,x=oldX+dx*u+a*v.l*.31,z=oldZ+dz*u+c*v.l*.31;
  for(const side of [-1,1]){
   const X=x+side*c*v.w*.46,Z=z-side*a*v.w*.46;
   if(looseSnow(X,Z))snowStamp(X,Z,heading,.105,.36,true,true);
  }
 }
 s.tireDistance=(s.tireDistance+distance)%spacing;
}
function fadeTireTracks(dt){
 const s=snowPlay;if(!s.tires.size||!dt||wx.snow<.01)return;
 s.snowCover+=dt*wx.snow;
 if(s.snowCover-s.fadeAt<.2)return;
 s.fadeAt=s.snowCover;
 for(const [i,born] of s.tires){
  const fresh=sat((s.snowCover-born)/18);
  if(fresh>=1){s.tracks.getMatrixAt(i,tireMatrix);tireMatrix.elements[13]=-60;s.tracks.setMatrixAt(i,tireMatrix);s.tires.delete(i);s.tracks.instanceMatrix.needsUpdate=true}
  else s.tracks.setColorAt(i,tireColor.setRGB(mix(.79,1,fresh),mix(.83,1,fresh),mix(.88,1,fresh)));
 }
 s.tracks.instanceColor.needsUpdate=true;
}
function snowBlocked(p,r){
 if(p.x< -444||p.x>447||Math.abs(p.z)>343)return true;
 for(const o of town.boxes){
  if(p.x<o.l-r||p.x>o.r+r||p.z<o.b-r||p.z>o.f+r||p.y+r<o.y||p.y-r>o.top)continue;
  return true;
 }
 return false;
}
function clearSnowHand(){
 snowPlay.held=null;target=null;$('hint').textContent='';
}
const snowTarget={type:'snow'};
const snowPickupTarget={type:'snow',pickup:true};
const snowAim=new V(),snowAimDelta=new V();
function nearbySnowball(){
 const dir=camera.getWorldDirection(snowAim);let best=Infinity,found=null;
 for(const b of snowPlay.balls){
  if(b===snowPlay.held||b.v)continue;
  snowAimDelta.subVectors(b.p,camera.position);
  const along=snowAimDelta.dot(dir),r=b.r+.10;
  if(along<0||along>2.65+r)continue;
  const miss=snowAimDelta.lengthSq()-along*along;
  if(miss>r*r)continue;
  const reach=along-Math.sqrt(Math.max(0,r*r-miss));
  if(reach<best&&strikeClear(b.p.x,b.p.y,b.p.z)){best=reach;found=b}
 }
 return found;
}
function snowFocus(){
 if(summerActive())return;
 if(inside||driving||riding||balconyVisit||town.held||launcher.armed||tool||lift||fading)return;
 if(nearbySnowball())return snowPickupTarget;
 // Only offer snow play when the player aims almost vertically at the ground.
 if(look.y>-.94)return;
 const reach=(camera.position.y-player.y)/-look.y;
 const x=camera.position.x+look.x*reach,z=camera.position.z+look.z*reach;
 if(looseSnow(player.x,player.z)&&looseSnow(x,z))return snowTarget;
}
function snowStackSpot(b){
 if(!b)return null;
 let support=nearbySnowball();if(!support)return null;
 // Aiming at any part of the snowman finds its uppermost ball.
 let next;
 while((next=snowPlay.balls.find(o=>o.support===support)))support=next;
 let count=1;for(let p=support.support;p;p=p.support)count++;
 if(count>=3||b.r>support.r+.025)return null;
 const p=new V(support.p.x,support.p.y+support.r+b.r-.035,support.p.z);
 if(snowBlocked(p,b.r)||snowPlay.balls.some(o=>o!==b&&o!==support&&o.p.distanceTo(p)<o.r+b.r-.025))return null;
 if(p.distanceTo(camera.position)>3.3+b.r)return null;
 return {support,p};
}
function releaseSnowAbove(b){
 for(const o of snowPlay.balls)if(o.support===b){
  o.support=null;o.tumble=true;o.v=new V(.8+snowPlay.random()*.7,0,(snowPlay.random()-.5)*1.8);
  releaseSnowAbove(o);
 }
}
function removeSnowball(b){
 releaseSnowAbove(b);
 const i=snowPlay.balls.indexOf(b);if(i>=0)snowPlay.balls.splice(i,1);
}
function packSnow(){
 if(inside||driving||riding||balconyVisit||town.held||launcher.armed)return;
 const s=snowPlay,b=s.held;
 if(b){
  const stack=snowStackSpot(b);
  if(stack){
   b.support=stack.support;b.p.copy(stack.p);clearSnowHand();
   decorNotice(bi('Снежки сложены','Snowballs stacked'));step('snow');return;
  }
  const reach=Math.max(.74,b.r+.38),x=player.x-reach*Math.sin(yaw),z=player.z-reach*Math.cos(yaw);
  const p=new V(x,groundLevel(x,z)+b.r,z);
  if(snowBlocked(p,b.r)||s.balls.some(o=>o!==b&&o.p.distanceTo(p)<o.r+b.r)){
   decorNotice(bi('Мало места','Make room for the snowball'));return;
  }
  b.p.copy(p);clearSnowHand();
  decorNotice(bi('Идите на снежок, чтобы катить его','Walk into the snowball to roll it'));
 }else{
  const near=nearbySnowball();
  if(!near&&!looseSnow(player.x,player.z)){decorNotice(bi('Нужен рыхлый снег','Stand on fresh snow'));return}
  if(!near){
   if(s.balls.length>=16)removeSnowball(s.balls[0]);
   s.balls.push({p:new V(),r:.105,q:new T.Quaternion(),trail:0});
  }
  s.held=near||s.balls[s.balls.length-1];releaseSnowAbove(s.held);s.held.support=null;facing();
 }
 step('snow');
}
function throwSnow(){
 const b=snowPlay.held;clearSnowHand();
 const dir=camera.getWorldDirection(new V());
 b.p.copy(camera.position);b.v=dir.multiplyScalar(15/(1+b.r*.55));
 b.v.y+=1.2;if(!fxPlay('swing',.67,null,1.45))pulse('noise',0,0,1300,.09,.16);
}
function pushSnow(dx,dz){
 for(const b of snowPlay.balls){
  if(b.v||b.support||b===snowPlay.held)continue;
  const x=b.p.x-player.x,z=b.p.z-player.z,d=Math.hypot(x,z);
  if(!d||d>b.r+.34||x*dx+z*dz<=0)continue;
  const move=(x*dx+z*dz)/d;
  const grows=looseSnow(b.p.x,b.p.z),r=grows?Math.min(.85,Math.sqrt(b.r*b.r+.027*move)):b.r;
  // Keep the near edge in front of the player as the ball expands.
  const reach=Math.max(d+move,r+.26),nx=player.x+x/d*reach,nz=player.z+z/d*reach;
  const next=new V(nx,groundLevel(nx,nz)+r,nz);
  if(snowBlocked(next,r)||snowPlay.balls.some(o=>o!==b&&o.support!==b&&!o.v&&o!==snowPlay.held&&o.p.distanceTo(next)<r+o.r))continue;
  releaseSnowAbove(b);
  b.q.premultiply(new T.Quaternion().setFromAxisAngle(new V(z/d,0,-x/d),move/r));
  b.p.copy(next);b.r=r;b.trail+=move;
  if(grows&&b.trail>.14){
   snowStamp(nx,nz,Math.atan2(x,z),r*.68,.13,true);b.trail=0;
  }
 }
}
function snowBurst(p){
 const s=snowPlay,R=s.random;
 for(let i=0;i<14;i++){
  if(s.flakes.length>=48)s.flakes.shift();
  s.flakes.push({p:p.clone(),v:new V(R()*5-2.5,R()*3,R()*5-2.5),life:.28+R()*.18});
 }
 if(!fxPlay('snow',1.45,p,.82))step('snow');
}
function updateSnowPlay(dt){
 const s=snowPlay;
 fadeTireTracks(dt);
 if(s.held&&(inside||driving||riding||intro||blow||story.step==='ashes')){
  removeSnowball(s.held);clearSnowHand();
 }
 if(!s.balls.length&&!s.flakes.length&&!s.lumps?.count)return;
 snowMeshes();
 const m=s.lumps;m.count=0;
 if(inside)return;
 const matrix=new T.Matrix4();
 function draw(p,r,q){
  matrix.makeScale(r,r,r);
  if(q)matrix.makeRotationFromQuaternion(q).scale(new V(r,r,r));
  m.setMatrixAt(m.count++,matrix.setPosition(p));
 }
 for(let i=s.balls.length-1;i>=0;i--){
  const b=s.balls[i];
  if(b===s.held){
   if(tool)continue;
   b.p.set(.25,-.2-b.r*.09,-.55-Math.max(0,b.r-.105)).applyQuaternion(camera.quaternion).add(camera.position);
  }else if(b.v){
   // Short substeps keep fast throws from skipping thin walls.
   const steps=Math.ceil(dt*b.v.length()/.12),h=dt/(steps||1);
   for(let j=0;j<steps;j++){
    b.v.y-=12*h;b.p.addScaledVector(b.v,h);
    const ground=groundLevel(b.p.x,b.p.z)+b.r;
    if(b.tumble&&b.p.y<=ground&&!snowBlocked(b.p,b.r)){
     b.p.y=ground;b.v=null;b.tumble=false;break;
    }
    const other=s.balls.find(o=>o!==b&&o!==s.held&&!o.v&&o.p.distanceToSquared(b.p)<(o.r+b.r-.04)**2);
    if(snowBlocked(b.p,b.r)||b.p.y<=ground||other||projectileHit(b.p,b.r,b.v)){
     if(other)releaseSnowAbove(other);
     snowBurst(b.p);removeSnowball(b);break;
    }
   }
   if(s.balls[i]!==b)continue;
  }
  draw(b.p,b.r,b.q);
 }
 for(let i=s.flakes.length-1;i>=0;i--){
  const f=s.flakes[i];f.life-=dt;
  if(f.life<=0){s.flakes.splice(i,1);continue}
  f.v.y-=13*dt;f.p.addScaledVector(f.v,dt);draw(f.p,f.life*.09);
 }
 m.instanceMatrix.needsUpdate=true;
}
