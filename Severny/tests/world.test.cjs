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
const seeded=section('core/startup.js','function seed(', 'const V=T.Vector3');
const three=import('data:text/javascript;base64,'+require('node:zlib').gunzipSync(fs.readFileSync(path.join(root,'vendor/three.module.js.gz'))).toString('base64'));

test('resident instance transforms match scene objects for aligned, rotated and articulated parts',async()=>{
  const T=await three;
  const g=game(section('world/residents.js','const neck=new T.Matrix4()', ' const dot=(c,x,y,z'),`
    const V=T.Vector3,porcelain=-1,batch=[new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),3)];
    batch[0].instanceColor=new T.InstancedBufferAttribute(new Float32Array(9),3);
    batch[0].geometry.setAttribute('info',new T.InstancedBufferAttribute(new Float32Array(12),4));
    batch[0].count=0;
  `,{T});
  const matrices=g.run(`
    base(4,2,-3,.65,.95,-.2,.1);
    part(0,0,1,2,3,.2,.3,.4,.7,-.31,.1);
    part(0,0,1,2,3,.2,.3,.4);
    limb(0,1,2,3,2,4,5,.2,.4,0);
    batch[0].instanceMatrix.array
  `);
  const parent=new T.Object3D(),m=new T.Object3D();
  parent.position.set(4,2,-3);parent.rotation.set(-.2,.65,.1,'YXZ');parent.scale.setScalar(.95);parent.add(m);
  m.position.set(1,2,3);m.scale.set(.2,.3,.4);
  for(let i=0;i<3;i++){
    if(i===0)m.rotation.set(.7,-.31,.1,'YXZ');
    if(i===1)m.rotation.set(0,0,0);
    if(i===2){
      m.position.set(1.5,3,4);m.scale.set(.2,3+.2*.33,.4);
      m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(1,2,2).normalize());
    }
    parent.updateMatrixWorld();
    assert.ok(m.matrixWorld.elements.every((n,j)=>Math.abs(n-matrices[i*16+j])<1e-6));
  }
});

test('residential walks are thinned and staggered while civic schedules and paired walkers remain intact',async()=>{
  const source=section('world/residents.js','async function spreadResidentialWalks()','await spreadResidentialWalks();');
  const g=game(source,`
    const routes=[],events=new Map(),residentialWalks=[],owners=new Map(),WORLD=817033;
    function seed(...parts){let h=WORLD;for(const c of parts.join('/'))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
    function bootSlice(){}function sample(route,d){return [route.x+d,route.z]}
    function interval(id,start,end){if(!events.has(id))events.set(id,[]);const a=[start,end];events.get(id).push(a);return a}
    function leg(id,start,prop=''){const a={id,start,finish:start+48,prop,pace:1,route:{x:0,z:0,len:48},interval:interval(id,start,start+48)};routes.push(a);return a}
    function walk(id,kind,rank,prop=''){
      const out=leg(id,400,prop),back=leg(id,590,prop),absence=interval(id,400,638);
      const a={i:0,kind,rank,legs:[out,back],absences:[{id,interval:absence}]};residentialWalks.push(a);
      if(prop==='dog')owners.set(id,[Infinity,-Infinity]);return a;
    }
    const civic=leg(999,500),civicInterval=civic.interval;
    for(let i=0;i<5;i++)walk(100+i,'visit',i,i%2===0?'dog':'');
    for(let i=0;i<5;i++)walk(200+i,'errand',i);
    for(let i=0;i<3;i++)walk(300+i,'housemate',i);
    const paired=residentialWalks[1];paired.legs.push(leg(30101,400),leg(30101,590));paired.absences.push({id:30101,interval:interval(30101,400,638)});
  `);
  await g.run('spreadResidentialWalks()');
  assert.equal(g.run('routes.length'),13);
  assert.deepEqual(g.json('civicInterval'),[500,548]);
  assert.deepEqual(g.json('routes.filter(r=>r.id===101).map(r=>r.start)'),g.json('routes.filter(r=>r.id===30101).map(r=>r.start)'));
  assert.equal(g.run('routes.every(r=>events.get(r.id).includes(r.interval)&&r.interval[0]===r.start&&r.interval[1]===r.finish)'),true);
  assert.ok(g.run('new Set(routes.filter(r=>r.id!==999).map(r=>Math.floor(r.start/24))).size>=5'));
  assert.equal(g.run('owners.get(102)[0]'),Infinity);
});

test('apartment mirrors reflect the camera and clip the room behind the glass',async()=>{
  const T=await three;
  const g=game(read('gameplay/mirrors.js'),`
    const V=T.Vector3,build={scene:new T.Scene()},quad=new T.PlaneGeometry(),angle=0;
    const camera=new T.PerspectiveCamera(66,16/9,.045,620);
    const U={capture:{value:0}},avatar=new T.Group(),draws=[],culls=[];
    let clock=100,renderTarget='main',visible=true;
    const performance={now:()=>clock};
    function housePoint(x,y,z){return new V(x,y,z)}
    function clearHouseView(){return visible}
    function cull(w,cam=camera){culls.push(cam)}
    const life={drawMirrorPlayer(){avatar.visible=true;return avatar}};
    const renderer={autoClear:false,getRenderTarget:()=>renderTarget,setRenderTarget:t=>{renderTarget=t},
      render(w,cam){draws.push({hidden:build.mirrors.every(m=>!m.mesh.visible),avatar:avatar.visible,target:renderTarget})}};
  `,{T});
  g.run('apartmentMirror(4.79,1.612,5.319,.675,.857,Math.PI);camera.position.set(4.79,1.612,4.28);camera.lookAt(4.79,1.612,5.319);camera.updateMatrixWorld(true);build.scene.updateMatrixWorld(true)');
  const reflected=g.run('poseApartmentMirror(build.mirrors[0],camera)');
  assert.ok(Math.abs(reflected.position.z-(2*5.319-4.28))<1e-8);
  assert.ok(reflected.getWorldDirection(new T.Vector3()).z<-.99);
  assert.ok(new T.Vector3(4.79,1.612,4.28).project(reflected).z>-1);
  assert.ok(new T.Vector3(4.79,1.612,5.6).project(reflected).z<-1);
  assert.equal(g.run('renderApartmentMirrors(build)'),true);
  assert.equal(g.run('draws[0].hidden&&draws[0].avatar'),true);
  assert.equal(g.run('draws[0].target===build.mirrors[0].target'),true);
  assert.equal(g.run('!avatar.visible&&build.mirrors[0].mesh.visible&&renderTarget==="main"&&!renderer.autoClear'),true);
  assert.equal(g.run('build.mirrors[0].mesh.material.uniforms.ready.value'),1);
  g.run('clock+=10;renderApartmentMirrors(build);clock+=50;visible=false;renderApartmentMirrors(build)');
  assert.equal(g.run('draws.length'),1);
});

function townGame(){
  const g=game(seeded+'\n'+section('world/town.js','const districts=', '// 06 · Street furniture')+'\n'+section('world/cellars.js','function cellarLinks(', 'function cellarBoundary('),`
    const WORLD=817033,PI=Math.PI,Q=PI/2,window={},town={doors:[]};
  `);
  g.run(`
    for(const b of blocks)for(let e=1;e<=b.entries;e++){
      const along=((e-1)*6+3)*b.unit-b.width/2,d=6.54;
      town.doors.push({id:b.id+':'+e,type:'enter',x:b.x+along*Math.cos(b.a)+d*Math.sin(b.a),z:b.z-along*Math.sin(b.a)+d*Math.cos(b.a)})
    }
  `);
  return g;
}

function noticesGame(){
  const g=townGame();
  g.run(read('freeplay/notices.js')+'\n'+read('freeplay/circuits.js')+'\n'+read('ui/notices.js'));
  g.run(`
    let notices=null,inside=null,tool='',speed=0,driving=true,yaw=-Math.PI/2;
    const inventory={cycle:0},navigation={},freeplayAdmin={},workshop={stock:[0,0,0]},player={x:65,z:0};
    const GARAGE_BLOCK=23,decor={imports:{},poses:{}},bagEntries=()=>Object.entries(decor.imports).filter(([,v])=>v.packed);
    function saveRoam(){} function workNotice(){} function click(){} function closeBag(){}
    function drawRoadArrows(){} function materialText(){} function bi(a,b){return b}
    function itemInfo(){return ['','',0,1,0,0]}
    town.doors.push({id:'post0',type:'post'});
    dailyBoard();
  `);
  return g;
}
test('postal stops survive sleep and reload, pay once in any order and exclude the garage',()=>{
  const g=noticesGame();
  g.run(`
    notices.rounds=1;inventory.cycle++;dailyBoard();trackNotice(0);
    const serve=id=>{const d=noticeDoor(id);if(noticePrompt(d))serveNotice(d)};
    const ids=notices.cards[0].stops.slice().reverse();
    serve(ids[0]);serve('post0');serve(ids[0]);serve(ids[0]);
    notices=JSON.parse(JSON.stringify(notices));inventory.cycle++;dailyBoard();
  `);
  assert.ok(g.run('ids.length>=2&&!ids.some(id=>id.startsWith("23:"))'));
  assert.deepEqual(g.json('notices.cards[0].sent'),g.json('ids.slice(0,1)'));
  g.run('ids.forEach(serve);ids.forEach(serve)');
  assert.deepEqual(g.json('[notices.active,notices.cards[0].done,workshop.stock]'),[null,true,[3,1,0]]);
});
test('daily hand-ins recheck the preview, preserve favourites and pay the bonus only once',()=>{
  const g=noticesGame();
  g.run(`
    trackNotice(1);const c=notices.cards[1],d=noticeDestination(c);c.kind='tea';Object.assign(player,d);
    for(const id of ['star','home','one','two'])decor.imports[id]={kind:'mug',packed:id!=='home',star:id==='star'};
    const shown=noticeItems(c);decor.imports.two.star=true;handInNotice(c,d,shown);
  `);
  assert.deepEqual(g.json('workshop.stock'),[0,0,0]);
  g.run('decor.imports.two.star=false;handInNotice(c,d,shown);handInNotice(c,d,shown)');
  assert.deepEqual(g.json('[Object.keys(decor.imports),workshop.stock]'),[['star','home'],[2,1,0]]);
});
test('both circuits allow consecutive timed laps, reject shortcuts and pay each threshold only once',()=>{
  for(const id of ['centre','outer']){
    const g=noticesGame();
    g.run(`
      trackNotice('${id}');lapRoad.course=circuits[notices.active];tickCircuit(.05);
      function leg(x,z){
        const a=player.x,b=player.z,n=Math.ceil(Math.hypot(x-a,z-b));
        for(let i=1;i<=n;i++){player.x=a+(x-a)*i/n;player.z=b+(z-b)*i/n;tickCircuit(.05)}
      }
      leg(78,0);leg(78,50);
    `);
    assert.equal(g.run('lapRun'),null);
    g.run(`
      player.x=65;player.z=0;tickCircuit(.05);leg(78,0);
      for(let j=0;j<2;j++)for(const p of lapRoad.course.path.slice(1))leg(p.x,p.z);
    `);
    assert.deepEqual(g.json('[lapRun?.n,workshop.stock]'),[1,[3,2,1]]);
    assert.ok(g.run('notices.bests[lapKey(notices.active)]>35'));
  }
});

test('entire town registry has one unique signature for every apartment at a valid address',()=>{
  const g=townGame();
  assert.equal(g.run('blocks.length'),48);
  assert.equal(g.run('registry.size'),g.run('blocks.reduce((n,b)=>n+b.entries*b.floors*2,0)'));
  assert.equal(g.run('new Set([...registry.values()].map(a=>a.signature)).size'),g.run('registry.size'));
  assert.equal(g.run('[...registry.values()].every(a=>a.floor>=1&&a.floor<=blocks[a.blockId-1].floors&&a.entrance>=1&&a.entrance<=blocks[a.blockId-1].entries)'),true);
});

test('world seed reproduces apartment plans, clutter seeds and interior signatures',()=>{
  const a=townGame(),b=townGame();
  assert.deepEqual(a.json('[...registry.values()]'),b.json('[...registry.values()]'));
});

test('story apartments and Grandma’s moved address exist in the actual town registry',()=>{
  const g=townGame();
  assert.deepEqual(g.json('[registry.get(GRAN).floor,registry.get(OWN_FLAT).floor,registry.get(OWN_FLAT).entrance]'),[9,1,2]);
  assert.deepEqual(g.json('["8/6","13/1","17/21"].map(id=>registry.get(id).storyId)'),['music','screens','rail']);
  assert.deepEqual(g.json('[movedFlat("1/1"),movedFlat("1/17"),movedFlat("2/19")]'),['1/17','1/1','2/19']);
});

test('every configured basement tunnel has a reciprocal destination and unique entrance slot',()=>{
  const g=townGame();
  g.run('const links=new Map();for(const b of blocks)for(let e=1;e<=b.entries;e++)links.set(b.id+":"+e,cellarLinks(b,e))');
  assert.ok(g.run('[...links.values()].flat().length>20'));
  assert.equal(g.run('[...links].every(([id,ls])=>ls.every(l=>l.length>=(id.split(":")[0]===l.to.split(":")[0]?4:12)&&links.get(l.to).some(o=>o.to===id&&Math.abs(o.length-l.length)<1e-8)))'),true);
  assert.equal(g.run('[...links.values()].every(ls=>new Set(ls.map(l=>l.x+","+l.z)).size===ls.length)'),true);
});

test('every stairwell in a connected building can reach its external basement tunnels',()=>{
  const g=townGame();
  const graph=new Map(g.json(`blocks.flatMap(b=>Array.from({length:b.entries},(_,i)=>[
    b.id+':'+(i+1),cellarLinks(b,i+1).map(l=>l.to)
  ]))`));
  assert.ok(graph.get('5:2').includes('5:1'));
  assert.ok(graph.get('5:1').includes('3:2'));
  function reachable(start){
    const seen=new Set([start]),queue=[start];
    for(let i=0;i<queue.length;i++)for(const next of graph.get(queue[i])||[]){
      if(!seen.has(next)){seen.add(next);queue.push(next)}
    }
    return seen;
  }
  assert.ok(reachable('5:2').has('3:2'));
  assert.ok(reachable('5:2').has('6:2'));
  const linkedBuildings=new Set([...graph].filter(([id,links])=>links.some(to=>to.split(':')[0]!==id.split(':')[0])).map(([id])=>id.split(':')[0]));
  for(const id of graph.keys()){
    const block=id.split(':')[0];
    if(linkedBuildings.has(block))assert.ok([...reachable(id)].some(to=>to.split(':')[0]!==block),id+' is isolated from the network');
  }
});

test('basement links exclude destroyed entrances and different districts',()=>{
  const g=townGame();
  g.run('const b=blocks[2];for(const d of town.doors)if(d.id.startsWith("4:"))d.site={down:true}');
  assert.equal(g.run('Array.from({length:b.entries},(_,i)=>cellarLinks(b,i+1)).flat().some(l=>l.to.startsWith("4:"))'),false);
  assert.equal(g.run('Array.from({length:b.entries},(_,i)=>cellarLinks(b,i+1)).flat().every(l=>blocks[Number(l.to.split(":")[0])-1].district===b.district)'),true);
});

test('front-facing tunnel floors connect continuously to the second basement',()=>{
  const g=game(section('world/cellars.js','function cellarTunnels(', 'function cellarLevels(')+'\n'+
    section('world/interiors.js','function stairHeight(', '// Occupant-specific'),`
    const PI=Math.PI,currentBlock={id:8,level:3,floors:9},inside={tunnels:[{to:'7:3',x:-6,z:1.44,a:PI,length:12}]};
    const sat=x=>Math.max(0,Math.min(1,x));
    function zone(){} function origin(){} function local(x,z,a,fn){fn()}
    function box(){} function wall(){} function sign(){} function door(){} function cellarLamp(){}
  `);
  g.run('cellarTunnels(currentBlock,{},{})');
  for(const z of [1.6,1.51,1.499,1.48,1.44,1,.1,-5,-10]){
    assert.equal(g.run(`stairHeight(-6,${z},-6)`),-6,'Gap in the tunnel floor at z='+z);
  }
});

test('stairs clamp to the top floor and second basement and allow underground tunnels',()=>{
  const g=game(section('world/interiors.js','function stairHeight(', '// Occupant-specific'),`
    const currentBlock={level:3,floors:9},inside={tunnels:[{bounds:{l:8,r:20,b:0,f:5}}]};
    const sat=x=>Math.max(0,Math.min(1,x));
  `);
  assert.equal(g.run('stairHeight(0,2,100)'),24);
  assert.equal(g.run('stairHeight(0,2,-100)'),-6);
  assert.equal(g.run('stairHeight(12,2,-6)'),-6);
  assert.equal(g.run('Number.isNaN(stairHeight(-1,-2,0))'),true);
});

function utilityGame(){
  return game(section('world/cellars.js','function buildingServices(', 'function fuseBox('),`
    const inventory={utilities:{}},town={groups:[]},glass={},bulb={},halo={},bi=(ru,en)=>en,notices=[];
    let currentBlock={id:3},saves=0;
    function pulse(){} function decorNotice(s){notices.push(s)} function saveWalk(){saves++}
  `);
}

test('fusebox affects all entrances of one building and power-dependent fixtures only',()=>{
  const g=utilityGame();
  g.run('const fuse={};serviceControl(fuse,"power");fuse.on=true;fuse.play()');
  assert.equal(g.run('serviceFault({needsPower:true})'),'Power off · Fusebox on −2');
  assert.equal(g.run('serviceFault({needsWater:true})'),undefined);
  g.run('currentBlock={id:4}');
  assert.equal(g.run('serviceFault({needsPower:true})'),undefined);
  g.run('currentBlock={id:3};fuse.on=false;fuse.play()');
  assert.deepEqual(g.json('[buildingServices().power,saves]'),[false,2]);
});

test('building water stops only when both supply and return valves are closed',()=>{
  const g=utilityGame();
  g.run('const a={},b={};serviceControl(a,"supply");serviceControl(b,"return");a.on=true;a.play()');
  assert.equal(g.run('serviceFault({needsWater:true})'),undefined);
  g.run('b.on=true;b.play()');
  assert.equal(g.run('serviceFault({needsWater:true})'),'Water off · Valves on −2');
  g.run('a.on=false;a.play()');
  assert.equal(g.run('serviceFault({needsWater:true})'),undefined);
});

test('power cutoff invalidates only the affected glass and light batches',()=>{
  const g=utilityGame();
  g.run(`
    function part(mat){return {batch:{mat,dirty:false},slot:2}}
    const a=part(glass),b=part({}),c=part(bulb);
    town.groups.push({host:3,parts:new Map([[1,a],[2,b]])},{host:4,parts:new Map([[1,c]])});
    inventory.utilities[3]={power:true};syncBuildingLights()
  `);
  assert.deepEqual(g.json('[a.unpowered,a.slot,a.batch.dirty,b.batch.dirty,c.batch.dirty]'),[true,-1,true,false,false]);
  g.run('inventory.utilities[3].power=false;syncBuildingLights()');
  assert.equal(g.run('a.unpowered'),false);
});

function sleepGame(){
  return game(section('gameplay/player.js','function goToSleep(', 'function interact('),`
    const OWN_FLAT='2/19',nodes={black:{style:{}},hint:{}},events=[],timers=[];
    const player={x:0,z:0};
    let selectedMode='free',hour=14,civilDay=1,inside={},flat={id:OWN_FLAT},target={x:1,z:0},yaw=0,fading=false,tool='',lift=null,driving=null;
    function $(id){return nodes[id]}
    function setTimeout(fn){timers.push(fn)}
    function finish(){while(timers.length)timers.shift()()}
    function click(){} function advance(k){events.push(k)} function refreshSalvage(){events.push('salvage')}
    function serviceCar(){events.push('service')} function replenishItems(){events.push('items')}
    function dailyBoard(){events.push('notices')}
    function resetCarUpgrades(){events.push('cars')} function saveWalk(){events.push('save')}
  `);
}

test('Freeplay sleep refreshes daily loot, services the recent car and resets others exactly once',()=>{
  const g=sleepGame();
  g.run('goToSleep();goToSleep();finish()');
  assert.deepEqual(g.json('[hour,civilDay,fading,events]'),[6,2,false,['salvage','service','items','cars','notices','save']]);
});

test('Story sleep after midnight keeps the civil day and does not run Freeplay resets',()=>{
  const g=sleepGame();
  g.run("selectedMode='story';hour=2;goToSleep();finish()");
  assert.deepEqual(g.json('[hour,civilDay,events]'),[6,1,['rest','items','save']]);
});

test('sleep is blocked outside the player’s home and while using equipment',()=>{
  const g=sleepGame();
  g.run('flat.id="1/17";goToSleep();flat.id=OWN_FLAT;tool="watch";goToSleep();finish()');
  assert.deepEqual(g.json('[hour,civilDay,events]'),[14,1,[]]);
});

function npcGame(){
  return game(section('gameplay/vehicles.js','function takeNpcCar(', 'function relocate('),`
    let selectedMode='free',inside=null,driving=null,recentCar=null;
    const PI=Math.PI,player={x:0,z:0},cars=[],passingCars=[],inventory={cycle:1};
    function carState(npc){return npc.tune}
    function createNpcCar(npcId,x,z,a,col){const v={id:cars.length,npcId,x,z,a,col};cars.push(v);return v}
    function setDents(v,n){v.dents=n}
    function startCar(v){driving=recentCar=v}
    const npc={id:42,x:0,z:0,a:.3,col:1,factoryCol:2,tune:{level:{engine:4}},dents:3,moving:false};
    passingCars.push(npc);
  `);
}

test('taking parked traffic preserves its upgrades and dents while replacing only that NPC',()=>{
  const g=npcGame();
  g.run('const tune=npc.tune;takeNpcCar(npc)');
  assert.deepEqual(g.json('[cars.length,passingCars.length,driving.tune.level.engine,driving.dents,driving.factoryCol,npc.tune]'),[1,0,4,3,2,null]);
  assert.equal(g.run('driving.tune===tune&&recentCar===driving'),true);
  assert.equal(g.run('npcCarReplaced(npc)'),true);
  g.run('player.x=6');
  assert.equal(g.run('npcCarReplaced(npc)'),false);
});

test('moving traffic and campaign traffic cannot be taken over or duplicated',()=>{
  const g=npcGame();
  g.run("npc.moving=true;takeNpcCar(npc);npc.moving=false;selectedMode='story';takeNpcCar(npc)");
  assert.equal(g.run('cars.length'),0);
  g.run("selectedMode='free';takeNpcCar(npc);takeNpcCar(npc)");
  assert.equal(g.run('cars.length'),1);
});

test('buses are excluded from physical car collisions but overlap is still detected',()=>{
  const g=game(section('gameplay/vehicles.js','function carContact(', 'function crashImpact(')+'\n'+section('gameplay/vehicles.js','function busCarOverlap(', 'function startCar('),`
    let yaw=0,driving=null;const player={x:0,z:0},town={boxes:[]},cars=[],passingCars=[],transit={fleet:[]};
    const car={w:1.73,l:3.9},bus={x:0,z:0,c:1,s:0,a:0,halfWidth:1.25,halfLength:5};
    transit.fleet.push(bus);passingCars.push(bus);
  `);
  assert.equal(g.run('carFits(car,0,0,0)'),true);
  assert.equal(g.run('busCarOverlap(car,bus)'),true);
  g.run('player.x=8');
  assert.equal(g.run('busCarOverlap(car,bus)'),false);
});

function busGame(){
  return game(section('gameplay/buses.js','function busUse(', 'function busETA('),`
    const PI=Math.PI,stop={x:10,z:30,dx:1,dz:0},vehicle={open:false,stop,a:0};
    const hint={},spawns=[];
    let riding=null,target={type:'bus',vehicle,stop},yaw=0,pitch=0,saves=0;
    function $(id){return hint} function spawn(...p){spawns.push(p)} function updateBuses(){} function pulse(){} function resetKeys(){} function saveWalk(){saves++}
  `);
}

test('bus boarding and exit wait for the doors to open at the same stop',()=>{
  const g=busGame();
  g.run('busUse()');
  assert.equal(g.run('riding'),null);
  g.run('vehicle.open=true;busUse();vehicle.open=false;busUse()');
  assert.equal(g.run('riding===vehicle'),true);
  assert.equal(g.run('saves'),1);
  g.run('vehicle.open=true;busUse()');
  assert.deepEqual(g.json('[riding,spawns,saves]'),[null,[[10,.133,30,Math.PI]],2]);
});

function saveGame(){
  return game(seeded+'\n'+read('core/saves.js')+'\n'+read('freeplay/save.js')+'\n'+read('freeplay/upgrades.js'),`
    const WORLD=817033,PI=Math.PI,Q=PI/2,GRAN='1/17',OWN_FLAT='2/19',OWN_DOOR='2:2',schoolX=41;
    const steps={car:{},buy:{},dress:{},done:{},card:{},planned:{},search:{},tools:{},collect:{},reported:{},ashes:{}};
    const story={started:true,step:'car',evidence:[]},slots=new Map(),saveKey='story',roamKey='free';
    const localStorage={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v),removeItem:k=>slots.delete(k)};
    const practice=false,sessionStorage=localStorage,location={reload(){reloads++}};
    const ownCar={id:0,x:1,z:2,a:0,col:1},parked={id:1,x:10,z:20,a:0,col:2},cars=[ownCar,parked],army={id:99};
    const town={doors:[{type:'enter',id:OWN_DOOR},{type:'enter',id:'1:1'}],boxes:[]};
    const registry=new Map([[OWN_FLAT,{id:OWN_FLAT,blockId:2,entrance:2,signature:10}],[GRAN,{id:GRAN,blockId:1,entrance:1,signature:11}]]);
    const player={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})},fromArray(a){this.set(...a)}};
    const inventory={cycle:1,sprintUpgrades:0},gloves={id:'wool'},decor={},salvage={seed:0,taken:new Set()},launcher={found:false},ruins=new Set();
    const sitesById=new Map([[37,{id:37,renewed:false}],[4,{id:4}]]),blocks=[{},{}],wx={},forecast={state:()=>0,restore(){}};
    const fall={value:{fromArray(){},toArray:()=>[]}},U={cloudDrift:fall,accumulation:{value:0}},hint={};
    let selectedMode='free',resetting=false,intro=false,driving=null,recentCar=null,inside=null,flat=null,exteriorDoor=null;
    let balconyVisit=null,windowFall=null,lift=null,tool='',yaw=0,pitch=0,hour=8,time=0,flash=false,headlights=false,civilDay=1,currentBlock=null,reloads=0;
    function travelPosition(){return [player.x,player.y,player.z]}
    function rememberHome(){return decor} function saveDents(){return []} function restoreDents(){}
    function wearGloves(id){gloves.id=id} function readDecor(data){Object.assign(decor,data)} function readInventory(data){Object.assign(inventory,data)}
    function renewWorks(){sitesById.get(37).renewed=true} function collapse(s){if(s)ruins.add(s)}
    function relocate(v,x,z,a){Object.assign(v,{x,z,a,moved:true})} function redrawSedan(){}
    function createNpcCar(npcId,x,z,a,col){const v={id:cars.length,npcId,x,z,a,col,moved:true};cars.push(v);return v}
    function startCar(v){driving=v;recentCar=v} function garageParked(){return false}
    function changeDoor(d){if(d.type==='flat'){flat=registry.get(d.id);inside={boxes:[]}}else{exteriorDoor=d;inside={boxes:[]};currentBlock={id:2}}}
    function restoreBelongings(){} function restoreGateClearance(){} function restoreWindowTravel(data){balconyVisit=data.balconyVisit;windowFall=data.windowFall}
    function $(id){return hint} function tr(s){return s} function movedFlat(id){return id}
    function returning(){return false} function finale(){return false} function buildYard(){} function groundLevel(){return 0}
    function weather(){} function liftWorks(){return true} function paintButtons(){}
  `);
}

test('Freeplay save roundtrip restores the latest car, independent upgrades, paint, fuel and controller settings',()=>{
  const g=saveGame();
  g.run(`
    roamReady=true;recentCar=parked;parked.tune=newCarState();ownCar.tune=newCarState();parked.tune.level.speed=3;ownCar.tune.level.engine=2;
    parked.tune.owned.paint.add(2);parked.tune.level.paint=2;parked.tune.fuel=42;
    workshop.stock=[9,4,2];workshop.met=true;freeplayAdmin.light='night';freeplayAdmin.freeUpgrades=true;
    inventory.sprintUpgrades=5;salvage.taken.add('a');launcher.found=true;gloves.id='new';player.set(10,0,20);
    saveRoam();parked.tune=ownCar.tune=null;recentCar=null;workshop.stock=[0,0,0];freeplayAdmin.light='';inventory.sprintUpgrades=0;salvage.taken.clear();
    const restored=resumeRoam();
  `);
  assert.deepEqual(g.json('[restored,recentCar.id,parked.tune.level.speed,ownCar.tune.level.engine,parked.tune.level.paint,parked.tune.fuel]'),[true,1,3,2,2,42]);
  assert.deepEqual(g.json('[workshop.stock,inventory.sprintUpgrades,freeplayAdmin.light,freeplayAdmin.freeUpgrades,[...salvage.taken],launcher.found,gloves.id]'),[[9,4,2],5,'night',true,['a'],true,'new']);
});

test('Freeplay restores a driven NPC vehicle at its saved pose and keeps parked vehicle indices',()=>{
  const g=saveGame();
  g.run(`
    roamReady=true;driving=recentCar=createNpcCar(41,8,9,.5,123);driving.tune=newCarState();driving.tune.level.engine=4;
    player.set(15,0,25);yaw=.9;relocate(parked,30,40,.3);saveRoam();
    cars.length=2;driving=recentCar=null;parked.x=10;parked.z=20;
    const restored=resumeRoam();
  `);
  assert.deepEqual(g.json('[restored,cars.length,driving.id,driving.npcId,driving.x,driving.z,driving.a,driving.tune.level.engine,parked.x,parked.z]'),[true,3,2,41,15,25,.9,4,30,40]);
});

test('legacy Freeplay saves restore the old personal car only when it was used',()=>{
  const g=saveGame();
  g.run(`
    roamReady=true;saveRoam();const old=JSON.parse(localStorage.getItem(roamKey));delete old.vehicleStates;delete old.recentId;delete old.drivenId;
    old.driving=false;old.level.speed=3;localStorage.setItem(roamKey,JSON.stringify(old));
    const restored=resumeRoam();
  `);
  assert.deepEqual(g.json('[restored,recentCar===ownCar,ownCar.tune.level.speed,driving]'),[true,true,3,null]);
});

test('invalid optional vehicle records are ignored and upgrade and fuel values are normalized on restore',()=>{
  const g=saveGame();
  g.run(`
    roamReady=true;saveRoam();const old=JSON.parse(localStorage.getItem(roamKey));
    old.stock=[-2,3.8,4];old.moved=[null,[],[1,30,40,.2],["1",90,90,0]];
    old.vehicleStates=[null,[1,{level:{speed:19,engine:-3,paint:99,horn:4},owned:{paint:[0,2,8],horn:"bad"},fuel:200,nitro:-7}]];
    old.recentId=1;old.drivenId=900;old.driving=true;old.drivenCar=[2,0,3];localStorage.setItem(roamKey,JSON.stringify(old));
    const restored=resumeRoam();
  `);
  assert.deepEqual(g.json('[restored,workshop.stock,parked.x,parked.z,parked.tune.level.speed,parked.tune.level.engine,parked.tune.level.paint,parked.tune.level.horn,parked.tune.fuel,driving]'),[true,[0,3,4],30,40,5,0,0,0,100,null]);
});

test('Freeplay rejects a saved flat whose block entrance does not match the saved door',()=>{
  const g=saveGame();
  g.run('roamReady=true;saveRoam();const old=JSON.parse(localStorage.getItem(roamKey));old.door="1:1";old.flat=OWN_FLAT;localStorage.setItem(roamKey,JSON.stringify(old))');
  assert.equal(g.run('resumeRoam()'),false);
  assert.deepEqual(g.json('[inside,flat,saveBlocked]'),[null,null,true]);
});

test('Freeplay restart removes only its own save slot',()=>{
  const g=saveGame();
  g.run("localStorage.setItem(saveKey,'campaign');roamReady=true;saveRoam();resetRoam()");
  assert.deepEqual(g.json('[localStorage.getItem(saveKey),localStorage.getItem(roamKey),resetting,roamReady,reloads]'),['campaign',null,true,false,1]);
});

for(const [oldStep,newStep] of [['done','dress'],['card','tools'],['planned','search'],['compare','collect']]){
  test('legacy campaign save '+oldStep+' migrates to '+newStep,()=>{
    const g=saveGame();
    g.run('selectedMode="story";story.step="car";saveWalk();const old=JSON.parse(localStorage.getItem(saveKey));old.story.step='+JSON.stringify(oldStep)+';localStorage.setItem(saveKey,JSON.stringify(old));const restored=resumeWalk()');
    assert.deepEqual(g.json('[restored,story.step,restoring]'),[true,newStep,false]);
    if(oldStep==='card')assert.equal(g.run('story.chiefDown'),true);
  });
}

test('campaign restore preserves valid practice pose and corrects an obsolete home layout',()=>{
  const g=saveGame();
  g.run('selectedMode="story";saveWalk();const old=JSON.parse(localStorage.getItem(saveKey));old.door=OWN_DOOR;old.flat=OWN_FLAT;old.homeLayout=9;old.position=[1,0,2];old.tool="map";localStorage.setItem(saveKey,JSON.stringify(old))');
  assert.equal(g.run('resumeWalk()'),true);
  assert.deepEqual(g.json('[player.x,player.y,player.z,flat.id,tool]'),[0,0,4.35,'2/19','']);
});

test('title displays Continue only for a valid finite player position and save shape',()=>{
  const g=game(section('ui/title.js','function titleSave(', 'function chapterLabel('),`
    const practiceKey='practice',roamKey='free',slots=new Map();
    const sessionStorage={getItem:k=>slots.get(k)??null},localStorage=sessionStorage;
  `);
  g.run('slots.set("free",JSON.stringify({position:"abc",level:{},stock:[0,0,0]}))');
  assert.equal(g.run('titleSave("free")'),null);
  g.run('slots.set("free",JSON.stringify({position:[1,2,3],level:{},stock:[0,0,0]}))');
  assert.ok(g.run('titleSave("free")'));
  g.run('slots.set("practice",JSON.stringify({position:[1,2,3],story:{started:true,step:4}}))');
  assert.equal(g.run('titleSave("practice")'),null);
});

test('Freeplay admin switchboard enforces day/night exclusivity, car availability and persisted toggles',()=>{
  const g=game(section('story/mission-select.js','function drawFreeAdmin(', 'function toggleMissionMenu('),`
    const freeplayAdmin={light:'',summer:false,freeUpgrades:false,maxSprint:false},inventory={sprintUpgrades:4},bi=(a,b)=>b,buttons=[],footer=[],hint={};
    const ac=null;let driving=null,saves=0,daylights=0,weathers=0,snowResets=0,target={},upgrades=0,spawns=0;
    const missionMenu={set innerHTML(s){buttons.length=footer.length=0},querySelector:k=>({append:b=>(k==='section'?buttons:footer).push(b)}),close(){}};
    const document={createElement:()=>({classList:{toggle(){}}})};
    function $(id){return hint} function daylight(){daylights++} function weather(){weathers++}
    function resetSnowPlay(){snowResets++} function saveRoam(){saves++}
    function maxUpgradeCar(){upgrades++} function spawnMaxCar(){spawns++;return true}
    function press(label){const b=buttons.find(b=>b.textContent.includes(label));if(!b.disabled)b.onclick()}
  `);
  g.run("drawFreeAdmin()");
  assert.ok(g.run("buttons.some(b=>b.textContent.includes('Sprint enhancement level · 4 · 6.36 m/s'))"));
  g.run("press('Always Day');press('Always Night');press('Summer');press('Free car upgrades');press('Increase sprint speed');press('Fully upgrade current car')");
  assert.deepEqual(g.json('[freeplayAdmin.light,freeplayAdmin.summer,freeplayAdmin.freeUpgrades,inventory.sprintUpgrades,snowResets,upgrades,saves]'),['night',true,true,5,1,0,5]);
  g.run("press('Decrease sprint speed')");
  assert.equal(g.run('inventory.sprintUpgrades'),4);
  g.run("driving={};drawFreeAdmin();press('Fully upgrade current car');press('Spawn fully upgraded car');press('Always Night')");
  assert.deepEqual(g.json('[upgrades,spawns,freeplayAdmin.light,saves]'),[1,1,'',9]);
});

async function rebuildGame(){
  const T=await three;
  const g=game(seeded+'\n'+read('gameplay/rebuilding.js')+'\n'+read('story/afterlife.js'),`
    const WORLD=817033,PI=Math.PI,TAU=2*PI,V=T.Vector3,GARAGE_BLOCK=23;
    const cube=new T.BoxGeometry(),scene=new T.Scene(),player=new V(),town={boxes:[]};
    const story={restored:[]},U={upheaval:{value:0},density:{value:0},ambient:{value:new V()}},nodes=new Map(),keys={},padIn={lx:0,ly:0};
    const tvSound=null,hum=null,hiss=null,windSound=null,ac=null,debrisScene=null,afterlifeKey='explore',changes=new Map();
    const sessionStorage={setItem:(k,v)=>changes.set(k,v)},location={reload(){reloads++}};
    let selectedMode='free',active=true,sprintToggled=false,stockSite=null,time=0,yaw=0,hour=8,saveAge=0,saves=0,reloads=0;
    function fogOutdoorProps(){} function refreshVapour(){} function pulse(){} function saveWalk(){saves++}
    function $(id){if(!nodes.has(id))nodes.set(id,{style:{}});return nodes.get(id)}
    function bi(a,b){return b} function controlKey(a,b){return a}
    function spawn(x,y,z){player.set(x,y,z)} function pose(){} function daylight(){} function life(){} function audio(){} function illumination(){} function cull(){} function renderView(){}
    function site(id,x,z){
      const p={matrices:new Float32Array(new T.Matrix4().makeTranslation(x,2,z).elements),batch:{}};
      const s={id,x,z,w:2,d:3,h:9,groups:[{parts:new Map([[0,p]])}]};
      const wall={site:s,l:x-2,r:x+2,b:z-3,f:z+3,y:0,top:9};
      s.original=wall;s.part=p;town.boxes.push(wall);sitesById.set(id,s);return s;
    }
  `,{T});
  g.run('const a=site(4,10,0),b=site(5,25,0),garage=site(23,40,0),ruin=site(37,60,0)');
  return g;
}

test('destroying a building replaces its collision footprint exactly once and rebuild restores it',async()=>{
  const g=await rebuildGame();
  g.run('collapse(a);const pile=a.pile;collapse(a)');
  assert.deepEqual(g.json('[ruins.size,a.down,a.closed,town.boxes.includes(a.original),town.boxes.includes(a.barrier),a.pile===pile]'),[1,true,true,false,true,true]);
  g.run('rebuild(a,true,3.9)');
  assert.equal(g.run('a.down'),true);
  g.run('rebuild(a,true,.1)');
  assert.deepEqual(g.json('[a.down,a.closed,ruins.size,town.boxes.includes(a.original),a.pile,saves]'),[false,false,0,true,null,1]);
});

test('reconstruction releases progress on a different target and restores the original matrix',async()=>{
  const g=await rebuildGame();
  g.run('collapse(a);collapse(b);const original=Array.from(a.part.matrices);rebuild(a,true,1);rebuild(b,false,.1)');
  assert.deepEqual(g.json('[a.assembling,assembly,Array.from(a.part.matrices)]'),[false,null,g.json('original')]);
  g.run('rebuild(b,true,2);rebuild(b,false,1)');
  assert.equal(g.run('assembly.t'),.5);
});

test('collapsed garage keeps vehicle exit space and nearest rubble follows the player',async()=>{
  const g=await rebuildGame();
  g.run('collapse(a);collapse(garage);player.set(39,0,0)');
  assert.equal(g.run('garage.down&&town.boxes.includes(garage.original)&&!garage.closed'),true);
  assert.equal(g.run('nearestRuin().site===garage'),true);
  g.run('player.set(10,0,0)');
  assert.equal(g.run('nearestRuin().site===a'),true);
});

test('rebuilding destroyed Story sites records the restored ID and removes the ruin',async()=>{
  const g=await rebuildGame();
  g.run("selectedMode='story';collapse(a);rebuild(a,true,4)");
  assert.deepEqual(g.json('[story.restored,a.down,ruins.size]'),[[4],false,0]);
});

test('Aftermath restores previously repaired buildings and opens Freeplay when all rubble is cleared',async()=>{
  const g=await rebuildGame();
  g.run("selectedMode='story';story.restored=[4,5,23,37];ghostFrame(0)");
  assert.equal(g.run('ruins.size'),0);
  assert.ok(g.run('$("renewNote").textContent.includes("Explore in Freeplay")'));
  g.run('keys.KeyF=true;ghostFrame(0)');
  assert.deepEqual(g.json('[changes.get(afterlifeKey),reloads]'),['1',1]);
});

test('Aftermath ghosts cannot pass into building footprints or outside the town',async()=>{
  const g=await rebuildGame();
  g.run('player.set(6,0,0);keys.KeyD=true;driftGhost(.4)');
  assert.equal(g.run('player.x'),6);
  g.run('player.set(440,0,0);driftGhost(.5)');
  assert.equal(g.run('player.x'),440);
});

async function launcherGame(){
  const T=await three;
  const g=game(section('freeplay/launcher.js','const launcher=', 'function startBlast(')+'\n'+section('freeplay/launcher.js','function launcherFrame('),`
    const V=T.Vector3,PI=Math.PI,Q=PI/2,camera=new T.PerspectiveCamera(),player=new V(),sitesById=new Map(),hint={},keys={},events=[];
    const a={id:1,x:0,z:-10,w:2,d:2,h:5},b={id:2,x:0,z:-20,w:2,d:2,h:5};sitesById.set(1,a);sitesById.set(2,b);
    camera.position.set(0,1.6,0);camera.lookAt(0,1.6,-10);camera.updateMatrixWorld();
    let selectedMode='free',inside=null,balconyVisit=null,windowFall=null,driving=null,riding=null,tool='',fading=false,playerFall=false,active=true,time=0,target=null;
    const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
    function siteRange(s){return Math.hypot(Math.max(0,Math.abs(s.x-player.x)-s.w),Math.max(0,Math.abs(s.z-player.z)-s.d))}
    function siteHeight(s){return s.h}
    function heldWeapon(){return null} function click(){} function saveRoam(){} function pulse(){}
    function padRumble(...p){events.push(['rumble',...p])}
    function startBlast(p,s){events.push(['blast',s?.id??null]);if(s)s.down=true}
    function bloomCloud(){} function nearestRuin(){return {site:null,range:Infinity}} function rebuild(){}
    const rebuildRange=18;
    function $(id){return hint} function bi(a,b){return b} function controlKey(a,b){return a}
  `,{T});
  g.run('launcher.model=new T.Group();launcher.grips=new T.Group();launcher.missile=new T.Group();launcher.found=launcher.armed=true');
  return g;
}

test('bazooka chooses the closest visible intact site, cannot double fire, and sends one firing pulse',async()=>{
  const g=await launcherGame();
  g.run('launch();const shot=launcher.shot;launch()');
  assert.deepEqual(g.json('[shot.site.id,shot.distance,launcher.shot===shot,events]'),[1,8,true,[['rumble',240,.46,.54]]]);
  g.run('launcherFrame(.1)');
  assert.deepEqual(g.json('[launcher.shot,launcher.missile.visible,a.down,events.at(-1)]'),[null,false,true,['blast',1]]);
  g.run('launch()');
  assert.equal(g.run('launcher.shot.site.id'),2);
});

test('bazooka cannot fire indoors, in Story mode, while driving or within a building footprint',async()=>{
  const g=await launcherGame();
  g.run('inside={};launch();inside=null;selectedMode="story";launch();selectedMode="free";driving={};launch();driving=null;player.z=-10;launch()');
  assert.equal(g.run('launcher.shot'),null);
  assert.equal(g.run('events.length'),0);
});

test('bazooka misses all sites when aiming away and stops its projectile at the maximum range',async()=>{
  const g=await launcherGame();
  g.run('camera.lookAt(0,1.6,10);camera.updateMatrixWorld();launch()');
  assert.deepEqual(g.json('[launcher.shot.site,launcher.shot.distance]'),[null,450]);
  g.run('launcherFrame(4)');
  assert.equal(g.run('launcher.shot'),null);
  assert.equal(g.run('events.filter(e=>e[0]==="blast").length'),0);
});

async function windowGame(){
  const T=await three;
  return game(section('gameplay/windows.js','const decks=', 'function registerDeck(')+'\n'+section('gameplay/windows.js','function facadePoint('),`
    const V=T.Vector3,PI=Math.PI,player=new V(0,0,0),town={boxes:[],doors:[]},keys={},padIn={lx:0,ly:0},registry=new Map(),hint={};
    const blocks=[{x:10,z:20,width:39.6,unit:3.3,level:3,a:0}];
    const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t;
    let flat=null,inside=null,pitch=0,yaw=0,target=null,tool='',restoring=false,saves=0;
    function $(id){return hint} function bi(a,b){return b} function controlKey(a,b){return a}
    function spawn(x,y,z,a){player.set(x,y,z);yaw=a} function changeDoor(d){if(d.type==='flat')flat=registry.get(d.id);else if(d.type==='exit')flat=null}
    function saveWalk(){saves++} function resetKeys(){} function groundLevel(){return 0}
    function surface(){return 'snow'} function step(){} function pulse(){} function move(){}
  `,{T});
}

test('falling from an apartment window clears fall state and saves after landing',async()=>{
  const g=await windowGame();
  g.run('startWindowFall({x:0,y:8,z:0,a:0},false);for(let i=0;i<200&&windowFall;i++)fallTick(.02)');
  assert.deepEqual(g.json('[windowFall,player.y,landingDip,saves]'),[null,0,.29,1]);
  assert.ok(g.run('player.z>1.3'));
});

test('balcony movement stays inside its railing and can return through the original window',async()=>{
  const g=await windowGame();
  g.run(`
    decks.set('1/1',{id:'1/1',x:10,y:12,z:20,a:0});registry.set('1/1',{id:'1/1',blockId:1,entrance:1});town.doors.push({type:'enter',id:'1:1'});
    balconyVisit={id:'1/1',back:[2,0,-4]};player.set(10,12,20);keys.KeyD=true;balconyWalk(10);
  `);
  assert.ok(g.run('Math.abs(player.x-11.02)<1e-8'));
  g.run('useBalcony()');
  assert.deepEqual(g.json('[balconyVisit,flat.id,player.toArray(),restoring,saves]'),[null,'1/1',[2,0,-4],false,1]);
});

test('window save restoration rejects a missing balcony and ignores outdoor state while indoors',async()=>{
  const g=await windowGame();
  g.run("restoreWindowTravel({balconyVisit:{id:'missing'},windowFall:null});const first=balconyVisit");
  assert.equal(g.run('first'),null);
  g.run("decks.set('1/1',{});inside={};restoreWindowTravel({balconyVisit:{id:'1/1'}})");
  assert.equal(g.run('balconyVisit'),null);
});

test('chase camera clips against walls, ignores the driven car and low curbs',()=>{
  const g=game(section('gameplay/chase-camera.js','const chase=', 'function chasePose('),`
    let yaw=0,pitch=0,glance=0;
    const player={x:0,z:0},own={l:-1,r:1,b:-1,f:1,y:0,top:3},driving={bounds:own},town={boxes:[own]};
  `);
  assert.equal(g.run('cameraClearance(0,1,6,1.75,1)'),6);
  g.run('town.boxes.push({l:-2,r:2,b:2,f:2.1,y:0,top:.2})');
  assert.equal(g.run('cameraClearance(0,1,6,1.75,1)'),6);
  g.run('town.boxes.push({l:-2,r:2,b:3,f:3.1,y:0,top:5})');
  assert.ok(g.run('cameraClearance(0,1,6,1.75,1)>2.6&&cameraClearance(0,1,6,1.75,1)<3'));
});

test('cockpit look and third-person orbit clamp and reset when switching cameras',()=>{
  const g=game(section('gameplay/chase-camera.js','const chase=', '// Clip a padded camera boom'),`
    let yaw=1,pitch=0,glance=0;
  `);
  g.run('driverLook(20,-20)');
  assert.deepEqual(g.json('[glance,pitch]'),[-1.51,.38]);
  g.run('drivingCamera(true);driverLook(25,4)');
  assert.equal(g.run('chase.tilt'),.64);
  assert.ok(g.run('Math.abs(chase.orbit)<=Math.PI'));
  g.run('drivingCamera(false)');
  assert.deepEqual(g.json('[chase.orbit,chase.tilt,chase.heading,glance]'),[0,0,1,0]);
});

test('fragile and wet props break or spill only above their respective impact thresholds',()=>{
  const g=game(section('gameplay/props.js','function hitProp(', 'function setupProps('),`
    const time=10,events=[];
    function scatter(b,liquid){events.push(liquid)} function pulse(){} function fxEnabled(){return false} function fxPlay(){return false}
    const b={kind:'mug',fragile:true,wet:true,mass:.2};
  `);
  g.run('hitProp(b,1);hitProp(b,3.2)');
  assert.deepEqual(g.json('[!!b.broken,b.empty,events]'),[false,true,[true]]);
  g.run('hitProp(b,5)');
  assert.deepEqual(g.json('[b.broken,b.empty,events]'),[true,true,[true,false]]);
});

test('public shop stock cannot be collected twice or while its building is under reconstruction',()=>{
  const g=game(section('gameplay/public-items.js','function setStockTaken(', 'function removeStockModel('),`
    const publicItems=new Map(),inventory={next:0,removed:{}},decor={imports:{}},town={},copies=[];
    function itemVariant(){return 'mug/1'} function attachItem(w,id,item){const b={key:id,kind:item.kind};copies.push(b);return b}
    const item={kind:'mug',key:'stock:1:mug',stock:{down:false,assembling:true},parts:[]};
  `);
  g.run('takeStock(item);item.stock.assembling=false;takeStock(item);takeStock(item)');
  assert.deepEqual(g.json('[copies.length,item.packed,inventory.removed[item.key],Object.keys(decor.imports)]'),[1,true,true,['bag-1']]);
});

function audioGame(){
  const g=game(seeded+'\n'+read('core/effects.js'),`
    const WORLD=817033,TAU=2*Math.PI,player={x:0,z:0},camera={matrixWorld:{elements:[1,0,0,0,0,1,0,0,0]}};
    const bus={},nodes=[];
    let selectedMode='free',driving=null,riding=null,time=0,inside=null;
    function param(){return {value:0,setTargetAtTime(v){this.value=v}}}
    function audioNode(){const n={connect(to){return to},disconnect(){this.disconnected=true},start(){this.started=true},stop(){this.stopped=true},
      gain:param(),pan:param(),playbackRate:param(),frequency:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param()};nodes.push(n);return n}
    const ac={currentTime:0,createDynamicsCompressor:audioNode,createGain:audioNode,createBufferSource:audioNode,createStereoPanner:audioNode,createOscillator:audioNode,createBiquadFilter:audioNode};
    const noiseBuffer={};
  `);
  g.run('for(const k of ["door","impact","glass"])fxMix.samples.set(k,{})');
  return g;
}

test('shared spatial playback attenuates distant sounds and limits duplicate or excessive voices',()=>{
  const g=audioGame();
  g.run('fxPlay("door",1,{x:2,z:0});fxPlay("door",1,{x:2,z:0})');
  assert.equal(g.run('fxMix.voices.size'),1);
  assert.ok(g.run('nodes.some(n=>n.pan.value===1)&&nodes.some(n=>n.gain.value<1&&n.gain.value>.5)'));
  g.run('ac.currentTime+=.1;fxPlay("door",1,{x:1000,z:0})');
  assert.equal(g.run('fxMix.voices.size'),1);
  g.run('for(let i=0;i<30;i++){ac.currentTime+=.1;fxPlay("impact")}');
  assert.equal(g.run('fxMix.voices.size'),24);
  g.run('[...fxMix.voices][0].onended()');
  assert.equal(g.run('fxMix.voices.size'),23);
});

test('leaving gameplay stops active voices and retires all loop sources',()=>{
  const g=audioGame();
  g.run('fxPlay("glass");fxLoop("test","triangle",100,500,.2);const voice=[...fxMix.voices][0],loop=fxMix.loops.get("test").n;selectedMode=null;fxTick(false)');
  assert.deepEqual(g.json('[fxMix.voices.size,fxMix.loops.size,fxMix.output,voice.stopped,loop.stopped]'),[0,0,null,true,true]);
  assert.equal(g.run('fxPlay("glass")'),false);
});

function householdGame(){
  return game(section('gameplay/household.js','function updateHouse(', 'function seatControl('),`
    const grid={},inside={actions:[]},camera={position:{}},motions=[];
    function buildingServices(){return grid}
    function poseHouse(d,u){motions.push([d.id,u])}
    function fxEnabled(){return false}
  `);
}

test('household water and power supply interrupt already-running fixtures and resume when restored',()=>{
  const g=householdGame();
  g.run(`
    const tap={id:'tap',needsWater:true,on:true,t:1},radio={id:'radio',needsPower:true,on:true,t:1};
    inside.actions.push(tap,radio);grid.supply=grid.return=grid.power=true;updateHouse(.1)
  `);
  assert.deepEqual(g.json('[tap.t,radio.t,motions]'),[0,0,[['tap',0],['radio',0]]]);
  g.run('grid.return=false;grid.power=false;updateHouse(1)');
  assert.deepEqual(g.json('[tap.t,radio.t]'),[1,1]);
});

test('timed household appliances shut off and packed objects are not animated',()=>{
  const g=householdGame();
  g.run('const a={id:"washer",on:true,t:1,timer:.2},b={id:"lamp",on:true,t:0,owner:{packed:true}};inside.actions.push(a,b);updateHouse(.5)');
  assert.deepEqual(g.json('[a.on,a.t,b.t]'),[false,0,0]);
});

test('household sounds follow distance and do not play both audio engines at once',()=>{
  const g=householdGame();
  g.run('const levels=[],d={id:"radio",on:true,t:1,sound:0,fx:"radio",point:{distanceToSquared:()=>4},loop:v=>levels.push(v)};inside.actions.push(d);updateHouse(.25)');
  assert.ok(g.run('levels.length===1&&levels[0]>0&&levels[0]<1'));
  g.run('fxEnabled=()=>true;updateHouse(1)');
  assert.equal(g.run('levels.length'),1);
});

test('walking collision stops at a wall and clamps the player inside town boundaries',()=>{
  const g=game(section('gameplay/player.js','function move(', 'function surface('),`
    const player={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}},town={boxes:[{l:1,r:1.2,b:-5,f:5,y:0,top:3}]},passingCars=[],visited=new Set();
    let inside=null,flat=null;
    const mix=(a,b,t)=>a+(b-a)*t;
    function inSchool(){return false} function inRuin(){return false} function groundLevel(){return 0}
  `);
  g.run('for(let i=0;i<30;i++)move(.08,0)');
  assert.ok(g.run('player.x<=.7150001&&player.x>.6'));
  g.run('player.x=446.9;move(1,0)');
  assert.equal(g.run('player.x'),447);
});

test('plant route follows accessible waypoints around an obstructing wall',()=>{
  const g=game(section('gameplay/player.js','let plantGrid=', 'function move('),`
    const town={boxes:[{l:-86,r:-84,b:-272,f:-256,y:0,top:4}]},player={x:-90,z:-262};
  `);
  g.run('const goal={id:"console",x:-79,z:-262};const next=plantRoute(goal)');
  assert.equal(g.run('next.turn'),true);
  assert.ok(g.run('Number.isFinite(next.x)&&Number.isFinite(next.z)'));
  assert.ok(g.run('next.x< -86||next.z> -255.6||next.z< -272.4'));
  g.run('player.x=goal.x;player.z=goal.z');
  assert.equal(g.run('plantRoute(goal)===goal'),true);
});

test('admin car spawn searches for a clear location and creates nothing if all nearby spots are blocked',()=>{
  const g=game(section('freeplay/upgrades.js','const upgradeList=', 'function soundHorn('),`
    const player={x:0,z:0},inventory={cycle:0},cars=[],TAU=2*Math.PI;
    let driving=null,recentCar=null,inside=null,exteriorDoor=null,yaw=0,clear=false,saves=0;
    function carFits(v,x,z,a){return clear&&Math.hypot(x,z)>=8}
    function createNpcCar(npcId,x,z,a,col){const v={id:cars.length,npcId,x,z,a,col,tune:newCarState()};cars.push(v);return v}
    function garageParked(){return false} function saveRoam(){saves++}
  `);
  assert.equal(g.run('spawnMaxCar()'),false);
  assert.equal(g.run('cars.length'),0);
  g.run('clear=true');
  assert.equal(g.run('spawnMaxCar()'),true);
  assert.deepEqual(g.json('[cars.length,cars[0].tune.level.engine,cars[0].tune.level.speed,saves]'),[1,5,5,1]);
  assert.ok(g.run('Math.hypot(cars[0].x,cars[0].z)>=8'));
});

test('mode selection initializes only one world and never switches an already running session',()=>{
  const g=game(section('ui/interface.js','function selectMode(', "$('mainMenu')"),`
    const missionMenu={open:false},performance={now:()=>1},events=[];
    let booted=false,selectedMode=null,atTitle=true,filmLast=0,practice=false;
    const saveKey='story',roamKey='free',slots=new Map([['story','old'],['free','old']]);
    const localStorage={removeItem:k=>slots.delete(k)},sessionStorage=localStorage;
    function resetSnowPlay(){events.push('snow')} function startFreeplay(){events.push('free')} function startStory(){events.push('story')}
    function refreshTitle(){} function saveWalk(){events.push('save')} function startWalk(){events.push('walk')}
  `);
  g.run("selectMode('free');booted=true;pickWorld('newFree');selectMode('story')");
  assert.deepEqual(g.json('[selectedMode,atTitle,events,[...slots.keys()]]'),['free',false,['snow','free','save','walk'],['story']]);
});
