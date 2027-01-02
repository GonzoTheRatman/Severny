// Loose belongings use the same material batches as the rest of the flat.
// Only a grabbed or disturbed object enters the simulation.
const propBounds=new T.Box3(),pieceBounds=new T.Box3(),propPiece=new T.Matrix4();
const fragileProps=new Set(['mug','glass','bottle','vase','plant','bowl','plate','lamp','clock','frame']);
const softProps=new Set(['pillow','linen','hat','coat']);
function measureProp(b){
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
 return true;
}
function loose(kind,draw,gate=null,wallArt=false,mountYaw=null,extraSlot=null){
 if(build===town&&stockSite&&kind)return publicItem(kind,draw);
 if(!kind||!build?.props)return draw();
 const w=build,first=w.actions.length,lights=w.lights.length;
 const b={type:'prop',kind,wallArt,mountYaw,parts:[],gate:gate||w.enclosure,transform:new T.Matrix4(),
  orientation:new T.Quaternion(),velocity:new V(),spin:new V(),soft:softProps.has(kind),
  fragile:fragileProps.has(kind),wet:['mug','bottle','teapot','vase'].includes(kind)};
 // New wall art has its own slots so existing belongings keep their save IDs.
 const artCount=w.props.filter(p=>p.wallArt===true).length,clockCount=w.props.filter(p=>p.wallArt==='clock').length;
 const slot=extraSlot??(wallArt==='clock'?'clock-'+clockCount:wallArt?'wall-'+artCount:w.props.length-artCount-clockCount-(w.extraProps||0));
 b.key=(w.cellarId||flat?.id)+':'+slot+':'+kind;
 if(!w.cellarId)b.recipe={kind,draw,x:ox,z:oz,a:angle,home,timber,cloth,state:home.r.state(),mountYaw};
 movingParts(b,draw,null);
 if(!measureProp(b))return;
 b.mass=b.soft?.32:Math.min(3,.19+b.half.lengthSq()*6);
 b.controls=w.actions.slice(first);
 for(const d of b.controls){d.owner=b;d.anchor=d.point.clone()}
 b.lamps=w.lights.slice(lights).map(l=>({l,anchor:new V(l.x,l.y,l.z)}));
 w.props.push(b);
 if(extraSlot)w.extraProps=(w.extraProps||0)+1;
 return b;
}
function propPose(b){
 // Let the food settle onto the table if its dish is moved or removed.
 if(b.servings&&inside?.moving&&(inside.held===b||inside.moving.has(b)||b.broken)){
  for(const item of b.servings)if(!item.touched&&propOpen(item)){
   item.touched=true;item.age=0;inside.moving.add(item);
  }
  b.servings=null;
 }
 b.itemGroup?.sphere.center.copy(b.point);
 const m=b.transform.makeRotationFromQuaternion(b.orientation);
 const pos=propOffset.copy(b.origin).applyMatrix4(m).negate().add(b.point);
 if(b.broken||b.packed||b===heldWeapon())pos.y-=80;
 m.setPosition(pos);
 for(const {p,start,rest} of b.parts){
  for(let i=0;i<rest.length;i+=16){
   propPiece.fromArray(rest,i).premultiply(m);
   if(p.batch.mat===shade||b.empty&&(b.kind==='mug'&&p.batch.geo===pole&&p.batch.mat!==enamel||b.kind==='bottle'&&p.batch.geo===flaskCap))propPiece.elements[13]-=60;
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
  if(b.broken)l.s=0;
 }
}
const propOffset=new V(),propTurn=new T.Quaternion(),propAxis=new V(),propBasis=new T.Matrix4();
function propOpen(b){return !b.packed&&!b.broken&&(!b.gate||b.gate.on&&b.gate.t>.84)}
const edibleProps=new Set(['sandwich','pirozhok','egg','apple','potato','sausage','cheese','produce','loaf']);
function mealAction(b){
 if(edibleProps.has(b.kind))return 'eat';
 if(b.kind==='mug'||b.drinkable)return 'drink';
 const source=b.imported?decor.imports[b.key]?.source:b.key;
 if(source?.includes(':kitchen-pickles:'))return 'pickles';
 if(!b.imported)return null;
 const stock=publicItems.get(source);
 if(stock?.stock.id!=='shop')return null;
 if(['Milk','Kefir','Lemonade'].includes(stock.name?.[1]))return 'drink';
 if(b.kind==='parcel'||b.kind==='tin'||stock.name?.[1]==='Biscuits')return 'eat';
 return null;
}
function finishMeal(w,b){
 if(b.meal==='drink'){
  for(const t of [0,.16]){
   pulse('sine',320,123,620,.037,.14,t);
   pulse('noise',0,0,840,.028,.16,t);
  }
 }else{
  pulse('noise',0,0,2400,.072,.135);
  pulse('noise',0,0,1100,.039,.19,.093);
 }
 if(b.meal==='eat'){
  w.held=null;target=null;b.packed=true;
  if(b.imported)delete decor.imports[b.key];
  else inventory.removed[b.key]=true;
  delete decor.poses[b.key];delete inventory.temporary[b.key];
  propPose(b);
  if(w===town&&b.stockModel)removeStockModel(b);
 }else{
  b.empty=true;
  if(b.imported&&decor.imports[b.key])decor.imports[b.key].empty=true;
 }
 saveWalk();
}
function grabProp(b){
 if(!propOpen(b)||inside?.seated)return;
 if(b.stock){b=takeStock(b);if(!b)return}
 b.meal=mealAction(b);b.bite=0;
 b.touched=true;b.mounted=false;b.gate=null;b.velocity.setScalar(0);b.spin.setScalar(0);b.orientation.identity();
 b.extent.copy(b.half);(inside||town).moving.delete(b);(inside||town).held=b;
 target=null;if(!fxPlay('cloth',.48,null,1.35))click();
}
function releaseProp(throwIt){
 const w=inside||town,b=w.held;
 if(b.bite){b.bite=0;b.orientation.identity()}
 w.held=null;b.mounted=false;w.moving.add(b);b.age=0;
 if(throwIt&&meleeWeapons[b.kind])melee.trackUntil=time+2.5;
 camera.getWorldDirection(b.velocity).multiplyScalar(throwIt?10/Math.sqrt(1+b.mass):.35);
 b.launched=throwIt;
 if(throwIt){
  b.velocity.y+=1.02;b.spin.set(-6.3,2.1,3.8).multiplyScalar(1/Math.sqrt(1+b.mass));
  if(!fxPlay('swing',.78,null,1.2))pulse('noise',0,0,780,.115,.22);
 }
 target=null;$('hint').textContent='';
}
const mountRay=new V(),mountUp=new V(0,1,0);
function wallMount(b){
 if(!inside?.walls||b.mountYaw==null||inside.held!==b)return null;
 const eye=camera.position,dir=camera.getWorldDirection(mountRay);
 const walls=inside.mountWalls||inside.walls;
 let best=null,nearest=2.35;
 for(const wall of walls){
  const width=wall.r-wall.l,depth=wall.f-wall.b;
  if(Math.min(width,depth)>.25||Math.max(width,depth)<.42||wall.top-wall.y<1.6)continue;
  const axis=width<depth?'x':'z',across=axis==='x'?'z':'x';
  if(Math.abs(dir[axis])<.28)continue;
  const sign=dir[axis]>0?-1:1;
  const plane=axis==='x'?(sign<0?wall.l:wall.r):(sign<0?wall.b:wall.f);
  const t=(plane-eye[axis])/dir[axis];
  if(t<.2||t>=nearest||Math.abs(b.point[axis]-plane)>.95)continue;
  const facing=axis==='x'?sign*Q:sign>0?0:PI;
  const yaw=facing-b.mountYaw,c=Math.abs(Math.cos(yaw)),s=Math.abs(Math.sin(yaw));
  const h=new V(c*b.half.x+s*b.half.z,b.half.y,s*b.half.x+c*b.half.z);
  const p=new V().copy(eye).addScaledVector(dir,t);
  const low=axis==='x'?wall.b:wall.l,high=axis==='x'?wall.f:wall.r;
  const ceiling=flat?inside.ceiling:Math.min(wall.top,inside.ceiling);
  if(p[across]-h[across]<low+.025||p[across]+h[across]>high-.025||p.y-h.y<wall.y+.15||p.y+h.y>ceiling-.12)continue;
  p[axis]=plane+sign*(h[axis]+.027);
  if(!clearHouseView(p))continue;
  const bounds=new T.Box3(p.clone().sub(h),p.clone().add(h)).expandByScalar(.07);
  if(flat&&inside.bays?.some(bay=>bounds.intersectsBox(bay)))continue;
  if(flat&&axis==='z'&&wall.b>5.3&&Math.abs(p.x)<h.x+.7&&p.y-h.y<2.25)continue;
  if(inside.obstacles?.some(o=>o!==wall&&p.x+h.x>o.l&&p.x-h.x<o.r&&p.z+h.z>o.b&&p.z-h.z<o.f&&p.y+h.y>o.y&&p.y-h.y<o.top))continue;
  if(inside.props.some(o=>o!==b&&!o.packed&&!o.broken&&Math.abs(p.x-o.point.x)<h.x+o.extent.x&&Math.abs(p.y-o.point.y)<h.y+o.extent.y&&Math.abs(p.z-o.point.z)<h.z+o.extent.z))continue;
  nearest=t;best={p,yaw};
 }
 return best;
}
function rehangProp(b){
 const mount=wallMount(b);if(!mount)return false;
 inside.held=null;inside.moving.delete(b);b.point.copy(mount.p);
 b.orientation.setFromAxisAngle(mountUp,mount.yaw);b.velocity.setScalar(0);b.spin.setScalar(0);
 b.mounted=b.touched=true;b.launched=false;propSize(b);propPose(b);
 target=null;$('hint').textContent='';click();saveWalk();return true;
}
function propHint(b){
 const key=controlKey('G','X','□'),use=controlKey('E','A','×');
 const meal=b.meal?(b.empty?bi('Пусто','Empty'):controlKey(bi('ЛКМ','LMB'),'RT','R2')+'  '+(b.meal==='drink'?bi('Выпить','Drink'):bi('Съесть','Eat')))+'   /   ':'';
 target=b;
 $('hint').textContent=b===(inside||town).held?meal+
  (meleeWeapons[b.kind]?controlKey(bi('ЛКМ','LMB'),'RT','R2')+'  '+bi('Ударить','Attack')+'   /   ':'')+use+'  '+(wallMount(b)?bi('Повесить на стену','Hang on wall'):bi('Бросить','Throw'))+'   /   '+key+'  '+bi('Опустить','Drop')+'   /   '+controlKey('P','RB','R1')+'  '+bi('Упаковать','Pack'):
  key+'  '+bi('Взять в руки','Pick up')+(b.stock?' · '+itemName(b):'');
}

// Allocate a bounded set of fragments and liquid marks with the room. No
// new mesh, shader or texture is needed at the instant a vessel shatters.
const chipShape=new T.CylinderGeometry(.42,.5,1,4,1,false);
const chipVertices=chipShape.attributes.position;
for(let i=0;i<chipVertices.count;i++){
 const x=chipVertices.getX(i),z=chipVertices.getZ(i);
 chipVertices.setX(i,x<-.1?x*.58:x+z*.27);
 chipVertices.setY(i,chipVertices.getY(i)*(1+.58*z));
}
chipShape.computeVertexNormals();
const chipAngles=new T.Euler(0,0,0,'YXZ');
function propEffects(w){
 w.effects=[];
 for(const liquid of [false,true]){
  const pool=liquid?'drops':'chips';
  const batch={parts:[]},count=liquid?36:96;
  movingParts(batch,()=>{
   for(let j=0;j<count;j++)put(liquid?round:chipShape,enamel,whiteC,0,-60,0,1,1,1);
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
 if(e.liquid)propPiece.makeRotationY(e.a);
 else propPiece.makeRotationFromEuler(chipAngles.set(e.tilt,e.a,0,'YXZ'));
 propPiece.scale(e.size).setPosition(pos).toArray(p.matrices,i);
 p.slot=p.sunSlot=-1;p.batch.dirty=true;
}
// Use the largest solid piece for the outer glaze, with light fracture edges.
function shardColour(b){
 let colour=0x94afba,largest=0;
 for(const {p,start,rest} of b.parts){
  if(p.batch.mat===shade||p.batch.mat===halo||p.batch.mat===bulb)continue;
  for(let i=0;i<rest.length;i+=16){
   const volume=Math.abs(propPiece.fromArray(rest,i).determinant());
   if(volume<=largest)continue;
   largest=volume;
   const k=(start+i)/16*3,c=p.colors;
   colour=(Math.round(c[k]*255)<<16)|(Math.round(c[k+1]*255)<<8)|Math.round(c[k+2]*255);
  }
 }
 return colour;
}
function scatter(b,liquid){
 if(!inside)refreshPropObstacles();
 const pool=liquid?(inside||town).drops:(inside||town).chips,r=rng('debris',pool.cursor,b.kind,time);
 const colour=liquid?0:shardColour(b),force=Math.min(1.6,b.velocity.length()*.14);
 for(let j=0;j<(liquid?9:16);j++){
  const e=pool.items[pool.cursor++%pool.items.length],s=.023+r()*.053;
  e.pos.copy(b.point);e.v.set((r()-.5)*3,r()*1.87,(r()-.5)*3);
  if(liquid)e.v.multiplyScalar(j<4?.19:.74);
  e.a=r()*PI;e.live=true;e.blood=false;e.scale=j<4?.26+r()*.17:.064+r()*.085;
  e.size.set(s,liquid?s:.017,s*.62);
  if(!liquid){
   const width=Math.min(.18,Math.max(.092,b.radius))*(j<5?.78+r()*.4:.26+r()*.47);
   e.size.set(width,.009+r()*.012,width*(.44+r()*.55));
   e.tilt=r()*PI;e.spin=(r()-.5)*35;e.age=0;
   e.v.multiplyScalar(.72+force*.84).addScaledVector(b.velocity,.22);
   e.v.y=Math.min(3.6,.38+r()*(1.45+force)+Math.max(0,b.velocity.y)*.1);
  }
  const color=liquid?(b.kind==='mug'||b.kind==='teapot'?0x69412a:0x719398):
   j%3===0?0xfff6df:b.kind==='plant'?(j%2?0x995130:0x587543):j%4===0?0x87b2bd:colour;
  const n=e.i/16*3;
  e.p.colors[n]=(color>>16)/255;e.p.colors[n+1]=(color>>8&255)/255;e.p.colors[n+2]=(color&255)/255;
  fragmentPose(e);
 }
}
function tumbleChip(w,e,dt){
 const p=e.pos,v=e.v,h=e.size.y*.55;
 const steps=Math.max(1,Math.ceil((v.length()+.55)*dt/.04)),t=dt/steps;
 e.age+=dt;
 for(let k=0;k<steps;k++){
  const x=p.x,y=p.y,z=p.z;
  v.y-=9.81*t;p.addScaledVector(v,t);
  let floor=(w===town?groundLevel(p.x,p.z):w.base||0)+.031;
  let roof=w.ceiling;
  for(const o of w.obstacles){
   if(p.x<o.l||p.x>o.r||p.z<o.b||p.z>o.f)continue;
   if(y>=o.top-.002){floor=Math.max(floor,o.top);continue}
   if(y<=o.y+.002){roof=Math.min(roof,o.y);continue}
   if(x<o.l||x>o.r){p.x=x;v.x*=-.42}
   else if(z<o.b||z>o.f){p.z=z;v.z*=-.42}
  }
  if(p.y+h>roof){p.y=roof-h;v.y=-Math.abs(v.y)*.32}
  if(p.y<=floor+h){
   p.y=floor+h;
   const bounce=v.y<-.86&&e.age<3;
   v.y=bounce?-v.y*.34:0;
   const drag=bounce?.67:Math.exp(-10*t);
   v.x*=drag;v.z*=drag;e.spin*=drag;
   if(!bounce){
    e.tilt=0;
    if(v.x*v.x+v.z*v.z<.0064||e.age>4){e.live=false;break}
   }
  }
  if(v.y)e.tilt+=e.spin*t;
  e.a+=e.spin*t*.53;
 }
 fragmentPose(e);
}
function updateFragments(w,dt){
 for(const e of w.effects){
  if(!e.live)continue;
  if(!e.liquid){tumbleChip(w,e,dt);continue}
  const old=e.pos.y,oldX=e.pos.x,oldZ=e.pos.z;
  e.v.y-=10*dt;e.pos.addScaledVector(e.v,dt);
  let y=(w===town?groundLevel(e.pos.x,e.pos.z):w.base||0)+.035;
  for(const o of w.obstacles){
   if(e.pos.x<o.l||e.pos.x>o.r||e.pos.z<o.b||e.pos.z>o.f)continue;
   if(o.top<=old+.015)y=Math.max(y,o.top+.008);
   else if(o.y<e.pos.y){
    if(e.blood&&(oldX<o.l||oldX>o.r||oldZ<o.b||oldZ>o.f)){
     e.live=false;e.a=0;
     if(oldX<o.l||oldX>o.r){
      e.pos.x=oldX<o.l?o.l-.003:o.r+.003;e.size.set(.007,e.scale,e.scale*.72);
     }else{
      e.pos.z=oldZ<o.b?o.b-.003:o.f+.003;e.size.set(e.scale*.72,e.scale,.007);
     }
     break;
    }
    e.pos.x=oldX;e.pos.z=oldZ;e.v.x=e.v.z=0;
   }
  }
  if(e.pos.y<=y){
   e.pos.y=y;e.live=false;
   if(e.liquid)e.size.set(e.scale,.007,e.scale*.64);
  }
  fragmentPose(e);
 }
}
function hitProp(b,speed){
 if(b.broken||speed<1.17)return;
 if(b.soft){if(fxEnabled())fxProp(b,speed,false);return}
 const shatter=b.fragile&&speed>4.65;
 if(shatter){
  b.broken=true;scatter(b,false);
  if(fxEnabled())fxProp(b,speed,true);
  else{
   for(const f of [1710,2560,4140])pulse('sine',f,f*.87,6000,.052,.32,f/40000);
   pulse('noise',0,0,6200,.23,.27);
  }
 }else if(time-(b.soundAt??-1)>.14){
  if(fxEnabled())fxProp(b,speed,false);
  else{
   pulse('triangle',b.mass>1?142:365,67,1400,.09,.13);
   pulse('noise',0,0,960,.11,.08);
  }
  b.soundAt=time;
 }
 if(b.wet&&!b.empty&&(speed>3.1||shatter))spillProp(b);
}
function spillProp(b){
 b.empty=true;scatter(b,true);
 if(!fxPlay('spill',.86,b.point))pulse('noise',0,0,2600,.11,.44);
}

function setupProps(w,H){
 w.ceiling=H;w.moving=new Set();
 w.obstacles=w.boxes.map(o=>o.propTop?{...o,top:o.propTop}:o);
 for(const [l,r,b,f,top] of [
  [4.52,4.71,-4.93,-4.17,.944],[5.29,6.39,-4.93,-4.17,.944],
  [4.71,5.29,-4.93,-4.74,.944],[4.71,5.29,-4.35,-4.17,.944],[4.71,5.29,-4.74,-4.35,.9],[6.4,7.29,-4.95,-4.09,1.04],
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
  v[axis]=speed<1.12?0:speed*side*(b.soft?.07:b.kind==='basketball'?.78:.32);
  b.spin.multiplyScalar(.62);
 }
 if(axis==='y'&&side>0){
  v.x*=.8;v.z*=.8;b.grounded=true;
 }
}
// Substeps are short enough for a flying book to hit a thin partition.
function resolveProp(w,b,held){
 const p=b.point,h=b.extent;
 const ground=(w===town?groundLevel(p.x,p.z):w.base||0)+.031;
 if(p.y-h.y<ground)propContact(b,'y',1,ground+h.y-p.y,held);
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
 if(b.launched&&projectileHit(p,b.radius,b.velocity,meleeWeapons[b.kind]?b.kind:null)){
  b.launched=false;hitProp(b,b.velocity.length());b.velocity.multiplyScalar(-.19);
  return;
 }
 if(w===town&&b.launched&&b.velocity.lengthSq()>9&&strikeStockWithProp(b))b.launched=false;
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
  if(other.fragile&&!b.soft){
   hitProp(other,speed*.78);
   if(other.broken){propPose(other);w.moving.delete(other)}
  }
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
 if(!(inside||town).props||inside?.seated||dx*dx+dz*dz<.000001)return;
 const chips=(inside||town).chips;
 if(chips?.cursor)for(const e of chips.items){
  if(e.live||e.age==null||Math.abs(e.pos.y-player.y)>.13)continue;
  const x=e.pos.x-player.x,z=e.pos.z-player.z;
  if(x*dx+z*dz<=0||x*x+z*z>.065)continue;
  e.live=true;e.age=0;e.spin=12;
  e.v.set(dx,0,dz).normalize().multiplyScalar(.85+e.size.x*4);
  e.v.y=.47;
 }
 if(!inside?.props)return;
 for(const b of inside.props){
  if(b===inside.held||b.packed||b.broken||b.gate||b.point.y>player.y+.32||b.point.y<player.y-.1||inside.moving.has(b))continue;
  const x=b.point.x-player.x,z=b.point.z-player.z;
  if(x*dx+z*dz<=0||x*x+z*z>(b.radius+.195)**2)continue;
  b.velocity.set(dx,0,dz).normalize().multiplyScalar(1.37/(.55+b.mass));
  b.spin.set(b.velocity.z,1,-b.velocity.x).multiplyScalar(3);
  b.touched=true;b.velocity.y=.46;b.age=0;inside.moving.add(b);
 }
}
const holdGoal=new V();
function refreshPropObstacles(){
 if(town.propCenter.distanceToSquared(player)<=4)return;
 town.propCenter.copy(player);
 town.obstacles=town.boxes.filter(o=>o.l<player.x+16&&o.r>player.x-16&&o.b<player.z+16&&o.f>player.z-16).map(o=>o.propTop==null?o:{...o,top:o.propTop});
}
function updateProps(w,dt){
 if(!w?.props||!dt)return;
 const held=w.held;
 if(w===town&&(held||w.moving.size))refreshPropObstacles();
 let raise=0;
 if(held?.bite){
  held.bite+=dt;
  raise=smooth(0,.35,held.bite)*(1-smooth(.53,.9,held.bite));
  propAxis.set(1,0,0).applyQuaternion(camera.quaternion);
  held.orientation.setFromAxisAngle(propAxis,raise*(held.meal==='drink'?1.05:.24));
  if(held.bite>=.39&&!held.empty)finishMeal(w,held);
  if(held.bite>=.9)held.bite=0;
 }
 if(w.held){
  camera.getWorldDirection(holdGoal).multiplyScalar(mix(meleeWeapons[held.kind]?.55:1.09+held.radius,.243+held.radius,raise)).add(camera.position);
  holdGoal.y-=.136-.071*raise;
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
  b.mounted=false;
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
