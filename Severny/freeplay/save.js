let roamReady=false,notices=null;
function saveRoam(){
 if(!roamReady||resetting||saveBlocked||restoring||selectedMode!=='free')return;
 const w=workshop;
 try{
  localStorage.setItem(roamKey,JSON.stringify({
   renewed:sitesById.get(37).renewed,launcher:launcher.found,ruins:[...ruins].map(s=>s.id),gloves:gloves.id,decor:rememberHome(),inventory,met:w.met,stock:w.stock,level:w.level,paint:[...w.owned.paint],horn:[...w.owned.horn],
   notices,fuel:w.fuel,seed:salvage.seed,taken:[...salvage.taken],
   dents:saveDents(),car:[ownCar.x,ownCar.z,ownCar.a],driving:!!driving,recentId:recentCar?.id??null,admin:freeplayAdmin,
   drivenId:driving?.id??null,drivenCar:driving?[player.x,player.z,yaw]:null,
   moved:cars.filter(v=>v.moved&&v!==driving).map(v=>[v.id,v.x,v.z,v.a]),
   npcCars:cars.filter(v=>v.npcId!==undefined).map(v=>[v.npcId,v.x,v.z,v.a,v.factoryCol??v.col]),
   vehicleStates:cars.filter(v=>v.tune).map(v=>[v.id,{...v.tune,owned:{paint:[...v.tune.owned.paint],horn:[...v.tune.owned.horn]}}]),
   position:travelPosition(),balconyVisit,windowFall,yaw,pitch,door:inside?exteriorDoor.id:null,flat:flat?.id,
   hour,civilDay,time,flash,headlights,wx,forecast:forecast.state()
  }));
  saveAge=0;
 }catch{storageUnavailable()}
}
function resumeRoam(){
 let data;
 try{data=JSON.parse(localStorage.getItem(roamKey))}catch{storageUnavailable();return false}
 if(!data)return false;
 const triple=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
 const d=town.doors.find(o=>o.type==='enter'&&o.id===data.door);
 const apartment=data.flat?registry.get(data.flat):null;
 if(!triple(data.car)||!triple(data.position)||!triple(data.stock)||!data.level||
    !Array.isArray(data.taken)||!Array.isArray(data.paint)||!Array.isArray(data.horn)||
    data.door&&!d||data.flat&&(!apartment||d?.id!==apartment.blockId+':'+apartment.entrance)){
  storageUnavailable();return false;
 }
 notices=data.notices||null;
 wearGloves(data.gloves);readDecor(data.decor);readInventory(data.inventory,data.civilDay);
 if(data.renewed)renewWorks();
 launcher.found=!!data.launcher;
 for(const id of Array.isArray(data.ruins)?data.ruins:[])collapse(sitesById.get(id));
 const w=workshop;
 w.met=data.met;w.stock=data.stock.map(n=>Math.max(0,Math.floor(n)));
 if(data.admin)for(const key of Object.keys(freeplayAdmin))if(key in data.admin)freeplayAdmin[key]=data.admin[key];
 // Fold the old separate admin bonus into the same level used by gym training.
 const adminSprint=Math.max(0,Math.min(35,Math.floor(freeplayAdmin.sprintLevel||0)));
 inventory.sprintUpgrades+=adminSprint;
 if(freeplayAdmin.maxSprint)inventory.sprintUpgrades=Math.max(inventory.sprintUpgrades,36);
 freeplayAdmin.maxSprint=false;freeplayAdmin.sprintLevel=0;
 salvage.seed=data.seed;salvage.taken=new Set(data.taken);
 hour=data.hour;civilDay=data.civilDay;time=data.time;restoreLights(data,!!data.driving);
 Object.assign(wx,data.wx);forecast.restore(data.forecast);
 relocate(ownCar,...data.car);
 if(Array.isArray(data.npcCars))for(const entry of data.npcCars){
  if(Array.isArray(entry)&&entry.length===5&&entry.every(Number.isFinite))createNpcCar(...entry);
 }
 // Cars moved by the player stay where they were left. Older saves have none of these keys.
 if(Array.isArray(data.moved))for(const entry of data.moved){
  if(!Array.isArray(entry)||entry.length!==4)continue;
  const [id,x,z,a]=entry;
  if(Number.isInteger(id)&&cars[id]&&triple([x,z,a]))relocate(cars[id],x,z,a);
 }
 const driven=Number.isInteger(data.drivenId)&&cars[data.drivenId]&&triple(data.drivenCar)?cars[data.drivenId]:null;
 if(driven)relocate(driven,...data.drivenCar);
 function restoreCarState(v,s){
  if(!v||!s)return;
  v.factoryCol??=v.col;const state=v.tune=newCarState();v.tuneCycle=inventory.cycle;
  for(const key of Object.keys(state.level))if(Number.isFinite(s.level?.[key]))state.level[key]=Math.max(0,Math.min(5,Math.floor(s.level[key])));
  for(const [key,options] of [['paint',finishes],['horn',horns]]){
   const owned=s.owned?.[key];
   state.owned[key]=new Set([0,...(Array.isArray(owned)?owned.filter(n=>Number.isInteger(n)&&n>=0&&n<options.length):[])]);
   if(!state.owned[key].has(state.level[key]))state.level[key]=0;
  }
  if(Number.isFinite(s.fuel))state.fuel=Math.max(0,Math.min(100,s.fuel));
  if(state.level.paint&&finishes[state.level.paint])respray(finishes[state.level.paint][2],v);
 }
 if(Array.isArray(data.vehicleStates)){
  for(const entry of data.vehicleStates)if(Array.isArray(entry)&&entry.length===2&&Number.isInteger(entry[0]))restoreCarState(cars[entry[0]],entry[1]);
  recentCar=Number.isInteger(data.recentId)?cars[data.recentId]||null:null;
 }else{
  restoreCarState(ownCar,{level:data.level,owned:{paint:data.paint,horn:data.horn},fuel:data.fuel});
  recentCar=driven||(data.driving||Object.values(data.level).some(Boolean)?ownCar:null);
 }
 restoreDents(data.dents);
 if(d)changeDoor(d,!!apartment);
 if(data.flat)changeDoor({type:'flat',id:data.flat});
 restoreBelongings(town);
  player.fromArray(data.position);restoreGateClearance();restoreWindowTravel(data);yaw=data.yaw;pitch=data.pitch;
 const vehicle=driven||(data.driving&&data.drivenId==null?ownCar:null);
 if(vehicle)startCar(vehicle,true);
 return true;
}
function resetRoam(){
 try{localStorage.removeItem(roamKey)}catch{storageUnavailable();return}
 resetting=true;roamReady=false;location.reload();
}
