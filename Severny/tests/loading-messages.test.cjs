const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

test('fictional loading messages rotate and follow the selected language',()=>{
  const rows=read('ui/loading-messages.csv').trim().split(/\r?\n/);
  assert.equal(rows.shift(),'en,ru');
  const messages=rows.map(row=>row.split(','));
  assert.ok(messages.length>=50);
  assert.ok(messages.every(row=>row.length===2&&row.every(Boolean)));
  const context=vm.createContext({performance:{now:()=>0}});
  vm.runInContext("let language='en';\n"+read('ui/loading-messages.js')
    .replace('__LOADING_MESSAGES__',JSON.stringify(messages)),context);
  assert.equal(vm.runInContext('loadingMessage(0)',context),messages[0][0]);
  assert.equal(vm.runInContext('loadingMessage(1600)',context),messages[1][0]);
  assert.equal(vm.runInContext("language='ru'; loadingMessage(1600)",context),messages[1][1]);
  assert.equal(vm.runInContext('loadingMessage(1600*loadingMessages.length)',context),messages[0][1]);
});
