// The title screen can show controls before the game engine loads.
const guideDialog=$('controlsDialog');
let controlDevice='pc',controlDeviceChosen=false,selectedControl=null;
// PC, Xbox 360, English, Russian, optional English/Russian context.
const controlGroups=[
 ['On foot','Пешком',[
  ['W A S D','Left stick','Move','Движение'],['Mouse','Right stick','Look around','Осмотр'],
  ['Shift','LB / L3','Sprint','Бег'],['E','A','Interact / talk','Действие / разговор'],
  ['LMB / RMB','RT / LT','Punch / attack / kick','Удар рукой / оружием / ногой'],
  ['G','X','Pick up / put down','Взять / положить'],['P','RB','Pack / unpack','Упаковать / достать'],
  ['I','D-pad ↓','Inventory','Инвентарь'],['F','D-pad ↑','Flashlight','Фонарик'],
  ['H','Back (aim at own door)','Customise own door','Оформить свою дверь'],
  ['K / Shift + K','Back / LB + Back','Change gloves','Сменить перчатки','Release Back away from your own door; hold LB to go backwards.','Отпустите Back вдали от своей двери; LB меняет выбор назад.'],
  ['J','D-pad ←','Journal / price list','Журнал / цены'],['V','D-pad →','Equip launcher (Freeplay)','Базука (свободная игра)'],
  ['Space','B','Continue dialogue','Следующая реплика'],['Hold E','Hold A','Rebuild ruin','Восстановить здание']]],
 ['Objects, houses & snow','Вещи, дома и снег',[
  ['E','A','Throw object / rehang wall art','Бросить / повесить предмет','Aim a held painting or clock at a clear wall to hang it.','Поднесите картину или часы к стене.'],
  ['E','A','Make / pick up / throw snowball','Слепить / поднять / бросить снежок'],
  ['G','X','Set down / stack snowball','Положить / сложить снежок','Walk into a snowball to grow it; stack smaller balls on larger ones.','Катите снежки шагом; складывайте меньшие на большие.'],
  ['E','A','Doors, fixtures, windows, balconies','Двери, приборы, окна, балконы'],
  ['E','A','Sleep / workbench / scrap drop','Сон / верстак / сдача лома']]],
 ['Driving','Вождение',[
  ['W / S','RT / LT','Accelerate / reverse','Газ / задний ход'],['A / D','Left stick','Steer','Руль'],
  ['Space','LB','Brake','Тормоз'],['Shift + W','B + RT','Nitro (if installed)','Нитро (после установки)'],
  ['Mouse','Right stick','Look / orbit','Осмотр'],['R (hold)','RB (hold)','Look back','Взгляд назад'],
  ['H','D-pad →','Horn','Сигнал'],['F','X','Headlights','Фары'],['Num 1 / 2','L3','Cockpit / third person','Салон / вид сзади'],
  ['E','A','Enter / exit car','Сесть / выйти'],['Hold E','Hold A','Refuel at station','Заправка'],['J','D-pad ←','Garage menu','Гараж']]],
 ['Map, watch & transport','Карта, часы и транспорт',[
  ['M','Y','Map','Карта'],['Mouse / arrows','Right stick','Map cursor','Курсор карты'],['Z / RMB (hold)','Back (hold)','Inspect map','Приблизить карту'],
  ['B','RB','Toggle bus line','Маршрут автобуса'],['T','D-pad ↑','Toggle underground tunnels','Подземные тоннели'],
  ['E / Enter / click','A','Place Freeplay waypoint','Поставить метку'],['Del / Backspace','X','Clear waypoint','Удалить метку'],
  ['C','R3','Watch','Часы'],['Wheel','D-pad','Change weather with watch open','Смена погоды с часами'],
  ['E','A','Board / exit bus','Войти / выйти из автобуса'],['E / Enter','A','Lift: confirm floor','Лифт: подтвердить этаж'],
  ['Arrows / wheel / numbers','D-pad / left stick','Lift: select floor','Лифт: выбрать этаж'],['Backspace','B','Leave lift / close tool','Выйти из лифта / закрыть инструмент']]],
 ['Menus, inventory & upgrades','Меню, сумка и улучшения',[
  ['Mouse / Tab / Enter','D-pad / left stick + A','Navigate / confirm menus','Выбор и подтверждение'],['Esc','B','Back / close dialog','Назад / закрыть окно'],
  ['Drag / wheel','Right stick / RT and LT','Inspect inventory model','Осмотреть модель'],['Click','A','Equip, drop, favourite, dismantle','Взять, положить, избранное, разобрать'],
  ['Text field / color picker','A · on-screen editor','Edit nameplate / colour','Редактор таблички / цвета','D-pad selects letters or RGB adjustments. A applies, X deletes, Y confirms, B cancels. LB changes colour in larger steps.','Крестовина выбирает буквы или RGB. A применяет, X удаляет, Y подтверждает, B отменяет. LB ускоряет смену цвета.'],
  ['Arrows / wheel / W A S D','D-pad / left stick','Garage / gym menu selection','Выбор в гараже / спортзале'],['E / Enter / Space','A','Confirm upgrade / gym choice','Подтвердить улучшение / выбор'],
  ['Esc / J / Backspace','B / Start','Close garage, gym or journal','Закрыть гараж, спортзал или журнал'],['Arrows / wheel','D-pad / right stick','Read journal','Читать журнал'],
  ['`','Back + Start','Admin / mission menu','Админ-панель / выбор миссий','Hold Back and press Start. The switchboard and missions use normal menu navigation.','Удерживайте Back, нажмите Start; меню управляется крестовиной и A.'],
  ['Esc','Back + B','Open live menu','Открыть меню без паузы'],['F10','Start','Pause','Пауза'],['Esc / Resume','Start / B / A on Resume','Resume','Продолжить'],['L','Language buttons in menu','Change language','Сменить язык']]],
 ['Story & aftermath','Сюжет и последствия',[
  ['E','A','Mission interactions','Сюжетные действия'],['Space / E / Enter','A / B','Skip introduction / continue','Пропустить вступление / продолжить'],
  ['W A S D / Shift','Left stick / LB','Move during aftermath','Движение после аварии'],['Hold E','Hold A','Rebuild ruins','Восстановить руины'],['F','D-pad ↑','Enter Freeplay after rebuilding','Свободная игра после восстановления']]]
];
function showControlDetail(row){
 selectedControl=row;
 $('controlDetail').textContent=bi(row[5]||row[3],row[4]||row[2]);
 const canvas=$('controlExample'),g=canvas.getContext('2d'),xbox=controlDevice==='xbox',key=row[xbox?1:0];
 g.fillStyle='#ded9c8';g.fillRect(0,0,400,170);
 const box=(x,y,w,h,fill='#e8dfc7')=>{g.fillStyle=fill;g.fillRect(x,y,w,h);g.strokeStyle='#344542';g.lineWidth=2;g.strokeRect(x,y,w,h)};
 const circle=(x,y,r,fill)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill();g.strokeStyle='#344542';g.stroke()};
 const label=(s,x,y,sz=13)=>{g.font='bold '+sz+'px Arial';g.fillStyle='#263b3a';g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y)};
 if(xbox){
  box(94,35,212,80,'#8e9b96');circle(132,104,30,'#8e9b96');circle(268,104,30,'#8e9b96');
  box(110,24,46,16,key.includes('LB')?'#d89855':'#e8dfc7');box(244,24,46,16,key.includes('RB')?'#d89855':'#e8dfc7');
  circle(141,64,15,key.includes('Left stick')||key.includes('L3')?'#d89855':'#525f5b');circle(230,96,15,key.includes('Right stick')||key.includes('R3')?'#d89855':'#525f5b');
  box(161,84,31,10,key.includes('D-pad')?'#d89855':'#e8dfc7');box(171,74,10,31,key.includes('D-pad')?'#d89855':'#e8dfc7');
  for(const [x,y,t,c] of [[267,49,'Y','#ddbd45'],[250,66,'X','#6a9ec8'],[284,66,'B','#d36a57'],[267,83,'A','#7fa96a']]){circle(x,y,10,key.split(/[^A-Z]+/).includes(t)?'#ffe3a0':c);label(t,x,y,12)}
  box(177,50,20,11,key.includes('Back')?'#d89855':'#e8dfc7');box(202,50,20,11,key.includes('Start')?'#d89855':'#e8dfc7');label('LT',130,12,11);label('RT',267,12,11);
 }else{
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(83+i*32,28+j*31,27,25,'#f1ead6');
  ['Q','W','E','R','T','A','S','D','F','G','Z','X','C','V','B'].forEach((s,i)=>{const x=83+i%5*32,y=28+Math.floor(i/5)*31;if(key.split(/[^A-Z]+/).includes(s))box(x,y,27,25,'#d89855');label(s,x+13,y+13,12)});
  circle(285,74,37,'#e8dfc7');box(267,37,36,33,key.includes('Mouse')||key.includes('LMB')||key.includes('RMB')?'#d89855':'#e8dfc7');
 }
 label(key,200,155,15);
}
function refreshControlsLabel(){
 selectedControl??=controlGroups[0][2][0];
 $('controlsBtn').textContent=bi('Игровая энциклопедия','Game Wiki');
 $('controlsTitle').textContent=bi('Управление','Controls');
 $('closeControls').textContent=bi('Назад','Back');
 const devices=$('controlDevices');devices.replaceChildren();
 for(const [id,ru,en] of [['pc','Клавиатура и мышь','Keyboard & mouse'],['xbox','Xbox 360','Xbox 360']]){
  const b=document.createElement('button');b.textContent=bi(ru,en);b.classList.toggle('current',controlDevice===id);
  b.onclick=()=>{controlDevice=id;controlDeviceChosen=true;refreshControlsLabel();devices.querySelector('.current')?.focus()};devices.append(b);
 }
 const sections=controlGroups.map(([en,ru,rows])=>{
  const section=document.createElement('section'),title=document.createElement('h3'),list=document.createElement('div');
  list.className='controlRows';
  title.textContent=bi(ru,en);
  for(const row of rows){
   const b=document.createElement('button'),term=document.createElement('strong'),description=document.createElement('span');
   term.textContent=row[controlDevice==='xbox'?1:0];description.textContent=bi(row[3],row[2]);b.append(term,description);
   b.classList.toggle('current',selectedControl===row);b.onclick=()=>{showControlDetail(row);$('pcControls').querySelector('.current')?.classList.remove('current');b.classList.add('current')};list.append(b);
  }
  section.append(title,list);return section;
 });
 $('pcControls').replaceChildren(...sections);
 showControlDetail(selectedControl||controlGroups[0][2][0]);
}
$('controlsBtn').onclick=()=>{
 if(!$('cover').classList.contains('off')&&!guideDialog.open){
  if(!controlDeviceChosen)controlDevice=usingPad?'xbox':'pc';refreshControlsLabel();guideDialog.showModal();
 }
};
$('closeControls').onclick=()=>guideDialog.close();
refreshControlsLabel();
