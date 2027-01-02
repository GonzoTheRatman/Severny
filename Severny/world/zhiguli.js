// Both the parked batches and the resident traffic stream use these parts.
// Local +Z is the grille. Six independent impact zones select bent poses.
const zhiguli=(()=>{
 const chrome=0xbcbeb5,bright=0xe0ded2,rubber=0x1c1e20,slate=0x35373a,body=-1;
 const glass=0x263e49,red=0xa92e20,amber=0xe28c32,ivory=0xffefc6;
 // Stacked chamfered sections give the glass its rake, the bonnet its
 // rolled edge and the roof its shallow crown without per-car geometry.
 function shell(rows){
  const vertices=[];
  const rings=rows.map(([y,w,f,b,r])=>[
   [-w+r,y,f],[w-r,y,f],[w,y,f-r],[w,y,b+r],[w-r,y,b],[-w+r,y,b],[-w,y,b+r],[-w,y,f-r]]);
  const bottom=rings[0],top=rings.at(-1);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   if(i>0&&i<7)vertices.push(...top[0],...top[i],...top[j],...bottom[0],...bottom[j],...bottom[i]);
   for(let k=1;k<rings.length;k++){
    const a=rings[k-1],b=rings[k];
    vertices.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i]);
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
  geo.computeVertexNormals();return geo;
 }
 const well=new T.Shape();
 well.moveTo(-.405,0);well.lineTo(-.346,0);
 for(let i=0;i<=14;i++){
  const a=PI*(1-i/14);well.lineTo(.346*Math.cos(a),.045+.325*Math.sin(a));
 }
 well.lineTo(.346,0);well.lineTo(.405,0);well.lineTo(.405,.486);well.lineTo(-.405,.486);well.closePath();
 const arch=new T.ExtrudeGeometry(well,{depth:.085,bevelEnabled:false}).translate(0,0,-.0425).rotateY(-Q);
 const shapes=[cube,new T.CylinderGeometry(.5,.5,1,18),
  shell([[.853,.809,1.015,-1.338,.065],[1.447,.703,.536,-.954,.075]]),
  shell([[.739,.837,1.93,-1.92,.082],[.815,.855,1.927,-1.922,.079],[.88,.8,1.862,-1.87,.095]]),
  shell([[1.436,.729,.574,-.99,.081],[1.49,.708,.55,-.979,.098],[1.528,.614,.472,-.885,.152]]),arch];
 const label=material(lettering('С 482 МР','#d7d4be','#141c1a'));
 function recipe(damaged){
  const parts=[],dummy=new T.Object3D();
  let tier=0,zone=0;
  function add(shape,c,x=0,y=0,z=0,w=1,h=1,d=1,pitch=0,yaw=0,roll=0,light=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
   parts.push({shape,c,zone,tier,matrix:dummy.matrix.clone(),light});
  }
  const panel=(...args)=>add(0,...args);
  // Fixed chassis sits behind the arched wings and inset door skins.
  panel(rubber,0,.427,0,1.341,.434,3.68);
  panel(body,0,.571,0,1.396,.438,3.81);
  add(3,body);add(2,glass);add(4,body);
  panel(chrome,0,1.445,-.21,1.466,.02,1.557);
  panel(slate,0,.878,.986,1.483,.018,.063);
  panel(rubber,0,.878,-1.321,1.49,.018,.056);
  // Horizontal chrome grille, vertical badge and rear number recess.
  panel(chrome,0,.654,1.931,1.225,.279,.043);
  panel(rubber,0,.655,1.957,1.184,.246,.024);
  panel(slate,0,.622,-1.927,.606,.219,.045);
  tier=1;
  zone=12;
  for(let i=0;i<6;i++)panel(damaged&&i%2?slate:chrome,0,.558+i*.039,1.975,1.152,.012,.014,0,0,damaged?.028*(i-2):0);
  zone=0;
  for(const x of [-.383,-.19,.19,.383])panel(slate,x,.656,1.971,.012,.218,.009);
  panel(bright,0,.66,1.988,.091,.149,.023);
  panel(red,0,.66,2.002,.071,.128,.012);
  panel(bright,0,.66,2.011,.012,.085,.008,0,0,-.3);
  panel(chrome,0,.789,-1.925,1.43,.022,.03);
  panel(chrome,0,.754,-1.936,.174,.034,.045);
  for(const end of [-1,1]){
   const y=end>0?.339:.622,z=end>0?1.965:-1.958;
   zone=end>0?12:48;
   const sag=damaged?.048:0;
   panel(0xd7d4be,0,y-sag,z,.51,.123,.023,0,0,end*sag*4);
   add(6,bright,0,y-sag,z+end*.013,.49,.111,1,0,end<0?PI:0,sag*4);
  }
  for(const s of [-1,1]){
   tier=0;zone=0;
   // Window surrounds follow the sloping cabin sides.
   panel(body,s*.749,1.159,.751,.096,.747,.081,-.639,0,s*.14);
   panel(body,s*.749,1.156,-1.123,.111,.707,.169,.578,0,s*.14);
   panel(body,s*.761,1.157,-.235,.041,.592,.073,0,0,s*.179);
   panel(chrome,s*.815,.884,-.159,.043,.039,2.384);
   panel(body,s*.766,.357,-.016,.134,.09,1.72);
   tier=1;
   panel(chrome,s*.763,1.15,.496,.022,.584,.024,0,0,s*.179);
   panel(bright,s*.707,1.425,-.217,.028,.021,1.438);
   panel(slate,s*.851,.697,.826,.029,.083,.176);
   panel(amber,s*.87,.697,.826,.018,.058,.129);
   zone=s<0?1:2;
   const fold=damaged?.87:0;
   panel(chrome,s*.855,.958,.765,.166,.027,.039,0,0,-s*fold);
   panel(slate,s*.925,1.013-fold*.16,.765,.191,.116,.06,0,s*.15,-s*fold);
   panel(chrome,s*.928,1.013-fold*.16,.737,.169,.094,.023,0,s*.15,-s*fold);
   zone=s<0?4:8;
   // Bonnet swages and wiper arms.
   panel(body,s*.61,damaged?1.008:.884,1.408,.049,.015,.782,damaged?-.31:0);
   zone=0;
   panel(slate,s*.371,.914,.98,.621,.017,.025,0,0,s*.035);
   panel(chrome,s*.836,.344,0,.03,.023,1.746);
   zone=s<0?1:2;
   const crease=damaged?.14:0;
   tier=0;
   for(const e of [-1,1]){
    panel(body,s*(.791-crease*.5),.568,e*.424,.099,.445,.853,0,s*e*crease*1.17);
    tier=1;
    panel(chrome,s*(.846-crease*.5),.741,e*.424,.019,.018,.851,0,s*e*crease*1.17);
    panel(chrome,s*(.857-crease*.53),.788,e*.455-.258,.037,.034,.148);
    tier=0;
   }
   tier=1;
   panel(slate,s*(.843-crease*.74),.601,-.21,.012,.436,.012);
   // Uneven scuffs follow the folded sheet metal rather than floating off it.
   for(const [z,y,len,tilt] of [[.23,.52,.39,-.08],[.14,.543,.15,-.15],[.29,.49,.21,-.055],[-.12,.496,.18,-.21]]){
    const skin=damaged?.704+Math.abs(z)*.165:.77;
    panel(damaged?rubber:body,s*skin,y,z,.012,.023,len*1.36,tilt,s*Math.sign(z)*crease*1.17);
    panel(damaged?chrome:body,s*skin,y+.015,z,.014,.008,len,tilt,s*Math.sign(z)*crease*1.17);
   }
   for(const e of [-1,1]){
    tier=0;zone=0;
    const z=e*1.226;
    add(5,body,s*.811,.3,z);
    add(1,rubber,s*.749,.318,z,.623,.203,.623,0,0,Q);
    add(1,chrome,s*.855,.318,z,.381,.033,.381,0,0,Q);
    tier=1;
    add(1,slate,s*.875,.318,z,.324,.016,.324,0,0,Q);
    add(1,bright,s*.889,.318,z,.246,.032,.246,0,0,Q);
    add(1,chrome,s*.908,.318,z,.167,.018,.167,0,0,Q);
    tier=2;
    for(let i=0;i<6;i++){
     const a=i*PI/3;
     add(1,rubber,s*.887,.318+.148*Math.sin(a),z+.148*Math.cos(a),.035,.012,.035,0,0,Q);
     parts.at(-1).hub=z;
    }
    zone=e>0?(s<0?4:8):(s<0?16:32);
    tier=0;
    const crush=damaged?.196:0;
    // Buckled bonnet / boot lid. Intact poses are tucked inside the shell.
    const front=e>0,depth=front?.81:.51,mid=front?1.416:1.591;
    const rise=damaged?(front?.12:.087):0;
    panel(body,s*.391,damaged?.864+rise:.78,e*mid,.77,.053,depth,-e*rise*2/depth,0,-s*rise*.38);
    panel(damaged?slate:body,s*.391,damaged?.87+2*rise:.78,e*(mid+depth*.47),.764,.023,.048,0,0,-s*rise*.38);
    panel(body,s*.769,.55,e*(1.766-crush*.41),.153,.468,.308-crush*.65,0,s*e*crush*.76);
    panel(body,s*.383,.553,e*(1.857-crush*.39),.789,.419,.101,0,s*crush*.79);
    // Each bumper half bends down and back at its outer corner.
    const angle=s*e*crush*1.36,tilt=-s*crush*1.27;
    panel(chrome,s*.436,.437-crush*.54,e*(1.984-crush*.42),.887,.094,.12,0,angle,tilt);
    tier=1;
    panel(rubber,s*.436,.443-crush*.54,e*(2.047-crush*.42),.881,.024,.016,0,angle,tilt);
    panel(chrome,s*.87,.432-crush,e*1.826,.082,.097,.303,-e*crush*.74);
    panel(rubber,s*.527,.452-crush*.57,e*(2.041-crush*.61),.065,.194,.079,0,angle,tilt);
    if(e>0){
     tier=0;
     const Z=1.936-crush*.25;
     add(1,chrome,s*.701,.666,Z,.269,.111,.269,Q);
     add(1,rubber,s*.701,.666,Z+.058,.231,.016,.231,Q);
     add(1,damaged?slate:ivory,s*.701,.666,Z+.073,.199,.019,.199,Q,0,0,damaged?0:1);
     tier=1;
     panel(amber,s*.727,.514,Z+.021,.149,.042,.037);
     tier=2;
     for(let i=-1;i<=1;i++)panel(damaged?0x101214:0xe6dcb9,s*(.701+i*.039),.664,Z+.085,.009,.151,.006,0,0,damaged?i*.66:0);
    }else{
     tier=0;
     const Z=-1.935+crush*.17;
     panel(chrome,s*.631,.64,Z,.374,.192,.065,0,0,tilt);
     panel(damaged?0x401c1b:red,s*.577,.64,Z-.041,.224,.15,.035,0,0,tilt,damaged?0:2);
     panel(damaged?rubber:amber,s*.75,.64,Z-.04,.088,.149,.032,0,0,tilt);
    }
   }
  }
  return parts;
 }
 const parts=recipe(false),bent=recipe(true);
 parts.forEach((p,i)=>{if(p.zone)p.bent=bent[i]});
 return {shapes,parts,label};
})();

// Keep immutable local poses. Damage and paint changes rewrite only this
// vehicle's existing instance ranges, including the mirror's shared arrays.
const sedanRoot=new T.Matrix4(),sedanMatrix=new T.Matrix4();
function car(r,x,z,a,model,paint=null){
 const original=pick(r,[0x872d25,0xdbd3b9,0x2c4b5a,0x526555,0x8b948e,0x323640,0x9a6337]);
 const col=paint??original;
 r();
 local(x,z,a,()=>{solid(0,0,1.73,3.9,0,1.64);ao(0,0,3.28,5.69,.04,1.4)});
 sedanRoot.makeRotationY(a).setPosition(x,.023,z);
 for(const p of zhiguli.parts){
  const plate=p.shape===6;
  const slot=instancePart(plate?quad:zhiguli.shapes[p.shape],plate?zhiguli.label:plain,p.tier?1:0);
  (slot.panels??=[]).push(p);
  sedanMatrix.multiplyMatrices(sedanRoot,p.matrix).toArray(slot.matrices,slot.matrices.length);
  const c=plate?whiteC:p.c===-1?col:p.c;
  slot.colors.push((c>>16)/255,(c>>8&255)/255,(c&255)/255);
  slot.info.push(1,1,0,1);slot.batch.size++;
 }
 return col;
}
function redrawSedan(v){
 sedanRoot.makeRotationY(v.a+PI).setPosition(v.x,v.y??.023,v.z);
 for(const slot of v.group.parts.values()){
  if(!slot.panels||slot.batch.mat===zhiguli.label)continue;
  for(let i=0;i<slot.panels.length;i++){
   const ref=slot.panels[i],p=v.dents&ref.zone?ref.bent:ref;
   sedanMatrix.multiplyMatrices(sedanRoot,p.matrix).toArray(slot.matrices,16*i);
   const c=p.c===-1?v.col:p.c;
   slot.colors[3*i]=(c>>16)/255;slot.colors[3*i+1]=(c>>8&255)/255;slot.colors[3*i+2]=(c&255)/255;
  }
  slot.batch.dirty=true;
  if(slot.reflection)slot.reflection.dirty=true;
 }
 v.revision=(v.revision||0)+1;
}
function setDents(v,mask){
 if(!v||v===army||mask===(v.dents||0))return;
 v.dents=mask;
 if(v.group)redrawSedan(v);
}
function dentCar(v,a,nx,nz,impact,lateral=0){
 if(!v||v===army||impact<1.6)return;
 // Transform the direction toward the obstacle into the model's +Z frame.
 const side=nx*Math.cos(a)-nz*Math.sin(a),nose=nx*Math.sin(a)+nz*Math.cos(a);
 let hit=side<0?1:2;
 if(Math.abs(nose)>.69){
  const offset=Math.abs(lateral)>.16?lateral:side;
  hit=nose>0?4:16;
  if(Math.abs(offset)<.21||impact>11)hit*=3;
  else if(offset>=0)hit*=2;
  if(impact>8&&Math.abs(offset)>.38)hit|=offset<0?1:2;
 }
 setDents(v,(v.dents||0)|hit);
}
function saveDents(){
 return cars.filter(v=>v.dents).map(v=>[v.id,v.dents]);
}
function restoreDents(list){
 if(!Array.isArray(list))return;
 for(const entry of list)if(Array.isArray(entry)&&Number.isInteger(entry[0])&&Number.isInteger(entry[1]))
  setDents(cars[entry[0]],entry[1]&63);
}
