const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

test('school stair doorway has a clear opening and non-overlapping wall sections',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../world/school.js'),'utf8');
 const start=source.indexOf('function schoolWestWall()'),end=source.indexOf('async function school()');
 assert.ok(start>=0&&end>start);
 const parts=JSON.parse(JSON.stringify(vm.runInNewContext(source.slice(start,end)+';schoolWestWall()')));
 const eps=1e-8;
 for(let i=0;i<parts.length;i++){
  const a=parts[i];
  assert.ok(a.d>0&&a.top>a.bottom);
  for(const b of parts.slice(i+1)){
   const z=Math.min(a.z+a.d/2,b.z+b.d/2)-Math.max(a.z-a.d/2,b.z-b.d/2);
   const y=Math.min(a.top,b.top)-Math.max(a.bottom,b.bottom);
   assert.ok(z<=eps||y<=eps,'wall faces overlap');
  }
  const z=Math.min(a.z+a.d/2,300.6)-Math.max(a.z-a.d/2,297.3);
  assert.ok(z<=eps||a.bottom>=3.2-eps,'wall blocks doorway');
 }
 assert.ok(parts.some(a=>a.bottom===3.2&&a.top===4.24&&a.z-a.d/2<=297.3&&a.z+a.d/2>=300.6));
 assert.match(source,/of schoolWestWall\(\)/);
});
