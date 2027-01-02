// Free Roam uses the same town, player and equipment. The save slot is independent.
function startFreeplay(){
 intro=false;
 openGarageLot();

 for(const id of ['film','record','workPin','meter','speech','quest'])$(id).hidden=true;
 if(!resumeRoam()){refreshSalvage();spawnAtHome()}
 roamReady=true;
 dailyBoard();
 weather(0);
}

// Suppress campaign interactions while retaining normal doors, the car and bed.
function freeplayAllows(type){
 return type!=='bread'&&type!=='gran'&&type!=='shutter';
}

function freeplayPrompt(d){
 let cue=freeplayAdmin.notices?noticePrompt(d):null;
 if(d?.type==='ivan')cue=workshop.met?bi('Иван · Мастерская','Ivan · Car upgrades'):bi('Поговорить с Иваном','Talk to Ivan');
 if(d?.type==='salvage')cue=bi('Взять · ','Collect · ')+bi(...d.item);
 if(!cue)return false;
 target=d;
 const text=controlKey('E','A','×')+'   '+cue;if($('hint').textContent!==text)$('hint').textContent=text;
 return true;
}

function freeplayAction(d){
 if(freeplayAdmin.notices&&noticePrompt(d)){serveNotice(d);return true}
 if(d.type==='salvage'){collectSalvage(d);return true}
 if(d.type!=='ivan')return false;
 const firstVisit=!workshop.met;
 workshop.met=true;
 if(garageParked())serviceCar();
 saveRoam();
 openOrder(firstVisit?'intro':garageParked()?'garage':'estimate');
 return true;
}
// Salvage tins already credit stock on collection. The drop box converts
// physical junk instead, one item at a time, keeping favourites protected.
const scrapDropTarget={type:'scrapDrop'},scrapDropRay=new V(),scrapLook=new V();
const bagScrapKinds=new Set(['tin','toolbox','bucket','iron','case','carton','parcel']);
function scrapDropItem(){
 const held=town.held;
 if(held)return !held.broken&&!decor.imports[held.key]?.star&&itemInfo(held).slice(3,6).some(Boolean)?held:null;
 return bagEntries().find(([,v])=>!v.star&&bagScrapKinds.has(v.kind)&&itemInfo(v).slice(3,6).some(Boolean))||null;
}
function scrapDropFocus(show=true){
 if(selectedMode!=='free'||inside||driving||riding||tool||lift||fading||!scrapDropPoint||ivanDoor?.site?.down)return false;
 scrapDropRay.subVectors(scrapDropPoint,camera.position);
 const a=scrapDropRay.dot(camera.getWorldDirection(scrapLook));
 if(a<.1||a>2.65||scrapDropRay.lengthSq()-a*a>.16)return false;
 if(show){
  const found=scrapDropItem(),item=Array.isArray(found)?found[1]:found;
  target=scrapDropTarget;
  const text=item?controlKey('E','A','×')+'  '+bi('Сдать · ','Deposit · ')+itemName(item)+'\n'+materialText(itemInfo(item).slice(3,6)):
   bi('Ящик для лома · Нет подходящих вещей','Scrap drop · No suitable items');
  if($('hint').textContent!==text)$('hint').textContent=text;
 }
 return true;
}
function depositScrap(){
 const found=scrapDropItem();if(!found){workNotice(bi('Нечего сдавать','No scrap to deposit'));return}
 let item,id;
 if(Array.isArray(found)){[id,item]=found;delete decor.imports[id];delete decor.poses[id]}
 else{
  item=found;id=item.key;
  if(!item.imported)inventory.removed[id]=true;
  delete decor.imports[id];delete decor.poses[id];delete inventory.temporary[id];
  town.held=null;item.packed=true;propPose(item);
  if(item.stockModel)removeStockModel(item);
 }
 const total=itemInfo(item).slice(3,6);
 total.forEach((value,i)=>workshop.stock[i]+=value);workshop.met=true;
 target=null;$('hint').textContent='';
 if(!fxPlay('scrap',1,null,.72)){pulse('noise',0,0,1200,.18,.17);pulse('triangle',420,130,850,.13,.18)}
 workNotice(bi('Сдано · ','Deposited · ')+itemName(item)+' / '+materialText(total));saveWalk();
}
