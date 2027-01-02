// ПРОДУКТЫ · A continuous street-level interior. Local +Z faces east.
let shopReserve;
function inShop(x,z){return Math.abs(z-75)<10.5&&x>=-36&&x<=-22}
// Opaque street glazing, with a finished face on the inside of each opening.
// The refrigerated counter still uses clear display glass.
function shopPane(x,y,z,w,h,i){
 face(x,y,z+.008,w,h,0x829398,glass,0,i,-.54);
 face(x,y,z-.008,w,h,0x9ca9a8,glass,PI,i,.84);
}
async function grocery(){
 const r=rng('district grocer'),cream=0xe6dabc,teal=0x456762,mint=0x88a49a,oak=0x855536,
  wine=0x963325,steel=0x969b92,black=0x282c29,ivory=0xf5edce;
 zone(-29,75,18,3);origin(-29,75,Q);
 // Reserve the original parcel while groves, yards and drifts are generated.
 solid(0,0,21,14);shopReserve=town.boxes.at(-1);
 const enamelled=material(fineSurface(256,(g,w,h)=>{
  rect(g,'#f3eee1',0,0,w,h);stains(g,r,w,h,34);grain(g,r,22);
 }),'PAINTED');
 const tiles=material(fineSurface(256,(g,w,h)=>{
  rect(g,'#565248',0,0,w,h);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=i*64,y=j*64;
   rect(g,(i+j)%2?'#b8aa8a':'#69554a',x+1,y+1,62,62);
   rect(g,'#fff6',x+1,y+1,62,1);rect(g,'#0003',x+62,y+2,1,60);

  }
  stains(g,r,w,h,120);grain(g,r,28);
 }),'LINO');
 const mosaic=material(fineSurface(256,(g,w,h)=>{
  rect(g,'#585d56',0,0,w,h);
  for(let j=0;j<16;j++)for(let i=0;i<16;i++)
   rect(g,pick(r,['#65827d','#779088','#939f89','#668783','#677b76','#476260']),i*16,j*16,15,15);
  stains(g,r,w,h,41);grain(g,r,37);
 }),'MOSAIC');
 const glazing=material(fleck,'SHOPGLASS');glazing.transparent=true;glazing.depthWrite=false;glazing.side=T.DoubleSide;
 const tube=material(white,'TUBE');
 const shopName=material(paint(2048,256,(g,w,h)=>{
  rect(g,'#79251d',0,0,w,h);
  for(let j=0;j<96;j++)rect(g,'#2b1c1540',j*w/96,0,4,h);
  g.font='900 203px Arial';g.textAlign='center';g.textBaseline='middle';
  for(let i=0;i<8;i++){
   const x=171+i*243;
   g.fillStyle='#321918';g.fillText('ПРОДУКТЫ'[i],x+8,144);
   g.fillStyle='#ffeaca';g.fillText('ПРОДУКТЫ'[i],x,133);
  }
  stains(g,r,w,h,128);grain(g,r,34);
 },false),'FASCIA');
 function trim(x,y,z,w,h,d,c=teal){box(x,y,z,w,h,d,c,enamelled)}
 function wall(x,z,w,d){
  solid(x,z,w,d);put(cube,enamelled,cream,x,2.38,z,w,4.76,d,0,0,0,1,Math.max(w,d)/3,2);
  trim(x,.93,z,w+.02,1.66,d+.02,mint);
  trim(x,1.77,z,w+.04,.066,d+.04);
  trim(x,.23,z,w+.06,.21,d+.06,black);
 }
 wall(0,-6.86,21,.28);
 for(const s of [-1,1]){
  await bootSlice("Магазин",.65);
  wall(s*10.36,0,.28,13.55);
  local(s*10.54,0,s*Q,()=>{
   for(let i=-3;i<=3;i++)face(i*2,2.27,0,1.993,4.54,0xb6a68c,panels,0,6+i);
   put(quad,mosaic,whiteC,0,.61,.038,14,1.2,1,0,0,0,1,6, .54);
   for(const X of [-5.7,5.7]){
    bar(X,.3,.2,X,4.74,.2,.13,steel);
    bar(X,.3,.2,X,.1,.48,.13,steel);
    for(const y of [.7,2.7,4.3])box(X,y,.094,.19,.09,.26,metal);
   }
   for(let j=0;j<3;j++){
    trim((j-1)*3,3.54,.06,2.33,.79,.07,black);
    for(let i=0;i<8;i++)trim((j-1)*3,3.21+i*.093,.132,2.23,.047,.09,steel);
   }
  });
 }
 for(let i=-3;i<=3;i++)face(i*3,2.28,-7.04,2.99,4.56,0xc0ad95,panels,PI,i+5);
 box(0,.01,0,21.1,.24,14.18,0x716966);
 floor(0,.136,0,20.65,13.77,whiteC,tiles,12,8);
 trim(0,4.49,0,21.2,.26,14.27,cream);
 box(0,4.76,0,21.68,.31,14.72,0x73716a);
 box(0,4.95,0,21.54,.11,14.63,whiteC,snow);
 for(let j=-2;j<=2;j++)trim(j*4,4.27,0,.29,.26,13.52,cream);
 // Tiled piers and deep transoms, with a clear walk-through double doorway.
 for(const s of [-1,1]){
  await bootSlice("Магазин",.65);
  solid(s*5.86,6.82,9.34,.4);
  put(cube,mosaic,whiteC,s*5.86,.47,6.82,9.34,.94,.46,0,0,0,1,4.5,.45);
  trim(s*5.86,.97,6.84,9.41,.107,.63,cream);
  for(let j=0;j<=3;j++){
   const x=s*(1.39+j*2.965);
   put(cube,mosaic,whiteC,x,2.11,6.85,.373,4.22,.47,0,0,0,1,.21,2.12);
   if(j===3)continue;
   const X=x+s*1.4825;
   shopPane(X,2.174,6.868,2.62,2.37,3+j*4);
   for(const dx of [-1.28,0,1.28])trim(X+dx,2.18,6.87,.071,2.42,.151);
   for(const y of [1.04,2.78,3.33])trim(X,y,6.87,2.62,.08,.146);
   for(let k=0;k<11;k++)trim(X-.55+k*.11,.55,6.39,.092,.66,.17,cream);
   bar(X-1.42,.36,6.42,X+1.42,.36,6.42,.054,cream);
  }
  trim(s*1.18,1.72,6.86,.09,3.31,.27,oak);
  // Closed glazed leaves. Both sides use the same threshold.
  local(s*.566,6.84,0,()=>{
   for(const y of [.24,.76,2.52])trim(0,y,0,1.129,.129,.09,oak);
   for(const x of [-.516,.516])trim(x,1.38,0,.098,2.4,.11,oak);
   trim(0,.48,0,1.01,.54,.08,teal);
   shopPane(0,1.63,0,1,1.69,3);
   for(const side of [-1,1]){
    bar(-s*.41,.95,side*.11,-s*.41,1.43,side*.11,.041,steel);
    for(const y of [.95,1.43])bar(-s*.41,y,0,-s*.41,y,side*.11,.04,steel);
   }
  });
 }
 solid(0,6.84,2.42,.19);
 door(0,.136,6.84,0,'grocer','products');
 trim(0,2.61,6.84,2.4,.18,.27,oak);
 shopPane(0,3,6.85,2.33,.66,2);
 trim(0,3.95,6.84,21.02,1.22,.57,cream);
 trim(0,3.94,7.19,12.34,1.42,.32,wine);
 face(0,3.94,7.363,12.19,1.31,whiteC,shopName);
 trim(0,4.69,7.25,12.64,.11,.63,steel);
 for(let j=-2;j<=2;j++){
  await bootSlice("Магазин",.65);
  bar(j*2.76,4.74,7.29,j*2.76,4.96,7.99,.05,metal);
  cyl(j*2.76,4.91,7.99,.29,.11,teal);
  cyl(j*2.76,4.85,7.99,.23,.04,ivory,tube);
 }
 trim(0,3.21,7.89,5.87,.18,2.41,teal);
 box(0,3.335,7.89,5.93,.075,2.44,whiteC,snow);
 trim(0,3.18,9.08,5.95,.21,.091,wine);
 for(const s of [-1,1])bar(s*2.57,2.31,7.12,s*2.57,3.16,8.85,.068,metal);
 box(0,.024,8.24,5.66,.201,2.59,0x968e7d);
 for(let j=-6;j<=6;j++)trim(j*.125,.141,7.55,.091,.022,.78,black);
 light(0,2.92,8,5.1);
 // Screen-printed cards on the street face of the display windows.
 for(const s of [-1,1]){
  await bootSlice("Магазин",.65);
  const X=s*8.15;
  const poster=material(paint(384,576,(g,w,h)=>{
   const bg=s<0?'#266563':'#ab3626';
   rect(g,'#f4dfb2',0,0,w,h);rect(g,bg,9,9,w-18,h-18);
   dot(g,'#e7b54e',209,266,145);
   g.textAlign='center';g.fillStyle='#ffedcd';g.font='bold 54px Arial';
   g.fillText(s<0?'ПЕЙТЕ':'СВЕЖИЙ',192,82);
   g.fillText(s<0?'МОЛОКО':'ХЛЕБ',192,515);
   if(s<0){
    g.translate(180,277);g.rotate(-.16);
    rect(g,'#fffae4',-64,-54,128,202);dot(g,'#fffae4',0,-54,64);
    rect(g,'#fffae4',-32,-153,64,92);rect(g,'#ba3826',-39,-157,78,19);
    rect(g,'#327b90',-64,-1,128,93);g.fillStyle='#fffae4';g.font='bold 26px Arial';g.fillText('МОЛОКО',0,52);
   }else{
    g.translate(191,268);g.rotate(-.67);g.fillStyle='#843519';
    g.beginPath();g.ellipse(0,0,161,79,0,0,TAU);g.fill();
    for(let i=-2;i<=2;i++)line(g,'#f8cb76',19,i*48-12,-42,i*48+13,26);
   }
  },false),'FASCIA');
  trim(X,2.04,6.939,.914,1.306,.03,cream);
  face(X,2.04,6.972,.864,1.266,whiteC,poster);
  for(const u of [-.35,.35])bar(X+u,2.684,6.939,X+u,2.805,6.91,.012,black);
 }
 detail=1;
 // Aged paper labels, printed in one atlas for tins, cartons and price tickets.
 const words=['ГОРОШЕК','ШПРОТЫ','ТОМАТ','СГУЩЁНКА','МОЛОКО','КЕФИР','МАСЛО','ЛИМОНАД','ЧАЙ','САХАР','МУКА','ГЕРКУЛЕС','СОЛЬ','КАША','КОФЕ','ПЕЧЕНЬЕ'];
 const goods=material(await atlasBoot(4,160,function packets(g,R,i,s){
  const c=['#376448','#194360','#b34024','#366d9b','#448ab0','#347453','#bb792a','#c44627','#8c251a','#496a91','#af4f27','#b63522','#487379','#86533d','#763326','#b95d29'][i];
  rect(g,c,0,0,s,s);rect(g,'#f6dfac',6,9,148,142);
  rect(g,c,9,13,142,5);rect(g,c,9,141,142,5);
  const gold='#efb13e',milk='#fff8e0';
  if(i===0||i===2||i===7){
   for(let j=0;j<3;j++){
    const x=55+j*25,y=j===1?60:49;
    dot(g,'#34653d',x,y-9,16);dot(g,i===0?'#739d31':i===2?'#c3301d':gold,x,y,17);
    dot(g,'#fff7',x-6,y-7,4);
   }
  }else if(i===1){
   for(let j=0;j<3;j++){
    const y=34+j*19;
    line(g,c,6,40,y-8,56,y,40,y+8);g.beginPath();g.ellipse(87,y,32,8,0,0,TAU);g.fillStyle=c;g.fill();dot(g,milk,108,y-2,2);
   }
  }else if(i<=5){
   for(let j=0;j<3;j++)line(g,c,8,10,75-j*10,49,39-j*7,84,66-j*9,108,43-j*7,150,74-j*9);
   dot(g,milk,80,55,30);dot(g,c,80,55,25);g.fillStyle=milk;g.font='bold 32px Georgia';g.fillText('М',64,66);
  }else if(i===8||i===14){
   dot(g,c,107,53,18);dot(g,milk,107,53,11);rect(g,c,46,43,59,31);
   rect(g,c,33,77,92,4);for(let j=0;j<3;j++)line(g,c,3,61+14*j,39,67+14*j,32,60+14*j,23);
  }else{
   dot(g,gold,80,54,30);
   for(let j=-1;j<=1;j++){
    const x=80+j*15;
    line(g,c,3,x,76,x,34);
    for(let k=0;k<4;k++)line(g,c,3,x-6,32+k*7,x,39+k*7,x+6,32+k*7);
   }
  }
  g.fillStyle=c;g.font='bold 11px Arial';g.textAlign='center';g.fillText('СЕВЕРНЫЙ   •   СССР',80,138);
  rect(g,c,0,88,s,39);g.fillStyle='#fff4cb';g.font='bold 24px Arial';g.textAlign='center';g.fillText(words[i],80,116,151);
  grain(g,R,29);
 }),'PACKETS',4);
 const prices=material(await atlasBoot(4,96,function tickets(g,R,i,s){
  rect(g,'#e7d7ac',0,0,s,s);rect(g,'#a94331',3,4,90,4);
  g.textAlign='center';g.fillStyle='#2e2924';g.font='italic bold 40px Georgia';
  g.fillText(['0-48','0-62','0-25','0-55','0-28','0-30','0-90','0-22','0-72','0-78','0-46','0-36','0-10','0-42','1-20','0-40'][i],48,67,89);
 }),'TICKETS',4);
 const groceryNames=['Peas','Sprats','Tomato paste','Condensed milk','Milk','Kefir','Oil','Lemonade','Tea','Sugar','Flour','Rolled oats','Salt','Porridge','Coffee','Biscuits'];
 function item(x,y,z,i){
  publicItem(i<4?'tin':i<8?'bottle':'carton',()=>{
   if(i<4)pantryTin(x,y,z,.149,.158,steel,goods,i);
   else if(i<8)labelledBottle(x,y,z,.123,.35,[ivory,0xd9dbc6,0x968330,0x493722][i-4],i%2?wine:steel,goods,i);
   else paperPacket(x,y,z,.104,[wine,cream,oak,teal][i%4],goods,i);
  },[words[i],groceryNames[i]]);
 }
 function rack(X,Z,A,count,offset){
  local(X,Z,A,()=>{
   const w=count*1.73;
   solid(0,0,w,.56);
   trim(0,1.51,-.244,w,2.75,.096,0xa69b7a);
   trim(0,.28,0,w,.286,.56,oak);
   for(let i=0;i<=count;i++)trim(i*1.73-w/2,1.526,0,.056,2.79,.537,cream);
   for(let j=0;j<=5;j++){
    const Y=.449+j*.484;
    trim(0,Y,0,w,.054,.559,cream);
    trim(0,Y,.276,w,.048,.03,teal);
    if(j===5)continue;
    for(let i=0;i<count;i++){
     if(r()<.27)continue;
     const stock=offset===0?[0,1,2,3]:offset===4?[4,5,3]:offset===11?[9,10,11,12,13]:offset===7?[8,14,15]:[6,7,8,9,10,11,12,13,14,15];
     const id=stock[(i+j+Math.floor(r()*3))%stock.length],n=2+Math.floor(r()*5),step=id<4?.165:id<8?.143:.177;
     const x=i*1.73-w/2+.18+r()*(1.34-n*step);
     for(let k=0;k<n;k++){
      item(x+k*step,Y+.027,.138,id);
      if(id<4&&k>0&&r()<.59)item(x+(k-.5)*step,Y+.185,.138,id);
     }
     face(x+n*step*.43,Y-.042,.303,.182,.098,whiteC,prices,0,id);
    }
   }
  });
 }

 // Island and perimeter service cases. Enamel bases, rail edging, glass and trays.
 function counter(X,Z,A,count,type){
  local(X,Z,A,()=>{
   solid(0,0,count*1.84,.93);counterTop(1.342);ao(0,0,count*2.39,1.85,.144,.99);
   for(let j=0;j<count;j++){
    const x=(j-(count-1)/2)*1.84;
    for(const s of [-1,1])for(const t of [-1,1])cyl(x+s*.79,.261,t*.338,.06,.25,black);
    trim(x,.574,0,1.821,.421,.86,teal);
    trim(x,.58,.435,1.68,.301,.02,cream);
    trim(x,.802,0,1.83,.057,.947,ivory);
    trim(x,1.307,0,1.84,.069,.962,oak);
    trim(x,1.259,.43,1.82,.044,.052,steel);
    for(const s of [-1,1]){
     trim(x+s*.884,1.046,.427,.043,.461,.043,steel);
     trim(x+s*.884,1.046,-.42,.043,.461,.043,steel);
    }
    face(x,1.04,.421,1.76,.437,whiteC,glazing);
    for(const s of [-1,1]){
     const u=x+s*.433;
     trim(u,.857,0,.794,.05,.634,steel);
     if(r()<.32)continue;
     const q=type===3?11+j%3:type===0?4+j%2:type===1?10:1+j%3;
     face(u,.939,.348,.227,.112,whiteC,prices,0,q);
     if(type===3){for(let k=0;k<3;k++)item(u-.18+k*.18,.882,.042,11+j%3)}else if(type===0){
      for(let k=0;k<3;k++)item(u-.17+k*.17,.882,.042,4+j%2);
     }else{
      for(let k=0;k<2;k++)publicItem(type===1?'loaf':'parcel',()=>{
       const z=k*.237-.14;
       ball(u,.956,z,.54,.161,.216,type===1?0xc28744:0x9b503d);
       for(let j=-1;j<=1;j++)bar(u+j*.105-.021,1.019,z-.052,u+j*.105+.021,1.019,z+.052,.015,type===1?cream:ivory);
      });
     }
    }
   }
  });
 }
 // Circular dial scales and mechanical cash registers.
 const dial=material(paint(192,192,g=>{
  rect(g,'#f3e7c2',0,0,192,192);dot(g,'#35352f',96,96,92);dot(g,'#f7efd3',96,96,86);
  for(let i=0;i<41;i++){
   const a=PI*(.73+i*.0385),X=Math.cos(a),Y=Math.sin(a),l=i%5?71:60;
   line(g,'#28281e',2,96+l*X,96+l*Y,96+79*X,96+79*Y);
  }
  line(g,'#a62d20',4,96,96,77,31);dot(g,'#40342c',96,96,7);
 },false),'DIAL');
 function scale(x,z){
  trim(x,1.403,z,.71,.12,.43,mint);
  trim(x,1.559,z,.405,.296,.26,mint);
  trim(x,1.766,z,.434,.419,.233,ivory);
  face(x,1.766,z+.119,.392,.392,whiteC,dial);
  for(const s of [-1,1]){
   cyl(x+s*.365,1.563,z,.049,.289,steel);
   cyl(x+s*.365,1.703,z,.312,.042,steel);
  }
 }
 rack(-5.78,-6.29,0,4,0);rack(0,-6.29,0,2,4);rack(5.78,-6.29,0,4,8);
 for(const [x,name] of [[-5.77,'КОНСЕРВЫ'],[0,'МОЛОКО'],[5.77,'БАКАЛЕЯ']]){
  await bootSlice("Магазин",.65);
  trim(x,3.349,-6.6,3.32,.594,.137,teal);
  sign(x,3.349,-6.52,3.13,.496,name,'#345653','#ffedc4');
 }
 rack(-9.85,.54,Q,5,7);rack(9.85,.54,-Q,5,11);
 counter(-4.75,-3.46,0,3,2);counter(.85,-3.46,0,3,0);
 counter(-7.49,.78,Q,3,1);counter(7.49,.78,-Q,3,3);
 door(-7.24,.136,.78,0,'bread','loaf');
 for(const x of [-3.74,2.42])publicItem('scale',()=>scale(x,-3.46));
 publicItem('register',()=>{
 trim(-.37,1.488,-3.46,.53,.288,.427,mint);
 trim(-.37,1.707,-3.59,.48,.246,.18,cream);
 sign(-.37,1.714,-3.49,.339,.115,'0  0  0','#161c17','#e2d090');
 for(let i=0;i<6;i++)for(let j=0;j<3;j++)cyl(-.558+i*.075,1.651,-3.46+j*.081,.046,.054,i===5?wine:black);
 for(let j=0;j<4;j++)box(-.37,1.455+j*.029,-3.244,.402,.008,.012,oak);
 });
 // Produce bins with a few potatoes, red apples and cabbages.
 for(const s of [-1,1])local(s*3.86,1.38,s*.24,()=>{
  group.grocerBins=true;solid(0,0,2.95,1.34);counterTop(1.05);group.grocerBins=false;ao(0,0,4.59,2.19,.144,1.08);trim(0,.45,0,2.88,.62,1.22,teal);
  for(let j=-1;j<=1;j++){
   const X=j*.939;
   trim(X,.793,0,.88,.066,1.18,oak);
   for(const t of [-1,1])for(const h of [.88,1.007]){
    trim(X,h,t*.571,.91,.095,.044,0xb38a5b);
    trim(X+t*.432,h,0,.052,.095,1.11,oak);
   }
   if(j===s)continue;
   for(let i=0;i<4;i++)for(let k=0;k<5;k++)if(r()>.29){
    const c=j===0?0x9b3422:s<0?0x9fa360:0xac8456;
    const x=X-.305+i*.201+r()*.025,z=-.41+k*.2;
    publicItem('produce',()=>{
     ball(x,.915,z,.179,.17,.182,c);
     if(!j){
      bar(x,.982,z,x+.018,1.028,z,.009,oak);
      ball(x+.032,1.009,z,.052,.013,.028,0x537444);
     }else if(s<0)for(let a=-1;a<=1;a++)ball(x+a*.053,.929,z,.085,.149,.171,0x859858);
     else for(const a of [-1,1])ball(x+a*.037,.991,z,.016,.009,.014,oak);
    },!j?['Яблоко','Apple']:s<0?['Капуста','Cabbage']:['Картофель','Potato']);
   }
   face(X,.939,.602,.21,.128,whiteC,prices,0,8+j);
  }
 });
 for(const x of [-7,-2.36,2.36,7])for(const z of [-4.6,-.15,4.27]){
  await bootSlice("Магазин",.65);
  for(const s of [-1,1])bar(x+s*.805,4.36,z,x+s*.805,3.752,z,.023,steel);
  trim(x,3.728,z,2.31,.11,.44,steel);
  for(const s of [-1,1])bar(x-1.05,3.633,z+s*.122,x+1.05,3.633,z+s*.122,.069,ivory,tube);
 }
 // Suspended aisle signs face the centre of the shop.
 for(const s of [-1,1])local(s*8.15,.88,-s*Q,()=>{
  for(const x of [-.87,.87])bar(x,3.34,0,x,4.36,0,.021,black);
  trim(0,3.1,0,2.27,.516,.105,wine);
  sign(0,3.1,.061,2.21,.472,s<0?'ХЛЕБ':'КРУПЫ','#872d23','#fce7bf');
 });
 detail=0;
}
// District pharmacy, on the former bus station parcel.
let pharmacyReserve;
function inPharmacy(x,z){return Math.abs(x-35)<11.5&&Math.abs(z+91)<5.5}
async function pharmacy(){
 const r=rng('apothecary 1978'),green=0x165545,mint=0x85ad96,white=0xfffdf0,
  bone=0xe7dfc8,honey=0x995830,brassColor=0xb48447,black=0x302a22;
 const tube=material(fleck,'DAYLIGHT'),cross=material(fleck,'CROSS');
 const clear=material(fleck,'CABINETGLASS');
 clear.transparent=true;clear.depthWrite=false;clear.side=T.DoubleSide;
 const join=(x,y,z,w,h,d,c=white)=>box(x,y,z,w,h,d,c,millwork);
 const paintwork=(x,y,z,w,h,d,c=white)=>box(x,y,z,w,h,d,c,enamel);
 const tile=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#786e57',0,0,w,h);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
   const x=i*48,y=j*48;
   rect(g,pick(r,['#b8a482','#cbb797','#cfbb97','#c2ad8d']),x+1,y+1,47,47);
   if(i%2===0&&j%2===0){g.save();g.translate(x+24,y+24);g.rotate(PI/4);rect(g,'#426559',-6,-6,12,12);g.restore()}
  }
  stains(g,r,w,h,128);grain(g,r,38);
 }),'APTEKATILE');
 zone(35,-91,16,2);
 solid(0,0,23,11);pharmacyReserve=town.boxes.at(-1);
 solid(0,5.36,23,.28);solid(0,-5.36,23,.28);
 for(const s of [-1,1])solid(11.36*s,0,.28,10.75);
 door(0,.18,5.36,0,'pharmacy','apteka');
 box(0,.013,0,23.12,.326,11.06,0x878278);
 floor(0,.182,0,22.64,10.66,whiteC,tile,7,3.33);
 paintwork(0,4.06,0,23.37,.285,11.4,bone);
 box(0,4.27,0,23.76,.188,11.8,0x585e58);
 box(0,4.41,0,23.77,.102,11.81,whiteC,snow);
 function siding(width,n){
  paintwork(0,2.01,0,width,4.02,.28,bone);
  join(0,.88,-.169,width,1.42,.085,mint);
  join(0,1.59,-.193,width,.067,.11,green);
  join(0,.26,-.19,width,.159,.124,honey);
  for(let i=0;i<n;i++)face((i+.5-n/2)*width/n,2.05,.157,width/n-.013,4,0xcac1a3,panels,0,i%9);
  box(0,.473,.155,width+.02,.94,.13,green);
  for(const s of [-1,1])bar(s*(width/2-.49),.2,.302,s*(width/2-.49),4.13,.302,.126,metal);
 }
 local(0,-5.36,PI,()=>siding(23,8));
 for(const s of [-1,1]){
  await bootSlice("Аптека",.65);
  local(s*11.36,0,s*Q,()=>siding(10.73,4));
  paintwork(s*6.28,.515,5.36,10.41,1.03,.32,green);
  paintwork(s*6.28,1.032,5.36,10.46,.107,.59,bone);
  for(let j=0;j<4;j++){
   const x=s*(2.44+j*2.56);
   shopPane(x,2.08,5.36,2.56,2.06,3+j*4);
   for(const dx of [-1.28,0,1.28])join(x+dx,2.08,5.36,.083,2.09,.158,white);
   join(x,2.637,5.36,2.56,.078,.152);
   if(j===0||j===3){
    for(let i=0;i<13;i++)paintwork(x-.654+i*.109,.612,5.05,.088,.711,.15,bone);
    plant(x,4.99,1.087);
   }
  }
  for(const X of [1.207,6.27,11.26]){
   paintwork(s*X,1.995,5.35,.394,4,.459,bone);
   join(s*X,1.986,5.595,.243,3.97,.071,green);
  }
  // Closed timber doors with brass pulls on both sides.
  const x=s*.502;
  join(x,.559,5.36,.991,.815,.117,green);
  for(const u of [-.447,.447])join(x+u,1.51,5.36,.104,2.665,.141,green);
  shopPane(x,1.881,5.36,.823,1.835,3);
  for(const k of [-1,1]){
   bar(s*.178,1.024,5.36+k*.163,s*.178,1.52,5.36+k*.163,.039,brassColor);
   for(const y of [1.024,1.52])bar(s*.178,y,5.36,s*.178,y,5.36+k*.163,.038,brassColor);
  }
 }
 join(0,2.926,5.36,2.09,.313,.248,green);
 sign(0,2.927,5.222,1.04,.24,'ВЫХОД','#175849','#fff7cc',PI);
 paintwork(0,3.52,5.36,23,.914,.38,bone);
 const title=material(paint(1536,216,(g,w,h)=>{
  rect(g,'#164c3f',0,0,w,h);
  for(let i=0;i<2;i++)rect(g,'#d7c899',12,10+i*191,w-24,5);
  g.font='bold 171px Georgia';g.textAlign='center';g.fillStyle='#ffefd0';g.fillText('А  П  Т  Е  К  А',w/2,167);
  stains(g,r,w,h,95);grain(g,r,32);
 },false),'FASCIA');
 join(0,3.659,5.71,9.78,1.349,.274,green);
 face(0,3.66,5.859,9.62,1.303,whiteC,title);
 function emblem(x,y,z,w){
  box(x,y,z,w,w*.342,.175,green,cross);
  box(x,y,z,w*.342,w,.168,green,cross);
 }
 for(const s of [-1,1]){
  await bootSlice("Аптека",.65);
  cyl(s*7.7,3.63,5.71,1.716,.301,green,enamel,Q);
  cyl(s*7.7,3.63,5.879,1.55,.064,bone,enamel,Q);
  emblem(s*7.7,3.63,5.943,1.227);
  bar(2.46*s,2.159,5.561,2.46*s,2.861,7.221,.056,green);
 }
 join(0,2.927,6.461,5.49,.142,2.024,green);
 box(0,3.043,6.461,5.531,.091,2.043,whiteC,snow);
 box(0,2.839,6.663,2.406,.053,.131,white,tube);
 light(0,2.64,6.36,5);
 box(0,.052,6.551,5.231,.236,2.262,0x8c867c);
 for(let i=-6;i<=6;i++)box(.127*i,.183,5.991,.096,.021,.865,black);
 // Labels share an atlas. Shelves alternate pressed glass, amber bottles and cartons.
 const medicines=['МЯТА','ЙОД','БИНТ','РОМАШКА','КАПЛИ','ШИПОВНИК','МАРЛЯ','ВИТАМИНЫ','ШАЛФЕЙ','ВАТА','СПИРТ','СОДА','МАЗЬ','СИРОП','КРАХМАЛ','СБОР'];
 const labels=material(await atlasBoot(4,128,function chemist(g,R,i,w){
  const c=['#195e52','#8c3424','#2e5273','#b58940'][i%4];
  rect(g,'#f9edcd',0,0,w,w);rect(g,c,2,6,124,14);rect(g,c,2,99,124,22);
  rect(g,c,56,28,16,37);rect(g,c,46,38,36,16);
  g.fillStyle=c;g.textAlign='center';g.font='bold 21px Arial';
  g.fillText(medicines[i],64,89,118);
  g.fillStyle='#ffefcc';g.font='bold 12px Arial';g.fillText('АПТЕКА № 3',64,17);
  g.fillText('СЕРИЯ  '+(1832+i*77),64,115);
  for(const x of [13,90])for(let n=0;n<4;n++)rect(g,c,x,32+n*8,24-n*2,2);
  grain(g,R,18);
 }),'CHEMIST',4);
 const pharmacyNames=['Mint','Iodine','Bandage','Chamomile','Drops','Rose hips','Gauze','Vitamins','Sage','Cotton wool','Alcohol','Baking soda','Ointment','Syrup','Starch','Herbal tea'];
 function stock(x,y,z,i){
  publicItem(i<8?'bottle':'carton',()=>{
   if(i<8)labelledBottle(x,y,z,.123,.268,[0x4b2b13,0x6a3719,0x245044,0xf2e5cb][i%4],i%2?black:bone,labels,i);
   else paperPacket(x,y,z,.117,bone,labels,i);
  },[medicines[i],pharmacyNames[i]]);
 }
 function cabinet(x,z,a,n){
  local(x,z,a,()=>{
   solid(0,0,n*1.847,.621);
   for(let j=0;j<n;j++){
    const X=(j-(n-1)/2)*1.847;
    join(X,1.746,-.269,1.84,3.11,.105,0xc6cab0);
    join(X,.65,0,1.84,.93,.59,0xb7aa92);
    for(const s of [-1,1]){
     join(X+s*.887,1.718,0,.083,3.09,.61);
     for(let k=0;k<3;k++){
      const Y=.365+k*.291;
      join(X+s*.449,Y,.321,.871,.268,.096);
      paintwork(X+s*.449,Y,.379,.298,.078,.027,brassColor);
      bar(X+s*.449-.084,Y,.415,X+s*.449+.084,Y,.415,.039,black);
     }
     face(X+s*.434,2.187,.275,.848,2.04,whiteC,clear);
     join(X+s*.024,2.187,.282,.045,2.105,.075);
     ball(X+s*.12,2.01,.332,.054,.054,.075,brassColor);
    }
    join(X,3.247,0,1.845,.102,.724);
    join(X,3.343,0,1.845,.083,.792);
    for(let k=0;k<5;k++){
     const y=1.147+k*.413;
     join(X,y,0,1.738,.044,.524);
     for(let side of [-1,1]){
      const id=(Math.floor(r()*16)+k)%16,num=2+Math.floor(r()*3);
      if(r()<.134)continue;
      for(let t=0;t<num;t++)stock(X+side*.438+(t-(num-1)*.5)*.177,y+.022,.057,id);
     }
    }
   }
  });
 }
 detail=1;
 for(const s of [-1,1]){
  await bootSlice("Аптека",.65);
  cabinet(s*5.45,-4.841,0,5);
  cabinet(s*10.763,-.462,-s*Q,3);
  join(s*5.53,3.632,-5.093,4.358,.434,.156,green);
  sign(s*5.53,3.635,-5.006,4.18,.375,s<0?'РЕЦЕПТУРНЫЙ ОТДЕЛ':'БЕЗ РЕЦЕПТА','#1b5549','#fff2c7');
 }
 // A wall clock above the apothecary drawers.
 join(0,1.69,-5.072,1.692,2.984,.267,green);
 cyl(0,2.563,-4.874,1.182,.16,brassColor,plain,Q);
 cyl(0,2.563,-4.783,1.058,.061,bone,plain,Q);
 for(let i=0;i<12;i++){
  await bootSlice("Аптека",.65);
  const a=i*PI/6;
  bar(.407*Math.sin(a),2.563+.407*Math.cos(a),-4.744,.49*Math.sin(a),2.563+.49*Math.cos(a),-4.744,.026,black);
 }
 bar(0,2.563,-4.726,-.245,2.735,-4.726,.038,black);
 bar(0,2.563,-4.72,.341,2.779,-4.72,.024,black);
 emblem(0,1.235,-4.811,.86);
 // Walnut dispensing counter with inset painted panels and brass trim.
 solid(0,-1.98,15.516,1.024);counterTop(1.483);
 join(0,.793,-1.98,15.36,1.211,.937,green);
 for(let j=-4;j<=4;j++){
  await bootSlice("Аптека",.65);
  const x=j*1.69;
  join(x,.801,-1.491,1.581,.956,.086,mint);
  join(x,.801,-1.438,1.452,.832,.035,bone);
 }
 join(0,1.418,-1.98,15.543,.129,1.097,honey);
 box(0,1.406,-1.424,15.52,.022,.021,brassColor);
 ao(0,-1.94,19,2.92,.187);
 for(const s of [-1,1]){
  await bootSlice("Аптека",.65);
  plant(s*7.22,-1.89,1.484);
  for(let i=0;i<4;i++)stock(s*(3.46+i*.205),1.484,-1.758,i+1);
  // A slatted waiting bench along each window.
  local(s*6.168,4.067,PI,()=>{
   solid(0,0,2.556,.68);
   for(const u of [-1,1]){
    for(const t of [-1,1])bar(u*1.027,.179,t*.237,u*1.027,.65,t*.237,.051,black);
    bar(u*1.027,.571,-.218,u*1.027,1.176,-.335,.047,black);
   }
   for(let j=0;j<4;j++)join(0,.642,.153*j-.229,2.535,.069,.137,honey);
   for(let j=0;j<3;j++)join(0,.854+.14*j,-.272-.034*j,2.535,.118,.053,honey);
  });
 }
 // Mechanical register and a small brass balance.
 publicItem('register',()=>{
 soft(1.68,1.604,-1.914,.592,.244,.496,0xbac7aa,enamel);
 paintwork(1.68,1.799,-2.047,.461,.219,.172,green);
 sign(1.68,1.809,-1.955,.395,.139,'0  0  0','#192d27','#ead493');
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)cyl(1.47+.069*i,1.739,-1.909+.078*j,.046,.039,i===6?0xa7311c:black);
 box(1.68,1.564,-1.661,.483,.064,.021,green);
 box(1.68,1.564,-1.643,.131,.015,.029,brassColor);
 });
 publicItem('scale',()=>{
 join(-1.72,1.526,-1.927,.742,.087,.326);
 cyl(-1.72,1.811,-1.927,.047,.521,brassColor);
 bar(-2.01,2.04,-1.927,-1.43,2.04,-1.927,.033,brassColor);
 for(const x of [-2.006,-1.434]){
  for(const s of [-1,1])bar(x,2.043,-1.927,x+s*.108,1.73,-1.927,.009,brassColor);
  cyl(x,1.72,-1.927,.242,.029,brassColor);
 }
 });
 publicItem('journal',()=>{
  box(-.42,1.49,-1.822,.467,.014,.329,bone);
  for(let j=0;j<5;j++)box(-.39,1.498,-1.92+j*.043,.236,.001,.004,green);
 });
 publicItem('pen',()=>local(-.48,-1.804,.38,()=>deskPen(0,1.506,0,green)));
 detail=0;
 for(const x of [-8,-4,0,4,8])for(const z of [-3,1.42]){
  await bootSlice("Аптека",.65);
  for(const s of [-1,1])bar(x+s*.887,3.915,z,x+s*.887,3.519,z,.018,metal);
  paintwork(x,3.493,z,2.393,.116,.442,bone);
  for(const s of [-1,1])bar(x-1.11,3.398,z+s*.108,x+1.11,3.398,z+s*.108,.063,white,tube);
 }
}
