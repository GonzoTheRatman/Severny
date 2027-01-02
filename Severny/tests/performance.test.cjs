const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {describe,frameGaps,pacing,summarize}=require('../performance/metrics.cjs');
const root=path.resolve(__dirname,'..');
function section(file,start,end){
  const source=fs.readFileSync(path.join(root,file),'utf8'),from=source.indexOf(start),to=source.indexOf(end,from+start.length);
  assert.ok(from>=0&&to>=from,'Missing source boundary '+file+': '+start);
  return source.slice(from,to);
}
function game(source,setup){
  const ctx=vm.createContext({});
  const run=code=>vm.runInContext(code,ctx,{timeout:2000});
  run(setup);run(source);
  return {run,json:code=>JSON.parse(JSON.stringify(run(code)))};
}
const budget=1000/165;
test('direct apartment spawn keeps its address, builds only the flat and exits to the correct landing',()=>{
  const g=game(section('gameplay/player.js','function spawnAtHome(', 'const retiredRoomJobs=')+
    section('gameplay/player.js','function changeDoor(', '// Apartment sleep.'),`
    const OWN_DOOR='2:2',OWN_FLAT='2/19',GRAN='1/17',Q=Math.PI/2,selectedMode='free',restoring=false;
    const town={doors:[{type:'enter',id:OWN_DOOR}]},blocks=[{},{id:2,level:3}],registry=new Map([[OWN_FLAT,{id:OWN_FLAT,floor:5}]]);
    const events=[],window={onEnterBuilding:id=>events.push(id),onEnterApartment:id=>events.push(id),onVisitApartment(){}};
    let inside=null,flat=null,build,group,home,rug,exteriorDoor,currentBlock,entrance,target,pitch;
    const T={Scene:class{}},U={warmth:{value:{set(){}}},roomMask:{}},interactables=[],workshop={met:false};
    function world(){return {doors:[]}} function spawn(){} function seal(){} function restoreBelongings(){}
    function rememberHome(){} function retireRoom(){} function resetKeys(){} function updateSoundSpace(){}
    function saveWalk(){events.push('save')} function apartmentScene(){events.push('flat')}
    function stairwell(b,e){events.push('stairs:'+b.id+':'+e)}
  `);
  g.run('spawnAtHome()');
  assert.deepEqual(g.json('[events,exteriorDoor.id,currentBlock.id,entrance]'),[[2,'flat','2/19','save'],'2:2',2,2]);
  g.run("changeDoor({type:'leave'})");
  assert.deepEqual(g.json('events.slice(-2)'),['stairs:2:2','save']);
});

test('mirror actor generation follows the same refresh deadline as the mirror draw',()=>{
  const g=game(section('gameplay/vehicles.js','let lastMirrorTime=', 'function rearView('),`
    let driving=true,first=false,time=1,refreshBudget=6;
    const chase={enabled:false},keys={};
  `);
  assert.equal(g.run('mirrorDue()'),true);
  assert.equal(g.run('lastMirrorTime=time;time+=.018;mirrorDue()'),false);
  assert.equal(g.run('time+=.009;mirrorDue()'),true);
  assert.equal(g.run('chase.enabled=true;mirrorDue()'),false);
  assert.equal(g.run('chase.enabled=false;keys.KeyR=true;mirrorDue()'),false);
});
function phase({name='street',kind='gameplay',intervals=Array(165).fill(budget),work=4,clicks=[],longTasks=[],timers=[]}={}){
  let timestamp=0;
  return {name,kind,start:0,end:intervals.reduce((a,b)=>a+b,0),raf:intervals,
    frames:kind==='gameplay'?[{timestamp:0,work,tier:2},...intervals.map(i=>({timestamp:timestamp+=i,work,tier:2}))]:[],
    clicks,longTasks,timerDelays:timers,longTaskSupported:true};
}
test('performance metrics report nearest-rank percentiles and ignore nonfinite samples',()=>{
  assert.deepEqual(describe([1,2,3,4,5,NaN,Infinity,-1]),{count:5,mean:3,p50:3,p95:5,p99:5,max:5});
  assert.equal(pacing([],budget).fps,null);
  assert.deepEqual(frameGaps([{timestamp:1},{timestamp:7},{timestamp:20}]),[6,13]);
});
test('a stable 165 Hz simulation and CPU budget pass the frame pacing checks',()=>{
  const result=summarize(phase(),165,budget);
  assert.ok(Math.abs(result.frames.fps-165)<.001);
  assert.equal(result.displayCanMeasure,true);
  assert.equal(result.frames.missed,0);
  assert.deepEqual(result.failures,[]);
});
test('short frame spikes are detected even when most of the game runs at 165 Hz',()=>{
  const intervals=Array(165).fill(budget);
  for(let i=10;i<intervals.length;i+=10)intervals[i]=14;
  intervals[115]=75;
  const result=summarize(phase({intervals}),165,budget);
  assert.equal(result.frames.severeStutters,1);
  assert.ok(result.frames.missedPercent>5);
  assert.ok(result.failures.some(s=>s.includes('missed display cadence')));
  assert.ok(result.failures.some(s=>s.includes('frame gaps')));
});
test('one isolated 30 ms gameplay stutter fails even if the average FPS stays near 165',()=>{
  const intervals=Array(500).fill(budget);intervals[250]=30;
  const result=summarize(phase({intervals}),165,budget);
  assert.ok(result.frames.fps>160);
  assert.equal(result.frames.stutters,1);
  assert.ok(result.failures.some(s=>s.startsWith('Game frame gaps')));
});
test('a single missed refresh immediately after a first kick fails the kick budget',()=>{
  const intervals=Array(500).fill(budget);intervals[21]=budget*2;
  const sample=phase({name:'kick',intervals});
  for(let i=21;i<100;i++)sample.frames[i].trace={kickDraw:.3};
  const result=summarize(sample,165,budget);
  assert.equal(result.frames.stutters,0);
  assert.ok(result.frames.missedPercent<5);
  assert.equal(result.kickOnsets.length,1);
  assert.ok(result.failures.includes('Kick onset missed display cadence'));
});
test('the kick benchmark requires a real animation and catches first-use CPU spikes',()=>{
  const sample=phase({name:'kick'});
  assert.ok(summarize(sample,165,budget).failures.includes('No kick animation was rendered'));
  sample.frames[5].trace={kickDraw:9};
  assert.ok(summarize(sample,165,budget).failures.some(s=>s.startsWith('Kick onset draw exceeded')));
  sample.frames[5].trace.kickDraw=.4;
  assert.deepEqual(summarize(sample,165,budget).failures,[]);
});
test('a late first-visible kick draw and even one lost refresh during the animation fail',()=>{
  const intervals=Array(500).fill(budget);intervals[43]=budget*2;
  const sample=phase({name:'kick',intervals});
  for(let i=20;i<100;i++)sample.frames[i].trace={kickDraw:.2};
  sample.frames[43].trace.kickDraw=16;
  const result=summarize(sample,165,budget);
  assert.equal(result.kickOnsets[0].maxDrawMs,16);
  assert.ok(result.failures.includes('Kick animation missed display cadence'));
  assert.ok(result.failures.some(s=>s.startsWith('Kick animation draw exceeded')));
});
test('60 Hz measurement cannot certify 165 Hz but still checks CPU submission cost and local stutter',()=>{
  const slower=1000/60;
  const result=summarize(phase({intervals:Array(60).fill(slower),work:4}),165,slower);
  assert.equal(result.displayCanMeasure,false);
  assert.deepEqual(result.failures,[]);
  const slowCPU=summarize(phase({intervals:Array(60).fill(slower),work:8}),165,slower);
  assert.ok(slowCPU.failures.some(s=>s.includes('render CPU')));
});
test('loading duration has no hard limit but slow buttons and main-thread stalls fail the budgets',()=>{
  const loading=phase({name:'cold-loading',kind:'loading',intervals:Array(5000).fill(budget)});
  assert.deepEqual(summarize(loading,165,budget).failures,[]);
  loading.clicks=[{button:'wander',inputDelay:85,paintMs:240,expected:true,responseMs:130}];
  loading.longTasks=[{start:75,duration:190}];loading.timerDelays=[135];
  const result=summarize(loading,165,budget);
  assert.equal(result.gameplay,false);
  assert.equal(result.failures.length,5);
  assert.ok(result.failures.every(s=>!s.includes('gameplay average FPS')));
});
test('startup long tasks are attributed to the loading stage active when each task began',()=>{
  const loading=phase({kind:'loading',longTasks:[{start:10,duration:160},{start:300,duration:230},{start:550,duration:70}]});
  loading.stages=[{label:'Geometry',start:0},{label:'Shaders',start:200}];
  assert.deepEqual(summarize(loading,165,budget).slowStages,[
    {label:'Shaders',count:2,maxMs:230,totalMs:300},
    {label:'Geometry',count:1,maxMs:160,totalMs:160}
  ]);
});
test('a resume click with no visible state change is detected even if the click was painted quickly',()=>{
  const result=summarize(phase({kind:'menu',clicks:[{button:'start',inputDelay:1,paintMs:15,expected:true,responseMs:null}]}),165,budget);
  assert.ok(result.failures.some(s=>s.includes('expected UI state')));
  assert.equal(result.clickResponse.count,0);
});
test('baseline display delays are informational and missing rendered gameplay is a failure',()=>{
  const baseline=summarize(phase({kind:'baseline',intervals:[budget,budget,65],longTasks:[{duration:75}]}),165,budget);
  assert.equal(baseline.raf.severeStutters,1);
  assert.deepEqual(baseline.failures,[]);
  const noRender=phase();noRender.frames=[];
  assert.ok(summarize(noRender,165,budget).failures.includes('No rendered gameplay frames captured'));
});

function qualityGame(){
  return game(section('core/renderer.js','function adjustQuality(', '// Window portal'),`
    const document={hidden:false},scales=[1,.88,.77,.65,.53],refreshBudget=1000/165;
    let fading=false,driving=false,speed=0,tier=2,avgFrame=refreshBudget,frames=0,changes=0;
    function selectRenderQuality(){changes++}
  `);
}
test('adaptive quality stays stable at 165 Hz instead of changing buffers every frame',()=>{
  const g=qualityGame();
  g.run('for(let i=0;i<1000;i++)adjustQuality(refreshBudget)');
  // Stable frames permit one recovery step only after the cooldown; no per-frame churn.
  assert.ok(g.run('changes<=1&&tier>=1'));
});
test('inventory paints its opening state before preparing previews and cancels stale loading tasks',()=>{
  const g=game(section('ui/inventory.js','const ledger=','function renderBag('),`
    let active=true,tool='',target=null,draws=0;
    const balconyVisit=null,windowFall=null,driving=null,lift=null,riding=null,fading=false,intro=false,inside=null;
    const selectedMode='free',freeplayAdmin={notices:false},bi=(a,b)=>b,document={pointerLockElement:null};
    const frames=[],timers=[],classes=new Set(),attributes=new Map(),body={},heading={},status={};
    const bag={open:false,querySelector:s=>s==='h2'?heading:body,showModal(){this.open=true},close(){this.open=false},replaceChildren(){},
      classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},setAttribute:(k,v)=>attributes.set(k,v),removeAttribute:k=>attributes.delete(k)};
    const nodes={bag,bagClose:{},bagSort:{add(){}},bagLoading:{querySelector:()=>status},hint:{}};
    function $(id){return nodes[id]} function resetKeys(){} function disposePreview(){} function recoverMouse(){}
    function Option(){} function renderBag(){draws++}
    function requestAnimationFrame(fn){frames.push(fn)} function setTimeout(fn){timers.push(fn)}
  `);
  g.run('openBag(false)');
  assert.deepEqual(g.json('[bag.open,classes.has("bag-opening"),attributes.get("aria-busy"),body.inert,draws,status.textContent]'),[true,true,'true',true,0,'Opening inventory…']);
  g.run('frames.shift()()');
  assert.equal(g.run('draws'),0);
  g.run('closeBag();openBag(false);timers.shift()()');
  assert.equal(g.run('draws'),0);
  g.run('frames.shift()();timers.shift()()');
  assert.deepEqual(g.json('[draws,classes.has("bag-opening"),attributes.has("aria-busy"),body.inert,nodes.bagLoading.hidden]'),[1,false,false,false,true]);
});
test('adaptive quality lowers detail after sustained slow frames and never exceeds available tiers',()=>{
  const g=qualityGame();
  g.run('for(let i=0;i<300;i++)adjustQuality(20)');
  assert.deepEqual(g.json('[tier,changes]'),[4,2]);
});
test('hidden windows and transitions do not skew refresh statistics and driving prevents premature recovery',()=>{
  const g=qualityGame();
  g.run('document.hidden=true;for(let i=0;i<100;i++)adjustQuality(100);document.hidden=false;fading=true;for(let i=0;i<100;i++)adjustQuality(100)');
  assert.deepEqual(g.json('[tier,frames,changes]'),[2,0,0]);
  g.run('fading=false;driving=true;speed=10;tier=4;for(let i=0;i<3000;i++)adjustQuality(refreshBudget)');
  assert.deepEqual(g.json('[tier,changes]'),[4,0]);
  g.run('speed=0;adjustQuality(refreshBudget)');
  assert.deepEqual(g.json('[tier,changes]'),[3,1]);
});

test('title click waits for the ongoing preload and ignores duplicate choices',()=>{
  const g=game(section('ui/title.js','function beginChoice(', 'function finishChoice('),`
    let chosenWorld='',atTitle=true,booted=false,selectedMode='',progressShare=0,progressPhase=1,usingPad=true,progressLabel='';
    const events=[],frames=[],tasks=[];
    function drawTitle(){events.push('busy:'+chosenWorld)}
    function requestAnimationFrame(fn){frames.push(fn)}
    function setTimeout(fn){tasks.push(fn)}
    function finishChoice(){events.push('finish')}
  `);
  g.run("beginChoice('wander');beginChoice('newFree')");
  assert.deepEqual(g.json('[chosenWorld,events,frames.length,tasks.length]'),['wander',['busy:wander'],0,0]);
  g.run("chosenWorld='';booted=true;beginChoice('wander')");
  assert.equal(g.run('frames.length'),1);
  g.run('frames.shift()()');
  assert.deepEqual(g.json('[events,tasks.length]'),[['busy:wander','busy:wander'],1]);
  g.run('tasks.shift()()');
  assert.deepEqual(g.json('events'),['busy:wander','busy:wander','finish']);
});

test('loading stages retain monotonic progress and yield through a display frame and a task',async()=>{
  const g=game(section('core/startup.js','const loading=', "await loading('Инициализация'"),`
    let progressLabel='',progressShare=0,chosenWorld='wander';const window={};
    const frames=[],tasks=[],shown=[];
    function loadingVisible(){return !!chosenWorld}
    function showProgress(){shown.push([progressLabel,progressShare])}
    function requestAnimationFrame(fn){frames.push(fn)}
    function setTimeout(fn){tasks.push(fn)}
  `);
  const first=g.run("loading('Geometry',.7)");
  assert.deepEqual(g.json('[shown,frames.length,tasks.length]'),[[['Geometry',.7]],1,0]);
  g.run('frames.shift()();tasks.shift()()');
  await first;
  const second=g.run("loading('Textures',.4)");
  assert.equal(g.run('progressShare'),.7);
  g.run('frames.shift()();tasks.shift()()');
  await second;
});

test('the loading display reports completed work phases rather than estimated time percentages',()=>{
  const g=game(section('ui/title.js','function showProgress(){','setInterval('),`
    const bootPhases=[['A','Engine'],['B','Town'],['C','Graphics'],['D','Apartments']];
    let progressPhase=1,progressShare=0,progressLabel='Initializing';
    const bi=(a,b)=>b,tr=s=>s,loadingMessage=()=> 'Loading message',loadingVisible=()=>true;
    const segments=Array.from({length:4},()=>{const flags=new Set();return {flags,classList:{toggle:(k,on)=>on?flags.add(k):flags.delete(k)}}});
    const nodes={loadPhase:{},loadTask:{},loadStage:{},loadPhaseCount:{},loadBar:{dataset:{},children:segments}};
    function $(id){return nodes[id]}
    const state=()=>[nodes.loadPhaseCount.textContent,segments.map(s=>[...s.flags])];
  `);
  g.run('showProgress()');
  assert.equal(g.run('nodes.loadPhase.textContent'),'Loading message');
  assert.equal(g.run('nodes.loadTask.textContent'),undefined);
  assert.deepEqual(g.json('state()'),['1 / 4',[['current'],[],[],[]]]);
  g.run('advanceBootPhase(2);progressShare=.99;showProgress()');
  assert.deepEqual(g.json('state()'),['2 / 4',[['complete'],['current'],[],[]]]);
  g.run('advanceBootPhase(1);advanceBootPhase(3);advanceBootPhase(4)');
  assert.deepEqual(g.json('state()'),['4 / 4',[['complete'],['complete'],['complete'],['current']]]);
  g.run('progressShare=1;showProgress()');
  assert.deepEqual(g.json('state()'),['4 / 4',[['complete'],['complete'],['complete'],['complete']]]);
});
