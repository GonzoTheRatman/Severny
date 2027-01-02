// Optional headless checks. Run with: node --test tests/game.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

// Game files share a lexical scope in the browser. Run their real functions
// in an isolated context with only the browser services needed by each test.
function game(source, setup = '', globals = {}) {
  // Gameplay fixtures run with the optional effects layer switched off.
  const context = vm.createContext({ console, fxPlay:()=>false, ...globals });
  const run = code => vm.runInContext(code, context, { timeout: 2000 });
  run(setup);
  run(source);
  return { run, json: code => JSON.parse(JSON.stringify(run(code))) };
}
// A moved source boundary should identify the missing declaration instead of
// silently slicing from -1 or reporting an unrelated syntax error.
function section(file, start, end) {
  const source = read(file);
  const from = source.indexOf(start);
  assert.notEqual(from, -1, file + ' missing ' + start);
  const to = end ? source.indexOf(end, from + start.length) : source.length;
  assert.notEqual(to, -1, file + ' missing ' + end);
  return source.slice(from, to);
}
const streetDefinitions = section('world/town.js', 'const northSouth=', 'function cutStrip(');
const navigation = read('gameplay/navigation.js');

test('analogue clock hands follow the wristwatch time',()=>{
  const g=game(section('world/furniture.js','function clockHandsAt(','function updateClockFaces('),'const TAU=2*Math.PI');
  for(const [hour,h,m] of [[0,0,0],[3,Math.PI/2,0],[6.5,13*Math.PI/12,Math.PI],[15,Math.PI/2,0]]){
    const hands=g.json('clockHandsAt('+hour+')');
    assert.ok(Math.abs(hands[0]-h)<1e-9);
    assert.ok(Math.abs(hands[1]-m)<1e-9);
  }
});

test('automated audio routes to capture without connecting speakers', () => {
  const source = section('core/audio.js', 'function testAudioRequested()', 'function voice(');
  const browser = {location:{search:'?severnyTestAudio=1'}};
  const g = game(source, `
    const speaker={},stream={},context={destination:speaker,createMediaStreamDestination:()=>({stream})};
  `, {window:browser,navigator:{webdriver:false},URLSearchParams});
  assert.equal(g.run('soundDestination(context)!==speaker'), true);
  assert.equal(browser.__severnyTestAudio.stream, g.run('stream'));
  assert.equal(g.run('soundDestination({destination:speaker})'), null);
  browser.location.search='';
  assert.equal(g.run('soundDestination(context)===speaker'), true);
});

test('sprint toggles and input reset returns to walking', () => {
  const g = game(section('gameplay/player.js', 'let stride=', 'function spawn('), 'const keys={KeyW:true};');
  assert.equal(g.run('sprintToggled'), false);
  g.run('toggleSprint()');
  assert.equal(g.run('sprintToggled'), true);
  g.run('toggleSprint()');
  assert.equal(g.run('sprintToggled'), false);
  g.run('toggleSprint();resetKeys()');
  assert.deepEqual(g.json('[sprintToggled,keys.KeyW]'), [false,false]);
});

test('wiki search matches categories, bindings and explanations in both languages', () => {
  const g = game(section('ui/controls.js', 'const controlGroups=', 'function renderControlGroups()'));
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],['вождение','газ'])"), true);
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],['accelerate','rt'])"), true);
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],['accelerate','snowball'])"), false);
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],[])"), true);
  // Every spoiler bar needs both ends, in both languages.
  assert.equal(g.run("controlGroups.every(group=>group[2].every(row=>row.every(text=>text.split('||').length%2===1)&&row[2].includes('||')===row[3].includes('||')&&row[4].includes('||')===row[5].includes('||')))"), true);
  assert.equal(g.run("controlGroups.flatMap(group=>group[2]).flat().some(text=>/launcher|ruin|aftermath|базук|гранатом|руин|авари/i.test(text.split('||').filter((_,i)=>i%2===0).join('')))"), false);
  assert.equal(g.run("psButtonText('A / B / LB + RT / Start')"), '× / ○ / L1 + R2 / Options');
});

function controllerGame() {
  return game(section('ui/controls.js','const psButtonNames=', 'function controlSearchMatches(') +
    '\n' + read('core/controller.js'), `
    const railStop={ride:null};
    let clock=1000;
    const pads=[],navigator={getGamepads:()=>pads},calls=[],keys={},performance={now:()=>clock};
    const document={addEventListener(){},querySelector:()=>null,body:{classList:{toggle(){}}}},window={addEventListener(){}};
    const booted=true,atTitle=false,active=true,lift=null,missionMenu={open:false},fading=false;
    let driving=true,tool='',target=null;
    const chase={enabled:false};
    function menuVisible(){return false}
    function travelAllowed(){return true}
    function onKeyDown(e){calls.push(e.code)}
    function personalDoor(){return false}
    function toggleSprint(){calls.push('toggleSprint')}
    function canLaunch(){return false}
    function startStrike(kick){calls.push(kick?'kick':'punch')}
    function connect(id,mapping='standard',n=18){
      const pad={index:pads.length,id,connected:true,mapping,axes:[0,0,0,0],
        buttons:Array.from({length:n},()=>({pressed:false,value:0}))};
      pads.push(pad);return pad;
    }
  `);
}

test('DualSenseY uses PlayStation prompts, analog throttle and a single confirm across duplicated inputs', () => {
  const g=controllerGame();
  g.run(`
    const real=connect('DualSense Wireless Controller'),virtual=connect('Xbox 360 Controller (XInput STANDARD GAMEPAD)');
    real.buttons[0].pressed=true;pollPad();
    virtual.buttons[0].pressed=true;virtual.buttons[7].value=.37;pollPad();pollPad();
  `);
  assert.deepEqual(g.json('[padIndex,padIn.gas,keys.KeyW,calls]'),[1,.37,true,['KeyE']]);
  assert.deepEqual(g.json("['A','B','X','Y','Back','Start','LT','RT'].map(b=>controlKey('pc',b))"),
    ['×','○','□','△','Create','Options','L2','R2']);
  g.run('virtual.connected=false;pollPad()');
  assert.deepEqual(g.json('[padIndex,keys.KeyW,calls]'),[0,false,['KeyE']]);
  g.run('real.buttons[0].pressed=false;pollPad();real.buttons[0].pressed=true;pollPad()');
  assert.deepEqual(g.json('calls'),['KeyE','KeyE']);
});

test('Windows DualSense fallback maps the hat, face buttons, triggers, right stick and touchpad', () => {
  const g=controllerGame();
  g.run(`
    const p=connect('Wireless Controller (Vendor: 054c Product: 0ce6)','',14);
    p.axes=[0,0,.4,-1,.5,-.6,0,0,0,3.28];p.buttons[1].pressed=true;
    pollPad();
  `);
  assert.deepEqual(g.json('[calls,padIn.gas,padIn.reverse,padIn.ry<0]'),[['KeyE'],.75,0,true]);
  assert.deepEqual(g.json('standardPad(p).buttons.slice(12,16).map(b=>b.pressed)'),[false,false,false,false]);
  g.run('p.axes[9]=-5/7;p.buttons[13].pressed=true');
  assert.deepEqual(g.json('standardPad(p).buttons.slice(12,16).map(b=>b.pressed)'),[true,false,false,true]);
  assert.equal(g.run('standardPad(p).buttons[17].pressed'),true);
  assert.deepEqual(g.json('standardPad(p).buttons.slice(0,4).map(b=>p.buttons.indexOf(b))'),[1,2,0,3]);
});

test('Shared audio runs in both modes and caches finite effects with mixing headroom', () => {
  const source = read('core/effects.js');
  const g = game(section('core/startup.js','const PI=', 'const mix=') + '\n' + source, `
    const WORLD=817033;
    let selectedMode='story';
    const ac={createBuffer(channels,n,rate){
      const samples=new Float32Array(n);
      return {duration:n/rate,getChannelData:()=>samples};
    }};
  `);
  assert.equal(g.run('fxEnabled()'),true);
  assert.equal(g.run("selectedMode='free';fxEnabled()"),true);
  assert.equal(g.run('selectedMode=null;fxEnabled()'),false);
  const effects = [...source.split('function fxPan(')[0].matchAll(/case '([^']+)'/g)];
  assert.ok(effects.length>=30);
  for(const [,name] of effects) {
    const sample=g.run('fxSample('+JSON.stringify(name)+')');
    assert.equal(g.run('fxSample('+JSON.stringify(name)+')'),sample);
    let peak=0;
    for(const value of sample.getChannelData(0))peak=Math.max(peak,Math.abs(value));
    assert.ok(peak>.005 && peak<=.681 && sample.duration<=3,name+' peak '+peak);
  }
});

test('standalone build is current and parses', () => {
  const result = spawnSync(process.execPath, ['build.js', '--check'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr || result.stdout || String(result.error));
});

test('routes connect distant streets and stay on road centre lines', () => {
  const g = game(streetDefinitions + '\n' + navigation, 'const petrolEntrance={};');
  g.run('routePlan()');
  const streets = g.json('streets');
  for (const [from, to] of [
    [{x:-410,z:-317},{x:360,z:332}],
    [{x:-104,z:102},{x:195,z:-144}],
    [{x:-309,z:201},{x:-309,z:332}]
  ]) {
    const route = g.json('streetRoute(' + JSON.stringify(from) + ',' + JSON.stringify(to) + ')');
    assert.ok(route.length >= 2);
    assert.deepEqual(route[0], from);
    assert.deepEqual(route.at(-1), to);
    for (let i = 1; i < route.length; i++) {
      const a = route[i-1], b = route[i];
      assert.ok(a.x === b.x || a.z === b.z, 'route must follow orthogonal streets');
      // Check the whole segment, including gaps between collinear streets.
      const horizontal = a.z === b.z, axis = horizontal ? a.z : a.x;
      const [lo, hi] = (horizontal ? [a.x,b.x] : [a.z,b.z]).sort((x,y)=>x-y);
      let covered = lo;
      for (const s of streets.filter(s=>s.horizontal===horizontal && s.axis===axis).sort((a,b)=>a.start-b.start)) {
        if (s.start <= covered) covered = Math.max(covered, s.end);
      }
      assert.ok(hi > lo && covered >= hi, 'invalid route segment ' + JSON.stringify([a,b]));
    }
  }
});

test('map waypoint toggles and clears without changing story routes', () => {
  const g = game(navigation, `
    let selectedMode='free', town={doors:[]}, draws=0;
    function drawMap(){draws++} function click(){}
  `);
  // Avoid rendering arrows in this test.
  g.run('updateRoute = ()=>{}; survey.x=10; survey.z=20;');
  g.run("mapKey({code:'KeyE',preventDefault(){}})");
  assert.deepEqual(g.json('navigation.goal'), {x:10,z:20,door:null});
  g.run("mapKey({code:'KeyE',preventDefault(){}})");
  assert.equal(g.run('navigation.goal'), null);
  g.run("mapKey({code:'KeyE',preventDefault(){}}); mapKey({code:'Delete',preventDefault(){}})");
  assert.equal(g.run('navigation.goal'), null);
  g.run("selectedMode='story'; mapKey({code:'KeyE',preventDefault(){}})");
  assert.equal(g.run('navigation.goal'), null);
});

test('mountain service arrives every ten minutes and only boards on the platform during its stop', () => {
  const g=game(read('world/railway.js')+'\n'+read('gameplay/rail-journey.js'), `
    const player={x:260,z:-286},trackZ=()=>-290,controlKey=()=>'E',bi=(a,b)=>b;
    const smooth=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a)));
    const document={body:{classList:{add(){},remove(){}}}},$=()=>({}),performance={now:()=>1};
    let target,last,filmLast,driving=false,inside=false,riding=false,intro=false,blow=false,fading=false,
        windowFall=false,playerFall=false,shiftTalking=false,ac=null;
    function resetKeys(){} function pulse(){}
  `);
  g.run('const r=railStop;r.stock=[];r.train={};r.clock=0;updateRailway(0)');
  assert.equal(g.run('railwayPrompt()&&target.boarding'),true);
  g.run('updateRailway(45);useRailway()');
  assert.equal(g.run('r.ride'),null);
  g.run('updateRailway(554.95);railwayPrompt()');
  assert.equal(g.run('target.boarding'),false);
  g.run('updateRailway(.1);railwayPrompt();useRailway()');
  assert.equal(g.run('r.ride.elapsed'),0);
  g.run('r.ride.elapsed=60;leaveRailway();driving=true');
  assert.equal(g.run('railwayPrompt()'),false);
  g.run('driving=false;updateRailway(4);railwayPrompt();useRailway()');
  assert.equal(g.run('r.period-r.clock'),18);
  assert.equal(g.run('target.boarding'),false);
  assert.equal(g.run('player.z=-295;railwayPrompt()'),false);
});

test('bus arrivals wrap around the timetable', () => {
  const g = game(read('gameplay/buses.js'), 'const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;');
  g.run('transit.cycle=120; transit.headway=30; transit.clock=115;');
  assert.equal(g.run('busETA({start:0})'), 5);
  g.run('transit.clock=31');
  assert.equal(g.run('busETA({start:0})'), 29);
  g.run('transit.clock=30');
  assert.equal(g.run('busETA({start:0})'), 0);
  assert.deepEqual(g.json('linePoint({path:[{x:0,z:0,d:0},{x:10,z:0,d:10}]},5)'), {x:5,z:0});
});

test('legacy light saves restore the correct switch', () => {
  const g = game(read('core/saves.js'), 'let headlights=false, flash=false;');
  g.run('restoreLights({flash:true},true)');
  assert.deepEqual(g.json('[headlights,flash]'), [true,false]);
  g.run('restoreLights({flash:true},false)');
  assert.deepEqual(g.json('[headlights,flash]'), [false,true]);
  g.run('restoreLights({flash:true,headlights:true},false)');
  assert.deepEqual(g.json('[headlights,flash]'), [true,true]);
});

test('garage costs, ownership and insufficient funds', () => {
  const g = game(read('freeplay/upgrades.js'), `
    let tool='workshop',order={page:'garage'},driving=null,recentCar={},parked=true,saves=0;
    function garageParked(){return parked}
    function saveRoam(){saves++} function pulse(){}
  `);
  g.run('recentCar.tune=newCarState(); workshop.met=true');
  assert.deepEqual(g.json("upgradeCost('speed')"), [2,0,0]);
  assert.equal(g.run("installUpgrade('speed')"), false);
  g.run('workshop.stock=[6,1,0]; parked=false');
  assert.equal(g.run("installUpgrade('speed')"), false);
  assert.deepEqual(g.json('workshop.stock'), [6,1,0]);
  g.run('parked=true');
  assert.equal(g.run("installUpgrade('speed')"), true);
  assert.deepEqual(g.json('[workshop.level.speed,...workshop.stock]'), [1,4,1,0]);
  assert.equal(g.run("installUpgrade('speed')"), true);
  assert.deepEqual(g.json('[workshop.level.speed,...workshop.stock]'), [2,0,0,0]);
  assert.equal(g.run("installUpgrade('speed')"), false);
  assert.equal(g.run('saves'), 2);
  g.run('driving={tune:newCarState()}');
  assert.equal(g.run('workshop.level.speed'), 0);
  assert.equal(g.run('recentCar.tune.level.speed'), 2);
  g.run('workshop.level.speed=5;workshop.stock=[99,99,99]');
  assert.equal(g.run("upgradeCost('speed')"), null);
  assert.equal(g.run("installUpgrade('speed')"), false);
  assert.deepEqual(g.json('workshop.stock'), [99,99,99]);
});

test('dismantling protects favourites and counts duplicate IDs only once', () => {
  const g = game(read('gameplay/items.js') + '\n' + read('gameplay/workbench.js'), `
    const decor={imports:{a:{kind:'samovar',packed:true},b:{kind:'mug',packed:true,star:true}},poses:{}};
    const ledger={bench:true}, stock=[0,0,0];
    function stockHere(){return stock}
    function $(id){return {open:true}} function bi(a,b){return b}
    function pulse(){} function materialText(){return ''} function saveWalk(){} function renderBag(){}
  `);
  g.run("dismantle(['a','a','b'])");
  assert.deepEqual(g.json('stock'), [5,2,1]);
  assert.deepEqual(g.json('Object.keys(decor.imports)'), ['b']);
});

test('Story, Freeplay and mission practice write independent snapshots', () => {
  function storage() {
    const slots = new Map();
    return {getItem:key=>slots.get(key)??null, setItem:(key,data)=>slots.set(key,data)};
  }
  const browser = {localStorage:storage(), sessionStorage:storage()};
  const load = () => game([
    section('ui/title.js','const WORLD=', 'const fourthName='),
    read('core/saves.js'), read('freeplay/save.js'), read('freeplay/upgrades.js')
  ].join('\n'), `
    let selectedMode='story',resetting=false,intro=false,driving=null,recentCar=null;
    const story={started:true,step:'search'},inventory={cycle:1},gloves={id:'wool'};
    const GRAN=2,OWN_FLAT='2/19',registry=new Map([[OWN_FLAT,{signature:1}]]);
    const ownCar={id:0,x:10,z:20,a:0},cars=[ownCar],schoolX=0;
    const inside=null,flat=null,balconyVisit=null,windowFall=null,lift=null,tool='';
    const yaw=0,pitch=0,hour=8,time=0,flash=false,headlights=true,wx={},civilDay=1;
    const forecast={state:()=>0},fall={value:{toArray:()=>[]}},U={cloudDrift:fall,accumulation:{value:0}};
    const sitesById=new Map([[37,{renewed:false}]]),launcher={found:false},ruins=[],salvage={seed:1,taken:[]};
    function travelPosition(){return [0,0,0]} function rememberHome(){return {}} function saveDents(){return []}
    function $(id){return {}} function tr(text){return text}
  `, browser);
  const g = load();
  g.run('saveWalk();const campaign=localStorage.getItem(saveKey)');
  assert.equal(g.run('JSON.parse(campaign).story.step'), 'search');
  g.run("selectedMode='free';saveWalk()");
  assert.equal(g.run('localStorage.getItem(roamKey)'), null, 'do not overwrite Freeplay during loading');
  g.run(`
    roamReady=true;recentCar=ownCar;ownCar.tune=newCarState();
    workshop.level.speed=3;workshop.stock=[2,4,1];inventory.cycle=2;saveWalk();
    const roam=localStorage.getItem(roamKey);
  `);
  assert.equal(g.run('localStorage.getItem(saveKey)'), g.run('campaign'));
  const free = JSON.parse(g.run('roam'));
  assert.deepEqual(free.stock, [2,4,1]);
  assert.equal(free.vehicleStates[0][1].level.speed, 3);
  assert.equal(free.inventory.cycle, 2);
  assert.equal(free.story, undefined);
  // Mission select reloads the game, recomputing saveKey at title startup.
  g.run("sessionStorage.setItem(modeKey,'1')");
  const practice = load();
  practice.run("story.step='ashes';saveWalk()");
  assert.equal(practice.run('JSON.parse(sessionStorage.getItem(practiceKey)).story.step'), 'ashes');
  assert.equal(g.run('localStorage.getItem(saveKey)'), g.run('campaign'));
  assert.equal(g.run('localStorage.getItem(roamKey)'), g.run('roam'));
  assert.equal(g.run('saveBlocked'), false);
});


test('real bus loop opens at each stop for five seconds and exchanges riders once', () => {
  const g = game(streetDefinitions + '\n' + read('gameplay/buses.js'), `
    const town={boxes:[]},PI=Math.PI,plain={},sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
    function zone(){} function cyl(){} function box(){} function local(){}
  `);
  g.run('routePlan(); buildLine(); const lead=transit.fleet[0]');
  const stops = g.json('transit.stops.map(s=>[s.id,s.start])');
  assert.deepEqual(stops.map(([id])=>id), [1,2,3,4,5,6,7,8,9]);
  const start = g.json('[lead.x,lead.z]');
  for (const [id, seconds] of stops) {
    g.run('transit.clock='+seconds+';updateBuses(0)');
    assert.deepEqual(g.json('[lead.stop.id,lead.open,lead.dist]'), [id,true,0]);
    const before = g.json('[lead.people,lead.stop.people]');
    g.run('updateBuses(4.99)');
    assert.equal(g.run('lead.open'), true);
    assert.deepEqual(g.json('[lead.people,lead.stop.people]'), before);
    g.run('updateBuses(.02);updateBuses(1)');
    assert.equal(g.run('lead.open'), false);
    assert.ok(g.run('lead.dist>0 && Number.isFinite(lead.x+lead.z)'));
    assert.deepEqual(g.json('[lead.people,lead.stop.people]'), before.reverse());
  }
  g.run('updateBuses(transit.cycle-transit.clock)');
  assert.deepEqual(g.json('[lead.x,lead.z]'), start);
});

// Keep drive(), contact detection and damage selection together. Only the
// vector operations used here and unrelated rendering/audio need stand-ins.
function drivingGame(mode='free') {
  const g = game([
    read('gameplay/vehicles.js'),
    section('world/zhiguli.js','function setDents('),
    read('freeplay/upgrades.js')
  ].join('\n'), `
    class V {
      constructor(){this.setScalar(0)}
      set(x,y,z){Object.assign(this,{x,y,z})}
      setScalar(n){this.set(n,n,n)}
      multiplyScalar(k){this.set(this.x*k,this.y*k,this.z*k)}
      lengthSq(){return this.x**2+this.y**2+this.z**2}
      length(){return Math.sqrt(this.lengthSq())}
    }
    const T={Matrix4:class{}},PI=Math.PI,Q=PI/2,army={},town={boxes:[]},transit={fleet:[]};
    const keys={},padIn={lx:0},padOwned={},chase={travel:0},player={x:0,y:0,z:2.1};
    const mix=(a,b,t)=>a+(b-a)*t,groundLevel=()=>0;
    let onLot=()=>true;
    const pumpZ=0,pumpLanes=[0],sitesById=new Map([['petrol',{down:false}]]);
    let selectedMode='${mode}',yaw=0,time=1,tool='',parked=false,saves=0;
    function garageParked(){return parked} function saveRoam(){saves++}
    function fxEnabled(){return false}
    function pulse(){} function padRumble(){} function stopPadRumble(){} function movingBodyHit(){} function carSnowTracks(){} function updateGarageParking(){}
  `);
  g.run(`
    driving=recentCar={id:0,w:1.73,l:3.9,tune:newCarState()};
    cars.push(driving);speed=18;
    const wall={l:-10,r:10,b:-5,f:0};
  `);
  return g;
}

test('a sustained scrape sounds once, and contact can restart after separation',()=>{
  const g=drivingGame();
  g.run(`
    const sounds=[];fxEnabled=()=>true;function fxPlay(name){sounds.push(name)}
    for(let i=0;i<180;i++){time+=1/60;crashImpact(driving,-2,-18,{x:1,z:0})}
  `);
  assert.deepEqual(g.json('sounds'),['scrape']);
  g.run('time+=.5;crashImpact(driving,-2,-18,{x:1,z:0})');
  assert.deepEqual(g.json('sounds'),['scrape','scrape']);
});

test('a ram uses relative velocity, pushes traffic and only plays glass for new damage',()=>{
  const g=drivingGame();
  g.run(`
    const sounds=[];fxEnabled=()=>true;function fxPlay(name){sounds.push(name)}
    const car={npcCar:true,moving:true,v:18,flow:1,s:0,c:-1,a:PI};
    const hit={x:0,z:1,other:car,lever:.8,arm:.35};
    crashImpact(driving,0,-18,hit);
  `);
  assert.deepEqual(g.json('[sounds,speed,!!car.crashV]'),[[],18,false]);
  g.run('car.v=4;time+=.05;crashImpact(driving,0,-18,hit)');
  assert.deepEqual(g.json('sounds'),['crumple','break']);
  assert.ok(g.run('car.crashV.z< -14&&car.crashSpin<0&&car.crashHold>0&&speed>12'));
  g.run('time+=1;car.crashV=null;crashImpact(driving,0,-18,hit)');
  assert.deepEqual(g.json('sounds'),['crumple','break','crumple']);
});

test('an off-centre hit rotates a parked car and can shove it into another car',()=>{
  const g=drivingGame();
  g.run(`
    const first={id:1,x:0,z:-2,a:0,w:1.73,l:3.9,bounds:{l:-.865,r:.865,b:-3.95,f:-.05}};
    const next={id:2,x:0,z:-7,a:0,w:1.73,l:3.9,bounds:{l:-.865,r:.865,b:-8.95,f:-5.05}};
    cars.push(first,next);town.boxes.push(first.bounds,next.bounds);
    relocate=(v,x,z,a)=>Object.assign(v,{x,z,a});
    player.x=.75;drive(.05);
    for(let i=0;i<10;i++)updateCrashCars(.016);
  `);
  assert.ok(g.run('Math.abs(first.a)>.01&&first.z< -2&&next.crashV.z<0&&next.dents'));
});

test('a parked traffic car can be knocked well beyond its old displacement limit and stays there',()=>{
  const g=drivingGame();
  g.run(`
    const npc={npcCar:true,moving:false,x:30,z:0,a:0,s:0,c:1};
    function tickNpc(){
      const previous={x:npc.x,z:npc.z,a:npc.a};npc.x=30; npc.z=0; npc.a=0;
      recoverTrafficCar(npc,1/60,previous,[npc]);
    }
    for(let n=0;n<4;n++){
      npc.crashV=new V();npc.crashV.set(12,0,0);
      for(let i=0;i<120;i++)tickNpc();
    }
    for(let i=0;i<240;i++)tickNpc();
    const settled=npc.x;
    for(let i=0;i<120;i++)tickNpc();
  `);
  assert.ok(g.run('npc.x>43 && npc.crashOffset.x>13'),'parked car stopped at an artificial displacement boundary');
  assert.ok(g.run('Math.abs(npc.x-settled)<.01'),'parked car drifted back to its original timetable position');
  g.run('town.boxes.push({l:npc.x+2.5,r:npc.x+3.5,b:-3,f:3});const wallX=town.boxes[0].l;npc.crashV=new V();npc.crashV.set(12,0,0);for(let i=0;i<120;i++)tickNpc()');
  assert.ok(g.run('npc.x+npc.w*.5<=wallX+.01'),'parked car passed through a physical wall');
});

test('overlapping cars can separate but cannot move further into contact',()=>{
  const g=drivingGame();
  g.run(`
    const parkedCar={id:1,x:0,z:-1.6,a:0,w:1.73,l:3.9,bounds:{l:-.865,r:.865,b:-3.55,f:.35}};
    cars.push(parkedCar);town.boxes.push(parkedCar.bounds);
    const from={x:player.x,z:player.z,a:yaw};
  `);
  assert.equal(g.run('carFits(driving,0,2.2,0,null,from)'),true);
  assert.equal(g.run('carFits(driving,0,2.0,0,null,from)'),false);
  assert.equal(g.run('carFits(driving,0,2.2,0)'),false,'a fresh overlapping placement must remain invalid');
});

test('pushed cars use the driver’s live position and ignore the stale parking footprint',()=>{
  const g=drivingGame();
  g.run(`
    driving.bounds={l:20,r:22,b:20,f:24};town.boxes.push(driving.bounds);
    const parkedCar={id:1,x:0,z:6.25,a:0,w:1.73,l:3.9};
    const hit={},from={x:0,z:6.25,a:0};
  `);
  assert.equal(g.run('carFits(parkedCar,0,6.0,0,hit,from)'),false);
  assert.equal(g.run('hit.other===driving'),true);
  assert.equal(g.run('carFits(parkedCar,0,6.5,0,null,from)'),true);
  assert.equal(g.run('carFits(parkedCar,21,22,0)'),true);
});

for (const mode of ['story','free']) {
  test(mode + ' driving blocks solid impacts and damages the correct end', () => {
    for (const width of [.18,.3,20]) {
      const g = drivingGame(mode);
      g.run('town.boxes.push({...wall,l:-'+width+'/2,r:'+width+'/2});drive(.05)');
      assert.ok(g.run('player.z>=2 && speed<=0'), 'passed through obstacle of width '+width);
      assert.equal(g.run('driving.dents'), 12);
      g.run('player.z=-7.1;speed=-6;drive(.05)');
      assert.equal(g.run('driving.dents'), 12|48);
    }
  });

  test(mode + ' car impacts transfer momentum while glancing hits slide along walls', () => {
    const g = drivingGame(mode);
    g.run(`
      const other={id:1,x:0,z:-2,a:0,bounds:{l:-.86,r:.86,b:-4,f:0}};
      cars.push(other);town.boxes.push(other.bounds);drive(.05);
    `);
    assert.ok(g.run('speed>9 && speed<18 && other.crashV.z<0'));
    assert.deepEqual(g.json('[driving.dents,other.dents]'), [12,48]);
    g.run(`
      town.boxes=[{l:-3,r:0,b:-20,f:20}];
      player.x=.93;player.z=0;speed=18;crashSlip.set(-2,0,0);drive(.05);
    `);
    assert.ok(g.run('player.x>=.91 && player.z<-.8 && speed>16'));
    assert.ok(g.run('driving.dents & 2'));
  });
}

test('damage survives serialization, ignores invalid entries and only repairs in the garage', () => {
  const g = drivingGame();
  g.run(`
    town.boxes.push(wall);drive(.05);
    const saved=JSON.parse(JSON.stringify(saveDents()));
    setDents(driving,0);
    restoreDents([null,[-1,1],[9,4],[0,'6']]);
  `);
  assert.equal(g.run('driving.dents'), 0);
  g.run('restoreDents(saved);serviceCar()');
  assert.equal(g.run('driving.dents'), 12);
  g.run('parked=true; serviceCar()');
  assert.deepEqual(g.json('saveDents()'), []);
});

test('refuel only while stopped in an operational Freeplay bay and save once at full', () => {
  const g = drivingGame();
  g.run('workshop.fuel=80;keys.KeyE=true;updatePump(1);speed=0');
  for (const condition of ["selectedMode='story'",'player.x=5',"sitesById.get('petrol').down=true",'keys.KeyE=false','keys.KeyW=true']) {
    g.run(condition+';updatePump(1)');
    assert.equal(g.run('workshop.fuel'), 80, condition);
    g.run("selectedMode='free';player.x=0;sitesById.get('petrol').down=false;keys.KeyE=true;keys.KeyW=false");
  }
  g.run('updatePump(1)');
  assert.equal(g.run('workshop.fuel'), 92.5);
  g.run('updatePump(1);updatePump(1)');
  assert.deepEqual(g.json('[workshop.fuel,saves]'), [100,1]);
});

// Combat runs the real hit, ragdoll and reaction code against the bundled Three.js.
const three = import('data:text/javascript;base64,' +
  require('node:zlib').gunzipSync(fs.readFileSync(path.join(root, 'vendor/three.module.js.gz'))).toString('base64'));

async function combatGame(mode = 'free') {
  const T = await three;
  const source = [read('gameplay/melee.js'), section('gameplay/strikes.js', 'const strike=', '// Grip position'),
    read('gameplay/reactions.js'), read('gameplay/ragdolls.js'),
    section('core/startup.js', 'const mix=', 'function smooth('), section('core/startup.js', 'function smooth(', '\n'),
    section('world/town.js', 'function contains(', '\n')].join('\n');
  const g = game(source, `
    const V=T.Vector3,PI=Math.PI,look=new V(),U={night:{value:0}};
    const rng=()=>()=>.5; // Override g.roll to pick a particular reaction.
    let roll=.5;
    const player=new V(),camera=new T.PerspectiveCamera(70,1,.19,620),town={boxes:[],props:[]};
    camera.position.set(0,1.62,0);camera.updateMatrixWorld();
    let inside=null,flat=null,currentBlock=null,entrance=0,selectedMode='${mode}',time=0,yaw=0,pitch=0;
    let active=true,intro=false,fading=false,tool='',lift=null,windowFall=null,riding=false,driving=null,blow=null;
    let target=null,saves=0;
    const story={step:''},keys={},chase={},cockpit=null,garageShell=null,bayHalf=0,army={};
    const inventory={residentHits:{},cycle:0},snowPlay={balls:[]};
    const detained=()=>false,finale=()=>false,canLaunch=()=>false,stockFocus=()=>null,groundLevel=()=>0;
    const inShop=()=>false,inPharmacy=()=>false,inPost=()=>false,inSchool=()=>false,inCanteen=()=>false,
      inHall=()=>false,inStation=()=>false,inRuin=()=>false;
    function pulse(){} function padRumble(){} function saveWalk(){saves++} function resetKeys(){} function move(){}
    const $=()=>({textContent:''});
  `, { T });
  g.run(`
    reactions.random=()=>roll;
    function resident(id,x=0,z=-1,job='',size=1,sitting=false){
      registerResident(id,x,sitting?.48:0,z,0,size,sitting,job,size,'');
      return contacts.near[contacts.count-1];
    }
    // Stand the hit capsules upright, as the resident renderer would.
    resident.pose=b=>{const j=contacts.near[contacts.count-1].joints;j.forEach((p,i)=>p.set(b.x+((i%3)-1)*.2,b.floor+1,b.z))};
    function frame(dt=0){beginResidentFrame(dt)}
    function hit(b,force=4.65){return knockDown(b,0,-1,force)}
    function punch(){startStrike(false);for(let i=0;i<40;i++)updateStrike(1/60)}
    function wait(seconds=3){for(let t=0;t<seconds;t+=.1){frame(.1)}}
    frame();
  `);
  return g;
}

for (const mode of ['story', 'free']) {
  test(`every kind of resident is knocked out by the third punch (${mode})`, async () => {
    const g = await combatGame(mode);
    const result = g.json(`[['',1,false],['child',.62,false],['pupil',.74,false],['elder',.96,false],
      ['officer',1.04,false],['clerk',1,true]].map(([job,size,sitting],id)=>{
        const hits=[];
        for(let i=0;i<3;i++){
          frame();contacts.count=0;
          const b=resident(id,0,-1,job,size,sitting);
          camera.lookAt(0,(b.floor+b.top)/2,-1);camera.updateMatrixWorld();punch();
          hits.push([inventory.residentHits[residentHitKey(id)],!!contacts.falls.get(id)?.final,residentDowned(id)]);
          wait();
        }
        return hits;
      })`);
    for (const hits of result) assert.deepEqual(hits, [[1, false, false], [2, false, false], [3, true, true]]);
  });
}

test('a knocked down resident cannot be hit again until back on their feet', async () => {
  const g = await combatGame();
  g.run('const b=resident(1)');
  assert.equal(g.run('hit(b)'), true);
  g.run('wait(2)');
  assert.equal(g.run('hit(b)'), false);
  g.run('wait(1.1)');
  assert.equal(g.run('hit(b)'), true);
});

test('a knocked out resident ignores further hits and stays out until the town resets', async () => {
  const g = await combatGame();
  g.run('const b=resident(1);for(let i=0;i<3;i++){hit(b);wait()}');
  assert.deepEqual(g.json('[hit(b),inventory.residentHits[residentHitKey(1)],saves]'), [false, 3, 1]);
  // Hits are remembered by place, so the same ID indoors is a different person.
  assert.equal(g.run("residentDowned(1,true)"), false);
  g.run('inventory.residentHits={};contacts.falls.clear()');
  assert.equal(g.run('hit(b)'), true);
});

test('a level punch passes over a child, so the player has to aim down', async () => {
  const g = await combatGame();
  g.run("resident(1,0,-1,'child',.62);punch()");
  assert.equal(g.run('contacts.falls.size'), 0);
  g.run('camera.lookAt(0,.6,-1);camera.updateMatrixWorld();punch()');
  assert.equal(g.run('contacts.falls.size'), 1);
});

test('kicks count as one hit and punches miss people out of reach, behind or beyond a wall', async () => {
  const g = await combatGame();
  g.run('resident(1);startStrike(true);for(let i=0;i<60;i++)updateStrike(1/60)');
  assert.equal(g.run('inventory.residentHits[residentHitKey(1)]'), 1);
  for (const setup of ['resident(2,0,-4)', 'resident(3,0,1.2)',
    'town.boxes.push({l:-1,r:1,b:-.6,f:-.5,y:0,top:3});resident(4)']) {
    g.run(`contacts.falls.clear();contacts.count=0;${setup};punch()`);
    assert.equal(g.run('contacts.falls.size'), 0, setup);
  }
});

test('each melee weapon knocks out in one hit and only the axe severs a limb', async () => {
  for (const kind of ['knife', 'axe', 'hockeyStick']) {
    const g = await combatGame();
    assert.equal(g.run(`melee.tracking=true;melee.trackUntil=1;const b=resident(1);resident.pose(b);weaponImpact(b,'${kind}',new V(0,1.2,-1),0,-1,7)`), true, kind);
    assert.deepEqual(g.json('[residentDowned(1),contacts.falls.get(1).cut]'), [true, kind === 'axe' ? 7 : 0], kind);
  }
});

test('thrown objects count towards a knockout and gentle ones do nothing', async () => {
  const g = await combatGame();
  g.run('const b=resident(1)');
  assert.equal(g.run('projectileHit(new V(0,1,-1),.1,new V(0,0,-1))'), false);
  g.run('for(let i=0;i<3;i++){contacts.count=0;resident(1);projectileHit(new V(0,1,-1),.1,new V(0,0,-8));wait()}');
  assert.equal(g.run('residentDowned(1)'), true);
});

test('only a car above 50 km/h knocks out at once, slower bumps never do', async () => {
  const g = await combatGame();
  g.run('resident(1);for(let i=0;i<5;i++){movingBodyHit(0,0,0,.8,2,8,true);wait(6);contacts.count=0;resident(1)}');
  assert.equal(g.run('residentDowned(1)'), false);
  g.run('movingBodyHit(0,0,0,.8,2,15,true)');
  assert.equal(g.run('residentDowned(1)'), true);
});

test('no more than twelve residents can be mid-fall at once', async () => {
  const g = await combatGame();
  assert.deepEqual(g.json('Array.from({length:13},(_, id)=>hit(resident(id)))'), [...Array(12).fill(true), false]);
});

test('adults may fight back and knock the player over, children run away', async () => {
  const g = await combatGame();
  g.run("roll=.9;hit(resident(1,0,-1,'child'));hit(resident(2,0,-1,'pupil'));hit(resident(3))");
  assert.deepEqual(g.json('[1,2,3].map(id=>reactions.people.get(id).kind)'), ['run', 'run', 'fight']);
  g.run('const r=reactions.people.get(3);for(let i=0;i<30&&!playerFall;i++)advanceReaction(r,()=>[],1/30)');
  assert.equal(g.run('!!playerFall'), true);
});

// An open road, with the driver's controls and the exit path available.
function openRoad(mode = 'free') {
  const g = drivingGame(mode);
  g.run(`
    let asphalt=true,target=null,spawned=null;
    onLot=()=>asphalt; const roadAt=()=>false;
    const hint={textContent:''},$=()=>hint,tr=s=>s,bi=(ru,en)=>en;
    const contains=(o,x,z,p=0)=>x>=o.l-p&&x<=o.r+p&&z>=o.b-p&&z<=o.f+p;
    function resetKeys(){} function workNotice(){} function saveWalk(){saves++}
    function spawn(x,y,z){spawned={x,z}}
    relocate=(v,x,z,a)=>Object.assign(v,{x,z,a});
    cockpit={root:{visible:true}};
    speed=0;player.z=0;
    function run(seconds){for(let i=0;i<Math.round(seconds*30);i++){player.x=0;player.z=0;drive(1/30)}}
    function hold(...codes){for(const k in keys)delete keys[k];for(const k of codes)keys[k]=true}
  `);
  return g;
}

for (const mode of ['story', 'free']) {
  test(mode + ' drifting builds and stacks temporary top speed', () => {
    const g=openRoad(mode);
    g.run("hold('KeyW');run(10);hold('KeyW','KeyA');run(3.2)");
    const first=g.run('driftDrive.charge');
    assert.ok(first>.10 && first<.14, 'first drift: '+first);
    g.run("hold('KeyW');run(1);hold('KeyW','KeyD');run(3.2)");
    assert.ok(g.run('driftDrive.charge')>first+.08, 'second drift stacks');
    g.run("hold('KeyW');run(2)");
    assert.ok(g.run('speed>22'), 'stacked speed exceeds normal 19 m/s');
    g.run("hold('KeyW','KeyA');run(10)");
    assert.ok(g.run('driftDrive.charge<=.30 && driftDrive.charge>=.29'));
    g.run("hold('KeyW');run(20)");
    assert.equal(g.run('driftDrive.charge'),0);
    assert.ok(g.run('Math.abs(speed-19)<.1'));
  });

  test(mode + ' car accelerates, brakes without reversing and then backs up slowly', () => {
    const g = openRoad(mode);
    g.run("hold('KeyW');run(15)");
    const top = g.run('speed');
    assert.ok(top > 18.9 && top < 19.1, 'top speed ' + top);
    g.run("hold('Space','KeyS');run(4)");
    assert.equal(g.run('speed'), 0);
    g.run("hold('KeyS');run(6)");
    assert.equal(g.run('speed'), -6.3);
    g.run('hold();run(6)');
    assert.equal(g.run('speed'), 0);
  });

  test(mode + ' car is much slower off the road and turns only while moving', () => {
    const g = openRoad(mode);
    g.run("asphalt=false;hold('KeyW');run(8)");
    assert.ok(g.run('speed>5 && speed<5.4'));
    g.run("speed=0;yaw=0;hold('KeyA');run(1)");
    assert.equal(g.run('yaw'), 0);
    g.run("asphalt=true;speed=8;hold('KeyW','KeyA');run(.5)");
    assert.ok(g.run('yaw>0'), 'A should turn left');
    g.run("yaw=0;steer=0;speed=8;hold('KeyW','KeyD');run(.5)");
    assert.ok(g.run('yaw<0'), 'D should turn right');
  });
}

test('slow turns and reversing do not earn drift charge',()=>{
  const g=openRoad();
  g.run('updateDriftDrive(5,4,1,false);updateDriftDrive(5,-16,1,false);updateDriftDrive(5,16,0,false)');
  assert.equal(g.run('driftDrive.charge'),0);
});

test('the military truck has a lower top speed than a car', () => {
  const g = openRoad('story');
  g.run("Object.assign(army,{id:9,w:2.4,l:6});driving=army;hold('KeyW');run(15)");
  assert.ok(g.run('Math.abs(speed-16)<.1'));
  g.run("hold('KeyW','KeyA');run(12)");
  assert.ok(g.run('Math.abs(speed-25)<.1'),'truck can also reach 90 km/h by sliding');
});

test('Freeplay fuel burns with distance and an empty tank still limps to the pumps', () => {
  const g = openRoad();
  g.run("hold('KeyW');run(15)");
  assert.ok(g.run('workshop.fuel<100 && workshop.fuel>90'));
  g.run('workshop.fuel=0;run(15)');
  assert.equal(g.run('workshop.fuel'), 0);
  assert.ok(g.run('speed>8 && speed<11'), 'limp speed');
  const story = openRoad('story');
  story.run("hold('KeyW');run(15)");
  assert.equal(story.run('workshop.fuel'), 100);
});

for(const mode of ['story','free'])for(const road of [true,false]){
  test(mode+' sliding reaches 90 km/h '+(road?'on road':'off road'),()=>{
    const g=openRoad(mode);
    g.run('asphalt='+road+";hold('KeyW');run(10);hold('KeyW','KeyA');run(12)");
    assert.ok(g.run('Math.abs(speed-25)<.1'),'speed '+g.run('speed'));
    assert.equal(g.run('driftDrive.charge'),.30);
  });
}
test('sliding preserves higher normal tuned speeds and nitro is absent',()=>{
  const g=openRoad();
  g.run("workshop.level.speed=5;hold('KeyW','KeyA');run(20)");
  assert.ok(g.run('Math.abs(speed-31)<.1'));
  assert.equal(g.run("'nitro' in workshop.level"),false);
  assert.equal(g.run("'nitro' in workshop"),false);
});

test('speed upgrades raise the top speed in Freeplay only', () => {
  for (const [mode, faster] of [['free', true], ['story', false]]) {
    const g = openRoad(mode);
    g.run("for(const k in driving.tune.level)driving.tune.level[k]=0;driving.tune.level.speed=3;hold('KeyW');run(20)");
    assert.equal(g.run('speed>20'), faster, mode);
  }
});

test('the driver can only get out of a stopped car with room beside it', () => {
  const g = openRoad();
  g.run('speed=5;exitCar()');
  assert.ok(g.run('driving && !spawned'), 'left a moving car');
  g.run('speed=0;town.boxes=[{l:-10,r:10,b:-10,f:10}];exitCar()');
  assert.ok(g.run('driving && !spawned'), 'left through a wall');
  g.run('town.boxes=[];exitCar()');
  assert.equal(g.run('driving'), null);
  assert.ok(g.run('Math.abs(spawned.x)>1.2 || Math.abs(spawned.z)>2.2'), 'spawned inside the car');
  assert.equal(g.run('saves'), 1);
});

test('the car cannot be driven off the edge of the map', () => {
  const g = openRoad();
  g.run('yaw=-PI/2;player.x=438;player.z=0;speed=18;for(let i=0;i<30;i++)drive(1/30)');
  assert.ok(g.run('player.x<443 && player.x>=438'));
});

test('the garage only counts a Freeplay car that is completely inside the bay', () => {
  const g = game(section('freeplay/garage.js', 'function garageParked()', 'function updateGarageParking('), `
    let selectedMode='free',driving={w:1.73,l:3.9},yaw=0;
    const recentCar={},garageShell={l:0,r:10,b:0,f:12},bayHalf=3,player={x:13,z:5};
  `);
  assert.equal(g.run('garageParked()'), true);
  for (const change of ['player.x=10.5', 'player.z=10', 'yaw=Math.PI/2;player.x=11.5', "selectedMode='story'"]) {
    g.run("player.x=13;player.z=5;yaw=0;selectedMode='free';" + change);
    assert.equal(g.run('garageParked()'), false, change);
  }
});

test('control prompts return to keyboard immediately and switch back on gamepad use', () => {
  const g=controllerGame();
  g.run("const p=connect('Xbox 360 Controller');p.buttons[0].pressed=true;pollPad()");
  assert.equal(g.run("controlKey('E','A')"),'×');
  g.run('setInputDevice(false)');
  assert.equal(g.run("controlKey('E','A')"),'E');
  g.run('p.axes[0]=.6;pollPad()');
  assert.equal(g.run("controlKey('E','A')"),'×');
});

test('controller dead zone removes drift and preserves full diagonal stick range', () => {
  const g=controllerGame();
  assert.deepEqual(g.json('stick(.12,.12)'),[0,0]);
  assert.ok(Math.abs(g.run('Math.hypot(...stick(1,1))')-1)<1e-10);
  assert.ok(g.run('stick(.5,0)[0]>0 && stick(.5,0)[0]<.5'));
});

function hapticGame() {
  const g=controllerGame();
  g.run(`
    const feedback=[];
    const physical=connect('DualSense Wireless Controller'),virtual=connect('Xbox 360 Controller');
    function actuator(name,fail=false){return {
      playEffect(type,params){feedback.push([name,type,params]);return fail?Promise.reject(Error('unsupported')):Promise.resolve('complete')},
      reset(){feedback.push([name,'reset']);return Promise.resolve()}
    }}
    virtual.vibrationActuator=actuator('virtual');
    physical.vibrationActuator=actuator('physical');
    virtual.buttons[0].pressed=true;pollPad();
  `);
  return g;
}

test('DualSenseY rumble sends one dual-motor pulse to the virtual controller', async () => {
  const g=hapticGame();
  g.run('padRumble(120,.18,.27)');
  assert.deepEqual(g.json('feedback'),[['virtual','dual-rumble',{duration:120,startDelay:0,strongMagnitude:.18,weakMagnitude:.27}]]);
});

test('native DualSense receives rumble when the virtual actuator is missing', () => {
  const g=hapticGame();
  g.run('delete virtual.vibrationActuator;padRumble(90,.2,.3)');
  assert.deepEqual(g.json('feedback.map(f=>f[0])'),['physical']);
});

test('a rejected virtual rumble falls back to native DualSense without repeated failures', async () => {
  const g=hapticGame();
  g.run("virtual.vibrationActuator=actuator('virtual',true);padRumble(90,.2,.3)");
  await Promise.resolve();
  await Promise.resolve();
  g.run('clock+=100;padRumble(90,.2,.3)');
  assert.deepEqual(g.json('feedback.map(f=>f[0])'),['virtual','physical','physical']);
});

test('road rumble is throttled and cannot replace a collision pulse', () => {
  const g=hapticGame();
  g.run('padRumble(125,.04,.08,true);clock+=30;padRumble(125,.04,.08,true);padRumble(180,.4,.4);clock+=120;padRumble(125,.04,.08,true)');
  assert.deepEqual(g.json('feedback.map(f=>f[2].duration)'),[125,180]);
  g.run('clock+=100;padRumble(125,.04,.08,true)');
  assert.deepEqual(g.json('feedback.map(f=>f[2].duration)'),[125,180,125]);
});

test('rumble stops on keyboard input and tolerates missing hardware', () => {
  const g=hapticGame();
  g.run('padRumble(100,.1,.2);setInputDevice(false);padRumble(100,.1,.2)');
  assert.deepEqual(g.json('feedback.map(f=>f[1])'),['dual-rumble','reset']);
  g.run('delete virtual.vibrationActuator;delete physical.vibrationActuator;setInputDevice(true);padRumble(100,.1,.2)');
  assert.equal(g.run('feedback.length'),2);
});

function mapGame() {
  return game(section('gameplay/equipment.js','let tool=','// Non-residential buildings'),`
    const player={x:0,y:0,z:0},town={doors:[{id:'4:1',x:200,z:120}]};
    let currentBlock={id:3,x:100,z:80,a:0,width:6,unit:1,level:3,floors:9},entrance=1,
      flat=null,inside={tunnels:[]},exteriorDoor={x:100,z:80},driving=false,yaw=0;
    const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
    const contains=(o,x,z)=>x>=o.l&&x<=o.r&&z>=o.b&&z<=o.f;
    const buildingServices=()=>({power:false});
  `);
}

test('map floor indicator handles the street, both basements, elevated floors and flats', () => {
  const g=mapGame();
  assert.deepEqual(g.json('[0,3,6,-3,-6].map(y=>{player.y=y;return floorHere()})'),[1,2,3,-1,-2]);
  g.run('flat={floor:7}');
  assert.equal(g.run('floorHere()'),7);
  g.run('flat=null;currentBlock=null');
  assert.equal(g.run('floorHere()'),0);
});

test('underground map position interpolates between the connected entrances', () => {
  const g=mapGame();
  g.run("inside.tunnels=[{x:0,z:0,a:0,length:10,to:'4:1',bounds:{l:-1,r:1,b:0,f:10}}];player.y=-6");
  assert.deepEqual(g.json('[0,5,10].map(z=>{player.z=z;return mapPosition()})'),[[100,80],[150,100],[200,120]]);
  g.run('player.y=-3;player.z=5');
  assert.deepEqual(g.json('mapPosition()'),[100,80]);
});

function weatherGame() {
  return game(section('world/environment.js','const climates=','// Integrate an optical air column'),`
    const rng=()=>()=>.5,mix=(a,b,t)=>a+(b-a)*t;
    const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
    const freeplayAdmin={summer:false},story={step:'search'},civilDay=1,intro=false;
    const U={density:{value:0},cloud:{value:0},wind:{value:0}},changes=[];
    const window={onWeatherChange:name=>changes.push(name)};
    let selectedMode='free',hour=12,saves=0;
    function saveWalk(){saves++}
  `);
}

test('watch weather cycles both directions and immediately applies snow and fog', () => {
  const g=weatherGame();
  g.run('cycleWeather(1)');
  assert.deepEqual(g.json('[wx.to,wx.snow,wx.wind,U.density.value,saves]'),[3,1,1,.032,1]);
  g.run('cycleWeather(1);cycleWeather(-1);cycleWeather(-1)');
  assert.deepEqual(g.json('[wx.to,wx.snow,saves]'),[2,.225,4]);
  assert.deepEqual(g.json('changes'),['blizzard','clear frost','blizzard','light snow']);
});

test('summer weather suppresses snowfall in Freeplay and keeps winter in Story', () => {
  const g=weatherGame();
  g.run('freeplayAdmin.summer=true;cycleWeather(1)');
  assert.equal(g.run('wx.snow'),0);
  assert.equal(g.run('changes[0]'),'summer haze');
  g.run("selectedMode='story';weather(0)");
  assert.equal(g.run('wx.snow'),1);
});

test('automatic weather forecast resumes after a manually chosen preset', () => {
  const g=weatherGame();
  g.run('cycleWeather(1);weather(wx.duration-wx.age+1)');
  assert.equal(g.run('wx.age'),0);
  assert.equal(g.run('wx.from'),3);
  assert.equal(g.run('changes.length'),2);
  assert.ok(g.run('wx.duration>=120&&wx.duration<=300'));
});

function liftGame() {
  return game(section('gameplay/elevators.js','function chooseFloor(', 'document.addEventListener'),`
    let lift={at:1,to:1,riding:false},currentBlock={floors:9,level:3},target=null;
    const PI=Math.PI,notices=[],hint={};
    function $(id){return hint}
    function click(){} function paintButtons(){} function liftHint(){} function saveWalk(){} function pulse(){} function resetKeys(){}
    function spawn(x,y,z,a){notices.push([x,y,z,a])}
  `);
}

test('lift selection clamps to valid floors and movement cannot change the destination', () => {
  const g=liftGame();
  g.run('chooseFloor(50);ride();chooseFloor(1)');
  assert.deepEqual(g.json('[lift.to,lift.riding]'),[9,true]);
  g.run('lift.riding=false;chooseFloor(-10)');
  assert.equal(g.run('lift.to'),1);
});

test('lift travels through floors and exits at the selected floor', () => {
  const g=liftGame();
  g.run("liftKey({code:'ArrowUp'});ride();for(let i=0;i<100&&lift;i++)runLift(.1)");
  assert.equal(g.run('lift'),null);
  assert.equal(g.run('notices.length'),1);
  assert.equal(g.run('notices[0][1]'),9);
});

function gymGame() {
  return game(section('gameplay/player.js','const sprintSpeed=', 'function walk('),`
    const inventory={sprintUpgrades:0},freeplayAdmin={maxSprint:false},bi=(a,b)=>b,controlKey=(a,b)=>a;
    const el={},notices=[];
    let selectedMode='free',tool='',saves=0;
    function $(id){return el} function resetKeys(){} function click(){} function saveWalk(){saves++}
    function toggleTool(t){tool=tool===t?'':t} function decorNotice(t){notices.push(t)}
  `);
}

test('gym boost increments sprint speed repeatedly and closes each conversation', () => {
  const g=gymGame();
  g.run("for(let i=0;i<50;i++){openGymTrainer();gymTrainerKey('KeyE')}");
  assert.deepEqual(g.json('[inventory.sprintUpgrades,tool,saves]'),[50,'',50]);
  assert.ok(Math.abs(g.run('sprintSpeed()')-33.96)<1e-10);
});

test('leaving the gym does not grant a boost', () => {
  const g=gymGame();
  g.run("openGymTrainer();gymTrainerKey('ArrowDown');gymTrainerKey('KeyE')");
  assert.deepEqual(g.json('[inventory.sprintUpgrades,tool,sprintSpeed()]'),[0,'',3.96]);
  g.run("selectedMode='story'");
  assert.equal(g.run('sprintSpeed()'),3.96);
});

test('sprint speed uses the existing training level',()=>{
  const g=gymGame();
  g.run('inventory.sprintUpgrades=4');
  assert.ok(Math.abs(g.run('sprintSpeed()')-6.36)<1e-10);
  g.run('inventory.sprintUpgrades=3');
  assert.ok(Math.abs(g.run('sprintSpeed()')-5.76)<1e-10);
  g.run('inventory.sprintUpgrades=2');
  assert.ok(Math.abs(g.run('sprintSpeed()')-5.16)<1e-10);
  g.run("selectedMode='story'");
  assert.ok(Math.abs(g.run('sprintSpeed()')-5.16)<1e-10);
});

function upgradeGame() {
  return game(section('core/startup.js','function seed(', 'const mix=')+'\n'+read('freeplay/upgrades.js'),`
    const WORLD=817033,inventory={cycle:7},cars=[];
    let driving=null,recentCar=null,selectedMode='free',tool='workshop',order={page:'garage'},saves=0;
    function garageParked(){return true}
    function saveRoam(){saves++} function pulse(){} function setDents(){} function redrawSedan(){}
  `);
}

test('random car upgrades are deterministic per day, varied and within valid levels', () => {
  const g=upgradeGame();
  g.run('for(let id=0;id<100;id++)cars.push({id,col:0xaaaaaa})');
  const states=g.json('cars.map(v=>randomCarState(v).level)');
  assert.deepEqual(g.json('cars.map(v=>randomCarState(v).level)'),states);
  assert.ok(new Set(states.map(v=>JSON.stringify(v))).size>10);
  assert.ok(states.every(s=>Object.values(s).every(n=>Number.isInteger(n)&&n>=0&&n<=5)));
  g.run('inventory.cycle++');
  assert.notDeepEqual(g.json('cars.map(v=>randomCarState(v).level)'),states);
});

test('sleep resets other cars while preserving the most recently driven vehicle', () => {
  const g=upgradeGame();
  g.run('cars.push({id:0,col:1},{id:1,col:2});recentCar=cars[0];cars.forEach(carState);recentCar.tune.level.speed=5;inventory.cycle++;resetCarUpgrades()');
  assert.equal(g.run('recentCar.tune.level.speed'),5);
  assert.equal(g.run('cars[1].tune'),null);
  assert.equal(g.run('carState(cars[1])!==null'),true);
});

test('max upgrade and free upgrade switches preserve independent car states', () => {
  const g=upgradeGame();
  g.run('cars.push({id:0,tune:newCarState()},{id:1,tune:newCarState()});recentCar=cars[0];maxUpgradeCar(recentCar)');
  assert.equal(g.run('recentCar.tune.level.engine'),5);
  assert.equal(g.run('cars[1].tune.level.engine'),0);
  assert.equal(g.run('recentCar.tune.owned.paint.size'),6);
  g.run('driving=cars[1];workshop.met=true;freeplayAdmin.freeUpgrades=true');
  assert.equal(g.run("installUpgrade('engine')"),true);
  assert.deepEqual(g.json('[workshop.level.engine,workshop.stock]'),[1,[0,0,0]]);
});

test('automatic garage service waits until stopped, opens once, and rearms on departure', () => {
  const g=game(section('freeplay/garage.js','const GARAGE_BLOCK=', 'function garageRow('),`
    let selectedMode='free',recentCar={bounds:{l:11,r:13,b:0,f:4}},driving=recentCar,player={x:12,z:2},yaw=0,speed=0,steer=1,tool='';
    Object.assign(driving,{w:2,l:4});
    const keys={},workshop={met:false},services=[];
    function menuVisible(){return false} function serviceCar(v){services.push(v===driving)}
    function openOrder(page){services.push(page);tool='workshop'}
  `);
  g.run('garageShell={r:10,b:-5,f:10};speed=1;updateGarageParking(1);speed=0;updateGarageParking(.2)');
  assert.equal(g.run('services.length'),0);
  g.run('updateGarageParking(.11);tool="";updateGarageParking(1)');
  assert.deepEqual(g.json('services'),[true,'garage']);
  g.run('player.x=30;updateGarageParking(1);player.x=12;updateGarageParking(.31)');
  assert.deepEqual(g.json('services'),[true,'garage',true,'garage']);
});

async function snowGame() {
  const T=await three;
  const g=game(read('gameplay/snow.js'),`
    const V=T.Vector3,PI=Math.PI,Q=PI/2,rng=()=>()=>.5;
    const player=new V(),camera=new T.PerspectiveCamera(),look=new V();
    camera.position.set(0,1.62,0);
    const town={boxes:[],held:null},story={step:'search'},stationWalk=[],launcher={armed:false};
    const wx={snow:0},hint={};
    const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
    let surfaceType='snow',summer=false,inside=null,driving=null,riding=null,balconyVisit=null,tool='',lift=null,fading=false,intro=false,blow=null,target=null,yaw=0;
    function surface(){return surfaceType} function summerActive(){return summer} function trackZ(){return 100}
    function groundLevel(){return 0} function strikeClear(){return true}
    function $(id){return hint} function bi(a,b){return b}
    function decorNotice(){} function step(){} function facing(){} function pulse(){} function projectileHit(){return false}
    function aim(x,y,z){camera.lookAt(x,y,z);camera.updateMatrixWorld();camera.getWorldDirection(look)}
    function ball(x,y,z,r){const b={p:new V(x,y,z),r,q:new T.Quaternion(),trail:0};snowPlay.balls.push(b);return b}
  `,{T});
  g.run(`
    snowPlay.tracks=new T.InstancedMesh(new T.CircleGeometry(1,6),new T.MeshBasicMaterial(),snowTrackLimit);
    snowPlay.lumps=new T.InstancedMesh(new T.SphereGeometry(1,6,6),new T.MeshBasicMaterial(),64);
    snowPlay.tracks.count=snowPlay.lumps.count=0;
  `);
  return g;
}

test('snowball packing prompt requires looking straight down at loose snow', async () => {
  const g=await snowGame();
  g.run('aim(0,0,-2)');
  assert.equal(g.run('snowFocus()'),undefined);
  g.run('aim(0,0,0)');
  assert.equal(g.run('snowFocus()===snowTarget'),true);
  g.run("surfaceType='road'");
  assert.equal(g.run('snowFocus()'),undefined);
  g.run("surfaceType='snow';summer=true");
  assert.equal(g.run('snowFocus()'),undefined);
});

test('snowballs can be rolled larger on snow but do not grow on roads', async () => {
  const g=await snowGame();
  g.run('const b=ball(0,.105,-.30,.105);pushSnow(0,-.20)');
  assert.ok(g.run('b.r>.105&&b.p.z<-.30'));
  g.run("player.set(0,0,b.p.z+.30);surfaceType='road';const radius=b.r;pushSnow(0,-.2)");
  assert.equal(g.run('b.r'),g.run('radius'));
});

test('snowman accepts three balls and rejects a fourth or oversized top', async () => {
  const g=await snowGame();
  g.run('const base=ball(0,.65,-1.7,.65),middle=ball(0,.3,0,.3);snowPlay.held=middle;aim(0,.65,-1.7);packSnow()');
  assert.equal(g.run('middle.support===base&&snowPlay.held===null'),true);
  g.run('const top=ball(0,.2,0,.2);snowPlay.held=top;packSnow()');
  assert.equal(g.run('top.support===middle&&snowPlay.held===null'),true);
  g.run('const extra=ball(0,.1,0,.1);snowPlay.held=extra');
  assert.equal(g.run('snowStackSpot(extra)'),null);
  g.run('removeSnowball(top);extra.r=.5');
  assert.equal(g.run('snowStackSpot(extra)'),null);
});

test('large snowballs can be picked up and thrown and removing a base releases higher balls', async () => {
  const g=await snowGame();
  g.run('const base=ball(0,.8,-1.7,.8),top=ball(0,1.77,-1.7,.2);top.support=base;aim(0,.7,-1.7);packSnow()');
  assert.equal(g.run('snowPlay.held===base&&top.tumble&&!top.support'),true);
  g.run('throwSnow()');
  assert.equal(g.run('snowPlay.held'),null);
  assert.ok(g.run('base.v.length()>5'));
});

test('snowball and particle pools stay bounded and reset cleanly', async () => {
  const g=await snowGame();
  g.run('for(let i=0;i<24;i++){packSnow();snowPlay.held.p.set(i*4,.105,-5);clearSnowHand()}for(let i=0;i<10;i++)snowBurst(new V())');
  assert.deepEqual(g.json('[snowPlay.balls.length,snowPlay.flakes.length]'),[16,48]);
  g.run('resetSnowPlay()');
  assert.deepEqual(g.json('[snowPlay.balls.length,snowPlay.flakes.length,snowPlay.held,snowPlay.tracks.count,snowPlay.lumps.count]'),[0,0,null,0,0]);
});

test('car tire tracks use snow only and fade away after enough fresh snowfall', async () => {
  const g=await snowGame();
  g.run('const v={w:1.75,l:3.9};player.z=-1.2;carSnowTracks(v,0,0)');
  assert.equal(g.run('snowPlay.tires.size'),4);
  g.run("surfaceType='road';player.z=-3;carSnowTracks(v,0,-1.2);fadeTireTracks(100)");
  assert.equal(g.run('snowPlay.tires.size'),4);
  g.run('wx.snow=1;fadeTireTracks(9)');
  assert.equal(g.run('snowPlay.tires.size'),4);
  g.run('fadeTireTracks(9)');
  assert.equal(g.run('snowPlay.tires.size'),0);
});

async function wallArtGame() {
  const T=await three;
  return game(read('gameplay/props.js'),`
    const V=T.Vector3,PI=Math.PI,Q=PI/2,camera=new T.PerspectiveCamera(),hint={};
    camera.position.set(0,1.6,0);camera.lookAt(0,1.6,-2);camera.updateMatrixWorld();
    const wall={l:-2,r:2,b:-2.1,f:-2,y:0,top:2.6};
    const inside={walls:[wall],obstacles:[wall],props:[],moving:new Set(),ceiling:2.6},town={};
    let flat={id:'2/19'},target=null,saves=0;
    function $(id){return hint} function click(){} function saveWalk(){saves++}
    function clearHouseView(){return true} function heldWeapon(){return null}
    function art(kind){
      const b={kind,type:'prop',mountYaw:0,parts:[],controls:[],lamps:[],point:new V(0,1.6,-1.7),origin:new V(0,1.6,-1.7),
        half:new V(.25,.2,.04),extent:new V(.25,.2,.04),orientation:new T.Quaternion(),velocity:new V(),spin:new V(),transform:new T.Matrix4()};
      inside.held=b;inside.props.push(b);return b;
    }
  `,{T});
}

test('shards rebound off walls, settle on furniture and can be nudged again',async()=>{
  const g=await wallArtGame();
  g.run(`
    const player=new V(),e={pos:new V(0,1.3,-1.92),v:new V(1,0,-5),size:new V(.1,.02,.08),
      a:0,spin:14,tilt:1,age:0,live:true,p:{batch:{},matrices:[]},i:0};
    inside.chips={items:[e],cursor:1};inside.effects=[e];
    inside.obstacles.push({l:-2,r:2,b:-2,f:2,y:0,top:.75});
    updateFragments(inside,.05);
  `);
  assert.ok(g.run('e.v.z>0&&e.v.x>0&&e.pos.z>-2'));
  g.run('for(let i=0;i<120;i++)updateFragments(inside,1/60)');
  assert.ok(g.run('!e.live&&e.pos.y>.75&&e.pos.y<.77&&e.tilt===0'));
  g.run('player.copy(e.pos);player.x-=.1;nudgeProps(.03,0)');
  assert.ok(g.run('e.live&&e.v.x>0&&e.v.y>0'));
});

for(const kind of ['painting','clock']) {
  test(kind+' can be rehung and picked up again without changing its identity', async () => {
    const g=await wallArtGame();
    g.run('const item=art('+JSON.stringify(kind)+');const placed=rehangProp(item)');
    assert.deepEqual(g.json('[placed,item.mounted,inside.held,saves]'),[true,true,null,1]);
    assert.ok(g.run('item.point.z>-2&&item.point.z<-1.9'));
    g.run('grabProp(item)');
    assert.equal(g.run('inside.held===item&&!item.mounted'),true);
  });
}

test('wall hanging rejects a blocked position, non-wall item and unreachable surface', async () => {
  const g=await wallArtGame();
  g.run('const item=art("painting");inside.obstacles.push({l:-.4,r:.4,b:-2,f:-1.6,y:1,top:2})');
  assert.equal(g.run('wallMount(item)'),null);
  g.run('inside.obstacles.length=1;item.mountYaw=null');
  assert.equal(g.run('wallMount(item)'),null);
  g.run('item.mountYaw=0;camera.position.z=2;camera.updateMatrixWorld()');
  assert.equal(g.run('wallMount(item)'),null);
});

function inventoryGame() {
  return game(section('gameplay/inventory.js','const inventory=', '// Rebuild a donor recipe'),`
    const OWN_FLAT='2/19',decor={imports:{},poses:{}},contacts={falls:new Map()};
    const town={held:null,props:[],moving:new Set()},hint={};
    let flat=null,inside=null,lift=null,driving=null,riding=null,tool='',fading=false,target=null,saves=0;
    function syncBuildingLights(){} function syncPublicItems(){} function clearOutdoorItems(){}
    function rememberRecipe(){} function propPose(){} function click(){} function saveWalk(){saves++}
    function decorNotice(){} function bi(a,b){return b} function controlKey(a,b){return a}
  `);
}

test('inventory migration assigns individual IDs to old keepsakes and preserves their poses', () => {
  const g=inventoryGame();
  g.run('decor.imports["3/2:5:mug"]={packed:false};decor.poses["3/2:5:mug"]={p:[1,2,3]};readInventory(null,3)');
  assert.deepEqual(g.json('[inventory.cycle,inventory.next,Object.keys(decor.imports),decor.imports["bag-1"].source,decor.imports["bag-1"].place,decor.poses["bag-1"].p]'),[3,1,['bag-1'],'3/2:5:mug','2/19',[1,2,3]]);
});

test('packing a collected object assigns a new ID and marks the original removed', () => {
  const g=inventoryGame();
  g.run('town.held={key:"3/2:5:mug",kind:"mug",cellar:true,parts:[]};packKey()');
  assert.deepEqual(g.json('[town.held,inventory.removed["3/2:5:mug"],bagEntries().map(([id,v])=>[id,v.source,v.kind,v.packed]),saves]'),[null,true,[['bag-1','3/2:5:mug','mug',true]],1]);
});

test('sleep restores temporary clutter, utilities and resident hits but preserves owned items', () => {
  const g=inventoryGame();
  g.run(`
    inventory.removed={'2/19:1:mug':true,'3/2:5:mug':true};
    inventory.temporary={a:{}};
    inventory.utilities={3:{power:true}};
    inventory.residentHits={1:3};inventory.sprintUpgrades=8;
    contacts.falls.set(1,{});
    decor.imports={packed:{packed:true},home:{packed:false,place:OWN_FLAT},away:{packed:false,place:'3/2'}};
    replenishItems();
  `);
  assert.deepEqual(g.json('[inventory.cycle,inventory.removed,inventory.temporary,inventory.utilities,inventory.residentHits,inventory.sprintUpgrades,contacts.falls.size,Object.keys(decor.imports)]'),[1,{'2/19:1:mug':true},{},{},{},8,0,['packed','home']]);
});

async function weaponMotionGame() {
  const T=await three;
  return game(read('gameplay/melee.js')+'\n'+section('gameplay/strikes.js','const weaponMotions=', 'function makeStrikeView('),`
    const V=T.Vector3,PI=Math.PI,rng=()=>()=>.5,sat=x=>Math.max(0,Math.min(1,x));
    function smooth(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
  `,{T});
}

for(const kind of ['knife','axe','hockeyStick']){
  test(kind+' motion reaches its contact pose, keeps a stable grip and returns to idle',async()=>{
    const g=await weaponMotionGame();
    g.run(`
      const kind=${JSON.stringify(kind)},view={hand:new T.Group(),arm:new T.Group(),second:new T.Group(),secondArm:new T.Group(),
        axis:new V(0,-275,155).normalize(),toward:new V(),inverse:new T.Quaternion(),motions:prepareWeaponMotions(),
        opposite:new T.Quaternion().setFromAxisAngle(new V(0,1,0),PI)};
      weaponPose(view,kind,0);const initial=view.hand.position.clone(),rotation=view.hand.quaternion.clone();
      weaponPose(view,kind,meleeWeapons[kind].contact);
      const contact=view.hand.position.clone(),support=view.motions[kind].support;
    `);
    assert.ok(g.run('contact.distanceTo(initial)>.1'));
    assert.equal(g.run('view.second.visible'),kind!=='knife');
    if(kind!=='knife')assert.ok(g.run('Math.abs(view.second.position.distanceTo(view.hand.position)-support)<1e-8'));
    assert.equal(g.run('Array.from({length:101},(_,i)=>{weaponPose(view,kind,i/100);return Math.abs(view.hand.quaternion.length()-1)<1e-8&&Number.isFinite(view.hand.position.x)}).every(Boolean)'),true);
    assert.ok(g.run('view.hand.position.distanceTo(initial)<1e-8&&Math.abs(view.hand.quaternion.dot(rotation))>1-1e-8'));
  });
}

test('bus and underground map layers toggle independently in both modes',()=>{
  const g=game(read('gameplay/navigation.js'),`
    let selectedMode='story',draws=0;
    const transit={map:true};
    function drawMap(){draws++}
  `);
  assert.equal(g.run('survey.tunnels'),true,'tunnels are visible by default');
  g.run("mapKey({code:'KeyT'});mapKey({code:'KeyB'})");
  assert.deepEqual(g.json('[survey.tunnels,transit.map,draws]'),[false,false,2]);
  g.run("selectedMode='free';mapKey({code:'KeyB'});mapKey({code:'KeyT'});mapKey({code:'KeyT',repeat:true})");
  assert.deepEqual(g.json('[survey.tunnels,transit.map,draws]'),[true,true,4]);
});

function pauseGameFixture(){
  return game(section('core/input.js','function syncPointer()', "window.addEventListener('blur'"),`
    const canvas={},document={pointerLockElement:null},missionMenu={open:false},doorDialog={open:false},guideDialog={open:false};
    const nodes={cover:{classList:{remove(){visible=true},toggle(_,off){visible=!off}}},start:{focus(){}},hint:{textContent:'Use'},paper:{hidden:false},bag:{open:false}};
    const performance={now:()=>1000},events=[],ac={resume(){events.push('resume')},suspend(){events.push('suspend')}};
    let selectedMode='free',atTitle=false,active=true,pauseRequested=false,visible=false,tool='',lift=null,driving=true,speed=5,
      target={},raise=1,mapRaise=1,mapFocus=1,pointerUnlockedAt=0,saves=0;
    function $(id){return nodes[id]}
    function menuVisible(){return visible} function refreshTitle(){} function resetKeys(){} function saveWalk(){saves++}
    function detained(){return false} function dismissEquipment(){tool=''}
    function drawMap(){} function showLift(){}
  `);
}

test('releasing pointer lock opens the live escape menu while driving continues',()=>{
  const g=pauseGameFixture();
  g.run('syncPointer()');
  assert.deepEqual(g.json('[active,visible,speed,saves,events]'),[true,true,5,1,[]]);
  g.run('document.pointerLockElement=canvas;syncPointer()');
  assert.deepEqual(g.json('[active,visible,speed,events]'),[true,false,5,['resume']]);
});

test('explicit pause still stops driving and suspends the audio context',()=>{
  const g=pauseGameFixture();
  g.run('pauseRequested=true;syncPointer()');
  assert.deepEqual(g.json('[active,visible,speed,events,pauseRequested]'),[false,true,0,['suspend'],false]);
});

async function scrapGame(){
  const T=await three;
  return game(read('gameplay/items.js')+'\n'+read('freeplay/freeplay.js'),`
    const V=T.Vector3,town={held:null},decor={imports:{},poses:{}},inventory={removed:{},temporary:{}},workshop={met:false,stock:[0,0,0]},publicItems=new Map();
    const camera=new T.PerspectiveCamera(),scrapDropPoint=new V(0,0,-1),ivanDoor={site:{down:false}},hint={};
    camera.updateMatrixWorld();
    let selectedMode='free',inside=null,driving=null,riding=null,tool='',lift=null,fading=false,target=null,saves=0;
    function bagEntries(){return Object.entries(decor.imports).filter(([,v])=>v.packed)}
    function $(id){return hint} function bi(a,b){return b} function controlKey(a,b){return a}
    function materialText(a){return a.join(',')}
    function pulse(){} function workNotice(){} function saveWalk(){saves++} function propPose(){}
  `,{T});
}

test('garage scrap drop consumes only one eligible item and protects favourites',async()=>{
  const g=await scrapGame();
  g.run(`decor.imports={star:{kind:'toolbox',packed:true,star:true},unrelated:{kind:'painting',packed:true},tool:{kind:'toolbox',packed:true}};depositScrap()`);
  assert.deepEqual(g.json('[workshop.stock,workshop.met,Object.keys(decor.imports),saves]'),[[3,2,0],true,['star','unrelated'],1]);
  g.run('depositScrap()');
  assert.equal(g.run('saves'),1);
});

test('garage scrap drop accepts a held item and refuses a destroyed or inaccessible mailbox',async()=>{
  const g=await scrapGame();
  g.run('town.held={key:"tin1",kind:"tin"};const available=scrapDropFocus(false);depositScrap()');
  assert.deepEqual(g.json('[available,inventory.removed.tin1,town.held,workshop.stock]'),[true,true,null,[2,0,0]]);
  g.run('ivanDoor.site.down=true');
  assert.equal(g.run('scrapDropFocus(false)'),false);
  g.run("ivanDoor.site.down=false;selectedMode='story'");
  assert.equal(g.run('scrapDropFocus(false)'),false);
});

test('salvage can only be collected once and a closed cabinet blocks access',()=>{
  const g=game(read('freeplay/salvage.js'),`
    const player={x:0,y:0,z:0},inside={salvage:[],boxes:[]},interactables=[],workshop={stock:[0,0,0]};
    const flat={id:1},hint={};let target=null,saves=0;
    function clearHouseView(){return true}
    function $(id){return hint} function bi(a,b){return b} function pulse(){} function workNotice(){} function saveRoam(){saves++}
  `);
  g.run(`const d={id:'a',x:0,y:0,z:1,gate:{on:false,t:0},amount:[2,1,0],item:['a','b'],model:{removeFromParent(){}}};inside.salvage.push(d);interactables.push(d);collectSalvage(d)`);
  assert.deepEqual(g.json('[workshop.stock,saves]'),[[0,0,0],0]);
  g.run('d.gate.on=true;d.gate.t=1;collectSalvage(d);collectSalvage(d)');
  assert.deepEqual(g.json('[workshop.stock,saves,salvage.taken.size,inside.salvage.length,interactables.length]'),[[2,1,0],1,1,0,0]);
});

test('invalid campaign saves are rejected without restoring any player state',()=>{
  const g=game(read('core/saves.js'),`
    let raw=null;const practice=false,saveKey='story',steps={car:{}};
    const localStorage={getItem:()=>raw},hint={};
    function $(id){return hint} function tr(s){return s}
  `);
  for(const snapshot of [{position:[0,0],story:{started:true,step:'car'}},{position:[0,0,0],story:{started:false,step:'car'}},{position:[0,0,0],story:{started:true,step:'unknown'}}]){
    g.run('raw='+JSON.stringify(JSON.stringify(snapshot)));
    assert.equal(g.run('resumeWalk()'),false);
    assert.equal(g.run('restoring'),false);
  }
});

test('invalid Freeplay saves are rejected without moving the player or cars',()=>{
  const g=game(read('freeplay/save.js'),`
    let raw=null,warnings=0;const localStorage={getItem:()=>raw},roamKey='free',town={doors:[]},registry=new Map();
    function storageUnavailable(){warnings++}
  `);
  g.run('raw=JSON.stringify({position:[0,0],car:[0,0,0]})');
  assert.equal(g.run('resumeRoam()'),false);
  assert.equal(g.run('warnings'),1);
});

test('controller face buttons, equipment, D-pad and triggers map to the on-foot actions',()=>{
  const g=controllerGame();
  g.run(`
    driving=false;const p=connect('Xbox 360 Controller');
    function tap(i){p.buttons[i].pressed=true;pollPad();p.buttons[i].pressed=false;pollPad()}
    for(const i of [0,1,2,3,11,12,13,14,15,5,7,6,10,4])tap(i)
  `);
  assert.deepEqual(g.json('calls'),['KeyE','Space','KeyG','KeyM','KeyC','KeyF','KeyI','KeyJ','KeyV','KeyP','punch','kick','ShiftLeft','ShiftLeft']);
});

test('holding R1 on the map zooms without toggling the bus route',()=>{
  const g=controllerGame();
  g.run('function drawMap(){}');
  g.run("driving=false;tool='map';const p=connect('Xbox 360 Controller');p.buttons[5].pressed=true;pollPad()");
  assert.equal(g.run('keys.KeyZ'),true);
  assert.deepEqual(g.json('calls'),[]);
  g.run('p.buttons[5].pressed=false;pollPad()');
  assert.equal(g.run('keys.KeyZ'),false);
  g.run('p.buttons[8].pressed=true;pollPad()');
  assert.equal(g.run('keys.KeyZ'),true,'Back still zooms');
});

test('controller driving uses analog triggers, brake, lights, horn and camera without firing on-foot attacks',()=>{
  const g=controllerGame();
  g.run(`
    const p=connect('Xbox 360 Controller');p.buttons[7].value=.65;p.buttons[6].value=.17;pollPad();
    const analog=[padIn.gas,padIn.reverse,keys.KeyW,keys.KeyS];
    p.buttons[4].pressed=true;pollPad();const brake=keys.Space;p.buttons[4].pressed=false;pollPad();
    function tap(i){p.buttons[i].pressed=true;pollPad();p.buttons[i].pressed=false;pollPad()}
    for(const i of [2,15,14,10])tap(i)
  `);
  assert.deepEqual(g.json('[analog,brake,calls]'),[[.65,.17,true,true],true,['KeyF','KeyH','KeyJ','Numpad2']]);
});
