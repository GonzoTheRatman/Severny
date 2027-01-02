// Capture each building's batches separately, including lights and entrances.
// The same footprint is used for aiming, rubble and the ghost's compass.
const sitesById=new Map(),ruins=new Set(),rebuildRange=18;
let assembly=null;
function townSite(id,x,z,w,d,h,draw){
 const s={id,x,z,w,d,h,down:false,groups:[]};
 const lists=['groups','doors','lights','steam','hums','boxes'],start=lists.map(k=>town[k].length);
 const previous=stockSite;stockSite=s;
 const finish=()=>{
  stockSite=previous;
  lists.forEach((k,i)=>{
   for(const entry of town[k].slice(start[i])){
    if(entry.site)continue; // Cooling tower has its own site.
    Object.defineProperty(entry,'site',{value:s});
    if(k==='groups')s.groups.push(entry);
   }
  });
  sitesById.set(id,s);
 };
 const result=draw();
 if(result?.then)return result.then(finish,error=>{stockSite=previous;throw error});
 finish();
}
function siteRange(s,x=player.x,z=player.z){
 return Math.hypot(Math.max(0,Math.abs(s.x-x)-s.w),Math.max(0,Math.abs(s.z-z)-s.d));
}
function siteHeight(s){return selectedMode==='free'&&s.id===GARAGE_BLOCK?4.3:s.h}
const stoneDust=new T.MeshBasicMaterial();
fogOutdoorProps(new T.Mesh(cube,stoneDust));
// Replace interior collision walls with a single rubble footprint. Preserve
// the drive-in bay so a car left at Ivan's can always leave.
function closeSite(s){
 if(s.closed)return;
 s.closed=true;
 s.walls=town.boxes.filter(o=>o.site===s);
 town.boxes=town.boxes.filter(o=>o.site!==s);
 s.barrier={l:s.x-s.w,r:s.x+s.w,b:s.z-s.d,f:s.z+s.d,y:0,top:80};
 town.boxes.push(s.barrier);
}
function reopenSite(s){
 if(!s.closed||s.renewed)return;
 town.boxes.splice(town.boxes.indexOf(s.barrier),1,...s.walls);
 s.closed=false;
}
function renewWorks(){
 const s=sitesById.get(37);
 s.renewed=true;closeSite(s);
}
function collapse(s){
 if(!s||s.down)return;
 s.down=true;ruins.add(s);
 if(s.id===37)renewWorks();
 if(selectedMode==='free'&&s.id!==GARAGE_BLOCK)closeSite(s);
 const r=rng('rubble',s.id),n=Math.ceil(16+s.w*s.d*.59);
 const mesh=s.pile=new T.InstancedMesh(cube,stoneDust,n),piece=new T.Object3D();
 for(let i=0;i<n;i++){
  let u=r()*2-1,v=r()*2-1;
  if(s.id===GARAGE_BLOCK&&selectedMode==='free')u=Math.sign(u)*(.36+.64*Math.abs(u));
  piece.position.set(u*s.w,.12+r()*(1.9-Math.max(Math.abs(u),Math.abs(v)))*Math.min(1,siteHeight(s)/9),v*s.d);
  piece.rotation.set(r()-.5,r()*PI,r()-.5);
  piece.scale.set(1+r()*3,.18+r()*.72,1+r()*1.8);
  piece.updateMatrix();mesh.setMatrixAt(i,piece.matrix);
  mesh.setColorAt(i,new T.Color(pick(r,[0x777779,0x535456,0x423e3d,0x897a72,0x695652,0xaca8a0])));
 }
 mesh.position.set(s.x,0,s.z);scene.add(mesh);
 refreshVapour();
}
function nearestRuin(){
 let best=null,range=Infinity;
 if(assembly&&siteRange(assembly.s)<rebuildRange)return {site:assembly.s,range:siteRange(assembly.s)};
 for(const s of ruins){
  const d=siteRange(s);
  if(d<range){best=s;range=d}
 }
 return {site:best,range};
}
function beginAssembly(s){
 const parts=[],r=rng('return',s.id);
 for(const g of s.groups){
  if(g.renewed===false||g.mode&&g.mode!==selectedMode)continue;
  for(const p of g.parts.values()){
   const rest=p.matrices.slice(),delay=new Float32Array(rest.length/16);
   for(let j=0;j<delay.length;j++){
    delay[j]=.57*Math.min(1,Math.max(0,rest[16*j+13]/siteHeight(s)))+.19*r();
   }
   parts.push({p,rest,delay});
  }
 }
 s.assembling=true;assembly={s,parts,t:0};
}
const flown=new T.Matrix4(),spinPart=new T.Matrix4(),pieceScale=new V();
function fitPieces(a,t){
 for(const {p,rest,delay} of a.parts){
  const m=p.matrices;
  for(let j=0;j<delay.length;j++){
   const i=j*16,u=(t-delay[j])/.24;
   if(t===0||u>=1){
    for(let k=i;k<i+16;k++)m[k]=rest[k];
    continue;
   }
   if(u<=0){m[i+13]=-180;continue}
   const k=smooth(0,1,u),arc=Math.sin(PI*u),angle=j*2.4+delay[j]*81;
   // The structural core rises in place so a spinning wall cannot sweep
   // through the viewer. Small panels and props fly in individually.
   if(Math.max(Math.abs(rest[i]),Math.abs(rest[i+2]),Math.abs(rest[i+5]),Math.abs(rest[i+8]),Math.abs(rest[i+10]))>9){
    flown.fromArray(rest,i).scale(pieceScale.set(k,k,k)).setPosition(rest[i+12],rest[i+13]*k,rest[i+14]);
    flown.toArray(m,i);continue;
   }
   const scale=.05+.95*k+.19*arc;
   spinPart.makeRotationY((1-k)*Math.sin(angle)*4).scale(pieceScale.setScalar(scale));
   flown.fromArray(rest,i).premultiply(spinPart);
   flown.setPosition(rest[i+12]+Math.cos(angle)*6*(1-k),
    .4+(rest[i+13]-.4)*k+(3+2*Math.cos(angle))*arc,rest[i+14]+Math.sin(angle)*6*(1-k));
   flown.toArray(m,i);
  }
  p.slot=p.sunSlot=-1;p.batch.dirty=true;
 }
 a.s.pile.scale.y=1-smooth(0,.84,t)*.99;
}
function rebuild(s,held,dt){
 if(assembly&&assembly.s!==s){
  fitPieces(assembly,0);assembly.s.assembling=false;assembly=null;
 }
 if(!s||!held)return;
 if(!assembly)beginAssembly(s);
 const a=assembly,old=a.t;
 a.t=Math.min(1,old+dt/4);
 fitPieces(a,a.t);
 if(Math.floor(old*23)!==Math.floor(a.t*23)){
  pulse('noise',0,0,1450,.055,.092);pulse('triangle',180+a.t*510,105,1300,.045,.1);
 }
 if(a.t<1)return;
 reopenSite(s);s.assembling=s.down=false;ruins.delete(s);assembly=null;
 scene.remove(s.pile);s.pile.dispose();s.pile=null;refreshVapour();
 pulse('sine',330,990,1800,.13,.52);
 if(selectedMode==='story')story.restored.push(s.id);
 saveWalk();
}
function rebuildHint(){
 return controlKey('E','A','×')+' · '+bi('Удерживать для восстановления','Hold to rebuild')+'  '+Math.floor((assembly?.t||0)*100)+'%';
}
