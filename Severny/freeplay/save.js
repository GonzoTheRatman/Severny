// Standalone browser slot. Never read or write campaign or mission-practice data.
const roamKey='severny.free.'+WORLD+'.v1';
let roamReady=false;
function hasRoamSave(){
 try{return !!localStorage.getItem(roamKey)}catch{return false}
}
function saveRoam(){
 if(!roamReady||resetting||saveBlocked||restoring||selectedMode!=='free')return;
 const w=workshop;
 try{
  localStorage.setItem(roamKey,JSON.stringify({
   renewed:sitesById.get(37).renewed,launcher:launcher.found,ruins:[...ruins].map(s=>s.id),decor:rememberHome(),met:w.met,stock:w.stock,level:w.level,paint:[...w.owned.paint],horn:[...w.owned.horn],
   fuel:w.fuel,condition:w.condition,nitro:w.nitro,seed:salvage.seed,taken:[...salvage.taken],
   car:driving?[player.x,player.z,yaw]:[ownCar.x,ownCar.z,ownCar.a],driving:!!driving,
   position:travelPosition(),yaw,pitch,door:inside?exteriorDoor.id:null,flat:flat?.id,
   hour,civilDay,time,flash,wx,wxManual,forecast:forecast.state()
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
 if(!triple(data.car)||!triple(data.position)||!triple(data.stock)||!data.level||
    !Array.isArray(data.taken)||!Array.isArray(data.paint)||!Array.isArray(data.horn)||
    data.door&&!d||data.flat&&!registry.has(data.flat)){
  storageUnavailable();return false;
 }
 readDecor(data.decor);
 if(data.renewed)renewWorks();
 launcher.found=!!data.launcher;
 for(const id of data.ruins||[])collapse(sitesById.get(id));
 const w=workshop;
 w.met=data.met;w.stock=data.stock;Object.assign(w.level,data.level);
 w.owned={paint:new Set(data.paint),horn:new Set(data.horn)};
 w.fuel=data.fuel;w.condition=data.condition;w.nitro=data.nitro;
 salvage.seed=data.seed;salvage.taken=new Set(data.taken);
 hour=data.hour;civilDay=data.civilDay;time=data.time;flash=data.flash;
 Object.assign(wx,data.wx);Object.assign(wxManual,data.wxManual);forecast.restore(data.forecast);
 relocate(ownCar,...data.car);
 if(w.level.paint)respray(finishes[w.level.paint][2]);
 if(d)changeDoor(d);
 if(data.flat)changeDoor({type:'flat',id:data.flat});
 player.fromArray(data.position);yaw=data.yaw;pitch=data.pitch;
 if(data.driving)startCar(ownCar,true);
 return true;
}
function resetRoam(){
 try{localStorage.removeItem(roamKey)}catch{storageUnavailable();return}
 resetting=true;roamReady=false;location.reload();
}
