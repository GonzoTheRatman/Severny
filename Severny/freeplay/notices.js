// Only the resolved cards, tracked slot and records go into the Free Roam save.
const requests={
 tea:['К чаю','Tea for two',2,['mug','glass']],
 kitchen:['Для кухни','Kitchen supplies',2,['plate','bowl','spoon']],
 reading:['Для читальни','Reading room',2,['book','journal']],
 moving:['Переезд','Moving house',1,['carton','case','basket']],
 flowers:['На подоконник','For the windowsill',1,['plant','vase']],
 repair:['В мастерскую','Repair shop',1,['iron','radio','lamp','clock']],
 supper:['К ужину','Supper preparations',1,['pot','teapot','samovar']],
 games:['Для детей','Playroom',1,['doll','chess','basketball']]
};
function dailyBoard(){
 notices??={cards:[],active:null,bests:{},rounds:0};
 if(notices.day===inventory.cycle)return;
 const r=rng('notices',inventory.cycle),old=notices.cards;
 const held=old[notices.active],used=new Set(held?.stops.map(id=>id.split(':')[0]));
 const pool=town.doors.filter(d=>d.type==='enter'&&!d.site?.down&&+d.id.split(':')[0]!==GARAGE_BLOCK);
 const kinds=Object.keys(requests).filter(k=>k!==held?.kind&&!old.some(c=>c.kind===k));
 notices.day=inventory.cycle;
 notices.cards=[0,1,2].map(i=>{
  if(i===notices.active)return held;
  const kind=i?kinds.splice(Math.floor(r()*kinds.length),1)[0]:'post';
  const count=i||!notices.rounds?1:2+Math.floor(r()*2),stops=[];
  for(let j=0;j<count;j++){
   const choices=pool.filter(d=>!used.has(d.id.split(':')[0]));
   if(!choices.length)break;
   const id=pick(r,choices).id;
   stops.push(id);used.add(id.split(':')[0]);
  }
  return {kind,stops,sent:[],picked:false,done:false};
 });
}
const noticeDoor=id=>town.doors.find(d=>d.id===id&&(d.type==='post'||d.type==='enter'));
const pendingStops=c=>c.kind==='post'&&!c.picked?['post0']:c.stops.filter(id=>!c.sent.includes(id));
function noticeDestination(c){
 return pendingStops(c).map(noticeDoor).find(d=>d&&!d.site?.down);
}
function noticeItems(c){
 const [,,count,kinds]=requests[c.kind];
 return bagEntries().filter(([,v])=>!v.star&&!v.broken&&kinds.includes(v.kind)).slice(0,count);
}
function noticeReward(c,items){
 if(c.kind==='post')return c.stops.length===1?[2,0,0]:[3,1,0];
 const total=[0,1,0];
 for(const [,v] of items)total.forEach((_,i)=>total[i]+=itemInfo(v)[3+i]);
 return total;
}
function payNotice(values){
 values.forEach((n,i)=>workshop.stock[i]+=n);
 workNotice(bi('Получено · ','Received · ')+materialText(values));click();
}
function routeNotice(dest){
 navigation.goal=dest?{x:dest.x,z:dest.z,door:dest.type?dest:null,notice:true}:null;
 updateRoute();
 if(tool==='map')drawMap();
}
function trackNotice(index){
 if(navigation.goal?.notice)routeNotice(null);
 const previous=notices.cards[notices.active];
 if(previous){previous.picked=false;previous.sent=[];previous.guided=false}
 notices.active=index;
 saveRoam();
}
function noticePrompt(d){
 if(!d||inside||d.site?.down||!notices)return;
 const c=notices.cards[notices.active];
 if(!c||c.done)return;
 if(c.kind==='post'&&!c.picked)return d.type==='post'?bi('Забрать почту','Collect mail'):null;
 if(d.type!=='enter'||!c.stops.includes(d.id)||c.sent.includes(d.id))return;
 if(c.kind==='post')return bi('Доставить почту','Deliver mail');
 if(noticeItems(c).length===requests[c.kind][2])return bi('Проверить заказ','Review hand-in');
}
function serveNotice(d){
 const c=notices.cards[notices.active];
 if(c.kind!=='post'){openBag(false,d);return}
 if(!c.picked)c.picked=true;
 else c.sent.push(d.id);
 if(c.sent.length===c.stops.length){notices.rounds++;finishNotice(c,noticeReward(c));return}
 const next=noticeDestination(c);
 workNotice(bi('Почта · Осталось ','Mail · Stops left ')+(c.stops.length-c.sent.length)+(next?'   /   '+noticeAddress(next.id):''));
 if((c.guided&&!navigation.goal)||navigation.goal?.notice)routeNotice(next);
 click();saveRoam();
}
function handInNotice(c,d,shown){
 if(!d||notices.cards[notices.active]!==c||!noticePrompt(d)||Math.hypot(player.x-d.x,player.z-d.z)>2.7)return;
 const items=noticeItems(c);
 if(items.length!==shown.length||items.some(([id],i)=>id!==shown[i][0]))return;
 const reward=noticeReward(c,items);
 for(const [id] of items){delete decor.imports[id];delete decor.poses[id]}
 finishNotice(c,reward);closeBag();
}
function finishNotice(c,reward){
 c.done=true;notices.active=null;
 if(navigation.goal?.notice)routeNotice(null);
 payNotice(reward);saveRoam();
}
