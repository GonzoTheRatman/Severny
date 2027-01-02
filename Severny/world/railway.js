// The southern platform sits flush with the town's walkable pavement.
const railStop={x:260,z:-290,period:600,dwell:45,clock:510,ride:null};
function buildRailStop(){
 const {x,z}=railStop,cream=0xe5d6af,teal=0x30605d;
 zone(x,z+11,58);origin(x,z);
 box(0,.01,6.6,84,.18,9.4,0x948f86,curbstone);
 box(0,.01,26,6,.16,30,0x948f86,curbstone);
 box(0,.11,2.52,84,.02,.17,0xecc055);
 for(let i=-41;i<42;i+=2)box(i,.11,2.05,1.95,.04,.32,cream);
 // Matching ticket pavilions frame the opening from the street.
 for(const s of [-1,1]){
  const X=s*11;
  box(X,1.98,12,15,4,6,0xc58a60,panels);solid(X,12,15,6);
  box(X,.45,12,15.2,.9,6.15,0x776b62,curbstone);
  box(X,4.07,12,15.6,.27,6.6,cream);
  box(X,4.34,12,15.9,.35,6.9,teal);
  for(const a of [0,PI])local(X,12,a,()=>{
   for(let i=-6;i<=6;i+=3){
    box(i,2,3.06,2.03,2.2,.15,cream);
    box(i,2,3.15,1.78,1.94,.04,0xc39357,bulb);
    box(i,2,3.2,.09,2,.07,teal);box(i,2.47,3.2,1.84,.085,.07,teal);
    box(i,.98,3.22,2.15,.12,.43,cream);
   }
   sign(0,3.54,3.1,3.3,.58,s>0?'КАССЫ':'БАГАЖ','#143b3c','#fbecc3');
  });
  for(const i of [3.4,18.55])box(s*i,2,12,.36,4,6.42,cream);
  for(const i of [7,15,23,31]){
   const b=i*s;
   cyl(b,2,6.9,.19,4,teal);solid(b,6.9,.25,.25);
   for(const a of [-1,1])bar(b,2.75,6.9,b+a*1.6,3.92,6.9,.11,teal);
   box(b,3.86,6.65,.24,.14,7,teal);
   box(b,3.76,5,1.6,.09,.19,0xffdf9a,bulb);light(b,3.51,5,4.8);
   for(const j of [-1,1])box(b+j*.98,.28,7,.13,.48,.64,metal);
   for(let j=0;j<4;j++)box(b,.54,6.72+j*.17,2.52,.083,.15,wood);
   box(b,.93,7.3,2.52,.36,.1,wood);solid(b,7,2.55,.8);
  }
  for(const i of [18,34]){
   cyl(s*3,2.35,i,.14,4.7,teal);solid(s*3,i,.19,.19);
   ball(s*3,4.76,i,.55,.55,.55,0xffd793,bulb);light(s*3,4.63,i,6,2.1);
  }
 }
 box(0,4.06,6.65,68,.24,7.05,teal);
 box(0,4.21,6.65,68,.08,7.05,cream);
 box(0,4.26,12,7,.42,6.58,teal);
 for(const a of [0,PI])local(0,9,a,()=>{
  box(0,4.96,6.34,10,1.43,.2,teal);
  sign(0,4.94,6.46,9.76,1.23,'СЕВЕРНЫЙ','#153638','#fff0c1');
  box(0,3.76,6.37,7,1,.25,teal);
  clockFace(0,3.76,6.52,.91);
  sign(-1.92,3.77,6.51,2.26,.56,'ВОКЗАЛ','#163739','#fff0c1');
  sign(1.92,3.77,6.51,2.26,.56,'ПУТЬ 1','#163739','#fff0c1');
 });
}

// One instanced draw per primitive and finish per vehicle. Move the entire
// vehicle in the town's existing lighting/fog shader, leaving buffers static.
const railPaint=new Map();
function railBatch(parent,inTown=false){
 const batches=new Map(),pose=new T.Object3D(),color=new T.Color();
 function part(shape,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,lit=false){
  const key=shape+(lit?'Lit':'');
  if(!batches.has(key))batches.set(key,{shape,lit,matrices:[],colors:[]});
  const b=batches.get(key);
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz,'YXZ');pose.updateMatrix();
  b.matrices.push(...pose.matrix.elements);
  if(inTown)b.colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);
  else color.setHex(c).toArray(b.colors,b.colors.length);
 }
 function finish(){
  for(const {shape,lit,matrices,colors} of batches.values()){
   const g=shape==='box'?new T.BoxGeometry():shape==='fir'?snowBoughs():new T.CylinderGeometry(.5,.5,1,16);
   const id=(inTown?'town':'pass')+lit+(shape==='fir'?'fir':'');
   if(!railPaint.has(id)){
    const base=lit?bulb:plain;
    railPaint.set(id,inTown?new T.ShaderMaterial({
     uniforms:base.uniforms,defines:base.defines,fragmentShader:base.fragmentShader,
     vertexShader:base.vertexShader.replace('world=instanceMatrix','world=modelMatrix*instanceMatrix').replace('M=mat3(instanceMatrix)','M=mat3(modelMatrix*instanceMatrix)')
    }):lit?new T.MeshBasicMaterial():new T.MeshLambertMaterial({vertexColors:shape==='fir'}));
   }
   const n=colors.length/3,m=new T.InstancedMesh(g,railPaint.get(id),n);
   m.instanceMatrix.array.set(matrices);
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3);
   if(inTown)g.setAttribute('info',new T.InstancedBufferAttribute(new Float32Array(n*4).fill(1),4));
   parent.add(m);
  }
  batches.clear();
 }
 return {part,finish,block:(x,y,z,w,h,d,c,...rot)=>part('box',c,x,y,z,w,h,d,...rot)};
}

// Twin-cab diesel, letterbox windscreens, corrugated green sleeping cars.
function passengerTrain(parent,inTown){
 const stock=[],iron=0x272d32,red=0xb52619,cream=0xffdb94,glass=0x1b3544;
 for(const offset of [0,19,40,61]){
  const car=new T.Group(),engine=!offset,L=engine?17.8:20.3,body=engine?0x167073:0x195342;
  const doors=[];
  parent.add(car);stock.push({car,offset,L,doors});
  const {block:b,part:p,finish}=railBatch(car,inTown);
  b(0,1.12,0,L,.32,2.96,iron);
  b(0,2.58,0,L,2.66,3.07,body);
  b(0,3.98,0,L,.24,3.15,engine?cream:0x778281);
  p('round',0x626e71,0,4,0,3.08,L-.1,.88,Q,0,Q);
  b(0,.7,0,6,.79,2.15,0x323839);
  for(const s of [-1,1]){
   const truck=s*(L/2-3);
   b(truck,.78,0,4,.34,2.68,iron);
   for(const i of engine?[-1.53,0,1.53]:[-1.24,1.24]){
    for(const a of [-1,1]){
     p('round',0x83827e,truck+i,.49,a*.81,.98,.18,.98,Q);
     p('round',iron,truck+i,.49,a*.96,.91,.19,.91,Q);
     p('round',0x5d6260,truck+i,.49,a*1.27,.33,.31,.33,Q);
     b(truck+i,.75,a*1.25,.25,.56,.14,0x484742);
    }
   }
   for(let i=-2;i<=2;i++)b(i,.72,s*1.09,.088,.7,.08,iron);
   const end=s*L/2;
   b(end,.95,0,.62,.34,.45,iron);
   if(!engine)b(end,2.44,0,.58,2.54,1.43,iron);
   for(const a of [-1,1]){
    b(end,1.05,a*.94,.55,.34,.34,iron);
    const doorX=end-s*(engine?2.36:1.04);
    b(doorX,2.52,a*1.55,1.03,2.46,.06,iron);
    if(inTown&&!engine&&a===1){
     // Sliding leaves uncover the warm vestibule and step lights at the stop.
     b(doorX,2.48,1.585,.86,2.24,.016,0x966541);
     b(doorX,2.89,1.6,.59,.78,.024,0xf8c37b,0,0,0,true);
     b(doorX,1.32,1.63,.83,.045,.095,0xffd692,0,0,0,true);
     const leaf=new T.Group(),trim=railBatch(leaf,true);
     car.add(leaf);doors.push({leaf,s});
     trim.block(doorX,2.51,1.68,.98,2.38,.05,body);
     trim.block(doorX,2.98,1.72,.65,.79,.05,glass);
     trim.block(doorX+s*.32,2.29,1.72,.05,.31,.06,cream);
     trim.finish();
    }else{
     b(doorX,2.51,a*1.59,.94,2.37,.05,body);
     b(doorX,2.98,a*1.63,.65,.79,.05,glass);
    }
    for(const j of [-1,1])b(doorX+j*.58,1.94,a*1.66,.044,1.64,.045,0xd3cdbf);
    for(let j=0;j<3;j++)b(doorX,.48+j*.26,a*1.49,1.1,.07,.45,0x747673);
   }
   for(const y of [1.45,2.29,3.74])b(0,y,s*1.55,L,engine?.15:.072,.04,engine&&y<2?red:cream);
   for(let j=0;j<4;j++)b(0,1.64+j*.134,s*1.55,L-(engine?6:3.5),.055,.046,engine?0x22585c:0x34725a);
   if(engine){
    b(0,2.97,s*1.55,11.7,1.2,.07,iron);
    for(let j=0;j<10;j++)b(0,2.49+j*.105,s*1.6,11.7,.045,.086,0x657876);
    for(let j=-5;j<=5;j++)b(j,2.99,s*1.65,.08,1.18,.06,body);
    b(end-s*.94,3.04,s*1.55,1.41,.97,.06,glass);
    b(end+s*.03,1.63,0,.1,.79,3.12,red);
    b(end+s*.04,2.14,0,.12,.18,3.11,cream);
    b(end,.69,0,.29,.45,2.85,red);
    for(let j=-4;j<=4;j++)b(end+s*.16,.69,j*.31,.1,.43,.1,cream,.42);
    for(const a of [-1,1]){
     b(end+s*.03,3.13,a*.73,.08,1.08,1.32,cream);
     b(end+s*.08,3.13,a*.73,.05,.96,1.21,glass);
     b(end+s*.13,2.95,a*.73,.04,.74,.05,iron,-.61);
     b(end+s*.085,1.72,a*1.12,.09,.37,.45,iron);
     p('round',s>0?0xffeca2:red,end+s*.16,1.72,a*1.12,.26,.12,.26,0,0,Q,true);
    }
    b(end,4,0,.44,.69,.79,body);
    p('round',iron,end+s*.24,4,0,.58,.21,.58,0,0,Q);
    p('round',s>0?0xffefb5:0x484848,end+s*.36,4,0,.45,.05,.45,0,0,Q,true);
    // Five tapered points on the brass nose badge.
    p('round',cream,end+s*.109,2.35,0,.66,.065,.66,0,0,Q);
    for(let j=0;j<5;j++)for(let k=0;k<4;k++){
     const a=j*TAU/5,h=.065+k*.062;
     b(end+s*.16,2.35+h*Math.cos(a),h*Math.sin(a),.04,.07,.19-k*.045,red,a);
    }
    for(const i of [2.4,5.2]){
     p('round',iron,i*s,4.39,0,2.11,.16,2.11);
     for(let j=-4;j<=4;j++)b(i*s+j*.21,4.48,0,.055,.047,1.23,0x707575);
    }
   }else{
    for(let i=-5;i<=5;i++){
     const x=i*1.48;
     b(x,3,s*1.56,1.14,1.11,.066,0x0d2923);
     b(x,3,s*1.6,1.01,.99,.04,i%4===0?glass:0xe9ae63,0,0,0,i%4!==0);
     b(x,3.28,s*1.64,1,.044,.035,iron);
     b(x+.35,3,s*1.64,.19,.98,.03,0xb38b60);
     if((i+offset)%3)b(x-.11,2.63,s*1.65,.46,.24,.03,iron);
    }
    b(0,1.95,s*1.61,2.8,.47,.06,cream);
    b(0,1.95,s*1.65,2.61,.36,.03,0x76251b);
    // Raised winged wheel in the centre of the enamel plaque.
    p('round',cream,0,1.95,s*1.68,.292,.024,.292,Q);
    p('round',0x76251b,0,1.95,s*1.697,.216,.017,.216,Q);
    for(let i=0;i<4;i++)b(0,1.95,s*1.71,.23,.019,.012,cream,0,0,i*PI/4);
    for(const a of [-1,1])for(let i=0;i<3;i++){
     const w=.95-i*.21;
     b(a*(.18+w*.5),2.02-i*.078,s*1.683,w,.041,.018,cream,0,0,a*.065);
    }
    for(let j=0;j<4;j++)b(s*(1.12+2.3*j),4.47,0,.55,.18,.51,0x475456);
    if(offset===61)p('round',0xff301e,-L/2-.06,3.43,s*1.19,.22,.11,.22,0,0,Q,true);
   }
  }
  finish();
 }
 return stock;
}
function positionTrain(stock,x,track){
 for(const {car,offset,L,bounds} of stock){
  const a=x-offset,z=track(a),slope=(track(a+L/2)-track(a-L/2))/L;
  car.position.set(a,.184,z);car.rotation.y=-Math.atan(slope);
  if(bounds){
   bounds.l=a-L/2;bounds.r=a+L/2;
   const width=1.61+Math.abs(slope)*L*.5;
   bounds.b=z-width;bounds.f=z+width;
  }
 }
}
