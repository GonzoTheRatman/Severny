// Lift cabins share the stairwell scene, beyond its walls. The player stays at
// the last safe landing until arrival. The cabin camera cannot affect collision.
const carEye=new V(50,0,1.34);
const liftSteel=material(fineSurface(256,(g,w,h)=>{
 const r=rng('lift steel'),grad=g.createLinearGradient(0,0,w,0);
 for(const [t,col] of [[0,'#939d99'],[.11,'#d0d5cd'],[.23,'#a6b0ae'],[.7,'#c6cdcb'],[1,'#858d89']])grad.addColorStop(t,col);
 rect(g,grad,0,0,w,h);
 for(let i=0;i<1900;i++)rect(g,i%2?'#ffffff14':'#1419121a',r()*w,r()*h,.39,8+r()*80);
 for(let i=0;i<80;i++){
  const x=r()*w,y=r()*h;
  line(g,'#1c272337',.48,x,y,x+12*r(),y+10*r());
 }
 const grime=g.createLinearGradient(0,193,0,256);
 grime.addColorStop(0,'#65432e00');grime.addColorStop(1,'#65432e64');
 rect(g,grime,0,193,w,63);grain(g,r,14);
}),'ENAMEL');
function liftLanding(b,y,f,p){
 const working=hasLift(b);
 local(2.889,1.541,0,()=>{
  box(0,y+1.128,0,1.666,2.273,.121,0x292d2e);
  for(const s of [-1,1]){
   box(s*.353,y+1.073,.081,.693,2.135,.059,p.door,liftSteel);
   box(s*.782,y+1.115,.092,.115,2.226,.103,p.trim);
   box(s*.353,y+.17,.118,.681,.24,.016,steel,liftSteel);
   for(const h of [.11,.24])ball(s*.596,y+h,.131,.03,.03,.014,metal);
   if(p.stripe)box(s*.353,y+1.34,.116,.688,.046,.01,p.trim);
  }
  box(0,y+.024,.116,1.589,.048,.193,steel);
  box(0,y+2.335,.002,.487,.191,.076,ink);
  sign(0,y+2.337,.047,.298,.137,working?String(f):'—','#171817','#ffb054');
  sign(0,y+1.674,.119,.527,.211,'ЛИФТ','#394546','#f3e5b7');
  if(working){
   box(.889,y+1.302,.063,.151,.315,.104,steel);
   bar(.889,y+1.314,.116,.889,y+1.314,.142,.082,0xff963a,bulb);
   door(0,y,.241,0,'lift',f);
   build.doors.at(-1).needsPower=true;
  }else sign(0,y+1.336,.125,.869,.249,'НЕ РАБОТАЕТ','#e6dac1','#8b2821');
 });
}
function liftCabin(p){
 zone(50,0,5,1.4);
 // The whole car is instanced with the stairwell. Only the panel texture changes.
 box(0,1.34,-.99,3.8,2.68,.16,p.trim,enamel);
 for(const s of [-1,1]){
  box(s*1.49,1.34,.677,.174,2.68,3.26,p.lower,enamel);
  box(-.388+s*.393,1.119,-.89,.777,2.229,.093,p.woodwork?p.upper:p.door,liftSteel);
  if(p.woodwork)box(s*1.393,1.053,.581,.013,1.727,2.77,0xb99772,finish('wood'));
  else for(const z of [-.24,.53,1.3])box(s*1.388,1.31,z,.021,2.35,.025,p.trim);
  for(let i=0;i<5;i++)box(-.388+s*.393,1.985+i*.034,-.839,.379,.014,.012,ink);
  box(-.388+s*.848,1.158,-.84,.119,2.316,.145,0x414742);
  box(-.388+s*.768,1.12,-.84,.018,2.22,.018,0x434a46);
  box(-.388+s*.391,.104,-.839,.771,.18,.017,0x626666,liftSteel);
  for(const z of [-.694,.831]){
   bar(s*1.307,.887,z,s*1.401,.887,z,.04,steel);
   box(s*1.391,1.275,z,.017,2.54,.022,0x384239);
  }
  for(const y of [.164,1.934])box(s*1.382,y,.68,.039,.037,3.26,metal);
  bar(s*1.31,.887,-.77,s*1.31,.887,1.721,.053,steel);
 }
 box(-.388,2.287,-.852,1.799,.113,.124,metal);
 box(0,2.604,.43,3.8,.12,3,china);box(0,2.519,-.156,1.542,.061,.434,p.lamp,bulb);
 box(0,-.038,.44,3.8,.076,3,metal);
 for(let j=0;j<21;j++)box(0,.007,-.771+j*.135,3.67,.016,.051,0x353330);
 for(const x of [-.61,-.3,0,.3,.61])box(x,2.481,-.156,.019,.016,.455,metal);
 sign(-.393,1.382,-.828,.65,.14,'НЕ КУРИТЬ','#f0e2c6','#932d22');
 box(.894,1.381,-.82,.838,1.895,.11,0x272928);
 face(.894,1.407,-.753,.774,1.776,whiteC,liftPanel);
 sign(-.393,1.608,-.826,.512,.133,'400 КГ   •   5 ЧЕЛ.','#3f4543','#e5dec7');
 light(.02,2.398,.12,5.25);
}
const liftImage=paint(450,1032,()=>{},false);
liftImage.generateMipmaps=false;liftImage.minFilter=T.LinearFilter;
const liftPanel=material(liftImage,'CABIN');
function paintButtons(){
 const g=liftImage.image.getContext('2d'),n=currentBlock.floors,r=rng('lift plate',currentBlock.id),p=entryStyle(currentBlock);
 const gradient=g.createLinearGradient(0,0,450,0);
 gradient.addColorStop(0,'#787978');gradient.addColorStop(.31,'#b7b7ad');gradient.addColorStop(.96,'#878781');
 rect(g,gradient,0,0,450,1032);
 for(let i=0;i<1300;i++)rect(g,i%2?'#ffffff0d':'#1212100e',0,r()*1032,450,1);
 for(const x of [22,428])for(const y of [23,1008]){
  dot(g,'#4e4c47',x,y,9);line(g,'#161716',3,x-5,y+4,x+5,y-4);
 }
 function text(s,y,size,c,x=225){
  g.font='bold '+size+'px Arial';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(tr(s),x,y);
 }
 text('Л И Ф Т',69,36,'#292927');
 rect(g,'#5d5c55',50,110,350,158);rect(g,'#141514',57,117,336,144);
 text(String(lift.at).padStart(2,'0'),190,108,'#ffb03f',202);
 if(lift.riding)text(lift.to>lift.at?'▲':'▼',189,49,'#ff962f',326);
 text('Э Т А Ж',311,23,'#262626');
 const rows=Math.ceil(n/3);
 for(let i=1;i<=n;i++){
  const x=98+(i-1)%3*127,y=887-Math.floor((i-1)/3)*(492/(rows-1));
  dot(g,'#373835',x,y+4,57);dot(g,i===lift.to?'#ff8b23':'#c3c0ac',x,y,54);
  dot(g,'#'+p.trim.toString(16).padStart(6,'0'),x,y,45);dot(g,i===lift.to?'#ffce79':'#ece7d4',x,y,39);
  text(i,y,44,'#1b201c',x);
  if(i===granRouteFloor()){
   g.strokeStyle='#ffd360';g.lineWidth=5;g.beginPath();g.arc(x,y,60,0,TAU);g.stroke();
  }
  if(i===lift.at)dot(g,'#b3301e',x+31,y-33,9);
 }
 liftImage.needsUpdate=true;
}
function liftHint(){
 const goal=granRouteFloor();
 const destination=goal&&!lift.riding&&goal!==lift.at&&lift.to!==goal
  ?bi('Цель · этаж ','Destination · Floor ')+goal+'\n':'';
 const action=lift.to===lift.at?bi('Выйти','Exit'):bi('На этаж ','Go to floor ')+lift.to;
 const ride=bi('Этаж ','Floor ')+lift.at+' → '+lift.to;
 $('hint').className='lift';
 $('hint').textContent=destination+(lift.riding?ride:controlKey('E','A')+'  '+action);
}
function showLift(){
 tool='';resetKeys();target=null;paintButtons();liftHint();
}
function chooseFloor(to){
 if(!lift||lift.riding)return;
 const next=Math.max(1,Math.min(currentBlock.floors,to));
 if(lift.to===next)return;
 lift.to=next;click();paintButtons();liftHint();saveWalk();
}
function leaveLift(){
 const floor=lift.at;
 lift=null;resetKeys();target=null;$('hint').className='';$('hint').textContent='';
 spawn(2.692,(floor-1)*currentBlock.level,2.563,PI*.79);
 saveWalk();
}
function ride(){
 if(lift.riding)return;
 if(lift.to===lift.at){leaveLift();return}
 lift.riding=true;lift.after=.47;paintButtons();liftHint();click();
 const duration=.62+.29*Math.abs(lift.at-lift.to);
 pulse('triangle',81,51,193,.115,duration);
 pulse('noise',0,0,370,.109,duration+.23);
 saveWalk();
}
function runLift(dt){
 if(!lift.riding)return;
 lift.after-=dt;
 if(lift.after>0)return;
 if(lift.to===lift.at){leaveLift();return}
 lift.at+=Math.sign(lift.to-lift.at);paintButtons();liftHint();
 if(lift.at===lift.to){
  if(!fxPlay('lift')){pulse('sine',866,865,1100,.111,.52);pulse('noise',0,0,635,.091,.48)}
  lift.after=.48;
 }else lift.after=.29;
}
function liftKey(e){
 if(lift.riding)return;
 if(e.code==='KeyE'||e.code==='Enter'||e.code==='NumpadEnter')ride();
 else if(e.code==='Backspace')leaveLift();
 // Up and down move one row of the button grid (three floors); left and right move one floor.
 else if(['ArrowUp','KeyW'].includes(e.code))chooseFloor(lift.to+3);
 else if(['ArrowDown','KeyS'].includes(e.code))chooseFloor(lift.to-3);
 else if(['ArrowRight','KeyD'].includes(e.code))chooseFloor(lift.to+1);
 else if(['ArrowLeft','KeyA'].includes(e.code))chooseFloor(lift.to-1);
 else if(e.code==='Home')chooseFloor(1);
 else if(e.code==='End')chooseFloor(currentBlock.floors);
 else if(/^[0-9]$/.test(e.key))chooseFloor(+e.key||10);
}
document.addEventListener('wheel',e=>{
 if(active&&tool==='record')$('record').firstElementChild?.scrollBy(0,e.deltaY);
 if(active&&lift&&!fading&&e.deltaY)chooseFloor(lift.to-Math.sign(e.deltaY));
},{passive:true});
