// Balconies are registered by the exterior generator, in its actual facade
// coordinates. A flat gets at most one clear, unglazed platform.
const decks=new Map();
let balconyVisit=null,windowFall=null,landingDip=0;
function registerDeck(b,side,j,f,x,y){
 const e=Math.floor(j/6);
 const A=apartment(b,side?b.entries-e:e+1,f+1,side?1:0);
 if(!decks.has(A.id)){
  const pos=housePoint(x,y+.09,6.63);
  decks.set(A.id,{x:pos.x,y:pos.y,z:pos.z,a:angle,id:A.id});
  box(x+.56,y+1.14,6.136,.75,2.1,.07,0xd4cbb6);
  face(x+.56,y+1.48,6.18,.626,1.31,whiteC,glass,0,3,.54);
  box(x+.295,y+1.05,6.22,.04,.16,.062,metal);
 }
}
function windowSash(A,x,frame,curtains){
 const deck=x===1.86&&decks.get(A.id);
 const free=()=>!curtains||!curtains.on&&curtains.t<.15;
 const sash=houseControl(x-.34,1.57,-4.84,.55,['Открыть окно','Open window'],['Закрыть окно','Close window']);
 sash.available=free;sash.rate=1.65;
 const pivot=new V(x-.934,1.57,-4.875),swing=-1.38;
 movingParts(sash,()=>{
  face(x-.35,1.57,-4.918,1.17,1.47,whiteC,pane);
  for(const s of [-1,1]){
   box(x-.35+s*.571,1.57,-4.875,.048,1.5,.075,frame);
   box(x-.35,1.57+s*.731,-4.875,1.17,.052,.075,frame);
  }
  box(x+.161,1.52,-4.802,.036,.16,.069,metal);
 },pivotMotion(pivot,new V(0,1,0),swing));
 sash.update=u=>{
  sash.point.set(pivot.x+(.594+.37*u)*Math.cos(swing*u),1.57,pivot.z-(.594+.37*u)*Math.sin(swing*u));
  sash.radius=.55-.31*u;
 };
 sash.play=()=>{
  if(fxPlay(sash.on?'cupboard':'shut',.8,sash.point,1.23))return;
  pulse('triangle',482,217,980,.065,.13);pulse('noise',0,0,1100,.053,.31);
 };
 const jump=houseControl(x-.28,1.57,-4.84,.535,['Выпрыгнуть из окна','Jump out of window']);
 jump.available=()=>free()&&sash.on&&sash.t>.94;
 jump.use=()=>leaveByWindow(x-.28);
 if(curtains){
  const closed=curtains.update;
  curtains.available=()=>!sash.on&&sash.t<.1;
  curtains.update=u=>{
   closed(u);
   curtains.point.x=x-.93*(1-u);curtains.second.x=x+.93*(1-u);
   curtains.radius=.24+.69*u;
  };
  curtains.second=new V(x+.93,1.52,curtains.point.z);
 }
 face(x+.618,1.57,-4.97,.675,1.49,whiteC,pane);
 if(deck){
  const door=houseControl(x+.61,1.44,-4.82,.34,['Выйти на балкон','Step onto balcony']);
  door.available=free;door.use=()=>leaveByWindow(x,deck);
  box(x+.614,.398,-4.89,.688,.79,.112,frame);
  box(x+.614,.423,-4.819,.55,.571,.054,0xb4b3a5);
  for(const dx of [.265,.961])box(x+dx,1.13,-4.89,.069,2.26,.152,frame);
  bar(x+.348,1.19,-4.785,x+.51,1.19,-4.785,.028,metal);
  sign(x+.612,1.92,-4.81,.49,.136,'БАЛКОН','#35514d','#efe7ce');
 }else box(x+.325,1.52,-4.79,.035,.16,.069,metal);
}
function facadePoint(A,x,z,y){
 const b=blocks[A.blockId-1],side=A.doorIndex?-1:1;
 const across=((A.entrance-1)*6+3)*b.unit-b.width/2-side*(x-.2);
 const depth=side*(6.09-(z+4.97)),c=Math.cos(b.a),s=Math.sin(b.a);
 return {x:b.x+across*c+depth*s,y:.64+(A.floor-1)*b.level+y,z:b.z+depth*c-across*s,a:b.a+(side<0?PI:0)};
}
function leaveByWindow(x,deck){
 const p=deck||facadePoint(flat,x,-4.97,.81);
 const back=player.toArray();
 $('hint').textContent='';
 changeDoor({type:'exit',window:true});
 if(deck){
  balconyVisit={id:p.id,back};
  spawn(p.x,p.y,p.z,p.a+PI);pitch=-.44;
 }else startWindowFall(p,false);
 saveWalk();
}
function startWindowFall(p,rail){
 // Clear lower balconies, door canopies and street furniture before landing.
 const sx=Math.sin(p.a),sz=Math.cos(p.a);
 let X,Z;
 for(let i=0;i<32;i++){
  const d=(rail?1.31:1.9)+i*.35;
  X=p.x+d*sx;Z=p.z+d*sz;
  if(!town.boxes.some(o=>X>o.l-.37&&X<o.r+.37&&Z>o.b-.37&&Z<o.f+.37))break;
 }
 spawn(p.x+(rail?.78:1.34)*sx,p.y+(rail?1.05:0),p.z+(rail?.78:1.34)*sz,p.a+PI);
 pitch=-.39;resetKeys();target=null;$('hint').textContent='';
 windowFall={x:player.x,z:player.z,y:player.y,X,Z,elapsed:0};
 balconyVisit=null;
}
function fallTick(dt){
 const f=windowFall,t=f.elapsed+=dt,k=smooth(0,.61,t);
 player.set(mix(f.x,f.X,k),f.y+1.41*t-4.905*t*t,mix(f.z,f.Z,k));
 const ground=groundLevel(player.x,player.z);
 if(player.y<=ground){
  player.y=ground;windowFall=null;landingDip=.29;
  step(surface());pulse('noise',0,0,320,.24,.25);
  move(0,0);saveWalk();
 }
}
function balconyWalk(dt){
 const p=decks.get(balconyVisit.id),s=Math.sin(p.a),c=Math.cos(p.a);
 const dx=padIn.lx+(keys.KeyD?1:0)-(keys.KeyA?1:0),dz=padIn.ly+(keys.KeyS?1:0)-(keys.KeyW?1:0);
 const right=(player.x-p.x)*c-(player.z-p.z)*s;
 const shift=right+dt*1.36*(dx*Math.cos(yaw-p.a)+dz*Math.sin(yaw-p.a));
 const offset=Math.min(1.02,Math.max(-1.02,shift));
 player.set(p.x+offset*c,p.y,p.z-offset*s);
 if(tool)return;
 const outward=Math.cos(yaw-p.a)<0;
 target={type:'balcony',outward};
 $('hint').textContent=controlKey('E','A','×')+'   '+(outward?bi('Спрыгнуть с балкона','Jump off balcony'):bi('Вернуться в квартиру','Return to apartment'));
}
function useBalcony(){
 const {id,back}=balconyVisit,p=decks.get(id);
 if(Math.cos(yaw-p.a)<0){startWindowFall({...p,x:player.x,z:player.z},true);saveWalk();return}
 const A=registry.get(id),door=town.doors.find(d=>d.type==='enter'&&d.id===A.blockId+':'+A.entrance);
 balconyVisit=null;
 // Stepping back is the same visit, including in campaign search missions.
 restoring=true;
 try{
  changeDoor(door);changeDoor({type:'flat',id});
  spawn(...back,PI);
 }finally{restoring=false}
 saveWalk();
}

function restoreWindowTravel(data){
 if(inside||(data.driving!=null&&data.driving!==false))return;
 balconyVisit=decks.has(data.balconyVisit?.id)?data.balconyVisit:null;
 windowFall=data.windowFall||null;
}
