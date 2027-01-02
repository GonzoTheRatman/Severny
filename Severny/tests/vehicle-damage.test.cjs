const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {gunzipSync}=require('node:zlib');
const root=path.resolve(__dirname,'..');
const three=import('data:text/javascript;base64,'+gunzipSync(fs.readFileSync(path.join(root,'vendor/three.module.js.gz'))).toString('base64'));

test('all six body sections have progressively crushed geometry with stable rendering slots',async()=>{
  const T=await three;
  const source=fs.readFileSync(path.join(root,'world/zhiguli.js'),'utf8');
  const context=vm.createContext({T});
  const run=code=>vm.runInContext(code,context,{timeout:3000});
  run(`const Q=Math.PI/2,PI=Math.PI,cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),mix=(a,b,t)=>a+(b-a)*t;
    function material(){return {}}function lettering(){return {}}`);
  run(source.slice(0,source.indexOf('// Keep immutable local poses.')));
  const model=run('zhiguli');
  const deck=model.parts.filter(p=>p.shape===3||p.shape>=7);
  assert.equal(deck.length,6);
  assert.deepEqual(Array.from(deck,p=>p.zone).sort((a,b)=>a-b),[1,2,4,8,16,32]);
  for(const p of model.parts){
    assert.ok(p.matrix.elements.every(Number.isFinite));
    if(!p.zone)continue;
    assert.equal(p.bent.length,3);
    for(const level of p.bent){
      assert.equal(level.shape,p.shape);assert.equal(level.tier,p.tier);assert.equal(level.zone,p.zone);
      assert.ok(level.matrix.elements.every(Number.isFinite));
      assert.ok(level.matrix.determinant()>0);
    }
  }
  const extent=(p,m)=>model.shapes[p.shape].boundingBox.clone().applyMatrix4(m);
  for(const p of deck){
    const intact=extent(p,p.matrix),severe=extent(p,p.bent[2].matrix);
    if(p.zone&12)assert.ok(severe.max.z<intact.max.z-.25,'front body should shorten substantially');
    if(p.zone&48)assert.ok(severe.min.z>intact.min.z+.25,'rear body should shorten substantially');
    if(p.zone===1)assert.ok(severe.min.x>intact.min.x+.12,'left side should fold inward');
    if(p.zone===2)assert.ok(severe.max.x<intact.max.x-.12,'right side should fold inward');
  }
});

test('repeated impacts increase only cosmetic damage and legacy saves still load and repair',()=>{
  const source=fs.readFileSync(path.join(root,'world/zhiguli.js'),'utf8');
  const context=vm.createContext({});
  const run=code=>vm.runInContext(code,context,{timeout:3000});
  run(`const army={},v={id:0,speed:18,w:1.73,l:3.9},cars=[v];function redrawSedan(){}`);
  run(source.slice(source.indexOf('function setDents(')));
  run('dentCar(v,0,0,1,2.1)');
  assert.equal(run('v.dents'),12);assert.equal(run('dentLevel(v,4)'),1);
  run('dentCar(v,0,0,1,4.2)');assert.equal(run('dentLevel(v,4)'),2);
  run('dentCar(v,0,0,1,4.2)');assert.equal(run('dentLevel(v,4)'),3);
  assert.equal(run('dentLevel(v,8)'),3);assert.equal(run('dentLevel(v,16)'),0);
  assert.deepEqual(JSON.parse(JSON.stringify(run('[v.speed,v.w,v.l]'))),[18,1.73,3.9]);
  run('const saved=JSON.parse(JSON.stringify(saveDents()));setDents(v,0);restoreDents(saved)');
  assert.equal(run('dentLevel(v,4)'),3);
  run('setDents(v,0);restoreDents([[0,12]])');assert.equal(run('dentLevel(v,4)'),1);
  run('setDents(v,0)');assert.equal(run('v.dentLevels'),0);assert.equal(run('saveDents().length'),0);
});
