// Any key on the menu starts the walk, the same as clicking it.
// Escape may be consumed by the browser to unlock the pointer before
// any key event reaches us. Treat either event as a single dismissal.
let dismissedAt=-Infinity;
function dismissEquipment(){
 dismissedAt=performance.now();toggleTool(tool);resetKeys();
}
function recoverMouse(){
 if(active&&!document.pointerLockElement&&!tool){
  if(autoFilm&&!ac)soundInit();
  const lock=canvas.requestPointerLock();
  lock?.catch(()=>{}); // A fresh user gesture may be required.
 }
}
canvas.addEventListener('click',e=>{
  if(e.button!==0||!active||missionMenu.open||guideDialog.open||$('restartDialog').open)return;
  if(canLaunch()){launch();return}
  onKeyDown(padEvent('KeyE'));
 });
// Xbox-style controllers through the Gamepad API (standard layout). Sticks and
// triggers feed the same walk, drive and look code as WASD and the mouse; buttons
// fire the same key handlers. A pad cannot capture the pointer, so padLive keeps
// the game running after a pad-only start.
let padLive=false,usingPad=false,padReady=false,padRunning=false;
const padIn={lx:0,ly:0,rx:0,ry:0},padPrev=[],padOwned=Object.create(null);
const PAD_EDGE={0:'KeyE',8:'KeyJ',2:'KeyF',3:'KeyM',11:'KeyC',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
const padEvent=code=>({code,key:code,repeat:false,ctrlKey:false,metaKey:false,altKey:false,preventDefault(){}});
function stick(x,y){
 const m=Math.hypot(x,y);
 if(m<.18)return [0,0];
 const k=Math.min(1,(m-.18)/.82)/m;
 return [x*k,y*k];
}
function padPause(){
 padLive=false;padRunning=false;
 if(document.pointerLockElement)document.exitPointerLock();
 syncPointer();
}
function padStart(){
 selectMode(document.activeElement===$('wander')?'free':'story');padLive=true;syncPointer();startWalk();
}
// Several pads can be connected at once (e.g. a DualSense and an Xbox pad). Use the
// first one that is actively pressed; otherwise prefer an XInput/Xbox pad, then any.
function pickPad(){
 const pads=[...(navigator.getGamepads?.()||[])].filter(p=>p?.connected);
 const live=p=>p.buttons.some(b=>b.pressed)||p.axes.some(a=>Math.abs(a)>.3);
 return pads.find(live)||pads.find(p=>/xinput|xbox/i.test(p.id))||pads[0]||null;
}
function pollPad(){
 if(!padReady||doorDialog.open||$('restartDialog').open)return;
 const gp=pickPad();
 if(!gp){
  for(const code in padOwned)if(padOwned[code]){keys[code]=false;padOwned[code]=false}
  padIn.lx=padIn.ly=padIn.rx=padIn.ry=0;padPrev.length=0;
  return;
 }
 const b=gp.buttons,down=i=>!!b[i]?.pressed,edge=i=>down(i)&&!padPrev[i];
 [padIn.lx,padIn.ly]=stick(gp.axes[0]||0,gp.axes[1]||0);
 [padIn.rx,padIn.ry]=stick(gp.axes[2]||0,gp.axes[3]||0);
 const lt=b[6]?.value||0,rt=b[7]?.value||0;
 if(padIn.lx||padIn.ly||padIn.rx||padIn.ry||lt>.3||rt>.3)usingPad=true;
 if(!active){
  // On the title screen A or Start begins the walk.
  if(guideDialog.open){
   if(edge(1)||edge(9)||edge(0))guideDialog.close();
   else if(edge(12)||edge(13))$('bindingsScroll').scrollBy(0,edge(13)?100:-100);
  }else{
   if(edge(14)||edge(15))$(edge(14)?'start':selectedMode?'controlsBtn':'wander').focus();
   if(edge(0)&&selectedMode&&document.activeElement===$('controlsBtn'))$('controlsBtn').click();
   else if(edge(0)||edge(9))padStart();
  }
 }else if(edge(9)&&!tool){
  padPause(); // Start pauses the game, as Escape does.
 }else{
  if(tool&&(edge(9)||edge(1)))dismissEquipment(); // Start or B closes the equipment.
  for(const i in PAD_EDGE){
   const code=PAD_EDGE[i];
   if(edge(+i)){onKeyDown(padEvent(code),true);usingPad=true}
   else if(padPrev[i]&&!down(+i))keys[code]=false;
  }
  // L3 toggles running on and off with a single press.
  if(edge(10)){padRunning=!padRunning;usingPad=true}
  if(edge(5)&&outsideOnFoot())onKeyDown(padEvent('KeyV'),true);
  if(edge(4)&&canLaunch())launch();
  if(edge(5)&&flat&&!tool)onKeyDown(padEvent('KeyG'),true);
  if(edge(5)&&tool==='map')onKeyDown(padEvent('KeyB'),true);
  const want={Space:down(4),KeyR:down(5),ShiftLeft:tuning()?down(1):padRunning,KeyW:rt>.3,KeyS:lt>.3};
  for(const code in want){
   if(want[code]){keys[code]=true;padOwned[code]=true;usingPad=true}
   else if(padOwned[code]){keys[code]=false;padOwned[code]=false}
  }
 }
 for(let i=0;i<b.length;i++)padPrev[i]=down(i);
}
// Right stick looks around, at the same rate as the mouse.
function padLook(dt){
 if(active&&tool==='map'){moveMapCursor((padIn.rx||padIn.lx)*dt*525,(padIn.ry||padIn.ly)*dt*525);return}
 if(!active||fading||tool||lift)return;
 const k=2.4*dt;
 if(driving){
  glance=Math.min(1.51,Math.max(-1.51,glance-padIn.rx*k));
  pitch=Math.max(-1.51,Math.min(.38,pitch-padIn.ry*k));
 }else{
  yaw-=padIn.rx*k;pitch=Math.max(-1.48,Math.min(1.48,pitch-padIn.ry*k));
 }
}
function onKeyDown(e,fromPad=false){
 if(doorDialog.open||!booted||$('restartDialog').open||guideDialog.open)return;
 if(active&&!tool&&!lift&&!driving&&shiftTalking&&e.code==='Space'){e.preventDefault();if(!e.repeat){speechTime=0;nextShiftLine()}return}
 if(e.code==='Backquote'||e.key==='\u0060'){
  e.preventDefault();if(!e.repeat)toggleMissionMenu();return
 }
 if(missionMenu.open)return;
 if(autoFilm&&intro&&e.code==='Escape'){autoFilm=false;syncPointer();return}
 if(!active&&(['Space','Enter'].includes(e.code)&&e.target?.closest?.('#cover button')||e.code==='Tab'||(e.target?.closest?.('#languages,#restart')&&['Space','Enter'].includes(e.code))))return;
 if(!e.repeat&&e.code==='KeyL'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  setLanguage(language==='ru'?'en':'ru');return
 }
 usingPad=fromPad;
 if(active&&e.code==='Escape'){
  if(tool){e.preventDefault();dismissEquipment();return}
  if(padLive&&!tool){padPause();return}
  if(!document.pointerLockElement&&!e.repeat&&performance.now()-dismissedAt>180)syncPointer();
  return;
 }
 if(active&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)recoverMouse();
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
 if(fading)return;
 if(tool==='map'&&mapKey(e))return;
 if(tool==='workshop'){
  e.preventDefault();
  if(!e.repeat||e.code.startsWith('Arrow'))orderKey(e.code);
  return;
 }
 if(selectedMode==='free'&&!tool&&!lift&&!e.repeat){
  if(e.code==='KeyJ'&&workshop.met&&!driving){openOrder('inventory');return}
  if(tuning()&&(e.code==='KeyH'||e.code==='ArrowRight')){soundHorn();return}
 }
 if(tool==='record'){if(!e.repeat)recordKey(e.code);return}
 if(!tool&&!lift&&!driving&&!e.repeat&&chapterTwo()&&e.code==='KeyJ'){
  showRecord(chapterSix()?'plan':townChapter()?'townLog':'log');return
 }
 if(tool==='tv'){tvKey(e);return}
 if(lift){
  if(e.code==='Backspace'||e.code.startsWith('Arrow'))e.preventDefault();
  if(!e.repeat||e.code.startsWith('Arrow'))liftKey(e);
  return;
 }
 if(e.repeat)return;
 if(!tool&&!fading&&!lift&&e.code==='KeyH'&&personalDoor(target)){editDoor();return}
 if(e.code==='KeyP'&&flat){packKey();return}
 if(e.code==='KeyG'&&flat&&!tool&&!lift&&!blow){
  if(inside.held)releaseProp(false);
  else if(target?.type==='prop'||target?.owner?.type==='prop')grabProp(target.owner||target);
  return;
 }
 if(e.code==='KeyV'&&outsideOnFoot()&&launcher.found){launcher.armed=!launcher.armed;click();return}
 if(e.code==='KeyE'){
  if(cacheNearby()){claimLauncher();return}
  if(canRebuildHere()&&nearestRuin().range<rebuildRange){
   if(fromPad||e.key!==e.code)keys.KeyE=true;
   return;
  }
  if(!tool)interact();return;
 }
 if(e.code==='KeyM'||e.code==='KeyC'){toggleTool(e.code==='KeyM'?'map':'watch');return}
 keys[e.code]=true;
 if(tool)return;

 if(e.code==='KeyF'){flash=!flash;click();saveWalk()}
}
document.addEventListener('keydown',onKeyDown);
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{
 if(intro||story.step==='custody'||blow||story.step==='meltdown')return;
 if(active&&tool==='map'){moveMapCursor(e.movementX,e.movementY,e);return}
 if(active&&!fading&&!tool&&!lift&&driving){
  glance=Math.min(1.51,Math.max(-1.51,glance-e.movementX*.002));
  pitch=Math.max(-1.51,Math.min(.38,pitch-e.movementY*.002));return;
 }
 if(active&&!fading&&!tool&&!lift){yaw-=e.movementX*.002;pitch=Math.max(-1.48,Math.min(1.48,pitch-e.movementY*.002))}
});
document.addEventListener('pointerlockchange',syncPointer);
function syncPointer(){if(missionMenu.open||!selectedMode)return;
 const locked=document.pointerLockElement===canvas||padLive;
 if(!locked&&active&&document.hasFocus()&&(tool||performance.now()-dismissedAt<180)){
  if(tool)dismissEquipment();
  recoverMouse();return;
 }
 active=locked;
 $('cover').classList.toggle('off',active);refreshTitle();
 if(!active){
  if(!guideDialog.open&&!doorDialog.open)$('start').focus({preventScroll:true});
  if(detained())$('black').style.opacity=0;
  if(driving)speed=0;
  resetKeys();$('hint').textContent='';target=null;raise=0;$('paper').hidden=true;$('tvset').hidden=true;saveWalk();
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
