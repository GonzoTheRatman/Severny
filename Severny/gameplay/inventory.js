// A source slot can refill after sleep. Each collected copy has its own identity.
const inventory={next:0,cycle:0,utilities:{},removed:{},temporary:{},materials:[0,0,0],sprintUpgrades:0,residentHits:{}};
const bagEntries=()=>Object.entries(decor.imports).filter(([,v])=>v.packed);
const currentPlace=()=>flat?.id||inside?.cellarId||'outside';
const stockHere=()=>selectedMode==='free'?workshop.stock:inventory.materials;
function readInventory(data,day){
 Object.assign(inventory,{utilities:{},sprintUpgrades:0,residentHits:{}},data||{cycle:day||0});
 syncBuildingLights();syncPublicItems();
 for(const [id,item] of Object.entries(decor.imports)){
  if(!item.source){ // Existing keepsakes predate separate copy IDs.
   item.source=id;item.kind=id.split(':').at(-1);inventory.removed[id]=true;
   if(!item.packed)item.place=OWN_FLAT;
   const key='bag-'+(++inventory.next);
   decor.imports[key]=item;delete decor.imports[id];
   if(decor.poses[id]){
    decor.poses[key]=decor.poses[id];delete decor.poses[id];
   }
  }
 }
}
function rememberItems(w,place){
 if(!w.props)return;
 for(const b of w.props){
  if(b.packed||!b.touched&&!b.broken&&!b.controls.some(d=>d.on))continue;
  const item=decor.imports[b.key];
  if(b.imported&&!item)continue;
  if(item&&b.broken){delete decor.imports[b.key];delete decor.poses[b.key];continue}
  const poses=(item||place===OWN_FLAT)?decor.poses:inventory.temporary;
  poses[b.key]={p:b.point.toArray(),q:b.orientation.toArray(),broken:b.broken,empty:b.empty,
   gate:!!b.gate,on:b.controls.map(d=>d.on),mounted:!!b.mounted,moving:w.moving.has(b)||w.held===b};
 }
}
function restorePose(w,b,s){
 if(!s)return;
 b.point.fromArray(s.p);b.orientation.fromArray(s.q);b.empty=s.empty;b.broken=s.broken;b.touched=true;b.mounted=!!s.mounted;
 if(!s.gate)b.gate=null;
 b.controls.forEach((d,i)=>{d.on=!!s.on[i];d.t=+d.on});
 propSize(b);propPose(b);
 if(s.moving&&!b.broken){b.age=0;w.moving.add(b)}
}
function restoreBelongings(w=inside){
 const place=w===town?'outside':currentPlace();
 for(const b of w.props||[]){
  if(inventory.removed[b.key]){b.packed=true;propPose(b);continue}
  restorePose(w,b,(place===OWN_FLAT?decor.poses:inventory.temporary)[b.key]);
 }
 for(const [id,item] of Object.entries(decor.imports)){
  if(item.packed||item.place!==place||!decor.poses[id])continue;
  const b=attachItem(w,id,item);
  if(b)restorePose(w,b,decor.poses[id]);
 }
}
function replenishItems(){
 inventory.residentHits={};contacts.falls.clear();
 inventory.utilities={};syncBuildingLights();
 inventory.cycle++;inventory.temporary={};
 for(const k of Object.keys(inventory.removed))if(!k.startsWith(OWN_FLAT+':'))delete inventory.removed[k];
 for(const [key,item] of Object.entries(decor.imports))if(!item.packed&&item.place!==OWN_FLAT){
  delete decor.imports[key];delete decor.poses[key];
 }
 clearOutdoorItems();syncPublicItems();
}
// Compare the visible finish and dimensions of repeated household items.
// Printed artwork and seeded storage objects keep their source identity.
function itemVariant(b){
 if(b.cellar||['frame','journal','book','painting'].includes(b.kind))return;
 let n=0;
 const mixValue=v=>{n=Math.imul(n^Math.round(v*1000),16777619)};
 for(const {p,start,rest} of b.parts){
  const first=start/16;
  for(let i=0;i<rest.length/16;i++){
   for(let j=0;j<3;j++)mixValue(p.colors[(first+i)*3+j]);
   for(let j=0;j<4;j++)mixValue(p.info[(first+i)*4+j]);
   const m=rest.slice(i*16,i*16+16);
   for(const j of [0,4,8])mixValue(Math.hypot(m[j],m[j+1],m[j+2]));
  }
 }
 return b.kind+'/'+(n>>>0);
}
function packKey(){
 const w=inside||town;
 if(lift||w.seated||driving||riding||tool||fading)return;
 const b=w.held;
 if(!b){
  if(flat?.id===OWN_FLAT&&bagEntries().length)equipItem(bagEntries()[0][0]);
  return;
 }
 if(b.broken||b.packed)return;
 if(!b.imported){
  if(!b.cellar)rememberRecipe(b);
  inventory.removed[b.key]=true;
  delete decor.poses[b.key];delete inventory.temporary[b.key];
  const id='bag-'+(++inventory.next);
  decor.imports[id]={source:b.key,kind:b.kind,cellar:b.cellar,variant:itemVariant(b)};
  b.key=id;b.imported=true;
 }
 const entry=decor.imports[b.key];
 delete decor.imports[b.key];
 decor.imports[b.key]=Object.assign(entry,{packed:true,empty:b.empty,place:null});
 delete decor.poses[b.key];
 w.held=null;b.packed=true;propPose(b);
 if(w===town&&b.stockModel)removeStockModel(b);
 target=null;click();saveWalk();
 decorNotice(bi('В сумке · ','Packed · ')+controlKey('I','D-pad ↓')+bi(' — инвентарь',' opens inventory'));
}
function equipItem(id,drop=false){
 const w=inside||town,item=decor.imports[id];
 if(!item?.packed||w.held||w.seated||lift||driving||riding)return;
 const b=w.props?.find(b=>b.imported&&b.key===id)||attachItem(w,id,item);
 if(!b)return;
 item.packed=b.packed=false;item.place=currentPlace();
 b.empty=item.empty;b.point.copy(camera.position);
 grabProp(b);updateProps(w,.05);
 if(drop&&w.held)releaseProp(false);
 saveWalk();
}
// Rebuild a donor recipe only when inspected or placed. Keep generation state
// isolated from the active room, including its material and contact texture.
function itemModel(item){
 const saved={inside,flat,build,group,detail,ox,oz,angle,home,timber,cloth,rug,mask:U.roomMask.value,warm:U.warmth.value.clone()};
 try{
  const source=publicItems.get(item.source);
  if(!source&&!item.cellar&&!keepsakes.has(item.source)){
   flat=registry.get(item.source.split(':')[0]);if(!flat)return;
   inside=build=world(new T.Scene());apartmentScene(flat);
   for(const b of inside.props)rememberRecipe(b);
   inside.contact?.dispose();
  }
  const w=inside=build=world(new T.Scene());
  w.props=[];w.actions=[];zone(0,0,4,0);
  if(source){
   w.cellarId='packed';
   loose(source.kind,()=>copyStock(source));
  }else if(item.cellar){
   const {kind,seed,a}=item.cellar;
   origin(0,0,a);w.cellarId='packed';
   loose(kind,()=>drawStore(kind,seed,0),null,false,kind==='painting'||kind==='icon'?a:null);
  }else{
   const recipe=keepsakes.get(item.source);if(!recipe)return;
   home={...recipe.home,r:mulberry32(recipe.state)};
   timber=recipe.timber;cloth=recipe.cloth;origin(recipe.x,recipe.z,recipe.a);
   const copy=loose(recipe.kind,recipe.draw,null,false,recipe.mountYaw);
   if(copy)copy.drinkable=recipe.drinkable;
  }
  return w;
 }finally{
  ({inside,flat,build,group,detail,home,timber,cloth,rug}=saved);
  origin(saved.ox,saved.oz,saved.angle);U.roomMask.value=saved.mask;U.warmth.value.copy(saved.warm);
 }
}
function appendBatches(w,model){
 seal(model);
 for(const batch of model.list)w.scene.add(batch.mesh);
 w.groups.push(...model.groups);w.list.push(...model.list);
 if(w===town)w.itemModels.push(model);
}
function attachItem(w,id,item){
 const model=itemModel(item),b=model?.props[0];if(!b)return;
 if(w===town&&!w.props)prepareOutdoorItems();
 appendBatches(w,model);
 b.key=id;b.imported=true;b.itemGroup=model.groups[0];
 if(w===town&&publicItems.has(item.source))b.stockModel=model;
 w.props.push(b);w.actions.push(...model.actions);w.lights.push(...model.lights);
 return b;
}
function prepareOutdoorItems(){
 const w=town;
 w.propCenter=new V(Infinity,0,Infinity);
 w.props=[];w.actions=[];w.moving=new Set();w.ceiling=100;w.itemModels=[];w.obstacles=[];
 const saved={build,group,detail,ox,oz,angle};
 const model=build=world(new T.Scene());zone(0,0,600);
 propEffects(w);appendBatches(w,model);
 ({build,group,detail}=saved);origin(saved.ox,saved.oz,saved.angle);
}
function clearOutdoorItems(){
 if(!town.props)return;
 for(const model of town.itemModels){
  for(const b of model.list){b.mesh.removeFromParent();b.mesh.geometry.dispose();b.mesh.dispose()}
  town.groups=town.groups.filter(g=>!model.groups.includes(g));
  town.list=town.list.filter(b=>!model.list.includes(b));
  town.lights=town.lights.filter(l=>!model.lights.includes(l));
 }
 town.props=town.held=town.actions=null;town.itemModels=[];
}
function outdoorFocus(){
 if(driving||riding)return;
 let best=2.6,found;
 for(const b of town.props||[]){
  if(!propOpen(b))continue;
  houseRay.subVectors(b.point,camera.position);
  const a=houseRay.dot(look);
  if(a<.1||a>best||houseRay.lengthSq()-a*a>(b.radius+.09)**2)continue;
  found=b;best=a;
 }
 return stockFocus(best)||found;
}
