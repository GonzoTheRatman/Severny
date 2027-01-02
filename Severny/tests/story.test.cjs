const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

function section(file,start,end){
  const source=read(file),from=source.indexOf(start),to=end?source.indexOf(end,from+start.length):source.length;
  assert.ok(from>=0&&to>=from,'Missing source boundary in '+file+': '+start);
  return source.slice(from,to);
}
function game(source,setup='',globals={}){
  const ctx=vm.createContext({console,...globals});
  const run=code=>vm.runInContext(code,ctx,{timeout:3000});
  run(setup);run(source);
  return {run,json:code=>JSON.parse(JSON.stringify(run(code)))};
}

const storySource=[
  section('ui/title.js','const fourthName=', 'function titleSave('),
  section('story/story.js','function startStory(', 'function say('),
  section('story/story.js','function granSeat(', 'function hudText('),
  section('story/chapters-1-3.js','const dutySites=', '// Each entry is also available'),
  section('story/chapters-1-3.js','const fieldNotes=', 'function showRecord('),
  section('story/chapters-1-3.js','function showRecord(', 'function drawRecord('),
  section('story/chapters-1-3.js','function workHUD('),
  section('story/errands.js','const threads=', '// A single reusable pair'),
  section('story/chapters-4-6.js','const atGrandma=', 'function captiveSound('),
  section('story/chapters-4-6.js','function cellMove(', '// Listen from the rear rows'),
  section('story/chapters-4-6.js','const listening=', '// The last view of Severny'),
  section('story/chapters-4-6.js','function disasterFrame(', '// V · The way back'),
  section('story/chapters-4-6.js','let army=null', 'function buildYard('),
  section('story/chapters-4-6.js','function yardFrame('),
  read('story/interactions.js'),
  section('story/cinematics.js','function finishIntro(', '// Chapter IV')
].join('\n');

function campaign(){
  const g=game(storySource,`
    const PI=Math.PI,Q=PI/2,GRAN='1/17',OWN_FLAT='2/19',OWN_DOOR='2:2';
    const nodes=new Map(),lines=[],sounds=[],thoughtLog=[],timers=[],thoughts={},innerVoice=['Me','Me'];
    const performance={now:()=>1000};let time=0,hour=14.5,civilDay=1,selectedMode='story',language='en',active=true,autoFilm=false,resumed=false,restoreResult=false;
    let place='outside',inside=null,flat=null,driving=null,tool='',lift=null,fading=false,restoring=false,currentBlock=null,exteriorDoor=null;
    let target=null,pitch=0,yaw=0,flash=false,bob=0,stride=0,saveAge=0,saves=0,utterance=null,shiftTalking=false,shiftQueue=[],debrisScene=null;
    let bakerOpen=true,chemistOpen=true,powerOff=false,ghostCalls=0,spawns=0,draws=0,weatherCalls=0,resetCount=0;
    const player={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}},look={x:0,z:-1},keys={},padIn={lx:0,ly:0},ac=null;
    const ownCar={id:1,x:-100,z:0},otherCar={id:2},town={doors:[],boxes:[]},registry=new Map();
    const camera={rotateZ(){},updateMatrixWorld(){},translateZ(){},rotateX(){}},scene={remove(){},add(){}},U={day:{value:1}};
    const bi=(ru,en)=>language==='en'?en:ru,tr=s=>s,controlKey=(pc,pad)=>pc;
    const sat=x=>Math.max(0,Math.min(1,x)),smooth=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
    class V{constructor(x,y,z){Object.assign(this,{x,y,z})}project(){return this}}
    function $(id){if(!nodes.has(id))nodes.set(id,{textContent:'',hidden:false,style:{},dataset:{},classList:{toggle(){}}});return nodes.get(id)}
    function inShop(){return place==='shop'} function inStation(){return place==='plant'} function inPharmacy(){return place==='clinic'} function inHall(){return place==='hall'} function inPost(){return place==='post'}
    function travelAllowed(){return !tool||tool==='map'||tool==='watch'} function lookAllowed(){return !tool||tool==='watch'}
    function saveWalk(){saves++} function fieldSound(k){sounds.push(k)} function pulse(){} function click(){} function resetKeys(){resetCount++;for(const k in keys)keys[k]=false}
    function say(who,line,duration){lines.push([who,line,duration]);utterance=[who,line]} function reflectOn(k){thoughtLog.push(k)} function endThoughts(){shiftTalking=false;shiftQueue=[]}
    function shiftDiscovery(k){thoughtLog.push(k)} function cueMotion(){} function hudText(id,s){$(id).textContent=s} function drawRecord(){draws++}
    function dismissEquipment(){tool=''} function spawn(x,y,z,a){spawns++;player.set(x,y,z);yaw=a}
    function spawnAtHome(){spawn(0,0,3.8,0);goFlat(OWN_FLAT)} function weather(){weatherCalls++} function syncPointer(){}
    function setTimeout(fn,ms){timers.push(fn)} function flushTimers(){while(timers.length)timers.shift()()}
    function resumeWalk(){return restoreResult}
    function diningSpot(){return {x:6,z:-1.45}}
    function makeCell(){return {draw(){}}} function transportSet(){return {draw(){},dispose(){}}}
    function step(k){sounds.push(k)} function captiveSound(){} function nextShiftLine(){} function pose(){} function daylight(){} function life(){} function illumination(){} function cull(){} function renderView(){}
    function inCellUI(){} function ghostFrame(){ghostCalls++} function wreckedTown(){return {show(){}}}
    function matchMedia(){return {matches:false}}
    function buildingServices(){return {power:powerOff}} function serviceFault(){return 'Power off'} function decorNotice(k){lines.push(k)}
    function plantRoute(p){return p} function liftWorks(){return !powerOff} function floorHere(){return Math.round(player.y/3)+1} function mapPosition(){return [player.x,player.z]}
    function buildYard(){army={id:3,x:403,z:-220,door:{type:'car',id:3},mesh:{}};yard={root:{},walls:[],lamp:{},boom:{rotation:{}},gate:{},button:{material:{color:{setHex(){}}}},progress:0}}
    function goFlat(id){flat={id};inside={doors:[{type:'bed',x:0,z:1},{type:'back'}],screen:{x:1,z:0}};place='outside'}
    function outside(p='outside'){inside=flat=null;place=p}
  `);
  g.run(`
    breadShift=()=>({open:bakerOpen,next:8});clinicHours=()=>({open:chemistOpen,next:9});
    for(const [id,x,z,floor] of [['8/6',10,20,2],['13/1',30,40,1],['17/21',50,60,7],[GRAN,70,80,9],[OWN_FLAT,0,0,1]]){
      const blockId=Number(id.split('/')[0]),entrance=1,num=Number(id.split('/')[1]);
      registry.set(id,{blockId,entrance,num,floor});town.doors.push({id:blockId+':'+entrance,type:'enter',x,z})
    }
    town.doors.push({id:'products',type:'grocer',x:-29,z:75},{id:'plant',type:'station',x:-73,z:-249},{id:'apteka',type:'pharmacy',x:35,z:-91},{id:'auditorium',type:'culture',x:38,z:119},{type:'post',x:121,z:-255});
    function startAt(step){story.started=true;story.step=step;intro=false}
    function atErrand(k){story.step=k;if(k==='flowers')goFlat(GRAN);else outside(postJob()?'post':k==='postalKey'?'plant':'outside');const p=threadPt();player.set(p.x,0,p.z)}
    function atDuty(id){const p=dutyPoint(id);player.set(p.x,0,p.z)}
    function atPacket(p){goFlat(p.id);player.set(p.x,0,p.z+1);look.x=0;look.z=-1}
  `);
  return g;
}

test('campaign starts at home after intro and schedules the phone call only once',()=>{
  const g=campaign();
  g.run('startStory();finishIntro();finishIntro();flushTimers()');
  assert.deepEqual(g.json('[story.started,story.step,intro,fading,flat.id,saves,weatherCalls,thoughtLog]'),[true,'car',false,false,'2/19',1,1,['call']]);
});

test('campaign resume bypasses the opening cinematic',()=>{
  const g=campaign();
  g.run('restoreResult=true;startStory()');
  assert.deepEqual(g.json('[resumed,intro,story.step]'),[true,false,'car']);
});

test('Chapter I requires the player’s own car, an open bakery and enough money',()=>{
  const g=campaign();
  g.run("startAt('car');driving=otherCar;storyDrive(otherCar)");
  assert.equal(g.run('story.step'),'car');
  g.run("driving=ownCar;storyDrive(ownCar);driving=null;outside('shop');bakerOpen=false");
  assert.equal(g.run("advance('bread')"),false);
  g.run('bakerOpen=true;story.rubles=29');
  assert.equal(g.run("advance('bread')"),false);
  g.run('story.rubles=30');
  assert.equal(g.run("advance('bread')"),true);
  assert.deepEqual(g.json('[story.step,story.rubles,story.bread]'),['deliver',0,1]);
  assert.equal(g.run("advance('bread')"),false);
});

test('Chapter I bread delivery requires Grandma’s flat and respects sleep hours',()=>{
  const g=campaign();
  g.run("startAt('deliver');story.bread=1;hour=23;goFlat(GRAN)");
  assert.equal(g.run("advance('gran')"),false);
  g.run('hour=8;goFlat(OWN_FLAT)');
  assert.equal(g.run("advance('gran')"),false);
  g.run('goFlat(GRAN)');
  assert.equal(g.run("advance('gran')"),true);
  g.run('flushTimers()');
  assert.deepEqual(g.json('[story.step,story.bread,hour,fading]'),['flowers',0,19.25,false]);
});

for(const [step,next] of [['flowers','tribute'],['tribute','sleep'],['postalKey','mailbox'],['mailbox','carbon'],['carbon','collect'],['tools','seal'],['seal','service'],['service','access']]){
  test('story errand '+step+' advances to '+next+' only when accessible',()=>{
    const g=campaign();
    g.run('startAt('+JSON.stringify(step)+');atErrand('+JSON.stringify(step)+');player.x+=20;doErrand()');
    assert.equal(g.run('story.step'),step);
    g.run('atErrand('+JSON.stringify(step)+');driving=ownCar;doErrand();driving=null;tool="map";doErrand();tool=""');
    assert.equal(g.run('story.step'),step);
    g.run('doErrand()');
    assert.deepEqual(g.json('[story.step,story.evidence,saves]'),[next,[step],1]);
  });
}

test('Chapter I sleep advances only in the player’s own apartment',()=>{
  const g=campaign();
  g.run("startAt('sleep');goFlat(GRAN)");
  assert.equal(g.run("advance('rest')"),false);
  g.run('goFlat(OWN_FLAT)');
  assert.equal(g.run("advance('rest')"),true);
  assert.equal(g.run('story.step'),'dress');
});

test('Chapter II coat and pass unlock the first shift only at home',()=>{
  const g=campaign();
  g.run("startAt('dress');outside();dutyUse('coat')");
  assert.equal(g.run('story.step'),'dress');
  g.run("goFlat(OWN_FLAT);dutyUse('coat')");
  assert.deepEqual(g.json('[story.step,story.evidence]'),['check',['coat']]);
});

test('Chapter II instrument readings accept any order, never count duplicates, and require every reading',()=>{
  const g=campaign();
  g.run("startAt('check');outside('plant');dutyUse('exterior');dutyUse('exterior');dutyUse('kit');dutyUse('pressure')");
  assert.deepEqual(g.json('[story.step,pendingSites(),story.evidence]'),['check',['interior'],['exterior','pressure']]);
  g.run("dutyUse('interior')");
  assert.equal(g.run('story.step'),'files');
});

test('Chapter II archive requires both maintenance records and unlocks the post office trail',()=>{
  const g=campaign();
  g.run("startAt('files');outside('plant');dutyUse('fileB');dutyUse('fileB')");
  assert.deepEqual(g.json('[story.step,pendingSites()]'),['files',['fileA']]);
  g.run("dutyUse('fileA')");
  assert.deepEqual(g.json('[story.step,story.evidence]'),['postalKey',['fileB','fileA']]);
});

test('Chapter II free dosimeter cannot be picked up before the pharmacy opens',()=>{
  const g=campaign();
  g.run("startAt('collect');outside('clinic');chemistOpen=false;dutyUse('kit')");
  assert.equal(g.run('story.step'),'collect');
  g.run("chemistOpen=true;dutyUse('kit')");
  assert.deepEqual(g.json('[story.step,story.evidence,story.rubles]'),['survey',['kit'],30]);
});

test('Chapter II perimeter readings take time and interruption awards no evidence',()=>{
  const g=campaign();
  g.run("startAt('survey');story.evidence=['kit'];outside();atDuty('west');dutyUse('west');workHUD(1,true)");
  assert.equal(g.run("story.evidence.includes('west')"),false);
  g.run("player.x+=6;workHUD(.1,true)");
  assert.deepEqual(g.json('[scanID,scanTime,story.evidence]'),['',0,['kit']]);
  assert.ok(g.run('scanInterrupted>0'));
  g.run("atDuty('west');dutyUse('west');workHUD(2.4,true)");
  assert.equal(g.run("story.evidence.includes('west')"),true);
});

test('Chapter II records every perimeter reading before Chapter III becomes available',()=>{
  const g=campaign();
  g.run("startAt('survey');story.evidence=['kit'];outside();for(const id of surveys){atDuty(id);dutyUse(id);workHUD(2.5,true)}");
  assert.deepEqual(g.json('[story.step,story.evidence]'),['reported',['kit','west','south','east']]);
});

test('Chapter III requires the three town readings in order and records their date and value',()=>{
  const g=campaign();
  g.run("startAt('reported');story.evidence=['kit'];outside();atDuty('storefront');dutyUse('storefront')");
  assert.equal(g.run('scanID'),'');
  g.run("for(const id of townSurvey){atDuty(id);dutyUse(id);workHUD(2.5,true)}");
  assert.equal(g.run('story.step'),'townComplete');
  assert.deepEqual(g.json('Object.values(story.townReadings).map(r=>[r.day,r.time,r.level])'),[[1,'14:30','MAX'],[1,'14:30','MAX'],[1,'14:30','MAX']]);
});

test('Chapter III refuses measurements from a moving vehicle or outside the active site',()=>{
  const g=campaign();
  g.run("startAt('reported');atDuty('northYard');driving=ownCar;dutyUse('northYard')");
  assert.equal(g.run('scanID'),'');
  g.run("driving=null;player.x+=4;dutyUse('northYard')");
  assert.equal(g.run('scanID'),'');
  g.run("atDuty('northYard');dutyUse('northYard')");
  assert.equal(g.run('scanID'),'northYard');
});

test('journal pages unlock only as records, readings and evidence are acquired',()=>{
  const g=campaign();
  g.run("startAt('check')");
  assert.deepEqual(g.json('journalPages()'),['log']);
  g.run("story.evidence=['fileB','kit','carbon'];story.step='planned';story.heard=2");
  assert.deepEqual(g.json('journalPages()'),['log','fileB','report','townLog','notice','call','plan']);
  g.run("showRecord('log');recordKey('ArrowLeft')");
  assert.equal(g.run('recordPage'),'plan');
  g.run("recordKey('ArrowRight');recordKey('Backspace')");
  assert.deepEqual(g.json('[recordPage,tool]'),['log','']);
});

test('Chapter IV Grandma dialogue waits for replies and reaches the chairman after three exchanges',()=>{
  const g=campaign();
  g.run("startAt('townComplete');goFlat(GRAN);persuade();persuade()");
  assert.equal(g.run('story.step'),'proof');
  g.run('updateConversation(10);persuade();updateConversation(10);persuade();updateConversation(10)');
  assert.deepEqual(g.json('[story.step,talkDelay,reply,story.reply??null]'),['council',0,null,null]);
});

test('Chapter IV chairman entrance starts custody once and enters prison with the transfer checkpoint',()=>{
  const g=campaign();
  g.run("startAt('council');outside('hall');player.x=25;const door={type:'culture',x:38};storyDoor(door)");
  assert.deepEqual(g.json('[story.step,story.transfer,flash]'),['custody',0,false]);
  g.run('enterPrison()');
  assert.deepEqual(g.json('[story.step,story.transfer,player.x,player.z]'),['prison',21.5,.28,1.26]);
});

test('Chapter IV escort advances only while active and eventually enters the prison cell',()=>{
  const g=campaign();
  g.run("startAt('custody');story.transfer=20;active=false;detentionFrame(0,.5)");
  assert.equal(g.run('story.transfer'),20);
  g.run('active=true;detentionFrame(0,1.5)');
  assert.equal(g.run('story.step'),'prison');
});

test('Chapter V prison escape requires the window, bunk and window in sequence',()=>{
  const g=campaign();
  g.run("startAt('prison');cellPrompt='door'");
  assert.equal(g.run('getOut()'),false);
  g.run("cellPrompt='window';getOut();getOut()");
  assert.equal(g.run('story.escape'),1);
  g.run("cellPrompt='cot';getOut();cellPrompt='window';getOut();getOut()");
  assert.deepEqual(g.json('[story.step,story.escape,player.x,player.z]'),['release',3,403,-220]);
});

test('Chapter V prison movement cannot walk through the outer walls',()=>{
  const g=campaign();
  g.run("startAt('prison');player.set(.3,0,1.2);keys.KeyS=true;for(let i=0;i<200;i++)cellMove(.03)");
  assert.ok(g.run('player.z<1.71&&player.z>1.2'));
  g.run("keys.KeyS=false;keys.KeyD=true;for(let i=0;i<200;i++)cellMove(.03)");
  assert.ok(g.run('player.x<1.22'));
});

test('Chapter V barrier, military truck and return trip lead back home',()=>{
  const g=campaign();
  g.run("startAt('release');buildYard();outside();player.set(0,0,0);fifthUse()");
  assert.equal(g.run('story.step'),'release');
  g.run("player.set(panel.x,0,panel.z);fifthUse();storyDrive(ownCar)");
  assert.equal(g.run('story.step'),'steal');
  g.run('driving=army;storyDrive(army);player.x=121;yardFrame(.1)');
  assert.equal(g.run('story.step'),'returnDrive');
  g.run('player.x=120;yardFrame(.1)');
  assert.equal(g.run('story.step'),'regroup');
});

test('Chapter V home planning requires restored building power and all three tasks',()=>{
  const g=campaign();
  g.run("startAt('regroup');goFlat(OWN_FLAT);player.set(1,0,0);powerOff=true;fifthUse()");
  assert.equal(g.run('story.step'),'regroup');
  g.run('powerOff=false;fifthUse();player.set(0,0,1);fifthUse();atDuty("coat");fifthUse()');
  assert.equal(g.run('story.step'),'search');
});

for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
  test('Chapter VI apartment search grants the pass only after all three visits '+order.join('-'),()=>{
    const g=campaign();
    g.run("startAt('search');atPacket(drops["+order[0]+"]);searchPacket();searchPacket()");
    assert.equal(g.run('story.searched.length'),1);
    g.run('atPacket(drops['+order[1]+']);searchPacket()');
    assert.equal(g.run('story.step'),'search');
    g.run('atPacket(drops['+order[2]+']);searchPacket()');
    assert.deepEqual(g.json('[story.step,story.searched.length,story.evidence]'),['planned',3,['pass01']]);
  });
}

test('Chapter VI apartment search requires proximity, facing the packet, and the correct room',()=>{
  const g=campaign();
  g.run("startAt('search');atPacket(drops[0]);look.z=1;searchPacket()");
  assert.equal(g.run('story.searched'),undefined);
  g.run("look.z=-1;player.z+=6;searchPacket();goFlat(OWN_FLAT);searchPacket()");
  assert.equal(g.run('story.searched'),undefined);
});

test('Chapter VI overhearing resets interrupted lines and persists completed dialogue',()=>{
  const g=campaign();
  g.run("startAt('planned');hush(4,5,5,false);hush(.1,5,5,true);hush(1,5,5,false)");
  assert.equal(g.run('story.heard'),undefined);
  g.run('hush(4,5,5,false);hush(6.6,5,5,false)');
  assert.deepEqual(g.json('[story.heard,listening(),saves]'),[2,false,2]);
});

test('Chapter VI sneaking requires listening first and approaching the chief from behind',()=>{
  const g=campaign();
  g.run("startAt('planned');outside('hall');player.set(37.8,0,119);yaw=-Q");
  assert.equal(g.run('sixFocus()'),false);
  g.run('story.heard=2');
  assert.equal(g.run('sixFocus()'),true);
  g.run('player.x=40;yaw=Q');
  assert.equal(g.run('sixFocus()'),false);
});

test('Chapter VI successful chief interaction completes the animation and unlocks tools',()=>{
  const g=campaign();
  g.run("startAt('planned');outside('hall');story.heard=2;player.set(37.8,0,119);yaw=-Q;sixUse();sixUpdate(1.2)");
  assert.deepEqual(g.json('[story.step,story.chiefDown,blow]'),['tools',true,0]);
});

test('Chapter VI card and console require being inside the plant and near the controls',()=>{
  const g=campaign();
  g.run("startAt('access');player.set(consoleVI.x,0,consoleVI.z);outside();sixUse()");
  assert.equal(g.run('story.step'),'access');
  g.run("outside('plant');player.x+=10;sixUse()");
  assert.equal(g.run('story.step'),'access');
  g.run('player.x=consoleVI.x;sixUse();sixUse()');
  assert.deepEqual(g.json('[story.step,story.disaster]'),['meltdown',0]);
});

test('Chapter VI meltdown reaches the Aftermath at its final time and does not advance when paused',()=>{
  const g=campaign();
  g.run("startAt('meltdown');story.disaster=23.5;active=false;disasterFrame(.2)");
  assert.equal(g.run('story.disaster'),23.5);
  g.run('active=true;disasterFrame(.2)');
  assert.deepEqual(g.json('[story.step,player.x,player.z,ghostCalls]'),['ashes',-104,-29,1]);
});

function checkpointGame(){
  const g=campaign();
  g.run(`
    let practice=false,resetting=false,reloads=0,warnings=0;
    const modeKey='selector',practiceKey='practice',slots=new Map(),sessionStorage={
      setItem(k,v){slots.set(k,v)},getItem(k){return slots.get(k)??null}
    };
    const location={reload(){reloads++}};
    function walkSnapshot(){return {inventory:{cycle:1},decor:{},gloves:'wool',story:{started:true,step:'car'},position:[1,2,3],time:1}}
    function storageUnavailable(){warnings++}
  `);
  g.run(section('story/mission-select.js','const jumps=', 'const missionMenu='));
  return g;
}

const checkpoints=[
  ['car','I'],['deliver','I'],['flowers','I'],['dress','II'],['check','II'],['files','II'],['postalKey','II'],['collect','II'],['survey','II'],
  ['reported','III'],['townComplete','IV'],['council','IV'],['custody','IV'],['prison','V'],['release','V'],['regroup','V'],
  ['search','VI'],['planned','VI'],['tools','VI'],['seal','VI'],['access','VI'],['meltdown','VI'],['ashes','VI']
];

for(const [id,chapter] of checkpoints){
  test('mission selector '+chapter+' / '+id+' generates a valid independent checkpoint',()=>{
    const g=checkpointGame();
    const k=JSON.stringify(id);
    g.run('jumpMission('+k+')');
    const data=g.json('JSON.parse(sessionStorage.getItem(practiceKey))');
    assert.equal(data.story.step,id);
    assert.ok(data.story.started&&data.position.length===3&&data.position.every(Number.isFinite));
    assert.ok(Number.isFinite(data.hour));
    assert.ok(g.run('Object.hasOwn(steps,'+k+')'));
    assert.equal(g.run('jumps.find(j=>j[1]==='+k+')[0]'),chapter);
    assert.deepEqual(g.json('[sessionStorage.getItem(modeKey),reloads,saves,resetting]'),['1',1,1,true]);
    if(id==='deliver')assert.equal(data.story.bread,1);
    if(id==='prison')assert.equal(data.story.transfer,21.5);
    if(id==='custody')assert.equal(data.story.transfer,0);
    if(id==='planned')assert.equal(data.story.searched.length,3);
    if(['tools','seal','access','meltdown','ashes'].includes(id)){
      assert.equal(data.story.heard,2);assert.equal(data.story.chiefDown,true);
      assert.ok(data.story.evidence.includes('pass01'));
    }
    if(['townComplete','council','custody','prison','release','regroup','search','planned','tools','seal','access','meltdown','ashes'].includes(id)){
      assert.deepEqual(Object.keys(data.story.townReadings),['northYard','storefront','wreckage']);
    }
  });
}

test('mission checkpoints do not copy Freeplay inventory or overwrite the campaign during practice',()=>{
  const g=checkpointGame();
  g.run("practice=true;selectedMode='free';jumpMission('access')");
  const data=g.json('JSON.parse(sessionStorage.getItem(practiceKey))');
  assert.equal(data.inventory,undefined);
  assert.equal(data.decor,undefined);
  assert.equal(data.gloves,undefined);
  assert.equal(g.run('saves'),0);
});

test('mission selector refuses an unknown checkpoint without touching any save',()=>{
  const g=checkpointGame();
  g.run("jumpMission('not-a-mission')");
  assert.deepEqual(g.json('[slots.size,saves,reloads,resetting]'),[0,0,0,false]);
});

test('unrelated or missing campaign event cannot mutate a mission with no linear action',()=>{
  const g=campaign();
  g.run("startAt('search')");
  assert.equal(g.run('advance()'),false);
  g.run('story.step=null');
  assert.equal(g.run("advance('rest')"),false);
  assert.equal(g.run('saves'),0);
});

test('entire campaign progresses from first phone call to Aftermath through real mission handlers',()=>{
  const g=campaign();
  g.run(`
    function completeErrand(k){if(story.step!==k)throw Error('Expected '+k+', reached '+story.step);atErrand(k);doErrand()}
    startStory();finishIntro();flushTimers();
    driving=ownCar;storyDrive(ownCar);driving=null;outside('shop');advance('bread');
    goFlat(GRAN);advance('gran');flushTimers();
    completeErrand('flowers');completeErrand('tribute');
    goFlat(OWN_FLAT);advance('rest');dutyUse('coat');outside('plant');
    for(const id of readings)dutyUse(id);for(const id of records)dutyUse(id);
    for(const k of ['postalKey','mailbox','carbon'])completeErrand(k);
    outside('clinic');dutyUse('kit');outside();
    for(const id of surveys){atDuty(id);dutyUse(id);workHUD(2.5,true)}
    for(const id of townSurvey){atDuty(id);dutyUse(id);workHUD(2.5,true)}
    goFlat(GRAN);for(let i=0;i<3;i++){persuade();updateConversation(10)}
    outside('hall');player.x=25;storyDoor({type:'culture',x:38});enterPrison();
    for(const part of ['window','cot','window','window']){cellPrompt=part;getOut()}
    outside();player.set(panel.x,0,panel.z);fifthUse();driving=army;storyDrive(army);player.x=120;yardFrame(.1);driving=null;
    goFlat(OWN_FLAT);player.set(1,0,0);fifthUse();player.set(0,0,1);fifthUse();atDuty('coat');fifthUse();
    for(const p of drops){atPacket(p);searchPacket()}
    outside('hall');hush(4.7,5,5,false);hush(6.6,5,5,false);player.set(37.8,0,119);yaw=-Q;sixUse();sixUpdate(1.2);
    for(const k of ['tools','seal','service'])completeErrand(k);
    outside('plant');player.set(consoleVI.x,0,consoleVI.z);sixUse();sixUse();story.disaster=23.5;disasterFrame(.2);
  `);
  assert.equal(g.run('story.step'),'ashes');
  assert.deepEqual(g.json('story.evidence'),['flowers','tribute','coat','pressure','interior','exterior','fileA','fileB','postalKey','mailbox','carbon','kit','west','south','east','northYard','storefront','wreckage','pass01','tools','seal','service']);
  assert.ok(g.run('saves>35'));
  assert.equal(g.run('ghostCalls'),1);
});
