console.info('Severny',blocks.length,'blocks,',registry.size,'homes,',Math.round(performance.now()-start),'ms');
let last=performance.now(),soundTimer=0,pendingSave=false;
let resumeCaptureTimer=0,resumeCaptureRetried=false;
// Only an isolated benchmark browser installs this observer before loading.
const performanceProbe=window.__severnyPerf;
function frame(now){
 const frameStarted=performanceProbe?performance.now():0;
 const trace=performanceProbe?{}:null;
 pollPad();
 if(atTitle){last=now;requestAnimationFrame(frame);return}
 if(!first&&!active&&!fading&&now-last<32){requestAnimationFrame(frame);return}
 if(railStop.ride){
  const elapsed=Math.max(0,(now-last)/1000);last=now;
  journeyFrame(elapsed);requestAnimationFrame(frame);return;
 }
 if(active&&now-last<140)adjustQuality(now-last);
 if(active&&selectedMode&&!document.hidden){
  const elapsed=Math.max(0,(now-last)/1000);updateBuses(elapsed);updateRailway(elapsed);
 }
 const dt=Math.max(0,Math.min(.052,(now-last)/1000));last=now;frameDelta=dt;
 if(active||(!inside&&!detained()))time+=dt;
 if(selectedMode==='story'&&finale()){disasterFrame(dt);performanceProbe?.rendered(now,performance.now()-frameStarted,tier);requestAnimationFrame(frame);return}
 padLook(dt);
 if(selectedMode==='story'&&detained()){
  detentionFrame(dt,Math.max(0,Math.min(.25,(now-filmLast)/1000)));filmLast=now;
  performanceProbe?.rendered(now,performance.now()-frameStarted,tier);requestAnimationFrame(frame);return;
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
  if(selectedMode==='free'&&freeplayAdmin.notices&&travelAllowed())tickCircuit(dt);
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
 if(trace)trace.simulation=performance.now()-frameStarted;
 busPanelUpdate();
 decorHUD();
 pose();
 updateStrike(dt);
 updateSnowPlay(active&&!fading&&travelAllowed()?dt:0);
 if(active&&travelAllowed()&&!fading)updateProps(inside||town,dt);
 if(selectedMode==='free')launcherFrame(active?dt:0);
 $('lens').classList.toggle('aim',!!(active&&canLaunch()||active&&((inside||town).props||target?.stock)&&!tool&&!fading&&!inside?.seated&&(target?.type==='house'||target?.type==='prop'||target?.type==='salvage')));
 if(selectedMode==='story'){threadObjects(dt);sixUpdate(dt)}
 if(trace)trace.equipment=performance.now()-frameStarted-trace.simulation;
 daylight(active&&!intro&&!fading?dt:0);beginResidentFrame(active&&!intro&&!fading?dt:0);life();
 if(trace)trace.residents=performance.now()-frameStarted-trace.simulation-trace.equipment;
 if(selectedMode==='story')storyUI(dt);
 if(selectedMode==='free'){freeplayHUD(dt);guideRoad()}
 const w=inside||town;illumination(w,lift?carEye:player);cull(w);
 if(trace)trace.culling=performance.now()-frameStarted-trace.simulation-trace.equipment-trace.residents;
 updateClockFaces();renderView(w,trace);drawWrist(dt);drawHeldMap(dt);
 const kickStarted=trace&&strike.duration&&strike.kick?performance.now():null;
 drawStrike();
 if(kickStarted!==null)trace.kickDraw=performance.now()-kickStarted;
 performanceProbe?.rendered(now,performance.now()-frameStarted,tier,trace);requestAnimationFrame(frame);
}
advanceBootPhase(3);
await loading('Шейдеры',.692);
await flushRelief();await prepareStreets();await prepareSun();await prepareWrist();await prepareHeldMap();
advanceBootPhase(4);
await prepareHomes();await flushRelief();await prepareRuntimeGraphics();
deferRelief=false;
await loading('Запуск игры',.99);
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
if(performanceProbe)performanceProbe.connect({
 state(){
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  return {booted,active,atTitle,mode:selectedMode,tool,driving:!!driving,refreshBudget,tier,
   renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER),
   width:canvas.width,height:canvas.height};
 },
 // Drive the normal simulation and equipment paths with repeatable positions.
 // The runner uses a disposable browser profile, never a player's saves.
 scenario(name){
  if(selectedMode!=='free')throw Error('Performance scenarios require Freeplay');
  resetKeys();if(tool)dismissEquipment();
  if(!active||menuVisible()){setInputDevice(true);startWalk()}
  if(name==='home'){if(!flat)spawnAtHome();keys.KeyW=true;return}
  if(name==='mirror'){
   if(!flat)spawnAtHome();
   spawn(4.79,0,4.28,PI);return;
  }
  if(driving){speed=0;crashSlip.setScalar(0);exitCar();if(driving)throw Error('Cannot leave benchmark vehicle')}
  if(inside)changeDoor({type:'exit'});
  if(name==='kick'){
   startStrike(true);
   if(!strike.duration||!strike.kick)throw Error('Could not start benchmark kick');
   return;
  }
  if(name==='apartment-entry'){
   const apartment=registry.get('8/6');
   const door=town.doors.find(d=>d.id===apartment.blockId+':'+apartment.entrance);
   changeDoor(door);changeDoor({type:'flat',id:apartment.id});keys.KeyW=true;return;
  }
 if(name==='street'||name==='apartment-exit'||name==='map'||name==='watch'){
   spawn(-104,groundLevel(-104,-80),-80,0);
   if(name==='map'||name==='watch')toggleTool(name);
   keys.KeyW=true;return;
  }
  if(name==='driving'||name==='damaged-car'){
   const v=recentCar||ownCar||cars[0];
   if(!v)throw Error('No car for benchmark');
   relocate(v,-104,-80,0);startCar(v);
   if(name==='damaged-car'){
    dentCar(v,yaw,0,1,16);dentCar(v,yaw,-1,0,10);dentCar(v,yaw,0,-1,8,-.4);
    drivingCamera(true);chase.orbit=PI*.72;chase.tilt=.08;chase.wait=10;return;
   }
   keys.KeyW=true;return;
  }
  throw Error('Unknown performance scenario: '+name);
 },
 stop(){resetKeys()},resume(){setInputDevice(true);startWalk()}
});
function startWalk(retry=false){if(missionMenu.open||!selectedMode)return;
 if(!booted)return;
 soundInit();
 // Resume during the actual user gesture, independently of browser capture.
 clearTimeout(resumeCaptureTimer);resumeCaptureTimer=0;pauseRequested=false;
 if(!retry){active=true;$('cover').classList.add('off');refreshTitle();resetKeys();
  if(lift)showLift();if(ac)ac.resume();}
 else if(!active||menuVisible())return;
 if(usingPad&&!document.pointerLockElement)return;
 if(document.pointerLockElement===canvas){syncPointer();return}
 if(!retry)resumeCaptureRetried=false;
 const capture=()=>{
  resumeCaptureTimer=0;
  if(document.pointerLockElement===canvas||atTitle||missionMenu.open||guideDialog.open||$('restartDialog').open||document.hidden||pauseRequested)return;
  try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
 };
 capture();
}
// Browsers can refuse a lock silently; say so on the menu instead of doing nothing.
document.addEventListener('pointerlockerror',()=>{
 if(booted&&selectedMode&&!atTitle&&!resumeCaptureTimer&&!resumeCaptureRetried){
  resumeCaptureRetried=true;
  resumeCaptureTimer=setTimeout(()=>{resumeCaptureTimer=0;startWalk(true)},1300);
 }
});
refreshTitle();
