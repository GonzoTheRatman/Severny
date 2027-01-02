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
  const context = vm.createContext({ console, ...globals });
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

test('wiki search matches categories, bindings and explanations in both languages', () => {
  const g = game(section('ui/controls.js', 'const controlGroups=', 'function renderControlGroups()'));
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],['вождение','газ'])"), true);
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],['accelerate','rt'])"), true);
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],['accelerate','snowball'])"), false);
  assert.equal(g.run("controlSearchMatches(['Driving','Вождение'],controlGroups[2][2][0],[])"), true);
  assert.equal(g.run("psButtonText('A / B / LB + RT / Start')"), '× / ○ / L1 + R2 / Options');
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
    const T={Matrix4:class{}},PI=Math.PI,army={},town={boxes:[]},transit={fleet:[]};
    const keys={},padIn={lx:0},padOwned={},chase={travel:0},player={x:0,y:0,z:2.1};
    const mix=(a,b,t)=>a+(b-a)*t,groundLevel=()=>0,onLot=()=>true;
    const pumpZ=0,pumpLanes=[0],sitesById=new Map([['petrol',{down:false}]]);
    let selectedMode='${mode}',yaw=0,time=1,tool='',parked=false,saves=0;
    function garageParked(){return parked} function saveRoam(){saves++}
    function pulse(){} function movingBodyHit(){} function carSnowTracks(){} function updateGarageParking(){}
  `);
  g.run(`
    driving=recentCar={id:0,w:1.73,l:3.9,tune:newCarState()};
    cars.push(driving);speed=18;
    const wall={l:-10,r:10,b:-5,f:0};
  `);
  return g;
}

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

