// A null step means no campaign has been selected. Only Story Mode starts one.
function startStory(){
 story.step='car';
 resumed=!autoFilm&&resumeWalk();
 intro=!resumed;
 if(resumed&&story.reply&&fourth()&&!detained()){
  reply=story.reply;reply.in=.5;talkDelay=3.5;
  if(story.step==='council')farewell=time+.5;
 }
}

// Chapter one. Keep saved data JSON-only. Each step consumes one event,
// updates inventory and names the next step. Navigation resolves local doors.
const story={started:false,step:null,rubles:30,bread:0,evidence:[]};
let intro=true,filmTime=0,filmLast=performance.now(),speechTime=0;
// Recurring conditions never expire a step. Re-evaluate both on display and on use.
const grandmaAwake=()=>atGrandma()||hour>=7&&hour<22;
let breadShift;
function clockLabel(h){
 const mins=Math.ceil(h*60-1e-7)%1440;
 return String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
}
function unavailable(step){
 const s=steps[step];
 return s.available&&!s.available()?s.wait():'';
}
const steps={
 car:{title:'Сесть в свою машину',action:'drive',next:'buy',valid:()=>!!ownCar&&driving===ownCar,
  apply(){say('Ключи в зажигании','Надеюсь, ржаной ещё не раскупили.',5)}},
 buy:{title:'Купить ржаной хлеб',door:'products',action:'bread',next:'deliver',
  available:()=>breadShift().open,wait:()=>tr('Прилавок откроется в ')+clockLabel(breadShift().next),
  valid:()=>!inside&&inShop(player.x,player.z)&&story.rubles>=30,
  apply(){story.rubles-=30;story.bread++;say('Продавщица','Держи. Ещё тёплый, только из пекарни.');reflectOn('loaf');}},
 deliver:{title:'Отнести хлеб бабушке',door:'1:1',flat:GRAN,action:'gran',next:'flowers',
  available:grandmaAwake,wait:()=>tr('Бабушка спит до 07:00'),
  valid:()=>flat?.id===GRAN&&story.bread>0,
  apply(){story.bread--;say('Бабушка','Спасибо, солнышко. Садись, я как раз чай заварила.',5);
   fading=true;
   setTimeout(()=>{$('black').style.opacity=1},3400);
   setTimeout(()=>{
    if(hour>=6&&hour<19)hour=19.25;
    saveWalk();$('black').style.opacity=0;fading=false;
    fieldSound('tea');say('Бабушка',['Гвоздики на столе. Отнесёшь их к памятнику? У меня нынче ноги совсем не держат.','Those carnations on the table… Would you take them to the memorial for me? My knees won’t manage the steps.'],9);
   },4700);
  }},
 sleep:{title:'Вернуться домой',door:OWN_DOOR,flat:OWN_FLAT,action:'rest',next:'dress',
  valid:()=>flat?.id===OWN_FLAT,
  apply(){say('06:00 · Первая смена','Первый день на АЭС. Пальто и пропуск у двери.',9)}},
 dress:{shift:true,door:OWN_DOOR,flat:OWN_FLAT,next:'check'},
 check:{shift:true,door:'plant',next:'files'},
 files:{shift:true,door:'plant',next:'postalKey'},
 flowers:{door:'1:1',flat:GRAN},tribute:{},postalKey:{shift:true},mailbox:{shift:true},carbon:{shift:true},
 tools:{shift:true},seal:{shift:true},service:{shift:true},
 collect:{shift:true,door:'apteka',next:'survey',available:()=>clinicHours().open,
  wait:()=>bi('Выдача с ','Pickup from ')+clockLabel(clinicHours().next)},
 survey:{shift:true,next:'reported'},reported:{shift:true,next:'townComplete'},townComplete:{shift:true,door:'1:1',flat:GRAN},
 proof:{shift:true,door:'1:1',flat:GRAN},promise:{shift:true,door:'1:1',flat:GRAN},
 council:{shift:true,door:'auditorium'},custody:{shift:true},prison:{shift:true},...Object.fromEntries(['release','steal','returnDrive','regroup','notes','route','planned','card','access','shutdown','meltdown','ashes'].map(k=>[k,{shift:true}])),
 search:{shift:true},done:{}
};
function advance(event){
 if(selectedMode!=='story')return false;
 const s=steps[story.step];
 if(!s?.action||s.action!==event||!s.valid()||unavailable(story.step))return false;
 s.apply();story.step=s.next;saveWalk();fieldSound(event);return true;
}
function say(who,line,duration=7){
 if(shiftTalking){shiftTalking=false;shiftQueue=[]}utterance=[who,line];renderSpeech();speechTime=duration;cueMotion($('speech'),'line');
}
function granSeat(){
 const {x,z}=diningSpot();
 return {x:x-1.024,y:0,z:z+.01};
}
function destination(){
 if(selectedMode!=='story')return null;
 if(searching())return dropDoor(closestDrop());
 if(thread())return threadGoal();
 if(['access','shutdown'].includes(story.step))return {x:-56,z:-249.1};
 if(chapterSix())return town.doors.find(d=>d.type===(hallJob()?'culture':'station'));
 if(returning())return fifthTarget();
 if(surveyActive())return dutyPoint(nextSurvey());
 if(story.step==='car')return ownCar;
 if(story.step==='survey')return dutyPoint(pendingSites()[0]);
 const id=steps[story.step].door;
 return id&&town.doors.find(d=>d.id===id);
}
// Use the landing at the player's current elevation, including after a detour.
function granRouteFloor(){if(story.step==='planned'&&inside&&!flat&&liftWorks(currentBlock))return 1;if(searching())return inside&&!flat&&liftWorks(currentBlock)?searchFloor():0;
 if(!inside||flat||exteriorDoor?.id!=='1:1')return 0;
 return steps[story.step]?.flat===GRAN?registry.get(GRAN).floor:1;
}
function granLiftFloor(){
 if(inside?.cellarH&&player.y<-.5||currentBlock&&!liftWorks(currentBlock))return 0;
 const goal=granRouteFloor();
 return goal&&goal!==floorHere()?goal:0;
}
function granLiftText(floor){if(searching())return bi('На лифте на этаж ','Elevator to Floor ')+floor;
 return floor===1?bi('На лифте на 1-й этаж','Take the elevator to Floor 1'):bi('На лифте на 9-й этаж','Take the elevator to Floor 9');
}
function guide(){
 if(inside?.cellarH&&player.y<-.5)return [{x:-1,y:Math.round(player.y/currentBlock.level)*currentBlock.level,z:1.55},bi('Наверх','Upstairs')];
 if(searching())return searchGuide();
 const goal=granRouteFloor();
 if(goal){
  const level=floorHere();
  if(level!==goal&&!liftWorks(currentBlock))return [null,bi('Лестница · Этаж ','Stairs · Floor ')+goal];
  if(level!==goal)return [inside.doors.find(d=>d.type==='lift'&&d.id===level),bi('Лифт','Elevator')];
  if(goal===1)return [inside.doors.find(d=>d.type==='exit'),tr('Выйти во двор')];
  return [inside.doors.find(d=>d.id===GRAN),bi('Квартира № 17 · Бабушка','Apartment 17 · Grandma')];
 }
 if(thread())return threadGuide();if(chapterSix())return sixGuide();if(returning())return fifthGuide();
 if(surveyActive())return surveyGuide();
 const s=steps[story.step],to=type=>inside.doors.find(d=>d.type===type);
 if(flat){
  if(flat.id!==s.flat)return [to('back'),'Выйти из квартиры'];
  if(story.step==='dress')return dutyGuide();
  if(flat.id===GRAN)return grandmaAwake()?[to('gran'),'Бабушка на кухне']:[to('back'),'Выйти из квартиры'];
  return [to('bed'),'Кровать у дальней стены слева'];
 }
 if(inside){
  if(exteriorDoor.id!==s.door||player.y>.85)return [to('exit'),player.y>.85?'Спуститься на первый этаж':'Выйти во двор'];
  return [inside.doors.find(d=>d.id===s.flat),tr('Квартира № ')+registry.get(s.flat).num];
 }
 if(inShop(player.x,player.z)){
  if(story.step==='buy')return [town.doors.find(d=>d.type==='bread'),'Прилавок «Хлеб»'];
  return [town.doors.find(d=>d.type==='grocer'),'Выйти из магазина'];
 }
 if(fourth()){
  if(inStation(player.x,player.z)||inPharmacy(player.x,player.z))return dutyGuide();
  if(inHall(player.x,player.z))return [town.doors.find(d=>d.type==='culture'),tr('Выйти на улицу')];
  return [destination(),atGrandma()?tr('Дом 1 · подъезд 1 · этаж 9 · кв. 17'):bi('Дом культуры · главный вход','House of Culture · main entrance')];
 }
 if(chapterTwo())return dutyGuide();
 if(story.step==='car')return [ownCar,'Ваша машина'];
 return [destination(),story.step==='buy'?'Магазин «Продукты»':story.step==='deliver'?'Дом 1 · подъезд 1 · этаж 9 · кв. 17':'Дом 2 · подъезд 2 · кв. 19'];
}
function hudText(id,text){const el=$(id);if(el.textContent!==text)el.textContent=text}
function storyUI(dt){
 if(active&&!intro&&story.adminCall){delete story.adminCall;fieldSound('phone');say('14:30　·　Бабушка по телефону','«Забежишь за хлебом? Мне бы буханку ржаного. А я поставлю чайник».',10);reflectOn('call')}
 $('film').hidden=!active||!intro;
 if(active&&intro){
  $('caption').style.opacity=filmTime>13&&filmTime<17.5?1:0;
 }
 const visible=active&&!intro&&lookAllowed()&&!lift;
 // Keep scan timers and range checks live behind the map.
 workHUD(dt,active&&!intro&&!lift&&travelAllowed());
 $('speech').hidden=!visible||speechTime<=0;
 if(visible)speechTime=Math.max(0,speechTime-dt);if(visible&&shiftTalking&&!speechTime)nextShiftLine();
 $('quest').hidden=!visible||fading;
 if($('quest').hidden)return;
 $('bearing').style.display='';
 const [d,rawName]=guide(),name=tr(rawName);
  
 const taskKey=story.step+'_'+story.evidence.length+'_'+granLiftFloor();
 if(lastTaskLabel!==taskKey){lastTaskLabel=taskKey;cueMotion($('quest'),'task')}
 $('availability').textContent=scanInterrupted>0?bi('Замер прерван · вернитесь к метке','Reading interrupted · Return to the marker'):
  scanID?bi('Идёт замер','Taking a reading'):unavailable(story.step);
 if(searching()&&!driving)$('availability').textContent=bi('В любом порядке','Any order');
 if(story.step==='mailbox'&&atMail())$('availability').textContent=bi('Слева от входа · ряд 081–096','Left of the entrance · row 081–096');
 if(listening()&&atHall())$('availability').textContent=overhearing?bi('Тихо · Слушайте','Stay quiet · Listen')+'  '+((story.heard||0)+1)+' / 2':bi('Не бегите · Остановитесь у метки','Walk to the marker and stop');
 else if(story.step==='planned'&&atHall())$('availability').textContent=bi('Идите сзади · Не бегите','Stay behind him · Walk, don’t run');
 hudText('chapter',chapterTwo()?(chapterSix()?sixthName():returning()?fifthName():fourth()?fourthName():surveyActive()?bi('III　/　За проходной','III　/　Beyond the gate'):bi('II　/　Первая смена','II　/　First shift'))+'  ·  '+clockLabel(Math.floor(hour*60)/60):tr('I　/　Хлеб　 ·　')+tr(story.bread?'Хлеб × 1':['car','buy'].includes(story.step)?story.rubles+' ₽':clockLabel(Math.floor(hour*60)/60)));
 hudText('objective',granLiftFloor()?granLiftText(granLiftFloor()):thread()?bi(...thread().title):chapterTwo()?dutyTitle():tr(story.step==='sleep'&&flat?.id===OWN_FLAT?'Лечь спать':steps[story.step].title));
 if(!d){$('bearing').style.display='none';hudText('distance',name);return}
 const dx=d.x-player.x,dz=d.z-player.z,r=Math.hypot(dx,dz);
 $('bearing').style.transform='rotate('+(Math.atan2(dx,-dz)+camera.rotation.y)+'rad)';
 hudText('distance',name+(d.turn?bi('  ·  через проход','  ·  via aisle'):r>=2?'  ·  '+Math.round(r)+tr(' м'):''));
}
