// Loose belongings use the same material batches as the rest of the flat.
// Only a grabbed or disturbed object enters the simulation.
const propBounds=new T.Box3(),pieceBounds=new T.Box3(),propPiece=new T.Matrix4();
const fragileProps=new Set(['mug','glass','bottle','vase','plant','bowl','plate']);
const softProps=new Set(['pillow','linen','hat']);
function loose(kind,draw,gate=null){
 if(!kind||!build?.props)return draw();
 const w=build,first=w.actions.length,lights=w.lights.length;
 const b={type:'prop',kind,parts:[],gate:gate||w.enclosure,transform:new T.Matrix4(),
  orientation:new T.Quaternion(),velocity:new V(),spin:new V(),soft:softProps.has(kind),
  fragile:fragileProps.has(kind),wet:['mug','bottle','teapot','vase'].includes(kind)};
 b.key=flat?.id+':'+w.props.length+':'+kind;
 b.recipe={kind,draw,x:ox,z:oz,a:angle,home,timber,cloth,state:home.r.state()};
 movingParts(b,draw,null);
 propBounds.makeEmpty();
 for(const part of b.parts){
  const {p,rest}=part,{geo,mat}=p.batch;
  if(mat===halo||mat===shade)continue;
  if(!geo.boundingBox)geo.computeBoundingBox();
  for(let i=0;i<rest.length;i+=16){
   propPiece.fromArray(rest,i);
   propBounds.union(pieceBounds.copy(geo.boundingBox).applyMatrix4(propPiece));
  }
 }
 if(propBounds.isEmpty())return;
 b.point=propBounds.getCenter(new V());b.origin=b.point.clone();
 b.half=propBounds.getSize(new V()).multiplyScalar(.5).max(new V(.024,.024,.024));
 b.extent=b.half.clone();b.radius=Math.min(.33,b.half.length()*.75);
 b.mass=b.soft?.32:Math.min(3,.19+b.half.lengthSq()*6);
 b.controls=w.actions.slice(first);
 for(const d of b.controls){d.owner=b;d.anchor=d.point.clone()}
 b.lamps=w.lights.slice(lights).map(l=>({l,anchor:new V(l.x,l.y,l.z)}));
 w.props.push(b);
}
function propPose(b){
 const m=b.transform.makeRotationFromQuaternion(b.orientation);
 const pos=propOffset.copy(b.origin).applyMatrix4(m).negate().add(b.point);
 if(b.broken||b.packed)pos.y-=80;
 m.setPosition(pos);
 for(const {p,start,rest} of b.parts){
  for(let i=0;i<rest.length;i+=16){
   propPiece.fromArray(rest,i).premultiply(m);
   if(p.batch.mat===shade||b.empty&&b.kind==='mug'&&p.batch.geo===pole)propPiece.elements[13]-=60;
   propPiece.toArray(p.matrices,start+i);
  }
  p.slot=-1;p.batch.dirty=true;
 }
 for(const d of b.controls){
  d.point.copy(d.anchor).applyMatrix4(m);
  poseHouse(d,d.t*d.t*(3-2*d.t));
 }
 for(const {l,anchor} of b.lamps){
  propOffset.copy(anchor).applyMatrix4(m);
  l.x=propOffset.x;l.y=propOffset.y;l.z=propOffset.z;
 }
}
const propOffset=new V(),propTurn=new T.Quaternion(),propAxis=new V(),propBasis=new T.Matrix4();
function propOpen(b){return !b.packed&&!b.broken&&(!b.gate||b.gate.on&&b.gate.t>.84)}
function grabProp(b){
 if(!propOpen(b)||inside.seated)return;
 b.touched=true;b.gate=null;b.velocity.setScalar(0);b.spin.setScalar(0);b.orientation.identity();
 b.extent.copy(b.half);inside.moving.delete(b);inside.held=b;
 target=null;click();
}
function releaseProp(throwIt){
 const b=inside.held;
 inside.held=null;inside.moving.add(b);b.age=0;
 camera.getWorldDirection(b.velocity).multiplyScalar(throwIt?10/Math.sqrt(1+b.mass):.35);
 if(throwIt){
  b.velocity.y+=1.02;b.spin.set(-6.3,2.1,3.8).multiplyScalar(1/Math.sqrt(1+b.mass));
  pulse('noise',0,0,780,.115,.22);
 }
 target=null;$('hint').textContent='';
}
function propHint(b){
 const key=usingPad?'RB':'G',use=usingPad?'A':'E';
 target=b;
 $('hint').textContent=b===inside.held?
  use+'  '+bi('Бросить','Throw')+'   /   '+key+'  '+bi('Опустить','Drop')+(flat.id===OWN_FLAT?'':'   /   P  '+bi('Упаковать','Pack for home')):
  key+'  '+bi('Взять в руки','Pick up');
}

// Allocate a bounded set of fragments and liquid marks with the room. No
// new mesh, shader or texture is needed at the instant a vessel shatters.
function propEffects(w){
 w.effects=[];
 for(const liquid of [false,true]){
  const pool=liquid?'drops':'chips';
  const batch={parts:[]},count=liquid?36:52;
  movingParts(batch,()=>{
   for(let j=0;j<count;j++)put(liquid?round:mound,liquid?enamel:plain,whiteC,0,-60,0,1,1,1);
  },null);
  const {p,start}=batch.parts[0];
  w[pool]={cursor:0,items:[]};
  for(let j=0;j<count;j++){
   const e={p,i:start+j*16,pos:new V(),size:new V(),v:new V(),liquid};
   w.effects.push(e);w[pool].items.push(e);
  }
 }
}
function fragmentPose(e){
 const {p,i,pos}=e;
 propPiece.makeRotationY(e.a).scale(e.size).setPosition(pos).toArray(p.matrices,i);
 p.slot=-1;p.batch.dirty=true;
}
function scatter(b,liquid){
 const pool=liquid?inside.drops:inside.chips,r=rng('debris',pool.cursor,b.kind,time);
 for(let j=0;j<(liquid?9:13);j++){
  const e=pool.items[pool.cursor++%pool.items.length],s=.023+r()*.053;
  e.pos.copy(b.point);e.v.set((r()-.5)*3,r()*1.87,(r()-.5)*3);
  if(liquid)e.v.multiplyScalar(j<4?.19:.74);
  e.a=r()*PI;e.live=true;e.scale=j<4?.26+r()*.17:.064+r()*.085;
  e.size.set(s,liquid?s:.017,s*.62);
  const color=liquid?(b.kind==='mug'||b.kind==='teapot'?0x69412a:0x719398):
   b.kind==='bottle'?0x547462:b.kind==='plant'?0xa55939:j%4?0xdedacc:0x7797a2;
  const n=e.i/16*3;
  e.p.colors[n]=(color>>16)/255;e.p.colors[n+1]=(color>>8&255)/255;e.p.colors[n+2]=(color&255)/255;
  fragmentPose(e);
 }
}
function updateFragments(w,dt){
 for(const e of w.effects){
  if(!e.live)continue;
  const old=e.pos.y;
  e.v.y-=10*dt;e.pos.addScaledVector(e.v,dt);
  let y=.035;
  for(const o of w.obstacles){
   if(e.pos.x<o.l||e.pos.x>o.r||e.pos.z<o.b||e.pos.z>o.f)continue;
   if(o.top<=old+.015)y=Math.max(y,o.top+.008);
   else if(o.y<e.pos.y){e.pos.x-=e.v.x*dt;e.pos.z-=e.v.z*dt;e.v.x=e.v.z=0}
  }
  if(e.pos.y<=y){
   e.pos.y=y;e.live=false;
   if(e.liquid)e.size.set(e.scale,.007,e.scale*.64);
  }
  fragmentPose(e);
 }
}
function hitProp(b,speed){
 if(b.soft||speed<1.17)return;
 const shatter=b.fragile&&speed>4.65;
 if(shatter){
  b.broken=true;scatter(b,false);
  for(const f of [1710,2560,4140])pulse('sine',f,f*.87,6000,.052,.32,f/40000);
  pulse('noise',0,0,6200,.23,.27);
 }else if(time-(b.soundAt??-1)>.14){
  pulse('triangle',b.mass>1?142:365,67,1400,.09,.13);
  pulse('noise',0,0,960,.11,.08);b.soundAt=time;
 }
 if(b.wet&&!b.empty&&(speed>3.1||shatter))spillProp(b);
}
function spillProp(b){
 b.empty=true;scatter(b,true);pulse('noise',0,0,2600,.11,.44);
}

function setupProps(w,H){
 w.ceiling=H;w.moving=new Set();
 w.obstacles=w.boxes.map(o=>o.propTop?{...o,top:o.propTop}:o);
 for(const [l,r,b,f,top] of [
  [4.52,6.39,-4.93,-4.17,.944],[6.4,7.29,-4.95,-4.09,1.04],
  [3.55,4.44,-4.94,-3.93,1.97],[6.5,7.43,3.46,5.4,.66],
  [5.45,6.04,4.58,5.38,.54],[4.43,5.14,4.76,5.4,.9],[3.43,4.22,4.62,5.4,.98]
 ])w.obstacles.push({l,r,b,f,y:0,top});
 w.obstacles.push({l:4.54,r:6.37,b:-4.93,f:-4.45,y:1.59,top:2.31});
 propEffects(w);
}
function propSize(b){
 const a=propBasis.makeRotationFromQuaternion(b.orientation).elements,h=b.half;
 const project=i=>Math.abs(a[i])*h.x+Math.abs(a[i+4])*h.y+Math.abs(a[i+8])*h.z;
 b.extent.set(project(0),project(1),project(2));
 if(b.wet&&!b.empty&&a[5]<.48)spillProp(b);
}
function propContact(b,axis,side,depth,held){
 b.point[axis]+=side*depth;
 if(held)return;
 const v=b.velocity,speed=-side*v[axis];
 if(speed>0){
  hitProp(b,speed);
  v[axis]=speed<1.12?0:speed*side*(b.soft?.07:.32);
  b.spin.multiplyScalar(.62);
 }
 if(axis==='y'&&side>0){
  v.x*=.8;v.z*=.8;b.grounded=true;
 }
}
// Substeps are short enough for a flying book to hit a thin partition.
function resolveProp(w,b,held){
 const p=b.point,h=b.extent;
 if(p.y-h.y<.031)propContact(b,'y',1,.031+h.y-p.y,held);
 if(p.y+h.y>w.ceiling)propContact(b,'y',-1,p.y+h.y-w.ceiling,held);
 for(const o of w.obstacles){
  if(b.broken)return;
  if(p.x+h.x<=o.l||p.x-h.x>=o.r||p.z+h.z<=o.b||p.z-h.z>=o.f||p.y+h.y<=o.y||p.y-h.y>=o.top)continue;
  const x=Math.min(p.x+h.x-o.l,o.r-p.x+h.x),y=Math.min(p.y+h.y-o.y,o.top-p.y+h.y),z=Math.min(p.z+h.z-o.b,o.f-p.z+h.z);
  if(y<=x&&y<=z)propContact(b,'y',p.y*2>o.top+o.y?1:-1,y,held);
  else if(x<z)propContact(b,'x',p.x*2>o.l+o.r?1:-1,x,held);
  else propContact(b,'z',p.z*2>o.b+o.f?1:-1,z,held);
 }
 if(held||b.broken||b.velocity.lengthSq()<2)return;
 for(const other of w.props){
  if(other===b||other===w.held||!propOpen(other))continue;
  propAxis.subVectors(other.point,p);
  const reach=other.radius+b.radius;
  if(propAxis.lengthSq()>reach*reach)continue;
  propAxis.normalize();
  const speed=propOffset.subVectors(b.velocity,other.velocity).dot(propAxis);
  if(speed<1.35)continue;
  const impulse=1.22*speed/(b.mass+other.mass);
  other.velocity.addScaledVector(propAxis,impulse*b.mass);
  b.velocity.addScaledVector(propAxis,-impulse*other.mass);
  other.spin.set(-propAxis.z,1,propAxis.x).multiplyScalar(speed);
  other.touched=true;other.age=0;other.gate=null;w.moving.add(other);
  hitProp(b,speed*.78);
  if(b.broken)return;
 }
}
// Bring a tumbling item down onto its nearest face instead of balancing
// it forever on the corner of its collision bounds.
const settleNormal=new V(),settleUp=new V(0,1,0),settleRotation=new T.Quaternion();
function settleProp(b,dt){
 const a=propBasis.makeRotationFromQuaternion(b.orientation).elements;
 let k=0;
 if(Math.abs(a[5])>Math.abs(a[1]))k=4;
 if(Math.abs(a[9])>Math.abs(a[k+1]))k=8;
 if(Math.abs(a[k+1])>.99998)return true;
 const base=b.point.y-b.extent.y;
 settleNormal.set(a[k],a[k+1],a[k+2]).multiplyScalar(Math.sign(a[k+1]));
 settleRotation.setFromUnitVectors(settleNormal,settleUp).multiply(b.orientation);
 b.orientation.slerp(settleRotation,1-Math.exp(-dt*13));
 propSize(b);b.point.y=base+b.extent.y;
 return false;
}
function nudgeProps(dx,dz){
 if(!inside?.props||inside.seated||dx*dx+dz*dz<.000001)return;
 for(const b of inside.props){
  if(b===inside.held||b.packed||b.broken||b.gate||b.point.y>.32||inside.moving.has(b))continue;
  const x=b.point.x-player.x,z=b.point.z-player.z;
  if(x*dx+z*dz<=0||x*x+z*z>(b.radius+.195)**2)continue;
  b.velocity.set(dx,0,dz).normalize().multiplyScalar(1.37/(.55+b.mass));
  b.spin.set(b.velocity.z,1,-b.velocity.x).multiplyScalar(3);
  b.touched=true;b.velocity.y=.46;b.age=0;inside.moving.add(b);
 }
}
const holdGoal=new V();
function updateProps(w,dt){
 if(!w?.props||!dt)return;
 const held=w.held;
 if(held){
  camera.getWorldDirection(holdGoal).multiplyScalar(1.09+held.radius).add(camera.position);
  holdGoal.y-=.136;
  holdGoal.lerp(held.point,Math.exp(-dt*23));
  const steps=Math.max(1,Math.ceil(held.point.distanceTo(holdGoal)/.048));
  for(let i=steps;i>0;i--){
   propOffset.subVectors(holdGoal,held.point).multiplyScalar(1/i).clampLength(0,.05);
   held.point.add(propOffset);resolveProp(w,held,true);
  }
  if(held.point.distanceToSquared(camera.position)>7.3)releaseProp(false);
  propPose(held);
 }
 for(const b of w.moving){
  const n=Math.max(1,Math.ceil(dt*(b.velocity.length()+1)/.034)),step=dt/n;
  b.age+=dt;
  for(let j=0;j<n&&!b.broken;j++){
   b.grounded=false;
   b.velocity.y-=9.81*step;b.point.addScaledVector(b.velocity,step);
   const speed=b.spin.length();
   if(speed>.013){
    propAxis.copy(b.spin).normalize();
    b.orientation.premultiply(propTurn.setFromAxisAngle(propAxis,speed*step)).normalize();
    propSize(b);
   }
   resolveProp(w,b,false);
  }
  const resting=!b.broken&&b.grounded&&b.velocity.lengthSq()<.008&&b.spin.lengthSq()<.1&&settleProp(b,dt);
  propPose(b);
  if(b.broken||b.age>7||resting){
   w.moving.delete(b);b.velocity.setScalar(0);b.spin.setScalar(0);
  }
 }
 updateFragments(w,dt);
}
