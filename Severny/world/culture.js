// House of Culture. Its local +Z faces west towards the avenue.
let hallReserve;
function inHall(x,z){return Math.abs(z-119)<17&&Math.abs(x-38)<11}
function hallLevel(x,z){
 const u=Math.abs(z-119);
 if(inHall(x,z)){
  if(x>=44&&u<10)return 1.53;
  if(u<1.66&&x>=41.9)return .45+.18*Math.min(6,1+Math.floor((x-41.9)/.35));
  return .45;
 }
 if(u<17&&x>=20&&x<=27)return .15*Math.min(3,1+Math.floor((x-20)/.55));
 return 0;
}
async function cultureHall(){
 const r=rng('cinema 1964'),cream=0xe7d8b7,plaster=0xc99d71,stone=0x938b81,
 gold=0xc69848,ochre=0x916631,oak=0x693e29,walnut=0x49271c,red=0x8e2020,ink=0x251e1a;
 const lamp=material(white,'SCONCE');
 const aged=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#f1ebe2',0,0,w,h);stains(g,r,w,h,94);
  for(let j=0;j<90;j++)rect(g,'#4832250b',r()*w,0,1+r()*6,r()*157);
  grain(g,r,46);
 }),'STUCCO');
 function slab(x,y,z,w,h,d,c=cream){put(cube,aged,c,x,y,z,w,h,d,0,0,0,1,Math.max(w,d)*.33,h*.33)}
 function board(x,y,z,w,h,d,c=oak){box(x,y,z,w,h,d,c,millwork)}
 function globe(x,y,z,w,h=w){put(round,lamp,ivory,x,y,z,w,h,w)}
 const ivory=0xffdb96;
 zone(38,119,30,5);origin(38,119,-Q);
 solid(0,0,34,22);hallReserve=town.boxes.at(-1);
 solid(0,14.4,34,7.2);const porch=town.boxes.at(-1);hallReserve.porch=porch;
 for(let j=0;j<3;j++)slab(0,.15*j+.05,14.4-.275*j,34.06-.02*j,.2,7.2-.55*j,stone);
 slab(0,.16,0,34,.57,22,stone);
 for(const s of [-1,1]){
  await bootSlice("Дом культуры",.65);
  slab(s*16.83,5,0,.34,10,22,plaster);solid(s*16.83,0,.34,22);
  local(s*17.03,0,s*Q,()=>{
   for(let i=-3;i<=3;i++){
    const x=i*3;
    slab(x,4.99,.034,2.96,9.98,.125,plaster);
    slab(x,5.51,.114,1.98,5.68,.17,cream);
    face(x,5.53,.253,1.76,5.42,0x738389,glass,0,2,-.61);
    for(const dx of [-.31,.31])slab(x+dx,5.5,.282,.065,5.39,.11);
    for(let k=-1;k<=1;k++)slab(x,5.5+1.35*k,.282,1.81,.08,.113);
    slab(x,2.78,.26,2.21,.153,.54,stone);
   }
   for(const t of [-1,1]){
    bar(t*10.4,.51,.34,t*10.4,10.03,.34,.166,metal);
    bar(t*10.4,.51,.34,t*10.4,.19,.68,.166,metal);
   }
   slab(0,.64,.06,22,1.28,.31,stone);
  });
 }
 for(const s of [-1,1]){
  await bootSlice("Дом культуры",.65);
  solid(0,s*10.84,33.6,.32);
  slab(0,5,s*10.84,33.34,10,.32,plaster);
  for(let j=-5;j<=5;j++)slab(j*3,5,s*11.05,2.977,9.85,.13,plaster);
  slab(0,.86,s*11.1,34.03,1.72,.23,stone);
 }
 slab(0,10.02,0,34.72,.46,22.64,cream);
 box(0,10.33,0,34.84,.19,22.76,whiteC,snow);
 for(let j=-4;j<=4;j++){
  await bootSlice("Дом культуры",.65);
  const x=j*3.65;
  slab(x,6.69,11.17,2.6,4.14,.29,cream);
  face(x,6.69,11.378,2.32,3.91,0x716765,glass,0,4,-.34);
  for(const u of [-.392,.392])slab(x+u,6.69,11.4,.079,3.94,.113);
  for(const y of [5.98,7.42])slab(x,y,11.4,2.34,.075,.123);
  slab(x,4.65,11.33,2.86,.158,.56,cream);
 }
 // Recessed doors, brass rails and ticket posters.
 function doors(z,a){
  local(0,z,a,()=>{
   board(0,2.09,0,4.27,3.39,.16,walnut);
   for(const s of [-1,1]){
    slab(s*2.15,2.136,.09,.19,3.43,.34);
    for(let i=0;i<2;i++){
     const x=s*(.496+i*.995);
     board(x,1.862,.117,.962,2.808,.1,oak);
     box(x,2.21,.184,.753,1.797,.07,0x263336);
     for(const y of [1.84,2.572])board(x,y,.228,.77,.061,.068);
     board(x,.895,.179,.734,.56,.056,walnut);
     box(x,.59,.22,.932,.204,.043,ochre);
    }
    bar(s*.178,1.37,.35,s*.178,1.955,.35,.052,gold);
    for(const y of [1.37,1.955])bar(s*.178,y,.16,s*.178,y,.35,.042,gold);
   }
   slab(0,3.88,.08,4.76,.225,.59);
   sign(0,3.535,.111,1.48,.372,a?'ВЫХОД':'ВХОД','#214438','#fff2c5');
  });
 }
 doors(11.18,0);doors(10.65,PI);
 door(0,.45,10.98,0,'culture','auditorium');
 for(const s of [-1,1]){
  await bootSlice("Дом культуры",.65);
  for(let j=0;j<4;j++){
   const x=s*(2.37+j*4.32),z=14.32;
   solid(x,z,1.55,1.55);
   slab(x,.689,z,1.58,.478,1.58,stone);
   cyl(x,1.01,z,1.41,.2,cream);
   cyl(x,4.68,z,1.076,7.26,cream,aged);
   for(let k=0;k<16;k++)cyl(x+.518*Math.cos(k*PI/8),4.74,z+.518*Math.sin(k*PI/8),.079,6.88,cream);
   for(const [y,w] of [[1.24,1.235],[8.18,1.22],[8.35,1.42]])cyl(x,y,z,w,.16,cream);
   slab(x,8.52,z,1.62,.224,1.62);
  }
  for(const x of [3.18,7.83,12.12]){
   bar(s*x,2.91,11.1,s*x,2.91,11.69,.097,ochre);
   globe(s*x,3.09,11.69,.411);
  }
  light(s*3.18,3.22,12,6);
  for(const j of [0,1]){
   const x=s*(4.71+j*5.61);
   const poster=material(paint(384,576,(g,w,h)=>{
    const C=j?'#224648':'#a02d23',Y='#f4ce82';
    rect(g,'#e5d6af',0,0,w,h);rect(g,C,12,12,360,552);
    dot(g,Y,190,228,124);
    for(let i=0;i<7;i++)line(g,'#302b29',8,20,280+i*12,366,187+i*12);
    g.font='bold 231px Georgia';g.textAlign='center';g.fillStyle='#261e1d';g.fillText('♫',190,302);
    g.fillStyle='#ffebc5';g.font='bold 59px Arial';g.fillText(j?'ТАНЦЫ':'КОНЦЕРТ',192,437,338);
    g.font='bold 34px Arial';g.fillText(j?'СУББОТА  19.00':'ХОР  •  18.00',192,511);
    stains(g,r,w,h,80);grain(g,r,38);
   },false),'PLAYBILL');
   board(x,2.48,11.26,1.84,2.61,.12);
   face(x,2.48,11.332,1.67,2.44,whiteC,poster);
   slab(x,3.88,11.34,2.05,.112,.56);
  }
 }
 slab(0,9.406,13.56,34.3,1.62,5.74);
 slab(0,8.684,13.55,34.6,.277,6.08,stone);
 slab(0,10.27,13.55,34.97,.25,6.24,stone);
 box(0,10.46,13.55,35.04,.16,6.32,whiteC,snow);
 const title=material(paint(2048,160,(g,w,h)=>{
  rect(g,'#80291f',0,0,w,h);rect(g,'#d7ad68',9,7,w-18,5);rect(g,'#d7ad68',9,h-12,w-18,5);
  g.textAlign='center';g.font='bold 121px Arial';g.fillStyle='#f8e6ae';g.fillText('Д О М   К У Л Ь Т У Р Ы',1024,124,1930);grain(g,r,36);
 },false),'FASCIA');
 face(0,9.458,16.445,19.77,1.283,whiteC,title);
 for(const s of [-1,1])for(let i=0;i<14;i++)slab(s*(10.42+i*.46),9.46,16.494,.234,1.23,.17);
 // The opaque shell hides the auditorium until the threshold is crossed.
 zone(38,119,22,5);group.auditorium=true;origin(38,119,-Q);
 const parquet=material(fineSurface(512,(g,w,h)=>{
  for(let j=0;j<24;j++)for(let k=-1;k<4;k++){
   let x=k*128+(j%3)*42,y=j*512/24;
   rect(g,'#402515',x,y,128,22);
   rect(g,pick(r,['#a27548','#97633b','#895732','#b18255']),x+1,y+1,127,20);
   for(let i=0;i<8;i++)rect(g,'#33150920',x+r()*52,y+2+r()*17,56+r()*19,.78);
  }
  grain(g,r,33);
 }),'PARQUET');
 floor(0,.45,0,33.6,21.64,whiteC,parquet,9,6);
 floor(0,.463,2.85,1.98,15.46,red,textile,2,12);
 for(const s of [-1,1]){
  await bootSlice("Дом культуры",.65);
  for(const x of [.86,.91])floor(s*x,.469,2.85,.025,15.46,gold);
  for(let j=0;j<9;j++){
   const z=j*2.25-8.98;
   board(s*16.56,1.378,z,.2,1.87,2.23);
   slab(s*16.46,5.57,z,.36,6.55,2.143,cream);
   slab(s*16.19,5.1,z-1.11,.48,8.93,.19,plaster);
  }
  board(s*16.17,2.346,0,.51,.16,21.22,walnut);
  for(let i=0;i<4;i++){
   const z=-3.4+i*4.48;
   box(s*16.14,4.39,z,.36,1.61,.64,ochre);
   globe(s*15.88,4.49,z,.342,1.13);
  }
  board(s*9.39,1.42,10.55,14.23,1.94,.19);
  for(let i=0;i<6;i++)board(s*(3+i*2.46),5.58,10.56,1.84,1.02,.16,walnut);
 }
 for(let j=0;j<=4;j++)slab(0,9.46,j*4.44-8.88,33.3,.73,.445);
 // Velvet-upholstered tip-up chairs in four banks with continuous aisles.
 const cushion=filleted(.14,.16,.28,.024,5);
 for(const s of [-1,1])for(let row=0;row<9;row++){
  await bootSlice("Дом культуры",.65);
  const z=-2.46+row*1.287;
  for(const start of [1.61,8.95]){
   const n=start<2?7:8,mid=start+(n-1)*.418;
   solid(s*mid,z,n*.836,.592);counterTop(1.0);
   ao(s*mid,z,n*1.1,1.57,.48,.94);
   for(let k=0;k<n;k++){
    const x=s*(start+k*.836),c=pick(r,[0x872024,0x932c29,0x762024,0x842025]);
    board(x,1.13,z+.247,.746,.748,.073,walnut);
    put(cushion,textile,c,x,1.217,z+.206,.694,.703,.124,0,-.077);
    put(cushion,textile,c,x,.923,z-.066,.701,.151,.548);
    board(x,.826,z-.035,.712,.09,.537);
    if(k===0&&row%3===0)publicItem('journal',()=>local(x,-.094+z,s*.22,()=>{
     box(0,1.007,0,.188,.014,.254,cream);
     put(quad,prints,whiteC,0,1.015,0,.182,.248,1,0,-Q,row===0?64:row===3?71:14);
    }),['Программа','Theatre programme']);
    if(k===n-1&&row===4)publicItem('hat',()=>{
     cyl(x,1.018,z-.07,.362,.024,0x443630);
     ball(x,1.068,z-.07,.279,.161,.267,0x58463a);
     cyl(x,1.054,z-.07,.283,.032,ink);
    });
    for(const u of k?[.408]:[-.408,.408]){
     const X=x+s*u;
     box(X,.808,z,.058,.714,.15,ink);
     board(X,1.149,z,.115,.077,.655);
    }
   }
  }
 }

 // Raised timber stage, six central treads and brass nosings.
 board(0,.965,-8.32,20,1.076,4.64,walnut);
 floor(0,1.53,-8.32,20,4.64,whiteC,parquet,5,1.3);
 for(let i=0;i<6;i++){
  await bootSlice("Дом культуры",.65);
  const y=.63+i*.18,z=-4.075-i*.35;
  board(0,(y+.45)/2,z,3.32,y-.45,.351);
  box(0,y-.017,z+.175,3.32,.036,.023,gold);
 }
 for(const s of [-1,1]){
  await bootSlice("Дом культуры",.65);
  solid(s*5.83,-6.04,8.34,.12);
  solid(s*9.98,-8.32,.1,4.64);
  board(s*5.83,1.46,-5.985,8.33,.125,.13);
  for(let i=0;i<25;i++)board(s*(1.9+i*.323),.953,-5.974,.128,.86,.09);
  slab(s*13.24,5.08,-6.36,6.83,9.33,.68,plaster);
  solid(s*13.24,-6.36,6.83,.68);
  slab(s*9.52,5.01,-6.36,.63,9.12,.92);
  box(s*9.214,5.18,-5.854,.109,8.56,.092,gold);
  box(s*12.69,5.24,-5.79,1.58,2.77,.57,ink);
  for(const y of [4.72,5.84]){
   cyl(s*12.69,y,-5.464,1.11,.095,0x423e38,plain,Q);
   cyl(s*12.69,y,-5.402,.853,.051,ink,plain,Q);
  }
  for(const x of [3.15,5.45,7.88]){
   box(x*s,1.601,-6.22,.715,.159,.3,ink);
   box(x*s,1.69,-6.22,.593,.058,.176,ivory,lamp);
  }
 }
 slab(0,9.08,-6.4,19.7,1.433,.869);
 box(0,8.45,-5.901,19.56,.139,.173,gold);
 // Gather the fabric in real folds and curve the scalloped valance.
 const velvet=material(textile.uniforms.tex.value,'VELVET');velvet.side=T.DoubleSide;
 function drape(x,z,width,top,bottom,count,swag=false){
  const g=new T.PlaneGeometry(1,1,count*10,20),p=g.attributes.position;
  function point(u,v){
   const fold=Math.cos(u*TAU*count),drop=swag?.865*Math.sin(u*PI):0;
   const hem=bottom-drop+.033*fold;
   return [x+width*(u-.5),hem+(top-hem)*v,z+.156*fold+.043*Math.sin(u*TAU*count*2)+drop*.23];
  }
  for(let i=0;i<p.count;i++)p.setXYZ(i,...point(p.getX(i)+.5,p.getY(i)+.5));
  g.computeVertexNormals();
  put(g,velvet,swag?0xa82320:0x821621,0,0,0,1,1,1,0,0,0,1,width*.66,4);
  if(swag)for(let i=0;i<60;i++)bar(...point(i/60,0),...point((i+1)/60,0),.089,gold);
 }
 drape(0,-10.26,20,9,1.5,35);
 solid(0,-10.26,20,.32);
 for(const s of [-1,1]){
  await bootSlice("Дом культуры",.65);
  drape(s*7.968,-6.73,2.85,8.45,1.52,6);
  solid(s*7.968,-6.73,2.85,.32);
  for(let j=0;j<3;j++)box(s*(6.62+j*.058),4.97,-6.548,.035,6.82,.028,gold);
 }
 for(let i=-1;i<=1;i++)drape(i*6.16,-6.29,6.16,8.45,7.939,12,true);
 // Gilded five-point theatre emblem on the rear curtain.
 const outline=new T.Shape();
 for(let i=0;i<10;i++){
  await bootSlice("Дом культуры",.65);
  const a=i*PI/5,R=i%2?.631:1.415;
  outline[i?'lineTo':'moveTo'](Math.sin(a)*R,Math.cos(a)*R);
 }
 outline.closePath();
 const emblem=new T.ExtrudeGeometry(outline,{depth:.07,bevelThickness:.092,bevelSize:.034,bevelSegments:1});
 put(emblem,plain,0xf0c46a,0,5.01,-9.86,1,1,1);
 for(let i=0;i<36;i++){
  await bootSlice("Дом культуры",.65);
  const a=i*TAU/36,R=i%2?1.86:2.17;
  bar(1.48*Math.sin(a),5.01+1.48*Math.cos(a),-9.83,R*Math.sin(a),5.01+R*Math.cos(a),-9.83,.052,gold);
 }
 // Microphone and an upright piano with an open keyboard.
 cyl(.92,1.57,-7.21,.464,.074,ink);
 cyl(.92,2.266,-7.21,.037,1.45,0xaaa590);
 bar(.92,3,-7.13,.92,3.05,-7.354,.084,ink);
 ball(.92,3.05,-7.356,.109,.124,.136,0xaaa590);
 local(-4.52,-8.5,.32,()=>{
  board(0,2.216,0,2.18,1.371,.587,ink);
  board(0,2.927,0,2.242,.086,.649,walnut);
  board(0,2.286,.432,2.156,.116,.445,ink);
  board(0,2.62,.31,1.98,.43,.05,walnut);
  box(0,2.536,.354,1.87,.018,.037,gold);
  for(let j=0;j<42;j++){
   const x=(j-20.5)*.046;
   box(x,2.367,.479,.044,.045,.321,ivory);
   if(j%7!==2&&j%7!==6&&j<41)box(x+.023,2.408,.408,.029,.052,.21,ink);
  }
  for(const s of [-1,1]){
   board(s*1.022,1.924,.545,.096,.787,.124,walnut);
   board(s*.363,1.795,1.18,.081,.529,.34);
  }
  board(0,2.045,1.18,.95,.131,.418,ink);
  solid(0,.33,2.21,1.11);solid(0,1.18,.959,.437);
 });
 // Rings of frosted globes suspended from brass spokes.
 const ringGeo=new T.TorusGeometry(1.2,.056,6,40);
 for(const x of [-10.36,0,10.36])for(const z of [-1.4,5.13]){
  await bootSlice("Дом культуры",.65);
  cyl(x,8.35,z,.084,2.88,ochre);
  cyl(x,6.99,z,.52,.374,gold);
  put(ringGeo,plain,gold,x,7,z,1,1,1,0,Q);
  for(let i=0;i<12;i++){
   const X=x+Math.sin(i*PI/6)*1.2,Z=z+Math.cos(i*PI/6)*1.2;
   if(i%2===0)bar(x,7.09,z,X,7,Z,.046,gold);
   cyl(X,6.908,Z,.107,.232,gold);
   globe(X,6.706,Z,.263,.352);
  }
  globe(x,6.58,z,.63,.432);
 }
}
