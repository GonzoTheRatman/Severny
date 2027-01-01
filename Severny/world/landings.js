// Shared finishes for a подъезд. Separate seeds keep the town layout and
// residents unchanged when details are added to an individual landing.
function entryStyle(b){
 const r=rng('house paint',b.id);
 const [lower,upper,trim,door]=pick(r,[
  [0x52847a,0xf5ebce,0x254c47,0x53746c],
  [0x758eac,0xe7e6d9,0x344c65,0x687a89],
  [0x96a273,0xf1dfbc,0x47543d,0x768272],
  [0xbc8a61,0xf6e8cd,0x663e32,0x945b45],
  [0x709a9c,0xf1e9d8,0x2d515e,0x467582],
  [0xa77368,0xf0dfc7,0x583937,0x87615c]
 ]);
 return {lower,upper,trim,door,tiles:r()<.46,stripe:r()<.6,woodwork:r()<.38,
  rail:pick(r,[0x573223,0x7d4226,0x312c29]),lamp:pick(r,[0xffd998,0xffedc3,0xe2f3e4])};
}

// Metre-based mapping keeps chips small even on the long runs of wall.
function landingSurface(kind){
 const r=rng('landing',kind);
 return material(fineSurface(320,(g,w,h)=>{
  rect(g,'#f1efe9',0,0,w,h);
  if(kind==='lime'||kind==='worn'){
   for(let i=0;i<650;i++)dot(g,i%2?'#73664808':'#ffffff21',r()*w,r()*h,2+r()*22);
   for(let i=0;i<(kind==='worn'?56:14);i++){
    const x=r()*w,y=r()*h;
    for(let j=0;j<9;j++){
     const a=x+r()*7,b=y+r()*5;
     dot(g,'#5c4d3877',a,b,1.3*r());dot(g,'#fff5d18a',a,b+.6,r());
    }
   }
  }else{
   if(kind==='ceramic')for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=i*40,y=j*40;
    rect(g,'#666057',x,y,40,40);
    rect(g,(i+j)%2?'#baada0':'#efe7d4',x+.6,y+.6,38.8,38.8);
    line(g,'#fff9',.7,x+1,y+39,x+1,y+1,x+39,y+1);
   }
   for(let i=0;i<(kind==='ceramic'?900:9200);i++){
    const x=r()*w,y=r()*h;
    g.save();g.translate(x,y);g.rotate(r()*PI);
    rect(g,pick(r,['#52493966','#fffef0ba','#938c8299','#a496865e']),0,0,.4+r()*2,.4+r()*1.35);g.restore();
   }
   for(let i=0;i<75;i++){
    const x=r()*w,y=r()*h;
    line(g,'#48382e2b',.5,x,y,x+2+r()*10,y+r()*4);
   }
  }
  grain(g,r,kind==='lime'?14:24);
 }),'LANDING');
}
const stairFinish={};
function landingMaterial(kind){return stairFinish[kind]??=landingSurface(kind)}

// One shared sheet per notice set, including the little tear-off phone numbers.
function houseNotices(n){
 const key='board'+n;
 return stairFinish[key]??=material(paint(640,448,g=>{
  const r=rng('notices',n);
  rect(g,'#534132',0,0,640,448);
  rect(g,'#752f22',8,8,624,66);
  g.fillStyle='#ffedbb';g.font='bold 39px Arial';g.textAlign='center';
  g.fillText(['ОБЪЯВЛЕНИЯ','НАШ ДОМ','ЖЭК  •  ОБЪЯВЛЕНИЯ'][n],320,55);
  const notices=[
   ['СУББОТНИК','Сбор у подъезда','в субботу в 9 ч.'],
   ['ВНИМАНИЕ','Проверка газа','с 9 до 17 ч.'],
   ['УБОРКА','График дежурств','по этажам'],
   ['МЕНЯЮ','две комнаты','на квартиру'],
   ['РЕМОНТ','радиоприёмников','и телевизоров'],
   ['ПРОПАЛ КОТ','Рыжий, пушистый','звонить вечером']
  ];
  for(let i=0;i<6;i++){
   const [title,a,b]=notices[(i+n*2)%6];
   g.save();g.translate(110+i%3*208,171+Math.floor(i/3)*176);g.rotate((r()-.5)*.15);
   rect(g,'#22170788',-93,-76,194,163);
   rect(g,pick(r,['#e8d9b8','#ece9da','#c7d7d2','#dfcc98']),-96,-79,192,161);
   dot(g,'#843a24',0,-70,5);
   g.fillStyle=i%2?'#29354a':'#813624';g.font='bold 23px Arial';g.fillText(title,0,-38,177);
   g.font='18px monospace';g.fillStyle='#39332c';g.fillText(a,0,-8,176);g.fillText(b,0,17,176);
   if(i>=3)for(let k=-85;k<90;k+=22){
    line(g,'#483a29',1,k,41,k,82);g.font='12px Arial';g.fillText('☎',k+11,62);
   }else for(let k=0;k<4;k++)rect(g,'#514739',-78,34+k*10,80+r()*75,2);
   g.restore();
  }
  grain(g,r,19);
 },false));
}
function entryDetails(b,e,p){
 box(0,2.81,2.07,3.57,.18,.07,p.trim);
 box(0,2.99,1,3.6,.063,2.17,0xe4e7e6,snow);
 for(const s of [-1,1]){
  bar(s*1.08,1.98,.11,s*1.08,2.67,1.54,.064,p.trim);
  box(s*.707,1.37,.302,.044,2.25,.04,p.trim);
 }
 if(p.woodwork)for(let j=-5;j<=5;j++)box(j*.115,1.29,.296,.009,1.92,.013,0x28251e);
 else for(const y of [.77,1.65])box(0,y,.307,1.38,.058,.042,p.trim);
 box(0,.405,.309,1.36,.27,.035,0x76746c,iron);
 box(1.75,1.49,.104,1.06,.782,.088,wood);
 face(1.75,1.49,.154,.99,.7,whiteC,houseNotices((b.id+e)%3));
}

// The first flat in each entrance and the grid size determine all numbers.
function postBoxes(b,e,p){
 const cols=b.floors===5?5:6,rows=b.floors*2/cols;
 const first=apartment(b,e,1,0).num;
 const key='post'+first+'/'+rows;
 const plate=stairFinish[key]??=material(paint(cols*112,rows*108,g=>{
  const r=rng('letterboxes',key);
  for(let i=0;i<rows*cols;i++){
   const x=i%cols*112,y=Math.floor(i/cols)*108;
   rect(g,'#272723',x,y,112,108);rect(g,'#dadcd7',x+2,y+2,108,104);
   rect(g,'#fff',x+2,y+2,108,3);rect(g,'#16191b',x+15,y+20,82,10);
   rect(g,'#464640',x+16,y+50,43,30);
   g.fillStyle='#ffefcf';g.font='bold 23px Arial';g.textAlign='center';g.fillText(first+i,x+37,y+73);
   dot(g,'#494744',x+88,y+69,10);dot(g,'#cac4b9',x+88,y+69,7);
   rect(g,'#352f27',x+87,y+63,3,11);
   for(let j=0;j<20;j++)rect(g,'#62452c55',x+r()*109,y+r()*105,3,2);
  }
  grain(g,r,22);
 },false));
 local(-2.51,5.23,PI,()=>{
  const r=rng('letters',b.id,e);
  box(0,1.26,0,cols*.38+.04,rows*.36+.04,.32,p.trim);
  face(0,1.26,.163,cols*.38,rows*.36,p.lower,plate);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)if(r()<.24){
   const x=(i-(cols-1)/2)*.38,y=1.36+((rows-1)/2-j)*.36;
   box(x,y+.045,.186,.218,.113,.012,0xf5ebce,plain,0,.24);
   box(x,y+.072,.207,.19,.018,.006,0x645344);
  }
 });
}
function landingDetails(b,e,f,y,p){
 const r=rng('landing details',b.id,e,f);
 if(!f){
  postBoxes(b,e,p);
  box(1.71,1.59,5.34,1.46,1.09,.092,wood);
  face(1.71,1.59,5.287,1.39,.983,whiteC,houseNotices((b.id+e+1)%3),PI);
  box(.54,1.08,5.19,.065,.37,.075,steel);
  box(0,.01,4.91,1.71,.02,.78,0x332e2a);
  for(let j=0;j<9;j++)box(0,.024,4.59+j*.08,1.65,.01,.024,0x605349);
 }else{
  // Tenant belongings against the back wall, clear of the salvage shelf.
  const choice=Math.floor(r()*5);
  if(choice===0){
   for(const s of [-1,1]){
    const x=-2.51+s*.11;
    bar(x,.06+y,5.12,x+.28,y+1.79,5.31,.102,s>0?0x933e2c:wood);
    bar(x+.28,y+1.79,5.31,x+.31,y+1.91,5.205,.091,wood);
    box(x+.13,y+.85,5.18,.093,.21,.115,metal);
   }
  }else if(choice===1){
   box(-2.43,y+.68,5.16,1.21,.06,.47,wood);
   for(const s of [-1,1])bar(-2.43+s*.46,y+.31,5.39,-2.43+s*.46,y+.65,4.99,.034);
   plant(-2.57,5.14,y+.71);
   cyl(-2.04,y+.845,5.19,.16,.27,0xafbdad);
  }else if(choice===2){
   box(-2.45,y+1.31,5.32,.93,1.1,.14,0x687075,iron);
   box(-2.45,y+1.31,5.24,.84,1,.05,0x99978a);
   sign(-2.45,y+1.47,5.203,.48,.166,'220 В','#efd066','#332824',PI);
   for(const s of [-1,1])cyl(-2.45+s*.29,y+2.28,5.32,.036,1.21,metal);
  }else if(choice===3){
   box(-2.45,y+1.53,5.35,1.15,.85,.08,p.trim);
   face(-2.45,y+1.53,5.3,1.08,.76,whiteC,houseNotices(f%3),PI);
  }
 }
 if(f===b.floors-1)return;
 const Y=y+b.level/2;
 // Sill, painted wood muntins, heating riser and a sectional radiator.
 for(const x of [-1.17,-.37,.37,1.17])box(x,Y+1.45,-5.31,.063,1.54,.104,0xe5dcc4);
 for(const h of [.72,1.74,2.18])box(0,Y+h,-5.31,2.4,.064,.107,0xe5dcc4);
 box(0,Y+.73,-5.22,2.58,.08,.381,0xccc1a9);
 const s=b.id%2?1:-1;
 cyl(s*1.78,Y,-5.21,.066,b.level,0xcabda6);
 for(let i=0;i<7;i++)box(s*1.86,Y+.42,-4.88+i*.127,.184,.62,.096,0xc4baa6,iron);
 for(const h of [.16,.68])bar(s*1.8,Y+h,-5.23,s*1.86,Y+h,-4.05,.05,0xb1a797);
 if(r()<.34)plant((r()-.5)*1.95,-5.16,Y+.77);
 else if(r()<.45){
  cyl(.81,Y+.8,-5.16,.19,.067,0x6a624f);
  cyl(.81,Y+.838,-5.16,.156,.012,0x3e3731);
  box(.84,Y+.854,-5.16,.083,.018,.019,0xedc589,plain,.7);
 }
}

// In local wall coordinates both flights rise from left to right. Shear the
// painted lower band to follow the steps without stretching the plaster.
const paintBands=new Map();
function stairPaint(s,y,H,p,plaster){
 if(!paintBands.has(H)){
  const g=new T.PlaneGeometry(3.7,1.35),v=g.attributes.position;
  for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)+v.getX(i)*H/7.4);
  paintBands.set(H,g);
 }
 const x=s*1.958,Y=y+H/2;
 put(paintBands.get(H),plaster,p.lower,x,Y+s*H/4+.675,-.35,1,1,1,-s*Q);
 face(x,Y+.675,-3.85,3.3,1.35,p.lower,plaster,-s*Q);
 if(p.stripe){
  bar(x,Y+1.35,-2.2,x,Y+s*H/2+1.35,1.5,.044,p.trim);
  bar(x,Y+1.35,-5.4,x,Y+1.35,-2.2,.044,p.trim);
 }
}
