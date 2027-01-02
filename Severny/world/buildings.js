// 07 · Building generator. Local +Z points out of the entrance facade.
function balcony(r,x,y,z,c,level){
 const glazed=r()<.56,boards=r()<.09,soffit=Math.min(2.795,level-.09);
 box(x,y,z+.59,2.93,.18,1.26,0x93918c,panels);
 box(x,y+.58,z+1.16,2.83,1.02,.08,c,panels);
 for(let s of [-1,1]){
  box(x+s*1.38,y+.58,z+.58,.085,1.02,1.16,c,panels);
  if(glazed){
   const cap=boards?2.67:soffit+.01;
   box(x+s*1.38,y+(1.09+cap)/2,z+.595,.08,cap-1.09,1.19,0x65727a);
  }
 }
 for(let k=-2;k<=2;k++)box(x+k*.55,y+.6,z+1.22,.034,1,.04,metal);
 box(x,y+1.11,z+1.18,2.92,.08,.15,whiteC);
 if(boards)for(let k=0;k<6;k++)box(x-1.17+k*.47,y+1.98,z+1.15,.45,1.65,.1,wood,panels);
 else if(glazed){
  face(x,y+(1.1+soffit)/2,z+1.19,2.84,soffit-1.1,whiteC,glass,0,Math.floor(r()*16),r()*1.75);
  box(x,y+soffit+.065,z+.61,2.95,.13,1.3,whiteC);
 }else{
  const v=r();
  if(v<.2){
   bar(x-1.34,y+2.16,z+1,x+1.34,y+2.16,z+1,.023);
   for(let j=0;j<4;j++)box(x-1+j*.65,y+1.76,z+1,.5,.79,.035,pick(r,[0xdbcac2,0x87312c,0x335463,whiteC]));
  }else if(v<.42){
   bar(x+1,y+.91,z+1.2,x+1,y+1.43,z+1.53,.044);
   ball(x+1,y+1.48,z+1.54,.8,.82,.22,0xe1dfd5);bar(x+1,y+1.24,z+1.52,x+1,y+1.45,z+2,.045);
  }else if(v<.8)box(x-.63,y+.8,z+.58,.76,1.41,.84,0x836549,panels);
  return v>=.8||v>=.2&&v<.42;
 }
}
function portal(b,e,x,r,grounds){
 local(x,6,0,()=>{
  const col=pick(r,[0x264443,0x343737,0x543735,0x304656]);
  const style=entryStyle(b);
  entryDetails(b,e,style);
  box(0,1.36,.1,1.89,2.72,.24,0x393533);
  box(0,1.39,.24,1.48,2.32,.1,style.woodwork?col:style.door,liftSteel);
  box(.51,1.21,.34,.06,.36,.1,metal);box(.78,1.52,.32,.2,.39,.09,0x161b1f);
  for(let i=0;i<4;i++)box(.78,1.42+i*.05,.37,.11,.015,.02,0xd4cbb8);
  sign(0,2.06,.31,.44,.28,e,'#302f2c');
  sign(-1.75,2.09,.125,1.14,.42,b.name+'  '+b.id);
  for(let j=0;j<2;j++)box(j*.055,.07+j*.12,.72,2.58-j*.35,.14,1.52-j*.37,0x898581,panels);
  box(0,2.83,1,3.55,.29,2.12,0x99978c,panels);
  ball(0,2.6,.64,.26,.23,.26,0xffcb77,bulb);
  light(0,2.52,.86,6.8,2.1,true);build.lights.at(-1).block=b.id;ao(0,1,6.4,5.6);
  const facade=group;group=grounds;
  bench(3.2,1.35);
  for(let j=0;j<11;j++)box(r()*2,.045,1.65+r(),.046,.012,.014,0xbc8045,plain,r()*6);
  approach();door(0,0,.54,0,'enter',b.id+':'+e);
  group=facade;
 });
}
// Block 37. The local X axis runs along the block, +Z faces the street.
// Keep the site clear during planting and snow generation only.
let worksReserve;
function demolition(b){
 const r=rng('37 demolition'),L=b.level,ash=0x81796f,soot=0x3e3734,rod=0x624537;
 zone(b.x,b.z,39);origin(b.x,b.z,b.a);
 solid(-3,0,43,17);worksReserve=town.boxes.at(-1);
 const plaster=[0xbaa68b,0x82958c,0x988577,0xafaf9c,0x92878a];
 const rubble=[0x65584d,0xaa9580,0x955945,0x877e71,0x534b47,0xb7afa4];
 const raw=material(fineSurface(512,(g,w,h)=>{
  const R=rng('broken stucco');
  rect(g,'#eee8df',0,0,w,h);
  for(let i=0;i<380;i++){
   let x=R()*w,y=R()*h;
   for(let j=0;j<20;j++){
    dot(g,'#4a372806',x,y,1+R()*5);x+=R()*15-7;y+=R()*10-4;
   }
  }
  for(let i=0;i<19;i++){
   let x=R()*w,y=R()*h;
   for(let j=0;j<18;j++){
    const u=x+R()*19-10,v=y+R()*12;
    line(g,'#44353188',1.8,x,y,u,v);x=u;y=v;
   }
  }
  grain(g,R,82);
 }),'RUIN');
 function wall(x,y,z,w,h,d,c,block=false){
  put(cube,raw,c,x,y+h/2,z,w,h,d,0,0,0,1,Math.max(w,d)/2,h/2);
  if(block)solid(x,z,w,d);
 }
 // Faceted fragments with irregular fracture planes.
 const chips=[];
 for(let i=0;i<4;i++){
  const g=new T.IcosahedronGeometry(.55,0),p=g.attributes.position;
  for(let j=0;j<p.count;j++){
   const k=.94+.24*Math.sin(p.getX(j)*21+p.getY(j)*8+i*12+p.getZ(j)*4);
   p.setXYZ(j,p.getX(j)*k,p.getY(j)*k,p.getZ(j)*k);
  }
  g.computeVertexNormals();chips.push(g);
 }
 function chip(x,y,z,w,h,d){
  put(pick(r,chips),raw,pick(r,rubble),x,y,z,w,h,d,r()*PI,r()-.5);
 }
 const starts=[-12,-9,-6,-6,-3];
 for(let f=0;f<5;f++){
  const x0=starts[f],y=.12+f*L,h=L-.2,ground=f===0;
  if(ground)wall(2,-.18,0,32,.30,12.2,ash);
  // Exposed slab ends, broken aggregate and loose reinforcing rods.
  const top=y+h;
  wall((18+x0)/2,top,0,18.3-x0,.2,12.36,ash);
  for(let j=0;j<31;j++){
   const z=-6+j*.4,len=.21+r()*.79+.47*(1+Math.sin(z*1.1+f*3));
   box(x0-len/2,top+.094,z,len,.178,.41,ash,raw,0,(r()-.5)*.24);
   chip(x0-len,top+.08,z,.59,.32,.61);
   if(j%3===0){
    const X=x0-len-.3-r()*.7;
    bar(x0,top+.1,z,X,top+.02,z,.029,rod);
    bar(X,top+.02,z,X-r()*.46,top-r()*.98,z+.13,.023,rod);
   }
  }
  wall(17.91,y,0,.2,h,12,0xb8afa0,ground);
  for(const s of [-1,1]){
   const Z=s*5.91;
   for(let x=x0+1.5;x<18;x+=3){
    const color=pick(r,[0xcac1ab,0xb6b1a3,0xaca89e,0xcac7bf]);
    const entry=ground&&(x===-4.5||x===10.5);
    const torn=x===x0+1.5||(!entry&&x<x0+6&&r()<.52);
    const balcony=!ground&&!torn&&(x===4.5||x===13.5);
    if(!torn){
     for(const side of [-1,1])wall(x+side*1.185,y,Z,.61,h,.212,color,ground);
     wall(x,y+h-.256,Z,1.76,.256,.212,color);
     if(!entry&&!balcony)wall(x,y,Z,1.76,.78,.212,ground?0x875c51:color,ground);
     // Empty reveals with splintered frames, no glass or window lights.
     if(!entry&&r()<.74){
      const base=balcony?0:.78;
      for(const u of [-.85,.85,.19])if(u!==.19||r()<.52)
       box(x+u,y+(base+h-.26)/2,Z,.059,h-.26-base,.092,0x635749);
      box(x,y+h-.29,Z,1.72,.065,.09,soot);
      if(!balcony)box(x,y+.78,Z,1.86,.064,.33,ash);
     }
     if(balcony){
      box(x,y-.092,s*6.572,2.5,.18,1.32,ash,raw);
      const tilt=r()*.39;
      for(let j=0;j<=10;j++)bar(x-1.19+j*.238,y,s*7.14,x-1.19+j*.238,y+.91-j*tilt*.1,s*7.14,.026,rod);
      bar(x-1.19,y+.91,s*7.14,x+1.19,y+.91-tilt,s*7.14,.052,rod);
      if(r()<.6)box(x,y+.395,s*7.17,2.36,.74,.05,0x7d8b83,raw);
     }
    }else{
     for(let j=0;j<10;j++){
      const H=.04+r()*.32+(j/10)**4*1.15;
      chip(x-1.35+j*.3,y+H*.34,Z,.58,H,.47);
      if(H>.55&&ground)solid(x-1.35+j*.3,Z,.31,.38);
     }
     bar(x+1.4,y+h,Z,x+.56,y+h-.61,Z+.28,.038,rod);
    }
    // A corridor links the doorless rooms. Align both street openings.
    if(x===-4.5||x===10.5)continue;
    if((x-1.5)%6===0){
     wall(x,y,s*1.12,2.98,h,.14,pick(r,plaster),ground);
     wall(x-1.5,y,s*3.48,.15,h,4.76,pick(r,plaster),ground);
     box(x-1.4,y+.52,s*3.51,.06,1.03,4.63,0x516961,raw);
     if(!ground||x===1.5){
      bar(x-.51,top,s*3,x-.48,top-.58,s*3.06,.023,soot);
      cyl(x-.48,top-.62,s*3.06,.092,.127,soot);
     }
    }
   }
  }
  // A torn cross-wall under the lip of each slab. The spine stays open.
  for(const s of [-1,1]){
   const X=x0+.15+(s<0?.96:0),finish=pick(r,plaster);
   const broken=rng('wall',s,f);
   for(let j=0;j<16;j++){
    const len=1.38+broken()*.53+1.49*Math.abs(2*j/15-1);
    const y0=y+j*h/16,tip=s*(1.17+len);
    box(X,y0+h/32,s*(1.17+len*.5),.26,h/16,len,finish,raw);
    chip(X,y0+.065,tip,.38,.26,.4);
    if(j%4===0)bar(X,y0+.04,tip,X-.21,y0-.09,tip+.5*s,.024,rod);
   }
   if(ground)solid(X,s*2.56,.31,2.78);
   box(X-.14,y+.41,s*1.83,.03,.82,1.31,0x597475,raw);
   bar(X-.17,y+.85,s*1.2,X-.17,y+.85,s*2.44,.038,soot);
  }
  // Exposed rooms retain traces of paint and snapped service pipes.
  for(const s of [-1,1]){
   const X=x0+2.92;
   for(let k=0;k<8;k++){
    const len=.21+r()*.82;
    box(X-len/2,y+.16+k*.316,s*1.13,len,.316,.172,0xa69581,raw);
   }
   if(ground)solid(X-.41,s*1.13,.91,.2);
   bar(X-.04,y+.1,s*4.85,X-.04,top,s*4.85,.079,rod);
   bar(X-.04,y+.25,s*4.85,X-1.65,y+.17,s*4.85,.074,rod);
  }
 }
 for(const x of [-4.5,10.5])local(x,6,0,approach);
 sign(15,3.98,6.06,1.04,.82,'37');
 sign(11.71,1.55,6.054,.94,.46,'СНОС','#8c3424');
 // Rubble berms flank an open passage at the demolished end.
 for(const s of [-1,1]){
  const X=s>0?-13.1:-15,Z=s*4.55;
  solid(X,Z,6.2,4.9);
  for(let j=0;j<355;j++){
   const a=r()*TAU,t=Math.sqrt(r()),x=X+Math.cos(a)*t*5.35,z=Z+Math.sin(a)*t*3.39;
   const H=(1-t)*3.1;
   chip(x,.07+H*.55,z,.55+r()*1.46,H+ .34+r()*.55,.6+r()*1.23);
  }
  for(let j=0;j<9;j++){
   const a=r()*TAU,t=.35+r()*.5;
   box(X+Math.cos(a)*t*4.7,(1-t)*3.12,Z+Math.sin(a)*t*2.9,1.2+r()*2,.18,1.47,pick(r,rubble),raw,a,r()*1.45-.72);
  }
 }
 for(let i=0;i<470;i++){
  const x=r()*35-17.5,z=r()*13-6.5;
  chip(x,.129,z,.07+r()*.34,.055+r()*.11,.08+r()*.31);
 }
 // Stripped radiators, fallen doors and broken ceiling panels.
 for(const x of [-6.6,5.3,15.4]){
  for(let j=0;j<12;j++)box(x+j*.094,.57,-5.64,.077,.63,.156,0x796f63,iron);
  for(const y of [.34,.78]){
   bar(x-.19,y,-5.64,x+1.34,y,-5.64,.061,rod);
   for(const u of [x-.19,x+1.34])bar(u,y,-5.64,u,y,-5.93,.061,rod);
  }
  box(x,.204,-3.85,.88,.081,2.01,0x735542,raw,.57);
  box(x+.4,.38,4.3,1.87,.17,1.22,ash,raw,.27,.39);
  solid(x+.4,4.3,1.82,1.08);
 }
 // Parked crawler excavator. Boom, hydraulic rams and toothed bucket.
 local(-20.9,5.6,0,()=>{
  const orange=0xcf581b,track=0x2d2925,window=0x243941;
  solid(0,0,4.35,3.2);
  for(const s of [-1,1]){
   const z=s*1.17;
   box(0,.52,z,3.37,.91,.7,track);
   for(const x of [-1.68,1.68])cyl(x,.52,z,.89,.7,track,plain,Q);
   for(let j=-3;j<=3;j++)cyl(j*.552,.5,s*1.53,.61,.09,soot,iron,Q);
   for(let j=-7;j<=7;j++)for(const y of [.07,.97])box(j*.23,y,z,.17,.1,.79,soot);
  }
  cyl(0,1.09,0,2.38,.42,track);
  box(-.27,1.53,0,3.95,.58,2.94,orange,raw);
  box(-1.26,2.2,0,1.91,.96,2.91,orange,raw);
  for(let i=0;i<9;i++)box(-1.98+i*.116,2.26,1.468,.051,.56,.035,soot);
  cyl(-1.37,2.96,-.74,.147,1.07,track);
  box(.73,2.63,.93,1.81,1.76,1.13,window);
  for(const x of [-.16,.71,1.63])for(const z of [.38,1.5])box(x,2.62,z,.072,1.87,.063,track);
  box(.73,3.55,.93,2,.131,1.32,orange);
  box(.73,1.98,1.51,1.84,.42,.09,orange);
  function arm(x,y,X,Y,w){
   const q=new T.Quaternion().setFromAxisAngle(new V(0,0,1),Math.atan2(Y-y,X-x));
   put(cube,raw,orange,(x+X)/2,(y+Y)/2,-.18,Math.hypot(X-x,Y-y)+.26,w,.52,0,0,0,1,2,1,q);
   cyl(X,Y,-.18,w,.63,soot,iron,Q);
  }
  arm(1,1.83,3.2,6.21,.77);arm(3.2,6.21,6.07,7.14,.65);arm(5.89,7.46,7.6,3.56,.54);
  for(const z of [.16,-.52]){
   bar(1.47,1.74,z,2.85,4.04,z,.2,orange);
   bar(2.85,4.04,z,3.47,5.94,z,.115,0xbfbeb6);
   bar(3.14,6.55,z,5.96,7.59,z,.129,track);
   bar(6.32,7.03,z,7.92,4.07,z,.13,orange);
  }
  box(7.51,3.24,-.18,1.07,.75,1.26,soot,iron);
  for(let j=0;j<5;j++)bar(7.83,3,-.74+j*.28,7.09,2.75,-.74+j*.28,.154,track);
 });
 for(const x of [-20,-16,-12,-8,0,4]){
  for(const s of [-1,1]){
   box(x+s*1.31,.63,9.45,.086,1.38,.087,wood);
   box(x+s*1.31,.098,9.45,.31,.19,.76,soot);
  }
  for(let j=0;j<8;j++)box(x+(j-3.5)*.367,.91,9.5,.367,.24,.055,j%2?0xa03221:0xe9dfcb);
  solid(x,9.45,2.95,.26);
 }
}
function building(b,renewed=false){
 // The old worksite can return as an intact facade after its first rebuild.
 if(b.id===37&&!renewed){
  demolition(b);group.renewed=false;
  building(b,true);group.renewed=true;return;
 }
 const {x,z,a,floors,entries,level,width:w,unit}=b,H=level*floors+.55,r=rng('block',b.id);
 zone(x,z,Math.hypot(w*.5+3,H*.5,20),H*.5);group.range=0;group.host=b.id;origin(x,z,a);
 // Both versions of lot 23 use the same footprint, paths, benches and bins.
 const grounds=group;
 if(b.id===GARAGE_BLOCK){
  garageRow(b);
  zone(x,z,grounds.sphere.radius,H*.5);group.range=0;group.host=b.id;
  group.mode='story';origin(x,z,a);
 }
 const paint=pick(r,[0xe6d6ad,0xb8cacc,0xc0c0b9,0xc3d4c3,0xe2c4ac,0xccccca]),trim=pick(r,[0x886354,0x557c7b,0x778497,0xad8065]);
 if(!renewed)solid(0,0,w,12);
 if(b.id===GARAGE_BLOCK)garageShell=build.boxes.at(-1);
 box(0,H/2,0,w-.13,H,11.87,0x777574);
 box(0,.39,0,w+.09,.78,12.1,0x686460,panels);
 box(0,H,0,w+.4,.38,12.4,0x716e67);
 ao(0,0,w*1.55,32,.034,1.07);
 for(let side=0;side<4;side++)local(0,0,side*Q,()=>{
  const end=side%2,n=end?4:entries*6,Z=end?w/2:6,W=end?3:unit;
  for(let j=0;j<n;j++){
   const X=(j-n/2+.5)*W,stair=!side&&j%6===2;
   for(let f=0;f<floors;f++){
    const Y=.64+level*(f+.5);
    face(X,Y,Z,W,level,stair?trim:paint,panels,0,Math.floor(r()*7+b.decay*8));
    if((end&&j!==1)||(stair&&!f))continue;
    let wy=Y+(stair?-.48:.04),ww=stair?1.14:floors===5?1.54:1.88;
    face(X,wy,Z+.075,ww,1.59,whiteC,glass,0,Math.floor(r()*16),stair?.17:r()*1.62);
    detail=1;
    box(X,wy-.8,Z+.116,ww+.14,.077,.24,whiteC);
    if(!end&&f&&(j%6===0||j%6===4||side===2&&j%6===2)){
     if(balcony(r,X,Y-level/2,Z,r()<.55?trim:pick(r,[0xc8c8bc,0x887567,0x718992]),level))
      registerDeck(b,side,j,f,X,Y-level/2);
    }
    detail=0;
   }
  }
 });
 for(let e=1;e<=entries;e++){
  let X=((e-1)*6+2.5)*unit-w/2;
  if(renewed){
   box(X,1.3,6.1,1.65,2.6,.24,0x354c49);
   box(X,2.8,6.8,3.55,.29,2.12,0x99978c,panels);
   sign(X,2.06,6.24,.44,.28,e,'#302f2c');
  }else portal(b,e,X,r,grounds);
  box(X,H+.94,1,4.6,1.86,5,0xa59f94,panels);
  cyl(X+1,H+3,1,.08,5,metal);bar(X,H+5,1,X+2,H+5,1,.05);
  if(renewed)continue;
  for(let k=0;k<2;k++)tree(r,X+4+r()*3,10+k*2+r(),9+r()*7);
  drift(r,X-4,7,5);
 }
 for(let s of [-1,1]){
  cyl(s*(w/2-.4),H/2,6.19,.166,H,metal);
  for(let j=0;j<4;j++)ao(s*w*(j+.5)/8,6,11,6,.037,.66);
 }
 sign(w/2-2,4.1,6.08,1.12,.88,b.id);
 if(renewed)return;
 if(b.floors!==12)r(); // Preserve the subsequent seeded tree placements.
 if(b.decay>.7)for(let j=0;j<5;j++)tree(r,(r()-.5)*w,-9-r()*4);
 group=grounds;
 for(let j=0;j<2;j++){
  box(-w/2+1.8+j*1.56,.64,8.4,1.36,1.28,1.26,0x345451,panels);
  box(-w/2+1.8+j*1.56,1.32,8.4,1.49,.12,1.35,metal);
 }
 solid(-w/2+2.55,8.4,3.1,1.4);
}
// The approach to Gagarina, with paired wires, parked cars and frozen ruts.
function courtyard(){
 zone(-104,-98,50);
 bench(8.35,5,-Q);
 // Street surface ice is generated in the asphalt shader.
}
