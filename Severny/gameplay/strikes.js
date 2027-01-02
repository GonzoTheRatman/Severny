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
 pulse('noise',0,0,kick?530:1100,.065,kick?.22:.13);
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
 if(!strike.hit&&strike.age>=strike.duration*.38){
  strike.hit=true;strikeContact(strike.kick,strike.weapon);
 }
 if(strike.age>=strike.duration)strike.duration=0;
}
function makeStrikeView(){
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(61,1,.015,2);
 const key=new T.DirectionalLight(0xffebce,2.1);key.position.set(-2,3,1);
 scene.add(key,new T.HemisphereLight(0xe4f0ff,0xa59383,1.4));
 const {hand,arm}=wheelGrip(scene,1);
 arm.rotation.x=.58;hand.scale.multiplyScalar(1.13);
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
 return {scene,eye,hand,arm,boot,key,weapons,axis:new V(0,-275,155).normalize(),toward:new V(),inverse:new T.Quaternion()};
}
function drawStrike(){
 const weapon=heldWeapon();
 if(!strike.duration&&(!weapon||!canStrike()))return;
 const {scene,eye,hand,arm,boot,key,weapons,axis,toward,inverse}=strike.view??=makeStrikeView();
 const t=strike.duration?strike.age/strike.duration:0,u=smooth(.08,.42,t)*(1-smooth(.44,1,t));
 const up=smooth(0,.27,t)*(1-smooth(.58,1,t));
 const kicking=!!strike.duration&&strike.kick;
 hand.visible=!kicking;boot.visible=kicking;
 for(const kind in weapons)weapons[kind].visible=kind===weapon?.kind;
 if(kicking){
  boot.position.set(.16-.105*u,-.62+.24*up+.16*u,-.31-.38*u);
  boot.rotation.set(2.73-.86*u,.19-.09*u,-.075);
 }else if(weapon){
  const wind=up*(1-u),knife=weapon.kind==='knife';
  hand.position.set(.224-.17*u+.045*wind,-.145+.063*up+.047*u,-.405-.155*u+.05*wind);
  hand.rotation.set((knife?-.96:-.82)+.23*wind-.74*u,-.04+.04*u,-1.86+.36*u,'YXZ');
  // Roll the wrist around the handle and keep the sleeve pointing off screen.
  hand.rotateX(2.69);
  toward.set(.28+.25*u,-.82,.54+.21*u).normalize().applyQuaternion(inverse.copy(hand.quaternion).invert());
  toward.x*=-1;arm.quaternion.setFromUnitVectors(axis,toward);
 }else{
  arm.rotation.set(.58,0,0);
  hand.position.set(.245-.199*u,-.37+.21*up+.127*u,-.27-.265*u);
  hand.rotation.set(-.51-.32*u,.12+.17*u,.63-.23*u,'YXZ');
 }
 eye.aspect=camera.aspect;eye.updateProjectionMatrix();key.intensity=2.1-U.night.value*1.1;
 renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,eye);renderer.autoClear=true;
}
