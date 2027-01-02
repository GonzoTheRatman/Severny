// Line 1 serves the eight neighbourhoods and the power plant.
// Rows start at a turn, with optional [stop number, street coordinate].
const lineOne=[
 [-104,102,[1,-65]],[-104,-211,[2,-142]],[-344,-211],
 [-344,-100,[3,-295]],[-260,-100],[-260,0],[-341,0],
 [-341,102,[4,-289]],[-181,102],[-181,201],[-309,201,[5,257]],
 [-309,332,[6,132]],[284,332,[7,60]],[284,24],[360,24],
 [360,-144],[195,-144,[8,-82]],[195,0],[0,0,[9,67]],[0,102]
];
const transit={stops:[],fleet:[],clock:0,cycle:0,headway:0,map:true};
let riding=null;
const busDwell=5,busCount=8;
function buildLine(){
 const points=[],stops=transit.stops;
 const segments=lineOne.map(([x,z,...calls],i)=>{
  const [X,Z]=lineOne[(i+1)%lineOne.length],dx=Math.sign(X-x),dz=Math.sign(Z-z);
  const road=streets.find(s=>s.horizontal===!!dx&&s.axis===(dx?z:x)&&s.start<=Math.min(dx?x:z,dx?X:Z)&&s.end>=Math.max(dx?x:z,dx?X:Z));
  const lane=Math.min(1.6,road.width/2-3.55);
  return {x:x-dz*lane,z:z+dx*lane,dx,dz,calls,road};
 });
 // Offset the intersection of successive lanes, then round each corner.
 for(const [i,s] of segments.entries()){
  const prev=segments[(i+segments.length-1)%segments.length];
  const {dx,dz,road}=s,x=dx?prev.x:s.x,z=dz?prev.z:s.z;
  for(let k=0;k<=12;k++){
   const t=k/12,r=6;
   points.push({x:x+r*(dx*t*t-prev.dx*(1-t)**2),z:z+r*(dz*t*t-prev.dz*(1-t)**2)});
  }
  for(const [id,u] of s.calls){
   const curb=road.width/2+1.5;
   let px,pz;
   // Leave parked cars, trees and benches clear of the waiting area.
   for(const shift of [0,2,-2,4,-4,6,-6]){
    px=dx?u+shift:road.axis-dz*curb;pz=dz?u+shift:road.axis+dx*curb;
    const clear=town.boxes.every(b=>!contains(b,px,pz,1.3)&&
     [-2.38,2.38].every(k=>!contains(b,px+dx*k+dz*2,pz+dz*k-dx*2,2.05)));
    if(clear&&!roadAt(px,pz,.5))break;
   }
   const stop={id,people:[29700+id*2,29701+id*2],since:99,x:px,z:pz,dx,dz,index:stops.length,at:points.length};
   stops.push(stop);points.push({x:dx?px:s.x,z:dz?pz:s.z});
   zone(px-dx,pz-dz,5,1.6);
   cyl(0,1.57,0,.074,2.88,0x444949);
   box(0,2.73,0,.79,.9,.085,0xf2e5c4,plain,Math.atan2(dz,-dx));
   for(const side of [-1,1]){
    const a=Math.atan2(dz,-dx)+(side<0?PI:0);
    local(0,0,a,()=>{
     sign(0,2.87,.051,.73,.47,'А  1','#245679','#fff4dc');
     sign(0,2.45,.051,.72,.28,'№ '+id,'#eee4c6','#1b313e');
    });
   }
  }
 }
 for(const s of stops){
  const next=stops[(s.index+1)%stops.length];
  s.path=[{...points[s.at],d:0}];s.length=0;
  for(let i=s.at;i!==next.at;){
   const a=points[i];i=(i+1)%points.length;
   const b=points[i];s.length+=Math.hypot(b.x-a.x,b.z-a.z);
   s.path.push({...b,d:s.length});
  }
 }
 // Each leg dwells at its start stop, then drives to the next. One loop clock
 // runs the whole line, and the buses start one headway apart around it.
 let cycle=0;
 for(const s of stops){s.start=cycle;s.leg=busDwell+2.5+s.length/13;cycle+=s.leg}
 transit.cycle=cycle;transit.headway=cycle/busCount;
 for(let i=0;i<busCount;i++)transit.fleet.push({id:i,people:[29800+2*i,29801+2*i],halfWidth:1.13,halfLength:3.85});
 updateBuses(0);
}
function linePoint(stop,d){
 const path=stop.path;
 let i=1;
 while(i<path.length-1&&path[i].d<d)i++;
 const a=path[i-1],b=path[i],t=sat((d-a.d)/(b.d-a.d));
 return {x:mix(a.x,b.x,t),z:mix(a.z,b.z,t)};
}
function updateBuses(dt){
 const t=transit;
 if(!t.cycle)return;
 for(const stop of t.stops)stop.since+=dt;
 t.clock=(t.clock+dt)%t.cycle;
 for(const v of t.fleet){
  // Bus k trails bus 0 by k headways. Find its leg on the shared loop clock.
  let local=(t.clock-v.id*t.headway)%t.cycle;
  if(local<0)local+=t.cycle;
  let i=0;
  while(i<t.stops.length-1&&t.stops[i+1].start<=local)i++;
  const stop=t.stops[i],elapsed=local-stop.start,duration=stop.leg-busDwell,age=Math.max(0,elapsed-busDwell);
  const ramp=Math.min(2.5,duration*.3);
  const u=(age<ramp?age*age/(2*ramp):age>duration-ramp?duration-ramp-(duration-age)**2/(2*ramp):age-ramp/2)/(duration-ramp);
  const d=stop.length*u;
  if(v.stop!==stop)v.exchanged=false;
  if(elapsed>=busDwell&&!v.exchanged){
   [v.people,stop.people]=[stop.people,v.people];
   stop.since=age;v.exchanged=true;
  }
  const p=linePoint(stop,d),a=linePoint(stop,d-1),b=linePoint(stop,d+1);
  const angle=Math.atan2(b.x-a.x,b.z-a.z);
  if(riding===v)yaw+=Math.atan2(Math.sin(angle-v.a),Math.cos(angle-v.a));
  Object.assign(v,p,{a:angle,s:Math.sin(angle),c:Math.cos(angle),stop,dist:d,elapsed,open:elapsed<busDwell});
  if(riding===v)player.set(v.x-.58*v.c,.53,v.z+.58*v.s);
 }
}
function travelPosition(){
 if(!riding)return player.toArray();
 const d=riding.stop;
 return [d.x,.133,d.z];
}
function busUse(){
 if(!riding&&target?.type==='waiting')return true;
 if(riding){
  if(!riding.open)return true;
  const d=riding.stop;
  spawn(d.x,.133,d.z,Math.atan2(d.dz,-d.dx));riding=null;
 }else{
  if(target?.type!=='bus')return false;
  const v=target.vehicle;
  if(!v.open||v.stop!==target.stop)return true;
  riding=v;updateBuses(0);yaw=v.a+PI;pitch=-.09;
 }
 pulse('noise',0,0,1200,.13,.42);resetKeys();target=null;$('hint').textContent='';saveWalk();
 return true;
}
function busETA(stop){
 // Buses reach every stop one headway apart, so the next one is a modulo away.
 const t=transit;
 return Math.ceil(((stop.start-t.clock)%t.headway+t.headway)%t.headway);
}
function nearStop(){
 return transit.stops.find(s=>Math.hypot(player.x-s.x,player.z-s.z)<4.4);
}
function busPrompt(){
 if(inside||driving||intro||blow)return false;
 const d=riding?.stop||nearStop();
 if(!d)return false;
 const v=transit.fleet.find(o=>o.stop===d&&o.open);
 target=v&&!riding?{type:'bus',vehicle:v,stop:d}:{type:'waiting'};
 $('hint').textContent='';
 return true;
}
// Bottom-left panel: the door lamp, plus the one time that matters next.
function busPanelUpdate(){
 const panel=$('busPanel'),key=controlKey('E','A','×');
 const shown=active&&!intro&&!fading&&!lift&&!tool&&!inside&&!driving&&!blow;
 const d=shown&&(riding?riding.stop:nearStop());
 if(!d){panel.hidden=true;return}
 let right,action,time,open;
 if(riding){
  const v=riding,next=transit.stops[(d.index+1)%transit.stops.length];
  open=v.open;
  if(open){right=bi('Остановка','Stop')+' № '+d.id;action=key+'  '+bi('Выход','Exit');time=busDwell-v.elapsed}
  else{right=bi('Следующая','Next')+' № '+next.id;action=bi('Прибытие через','Arrives in');time=d.leg-v.elapsed}
 }else{
  const v=transit.fleet.find(o=>o.stop===d&&o.open);
  right=bi('Остановка','Stop')+' № '+d.id;
  open=!!v;
  if(v){action=key+'  '+bi('Посадка','Board');time=busDwell-v.elapsed}
  else{action=bi('Следующий автобус','Next bus');time=busETA(d)}
 }
 const html='<div class="bp-head"><span>'+bi('Автобус 1','Bus 1')+'</span><span>'+right+'</span></div>'+
  '<div class="bp-row"><i class="bp-lamp'+(open?' on':'')+'"></i><span class="bp-action">'+action+'</span><b class="bp-time">'+Math.ceil(time)+' '+bi('с','s')+'</b></div>';
 panel.hidden=false;
 if(panel.dataset.state!==html){panel.dataset.state=html;panel.innerHTML=html}
}

// Print the fixed route and numbered stops on the paper map.
function drawBusMap(g){
 g.save();g.fillStyle='#17546b';g.textAlign='left';g.font='bold 14px Arial';
 if(transit.map){
  g.translate(540,444);g.beginPath();
  for(const s of transit.stops)for(const p of s.path)g.lineTo(p.x,p.z);
  g.lineWidth=2.3;g.strokeStyle='#126789a8';g.stroke();
  for(const d of transit.stops){
   dot(g,'#17546b',d.x,d.z,4.4);dot(g,'#fff5cd',d.x,d.z,2.7);
   g.font='bold 10px Arial';g.fillStyle='#17546b';g.fillText(d.id,d.x+6,d.z-5);
  }
 }
 g.restore();
}
