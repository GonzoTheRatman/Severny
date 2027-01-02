const visited=new Set();
let restoring=false,saveAge=0,saveBlocked=false;
function restoreLights(data,wasDriving){
 // Older saves had one switch. Give it to the device in use at save time.
 const legacyDrive=data.headlights==null&&wasDriving;
 headlights=legacyDrive?!!data.flash:!!data.headlights;
 flash=!legacyDrive&&!!data.flash;
}
// Browser save. Store the room address and local pose, never serialized meshes.
// Rebuild the correct stairwell/flat first, then reinstate its local coordinates.
function storageUnavailable(){
 saveBlocked=true;
 $('saveWarning').textContent=tr('Хранилище браузера недоступно. Прогресс сохранится только до конца этой сессии.');
}
function walkSnapshot(){return {
   gloves:gloves.id,decor:rememberHome(),inventory,grandmaAddress:GRAN,homeLayout:registry.get(OWN_FLAT).signature,story,dents:saveDents(),parked:cars.filter(v=>v.moved&&v!==driving).map(v=>[v.id,v.x,v.z,v.a]),
   carIndex:ownCar.id,driving:driving?.id??null,
   visited:[...visited],door:inside?exteriorDoor.id:null,flat:flat?.id??null,
   schoolBuilt:true,schoolWing:true,schoolX,position:travelPosition(),balconyVisit,windowFall,yaw,pitch,hour,time,flash,headlights,wx,civilDay,forecast:forecast.state(),lift,tool,
   drift:U.cloudDrift.value.toArray(),flakes:fall.value.toArray(),snow:U.accumulation.value
  }}
function saveWalk(){
 if(selectedMode==='free')return saveRoam();
 if(selectedMode!=='story'||resetting||restoring||saveBlocked||intro||!story.started)return;
 try{
  (practice?sessionStorage:localStorage).setItem(saveKey,JSON.stringify(walkSnapshot()));
  saveAge=0;
 }catch{storageUnavailable()}
}
function resumeWalk(){
 let raw;
 try{raw=(practice?sessionStorage:localStorage).getItem(saveKey)}catch{storageUnavailable();return false}
 if(!raw)return false;
 restoring=true;
 try{
  const data=JSON.parse(raw);
  if(!Array.isArray(data.position)||data.position.length!==3||!data.position.every(Number.isFinite))return false;
  if(!data.story?.started||(!Object.hasOwn(steps,data.story.step)&&data.story.step!=='compare'))return false;
  if(!data.grandmaAddress&&data.flat)data.flat=movedFlat(data.flat);
  wearGloves(data.gloves);readDecor(data.decor);readInventory(data.inventory,data.civilDay);
  Object.assign(story,data.story);
  if(story.step==='done')story.step='dress';
  if(story.step==='card'){story.step='tools';story.chiefDown=true}
  if(story.step==='planned'&&!story.evidence?.includes('pass01')){story.step='search';story.heard=0}
  if(story.step==='compare')story.step='collect';
  if(story.step==='buy'&&!data.story.evidence&&data.driving==null&&data.flat===OWN_FLAT)story.step='car';
  for(const id of data.visited??[])if(blocks[id-1])visited.add(id);
  const d=town.doors.find(v=>v.type==='enter'&&v.id===data.door);
  if(!d&&String(data.door).startsWith('37:')){
   // An older save can refer to an apartment that has been demolished.
   data.door=data.flat=data.lift=null;
   data.position=[-356,.133,245.5];data.yaw=Q;data.pitch=0;
  }
  if(data.door&&!d)return false;
  const apartment=data.flat?registry.get(data.flat):null;
  if(data.flat&&(!apartment||d?.id!==apartment.blockId+':'+apartment.entrance))return false;
  if(returning()&&!finale())buildYard();
  // The original v2 road plan ended with the player's car at 55, then truck 56.
  // Only these two vehicles can move. Ambient parking changes with the streets.
  const base=data.carIndex??55;
  const savedVehicle=id=>id===base?ownCar:id===base+1?army:null;
  for(const [id,x,z,a] of data.parked??[]){
   if(!data.schoolWing&&x>9.6&&x<50.5&&z>255.5&&z<305.5&&(x<25.5||z<287.5))continue;
   const v=savedVehicle(id);
   if(v&&[x,z,a].every(Number.isFinite))relocate(v,x,z,a);
  }
  restoreDents(data.dents);
  civilDay=data.civilDay??0;
  if(d)changeDoor(d,!!apartment);
  if(apartment)changeDoor({type:'flat',id:apartment.id});
  restoreBelongings(town);
  player.fromArray(data.position);restoreGateClearance();restoreWindowTravel(data);
  // An old pose can now be inside a moved wardrobe or partition. Preserve
  // the saved pose unless it would trap the player inside the new geometry.
  const obstructed=apartment&&inside.boxes.some(b=>
   player.x>b.l&&player.x<b.r&&player.z>b.b&&player.z<b.f&&b.top>0&&b.y<1.48);
  if(obstructed||(apartment?.id===OWN_FLAT&&data.homeLayout!==apartment.signature)){
   data.tool='';player.set(0,0,4.35);data.yaw=0;data.pitch=0;
  }
  // Keep the same room and aisle when restoring a save from the previous site.
  if(!d&&data.schoolX!==schoolX){
   const oldX=data.schoolX??57;
   if(data.schoolBuilt&&data.driving==null&&Math.abs(player.x-oldX)<18&&Math.abs(player.z-294)<9)
    player.x+=schoolX-oldX;
   else if(Math.abs(player.x-schoolX)<20.5&&Math.abs(player.z-294)<12)
    player.set(schoolX,.133,310);
  }
  if(!d&&!data.schoolWing&&player.x>10&&player.x<50&&player.z>256&&player.z<305&&(player.x<23||player.z<285))
   player.set(schoolX,.133,310);
  // A save from the former open support bay may now be inside concrete.
  if(!d&&Math.hypot(player.x+154,player.z+266)<(data.driving==null?15.35:17.65)){
   player.set(-154,groundLevel(-154,-247),-247);
  }
  // A save from the walk-through version can sit in the closed doorway.
  if(!d&&Math.abs(player.x+22.16)<.4&&Math.abs(player.z-75)<1.45)
   player.x=player.x< -22.16?-22.68:-21.64;
  yaw=data.yaw;pitch=data.pitch;hour=data.hour;time=data.time;restoreLights(data,data.driving!=null);
  if(!d&&savedVehicle(data.driving))startCar(savedVehicle(data.driving),true);
  Object.assign(wx,data.wx);forecast.restore(data.forecast);weather(0);
  U.cloudDrift.value.fromArray(data.drift);fall.value.fromArray(data.flakes);U.accumulation.value=data.snow;
  if(d&&!flat&&data.lift&&liftWorks(currentBlock)){
   lift=data.lift;paintButtons();
  }else if(data.tool==='map'||data.tool==='watch')tool=data.tool;
  return true;
 }catch(error){
  console.warn('Severny could not restore the browser save.',error);
  return false;
 }finally{restoring=false}
}
