// The school, south of block 43. The south-facing entrance opens to a shared hall.
let schoolPlot,sportsPlot,schoolY=0;
const gymTrainer={type:'gymTrainer',id:'gym-trainer',x:25,y:.24,z:275,a:0};
function inSchool(x,z){return x>12&&x<59&&z<303&&(z>=285||x<48&&z>258)}
function schoolHeight(x,z,prev){
 if(z<285)return .24;
 // Pick the flight connected to the previous foot height, including halfway saves.
 if(x<16.36&&z>=291&&z<=299){
  const u=(299-z)/8;
  return .24+4.4*(u+Math.max(0,Math.min(1,Math.round((prev-.24)/4.4-u))));
 }
 return .24+4.4*Math.max(0,Math.min(2,Math.round((prev-.24)/4.4)));
}
// Shared by the stair landing and hall. The header spans the opening and
// the two jambs stop at its underside, so no wall faces occupy the same plane.
function schoolWestWall(){
 return [
  {z:291.15,d:12.3,bottom:.24,top:3.2},
  {z:301.8,d:2.4,bottom:.24,top:3.2},
  {z:294,d:18,bottom:3.2,top:4.24}
 ];
}
async function school(){
 const r=rng('school 1976'),ivory=0xe6d9bb,teal=0x346460,ink=0x333632,oak=0x905330,
  pine=0xc28b52,red=0x8e3727,blue=0x456080,steel=0x777d74,tube=material(fleck,'DAYLIGHT');
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,millwork);
 const stone=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#ded7be',0,0,w,h);
  for(let j=0;j<20;j++)for(let i=-1;i<9;i++)
   rect(g,pick(r,['#b0674d','#a65a42','#ac634b','#b87552','#92553d']),48*i+j%2*24,19.2*j,46.6,17.8);
  stains(g,r,w,h,152);grain(g,r,52);
 }),'SCHOOLBRICK');
 const tile=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#6d6857',0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   rect(g,(i===0||j===0)?'#696c5b':'#b99b78',48*i,48*j,47,47);
  }
  stains(g,r,w,h,202);grain(g,r,58);
 }),'SCHOOLFLOOR');
 zone(30,271.5,25);
 solid(0,0,36,27);sportsPlot=town.boxes.at(-1);
 zone(35.5,294,28);
 solid(0,0,47,18);schoolPlot=town.boxes.at(-1);
 for(let level=0;level<3;level++){
  await bootSlice("Школа",.65);
 schoolY=4.4*level;
 zone(schoolX,294,24,3+schoolY);group.schoolLevel=level;
 box(0,.072,0,36.3,.32,18.3,0x72695f);
 box(0,4.42,0,36.62,.36,18.62,ivory,enamel);
 if(level===2){
 box(0,4.67,0,36.94,.18,18.96,metal);
 box(0,4.81,0,36.97,.116,18.99,whiteC,snow);
 for(const x of [-14,-11,11,14]){
  await bootSlice("Школа",.65);
  box(x,5.17,-4,1.43,.95,1.26,0x858482,panels);
  box(x,5.68,-4,1.61,.14,1.42,metal);
  for(let j=0;j<4;j++)box(x,5.12+j*.111,-3.35,1.21,.067,.06,ink);
 }
 }
 function skin(w,front){
  solid(0,0,w,.34);
  box(0,2.18,0,w,4.26,.34,ivory,enamel);
  put(quad,stone,whiteC,0,2.2,.179,w,4.4,1,0,0,0,1,w/3,1.65);
  box(0,.51,.19,w,1.02,.16,0x655f59,panels);
  box(0,4.12,.19,w,.22,.21,ivory);
  for(let i=0;i<w/3;i++){
   const x=(i+.5)*3-w/2;
   if(front&&Math.abs(x)<3)continue;
   box(x,2.39,.214,2.52,2.55,.09,ivory);
   face(x,2.39,.319,2.36,2.4,0x8b9b99,glass,0,3,-.54);
   box(x,1.11,.34,2.73,.125,.51,ivory);
   box(x,1.204,.469,2.74,.07,.29,whiteC,snow);
   for(const a of [-1,1])wood(x+a*.393,2.39,.38,.045,2.41,.065,ivory);
   wood(x,3.01,.385,2.39,.06,.062,ivory);
  }
  for(const s of [-1,1])bar(s*(w/2-.23),.17,.39,s*(w/2-.23),4.52,.39,.135,metal);
 }
 local(0,8.83,0,()=>skin(36,!level));local(0,-8.83,PI,()=>skin(36,false));
 local(17.83,0,Q,()=>skin(18,false));
 // Open the west end of the hall to the stair landings.
 for(const {z,d,bottom,top} of schoolWestWall()){
  await bootSlice("Школа",.65);
  box(-17.83,(bottom+top)/2,z-294,.34,top-bottom,d,ivory,enamel);
  if(bottom<1)solid(-17.83,z-294,.34,d);
 }
 sign(-17.63,3.46,4.95,3.21,.39,level?'ЛЕСТНИЦА':'ЛЕСТНИЦА • СПОРТЗАЛ','#245451','#ffedc5',Q);
 if(!level){
 door(0,.24,8.94,0,'school','school7');
 box(0,.106,10.36,8.12,.26,3.32,0x958c7c,curbstone);
 box(0,3.32,10.42,8.28,.27,3.44,teal);
 box(0,3.51,10.425,8.31,.119,3.45,whiteC,snow);
 box(0,4.39,9.25,8.22,1.7,.45,teal);
 const title=material(paint(1152,216,(g,w,h)=>{
  rect(g,'#245653',0,0,w,h);g.font='bold 147px Arial';g.textAlign='center';g.fillStyle='#ffe7af';
  g.fillText('Ш К О Л А',576,162,1090);grain(g,r,32);
 },false),'FASCIA');
 face(0,4.39,9.51,8,1.52,whiteC,title);
 for(const s of [-1,1]){
  await bootSlice("Школа",.65);
  box(s*3.59,1.7,11.38,.36,3.08,.36,ivory);solid(s*3.59,11.38,.38,.38);
  box(s*2.35,1.73,9.18,1.29,3.07,.39,teal,enamel);
  face(s*2.35,1.76,9.42,.97,2.54,0x798f8b,glass,0,2,-.54);
  box(s*1.73,3.15,10.32,1.9,.098,.28,whiteC,tube);
  for(const side of [-1,1])local(0,side>0?9.13:8.57,side>0?0:PI,()=>{
   wood(s*.83,1.69,0,1.646,2.91,.158);
   face(s*.83,1.99,.112,1.38,1.87,0x83989a,glass,0,2,-.54);
   wood(s*.83,.693,.091,1.4,.51,.045,0x784128);
   bar(s*.222,1.17,.2,s*.222,1.68,.2,.05,steel);
   for(const y of [1.17,1.68])bar(s*.222,y,.1,s*.222,y,.2,.045,steel);
  });
  bench(s*7.2,11,0);
 }
 light(0,3,10.7,8);
 }
 // The opaque shell lets us omit the interior entirely from street and mirror views.
 zone(schoolX,294,23,2+schoolY);group.school=true;group.schoolLevel=level;
 floor(0,.24,0,35.65,17.69,whiteC,tile,11,6);
 function wainscot(w){
  box(0,.895,0,w,1.31,.05,0x7da598,enamel);
  wood(0,1.56,0,w+.01,.085,.081,teal);wood(0,.32,0,w+.01,.16,.09);
 }
 local(0,-8.64,0,()=>wainscot(35.4));
 for(const s of [-1,1]){
  await bootSlice("Школа",.65);
  if(s>0)local(s*17.63,0,-s*Q,()=>wainscot(17.3));else local(-17.63,-2.83,Q,()=>wainscot(12.1));
  local(s*9.75,8.64,PI,()=>wainscot(15.89));
  box(s*6,2.24,-3,.18,4,11.4,ivory,enamel);solid(s*6,-3,.18,11.4);
  for(const u of [-1,1])local(s*6+u*.104,-3,u*Q,()=>wainscot(11.4));
  for(let i=-2;i<=2;i++){
   if(s<0)continue;
   const x=s*17.57,z=i*3.26;
   face(x,2.64,z,2.46,2.18,0xaabec6,glass,-s*Q,3,.75);
   wood(x-s*.09,1.54,z,.32,.11,2.62,ivory);
   if(i%2===0)plant(x-s*.12,z,1.6);
   for(let j=-5;j<=5;j++)box(x-s*.07,.843,z+j*.132,.16,.87,.108,ivory,enamel);
  }
 }
 if(!level)sign(0,3.39,8.619,1.32,.32,'ВЫХОД','#245249','#ffedc5',PI);
 for(let x=-15;x<=15;x+=5)for(const z of [-6,-2,2,6]){
  await bootSlice("Школа",.65);
  for(const s of [-1,1]){
   bar(x+s*.87,4.24,z,x+s*.87,3.83,z,.017,steel);
   bar(x-1.08,3.696,z+s*.126,x+1.08,3.696,z+s*.126,.071,whiteC,tube);
  }
  box(x,3.79,z,2.32,.118,.433,ivory,enamel);
 }
 function desk(x,z,two=false){
  solid(x,z+.24,1.68,1.29);counterTop(1.056);ao(x,z+.24,2.66,2,.246);
  soft(x,1.013,z,1.68,.086,.733,pine);
  wood(x,.826,z-.29,1.48,.29,.043);
  for(const s of [-1,1]){
   for(const a of [-1,1])bar(x+s*.716,.24,z+a*.28,x+s*.716,1,z+a*.28,.048,teal);
   const X=x+s*.41,Z=z+.617;
   soft(X,.687,Z,.459,.067,.419,oak);soft(X,1.024,Z+.174,.46,.184,.053,pine);
   for(const u of [-1,1])for(const a of [-1,1])bar(X+u*.182,.24,Z+a*.178,X+u*.182,a>0?1.06:.68,Z+a*.178,.027,teal);
   if(two||r()<.54){
    const c=pick(r,[blue,teal,red,0x798557]);
    publicItem('book',()=>local(X,z,.13*s,()=>{
     hardback(0,1.056,0,.196,.042,.267,c);
     box(0,1.101,0,.103,.005,.043,ivory);
    }));
    publicItem('pen',()=>local(X+.18,z,.35,()=>deskPen(0,1.063,0,red)));
   }
  }
 }
 function shelf(x,z,w){
  solid(x,z,w,.53);wood(x,1.38,z-.215,w-.012,2.27,.063,0x593621);
  for(const s of [-1,1])wood(x+s*(w/2-.035),1.38,z,.07,2.28,.5);
  for(let j=0;j<=5;j++){
   const y=.32+j*.434;wood(x,y,z,w-.012,.058,.49);
   if(j===5)break;
   for(let u=-w*.5+.14;u<w*.5-.1;u+=.118){
    const h=.24+r()*.142;
    publicItem('book',()=>{
     box(x+u,y+.03+h/2,z+.03,.111,h,.32,pick(r,[blue,teal,red,oak,0x99713b,0x53453c]));
     box(x+u,y+.107,z+.195,.079,.023,.014,ivory);
     box(x+u,y+.027+h,z+.024,.092,.008,.301,ivory);
     box(x+u,y+h-.024,z+.193,.104,.007,.006,0xd1ad64);
    });
   }
  }
 }
 for(const X of [-12,0,12]){
  await bootSlice("Школа",.65);
  local(X,0,0,()=>{
  const subject=level*3+X/12+1;
  const title=['МАТЕМАТИКА','БИБЛИОТЕКА','РУССКИЙ ЯЗЫК','ФИЗИКА','ГЕОГРАФИЯ','БИОЛОГИЯ','ИСТОРИЯ','ГЕОМЕТРИЯ','ЛИТЕРАТУРА'][subject];
  for(const s of [-1,1]){
   box(s*3.69,2.24,2.68,4.62,4,.2,ivory,enamel);solid(s*3.69,2.68,4.62,.2);
   local(s*3.69,2.8,0,()=>wainscot(4.62));local(s*3.69,2.56,PI,()=>wainscot(4.62));
   wood(s*1.39,1.71,2.68,.125,3,.32);
  }
  box(0,3.69,2.68,2.78,1.12,.2,ivory,enamel);wood(0,3.115,2.68,2.86,.123,.325);
  sign(0,3.41,2.811,2.67,.395,title,'#28464a','#f7e6be');
  if(!level&&!X){
   for(const x of [-3.6,0,3.6])shelf(x,-8.32,3.5);
   for(const s of [-1,1]){
    local(s*5.56,-3,-s*Q,()=>{shelf(-2,0,3.88);shelf(2,0,3.88)});
    for(const z of [-4.7,-1.45])desk(s*2.15,z,true);
    plant(s*4.74,1.49,.24);
   }
   sign(0,3.14,-8.612,5.63,.66,'КНИГА — ДРУГ ЧЕЛОВЕКА','#953627','#f6e8bd');
   return;
  }
  const board=material(paint(1536,512,(g,w,h)=>{
   rect(g,'#234941',0,0,w,h);stains(g,r,w,h,24);grain(g,r,19);
   g.fillStyle='#efe6ce';g.font='italic 64px Georgia';g.textAlign='center';
   g.fillText('Двадцать второе декабря',768,91);
   g.fillText('Классная работа',768,177);g.textAlign='left';
   (level?[
    ['Скорость и время','v = s : t','Задача № 17'],
    ['Реки Сибири','Обь, Енисей, Лена','Работа с атласом'],
    ['Строение растения','Корень, стебель, лист','Заполнить таблицу'],
    ['Древняя Русь','Новгород и Киев','Составить план рассказа'],
    ['Прямоугольный треугольник','a² + b² = c²','Найти гипотенузу'],
    ['А. С. Пушкин','Образ зимы в поэзии','Выучить стихотворение']
   ][subject-3]:X<0?['1)   56 : 7 + 4 × 3 =','2)   (47 − 19) : 4 =','3)   9 × 6 − 24 =']:['Тема урока. Имя прилагательное.','Зимний лес. Пушистый снег.','Подберите синонимы.']).forEach((t,i)=>g.fillText(t,96,274+i*92));
   if(subject===0||subject===7){
    line(g,'#eee4c6',5,984,402,1374,402,984,236,984,402,1021,402,1021,366,984,366);
    g.font='italic 43px Georgia';g.fillText('А',950,222);g.fillText('В',948,453);g.fillText('С',1390,416);
   }
  },false));
  wood(0,2.22,-8.52,6.42,2.23,.155);face(0,2.22,-8.426,6.25,2.074,whiteC,board);
  wood(0,1.104,-8.402,6.59,.094,.291);
  for(let i=0;i<5;i++)bar(-1+i*.36,1.171,-8.37,-.9+i*.36,1.171,-8.37,.024,whiteC);
  box(1.46,1.19,-8.36,.282,.076,.128,0x776659);
  shelf(-4.49,-8.28,1.96);
  desk(-3.29,-6.93,true);
  for(let j=0;j<4;j++)for(const x of [-3.29,0,3.29])desk(x,-4.81+1.623*j);
  if(level){
   // Teaching aids on the demonstration table.
   if(subject===4||subject===6){
    publicItem('globe',()=>{
    cyl(-3,1.1,-6.89,.34,.075,oak);cyl(-3,1.28,-6.89,.034,.32,steel);
    ball(-3,1.57,-6.89,.54,.54,.54,blue,enamel);
    for(let j=0;j<12;j++){
     const a=j*2.39,y=.17*Math.sin(j*4),d=Math.sqrt(.26*.26-y*y);
     ball(-3+Math.sin(a)*d,1.57+y,-6.89+Math.cos(a)*d,.135,.099,.108,0x809047);
    }
    ring(-3,1.57,-6.89,.61,.61,steel);
    });
   }else if(subject===3||subject===5){
    publicItem('atom',()=>{
    for(let j=0;j<5;j++){
     const a=j*TAU/5,x=-3+.254*Math.cos(a),y=1.48+.254*Math.sin(a);
     bar(-3,1.48,-6.88,x,y,-6.88,.024,steel);ball(x,y,-6.88,.127,.127,.127,j%2?red:blue);
    }
    bar(-3,1.06,-6.88,-3,1.48,-6.88,.036,ink);ball(-3,1.48,-6.88,.184,.184,.184,ivory);
    });
   }else for(let j=0;j<5;j++)publicItem('book',()=>local(-3,-6.88,j*.12,()=>hardback(0,1.081+j*.061,0,.37,.056,.239,j%2?red:blue)));
  }
  sign(4.43,2.36,-8.6,1.87,.692,level?String(101+level*100+X/12):X<0?'5 «А»':'6 «Б»','#923927','#ffe8bf');
  plant(4.66,-7.77,.24);
 });
 }
 // Notice boards, coat pegs, benches and a clock in the entrance hall.
 for(const s of [-1,1]){
  await bootSlice("Школа",.65);
  const X=s*7.7;
  wood(X,2.24,2.914,4.04,1.74,.117);
  box(X,2.24,2.982,3.92,1.606,.04,0x72765d);
  sign(X,2.81,3.018,3.44,.32,s<0?'РАСПИСАНИЕ УРОКОВ':'ШКОЛЬНАЯ ЖИЗНЬ','#91382c','#fff0c8');
  for(let j=-3;j<=3;j++){
   const x=X+j*.505,y=2.14+r()*.09;
   box(x,y,3.024,.428,.706,.021,ivory);
   for(let i=0;i<8;i++)box(x,y+.244-i*.068,3.041,i?.306:.223,i?.012:.035,.008,i?ink:red);
  }
  for(const x of [4,8,12,16]){
   if(level){
    face(s*x,2.51,8.593,3.38,2.1,0xa3b7c1,glass,PI,3,.8);
    wood(s*x,1.45,8.44,3.49,.104,.38,ivory);
    plant(s*x,8.4,1.51);
    for(let i=-6;i<=6;i++)box(s*x+i*.159,.85,8.412,.124,.92,.19,ivory,enamel);
    continue;
   }
   wood(s*x,2.01,8.52,3.91,.236,.13);
   for(let j=-2;j<=2;j++){
    const u=s*x+j*.73;
    bar(u,2.01,8.48,u,2.11,8.27,.033,steel);
    if(r()<.49)continue;
    const c=pick(r,[ink,blue,red,0x615548,teal]);
    publicItem('coat',()=>{
    soft(u,1.478,8.235,.46,.91,.249,c,textile);
    ball(u,1.894,8.25,.408,.32,.334,c,textile);
    for(const t of [-1,1])bar(u+t*.17,1.828,8.21,u+t*.266,1.19,8.19,.145,c,textile);
    wood(u,1.452,8.098,.023,.829,.02,steel);
    for(const a of [-1,1])box(u+a*.119,1.277,8.104,.154,.137,.018,c,textile);
    for(let k=0;k<4;k++)bar(u,1.24+k*.136,8.093,u,1.24+k*.136,8.076,.027,ink);
    });
   }
   solid(s*x,8.34,3.97,.59);
   wood(s*x,.691,7.36,3.22,.08,.51,pine);solid(s*x,7.36,3.22,.51);
   for(const u of [-1,1])box(s*x+u*1.36,.44,7.36,.098,.423,.433,teal);
  }
 }
 bar(3.43,2.47,2.83,3.43,2.47,2.969,1.023,ink);
 bar(3.43,2.47,2.97,3.43,2.47,3,.932,ivory);
 for(let i=0;i<12;i++)ball(3.43+.4*Math.sin(i*PI/6),2.47+.4*Math.cos(i*PI/6),3.02,.054,.054,.021,ink);
 clockFace(3.43,2.47,3.05,.92);
 }
 schoolY=0;
 // A straight flight on each storey, with a return corridor on the east.
 zone(17.5,294,17,6);origin();
 box(17.5,.07,294,11,.32,18,0x756b60);
 solid(12.16,294,.32,18);solid(17.5,302.84,11,.32);
 box(12.16,6.6,294,.32,13.2,18,ivory,enamel);
 box(17.5,6.6,302.84,11,13.2,.32,ivory,enamel);
 face(12-.018,6.6,294,18,13.2,whiteC,stone,-Q,0,1,6,5);
 face(17.5,6.6,303.02,11,13.2,whiteC,stone,0,0,1,3.7,5);
 box(17.43,13.22,294,11.52,.38,18.64,ivory);
 box(17.43,13.53,294,11.6,.24,18.85,whiteC,snow);
 for(let k=0;k<3;k++){
  await bootSlice("Школа",.65);
  face(17.38,2.38+4.4*k,303.085,7.36,2.87,0x85969a,glass,0,3,-.54);
  for(const x of [13.68,16.15,18.6,21.08])box(x,2.4+4.4*k,303.11,.14,3.13,.19,ivory);
  for(let i=0;i<5;i++)face(11.942,2.68+k*4.4,287+i*3.48,2.81,2.24,0x899694,glass,-Q,3,-.54);
 }
 box(17.51,8.81,285.17,11.1,8.84,.34,ivory);solid(17.51,285.17,11.1,.34,4.39,9);
 face(17.5,10.96,284.96,11,4.52,whiteC,stone,PI,0,1,4,2);
 zone(17.5,294,18,7);group.school=true;origin();
 for(let k=0;k<3;k++){
  await bootSlice("Школа",.65);
  const h=k*4.4,F=h+.24;
  function landing(x,z,w,d){
   box(x,F-.134,z,w,.25,d,ivory);
   floor(x,F,z,w,d,whiteC,tile,w/3.24,d/3);
  }
  landing(19.7875,294,6.775,18);
  landing(14.2,288,4.4,6);landing(14.2,301,4.4,4);
  if(!k)landing(14.2,295,4.4,8);
  for(const z of [288.4,294,300.55]){
   box(19.48,F+3.69,z,2.67,.16,.51,steel);
   box(19.48,F+3.58,z,2.46,.079,.35,ivory,tube);
  }
  for(const z of [288.6,300.72])face(12.38,F+2.01,z,2.58,2.53,0x849498,glass,Q,3,.78);
  local(22.912,291.15,-Q,()=>{
   // The hall wall already supplies the plaster behind this trim.
   box(0,F+.68,.057,12.3,1.36,.06,teal,enamel);
   wood(0,F+1.38,.094,12.3,.089,.057);
  });
  sign(22.83,F+1.83,290,2.63,.88,'ЭТАЖ  '+(k+1),'#28615a','#ffedc5',-Q);
  sign(19.32,F+2.75,302.58,5.04,.59,k?'КАБИНЕТЫ  ←':'←  ВЫХОД','#26565a','#ffe8b6',PI);
  sign(19.47,F+3.32,k?285.38:285.08,5,.57,k?'ЛЕСТНИЦА':'СПОРТЗАЛ   •   БАССЕЙН','#245451','#ffedc4');
  if(k<2){
   for(let j=0;j<24;j++){
    const y=F+(j+1)*4.4/24,z=299-(j+.5)/3;
    box(14.36,y-.127,z+.006,4.08,.254,.332,0xafa79a);
    box(14.36,y+.007,z+.138,4.08,.018,.046,teal);
    if(!(j%2))bar(16.29,y,z,16.29,y+.96,z,.045,teal);
   }
   for(const x of [12.49,16.29])bar(x,F+.98,299,x,F+5.38,291,.096,oak);
  }
  if(k===2){
   bar(16.29,F,291,16.29,F+1,291,.054,teal);
   for(let i=0;i<32;i++)bar(16.29,F-.21,291+i*.25,16.29,F+1,291+i*.25,.043,teal);
   bar(16.29,F+1,291,16.29,F+1,299,.09,oak);
   for(let i=0;i<16;i++)bar(12.44+i*.25,F,299,12.44+i*.25,F+1,299,.045,teal);
   bar(12.36,F+1,299,16.29,F+1,299,.09,oak);
   solid(14.35,299,4.1,.12,F-.35,1.58);
  }
 }
 solid(16.36,295,.16,8.04);
 box(14.31,2.29,291,4.13,4.09,.16,teal);solid(14.31,291,4.13,.16,0,4.36);
 // Rear sports block, with a gallery linking the two halls.
 zone(30,271.5,26,4);
 const aqua=0x428c98,navy=0x21465d;
 function sportsWall(w){
  solid(0,0,w,.34);
  box(0,4.25,0,w,8.5,.34,ivory,enamel);
  face(0,4.25,.193,w,8.5,whiteC,stone,0,0,1,w/3,3);
  box(0,1.44,-.18,w,2.82,.06,aqua,enamel);
  for(let x=-w/2+1.5;x<w/2;x+=3){
   face(x,5.56,.248,2.57,3.63,0x849991,glass,0,3,-.54);
   face(x,5.56,-.224,2.57,3.63,0xb7d2d7,glass,PI,3,.83);
   box(x,3.7,-.26,2.73,.14,.35,ivory);
   box(x-1.48,4.19,.259,.26,8.4,.28,ivory);
  }
 }
 local(0,-13.33,PI,()=>sportsWall(36));
 for(const s of [-1,1])local(s*17.83,0,s*Q,()=>sportsWall(27));
 box(0,8.51,0,36.57,.33,27.29,ivory);
 box(0,8.78,0,36.69,.23,27.45,whiteC,snow);
 zone(30,271.5,26,4);group.school=true;origin();
 box(30,4.22,269.53,.29,8.44,23.06,ivory);solid(30,269.53,.29,23.06);
 box(30,6.36,284.72,36,4.24,.32,ivory);
 box(30,4.215,282.68,36, .23,4.65,ivory);
 floor(30,.24,283,36,4,whiteC,tile,12,1);
 for(const [x,w] of [[15,6],[34.55,26.9]]){
  await bootSlice("Школа",.65);
  box(x,2.22,284.64,w,4.42,.77,ivory);solid(x,284.64,w,.77);
 }
 box(19.55,3.65,284.64,3.1,1.1,.77,ivory);
 sign(19.55,3.53,284.22,3,.56,'К ШКОЛЕ','#245451','#ffebc5',PI);
 for(const x of [15,20,25,30,35,40,45])box(x,3.93,282.55,2.31,.1,.38,ivory,tube);
 for(const X of [21,39])local(X,269.5,0,()=>{
  for(const s of [-1,1]){
   box(s*5.45,4.2,11.35,7.1,8.4,.3,ivory);solid(s*5.45,11.35,7.1,.31);
   box(s*5.45,1.27,11.53,7.09,2.52,.09,teal);
   wood(s*1.89,1.73,11.35,.16,3.2,.41);
  }
  box(0,5.76,11.35,3.8,5.27,.3,ivory);
  sign(0,3.56,11.54,3.78,.621,X===21?'СПОРТЗАЛ':'БАССЕЙН','#235366','#ffefcc');
  for(const z of [-8,-4,0,4,8]){
   box(0,7.96,z,18,.61,.27,steel);
   for(const x of [-5,0,5]){
    for(const s of [-1,1])bar(x+s,7.86,z,x+s,7.26,z,.035,ink);
    box(x,7.24,z,2.56,.14,.61,ivory);box(x,7.13,z,2.43,.088,.54,whiteC,tube);
   }
  }
 });
 const court=material(paint(1024,1280,(g,w,h)=>{
  const R=rng('gymnasium');rect(g,'#674321',0,0,w,h);
  for(let i=0;i<80;i++)for(let j=-1;j<10;j++)
   rect(g,pick(R,['#c88847','#ce9355','#bd8146','#d19a61']),i*12.8,j*137+(i%3)*45,12.25,136);
  const c='#fff5c9';g.strokeStyle=c;g.lineWidth=6;
  g.strokeRect(146,92,732,1096);line(g,c,6,146,640,878,640);
  for(const z of [92,1188]){
   g.save();g.translate(512,z);if(z>640)g.scale(1,-1);
   rect(g,'#853b29a0',-129,0,258,275);g.strokeRect(-129,0,258,275);
   for(const [y,d] of [[275,99],[58,306]]){
    g.beginPath();g.arc(0,y,d,0,d===99?TAU:PI);g.stroke();
   }g.restore();
  }
  g.beginPath();g.arc(512,640,99,0,TAU);g.stroke();grain(g,R,29);
 },false),'COURT');
 local(21,269.5,0,()=>{
  floor(0,.24,0,17.74,23,whiteC,court);
  town.doors.push(gymTrainer);
  const hoop=new T.TorusGeometry(.298,.026,7,28);
  for(const s of [-1,1]){
   const z=s*8.83;
   box(0,3.98,z,2.52,1.61,.12,ivory,enamel);
   for(const a of [-1,1]){
    box(a*.47,3.75,z-s*.076,.052,.75,.03,red);
    box(0,3.75+a*.35,z-s*.077,.97,.05,.03,red);
    bar(a*.85,4.35,z,a*.85,6.41,s*11.19,.079,teal);
   }
   put(hoop,iron,0xd6461c,0,3.36,z-s*.38,1,1,1,0,Q);
   bar(0,3.36,z,0,3.36,z-s*.1,.074,red);
   for(let j=0;j<12;j++)for(const a of [-1,1]){
    const t=j*PI/6;
    bar(.29*Math.cos(t),3.36,z-s*.38+.29*Math.sin(t),.19*Math.cos(t+a*.6),2.92,z-s*.38+.19*Math.sin(t+a*.6),.012,whiteC);
   }
  }
  for(let j=-3;j<=3;j++){
   const z=j*1.72;
   for(const s of [-1,1])wood(-8.52,1.99,z+s*.747,.23,3.57,.087,pine);
   for(let k=0;k<12;k++)bar(-8.44,.55+k*.269,z-.76,-8.44,.55+k*.269,z+.76,.061,pine);
  }
  solid(-8.51,0,.4,12);
  for(const z of [-6,-2,2,6]){
   soft(8.44,1.36,z,.48,2.29,3.95,blue,enamel);solid(8.44,z,.55,4);
   wood(7.43,.68,z,.49,.11,3.32,pine);solid(7.43,z,.55,3.32);
   for(const u of [-1,1])box(7.43,.45,z+u*1.22,.42,.42,.099,teal);
  }
  sign(8.81,4.69,0,11.3,.99,'БЫСТРЕЕ   •   ВЫШЕ   •   СИЛЬНЕЕ','#9d3925','#ffefcc',-Q);
  for(let i=0;i<4;i++)publicItem('basketball',()=>{
   const z=-7+i*.41;
   ball(6.6,.416,z,.35,.35,.35,0xbd531c);
   for(const a of [0,Q])ring(6.6,.416,z,.345,.345,ink,0,a);
   ring(6.6,.416,z,.345,.345,ink,Q);
  });
 });
 const ceramic=material(fineSurface(256,(g,w,h)=>{
  rect(g,'#657c80',0,0,w,h);
  for(let j=0;j<8;j++)for(let i=0;i<8;i++)rect(g,pick(r,['#cde1d6','#ccded7','#b2d1cd']),i*32,j*32,30.6,30.6);
  grain(g,r,17);
 }),'POOLTILE');
 const water=material(fleck,'POOLWATER');
 local(39,269.5,0,()=>{
  for(const s of [-1,1]){
   floor(s*7.19,.24,0,3.38,23,whiteC,ceramic,2,14);
   floor(0,.24,s*10.25,11,2.5,whiteC,ceramic,7,1.5);
   box(s*5.56,.199,0,.25,.19,18.42,ivory,enamel);
   box(0,.201,s*9.09,11.29,.19,.25,ivory,enamel);
   if(s<0)box(0,1.04,s*11.154,17.56,1.58,.076,aqua,enamel);
  }
  // The deck is walkable around all four sides. The basin is out of bounds.
  solid(0,0,10.96,17.97);
  floor(0,.139,0,11.05,18.14,whiteC,water);
  for(let i=-1;i<=1;i++)for(let j=0;j<90;j++){
   const z=j*.2-8.9;
   bar(i*2.75,.163,z-.097,i*2.75,.163,z+.097,.116,j%6<3?whiteC:Math.abs(z)>6?red:blue);
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*2.75;
   box(x,.49,-9.41,.57,.53,.58,ivory);box(x,.8,-9.38,.8,.123,.78,blue);
   sign(x,.49,-9.1,.39,.39,''+(i+1),'#f1eec9','#163859');solid(x,-9.41,.79,.78);
  }
  for(const s of [-1,1])for(const z of [6.8,7.44]){
   bar(s*5.96,.21,z,s*5.96,.9,z,.054,steel);
   bar(s*5.96,.9,z,s*5.28,.9,z,.054,steel);
   bar(s*5.28,.9,z,s*5.28,.1,z,.054,steel);
  }
  sign(0,3.257,-11.12,8.52,.767,'ПЛАВАТЕЛЬНЫЙ БАССЕЙН','#22617b','#ffefcc');
  for(let j=-3;j<=3;j++){
   box(8.64,1.38,j*2.5,.32,2.35,2.49,aqua,enamel);
   for(let i=-1;i<=1;i++){
    box(8.451,1.38,j*2.5+i*.81,.076,2.21,.765,i?blue:teal,enamel);
    box(8.387,1.38,j*2.5+i*.81+.23,.074,.22,.047,ivory);
   }
  }
  solid(8.52,0,.64,17.5);
 });
}
function inCanteen(x,z){return Math.abs(x+213)<12&&Math.abs(z+250)<8}
function canteen(){
 const r=rng('lunch 1982'),cream=0xefe3c4,teal=0x38766e,oak=0x974821,red=0x962f18,steel=0x999e96;
 const tube=material(fleck,'DAYLIGHT'),screen=material(fleck,'CABINETGLASS');
 const wood=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,millwork);
 const tile=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#756c5b',0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)rect(g,(i+j)%2?'#b8ab8d':'#796e5b',i*48+1,j*48+1,46,46);
  stains(g,r,w,h,152);grain(g,r,38);
 }),'LUNCHTILE');
 zone(-213,-250,19,2);
 solid(0,0,24,16);diningPlot=town.boxes.at(-1);
 for(const s of [-1,1]){solid(0,s*7.86,24,.28);solid(s*11.86,0,.28,16)}
 door(0,.18,7.86,0,'canteen','lunch');
 box(0,.01,0,24,.32,16,0x766c61);
 floor(0,.182,0,23.7,15.7,whiteC,tile,7.5,5);
 box(0,4.35,0,24.5,.34,16.55,cream,enamel);
 box(0,4.57,0,24.83,.15,16.86,metal);
 box(0,4.69,0,24.84,.103,16.87,whiteC,snow);
 function wall(w){
  box(0,2.1,0,w,4.2,.28,cream,enamel);
  box(0,.9,-.15,w,1.43,.04,teal,enamel);wood(0,1.62,-.18,w,.069,.074);
  for(let i=0;i<w/2;i++)face(1+i*2-w/2,2.1,.153,1.982,4.2,0xb6ab92,panels,0,i%9);
  box(0,.45,.16,w,.9,.085,teal);
 }
 local(0,-7.86,PI,()=>wall(24));
 for(const s of [-1,1]){
  local(s*11.86,0,s*Q,()=>wall(16));
  box(s*6.57,.51,7.86,10.86,1.02,.29,teal);
  box(s*6.57,1.04,7.86,10.86,.09,.55,cream);
  for(let i=0;i<5;i++){
   const x=s*(2.25+i*2.15);
   shopPane(x,2.12,7.86,2.15,2.14,2+i*3);
   wood(x,2.69,7.86,2.15,.064,.13,cream);
   wood(x,2.1,7.86,.064,2.2,.13,cream);
   wood(x+s*1.075,2.1,7.86,.16,2.26,.33,cream);
   if(i%2===0)plant(x,7.67,1.09);
  }
  wood(s*1.14,1.63,7.86,.23,3.26,.42,oak);
  wood(s*.51,1.56,7.86,1.01,2.86,.16);
  for(const a of [-1,1]){
   wood(s*.51,1.9,7.96+a*.103-.1,.77,1.59,.04,0x3d4b44);
   bar(s*.159,1.05,7.86+a*.165,s*.159,1.55,7.86+a*.165,.048,steel);
   for(const y of [1.05,1.55])bar(s*.159,y,7.86+a*.165,s*.159,y,7.86,.046,steel);
  }
  bar(s*2.53,3.57,8,s*2.53,2.92,10.08,.055,metal);
 }
 box(0,3.75,7.86,24,1.13,.37,cream,enamel);
 wood(0,3.064,7.86,2.14,.28,.23);
 sign(0,3.04,7.726,1.14,.24,'ВЫХОД','#255346','#f7edcf',PI);
 box(0,2.94,9.13,5.64,.18,2.38,teal);box(0,3.08,9.2,5.64,.103,2.22,whiteC,snow);
 box(0,.067,9.24,5.8,.23,2.5,0xa69b8a,curbstone);
 box(0,3.91,8.17,11.3,1.34,.27,red);
 const name=material(paint(1536,192,(g,w,h)=>{
  rect(g,'#8a301e',0,0,w,h);g.fillStyle='#ffedbe';g.textAlign='center';g.font='bold 159px Arial';
  g.fillText('С Т О Л О В А Я',w/2,152,w-60);stains(g,r,w,h,127);grain(g,r,26);
 },false),'FASCIA');
 face(0,3.91,8.32,11.18,1.29,whiteC,name);
 for(let i=-5;i<=5;i++)for(const s of [-1,1])box(s*8.83+i*.52,3.74,8.065,.23,.78,.062,i%2?teal:oak);
 for(const x of [-8,-4,0,4,8])for(const z of [-5,0,5]){
  for(const s of [-1,1])bar(x+s*.88,4.18,z,x+s*.88,3.67,z,.022,metal);
  box(x,3.63,z,2.27,.1,.4,cream,enamel);
  for(const s of [-1,1])bar(x-1.05,3.54,z+s*.1,x+1.05,3.54,z+s*.1,.065,whiteC,tube);
 }
 // Serving line, bain-marie, glass guard, trays and kompot.
 solid(0,-4,18,1.43);counterTop(1.295);
 box(0,.69,-4,18,1.02,1.05,teal,enamel);
 for(let i=-8;i<=8;i++)wood(i*1.04,.69,-3.46,.98,.84,.05,cream);
 box(0,1.24,-4,18.16,.11,1.22,steel,enamel);
 for(let j=0;j<3;j++)bar(-9,1.12,-3.38+j*.115,9,1.12,-3.38+j*.115,.043,steel);
 for(let i=-3;i<=3;i++){
  const x=i*2;
  bar(x,1.28,-3.52,x,1.92,-3.52,.04,metal);
  box(x,1.94,-3.89,2,.07,.87,steel);
  if(i<3)face(x+1,1.61,-3.52,1.98,.61,whiteC,screen);
  if(i<2)for(let j=0;j<2;j++){
   publicItem('tray',()=>{
   soft(x+.51+j*.94,1.36,-4.06,.83,.15,.68,steel,enamel);
   box(x+.51+j*.94,1.439,-4.06,.77,.02,.61,pick(r,[0x9e461a,0xe3bd72,0x733018,0xa0824a]));
   });
  }
 }
 function drink(x,y,z){publicItem('mug',()=>chinaCup(x,y,z,cream,0x862818,teal),['Компот','Kompot'])}
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)drink(4.62+i*.17,1.3,-4.28+j*.21);
 for(let i=0;i<12;i++)publicItem('tray',()=>soft(-7.23,1.32+i*.035,-4,.71,.031,.48,oak,enamel));
 publicItem('register',()=>{
 soft(7.21,1.47,-4,.72,.36,.57,cream,enamel);
 for(let j=-2;j<=2;j++)cyl(7.21+j*.082,1.669,-3.85,.049,.043,j===2?red:ink);
 sign(7.21,1.52,-3.705,.46,.153,'0  0  0','#192c25','#ffe4ac');
 });
 for(const s of [-1,1]){
  box(s*6,.72,-7.16,9,1.08,.98,cream,enamel);box(s*6,1.28,-7.16,9.03,.07,1.06,steel);
  for(let i=0;i<4;i++){
   const x=s*(3+i*1.74);publicItem('pot',()=>{cyl(x,1.58,-7.1,.7,.54,steel,enamel);cyl(x,1.86,-7.1,.75,.05,metal);
   cyl(x,1.92,-7.1,.15,.09,metal);
   for(const u of [-1,1])box(x+u*.36,1.72,-7.1,.11,.058,.176,ink);
   });
  }
 }
 const menu=material(paint(768,512,(g,w,h)=>{
  rect(g,'#233c36',0,0,w,h);g.fillStyle='#efe5ba';g.textAlign='center';g.font='italic bold 75px Georgia';g.fillText('М Е Н Ю',384,85);
  g.font='italic 49px Georgia';g.textAlign='left';
  ['Борщ со сметаной','Котлета с пюре','Гречневая каша','Компот','Хлеб'].forEach((t,i)=>{
   g.fillText(t,43,163+73*i);g.fillText(['0–15','0–32','0–10','0–07','0–02'][i],592,163+73*i);
  });grain(g,r,32);
 },false));
 wood(0,2.64,-7.59,3.93,2.63,.18);face(0,2.64,-7.48,3.76,2.49,whiteC,menu);
 for(const [x,title] of [[-6,'РАЗДАЧА'],[6,'КАССА']])sign(x,2.96,-7.66,2.7,.58,title,'#8a301e','#ffe7b3');
 for(const x of [-8.7,-4.1,4.1,8.7])for(const z of [-.61,2.47,5.56]){
  solid(x,z,2.16,2.06);counterTop(1.013);ao(x,z,3.6,3,.19);
  soft(x,.971,z,2.08,.083,.9,cream,enamel);
  for(const s of [-1,1])for(const a of [-1,1]){
   bar(x+s*.88,.18,z+a*.33,x+s*.88,.94,z+a*.33,.054,metal);
   const X=x+s*.51,Z=z+a*(.76+r()*.13);
   soft(X,.644,Z,.475,.071,.456,oak);
   soft(X,.972,Z+a*.206,.478,.264,.05,oak);
   for(const u of [-1,1])for(const v of [-1,1])
    bar(X+u*.205,.18,Z+v*.195,X+u*.18,v===a?.98:.635,Z+v*.18,.032,metal);
   if(r()<.24){
    publicItem('tray',()=>soft(X,1.031,z+a*.208,.57,.031,.394,teal,enamel));
    publicItem('bowl',()=>{
     put(bowlForm,enamel,whiteC,X-.06,1.047,z+a*.21,.285,.071,.285);
     cyl(X-.06,1.106,z+a*.21,.226,.015,0x943018);
     ball(X-.06,1.115,z+a*.21,.078,.016,.06,cream);
    });
    drink(X+.18,1.048,z+a*.19);
   }
  }
  publicItem('tin',()=>{
   pantryTin(x,1.012,z,.082,.139,whiteC,houseLabels,6);
   cyl(x,1.16,z,.085,.033,steel);
   for(let j=-1;j<2;j++)cyl(x+j*.018,1.177,z,.007,.002,ink);
  });
  publicItem('linen',()=>{wood(x+.14,1.079,z,.171,.143,.075,teal);box(x+.14,1.17,z,.14,.08,.04,cream)},['Салфетки','Napkins']);
 }
}
