// Place a vice and tool board without consuming any furnishing random stream.
function dismantlingBench(y){
 const steel=0x46534c,red=0x8c3629;
 for(const x of [-.54,.54])for(const z of [-.21,.21])box(x,y+.44,z,.085,.88,.085,steel);
 box(0,y+.87,0,1.26,.105,.59,0x95623c);
 box(0,y+.45,-.08,1.13,.061,.4,steel);
 box(0,y+1.32,-.25,1.21,.82,.055,steel);
 sign(0,y+1.57,-.215,.98,.18,'РАЗБОРКА','#7b3022','#ffedcd');
 for(const x of [-.45,-.29,-.13,.03]){
  bar(x,y+1.057,-.19,x,y+1.37,-.19,.035,0xccc6ad);
  box(x,y+1.35,-.19,.096,.065,.05,metal);
 }
 cyl(.33,y+.965,.051,.23,.087,metal);
 box(.33,y+1.045,.074,.177,.147,.315,red);
 for(const z of [-.06,.185])box(.33,y+1.135,z,.219,.122,.061,metal);
 bar(.33,y+1.04,.21,.33,y+1.04,.307,.041,metal);
 bar(.33,y+.949,.31,.33,y+1.162,.31,.021,metal);
 solid(0,0,1.26,.59,y,.92);
}
const benchTarget={type:'bench'};
function benchFocus(){
 if(driving||riding||lift||tool)return false;
 const points=inside?(flat?.id===OWN_FLAT?[[2.81,1.1,3.98]]:[]):[[-68,1.35,-251.32]];
 if(!inside&&selectedMode==='free'&&ivanDoor&&!ivanDoor.site?.down)points.push([ivanDoor.x-1.38,1.28,ivanDoor.z+.14]);
 for(const [x,y,z] of points){
  houseRay.set(x,y,z).sub(camera.position);
  const a=houseRay.dot(look);
  if(a<.14||a>2.36||houseRay.lengthSq()-a*a>.49)continue;
  if(!inside&&x===-68&&!inStation(player.x,player.z))continue;
  target=benchTarget;
  $('hint').textContent=controlKey('E','A','×')+'   '+bi('Верстак · разобрать вещи','Workbench · dismantle items');
  return true;
 }
 return false;
}
function dismantle(ids){
 if(!$('bag').open||!ledger.bench)return;
 const total=[0,0,0];
 for(const id of new Set(ids)){
  const item=decor.imports[id];
  if(!item?.packed||item.star)continue;
  const row=itemInfo(item);
  for(let i=0;i<3;i++)total[i]+=row[3+i];
  delete decor.imports[id];delete decor.poses[id];
 }
 const stock=stockHere();
 total.forEach((v,i)=>stock[i]+=v);
 if(total.some(Boolean)){
  if(!fxPlay('bench')){pulse('noise',0,0,980,.12,.19);pulse('triangle',600,230,2000,.12,.24,.1)}
  ledger.note=bi('Получено · ','Recovered · ')+materialText(total);
  saveWalk();renderBag();
 }
}
