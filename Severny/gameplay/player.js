// 11 · Player and scene transitions
const keys=Object.create(null),look=new V();
let stride=0,bob=0,target=null,exteriorDoor=null;
function resetKeys(){for(const k in keys)keys[k]=false}
function spawn(x,y,z,a){player.set(x,y,z);yaw=a;pitch=0;stride=bob=0}
function spawnAtHome(){
  changeDoor(town.doors.find(d=>d.id===OWN_DOOR));
  changeDoor({type:'flat',id:OWN_FLAT});
  spawn(.63,0,2.2,-.18);pitch=-.08;
}
function changeDoor(d){
 if(selectedMode==='story'&&storyDoor(d))return;
 if(d.type==='school'||d.type==='canteen'||d.type==='pharmacy'||d.type==='post'||d.type==='station'){
  const entering=player.z>d.z,z=d.z+(entering?-1.48:1.48);
  spawn(d.x,groundLevel(d.x,z),z,entering?0:PI);
  target=null;resetKeys();saveWalk();return;
 }
 if(d.type==='grocer'||d.type==='culture'){
  const side=player.x>d.x?-1:1;
  const x=d.x+side*1.52;
  spawn(x,groundLevel(x,d.z),d.z,side<0?Q:-Q);
  target=null;resetKeys();saveWalk();return;
 }
 if(d.type==='lift'){
  lift={at:d.id,to:granLiftFloor()||d.id,riding:false,after:0};showLift();saveWalk();return;
 }
 if(inside){
  rememberHome();
  for(const b of inside.list){b.mesh.geometry.dispose();b.mesh.dispose()}
  for(const m of inside.owned){m.uniforms.tex.value.dispose();m.uniforms.finishMap.value?.dispose();materials.delete(m.key);m.dispose()}
  inside.contact?.dispose();U.roomMask.value=null;home=null;
  inside.probe?.dispose();inside.scene.clear();inside=null;group=null;build=town;rug=null;
 }
 U.warmth.value.set(1,.58,.235);
 if(d.type==='exit'){
  const p=exteriorDoor;
  spawn(p.x+Math.sin(p.a)*2,0,p.z+Math.cos(p.a)*2,p.a+PI);
  currentBlock=null;flat=null;
 }else{
  build=inside=world(new T.Scene());
  U.warmth.value.set(1,.75,.49);
  if(d.type==='flat'){
   flat=registry.get(d.id);
   if(flat.id===OWN_FLAT)prepareKeepsakes();
   apartmentScene(flat);
   if(flat.id===OWN_FLAT)furnishHome();
   if(flat.id===GRAN)inside.doors.push({...granSeat(),type:'gran',id:GRAN});spawn(0,0,4.35,0);
   if(!restoring){window.onEnterApartment(flat.id);window.onVisitApartment(flat.id)}
  }else{
   if(d.type==='enter'){
    exteriorDoor=d;
    const ids=d.id.split(':');currentBlock=blocks[+ids[0]-1];entrance=+ids[1];
    if(!restoring)window.onEnterBuilding(currentBlock.id);
    spawn(-.97,0,4.26,0);
   }else{
    const s=flat.doorIndex?1:-1;spawn(s*2.52,(flat.floor-1)*currentBlock.level,3.54,s*Q);flat=null;
   }
   stairwell(currentBlock,entrance);
  }
  seal(inside);
  for(const d of inside.actions||[])poseHouse(d,0);
  restoreBelongings();
  if(selectedMode==='free'&&workshop.met)placeSalvage();
 }
 interactables.length=0;interactables.push(...(inside||town).doors);
 target=null;resetKeys();updateSoundSpace();saveWalk();
}
// Apartment sleep. From 19:00 to 06:00 the bed can be used. Waking is always at 06:00,
// on the next day if the player went to bed in the evening.
const bedtime=()=>hour>=19||hour<6;
function goToSleep(){
 if(fading||tool||lift||driving||!inside||!flat||flat.id!==OWN_FLAT)return;
 if(!bedtime()){$('hint').textContent=tr('Ещё не время спать');click();return}
 const bedSpot=target;
 fading=true;$('black').style.opacity=1;$('hint').textContent='';click();
 setTimeout(()=>{
  if(selectedMode==='story')advance('rest');
  else if(selectedMode==='free'){refreshSalvage();serviceCar()}
  if(hour>=12)civilDay++;
  hour=6;
  // Wake facing away from the bed, towards the room. walk() moves along (-sin yaw, -cos yaw).
  if(bedSpot)yaw=Math.atan2(bedSpot.x-player.x,bedSpot.z-player.z);
  saveWalk();
  setTimeout(()=>{$('black').style.opacity=0;fading=false},700);
 },900);
}
function interact(){
 if(inside?.held){releaseProp(true);return}
 if(inside?.seated){standUp();return}
 if(!tool&&!lift&&!fading&&busUse())return;
 if(driving){exitCar();return}
 if(selectedMode==='story'&&storyInteraction())return;
 if(!target||fading||tool||lift)return;
 if(target.type==='prop'){grabProp(target);return}
 if(target.type==='house'){useHouse(target);return}
 if(selectedMode==='free'&&freeplayAction(target))return;
 if(target.type==='car'){startCar(cars[target.id]);return}
 if(target.type==='tv'){toggleTool('tv');return}
 if(target.type==='bed'){goToSleep();return}
 const d=target;fading=true;$('black').style.opacity=1;$('hint').textContent='';
 if(['grocer','station'].includes(d.type))fieldSound(d.type);else click();
 setTimeout(()=>{
  changeDoor(d);
  setTimeout(()=>{$('black').style.opacity=0;fading=false},130);
 },245);
}
function facing(){
 if(inside?.held){propHint(inside.held);return}
 if(inside?.seated){housePrompt(inside.seated);return}
 camera.getWorldDirection(look);let near=null,best=2.64;
 for(let i=0;i<interactables.length;i++){
  const d=interactables[i],x=d.x-player.x,z=d.z-player.z;
  if(d.site?.down||Math.abs(d.y-player.y)>.82)continue;
  const distance=Math.hypot(x,z);
  const allowed=selectedMode==='free'?freeplayAllows(d.type):storyAllows(d);
  if(!allowed)continue;
  if(d.type==='salvage'&&(flat||!canCollect(d,distance)))continue;
  if(d.type==='station'&&Math.abs(x)>2.79)continue;
  if(d.type==='post'&&Math.abs(x)>1.65)continue;
  if(d.type==='school'&&Math.abs(x)>1.82)continue;
  if((d.type==='canteen'||d.type==='pharmacy')&&Math.abs(x)>1.33)continue;
  if(d.type==='culture'&&Math.abs(z)>2.17)continue;
  if(d.type==='grocer'&&Math.abs(z)>1.4)continue;
  if(d.type==='car'){
   // The campaign truck is also driveable after opening the barrier.
   if(army&&d.id===army.id&&distance<5.8&&contains(army.bounds,player.x,player.z,1.95)&&x*look.x+z*look.z>distance*.23){
     near=d;best=Math.min(best,distance*.3);
   }
   if(d.id===ownCar?.id&&distance<=3.08&&distance-.72<best&&x*look.x+z*look.z>distance*.33){
    near=d;best=distance-.72;
   }
   continue;
  }
  // Beds are only usable in the player's own flat, never in other residents' homes.
  if(d.type==='bed'&&flat?.id!==OWN_FLAT)continue;
  const dist=distance;
  if(dist<best&&(dist<.43||x*look.x+z*look.z>dist*.51)){near=d;best=dist}
 }
 if(selectedMode==='story'&&storyPrompt(near))return;
 if(personalDoor(near)&&Math.abs(near.x-player.x)*Math.abs(look.z)+Math.abs(near.z-player.z)*Math.abs(look.x)<.85){
  target=near;$('hint').textContent=(usingPad?'A':'E')+'  '+tr(interactionLabel(near))+'   /   H  '+bi('Оформить дверь','Customise door');return;
 }
 if(flat)near=houseFocus()||near;
 if(housePrompt(near))return;
 if(selectedMode==='free'&&freeplayPrompt(near))return;
 if(!near&&busPrompt())return;
 // Check the time again even if the player is still looking at the same bed.
 if(near!==target||near?.type==='bed'){
  target=near;
  $('hint').textContent=near?tr(interactionLabel(near)):'';
 }
}
function interactionLabel(d){
 switch(d.type){
  case 'school':return player.z>d.z?'Войти в школу':'Выйти на улицу';
  case 'canteen':return player.z>d.z?'Войти в столовую':'Выйти на улицу';
  case 'station':return player.z>d.z?'Войти на АЭС':'Выйти на улицу';
  case 'post':return player.z>d.z?'Войти на почту':'Выйти на улицу';
  case 'pharmacy':return player.z>d.z?'Войти в аптеку':'Выйти на улицу';
  case 'culture':return player.x<d.x?'Войти в Дом культуры':'Выйти на улицу';
  case 'grocer':return player.x>d.x?'Войти в магазин':'Выйти на улицу';
  case 'car':return 'Сесть в машину';
  case 'tv':return 'Телевизор';
  case 'bed':return bedtime()?'Лечь спать':'Лечь спать можно с 19:00';
  case 'enter':return 'Войти';
  case 'exit':return 'Выйти на улицу';
  case 'back':return 'Выйти из квартиры';
  case 'lift':return 'Воспользоваться лифтом';
  default:return 'Открыть дверь';
 }
}
// For a vertical capsule, reject boxes outside the spine and resolve the closest
// point on their horizontal footprint. Walkable treads sample a continuous ramp.
// The broad phase uses the world bounds. Resolve a walker against the actual
// desk or chair in its own coordinate system, including rounded corner contact.
function deskContact(o,x,z,r,resolve=false){
 const u=(x-o.cx)*o.cos-(z-o.cz)*o.sin,v=(x-o.cx)*o.sin+(z-o.cz)*o.cos;
 const du=u-Math.max(-o.hw,Math.min(u,o.hw)),dv=v-Math.max(-o.hd,Math.min(v,o.hd));
 const d2=du*du+dv*dv;
 if(d2>=r*r)return false;
 if(!resolve)return true;
 let a=0,b=0;
 if(d2>1e-12){
  const k=r/Math.sqrt(d2)-1;a=du*k;b=dv*k;
 }else if(o.hw-Math.abs(u)<o.hd-Math.abs(v))a=Math.sign(u||1)*(o.hw+r)-u;
 else b=Math.sign(v||1)*(o.hd+r)-v;
 return [x+a*o.cos+b*o.sin,z-a*o.sin+b*o.cos];
}
// Door-to-console directions use the same footprints as walking. Cache a
// reverse flood per destination so a detour doesn't require rebuilding a path.
let plantGrid=null;
function makePlantGrid(){
 const pitch=.3,W=401,H=107,N=W*H,left=-133,back=-282;
 const cell=(x,z)=>Math.round((x-left)/pitch)+Math.round((z-back)/pitch)*W;
 const X=i=>left+i%W*pitch,Z=i=>back+Math.floor(i/W)*pitch;
 const blocked=new Uint8Array(N);
 for(const o of town.boxes){
  if(o.r<left||o.f<back||o.l> -13||o.b> -250||o.y>1.99||o.top<.25)continue;
  const r=.39;
  for(let j=Math.max(0,Math.floor((o.b-r-back)/pitch));j<=Math.min(H-1,Math.ceil((o.f+r-back)/pitch));j++)
   for(let i=Math.max(0,Math.floor((o.l-r-left)/pitch));i<=Math.min(W-1,Math.ceil((o.r+r-left)/pitch));i++){
    const k=j*W+i,x=X(k),z=Z(k);
    if(o.hw?deskContact(o,x,z,r):x>o.l-r&&x<o.r+r&&z>o.b-r&&z<o.f+r)blocked[k]=1;
   }
 }
 const offsets=[1,-1,W,-W,W+1,W-1,1-W,-1-W],links=new Int32Array(N),queue=new Int32Array(N);
 let goal='';
 function nearest(x,z){
  const center=cell(x,z);if(!blocked[center])return center;
  let best=-1,distance=Infinity;
  for(let j=-7;j<=7;j++)for(let i=-7;i<=7;i++){
   const k=center+i+j*W;if(k<0||k>=N||blocked[k])continue;
   const d=(X(k)-x)**2+(Z(k)-z)**2;if(d<distance){best=k;distance=d}
  }
  return best;
 }
 function fill(target){
  const x=target.x,z=target.type==='station'?-252.6:target.z;
  links.fill(-1);let end=0;
  // Aim for the front of the equipment, on the accessible side of the panel.
  const start=nearest(x,z+(target.type==='station'?0:1.28));
  if(start<0)return;
  queue[end++]=start;links[start]=start;
  for(let at=0;at<end;at++){
   const k=queue[at];
   for(const off of offsets){
    const n=k+off;
    if(links[n]!==-1||blocked[n])continue;
    if(Math.abs(off)>1&&Math.abs(off)!==W){
     const dz=Math.sign(off)*W;if(blocked[k+dz]||blocked[n-dz])continue;
    }
    links[n]=k;queue[end++]=n;
   }
  }
 }
 function clear(from,to){
  const x=X(from),z=Z(from),dx=X(to)-x,dz=Z(to)-z;
  const steps=Math.ceil(Math.hypot(dx,dz)/.12);
  for(let k=1;k<steps;k++)if(blocked[cell(x+dx*k/steps,z+dz*k/steps)])return false;
  return true;
 }
 return target=>{
  if(Math.hypot(target.x-player.x,target.z-player.z)<2.57)return target;
  if(goal!==target.id){goal=target.id;fill(target)}
  const from=nearest(player.x,player.z);
  if(from<0||links[from]<0)return target;
  let k=from;
  for(let i=0;i<200&&links[k]!==k;i++){
   const n=links[k];if(i>1&&!clear(from,n))break;k=n;
  }
  return links[k]===k?target:{x:X(k),z:Z(k),turn:true};
 };
}
function plantRoute(target){
 plantGrid??=makePlantGrid();
 return plantGrid(target);
}

function move(dx,dz){
 const boxes=(inside||town).boxes,R=.285;
 let x=player.x+dx,z=player.z+dz,y=player.y;
 if(!inside)for(const o of passingCars){
  const u=(x-o.x)*o.c-(z-o.z)*o.s,v=(x-o.x)*o.s+(z-o.z)*o.c;
  const hw=o.halfWidth||.86,hl=o.halfLength||2.14;
  if(Math.abs(u)>=hw+R||Math.abs(v)>=hl+R)continue;
  const w=Math.sign(u||1)*(hw+R)-u,d=Math.sign(v||1)*(hl+R)-v;
  if(Math.abs(w)<Math.abs(d)){x+=o.c*w;z-=o.s*w}else{x+=o.s*d;z+=o.c*d}
 }
 for(let i=0;i<boxes.length;i++){
  const o=boxes[i];if(x<o.l-R||x>o.r+R||z<o.b-R||z>o.f+R)continue;
  let dy=Math.max(0,o.y-y-1.48,y+R-o.top);
  if(dy>=R)continue;
  if(o.hw){
   const push=deskContact(o,x,z,Math.sqrt(R*R-dy*dy),true);
   if(push){x=push[0];z=push[1]}
   continue;
  }
  let X=x-Math.max(o.l,Math.min(x,o.r)),Z=z-Math.max(o.b,Math.min(z,o.f)),s=X*X+Z*Z;
  if(s>0&&s<R*R-dy*dy){let k=Math.sqrt((R*R-dy*dy)/s)-1;x+=X*k;z+=Z*k}
 }
 if(inside&&!flat){
  let h=stairHeight(x,z,y);
  if(!Number.isFinite(h))return;y=h;
 }else if(!inside){
  x=Math.max(-444,Math.min(447,x));z=Math.max(-343,Math.min(343,z));
 }
 if(!inside){
  y=inSchool(x,z)?schoolHeight(x,z,y):mix(y,groundLevel(x,z),.21);
  if(!visited.has(37)&&inRuin(x,z)&&z<268){
   visited.add(37);window.onEnterBuilding(37);saveWalk();
  }
 }
 player.set(x,y,z);
}
function surface(){
 if(inside)return flat?(flat.era==='2000s'||flat.era==='2010s'?'wood':'lino'):'concrete';
 if(inHall(player.x,player.z))return 'wood';
 if(inSchool(player.x,player.z)||inCanteen(player.x,player.z)||inStation(player.x,player.z)||inPost(player.x,player.z)||inPharmacy(player.x,player.z)||hallLevel(player.x,player.z)||inShop(player.x,player.z)||squareLevel(player.x,player.z)||inRuin(player.x,player.z))return 'concrete';
 if(onLot(player.x,player.z)||roadAt(player.x,player.z))return 'asphalt';
 if(roadAt(player.x,player.z,walkWidth)||approaches.some(a=>contains(a,player.x,player.z)))return 'concrete';
 return 'snow';
}
function walk(dt){
 let x=(keys.KeyD?1:0)-(keys.KeyA?1:0)+padIn.lx,z=(keys.KeyS?1:0)-(keys.KeyW?1:0)+padIn.ly;
 if(x||z){
  standUp();
  let dist=dt*(keys.ShiftLeft||keys.ShiftRight?3.96:1.55)*Math.min(1,Math.hypot(x,z)),speed=dist/Math.hypot(x,z);
  const oldX=player.x,oldZ=player.z;
  move((x*Math.cos(yaw)+z*Math.sin(yaw))*speed,(z*Math.cos(yaw)-x*Math.sin(yaw))*speed);
  nudgeProps(player.x-oldX,player.z-oldZ);
  const advance=Math.hypot(player.x-oldX,player.z-oldZ);
  stride+=advance;bob+=advance*4.25;
  if(stride>.74){stride-=.74;step(surface())}
 }else bob=Math.round(bob/PI)*PI;
 facing();
}
function pose(){
 // Give distant facades more depth precision outdoors. Keep the short clip
 // distance inside apartments, where the camera can be right against furniture.
 const near=inside||riding?.045:.19;
 if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
 FX.clipNear.value=near;
 if(driving){drivingPose();return}
 if(lift){
  camera.position.copy(carEye);camera.position.y=1.553+(lift.riding?.005*Math.sin(time*32):0);
  camera.rotation.set(-.073,-.098,0,'YXZ');camera.updateMatrixWorld();return;
 }
 if(inside?.seated){
  camera.position.copy(inside.seated.point);camera.position.y=1.255;
 }else camera.position.set(player.x,player.y+1.625+Math.sin(bob*2)*.027,player.z);
 if(landing>0&&!inside&&!driving)camera.position.y+=1.38*smooth(.16,.71,landing)-.19*Math.sin(Math.min(1,landing/.16)*PI);
 camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
}
