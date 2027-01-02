// First-person strikes share the glove catalogue and a single near-field pass.
const strike={age:0,duration:0,kick:false,view:null,hit:false};
function canStrike(){
 return !playerFall&&active&&selectedMode&&!intro&&!fading&&!tool&&!lift&&!windowFall&&!riding&&!driving&&
  !inside?.seated&&!blow&&!detained()&&!finale()&&story.step!=='ashes'&&!canLaunch();
}
function startStrike(kick){
 if(!canStrike()||strike.duration)return;
 strike.weapon=kick?null:heldWeapon();
 strike.kick=kick;strike.duration=kick?.59:strike.weapon?meleeWeapons[strike.weapon.kind].duration:.37;strike.age=0;strike.hit=false;
 if(!fxPlay('swing',strike.weapon?1:.76,null,kick?.83:strike.weapon?1.12:1.55))
  pulse('noise',0,0,kick?530:1100,.065,kick?.22:.13);
 padRumble(kick?85:55,kick?.08:.035,kick?.13:.10);
}
function strikeClear(x,y,z){
 const p=camera.position,dx=x-p.x||1e-7,dy=y-p.y||1e-7,dz=z-p.z||1e-7;
 for(const o of (inside?.walls||inside?.boxes||town.boxes)){
  if(p.x<o.l-2.5||p.x>o.r+2.5||p.z<o.b-2.5||p.z>o.f+2.5)continue;
  const a=(o.l-p.x)/dx,b=(o.r-p.x)/dx,c=(o.b-p.z)/dz,d=(o.f-p.z)/dz;
  const e=(o.y-p.y)/dy,f=((o.propTop??o.top)-p.y)/dy;
  const entry=Math.max(Math.min(a,b),Math.min(c,d),Math.min(e,f));
  if(entry>0&&entry<.96&&entry<Math.min(Math.max(a,b),Math.max(c,d),Math.max(e,f)))return false;
 }
 return true;
}
function strikeContact(kick,weapon=null){
 const p=camera.position,w=inside||town,dir=camera.getWorldDirection(new V());
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),reach=weapon?meleeWeapons[weapon.kind].reach:kick?1.95:1.55+.33*Math.max(0,-dir.y);
 let best=Infinity,victim=null,kind='',limb=0,point=null;
 function aim(b,type,x,y,z,r){
  const a=x-p.x,h=y-p.y,c=z-p.z,forward=a*fx+c*fz;
  if(forward<-.08||forward>reach+r||Math.abs(h)>2.1)return;
  const along=a*dir.x+h*dir.y+c*dir.z;
  const miss=Math.sqrt(Math.max(0,a*a+h*h+c*c-along*along));
  const sweep=kick&&forward>.04&&forward<1.32+r&&Math.abs(a*fz-c*fx)<r+.18&&y<player.y+.85&&y>player.y-.18;
  if(!sweep&&(along<0||along>reach+r||miss>r+.18))return;
  const score=weapon?Math.max(0,along-r)+miss:Math.min(sweep?.77:Infinity,miss/(r+.18))+Math.max(0,forward-r)*.42;
  if(score>=best||type==='resident'&&!strikeClear(x,y,z))return;
  if(type==='item'&&inside&&!clearHouseView(b.point))return;
  best=score;victim=b;kind=type;
 }
 if(contacts.world===w)for(let i=0;i<contacts.count;i++){
  const b=contacts.near[i],d=Math.hypot(b.x-p.x,b.z-p.z);
  if(d>reach+(weapon?.9:.35)||Math.abs(b.floor-player.y)>.82||contacts.falls.get(b.id)?.age<2.96)continue;
  if(weapon){
   if(!b.tracked)continue;
   const depth=traceWeapon(b,p,dir,reach,.026);
   const h=melee.hit;
   if(depth<best&&strikeClear(h.x,h.y,h.z)){
    best=depth;victim=b;kind='resident';limb=melee.cut;point=h.clone();
   }
   continue;
  }
  const y=Math.min(b.top-.11,Math.max(b.floor+.28,p.y+dir.y*d/Math.max(.15,Math.hypot(dir.x,dir.z))));
  aim(b,'resident',b.x,y,b.z,.29);
 }
 if(!inside)for(const b of snowPlay.balls){
  if(b!==snowPlay.held)aim(b,'snow',b.p.x,b.p.y,b.p.z,b.r);
 }
 for(const b of w.props||[]){
  if(b===w.held||!propOpen(b)||b.point.distanceToSquared(p)>(reach+.45)**2)continue;
  aim(b,'item',b.point.x,b.point.y,b.point.z,b.radius);
 }
 if(!inside){
  look.copy(dir);const stock=stockFocus(reach+.32);
  if(stock)aim(stock,'item',stock.point.x,stock.point.y,stock.point.z,stock.radius);
 }
 if(!victim)return;
 padRumble(kick?120:weapon?100:75,kick?.31:weapon?.24:.16,kick?.36:weapon?.32:.26);
 if(kind==='resident'){
  if(weapon)weaponImpact(victim,weapon.kind,point,fx,fz,limb);
  else knockDown(victim,fx,fz,kick?6.6:4.65,kick);
  return;
 }
 if(kind==='snow'){
  snowBurst(victim.p);removeSnowball(victim);return;
 }
 const b=victim.stock?takeStock(victim):victim;
 if(!b)return;
 b.gate=null;b.touched=true;b.age=0;b.launched=true;
 const power=(kick?11:7)/Math.sqrt(1+b.mass*.55);
 b.velocity.set(fx*power,Math.max(kick?3.2:1.48,dir.y*power),fz*power);
 b.spin.set(fz*9,3,-fx*9);
 hitProp(b,kick?8:5.1);
 if(b.broken)propPose(b);else w.moving.add(b);
 if(target===victim||target?.owner===victim){target=null;$('hint').textContent=''}
}
function updateStrike(dt){
 if(!strike.duration)return;
 if(!canStrike()||strike.weapon&&strike.weapon!==heldWeapon()){strike.duration=0;return}
 strike.age+=dt;
 const contact=strike.weapon?meleeWeapons[strike.weapon.kind].contact:.38;
 if(!strike.hit&&strike.age>=strike.duration*contact){
  strike.hit=true;strikeContact(strike.kick,strike.weapon);
 }
 if(strike.age>=strike.duration)strike.duration=0;
}

// Grip position, shaft direction and cutting edge in camera space. Each attack
// has a ready pose, a wind-up, contact, follow-through and return to the ready pose.
const weaponMotions={
 knife:{support:0,poses:[
  [0,[.25,-.25,-.43],[-.25,.25,-.94],[0,-1,0]],
  [.25,[.34,-.24,-.31],[.18,.19,-.96],[0,-1,0]],
  [meleeWeapons.knife.contact,[.065,-.075,-.77],[-.075,.07,-1],[0,-1,0]],
  [.60,[.035,-.10,-.82],[-.12,-.12,-1],[0,-1,0]],
  [1,[.25,-.25,-.43],[-.25,.25,-.94],[0,-1,0]]
 ]},
 axe:{support:.29,poses:[
  [0,[.25,-.30,-.60],[-.16,.83,-.53],[1,-.25,0]],
  [.30,[.35,.24,-.48],[.18,.86,.48],[0,0,-1]],
  [meleeWeapons.axe.contact,[.12,-.045,-.64],[-.12,.06,-1],[0,-1,0]],
  [.68,[-.10,-.38,-.60],[-.24,-.82,-.52],[0,.1,-1]],
  [1,[.25,-.30,-.60],[-.16,.83,-.53],[1,-.25,0]]
 ]},
 hockeyStick:{support:.48,poses:[
  [0,[.31,-.34,-.60],[-.56,.20,-.81],[0,-1,0]],
  [.27,[.38,-.16,-.50],[.91,.09,-.40],[0,-1,0]],
  [meleeWeapons.hockeyStick.contact,[.15,-.16,-.58],[-.10,.10,-1],[0,-1,0]],
  [.69,[-.25,-.24,-.47],[-.94,-.14,-.24],[0,-1,0]],
  [1,[.31,-.34,-.60],[-.56,.20,-.81],[0,-1,0]]
 ]}
};
function prepareWeaponMotions(){
 const x=new V(),y=new V(),z=new V(),basis=new T.Matrix4(),roll=new V(1,0,0);
 const motions={};
 for(const [kind,motion] of Object.entries(weaponMotions)){
  motions[kind]={support:motion.support,poses:motion.poses.map(([t,pos,direction,edge])=>{
   // The right glove is mirrored along X; its weapon's shaft points along local -X.
   x.fromArray(direction).normalize().negate();
   y.fromArray(edge).addScaledVector(x,-y.dot(x)).normalize();z.crossVectors(x,y);
   const rotation=new T.Quaternion().setFromRotationMatrix(basis.makeBasis(x,y,z));
   rotation.multiply(new T.Quaternion().setFromAxisAngle(roll,2.69));
   return {t,pos:new V().fromArray(pos),rotation};
  })};
 }
 return motions;
}
function stretchSleeve(arm,stretch){
 if(arm.scale.y===stretch)return;
 arm.scale.y=stretch;
 for(const mesh of arm.children)if(mesh.material!==gloveKit.sleeve)mesh.scale.y=1/stretch;
}
function weaponSleeve(view,grip,forearm,shoulderX,mirror,carrying=false){
 const {axis,toward,inverse}=view;
 toward.set(shoulderX,-.50,.10).sub(grip.position);
 const stretch=carrying?Math.max(1,Math.sqrt(Math.max(0,(toward.length()/grip.scale.y)**2-155**2))/275):1;
 stretchSleeve(forearm,stretch);
 const sleeveAxis=carrying?view.carryAxis.set(0,-275*stretch,155).normalize():axis;
 toward.normalize();
 toward.applyQuaternion(inverse.copy(grip.quaternion).invert());
 toward.x*=mirror;forearm.quaternion.setFromUnitVectors(sleeveAxis,toward);
}
function weaponPose(view,kind,t){
 const {hand,arm,second,secondArm,toward,motions,opposite}=view;
 const {poses,support}=motions[kind];
 let i=1;
 while(i<poses.length-1&&t>poses[i].t)i++;
 const a=poses[i-1],b=poses[i],u=sat((t-a.t)/(b.t-a.t));
 // Accelerate into contact, then carry the momentum through before settling.
 const k=i===2?u*u:i===3?1-(1-u)*(1-u):smooth(0,1,u);
 hand.position.lerpVectors(a.pos,b.pos,k);hand.quaternion.slerpQuaternions(a.rotation,b.rotation,k);
 weaponSleeve(view,hand,arm,.40,-1);
 second.visible=!!support;
 if(support){
  // Keep the supporting hand attached to the shaft throughout the entire swing.
  toward.set(-support,0,0).applyQuaternion(hand.quaternion);
  second.position.copy(hand.position).add(toward);
  second.quaternion.copy(hand.quaternion).multiply(opposite);
  weaponSleeve(view,second,secondArm,-.42,1);
 }
}
// Position the existing grips against the carried item's actual camera-space
// bounds. Small objects use the right hand; larger ones use both hands.
function carryPose(view,prop,snow){
 const {hand,arm,second,secondArm,carryCenter}=view;
 camera.worldToLocal(carryCenter.copy(snow?snow.p:prop.point));
 let width,height,depth;
 if(snow)width=height=depth=snow.r;
 else{
  const {x,y,z}=prop.extent||prop.half,e=camera.matrixWorldInverse.elements;
  width=Math.abs(e[0])*x+Math.abs(e[4])*y+Math.abs(e[8])*z;
  height=Math.abs(e[1])*x+Math.abs(e[5])*y+Math.abs(e[9])*z;
  depth=Math.abs(e[2])*x+Math.abs(e[6])*y+Math.abs(e[10])*z;
 }
 const size=Math.max(width,height,depth),large=size>.32;
 second.visible=size>.19;
 function grip(model,sleeve,side){
  const dx=Math.max(.025,width*(large?.5:.67))*side,dy=-height*(large?.19:.60);
  const front=snow?Math.sqrt(Math.max(0,snow.r**2-dx*dx-dy*dy)):depth*.80;
  model.position.set(carryCenter.x+dx,carryCenter.y+dy-.015,Math.min(-.20,carryCenter.z+front+.025));
  // Large snowballs and furniture can fill the view. Keep the grasp on the
  // visible part of their near face without moving the carried object itself.
  if(large){
   const h=-model.position.z*Math.tan(camera.fov*PI/360)*.84,w=h*camera.aspect;
   model.position.x=Math.max(carryCenter.x-width,Math.min(carryCenter.x+width,Math.max(-w,Math.min(w,model.position.x))));
   model.position.y=Math.max(carryCenter.y-height,Math.min(carryCenter.y+height,Math.max(-h,Math.min(h,model.position.y))));
  }
  model.rotation.set(-.58,.18*side,.61*side,'YXZ');
  weaponSleeve(view,model,sleeve,.4*side,-side,true);
 }
 grip(hand,arm,1);
 if(second.visible)grip(second,secondArm,-1);
}
function makeStrikeView(){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(61,1,.035,3.2);
 const key=new T.DirectionalLight(0xffebce,2.1);key.position.set(-2,3,1);
 scene.add(key,new T.HemisphereLight(0xe4f0ff,0xa59383,1.4));
 const {hand,arm}=wheelGrip(scene,1);
 arm.rotation.x=.58;hand.scale.multiplyScalar(1.13);
 const {hand:second,arm:secondArm}=wheelGrip(scene,-1);
 second.scale.multiplyScalar(1.13);
 const boot=new T.Group();scene.add(boot);
 const leather=new T.MeshStandardMaterial({color:0x382d27,roughness:.65});
 const sole=new T.MeshStandardMaterial({color:0x191818}),thread=new T.MeshStandardMaterial({color:0x887259});
 function detail(geo,mat,x,y,z,sx,sy,sz){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);boot.add(m);return m;
 }
 const oval=new T.SphereGeometry(.5,16,10),block=new T.BoxGeometry();
 detail(oval,sole,0,-.055,-.075,.15,.06,.33);
 detail(oval,leather,0,-.022,-.096,.143,.115,.294);
 detail(oval,leather,0,.026,-.008,.135,.215,.17);
 detail(oval,sole,0,.107,0,.149,.061,.16);
 detail(oval,leather,0,.04,-.069,.102,.164,.083).rotation.x=.23;
 for(let j=0;j<5;j++)for(const s of [-1,1]){
  const m=detail(block,thread,0,.003+j*.018,-.119+j*.004,.077,.005,.006);
  m.rotation.z=s*.28;
 }
 const cloth=new T.MeshStandardMaterial({color:0x354046,roughness:1});
 detail(oval,cloth,0,.357,.031,.186,.56,.17).rotation.x=.14;
 for(let j=0;j<3;j++)detail(oval,cloth,0,.14+j*.043,.004+j*.006,.15+j*.009,.086,.165).rotation.x=.12;
 const weapons=weaponGrips(hand,block);
 return {scene,eye,hand,arm,second,secondArm,boot,key,weapons,motions:prepareWeaponMotions(),
  axis:new V(0,-275,155).normalize(),toward:new V(),inverse:new T.Quaternion(),carryCenter:new V(),carryAxis:new V(),
  opposite:new T.Quaternion().setFromAxisAngle(new V(0,1,0),PI)};
}
function drawStrike(){
 const weapon=heldWeapon(),prop=(inside||town).held,snow=snowPlay.held;
 const carrying=!weapon&&!!(prop||snow)&&canStrike();
 if(!strike.duration&&!carrying&&(!weapon||!canStrike()))return;
 const view=strike.view??=makeStrikeView(),{scene,eye,hand,arm,second,boot,key,weapons}=view;
 const t=strike.duration?strike.age/strike.duration:0,u=smooth(.08,.42,t)*(1-smooth(.44,1,t));
 const up=smooth(0,.27,t)*(1-smooth(.58,1,t));
 const kicking=!!strike.duration&&strike.kick;
 hand.visible=!kicking||carrying;boot.visible=kicking;second.visible=false;
 for(const kind in weapons)weapons[kind].visible=kind===weapon?.kind;
 if(kicking){
  boot.position.set(.16-.105*u,-.62+.24*up+.16*u,-.31-.38*u);
  boot.rotation.set(2.73-.86*u,.19-.09*u,-.075);
 }
 if(carrying){
  carryPose(view,prop,snow);
 }else if(!kicking&&weapon){
  weaponPose(view,weapon.kind,t);
 }else if(!kicking){
  stretchSleeve(arm,1);
  arm.rotation.set(.58,0,0);
  hand.position.set(.245-.199*u,-.37+.21*up+.127*u,-.27-.265*u);
  hand.rotation.set(-.51-.32*u,.12+.17*u,.63-.23*u,'YXZ');
 }
 eye.fov=carrying?camera.fov:61;eye.aspect=camera.aspect;eye.updateProjectionMatrix();key.intensity=2.1-U.night.value*1.1;
 renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,eye);renderer.autoClear=true;
}
