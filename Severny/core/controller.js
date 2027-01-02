// Standard Gamepad API layout. The title can run before the engine exists.
let usingPad=false,sonyPad=false,padIndex=-1,padRepeat=0,padDirection=-1;
const padIn={lx:0,ly:0,rx:0,ry:0,gas:0,reverse:0},padPrev=[],padOwned=Object.create(null);
const fakeKey=code=>({code,key:code,repeat:false,ctrlKey:false,metaKey:false,altKey:false,preventDefault(){}});
const padLabel=(ps,xbox)=>sonyPad?ps:xbox;
const padArrows=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
function stick(x,y){
 const m=Math.hypot(x,y);
 if(m<=.18)return [0,0];
 const k=Math.min(1,(m-.18)/.82)/m;
 return [x*k,y*k];
}
function pickPad(){
 const pads=navigator.getGamepads?.();
 let idle=null;
 if(pads)for(const p of pads){
  if(!p?.connected||p.buttons.length<16)continue;
  if(p.buttons.some(b=>b.pressed)||p.axes.slice(0,4).some(a=>Math.abs(a)>.2))return p;
  if(!idle||p.index===padIndex)idle=p;
 }
 return idle;
}
function padFocus(el){
 if(!el)return;
 el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});
}
function padMenu(root,dir,edge){
 if(root===$('cover')&&!atTitle&&edge(9)){startWalk();return}
 if(edge(1)&&root.tagName==='DIALOG'){
  if(root.dispatchEvent(new Event('cancel',{cancelable:true})))root.close();
  return;
 }
 if(dir<0&&!edge(0))return;
 const buttons=[...root.querySelectorAll('button:enabled,select:enabled,input:enabled')].filter(el=>el.getClientRects().length);
 if(!buttons.length)return;
 const current=document.activeElement,i=buttons.indexOf(current);
 if(i<0){padFocus(buttons.find(el=>el.closest('#choices'))||buttons[0]);return}
 if(current.tagName==='SELECT'&&(dir>=2||edge(0))){
  current.selectedIndex=(current.selectedIndex+(dir===2?-1:1)+current.length)%current.length;
  current.dispatchEvent(new Event('change'));return;
 }
 if(edge(0)){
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
 if(booted)for(const code in padOwned)padHold(code,false);
 padIn.lx=padIn.ly=padIn.rx=padIn.ry=padIn.gas=padIn.reverse=0;
}
function pollPad(){
 const gp=document.hidden?null:pickPad();
 if(!gp){
  if(padIndex!==-1){
   clearPad();padIndex=-1;padPrev.length=0;padDirection=-1;
   if(usingPad&&booted&&active&&!tool&&!menuVisible()&&!missionMenu.open)pauseGame();
   usingPad=false;document.body.classList.remove('pad');
  }
  return;
 }
 if(padIndex!==gp.index){clearPad();padPrev.length=0;padIndex=gp.index}
 const down=i=>!!gp.buttons[i]?.pressed;
 let presses=0;
 for(let i=0;i<gp.buttons.length;i++){
  if(down(i)&&!padPrev[i])presses|=1<<i;
  padPrev[i]=down(i);
 }
 const edge=i=>!!(presses&(1<<i));
 const [lx,ly]=stick(gp.axes[0]||0,gp.axes[1]||0),[rx,ry]=stick(gp.axes[2]||0,gp.axes[3]||0);
 if(presses||lx||ly||rx||ry||gp.buttons[6].value>.05||gp.buttons[7].value>.05){
  usingPad=true;sonyPad=/054c|dualsense|playstation|wireless controller/i.test(gp.id);
 }
 document.body.classList.toggle('pad',usingPad);
 const dialog=document.querySelector('dialog[open]');
 const menu=dialog||((atTitle||menuVisible())?$('cover'):null);
 let dir=padArrows.findIndex((_,i)=>down(12+i));
 if(menu&&dir<0&&Math.max(Math.abs(lx),Math.abs(ly))>.55)dir=Math.abs(lx)>Math.abs(ly)?(lx<0?2:3):(ly<0?0:1);
 const now=performance.now();
 if(dir!==padDirection){padDirection=dir;padRepeat=now+360}
 else if(now<padRepeat)dir=-1;
 else padRepeat=now+110;
 if(menu){clearPad();if(!chosenWorld)padMenu(menu,dir,edge);return}
 if(!booted||!active||missionMenu.open||fading){clearPad();return}
 const press=code=>{
  const held=keys[code];
  onKeyDown(fakeKey(code),true);
  if(!held&&keys[code]){
   if(code==='KeyE'||code==='KeyF')padOwned[code]=true;
   else keys[code]=false;
  }
 };
 if(edge(9)||edge(1)&&tool){
  clearPad();if(tool)dismissEquipment();else pauseGame();return;
 }
 if(lift||tool&&!travelAllowed()){
  clearPad();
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
 padHold('ShiftLeft',driving?!tool&&down(1):down(4)||down(10));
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
 if(edge(8))press(personalDoor(target)?'KeyH':'KeyK');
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
