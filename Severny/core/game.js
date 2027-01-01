console.info('Severny',blocks.length,'blocks,',registry.size,'homes,',Math.round(performance.now()-start),'ms');
let last=performance.now(),soundTimer=0,pendingSave=false;
function frame(now){
 if(!missionMenu.open)pollPad();
 if(!first&&!active&&!fading&&now-last<32){requestAnimationFrame(frame);return}
 if(active&&now-last<140)adjustQuality(now-last);
 if(active&&selectedMode&&!document.hidden)updateBuses(Math.max(0,(now-last)/1000));
 const dt=Math.max(0,Math.min(.052,(now-last)/1000));last=now;frameDelta=dt;
 if(active||(!inside&&!detained()))time+=dt;
 if(selectedMode==='story'&&finale()){disasterFrame(dt);requestAnimationFrame(frame);return}
 if(selectedMode==='story'&&detained()){
  if(story.step==='prison')padLook(dt);
  detentionFrame(dt,Math.max(0,Math.min(.25,(now-filmLast)/1000)));filmLast=now;
  requestAnimationFrame(frame);return;
 }
 if(selectedMode==='story'){
  yardFrame(dt);
  updateConversation(dt);
 }
 if(!blow)padLook(dt);
 if(active&&intro){
  filmTime+=Math.max(0,Math.min(.25,(now-filmLast)/1000));
  if(filmTime>=18)finishIntro();
  else shot(filmTime);
 }else if(active&&!fading){
  if(lift)runLift(dt);else if(!tool){if(driving)drive(dt);else if(riding)busPrompt();else if(!blow)walk(dt)}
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
 if(tool==='map'&&transit.map&&active)updateBusMap();
 decorHUD();
 pose();
 if(active&&!tool&&!fading)updateProps(inside,dt);
 if(selectedMode==='free')launcherFrame(active?dt:0);
 $('lens').classList.toggle('aim',!!(active&&canLaunch()||active&&flat&&!tool&&!fading&&!inside?.seated&&(target?.type==='house'||target?.type==='prop'||target?.type==='salvage')));
 if(selectedMode==='story'){threadObjects(dt);sixUpdate(dt)}
 daylight(active&&!intro&&!fading?dt:0);life();
 if(selectedMode==='story')storyUI(dt);
 if(selectedMode==='free'){freeplayHUD(dt);guideRoad()}
 const w=inside||town;illumination(w,lift?carEye:player);cull(w);
 renderView(w);drawWrist(dt);requestAnimationFrame(frame);
}
await loading('Шейдеры',.692);
await prepareStreets();prepareSun();await prepareWrist();await prepareHomes();
last=performance.now();frame(last);

$('loadBar').style.width='100%';$('loader').classList.add('done');
$('label').textContent=resumed?'Продолжить':'Начать историю';
booted=true;setLanguage(language);padReady=true;
 try{
  if(sessionStorage.getItem(afterlifeKey)){
   sessionStorage.removeItem(afterlifeKey);autoFilm=false;selectMode('free');
  }
 }catch{}
 if(autoFilm)selectMode('story');
 if(autoFilm){active=true;filmLast=performance.now();$('cover').classList.add('off')}
function startWalk(){if(missionMenu.open||!selectedMode)return;
 if(!booted)return;
 const lock=canvas.requestPointerLock();
 if(lock&&lock.catch)lock.catch(error=>console.warn('Pointer lock refused',error));
 soundInit();
}
// Browsers can refuse a lock silently; say so on the menu instead of doing nothing.
document.addEventListener('pointerlockerror',()=>{
 if(booted&&!active&&$('start').style.display!=='none')$('label').textContent=tr('Повторить попытку');
});
refreshTitle();
