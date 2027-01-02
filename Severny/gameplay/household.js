// Apartment controls live only as long as the current interior. Keep them out
// of the door registry used by saves, NPC routes and campaign objectives.
function housePoint(x,y,z){
 return new V(ox+x*cs+z*sn,y,oz+z*cs-x*sn);
}
function houseControl(x,y,z,radius,off,on=off){
 const d={type:'house',point:housePoint(x,y,z),radius,labels:[off,on],on:false,t:0,parts:[],sound:0,flow:0,timer:0};
 inside.actions.push(d);
 return d;
}
// Capture a range in the existing instance batches. Always animate from the
// rest pose, including when a door is reversed halfway through its swing.
function movingParts(d,draw,transform){
 const before=new Map();
 for(const p of group.parts.values())before.set(p,p.matrices.length);
 draw();
 for(const p of group.parts.values()){
  const start=before.get(p)||0;
  if(start<p.matrices.length)d.parts.push({p,start,rest:p.matrices.slice(start),transform});
 }
}
function pivotMotion(point,axis,radians){
 const back=new T.Matrix4().makeTranslation(-point.x,-point.y,-point.z);
 const shift=new T.Matrix4().makeTranslation(point.x,point.y,point.z);
 return (m,u)=>m.makeRotationAxis(axis,radians*u).multiply(back).premultiply(shift);
}
function hinge(d,x,y,z,turn,draw){
 movingParts(d,draw,pivotMotion(housePoint(x,y,z),new V(0,1,0),turn));
}
function reveal(d,draw){
 movingParts(d,draw,(m,u)=>m.makeTranslation(0,u>.02?0:-50,0));
}
const houseMatrix=new T.Matrix4(),housePiece=new T.Matrix4();
function poseHouse(d,u){
 for(const {p,start,rest,transform} of d.parts){
  const m=transform(houseMatrix,u);
  if(d.owner)m.premultiply(d.owner.transform);
  for(let i=0;i<rest.length;i+=16)
   housePiece.fromArray(rest,i).premultiply(m).toArray(p.matrices,start+i);
  p.slot=-1;p.batch.dirty=true;
 }
 d.update?.(u);
}
function updateHouse(dt){
 if(!inside?.actions)return;
 const grid=buildingServices();
 for(const d of inside.actions){
  if(d.owner?.packed||d.owner?.broken)continue;
  // A restored fixture can have its switch on even when its supply is off.
  if(d.needsPower&&grid.power||d.needsWater&&grid.supply&&grid.return){
   if(d.t){d.t=0;poseHouse(d,0)}
   continue;
  }
  if(d.timer>0&&(d.timer-=dt)<=0)d.on=false;
  if(d.t!==+d.on||d.on&&d.continuous){
   d.t=Math.max(0,Math.min(1,d.t+(d.on?1:-1)*dt*(d.rate||2.9)));
   if(d.continuous)d.flow=(d.flow+dt*(d.spinUp?d.t:1))%3600;
   poseHouse(d,d.t*d.t*(3-2*d.t));
  }
  if(d.on&&d.loop&&!(d.fx&&fxEnabled())&&(d.sound-=dt)<=0){
   const volume=1/(1+.24*d.point.distanceToSquared(camera.position));
   d.loop(volume);d.sound=.24;
  }
 }
}
function seatControl(x,z,sofa=false){
 const d=houseControl(x,.57,z,.39,['Сесть','Sit'],['Встать','Stand up']);
 d.seat=true;d.a=angle+PI;d.sofa=sofa;
}
function standUp(){
 const d=inside?.seated;
 if(!d)return;
 inside.seated=null;d.on=false;target=null;$('hint').textContent='';
}
function useHouse(d){
 if(!inside?.actions?.includes(d))return;
 const fault=serviceFault(d);if(fault){decorNotice(fault);return}
 if(d.use){d.use();return}
 if(d.seat){
  if(inside.seated)standUp();
  else if(!d.occupied){
   inside.seated=d;d.on=true;yaw=d.a;pitch=-.13;resetKeys();
  }
  if(!fxPlay('cloth'))pulse('noise',0,0,640,.13,.31);
 }else{
  if(d.timer>0)return;
  if(d.owner)d.owner.touched=true;
  d.on=!d.on;d.sound=0;d.timer=d.duration||0;
  if(d.play)d.play();
  else if(d.storage){
   if(!fxPlay(d.on?'cupboard':'shut',1,d.point)){
    pulse('triangle',175,89,480,.06,.134);
    pulse('noise',0,0,540,.12,.17,.23);
   }
  }else click();
 }
 target=null;$('hint').textContent='';
}
// Aiming in three dimensions separates the tap, wall cupboard and cabinet
// even when all three are directly above one another.
function clearHouseView(point){
 const eye=camera.position;
 for(const o of inside.walls){
  if(o.gate?.point===point)continue;
  if(inside.cellarH?o.y>=eye.y||o.top<=eye.y:o.top<2.32||o.y>.5)continue;
  const dx=point.x-eye.x||1e-8,dz=point.z-eye.z||1e-8;
  const a=(o.l-eye.x)/dx,b=(o.r-eye.x)/dx,c=(o.b-eye.z)/dz,e=(o.f-eye.z)/dz;
  if(Math.max(0,Math.min(a,b),Math.min(c,e))<Math.min(.975,Math.max(a,b),Math.max(c,e)))return false;
 }
 return true;
}
const houseRay=new V();
function houseFocus(){
 if(!inside?.actions)return null;
 if(inside.seated)return inside.seated;
 let best=Infinity,choice=null;
 function test(d,point,r,priority){
  if(inside.cellarH&&Math.floor(point.y/inside.cellarH)!==Math.floor(camera.position.y/inside.cellarH))return;
  houseRay.subVectors(point,camera.position);
  const ahead=houseRay.dot(look);
  if(ahead<.08||ahead>2.65)return;
  const miss=Math.sqrt(Math.max(0,houseRay.lengthSq()-ahead*ahead));
  if(miss>r+.044*ahead)return;
  const score=miss/(r+.044*ahead)+ahead*.1-priority;
  if(score<best&&clearHouseView(point)){best=score;choice=d}
 }
 for(const d of inside.actions)if(!d.occupied&&!d.owner?.packed&&!d.owner?.broken&&(!d.available||d.available())){
  test(d,d.point,d.radius,0);
  if(d.second)test(d,d.second,d.radius,0);
  if(d.t>.8&&d.openPoint)test(d,d.openPoint,d.radius,0);
  if(d.switchPoint)test(d,d.switchPoint,.15,.25);
 }
 for(const d of inside.salvage||[])if(canCollect(d,Math.hypot(player.x-d.x,player.z-d.z)))
  test(d,d.aim,.206,.86);
 for(const b of inside.props){
  if(!propOpen(b))continue;
  const before=best;
  test(b,b.point,b.radius+.024,(b.kind==='spoon'||b.served) ? .35 : .21);
  if(before!==best&&b.controls.length)choice=b.controls[0];
 }
 return choice;
}
function housePrompt(d){
 if(d?.type==='prop'){propHint(d);return true}
 if(d?.type!=='house')return false;
 target=d;
 $('hint').textContent=(serviceFault(d)||controlKey('E','A','×')+'   '+bi(...d.labels[+d.on]))+(d.owner?'   /   '+controlKey('G','X','□')+'  '+bi('Взять','Pick up'):'');
 return true;
}

// The same storage shell serves kitchen units and rotated wardrobes.
function cupboard(x,y,z,w,h,depth,c,mat,drawDoor,slot=''){
 const front=depth/2,back=-front;
 const d=houseControl(x,y+h*.54,z+front+.045,Math.min(.48,h*.49),
  ['Открыть шкаф','Open cupboard'],['Закрыть шкаф','Close cupboard']);
 d.storage=true;
 box(x,y+h/2,z+back+.021,w-.012,h-.006,.036,home.deep,millwork);
 for(const s of [-1,1]){
  box(x+s*(w/2-.022),y+h/2,z,.044,h,depth,c,mat);
  hinge(d,x+s*w/2,y,z+front,s*1.52,()=>drawDoor(s));
 }
 for(const v of [.04,.51,.97])box(x,y+h*v,z,w-.012,.032,depth-.006,c,mat);
 if(slot)inside.caches.push({slot,gate:d,point:housePoint(x,y+h*.51+.018,z+.035)});
 inside.enclosure=d;
 if(!home.quiet){
  if(h>1.3){
   for(let j=0;j<3;j++)loose('linen',()=>pad(x,y+.135+j*.102,z,w*.54,.117,depth*.69,j%2?home.pale:home.sofa));
   loose('parcel',()=>box(x,y+h*.51+.19,z,w*.5,.34,depth*.68,0x806344));
  }else{
   const shelf=y+h*.04+.017;
   if(slot==='base5'){
    for(const t of [-1,1])bar(x+t*.29,shelf,z-.13,x+t*.29,y+h-.02,z-.13,.041,steel);
    bottle(x-.17,shelf,z,.228,0x496585,true);
    for(let j=0;j<2;j++)box(x+.164,shelf+.033+j*.071,z,.198,.064,.125,j?home.pale:home.deep);
   }else if(slot==='wall0'||h>=1){
    for(let j=-1;j<2;j++)mug(x+j*.206,shelf,z,j?china:home.pale);
   }else{
    loose('plate',()=>{for(let j=0;j<5;j++)cyl(x-.164,shelf+.016+.029*j,z,.248,.028,j===3?home.pale:china)});
    loose('bowl',()=>put(bowlForm,enamel,home.deep,x+.164,shelf,z,.212,.084,.212));
   }
  }
 }
 inside.enclosure=null;
 return d;
}
function refrigerator(){
 const c=china;
 for(const s of [-1,1])box(4+s*.399,.987,-4.47,.049,1.94,.823,c,enamel);
 box(4,.987,-4.86,.8,1.94,.046,0xb7c7c3,enamel);
 for(const y of [.05,.46,.91,1.369,1.937])box(4,y,-4.477,.8,.046,.806,c,enamel);
 if(!home.quiet){


  loose('bowl',()=>put(bowlForm,enamel,home.deep,4,1.971,-4.48,.41,.153,.41));
 }
 for(const [y,h,ice] of [[.703,1.32,false],[1.672,.574,true]]){
  const d=houseControl(4,y+.03,-3.905,ice?.31:.49,
   ice?['Открыть морозилку','Open freezer']:['Открыть холодильник','Open fridge'],
   ice?['Закрыть морозилку','Close freezer']:['Закрыть холодильник','Close fridge']);
  d.storage=true;d.openPoint=new V(3.64,y,-3.41);
  hinge(d,3.575,y,-4.008,-1.54,()=>{
   soft(4,y,-4.008,.851,h,.161,c,enamel);
   bar(4.29,y-.091,-3.884,4.29,y+.12,-3.884,.029,home.handle);
   for(const t of [-.091,.12])bar(4.29,y+t,-3.884,4.29,y+t,-3.953,.022,home.handle);
   if(!home.quiet)for(let j=ice?0:1;j<(ice?1:3);j++){
    const x=3.79+(j%2)*.214,Y=1.664-j*.292;
    face(x,Y,-3.922,.172,.226,whiteC,prints,0,[8+home.art%3,15,11][j]);
    ball(x,Y+.098,-3.909,.046,.048,.019,j%2?home.deep:rust);
   }
  });
  if(ice&&!home.quiet)for(let i=0;i<2;i++)loose('parcel',()=>box(3.86+i*.27,1.445,-4.36,.231,.106,.27,0xdac6a0),d);
  if(!ice){
   inside.enclosure=d;
   if(!home.quiet)for(let i=0;i<3;i++)drinkBottle(()=>{
    labelledBottle(3.79+i*.205,.487,-4.32,.105,.292,[china,0x8c4d39,0x546d46][i],home.handle,houseLabels,[1,0,3][i]);
   });
   inside.enclosure=null;
   preservedFood(4,.945,-4.41,d);
   if(!home.quiet)fridgePantry(d);
   reveal(d,()=>ball(4.32,1.21,-4.37,.06,.139,.08,0xffe6bc,bulb));
  }
 }
 solid(4,-4.46,.95,.98);build.boxes.at(-1).propTop=1.97;ao(4,-4.44,1.64,1.48);
}
function cooker(){
 const d=houseControl(6.84,.49,-4,.329,['Открыть духовку','Open oven'],['Закрыть духовку','Close oven']);
 d.storage=true;d.openPoint=new V(6.84,.25,-3.59);
 for(const s of [-1,1])box(6.84+s*.38,.49,-4.51,.09,.96,.784,china,enamel);
 for(const y of [.115,.862])box(6.84,y,-4.51,.842,.217,.778,china,enamel);
 box(6.84,.494,-4.856,.76,.55,.09,ink);
 for(let i=0;i<8;i++)bar(6.55+i*.084,.43,-4.816,6.55+i*.084,.43,-4.13,.013,steel);
 movingParts(d,()=>{
  soft(6.84,.469,-4.092,.731,.517,.077,ink,enamel);
  soft(6.84,.437,-4.049,.596,.347,.024,0x34414b,enamel);
  bar(6.52,.724,-3.998,7.17,.724,-3.998,.036,steel);
  for(const x of [6.545,7.145])bar(x,.724,-4.105,x,.724,-3.998,.029,steel);
  if(!home.quiet)put(drape,hangingPlaid,home.pale,6.745,.563,-3.968,.302,.35,.33);
 },pivotMotion(new V(6.84,.215,-4.092),new V(1,0,0),1.46));
 const heat=houseControl(6.84,.864,-4.04,.132,['Включить духовку','Switch oven on'],['Выключить духовку','Switch oven off']);
 heat.needsPower=true;
 reveal(heat,()=>{
  ball(7.23,.86,-4.09,.042,.042,.045,0xff642d,bulb);
  for(let j=0;j<3;j++)box(6.84,.236,-4.27-j*.17,.57,.022,.031,0xff5d22,bulb);
 });
 const stove=houseControl(6.84,1.09,-4.43,.418,['Зажечь плиту','Light stove'],['Погасить плиту','Turn stove off']);
 stove.needsPower=true;stove.continuous=true;
 movingParts(stove,()=>{
  for(const s of [-1,1])for(let i=0;i<12;i++){
   const a=i*PI/6;
   ball(6.84+s*.202+.09*Math.sin(a),1.059,-4.31+.09*Math.cos(a),.024,.071,.024,0x539dff,bulb);
  }
 },(m,u)=>{
  if(!u)return m.makeTranslation(0,-50,0);
  const h=u*(1+.12*Math.sin(stove.flow*24)+.07*Math.sin(stove.flow*49));
  return m.makeScale(1,h,1).setPosition(0,1.022*(1-h),0);
 });
 for(let j=0;j<5;j++){
  const X=6.57+j*.136;
  movingParts(j===2?heat:stove,()=>{
   bar(X,.859,-4.139,X,.859,-4.051,.071,ink);
   box(X,.877,-4.047,.01,.03,.008,china);
  },pivotMotion(new V(X,.859,-4.051),new V(0,0,1),-1.65));
 }
 stove.fx='stove';stove.loop=v=>pulse('noise',0,0,2900,v*.019,.49);
}

function bathroomControls(){
 waterControl(6.955,2.17,5.046,.19,true);
 const flush=houseControl(5.74,.692,4.935,.394,['Смыть','Flush toilet'],['Смыв…','Flushing…']);
 flush.needsWater=true;flush.duration=2.8;flush.continuous=true;
 flush.play=()=>{
  if(fxPlay('flush',1,flush.point))return;
  pulse('noise',0,0,1600,.31,3);
  for(let j=0;j<6;j++)pulse('sine',148+j*13,57,465,.086,.36,.48+j*.31);
 };
 const swirl=pivotMotion(new V(5.74,0,4.91),new V(0,1,0),TAU);
 movingParts(flush,()=>{
  cyl(5.74,.454,4.91,.384,.016,0x8db5bd);
  for(let i=0;i<7;i++)ball(5.74+.13*Math.cos(i*2),.472,4.91+.13*Math.sin(i*2),.076,.027,.059,0xe3f5ef);
 },(m,u)=>{
  swirl(m,flush.flow%1);
  m.elements[13]=u>.02?-.056*(1-flush.timer/flush.duration):-50;
  return m;
 });
 movingParts(flush,()=>cyl(5.74,1.01,5.244,.055,.024,steel),
  (m,u)=>m.makeTranslation(0,-.021*u*sat((flush.timer-2)/.26),0));
 const wash=houseControl(3.83,.56,4.59,.41,['Запустить стирку','Start washer'],['Остановить стирку','Stop washer']);
 wash.needsWater=wash.needsPower=true;wash.continuous=wash.spinUp=true;wash.rate=1.28;
 const rotate=pivotMotion(new V(3.83,.447,4.53),new V(0,0,1),TAU);
 movingParts(wash,()=>{
  for(let j=0;j<5;j++)ball(3.83+.126*Math.sin(j*1.257),.447+.126*Math.cos(j*1.257),4.547,.128,.112,.035,j%2?0x68828d:0x9aa9a5);
 },(m,u)=>rotate(m,wash.flow%1));
 reveal(wash,()=>ball(3.97,.813,4.62,.054,.03,.021,0x80e898,bulb));
 wash.fx='washer';wash.loop=v=>pulse('sine',82,69,250,.071*v,.5);
}
function lampControl(x,y,z,draw){
 const d=houseControl(x,y,z,.32,['Выключить свет','Turn light off'],['Включить свет','Turn light on']);
 d.needsPower=true;
 const offset=build.lights.length;
 movingParts(d,draw,(m,u)=>m.makeTranslation(0,u>.5?-50:0,0));
 // Only remove the lit parts, leaving the fixture and shade.
 d.parts=d.parts.filter(({p})=>p.batch.mat===bulb||p.batch.mat===halo);
 const lamps=build.lights.slice(offset).map(l=>[l,l.s]);
 d.rate=5.6;
 d.update=u=>{for(const [l,s] of lamps)l.s=s*(1-u)};
}
function radioControl(x,y,z){
 const d=houseControl(x,y,z,.267,['Включить радио','Turn radio on'],['Выключить радио','Turn radio off']);
 d.needsPower=true;
 reveal(d,()=>ball(x+.184,y-.075,z,.026,.026,.022,0xffb93a,bulb));
 d.fx='radio';d.loop=v=>pulse('noise',0,0,1250+650*Math.sin(time*3),v*.096,.47);
}
function phoneControl(y){
 const d=houseControl(0,y+.142,0,.186,['Снять трубку','Pick up receiver'],['Повесить трубку','Hang up']);
 d.needsPower=true;
 d.fx='phone';d.loop=v=>pulse('sine',425,425,680,v*.067,.53);
 return d;
}

// Sliding hall drawers use the same gate as hinged cupboards. The tool tin
// rides on the drawer base, including while it is being closed.
function hallDrawers(){
 box(0,.558,-.213,1.389,.367,.05,timber,millwork);
 for(const x of [-.67,0,.67])box(x,.558,0,.04,.35,.47,timber,millwork);
 for(const s of [-1,1]){
  const x=s*.346;
  const d=houseControl(x,.565,.284,.272,['Выдвинуть ящик','Open drawer'],['Задвинуть ящик','Close drawer']);
  d.storage=true;d.openPoint=housePoint(x,.565,.664);
  movingParts(d,()=>{
   soft(x,.563,.238,.669,.281,.057,timber);
   ball(x,.565,.291,.053,.052,.044,home.handle);
   box(x,.438,.023,.592,.023,.386,home.woodTone,millwork);
   for(const t of [-1,1])box(x+t*.29,.516,.015,.022,.184,.396,timber,millwork);
   if(s<0)for(let i=0;i<3;i++)box(x,.46+i*.01,.092,.233,.01,.126,0xe6d7b1,plain,i*.17);
  },(m,u)=>m.makeTranslation(0,0,.38*u));
  if(s>0)inside.caches.push({slot:'drawer',gate:d,point:housePoint(x,.45,.078),slide:.38});
 }
}
function hoodControl(){
 const d=houseControl(6.84,1.828,-4.402,.248,['Включить вытяжку','Turn hood on'],['Выключить вытяжку','Turn hood off']);
 d.needsPower=true;
 reveal(d,()=>box(6.84,1.757,-4.48,.57,.03,.095,0xffe6ae,bulb));
 light(6.84,1.66,-4.33,0);
 const l=build.lights.at(-1);
 d.update=u=>l.s=u*1.94;
 d.fx='hood';d.loop=v=>pulse('noise',0,0,490,v*.172,.55);
}
function showerScreen(){
 const d=houseControl(6.576,1.37,3.886,.42,['Задёрнуть шторку','Draw shower curtain'],['Раздвинуть шторку','Open shower curtain']);
 movingParts(d,()=>put(drape,linen,home.pale,6.576,1.349,3.886,.686,1.611,1,-Q),
  (m,u)=>m.makeScale(1,1,1+1.66*u).setPosition(0,0,-3.543*1.66*u));
 inside.showerScreen=d;
 d.rate=1.84;
 d.update=u=>{
  d.point.z=3.886+.575*u;
  if(u>.3&&d.on&&Math.abs(player.x-6.576)<.19&&player.z>3.4&&player.z<5.48)d.on=false;
 };
 d.play=()=>{if(!fxPlay('cloth',1,d.point,.73))pulse('noise',0,0,3100,.08,.51)};
}
