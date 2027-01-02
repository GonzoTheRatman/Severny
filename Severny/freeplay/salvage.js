// A separate random stream per address prevents door hopping from rerolling loot.
// Picked IDs last until sleep. The player's inventory belongs to the workshop.
const scrapKinds=[['Лом','Scrap'],['Детали','Parts'],['Редкости','Rare']];
const scrapItems=[
 [['Пустая канистра','Empty fuel can'],['Гайки и болты','Nuts and bolts'],['Изолента и хомуты','Tape and clamps'],['Жесть и металлолом','Tin and scrap metal'],['Медный провод','Copper wire'],['Шланги и ремни','Hoses and belts']],
 [['Свечи зажигания','Spark plugs'],['Моторное масло','Motor oil'],['Тормозные колодки','Brake pads'],['Пружины','Coil springs'],['Автоэмаль','Enamel paint'],['Лампы и стекло','Bulbs and glass']],
 [['Крыльчатка турбины','Turbo impeller'],['Аккумулятор','Car battery'],['Баллон закиси азота','Nitrous canister'],['Подшипники','Wheel bearings'],['Октановая присадка','Octane booster']]
];
const salvage={seed:0,taken:new Set(),models:[]};
function refreshSalvage(){
 salvage.seed=(salvage.seed+1+Math.floor(Math.random()*0x7fffffff))>>>0;
 salvage.taken.clear();
 // Sleeping does not rebuild the flat. Replace yesterday's models and
 // interaction targets immediately, including any tins in open drawers.
 if(flat&&workshop.met&&inside?.actions){
  for(const d of inside.salvage||[])d.model.removeFromParent();
  inside.doors=inside.doors.filter(d=>d.type!=='salvage');
  placeSalvage();blinkSalvage();
  interactables.length=0;interactables.push(...inside.doors);
  target=null;
 }
 if(workshop.met)workNotice(bi('Машина обслужена','Car serviced'));
}

// Reuse three small tool tins across all interiors. Only the glint moves.
function salvageModel(tier){
 if(!salvage.models[tier]){
  const group=new T.Group(),tint=[0xcb8251,0x55b9ba,0xffcb53][tier];
  function piece(x,y,z,w,h,d,color){
   const m=new T.Mesh(cube,new T.MeshBasicMaterial({color}));
   m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m;
  }
  piece(0,.068,0,.32,.13,.19,0x323838);
  piece(0,.128,0,.33,.041,.199,tint);
  for(const s of [-1,1]){
   piece(.097*s,.07,0,.026,.14,.196,0xa9a292);
   piece(.059*s,.167,0,.014,.042,.024,0x292a27);
  }
  piece(0,.19,0,.13,.014,.024,0x292a27);
  const gleam=new T.Group();gleam.name='glint';group.add(gleam);
  for(const a of [0,Q]){
   const ray=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:tint,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
   ray.rotation.z=a;ray.scale.set(.02,.109,.02);gleam.add(ray);
  }
  salvage.models[tier]=group;
 }
 return salvage.models[tier].clone();
}
function placeSalvage(){
 const address=flat?.id||exteriorDoor.id,r=rng('salvage',salvage.seed,address);
 inside.salvage=[];
 function place(slot,x,floorY,z,height,upper,gate=null,slide=0){
  const id=address+'#'+slot,roll=r(),tier=roll<(upper?.21:.09)?2:roll<.49?1:0;
  const item=pick(r,scrapItems[tier]),amount=[tier?2:3+Math.floor(r()*2),tier===1?2:tier,+(tier===2)];
  const angle=(r()-.5)*.49;
  if(salvage.taken.has(id))return;
  const model=salvageModel(tier);
  model.position.set(x,floorY+height,z);model.rotation.y=angle;
  const glint=model.getObjectByName('glint');glint.position.y=.35;
  inside.scene.add(model);
  if(gate){model.visible=false;glint.position.y=.17}
  const aim=new V(x,floorY+height+.115,z);
  const d={type:'salvage',id,item,amount,x,y:floorY,z,model,glint,aim,gate,slide,restZ:z};
  inside.salvage.push(d);inside.doors.push(d);
 }
 if(flat){
  const kitchen=diningSpot(),upper=flat.floor>currentBlock.floors/2;
  const spots=[['table',kitchen.x+.5,kitchen.z+.34,.844]];
  if(!home.quiet)spots.push(['bench',r()<.5?1.56:2.73,5.02,.461]);
  for(const x of inside.sills||[])spots.push(['window'+x,x-.16,-4.722,.785]);
  // Roll all slots even for taken tins so reopening a flat never rerolls it.
  const [slot,x,z,h]=pick(r,spots);
  place(slot,x,0,z,h,upper);
  const caches=inside.caches.slice();
  for(let n=2+Math.floor(r()*3);n>0;n--){
   const [cache]=caches.splice(Math.floor(r()*caches.length),1);
   const p=cache.point;
   place(cache.slot,p.x,0,p.z,p.y,upper,cache.gate,cache.slide);
  }
 }else{
  // Use the utility space beside the stairwell mailboxes and upper landings.
  for(let f=0;f<currentBlock.floors;f++){
   if(r()<.32)place(f,2.1+r()*.96,f*currentBlock.level,5.04,.015,f>=currentBlock.floors/2);
  }
  place("heating",0,-2*currentBlock.level,7.16,.94,true);
 }
}
function canCollect(d,distance){
 if(Math.abs(d.y-player.y)>.82||distance>2.16||salvage.taken.has(d.id))return false;
 if(flat)return (!d.gate||d.gate.on&&d.gate.t>.84)&&clearHouseView(d.aim);
 // Test the horizontal sightline against walls and tall cabinets.
 return !inside.boxes.some(o=>{
  if(o.y>d.y+1.6||o.top<d.y+1.66)return false;
  const dx=d.x-player.x||1e-8,dz=d.z-player.z||1e-8;
  const a=(o.l-player.x)/dx,b=(o.r-player.x)/dx,c=(o.b-player.z)/dz,e=(o.f-player.z)/dz;
  return Math.max(0,Math.min(a,b),Math.min(c,e))<Math.min(1,Math.max(a,b),Math.max(c,e));
 });
}
function collectSalvage(d){
 if(!canCollect(d,Math.hypot(d.x-player.x,d.z-player.z)))return;
 salvage.taken.add(d.id);d.model.removeFromParent();
 inside.salvage.splice(inside.salvage.indexOf(d),1);
 interactables.splice(interactables.indexOf(d),1);
 const gains=[];
 d.amount.forEach((n,i)=>{
  workshop.stock[i]+=n;
  if(n)gains.push('+'+n+' '+bi(...scrapKinds[i]));
 });
 saveRoam();target=null;$('hint').textContent='';
 workNotice(bi(...d.item)+'   /   '+gains.join(' · '));
 if(!fxPlay('scrap')){pulse('triangle',870,510,2400,.13,.16);pulse('noise',0,0,3400,.1,.14,.06)}
}
function blinkSalvage(){
 if(!inside?.salvage)return;
 for(const d of inside.salvage){
  if(d.gate){
   const t=d.gate.t;
   d.model.visible=t>.02;
   if(d.slide)d.aim.z=d.model.position.z=d.z=d.restZ+d.slide*t*t*(3-2*t);
  }
  const g=d.glint;
  g.visible=Math.abs(player.y-d.y)<1.9;
  if(!g.visible)continue;
  g.rotation.y=yaw-d.model.rotation.y;
  g.rotation.z=time*.55;
  g.scale.setScalar(.68+.39*Math.sin(time*3+d.x));
 }
}
