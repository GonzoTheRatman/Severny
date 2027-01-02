// The camera selection lasts for the session. Orbit angles are separate from
// the cockpit pitch and the car's steering, including when driving in reverse.
const chase={enabled:false,orbit:0,tilt:0,heading:0,wait:0,distance:Infinity,travel:0};
function drivingCamera(external){
 chase.enabled=external;
 chase.orbit=chase.tilt=chase.wait=glance=0;
 chase.heading=yaw;chase.distance=Infinity;
}
function driverLook(dx,dy){
 if(chase.enabled){
  if(!dx&&!dy)return;
  chase.orbit=Math.atan2(Math.sin(chase.orbit-dx),Math.cos(chase.orbit-dx));
  chase.tilt=Math.max(-.15,Math.min(.64,chase.tilt+dy));
  chase.wait=1.1;
 }else{
  glance=Math.min(1.51,Math.max(-1.51,glance-dx));
  pitch=Math.max(-1.51,Math.min(.38,pitch-dy));
 }
}
// Clip a padded camera boom against nearby walls. Pull in immediately and
// ease back out. Low kerbs and the hidden parked copy of our own car don't count.
function cameraClearance(dx,dz,reach,y,rise){
 const {x,z}=player,margin=.31;
 let limit=reach;
 const ix=1/(dx||1e-8),iz=1/(dz||1e-8);
 for(const o of town.boxes){
  if(o===driving.bounds||o.top<y-margin||o.y>y+rise+margin||
   o.l>x+reach+margin||o.r<x-reach-margin||o.b>z+reach+margin||o.f<z-reach-margin)continue;
  const a=(o.l-margin-x)*ix,b=(o.r+margin-x)*ix,c=(o.b-margin-z)*iz,d=(o.f+margin-z)*iz;
  const start=Math.max(0,Math.min(a,b),Math.min(c,d),(o.y-margin-y)*reach/rise);
  if(start<Math.min(limit,Math.max(a,b),Math.max(c,d),(o.top+margin-y)*reach/rise))limit=start;
 }
 return limit;
}
function chasePose(){
 const dt=active?frameDelta:0,truck=driving===army;
 cockpit.root.visible=false;
 if(truck){
  army.mesh.visible=true;
  army.mesh.position.copy(player);army.mesh.rotation.y=yaw;
 }
 // Hold a parked inspection angle. On the move, return behind the car.
 chase.wait=Math.max(0,chase.wait-dt);
 if(!chase.wait&&!keys.KeyR&&Math.abs(speed)>1){
  const k=Math.exp(-dt*3.35);
  chase.orbit*=k;chase.tilt*=k;
 }
 const turn=yaw-chase.heading;
 chase.heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*10));
 const angle=chase.heading+chase.orbit+(keys.KeyR?PI:0);
 const dx=Math.sin(angle),dz=Math.cos(angle);
 const radius=(truck?10.3:5.7)+Math.min(.85,Math.abs(speed)*.035);
 const height=truck?3.5:1.75,tilt=.222+chase.tilt;
 const reach=radius*Math.cos(tilt),targetY=player.y+height;
 let rise=radius*Math.sin(tilt);
 // Keep the eye under the garage lintel, even when orbiting.
 if(selectedMode==='free'&&garageShell&&Math.abs(player.x-garageShell.r-bayHalf)<bayHalf+reach&&
  player.z>garageShell.b-reach&&player.z<garageShell.f+reach)rise=Math.min(rise,.96);
 const clear=cameraClearance(dx,dz,reach,targetY,rise);
 chase.distance=Math.min(clear,reach,mix(Number.isFinite(chase.distance)?chase.distance:clear,clear,1-Math.exp(-dt*6)));
 const d=chase.distance,close=1-smooth(0,reach,d);
 camera.position.set(player.x+dx*d,targetY+rise,player.z+dz*d);
 const kick=crashJolt*Math.sin((time-bumper.at)*26);
 camera.rotation.set(-Math.atan2(rise+close*height*.65,Math.max(.001,d))-kick*.29,angle,kick*bumper.roll*.36,'YXZ');
 camera.updateMatrixWorld();
}
