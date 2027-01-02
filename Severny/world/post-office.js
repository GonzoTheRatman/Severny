// District post office. Sorting and loading wings flank the public hall.
function inPost(x,z){return Math.abs(x-121)<22.5&&Math.abs(z+263)<8.5}
async function postOffice(){
 const r=rng('postal district'),blue=0x28455d,cream=0xe0d5b9,brassTrim=0xb48c50,
  slate=0x596567,ink=0x242526,oak=0x905837,walnut=0x563320,stone=0x99978c;
 const lamp=material(fleck,'DAYLIGHT');
 const join=(x,y,z,w,h,d,c=oak)=>box(x,y,z,w,h,d,c,millwork);
 const cast=(x,y,z,w,h,d,c=stone)=>put(cube,materialForStone,c,x,y,z,w,h,d,0,0,0,1,Math.max(w,d)/3,h/3);
 const materialForStone=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#f1ede4',0,0,w,h);stains(g,r,w,h,149);
  for(let i=0;i<110;i++)rect(g,'#3522190c',r()*w,0,2+r()*6,r()*180);
  grain(g,r,79);
 }),'POSTSTONE');
 zone(121,-263,28,5);
 // Keep the original plot reserved for snow, trees and vehicles.
 solid(0,0,45,17);town.boxes.at(-1).postPlot=true;
 cast(0,.09,0,45.12,.41,17.1);
 cast(0,7.88,0,45.89,.52,17.73);
 box(0,8.205,0,45.96,.14,17.8,whiteC,snow);
 for(const side of [-1,1]){
  await bootSlice("Почта",.65);
  local(side*22.28,0,side*Q,()=>{
   cast(0,4,0,16.97,7.84,.44);
   for(let j=-2;j<=2;j++){
    face(j*3.35,4,.245,3.32,7.4,0xb6b1a3,panels,0,6+j);
    cast(j*3.35,6.18,.34,2.51,.97,.29,slate);
    for(let i=0;i<6;i++)box(j*3.35,5.83+i*.137,.517,2.41,.054,.11,ink);
   }
   for(const u of [-7.93,7.93])bar(u,.23,.49,u,8,.49,.16,metal);
  });
  local(0,side*8.34,side===1?0:PI,()=>{
   cast(0,3.99,0,44.6,7.84,.32,0xb4aea1);
   cast(0,.69,.19,45.03,1.37,.37,slate);
   for(let j=-5;j<=5;j++){
    if(side===1&&Math.abs(j)<2)continue;
    const x=j*4;
    cast(x,3.72,.23,3.85,4.52,.26,0x535756);
    for(let k=-1;k<=1;k++){
     face(x+k*1.155,3.72,.423,1.079,3.93,0x70858d,glass,0,3,-.54);
     for(const y of [2.78,4.67])box(x+k*1.155,y,.438,1.1,.084,.144,slate);
    }
    cast(x,1.61,.37,3.87,.21,.76);
    cast(x+1.975,4.29,.49,.48,6.31,1.05,0xbcb8a9);
   }
   for(let j=-7;j<=7;j++)cast(j*3,6.98,.32,2.977,1.64,.52,0xb3b2a7);
  });
 }
 // Deep portico, blue enamel fascia and wall-mounted letter box.
 for(let i=-1;i<=1;i++){
  await bootSlice("Почта",.65);
  const x=i*3.36;
  join(x,1.886,8.84,3.235,3.22,.19,walnut);
  for(const s of [-1,1]){
   const X=x+s*.763;
   join(X,1.876,8.96,1.47,3.04,.091,oak);
   face(X,2.138,9.052,1.231,2.16,0x61707a,glass,0,3,-.82);
   box(X,1.981,9.052,1.32,.081,.092,brassTrim);
   box(X,.593,9.024,1.46,.375,.047,slate);
   bar(x+s*.18,1.28,9.163,x+s*.18,1.86,9.163,.057,brassTrim);
   for(const y of [1.28,1.86])bar(x+s*.18,y,9.023,x+s*.18,y,9.163,.042,brassTrim);
  }
  door(x,.301,8.4,0,'post','post'+i);
  box(x,3.65,8.93,3.16,.403,.162,blue);
  sign(x,3.65,9.023,1.23,.335,'ВХОД','#22394b','#ebdfb9');
  cast(x,5.139,8.64,3.23,1.8,.34,slate);
  for(let j=-1;j<=1;j++)face(x+j*1.022,5.11,8.872,.964,1.593,0x758790,glass,0,4,-.62);
 }
 for(const s of [-1,1]){
  await bootSlice("Почта",.65);
  cast(s*5.79,3.11,8.885,1.51,6.22,1.26);
  cast(s*5.79,2.1,11.44,.83,4.2,.83);
  cast(s*5.79,.53,11.44,1.14,.55,1.09,slate);
  solid(s*5.79,11.44,1.15,1.09);
 }
 cast(0,4.081,10.48,14.46,.44,4.26);
 box(0,4.34,10.48,14.56,.091,4.28,whiteC,snow);
 for(const x of [-4,0,4])box(x,3.839,10.98,2.39,.059,.19,cream,lamp);
 light(0,3.51,10.64,7.6);
 const fascia=material(paint(1792,256,(g,w,h)=>{
  rect(g,'#233e56',0,0,w,h);
  rect(g,'#ecdcb2',201,51,227,154);
  line(g,'#233e56',12,198,51,315,146,431,51);
  for(let j=0;j<4;j++)rect(g,'#ecdcb2',39+j*27,62+j*32,141-j*27,14);
  g.font='bold 188px Arial';g.fillStyle='#ffedc4';g.textAlign='center';g.fillText('П О Ч Т А',1086,197);
  stains(g,r,w,h,102);grain(g,r,36);
 },false),'FASCIA');
 box(0,6.923,9.39,13.65,1.944,.34,blue);
 face(0,6.923,9.57,13.55,1.871,whiteC,fascia);
 box(-5.79,1.63,9.73,.887,1.03,.47,0x275285,enamel);
 box(-5.79,1.915,9.982,.663,.092,.044,ink);
 sign(-5.79,1.556,9.976,.711,.191,'ПИСЬМА','#204267','#f7edd1');
 cast(0,.055,10.86,14.81,.259,5.03);
 cast(0,.236,10.55,14.46,.133,4.43,0xb5afa1);
 solid(0,8.48,44.9,.186);
 solid(0,8.94,10.1,.21);
 // Public hall, separated from the loading wings.
 zone(121,-263,17,3);group.postHall=true;
 const tiles=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#645f53',0,0,w,h);
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
   rect(g,pick(r,['#b1aa94','#beb398','#b4ad99','#a9a28d']),i*64+1,j*64+1,62,62);
  }
  for(let i=0;i<13000;i++)dot(g,i%2?'#362e2344':'#fff9cf77',r()*w,r()*h,r()*1.34);
  grain(g,r,32);
 }),'POSTTILE');
 floor(0,.304,1.5,23,14,whiteC,tiles,7,4.25);
 cast(0,4.66,1.3,23.1,.26,14.3,cream);
 function wall(x,z,w,d){
  solid(x,z,w,d);
  cast(x,2.39,z,w,4.46,d,0xcac6af);
  join(x,.973,z,w+.077,1.352,d+.077,0x728078);
  join(x,1.67,z,w+.126,.091,d+.126,walnut);
  join(x,.396,z,w+.148,.172,d+.148,walnut);
 }
 wall(0,-5.27,23,.22);
 for(const s of [-1,1]){
  await bootSlice("Почта",.65);
  wall(11.34*s,1.54,.22,13.65);
  wall(s*8.16,8.095,6.14,.26);
 }
 for(let i=-1;i<=1;i++)local(i*3.36,8.104,PI,()=>{
  join(0,1.935,0,3.31,3.36,.18,walnut);
  for(const s of [-1,1]){
   join(s*.781,1.875,.102,1.483,3.06,.105);
   box(s*.781,2.177,.172,1.257,2.061,.063,0x364448);
   join(s*.781,1.961,.211,1.258,.075,.078);
   bar(s*.191,1.35,.248,s*.191,1.84,.248,.055,brassTrim);
  }
  sign(0,3.65,.113,1.361,.361,'ВЫХОД','#204437','#fffadd');
 });
 solid(0,8.103,10.11,.204);
 const numbers=material(await atlasBoot(16,54,function mailNumbers(g,R,i,w){
  rect(g,'#efe0b8',0,0,w,w);g.font='bold 26px Arial';g.fillStyle='#212424';g.textAlign='center';
  g.fillText(String(i+1).padStart(3,'0'),w/2,36,49);
 },false),'POSTNUMBER',16);
 for(const s of [-1,1])local(s*10.808,3.5,-s*Q,()=>{
  solid(0,0,6.32,.698);
  box(0,1.619,0,6.344,2.64,.61,ink);
  for(let i=0;i<16;i++)for(let j=0;j<8;j++){
   const x=(i-7.5)*.389,y=2.686-j*.273;
   const id=(s>0?128:0)+j*16+i;
   box(x,y,.328,.377,.26,.061,pick(r,[0x777e79,0x788385,0x637578,0x78807c]),enamel);
   box(x,y+.068,.366,.234,.019,.016,ink);
   box(x-.036,y-.035,.372,.149,.085,.023,brassTrim);
   face(x-.036,y-.035,.385,.132,.066,whiteC,numbers,0,id);
   cyl(x+.123,y-.039,.375,.043,.036,brassTrim,plain,Q);
   box(x+.123,y-.039,.396,.006,.026,.008,ink);
   if(r()<.045)publicItem('journal',()=>box(x,y+.061,.402,.159,.009,.113,cream,plain,0,.27),['Письмо','Letter']);
  }
  join(0,2.958,0,6.51,.084,.79,walnut);
  sign(0,3.275,-.351,3.7,.383,s<0?'ЯЧЕЙКИ  001 — 128':'ЯЧЕЙКИ  129 — 256','#253f52','#efe9d2');
 });
 // Postal counter with individual hatches beneath the glass.
 const glassScreen=material(fleck,'CABINETGLASS');
 solid(0,-.518,18.05,.927);counterTop(1.481);
 join(0,.842,-.518,17.99,1.097,.845,walnut);
 join(0,1.419,-.518,18.161,.124,1.131);
 for(let i=0;i<6;i++){
  await bootSlice("Почта",.65);
  const x=(i-2.5)*3;
  for(let j=0;j<15;j++)join(x+(j-7)*.192,.852,-.083,.165,.906,.076);
  join(x,2.895,-.465,3,.181,.177,walnut);
  join(x,1.8,-.465,3,.073,.116);
  face(x,2.319,-.472,2.881,.98,whiteC,glassScreen);
  for(const s of [-1,1]){
   join(x+s*1.121,1.632,-.463,.746,.301,.096);
   join(x+s*.703,1.632,-.462,.063,.331,.136,walnut);
  }
  join(x-1.5,2.16,-.464,.122,1.506,.178,walnut);
  sign(x,2.987,-.342,.41,.42,String(i+1),'#203449','#f7dfb0');
  box(x,1.508,-.213,.774,.042,.483,slate);
  if(i===2||i===4)publicItem('frame',()=>{
   box(x,1.625,-.012,.586,.196,.034,ink);
   sign(x,1.625,.007,.581,.189,'ПЕРЕРЫВ','#863d31','#ffeac7');
  },['Табличка «Перерыв»','Break sign']);
  else publicItem('stamp',()=>{
   cyl(x+.246,1.544,-.125,.089,.03,ink);
   cyl(x+.246,1.562,-.125,.083,.012,brassTrim);
   cyl(x+.246,1.595,-.125,.034,.058,walnut);
   ball(x+.246,1.632,-.125,.068,.071,.068,walnut);
  });
  for(const u of [-.77,.77])bar(x+u,3.68,-.316,x+u,4.538,-.316,.015,ink);
  box(x,3.522,-.316,2.624,.401,.117,blue);
  sign(x,3.522,-.247,2.566,.346,['ПОСЫЛКИ','ВЫДАЧА','ПЕРЕВОДЫ','ПИСЬМА','ТЕЛЕГРАФ','ПОДПИСКА'][i],'#29455a','#f7ecd1');
 }
 join(9,2.16,-.464,.122,1.506,.178,walnut);

 const newLink=new T.TorusGeometry(.012,.0029,5,9);
 const stamp=material(await atlasBoot(2,128,function consignment(g,R,i,w){
  rect(g,'#eadcb8',0,0,w,w);rect(g,'#964839',91,6,29,39);
  for(let k=0;k<4;k++)line(g,'#35352a',2,14,55+k*15,109,55+k*15);
  g.fillStyle='#283638';g.font='bold 14px Arial';g.fillText('ПОЧТА',8,26);
  g.strokeStyle='#35352a';g.lineWidth=3;g.beginPath();g.arc(90,27,19,0,TAU);g.stroke();grain(g,R,26);
 }),'PARCEL',2);
 function parcel(x,y,z,w,h,d){
  const c=pick(r,[0xb58756,0xaa7744,0xc09862,0x95623c]);
  publicItem('parcel',()=>{
  box(x,y+h/2,z,w,h,d,c,agedPaper);
  for(const s of [-1,1])box(x+s*w*.304,y+h/2,z,.012,h+.009,d+.009,cream);
  box(x,y+h/2,z,w+.009,h+.012,.012,cream);
  face(x,y+h*.54,z+d/2+.006,w*.34,h*.51,whiteC,stamp,0,Math.floor(r()*4));
  box(x,y+h+.003,z,w*.94,.008,.034,0x806344);
  ball(x+w*.304,y+h+.011,z,.046,.023,.042,0x8e3624);
  });
 }
 const agedPaper=material(fineSurface(192,(g,w,h)=>{
  rect(g,'#f4e8d2',0,0,w,h);grain(g,r,52);
 }),'KRAFT');
 for(const s of [-1,1]){
  await bootSlice("Почта",.65);
  const X=s*5.91;
  solid(X,-4.413,8.35,1.049);
  for(let j=0;j<=4;j++)box(X+(j-2)*2.08,1.766,-4.413,.094,2.91,1.025,slate);
  for(let k=0;k<5;k++){
   const Y=.49+k*.652;
   join(X,Y,-4.413,8.4,.067,1.049,walnut);
   if(k===4)continue;
   for(let j=0;j<12;j++){
    if(r()<.24)continue;
    const x=X+(j-5.5)*.686;
    parcel(x,Y+.034,-4.29,.512+r()*.115,.281,.634);
    if(r()<.48)parcel(x+.031,Y+.318,-4.32,.419,.205,.538);
   }
  }
  for(let k=0;k<3;k++)parcel(s*8.46,1.483+k*.252,-.213,.68-.077*k,.251,.421);
  // Sloped-neck task light and forms at each writing table.
  local(s*6.86,4.212,s*.12,()=>{
   solid(0,0,3.83,1.228);counterTop(1.234);
   join(0,1.181,0,3.83,.105,1.228);
   for(const a of [-1,1]){
    join(a*1.683,.728,0,.127,.862,.986,walnut);
    box(a*1.683,.428,0,.159,.248,1.016,slate);
    box(a*.814,1.244,0,1.453,.016,.929,0x354b3c);
    local(a*.905,.055,.12*a,()=>publicItem('journal',()=>{
     box(0,1.257,0,.44,.009,.334,cream);
     for(let i=0;i<5;i++)box(.024,1.264,-.079+i*.031,.274,.002,.003,slate);
     box(-.161,1.264,-.104,.064,.002,.052,0xab5541);
    },['Бланк','Postal form']));
    publicItem('pen',()=>local(a*1.217,.071,.25*a,()=>deskPen(0,1.261,0,ink)));
   }
   join(0,.733,-.461,3.397,.394,.071,walnut);
   cyl(0,1.259,.293,.177,.054,ink);
   bar(0,1.26,.293,.037,1.52,.279,.019,brassTrim);
   // Evenly spaced interlocking links follow the droop onto the blotter.
   const chain=new T.CatmullRomCurve3([
    new V(.037,1.52,.279),new V(.066,1.333,.198),new V(.144,1.267,.154),
    new V(.311,1.267,.204),new V(.455,1.268,.279)
   ]);
   const n=Math.ceil(chain.getLength()/.016);
   for(let i=0;i<=n;i++){
    const p=chain.getPointAt(i/n),t=chain.getTangentAt(i/n);
    const q=new T.Quaternion().setFromUnitVectors(new V(1,0,0),t);
    q.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),i%2?Q:0));
    put(newLink,plain,brassTrim,p.x,p.y,p.z,1,1,1,0,0,0,1,1,1,q);
   }
   bar(.455,1.268,.279,.597,1.268,.088,.024,ink);
   bar(.597,1.268,.088,.611,1.268,.07,.012,brassTrim);
   cyl(0,1.267,-.389,.231,.067,slate);
   bar(0,1.296,-.389,0,1.737,-.264,.029,brassTrim);
   put(round,enamel,0x294e3e,0,1.738,-.225,.463,.215,.294);
   box(0,1.655,-.225,.272,.017,.168,cream,lamp);
  });
 }
 // Clock above the dispatch shelf.
 local(.876,0,0,()=>{
 cyl(0,2.961,-4.96,1.58,.268,ink,plain,Q);
 cyl(0,2.961,-4.796,1.429,.088,cream,plain,Q);
 for(let i=0;i<12;i++){
  const t=i*PI/6;
  bar(.55*Math.sin(t),2.961+.55*Math.cos(t),-4.744,.674*Math.sin(t),2.961+.674*Math.cos(t),-4.744,.042,ink);
 }
 bar(0,2.961,-4.71,-.357,3.106,-4.71,.067,ink);
 bar(0,2.961,-4.7,.276,3.482,-4.7,.033,ink);
 });
 for(let j=-2;j<=2;j++)for(const z of [-2.48,2.11,6.17]){
  await bootSlice("Почта",.65);
  const x=j*4.29;
  for(const a of [-1,1])bar(x+.88*a,4.54,z,x+.88*a,4.055,z,.026,slate);
  box(x,4.061,z,2.416,.143,.465,slate);
  for(const a of [-1,1])bar(x-1.114,3.971,z+.123*a,x+1.114,3.971,z+.123*a,.061,whiteC,lamp);
 }
}
