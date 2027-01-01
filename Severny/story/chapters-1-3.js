// Chapter II. Preserve evidence across nights and reloads. Sites are in town
// coordinates except for the coat hook, which belongs to apartment 19.
const dutySites={
 northYard:[-87,-186,'Дом 6 · во дворе','Block 6 · courtyard'],
 storefront:[-17,75,'Перед входом в магазин','Outside the grocery store'],
 wreckage:[-351,264,'Дом 37 · у ограждения','Block 37 · by the barricades'],
 coat:[2.06,5.02,'Вешалка у двери','Coat rack by the door'],
 pressure:[-57.1,-265.05,'01 · Давление теплоносителя','01 · Coolant pressure'],
 interior:[-39.7,-262.5,'02 · Датчик в зале','02 · Reactor hall monitor'],
 exterior:[-27.26,-279.07,'03 · Наружный датчик','03 · Outside monitor K-17'],
 fileA:[-61,-270,'Архив щита · наряд 17','Control room · Order 17'],
 fileB:[-78,-262,'Стол в реакторном зале · наряд 82','Reactor hall desk · Order 82'],
 kit:[36.3,-92.63,'Стойка выдачи','Dispensing counter'],
 west:[-95,-244,'Зона A · западный край','Zone A · west end'],
 south:[-73,-241,'Зона B · у проходной','Zone B · main gate'],
 east:[-49,-244,'Зона C · восточный край','Zone C · east end']
};
const readings=['pressure','interior','exterior'],records=['fileA','fileB'],surveys=['west','south','east'];
// "reported" is the end of Chapter II in previous saves.
// Each reading tests the previous one farther from the plant. Roaming never advances the sequence.
const townSurvey=['northYard','storefront','wreckage'];
const formerSites=['groceryCheck','homeCheck','granCheck'];
const siteNames={
 northYard:['Дом 6','Block 6'],storefront:['У магазина','Grocery storefront'],wreckage:['Дом 37 · снос','Block 37 · demolition'],
 groceryCheck:['Магазин «Продукты»','Grocery store'],homeCheck:['Моя квартира','My apartment'],granCheck:['Квартира бабушки','Grandma’s apartment']
};
const surveyActive=()=>story.step==='reported';
const townChapter=()=>surveyActive()||fourth()||returning();
const siteTitle=id=>bi(...siteNames[id]);
const nextSurvey=()=>pendingSites()[0];
function currentSite(){
 if(!surveyActive()||inside||inShop(player.x,player.z)||dutyPlace()!=='outside')return;
 const id=nextSurvey(),d=dutyPoint(id);
 if(Math.hypot(d.x-player.x,d.z-player.z)<45)return id;
}
function surveyGuide(){
 if(flat)return [inside.doors.find(d=>d.type==='back'),tr('Выйти из квартиры')];
 if(inside)return [inside.doors.find(d=>d.type==='exit'),tr(player.y>.85?'Спуститься на первый этаж':'Выйти во двор')];
 if(inShop(player.x,player.z))return [town.doors.find(d=>d.type==='grocer'),tr('Выйти из магазина')];
 if(inStation(player.x,player.z)||inPharmacy(player.x,player.z))return dutyGuide();
 const id=nextSurvey();
 return [dutyPoint(id),dutyName(id)];
}
function inScanRange(id){
 if(!id||driving||currentSite()!==id)return false;
 const d=dutyPoint(id);
 return Math.hypot(d.x-player.x,d.z-player.z)<=3;
}
const isScan=id=>surveys.includes(id)||townSurvey.includes(id);
const dutyGroup=()=>({dress:['coat'],check:readings,files:records,collect:['kit'],survey:surveys,reported:townSurvey})[story.step]||[];
const chapterTwo=()=>!!steps[story.step]?.shift;
const dutyName=id=>dutySites[id][language==='en'?3:2];
const dutyPoint=id=>({id,x:dutySites[id][0],z:dutySites[id][1],type:'duty',y:0});
const pendingSites=()=>dutyGroup().filter(id=>!story.evidence.includes(id));
const dutyPlace=()=>inside?flat?.id===OWN_FLAT?'home':'other':inStation(player.x,player.z)?'plant':inPharmacy(player.x,player.z)?'clinic':'outside';
const localTasks=()=>surveyActive()?!!currentSite():({dress:'home',check:'plant',files:'plant',collect:'clinic',survey:'outside'})[story.step]===dutyPlace();
const workTitles={
 dress:['Надеть пальто и взять пропуск','Get your coat and work pass'],
 check:['Проверить приборы','Check the plant instruments'],
 files:['Сверить наряды','Compare the K-17 work orders'],
 collect:['Получить бесплатный дозиметр','Get a free dosimeter at the pharmacy'],
 survey:['Измерить фон вокруг АЭС','Check radiation around the plant'],
 reported:['Первая смена завершена','First shift complete']
};
function dutyTitle(){if(searching())return bi('Найти пропуск начальника','Find the chief’s pass')+'  ·  '+(3-remainingDrops().length)+' / 3';if(thread())return bi(...thread().title);
 if(listening())return bi('Подслушать разговор начальника','Overhear the chief’s call');if(chapterSix())return bi(...sixthGoals[story.step]);
 if(returning())return bi(...backObjectives[story.step]);
 if(fourth())return bi(...visitActions[story.step]);
 if(surveyActive())return bi('Замеры на улице','Check outdoor radiation')+'   '+(3-pendingSites().length)+' / 3';
 if(story.step==='check'&&dutyPlace()!=='plant'&&pendingSites().length===3)return bi('Прибыть на первую смену','Report for your first shift');
 const list=dutyGroup(),count=list.length>1?'   '+(list.length-pendingSites().length)+' / '+list.length:'';
 return bi(...workTitles[story.step])+count;
}
function dutyGuide(){
 const place=dutyPlace(),next=pendingSites()[0],door=type=>town.doors.find(d=>d.type===type);
 if(place==='plant'){
  const dest=localTasks()&&next?dutyPoint(next):door('station');
  const point=plantRoute(dest);
  return [point,localTasks()?dutyName(next):bi('Выйти с АЭС','Exit the plant')];
 }
 if(place==='clinic'&&!localTasks())return [door('pharmacy'),bi('Выйти из аптеки','Leave the pharmacy')];
 if(localTasks()&&next)return [dutyPoint(next),dutyName(next)];
 if(story.step==='dress')return [destination(),tr('Дом 2 · подъезд 2 · кв. 19')];
 return story.step==='collect'?[door('pharmacy'),bi('Аптека','Pharmacy')]:[door('station'),bi('Северная АЭС · проходная','Severnaya NPP · main entrance')];
}
function dutyPrompt(id){
 if(id==='coat')return bi('Взять пропуск и одеться','Put on your coat and pocket your pass');
 if(id==='kit')return bi('Получить дозиметр · бесплатно','Take the dosimeter · Free');
 if(records.includes(id))return bi('Прочитать наряд','Read work order');
 if(isScan(id))return bi('Измерить фон','Take a reading');
 return bi('Проверить прибор','Read instrument');
}
function dutyFocus(){
 if(surveyActive()){
  const id=currentSite();
  return id&&inScanRange(id)?dutyPoint(id):null;
 }
 if(!localTasks())return null;
 let best=Infinity,hit=null;
 for(const id of pendingSites()){
  const d=dutyPoint(id),x=d.x-player.x,z=d.z-player.z,r=Math.hypot(x,z);
  if(surveys.includes(id)){if(r<4.2)return d;continue}
  if(r>2.65||r>best||(r>.43&&look.x*x+look.z*z<r*.57))continue;
  if(id==='coat'&&player.x<.66&&Math.abs(look.x)<.45)continue;
  best=r;hit=d;
 }
 return hit;
}
let clinicHours,recordPage='',scanTime=0,scanID='',lastTickNo=-1;
function dutyUse(id){
 if(!pendingSites().includes(id)||!localTasks())return;
 if(unavailable(story.step)){say('Аптека',unavailable(story.step));return}
 target=null;$('hint').textContent='';
 if(isScan(id)){if(surveyActive()&&!inScanRange(id))return;heldReading=scanInterrupted=0;click();speechTime=0;scanID=id;scanTime=0;lastTickNo=-1;resetKeys();return}
 storeEvidence(id);
}
function storeEvidence(id){
 if(!pendingSites().includes(id))return;
 story.evidence.push(id);
 if(isScan(id)){heldReading=1.7;fieldSound('max')}else fieldSound(id);
 if(townSurvey.includes(id)){
  story.townReadings??={};
  story.townReadings[id]={time:clockLabel(Math.floor(hour*60)/60),day:civilDay,level:'MAX'};
 }
 if(!pendingSites().length)story.step=steps[story.step].next;
 saveWalk();
 if(readings.includes(id)||records.includes(id)){shiftDiscovery(id);return}
 const [speaker,line]=fieldNotes[id];
 if(surveys.includes(id)&&surveyActive()){
  say(speaker,['Везде зашкаливает. А у ближайшего жилого дома?','MAX all along the fence. What about the first block of flats?'],6);
 }else if(townSurvey.includes(id)){
  const stage=townSurvey.indexOf(id);
  heldReading=3+stage;
  say(speaker,line,4.2);reflectOn(id);
  // A low double beat accelerates beneath the existing meter alarm.
  if(ac)for(let i=0;i<3+stage*3;i++){
   const at=.45+i*(.83-stage*.165),level=.042+stage*.023;
   pulse('sine',91,48,175,level,.16,at);
   pulse('sine',77,41,160,level*.7,.13,at+.18);
  }
 }else say(speaker,line,records.includes(id)?9:6);
}
// Each entry is also available on demand in the shift log.
// The technician's notes are verbatim in the journal. Spoken lines are shorter.
const shiftFiles={
 fileA:[
 ['Жалоба с проходной. Наружный пост К-17 показывает MAX. Давление теплоносителя в норме. В зале — 0,00.','Gatehouse report. The K-17 radiation monitor outside is stuck at MAX. Coolant pressure normal. Reactor hall reads 0.00.'],
 ['Заменили датчик. На новом приборе сразу MAX. Прошу проверить фон у стены переносным дозиметром.','Replaced sensor. The new one went straight to MAX. Request a second reading at the outer wall with a portable meter.'],
 ['Резолюция начальника. «При нуле в зале утечки быть не может. Считать неисправностью прибора». Наряд закрыт.','Chief’s ruling. “With a zero reading in the hall, there can be no leak. Record as instrument failure.” Order closed.']
 ],
 fileB:[
 ['Повторная проверка по наряду № 17. У западной стены переносной дозиметр зашкалило. К-17 исправен.','Follow-up to Order 17. A handheld meter went off the scale beside the west wall. K-17 is working.'],
 ['Внутренний датчик стоит за свинцовой облицовкой. Она защищает его от излучения. Снаружи такой защиты нет.','The lead lining shields the monitor inside the hall. It can read zero while radiation escapes on the other side of the wall.'],
 ['Утечка подтверждена. Прошу предупредить жителей и начать ремонт. Резолюция начальника. «Отложить до следующего квартала».','Leak confirmed. Recommend immediate repairs and a public warning. In the chief’s handwriting, “Defer until next quarter.”']
 ]
};
// Short private observations. Use the same timed captions as the first shift.
// A new interaction can interrupt a thought. Never hold the player in place.
const innerVoice=['Про себя','To myself'];
const thoughts={
 call:[
 ['Чайник она уже поставила. Знаю я её.','She’s already put the kettle on. I know her.'],
 ['Пешком я к чаю не успею. Где я вчера машину оставил?','If I walk, the tea’ll be cold. Where did I park last night?']],
 loaf:[
 ['В детстве я по дороге откусывал горбушку. А она делала вид, что так и было.','I used to eat the heel on the way over. She’d pretend the loaf had come that way.'],
 ['Девятый этаж. Донесу тёплым, если лифт опять не застрял.','Ninth floor. If the elevator’s working, I can get it to her warm.']],
 flowers:[
 ['В девятнадцать я ещё у неё жил. А он уже ушёл на фронт.','At nineteen I was still living with Grandma. He was already off to war.']],
 tribute:[
 ['Сказал ей, что завтра в шесть встаю на первую смену. Она три раза спросила, завёл ли я будильник.','I told her I’m up at six for my first shift. She asked three times if I’d set the alarm.'],
 ['А я ведь забыл. Пора домой.','I haven’t. I’d better get home.']],
 northYard:[
 ['Я всё оглядываюсь на станцию. Отсюда ещё видно трубу.','I keep looking back. I can still see the stack from here.'],
 ['У магазина её уже не видно. Замерю у входа. Там должно быть меньше.','You can’t see it from the store. I’ll try the front steps. Surely it’ll be lower there.']],
 storefront:[
 ['Вчера я стоял здесь с тёплым хлебом под мышкой. Сколько раз мы с ней ходили этой дорогой?','Yesterday I stood here with a warm loaf under my arm. How many times have we walked this way together?'],
 ['Доеду до дома под снос. Дальше только лес. Если и там…','I’ll go all the way out to the demolition site. There’s only forest beyond it. If it’s still high there…']],
 wreckage:[
 ['От проходной до последнего дома. Нигде стрелка даже не дрогнула. Весь Северный.','From the plant gate to the last block. The needle never once came down. All of Северный.'],
 ['Бабушка. Она ведь сейчас на кухне, радио слушает. А по радио молчат.','Grandma. She’ll be in the kitchen with the radio on. Has anyone even warned her?'],
 ['Да что я здесь стою? Надо к ней. Сейчас.','What am I doing standing here? I’ve got to get to her. Now.']],
 proof:[
 ['Если скажу, что видел бумаги, она попросит их показать. Пусть лучше послушает сама.','She wants to know who told me. I can let her hear it for herself.']],
 promise:[
 ['Она меня одного не оставит. Надо договориться, где встретимся.','She won’t get on that bus unless she knows where to find me.']],
 council:[
 ['Два билета. Теперь мне придётся успеть.','Two tickets. I’d better keep that promise.'],
 ['На почте я видел, что стало с письмом. В Доме культуры сегодня весь совет. Скажу при всех.','I saw what happened to that letter. The whole council’s at the House of Culture today. I’ll tell them in front of everyone.']],
 prison:[
 ['Пытаюсь вспомнить, во сколько последний автобус. Только одно в голове: «Я возьму два».','I’m trying to remember when the last bus leaves. All I can hear is her saying, “I’ll buy two.”'],
 ['Засов снаружи. А у окна откуда-то дует.','The door bolts from the outside. There’s a draught coming through that window.']],
 rail:[['Пальцы совсем окоченели. Только бы не выронить.','I can barely feel my fingers. Don’t drop it.']],
 yard:[['На борту номер 412. Смотрел на него всю дорогу, лишь бы не думать, куда меня везут.','Four twelve. I stared at that number the whole way here so I wouldn’t have to think about where we were going.']],
 truck:[['В кузове я считал повороты. А теперь даже не могу вспомнить первый. Держаться главной дороги.','I counted the turns in the back. Now I can’t remember the first one. Stay on the main road.']],
 home:[['Если объявили эвакуацию, по телевизору скажут, куда повезли людей.','If they’ve evacuated anyone, the local news should say where they took them.']],
 regroup:[
 ['Всё в норме? Тогда зачем отменили автобусы?','Everything’s normal? Then why stop the buses?'],
 ['Они забрали дозиметр. Надо записать всё, пока я ещё помню номера нарядов.','They took the meter. I need to write this down while I can still remember the order numbers.']],
 notes:[
 ['Смотрю на эти цифры и вспоминаю, как сам утром обрадовался нулю.','I keep thinking how relieved I was to see that zero this morning.'],
 ['Пока я кому-то что-то доказываю, она сидит на вокзале. Где моя карта?','Every minute I spend trying to prove this, she’s sitting at that station. Where’s my map?']],
 tools:[['У служебной двери я буду совсем рядом с пультом. Лишь бы пропуск подошёл.','The side door opens right into the control wing. I just hope this card works.']],
 service:[['Утром я боялся опоздать сюда на пять минут.','This morning I was terrified I’d be five minutes late for work.']],
 shutdown:[
 ['Я всё ждал, что кто-нибудь со стажем решится остановить станцию. Четыре года ждали.','I kept waiting for somebody who knew this place better than me to shut it down. They’ve had four years.'],
 ['Если я сейчас уйду, завтра сюда опять придёт смена. Через ту же проходную.','If I walk away, another shift comes in tomorrow. Right through that gate.']]
};
function reflectOn(key,after=true){
 const lines=thoughts[key].map(pair=>[innerVoice,pair,Math.min(7.4,Math.max(4.2,pair[1].length*.061))]);
 if(after&&speechTime>0){
  speechTime=Math.min(speechTime,Math.max(4.5,$('line').textContent.length*.063));shiftTalking=true;
 }else{
  shiftQueue=[];shiftTalking=false;
 }
 shiftQueue.push(...lines);
 if(!shiftTalking)nextShiftLine();
}
function endThoughts(){shiftTalking=false;shiftQueue=[];speechTime=0}

let shiftQueue=[],shiftTalking=false;
function shiftDiscovery(id){
 const has=k=>story.evidence.includes(k);
 const lines=[],me=['Вы','You'];
 const add=(ru,en,who=me,seconds=5.1)=>lines.push([who,[ru,en],seconds]);
 const title=fieldNotes[id][0];
 if(id==='pressure')add('Стрелка стоит ровно. Давление в норме. Хоть это я умею.','Steady needle. Coolant pressure normal. Well, I can get that much right.',title);
 if(id==='interior')add('В зале 0,00. Ни щелчка.','Radiation in the hall, 0.00. Not a single click.',title,4);
 if(id==='exterior'){
  add('MAX? Я что, не ту шкалу смотрю? Нет. К-17. Наружный пост.','MAX? Am I reading the wrong dial? No. K-17. Outside the building.',title);
  add('У меня руки задрожали. Я же утром прошёл прямо под этим датчиком.','I walked right under it this morning. If that reading’s real… God, my hands are shaking.');
  add('На корпусе наклейка «Датчик заменён». Значит, его уже проверяли.','There’s a sticker under the dial. “Sensor replaced.” Somebody’s already been out there.');
  if(!has('interior'))add('А что показывает в зале? Надо сравнить.','What’s the monitor in the hall saying? I need to compare them.');
 }
 if(story.step==='files'&&readings.includes(id)){
  add('Внутри ноль, за стеной зашкаливает. Как такое может быть?','Zero in here and off the scale just outside. How can both of those be right?');
  add('На каждую замену заводят наряд. Найду записи по К-17. Что они тогда увидели?','Every repair gets a work order. I’ll look up K-17. What did the maintenance crew find?');
 }
 if(id==='fileA'){
  add('Четыре года назад. Поменяли датчик. Новый тоже сразу показал MAX.','Four years ago. They fitted a new sensor and it went straight to MAX too.',title);
  add('«Считать неисправностью прибора». И всё? Два датчика подряд?','“Instrument failure.” That’s it? Two bad sensors in a row?');
  if(!has('fileB'))add('Просили проверить у стены вручную. В зале у дежурного должен быть второй наряд.','They asked for a handheld check outside. The duty desk in the reactor hall should have the follow-up.');
 }
 if(id==='fileB'){
  add('Проверили ручным дозиметром у западной стены. Тоже MAX. Утечка подтверждена.','They took a handheld meter to the west wall. MAX again. “Leak confirmed.”',title);
  add('Свинец… Внутренний датчик за свинцовой стеной. Вот почему здесь ноль.','The lead lining… Our monitor’s on the sheltered side of it. That’s why we get zero in here.');
  add('А снаружи излучение ничто не задерживает. Они знали и отложили ремонт.','Outside, there’s nothing between the leak and the people walking past. They knew. They put off the repairs.');
  if(!has('fileA'))add('Ссылка на наряд № 17. Поищу в архиве щитовой. Когда это началось?','It refers back to Order 17. How long has this been going on? I’ll check the control room files.');
 }
 if(story.step==='postalKey'){
  add('Четыре года. Мы всё это время жили рядом. А сегодня меня учили ставить в журнале ноль.','Four years. We’ve been living next to it for four years. And this morning they taught me to write down zero.',me,7);
  add('Под обложкой что-то твёрдое. Кто-то заклеил её изнутри.','Wait. There’s something under the cover of the K-17 binder. A key?');
 }
 shiftQueue.push(...lines);if(!shiftTalking)nextShiftLine();
}
function nextShiftLine(){
 const line=shiftQueue.shift();
 if(line){shiftTalking=false;say(...line);shiftTalking=true}else shiftTalking=false;
}


const fieldNotes={
 coat:[['Пропуск № 019','Pass 019'],['Пропуск в кармане. На проходной сказали идти направо, к щиту управления.','Pass in my coat pocket. I hope the first day on the new job will go well.']],
 pressure:[['01 · Давление теплоносителя','01 · Coolant pressure'],['1,00 × нормы. Стрелка стоит ровно.','Pressure normal. The needle holds steady.']],
 interior:[['02 · Реакторный зал','02 · Reactor hall'],['0,00. В зале тихо.','0.00. The radiation monitor hasn’t clicked once.']],
 exterior:[['03 · Наружный пост К-17','03 · Outside monitor K-17'],['MAX. На корпусе наклейка «Датчик заменён».','MAX. A label under the dial reads “Sensor replaced.”']],
 fileA:[['Наряд № 17 · Четыре года назад','Work order 17 · Four years ago'],['«К-17. Новый датчик тоже зашкаливает. В зале ноль. Списать на неисправность прибора».','K-17 still reads MAX outside after sensor replacement. Reactor hall reads zero. Closed as instrument fault.']],
 fileB:[['Наряд № 82 · Два года назад','Work order 82 · Two years ago'],['«К-17. Утечка за свинцовой облицовкой. См. наряд № 17. Ремонт отложен».','Leak confirmed near K-17. Lead lining shields the hall monitor. Radiation escapes outside. See Order 17. Repairs deferred.']],
 kit:[['Фармацевт','Pharmacist'],['«Бесплатно. Батарейку я вчера поменяла. Увидите MAX — дальше шкалы нет».','No charge. I put a fresh battery in yesterday. If it says MAX, you’re off the scale.']],
 west:[['Дозиметр · A','Dosimeter · A'],['MAX. У западной стены.','MAX. The meter hit its limit by the west wall.']],
 south:[['Дозиметр · B','Dosimeter · B'],['MAX. Прямо у проходной.','MAX. Right where everyone walks in for work.']],
 east:[['Дозиметр · C','Dosimeter · C'],['MAX. У восточной стены.','MAX. Off the scale at the east wall.']],
 northYard:[['Дом 6 · MAX','Block 6 · MAX'],['Уже MAX? Я ещё до подъезда не дошёл.','MAX already? I’m barely halfway across the yard.']],
 storefront:[['У магазина · MAX','Grocery store · MAX'],['Ну же. Хоть на одно деление вниз. Пожалуйста.','Come on. Drop just one mark. Please.']],
 wreckage:[['Дом 37 · MAX','Block 37 · MAX'],['Нет. Здесь-то как? Я же на другом конце города!','No. How can it be this high all the way out here?']]
};
function showRecord(page){
 if(driving||lift||fading)return;
 resetKeys();target=null;$('hint').textContent='';
 tool='record';recordPage=page;fieldSound('paper');drawRecord();
}
function recordKey(code){
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD'].includes(code)){
  const pages=journalPages(),index=pages.indexOf(recordPage);
  const delta=['ArrowLeft','ArrowUp','KeyA'].includes(code)?-1:1;
  recordPage=pages[(index+delta+pages.length)%pages.length];drawRecord();fieldSound('paper');return;
 }
 if(['KeyE','Enter','KeyJ','Backspace'].includes(code))dismissEquipment();
}
function journalPages(){
 const pages=['log'];
 for(const k of records.filter(k=>story.evidence.includes(k)))pages.push(k);
 if(story.evidence.includes('kit'))pages.push('report');
 if(townChapter())pages.push('townLog');if(story.evidence.includes('carbon'))pages.push('notice');if(story.heard>=2)pages.push('call');if(chapterSix())pages.push('plan');
 return pages;
}
function drawRecord(){
 if(tool!=='record')return;
 const t=bi,id=recordPage,pages=journalPages(),seen=k=>story.evidence.includes(k);
 const row=(a,b)=>'<div class="entry"><span>'+a+'</span><strong>'+b+'</strong></div>';
 let title,body='';
 if(id==='call'){title=t('Разговор в Доме культуры','The chief’s call');for(const [head,text] of ordersVI)body+='<article><small>'+t(...head)+'</small><p>'+t(...text)+'</p></article>'}
 else if(id==='notice'){title=t(...threads.carbon.who);body='<article><small>'+t('Ячейка 082','Box 082')+'</small><p>'+t(...threads.carbon.line)+'</p></article>'}
 else if(id==='plan'){
 title=t('План действий','The plan');
 for(const p of drops)body+=row(address(p),story.searched?.includes(p.id)?'✓':'—');
 if(searching())body+='<article>'+bi('Запасной пропуск в конверте с красной полосой. Проверить все три адреса дежурных в любом порядке.','The duty officer keeps the spare pass in a red-striped envelope. Check the three addresses in any order.')+'</article>';
 else if(story.evidence.includes('pass01'))body+='<article>'+bi('Пропуск № 01 у меня. Начальник может отменить его по телефону.', 'I have pass 01. The chief can cancel it with one phone call.')+'</article>';
 for(const [head,text] of decisions.slice(1))body+='<article><small>'+t(...head)+'</small><p>'+t(...text)+'</p></article>';
 }else if(id==='townLog'){
  title=t('Замеры в городе','Readings in town');
  body='<div class="fieldReadings">'+((fourth()||returning())&&formerSites.some(seen)?formerSites:townSurvey).map(k=>{
   const reading=story.townReadings?.[k];
   return '<div class="fieldRow '+(reading?'measured':'')+'"><span>'+siteTitle(k)+'</span><time>'+(reading?.time||'—')+'</time><i></i><strong>'+(reading?.level||'—')+'</strong></div>';
  }).join('')+'</div>';
 }else if(records.includes(id)){
  title=t(...fieldNotes[id][0]);
  body='<article><small>'+t('Наружный пост К-17','Outside monitor K-17')+'</small>'+shiftFiles[id].map(v=>'<p>'+t(...v)+'</p>').join('')+'</article>';
 }else if(id==='report'){
  title=t('Замеры у АЭС','Readings at the plant');
  body=row(t('Дозиметр · Аптека','Dosimeter · Pharmacy'),'0 ₽')+surveys.map(k=>row(dutyName(k),seen(k)?'MAX':'—')).join('');
 }else{
  title=t('Журнал смены','Shift log');
  if(seen('coat'))body+='<p>'+t(...fieldNotes.coat[1])+'</p>';
  body+=readings.map((k,i)=>row(dutyName(k),seen(k)?['1.00 ×','0.00','MAX'][i]:'—')).join('');
  if(seen('exterior'))body+='<p>'+t('К-17 зашкаливает даже после замены. Почему? Проверить наряды в архиве щитовой и на столе дежурного.','K-17 reads MAX even after a sensor change. Why? Check the maintenance orders in the control room and at the reactor hall desk.')+'</p>';
  if(!seen('coat'))body+='<p>'+dutyTitle()+'</p>';
 }
 $('record').innerHTML='<section><small>'+t('Северный','Северный')+'　 /　'+(pages.indexOf(id)+1)+' / '+pages.length+'</small><h2>'+title+'</h2>'+body+
 '</section>';
}
function workHUD(dt,visible){
 $('record').hidden=!(active&&tool==='record');
 $('workPin').hidden=$('meter').hidden=true;
 if(!visible||fading)return;
 if(!chapterTwo()||!localTasks()){
  const d=guide()[0];
  if(d&&(!inside||flat||Math.abs(d.y-player.y)<.85)&&Math.hypot(d.x-player.x,d.z-player.z)<(driving?65:32)){
   const h=d.type==='carnations'?1.09:searching()&&flat&&d.name?d.y+.27:d.turn?1.06:d.type==='chief'&&story.step==='card'?.72:d.type==='gran'?1.85:d.type==='bed'?1:d.type==='bread'?1.74:2.12;
   const v=new V(d.x,inside&&!flat?d.y+1.4:h,d.z).project(camera);
   if(Math.abs(v.x)<.94&&Math.abs(v.y)<.9&&v.z>0&&v.z<1){
    const pin=$('workPin');pin.classList.toggle('turn',!!d.turn);pin.hidden=false;
    pin.style.transform='translate3d('+((v.x+1)*innerWidth*.5).toFixed(1)+'px,'+((1-v.y)*innerHeight*.5).toFixed(1)+'px,0) translate(-50%,-50%) rotate(45deg)';
   }
  }
 }
 if(!chapterTwo())return;
 const t=bi;
 if(scanID){
  const pt=dutyPoint(scanID);
  if(!localTasks()||driving||(surveyActive()?!inScanRange(scanID):Math.hypot(pt.x-player.x,pt.z-player.z)>4.4)){scanID='';scanTime=0;scanInterrupted=2.4;fieldSound('stop')}
  else{
   scanTime+=dt;
   const beat=Math.floor(3*scanTime+4*scanTime*scanTime);
   if(beat!==lastTickNo){fieldSound('sample');lastTickNo=beat}
   if(scanTime>=2.4){const id=scanID;scanID='';scanTime=0;storeEvidence(id);renderMeter(dt);return}
  }
 }
 renderMeter(dt);
 if(scanInterrupted>0)scanInterrupted=Math.max(0,scanInterrupted-dt);
 if(driving||!localTasks()||scanID)return;
 const id=pendingSites()[0];if(!id)return;
 const d=surveyActive()?surveyGuide()[0]:dutyGuide()[0],height=d.turn?1.06:surveyActive()?1.45:surveys.includes(id)?1.5:records.includes(id)?1.65:2.22;
 const v=new V(d.x,height,d.z).project(camera);
 if(Math.abs(v.x)>.93||Math.abs(v.y)>.9||v.z>1||v.z<0)return;
 const pin=$('workPin');pin.classList.toggle('turn',!!d.turn);pin.hidden=false;pin.style.transform='translate3d('+((v.x+1)*innerWidth*.5).toFixed(1)+'px,'+((1-v.y)*innerHeight*.5).toFixed(1)+'px,0) translate(-50%,-50%) rotate(45deg)';
}
let lastTaskLabel='',heldReading=0,scanInterrupted=0;
function renderMeter(dt){
 const m=$('meter');
 if(!story.evidence.includes('kit')||driving||(!heldReading&&story.step!=='survey'&&!surveyActive()))return;
 m.hidden=false;
 const near=surveyActive()?inScanRange(currentSite()):localTasks()&&pendingSites().some(id=>Math.hypot(dutyPoint(id).x-player.x,dutyPoint(id).z-player.z)<4.2);
 const pct=heldReading?100:Math.min(100,Math.floor(scanTime/1.82*100));
 const max=pct===100;
 const state=max?'limit':scanID?'scan':near?'ready':'idle';
 if(m.dataset.state!==state){
  m.dataset.state=state;
  if(state==='limit'||state==='ready')cueMotion(m,'read');
 }
 hudText('meterLabel',bi('ДОЗИМЕТР','DOSIMETER'));
 hudText('meterValue',max?'MAX':scanID?pct+'%':near?bi('ГОТОВ','READY'):'— —');
 $('meterBar').style.width=pct+'%';
 hudText('meterNote',max?bi('ПРЕДЕЛ ШКАЛЫ','OVER RANGE'):scanID?bi('ИДЁТ ЗАМЕР','SAMPLING'):near?bi('НАЧАТЬ ЗАМЕР','TAKE READING'):bi('ОЖИДАНИЕ','STANDBY'));
 heldReading=Math.max(0,heldReading-dt);
}
