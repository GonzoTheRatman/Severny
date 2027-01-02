const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {gunzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const three=import('data:text/javascript;base64,'+gunzipSync(fs.readFileSync(path.join(root,'vendor/three.module.js.gz'))).toString('base64'));

function section(file,start,end){
  const source=read(file),from=source.indexOf(start),to=end?source.indexOf(end,from+start.length):source.length;
  assert.ok(from>=0&&to>=from,'Missing source boundary in '+file+': '+start);
  return source.slice(from,to);
}

async function gloveGame(){
  const T=await three;
  const context=vm.createContext({T,console});
  const run=source=>vm.runInContext(source,context,{timeout:3000});
  run(`
    const V=T.Vector3,PI=Math.PI,Q=PI/2,TAU=2*PI;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1.8,.1,600);
    const cube=new T.BoxGeometry(),bevel=cube,seat=cube,pole=new T.CylinderGeometry(.5,.5,1),round=new T.SphereGeometry(.5),quad=new T.PlaneGeometry();
    const textile={uniforms:{tex:{value:new T.Texture()}}};
    const buffer=(w,h)=>new T.WebGLRenderTarget(w,h);
    function canvas(w,h){
      const texts=[],noop=()=>{};
      const context={fillText:t=>texts.push(String(t)),drawImage:noop,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,arc:noop,
        bezierCurveTo:noop,stroke:noop,fill:noop,translate:noop,scale:noop};
      return {width:w,height:h,texts,getContext:()=>context};
    }
    function paint(w,h,draw){const image=canvas(w,h);draw(image.getContext('2d'),w,h);return new T.CanvasTexture(image)}
    function rect(){} function line(){} function dot(){} function grain(){}
    function rng(){return ()=>.45}
    const tr=s=>s,bi=(a,b)=>b,controlKey=(a,b)=>a,matchMedia=()=>({matches:false});
    const mix=(a,b,t)=>a+(b-a)*t,sat=x=>Math.max(0,Math.min(1,x));
    function smooth(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
    const renderer={uploaded:[],drawn:null,initTexture(tex){this.uploaded.push(tex)},clearDepth(){},render(world){this.drawn=world}};
    const sheet=canvas(1,1),note={};function $(id){return id==='sheet'?sheet:note}
    let redrawGauges=null,selectedMode='free',active=true,inside=null,driving=null,riding=null,lift=null,tool='',blow=false;
    let playerFall=false,intro=false,fading=false,windowFall=null,balconyVisit=null,time=0,target=null;
    const story={step:'car'},town={held:null},player=new V(),sitesById=new Map(),keys={},U={night:{value:0}};
    const clicks=[],saved=[];function click(){clicks.push(true)}function saveWalk(){saved.push(gloves.id)}
    function detained(){return false}function finale(){return false}function nearestRuin(){return {site:null,range:Infinity}}
    function rebuild(){} const rebuildRange=18;
  `);
  run([
    read('gameplay/gloves.js'),
    section('gameplay/dashboard.js','function* fitDashboard(','function dashReadings('),
    section('gameplay/vehicles.js','let cockpit=null;','// Separate instance lists'),
    section('gameplay/equipment.js','let wrist=null,','function writeLCD('),
    section('gameplay/held-map.js','let atlasView=null,','function paperRoute('),
    section('gameplay/melee.js','const meleeWeapons=','// Joint endpoints'),
    section('gameplay/melee.js','function weaponGrips('),
    read('gameplay/strikes.js'),
    read('freeplay/launcher.js')
  ].join('\n'));
  return {run};
}

const palette={depot:'885837',polar:'275373',rally:'b32e24',atom:'c27c22',guard:'626841',night:'363941',
  black:'18191b',white:'ffffff','dark-green':'243e2b',purple:'64417c'};

test('all ten glove colours cycle in both directions and retain their save IDs',async()=>{
  const g=await gloveGame(),ids=Object.keys(palette);
  assert.deepEqual(Array.from(g.run('gloveStyles.map(s=>s.id)')),ids);
  assert.equal(g.run('gloves.id'),ids[0]);
  for(let i=1;i<=ids.length;i++){
    g.run('cycleGloves(1)');
    assert.equal(g.run('gloves.id'),ids[i%ids.length]);
    assert.equal(g.run('saved.at(-1)'),ids[i%ids.length]);
  }
  for(let i=ids.length-1;i>=0;i--){
    g.run('cycleGloves(-1)');
    assert.equal(g.run('gloves.id'),ids[i]);
    assert.equal(g.run('saved.at(-1)'),ids[i]);
  }
  assert.equal(g.run('clicks.length'),2*ids.length);
  for(const id of ids){
    g.run(`wearGloves(${JSON.stringify(id)})`);
    assert.equal(g.run('gloves.id'),id);
  }
  for(const invalid of ['wool','missing',null]){
    g.run(`wearGloves(${JSON.stringify(invalid)})`);
    assert.equal(g.run('gloves.id'),'depot');
  }
});

test('glove materials use the selected palette, shared fabric and only the blue snowflake',async()=>{
  const g=await gloveGame(),kit=g.run('gloveKit');
  assert.deepEqual(Array.from(kit.weave.image.texts),[]);
  assert.deepEqual(Array.from(kit.snowflake.image.texts),['❄']);
  assert.equal(g.run('renderer.uploaded.length'),2);
  for(const [id,hex] of Object.entries(palette)){
    g.run(`wearGloves(${JSON.stringify(id)})`);
    for(const key of ['body','welt','piping','cuff']){
      assert.equal(kit[key].color.getHexString(),hex,`${id} ${key}`);
      assert.equal(kit[key].map,kit.weave);
      assert.equal(kit[key].roughness,.8);
    }
    assert.equal(kit.back.color.getHexString(),id==='polar'?'ffffff':hex);
    assert.equal(kit.back.map,id==='polar'?kit.snowflake:kit.weave);
    assert.equal(kit.back.roughness,.8);
    assert.equal(kit.sleeve.color.getHexString(),'36434d');
    assert.equal(kit.edge.color.getHexString(),'202c38');
  }
});

test('all existing first-person hand meshes follow live glove changes',async()=>{
  const g=await gloveGame();
  const views=g.run(`
    const gloveMeshes=new Set(),originalGloveForm=gloveForm;
    gloveForm=(...args)=>{const mesh=originalGloveForm(...args);gloveMeshes.add(mesh);return mesh};
    makeCockpit({});wrist=makeWrist();atlasView=makeHeldMap();strike.view=makeStrikeView();createLauncher();
    [
      ['left driving grip',cockpit.grips[0].hand],['gear lever grip',cockpit.grips[1].hand],
      ['watch',wrist.arm],['left map grip',atlasView.left],['right map grip',atlasView.group.children[1]],
      ['punch and main weapon grip',strike.view.hand],['supporting weapon grip',strike.view.second],
      ['right bazooka grip',launcher.grips.children[0]],['left bazooka grip',launcher.grips.children[1]]
    ]
  `);
  const kit=g.run('gloveKit'),meshSet=g.run('gloveMeshes');
  const materials=new Set(['body','welt','piping','cuff','back','sleeve','edge'].map(key=>kit[key]));
  const meshes=[];
  for(const [label,root] of views){
    const found=[];
    root.traverse(mesh=>{if(meshSet.has(mesh))found.push(mesh)});
    assert.ok(found.length>=8,`${label} must contain real glove meshes`);
    for(const mesh of found){
      assert.ok(materials.has(mesh.material),`${label} uses an independent glove material`);
      meshes.push([label,mesh,mesh.material]);
    }
    assert.ok(found.some(mesh=>mesh.material===kit.body),`${label} is missing the glove body`);
    assert.ok(found.some(mesh=>mesh.material===kit.cuff),`${label} is missing the glove cuff`);
  }
  for(const [id,hex] of Object.entries(palette)){
    g.run(`wearGloves(${JSON.stringify(id)})`);
    for(const [label,mesh,material] of meshes){
      assert.equal(mesh.material,material,`${label} lost the shared material`);
      if(material===kit.sleeve||material===kit.edge)continue;
      const snowflake=material===kit.back&&id==='polar';
      assert.equal(mesh.material.color.getHexString(),snowflake?'ffffff':hex,`${label} ${id}`);
      assert.equal(mesh.material.map,snowflake?kit.snowflake:kit.weave,`${label} ${id}`);
    }
  }
});

test('shifting keeps the glove on the knob and the elbow beside the seat',async()=>{
  const g=await gloveGame();
  assert.ok(g.run(`
    makeCockpit({});
    const right=cockpit.grips[1],lever=cockpit.gearLever;
    const elbow=()=>right.arm.localToWorld(new V(0,-310,0));
    const anchor=elbow();
    anchor.z>0 && anchor.y>lever.position.y && gearGates.every(([z,x])=>{
      lever.rotation.set(x,0,z);right.pose(0);
      return elbow().distanceTo(anchor)<1e-6 &&
        right.hand.getWorldPosition(new V()).distanceTo(lever.localToWorld(new V(0,.171,.037)))<1e-6;
    })
  `));
});

test('the driver holds the wheel and gear lever, with clutch and pedals following shifts and driving inputs',async()=>{
  const g=await gloveGame();
  g.run('makeCockpit({})');
  assert.equal(g.run('cockpit.grips[0].hand.parent===cockpit.wheel'),true);
  assert.equal(g.run('cockpit.grips[1].hand.parent===cockpit.gearLever'),true);
  g.run('for(let i=0;i<8;i++)animateDriverControls(cockpit,.02,0,1,false)');
  assert.ok(g.run('cockpit.pedals[0].rotation.x')>.19);
  assert.ok(g.run('cockpit.legs[0].foot.position.x')>-.57);
  g.run('for(let i=0;i<20;i++)animateDriverControls(cockpit,.02,2,1,false)');
  assert.equal(g.run('cockpit.driver.gear'),1);
  assert.ok(g.run('cockpit.gearLever.rotation.x')<-.15);
  assert.equal(g.run('cockpit.pedals[0].rotation.x'),0);
  assert.ok(g.run('cockpit.pedals[2].rotation.x')>.15);
  g.run('for(let i=0;i<30;i++)animateDriverControls(cockpit,.02,10,.5,false)');
  assert.equal(g.run('cockpit.driver.gear'),3);
  assert.ok(Math.abs(g.run('cockpit.pedals[2].rotation.x')-.08)<.005);
  g.run('for(let i=0;i<30;i++)animateDriverControls(cockpit,.02,10,0,true)');
  assert.ok(g.run('cockpit.pedals[1].rotation.x')>.18);
  assert.ok(g.run('cockpit.legs[1].foot.position.x')<-.35);
  assert.ok(g.run('cockpit.pedals[2].rotation.x')<.005);
  g.run('resetDriverControls(cockpit);for(let i=0;i<30;i++)animateDriverControls(cockpit,.02,-2,-1,false)');
  assert.equal(g.run('cockpit.driver.gear'),-1);
  assert.ok(g.run('cockpit.gearLever.rotation.x')>.15);
});

test('punching, all melee weapons and the bazooka render the selected gloves',async()=>{
  const g=await gloveGame();
  const view=g.run('strike.view=makeStrikeView();wearGloves("purple");strike.duration=.37;strike.age=.12;drawStrike();strike.view');
  const kit=g.run('gloveKit');
  assert.equal(g.run('renderer.drawn'),view.scene);
  assert.equal(view.hand.visible,true);
  assert.equal(view.second.visible,false);
  assert.equal(kit.body.color.getHexString(),palette.purple);
  for(const kind of ['knife','axe','hockeyStick']){
    g.run(`town.held={kind:${JSON.stringify(kind)}};wearGloves("white");strike.age=.18;drawStrike()`);
    assert.equal(view.hand.visible,true);
    assert.equal(view.second.visible,kind!=='knife');
    for(const [name,weapon] of Object.entries(view.weapons))assert.equal(weapon.visible,name===kind);
    assert.equal(kit.body.color.getHexString(),palette.white);
  }
  g.run('town.held=null;strike.duration=0;createLauncher();launcherFrame(0)');
  assert.equal(g.run('launcher.model.visible'),true);
  assert.equal(g.run('launcher.grips.visible'),false);
  g.run('launcher.found=launcher.armed=true;wearGloves("dark-green");launcherFrame(0)');
  assert.equal(g.run('launcher.grips.visible'),true);
  assert.equal(kit.body.color.getHexString(),palette['dark-green']);
  g.run('launcher.armed=false;launcherFrame(0)');
  assert.equal(g.run('launcher.grips.visible'),false);
  assert.equal(g.run('launcher.model.visible'),false);
});

test('loading submits the real kick pose and all four boot batches to the display framebuffer',async()=>{
  const g=await gloveGame();
  g.run(`
    const warmDraws=[],compiled=[],fences=[];
    let renderTarget='offscreen';
    function loading(){}function gpuBootYield(){fences.push(true)}
    renderer.setRenderTarget=value=>{renderTarget=value};
    renderer.compileAsync=async(world,eye)=>{compiled.push(renderTarget)};
    renderer.render=(world,eye)=>{
      world.updateMatrixWorld(true);eye.updateMatrixWorld(true);
      const {boot,hand,second,weapons}=strike.view;
      const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse));
      warmDraws.push({target:renderTarget,boot:boot.visible,hand:hand.visible,second:second.visible,
        batches:boot.children.filter(m=>frustum.intersectsObject(m)).length,
        pieces:boot.children.reduce((sum,m)=>sum+m.count,0),weapons:Object.keys(weapons).filter(k=>weapons[k].visible)});
    };
  `);
  await g.run('prepareStrikeGraphics()');
  const draws=JSON.parse(JSON.stringify(g.run('warmDraws')));
  assert.equal(draws.length,5);
  assert.ok(draws.every(draw=>draw.target===null));
  assert.ok(Array.from(g.run('compiled')).every(target=>target===null));
  assert.equal(g.run('fences.length'),5);
  assert.deepEqual(draws[0],{target:null,boot:true,hand:false,second:false,batches:4,pieces:19,weapons:[]});
  assert.equal(draws[1].hand,true);
  assert.deepEqual(draws.slice(2).map(draw=>draw.weapons),[['knife'],['axe'],['hockeyStick']]);
  assert.equal(g.run('strike.duration'),0);
  assert.equal(g.run('strike.hit'),false);
});
