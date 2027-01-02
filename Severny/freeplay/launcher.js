// The unmarked cache, projectile and blast exist only in Freeplay.
const launcher={found:false,armed:false,cache:new V(-38,1.08,147.45),shot:null,blast:null,fireAge:Infinity};
function outsideOnFoot(){
 return selectedMode==='free'&&!balconyVisit&&!windowFall&&!inside&&!driving&&!riding&&!tool&&!fading;
}
function canLaunch(){
 if(!outsideOnFoot()||!launcher.armed||town.held||snowPlay.held||playerFall)return false;
 for(const s of sitesById.values())if(!siteRange(s))return false;
 return true;
}
function canRebuildHere(){
 return outsideOnFoot()&&(!target||target.type==='waiting'||target.site?.down);
}
function cacheNearby(){
 return outsideOnFoot()&&!launcher.found&&player.distanceTo(launcher.cache)<2.5;
}
function claimLauncher(){
 launcher.found=launcher.armed=true;click();saveRoam();
}
function launcherGrips(gun){
 const grips=new T.Group();gun.add(grips);
 const right=wheelGrip(grips,1),left=wheelGrip(grips,-1);
 right.hand.position.set(.028,-.135,.015);right.hand.rotation.set(0,0,Q);
 left.hand.position.set(-.065,-.095,-.34);left.hand.rotation.set(-.25,-Q,-.52);
 for(const {hand} of [right,left])hand.scale.multiplyScalar(1.25);
 grips.add(new T.HemisphereLight(0xffeddb,0x939ab4,1.51));
 grips.visible=false;return grips;
}
function createLauncher(){
 const gun=new T.Group();
 function part(geo,c,x,y,z,w,h,d){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));
  m.position.set(x,y,z);m.scale.set(w,h,d);
  if(geo===pole)m.rotation.x=Q;
  gun.add(m);return m;
 }
 const black=0x202627,brass=0xb48c51;
 part(pole,0x535f3b,0,0,0,.165,1.22,.165);
 for(const z of [-.61,-.54,-.27,.1,.25,.52])
  part(pole,z===-.54?brass:black,0,0,z,.187,.041,.187);
 part(pole,black,0,0,.56,.25,.21,.25);
 part(pole,0x827350,0,0,.24,.188,.29,.188);
 part(cube,black,0,-.116,0,.058,.176,.092).rotation.x=.26;
 part(cube,black,0,.102,-.21,.04,.1,.033);
 part(cube,black,0,.14,-.21,.097,.012,.033);
 part(cube,0xe05a2e,0,.16,-.21,.015,.029,.015);
 part(cube,brass,-.083,0,-.06,.01,.063,.17);
 for(let i=0;i<5;i++)part(cube,black,-.09,0,-.11+.024*i,.012,.042,.009);
 launcher.grips=launcherGrips(gun);
 scene.add(gun);launcher.model=gun;gun.visible=false;
 const missile=new T.Mesh(round,new T.MeshBasicMaterial({color:new T.Color(8,3,.43)}));
 scene.add(missile);launcher.missile=missile;missile.visible=false;
}
function launch(){
 if(!canLaunch()||launcher.shot||launcher.blast)return;
 const ray=new T.Ray(camera.position.clone(),camera.getWorldDirection(new V()));
 const bounds=new T.Box3(),hit=new V();
 let distance=ray.direction.y<0?Math.min(450,-ray.origin.y/ray.direction.y):450,site=null;
 function aimAt(s,x,z,w,d,h){
  bounds.min.set(x-w,0,z-d);bounds.max.set(x+w,h,z+d);
  if(!ray.intersectBox(bounds,hit))return;
  const range=hit.distanceTo(ray.origin);
  if(range<distance){distance=range;site=s}
 }
 for(const s of sitesById.values()){
  if(s.down)continue;
  if(s.id==='station'){
   aimAt(s,-100,-266,33,16,34);aimAt(s,-40,-266,27,16,17);
   aimAt(s,-100,-266,14,14,51);aimAt(s,-58,-273,2.4,2.4,78);
  }else if(s.id==='school'){
   aimAt(s,35.5,294,23.5,9,12);aimAt(s,30,271.5,18,13.5,9);
  }else aimAt(s,s.x,s.z,s.w,s.d,siteHeight(s));
 }
 launcher.shot={ray,distance,site,travel:0};
 launcher.fireAge=0;
 padRumble(240,.46,.54);
 pulse('noise',0,0,1000,.19,.56);pulse('sine',180,60,520,.17,.34);
}
function startBlast(p,site){
 if(site){collapse(site);saveRoam()}
 if(!launcher.cloud){
  const cloud=new T.InstancedMesh(mound,new T.MeshBasicMaterial(),126);
  cloud.frustumCulled=false;scene.add(cloud);launcher.cloud=cloud;
  const ring=new T.Mesh(new T.RingGeometry(.94,1,96),
   new T.MeshBasicMaterial({color:0xffe6c3,transparent:true,side:T.DoubleSide,depthWrite:false}));
  ring.rotation.x=-Q;scene.add(ring);launcher.ring=ring;
 }
 launcher.blast={p,t:0,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches};
 if(fxPlay('blast',1.2))return;
 pulse('noise',0,0,610,.36,2.7);pulse('sine',98,23,320,.31,2.15);
 for(let i=0;i<4;i++)pulse('noise',0,0,210+i*75,.13,2.4,.15+i*.32);
}
function bloomCloud(dt){
 const {blast:b,cloud,ring}=launcher,{p,reduce}=b;
 const t=b.t+=dt;
 cloud.visible=ring.visible=t<5.4;
 if(!cloud.visible){launcher.blast=null;return}
 const rise=smooth(0,3.8,t),expand=smooth(0,.68,t),fade=1-smooth(3.2,5.4,t);
 ring.position.set(p.x,.42,p.z);ring.scale.setScalar(1+64*t);ring.material.opacity=.7*(1-smooth(0,1.7,t));
 const r=rng('plume'),mat=new T.Matrix4(),color=new T.Color();
 const fire=new T.Color(9,3.6,.6),ember=new T.Color(2,.26,.035),smoke=new T.Color(.078,.066,.059);
 for(let i=0;i<cloud.count;i++){
  const a=i*2.4+t*.19,u=r(),v=r();
  let radius,y,size;
  if(i<52){ // rolling mushroom cap
   radius=(3+22*Math.sqrt(u))*(.45+.55*rise)*expand;
   y=(8+38*rise+v*7-u*6)*expand;
   size=(11+r()*11)*expand;
  }else if(i<84){
   radius=(1+v*5)*expand;y=u*(10+38*rise)*expand;
   size=(7+v*7)*expand;
  }else if(i<105){
   radius=(8+14*u)*expand;y=v*2;size=expand*(3+v*5)*Math.max(0,1-t/2.5);
  }else{
   radius=t*(9+25*v);y=t*(13+25*u)-10*t*t;size=.32+u;
  }
  color.copy(fire).lerp(ember,smooth(.13,1.58,t+u*.36)).lerp(smoke,smooth(.65,3.4,t+v*1.6));
  if(i<52)color.lerp(fire,.68*(1-v)*(1-smooth(1.3,3.8,t)));
  if(i>=84&&i<105)color.lerp(smoke,.75);
  size*=fade;
  mat.makeScale(size,size*(i<52?.77:1),size);
  mat.setPosition(p.x+radius*Math.cos(a),(i>=84&&i<105?0:p.y)+y,p.z+radius*Math.sin(a));
  cloud.setMatrixAt(i,mat);cloud.setColorAt(i,color);
 }
 cloud.instanceMatrix.needsUpdate=cloud.instanceColor.needsUpdate=true;
 if(!inside&&!reduce&&t<.85){
  const power=(1-t/.85)*Math.max(0,1-player.distanceTo(p)/180);
  camera.rotateZ(.025*power*Math.sin(t*41));camera.updateMatrixWorld();
 }
}
function launcherFrame(dt){
 if(!launcher.model)createLauncher();
 const gun=launcher.model,armed=canLaunch(),note=$('renewNote');
 launcher.fireAge+=dt;
 gun.visible=!launcher.found||armed;
 launcher.grips.visible=armed;
 if(!launcher.found){
  gun.position.copy(launcher.cache);gun.rotation.set(0,Q,0);gun.scale.setScalar(1.3);
 }else if(armed){
  const age=launcher.fireAge,kick=(1-smooth(.065,.24,age))*smooth(0,.035,age);
  const reposition=smooth(.16,.42,age)*(1-smooth(.48,.95,age));
  gun.position.set(.26+.04*reposition,-.25+.008*Math.sin(time*3)-.12*reposition,-.55+.085*kick+.04*reposition)
   .applyQuaternion(camera.quaternion).add(camera.position);
  gun.quaternion.copy(camera.quaternion);gun.rotateX(.12*kick-.14*reposition);gun.rotateZ(-.08*reposition);
  gun.scale.setScalar(.81);
 }
 const shot=launcher.shot;
 launcher.missile.visible=!!shot;
 if(shot){
  shot.travel+=dt*114;
  shot.ray.at(Math.min(shot.distance,shot.travel),launcher.missile.position);
  launcher.missile.scale.setScalar(.32);
  if(shot.travel>=shot.distance){
   if(shot.site||shot.distance<450)startBlast(launcher.missile.position.clone(),shot.site);
   launcher.shot=null;launcher.missile.visible=false;
  }
 }
 if(launcher.blast)bloomCloud(dt);
 const {site,range}=nearestRuin(),near=canRebuildHere()&&range<rebuildRange;
 if(dt)rebuild(near?site:null,near&&keys.KeyE,dt);
 note.hidden=!active||!outsideOnFoot()||!(near||cacheNearby()||launcher.found);
 if(note.hidden)return;
 note.textContent=near?rebuildHint():cacheNearby()?controlKey('E','A','×')+bi(' · Взять атомную базуку',' · Take the atomic bazooka'):
  armed?(launcher.shot||launcher.blast?bi('Перезарядка…','Reloading…'):controlKey(bi('ЛКМ','Click'),'RT','R2')+bi(' · Огонь',' · Fire'))+'   /   '+controlKey('V','D-pad →')+bi(' · Убрать',' · Holster'):
  controlKey('V','D-pad →')+bi(' · Базука',' · Bazooka');
}
