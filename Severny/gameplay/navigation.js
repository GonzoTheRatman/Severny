// The paper map is 1080 x 900 logical units, one per world metre.
// Keep pointer lock while inspecting it so closing the map resumes mouse look.
const survey={x:0,z:0,targets:[],hover:null};
const navigation={goal:null,path:[],arrows:null,lastX:Infinity,lastZ:Infinity};
function mapTarget(x,z,w,d,title,block,service){
 survey.targets.push({x,z,w,d,title,block,service});
}
function moveMapCursor(dx=0,dy=0,event){
 if(!dx&&!dy&&!event)return;
 const rect=$('sheet').getBoundingClientRect();
 if(!rect.width)return;
 if(event&&!document.pointerLockElement){
  survey.x=(event.clientX-rect.left)*1080/rect.width-540;
  survey.z=(event.clientY-rect.top)*900/rect.height-444;
 }else{
  survey.x+=dx*1080/rect.width;
  survey.z+=dy*900/rect.height;
 }
 survey.x=Math.max(-502,Math.min(502,survey.x));
 survey.z=Math.max(-364,Math.min(364,survey.z));
 showMapCursor();
}
function showMapCursor(){
 const rect=$('sheet').getBoundingClientRect();
 const {x,z}=survey,c=$('mapCursor');
 const left=rect.left+(540+x)*rect.width/1080,top=rect.top+(444+z)*rect.height/900;
 survey.hover=survey.targets.find(t=>Math.abs(x-t.x)<=t.w/2+3&&Math.abs(z-t.z)<=t.d/2+3);
 c.style.left=left+'px';c.style.top=top+'px';
}
function alignMapCursor(){if(tool==='map')showMapCursor()}
window.addEventListener('resize',alignMapCursor);
$('sheet').addEventListener('animationend',alignMapCursor);
function mapEntrance({x,z,hover}){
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
 if(k==='KeyM'||k==='KeyC')return false;
 if(k==='KeyB'&&!e.repeat){transit.map=!transit.map;drawMap();return true}
 if(selectedMode!=='free'||e.repeat)return true;
 const clear=['Delete','Backspace','KeyF'].includes(k);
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
 if(selectedMode==='free'){
  const {goal,path}=navigation;
  g.save();g.translate(540,444);
  if(goal){
   g.beginPath();
   for(const p of path)g.lineTo(p.x,p.z);
   g.lineWidth=3.3;g.strokeStyle='#72409c';g.stroke();
   dot(g,'#fff9e8',goal.x,goal.z,8);dot(g,'#743b98',goal.x,goal.z,6);dot(g,'#fff9e8',goal.x,goal.z,2);
  }
  g.restore();
  g.fillStyle='#653674';g.font='bold 14px Arial';g.textAlign='right';
  const action=usingPad?'A':bi('Щелчок / E','Click / E');
  g.fillText(action+bi(' · Метка',' · Set waypoint')+(goal?'     '+(usingPad?'X':'Del')+bi(' · Убрать',' · Clear'):''),1035,846);
 }
 showMapCursor();
}

// Build a small junction graph only when a route is requested or the player
// moves several metres. Insert both endpoints into their actual street segments.
function streetRoute(from,to){
 const nodes=new Map(),rows=streets.map(s=>({s,list:[]}));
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
 if(goal.door){
  const door=goal.door;
  dest=door;
  for(let t=1;t<=38;t++){
   const X=door.x+t*Math.sin(door.a),Z=door.z+t*Math.cos(door.a);
   if(roadAt(X,Z)){dest={x:X,z:Z};break}
  }
 }
 nav.path=streetRoute({x,z},dest);
 if(!nav.arrows){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([
   -1,0,.8, 0,0,-.8, 0,0,-.12, -1,0,.8, 0,0,-.12, -1,0,1.48,
    1,0,.8, 0,0,-.8, 0,0,-.12, 1,0,.8, 0,0,-.12, 1,0,1.48
  ],3));
  const mat=new T.MeshBasicMaterial({color:0xb36aff,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide});
  nav.arrows=new T.InstancedMesh(geo,mat,32);
  nav.arrows.frustumCulled=false;town.scene.add(nav.arrows);
 }
 const mesh=nav.arrows,m=new T.Matrix4();mesh.count=0;
 for(let i=1;i<nav.path.length&&mesh.count<32;i++){
  const a=nav.path[i-1],b=nav.path[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  m.makeRotationY(Math.atan2(-dx,-dz));
  const n=Math.max(1,Math.round(len/9));
  for(let j=0;j<n&&mesh.count<32;j++){
   const u=(j+.5)/n,X=a.x+dx*u,Z=a.z+dz*u;
   if(Math.hypot(x-X,z-Z)>115)break;
   mesh.setMatrixAt(mesh.count++,m.setPosition(X,.085,Z));
  }
 }
 mesh.visible=mesh.count>0;mesh.instanceMatrix.needsUpdate=true;
}
function guideRoad(){
 const nav=navigation;
 if(!nav.goal||inside||!active||tool)return;
 const arrival=nav.goal.door||nav.goal;
 if(Math.hypot(player.x-arrival.x,player.z-arrival.z)<6){
  nav.goal=null;updateRoute();
  workNotice(bi('Вы на месте','Waypoint reached'));return;
 }
 if(Math.hypot(player.x-nav.lastX,player.z-nav.lastZ)>4)updateRoute();
}
