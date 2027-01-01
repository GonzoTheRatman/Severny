await loading('Оборудование',.476);
// Field equipment · paper plan, wristwatch and local progress.
let tool='',lift=null;
const liftWorks=b=>b.floors===9||b.floors===12&&b.id!==16;
const floorHere=()=>flat?flat.floor:lift?lift.at:currentBlock?1+Math.round(player.y/currentBlock.level):0;
function mapPosition(){
 if(!currentBlock)return [player.x,player.z];
 const b=currentBlock,along=((entrance-1)*6+3)*b.unit-b.width/2;
 return [b.x+along*Math.cos(b.a),b.z-along*Math.sin(b.a)];
}
function mapHeading(){
 if(driving)return yaw+(keys.KeyR?PI:glance);
 if(!currentBlock)return yaw;
 return yaw+currentBlock.a+(flat&&!flat.doorIndex?PI:0);
}
// Non-residential buildings on the paper plan, as [centre x, centre z, width, depth].
const landmarks=[[-73,-266,120,32],[-154,-266,25,25],[121,-263,45,17],[183,-255,9,9],[38,119,22,34],[-29,75,14,21],[35,-91,23,11],[-38,153,38,14],[-325,-253,130,56],[-213,-250,24,16],[35.5,294,47,18],[30,271.5,36,27]];
function drawMap(){
 const g=$('sheet').getContext('2d'),r=rng('survey'),ink='#1c211f',rust='#bd3022',paper='#e2ddc9',blue='#21558a';
 const [hereX,hereZ]=mapPosition();
 survey.targets=[];
 const label=(title,x,y,size,color=ink,align='center',face='Arial',weight='bold')=>{
  g.fillStyle=color;g.textAlign=align;g.font=weight+' '+size+'px '+face;g.textBaseline='middle';g.fillText(tr(title),x,y);
 };
 const border=(x,y,w,h,c,l=1)=>{g.strokeStyle=c;g.lineWidth=l;g.strokeRect(x,y,w,h)};
 function marker(x,y,heading){
  dot(g,'#aa291333',x,y,16);
  if(heading!==undefined){
   g.save();g.translate(x,y);g.rotate(-heading);
   g.beginPath();g.moveTo(0,-26);g.lineTo(9,-7);g.lineTo(0,-10);g.lineTo(-9,-7);g.closePath();
   g.lineJoin='round';g.strokeStyle='#fff8df';g.lineWidth=4;g.stroke();
   g.fillStyle='#c71d16';g.fill();g.restore();
  }
  dot(g,'#fff8df',x,y,10.4);dot(g,'#c71d16',x,y,7.85);
  dot(g,'#f95939',x-1.6,y-2,2.4);
 }
 g.setTransform(2,0,0,2,0,0);rect(g,paper,0,0,1080,900);
 for(let i=0;i<5600;i++)dot(g,i%2?'#91542e08':'#fff9ce10',r()*1080,r()*900,r()*5);
 border(17,17,1046,866,ink,1.3);border(21,21,1038,858,ink,.5);
 label('СЕВЕРНЫЙ',42,51,30,ink,'left','Arial Black,Arial','900');
 label('ПЛАН ГОРОДА',273,53,14,rust,'left');
 const location=currentBlock?tr(currentBlock.name)+tr('    /    Дом ')+currentBlock.id+tr('    /    Этаж ')+floorHere()+(flat?tr('    /    Кв. ')+flat.num:''):'Северный    /    План города';
 if(currentBlock)label(location,1039,52,16,ink,'right','Consolas');
 g.save();g.translate(540,444);
 g.beginPath();g.rect(-503,-365,1006,730);g.clip();
 rect(g,'#dfdabd',-503,-365,1006,730);
 // A north-up metre grid. Screen down is +Z, the same basis as town generation.
 // Trees are drawn from the sample and mirrored into the eastern margin.
 const sampled=trees.filter(t=>!t.mirror);
 for(let i=0;i<sampled.length;i+=2){
  const t=sampled[i];
  for(const m of t.x<-377?[1,-1]:[1]){
   dot(g,'#738e6035',m*t.x,t.z,6+t.h*.51);
   dot(g,'#607e5655',m*(t.x+3),t.z-4,2.3);
  }
 }
 for(let i=0;i<streets.length;i++){
  const s=streets[i],x=s.x-s.w*.5,z=s.z-s.d*.5;
  rect(g,'#a69b7a',x-1,z-1,s.w+2,s.d+2);
 }
 for(const s of streets)rect(g,s.w>10&&s.d>10?'#f7edd1':'#fff4d8',s.x-s.w*.5,s.z-s.d*.5,s.w,s.d);
 rect(g,'#c7c1a8',-136,-244,56,22);rect(g,'#f7edd1',-112,-222,8,5);
 for(const p of stationWalk)rect(g,'#fff4d8',p.l,p.b,p.w,p.d);
 mapTarget(-108,-233,56,22,bi('Стоянка','Parking'));
 for(let x=-500;x<500;x+=100)line(g,'#6b674434',.72,x,-365,x,365);
 for(let y=-300;y<=300;y+=100)line(g,'#6b674434',.72,-503,y,503,y);
 for(let x=-501;x<503;x+=9)line(g,ink,1.1,x,trackZ(x)-5,x,trackZ(x)+5);
 for(const side of [-2,2]){
  g.beginPath();for(let x=-503;x<=503;x+=2)g.lineTo(x,trackZ(x)+side);
  g.strokeStyle=ink;g.lineWidth=1.4;g.stroke();
 }
 for(const a of yards)rect(g,'#909e695e',a.l,a.b,a.r-a.l,a.f-a.b);
 const names=['СЕВЕРНАЯ АЭС',bi('Градирня','Cooling tower'),'Почта',bi('Водонапорная башня','Water tower'),'Дом культуры','Магазин','Аптека','Мемориал','Старое кладбище','Столовая','Школа','Школа'];
 const services=['station',null,'post',null,'culture','grocer','pharmacy',null,null,'canteen','school','school'];
 for(const [i,[x,z,w,d]] of landmarks.entries()){
  mapTarget(x,z,w,d,tr(names[i]),null,services[i]);
  if(x===-325){
   rect(g,'#afb093',-390,-281,130,56);border(-390,-281,130,56,ink);
   for(const i of [-378,-361,-344,-306,-289,-272])for(const j of [-271,-235]){
    line(g,ink,1.3,i,j-5,i,j+5);line(g,ink,1.3,i-3,j-2,i+3,j-2);
   }
   continue;
  }
  rect(g,'#989178',x-w/2,z-d/2,w,d);border(x-w/2,z-d/2,w,d,ink);
 }
 mapTarget(0,-290,1000,9,tr('ЖЕЛЕЗНАЯ ДОРОГА'));
 for(const b of blocks){
  const side=Math.abs(Math.sin(b.a))>.5,w=side?15:b.width,d=side?b.width:15;
  rect(g,b.id===37&&!sitesById.get(37).renewed?'#92918a':'#c3af8b',b.x-w/2,b.z-d/2,w,d);
  border(b.x-w/2,b.z-d/2,w,d,ink,1.65);
  label(b.id,b.x,b.z+(b.id<=2?-11:.5),side?10:11,'#484333');
  mapTarget(b.x,b.z,w,d,tr(b.name)+' · № '+b.id,b);
 }
 // A narrow paper-coloured halo keeps small names clear across road edges.
 const captions=[
  ['Северная АЭС',-73,-266],[names[1],-154,-244],['Почта',121,-281],
  [names[3],199,-244],['Дом культуры',39,146],['Магазин',-35,56],
  ['Аптека',35,-105],['Мемориал',-38,169],['Старое кладбище',-325,-253],
  ['Столовая',-213,-269],['Школа',36,314]
 ];
 g.save();g.textAlign='center';g.textBaseline='middle';g.font='600 10.5px Arial';
 g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#e7e1c9df';g.fillStyle='#504534';
 for(const [name,x,z] of captions){
  g.strokeText(tr(name),x,z);g.fillText(tr(name),x,z);
 }
 g.restore();
 // The player's own flat and car, as small house and car icons. Each icon is hidden while
 // the player is inside that place, since the player is then standing in it.
 const drawIcon=(x,y,outline)=>{
  g.save();g.translate(x,y);g.beginPath();outline();g.closePath();
  g.lineJoin='round';g.lineWidth=3;g.strokeStyle='#fff8df';g.stroke();
  g.fillStyle=blue;g.fill();g.restore();
 };
 const houseIcon=(x,y)=>{
  drawIcon(x,y,()=>{g.moveTo(-7,1);g.lineTo(0,-7);g.lineTo(7,1);g.lineTo(5,1);g.lineTo(5,7);g.lineTo(-5,7);g.lineTo(-5,1)});
  g.save();g.translate(x,y);g.fillStyle='#fff8df';g.fillRect(-1.6,3,3.2,4);g.restore();
 };
 const carIcon=(x,y)=>{
  drawIcon(x,y,()=>{g.rect(-4.5,-8,9,16)});
  g.save();g.translate(x,y);g.fillStyle='#fff8df';g.fillRect(-3,-5.5,6,3);g.fillRect(-3,3,6,2.2);g.restore();
 };
 const flatDoor=town.doors.find(d=>d.id===OWN_DOOR);
 if(flatDoor&&!(inside&&flat?.id===OWN_FLAT))houseIcon(flatDoor.x,flatDoor.z);
 for(const goal of searching()?remainingDrops().map(dropDoor):[destination()])if(goal){
  g.save();g.translate(goal.x,goal.z);g.strokeStyle='#ac321f';g.lineWidth=3.6;
  g.beginPath();g.ellipse(0,0,19,16,-.45,0,TAU);g.stroke();dot(g,'#ac321f',0,0,4);g.restore();
 }
 if(army&&driving!==army){
  carIcon(army.x,army.z);mapTarget(army.x,army.z,12,18,'№ 412');
 }
 if(hallJob()){
  const post=town.doors.find(d=>d.type==='culture');
  if(post){g.save();g.strokeStyle='#a83928';g.lineWidth=2.3;g.beginPath();g.ellipse(post.x,post.z,26,16,-.28,0,TAU);g.stroke();g.restore()}
 }
 if(ownCar&&driving!==ownCar)carIcon(ownCar.x,ownCar.z);
 for(const s of ruins){
  line(g,rust,2,s.x-5,s.z-5,s.x+5,s.z+5);
  line(g,rust,2,s.x-5,s.z+5,s.x+5,s.z-5);
 }
 g.save();g.translate(-475,-230);
 label('N',0,-37,17);line(g,ink,1.5,0,-20,0,24,-8,2,0,-24,8,2,0,24);
 line(g,ink,1.25,-16,1,16,1);g.restore();
 g.restore();
 border(37,79,1006,730,ink,1.3);
 marker(hereX+540,hereZ+444,mapHeading());
 marker(62,845);label(tr('Вы здесь'),85,846,17,ink,'left');
 for(let i=0;i<4;i++){rect(g,i%2?paper:ink,466+i*25,847,25,6);border(466+i*25,847,25,6,ink)}
 label('0',466,836,13);label('100 м',566,836,13);
 // Ironed-in folds and mottled edges.
 for(const x of [271,538,812,450]){
  g.save();if(x===450){g.translate(1080,0);g.rotate(Q)}
  const grad=g.createLinearGradient(x-23,0,x+21,0);
  grad.addColorStop(0,'#805d3700');grad.addColorStop(.46,'#77572e37');grad.addColorStop(.51,'#fffadc59');grad.addColorStop(1,'#fffae000');
  rect(g,grad,x-23,0,44,1090);g.restore();
 }
 for(let i=0;i<13;i++)border(i,i,1080-i*2,900-i*2,'#67431f12',2);
 grain(g,r,17);
 drawNavigation(g);
}
// First-person wrist model. It has its own near-field camera so walls cannot
// clip the glove. The LCD is a dynamic canvas on the recessed watch face.
let wrist=null,raise=0,displayMinute=-1,displayWeather=-1;
function makeWrist(){
 const world=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,3000),arm=new T.Group();
 cam.position.z=1400;world.add(arm);
 const key=new T.DirectionalLight(0xffe6c6,2.4);key.position.set(-3,6,5);
 const rimLight=new T.DirectionalLight(0x9fc8ff,1.8);rimLight.position.set(1,2,-2);
 world.add(key,rimLight,new T.HemisphereLight(0xe4f0ff,0x94877c,1.45));
 const surface=(color,roughness=.65,metalness=0,map=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map});
 const weave=textile.uniforms.tex.value,coat=surface(0x303f4b,.81,0,weave),seam=surface(0x19232b,.83,0,weave),
 wool=surface(0x42413d,.94,0,weave),knit=surface(0x2a2927,.91,0,weave),rubber=surface(0x242623,.48),
 steel=surface(0x989d99,.23,.68),caseMat=surface(0x454947,.36,.48),dark=surface(0x111515,.29,.26);
 const curve=new T.SphereGeometry(.5,32,20);
 function piece(shape,mat,x,y,z,w,h,d,angle=0){
  const m=new T.Mesh(shape,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;arm.add(m);return m;
 }
 // Padded outer sleeve, rib-knit cuff, winter glove and thumb seam.
 piece(curve,wool,51,0,-12,937,356,285);
 for(let i=0;i<5;i++){
  const a=-330-133*i;
  piece(curve,coat,a,-.048*i*120,-10,320,435+41*i,365+38*i,.03*i);
  piece(curve,seam,a-64,-5*i,-12,114,421+i*42,352+42*i);
 }
 piece(curve,seam,-237,0,-4,128,406,351,.035);
 for(let j=0;j<16;j++)piece(curve,j%2?wool:knit,-212+j*7.7,0,0,36,357,294,.004*j);
 piece(curve,knit,377,-2,-21,556,402,308,-.032);
 piece(curve,wool,381,9,-9,551,386,303,-.038);
 for(let j=0;j<4;j++){
  const y=114-j*76;
  piece(curve,knit,568,y,-57,306-Math.abs(j-1)*21,111,205,-.11+.071*j);
  piece(curve,wool,561,y,-50,307-Math.abs(j-1)*21,103,206,-.11+.071*j);
 }
 piece(curve,knit,382,-142,-51,321,177,196,-.42);
 piece(curve,wool,384,-140,-47,318,165,196,-.42);
 for(let j=0;j<3;j++)piece(curve,knit,392,-61+j*65,130,194,5,7,.035*j);
 for(let i=0;i<2;i++)piece(curve,knit,156+16*i,0,1,38,357,299,-.01);
 // Thick resin strap and moulded bezel with recessed screw heads.
 piece(seat,rubber,0,0,78,188,380,134);
 for(const sign of [-1,1]){
  for(let j=0;j<5;j++)piece(bevel,dark,0,sign*(132+j*10),147-j*j*1.52,184,6,12);
  for(let i=0;i<2;i++)piece(bevel,steel,sign*152,62-i*118,177,25,40,28);
 }
 piece(seat,rubber,0,0,145,315,285,73);
 piece(bevel,caseMat,0,0,182,302,263,36);
 piece(bevel,steel,0,0,196,284,239,17);
 piece(bevel,dark,0,0,206,278,233,15);
 for(let x of [-1,1])for(let y of [-1,1]){
  piece(curve,steel,126*x,100*y,214,11,11,6);
  piece(bevel,dark,126*x,100*y,217,7,1.6,1,x*y*.73);
 }
 const lcd=paint(768,632,()=>{},false);lcd.colorSpace=T.SRGBColorSpace;lcd.generateMipmaps=false;lcd.minFilter=T.LinearFilter;
 const plane=new T.MeshBasicMaterial({map:lcd,toneMapped:false});
 piece(quad,plane,0,0,216,240,197.5,1);
 return {world,cam,arm,lcd,key};
}
function writeLCD(minute,snowLevel,fogLevel){
 const ctx=wrist.lcd.image.getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);
 const text=(s,x,y,sz,c,bold=true)=>{
  ctx.font=(bold?'bold ':'')+sz+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(tr(s),x,y);
 };
 rect(ctx,'#121716',0,0,384,316);
 text('С Е В Е Р',192,24,24,'#dfdcd0');text('КВАРЦ',50,27,11,'#cc9857');text('24 Ч',338,26,13,'#e1ddc6');
 rect(ctx,'#595954',4,50,376,216);rect(ctx,'#080d0e',8,54,368,208);
 const glass=ctx.createLinearGradient(0,58,22,266);
 glass.addColorStop(0,'#677f70');glass.addColorStop(.09,'#abbfa4');glass.addColorStop(1,'#c7d6ab');
 rect(ctx,glass,14,60,356,196);
 text('24 Ч',51,84,16,'#2c3a2f');text('ВРЕМЯ',310,84,15,'#2c3a2f');
 line(ctx,'#3442367a',1,32,101,352,101);
 const pattern=[63,6,91,79,102,109,125,7,127,111];
 const values=[Math.floor(minute/600),Math.floor(minute/60)%10,Math.floor(minute%60/10),minute%10];
 for(let j=0;j<4;j++){
  const bits=pattern[values[j]],x=33+j*74+(j>1?34:0);
  ctx.save();ctx.translate(x,117);ctx.transform(1,0,-.045,1,4,0);
  for(let k=0;k<7;k++){
   const on=bits&(1<<k),c=on?'#17261e':'#42564613';
   const X=[0,58,58,0,0,0,0][k],Y=[0,0,59,118,59,0,59][k];
   ctx.save();ctx.translate(X,Y);
   if(k!==0&&k!==3&&k!==6)ctx.rotate(Q);
   ctx.beginPath();ctx.moveTo(2,0);ctx.lineTo(9,-6);ctx.lineTo(49,-6);ctx.lineTo(56,0);
   ctx.lineTo(49,6);ctx.lineTo(9,6);ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.restore();
  }
  ctx.restore();
 }
 for(const y of [146,201])rect(ctx,'#17261e',186,y,12,12);
 const glare=ctx.createLinearGradient(0,0,384,311);
 glare.addColorStop(0,'#ffffff27');glare.addColorStop(.39,'#ffffff0d');glare.addColorStop(.4,'#ffffff00');
 rect(ctx,glare,0,0,384,316);
 text('Э Л Е К Т Р О Н И К А',192,292,15,'#c5bfaa');
 // Two illuminated symbols set into the lower bezel.
 const lights=['#54ff92','#ffdc32','#ff4940'];
 ctx.save();ctx.translate(47,291);
 ctx.lineCap=ctx.lineJoin='round';
 ctx.shadowBlur=8;ctx.shadowColor=lights[snowLevel];
 for(let i=0;i<6;i++){
  line(ctx,lights[snowLevel],3.7,0,0,0,-18);
  line(ctx,lights[snowLevel],3.2,-5,-13,0,-8,5,-13);
  ctx.rotate(PI/3);
 }
 ctx.translate(290,0);ctx.shadowColor=lights[fogLevel];
 ctx.beginPath();ctx.moveTo(-18,1);
 ctx.bezierCurveTo(-20,-6,-15,-10,-9,-9);
 ctx.bezierCurveTo(-6,-21,11,-19,11,-8);
 ctx.bezierCurveTo(17,-8,21,-4,19,1);
 ctx.lineTo(-18,1);ctx.strokeStyle=lights[fogLevel];ctx.lineWidth=3.8;ctx.stroke();
 line(ctx,lights[fogLevel],4,-20,8,12,8);
 line(ctx,lights[fogLevel],4,-12,15,19,15);
 ctx.restore();
 wrist.lcd.needsUpdate=true;
}
function drawWrist(dt){
 raise=sat(raise+(active&&tool==='watch'?1:-1)*dt*3.65);
 if(!raise||!active)return;
 if(!wrist)wrist=makeWrist();
 const minute=Math.floor(hour*60)%1440;
 const snowLevel=fg.instanceCount===0?0:wx.snow<.5?1:2;
 const fogLevel=U.density.value<.008?0:U.density.value<.023?1:2;
 const status=snowLevel*3+fogLevel;
 if(displayMinute!==minute||displayWeather!==status){
  displayMinute=minute;displayWeather=status;writeLCD(minute,snowLevel,fogLevel);
 }
 const {arm,world,cam,key}=wrist,aspect=camera.aspect,h=Math.max(625,906/aspect);
 cam.left=-h*aspect/2;cam.right=h*aspect/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix();
 const f=smooth(0,1,raise);
 arm.position.set(-62,-h*(1.12-.99*f)+Math.sin(time*1.5)*3,0);
 arm.rotation.set(-.19-.24*(1-f),.13+.016*Math.sin(time),.134+.42*(1-f),'YXZ');
 key.intensity=inside?2.45:1.55+U.day.value*1.42;
 renderer.autoClear=false;renderer.clearDepth();renderer.render(world,cam);renderer.autoClear=true;
}
// Build the watch model and compile its shaders during loading. Otherwise the
// first raise of the watch (C) builds the scene and compiles it mid-play.
async function prepareWrist(){
 if(!wrist)wrist=makeWrist();
 if(renderer.compileAsync)await renderer.compileAsync(wrist.world,wrist.cam);
}
function toggleTool(next){
 if(tool==='workshop')$('workOrder').hidden=true;
 target=null;$('hint').textContent='';
 tool=tool===next?'':next;
 $('paper').hidden=tool!=='map';
 $('tvset').hidden=tool!=='tv';
 if(tool==='map'){drawMap();pulse('noise',0,0,3900,.11,.29)}
 else if(tool==='watch')pulse('noise',0,0,720,.055,.192);
 else if(tool==='tv'){tvCursor.row=0;tvCursor.col=wxManual.snow===null?0:wxManual.snow+1;tvPaint();click()}
 saveWalk();
}
// TV set. Colour-only controls, with the same colours as the watch lights.
// Row 0 is snow, row 1 is fog. Column 0 is grey (forecast), then green (none), yellow (light), red (heavy).
const tvColours=['#8d9396','#54ff92','#ffdc32','#ff4940'];
const tvCursor={row:0,col:0};
const tvIcons=[
 '<svg viewBox="0 0 44 44" fill="none" stroke="#dfe9ee" stroke-width="3" stroke-linecap="round"><path d="M22 5v34M7.5 13.5l29 17M7.5 30.5l29-17M17 8l5 4 5-4M17 36l5-4 5 4"/></svg>',
 '<svg viewBox="0 0 44 44" fill="none" stroke="#dfe9ee" stroke-width="3" stroke-linecap="round"><path d="M11 24c-5 0-6-7 0-8 1-6 10-7 13-3 5-2 9 2 8 7 4 1 5 4 3 6H11z"/><path d="M7 33h30M12 39h20"/></svg>'
];
function tvBuild(){
 const panel=$('tvset');
 panel.innerHTML='';
 for(let row=0;row<2;row++){
  const line=document.createElement('div');line.className='tvrow';
  line.innerHTML=tvIcons[row];
  for(let col=0;col<4;col++){
   const sw=document.createElement('div');
   sw.className='tvsw';sw.style.background=tvColours[col];sw.style.color=tvColours[col];
   sw.dataset.row=row;sw.dataset.col=col;line.append(sw);
  }
  panel.append(line);
 }
 tvPaint();
}
function tvPaint(){
 const manual=[wxManual.snow,wxManual.fog];
 for(const sw of $('tvset').querySelectorAll('.tvsw')){
  const row=+sw.dataset.row,col=+sw.dataset.col;
  sw.classList.toggle('on',(manual[row]===null?0:manual[row]+1)===col);
  sw.classList.toggle('cur',tvCursor.row===row&&tvCursor.col===col);
 }
}
function tvKey(e){
 if(e.code==='Backspace'){e.preventDefault();dismissEquipment();return}
 if(['Enter','NumpadEnter','KeyE','Space'].includes(e.code)){
  e.preventDefault();
  const key=tvCursor.row?'fog':'snow';
  wxManual[key]=tvCursor.col?tvCursor.col-1:null;
  click();tvPaint();saveWalk();return;
 }
 const step={ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowRight:[1,0],KeyD:[1,0]}[e.code];
 if(!step)return;
 e.preventDefault();
 tvCursor.row=Math.max(0,Math.min(1,tvCursor.row+step[1]));
 tvCursor.col=Math.max(0,Math.min(3,tvCursor.col+step[0]));
 click();tvPaint();
}
tvBuild();
