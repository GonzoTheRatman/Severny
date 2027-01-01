// IV · The last bus. The former end-of-survey checkpoint is the first step.
const atGrandma=()=>['townComplete','proof','promise'].includes(story.step);
const detained=()=>story.step==='custody'||story.step==='prison';
const fourth=()=>atGrandma()||story.step==='council'||detained();
const fourthName=()=>bi('IV　/　Последний автобус','IV　/　The last bus');
const visitActions={
 townComplete:['Предупредить бабушку о радиации','Warn Grandma about the radiation'],
 proof:['Показать дозиметр','Let Grandma hear the dosimeter'],
 promise:['Пообещать встретить её на вокзале','Promise to meet her at the bus station'],
 council:['Предупредить руководство города','Warn the chairman']
};
let farewell=-1,reply=null,talkDelay=0,truckSet=null,cellSet=null,lockNoise=0,cellPrompt='',nextDrip=0;
function persuade(){
 if(talkDelay>0)return;
 const id=story.step;
 const [mine,hers,next]={
  townComplete:[['Бабуль, с АЭС идёт радиация. Здесь оставаться нельзя.','Grandma, there’s a radiation leak at the plant. You have to leave town.'],
   ['Если бы было опасно, по радио бы сказали. Откуда ты знаешь?','But I’ve had the radio on all day. They haven’t said a word. Who told you?'],'proof'],
  proof:[['Слышишь? У тебя на столе он трещит так же, как у реактора.','Listen. That’s what I heard outside the reactor. Here in your kitchen.'],
   ['До сестры я доеду последним автобусом. А ты? Я без тебя не уеду.','I can catch the last bus to my sister’s. But I won’t leave you behind.'],'promise'],
  promise:[['Езжай на вокзал. Я предупрежу начальство в Доме культуры и догоню тебя. Обещаю.','I’ll warn the chairman, then meet you at the bus station. I promise.'],
   ['Ладно, иду. Буду у кассы. Я и тебе билет возьму.','All right, love. Look for me by the ticket window. I’ll buy two.'],'council']
 }[id];
 const delay=id==='promise'?5:4;
 say(['Вы','You'],mine,delay+.2);
 reply={line:hers,in:delay};talkDelay=delay+3;story.reply=reply;
 if(id==='proof'){for(let i=0;i<22;i++)pulse('noise',0,0,4900,.11,.025,i*.07);heldReading=delay+1}
 if(id==='promise')farewell=time+delay;
 story.step=next;target=null;$('hint').textContent='';saveWalk();
}
function updateConversation(dt){
 if(!active||tool||fading)return;
 talkDelay=Math.max(0,talkDelay-dt);
 if(reply&&(reply.in-=dt)<=0){say('Бабушка',reply.line,6);reflectOn(story.step);reply=null;delete story.reply;saveWalk()}
}
function startDetention(){endThoughts();
 story.step='custody';story.transfer=0;flash=false;reply=null;talkDelay=0;
 resetKeys();target=null;heldReading=0;speechTime=0;
 $('hint').textContent='';spawn(28.55,.45,119,-Q);saveWalk();
}
const transferLines=[
 [.25,2.95,['Вы','You'],['Мне нужно к председателю. На станции утечка…','The chairman, please. There’s been a leak—']],
 [3,5.75,['Офицер','Officer'],['Забрать дозиметр. Руки за спину.','Grab the meter. Hands behind your back!']],
 [6.15,8.35,['Конвой','Escort'],['В кузов! Быстро!','In the back of the truck. Move!']],
 [9.05,13.85,innerVoice,['Я ведь даже про дозиметр не сказал. Откуда они знали?','I never mentioned the meter. How did they know I had it?']],
 [14.75,18.6,['Вы','You'],['Она всё ещё ждёт у кассы.','She’ll be standing there with two tickets in her hand.']],
 [19.25,21.2,['Конвой','Escort'],['Тюрьма. Приехали.','Prison gates. Out you get.']]
];
function gateClank(){
 pulse('noise',0,0,1600,.38,.28);pulse('triangle',123,41,390,.26,.44);
 pulse('sine',388,305,1060,.071,.48,.06);pulse('noise',0,0,3300,.16,.13,.36);
}
function enterPrison(){
 if(truckSet){truckSet.dispose();truckSet=null}
 cellSet??=makeCell();
 story.step='prison';story.transfer=21.5;resetKeys();spawn(.28,0,1.26,.14);pitch=-.11;
 lockNoise=1.6;gateClank();saveWalk();
 say(['Тюрьма　/　Камера 12','Prison　/　Cell 12'],['Дыхание видно в темноте.','My breath hangs in the air. It’s freezing in here.'],5);reflectOn('prison');
}
function captiveSound(t,dt){
 if(!ac)return;
 const moving=story.step==='custody'?smooth(8.6,11,t)*(1-smooth(18.9,20.8,t)):0;
 const at=ac.currentTime;
 echo.gain.value=story.step==='prison'?.32:.12;
 windSound.gain.setTargetAtTime(.052+.136*moving,at,.21);
 windSound.filter.setTargetAtTime(405+310*moving,at,.18);
 hum.gain.setTargetAtTime(.017+.24*moving,at,.11);
 hum.n.frequency.setTargetAtTime(52+moving*(19+8*Math.sin(t*2.6)),at,.09);
 hiss.gain.setTargetAtTime(.009+.065*moving,at,.16);
 tvSound.gain.setTargetAtTime(.0001,at,.15);
 if(engine?.gain?.setTargetAtTime)engine.gain.setTargetAtTime(.0001,at,.1);
 if(story.step==='prison'&&(nextDrip-=dt)<=0){
  nextDrip=5.1+soundR()*4;pulse('sine',623,1050,1600,.028,.106);pulse('sine',410,732,1300,.012,.16,.18)
 }
}
function cellMove(dt){
 const dx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+padIn.lx,dz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+padIn.ly;
 const f=dt*1.28/Math.max(1,Math.hypot(dx,dz)),c=Math.cos(yaw),s=Math.sin(yaw);
 const x=player.x,z=player.z;
 const clear=(u,v)=>u> -1.34&&u<1.22&&v> -1.82&&v<1.71&&
 !(u<-.42&&v<.62&&v> -1.99)&&!(u>.82&&v>.44)&&!(u>.19&&v< -1.36);
 if(clear(x+(dx*c+dz*s)*f,z))player.x+=(dx*c+dz*s)*f;
 if(clear(player.x,z+(dz*c-dx*s)*f))player.z+=(dz*c-dx*s)*f;
 const dist=Math.hypot(player.x-x,player.z-z);bob+=dist*4;stride+=dist;
 if(stride>.69){step('concrete');stride=0}
 cellPrompt='';
 for(const [id,X,Z] of [['door',0,2],['window',0,-2.1],['cot',-1.11,-.68],['tap',1.33,1.07]]){
  const u=X-player.x,v=Z-player.z,d=Math.hypot(u,v);
  if(d<1.47&&-s*u-c*v>d*.66){cellPrompt=id;break}
 }
 const labels={door:['Проверить дверь','Try the door'],window:['Посмотреть в окно','Look through the bars'],cot:['Осмотреть койку','Check the bunk'],tap:['Открыть кран','Turn the tap']};
 $('hint').textContent=cellPrompt?bi(...labels[cellPrompt]):'';
}
function cellAction(){
 if(!cellPrompt||getOut())return;
 if(cellPrompt==='door')gateClank();else fieldSound(cellPrompt==='cot'?'paper':'stop');
 const lines={door:['Засов с той стороны.','Bolted from the outside.'],window:['За вышкой лес. Огней Северного не видно.','Only pines beyond the watchtower. No lights from Северный.'],cot:['Под одеялом иней.','The blanket’s frozen to the mattress.'],tap:['В трубе стукнуло. Воды нет.','The pipe knocks once. No water.']};
 say(['Камера 12','Cell 12'],lines[cellPrompt],4);
}
function detentionFrame(dt,elapsed){
 const prev=story.transfer||0;
 if(active&&story.step==='custody'){
  story.transfer=Math.min(21.5,prev+elapsed);
  const t=story.transfer;
  for(const stamp of [1.32,1.71,2.08,2.45,2.82,3.2,3.58,4.01,6.42,6.89,7.32,19.82]){
   if(prev<stamp&&t>=stamp)step('concrete')
  }
  for(const stamp of [4.57,8.65,19.49])if(prev<stamp&&t>=stamp)gateClank();
  if(t>=21.5)enterPrison();
 }
 const t=story.transfer||0,cell=story.step==='prison';
 $('workPin').hidden=$('meter').hidden=$('quest').hidden=$('record').hidden=$('film').hidden=true;
 $('escort').hidden=cell||!active;$('breath').hidden=!cell||!active;
 if(!cell){
  const line=transferLines.find(a=>t>=a[0]&&t<a[1]);
  $('speech').hidden=!active||!line;
  if(line&&utterance?.[1]!==line[3])say(line[2],line[3],3);
  $('black').style.opacity=Number(active)*Math.max(smooth(4.44,4.96,t)*(1-smooth(5.41,5.95,t)),smooth(19.45,20.32,t));
  if(t<5.4){
   const grab=smooth(3.83,4.79,t);
   spawn(28.55+smooth(0,2.9,t)*.84-grab*.4,.45-.42*grab,119+.15*grab,-Q-.3*grab);
   pitch=.015-grab*.51;
   pose();camera.rotateZ(grab*.36);camera.updateMatrixWorld();daylight(0);life();illumination(town);cull(town);renderView(town);
  }else{
   truckSet??=transportSet();truckSet.draw(t-5.4,active?elapsed:0);
  }
 }else{
  cellSet??=makeCell();
  if(active){cellMove(dt);lockNoise=Math.max(0,lockNoise-dt);speechTime=Math.max(0,speechTime-dt);if(shiftTalking&&!speechTime)nextShiftLine()}
  $('black').style.opacity=active?lockNoise/1.6:0;
  $('speech').hidden=!active||speechTime<=0;
  inCellUI();
 cellSet.draw(active?dt:0);
 }
 if(active){
  captiveSound(t,dt);saveAge+=elapsed;if(saveAge>=1)saveWalk();
 }
}


// VI · The last switch
// Listen from the rear rows. Each complete line is a checkpoint.
const listening=()=>story.step==='planned'&&!(story.heard>=2);
const behindSeats={x:33,z:119,type:'listening'};
const ordersVI=[
 [['Начальник','Chief'],['Да, я видел письмо. Четыре года назад. Я же сам велел отправить его обратно.','Yes, I saw the letter. Four years ago. I’m the one who sent it back.']],
 [['Начальник','Chief'],['У касс ещё люди? Пусть ждут. Если хоть один автобус выйдет, к утру об этом узнает вся область.','They’re still at the ticket window? Let them wait. One bus gets out and the whole region knows by morning.']]
];
let overhearing=false,listenAge=0;
function hush(dt,r,dx,noisy){
 const listeningNow=dx>3.1&&r<=7.3&&!noisy;
 if(!listeningNow){
  if(overhearing)speechTime=0;
  overhearing=false;listenAge=0;return
 }
 const i=story.heard||0;
 if(!overhearing){overhearing=true;say(...ordersVI[i],i?7:5)}
 listenAge+=dt;
 if(listenAge>=(i?6.6:4.7)){
  overhearing=false;listenAge=0;story.heard=i+1;saveWalk();
  if(story.heard===2){
   fieldSound('stop');
   say(['Вы','You'],['Она всё ещё у кассы. А он знает.','She’s still standing there. And he knows.'],4);reflectOn('overheard');
  }
 }
}


// The duty roster lists households, not a predetermined winning apartment.
const drops=[
 {id:'8/6',x:.58,z:-3.94,y:1.425,name:['Ноты на пианино','Piano scores'],detail:['В нотах кто-то карандашом подписал каждый аккорд. Между страницами — конверт с печатью АЭС.','Someone’s pencilled in every chord. There’s a plant envelope tucked into the score.']},
 {id:'13/1',x:-1.3,z:-3.48,y:.551,name:['Тумба под левым экраном','Left monitor cabinet'],detail:['Четыре экрана. На каждом можно следить за проходной. В тумбе служебный конверт.','Four screens to watch one gate. There’s a staff envelope in the cabinet.']},
 {id:'17/21',x:1.1,z:-1.93,y:.88,name:['Макет железной дороги','Model railway'],detail:['У крошечного вокзала очередь из спичек. Под платформой зажат конверт.','A row of matchstick people waiting at a tiny station. There’s an envelope under the platform.']}
];
const searching=()=>story.step==='search';
const remainingDrops=()=>drops.filter(p=>!story.searched?.includes(p.id));
function dropDoor(p){const a=registry.get(p.id);return town.doors.find(d=>d.id===a.blockId+':'+a.entrance)}
function address(p){
 const a=registry.get(p.id);
 return bi('Дом '+a.blockId+' · подъезд '+a.entrance+' · этаж '+a.floor+' · кв. '+a.num,
 'Block '+a.blockId+' · Entrance '+a.entrance+' · Floor '+a.floor+' · Apt '+a.num);
}
function closestDrop(){
 const [x,z]=mapPosition(),dist=p=>Math.hypot(dropDoor(p).x-x,dropDoor(p).z-z);
 return remainingDrops().sort((a,b)=>dist(a)-dist(b))[0];
}
function localDrop(){return remainingDrops().find(p=>dropDoor(p).id===exteriorDoor?.id)}
function searchFloor(){const p=localDrop();return p?registry.get(p.id).floor:1}
function searchGuide(){
 if(flat){
  const p=remainingDrops().find(p=>p.id===flat.id);
  return p?[p,bi(...p.name)]:[inside.doors.find(d=>d.type==='back'),tr('Выйти из квартиры')];
 }
 if(inside){
  const p=localDrop(),floor=searchFloor(),level=floorHere();
  if(level!==floor){
   const elevator=liftWorks(currentBlock)&&inside.doors.find(d=>d.type==='lift'&&d.id===level);
   return [elevator||null,(elevator?bi('Лифт','Elevator'):bi('Лестница','Stairs'))+bi(' · Этаж ',' · Floor ')+floor];
  }
  return p?[inside.doors.find(d=>d.id===p.id),address(p)]:[inside.doors.find(d=>d.type==='exit'),tr('Выйти во двор')];
 }
 const p=closestDrop();return [dropDoor(p),address(p)];
}
function searchable(){
 if(!searching()||!flat||fading||tool||lift)return;
 const p=remainingDrops().find(p=>p.id===flat.id);
 if(!p)return;
 const x=p.x-player.x,z=p.z-player.z,d=Math.hypot(x,z);
 if(d<2.6&&x*look.x+z*look.z>d*.35)return p;
}
function searchPacket(){
 const p=searchable();if(!p)return;
 (story.searched??=[]).push(p.id);
 target=null;$('hint').textContent='';fieldSound('paper');
 const count=story.searched.length;
 say(innerVoice,p.detail,6);
 reflectOn(['','firstDrop','secondDrop','lastDrop'][count]);
 if(count===3){story.step='planned';story.evidence.push('pass01');fieldSound('coat')}
 saveWalk();
}
Object.assign(thoughts,{
 route:[
 ['Начальник оставляет запасной пропуск у дежурного. В списке три адреса, а фамилию на сегодня смыло чаем.','The chief leaves his spare pass with the duty officer. Three addresses on the rota. Tea’s soaked right through today’s name.'],
 ['Я обвёл все три дома. Начну с любого. Конверт с красной полосой — такой мне показывали утром.','I’ve circled all three blocks. I’m looking for an envelope with a red stripe, like the one they showed me this morning.']],
 firstDrop:[
 ['Пусто. Только расписка за прошлую смену. Под ней мелким шрифтом…','Empty. Just a receipt from the last shift. Wait, there’s fine print.'],
 ['«По звонку начальника пропуск аннулировать». Даже если найду, он может меня остановить.','“Cancel on the chief’s verbal order.” Even if I find the pass, he can still lock me out.']],
 secondDrop:[
 ['Опять бумага. «Карту передал сменщику». Остался один адрес.','Another slip. “Card handed to relief officer.” That leaves one address.'],
 ['Руки дрожат. Я чуть не порвал конверт. А ведь там, на вокзале, она всё ещё ждёт меня.','My hands are shaking. I nearly tore it in half. How long has she been waiting for me at that station?']],
 lastDrop:[
 ['Вот он. Моя фотография на утреннем пропуске получилась ужасно. А на этом — его лицо. Номер один.','There he is. Same face as the portrait at the gate. Access card 01. I’ve got it.'],
 ['Один звонок — и это кусок пластмассы. Надо в Дом культуры, пока он не хватился пропуска.','One phone call and it’s a scrap of plastic. I need to get to the House of Culture before he misses it.'],
 ['Можно просто выдернуть шнур. Так почему я всю дорогу представляю, как бью его?','I could just pull the phone cord. So why do I keep picturing my fist going through his teeth?']],
 overheard:[['«Пусть ждут». Слышу, как бабушка говорит: «Я возьму два». Сжимаю кулак.','“Let them wait.” I hear her saying, “I’ll buy two.” My hand closes into a fist.']],
 card:[
 ['Дышит. Я говорил себе, что надо помешать ему позвонить. А ударил за неё.','He’s breathing. I told myself I had to stop the call. That punch was for her.'],
 ['Пропуск у меня. На проходной меня узнают. У служебного входа проволока. За магазином я видел кусачки.','The pass is still in my pocket. They’ll know me at the gate. I can cut the wire on the side door with the cutters behind the store.']]
});
const sixSteps=['search','planned','card','tools','seal','service','access','shutdown','meltdown','ashes'];
const chapterSix=()=>sixSteps.includes(story.step);
const sixthName=()=>bi('VI　/　Последний рубильник','VI　/　The last switch');
const hallJob=()=>story.step==='planned';
const finale=()=>['meltdown','ashes'].includes(story.step);
const chief={x:39,z:119,type:'chief'},consoleVI={x:-57.1,z:-265.05,type:'control'};
const atHall=()=>!inside&&inHall(player.x,player.z);
const atWorks=()=>!inside&&inStation(player.x,player.z);
const sixthGoals={
 planned:['Подкрасться к начальнику','Sneak up on the chief'],
 access:['Вернуться на АЭС с пропуском','Take the card to the plant'],shutdown:['Остановить реактор','Shut down the reactor'],
 meltdown:['Авария','Emergency'],ashes:['Северный','Северный']
};
const sixText={
 planned:['Ударить начальника','Throw a punch'],
 access:['Приложить пропуск','Swipe the access card'],shutdown:['Остановить реактор','Shut down the reactor']
};
function removeYard(){
 if(!yard||yard.closed)return;
 yard.closed=true;scene.remove(yard.root);
 for(const box of yard.walls){const i=town.boxes.indexOf(box);if(i>=0)town.boxes.splice(i,1)}
}
function sixGuide(){
 if(flat)return [inside.doors.find(d=>d.type==='back'),tr('Выйти из квартиры')];
 if(inside)return [inside.doors.find(d=>d.type==='exit'),tr(player.y>.85?'Спуститься на первый этаж':'Выйти во двор')];
 if(atHall()&&listening())return [behindSeats,bi('Задние ряды','Rear seats')];if(atHall())return hallJob()?[chief,bi('Центральный проход','Center aisle')]:[town.doors.find(d=>d.type==='culture'),tr('Выйти на улицу')];
 if(atWorks()&&!hallJob())return [plantRoute(consoleVI),bi('Щит управления','Control room console')];
 if(atWorks()||inPharmacy(player.x,player.z))return dutyGuide();
 if(inShop(player.x,player.z))return [town.doors.find(d=>d.type==='grocer'),tr('Выйти из магазина')];
 return [destination(),hallJob()?bi('Дом культуры','House of Culture'):bi(...threads.service.where)];
}
let reachVI=0,blow=0,armVI=null,noticed=0;
function sixFocus(){if(searching()||thread())return false;
 if(!chapterSix()||finale()||driving||inside||blow>0)return false;
 const k=story.step;
 if(hallJob()?!atHall():!atWorks())return false;
 const p=hallJob()?chief:consoleVI,u=p.x-player.x,v=p.z-player.z,d=Math.hypot(u,v);
 if(k==='planned')return !listening()&&u>.3&&d<1.94&&-Math.sin(yaw)*u-Math.cos(yaw)*v>d*.57;
 return d<(k==='card'?2.4:2.55);
}
function sixUse(){
 if(!sixFocus())return;
 target=null;$('hint').textContent='';resetKeys();
 switch(story.step){
 case 'planned':
  yaw=Math.atan2(player.x-chief.x,player.z-chief.z);pitch=-.064;
  reachVI=Math.hypot(player.x-chief.x,player.z-chief.z);blow=.001;endThoughts();
  pulse('noise',0,0,930,.24,.31);
  pulse('noise',0,0,420,.54,.31,.19);pulse('sine',148,39,360,.32,.28,.19);
  pulse('noise',0,0,275,.41,.42,.68);pulse('triangle',1670,660,2300,.04,.16,.79);
  break;
 case 'access':
  story.step='shutdown';pulse('sine',920,1110,1800,.095,.24);
  say(['Доступ разрешён','Access granted'],['На экране одна команда. «Остановить реактор».','One command on the screen. SHUT DOWN REACTOR.'],5);reflectOn('shutdown');break;
 case 'shutdown':
  story.step='meltdown';story.disaster=0;flash=false;endThoughts();
  gateClank();$('quest').hidden=$('workPin').hidden=true;break;
 }
 saveWalk();
}
function sixUpdate(dt){
 if(!chapterSix())return;
 if(active&&!tool&&!fading){
  noticed=Math.max(0,noticed-dt);if(!atHall()){overhearing=false;listenAge=0}
  if(story.step==='planned'&&atHall()&&!blow&&!noticed){
   const dx=chief.x-player.x,r=Math.hypot(dx,chief.z-player.z);
   const noisy=(keys.ShiftLeft||keys.ShiftRight)&&(keys.KeyW||keys.KeyS||keys.KeyD||keys.KeyA||Math.hypot(padIn.lx,padIn.ly)>.3);
   if(listening())hush(dt,r,dx,noisy);
   if((r<7.3&&noisy)||(r<4&&dx<.28)||(listening()&&r<=3.1)){
    resetKeys();target=null;noticed=2.2;spawn(28.7,.45,119,-Q);gateClank();
    say(['Начальник','Chief'],['Кто там? Я же велел закрыть зал!','Who’s there? I told them to lock those doors!'],3);saveWalk();
   }
  }
  if(blow>0){
   blow+=dt;
   if(blow>=1.12){pitch=-.62;story.step='tools';story.chiefDown=true;blow=0;reflectOn('card',false);saveWalk()}
  }
 }
 if(!armVI&&blow){
  armVI=new T.Group();scene.add(armVI);
  const piece=(col,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.SphereGeometry(1,14,9),new T.MeshStandardMaterial({color:col}));o.position.set(x,y,z);o.scale.set(w,h,d);armVI.add(o)};
  piece(0x394135,0,-.045,.39,.118,.123,.45);piece(0x242920,0,0,.117,.112,.105,.115);
  piece(0x55382b,0,0,0,.097,.088,.131);
  for(let i=0;i<4;i++)piece(0x694939,(i-1.5)*.043,.022,-.091,.032,.063,.056);
  piece(0x493024,-.075,-.026,-.036,.046,.054,.084);
 }
 if(armVI){
  armVI.visible=!!blow;
  if(blow){
   const f=smooth(.02,.215,blow)*(1-smooth(.25,.55,blow));
   camera.translateZ(-Math.max(-.25,reachVI-1.11)*f);camera.rotateZ(.047*f);camera.rotateX(.033*f);camera.updateMatrixWorld();
   armVI.position.set(.35-.32*f,-.44+.408*f,-.34-.72*f).applyMatrix4(camera.matrixWorld);
   armVI.quaternion.copy(camera.quaternion);armVI.rotateX(.38);armVI.rotateY(.22);
  }
 }

}


// The last view of Severny. Reuse the surveyed streets and footprints, but
// keep rubble collisions entirely separate from the pre-disaster town.
let debrisScene=null;
// No substitute city mesh. The cameras below render town.scene throughout.
function wreckedTown(){
 const r=rng('fallout'),effects=new T.Group();scene.add(effects);
 for(const child of scene.children)if(child.userData.blastHide)child.visible=false;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const fires=[],blockers=[],fragments=[];
 for(const p of blocks){
  const half=p.width*.5;
  blockers.push([p.x,p.z,p.a%PI?6.7:half,p.a%PI?half:6.7]);
  if(r()>.36||p.id===2)fires.push([p.x+Math.sin(p.a)*6.7,p.z+Math.cos(p.a)*6.7,1.9+r()*2.2]);
 }
 blockers.push([-29,75,7,10.5],[38,119,11,17],[35,-91,12,6],[-73,-266,60,16],[-154,-266,14,14],[121,-263,22,9],[35,294,24,9],[30,273,18,14],[-213,-250,12,7],[-38,151,4,3.8]);
 for(const car of cars)blockers.push([car.x,car.z,(car.bounds.r-car.bounds.l)/2,(car.bounds.f-car.bounds.b)/2]);
 fires.push([-45,152,2.1],[-32,74,2.6],[-67,-253,6],[-102,-248,7],[37,127,3]);
 for(const [x,z,w,d] of blockers){
  const count=Math.floor(13*(w+d));
  for(let i=0;i<count;i++){
   const h=r()<w/(w+d),side=r()<.5?-1:1;
   const X=x+(h?(2*r()-1)*w:(w+r()*4-1)*side),Z=z+(h?(d+r()*4-1)*side:(2*r()-1)*d);
   fragments.push([X,Z,r(),r(),r(),(w+d>12?1:0)*Math.max(0,Math.min(w-Math.abs(X-x)+3,d-Math.abs(Z-z)+3))*.75]);
  }
 }
 for(const a of streets)for(let i=0;i<(a.end-a.start)*.41;i++)fragments.push([a.l+r()*a.w,a.b+r()*a.d,r()*.34,r(),r()]);
 const bits=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({flatShading:true,roughness:.98}),fragments.length);
 const rubbleLight=new T.HemisphereLight(0xffdec6,0x645459,.64);
 bits.frustumCulled=false;effects.add(bits,rubbleLight);fogOutdoorProps(bits);
 const mtx=new T.Object3D();
 fragments.forEach((v,i)=>bits.setColorAt(i,new T.Color([0x52483e,0x262122,0x756961,0x553532,0x383435][i%5])));
 function scatter(age,roam){
  if(roam&&bits.userData.done)return;
  let j=0;
  for(let i=0;i<fragments.length;i++){
   const [x,z,q,k,u,pile=0]=fragments[i],a=x+73,b=z+266,h=Math.hypot(a,b);
   const t=Math.min(1,(age-h/43-k*.32)/1.82);
   if(t<0)continue;
   const f=Math.sin(PI*t),w=.11+q*q*1.35+pile*.34;
   mtx.position.set(x-(1-t)*a*5/(1+h),.095+w*.22+pile*u+f*(1+u*7),z-(1-t)*b*5/(1+h));
   mtx.rotation.set(k+f*7,u*6+f*4,k*.82+f*4);
   mtx.scale.set(w*(1+k),w*.49,w*(.45+u*.44));mtx.updateMatrix();bits.setMatrixAt(j++,mtx.matrix);
  }
  bits.count=j;bits.instanceMatrix.needsUpdate=true;bits.userData.done=roam;
 }
 // Procedural cloudlets with ragged edges, lit cores and translucent rims.
 const cv=document.createElement('canvas');cv.width=cv.height=192;
 const ctx=cv.getContext('2d');
 for(let i=0;i<630;i++){
  const a=r()*TAU,d=Math.sqrt(r())*73,x=96+Math.cos(a)*d,y=96+Math.sin(a)*d;
  const g=ctx.createRadialGradient(x,y,0,x,y,5+23*r());
  g.addColorStop(0,'rgba(255,255,255,'+(.34*(1-d/80))+')');g.addColorStop(1,'#ffffff00');
  ctx.fillStyle=g;ctx.fillRect(x-30,y-30,60,60);
 }
 const tex=new T.CanvasTexture(cv);
 function veil(count,additive=false){
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(count*3),3),colors=new T.BufferAttribute(new Float32Array(count*3),3),size=new T.BufferAttribute(new Float32Array(count),1);
  g.setAttribute('position',pos);g.setAttribute('tint',colors);g.setAttribute('span',size);
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,
   uniforms:{img:{value:tex},alpha:{value:1},px:{value:500}},
   vertexShader:'attribute vec3 tint;attribute float span;varying vec3 C;uniform float px;void main(){C=tint;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(px*span/max(.1,-v.z),1.,1024.);}',
   fragmentShader:'varying vec3 C;uniform sampler2D img;uniform float alpha;void main(){gl_FragColor=vec4(C,texture2D(img,gl_PointCoord).a*alpha);}'});
  const m=new T.Points(g,mat);effects.add(m);m.frustumCulled=false;m.renderOrder=additive?7:5;
  return (amount,write)=>{
   m.visible=amount>.001;if(!m.visible)return;
   mat.uniforms.alpha.value=amount;mat.uniforms.px.value=hdr.height*.81;
   let j=0;
   const put=(x,y,z,w,R,G,B)=>{pos.setXYZ(j,x,y,z);colors.setXYZ(j,R,G,B);size.setX(j++,w)};
   for(let i=0;i<count;i++)write(i,put);
   g.setDrawRange(0,j);pos.needsUpdate=colors.needsUpdate=size.needsUpdate=true;
  };
 }
 const plume=veil(1640),flame=veil(fires.length*32,true),smoke=veil(fires.length*54),front=veil(980),core=veil(146,true),sparks=veil(420,true);
 const frac=x=>x-Math.floor(x);
 const seeds=Array.from({length:2200},()=>[r(),r(),r(),r()]);
 function motion(age,roam){
  const growth=smooth(-.04,5.7,age),hot=1-smooth(.4,9,age),v=age*43;
  const t=roam?time*.045:age*.065;
  plume(smooth(.03,.85,age)*.58,(i,put)=>{
   const [a,b,c,k]=seeds[i],head=i<1110,dist=head?Math.sqrt(a)*97:9+23*a;
   const y=head?132+37*(1-a)+48*(c-.5)+9*Math.sin(k*TAU*5.):b*147;
   const angle=TAU*k+t*.4;
   const burn=(hot+.048)*(head?.53+.47*(1-c):1.6)*(.35+1.23*b);
   const base=.013+.085*c;
   put(-73+growth*(Math.cos(angle)*dist+y*.063),y*growth,-266+growth*dist*Math.sin(angle),(32+39*b)*growth,base+burn*1.64,base*.86+burn*(.26+.2*c),base*.77+burn*.048)
  });
  core(age>0&&!roam?(reduced?.11:.32)*(1-smooth(1.7,5.6,age)):0,(i,put)=>{
   const [a,b,c,k]=seeds[i],radius=7+smooth(0,1.8,age)*54;
   put(-73+radius*Math.cos(k*TAU)*a,14+age*7+radius*(b-.4),-266+radius*Math.sin(k*TAU)*a,radius*(.73+c),3.7,1.04+b,.23+b*.55)
  });
  front(!roam&&age>0?.66:0,(i,put)=>{
   const [a,b,c,k]=seeds[i],rad=v-23*c,angle=i*2.399963;
   put(-73+rad*Math.sin(angle),a*23,-266+rad*Math.cos(angle),18+b*46,.22+c*.52,.126+c*.31,.07+c*.13)
  });
  sparks(age>0&&!roam?.97:0,(i,put)=>{
   const [a,b,c,k]=seeds[i],d=v-8*c;
   put(-73+d*Math.cos(6.28*k),b*b*48,-266+d*Math.sin(6.28*k),.17+a*.95,4,1.12,.15)
  });
  smoke(.23,(i,put)=>{
   const [x,z,w]=fires[Math.floor(i/54)];
   if(Math.hypot(x+73,z+266)>v||Math.hypot(x-camera.position.x,z-camera.position.z)>330)return;
   const [a,b,c]=seeds[i],p=frac(c+time*.069),h=w*(.6+p*14);
   put(x+h*.41+(a-.5)*w*2,h,z+(b-.5)*w*1.85,w*(1.74+p*4.6),.04,.034,.033)
  });
  flame(.69,(i,put)=>{
   const [x,z,w]=fires[Math.floor(i/32)];
   if(Math.hypot(x+73,z+266)>v||Math.hypot(x-camera.position.x,z-camera.position.z)>190)return;
   const [a,b,c]=seeds[i],p=frac(b+time*(.56+.21*a));
   put(x+(a-.5)*w+p*p*w*.3,w*p*1.6,z+(c-.5)*w,w*(1-p)*.98,2.52,.59*(1-p),.046)
  });
 }
 function show(t,dt,roam){
  const age=t-1.7;
  if(roam){
   pose();
  }else{
   const shot=(x,y,z,u,v,w)=>{camera.position.set(x,y,z);camera.lookAt(u,v,w)};
   if(age<2.8)shot(-15-age*6,27+age*4,-143+age*3,-87,23+age*6,-266);
   else if(age<7.45)shot(-104+Math.sin(age*.4)*1.8,3.5+age*.49,-32+age*1.43,-104,20,-229);
   else if(age<11.38)shot(-26-(age-7)*2,3.4,184,-39,14,144);
   else shot(56-(age-11)*14,72+age*1.9,46,-82,53,-235);
   const wave=Math.exp(-Math.abs(age-Math.hypot(camera.position.x+73,camera.position.z+266)/43)*2.1);
   if(!reduced)camera.rotateZ(wave*.047*Math.sin(age*23));
  }
  camera.near=roam?.19:.39;camera.updateProjectionMatrix();camera.updateMatrixWorld();FX.clipNear.value=camera.near;
  const point=camera.position;
  daylight(0);
  U.upheaval.value=age;
  U.density.value=roam?.0089:age>11?.0021:.0038;
  U.night.value*=1-smooth(0,6,age);
  U.ambient.value.lerp(new V(.54,.42,.34),smooth(0,3,age)*.78);
  U.sunTint.value.lerp(new V(1.14,.49,.21),smooth(0,3,age)*.89);
  U.accumulation.value*=1-smooth(0,4,age);
  fg.instanceCount=Math.floor(flakes*(roam?.10:.04));fall.value.y-=dt*1.72;fall.value.x+=dt*1.36;
  scatter(age,roam);motion(age,roam);
  illumination(town,point);cull(town);renderView(town);
 }

 function wander(dt){
  const dx=(keys.KeyD?1:0)-(keys.KeyA?1:0)+padIn.lx,dz=(keys.KeyS?1:0)-(keys.KeyW?1:0)+padIn.ly;
  const rate=dt*(keys.ShiftLeft||keys.ShiftRight?5.8:2.55)/Math.max(1,Math.hypot(dx,dz)),c=Math.cos(yaw),q=Math.sin(yaw);
  const clear=(x,z)=>Math.abs(x)<441&&Math.abs(z)<341&&!blockers.some(([u,v,w,d])=>Math.abs(x-u)<w+.27&&Math.abs(z-v)<d+.27);
  const x=player.x,z=player.z,X=x+(dx*c+dz*q)*rate,Z=z+(dz*c-dx*q)*rate;
  if(clear(X,z))player.x=X;if(clear(player.x,Z))player.z=Z;
  const dist=Math.hypot(x-player.x,z-player.z);stride+=dist;bob+=4*dist;if(stride>.81){step('concrete');stride=0}
 }
 return {show,wander};
}

function disasterFrame(dt){
 const run=active?Math.min(.2,Math.max(dt,(performance.now()-filmLast)/1000)):0;filmLast=performance.now();
 const t0=story.disaster||0;
 if(threadProps){threadProps.shed.visible=threadProps.door.visible=threadProps.roses.visible=false}if(army)army.mesh.visible=false;
 if(story.step==='meltdown'){
  story.disaster=t0+run;
  if(story.disaster>=23.6){
   story.step='ashes';resetKeys();spawn(-104,0,-29,-.055);pitch=-.034;
   saveWalk();
  }
 }
 const roam=story.step==='ashes',t=roam?30:story.disaster;
 $('hint').textContent='';$('workPin').hidden=$('meter').hidden=$('quest').hidden=$('film').hidden=$('record').hidden=true;
 $('speech').hidden=true;
 const lines=[
  [0,2.4,['Щит управления','Control room'],['Команда принята.','Shutdown requested.']],
  [2.4,5.1,['Авария','Emergency'],['ОТКАЗ СИСТЕМЫ · РАСПЛАВЛЕНИЕ АКТИВНОЙ ЗОНЫ','SYSTEM FAILURE · CORE MELTDOWN']],
  [5.1,8.35,['Вы','You'],['Я же нажал «Остановить». Почему всё ещё растёт?!','I pressed shutdown. Why is it still climbing?']]
 ];
 for(const [a,b,head,body] of lines)if(active&&t>=a&&t<b){
  $('speech').hidden=false;$('speaker').textContent=bi(...head);$('line').textContent=bi(...body);
 }
 if(ac&&active){
  const at=ac.currentTime;
  for(const bus of [tvSound,hum,hiss,windSound])bus.gain.setTargetAtTime(bus===windSound&&roam?.135:.0001,at,.21);
  for(const n of [2.4,3.2,4,4.8,5.6,6.4,7.2])if(t0<n&&t>=n&&!roam)pulse('triangle',465,698,1650,.122,.65);
  if(!roam)for(const stamp of [11.4,14.18,18.61,20.23])if(t0<stamp&&t>=stamp){
   pulse('noise',0,0,295,.35,1.81);pulse('sine',91,26,220,.19,1.56);
   for(let j=0;j<7;j++)pulse('noise',0,0,700+422*j,.124,.23,j*.113);
  }
  if(t0<8.5&&t>=8.5&&!roam){
   pulse('noise',0,0,3200,.34,.64);pulse('sine',125,28,400,.28,3.2);
   for(let j=0;j<7;j++)pulse('noise',0,0,185+j*56,.43-j*.048,3.9,.26+j*.65);
   pulse('sine',2600,1750,4100,.022,6,2.3);
  }
  if(roam&&Math.floor(time)!==Math.floor(time-dt)&&Math.random()<.14)pulse('noise',0,0,170,.105,2.4);
 }
 let fade=0;
 if(!roam&&t<6.8){
  pose();camera.rotateZ(t>2.4?.008*Math.sin(t*23):0);camera.updateMatrixWorld();daylight(0);life();illumination(town);cull(town);renderView(town);
  fade=smooth(6.39,6.8,t);
 }else{
  debrisScene??=wreckedTown();
  if(roam&&active){
   padLook(dt);debrisScene.wander(dt);

   $('hint').textContent='';
  }
  debrisScene.show(t-6.8,run,roam);
  fade=roam?0:Math.max(1-smooth(6.8,7.18,t),smooth(22.76,23.6,t));
 }
 const flare=!roam&&t>=8.5&&t<9.73;
 $('black').style.background=flare?'#fff1c6':!roam&&t>2.4&&t<6.25?'#bd1b06':'#000';
 $('black').style.opacity=active?(flare?(1-smooth(8.5,9.73,t))*(matchMedia('(prefers-reduced-motion: reduce)').matches?.12:.78):t>2.4&&t<6.25?.11+.07*Math.sin(t*7):fade):0;
 if(active&&(saveAge+=dt)>1)saveWalk();
}



// V · The way back (returnSteps includes the Chapter VI steps defined above).
let army=null,yard=null,landing=0;
const returnSteps=['release','steal','returnDrive','regroup','notes','route',...sixSteps];
const returning=()=>returnSteps.includes(story.step);
const fifthName=()=>bi('V　/　Обратный путь','V　/　The way back');
const backObjectives={
 release:['Открыть ворота тюрьмы','Open the prison gate'],
 steal:['Угнать военный грузовик','Steal the military truck'],
 returnDrive:['Вернуться в Северный на грузовике','Drive the truck back to Северный'],
 regroup:['Узнать новости у себя дома','Check the news at home'],
 notes:['Записать показания по памяти','Write down the readings'],
 route:['Наметить маршрут на карте','Mark a route on the map'],
 planned:['План готов','Plan ready']
};
const panel={x:376,z:-217.3,type:'switch'};
const labelsV={
 release:['Поднять шлагбаум','Raise the barrier'],steal:['Забраться в кабину № 412','Take truck 412'],
 regroup:['Включить выпуск новостей','Listen to the news'],notes:['Записать показания','Reconstruct the readings'],
 route:['Отметить Дом культуры','Mark the House of Culture']
};
const homeTargets={regroup:'tv',notes:'bed',route:'coat'};
function breakout(){
 const n=story.escape||0;
 return [
 ['window','Осмотреть решётку','Inspect the window bars','Подойти к окну','Walk to the window'],
 ['cot','Взять перекладину','Pull the rail off the bunk','Осмотреть койку','Check the bunk'],
 ['window','Отогнуть решётку','Pry the grille loose','Вернуться к окну','Return to the window'],
 ['window','Выбраться во двор','Climb into the yard','Вылезти через окно','Climb out of the window']
 ][n];
}
function inCellUI(){
 const [id,ru,en,r,e]=breakout();
 $('quest').hidden=!active;hudText('chapter',fifthName());
 hudText('objective',bi('Сбежать из камеры 12','Escape Cell 12'));
 hudText('distance',bi(r,e));$('availability').textContent='';
 $('bearing').style.display='';
 $('bearing').style.transform='rotate('+(Math.atan2((id==='cot'?-1.11:0)-player.x,player.z+(id==='cot'?.68:2.1))+yaw)+'rad)';
 if(active&&cellPrompt===id)$('hint').textContent=bi(ru,en);
}
function getOut(){
 if(cellPrompt!==breakout()[0])return false;
 const n=story.escape||0;
 if(n<3){
  story.escape=n+1;
  if(n)gateClank();else fieldSound('stop');
  say(['Камера 12','Cell 12'],[
   ['Решётка шатается. Нужен рычаг. У койки разболталась перекладина.','The frame moves. I need some leverage. That rail on the bunk felt loose.'],
   ['Есть. Теперь к окну, пока не вернулся конвой.','Got it. Back to the window before the guard comes round.'],
   ['Во дворе тот самый грузовик. Водителя не видно.','That’s the truck they brought me in. No sign of the driver.']
  ][n],6);if(n===1)reflectOn('rail');
  saveWalk();return true;
 }
 landing=.72;story.step='release';resetKeys();cellPrompt='';target=null;
 buildYard();spawn(403,.13,-220,1.98);pitch=-.085;
 $('breath').hidden=true;$('hint').textContent='';$('black').style.opacity=0;
 pulse('noise',0,0,490,.34,.29);
 say(['Тюремный двор','Prison yard'],['У ворот красная кнопка. Сначала открою выезд.','There’s a switch on the guardhouse. I need that barrier up.'],6);reflectOn('yard');
 saveWalk();return true;
}
function buildYard(){
 if(army)return;
 const firstWall=town.boxes.length;
 const root=new T.Group();scene.add(root);
 const {block,surface,glow}=makeWinterSet('east stockade');
 const brick=surface('#79685c','brick',4,2),cement=surface('#83847c'),metal=surface('#434c48'),snow=0xe0e7e8;
 const box=(c,x,y,z,w,h,d,parent=root)=>block(c,x,y,z,w,h,d,parent);
 const wall=(c,x,z,w,h,d)=>{
  box(c,x,h/2,z,w,h,d);box(snow,x,h+.065,z,w+.14,.13,d+.14);
  const o={...rectangle(x-w/2,z-d/2,x+w/2,z+d/2),y:0,top:h};town.boxes.push(o);return o
 };
 // Packed snow on the temporary access lane, ending at the east road.
 for(const side of [-1,1]){
  box(0x706f6b,378,.031,-211+side*1.03,34,.02,.47);
  for(let i=0;i<36;i++)box(0x928e87,361+i*.93,.046,-211+side*1.03,.22,.02,.5).rotation.y=side*.16;
 }
 wall(brick,410,-211,10,8,31);
 for(let i=0;i<8;i++)for(let j=0;j<2;j++){
  const z=-224+i*3.7,y=2.2+3.4*j;
  box(i%3===0?glow(0xffcb82):0x22303a,404.95,y,z,.11,1.35,1.8);
  box(snow,404.79,y-.7,z,.38,.12,2);
  for(let k=-2;k<=2;k++)box(0x171818,404.83,y,z+k*.32,.06,1.49,.045);
 }
 for(const side of [-1,1]){
  const z=-211+side*15;
  wall(cement,389,z,32,4,.43);wall(cement,373,-211+side*10, .45,4,10.4);
  for(let i=0;i<=8;i++){
   box(metal,373+i*4,2.4,z,.21,4.8,.57);
   if(i%3===1)box(glow(0xffd092),373+i*4,4.65,z,.6,.22,.69);
  }
  for(const y of [4.34,4.64])box(0x272728,389,y,z,32,.035,.035);
  wall(metal,373,-211+side*4.85,.64,5,.64);
 }
 wall(brick,376,-220,5,3.2,4.8);
 box(0x26373e,376,2,-217.55,3.7,1.18,.13);
 for(let i=-1;i<=1;i++)box(metal,376+i,2,-217.43,.08,1.19,.1);
 box(metal,376,1.22,-217.34,.59,.78,.28);
 const button=box(glow(0xff391e),376,1.3,-217.15,.28,.29,.12);
 const boom=new T.Group();root.add(boom);boom.position.set(373,1.06,-215.75);
 for(let i=0;i<16;i++)box(i%2?0xf0eee0:0xb4231b,0,0,(i+.5)*.59,.18,.23,.59,boom);
 const gate=wall(metal,373,-215.79,.52,1.3,.52);
 gate.f=-206.3;
 const lamp=new T.HemisphereLight(0xe4efff,0xaaa19b,1.5);scene.add(lamp);
 const light=new T.PointLight(0xffb875,34,11);light.position.set(376,3.47,-216.7);root.add(light);
 wall(metal,400,-223,.46,7,.46);
 box(metal,400,7,-223,3.4,1.15,3.4);box(glow(0xf8c791),400,8,-223,3.1,1.02,3.1);
 box(metal,400,8.65,-223,4,.33,4);box(snow,400,8.88,-223,4,.16,4);
 for(const x of [398.6,401.4])for(const z of [-224.4,-221.6])box(metal,x,3.5,z,.18,7,.18);
 const model=transportSet(true);scene.add(model);
 fogOutdoorProps(root,model);
 army={id:cars.length,x:392,z:-211,a:Q,w:2.5,l:8.2,col:0x50583a,model:3,bounds:{},door:{id:cars.length,type:'car'},mesh:model};
 cars.push(army);town.boxes.push(army.bounds);town.doors.push(army.door);if(!inside)interactables.push(army.door);
 positionTruck(392,-211,Q);
 yard={root,boom,button,gate,lamp,walls:town.boxes.slice(firstWall,-1),progress:story.step==='release'?0:1};
 yardFrame(0);
}
function positionTruck(x,z,a){
 const h=groundLevel(x,z),c=Math.cos(a),s=Math.sin(a);
 Object.assign(army,{x,z,a,y:h,moved:true});
 army.mesh.position.set(x,h,z);army.mesh.rotation.y=a;
 Object.assign(army.door,{x:x-2.2*s,z:z-2.2*c,y:h});
 const w=1.27*Math.abs(c)+4.1*Math.abs(s),d=4.1*Math.abs(c)+1.27*Math.abs(s);
 Object.assign(army.bounds,{l:x-w,r:x+w,b:z-d,f:z+d,y:h-.02,top:h+3.36});
}
function yardFrame(dt){
 if(!army)return;
 if(landing>0&&active){
  const was=landing;landing=Math.max(0,landing-dt);
  if(was>.16&&landing<=.16)step('snow');
  $('black').style.opacity=Math.max(0,(landing-.32)*2.5);
 }
 if(!['release','steal','returnDrive'].includes(story.step))removeYard();
 yard.root.visible=!inside&&Math.hypot(player.x-390,player.z+211)<140;
 army.mesh.visible=!inside&&driving!==army&&Math.hypot(player.x-army.x,player.z-army.z)<155;
 yard.lamp.intensity=.36+U.day.value*1.36;
 if(story.step!=='release')yard.progress=Math.min(1,yard.progress+dt*.71);
 yard.boom.rotation.x=-1.52*smooth(0,1,yard.progress);
 yard.gate.f=yard.progress>.85?-215.53:-206.3;
 yard.button.material.color.setHex(yard.progress?0x67ffaa:0xff391e);
 if(active&&driving===army&&story.step==='returnDrive'&&player.x<=120){
  story.step='regroup';removeYard();saveWalk();
  say(['Северный','Северный'],['Вон наш дом. Скорее наверх, включить телевизор.','There’s our block. I need to get upstairs and put the TV on.'],4);reflectOn('home');
 }
}
function fifthTarget(){
 const k=story.step;
 if(k==='release')return panel;
 if(k==='steal'||k==='returnDrive'&&driving!==army)return army.door;
 if(k==='returnDrive')return {x:116,z:-211};
 if(k!=='planned')return town.doors.find(d=>d.id===OWN_DOOR);
}
function homePoint(){
 const t=homeTargets[story.step];
 return t==='coat'?dutyPoint('coat'):inside.doors.find(d=>d.type===t);
}
function fifthGuide(){
  
 const k=story.step;
 if(k==='planned')return [null,bi('План действий','The plan')];
 if(flat?.id===OWN_FLAT&&homeTargets[k])return [homePoint(),bi(...({regroup:['Телевизор','Television'],notes:['Записная книжка у кровати','Notebook by the bed'],route:['Карта в кармане пальто','Map in your coat pocket']})[k])];
 if(flat)return [inside.doors.find(d=>d.type==='back'),tr('Выйти из квартиры')];
 if(inside){
  if(homeTargets[k]&&exteriorDoor.id===OWN_DOOR&&player.y<.85)return [inside.doors.find(d=>d.id===OWN_FLAT),tr('Квартира № ')+19];
  return [inside.doors.find(d=>d.type==='exit'),tr(player.y>.85?'Спуститься на первый этаж':'Выйти во двор')];
 }
 if(inShop(player.x,player.z))return [town.doors.find(d=>d.type==='grocer'),tr('Выйти из магазина')];
 if(inStation(player.x,player.z)||inPharmacy(player.x,player.z))return dutyGuide();
 const text=k==='release'?bi('Пульт у ворот','Gate switch'):k==='steal'||k==='returnDrive'&&driving!==army?bi('Военный грузовик № 412','Military truck 412'):k==='returnDrive'?bi('На запад по шоссе','West along the main road'):tr('Дом 2 · подъезд 2 · кв. 19');
 return [fifthTarget(),text];
}
function fifthFocus(){
 if(!returning()||driving)return;
 const k=story.step;
 const p=flat?.id===OWN_FLAT&&homeTargets[k]?homePoint():!inside&&k==='release'?panel:null;
 if(p&&Math.hypot(p.x-player.x,p.z-player.z)<(p===panel?2.45:2.14))return {type:'fifth',id:k};
}
const decisions=[
 [['Местные новости','Local news'],['«На АЭС всё в норме. Автобусное сообщение с Северным временно прекращено».','“Operations at the plant are normal. All bus services out of Северный have been suspended.”']],
 [['Записная книжка','Notebook'],['Дозиметр отобрали. Но цифры я помню. Три замера, везде MAX. Наряды 17 и 82. Четыре года.','They took the meter. I still have the numbers. Three readings at MAX. Orders 17 and 82. Four years.']],
 [['Карта Северного','Map of Северный'],['Автобусы не выпустят. Может, если я остановлю реактор, утечка прекратится. Нужен пропуск начальника.','They won’t let the buses out. Maybe I can stop the leak if I shut down the reactor. I need the chief’s pass.']]
];
function fifthUse(){
 const k=story.step;
 if(!fifthFocus())return;
 target=null;$('hint').textContent='';
 if(k==='release'){
  story.step='steal';gateClank();
  say(['Караульная','Guardhouse'],['Ворота открыты. Скорее в кабину!','The barrier’s up. Get in the cab!'],4);
 }else{
  const i=['regroup','notes','route'].indexOf(k);
  if(i===2){for(let j=0;j<4;j++)pulse('noise',0,0,3550,.044,.14,.29+j*.135)}
  if(i===0)pulse('noise',0,0,2350,.14,.51);else fieldSound('paper');
  story.step=['notes','route','search'][i];say(...decisions[i],9);reflectOn(k);
 }
 saveWalk();
}
