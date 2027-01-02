// The title has no renderer or world dependencies. It runs before Three.js loads.
const WORLD=817033;
// v2: car indices changed when roadside parking was thinned, so older saves are not loaded.
const campaignKey='severny.story.'+WORLD+'.v2';
const afterlifeKey=campaignKey+'.explore';
const modeKey=campaignKey+'.selector',practiceKey=campaignKey+'.jump';
let practice=false;try{practice=sessionStorage.getItem(modeKey)==='1'}catch{}
const saveKey=practice?practiceKey:campaignKey;
// Standalone browser slot. Never read or write campaign or mission-practice data.
const roamKey='severny.free.'+WORLD+'.v1';
const fourthName=()=>bi('IV　/　Последний автобус','IV　/　The last bus');
const sixSteps=['search','planned','card','tools','seal','service','access','shutdown','meltdown','ashes'];
const sixthName=()=>bi('VI　/　Последний рубильник','VI　/　The last switch');
const returnSteps=['release','steal','returnDrive','regroup','notes','route',...sixSteps];
const fifthName=()=>bi('V　/　Обратный путь','V　/　The way back');
function titleSave(key){
 try{
  const d=JSON.parse((key===practiceKey?sessionStorage:localStorage).getItem(key));
  if(!Array.isArray(d?.position)||d.position.length!==3||!d.position.every(Number.isFinite))return null;
  return (key===roamKey?d.level&&Array.isArray(d.stock)&&d.stock.length===3&&d.stock.every(Number.isFinite):d.story?.started&&typeof d.story.step==='string'&&d.story.step)?d:null;
 }catch{return null}
}
function chapterLabel(step){
 if(sixSteps.includes(step)||['meltdown','ashes'].includes(step))return sixthName();
 if(returnSteps.includes(step)||step==='prison')return fifthName();
 if(['townComplete','proof','promise','council','custody'].includes(step))return fourthName();
 if(step==='reported')return bi('III / За проходной','III / Beyond the gate');
 return !['car','buy','deliver','flowers','tribute','sleep','done'].includes(step)?bi('II / Первая смена','II / First shift'):bi('I / Хлеб','I / Bread');
}
const replayKey=saveKey+'.replay';
try{autoFilm=sessionStorage.getItem(replayKey)==='1';sessionStorage.removeItem(replayKey)}catch{}

const launchKey=campaignKey+'.launch',worldChoices=['start','newStory','wander','newFree'];
let atTitle=true,chosenWorld='',progressShare=0,progressPhase=1;
const bootPhases=[
 ['Движок и ресурсы','Engine and assets'],
 ['Город и жители','Town and residents'],
 ['Графика улиц и снаряжение','Street graphics and equipment'],
 ['Квартиры и подготовка игры','Apartments and final setup']
];
let autoExplore=false;
try{
 const id=sessionStorage.getItem(launchKey);sessionStorage.removeItem(launchKey);
 if(worldChoices.includes(id))chosenWorld=id;
 autoExplore=sessionStorage.getItem(afterlifeKey)==='1';
}catch{}
const autoBoot=!!chosenWorld||autoFilm||autoExplore;
const loadingVisible=()=>!!chosenWorld||!booted&&(autoFilm||autoExplore);
function showProgress(){
 const message=loadingMessage(),count=progressPhase+' / '+bootPhases.length;
 const complete=progressShare===1,bar=$('loadBar');
 if($('loadPhase').textContent!==message)$('loadPhase').textContent=message;
 if($('loadPhaseCount').textContent!==count)$('loadPhaseCount').textContent=count;
 const state=progressPhase+'/'+Number(complete);
 if(bar.dataset.state!==state){
  bar.dataset.state=state;
  for(const [i,segment] of [...bar.children].entries()){
   segment.classList.toggle('complete',complete||i<progressPhase-1);
   segment.classList.toggle('current',!complete&&i===progressPhase-1);
  }
 }
}
function advanceBootPhase(phase){
 if(phase<=progressPhase)return;
 progressPhase=phase;if(loadingVisible())showProgress();
}
setInterval(()=>{if(loadingVisible())showProgress()},1600);
function drawTitle(){
 refreshControlsLabel();
 const cover=$('cover'),busy=loadingVisible();
 cover.classList.remove('paused','off');cover.classList.add('title','ready');
 cover.classList.toggle('busy',busy);
 $('loader').hidden=$('loadStatus').hidden=!busy;
 $('restart').hidden=true;
 if(busy){showProgress();return}
 const saved=titleSave(saveKey);
 $('start').hidden=!saved;
 $('label').textContent=saved?bi('Продолжить сюжет','Continue Story')+' · '+chapterLabel(saved.story.step):'';
 $('wander').hidden=!titleSave(roamKey);
 $('wander').textContent=bi('Продолжить свободную игру','Continue Freeplay');
 $('newStory').textContent=bi('Начать новый сюжет','Start New Story');
 $('newFree').textContent=bi('Новая свободная игра','New Freeplay');
}
function beginChoice(id){
 if(chosenWorld)return;
 if(!atTitle){startWalk();return}
 const rebuild=booted&&selectedMode&&id!==(selectedMode==='story'?'start':'wander');
 if(rebuild){progressShare=0;progressPhase=1;progressLabel='Инициализация'}
 chosenWorld=id;drawTitle();
 if(rebuild){
  // Switching away from a live session requires clean mission scripts and
  // world geometry. Carry only the requested button through the reset.
  requestAnimationFrame(()=>setTimeout(()=>{
   try{sessionStorage.setItem(launchKey,id);resetting=true;location.reload()}
   catch{chosenWorld='';drawTitle();storageUnavailable()}
  },0));
  return;
 }
 if(booted&&selectedMode){finishChoice();return}
 // Request capture during the click, while the browser still grants it.
 // The player and audio stay inactive until the selected world is ready.
 if(!usingPad)try{$('view').requestPointerLock()?.catch(()=>{})}catch{}
 if(booted)requestAnimationFrame(()=>setTimeout(finishChoice,0));
 // An in-progress preload finishes the choice once the world is ready.
}
function finishChoice(){
 if(!chosenWorld)return;
 const id=chosenWorld;chosenWorld='';atTitle=false;
 if(selectedMode)refreshTitle();
 pickWorld(id);
}
for(const id of worldChoices)$(id).onclick=()=>beginChoice(id);
document.addEventListener('keydown',e=>{
 if(atTitle&&e.code==='KeyL'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)setLanguage(language==='ru'?'en':'ru');
});
titleReady=true;drawTitle();
// Let the menu paint before preloading the shared world in small slices.
await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
if(!autoBoot){
 function titlePad(){
  if(chosenWorld||booted)return;
  pollPad();requestAnimationFrame(titlePad);
 }
 titlePad();
}
