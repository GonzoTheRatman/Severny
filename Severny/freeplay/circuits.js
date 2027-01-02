// Clockwise loops on the existing avenues. The timing line doubles as the finish.
const lapStart={x:65,z:0},lapPrizes=[[3,0,0],[0,2,0],[0,0,1]];
function makeCircuit(ru,en,east,south,west,limits){
 const path=[{x:78,z:0},{x:east,z:0},{x:east,z:south},{x:west,z:south},{x:west,z:0},{x:78,z:0}];
 const gates=[];
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],dx=Math.sign(b.x-a.x),dz=Math.sign(b.z-a.z);
  const length=Math.abs(b.x-a.x)+Math.abs(b.z-a.z);
  const end=i===5?length:length-18;
  for(let u=i===1?0:18;u<end;u+=75){
   if(end-u<25&&u>18)break;
   gates.push({x:a.x+u*dx,z:a.z+u*dz,dx,dz,i});
  }
  gates.push({x:a.x+end*dx,z:a.z+end*dz,dx,dz,i});
 }
 return {ru,en,path,gates,limits};
}
const circuits={
 centre:makeCircuit('Центральное кольцо','Central circuit',195,201,0,[100,75,55]),
 outer:makeCircuit('Большое кольцо','Outer circuit',360,332,-181,[175,140,110])
};
let lapRun=null,lapMessage='';
const lapRoad={arrows:null};
function lapTime(t){
 const cs=Math.round(t*100);
 return Math.floor(cs/6000)+':'+((cs%6000)/100).toFixed(2).padStart(5,'0');
}
function markCircuit(course){
 if(course&&!lapRoad.line){
  const line=new T.Mesh(new T.PlaneGeometry(.5,11),new T.MeshBasicMaterial({color:0xb36aff,transparent:true,opacity:.6,depthWrite:false}));
  line.rotation.x=-Math.PI/2;line.position.set(course.path[0].x,.085,0);
  town.scene.add(line);lapRoad.line=line;
 }
 if(lapRoad.line)lapRoad.line.visible=!!course;
}
const lapKey=id=>id+(freeplayAdmin.summer?'-summer':'-winter')+(freeplayAdmin.freeUpgrades?'-assisted':'');
function endCircuit(){
 lapRun=null;lapMessage='';
 if(lapRoad.arrows)lapRoad.arrows.visible=false;
 if(navigation.goal)updateRoute();
}
function scoreLap(id,elapsed){
 const t=Math.round(elapsed*100)/100,key=lapKey(id),prev=notices.bests[key];
 const {limits}=circuits[id],reward=[0,0,0];
 // A fast first lap earns every tier it beats. Changing seasons cannot farm rewards.
 const best=notices.bests[id]??Infinity;
 limits.forEach((limit,i)=>{
  if(t<=limit&&best>limit)reward[i]=lapPrizes[i][i];
 });
 notices.bests[id]=Math.min(best,t);
 if(!prev||t<prev)notices.bests[key]=t;
 const diff=prev?'  ('+(t>prev?'+':'')+(t-prev).toFixed(2)+')':'';
 const prizes=reward.some(Boolean);
 if(prizes)payNotice(reward);
 workNotice(lapTime(t)+diff+'   /   '+(!prev||t<prev?bi('Рекорд','Best'):bi('Круг','Lap'))+(prizes?'   + '+materialText(reward):''));
 saveRoam();
}
function tickCircuit(dt){
 const id=notices?.active,course=circuits[id];
 if(course!==lapRoad.course){lapRoad.course=course;markCircuit(course)}
 if(!course||!driving||lapRun&&lapRun.key!==lapKey(id)){
  if(lapRun)endCircuit();
  lapMessage='';return;
 }
 const {x,z}=player;
 if(!lapRun){
  lapMessage='';
  if(Math.abs(x-lapStart.x)>11||Math.abs(z)>6)return;
  if(-Math.sin(yaw)<.85||Math.abs(speed)>.45){
   lapMessage=bi('Старт · Остановитесь лицом на восток →','Start · Stop facing east →');return;
  }
  if(navigation.goal?.notice)routeNotice(null);
  lapRun={key:lapKey(id),x,z,n:0,t:0,lastX:Infinity,lastZ:Infinity};
 }
 const run=lapRun,g=course.gates[run.n];
 const before=(run.x-g.x)*g.dx+(run.z-g.z)*g.dz,after=(x-g.x)*g.dx+(z-g.z)*g.dz;
 const cross=Math.abs((x-g.x)*g.dz-(z-g.z)*g.dx);
 if(run.n)run.t+=dt;
 if(before<0&&after>=0&&cross<=7){
  const extra=dt*after/(after-before);
  if(!run.n)run.t=extra;
  if(++run.n===course.gates.length){
   scoreLap(id,run.t-extra);
   run.t=extra;run.n=1;run.showUntil=4;
  }
  run.lastX=Infinity;
 }else if(after>8||cross>24||after< -110||Math.hypot(x-run.x,z-run.z)>5){
  endCircuit();workNotice(bi('Круг прерван · Вернитесь на старт','Lap cancelled · Return to the start'));return;
 }
 run.x=x;run.z=z;
 if(navigation.arrows)navigation.arrows.visible=false;
 if(Math.hypot(x-run.lastX,z-run.lastZ)>5){
  run.lastX=x;run.lastZ=z;
  const gate=course.gates[run.n],i=gate.i;
  lapRoad.path=[{x:gate.dx?x:gate.x,z:gate.dz?z:gate.z},...course.path.slice(i),course.path[1]];
  drawRoadArrows(lapRoad,x,z);
 }
 lapMessage=!run.n?bi('Старт →','Go →'):run.t<run.showUntil?'':lapTime(run.t)+'   /   '+bi('Круг','Lap');
}
