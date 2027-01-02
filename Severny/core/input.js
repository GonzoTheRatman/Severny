// Any key on the menu starts the walk, the same as clicking it.
// Escape may be consumed by the browser to unlock the pointer before
// any key event reaches us. Treat either event as a single dismissal.
let dismissedAt=-Infinity;
let pointerUnlockedAt=-Infinity;
let pauseRequested=false;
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
 if(e.button!==2||!active||missionMenu.open||guideDialog.open||$('restartDialog').open)return;
 if(tool==='map')keys.mapMouse=true;
 else if(document.pointerLockElement===canvas)startStrike(true);
});
document.addEventListener('mouseup',e=>{if(e.button===2)keys.mapMouse=false});
canvas.addEventListener('click',e=>{
  if(e.button!==0||!active||missionMenu.open||guideDialog.open||$('restartDialog').open)return;
  if(document.pointerLockElement!==canvas){startWalk();return}
  if(playerFall)return;
  if(heldWeapon()){startStrike(false);return}
  if(canLaunch()){launch();return}
  if(canStrike()&&!(inside||town).held&&!snowPlay.held){startStrike(false);return}
  onKeyDown(fakeKey('KeyE'));
 });
// Xbox-style controller, used only while driving. Sticks steer and look, the
// triggers drive, and the buttons fire the same key handlers as the keyboard.
let usingPad=false;
const padIn={lx:0,ly:0,rx:0,ry:0},padPrev=[],padOwned=Object.create(null);
const PAD_EDGE={0:'KeyE',2:'KeyF',3:'KeyM',11:'KeyC',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
const fakeKey=code=>({code,key:code,repeat:false,ctrlKey:false,metaKey:false,altKey:false,preventDefault(){}});
function stick(x,y){
 const m=Math.hypot(x,y);
 if(m<.18)return [0,0];
 const k=Math.min(1,(m-.18)/.82)/m;
 return [x*k,y*k];
}
// Several pads can be connected at once (e.g. a DualSense and an Xbox pad). Use the
// first one that is actively pressed; otherwise prefer an XInput/Xbox pad, then any.
function pickPad(){
 const pads=[...(navigator.getGamepads?.()||[])].filter(p=>p?.connected);
 const live=p=>p.buttons.some(b=>b.pressed)||p.axes.some(a=>Math.abs(a)>.3);
 return pads.find(live)||pads.find(p=>/xinput|xbox/i.test(p.id))||pads[0]||null;
}
// Polled every frame, but only a driver uses the pad. Leaving the car releases it.
function pollPad(){
 const gp=driving&&active&&!menuVisible()&&!fading&&!$('bag').open&&!missionMenu.open?pickPad():null;
 if(!gp){
  for(const code in padOwned)if(padOwned[code]){keys[code]=false;padOwned[code]=false}
  padIn.lx=padIn.ly=padIn.rx=padIn.ry=0;padPrev.length=0;
  usingPad=false;
  return;
 }
 const b=gp.buttons,down=i=>!!b[i]?.pressed,edge=i=>down(i)&&!padPrev[i];
 [padIn.lx,padIn.ly]=stick(gp.axes[0]||0,gp.axes[1]||0);
 [padIn.rx,padIn.ry]=stick(gp.axes[2]||0,gp.axes[3]||0);
 const lt=b[6]?.value||0,rt=b[7]?.value||0;
 if(padIn.lx||padIn.ly||padIn.rx||padIn.ry||lt>.3||rt>.3)usingPad=true;
 if(tool&&(edge(9)||edge(1)))dismissEquipment(); // Start or B closes the equipment.
 else if(edge(9)){pauseGame();return} // Start opens the pause menu.
 for(const i in PAD_EDGE){
  const code=tool==='map'&&+i===2?'Delete':PAD_EDGE[i];
  if(edge(+i)){onKeyDown(fakeKey(code),true);usingPad=true}
  else if(padPrev[i]&&!down(+i))keys[code]=false;
 }
 if(edge(5)&&tool==='map')onKeyDown(fakeKey('KeyB'),true);
 const want={KeyZ:tool==='map'&&down(8),Space:down(4),KeyR:down(5)&&!tool,ShiftLeft:tuning()&&down(1),KeyW:rt>.3,KeyS:lt>.3};
 for(const code in want){
  if(want[code]){keys[code]=true;padOwned[code]=true;usingPad=true}
  else if(padOwned[code]){keys[code]=false;padOwned[code]=false}
 }
 for(let i=0;i<b.length;i++)padPrev[i]=down(i);
}
// Right stick: look around in the car, or move the map cursor while the map is open.
function padLook(dt){
 if(!driving||!active)return;
 if(tool==='map'){moveMapCursor(padIn.rx*dt*525,padIn.ry*dt*525);return}
 if(fading||!lookAllowed()||lift)return;
 const k=2.4*dt;
 driverLook(padIn.rx*k,padIn.ry*k);
}
function onKeyDown(e,fromPad=false){
 if($('bag').open){bagKey(e);return}
 if(atTitle||doorDialog.open||!booted||$('restartDialog').open||guideDialog.open)return;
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
 usingPad=fromPad;
 if(active&&e.code==='Escape'){
  if(tool){e.preventDefault();dismissEquipment();return}
  if(!document.pointerLockElement&&!e.repeat){
   clearTimeout(resumeCaptureTimer);resumeCaptureTimer=0;resumeCaptureRetried=true;
   syncPointer();
  }
  return;
 }
 if(!active)return;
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
document.addEventListener('keydown',onKeyDown);
document.addEventListener('wheel',e=>{
 if(!active||tool!=='watch'||lift||fading||!e.deltaY)return;
 e.preventDefault();cycleWeather(Math.sign(e.deltaY));
},{passive:false});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement!==canvas)return;
 if(intro||story.step==='custody'||blow||story.step==='meltdown')return;
 if(active&&tool==='map'){moveMapCursor(e.movementX,e.movementY,e);return}
 if(active&&!fading&&lookAllowed()&&!lift&&driving){
  driverLook(e.movementX*.002,e.movementY*.002);return;
 }
 if(active&&!fading&&lookAllowed()&&!lift){yaw-=e.movementX*.002;pitch=Math.max(-1.48,Math.min(1.48,pitch-e.movementY*.002))}
});
// The last device used decides which control names are shown, so mouse use switches back from the gamepad.
document.addEventListener('mousedown',()=>{usingPad=false});
document.addEventListener('mousemove',e=>{if(e.movementX||e.movementY)usingPad=false});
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
