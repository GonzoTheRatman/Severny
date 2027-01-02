const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

test('route arrows emphasize turns while leaving straight roads small',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../gameplay/navigation.js'),'utf8');
 const start=source.indexOf('function routeArrowMarks('),end=source.indexOf('function drawRoadArrows(');
 assert.ok(start>=0&&end>start);
 const marks=vm.runInNewContext(source.slice(start,end)+';routeArrowMarks')(
  [{x:0,z:0},{x:0,z:18},{x:0,z:36},{x:18,z:36}]);
 const corner=marks.find(p=>p.x===0&&p.z===36);
 assert.ok(corner&&corner.scale>1.3);
 assert.ok(marks.some(p=>p.scale===1));
 assert.ok(marks.every(p=>Number.isFinite(p.angle)));
});
