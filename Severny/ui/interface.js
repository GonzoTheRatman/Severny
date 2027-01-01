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
 const row=(ru,en,key,pad)=>'<tr><th scope="row">'+t(ru,en)+'</th><td>'+key+'</td><td>'+pad+'</td></tr>';
 const arrows=t('Стрелки','Arrows'),cross=t('Крестовина','D-pad'),left=t('Левый стик','Left stick');
 $('controlsTitle').textContent=t('Управление','Controls');
 $('closeControls').textContent=t('Назад','Back');
 $('bindings').innerHTML='<thead><tr><th>'+t('Действие','Action')+'</th><th>'+t('Клавиатура и мышь','Keyboard & mouse')+'</th><th>'+t('Геймпад','Gamepad')+'</th></tr></thead><tbody>'+
 row('Движение','Move','W A S D',left)+
 row('Обзор','Look',t('Мышь','Mouse'),t('Правый стик','Right stick'))+
 row('Действие · подтвердить','Interact · Confirm',t('E или левая кнопка мыши','E or left click'),'A')+
 row('Вещи в квартире · взять / опустить','Apartment objects · Pick up / drop','G','RB')+
 row('Упаковать вещь / достать дома','Pack an object / unpack at home','P','—')+
 row('Своя дверь · цвет и табличка','Your door · paint and nameplate','H','—')+
 row('Восстановить здание','Rebuild a ruin',t('Удерживать E','Hold E'),t('Удерживать A','Hold A'))+
 (selectedMode==='free'&&launcher.found?row('Базука · взять / выстрелить','Bazooka · equip / fire',t('V / Левая кнопка мыши','V / Left click'),'RB / LB'):'')+
 row('Бросить предмет','Throw held object',t('E или левая кнопка мыши','E or left click'),'A')+
 row('Бег','Run',t('Удерживать Shift','Hold Shift'),t('Нажать левый стик','Click left stick'))+
 row('Фонарик','Flashlight','F','X')+
 row('Карта','Map','M','Y')+
 row('Карта · автобусный маршрут','Map · bus line','B','RB')+
 row('Автобус · сесть / выйти на остановке','Bus · board / exit at stop','E','A')+
 row('Карта · курсор','Map · cursor',t('Мышь или стрелки','Mouse or arrows'),left)+
 (selectedMode==='free'?row('Метка · поставить / убрать','Waypoint · set / clear',t('Щелчок или E / Del','Click or E / Del'),'A / X'):'')+
 row('Часы','Watch','C',cross+' ↑')+
 (selectedMode==='story'?row('Журнал · страницы','Journal · Pages','J  /  ← →','View  /  '+cross+' ← →')+
 row('Следующая реплика','Next line',t('Пробел','Space'),'—')+
 row('Пропустить ролик','Skip cinematic',t('E или левая кнопка мыши','E or left click'),'A'):'')+
 row('Лифт · выбор этажа','Elevator · Choose floor',arrows+t(' или колесо',' or wheel'),cross)+
 row('Телевизор · выбор','TV · Select',arrows,cross)+
 row('Закрыть предмет','Close equipment','Esc','B')+
 row('Вперёд · назад','Drive · Reverse','W / S','RT / LT')+
 row('Руль','Steer','A / D',left)+
 row('Тормоз','Brake',t('Пробел','Space'),'LB')+
 row('Взгляд назад','Look behind','R','RB')+
 (selectedMode==='free'?row('Запасы и цены · пешком','Parts and prices · on foot','J','View')+
 row('Гараж · выбор / установка','Garage · select / install',arrows+' / E',cross+' / A')+
 row('Фары','Headlights','F','X')+
 (workshop.level.nitro?row('Нитро','Nitro','Shift + W','B + RT'):'')+
 row('Сигнал','Horn','H',cross+' →'):'')+
 row('Пауза','Pause','Esc','Start')+
 row('Язык','Language','L','—')+'</tbody>';
}
$('controlsBtn').onclick=()=>{
 if(active||!selectedMode||guideDialog.open)return;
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
 const paused=!!selectedMode;
 $('cover').classList.toggle('paused',paused);
 $('cover').classList.toggle('ready',booted);
 $('label').textContent=paused?bi('Продолжить','Resume'):bi('Сюжет','Story Mode');
 $('wander').textContent=hasRoamSave()?bi('Продолжить прогулку','Resume Free Roam'):bi('Свободная игра','Free Roam');
 $('mainMenu').textContent=bi('Главное меню','Main menu');
 $('restart').hidden=!paused;
 if(selectedMode==='free'){
  $('restart').textContent=bi('Новая прогулка','New Free Roam');
  $('restartHeading').textContent=bi('Начать прогулку заново?','Start Free Roam over?');
  $('restartDialog').querySelector('p').textContent=bi('Сбросить город, квартиру, машину, улучшения и запасы? Сюжет сохранится.','Reset the town, apartment, car, upgrades, inventory and location? Your Story Mode save will stay intact.');
 }
}
function selectMode(mode){
 if(!booted||missionMenu.open)return;
 if(!selectedMode){
  selectedMode=mode;
  if(mode==='free')startFreeplay();
  else startStory();
  filmLast=performance.now();
  refreshTitle();
 }
}
$('start').onclick=()=>{selectMode('story');startWalk()};
$('wander').onclick=()=>{selectMode('free');startWalk()};
$('mainMenu').onclick=()=>{saveWalk();location.reload()};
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
