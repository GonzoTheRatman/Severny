// Standard Gamepad API layout. The title can run before the engine exists.
let usingPad=false,padIndex=-1,padRepeat=0,padDirection=-1;
let padBackUsed=false;
let padSprintChord=false;
const padIn={lx:0,ly:0,rx:0,ry:0,gas:0,reverse:0},padPrev=[],padOwned=Object.create(null);
const padHaptics={actuator:null,sequence:0,nextRoad:0,impactUntil:0,failed:new Set()};
const virtualGamepad=p=>/xbox.*360|045e.*028e|xinput standard gamepad/i.test(p.id);
const sonyGamepad=p=>/dualsense|054c.*(?:0ce6|0df2)/i.test(p.id);
const fakeKey=code=>({code,key:code,repeat:false,ctrlKey:false,metaKey:false,altKey:false,preventDefault(){}});
// DualSenseY exposes Xbox button positions. The physical button names stay PS5.
const controlKey=(pc,binding,ps)=>usingPad?(ps??psButtonText(binding)):pc;
function setInputDevice(pad){
 if(usingPad===pad)return;
 usingPad=pad;
 if(!pad)stopPadRumble();
 document.body.classList.toggle('pad',pad);
 if(!booted)return;
 if(lift)liftHint();
 if(tool==='map')drawMap();
 else if(tool==='workshop')drawOrder();
 else if(tool==='gym')drawGymTrainer();
 else if(tool==='bag')refreshBagControlHints();
}

// DualSenseY forwards standard Xbox rumble to the physical controller. If the
// virtual pad offers no working actuator, try the exposed native DualSense.
function padRumble(duration,strong,weak,road=false){
 if(!usingPad||!booted||!active||menuVisible()||document.hidden||padIndex<0)return;
 const now=performance.now();
 if(road){
  if(now<padHaptics.nextRoad||now<padHaptics.impactUntil)return;
  padHaptics.nextRoad=now+100;
 }else padHaptics.impactUntil=now+duration;
 let pads;
 try{pads=navigator.getGamepads?.()}catch{return}
 const selected=pads?.[padIndex];
 if(!selected?.connected)return;
 const sources=[selected];
 if(virtualGamepad(selected))for(const p of pads){
  if(p?.connected&&p.index!==selected.index&&sonyGamepad(p))sources.push(p);
 }
 const request=++padHaptics.sequence;
 function play(i){
  if(request!==padHaptics.sequence||!usingPad||i>=sources.length)return;
  const source=sources[i];
  if(padHaptics.failed.has(source.index))return play(i+1);
  const actuator=source.vibrationActuator||source.hapticActuators?.[0];
  if(!actuator){padHaptics.failed.add(source.index);return play(i+1)}
  const failed=()=>{
   if(request!==padHaptics.sequence)return;
   padHaptics.failed.add(source.index);play(i+1);
  };
  try{
   let effect;
   if(actuator.playEffect&&(!actuator.effects||actuator.effects.includes('dual-rumble'))){
    effect=actuator.playEffect('dual-rumble',{duration,startDelay:0,strongMagnitude:strong,weakMagnitude:weak});
   }else if(actuator.pulse)effect=actuator.pulse(Math.max(strong,weak),duration);
   else return failed();
   padHaptics.actuator=actuator;
   Promise.resolve(effect).then(result=>{if(result===false||result==='not-supported')failed()},failed);
  }catch{failed()}
 }
 play(0);
}
function stopPadRumble(){
 const actuator=padHaptics.actuator;
 padHaptics.sequence++;padHaptics.actuator=null;
 padHaptics.nextRoad=padHaptics.impactUntil=0;
 if(actuator)try{
  const stopped=actuator.reset?actuator.reset():actuator.pulse?.(0,0);
  stopped?.catch?.(()=>{});
 }catch{}
}
window.addEventListener('gamepadconnected',e=>padHaptics.failed.delete(e.gamepad.index));
window.addEventListener('gamepaddisconnected',e=>padHaptics.failed.delete(e.gamepad.index));
document.addEventListener('keydown',()=>setInputDevice(false),true);
document.addEventListener('mousedown',()=>setInputDevice(false),true);
document.addEventListener('mousemove',e=>{if(e.movementX||e.movementY)setInputDevice(false)},true);
document.addEventListener('wheel',e=>{if(e.deltaX||e.deltaY)setInputDevice(false)},true);
const padArrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function stick(x,y){
 const m=Math.hypot(x,y);
 if(m<=.18)return [0,0];
 const k=Math.min(1,(m-.18)/.82)/m;
 return [x*k,y*k];
}
// Windows HID fallback for unmapped DualSense / Edge input. A browser that
// already reports standard mapping has already done the conversion.
function standardPad(p){
 if(!p?.connected)return null;
 const {buttons:b,axes:a}=p;
 if(p.mapping==='standard')return b.length>=16?p:null;
 if(sonyGamepad(p)&&b.length>=14&&a.length>=10){
  const trigger=x=>{
   const value=Math.max(0,Math.min(1,(x+1)*.5));
   return {value,pressed:value>.5};
  };
  // The hat reports eight clockwise directions, with zero or >1 at rest.
  const hat=a[9]&&Math.abs(a[9])<=1?Math.round((a[9]+1)*3.5):-1;
  const arrow=n=>({pressed:hat>=0&&Math.min(Math.abs(hat-n),8-Math.abs(hat-n))<=1});
  return {index:p.index,id:p.id,axes:[a[0],a[1],a[2],a[5]],
   buttons:[b[1],b[2],b[0],b[3],b[4],b[5],trigger(a[3]),trigger(a[4]),
    b[8],b[9],b[10],b[11],arrow(0),arrow(4),arrow(6),arrow(2),b[12],b[13]]};
 }
 return b.length>=16?p:null;
}
function pickPad(){
 let pads;
 try{pads=navigator.getGamepads?.()}catch{return null}
 let best=null,priority=-1;
 if(pads)for(const source of pads){
  const p=standardPad(source);
  if(!p)continue;
  // When the same press arrives twice, stay on the virtual device even if
  // its report trails the physical one by a frame. Never merge button edges.
  const virtual=virtualGamepad(p);
  const live=p.buttons.some(b=>b.pressed)||Math.hypot(p.axes[0],p.axes[1])>.18||Math.hypot(p.axes[2],p.axes[3])>.18||
   p.buttons[6].value>.05||p.buttons[7].value>.05;
  const score=(virtual?4:0)+(live?2:0)+(p.index===padIndex?1:0);
  if(score>priority){priority=score;best=p}
 }
 return best;
}
function padFocus(el){
 if(!el)return;
 el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
}
let padEditor=null;
function closePadEditor(commit=true){
 if(!padEditor)return;
 const {input,original,panel}=padEditor;
 if(!commit)input.value=original;
 input.dispatchEvent(new Event('input',{bubbles:true}));
 panel.remove();padEditor=null;padFocus(input);
}
function openPadEditor(input){
 closePadEditor();
 const panel=document.createElement('section');panel.className='padEditor';
 input.closest('dialog').append(panel);
 padEditor={input,panel,original:input.value,color:input.type==='color',alphabet:language==='ru'?'ru':'en',upper:true};
 drawPadEditor();padFocus(panel.querySelector('button'));
}
function drawPadEditor(){
 const {input,panel,color,alphabet}=padEditor;
 panel.replaceChildren();
 const value=document.createElement('strong');value.textContent=input.value||'…';panel.append(value);
 const grid=document.createElement('div');panel.append(grid);
 function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;grid.append(b);return b}
 if(color){
  const rgb=[1,3,5].map(i=>parseInt(input.value.slice(i,i+2),16));
  for(let i=0;i<3;i++)for(const d of [-1,1])button('RGB'[i]+' '+(d<0?'−':'+')+' ('+rgb[i]+')',()=>{
   rgb[i]=Math.max(0,Math.min(255,rgb[i]+d*(padPrev[4]?16:1)));input.value='#'+rgb.map(v=>v.toString(16).padStart(2,'0')).join('');
   const n=[...grid.children].indexOf(document.activeElement);drawPadEditor();padFocus(panel.querySelectorAll('button')[Math.max(0,n)]);
  });
 }else{
  const letters=alphabet==='ru'?'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ':'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for(const char of (padEditor.upper?letters:letters.toLowerCase())+'0123456789-.,!?')button(char,()=>{if(input.value.length<input.maxLength)input.value+=char;value.textContent=input.value||'…'});
  button(bi('Пробел','Space'),()=>{if(input.value.length<input.maxLength)input.value+=' ';value.textContent=input.value||'…'});
  button('⌫',()=>{input.value=input.value.slice(0,-1);value.textContent=input.value||'…'});
  button('ABC / АБВ',()=>{padEditor.alphabet=alphabet==='ru'?'en':'ru';drawPadEditor();padFocus(panel.querySelector('button'))});
  button('Aa',()=>{padEditor.upper=!padEditor.upper;drawPadEditor();padFocus(panel.querySelector('button'))});
 }
 button(bi('Готово','Done'),()=>closePadEditor(true));
}
function padMenu(root,dir,edge){
 if(padEditor){
  if(!padEditor.panel.isConnected){padEditor=null;return}
  if(edge(1)||edge(3)){closePadEditor(edge(3));return}
  if(edge(2)&&!padEditor.color){padEditor.input.value=padEditor.input.value.slice(0,-1);padEditor.panel.firstChild.textContent=padEditor.input.value||'…'}
  const buttons=[...padEditor.panel.querySelectorAll('button')],i=buttons.indexOf(document.activeElement);
  if(edge(0)&&i>=0){buttons[i].click();return}
  if(dir>=0){const step=[-8,8,-1,1][dir];padFocus(buttons[(Math.max(0,i)+step+buttons.length*2)%buttons.length])}
  return;
 }
 if(root===$('cover')&&!atTitle&&(edge(9)||edge(1))){startWalk();return}
 if(edge(1)&&root.tagName==='DIALOG'){
  if(root.dispatchEvent(new Event('cancel',{cancelable:true})))root.close();
  return;
 }
 if(dir<0&&!edge(0))return;
 const buttons=[...root.querySelectorAll('button:enabled,select:enabled,input:enabled,summary')].filter(el=>
  el.getClientRects().length&&(!el.closest('details:not([open])')||el.tagName==='SUMMARY'));
 if(!buttons.length)return;
 const current=document.activeElement,i=buttons.indexOf(current);
 if(i<0){padFocus(buttons.find(el=>el.closest('#choices'))||buttons[0]);return}
 if(current.tagName==='SELECT'&&(dir>=2||edge(0))){
  current.selectedIndex=(current.selectedIndex+(dir===2?-1:1)+current.length)%current.length;
  current.dispatchEvent(new Event('change'));return;
 }
 if(edge(0)){
  if(current.tagName==='INPUT'&&['text','search','color'].includes(current.type)){openPadEditor(current);return}
  current.click();
  return;
 }
 if(dir===3&&current.closest('#bagRows'))return padFocus($('bagActions').querySelector('button:enabled')||$('bagBulk'));
 if(dir===2&&current.closest('#bagActions'))return padFocus($('bagRows').querySelector('.chosen'));
 padFocus(buttons[(i+(dir===0||dir===2?-1:1)+buttons.length)%buttons.length]);
}
function padHold(code,wanted){
 if(wanted&&!keys[code]){keys[code]=true;padOwned[code]=true}
 else if(!wanted&&padOwned[code]){keys[code]=false;delete padOwned[code]}
}
function clearPad(){
 if(padHaptics.actuator)stopPadRumble();
 if(booted)for(const code in padOwned)padHold(code,false);
 padIn.lx=padIn.ly=padIn.rx=padIn.ry=padIn.gas=padIn.reverse=0;
}
function pollPad(){
 const gp=document.hidden?null:pickPad();
 if(!gp){
  if(padIndex!==-1){
   clearPad();padIndex=-1;padPrev.length=0;padDirection=-1;padBackUsed=false;
   padHaptics.failed.clear();
   if(usingPad&&booted&&active&&!tool&&!menuVisible()&&!missionMenu.open)pauseGame();
   setInputDevice(false);
  }
  return;
 }
 if(padIndex!==gp.index){
  clearPad();padDirection=-1;
  padHaptics.failed.clear();
  // A held confirm must not fire again when the virtual pad reconnects.
  if(padIndex===-1)padPrev.length=0;
  padIndex=gp.index;padBackUsed=false;
 }
 padPrev.length=gp.buttons.length;
 const down=i=>!!gp.buttons[i]?.pressed;
 let presses=0,releases=0;
 for(let i=0;i<gp.buttons.length;i++){
  if(down(i)&&!padPrev[i])presses|=1<<i;
  if(!down(i)&&padPrev[i])releases|=1<<i;
  padPrev[i]=down(i);
 }
 const edge=i=>!!(presses&(1<<i));
 const released=i=>!!(releases&(1<<i));
 const backAction=released(8)&&!padBackUsed;
 if(down(8)&&booted&&tool==='map')padBackUsed=true;
 if(released(8))padBackUsed=false;
 const [lx,ly]=stick(gp.axes[0]||0,gp.axes[1]||0),[rx,ry]=stick(gp.axes[2]||0,gp.axes[3]||0);
 if(presses||lx||ly||rx||ry||gp.buttons[6].value>.05||gp.buttons[7].value>.05){
  setInputDevice(true);
 }
 const dialog=document.querySelector('dialog[open]');
 const menu=dialog||((atTitle||menuVisible())?$('cover'):null);
 let dir=padArrows.findIndex((_,i)=>down(12+i));
 if((menu||booted&&(lift||tool&&!travelAllowed()))&&dir<0&&Math.max(Math.abs(lx),Math.abs(ly))>.55)dir=Math.abs(lx)>Math.abs(ly)?(lx<0?2:3):(ly<0?0:1);
 const now=performance.now();
 if(dir!==padDirection){padDirection=dir;padRepeat=now+360}
 else if(now<padRepeat)dir=-1;
 else padRepeat=now+110;
 if(menu){
  clearPad();
  if(booted&&dialog===$('bag'))rotateBagPreview(rx,ry,gp.buttons[7].value-gp.buttons[6].value);
  if(!chosenWorld)padMenu(menu,dir,edge);return;
 }
 if(!booted||!active||missionMenu.open||fading){clearPad();return}
 const press=(code,extra={})=>{
  const held=keys[code];
  onKeyDown({...fakeKey(code),...extra},true);
  if(!held&&keys[code]){
   if(code==='KeyE'||code==='KeyF')padOwned[code]=true;
   else keys[code]=false;
  }
 };
 if(edge(9)&&down(8)||edge(8)&&down(9)){padBackUsed=true;clearPad();press('Backquote');return}
 if(edge(1)&&down(8)){
  padBackUsed=true;clearPad();resetKeys();pauseRequested=false;
  if(document.pointerLockElement)document.exitPointerLock();else syncPointer();return;
 }
 if(edge(9)||edge(1)&&tool){
  clearPad();if(tool)dismissEquipment();else pauseGame();return;
 }
 if(lift||tool&&!travelAllowed()){
  clearPad();
  if(tool==='record'&&Math.abs(ry)>.1)$('record').firstElementChild?.scrollBy(0,ry*9);
  if(edge(1))press('Backspace');
  else if(edge(0))press('KeyE');
  else if(dir>=0)press(padArrows[dir]);
  return;
 }
 Object.assign(padIn,{lx,ly,rx,ry});
 const map=tool==='map';
 if(!down(0))padHold('KeyE',false);
 if(!down(driving?2:12))padHold('KeyF',false);
 padHold('KeyZ',map&&down(8));
 // B remains held for nitro in the car. LB or L3 toggles sprint on foot.
 padHold('ShiftLeft',driving&&!tool&&down(1));
 if(!down(4))padSprintChord=false;
 if(!driving&&(edge(10)||edge(4)&&!down(8))){
  press('ShiftLeft');if(edge(4))padSprintChord=true;
 }
 padHold('Space',driving&&down(4));
 padHold('KeyR',driving&&!tool&&down(5));
 padIn.gas=driving?gp.buttons[7].value||Number(down(7)):0;
 padIn.reverse=driving?gp.buttons[6].value||Number(down(6)):0;
 padHold('KeyW',padIn.gas>.05);
 padHold('KeyS',padIn.reverse>.05);
 if(edge(0))return press('KeyE');
 if(edge(3)||edge(17))return press('KeyM');
 if(edge(11))return press('KeyC');
 if(map){
  if(edge(2))press('Delete');
  if(edge(5))press('KeyB');
  if(edge(12))press('KeyT');
  return;
 }
 if(tool==='watch'&&dir>=0){cycleWeather(dir===0||dir===2?-1:1);return}
 if(driving){
  if(edge(10))press(chase.enabled?'Numpad1':'Numpad2');
  else if(edge(2))press('KeyF');
  else if(edge(15))press('KeyH');
  else if(edge(14))press('KeyJ');
  return;
 }
 if(edge(1))press('Space');
 if(edge(2))press('KeyG');
 if(edge(5))press('KeyP');
 if(backAction){
  if(down(4)&&padSprintChord){toggleSprint();padSprintChord=false}
  press(down(4)?'KeyK':personalDoor(target)?'KeyH':'KeyK',{shiftKey:down(4)});
 }
 if(edge(12))press('KeyF');
 if(edge(13))return press('KeyI');
 if(edge(14))return press('KeyJ');
 if(edge(15))press('KeyV');
 if(edge(7)){if(canLaunch())launch();else startStrike(false)}
 else if(edge(6))startStrike(true);
}
function padLook(dt){
 if(!active||fading||intro||lift||(!padIn.rx&&!padIn.ry))return;
 if(tool==='map'){moveMapCursor(padIn.rx*dt*525,padIn.ry*dt*525);return}
 if(!lookAllowed()||story.step==='custody'||blow)return;
 const k=2.4*dt;
 if(driving)driverLook(padIn.rx*k,padIn.ry*k);
 else{yaw-=padIn.rx*k;pitch=Math.max(-1.48,Math.min(1.48,pitch-padIn.ry*k))}
}
