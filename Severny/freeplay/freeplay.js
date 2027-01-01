// Free Roam uses the same town, player and equipment. The save slot is independent.
function startFreeplay(){
 intro=false;
 openGarageLot();

 for(const id of ['film','record','workPin','meter','speech','quest'])$(id).hidden=true;
 if(!resumeRoam()){refreshSalvage();spawnAtHome()}
 roamReady=true;
 weather(0);
}

// Suppress campaign interactions while retaining normal doors, the car, TV and bed.
function freeplayAllows(type){
 return type!=='bread'&&type!=='gran'&&type!=='shutter';
}

function freeplayPrompt(d){
 let cue;
 if(d?.type==='ivan')cue=workshop.met?bi('Иван · Мастерская','Ivan · Car upgrades'):bi('Поговорить с Иваном','Talk to Ivan');
 if(d?.type==='salvage')cue=bi('Взять · ','Collect · ')+bi(...d.item);
 if(!cue)return false;
 target=d;
 $('hint').textContent=(usingPad?'A':'E')+'   '+cue;
 return true;
}

function freeplayAction(d){
 if(d.type==='salvage'){collectSalvage(d);return true}
 if(d.type!=='ivan')return false;
 const firstVisit=!workshop.met;
 workshop.met=true;
 if(garageParked())serviceCar();
 saveRoam();
 openOrder(firstVisit?'intro':garageParked()?'garage':'estimate');
 return true;
}
