 // Chapter jumps use a separate tab-local save. The campaign can be resumed at any time.
const jumps=[
 ['I','car','За хлебом','Grandma’s call'],
 ['I','deliver','Отнести хлеб','Deliver the bread'],
 ['I','flowers','Две гвоздики','Two carnations'],
 ['II','dress','Первая смена','First shift'],
 ['II','check','Приборы на АЭС','Plant instruments'],
 ['II','files','Архив К-17','K-17 work orders'],
 ['II','postalKey','Второй экземпляр','The missing letter'],
 ['II','collect','Дозиметр','The pharmacy'],
 ['II','survey','У стен АЭС','Plant perimeter'],
 ['III','reported','Замеры в городе','Town survey'],
 ['IV','townComplete','Предупредить бабушку','Warn Grandma'],
 ['IV','council','Дом культуры','Warn the chairman'],
 ['IV','custody','Под конвоем','Under arrest'],
 ['V','prison','Камера 12','Escape Cell 12'],
 ['V','release','Тюремный двор','Prison yard'],
 ['V','regroup','Снова дома','Regroup at home'],
 ['VI','search','Три квартиры','Three apartments'],
 ['VI','planned','Разговор начальника','The chief’s call'],
 ['VI','tools','Кусачки','Wire cutters'],
 ['VI','seal','Служебный вход','Side entrance'],
 ['VI','access','Щит управления','Control wing'],
 ['VI','meltdown','Авария','Meltdown'],
 ['VI','ashes','После взрыва','Aftermath']
];
function jumpMission(k){
 const i=jumps.findIndex(j=>j[1]===k);
 if(i<0)return;
 if(!practice)saveWalk();
 const data=walkSnapshot();
 if(selectedMode==='free'){delete data.inventory;delete data.decor;delete data.gloves}
 const st={started:true,adminCall:k==='car',step:k,rubles:i?0:30,bread:k==='deliver'?1:0,evidence:[]};
 const past=key=>i>jumps.findIndex(j=>j[1]===key);
 for(const [key,items] of [['flowers',['flowers','tribute']],['dress',['coat']],['check',readings],['files',records],['postalKey',['postalKey','mailbox','carbon']],['collect',['kit']],['survey',surveys],['reported',townSurvey],['tools',['tools']],['seal',['seal','service']]])if(past(key))st.evidence.push(...items);
 if(past('reported'))st.townReadings=Object.fromEntries(townSurvey.map((id,j)=>[id,{day:1,time:['11:05','11:25','11:47'][j],level:'MAX'}]));
 if(past('planned'))st.heard=2;if(past('search')){st.searched=drops.map(p=>p.id);st.evidence.push('pass01')}if(past('planned'))st.chiefDown=true;
 if(k==='prison')st.transfer=21.5;
 if(k==='custody')st.transfer=0;
 Object.assign(data,{story:st,balconyVisit:null,windowFall:null,door:null,flat:null,visited:[],parked:[],dents:[],driving:null,tool:'',lift:null,flash:false,headlights:false,time:40,civilDay:i<3?0:1,hour:[14.5,16,19.25,6,6.6,7,7.5,10,10.5,11,12,13,13.2,15,15,16,16,16,16,16,16,16,16][i],position:[0,0,3.8],yaw:0,pitch:-.09});
 const places={check:[-73,.25,-248],files:[-61,.253,-267.9],postalKey:[-61,.253,-267.9],collect:[35,.18,-83],survey:[-95,.1,-242],reported:[-87,.13,-182],council:[24,.45,119,-Q],custody:[28.55,.45,119,-Q],prison:[.28,0,1.26],release:[403,.13,-220,1.98],planned:[24,.45,119,-Q],tools:[-29,.13,61,PI],seal:[-56,.1,-246],access:[-56,.253,-252.55],meltdown:[-57,.253,-263.3],ashes:[-104,0,-29]};
 if(places[k]){data.position=places[k].slice(0,3);data.yaw=places[k][3]||0}
 else if(['deliver','townComplete'].includes(k)){data.position=[-115.5,.13,-43.45];data.yaw=Q}
 else if(k==='flowers'){data.door='1:1';data.flat=GRAN}
 else{data.door=OWN_DOOR;data.flat=OWN_FLAT}
 try{
  sessionStorage.setItem(practiceKey,JSON.stringify(data));sessionStorage.setItem(modeKey,'1');
 }catch{storageUnavailable();return}
 resetting=true;location.reload();
}
const missionMenu=document.createElement('dialog');
missionMenu.id='devJump';document.body.append(missionMenu);
let adminWasActive=false,adminMenuWasVisible=false;
function drawFreeAdmin(message=''){
 const t=bi,a=freeplayAdmin;
 missionMenu.innerHTML='<header>'+t('Панель администратора','Admin switchboard')+'</header><p>'+message+'</p><section></section><footer></footer>';
 const add=(text,action,on=false,disabled=false)=>{
  const b=document.createElement('button');b.textContent=text;b.classList.toggle('current',on);b.disabled=disabled;
  b.onclick=()=>{const result=action();saveRoam();drawFreeAdmin(result||'')};missionMenu.querySelector('section').append(b);
 };
 const toggle=(ru,en,on,action)=>add((on?'✓  ':'○  ')+t(ru,en),action,on);
 toggle('Всегда день','Always Day',a.light==='day',()=>{a.light=a.light==='day'?'':'day';daylight(0)});
 toggle('Всегда ночь','Always Night',a.light==='night',()=>{a.light=a.light==='night'?'':'night';daylight(0)});
 toggle('Объявления и заезды','Notices and circuits',a.notices,()=>{
  a.notices=!a.notices;
  if(!a.notices){
   endCircuit();
   if(navigation.goal?.notice)routeNotice(null);
  }
 });
 toggle('Лето','Summer',a.summer,()=>{
  a.summer=!a.summer;
  if(a.summer){resetSnowPlay();target=null;$('hint').textContent=''}
  weather(0);daylight(0);
 });
 toggle('Бесплатные улучшения','Free car upgrades',a.freeUpgrades,()=>{a.freeUpgrades=!a.freeUpgrades});
 const sprintLevel=inventory.sprintUpgrades;
 add(t('Уровень усилителей бега','Sprint enhancement level')+' · '+sprintLevel+' · '+(3.96+.6*sprintLevel).toFixed(2)+' m/s',()=>{},false,true);
 add(t('Уменьшить скорость бега','Decrease sprint speed'),()=>{inventory.sprintUpgrades=Math.max(0,sprintLevel-1)},false,sprintLevel===0);
 add(t('Увеличить скорость бега','Increase sprint speed'),()=>{inventory.sprintUpgrades=sprintLevel+1});
 add(t('Улучшить текущую машину','Fully upgrade current car'),()=>{maxUpgradeCar(driving);return t('Машина улучшена','Car fully upgraded')},false,!driving);
 add(t('Создать улучшенную машину','Spawn fully upgraded car'),()=>spawnMaxCar()?t('Машина появилась рядом','Car spawned nearby'):t('Нет свободного места','No clear space nearby'));
 const close=document.createElement('button');close.textContent=t('Закрыть','Close');close.onclick=()=>missionMenu.close();missionMenu.querySelector('footer').append(close);
}
function toggleMissionMenu(){
 if(missionMenu.open){missionMenu.close();return}
 if(selectedMode==='free'){adminWasActive=active;adminMenuWasVisible=menuVisible()}
 if(document.pointerLockElement)document.exitPointerLock();
 active=false;resetKeys();dismissedAt=-Infinity;
 $('cover').classList.remove('off');if(ac)ac.suspend();
 if(selectedMode==='free'){drawFreeAdmin();missionMenu.showModal();return}
 missionMenu.innerHTML='<header>'+bi('Выбор миссии','Mission select')+'</header><p>'+bi('Отдельное сохранение в этой вкладке. Основная история сохранена.','Jumps use a separate save in this tab. Your story stays saved.')+'</p><section></section><footer></footer>';
 function button(text,fn,sel){
  const b=document.createElement('button');b.textContent=text;b.onclick=fn;missionMenu.querySelector(sel).append(b);return b
 }
 for(const [chapter,k,ru,en] of jumps){
  const b=button(chapter+'   /   '+bi(ru,en),()=>jumpMission(k),'section');
  if(story.step===k)b.className='current';
 }
 if(practice)button(bi('Вернуться к истории','Return to my story'),()=>{resetting=true;sessionStorage.removeItem(modeKey);location.reload()},'footer');
 button(bi('Закрыть','Close'),()=>missionMenu.close(),'footer');
 missionMenu.showModal();
}
missionMenu.addEventListener('close',()=>{
 if(resetting)return;
 if(selectedMode==='free'&&adminWasActive){
  active=true;soundInit();
  $('cover').classList.toggle('off',!adminMenuWasVisible);
  if(!adminMenuWasVisible)startWalk();
  return;
 }
 syncPointer();refreshTitle();
});
