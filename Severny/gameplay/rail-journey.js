// A ten-minute service in active play time. Phase zero is arrival.
// Waiting advances only the train, never a mission, clock or save.
function prepareRailway(){
 const r=railStop;
 r.train=new T.Group();scene.add(r.train);
 r.stock=passengerTrain(r.train,true);
 for(const car of r.stock){
  car.bounds={l:0,r:0,b:0,f:0,y:0,top:4.6};
  town.boxes.push(car.bounds);
 }
 r.pass=buildMountainPass();
 updateRailway(0);
}
function railWhistle(volume){
 for(const f of [172,214,258])pulse('sine',f,f*.974,620,volume,2.4);
}
function updateRailway(dt){
 const r=railStop;
 const old=r.clock;
 r.clock=(r.clock+dt)%r.period;
 const t=r.clock>r.period/2?r.clock-r.period:Math.max(0,r.clock-r.dwell);
 const v=Math.min(24,.92*Math.abs(t));
 const x=r.x+31+Math.sign(t)*v*(Math.abs(t)-v/1.84);
 r.speed=v;r.train.visible=x>-890&&x<960;
 if(!r.train.visible&&r.visible===false)return;
 r.visible=r.train.visible;
 positionTrain(r.stock,x,trackZ);
 const open=smooth(0,.8,r.clock)*(1-smooth(r.dwell-.8,r.dwell,r.clock));
 for(const car of r.stock)for(const {leaf,s} of car.doors)leaf.position.x=-s*open;
 // A moving collider can reach a stationary walker between movement ticks.
 if(!inside&&!riding&&!driving&&!intro&&player.x>x-72&&player.x<x+10){
  const z=trackZ(player.x);
  if(Math.abs(player.z-z)<1.94)player.z=z+(player.z<z?-1.94:1.94);
 }
 if(!inside&&Math.hypot(player.x-r.x,player.z-r.z)<280){
  if(old<r.period-14&&r.clock>=r.period-14||old<r.dwell-3&&r.clock>=r.dwell-3)railWhistle(.029);
  if(old>r.clock)pulse('noise',0,0,1800,.13,2.2);
 }
}
function platformAccess(){
 return !inside&&!driving&&!riding&&!intro&&!blow&&!fading&&!windowFall&&!playerFall&&!shiftTalking&&
  Math.abs(player.x-railStop.x)<40&&player.z>railStop.z+1.6&&player.z<railStop.z+11;
}
function railwayPrompt(){
 if(!platformAccess())return false;
 const r=railStop,boarding=r.clock<r.dwell,sec=Math.ceil(boarding?r.dwell-r.clock:r.period-r.clock);
 const wait=!boarding&&sec>18&&r.clock>r.dwell+18;
 const clock=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 const key=controlKey('E','A','×')+'  ';
 target={type:'rail',boarding,wait};
 $('hint').textContent=(boarding?key+bi('Сесть на поезд в горы','Board mountain train'):
  wait?key+bi('Дождаться поезда','Wait for train'):bi('Прибытие поезда','Train arrives in'))+'  ·  '+clock;
 return true;
}
function useRailway(){
 const r=railStop;
 if(!platformAccess())return;
 if(target.wait&&r.clock>r.dwell+18&&r.clock<r.period-18){r.clock=r.period-18;updateRailway(0);railwayPrompt();return}
 if(!target.boarding||r.clock>=r.dwell)return;
 r.ride={elapsed:0,nextSound:0,skip:false};
 resetKeys();target=null;$('hint').textContent='';
 document.body.classList.add('railRide');
 $('railFilm').textContent=controlKey('E','A','×')+'  '+bi('Пропустить','Skip');
 if(ac){retireFxLoops(true);railWhistle(.038)}
}
function leaveRailway(){
 const r=railStop;
 r.clock+=r.ride.elapsed;
 r.ride=null;document.body.classList.remove('railRide');
 // The return is an edit to the empty platform, after departure.
 r.clock=Math.max(r.clock,r.dwell+15);updateRailway(0);
 resetKeys();target=null;last=filmLast=performance.now();
 if(ac){retireFxLoops(true);audio()}
}
function railSound(level,speed,interior){
 if(!ac)return;
 const v=speed/24;
 fxLoop('diesel','triangle',48+v*25,155,.085*level);
 fxLoop('axles','noise',0,interior?450:950,(.014+.143*v)*level);
 fxLoop('rails','sine',164+v*41,390,.021*v*level);
}
function linesideSound(){
 const r=railStop;
 if(!r.train?.visible)return;
 const p=r.stock[0].car.position;
 const distance=Math.hypot(Math.max(0,Math.abs(player.x-p.x+31)-39),player.z-p.z);
 railSound(sat(1-distance/106),r.speed,false);
}

// All shots share the same train and timeline, including the view from seat 12.
const journeySeconds=60;
function mountainShot(t){
 const {scene,cam,stock,sky,cabin,sun}=railStop.pass,x=22*t;
 sun.target.position.set(x-20,0,passTrack(x));
 sun.position.set(207,100,74).add(sun.target.position);
 positionTrain(stock,x,passTrack);
 const coach=stock[1].car;
 const seat=t>=8&&t<16||t>=29&&t<37||t>=43&&t<49;
 cabin.visible=seat;coach.visible=!seat;
 let fov=48;
 if(seat){
  cabin.position.copy(coach.position);cabin.rotation.copy(coach.rotation);
  const u=t<16?(t-8)/8:t<37?(t-29)/8:(t-43)/6;
  const pan=(t<16?1:t<37?-1:.65)*Math.cos(PI*u);
  cam.position.set(-pan*.22,2.72+.012*Math.sin(7*t),t>29&&t<37?-.27:.43+.13*Math.cos(PI*u)).applyQuaternion(coach.quaternion).add(coach.position);
  cam.rotation.set((t>29&&t<37?-.22:.072)+.046*Math.sin(PI*u),coach.rotation.y-pan*.26,.006*Math.sin(3*t),'YXZ');
  fov=63;
 }else{
  let eye,aim;
  if(t<8){
   // Descend ahead of the cab into the first curve.
   eye=[x+32-t*1.25,10-.86*t,20-.97*t];aim=[x-1,2.56,0];fov=43;
  }else if(t<23){
   const u=(t-16)/7;
   eye=[x-40+u*53,14+u*12,-46-u*20];aim=[x-16,3,0];fov=48;
  }else if(t<29){
   // Fixed vantage on the opposite bank: pan with the train.
   eye=[581,1.4,87];aim=[x-24,-1.7,0];fov=44;
  }else if(t<43){
   const u=(t-37)/6;
   eye=[x+22,4.3+u*4,7+u*12];aim=[x-3,2.23,0];fov=49;
  }else{
   const u=(t-49)/11;
   eye=[x-92-78*u,19+72*u,18+80*u];aim=[x+14,11+20*u,0];fov=48-9*u;
  }
  cam.position.set(eye[0],eye[1],passTrack(eye[0])+eye[2]);
  cam.up.set(0,1,0);cam.lookAt(aim[0],aim[1],passTrack(aim[0])+aim[2]);
 }
 sky.position.copy(cam.position);
 cam.fov=fov;cam.aspect=camera.aspect;cam.updateProjectionMatrix();
 renderer.render(scene,cam);
 return seat;
}
function journeyFrame(dt){
 const r=railStop,j=r.ride;
 if(active&&!document.hidden)j.elapsed+=Math.min(.1,dt);
 if(j.skip||j.elapsed>=journeySeconds){leaveRailway();return}
 const t=j.elapsed;
 renderer.setRenderTarget(null);
 const seat=mountainShot(t);
 const el=$('railFilm');
 el.style.color=t<4?'#eee':'transparent';
 el.style.backgroundColor='rgba(4,8,14,'+Math.max(1-smooth(0,1.3,t),smooth(journeySeconds-1.6,journeySeconds,t))+')';
 if(active&&ac&&t>=j.nextSound){
  j.nextSound=t+.56;
  railSound(seat?.49:.83,22,seat);
  for(const beat of [0,.122]){
   pulse('noise',0,0,seat?490:1020,seat?.044:.077,.19,beat);
   pulse('sine',106,51,200,seat?.026:.038,.17,beat);
  }
  if(t>=21&&t<21.56)railWhistle(.026);
 }
}
