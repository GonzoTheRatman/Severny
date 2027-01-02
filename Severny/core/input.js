// Any key on the menu starts the walk, the same as clicking it.
// Escape may be consumed by the browser to unlock the pointer before
// any key event reaches us. Treat either event as a single dismissal.
let dismissedAt=-Infinity;
let pointerUnlockedAt=-Infinity;
let pauseRequested=false;
let sprintShiftChord=false;
const menuVisible=()=>$('cover').classList.contains('off')===false;
function pauseGame(){
 pauseRequested=true;
 clearTimeout(resumeCaptureTimer);resumeCaptureTimer=0;resumeCaptureRetried=true;
 if(document.pointerLockElement===canvas)document.exitPointerLock();else syncPointer();
}
function dismissEquipment(){
 if(!travelAllowed())resetKeys();
 dismissedAt=performance.now();toggleTool(tool);
}
function recoverMouse(){
 if(active&&!document.pointerLockElement&&!tool){
  startWalk();
 }
}
canvas.addEventListener('contextmenu',e=>{if(active)e.preventDefault()});
canvas.addEventListener('mousedown',e=>{
 if(railStop.ride||e.button!==2||!active||missionMenu.open||guideDialog.open||$('restartDialog').open)return;
 if(tool==='map')keys.mapMouse=true;
 else if(document.pointerLockElement===canvas)startStrike(true);
});
document.addEventListener('mouseup',e=>{if(e.button===2)keys.mapMouse=false});
canvas.addEventListener('click',e=>{
  if(railStop.ride||e.button!==0||!active||missionMenu.open||guideDialog.open||$('restartDialog').open)return;
  if(document.pointerLockElement!==canvas){setInputDevice(false);startWalk();return}
  if(playerFall)return;
  if(heldWeapon()||(inside||town).held?.meal){startStrike(false);return}
  if(canLaunch()){launch();return}
  if(canStrike()&&!(inside||town).held&&!snowPlay.held){startStrike(false);return}
  onKeyDown(fakeKey('KeyE'));
 });
function onKeyDown(e,fromPad=false){
 if($('bag').open){bagKey(e);return}
 if(atTitle||doorDialog.open||!booted||$('restartDialog').open||guideDialog.open)return;
 if(railStop.ride&&e.code!=='Escape'&&e.code!=='F10'){
  if(active){e.preventDefault();if(!e.repeat&&e.code==='KeyE'&&railStop.ride.elapsed>.5)railStop.ride.skip=true}
  return;
 }
 if(active&&!menuVisible()&&!tool&&!lift&&!driving&&shiftTalking&&e.code==='Space'){e.preventDefault();if(!e.repeat){speechTime=0;nextShiftLine()}return}
 if(e.code==='Backquote'||e.key==='\u0060'){
  e.preventDefault();if(!e.repeat)toggleMissionMenu();return
 }
 if(missionMenu.open)return;
 if(active&&e.code==='F10'){e.preventDefault();if(!e.repeat)pauseGame();return}
 if(autoFilm&&intro&&e.code==='Escape'){autoFilm=false;syncPointer();return}
 if(!active&&(['Space','Enter'].includes(e.code)&&e.target?.closest?.('#cover button')||e.code==='Tab'||(e.target?.closest?.('#languages,#restart')&&['Space','Enter'].includes(e.code))))return;
 if(!e.repeat&&e.code==='KeyL'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  setLanguage(language==='ru'?'en':'ru');return
 }
 if(menuVisible()){
  if(e.code==='Escape'&&!e.repeat&&performance.now()-pointerUnlockedAt>100){
   e.preventDefault();
   active=true;$('cover').classList.add('off');$('start').blur();
   startWalk();
  }
  return;
 }
 setInputDevice(fromPad);
 if(active&&e.code==='Escape'){
  if(tool){e.preventDefault();dismissEquipment();return}
  if(!document.pointerLockElement&&!e.repeat){
   clearTimeout(resumeCaptureTimer);resumeCaptureTimer=0;resumeCaptureRetried=true;
   syncPointer();
  }
  return;
 }
 if(!active)return;
 if(!driving&&!lift&&!intro&&!fading&&(!tool||tool==='map'||tool==='watch')&&
    (e.code==='ShiftLeft'||e.code==='ShiftRight')){
  if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   toggleSprint();sprintShiftChord=!fromPad;
  }
  return;
 }
 if(story.step==='ashes'){
  if(e.code!=='KeyE'||fromPad||e.key!==e.code)keys[e.code]=true;
  return;
 }if(finale()||blow)return;
 if(detained()){
  if(e.repeat)return;
  if(story.step==='custody'){
   if(e.code==='Space'||e.code==='KeyE')enterPrison();
  }else if(e.code==='KeyE')cellAction();else keys[e.code]=true;
  return
 }
 if(intro){if(!e.repeat&&['Space','KeyE','Enter'].includes(e.code))finishIntro();return}
 if(fading||windowFall||playerFall)return;
 if(driving&&travelAllowed()&&(e.code==='Numpad1'||e.code==='Numpad2')){
  e.preventDefault();
  if(!e.repeat)drivingCamera(e.code==='Numpad2');
  return;
 }
 if(snowPlay.held){
  if(!tool&&!e.repeat&&e.code==='KeyE')throwSnow();
  if(!tool&&!lift&&!e.repeat&&e.code==='KeyG')packSnow();
  if(['KeyE','KeyG','KeyP','KeyV'].includes(e.code))return;
 }
 if(e.code==='KeyK'&&travelAllowed()&&!lift&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
  if(e.shiftKey&&sprintShiftChord){toggleSprint();sprintShiftChord=false}
  cycleGloves(e.shiftKey?-1:1);return;
 }
 if(e.code==='KeyI'&&!tool&&!e.repeat){openBag(false);return}
 if(tool==='map'&&mapKey(e))return;
 if(tool==='gym'){
  e.preventDefault();if(!e.repeat)gymTrainerKey(e.code);return;
 }
 if(tool==='workshop'){
  e.preventDefault();
  if(!e.repeat||e.code.startsWith('Arrow'))orderKey(e.code);
  return;
 }
 if(selectedMode==='free'&&travelAllowed()&&!lift&&!e.repeat){
  if(!tool&&e.code==='KeyJ'&&driving&&garageParked()&&Math.abs(speed)<.5){
   servicedVisit=driving;garageStopTime=0;speed=0;
   workshop.met=true;serviceCar(driving);openOrder('garage');return;
  }
  if(!tool&&e.code==='KeyJ'&&workshop.met&&!driving){openOrder('inventory');return}
  if(tuning()&&(e.code==='KeyH'||e.code==='ArrowRight')){soundHorn();return}
 }
 if(tool==='record'){if(!e.repeat)recordKey(e.code);return}
 if(!tool&&!lift&&!driving&&!e.repeat&&chapterTwo()&&e.code==='KeyJ'){
  showRecord(chapterSix()?'plan':townChapter()?'townLog':'log');return
 }
 if(lift){
  if(e.code==='Backspace'||e.code.startsWith('Arrow'))e.preventDefault();
  if(!e.repeat||e.code.startsWith('Arrow'))liftKey(e);
  return;
 }
 if(e.repeat)return;
 if(!tool&&!fading&&!lift&&e.code==='KeyH'&&personalDoor(target)){editDoor();return}
 if(e.code==='KeyP'&&!e.repeat){packKey();return}
 if(e.code==='KeyG'&&((inside||town).props||target?.stock)&&!tool&&!lift&&!blow){
  if((inside||town).held)releaseProp(false);
  else if(target?.type==='prop'||target?.owner?.type==='prop')grabProp(target.owner||target);
  return;
 }
 if(e.code==='KeyV'&&outsideOnFoot()&&launcher.found){launcher.armed=!launcher.armed;click();return}
 if(e.code==='KeyE'){
  if((fromPad||e.key!==e.code)&&atPump()&&workshop.fuel<100){
   if(fromPad)padOwned.KeyE=true;
   keys.KeyE=true;return;
  }
  if(!tool&&heldWeapon()&&!scrapDropFocus(false)){releaseProp(true);return}
  if(cacheNearby()){claimLauncher();return}
  if(canRebuildHere()&&nearestRuin().range<rebuildRange){
   if(fromPad||e.key!==e.code)keys.KeyE=true;
   return;
  }
  if(!tool)interact();return;
 }
 if(e.code==='KeyM'||e.code==='KeyC'){toggleTool(e.code==='KeyM'?'map':'watch');return}
 keys[e.code]=true;
 if(!travelAllowed())return;

 if(e.code==='KeyF'){
  if(driving)headlights=!headlights;else flash=!flash;
  click();saveWalk();
 }
}
document.addEventListener('keydown',e=>{
 delete padOwned[e.code];onKeyDown(e);
});
document.addEventListener('wheel',e=>{
 if(!active||tool!=='watch'||lift||fading||!e.deltaY)return;
 e.preventDefault();cycleWeather(Math.sign(e.deltaY));
},{passive:false});
document.addEventListener('keyup',e=>{
 keys[e.code]=false;
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')sprintShiftChord=false;
});
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement!==canvas)return;
 if(railStop.ride||intro||story.step==='custody'||blow||story.step==='meltdown')return;
 if(active&&tool==='map'){moveMapCursor(e.movementX,e.movementY,e);return}
 if(active&&!fading&&lookAllowed()&&!lift&&driving){
  driverLook(e.movementX*.002,e.movementY*.002);return;
 }
 if(active&&!fading&&lookAllowed()&&!lift){yaw-=e.movementX*.002;pitch=Math.max(-1.48,Math.min(1.48,pitch-e.movementY*.002))}
});
document.addEventListener('pointerlockchange',syncPointer);
function syncPointer(){if(atTitle||missionMenu.open||$('bag').open||!selectedMode)return;
 const locked=document.pointerLockElement===canvas;
 if(!locked&&active&&!menuVisible())pointerUnlockedAt=performance.now();
 // Releasing the cursor with Escape is independent of pausing the simulation.
 if(!locked&&active&&!pauseRequested&&!doorDialog.open){
  if(tool)dismissEquipment();
  if(!menuVisible()){
   $('cover').classList.remove('off');refreshTitle();
   $('start').focus({preventScroll:true});
  }
  resetKeys();target=null;$('hint').textContent='';saveWalk();return;
 }
 pauseRequested=false;
 active=locked;
 $('cover').classList.toggle('off',active);refreshTitle();
 if(!active){
  if(!guideDialog.open&&!doorDialog.open)$('start').focus({preventScroll:true});
  if(detained())$('black').style.opacity=0;
  if(driving)speed=0;
  resetKeys();$('hint').textContent='';target=null;raise=mapRaise=mapFocus=0;$('paper').hidden=true;saveWalk();
 }else if(lift)showLift();
 else if(tool==='map'){drawMap();$('paper').hidden=false}
 if(ac)ac[active?'resume':'suspend']();
}
window.addEventListener('blur',()=>{
 dismissedAt=-Infinity;
 if(active&&!document.pointerLockElement)syncPointer();
 resetKeys();saveWalk();
});
window.addEventListener('pagehide',saveWalk);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveWalk()});
