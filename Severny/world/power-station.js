// Northern power station. The town coordinates remain live in both halls.
function inStation(x,z){return Math.abs(x+73)<60&&Math.abs(z+266)<16}
let stationPlot;
async function powerStation(){
 const r=rng('northern station'),steelBlue=0x456372,lightBlue=0x729198,concrete=0xacaa9e,
  coal=0x242e34,white=0xe0dfd1,yellow=0xe09927,oxide=0x953e2c;
 const glow=material(fleck,'GRIDLIGHT'),screenMat=material(fleck,'SCOPES');
 const lamp=material(fleck,'DAYLIGHT');
 const stone=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#e2dfd4',0,0,w,h);stains(g,r,w,h,152);
  for(let i=0;i<196;i++)rect(g,'#352c220c',r()*w,0,1+r()*6,r()*154);
  grain(g,r,81);
 }),'POWERSTONE');
 const cast=(x,y,z,w,h,d,c=concrete)=>put(cube,stone,c,x,y,z,w,h,d,0,0,0,1,Math.max(w,d)/5,h/5);
 const enamelBox=(x,y,z,w,h,d,c=lightBlue)=>box(x,y,z,w,h,d,c,enamel);
 const lit=(x,y,z,w,h,d,c=0x47f6ac)=>box(x,y,z,w,h,d,c,glow);
 const drum=new T.CylinderGeometry(.5,.5,1,64);
 const disc=(x,y,z,w,h,c,mat=plain)=>put(drum,mat,c,x,y,z,w,h,w);
 const ringGeo=new T.TorusGeometry(1,.019,7,72);
 const ringAt=(x,y,z,R,c,mat=plain)=>put(ringGeo,mat,c,x,y,z,R,R,R,0,Q);
 function plaque(x,y,z,w,h,words,bg='#213f50',fg='#eee8d7',a=0){
  const t=paint(1024,176,g=>{
   rect(g,bg,0,0,1024,176);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
   g.font='bold 119px Arial';g.fillText(words,512,94,970);
  },false);
  face(x,y,z,w,h,whiteC,material(t,'BADGE'),a);
 }
 zone(-73,-266,87,25);
 solid(0,0,120,32);stationPlot=town.boxes.at(-1);
 cast(0,.068,0,120.14,.36,32.13,0x646e6d);
 for(const side of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  solid(0,side*15.76,120,.5);
  solid(side*59.75,0,.5,32);
  const height=side<0?34:17;
  cast(side*59.785,height/2,0,.46,height,32);
  for(let j=-3;j<=3;j++){
   face(side*60.04,height*.54,j*4.4,4.37,height*.89,concrete,panels,side*Q,j+4);
   cast(side*60.22,height*.48,j*4.4-2.16,.54,height*.96,.27);
  }
  for(let j=0;j<20;j++){
   const x=-57+j*6,H=x<6?34:17,Z=side*15.77;
   cast(x,H/2,Z,6,H,.46);
   cast(x-2.86,H/2,side*16.23,.41,H,.76,0x848682);
   for(let y=2;y<H-1;y+=4){
    face(x,y,side*16.05,5.97,3.98,pick(r,[0xbdb7a5,0xb0afa1,0x9c9b95]),panels,side<0?PI:0,j%8);
   }
   for(let y=8;y<H-2;y+=9){
    if(j===9||j===10)continue;
    for(const k of [-1,0,1])face(x+k*1.67,y,side*16.13,1.64,4.71,0x91a4a8,glass,side<0?PI:0,j%7,-.19);
    for(const v of [-1,1])cast(x,y+v*2.39,side*16.24,5.24,.17,.55);
   }
   cast(x,H-1.6,side*16.34,6,1.94,.76,oxide);
   cast(x,1.16,side*16.14,6,2.32,.39,steelBlue);
  }
 }
 for(const [x,w,h] of [[-27,66,34],[33,54,17]]){
  await bootSlice("Северная АЭС",.65);
  cast(x,h,0,w+.74,.65,33.42,coal);
  box(x,h+.41,0,w+.88,.18,33.54,whiteC,snow);
 }
 cast(6,25.5,0,.5,17,31.9);
 // Containment dome, vent stack and cooling tower.
 disc(-27,37,0,28,6,0xcac8bb,stone);
 put(round,stone,white,-27,39.97,0,28,22,28);
 for(const h of [35,39.9])disc(-27,h,0,28.42,.51,oxide);
 for(let j=0;j<12;j++){
  await bootSlice("Северная АЭС",.65);
  const rad=4.8-j*.17;
  disc(15,19.5+j*5,-7,rad,5,j%2?white:oxide,stone);
  if(j%3===2)ringAt(15,22+j*5,-7,rad*.58,metal);
 }
 disc(15,77.13,-7,3.11,.36,coal);lit(15,77.63,-7,.6,.87,.6,0xff351a);
 steam(15,77.3,-7);
 const mainStation=group;
 townSite('tower',-154,-266,15,15,51,()=>{
  zone(-154,-266,40,25);
  // Continuous concrete skirt below the cooling tower's lower ring.
  const shell=turned([[14.85,-.35],[14.85,.56],[14,3],[12,9],[10.45,16],[9.3,24],[8.65,32],[8.52,39],[8.86,45],[9.55,51],[9.12,51],[8.53,45],[8.21,39],[8,35]]);
  put(shell,stone,0xbab9af,0,0,0,1,1,1,0,0,0,1,12,6);
  for(let i=0;i<32;i++){
   const a=i*TAU/32;
   // Closely spaced slices fill the circular footprint for cars and walkers.
   const dz=29.7/32,z=(i-15.5)*dz,edge=Math.max(0,Math.abs(z)-dz/2);
   solid(0,z,2*Math.sqrt(14.85**2-edge**2),dz);
   if(i%8===0)steam(3.9*Math.cos(a),51,3.9*Math.sin(a));
  }
  ringAt(0,3.15,0,13.97,coal);ringAt(0,50.9,0,9.42,white);
  disc(0,.23,0,29.88,.62,steelBlue);
 });
 group=mainStation;origin(-73,-266);
 for(const x of [-48,-14,22,48]){
  await bootSlice("Северная АЭС",.65);
  for(let k=0;k<2;k++){
   const X=x+k*1.2;
   bar(X,.4,17,X,x>0?16:31,17,.74,k?oxide:0x9da8aa);
   solid(X,17,.81,.81);
   for(let h=2;h<(x>0?16:31);h+=3)cyl(X,h,17,.92,.16,coal);
  }
 }
 // Public entrance. Deep overhang, signal strip and station insignia.
 cast(0,.089,18.3,12.41,.319,4.9);
 cast(0,5.15,18,14.17,.54,4.84,steelBlue);
 for(const s of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  cast(s*5.7,2.48,19.6,.59,4.96,.6);solid(s*5.7,19.6,.62,.62);
  cast(s*3.1,2.49,16.56,.74,4.98,1.27);
  enamelBox(s*1.36,2.28,16.45,2.69,4.25,.25,steelBlue);
  face(s*1.36,2.713,16.624,2.17,1.61,0x687a80,glass,0,2,-.25);
  bar(s*.42,1.46,16.77,s*.42,2.27,16.77,.093,white);
  lit(s*2.91,2.48,17.22,.103,3.65,.115);
 }
 solid(0,16.49,5.87,.34);
 door(0,.25,16.24,0,'station','plant');
 plaque(0,4.49,16.76,4.66,.657,'ПРОХОДНАЯ');
 lit(0,4.82,18.72,5.34,.067,.199,white);light(0,4.3,19,9);
 cast(0,9.26,16.86,20.4,3.23,1.098,steelBlue);
 plaque(0,9.26,17.425,20,2.944,'СЕВЕРНАЯ АЭС');
 for(const s of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  const X=-27+s*4.5;
  cast(X,24.5,16.91,9,6.52,1.01,concrete);
 }
 plaque(-27,24.5,17.44,17.91,6.43,'БЛОК  01','#883728');
 // Continuous interior with one high bay and a glazed control wing.
 zone(-73,-266,70,15);group.station=true;
 local(5,14.93,PI,()=>dismantlingBench(.253));
 const floorTile=material(fineSurface(384,(g,w,h)=>{
  rect(g,'#343c40',0,0,w,h);
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   rect(g,pick(r,['#8c9793','#858f8b','#89938d']),i*96+1,j*96+1,94,94);
  }
  stains(g,r,w,h,130);grain(g,r,49);
 }),'POWERFLOOR');
 floor(0,.253,0,119.24,31.54,whiteC,floorTile,28,7.44);
 for(const s of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  cast(0,1.93,s*15.46,119.2,3.86,.11,steelBlue);
  cast(0,3.88,s*15.35,119.2,.19,.16,white);
  for(let j=0;j<19;j++){
   const x=-56+j*6.33,H=x<6?33.65:16.66;
   if(Math.abs(x)<4.4||(s<0&&x>6))continue;
   cast(x,H*.5,s*15.16,.57,H,.8,0x657876);
   solid(x,s*15.16,.58,.81);
   for(let h=6;h<H;h+=8)lit(x,h,s*14.77,.185,2.26,.13,white);
  }
 }
 for(const s of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  enamelBox(s*1.36,2.28,15.28,2.71,4.25,.288,steelBlue);
  box(s*1.36,2.671,15.12,2.24,1.416,.05,coal);
  bar(s*.53,1.38,15.03,s*.53,2.12,15.03,.075,white);
 }
 solid(0,15.26,5.46,.31);
 sign(0,4.13,15.086,2.54,.56,'ВЫХОД','#215e42','#fffdeb',PI);
 for(const [x,label] of [[-4.9,'← РЕАКТОРНЫЙ ЗАЛ'],[4.9,'БЛОЧНЫЙ ЩИТ →']]){
  await bootSlice("Северная АЭС",.65);
  for(const s of [-1,1])bar(x+s*2.62,4.38,12.68,x+s*2.62,33.7,12.68,.045,coal);
  box(x,4,12.68,6.67,1,.127,steelBlue);
  plaque(x,4,12.763,6.51,.886,label);
 }
 // Access opening in the dividing wall; observation glazing faces the reactor.
 cast(6,12.38,0,.49,9.24,31.44);
 cast(6,.869,-5.27,.49,1.74,20.96,steelBlue);
 solid(6,-5.27,.49,20.96);
 cast(6,3.88,13.72,.49,7.76,4.1);solid(6,13.72,.49,4.1);
 cast(6,6.847,8.44,.49,1.826,6.46);
 const clear=material(fleck,'CABINETGLASS');
 face(6,4.738,-5.27,20.96,6.1,whiteC,clear,Q);
 for(let i=0;i<=7;i++)box(6,4.74,5.17-2.97*i,.56,6.07,.145,coal);
 for(const z of [5.26,11.67]){
  await bootSlice("Северная АЭС",.65);
  box(6,3.05,z,.66,6.1,.37,yellow);solid(6,z,.66,.37);
 }
 lit(6,5.986,8.46,.69,.15,6.24);
 plaque(5.71,7.17,8.46,6.1,1.02,'БЩУ — 01','#22444d','#f6e5bb',-Q);
 plaque(6.29,7.17,8.46,6.1,1.02,'РЕАКТОРНЫЙ ЗАЛ','#22444d','#f6e5bb',Q);

 // Paired maintenance registers on opposite sides of the observation glass.
 for(const [x,z,n] of [[12,-4,'17'],[-5,4,'82']]){
  await bootSlice("Северная АЭС",.65);
  solid(x,z,2.12,1.04);
  enamelBox(x,1.15,z,2.12,.11,1.04,0x885d3a);
  for(const s of [-1,1])enamelBox(x+s*.87,.69,z,.28,.84,.9,steelBlue);
  box(x,1.243,z,.53,.087,.67,0x945735);
  box(x,1.291,z,.455,.014,.59,0xffedc4);
  for(let i=0;i<8;i++)box(x,1.3,z-.13+i*.04,.35,.006,.009,steelBlue);
  box(x,1.49,z-.43,1.55,.56,.05,steelBlue);
  plaque(x,1.51,z-.399,1.47,.31,'НАРЯД  № '+n);
  lit(x+.64,1.8,z-.43,.12,.08,.08,0xffbd62);
 }
 // Yellow bridge crane and suspended hoist above the shield.
 for(const s of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  box(-27,23,s*13.96,65,.66,.72,coal);
  for(let k=0;k<4;k++){
   const h=7+k*2.15;
   bar(-58,h,s*14.19,4,h,s*14.19,1.19,k===2?oxide:steelBlue);
   for(let x=-56;x<5;x+=4)bar(x,h,s*14.19,x+.16,h,s*14.19,1.38,coal);
  }
  box(-25+s*2.52,24.39,0,.78,2.1,29.3,yellow);
  for(const z of [-12,-6,0,6,12])box(-25,24.22,z,5.4,.51,.46,yellow);
  for(const z of [-1.12,1.12])bar(-25+s*1.1,24.9,z,-25+s*.87,17.74,z*.7,.075,coal);
 }
 box(-25,25.94,0,7.23,1.03,4.78,steelBlue);
 box(-25,17.77,0,2.4,.86,2.23,yellow);
 for(let i=0;i<5;i++)box(-26+i*.5,17.77,1.126,.21,.853,.024,coal);
 for(let x=-56;x<5;x+=7){
  await bootSlice("Северная АЭС",.65);
  cast(x,32.85,0,.55,1.37,31.29,steelBlue);
  for(let z=-10;z<=10;z+=5)lit(x,32.11,z,.58,.087,3.8,white);
 }
 local(-25,0,0,()=>{
  // Segmented shielding, illuminated inspection bands and maintenance gallery.
  disc(0,.63,0,17,.768,coal);
  disc(0,1.079,0,16.58,.22,yellow);
  disc(0,2.68,0,15.77,3.04,steelBlue,enamel);
  disc(0,6.11,0,12.41,6.43,0x457283,enamel);
  disc(0,10.19,0,12.83,1.33,steelBlue);
  put(round,stone,white,0,10.79,0,12.43,4.17,12.43);
  disc(0,12.93,0,4.56,.54,coal);
  disc(0,13.43,0,3.23,.57,yellow);
  for(const y of [2.91,3.94,5.17,8.52,9.58,10.86]){
   const radius=y<4?7.954:6.464;
   ringAt(0,y,0,radius,coal);
   ringAt(0,y-.247,0,radius-.028,0x48deff,glow);
  }
  disc(0,4.23,0,17.54,.284,steelBlue);
  for(const y of [4.67,5.29])ringAt(0,y,0,8.59,yellow);
  for(let j=0;j<40;j++){
   const a=j*TAU/40;
   local(0,0,a,()=>{
    solid(0,8.29,1.54,.579);
    box(0,4.798,8.59,.094,1.16,.094,yellow);
    box(0,2,7.884,.96,1.51,.19,j%5===0?yellow:lightBlue);
    box(0,7.148,6.27,.83,3.34,.3,j%4?lightBlue:steelBlue);
    lit(0,6.941,6.441,.104,2.341,.04,0x54dcff);
    cyl(0,11.115,5.558,.39,.71,coal);
    if(!(j%5)){
     for(const u of [-.38,.38]){
      bar(u,4.7,6.88,u,9.81,6.88,.45,white);
      bar(u,9.81,6.88,u,10.37,6.11,.45,white);
      for(const h of [5.51,7.86,9.31])cyl(u,h,6.88,.54,.145,oxide);
     }
    }
    const a2=TAU/40;
    bar(0,1.26,9.75,9.75*Math.sin(a2),1.26,9.75*Math.cos(a2),.069,yellow);
    cyl(0,.764,9.75,.071,1.045,yellow);
    solid(0,9.75,1.42,.155);
    floor(0,.27,10.37,.819,.248,yellow);
   });
  }
  for(const a of [Q,0,-Q,PI])local(0,0,a,()=>{
   box(0,2.312,8.008,4.83,1.26,.179,coal);
   plaque(0,2.514,8.12,4.63,.694,'РЕАКТОР  01');
   lit(0,2.032,8.129,3.81,.101,.03);
  });
 });
 // Working machine gallery, repeated trusses and amber status lamps.
 for(const s of [-1,1]){
  await bootSlice("Северная АЭС",.65);
  floor(-25,.269,s*11.83,55,.111,yellow);
  floor(-25,.269,s*12.01,55,.055,white);
  floor(-38.6+s*1.77,.269,0,.137,23.54,yellow);
  for(let j=0;j<20;j++)floor(-39+s*.96,.271,-10.65+j*1.12,.117,.56,white);
 }
 for(let i=0;i<4;i++){
  await bootSlice("Северная АЭС",.65);
  const z=-10.2+i*6.8;
  cast(-49,.69,z,10.8,.93,4.45,steelBlue);solid(-49,z,10.84,4.49);
  bar(-53,2.65,z,-45,2.65,z,3.26,lightBlue);
  for(let k=0;k<12;k++)bar(-52+k*.45,2.65,z,-51.83+k*.45,2.65,z,3.5,steelBlue);
  bar(-45,2.65,z,-44.75,2.65,z,2.38,coal);
  bar(-44.75,2.65,z,-44.68,2.65,z,1.146,0x4ff1ad,glow);
  bar(-53,2.65,z,-58.98,2.65,z,1.091,oxide);
  bar(-51,3,z,-51,14,z,.88,concrete);
  bar(-51,14,z,-59.65,14,z,.88,concrete);
 }
 // An industrial control room with wraparound indicator walls and analog desks.
 const panelAtlas=material(await atlasBoot(4,256,function synoptic(g,R,i,w){
  rect(g,'#283639',0,0,w,w);
  rect(g,'#576969',4,4,248,248);rect(g,'#202e30',7,7,242,242);
  g.font='bold 15px monospace';g.fillStyle='#ffdeb0';g.fillText('БЛОК  01   /   '+String(i+1).padStart(2,'0'),20,29);
  for(let j=0;j<4;j++){
   const x=41+j*58;
   dot(g,'#151c1c',x,66,24);dot(g,'#e3dbbf',x,66,20);
   for(let k=-4;k<=4;k++)line(g,'#252629',1,x+13*Math.sin(k*.42),66-13*Math.cos(k*.42),x+18*Math.sin(k*.42),66-18*Math.cos(k*.42));
   line(g,'#822d17',2,x,70,x+R()*24-12,52);
   line(g,j%2?'#e7b269':'#62bbba',2,x,92,x,112+j*8,210-x*.55,112+j*8,210-x*.55,164);
   for(let m=0;m<3;m++){
    const y=173+m*24;
    rect(g,'#7c8980',x-24,y-6,47,17);
    for(let n=0;n<3;n++)dot(g,pick(R,['#182526','#172123','#fbbb4d','#58c999']),x-15+n*15,y+2,5);
   }
  }
 }),'SYNOPTIC',4);
 const controls=material(await atlasBoot(2,192,function keys(g,R,i,w){
  rect(g,'#48605d',0,0,w,w);
  for(let j=0;j<6;j++)for(let k=0;k<7;k++){
   rect(g,'#1c2a2a',6+j*31,9+k*25,26,21);
   rect(g,pick(R,['#347554','#d9c694','#933222','#58625e']),9+j*31,12+k*25,20,13);
  }
 }),'KEYBANK',2);
 function consoleBank(x,z,a,count){
  local(x,z,a,()=>{
   solid(0,.01,count*1.51-.02,1.42,.25,1.74);counterTop(1.317);
   for(let i=0;i<count;i++){
    const X=(i-(count-1)*.5)*1.51;
    enamelBox(X,.779,0,1.49,1.046,1.39,steelBlue);
    box(X,.449,.665,1.464,.22,.11,coal);
    enamelBox(X,1.58,-.399,1.485,.793,.57);
    box(X,1.595,-.092,1.31,.688,.073,coal);
    face(X-.297,1.595,-.049,.621,.505,whiteC,screenMat);
    face(X+.315,1.595,-.048,.543,.573,whiteC,panelAtlas,0,(i+4)%16);
    put(quad,controls,whiteC,X,1.316,.289,1.38,.736,1,0,-Q,i%4);
    if(i%4===0)publicItem('mug',()=>chinaCup(X-.51,1.319,.389,0xede0c6,0x3c2718,0x325582));
    if(i%4===2){
     publicItem('book',()=>hardback(X+.38,1.319,.334,.291,.045,.194,0x663425),['Журнал смены','Shift ledger']);
     publicItem('pen',()=>deskPen(X+.58,1.326,.337,0x273b4e));
    }
    for(let k=0;k<5;k++){
     cyl(X-.53+k*.265,1.36,.588,.105,.087,k===0?oxide:coal);
     lit(X-.49+k*.23,1.934,-.089,.116,.044,.048,k===3?0xffbe38:0x39e896);
    }
    if(i%2===0){
     cyl(X,.57,1.71,.093,.655,metal);
     cyl(X,.304,1.71,.682,.08,coal);
     box(X,.891,1.71,.63,.142,.598,0x4a3228);
     box(X,1.182,1.971,.604,.624,.134,0x503329);
     solid(X,1.725,.631,.64,.25,1.25);
    }
   }
  });
 }
 // An angled bank faces the door, with a second bank beneath the main board.
 consoleBank(20,-1.23,.38,9);consoleBank(38,-6.84,0,9);consoleBank(34,3,.04,8);consoleBank(48,4.1,-.72,7);
 for(let j=0;j<19;j++){
  await bootSlice("Северная АЭС",.65);
  const X=10.6+j*2.51;
  enamelBox(X,2.59,-13.84,2.49,4.686,1.37);
  solid(X,-13.84,2.49,1.39);
  for(const y of [1.874,3.787])face(X,y,-13.124,2.32,1.825,whiteC,panelAtlas,0,(j+(y>3?3:0))%16);
  for(let n=0;n<8;n++)lit(X-.994+n*.281,.792,-13.1,.146,.119,.101,n%4?0x51e9a1:0xffae38);
 }
 for(const [x,z,number] of [[15.8,.46,'01'],[33.25,3.05,'02'],[45.74,-13.1,'03']]){
  await bootSlice("Северная АЭС",.65);
  box(x,2.27,z,.07,.63,.07,steelBlue);
  box(x,2.62,z,.81,.41,.075,coal);
  sign(x,2.62,z+.044,.77,.37,number,'#142d33','#ffda85');
 }
 plaque(33,8.248,-15.253,21,2.38,'БЛОЧНЫЙ ЩИТ УПРАВЛЕНИЯ');
 plaque(33,6.118,-15.257,13.21,1.295,'БЛОК  01    •    В РАБОТЕ','#135442','#a6ffbe');
 for(const x of [16,50]){
  await bootSlice("Северная АЭС",.65);
  box(x,7.773,-15.241,9.82,4.991,.43,coal);
  face(x,7.774,-15.015,9.36,4.55,whiteC,screenMat);
 }
 for(let j=0;j<8;j++){
  await bootSlice("Северная АЭС",.65);
  const z=-10.5+j*3;
  box(58.86,2.31,z,1.08,4.14,2.95,steelBlue);
  solid(58.86,z,1.08,2.95);
  for(const a of [-1,1]){
   enamelBox(58.297,2.432,z+a*.704,.063,3.72,1.36);
   for(let k=0;k<8;k++)box(58.256,3.05+k*.088,z+a*.704,.043,.039,1.02,coal);
   lit(58.221,2.52,z+a*.704,.08,.105,.201);
  }
 }
 for(let x=10;x<59;x+=6){
  await bootSlice("Северная АЭС",.65);
  cast(x,10.316,0,.49,.647,31.46,steelBlue);
  for(let k=-2;k<=2;k++){
   const z=k*5.49;
   box(x,9.88,z,.651,.261,3.81,coal);
   lit(x,9.728,z,.537,.073,3.61,white);
  }
 }
 for(const s of [1])for(let x=10;x<59;x+=4){
  await bootSlice("Северная АЭС",.65);
  box(x,6,s*15.25,2.4,1.2,.3,coal);
  for(let k=0;k<6;k++)box(x,5.51+k*.18,s*15.043,2.398,.064,.148,steelBlue);
 }
}
