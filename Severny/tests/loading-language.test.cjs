const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

test('every loading stage has an English translation',()=>{
  const translations=read('ui/languages.js');
  const sources=['core/startup.js','core/engine.js','core/renderer.js','core/effects.js','core/game.js','ui/interface.js'];
  for(const file of sources){
    for(const match of read(file).matchAll(/(?:loading|bootSlice|gpuBootYield)\(\s*['"]([^'"]+)['"]/g)){
      assert.ok(translations.includes(JSON.stringify(match[1])+':'),`${file}: missing translation for ${match[1]}`);
    }
  }
});
