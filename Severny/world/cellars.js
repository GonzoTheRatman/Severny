// Flags denote disconnected services. All entrances share one block supply.
function buildingServices(id=currentBlock?.id){
 return inventory.utilities[id]||{};
}
function serviceFault(d){
 if(!d.needsWater&&!d.needsPower)return;
 const grid=buildingServices();
 if(d.needsPower&&grid.power)return bi('Нет электричества · Щиток на −2','Power off · Fusebox on −2');
 if(d.needsWater&&grid.supply&&grid.return)return bi('Нет воды · Вентили на −2','Water off · Valves on −2');
}
function syncBuildingLights(){
 // Repack only affected facade batches. Preserve the original window schedule.
 for(const g of town.groups){
  if(!g.host)continue;
  const off=!!buildingServices(g.host).power;
  for(const p of g.parts.values()){
   if(!!p.unpowered===off)continue;
   const mat=p.batch.mat;
   if(mat!==glass&&mat!==bulb&&mat!==halo)continue;
   p.unpowered=off;p.slot=-1;p.batch.dirty=true;
  }
 }
}
function serviceControl(d,key){
 d.on=!!buildingServices()[key];d.t=+d.on;
 d.play=()=>{
  const grid=inventory.utilities[currentBlock.id]??={};
  grid[key]=d.on;
  if(key==='power'){
   syncBuildingLights();
   pulse('noise',0,0,490,.32,.16);
   decorNotice(grid.power?bi('Свет отключён · F — фонарь','Building power off · F for torch'):bi('Электроснабжение восстановлено','Building power restored'));
  }else{
   pulse('noise',0,0,870,.18,.66);
   decorNotice(grid.supply&&grid.return?bi('Вода перекрыта','Building water off'):
    grid.supply||grid.return?bi('Открыт один вентиль · Вода есть','One valve open · Water flowing'):bi('Оба вентиля открыты','Both valves open'));
  }
  saveWalk();
 };
}
function fuseBox(y){
 const x=4.62,h=y+1.44;
 box(x,h,1.635,.87,1.1,.23,0x35403e);
 box(x,h,1.76,.79,1.02,.04,0x829088);
 for(const dx of [-.26,0,.26]){
  cyl(x+dx,y+.45,1.63,.042,.91,metal);
  box(x+dx,h+.14,1.81,.16,.22,.07,0x343632);
  bar(x+dx,h+.14,1.85,x+dx,h+.14,1.92,.109,0xe8dec4);
 }
 sign(x,h+.37,1.79,.68,.16,'⚡  380 В','#e2b43b','#241e18');
 box(x,h-.16,1.805,.52,.25,.06,0x252a29);
 const d=houseControl(x,h-.12,1.96,.46,['Отключить свет во всём доме','Cut building power'],['Включить свет во всём доме','Restore building power']);
 serviceControl(d,'power');d.rate=5;
 const pivot=new V(x,h-.16,1.85);
 movingParts(d,()=>{
  for(const dx of [-.15,.15])bar(x+dx,h-.16,1.85,x+dx,h-.015,2,.037,metal);
  bar(x-.22,h-.015,2,x+.22,h-.015,2,.083,0xc33625);
 },pivotMotion(pivot,new V(1,0,0),PI/2));
}
// Both basements share the stairwell scene. Only the stairs cut through the slabs.
function cellarLamp(x,y,z){
 cyl(x,y,z,.32,.095,0x353934);
 ball(x,y-.07,z,.27,.15,.27,0xffdfa0,bulb);
 light(x,y-.19,z,4.2,.72);
}
// Neighbour links use existing entrance IDs and no procedural random stream.
function cellarLinks(b,e,entryIndex=null){
 const footprint=v=>{
  const c=Math.abs(Math.cos(v.a)),s=Math.abs(Math.sin(v.a));
  return {x:v.x,z:v.z,w:(c*v.width+s*12)/2,d:(s*v.width+c*12)/2};
 };
 const bounds=footprint(b),links=[];
 const entries=id=>entryIndex?entryIndex.get(id)||[]:town.doors.filter(d=>d.type==='enter'&&d.id.startsWith(id+':')&&!d.site?.down);
 const ours=entries(b.id);
 const addLink=(from,to,length)=>{
  const dx=to.x-from.x,dz=to.z-from.z;
  links.push({to:to.id,length,dx:dx*Math.cos(b.a)-dz*Math.sin(b.a),dz:dx*Math.sin(b.a)+dz*Math.cos(b.a)});
 };
 let connected=false;
 for(const other of blocks){
  if(other.id===b.id||other.district!==b.district||Math.hypot(other.x-b.x,other.z-b.z)>110)continue;
  const t=footprint(other);
  if(Math.hypot(Math.max(0,Math.abs(t.x-bounds.x)-t.w-bounds.w),Math.max(0,Math.abs(t.z-bounds.z)-t.d-bounds.d))>39)continue;
  let pair=null,best=Infinity;
  // Iterate in building-ID order so a tied nearest pair is reciprocal.
  const theirs=entries(other.id),first=b.id<other.id?ours:theirs,second=b.id<other.id?theirs:ours;
  for(const a of first)for(const d of second){
   const distance=Math.hypot(a.x-d.x,a.z-d.z);
   if(distance<best){best=distance;pair=b.id<other.id?[a,d]:[d,a]}
  }
  if(!pair)continue;
  connected=true;
  if(pair[0].id===b.id+':'+e)addLink(pair[0],pair[1],Math.max(12,best-12));
 }
 // The heating basements of neighbouring entrances form one connected
 // building. Enter from any stairwell to reach its existing external links.
 if(connected){
  const ordered=[...ours].sort((a,d)=>+a.id.split(':')[1]-+d.id.split(':')[1]);
  const i=ordered.findIndex(d=>d.id===b.id+':'+e);
  if(i>=0)for(const to of [ordered[i-1],ordered[i+1]])if(to){
   const from=ordered[i],distance=Math.hypot(to.x-from.x,to.z-from.z);
   addLink(from,to,Math.max(4,distance-18));
  }
 }
 const slots=[
  {side:'left',x:-9,z:3.25,a:-Q},{side:'right',x:9,z:3.25,a:Q},
  {side:'front',x:-6,z:1.44,a:PI},{side:'front',x:6,z:1.44,a:PI},
  {side:'back',x:-4.35,z:8.1,a:0},{side:'back',x:4.35,z:8.1,a:0}
 ];
 for(const link of links){
  let best=-Infinity,index=0;
  for(let i=0;i<slots.length;i++){
   const p=slots[i],score=(Math.sin(p.a)*link.dx+Math.cos(p.a)*link.dz)/Math.hypot(link.dx,link.dz);
   if(score>best){best=score;index=i}
  }
  Object.assign(link,slots.splice(index,1)[0]);
 }
 return links;
}
function cellarBoundary(x,z,w,d,H,c,m,y,links,side){
 const horizontal=w>d,center=horizontal?x:z,length=horizontal?w:d;
 const gaps=links.filter(t=>t.side===side).map(t=>horizontal?t.x:t.z).filter(v=>v>center-length/2&&v<center+length/2).sort((a,b)=>a-b);
 // Stop inside the slab above. Flush tops flicker through the landing floor.
 H-=.1;
 let edge=center-length/2;
 for(const end of [...gaps.map(v=>v-.81),center+length/2]){
  const span=end-edge;
  if(span>0)wall(horizontal?(edge+end)/2:x,horizontal?z:(edge+end)/2,horizontal?span:w,horizontal?d:span,H,c,m,y);
  edge=end+1.62;
 }
 for(const p of gaps)wall(horizontal?p:x,horizontal?z:p,horizontal?1.62:w,horizontal?d:1.62,H-2.215,c,m,y+2.215);
}
function cellarTunnels(b,stone,lime){
 const y=-2*b.level,gray=0x9b998d;
 for(const t of inside.tunnels){
  const L=t.length,dx=Math.sin(t.a),dz=Math.cos(t.a);
  const x=t.x-dx*.45,z=t.z-dz*.45;
  t.bounds={l:Math.min(x,t.x+dx*L)-(Math.abs(dz)*.8+.04),r:Math.max(x,t.x+dx*L)+(Math.abs(dz)*.8+.04),
   b:Math.min(z,t.z+dz*L)-(Math.abs(dx)*.8+.04),f:Math.max(z,t.z+dz*L)+(Math.abs(dx)*.8+.04)};
  zone(t.x+dx*L/2,t.z+dz*L/2,L/2+4,y+1);
  origin(0,0);
  local(t.x,t.z,t.a,()=>{
   const [dest,entry]=t.to.split(':');
   const label=(+dest===b.id?'ПОДЪЕЗД '+entry:'ДОМ '+dest+'  /  '+entry)+'  ·  −2';
   sign(0,y+2.39,-.095,1.44,.24,label,'#4a585b','#eee7d3',PI);
   box(0,y-.1,L/2,1.76,.2,L+.2,gray,stone);
   box(0,y+2.3,L/2,1.92,.2,L+.2,gray,lime);
   for(const s of [-1,1])wall(s*.88,L/2,.16,L+.2,2.2,gray,lime,y);
   wall(0,L+.08,1.92,.16,2.2,gray,lime,y);
   // A plain service door transfers to the neighbouring basement.
   box(0,y+1.04,L-.025,1.48,2.08,.04,0x59615d);
   sign(0,y+1.69,L-.052,1.34,.22,label,'#4a585b','#eee7d3',PI);
   door(0,y,L-.4,PI,'tunnel',t.to);
   const lamps=Math.ceil(L/3);
   for(let i=0;i<=lamps;i++)cellarLamp(0,y+2.07,i*L/lamps);
  });
 }
 zone(0,0,15,-b.level);
}
function cellarLevels(b,e,stone,lime){
 const w=inside,H=b.level;
 zone(0,0,15,-H);
 w.cellarH=H;w.base=-2*H;w.ceiling=b.floors*H-.2;
 w.cellarId=['cellar',b.id,e,inventory.cycle].join('/');
 w.tunnels=cellarLinks(b,e);
 w.props=[];w.actions=[];w.moving=new Set();
 const start=w.boxes.length,gray=0x9b998d;
 wall(0,-5.5,4,.16,2*H,gray,lime,-2*H);
 for(const s of [-1,1])wall(s*2.95,-1.98,1.96,6.94,2*H-.1,gray,lime,-2*H);
 // The ground landing covers the central portion of the cellar ceiling.
 for(const s of [-1,1])box(s*6.5,-.1,3.5,5,.2,4,gray,lime);
 box(0,-.1,6.8,18,.2,2.6,gray,lime);
 for(const f of [-1,-2]){
  const y=f*H,trim=f===-1?0x4c7168:0x516074;
  box(0,y-.1,4.8,18,.2,6.6,gray,stone);
  const tunnels=f===-2?w.tunnels:[];
  cellarBoundary(0,8.1,18,.14,H,gray,lime,y,tunnels,'back');
  for(const s of [-1,1]){
   const side=s<0?'left':'right';
   cellarBoundary(s*9,4.8,.14,6.6,H,gray,lime,y,tunnels,side);
   cellarBoundary(s*5.505,1.44,7.01,.12,H,gray,lime,y,tunnels,'front');
   if(!tunnels.some(t=>t.side==='front'&&Math.sign(t.x)===s))box(s*5.505,y+.64,1.51,7.01,1.28,.03,trim,lime);
   if(!tunnels.some(t=>t.side===side))box(s*8.92,y+.64,4.8,.04,1.28,6.6,trim,lime);
   sign(s*3,y+1.62,1.54,1.55,.33,s<0?'ВВЕРХ  →':f===-1?'←  ВНИЗ':'−2','#25433d','#eee6c7');
  }
  if(!tunnels.some(t=>t.side==='back'))box(0,y+.64,8.02,18,1.28,.04,trim,lime);
  for(const x of [-6.6,0,6.6])cellarLamp(x,y+H-.29,2.93);
  for(const z of [1.84,2.12]){
   bar(-9,y+H-.43,z,9,y+H-.43,z,.13,z<2?0x8c4334:0x607778);
   for(let x=-8;x<=8;x+=2){
    bar(x-.04,y+H-.43,z,x+.04,y+H-.43,z,.185,metal);
    cyl(x,y+H-.29,z,.036,.27,metal);
   }
  }
  if(f===-1)storerooms(y,H,lime);
  else heatingRoom(y,H);
 }
 // Separate stream and appended slots preserve existing storage contents and saves.
 const toolsR=rng(w.cellarId,'storage tools');
 for(let i=0;i<6;i++)if(toolsR()<.38)storeItem('axe',toolsR,i*3-7.5+1.05,-H+.012,5.55);
 cellarTunnels(b,stone,lime);
 w.walls=w.boxes.slice(start);
 // Slabs and treads support loose objects. The player uses stairHeight instead.
 w.obstacles=w.boxes.concat(w.treads);
 for(let f=-2;f<=b.floors;f++){
  const r=f<=0?9:4;
  w.obstacles.push({l:-r,r,b:1.5,f:f<=0?8.1:5.5,y:f*H-.2,top:f*H});
 }
 propEffects(w);
}
// A save may have been made mid-stride in an open doorway.
function restoreGateClearance(){
 if(!inside?.gates||Math.abs(player.y+inside.cellarH)>.3||Math.abs(player.z-4.18)>.39)return;
 for(const d of inside.gates)if(Math.abs(d.point.x-player.x)<1){
  d.on=false;d.t=0;poseHouse(d,0);
 }
}
function storerooms(y,H,lime){
 const r=rng(inside.cellarId),tall=['tree','broom','skis','tree','broom','skis'];
 const art=['icon','icon','painting','painting','painting','painting'];
 for(let i=0;i<=6;i++)wall(i*3-9,6.18,.11,3.77,H-.1,0x918773,lime,y);
 for(let i=0;i<6;i++){
  const x=i*3-7.5,wood=pick(r,[0x855536,0x755742,0x5c6356,0x946945]);
  const take=a=>a.splice(Math.floor(r()*a.length),1)[0];
  const small=['bucket','bottle','iron','case','carton','toolbox','bottle','carton'];
  // Closed leaves cover the right half of each partition.
  const gate=houseControl(x-.69,y+1.14,4.15,.66,['Закрыть кладовую','Close storeroom'],['Открыть кладовую','Open storeroom']);
  gate.storage=true;gate.on=true;gate.t=1;
  (inside.gates??=[]).push(gate);
  solid(x-.69,4.18,1.4,.09,y,2.1);
  const o=inside.boxes.at(-1);o.gate=gate;
  gate.update=u=>{
   const cx=x-.69+1.39*u;
   gate.point.x=cx;o.l=cx-.7;o.r=cx+.7;
   if(gate.on&&Math.abs(player.y-y)<.3&&Math.abs(player.z-4.18)<.39&&player.x>x-.31&&player.x<x+1.5)gate.on=false;
  };
  movingParts(gate,()=>{
   for(let j=0;j<9;j++)box(x-1.31+j*.155,y+1.07,4.18,.137,2.07,.08,wood,lime);
   for(const h of [.26,1.83])box(x-.69,y+h,4.117,1.4,.13,.06,0x4b3929);
   bar(x-1.28,y+.29,4.115,x-.13,y+1.8,4.115,.09,0x514333);
   bar(x-.14,y+.86,4.06,x-.14,y+1.19,4.06,.046,metal);
   sign(x-.69,y+1.45,4.056,.34,.23,'0'+(i+1),'#293634','#fcecca',PI);
  },(m,u)=>m.makeTranslation(1.39*u,0,0));
  wall(x-.76,4.34,1.48,.105,H-.1,wood,lime,y);
  wall(x+1.44,4.34,.12,.105,H-.1,wood,lime,y);
  box(x,y+2.17,4.18,3,.1,.11,metal);
  for(let j=0;j<14;j++)cyl(x-1.4+j*.21,y+(2.1+H)/2,4.31,.026,H-2.3,metal);
  lampControl(x,y+H-.37,6,()=>cellarLamp(x,y+H-.32,6));
  for(const dx of [-1.23,1.23])for(const z of [7.28,7.91])box(x+dx,y+.87,z,.07,1.74,.07,metal);
  const frameSlot=pick(r,[-.78,0,.78]);
  for(const h of [.68,1.43]){
   wall(x,7.59,2.54,.71,.07,wood,lime,y+h-.07);
   for(const dx of [-.78,0,.78]){
    const kind=h===1.43&&dx===frameSlot?take(art):take(small);
    storeItem(kind,r,x+dx,y+h+.006,7.56);
   }
  }
  storeItem(take(tall),r,x-.96,y+.012,5.25);
  storeItem(take(small),r,x-1,y+.012,6.38);
  if(r()<.7)storeItem(take(small),r,x+1,y+.012,6.65);
 }
}
function heatingRoom(y,H){
 const r=rng(inside.cellarId,'heat');
 fuseBox(y);
 for(const x of [-6,0,6])cellarLamp(x,y+H-.33,6.07);
 for(const s of [-1,1]){
  const x=s*6;
  cyl(x,y+1.18,6.6,1.87,2.34,0x446260);
  solid(x,6.6,1.8,1.8,y,2.35);
  for(const h of [.18,1.91,2.25])cyl(x,y+h,6.6,1.93,.105,metal);
  for(const h of [.6,1.32]){
   bar(x,y+h,6.62,x,y+h,5,.24,0x99543c);
   bar(x,y+h,5,s*9,y+h,5,.24,0x99543c);
  }
  solid(s*7.42,5.23,3.16,.65,y,1.56);
  sign(x,y+1.78,5.64,.72,.24,s<0?'ПОДАЧА':'ОБРАТКА','#453936','#fff6db',PI);
  bar(x,y+1.32,5,x,y+1.32,4.67,.08,metal);
  const d=houseControl(x,y+1.32,4.66,.35,['Перекрыть вентиль','Close valve'],['Открыть вентиль','Open valve']);
  serviceControl(d,s<0?'supply':'return');
  d.rate=.72;
  movingParts(d,()=>{
   for(let j=0;j<16;j++){
    const a=TAU*j/16,b=TAU*(j+1)/16;
    bar(x+.3*Math.cos(a),y+1.32+.3*Math.sin(a),4.66,x+.3*Math.cos(b),y+1.32+.3*Math.sin(b),4.66,.05,0xbb3020);
    if(!(j%4))bar(x,y+1.32,4.66,x+.3*Math.cos(a),y+1.32+.3*Math.sin(a),4.66,.041,j?0xb73723:0xedd1a4);
   }
  },pivotMotion(d.point,new V(0,0,1),PI*1.5));
  // The return lines rise to the ceiling beside the workbench.
  for(const dx of [-.61,.61]){
   const X=s*3+dx,pipe=dx<0?0x864531:0x517279;
   cyl(X,y+(H-.1)/2,6.7,.19,H-.1,pipe);
   for(const h of [.26,1.67,1.95])cyl(X,y+h,6.7,.25,.085,metal);
   bar(X,y+1.31,6.7,X,y+1.31,7.99,.18,pipe);
  }
  bar(s*2.39,y+.76,6.7,s*3.61,y+.76,6.7,.12,metal);
  bar(s*3,y+.76,6.7,s*3,y+1.44,6.7,.054,0xb3985f);
  bar(s*3,y+1.44,6.74,s*3,y+1.44,6.53,.39,metal);
  bar(s*3,y+1.44,6.53,s*3,y+1.44,6.51,.335,0xeee1bc);
  for(let i=-5;i<=5;i++){
   const a=i*.42,dx=Math.sin(a),dy=Math.cos(a);
   bar(s*3+.128*dx,y+1.44+.128*dy,6.5,s*3+.155*dx,y+1.44+.155*dy,6.5,.012,metal);
  }
  movingParts(d,()=>bar(s*3,y+1.44,6.49,s*3-.085,y+1.54,6.49,.022,0xb52718),
   pivotMotion(new V(s*3,y+1.44,6.49),new V(0,0,1),-2.7));
  storeItem('carton',r,s*3,y+.01,6.8);
 }
 sign(0,y+1.75,7.94,1.85,.39,'ТЕПЛОВОЙ УЗЕЛ','#863d2c','#f3e7c7',PI);
 box(0,y+.87,7.32,4,.12,1.14,0x806144);
 for(const x of [-1.89,1.89])for(const z of [6.9,7.76])box(x,y+.42,z,.1,.84,.1,metal);
 solid(0,7.32,4,1.14,y,.93);
 for(const [x,k] of [[-1.48,'toolbox'],[-.65,'bottle'],[.82,'iron'],[1.53,'bucket']])storeItem(k,r,x,y+.94,7.21);
}

// Keep the seed with a packed find. No need to regenerate its source building.
function storeItem(kind,r,x,y,z){
 const seed=Math.floor(r()*4294967296),a=PI+(r()-.5)*.24;
 local(x,z,a,()=>loose(kind,()=>drawStore(kind,seed,y),null,false,kind==='painting'||kind==='icon'?angle:null));
 inside.props.at(-1).cellar={kind,seed,a};
}
const firCone=new T.ConeGeometry(.5,1,11);
function drawStore(kind,seed,y){
 const r=mulberry32(seed),c=pick(r,[0x485c55,0x743c2e,0x355674,0x936b39,0x55403a]);
 const brass=0xcb9b53,rope=0xe6cf9a;
 if(kind==='tree'){
  cyl(0,y+.34,0,.082,.65,0x634731);
  for(const a of [0,Q])box(0,y+.035,0,.47,.07,.07,0x49372c,plain,a);
  for(let i=0;i<5;i++){
   const w=.76-i*.1,h=y+.24+i*.23;
   put(firCone,plain,i%2?0x254933:0x365b40,0,h+.305,0,w,.61,w);
   for(let j=0;j<6;j++){
    const a=TAU*(j+r()*.4)/6+i;
    ball(Math.cos(a)*w*.411,h+.106,Math.sin(a)*w*.411,.073,.098,.073,pick(r,[0xdd4c29,0xf7ba49,0x9ebbc2]),enamel);
   }
  }
  for(let j=0;j<5;j++){
   const a=TAU*j/5;
   bar(0,y+1.79,0,.115*Math.sin(a),y+1.79+.115*Math.cos(a),0,.05,0xca3022);
  }
 }else if(kind==='axe'){
  bar(0,y+.045,0,.043,y+.69,0,.041,0xa77b49,millwork);
  soft(.026,y+.705,0,.104,.116,.065,0x5e6361,enamel);
  box(.127,y+.705,0,.128,.145,.046,0x777e7e);
  soft(.194,y+.705,0,.037,.193,.026,steel,enamel);
 }else if(kind==='broom'){
  cyl(0,y+.94,0,.049,1.4,0xa47b4d);
  for(let j=-9;j<=9;j++)bar(j*.005,y+.39,0,j*.019,y+.014,r()*.065-.032,.029,pick(r,[0xa27439,0xc79954,0xd3b573]));
  for(const h of [.22,.29,.34])box(0,y+h,0,.345-h*.69,.026,.097,c);
 }else if(kind==='skis'){
  for(const x of [-.072,.072]){
   box(x,y+.84,0,.128,1.68,.04,c);
   bar(x,y+1.66,0,x,y+1.83,.083,.086,c);
   for(const h of [.28,1.45,1.49])box(x,y+h,.021,.127,.022,.01,rope);
   box(x,y+.77,.056,.104,.21,.076,metal);
  }
  for(const h of [.45,1.29])box(0,y+h,0,.29,.054,.084,0x46352c);
 }else if(kind==='icon'||kind==='painting'){
  const holy=kind==='icon',w=holy?.36:.65,h=holy?.49:.433;
  box(0,y+h/2,0,w,h,.064,holy?brass:0x533627);
  face(0,y+h/2,.034,w-.047,h-.047,whiteC,holy?storeIcon:prints,0,holy?0:frameEdition(w,h,seed));
  box(0,y+.026,-.068,w*.72,.05,.11,0x533627);
 }else if(kind==='carton'){
  const h=.29+r()*.17;
  box(0,y+h/2,0,.56,h,.414,0xad875b);
  box(0,y+h-.032,0,.575,.069,.426,0xc29d69);
  for(const s of [-1,1])box(s*.185,y+h/2,0,.012,h+.016,.432,rope);
  box(0,y+h/2,0,.58,h+.018,.012,rope);
  sign(0,y+.14,.21,.27,.11,pick(r,['КНИГИ','ЕЛКА','ФОТО','БАНКИ']),'#dec59a','#493329');
 }else if(kind==='bottle'){
  cyl(0,y+.142,0,.212,.284,pick(r,[0x75502e,0x523330,0x525634]),enamel);
  cyl(0,y+.295,0,.19,.031,brass);
  sign(0,y+.16,.109,.14,.078,'1985','#e2cd99','#6e2b1d');
 }else if(kind==='bucket'){
  cyl(0,y+.153,0,.33,.303,c,enamel);
  cyl(0,y+.305,0,.345,.027,rope);
  cyl(0,y+.32,0,.311,.008,0x242528);
  for(const s of [-1,1])bar(s*.167,y+.247,0,s*.07,y+.44,0,.015,metal);
  bar(-.08,y+.44,0,.08,y+.44,0,.037,0x352820);
 }else if(kind==='iron'){
  box(0,y+.077,0,.315,.138,.18,0x585954);
  box(0,y+.023,0,.34,.044,.2,metal);
  for(const s of [-1,1])cyl(s*.103,y+.179,0,.035,.108,metal);
  bar(-.134,y+.237,0,.134,y+.237,0,.063,c);
 }else{
  const trunk=kind==='case',h=trunk?.36:.235;
  box(0,y+h/2,0,.596,h,.26,c);
  box(0,y+h*.79,0,.601,.023,.264,metal);
  for(const s of [-1,1]){
   box(s*.202,y+h*.79,.135,.066,.079,.024,brass);
   if(trunk)box(s*.232,y+h/2,0,.04,h+.01,.267,0x372e22);
   cyl(s*.087,y+h+.035,0,.025,.073,brass);
  }
  bar(-.097,y+h+.07,0,.097,y+h+.07,0,.038,0x302621);
 }
}
// Shared canvases keep the art to three materials, regardless of room count.
const storeIcon=material(paint(240,240,g=>{
 const r=rng('storeroom painting',0);
  rect(g,'#683527',0,0,240,240);rect(g,'#c49342',8,8,224,224);
  dot(g,'#733922',120,84,76);dot(g,'#efca72',120,84,72);
  line(g,'#ba8144',8,120,14,120,140);line(g,'#ba8144',8,50,82,190,82);
  dot(g,'#4e261d',120,94,52);dot(g,'#be7946',120,94,41);
  dot(g,'#3f514f',120,232,95);
  line(g,'#7c3123',34,48,212,80,155,156,214,177,167);
  for(const x of [101,139]){line(g,'#41211b',4,x-9,88,x,85,x+9,88);dot(g,'#301d14',x,92,3)}
  line(g,'#80402a',3,120,88,116,108,124,108);line(g,'#59261a',3,111,118,129,118);
  rect(g,'#eddbad',138,162,52,61);rect(g,'#87422c',160,170,7,41);rect(g,'#87422c',149,181,29,6);
 grain(g,r,25);
},false));
