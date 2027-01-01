// Short stories share the regular prompts, map, save and language switch.
const threads={
 flowers:{pt:[6.15,-1.45],title:['Взять две гвоздики','Pick up the two carnations'],where:['Стол у бабушки','Grandma’s table'],use:['Взять цветы','Take the carnations'],next:'tribute',who:['Бабушка','Grandma'],line:['Одну от меня. Другую от тебя. Ему было девятнадцать, когда он ушёл.','One from me. One from you. My brother was nineteen when he left.']},
 tribute:{pt:[-38,154.45],title:['Отнести цветы к мемориалу','Leave the flowers at the memorial'],where:['У подножия обелиска','At the foot of the monument'],use:['Положить гвоздики','Lay the carnations'],next:'sleep',who:['Мемориал','Memorial'],line:['Каждый декабрь она приносила их сама. Впервые попросила меня.','She’s made this walk every December. This is the first time she’s asked me to go for her.']},
 postalKey:{pt:[-61,-270],title:['Осмотреть подшивку К-17','Check the K-17 binder'],where:['Архив щита','Control room files'],use:['Отогнуть обложку','Lift the torn cover'],next:'mailbox',who:['Ключ от ячейки','P.O. box key'],line:['Под обложкой ключ с биркой «Почта, 082». На полях: «Второй экземпляр там. На случай проверки».','A key taped inside. “P.O. Box 082.” In the margin, “I kept a second copy there. In case anyone asks.”']},
 mailbox:{pt:[110.6,-256.97],title:['Найти ячейку 082 на почте','Find box 082 at the post office'],where:['Ячейки 001–128','Boxes 001–128'],use:['Открыть ячейку 082','Unlock box 082'],next:'carbon',who:['Почта','Post office'],line:['Конверт на имя начальника. Штамп «Возвращено». Внутри ещё что-то. Нужен свет.','Addressed to the chief. Stamped RETURN TO SENDER. There’s a second sheet stuck to the first. I need a light.']},
 carbon:{pt:[114.9,-258.8],title:['Прочесть копию под лампой','Hold the copy under a lamp'],where:['Письменный стол','Writing desk'],use:['Разделить листы','Separate the sheets'],next:'collect',who:['Копия · четыре года назад','Carbon copy · Four years ago'],line:['«Прошу предупредить жителей». На обороте его рукой: «Отклонено. Повторить замер за оградой». В аптеке дают дозиметры.','“Please warn the residents.” On the back, in the chief’s hand, “Denied. Test beyond the fence.” I’ll need a dosimeter from the pharmacy.']},
 tools:{pt:[-29,64.08],title:['Найти кусачки у магазина','Find wire cutters at the store'],where:['Ящик у разгрузочной площадки','Toolbox · grocery loading bay'],use:['Взять кусачки','Take the wire cutters'],next:'seal',who:['У магазина','Loading bay'],line:['Вчера я приходил сюда за хлебом. А сегодня… Ладно. К служебной двери.','Last time I came here for bread. Now I’m stealing tools. Keep moving.']},
 seal:{pt:[-56,-249.1],title:['Открыть служебный вход АЭС','Open the plant’s side entrance'],where:['Служебная дверь · щитовая','Control wing · side door'],use:['Срезать проволочную пломбу','Cut the wire seal'],next:'service',who:['Служебный вход','Side entrance'],line:['Щёлкнуло так громко. Слышали?','That sounded loud. Did anyone hear it?']},
 service:{pt:[-56,-249.1],title:['Пройти к щиту управления','Enter the control wing'],where:['Служебная дверь','Side entrance'],use:['Войти в щитовую','Enter the control wing'],next:'access',who:['Щитовая','Control wing'],line:['Пропуск в кармане. Найти пульт.','Card in my pocket. Find the console.']}
};
const thread=()=>threads[story.step];
const threadPt=()=>{if(story.step==='flowers'&&flat?.id===GRAN){const seat=granSeat();return {type:'carnations',x:seat.x+.827,z:seat.z+.26}}return {type:'errand',x:thread().pt[0],z:thread().pt[1]}};
const postJob=()=>['mailbox','carbon'].includes(story.step);
const atMail=()=>!inside&&inPost(player.x,player.z);
const errandsDoor=type=>town.doors.find(d=>d.type===type&&(type!=='post'||Math.abs(d.x-121)<1));
function threadGoal(){
 if(story.step==='flowers')return town.doors.find(d=>d.id==='1:1');
 if(story.step==='postalKey')return errandsDoor('station');
 if(postJob())return errandsDoor('post');
 return threadPt();
}
function threadGuide(){
 const k=story.step,p=threadPt(),name=bi(...thread().where);
 if(flat){
  if(k==='flowers'&&flat.id===GRAN)return [p,name];
  return [inside.doors.find(d=>d.type==='back'),tr('Выйти из квартиры')]
 }
 if(inside){

  return [inside.doors.find(d=>d.type==='exit'),tr(player.y>.85?'Спуститься на первый этаж':'Выйти во двор')]
 }
 if(atWorks())return k==='postalKey'?[plantRoute(p),name]:dutyGuide();
 if(atHall())return [errandsDoor('culture'),tr('Выйти на улицу')];
 if(inShop(player.x,player.z))return [errandsDoor('grocer'),tr('Выйти из магазина')];
 if(inPharmacy(player.x,player.z))return dutyGuide();
 if(atMail())return postJob()?[p,name]:[errandsDoor('post'),tr('Выйти на улицу')];
 if(k==='flowers')return [threadGoal(),tr('Дом 1 · подъезд 1 · этаж 9 · кв. 17')];
 if(k==='postalKey')return [threadGoal(),bi('Северная АЭС','Severnaya NPP')];
 return postJob()?[threadGoal(),bi('Почта','Post office')]:[p,name];
}
function canErrand(){
 if(!thread()||driving||fading||tool||lift)return false;
 const k=story.step,p=threadPt();
 if(k==='flowers'?flat?.id!==GRAN:inside||postJob()!==atMail()||(k==='postalKey')!==atWorks()||inShop(player.x,player.z))return false;
 return Math.hypot(p.x-player.x,p.z-player.z)<(k==='flowers'?2.9:k==='mailbox'?1.98:2.55)
}
let threadProps,cutTime=0;
function doErrand(){
 if(!canErrand())return;
 const k=story.step,o=thread();target=null;$('hint').textContent='';
 if(k==='service')cutTime=0;
 if(k==='service'){spawn(-56,.253,-252.55,0);resetKeys();gateClank()}
 else if(k==='tools'||k==='seal'||k==='mailbox'){
  if(k==='seal')cutTime=.73;
  pulse('noise',0,0,2900,.19,.085);pulse('triangle',796,122,1770,.13,.29,.042);
  pulse('sine',1450,878,2100,.038,.39,.18);
 }else fieldSound(k==='flowers'?'coat':'paper');
 story.evidence.push(k);story.step=o.next;if(k==='postalKey'&&shiftTalking)shiftQueue.push([o.who,o.line,8]);else say(o.who,o.line,k==='carbon'?11:8);if(['flowers','tribute','tools','service'].includes(k))reflectOn(k);saveWalk()
}
// A single reusable pair, in local kitchen-table coordinates.
let carnations;
function makeCarnations(){
 const pos=[],rgb=[],r=rng('two carnations');
 function tri(a,b,c,hex,light=1){
  const color=new T.Color(hex).multiplyScalar(light);
  pos.push(...a,...b,...c);
  for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
 }
 function strip(a,b,c,d,hex,v){tri(a,b,c,hex,v);tri(a,c,d,hex,v)}
 for(const [x,z,end,hue] of [[-.29,.213,.34,0xe71819],[-.085,.357,.24,0xcd0e1e]]){
  const stem=(t,dy=0,dz=0)=>[x+(.56-x)*t,.849+.048*(1-t)**5+dy,z+(end-z)*t+dz];
  for(let j=0;j<20;j++){
   const a=j/20,b=(j+1)/20;
   for(let i=0;i<7;i++){
    const ring=(t,k)=>stem(t,.006*Math.sin(k*TAU/7),.006*Math.cos(k*TAU/7));
    strip(ring(a,i),ring(b,i),ring(b,i+1),ring(a,i+1),0x52712e,.78+.43*Math.sin((i+.5)*TAU/7))
   }
  }
  for(const [t,s] of [[.16,1],[.34,-1],[.51,1],[.64,-1]]){
   const leaf=(u,w)=>stem(t-.18*u,.04*Math.sin(u*PI)+.008*u+w,s*(.092*u+w));
   for(let j=0;j<9;j++){
    const u=j/9,v=(j+1)/9;
    for(const k of [-1,1])strip(leaf(u,0),leaf(v,0),leaf(v,k*.013*Math.sin(v*PI)),leaf(u,k*.013*Math.sin(u*PI)),k===1?0x628334:0x375323)
   }
  }
  // Overlapping, serrated petals tilted toward the seated side.
  for(let band=0;band<5;band++)for(let n=0;n<11-band;n++){
   const angle=n*TAU/(11-band)+band*.81,rad=.084-band*.015;
   const petal=(u,v)=>{
    const a=angle+u*.48,radius=rad*(.34+.66*v);
    const dx=Math.cos(a)*radius,dz=Math.sin(a)*radius;
    const rise=.007*band+.049*v-.035+.009*u*u+(v===1?(r()-.5)*.017:0);
    return [x+dx*.87-rise*.49,.903+rise*.87+dx*.49,z+dz];
   };
   let prev=petal(-1,1);
   for(let i=1;i<=12;i++){
    const u=i/6-1,next=petal(u,1);
    strip(petal(u-1/6,0),petal(u,0),next,prev,hue,.45+r()*.65);
    const edge=p=>[p[0],p[1]+.006,p[2]];
    strip(prev,next,edge(next),edge(prev),0xff4431,.55+r()*.65);prev=next;
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const bunch=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 return bunch;
}
function tableFlowers(){
 if(flat?.id!==GRAN)return;
 const visible=story.step==='deliver'||story.step==='flowers';
 if(visible){
  carnations??=makeCarnations();
  if(carnations.parent!==inside.scene)inside.scene.add(carnations);
  const seat=granSeat();
  carnations.position.set(seat.x+1.024,0,seat.z-.01);
 }
 if(carnations)carnations.visible=visible;
}
function threadObjects(dt){tableFlowers();
 if(!threadProps&&!story.started)return;if(!threadProps){
  const shed=new T.Group(),door=new T.Group(),roses=new T.Group(),toolPair=new T.Group(),wire=new T.Group();
  scene.add(shed,door,roses);door.add(wire);shed.add(toolPair);
  const geom=new T.BoxGeometry(),mats=new Map();
  function obj(parent,x,y,z,w,h,d,c,rot=0,g=geom){
   if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72}));
   const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=rot;parent.add(m);return m
  }
  const lamp=new T.HemisphereLight(0xfff6eb,0x9ca5b1,1.56);scene.add(lamp);
  const sign=(root,txt,y,w)=>{
   const cv=document.createElement('canvas');cv.width=512;cv.height=96;const ctx=cv.getContext('2d');
   ctx.fillStyle='#213839';ctx.fillRect(0,0,512,96);ctx.strokeStyle='#ddceac';ctx.lineWidth=5;ctx.strokeRect(4,4,504,88);
   ctx.font='bold 54px Arial';ctx.textAlign='center';ctx.fillStyle='#efe2c7';ctx.fillText(txt,256,68,470);
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,w*.1875),new T.MeshBasicMaterial({map:tex}));m.position.set(0,y,.19);root.add(m)
  };
  shed.position.set(-29,0,64.33);shed.rotation.y=PI;
  const steel=0x323837,wood=0x826348,red=0xb32e21;
  sign(shed,'РАЗГРУЗКА',2.24,2.1);
  for(let i=0;i<5;i++)obj(shed,0,.16+i*.166,.19,1.63,.153,.65,wood);
  for(const a of [-1,1])obj(shed,a*.68,.5,.55,.114,.87,.07,0x574233);
  obj(shed,0,.963,.23,1,.25,.49,0x893629);
  obj(shed,0,1.09,.23,.94,.03,.43,steel);
  obj(shed,0,1.311,.038,1,.5,.064,0x893629,-.015);
  obj(shed,0,1,.49,.136,.14,.03,0xbbaa8b);
  for(const a of [-1,1]){
   obj(toolPair,a*.068,1.265,.23,.05,.33,.06,0xf26e21,a*.34);
   obj(toolPair,-a*.045,1.478,.23,.061,.16,.06,steel,a*.54);
  }
  obj(toolPair,0,1.425,.26,.092,.084,.05,0xb2b1a6);
  door.position.set(-56,.22,-249.42);sign(door,'СЛУЖЕБНЫЙ ВХОД',3.31,2.82);
  obj(door,0,1.43,0,2.41,2.93,.35,steel);
  for(const a of [-1,1]){
   obj(door,a*.536,1.4,.198,1.056,2.72,.085,0x526862);
   obj(door,a*.158,1.34,.34,.06,.41,.122,0xaab3ad);
   for(let i=0;i<4;i++)obj(door,a*.55,2+i*.13,.26,.73,.081,.05,steel);
   obj(wire,0,1.34,.419,.53,.024,.021,0xd78d3e,a*.29);
  }
  obj(wire,0,1.34,.44,.145,.16,.05,red);
  obj(door,0,3.8,.46,3.13,.14,1.74,steel);obj(door,0,3.918,.46,3.2,.11,1.78,0xd4e0ea);
  const ball=new T.IcosahedronGeometry(1,1);
  roses.position.set(-38,.96,154.1);
  for(const a of [-1,1]){
   obj(roses,.07*a,.12,0,.018,.75,.019,0x426127,a*.23).rotation.x=-1.24;
   for(let i=0;i<14;i++)obj(roses,-a*.105+.044*Math.sin(i*2),.28+.029*Math.cos(i),-.32+.042*Math.sin(i),.044,.045,.045,i%2?0xd12419:0xab1b19,i,ball)
  }
  fogOutdoorProps(shed,door,roses);
  threadProps={shed,door,roses,toolPair,wire,lamp}
 }
 const {shed,door,roses,toolPair,wire,lamp}=threadProps;
 const near=(obj,d)=>!inside&&Math.hypot(obj.position.x-player.x,obj.position.z-player.z)<d;
 shed.visible=near(shed,57)&&chapterSix();toolPair.visible=story.step==='tools';
 door.visible=near(door,83)&&chapterSix();wire.visible=story.step==='seal'||cutTime>0;
 if(active)cutTime=Math.max(0,cutTime-dt);
 wire.position.y=-1.6*(1-cutTime/.73)**2;wire.rotation.z=1.2*(1-cutTime/.73);
 if(story.step==='seal'){wire.position.y=0;wire.rotation.z=0}
 roses.visible=near(roses,26)&&story.evidence.includes('tribute');
 lamp.visible=!army&&(shed.visible||door.visible||roses.visible);lamp.intensity=.43+1.29*U.day.value
}
