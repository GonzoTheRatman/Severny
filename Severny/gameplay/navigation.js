// The paper map is 1080 x 900 logical units, one per world metre.
// Keep pointer lock while inspecting it so closing the map resumes mouse look.
const survey={x:0,z:0,targets:[],hover:null,tunnels:true};
const navigation={goal:null,path:[],arrows:null,lastX:Infinity,lastZ:Infinity};
function mapTarget(x,z,w,d,title,block,service){
 survey.targets.push({x,z,w,d,title,block,service});
}
function moveMapCursor(dx=0,dy=0,event){
 if(!dx&&!dy&&!event)return;
 if(event&&!document.pointerLockElement){
  // Absolute mouse coordinates need the actual curved sheet's UVs.
  mapPointer.set(event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2);
  mapRay.setFromCamera(mapPointer,atlasView.cam);
  const hit=mapRay.intersectObject(atlasView.page,false)[0];
  if(!hit)return;
  survey.x=hit.uv.x*1080-540;survey.z=(1-hit.uv.y)*900-444;
 }else{
  const units=1080/(innerHeight*atlasView.group.scale.x);
  survey.x+=dx*units;survey.z+=dy*units;
 }
 survey.x=Math.max(-502,Math.min(502,survey.x));
 survey.z=Math.max(-364,Math.min(364,survey.z));
 showMapCursor();
}
function showMapCursor(){
 const {x,z}=survey;
 survey.hover=survey.targets.find(t=>Math.abs(x-t.x)<=t.w/2+3&&Math.abs(z-t.z)<=t.d/2+3);
}
function mapEntrance({x,z,hover}){
 if(hover?.service==='petrol')return petrolEntrance;
 if(!hover?.block&&!hover?.service)return null;
 const doors=town.doors.filter(d=>hover.service?d.type===hover.service:
  (d.type==='enter'||d.type==='ivan')&&d.id.startsWith(hover.block.id+':'));
 const distance=d=>Math.hypot(x-d.x,z-d.z);
 return doors.sort((a,b)=>distance(a)-distance(b))[0];
}
function mapKey(e){
 const k=e.code;
 if(k.startsWith('Arrow')){
  e.preventDefault();
  moveMapCursor(k==='ArrowRight'?6:k==='ArrowLeft'?-6:0,k==='ArrowDown'?6:k==='ArrowUp'?-6:0);
  return true;
 }
 if(['KeyZ','KeyM','KeyC','KeyW','KeyS','KeyA','KeyD','ShiftLeft','ShiftRight','Space','KeyH','KeyF'].includes(k))return false;
 if(k==='KeyB'&&!e.repeat){transit.map=!transit.map;drawMap();return true}
 if(k==='KeyT'&&!e.repeat){survey.tunnels=!survey.tunnels;drawMap();return true}
 if(selectedMode!=='free'||e.repeat)return true;
 const clear=['Delete','Backspace'].includes(k);
 if(!clear&&k!=='KeyE'&&k!=='Enter')return true;
 e.preventDefault();
 const {x,z}=survey,old=navigation.goal,door=mapEntrance(survey);
 const remove=clear||old&&(Math.hypot(old.x-x,old.z-z)<9||door&&old.door===door);
 navigation.goal=remove?null:{x,z,door};
 navigation.lastX=Infinity;
 updateRoute();drawMap();click();
 return true;
}
function drawNavigation(g){
 drawBusMap(g);
 drawTunnelMap(g);
 if(selectedMode==='free'){
  const {goal}=navigation;
  g.save();g.translate(540,444);
  const course=freeplayAdmin.notices&&circuits[notices?.active];
  if(course){
   g.beginPath();g.strokeStyle='#743b9899';g.lineWidth=3;
   for(const p of course.path)g.lineTo(p.x,p.z);
   g.stroke();dot(g,'#743b98',lapStart.x,lapStart.z,5);
  }
  if(goal){
   dot(g,'#fff9e8',goal.x,goal.z,8);dot(g,'#743b98',goal.x,goal.z,6);dot(g,'#fff9e8',goal.x,goal.z,2);
  }
  g.restore();
 }
 showMapCursor();
}
function drawTunnelMap(g){
 g.save();g.fillStyle='#38605e';g.textAlign='left';g.font='bold 14px Arial';
 if(survey.tunnels){
  const entries=new Map(),doors=new Map();
  for(const d of town.doors)if(d.type==='enter'&&!d.site?.down){
   const id=+d.id.split(':')[0];if(!entries.has(id))entries.set(id,[]);entries.get(id).push(d);doors.set(d.id,d);
  }
  g.translate(540,444);g.strokeStyle='#215c55';g.lineWidth=3.5;g.setLineDash([7,4]);
  for(const b of blocks)for(const d of entries.get(b.id)||[]){
   const e=+d.id.split(':')[1];
   for(const t of cellarLinks(b,e,entries)){
    const to=doors.get(t.to),[block,entry]=t.to.split(':').map(Number);
    if(!to||block<b.id||block===b.id&&entry<=e)continue;
    g.beginPath();g.moveTo(d.x,d.z);g.lineTo(to.x,to.z);g.stroke();
    for(const p of [d,to]){dot(g,'#f5edce',p.x,p.z,4.2);dot(g,'#38605e',p.x,p.z,2.9)}
   }
  }
 }
 g.restore();
}

// Build a small junction graph only when a route is requested or the player
// moves several metres. Insert both endpoints into their actual street segments.
function streetRoute(from,to){
 const nodes=new Map(),rows=streets.map(s=>({s,list:[]}));
 // Route directly to the reserved pump without turning the forecourt
 // into a shortcut for unrelated journeys.
 if(to===petrolEntrance&&!sitesById.get('petrol').down){
  rows.push({s:{horizontal:true,axis:-235,start:0,end:76},list:[]},
   {s:{horizontal:true,axis:-268,start:0,end:to.x},list:[]},
   {s:{horizontal:false,axis:to.x,start:-268,end:-235},list:[]});
 }
 function point(x,z){
  const key=x+','+z;
  if(!nodes.has(key))nodes.set(key,{x,z,links:[],cost:Infinity});
  return nodes.get(key);
 }
 for(const v of rows)if(!v.s.horizontal)for(const h of rows)if(h.s.horizontal){
  const x=v.s.axis,z=h.s.axis;
  if(x<h.s.start||x>h.s.end||z<v.s.start||z>v.s.end)continue;
  const n=point(x,z);v.list.push(n);h.list.push(n);
 }
 function project(p){
  let best=Infinity,chosen,X,Z;
  for(const row of rows){
   const s=row.s,u=Math.max(s.start,Math.min(s.end,s.horizontal?p.x:p.z));
   const x=s.horizontal?u:s.axis,z=s.horizontal?s.axis:u;
   const d=(p.x-x)**2+(p.z-z)**2;
   if(d<best){best=d;chosen=row;X=x;Z=z}
  }
  const n=point(X,Z);chosen.list.push(n);return n;
 }
 const start=project(from),end=project(to);
 for(const {list} of rows){
  list.sort((a,b)=>a.x-b.x||a.z-b.z);
  for(let i=1;i<list.length;i++){
   const a=list[i-1],b=list[i];
   if(a!==b){a.links.push(b);b.links.push(a)}
  }
 }
 start.cost=0;
 const queue=[start];
 for(let i=0;i<queue.length;i++){
  const a=queue[i];
  for(const b of a.links){
   const cost=a.cost+Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
   if(cost<b.cost){b.cost=cost;b.prev=a;queue.push(b)}
  }
 }
 const path=[];
 if(isFinite(end.cost))for(let n=end;n;n=n.prev)path.push({x:n.x,z:n.z});
 return path.reverse();
}
function updateRoute(){
 const nav=navigation,goal=nav.goal;
 if(!goal){nav.path=[];if(nav.arrows)nav.arrows.visible=false;return}
 const [x,z]=mapPosition();
 nav.lastX=x;nav.lastZ=z;
 // Aim at the street facing the nearest entrance, not a rear service road.
 let dest=goal;
 if(goal.door===petrolEntrance)dest=petrolEntrance;
 else if(goal.door){
  const door=goal.door;
  dest=door;
  for(let t=1;t<=38;t++){
   const X=door.x+t*Math.sin(door.a),Z=door.z+t*Math.cos(door.a);
   if(roadAt(X,Z)){dest={x:X,z:Z};break}
  }
 }
 nav.path=streetRoute({x,z},dest);
 drawRoadArrows(nav,x,z);
}
// Mark actual turns, including junctions split into several straight segments.
function routeArrowMarks(path){
 const turns=[];
 for(let i=1;i<path.length-1;i++){
  const a=path[i-1],b=path[i],c=path[i+1];
  const u=Math.hypot(b.x-a.x,b.z-a.z),v=Math.hypot(c.x-b.x,c.z-b.z);
  if(!u||!v)continue;
  const dx=(b.x-a.x)/u,dz=(b.z-a.z)/u,ex=(c.x-b.x)/v,ez=(c.z-b.z)/v;
  if(dx*ex+dz*ez>.8)continue;
  const X=dx+ex,Z=dz+ez;
  turns.push({x:b.x,z:b.z,angle:Math.atan2(-(Math.hypot(X,Z)>.01?X:ex),-(Math.hypot(X,Z)>.01?Z:ez)),scale:1.55});
 }
 const marks=[...turns];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  if(!len)continue;
  const n=Math.max(1,Math.round(len/9)),angle=Math.atan2(-dx,-dz);
  for(let j=0;j<n;j++){
   const u=(j+.5)/n,X=a.x+dx*u,Z=a.z+dz*u;
   const near=turns.reduce((d,t)=>Math.min(d,Math.hypot(X-t.x,Z-t.z)),Infinity);
   if(near<4)continue;
   marks.push({x:X,z:Z,angle,scale:near<13?1.3:1});
  }
 }
 return marks;
}
function drawRoadArrows(nav,x,z){
 if(!nav.arrows){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([
   -1,0,.8, 0,0,-.8, 0,0,-.12, -1,0,.8, 0,0,-.12, -1,0,1.48,
    1,0,.8, 0,0,-.8, 0,0,-.12, 1,0,.8, 0,0,-.12, 1,0,1.48
  ],3));
  const mat=new T.MeshBasicMaterial({color:0xb36aff,transparent:true,opacity:.68,depthWrite:false,side:T.DoubleSide});
  nav.arrows=new T.InstancedMesh(geo,mat,48);
  nav.arrows.frustumCulled=false;town.scene.add(nav.arrows);
 }
 const mesh=nav.arrows,m=new T.Matrix4(),scale=new T.Vector3();mesh.count=0;
 // Prioritize nearby turn markers when the route exceeds the instance budget.
 const marks=routeArrowMarks(nav.path).filter(p=>Math.hypot(x-p.x,z-p.z)<=115)
  .sort((a,b)=>Math.hypot(x-a.x,z-a.z)-Math.hypot(x-b.x,z-b.z));
 for(const p of marks){
  if(mesh.count>=48)break;
  m.makeRotationY(p.angle).scale(scale.set(p.scale,1,p.scale)).setPosition(p.x,.085,p.z);
  mesh.setMatrixAt(mesh.count++,m);
 }
 mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
}
function guideRoad(){
 const nav=navigation;
 if(lapRun)return;
 if(!nav.goal||inside||!active||!travelAllowed())return;
 const arrival=nav.goal.door||nav.goal;
 if(Math.hypot(player.x-arrival.x,player.z-arrival.z)<6){
  nav.goal=null;updateRoute();if(tool==='map')drawMap();
  workNotice(bi('Вы на месте','Waypoint reached'));return;
 }
 if(Math.hypot(player.x-nav.lastX,player.z-nav.lastZ)>4)updateRoute();
}
