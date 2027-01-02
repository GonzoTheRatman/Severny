console.info('Severny',blocks.length,'blocks,',registry.size,'homes,',Math.round(performance.now()-start),'ms');
let last=performance.now(),soundTimer=0,pendingSave=false;
let resumeCaptureTimer=0,resumeCaptureRetried=false;
function frame(now){
 pollPad();
 if(atTitle){last=now;requestAnimationFrame(frame);return}
 if(!first&&!active&&!fading&&now-last<32){requestAnimationFrame(frame);return}
 if(active&&now-last<140)adjustQuality(now-last);
 if(active&&selectedMode&&!document.hidden)updateBuses(Math.max(0,(now-last)/1000));
 const dt=Math.max(0,Math.min(.052,(now-last)/1000));last=now;frameDelta=dt;
 if(active||(!inside&&!detained()))time+=dt;
 if(selectedMode==='story'&&finale()){disasterFrame(dt);requestAnimationFrame(frame);return}
 padLook(dt);
 if(selectedMode==='story'&&detained()){
  detentionFrame(dt,Math.max(0,Math.min(.25,(now-filmLast)/1000)));filmLast=now;
  requestAnimationFrame(frame);return;
 }
 if(selectedMode==='story'){
  yardFrame(dt);
  updateConversation(dt);
 }
 tickPlayerFall(active?dt:0);
 if(active&&intro){
  filmTime+=Math.max(0,Math.min(.25,(now-filmLast)/1000));
  if(filmTime>=18)finishIntro();
  else shot(filmTime);
 }else if(active&&!fading){
  if(lift)runLift(dt);else if(travelAllowed()){if(driving)drive(dt);else if(riding)busPrompt();else if(!blow&&!playerFall)walk(dt)}
  updateCrashCars(dt);
  updateHouse(dt);
  weather(dt);soundTimer-=dt;if(soundTimer<=0){audio();soundTimer=.084}
  saveAge+=dt;if(saveAge>=1&&(story.started||selectedMode==='free')){
   if(!pendingSave){
    pendingSave=true;
    const commit=()=>{pendingSave=false;if(!resetting)saveWalk()};
    if(window.requestIdleCallback)requestIdleCallback(commit,{timeout:350});else setTimeout(commit,0)
   }
  }
 }
 filmLast=now;
 if(active&&intro&&(soundTimer-=dt)<=0){audio();soundTimer=.084}
 busPanelUpdate();
 decorHUD();
 pose();
 updateStrike(dt);
 updateSnowPlay(active&&!fading&&travelAllowed()?dt:0);
 if(active&&travelAllowed()&&!fading)updateProps(inside||town,dt);
 if(selectedMode==='free')launcherFrame(active?dt:0);
 $('lens').classList.toggle('aim',!!(active&&canLaunch()||active&&((inside||town).props||target?.stock)&&!tool&&!fading&&!inside?.seated&&(target?.type==='house'||target?.type==='prop'||target?.type==='salvage')));
 if(selectedMode==='story'){threadObjects(dt);sixUpdate(dt)}
 daylight(active&&!intro&&!fading?dt:0);beginResidentFrame(active&&!intro&&!fading?dt:0);life();
 if(selectedMode==='story')storyUI(dt);
 if(selectedMode==='free'){freeplayHUD(dt);guideRoad()}
 const w=inside||town;illumination(w,lift?carEye:player);cull(w);
 renderView(w);drawWrist(dt);drawHeldMap(dt);drawStrike();requestAnimationFrame(frame);
}
await loading('Шейдеры',.692);
await prepareStreets();prepareSun();await prepareWrist();await prepareHeldMap();await prepareHomes();await prepareRuntimeGraphics();
last=performance.now();frame(last);

progressShare=1;booted=true;setLanguage(language);
 try{
  if(sessionStorage.getItem(afterlifeKey)){
   sessionStorage.removeItem(afterlifeKey);autoFilm=false;selectMode('free');
  }
 }catch{}
 if(chosenWorld)finishChoice();
 if(autoFilm)selectMode('story');
 if(autoFilm){active=true;filmLast=performance.now();$('cover').classList.add('off')}
function startWalk(retry=false){if(missionMenu.open||!selectedMode)return;
 if(!booted)return;
 soundInit();
 if(usingPad&&!document.pointerLockElement){
  clearTimeout(resumeCaptureTimer);resumeCaptureTimer=0;pauseRequested=false;
  active=true;$('cover').classList.add('off');refreshTitle();resetKeys();
  if(lift)showLift();
  if(ac)ac.resume();
  return;
 }
 if(document.pointerLockElement===canvas){syncPointer();return}
 clearTimeout(resumeCaptureTimer);
 if(!retry)resumeCaptureRetried=false;
 // Escape briefly blocks capture in Chromium. Keep the Resume click's
 // activation and request once that cooldown has elapsed.
 const capture=()=>{
  resumeCaptureTimer=0;
  if(document.pointerLockElement===canvas||atTitle||missionMenu.open||guideDialog.open||$('restartDialog').open||document.hidden||pauseRequested)return;
  try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 };
 const delay=Math.max(0,1300-(performance.now()-pointerUnlockedAt));
 if(delay)resumeCaptureTimer=setTimeout(capture,delay);else capture();
}
// Browsers can refuse a lock silently; say so on the menu instead of doing nothing.
document.addEventListener('pointerlockerror',()=>{
 if(booted&&selectedMode&&!atTitle&&!resumeCaptureTimer&&!resumeCaptureRetried){
  resumeCaptureRetried=true;
  resumeCaptureTimer=setTimeout(()=>{resumeCaptureTimer=0;startWalk(true)},1300);
 }
});
refreshTitle();
