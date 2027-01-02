// The estimate carried on J and Ivan's installation screen share one price list.
const shopList=upgradeList.filter(([key])=>['speed','engine','terrain','brakes','paint'].includes(key));
const order={page:'',row:0,option:0,result:'',notice:'',remaining:0};
function workNotice(message){
 order.notice=message;order.remaining=4.5;
}
function openOrder(page){
 toggleTool('workshop');resetKeys();
 order.page=page;order.result='';
 order.option=workshop.level[shopList[order.row][0]];
 $('workOrder').hidden=false;
 drawOrder();cueMotion($('workOrder'),'read');
}
function orderKey(code){
 if(code==='KeyJ'||code==='Backspace'){dismissEquipment();return}
 const confirm=code==='KeyE'||code==='Enter'||code==='Space';
 if(order.page==='intro'){
  if(confirm){order.page=garageParked()?'garage':'estimate';drawOrder()}
  return;
 }
 const [key,ru,en]=shopList[order.row];
 const step=['ArrowDown','KeyS','ArrowRight','KeyD'].includes(code)?1:['ArrowUp','KeyW','ArrowLeft','KeyA'].includes(code)?-1:0;
 if(step){
  if(workshop.owned[key]&&['ArrowRight','KeyD','ArrowLeft','KeyA'].includes(code)){
   const count=finishes.length;
   order.option=(order.option+step+count)%count;
  }else{
   order.row=(order.row+step+shopList.length)%shopList.length;
   order.option=workshop.level[shopList[order.row][0]];
  }
  order.result='';click();
 }else if(confirm&&order.page==='garage'){
  const cost=upgradeCost(key,order.option);
  if(!cost)return;
  if(installUpgrade(key,order.option))order.result='✓ '+bi(ru,en)+' · '+bi('Установлено','Installed');
  else{order.result=bi('Не хватает материалов','Missing materials');click()}
 }else return;
 drawOrder();
}
document.addEventListener('wheel',e=>{
 if(active&&tool==='workshop'&&e.deltaY)orderKey(e.deltaY>0?'ArrowDown':'ArrowUp');
},{passive:true});
function drawOrder(){
 const t=bi,el=$('workOrder'),atShop=order.page==='garage',enter=controlKey('E','A','×'),exit=controlKey('Esc','B','○');
 const header='<div class="woHead"><strong>'+t('Гараж Ивана','Ivan’s garage')+'</strong><span>№ 23 &nbsp; / &nbsp; '+t('Речной посёлок','Riverside')+'</span></div>';
 if(order.page==='intro'){
  el.innerHTML=header+'<blockquote>'+t(
   '«Мне пригодится всё из жестяных ящиков. Принеси мне хоть пару железок — прибавим твоей машине ходу».',
   '“I can use anything from little metal toolboxes. Bring me two bits of scrap and I’ll get a little more speed out of your car.”')+'</blockquote><p>'+
   t('Материалы и улучшения останутся у вас.','You keep your materials and upgrades.')+'</p><div class="woFoot">'+
   enter+' &nbsp; '+t('Показать цены','See prices')+' &emsp; '+exit+' &nbsp; '+t('Уйти','Leave')+'</div>';
  return;
 }
 const [key,ru,en,descRU,descEN]=shopList[order.row],level=workshop.level[key],opts=key==='paint'?finishes:null;
 const cost=upgradeCost(key,order.option),can=affordable(cost);
 const list=shopList.map(([k,a,b],i)=>{
  const progress=workshop.owned[k]?workshop.owned[k].size+'/'+finishes.length:workshop.level[k]+'/5';
  return '<div class="'+(i===order.row?'current':'')+'">'+t(a,b)+'<b>'+progress+'</b></div>';
 }).join('');
 const materials=scrapKinds.map((pair,i)=>'<div>'+t(...pair)+'<b class="'+(cost&&workshop.stock[i]<cost[i]?'short':'')+'">'+workshop.stock[i]+' / '+(cost?cost[i]:'—')+'</b></div>').join('');
 const variant=opts?.[order.option];
 const swatch=key==='paint'?'<i style="background:#'+variant[2].toString(16).padStart(6,'0')+'"></i>':'';
 const detail=opts?'← &nbsp; '+swatch+t(...variant)+' &nbsp; →':cost?t('Уровень ','Level ')+level+' → '+(level+1):t('Максимум','Fully upgraded');
 let action;
 if(order.page==='estimate')action=t('Загоните машину в открытый бокс','Park inside the open service bay');
 else if(!cost)action=t('Максимум','Fully upgraded');
 else if(opts&&level===order.option)action=t('Установлено','Equipped');
 else if(!atShop)action=t('Загоните машину в гараж № 23','Park in garage № 23 to install');
 else if(!can)action=t('Не хватает материалов','Missing materials');
 else action=enter+' &nbsp; '+(opts&&!cost[0]?t('Выбрать','Equip'):t('Установить','Install'));
 const status=atShop?t('Бак полон · Кузов и фары восстановлены','Tank full · Bodywork and lights restored'):
  order.page==='estimate'?t('Остановитесь в боксе','Stop inside the service bay'):
  '';
 el.innerHTML=header+'<div class="woBody"><div class="woList">'+list+'</div>'+
 '<div class="woInfo"><small>'+detail+'</small><strong>'+t(ru,en)+'</strong><p>'+upgradeControlDescription(key,t(descRU,descEN))+'</p>'+
 '<small>'+t('В наличии / Нужно','In stock / Required')+'</small>'+materials+
 '<div class="woAction">'+action+'</div><em>'+(order.result||status)+'</em></div></div>'+
 '<div class="woFoot">'+controlKey('↑ ↓','D-pad ↑ ↓')+' &nbsp; '+t('Выбор','Select')+' &emsp; '+controlKey('← →','D-pad ← →')+' &nbsp; '+t('Цвет','Paint')+' &emsp; '+exit+' &nbsp; '+t('Закрыть','Close')+'</div>';
}

function freeplayHUD(dt){
 const note=$('salvageNote'),motor=$('motorPanel'),visible=active&&!fading&&lookAllowed()&&!lift;
 const tune=tuning();
 blinkSalvage();
 if(visible&&order.remaining>0)order.remaining-=dt;
 let message='';
 if(tune&&atPump())message=pumpHint();
 else if(lapMessage)message=lapMessage;
 else if(order.remaining>0)message=order.notice;
 else if(tune&&workshop.fuel<10)message=bi('Мало топлива · АЗС между АЭС и почтой','Low fuel · Gas station between the power plant and post office');
 note.hidden=!visible||!message;
 if(note.textContent!==message)note.textContent=message;
 motor.hidden=!visible||!tune;
 if(motor.hidden)return;
 const km=Math.round(Math.abs(speed)*3.6),fuel=Math.floor(workshop.fuel),nitro=Math.ceil(workshop.nitro);
 const signature=[km,fuel,nitro,tune.nitro,workshop.boost,language,usingPad].join('/');
 if(motor.dataset.state===signature)return;
 motor.dataset.state=signature;
 motor.innerHTML='<strong class="'+(km>80?'over':'')+'">'+km+' <small>'+bi('км/ч','km/h')+'</small></strong>'+bi('Бак','Fuel')+' '+fuel+'%'+
 (tune.nitro?'<div class="'+(workshop.boost?'boost':'')+'">N₂O &nbsp; '+(controlKey('Shift','B'))+' <meter min="0" max="100" value="'+nitro+'"></meter></div>':'');
}
