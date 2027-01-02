function cueMotion(el,name){
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const frames=name==='line'?[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}]:
  name==='read'?[{scale:'.97',opacity:.67},{scale:'1',opacity:1}]:
  [{opacity:.15,translate:'-7px 0'},{opacity:1,translate:'0 0'}];
 el.animate(frames,{duration:name==='line'?310:240,easing:'ease-out'});
}
let resumed=false;
const guideDialog=$('controlsDialog');
function controlsGuide(){
 const t=bi;
 const left=t('Левый стик','Left stick'),cross=t('Крестовина','D-pad'),arrows=t('Стрелки','Arrows');
 const section=(ru,en)=>'<tr class="sec"><th colspan="2">'+t(ru,en)+'</th></tr>';
 const row=(ru,en,key)=>'<tr><th scope="row">'+t(ru,en)+'</th><td>'+key+'</td></tr>';
 $('controlsTitle').textContent=t('Управление','Controls');
 $('closeControls').textContent=t('Назад','Back');
 $('bindings').innerHTML='<tbody>'+
 section('Клавиатура и мышь','Keyboard and mouse')+
 row('Идти или ехать','Walk or drive','W A S D')+
 row('Бег','Run',t('Удерживать Shift','Hold Shift'))+
 row('Обзор','Look around',t('Мышь','Mouse'))+
 row('Использовать · подтвердить','Use · confirm','E')+
 row('Удар рукой или оружием','Punch or melee attack',t('Левая кнопка мыши','Left click'))+
 row('Удар ногой','Kick',t('Правая кнопка мыши','Right click'))+
 row('Взять или опустить предмет','Pick up or put down','G')+
 row('Слепить, поднять или бросить снежок','Pack, pick up or throw snowball','E')+
 row('Положить или сложить снежок · толкать шагом','Set down or stack snowball · walk into it to roll','G')+
 row('Бросить предмет','Throw held object',t('E (без оружия также ЛКМ)','E · left click for non-weapons'))+
 row('Окно · створка / прыжок через проём','Window · sash / jump through opening','E')+
 row('Балкон · дверь / прыжок у перил','Balcony · door / jump over railing','E')+
 row('Войти в душ с открытой шторкой','Step into shower with curtain open','W A S D')+
 row('Инвентарь','Inventory','I')+
 row('Упаковать · достать дома','Pack · unpack at home','P')+
 row('Своя дверь','Your door','H')+
 row('Восстановить здание','Rebuild a ruin',t('Удерживать E','Hold E'))+
 (selectedMode==='free'&&launcher.found?row('Базука','Bazooka',t('V или левая кнопка мыши','V or left click')):'')+
 (selectedMode==='free'?row('Гараж · выбор и установка','Garage · select and install',arrows+' · E'):'')+
 row('Машина · газ и тормоз','Car · accelerate and brake','W / S  ·  Space')+
 row('Руль','Steer','A / D')+
 row('Из салона · от третьего лица','Cockpit · third person',t('Цифр. блок 1 / 2','Numpad 1 / 2'))+
 (selectedMode==='free'?row('АЗС · заправить бесплатно','Gas station · refuel for free',t('Удерживать E','Hold E')):'')+
 row('Выйти из машины','Get out of car',t('E или левая кнопка мыши','E or left click'))+
 row('Взгляд назад','Look behind','R')+
 row('Сигнал','Horn','H')+
 (selectedMode==='free'&&workshop.level.nitro?row('Нитро','Nitro','Shift + W'):'')+
 row('Карта','Map','M')+
 row('Курсор на карте','Map cursor',t('Мышь или стрелки','Mouse or arrows'))+
 row('Приблизить на карте','Inspect on map',t('Z или правая кнопка мыши','Z or right mouse button'))+
 row('Автобусный маршрут','Bus line','B')+
 row('Подземные тоннели на карте','Underground tunnels on map','T')+
 (selectedMode==='free'?row('Метка маршрута','Route waypoint',t('Щелчок или E / Del','Click or E / Del')):'')+
 row('Часы','Watch','C')+
 row('Погода · с открытыми часами','Change weather · with watch open',t('Колесо мыши','Mouse wheel'))+
 row('Фонарик · фары','Flashlight · headlights','F')+
 row('Автобус · сесть или выйти','Bus · board or exit','E')+
 row('Лифт · выбор этажа','Lift · choose floor',arrows+t(' или колесо',' or wheel'))+
 (selectedMode==='free'?row('Запасы и цены · пешком','Inventory and prices · on foot','J'):'')+
 (selectedMode==='story'?row('Журнал','Journal','J  ·  ← →')+
 row('Следующая реплика','Next line',t('Пробел','Space'))+
 row('Пропустить ролик','Skip cinematic',t('E или левая кнопка мыши','E or left click')):'')+
 row('Закрыть','Close','Esc')+
 row('Пауза','Pause','F10')+
 row('Язык','Language','L')+
 section('В машине · геймпад','In car · controller')+
 row('Руль','Steer',left)+
 row('Газ · задний ход','Accelerate · reverse','RT  ·  LT')+
 row('Тормоз','Brake','LB')+
 row('Нитро','Nitro (hold)','B')+
 row('Сигнал','Horn',cross+' →')+
 row('Фары','Headlights','X')+
 row('Обзор','Look around',t('Правый стик','Right stick'))+
 row('Взгляд назад','Look behind','RB')+
 row('Выйти из машины','Get out of car','A')+
 row('Часы','Watch',t('Правый стик, нажать','Right stick click'))+
 row('Карта','Map','Y')+
 row('Курсор на карте','Map cursor',t('Правый стик','Right stick'))+
 row('Приблизить на карте','Inspect on map','View')+
 row('Автобусный маршрут на карте','Bus line on map','RB')+
 row('Закрыть карту или часы','Close map or watch','B')+
 row('Пауза','Pause','Start')+
 '</tbody>';
}
$('controlsBtn').onclick=()=>{
 if(!menuVisible()||!selectedMode||guideDialog.open)return;
 controlsGuide();guideDialog.showModal();$('bindingsScroll').scrollTop=0;
};
$('closeControls').onclick=()=>guideDialog.close();
guideDialog.addEventListener('keydown',e=>{
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){
  e.preventDefault();$('bindingsScroll').scrollBy(0,e.key==='ArrowDown'?64:-64)
 }
});
function refreshTitle(){
 $('controlsBtn').textContent=bi('Управление','Controls');
 if(!selectedMode||atTitle){drawTitle();return}
 $('cover').classList.add('paused');
 $('cover').classList.remove('title','busy');
 $('loadStatus').hidden=true;$('loader').hidden=true;
 $('start').hidden=false;$('label').textContent=bi('Продолжить','Resume');
 $('mainMenu').textContent=bi('Главное меню','Main menu');
 $('restart').hidden=false;
 if(selectedMode==='free'){
  $('restart').textContent=bi('Новая прогулка','New Free Roam');
  $('restartHeading').textContent=bi('Начать прогулку заново?','Start Free Roam over?');
  $('restartDialog').querySelector('p').textContent=bi('Сбросить город, квартиру, машину, улучшения и запасы? Сюжет сохранится.','Reset the town, apartment, car, upgrades, inventory and location? Your Story Mode save will stay intact.');
 }
}
function selectMode(mode){
 if(!booted||missionMenu.open)return;
 if(!selectedMode){
  resetSnowPlay();atTitle=false;selectedMode=mode;
  if(mode==='free')startFreeplay();
  else startStory();
  filmLast=performance.now();
  refreshTitle();
 }
}
function pickWorld(id){
 if(!booted||missionMenu.open)return;
 if(!selectedMode){
  const free=id==='wander'||id==='newFree';
  if(id==='newFree'||id==='newStory'){
   try{(free||!practice?localStorage:sessionStorage).removeItem(free?roamKey:saveKey)}
   catch{storageUnavailable()}
  }
  selectMode(free?'free':'story');
  saveWalk();
 }
 startWalk();
}
$('mainMenu').onclick=()=>{
 saveWalk();atTitle=true;active=false;resetKeys();target=null;if(ac)ac.suspend();drawTitle();
};
$('restart').onclick=e=>{
 e.stopPropagation();
 const dialog=$('restartDialog');dialog.returnValue='cancel';dialog.showModal();
};
$('restartDialog').onclose=()=>{
 if($('restartDialog').returnValue!=='restart')return;
 if(selectedMode==='free')return resetRoam();
 resetting=true;
 try{(practice?sessionStorage:localStorage).removeItem(saveKey)}catch{}
 try{sessionStorage.setItem(replayKey,'1')}catch{}
 location.reload();
};
intro=!resumed;if(intro){weather(0);shot(0)}
if(!cockpit)makeCockpit();
