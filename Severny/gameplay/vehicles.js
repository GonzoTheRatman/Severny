// Cars share the town batches when parked. Each car owns one spatial group
// so it can move without rebuilding the other parked vehicles.
const cars=[],passingCars=[];
let ownCar=null; // the player's own parked car, set by parkCars()
let driving=null,speed=0,steer=0,glance=0,engine=null,tireNoise=null,drivingTip=0;
function parkCars(){
 function park(s,side,t,model){
  if(t<s.start+7||t>s.end-7)return false;
  const axis=s.axis+side*(s.width*.5-1.22),x=s.horizontal?t:axis,z=s.horizontal?axis:t;
  if(!freeSpace(x,z,1.3)||streets.some(a=>a!==s&&contains(a,x,z,5)))return false;
  if(cars.some(c=>Math.hypot(c.x-x,c.z-z)<7.4)||zebras.some(p=>Math.hypot(x-p.x,z-p.z)<6))return false;
  const heading=s.horizontal?(side===1?-Q:Q):(side===1?0:PI);
  return placeCar(x,z,heading,model);
 }
 function placeCar(x,z,heading,model){
  // Every parked car uses the player's car model (model 1). Only the paint varies.
  model=1;
  const id=cars.length;
  zone(x,z,5,1);origin();
  const r=rng('parking',x,z),index=town.boxes.length;
  const col=car(r,x,z,heading+PI,model);
  const v={id,x,z,a:heading,col,w:model===2?1.93:1.73,l:model===2?4.6:model?3.9:4.32,model,
   bounds:town.boxes[index],group,moved:false,door:{type:'car',id,x,z,y:0}};
  group.vehicle=v;town.doors.push(v.door);cars.push(v);return true;
 }
 // Roadside parking is thinned: about 45% of the kerb spaces are kept.
 const thin=rng('parking thinned');
 const arrival=streets.find(a=>!a.horizontal&&a.axis===-104);
 for(const [side,t,model] of [[-1,-37,0],[1,-48,1],[-1,-64,2],[1,-86,0],[-1,-114,1],[1,-133,2],[-1,-155,0],[1,-180,0]])if(thin()<.45)park(arrival,side,t,model);
 for(const s of streets){
  if(s===arrival||s.width>=12)continue;
  const r=rng('parking bays',s.axis,s.start,s.end);
  for(let t=s.start+14+r()*18;t<s.end-8;t+=63+r()*36){
   if(thin()>=.45)continue;
   const side=r()>.5?1:-1,model=Math.floor(r()*3);
   for(const shift of [0,8,-8,14])if(park(s,side,t+shift,model))break;
  }
 }
 // Append new bays so saved street vehicles keep their indices.
 for(const [x,z,model] of [[-130.5,-240.7,0],[-124.5,-240.7,2],[-100.5,-240.7,1],[-88.5,-240.7,0],[-118.5,-225.3,1],[-94.5,-225.3,0]])
  placeCar(x,z,z< -233?0:PI,model);
 // The player's own car: the nearest free kerb on a narrow street to their building.
 // Appended last, so every other car keeps its saved index.
 const home=town.doors.find(d=>d.id===OWN_DOOR);
 if(home){
  const reach=s=>{
   const u=Math.min(s.end,Math.max(s.start,s.horizontal?home.x:home.z));
   return s.horizontal?Math.hypot(home.x-u,home.z-s.axis):Math.hypot(home.x-s.axis,home.z-u);
  };
  let placed=false;
  for(const s of streets.filter(a=>a.width<12).sort((a,b)=>reach(a)-reach(b))){
   const along=s.horizontal?home.x:home.z;
   for(let k=0;k<60&&!placed;k++)
    for(const t of k?[along+k*1.5,along-k*1.5]:[along])
     for(const side of [1,-1])if(!placed)placed=park(s,side,t,1);
   if(placed)break;
  }
  if(placed)ownCar=cars.at(-1);
 }
}
const carMatrix=new T.Matrix4(),oldInverse=new T.Matrix4(),piecePose=new T.Matrix4();
function relocate(v,x,z,a){
 if(v===army)return positionTruck(x,z,a);
 v.revision=(v.revision||0)+1;
 const h=groundLevel(x,z);
 carMatrix.makeRotationY(a-v.a);carMatrix.setPosition(x,h-.023,z);
 oldInverse.makeTranslation(-v.x,-((v.y??.023)-.023),-v.z);carMatrix.multiply(oldInverse);
 for(const p of v.group.parts.values()){
  for(let i=0;i<p.matrices.length;i+=16){
   piecePose.fromArray(p.matrices,i).premultiply(carMatrix).toArray(p.matrices,i);
  }
  p.batch.dirty=true;
  if(p.reflection)p.reflection.dirty=true;
 }
 v.x=x;v.y=h;v.z=z;v.a=a;v.moved=true;
 v.group.sphere.center.set(x,h+1,z);v.door.x=x;v.door.z=z;v.door.y=h;
 const w=(Math.abs(Math.cos(a))*v.w+Math.abs(Math.sin(a))*v.l)*.5;
 const d=(Math.abs(Math.cos(a))*v.l+Math.abs(Math.sin(a))*v.w)*.5;
 Object.assign(v.bounds,{l:x-w,r:x+w,b:z-d,f:z+d,y:h-.02,top:h+1.91});
}
// Separating axes for the oriented body and any nearby world-space collision box.
function carFits(v,x,z,a){
 const c=Math.cos(a),s=Math.sin(a),C=Math.abs(c),S=Math.abs(s);
 const w=v.w*.5+.047,d=v.l*.5+.083,W=w*C+d*S,D=w*S+d*C;
 for(const o of passingCars){
  const u=x-o.x,t=z-o.z;
  const hw=o.halfWidth||.857,hl=o.halfLength||2.14;
  if(Math.abs(u)>9||Math.abs(t)>9)continue;
  const ca=Math.abs(c*o.c+s*o.s),sa=Math.abs(s*o.c-c*o.s);
  if(Math.abs(u*c-t*s)<w+hw*ca+hl*sa&&Math.abs(u*s+t*c)<d+hl*ca+hw*sa&&
     Math.abs(u*o.c-t*o.s)<hw+w*ca+d*sa&&Math.abs(u*o.s+t*o.c)<hl+d*ca+w*sa)return false;
 }
 if((x>12-W&&x<59+W&&z>285-D&&z<303+D)||(x>12-W&&x<48+W&&z>258-D&&z<285+D)||(Math.abs(x+213)<12+W&&Math.abs(z+250)<8+D)||(Math.abs(x+73)<60+W&&Math.abs(z+266)<16+D)||(Math.abs(x-121)<22.5+W&&Math.abs(z+263)<8.5+D)||(Math.abs(x-35)<11.5+W&&Math.abs(z+91)<5.5+D)||(Math.abs(x-35)<15+W&&Math.abs(z-119)<17+D)||(Math.abs(x+29)<7+W&&Math.abs(z-75)<10.5+D)||(Math.abs(x+38)<19+W&&Math.abs(z-153)<7+D)||Math.abs(x)+W>=443||Math.abs(z)+D>=342)return false;
 for(let j=0;j<town.boxes.length;j++){
  const o=town.boxes[j];
  if(o===v.bounds||x+W<=o.l||x-W>=o.r||z+D<=o.b||z-D>=o.f)continue;
  const dx=x-(o.l+o.r)/2,dz=z-(o.f+o.b)/2,hx=(o.r-o.l)/2,hz=(o.f-o.b)/2;
  if(Math.abs(c*dx-s*dz)<w+C*hx+S*hz&&Math.abs(s*dx+c*dz)<d+S*hx+C*hz)return false;
 }
 return true;
}
function startCar(v,resume=false){
 driving=v;speed=steer=glance=0;drivingTip=6;target=null;resetKeys();
 $('hint').textContent='';$('hint').className='motor';
 if(!resume){spawn(v.x,groundLevel(v.x,v.z),v.z,v.a);pitch=-.081}
 if(!resume){pulse('noise',0,0,320,.31,.29);pulse('triangle',47,118,270,.14,.53)}
 if(!cockpit)makeCockpit();
 cockpit.paint.color.setHex(v.col);
 if(!resume&&selectedMode==='story')storyDrive(v);
 saveWalk();
}
function exitCar(){
 if(Math.abs(speed)>.48){$('hint').textContent=tr('Остановитесь, чтобы выйти');drivingTip=1.6;return}
 const v=driving,a=yaw,X=player.x,Z=player.z,c=Math.cos(a),s=Math.sin(a);
 let clear=false,x,z;
 // Allow room for the conservative walking AABB even when parked diagonally.
 for(let radius=1.55;radius<5.6&&!clear;radius+=.35){
  for(const angle of [PI,0,PI-.51,.51,PI+.51,-.51,Q,-Q]){
   const u=radius*Math.cos(angle),t=radius*Math.sin(angle);
   x=X+u*c+t*s;z=Z-u*s+t*c;
   if(Math.abs(x-X)<(Math.abs(c)*v.w+Math.abs(s)*v.l)/2+.34&&
      Math.abs(z-Z)<(Math.abs(s)*v.w+Math.abs(c)*v.l)/2+.34)continue;
   if(Math.abs(x)>443||Math.abs(z)>342||town.boxes.some(o=>o!==v.bounds&&contains(o,x,z,.365)))continue;
   clear=true;break;
  }
 }
 if(!clear){$('hint').textContent=tr('Переставьте машину на свободное место');drivingTip=2;return}
 relocate(v,X,Z,a);driving=null;speed=0;resetKeys();target=null;cockpit.root.visible=false;$('hint').className='';
 if(v===ownCar&&garageParked())workNotice(bi('Машина в боксе · Поговорите с Иваном у стойки','Car parked · Talk to Ivan at the counter'));
 spawn(x,0,z,Math.atan2(x-X,z-Z));pitch=-.111;$('hint').textContent='';
 pulse('noise',0,0,310,.27,.15);pulse('sine',91,48,140,.19,.19);
 saveWalk();
}
function drive(dt){
 const v=driving,asphalt=onLot(player.x,player.z)||roadAt(player.x,player.z),brake=keys.Space;
 const targetSteer=Math.max(-1,Math.min(1,(keys.KeyA?1:0)-(keys.KeyD?1:0)-padIn.lx));
 const throttle=(keys.KeyW?1:0)-(keys.KeyS?1:0);
 const tune=tuning(),power=tune?updateMotor(dt,throttle,brake,tune):1;
 const boost=tune&&workshop.boost,braking=tune?1+.18*tune.brakes:1;
 const grip=tune?tune.handling+(asphalt?0:.5*tune.terrain):0;
 steer=mix(steer,targetSteer,1-Math.exp(-dt*(6.2+grip*.61)));
 let maxSpeed=v===army?(asphalt?16:7):asphalt?19:5.2;
 if(tune)maxSpeed=(maxSpeed+(asphalt?2.4*tune.speed:1.5*tune.terrain)+(boost?7+tune.nitro:0))*power;
 if(brake||!throttle){
  const decel=brake?11.2*braking:asphalt?1.76:4.4;
  speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-decel*dt);
 }else{
  const changing=throttle*speed<0;
  const torque=tune?(4.65*(1+.13*tune.engine)+(boost?6:0))*power:4.65;
  speed+=dt*throttle*(changing?8.6*braking:throttle>0?torque:3.26);
  if(changing&&throttle*speed>0)speed=0;
 }
 if(speed>maxSpeed)speed=Math.max(maxSpeed,speed-dt*(tune?21:10));
 speed=Math.max(-6.3,speed);
 const distance=speed*dt,n=Math.max(1,Math.ceil(Math.abs(distance)/.18)),step=distance/n;
 const curvature=Math.tan(steer*.555/(1+.0073*speed*speed/(1+.18*grip)))/(v.l*(v===army?.43:.579));
 for(let i=0;i<n;i++){
  const next=yaw+curvature*step;
  const x=player.x-Math.sin(next)*step,z=player.z-Math.cos(next)*step;
  if(!carFits(v,x,z,next)){
   if(tune&&Math.abs(speed)>3)workshop.condition=Math.max(0,workshop.condition-(Math.abs(speed)-3)*1.3*(1-.15*tune.armor));
   if(Math.abs(speed)>2)pulse('noise',0,0,216,.34,.23);
   speed=0;break;
  }
  player.x=x;player.z=z;yaw=next;
 }
 player.y=mix(player.y,groundLevel(player.x,player.z),1-Math.exp(-dt*11));
 if(!keys.KeyR)glance*=Math.exp(-dt*1.17);
 if(drivingTip>0&&(drivingTip-=dt)<=0)$('hint').textContent='';
}
function motorAudio(){
 if(!ac)return;
 if(driving&&!engine){
  engine=continuous(52,'sawtooth',175);
  tireNoise=continuous(0,'noise',950);
 }
 if(!engine)return;
 const t=ac.currentTime,rate=Math.abs(speed);
 const load=driving&&!!(keys.KeyW||keys.KeyS)&&!keys.Space;
 const rev=(army&&driving===army?32:46)+Math.min(rate,18)*(army&&driving===army?2.65:4.1)+(load?13:0)+Math.sin(time*21)*.71;
 engine.n.frequency.setTargetAtTime(rev,t,.13);
 engine.filter.setTargetAtTime(rev*2.7,t,.15);
 engine.gain.setTargetAtTime(driving?.096+(load?.051:0):0,t,.09);
 tireNoise.gain.setTargetAtTime(driving?Math.min(rate*.009,.149):0,t,.14);
}
// The instrument panel is modelled in metres relative to the driver's eye.
// The speedometer needle, steering wheel and wiper linkage are live meshes.
let cockpit=null;
function makeCockpit(){
 const root=new T.Group();scene.add(root);
 const dark=new T.MeshStandardMaterial({color:0x282929,roughness:.72});
 const trim=new T.MeshStandardMaterial({color:0x777874,metalness:.45,roughness:.47});
 const vinyl=new T.MeshStandardMaterial({color:0x574b3f,roughness:.73,map:textile.uniforms.tex.value});
 const paintwork=new T.MeshStandardMaterial({color:0x842f2a,metalness:.35,roughness:.41});
 const needleMat=new T.MeshBasicMaterial({color:0xff9f41});
 function part(parent,geo,mat,x,y,z,w,h,d){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 const piece=(mat,x,y,z,w,h,d,shape=bevel)=>part(root,shape,mat,x,y,z,w,h,d);
 // A closed cabin shell, carpet, stitched cloth inserts and moulded rubber.
 const fabric=paint(512,512,(g,w,h)=>{
  rect(g,'#857a69',0,0,w,h);
  for(let i=0;i<w;i+=4){
   rect(g,'#33292244',i,0,1,h);rect(g,'#fff5ce37',0,i,w,1);
   if(i%64===0){
    rect(g,'#2c221f77',i,0,5,h);rect(g,'#d1ba98',i+6,0,2,h);
    for(let j=0;j<h;j+=11)rect(g,'#ddcbb1',i+10,j,1.8,6);
   }
  }
  grain(g,rng('car upholstery'),27);
 },false);
 const rubber=paint(512,512,(g,w,h)=>{
  rect(g,'#282829',0,0,w,h);
  for(let i=14;i<500;i+=22){
   rect(g,'#141517',i,8,11,h-16);rect(g,'#575451',i+10,8,4,h-16);
  }
  for(const x of [6,503])rect(g,'#676059',x,3,3,h-6);
  grain(g,rng('ribbed rubber'),27);
 },false);
 fabric.colorSpace=rubber.colorSpace=T.SRGBColorSpace;
 const cloth=new T.MeshStandardMaterial({map:fabric,roughness:.94});
 const mat=new T.MeshStandardMaterial({map:rubber,bumpMap:rubber,bumpScale:.0018,roughness:.88});
 const carpet=new T.MeshStandardMaterial({color:0x413d39,map:vinyl.map,roughness:.97});
 const latch=new T.MeshStandardMaterial({color:0xbc3826});
 piece(carpet,0,-.974,.24,1.87,.128,2.77,cube);
 piece(carpet,0,-.699,-.918,1.84,.6,.167,cube);
 piece(carpet,0,-.589,1.505,1.84,.8,.168,cube);
 piece(dark,0,-.211,1.48,1.84,.086,.37);
 piece(carpet,.049,-.838,.181,.268,.258,2.14);
 for(const side of [-1,1]){
  const X=side<0?-.34:.435;
  piece(carpet,side*.877,-.798,.235,.109,.44,2.69,cube);
  piece(dark,side*.795,-.416,.079,.114,.065,.431);
  piece(trim,side*.763,-.363,.171,.035,.092,.032);
  piece(trim,side*.763,-.363,-.033,.035,.092,.032);
  piece(vinyl,side*.763,-.321,.069,.047,.034,.237);
  piece(mat,X,-.897,-.391,.602,.026,.813,cube);
  piece(dark,X,-.764,.291,.536,.296,.47);
  piece(vinyl,X,-.607,.275,.648,.183,.613,seat);
  piece(cloth,X,-.535,.252,.459,.098,.563,seat);
  piece(vinyl,X,-.269,.614,.641,.687,.174,seat).rotation.x=.142;
  piece(cloth,X,-.272,.54,.457,.586,.098,seat).rotation.x=.142;
  for(const sign of [-1,1]){
   piece(vinyl,X+sign*.262,-.536,.255,.124,.152,.576,seat);
   piece(vinyl,X+sign*.263,-.29,.544,.122,.631,.179,seat).rotation.x=.142;
   piece(trim,X+sign*.091,.104,.675,.014,.159,.014,pole);
  }
  piece(vinyl,X,.156,.674,.357,.203,.158,seat);
  piece(dark,X-side*.344,-.571,.336,.058,.164,.087);
  piece(latch,X-side*.344,-.484,.336,.042,.019,.062);
 }
 piece(vinyl,0,-.573,1.134,1.693,.277,.553,seat);
 piece(dark,.041,-.689,-.015,.207,.158,.878);
 piece(trim,.042,-.605,-.168,.155,.018,.193);
 for(let i=0;i<4;i++)piece(dark,.042,-.589+i*.021,-.168,.144-.025*i,.033,.171-.031*i);
 piece(trim,.042,-.477,-.151,.022,.163,.022,pole).rotation.x=.22;
 piece(vinyl,.042,-.394,-.131,.084,.093,.083,round);
 piece(trim,.042,-.353,-.131,.046,.006,.046,pole);
 piece(dark,.039,-.557,.161,.043,.049,.309).rotation.x=-.31;
 piece(trim,.039,-.51,.012,.024,.021,.029);
 piece(dark,-.34,-.404,-.404,.086,.275,.086,pole).rotation.x=1.28;
 // Pedals pivot under the dashboard. The left footrest stays fixed.
 const pedals=[];
 for(const [x,w,h] of [[-.556,.115,.091],[-.356,.126,.094],[-.178,.076,.152]]){
  const hinge=new T.Group();root.add(hinge);pedals.push(hinge);
  hinge.position.set(x,-.495,-.545);
  part(hinge,cube,trim,0,-.127,.043,.024,.282,.024).rotation.x=-.32;
  part(hinge,bevel,trim,0,-.261,.09,w+.009,h+.009,.024).rotation.x=-.49;
  part(hinge,cube,mat,0,-.253,.104,w,h,.014).rotation.x=-.49;
 }
 const footLight=new T.PointLight(0xffe6c6,.31,1.24,2);
 footLight.position.set(-.315,-.608,-.074);root.add(footLight);
 const drawGauges=(g,w,h)=>{
  rect(g,'#101415',0,0,w,h);
  for(let i=0;i<3;i++){
   const X=143+241*i,Y=136,R=i===1?125:98;
   dot(g,'#a4a8a0',X,Y,R);dot(g,'#111313',X,Y,R-5);
   g.textAlign='center';g.textBaseline='middle';
   for(let j=0;j<=40;j++){
    const a=PI*(.8+1.4*j/40),c=Math.cos(a),s=Math.sin(a);
    line(g,j>34?'#e26f32':'#f1deb3',j%5?2:4,X+c*(R-12),Y+s*(R-12),X+c*(R-(j%5?19:29)),Y+s*(R-(j%5?19:29)));
    if(j%5===0){
     g.font='bold '+(i===1?21:17)+'px Arial';
     g.fillStyle='#ffdb94';g.fillText(i===1?j*2:i===0?j/5:j*3,X+c*(R-46),Y+s*(R-46));
    }
   }
   if(i!==1){
    const a=i?.21:2.81;
    line(g,'#f77f42',5,X,Y,X+R*.71*Math.cos(a),Y-R*.71*Math.sin(a));
   }
   dot(g,'#86857a',X,Y,10);
   g.font='bold 17px Arial';g.fillStyle='#f9c77f';g.fillText(['×1000',tr('км/ч'),'°C'][i],X,Y+36);
  }
  g.font='17px monospace';g.fillText('1 7 3 8 4 2',384,216);
 };
 const gauges=paint(768,270,drawGauges,false);
 redrawGauges=()=>{drawGauges(gauges.image.getContext('2d'),768,270);gauges.needsUpdate=true};
 gauges.colorSpace=T.SRGBColorSpace;
 const face=new T.MeshBasicMaterial({map:gauges});
 const dialX=-.34;
 piece(dark,0,-.377,-.714,1.835,.328,.553);
 piece(vinyl,0,-.377,-.447,1.814,.169,.069);
 piece(dark,dialX,-.201,-.638,.535,.237,.153);
 piece(face,dialX,-.198,-.559,.492,.168,1,quad);
 const pointer=new T.Group();root.add(pointer);pointer.position.set(dialX,-.198,-.556);
 part(pointer,cube,needleMat,.029,0,0,.065,.003,.003);
 piece(dark,dialX,-.198,-.551,.019,.019,.011,round);
 for(const x of [.018,.207]){
  piece(trim,x,-.276,-.423,.164,.099,.037);
  piece(dark,x,-.276,-.401,.154,.087,.013);
  for(let j=0;j<5;j++)piece(trim,x,-.31+.016*j,-.39,.141,.003,.009,cube);
 }
 piece(dark,.117,-.407,-.383,.362,.107,.081);
 piece(needleMat,.119,-.386,-.341,.143,.011,.003,cube);
 for(let i=0;i<6;i++)piece(trim,.014+i*.038,-.419,-.34,.031,.017,.019,cube);
 const steering=new T.Group();root.add(steering);steering.position.set(dialX,-.369,-.286);
 const wheel=new T.Group();steering.add(wheel);steering.rotation.x=-.28;
 part(wheel,new T.TorusGeometry(.193,.016,9,64),dark,0,0,0,1,1,1);
 for(let i=0;i<3;i++){
  const a=i===2?-Q:i?PI:0;
  part(wheel,bevel,dark,.104*Math.cos(a),.104*Math.sin(a),0,.172,.037,.021).rotation.z=a;
 }
 part(wheel,bevel,dark,0,0,.011,.164,.092,.057);
 part(wheel,bevel,trim,0,0,.043,.039,.025,.004);
 piece(vinyl,0,.365,.458,1.886,.112,2.15);
 piece(dark,0,.301,-.528,1.81,.069,.156);
 piece(dark,0,-.226,-.989,1.77,.046,.09);
 piece(paintwork,0,-.318,-1.521,1.727,.102,1.016).rotation.x=-.045;
 for(const s of [-1,1]){
  const X=s*.876;
  piece(dark,X,.034,-.731,.093,.751,.106).rotation.x=.668;
  piece(vinyl,X,-.443,0,.084,.5,2.973);
  piece(dark,X,-.195,0,.11,.064,2.842);
  piece(dark,X,.027,.529,.099,.622,.152);
  piece(dark,X,.019,1.244,.166,.621,.177);
  piece(paintwork,X*1.092,-.069,-.686,.221,.144,.082);
  piece(trim,X*1.092,-.069,-.64,.197,.119,.021);
  piece(dark,s*.444,-.161,1.362,.416,.192,.141,seat);
  piece(dark,s*.444,-.351,1.391,.823,.351,.231,seat);
 }
 piece(dark,0,.237,-.623,.038,.171,.035);
 piece(dark,0,.193,-.575,.334,.114,.046);
 // One horizontally reversed rear camera feeds the centre and side mirrors.
 // The sky dome is 480 m away. Mirrors need depth testing just like the main view.
 const rearCam=new T.PerspectiveCamera(29,3.8,.18,camera.far);
 const rearTarget=buffer(380,100);rearTarget.depthBuffer=true;
 const mirrorMat=new T.MeshBasicMaterial({map:rearTarget.texture,toneMapped:false});
 function mirror(x,y,z,w,h,from,to,tilt){
  const g=quad.clone(),uv=g.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,mix(from,to,uv.getX(i)));
  piece(mirrorMat,x,y,z,w,h,1,g).rotation.y=tilt;
 }
 mirror(0,.193,-.544,.306,.088,.883,.117,0);
 for(const s of [-1,1])mirror(s*.944,-.069,-.621,.177,.106,s<0?1:.375,s<0?.625:0,-s*.038);
 const blades=[];
 for(const x of [-.25,.515]){
  const pivot=new T.Group();root.add(pivot);blades.push(pivot);
  pivot.position.set(x,-.216,-.986);pivot.rotation.x=.675;
  part(pivot,cube,dark,-.156,0,0,.324,.012,.013);
  part(pivot,bevel,dark,-.363,.017,0,.357,.015,.022);
 }
 const light=new T.HemisphereLight(0xffeddb,0x939ab4,1.51);
 root.add(light);
 cockpit={root,wheel,pointer,blades,light,pedals,paint:paintwork,rearCam,rearTarget,rearScene:makeRearScene()};
}
// Separate instance lists keep the main view intact while rendering the mirrors.
function makeRearScene(){
 const w=world(new T.Scene());w.rear=true;
 w.sky=new T.Mesh(sky.geometry,sky.material);w.sky.renderOrder=-5;w.scene.add(w.sky,flurry.clone());
 for(const g of town.groups){
  if(g.school||g.station||g.postHall||g.auditorium)continue;
  const copy={renewed:g.renewed,site:g.site,sphere:g.sphere,range:g.range,mode:g.mode,vehicle:g.vehicle,horizon:g.horizon,layers:[false,false],parts:new Map()};
  for(const [key,p] of g.parts){
   if(p.layer||p.batch.mat===shade)continue;
   let b=w.batches.get(key);
   if(!b){
    const src=p.batch;
    b={geo:src.geo,mat:src.mat,parts:[],size:0,dirty:false};
    w.batches.set(key,b);
   }
   const part={...p,group:copy,batch:b,slot:-1};
   if(g.vehicle)p.reflection=b;
   copy.parts.set(key,part);b.parts.push(part);b.size+=p.colors.length/3;
  }
  if(copy.parts.size)w.groups.push(copy);
 }
 w.list=Array.from(w.batches.values());
 // Reuse the same seeded branches and omit fine twigs below mirror resolution.
 w.trees=treeBatches.map((m,i)=>{
  if(i%4<1)return null;
  const tree=new T.InstancedMesh(m.geometry,bark,m.instanceMatrix.count);
  tree.instanceColor=new T.InstancedBufferAttribute(new Float32Array(m.instanceColor.array.length),3);
  tree.frustumCulled=false;tree.treeOrder=[];w.scene.add(tree);return tree;
 }).filter(Boolean);
 return w;
}
function rearView(){
 if(!driving||keys.KeyR)return;
 const {root,rearCam,rearTarget,rearScene:w}=cockpit;
 rearCam.position.set(player.x+.74*Math.sin(yaw),root.position.y+.1,player.z+.74*Math.cos(yaw));
 rearCam.rotation.set(-.087,yaw+PI,0,'YXZ');
 rearCam.updateMatrixWorld();w.sky.position.copy(rearCam.position);
 cull(w,rearCam);treesFor(rearCam,w.trees);
 renderer.setRenderTarget(rearTarget);renderer.render(w.scene,rearCam);
}
function drivingPose(){
 const tune=tuning(),damping=tune?1-.13*tune.handling:1;
 const bob=Math.sin(time*17)*.002*Math.abs(speed)/10*damping;
 const eye=driving===army?2.23:driving.model===2?1.586:driving.model?1.32:1.168;
 const c=Math.cos(yaw),s=Math.sin(yaw);
 cockpit.root.visible=true;cockpit.root.position.set(player.x,player.y+eye+bob,player.z);
 cockpit.root.rotation.y=yaw;cockpit.wheel.rotation.z=steer*1.41;
 cockpit.light.intensity=.71+U.day.value*1.11;
 const braking=keys.Space||(keys.KeyS&&speed>0)||(keys.KeyW&&speed<0);
 cockpit.pedals[1].rotation.x=braking?.19:0;
 cockpit.pedals[2].rotation.x=!braking&&(keys.KeyW||keys.KeyS)?.16:0;
 const dial=3.6*Math.abs(speed)/80;
 cockpit.pointer.rotation.z=-PI*(.8+1.4*(tune&&dial>1?1-.005*Math.abs(Math.sin(time*38)):dial));
 const t=wx.snow>.5?time*4.68:time*1.65;
 const a=.051+(wx.snow>.13?Math.max(0,Math.sin(t))*1.36:0);
 cockpit.blades[0].rotation.order=cockpit.blades[1].rotation.order='XYZ';
 cockpit.blades[0].rotation.z=cockpit.blades[1].rotation.z=-a;
 if(keys.KeyR){
  camera.position.set(player.x+.18*s,player.y+eye+.042,player.z+.18*c);
  camera.rotation.set(-.092,yaw+PI,0,'YXZ');
 }else{
  camera.position.set(player.x-.34*c+.177*s,player.y+eye+bob,player.z+.177*c+.34*s);
  camera.rotation.set(pitch,yaw+glance,-steer*speed*.001*damping,'YXZ');
 }
 camera.updateMatrixWorld();
}
