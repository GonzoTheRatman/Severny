const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');

test('Russian remains internal while the game starts in English',()=>{
 assert.match(read('index.html'),/id="languages" hidden/);
 assert.match(read('style.css'),/#languages\[hidden\]\{display:none!important\}/);
 assert.match(read('ui/languages.js'),/language='en'/);
 assert.doesNotMatch(read('ui/languages.js'),/getItem\(languageKey\)/);
 assert.doesNotMatch(read('ui/title.js'),/KeyL.*setLanguage/);
 assert.match(read('ui/languages.js'),/function setLanguage\(lang\)/);
});
