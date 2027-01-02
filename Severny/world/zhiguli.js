// Both the parked batches and the resident traffic stream use these parts.
// Local +Z is the grille. Six independent impact zones select progressively
// crumpled poses without changing the car's collision or driving properties.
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
 // Cut the original deck into six sheet-metal sections. The intact sections
 // join at the exact original seams, but impacts can now shorten and buckle
 // the actual shell instead of leaving an undamaged bonnet beneath the dents.
 const deck=shell([[.739,.837,1.93,-1.92,.082],[.815,.855,1.927,-1.922,.079],[.88,.8,1.862,-1.87,.095]]);
 function sectionGeometry(source,l,r,b,f){
  const positions=source.attributes.position,vertices=[];
  function clip(points,axis,edge,sign){
   const result=[];
   for(let i=0;i<points.length;i++){
    const a=points[i],c=points[(i+1)%points.length],inA=(a[axis]-edge)*sign>=0,inC=(c[axis]-edge)*sign>=0;
    if(inA)result.push(a);
    if(inA!==inC){const t=(edge-a[axis])/(c[axis]-a[axis]);result.push(a.map((n,j)=>mix(n,c[j],t)))}
   }
   return result;
  }
  for(let i=0;i<positions.count;i+=3){
   let triangle=Array.from({length:3},(_,j)=>[positions.getX(i+j),positions.getY(i+j),positions.getZ(i+j)]);
   for(const [axis,edge,sign] of [[0,l,1],[0,r,-1],[2,b,1],[2,f,-1]])triangle=clip(triangle,axis,edge,sign);
   for(let j=1;j+1<triangle.length;j++)vertices.push(...triangle[0],...triangle[j],...triangle[j+1]);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(vertices.length/3*2),2));
  geo.computeVertexNormals();geo.computeBoundingBox();const center=geo.boundingBox.getCenter(new T.Vector3());
  geo.translate(-center.x,-center.y,-center.z);return {geo,center};
 }
 const deckSections=[];
 for(const [e,b,f] of [[0,-1.32,1.015],[1,1.015,2],[-1,-2,-1.32]])for(const s of [-1,1]){
  const piece=sectionGeometry(deck,s<0?-1:0,s<0?0:1,b,f);
  piece.side=s;piece.end=e;piece.zone=e===0?(s<0?1:2):e>0?(s<0?4:8):(s<0?16:32);
  piece.shape=deckSections.length?6+deckSections.length:3;deckSections.push(piece);
 }
 deck.dispose();
 const shapes=[cube,new T.CylinderGeometry(.5,.5,1,18),
  shell([[.853,.809,1.015,-1.338,.065],[1.447,.703,.536,-.954,.075]]),
  deckSections[0].geo,shell([[1.436,.729,.574,-.99,.081],[1.49,.708,.55,-.979,.098],[1.528,.614,.472,-.885,.152]]),arch,quad,
  ...deckSections.slice(1).map(p=>p.geo)];
 const label=material(lettering('С 482 МР','#d7d4be','#141c1a'));
 function recipe(level){
  const damaged=level>0,force=[0,.44,.73,1][level];
  const parts=[],dummy=new T.Object3D();
  let tier=0,zone=0;
  function add(shape,c,x=0,y=0,z=0,w=1,h=1,d=1,pitch=0,yaw=0,roll=0,light=0){
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
   parts.push({shape,c,zone,tier,matrix:dummy.matrix.clone(),light});
  }
  const panel=(...args)=>add(0,...args);
  // The centre chassis and engine stay visible through the damaged skin.
  // The ends scrunch up too, so no intact black box sticks out of a crushed nose.
  panel(rubber,0,.427,-.1525,1.341,.434,2.335);
  for(const s of [-1,1])for(const e of [-1,1]){
   zone=e>0?(s<0?4:8):(s<0?16:32);
   const b=e>0?1.015:-1.84,f=e>0?1.84:-1.32;
   panel(rubber,s*(.335-force*.05),.427-force*.10,(b+f)/2-e*force*.31,.6705*(1-force*.20),.434*(1-force*.55),(f-b)*(1-force*.45),-e*force*.20,s*e*force*.21,-s*force*.22);
  }
  zone=12;
  panel(slate,0,.56,1.27-force*.13,.68,.31,.52,-force*.17,force*.08,force*.12);
  panel(0x848682,0,.73-force*.035,1.25-force*.13,.46,.085,.38,-force*.17,force*.08,force*.12);
  for(const x of [-.16,0,.16])panel(rubber,x,.78-force*.035,1.25-force*.13,.046,.017,.32,-force*.17,force*.08,force*.12);
  panel(slate,0,.57-force*.08,1.805-force*.40,.94,.25,.065,force*.24,0,force*.25);
  for(const p of deckSections){
   const {side:s,end:e,center}=p;zone=p.zone;
   const sideCrush=force*(e?.10:.27),endCrush=e?force*.35:0;
   const sx=1-force*(e?.07:.31),sz=1-force*(e?.40:.06);
   const pitch=-e*force*.26,twist=s*(e||1)*force*.21,roll=-s*force*(e?.20:.32);
   add(p.shape,body,center.x-s*sideCrush,center.y+force*(e?.09:-.045),center.z-e*endCrush,sx,1,sz,pitch,twist,roll);
   const b=e>0?1.015:e<0?-1.905:-1.32,f=e>0?1.905:e<0?-1.32:1.015;
   panel(body,s*.349-s*sideCrush,.571-force*.055,(b+f)/2-e*endCrush,.698*sx,.438,(f-b)*sz,pitch,twist,roll);
  }
  zone=3;
  add(2,glass,0,-force*.055,0,1-force*.10,1-force*.035,1);
  add(4,body,0,-force*.065,0,1-force*.10,1-force*.035,1);
  panel(chrome,0,1.445-force*.116,-.21,1.466*(1-force*.10),.02,1.557);
  zone=0;
  panel(slate,0,.878,.986,1.483,.018,.063);
  panel(rubber,0,.878,-1.321,1.49,.018,.056);
  // Horizontal chrome grille, vertical badge and rear number recess.
  for(const s of [-1,1]){
   zone=s<0?4:8;
   panel(chrome,s*(.306-force*.07),.654-force*.105,1.931-force*.38,.6125*(1-force*.17),.279,.043,force*.22,s*force*.38,-s*force*.36);
   panel(rubber,s*(.296-force*.07),.655-force*.105,1.957-force*.38,.592*(1-force*.17),.246,.024,force*.22,s*force*.38,-s*force*.36);
   zone=s<0?16:32;
   panel(slate,s*.152,.622-force*.08,-1.927+force*.31,.303,.219,.045,-force*.19,-s*force*.31,-s*force*.25);
  }
  tier=1;
  for(const s of [-1,1]){
   zone=s<0?4:8;
   for(let i=0;i<6;i++)panel(damaged&&i%2?slate:chrome,s*(.288-force*.07),.558+i*.039-force*.105,1.975-force*.38,.576*(1-force*.17),.012,.014,force*.22,s*force*.38,-s*force*.36+force*.14*(i-2));
   for(const x of [.19,.383])panel(slate,s*(x-force*.07),.656-force*.105,1.971-force*.38,.012,.218,.009,force*.22,s*force*.38,-s*force*.36);
  }
  zone=12;
  panel(bright,0,.66-force*.105,1.988-force*.38,.091,.149,.023,force*.22,0,force*.31);
  panel(red,0,.66-force*.105,2.002-force*.38,.071,.128,.012,force*.22,0,force*.31);
  panel(bright,0,.66-force*.105,2.011-force*.38,.012,.085,.008,force*.22,0,-.3+force*.31);
  zone=48;
  panel(chrome,0,.789-force*.12,-1.925+force*.31,1.43*(1-force*.15),.022,.03,-force*.19,0,-force*.22);
  panel(chrome,0,.754-force*.12,-1.936+force*.31,.174,.034,.045,-force*.19,0,-force*.22);
  for(const end of [-1,1]){
   const y=end>0?.339:.622,z=end>0?1.965:-1.958;
   zone=end>0?12:48;
   const sag=force*.18;
   panel(0xd7d4be,0,y-sag,z-end*force*.29,.51,.123,.023,force*.18,0,end*sag*4);
   add(6,bright,0,y-sag,z+end*(.013-force*.29),.49,.111,1,force*.18,end<0?PI:0,sag*4);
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
   const fold=damaged?.72+force*.55:0;
   panel(chrome,s*.855,.958,.765,.166,.027,.039,0,0,-s*fold);
   panel(slate,s*.925,1.013-fold*.16,.765,.191,.116,.06,0,s*.15,-s*fold);
   panel(chrome,s*.928,1.013-fold*.16,.737,.169,.094,.023,0,s*.15,-s*fold);
   zone=s<0?4:8;
   // Bonnet swages and wiper arms.
   panel(body,s*(.61-force*.07),.884+force*.31,1.408-force*.22,.049,.015,.782*(1-force*.26),-force*.61,0,-s*force*.27);
   zone=0;
   panel(slate,s*.371,.914,.98,.621,.017,.025,0,0,s*.035);
   panel(chrome,s*.836,.344,0,.03,.023,1.746);
   zone=s<0?1:2;
   const crease=damaged?.12+force*.32:0;
   tier=0;
   for(const e of [-1,1]){
    panel(body,s*(.791-crease*.75),.568-force*.05,e*.424,.099,.445*(1-force*.16),.853*(1-force*.12),force*.06,s*e*crease*1.65,-s*force*.22);
    tier=1;
    panel(chrome,s*(.846-crease*.75),.741-force*.072,e*.424,.019,.018,.851*(1-force*.12),0,s*e*crease*1.65,-s*force*.22);
    panel(chrome,s*(.857-crease*.75),.788-force*.072,e*.455-.258,.037,.034,.148,0,s*force*.16,-s*force*.22);
    tier=0;
   }
   tier=1;
   panel(slate,s*(.843-crease*.74),.601,-.21,.012,.436,.012);
   // Uneven scuffs follow the folded sheet metal rather than floating off it.
   for(const [z,y,len,tilt] of [[.23,.52,.39,-.08],[.14,.543,.15,-.15],[.29,.49,.21,-.055],[-.12,.496,.18,-.21]]){
    const skin=damaged?.805-crease*.72+Math.abs(z)*.23:.77;
    panel(damaged?rubber:body,s*skin,y,z,.012,.023,len*1.36,tilt,s*Math.sign(z)*crease*1.17);
    panel(damaged?chrome:body,s*skin,y+.015,z,.014,.008,len,tilt,s*Math.sign(z)*crease*1.17);
   }
   for(const e of [-1,1]){
    tier=0;zone=e>0?(s<0?4:8):(s<0?16:32);
    const z=e*1.226;
    add(5,body,s*(.811-force*.08),.3+force*.05,z-e*force*.10,1,1-force*.12,1-force*.18,e*force*.26,s*e*force*.22,-s*force*.22);
    zone=0;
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
    const crush=damaged?.12+force*.60:0;
    // Buckled bonnet / boot lid. Intact poses are tucked inside the shell.
    const front=e>0,depth=front?.81:.51,mid=front?1.416:1.591;
    const rise=damaged?(front?.10+force*.26:.07+force*.20):0;
    panel(body,s*(.391-force*.055),damaged?.864+rise:.78,e*(mid-crush*.32),.77*(1-force*.16),.053,depth*(1-force*.31),-e*rise*2/depth,s*force*.16,-s*rise*.58);
    panel(damaged?slate:body,s*(.391-force*.055),damaged?.87+1.65*rise:.78,e*(mid+depth*.47-crush*.55),.764*(1-force*.16),.023,.048,0,s*force*.20,-s*rise*.58);
    panel(body,s*(.769-force*.11),.55-force*.10,e*(1.766-crush*.46),.153,.468,Math.max(.075,.308-crush*.55),-e*force*.23,s*e*crush*.86,-s*force*.28);
    panel(body,s*(.383-force*.07),.553-force*.10,e*(1.857-crush*.52),.789*(1-force*.20),.419,.101,force*.21,s*crush*.89,-s*force*.30);
    // Narrow, uneven ridges and exposed inner metal reinforce the torn fold.
    tier=1;
    for(let i=0;i<3;i++){
     const x=s*(.17+i*.171-force*.045),Z=e*(mid+.25+i*.045-crush*.40),Y=damaged?.87+rise*(.75+i*.15):-1;
     panel(i%2?body:slate,x,Y,Z,.158,.021+force*.024,.089,force*(i%2?.55:-.41)*e,-s*force*.22,-s*force*.32);
    }
    tier=0;
    // Each bumper half bends down and back at its outer corner.
    const angle=s*e*crush*1.36,tilt=-s*crush*1.27;
    const bumperY=Math.max(.16,.437-crush*.54),bumperZ=e*(1.984-crush*.53);
    panel(chrome,s*(.436-force*.075),bumperY,bumperZ,.887*(1-force*.24),.094,.12,-e*force*.35,angle,tilt);
    tier=1;
    panel(rubber,s*(.436-force*.075),bumperY+.006,bumperZ+e*.063,.881*(1-force*.24),.024,.016,-e*force*.35,angle,tilt);
    panel(chrome,s*(.87-force*.13),Math.max(.12,.432-crush),e*(1.826-crush*.31),.082,.097,.303*(1-force*.28),-e*crush*.74,angle,tilt);
    panel(rubber,s*(.527-force*.08),Math.max(.14,.452-crush*.57),e*(2.041-crush*.72),.065,.194,.079,-e*force*.35,angle,tilt);
    if(e>0){
     tier=0;
     const Z=1.936-crush*.53,X=s*(.701-force*.10),Y=.666-force*.12;
     add(1,chrome,X,Y,Z,.269,.111,.269,Q-force*.49,s*force*.31,-s*force*.24);
     add(1,rubber,X,Y,Z+.058,.231,.016,.231,Q-force*.49,s*force*.31,-s*force*.24);
     add(1,damaged?slate:ivory,X,Y,Z+.073,.199,.019,.199,Q-force*.49,s*force*.31,-s*force*.24,damaged?0:1);
     tier=1;
     panel(damaged?rubber:amber,s*(.727-force*.10),.514-force*.12,Z+.021,.149,.042,.037,force*.35,s*force*.31,-s*force*.24);
     tier=2;
     for(let i=-1;i<=1;i++)panel(damaged?0x101214:0xe6dcb9,X+s*i*.039,Y-.002,Z+.085,.009,.151,.006,force*.49,0,damaged?i*.66:0);
    }else{
     tier=0;
     const Z=-1.935+crush*.53,Y=.64-force*.14;
     panel(chrome,s*(.631-force*.09),Y,Z,.374*(1-force*.25),.192,.065,-force*.34,-s*force*.4,tilt);
     panel(damaged?0x401c1b:red,s*(.577-force*.09),Y,Z-.041,.224,.15,.035,-force*.34,-s*force*.4,tilt,damaged?0:2);
     panel(damaged?rubber:amber,s*(.75-force*.09),Y,Z-.04,.088,.149,.032,-force*.34,-s*force*.4,tilt);
    }
   }
  }
  return parts;
 }
 const parts=recipe(0),bent=[recipe(1),recipe(2),recipe(3)];
 parts.forEach((p,i)=>{if(p.zone)p.bent=bent.map(level=>level[i])});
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
  if(!slot.panels)continue;
  for(let i=0;i<slot.panels.length;i++){
   const ref=slot.panels[i],p=damagedSedanPart(v,ref);
   sedanMatrix.multiplyMatrices(sedanRoot,p.matrix).toArray(slot.matrices,16*i);
   const c=p.shape===6?whiteC:p.c===-1?v.col:p.c;
   slot.colors[3*i]=(c>>16)/255;slot.colors[3*i+1]=(c>>8&255)/255;slot.colors[3*i+2]=(c&255)/255;
  }
  slot.batch.dirty=true;
  if(slot.reflection)slot.reflection.dirty=true;
 }
 v.revision=(v.revision||0)+1;
}
function setDents(v,mask,levels=v?.dentLevels||0){
 if(!v||v===army)return;
 levels=normalizeDentLevels(mask,levels);
 if(mask===(v.dents||0)&&levels===(v.dentLevels||0))return;
 v.dents=mask;v.dentLevels=levels;
 if(v.group)redrawSedan(v);
}
// Two bits per impact zone encode minor, heavy and severe cosmetic damage.
// The original six-bit mask is still used for impact sounds and old saves.
function normalizeDentLevels(mask,levels=0){
 let result=0;
 for(let i=0;i<6;i++)if(mask&(1<<i))result|=Math.max(1,(levels>>>(i*2))&3)<<(i*2);
 return result;
}
function dentLevel(v,zone){
 let hit=(v.dents||0)&zone,level=0;
 while(hit){
  const bit=hit&-hit,shift=(31-Math.clz32(bit))*2;
  level=Math.max(level,(v.dentLevels>>>shift)&3||1);hit^=bit;
 }
 return level;
}
function damagedSedanPart(v,ref){
 const level=dentLevel(v,ref.zone);
 return level?ref.bent[level-1]:ref;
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
 const minimum=impact>=11?3:impact>=5.6?2:1,mask=(v.dents||0)|hit;
 let levels=normalizeDentLevels(v.dents||0,v.dentLevels);
 for(let i=0;i<6;i++)if(hit&(1<<i)){
  const shift=i*2,previous=(levels>>>shift)&3;
  const next=Math.min(3,Math.max(minimum,previous+(impact>=3.2?1:0)));
  levels=(levels&~(3<<shift))|(next<<shift);
 }
 setDents(v,mask,levels);
}
function saveDents(){
 return cars.filter(v=>v.dents).map(v=>[v.id,v.dents,normalizeDentLevels(v.dents,v.dentLevels)]);
}
function restoreDents(list){
 if(!Array.isArray(list))return;
 for(const entry of list)if(Array.isArray(entry)&&Number.isInteger(entry[0])&&Number.isInteger(entry[1])){
  const levels=Number.isInteger(entry[2])&&entry[2]>=0&&entry[2]<=4095?entry[2]:0;
  setDents(cars[entry[0]],entry[1]&63,levels);
 }
}
