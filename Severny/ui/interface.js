function cueMotion(el,name){
 if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const frames=name==='line'?[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0'}]:
  name==='read'?[{scale:'.97',opacity:.67},{scale:'1',opacity:1}]:
  [{opacity:.15,translate:'-7px 0'},{opacity:1,translate:'0 0'}];
 el.animate(frames,{duration:name==='line'?310:240,easing:'ease-out'});
}
let resumed=false;
function refreshTitle(){
 refreshControlsLabel();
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
 if(railStop.ride)leaveRailway();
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
if(!cockpit){
 const rear=await prepareRearScene();
 await loading('Салон автомобиля',.895);
 await prepareCockpit(rear);
}
