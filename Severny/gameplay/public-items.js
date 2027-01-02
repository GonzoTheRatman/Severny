// Shelf stock stays in the building's instanced batches until picked up.
// Only the touched copies use the outdoor physics, inventory and save paths.
let stockSite=null;
const publicItems=new Map(),stockCells=new Map();
const stockRooms={shop:inShop,pharmacy:inPharmacy,school:inSchool,canteen:inCanteen,
 post:inPost,station:inStation,hall:inHall};
function publicItem(kind,draw,name){
 // Keep small goods out of distant street and shadow passes. Share the
 // original building materials, interior visibility flags and floor offset.
 const room=group;
 if(!room.goods){
  room.goods={...room,stock:true,parts:new Map(),layers:[false,false]};
  town.groups.push(room.goods);
 }
 group=room.goods;
 const b={type:'prop',kind,name,a:angle,parts:[],stock:stockSite,group};
 movingParts(b,draw,null);
 group=room;
 if(!measureProp(b))return;
 const {x,y,z}=b.point;
 const id=['stock',stockSite.id,kind,...[x,y,z].map(v=>Math.round(v*1000))].join(':');
 b.key=id;
 for(let j=2;publicItems.has(b.key);j++)b.key=id+':'+j;
 publicItems.set(b.key,b);
 const cell=Math.floor(x/4)*1024+Math.floor(z/4);
 if(!stockCells.has(cell))stockCells.set(cell,[]);
 stockCells.get(cell).push(b);
}
// Player blockers for counters and desks often extend to the ceiling.
// Give thrown items the real tabletop height without changing NPC paths.
function counterTop(y){
 town.boxes.at(-1).propTop=y+schoolY;
}
function setStockTaken(b,taken){
 if(!!b.packed===taken)return;
 b.packed=taken;
 for(const {p,start,rest} of b.parts){
  for(let i=13;i<rest.length;i+=16)p.matrices[start+i]=taken?-90:rest[i];
  p.slot=p.sunSlot=-1;p.batch.dirty=true;
 }
}
function syncPublicItems(){
 for(const b of publicItems.values())setStockTaken(b,!!inventory.removed[b.key]);
}
function copyStock(b){
 // Copy exact transforms, finishes and label slots without replaying the
 // shop generator or advancing any random streams.
 for(const {p,start,rest} of b.parts){
  const dst=instancePart(p.batch.geo,p.batch.mat,0),n=start/16,count=rest.length/16;
  dst.matrices.push(...rest);
  dst.colors.push(...p.colors.slice(n*3,(n+count)*3));
  dst.info.push(...p.info.slice(n*4,(n+count)*4));
  dst.batch.size+=count;
 }
}
function takeStock(b){
 if(b.stock.down||b.stock.assembling||b.packed)return;
 const id='bag-'+(++inventory.next);
 const item={kind:b.kind,source:b.key,place:'outside',packed:false,variant:b.name?b.name[1]+itemVariant(b):itemVariant(b)};
 const copy=attachItem(town,id,item);
 if(!copy)return;
 decor.imports[id]=item;inventory.removed[b.key]=true;
 setStockTaken(b,true);
 return copy;
}
function removeStockModel(b){
 const model=b.stockModel;
 for(const batch of model.list){
  batch.mesh.removeFromParent();batch.mesh.geometry.dispose();batch.mesh.dispose();
 }
 town.props.splice(town.props.indexOf(b),1);
 town.itemModels.splice(town.itemModels.indexOf(model),1);
 town.groups=town.groups.filter(g=>!model.groups.includes(g));
 town.list=town.list.filter(batch=>!model.list.includes(batch));
}
// Only promote a displayed item to a physics object on actual contact.
function strikeStockWithProp(b){
 const p=b.point,r=b.radius+.34;
 for(let x=Math.floor((p.x-r)/4);x<=Math.floor((p.x+r)/4);x++)
 for(let z=Math.floor((p.z-r)/4);z<=Math.floor((p.z+r)/4);z++){
  const cell=stockCells.get(x*1024+z);
  if(!cell)continue;
  for(const s of cell){
   if(s.packed||s.stock.down||s.stock.assembling||s.group.mode&&s.group.mode!==selectedMode)continue;
   const room=stockRooms[s.stock.id];
   if(room&&!room(p.x,p.z))continue;
   if(s.point.distanceToSquared(p)>(b.radius+s.radius)**2)continue;
   propAxis.subVectors(s.point,p);
   if(propAxis.normalize().dot(b.velocity)>1.35&&takeStock(s))return true;
  }
 }
 return false;
}
function stockFocus(limit){
 const cx=Math.floor(player.x/4),cz=Math.floor(player.z/4);
 let best=Infinity,found;
 for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++){
  const items=stockCells.get(x*1024+z);if(!items)continue;
  for(const b of items){
   if(b.packed||b.stock.down||b.stock.assembling||b.group.mode&&b.group.mode!==selectedMode)continue;
   houseRay.subVectors(b.point,camera.position);
   const ahead=houseRay.dot(look);
   if(ahead<.08||ahead>limit||houseRay.lengthSq()>6.76)continue;
   const room=stockRooms[b.stock.id];if(room&&!room(player.x,player.z))continue;
   houseRay.addScaledVector(look,-ahead);
   const h=b.half;
   const miss=Math.hypot(houseRay.x/(h.x+.032),houseRay.y/(h.y+.032),houseRay.z/(h.z+.032));
   const score=miss+ahead*.27;
   if(miss<1.12&&score<best){best=score;found=b}
  }
 }
 return found;
}
