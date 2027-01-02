// Non-residential landmarks and the finite perimeter
// The playable area ends in woods. Terrain and rails carry on past the
// camera's far plane, with a level cutting through the hills for the line.
function ridgeHeight(x,z){
 const t=sat(Math.max(Math.abs(x)-480,Math.abs(z)-384)/94);
 const cut=sat((Math.abs(z+290)-5)/32);
 return t*t*(3-2*t)*cut*(15+6*Math.sin(x*.043+z*.033)+4*Math.cos(x*.023-z*.061));
}
async function outskirts(){
 zone(0,0,1600);group.horizon=true;
 floor(0,-.35,0,960,768,whiteC,snow,144,115);
 for(const side of [-1,1]){
  for(const [x,z,w,d] of [[side*816,0,672,768],[0,side*704,2304,640]]){
   await bootSlice('Окраины',.666);
   const geo=new T.PlaneGeometry(w,d,w/8,d/8).rotateX(-Q),pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++)pos.setY(i,ridgeHeight(pos.getX(i)+x,pos.getZ(i)+z));
   geo.computeVertexNormals();
   put(geo,snow,whiteC,x,-.021,z,1,1,1,0,0,0,1,w*.15,d*.15);
  }
 }
 const r=rng('edge of the forest');
 // Use the same mirrored tree placement as the rest of the eastern strip.
 for(const row of [0,1]){
  for(const side of [-1,1]){
   for(let x=-476;x<377;x+=5.8+r()*5.4){
    await bootSlice('Окраины',.666);
    const z=side*(344+row*29+r()*(row?47:14)+3*Math.sin(x*.062));
    zone(x,z,26);
    tree(r,0,0,9+r()*12);
   }
  }
  for(let z=-386;z<386;z+=5.8+r()*5.4){
   await bootSlice('Окраины',.666);
   if(Math.abs(z+290)<6)continue;
   const x=-447-row*30-r()*(row?46:15)+4*Math.sin(z*.09);
   zone(x,z,26);tree(r,0,0,10+r()*13);
  }
 }
}
// Ease the line north between the two unchanged level crossings.
function trackZ(x){return -290-9*smooth(-171,-107,x)*(1-smooth(-75,-11,x))}
function railway(){
 for(let start=railBed.l;start<railBed.r;start+=96){
  zone(start+48,-290,54);group.horizon=true;
  if(start===-192||start===-96){
   for(let j=0;j<96;j++){
    const x=start+j,z=trackZ(x),dz=trackZ(x+1)-z,L=Math.hypot(1,dz);
    local(j-47.5,z+290+dz*.5,-Math.atan2(dz,1),()=>{
     if(!roadAt(x+.5,z)){
      box(0,-.082,0,L+.03,.19,4.2,0x6d6761,curbstone);
      box(0,.046,0,.24,.086,3,0x584438);
     }
     for(const side of [-1,1]){
      box(0,.122,side*.81,L+.021,.082,.089,metal);
      box(0,.171,side*.81,L+.021,.025,.095,0x96948d,iron);
     }
    });
   }
   continue;
  }
  const section=rectangle(start,railBed.b,start+96,railBed.f);
  cutStrip(section,streets,p=>box(p.x-ox,-.082,0,p.w,.19,p.d,0x6d6761,curbstone));
  for(let j=0;j<96;j++){
   const x=j-47.5;
   if(!roadAt(ox+x,oz))box(x,.046,0,.24,.086,3,0x584438);
  }
  for(const side of [-1,1]){
   box(0,.122,side*.81,96,.082,.089,metal);
   box(0,.171,side*.81,96,.025,.095,0x96948d,iron);
  }
  // Old lineside poles and gently sagging telegraph wires beyond town.
  if(Math.abs(ox)>480){
   for(const x of [-48,0]){
    cyl(x,3.54,-4.1,.19,7.27,0x534335);
    box(x,6.91,-4.1,.13,.14,2.1,0x534335);
    for(const z of [-4.94,-3.26]){
     cyl(x,7.08,z,.113,.21,0xc0caca);
     for(let i=0;i<6;i++)bar(x+i*8,7.16-.069*i*(6-i),z,x+i*8+8,7.16-.069*(i+1)*(5-i),z,.024,metal);
    }
   }
  }
 }
 // Timber level crossings leave both rails visible through the road.
 for(const s of streets){
  if(s.horizontal||s.b>-292.1||s.f<-287.9)continue;
  zone(s.axis,-290,18);
  const w=s.width+2*walkWidth;
  box(0,.077,0,w,.146,1.43,0x62574b);
  for(const side of [-1,1])box(0,.076,side*1.516,w,.144,1.168,0x635a51);
 }
}
// Memorial square. The same six risers drive the masonry and walking surface.
function squareLevel(x,z){
 const edge=Math.min(19-Math.abs(x+38),7-Math.abs(z-153));
 return edge<0?0:.15*Math.min(6,1+Math.floor(edge/.52));
}
async function remembrance(){
 const R=rng('winter granite'),stone=0xbcb5a4,cap=0x797970,dark=0x454441,gold=0xd2a85b;
 const masonry=material(fineSurface(512,(g,w,h)=>{
  rect(g,'#f3efe6',0,0,w,h);
  for(let i=0;i<180;i++){
   let x=R()*w,y=R()*h;
   for(let j=0;j<20;j++){
    dot(g,'#433c2907',x,y,1+R()*9);x+=R()*10-5;y+=R()*16-6;
   }
  }
  for(let i=0;i<88;i++){
   const x=R()*w,y=R()*h;
   for(let j=0;j<6;j++)rect(g,'#5931180a',x+R()*10,y,1+R()*3,R()*133);
  }
  for(let i=0;i<7;i++){
   let x=R()*w,y=R()*h;
   for(let j=0;j<14;j++){
    const u=x+R()*18-8,v=y+R()*11;
    line(g,'#352f2777',1.25,x,y,u,v);x=u;y=v;
   }
  }
  grain(g,R,88);
 }),'MONUMENT');
 const bronze=material(fineSurface(256,(g,w,h)=>{
  rect(g,'#c7c3b0',0,0,w,h);
  for(let i=0;i<540;i++)dot(g,i%2?'#396f6340':'#4636202a',R()*w,R()*h,R()*13);
  grain(g,R,53);
 }),'CASTING');
 const block=(x,y,z,w,h,d,c=stone)=>box(x,y,z,w,h,d,c,masonry);
 // Hand-built faceted castings. Each horizontal section describes height,
 // half-width, depth, forward offset and lateral shift.
 function casting(kind){
  const pos=[];
  function form(rows,n=12,fold=0){
   let last;
   for(const [y,w,d,z=0,x=0] of rows){
    const row=[];
    for(let i=0;i<n;i++){
     const a=i*TAU/n,k=1+(i%2?fold:-fold);
     row.push([x+w*Math.sin(a)*k,y,z+d*Math.cos(a)*k]);
    }
    for(let i=0;i<n;i++){
     const j=(i+1)%n;
     if(last)pos.push(...last[i],...last[j],...row[j],...last[i],...row[j],...row[i]);
     else pos.push(x,y,z,...row[j],...row[i]);
     if(y===rows.at(-1)[0])pos.push(x,y,z,...row[i],...row[j]);
    }
    last=row;
   }
  }
  const soldier=kind===0;
  if(soldier){
   for(const s of [-1,1]){
    const x=s*.48,z=s*.22;
    form([[0,.32,.61,z+.18,x],[.22,.34,.62,z+.18,x],[.49,.28,.35,z,x],[1.29,.34,.37,z,x],[1.4,.39,.39,z,x],[2.5,.4,.42,0,x]]);
   }
   form([[1.65,1.35,.88,-.25,.25],[2.05,1.26,.84,-.19,.18],[3.3,.91,.65,-.06],[3.91,.73,.54]],24,.103);
   form([[1.97,.78,.36,-.65,.91],[2.62,.75,.48,-.64,.74],[4.8,.49,.39,-.39,.66],[5.35,.31,.23,-.27,.64]],12,.13);
   form([[3.68,.82,.59],[3.92,.8,.58]]);
   form([[4.29,.91,.35,-.29],[5.38,1.06,.51,-.14],[5.61,.62,.48,-.07]]);
  }
  form([[3.83,.77,.55],[4.24,.9,.65],[4.98,1.06,.65],[5.26,1.14,.55],[5.54,.48,.42]]);
  for(const s of [-1,1]){
   form([[4.54,.045,.045,.68],[5.22,.24,.14,.53,s*.46],[5.57,.14,.2,.29,s*.44]],6);
   if(soldier){
    form([[4.02,.29,.34,.49,s*1.04],[4.34,.38,.42,.42,s*1.08],[5.04,.36,.41,.11,s*1.05],[5.28,.27,.39,.04,s*.96],[5.37,.09,.16,.03,s*.9]]);
    const h=s*.135;
    form([[4,.19,.28,.55,s*1.04],[4.25,.36,.36,.74,s*.88],[4.54+h,.29,.26,1.02,s*.35]]);
    form([[4.34+h,.21,.21,1.04,s*.22],[4.49+h,.31,.245,1.08,s*.13],[4.65+h,.22,.21,1.04,s*.18]]);
   }else if(kind===1||s<0)form([[4.43,.2,.23,0,s*1.09],[5.01,.31,.36,0,s*1.08],[5.28,.19,.24,0,s*.97]]);
  }
  form([[5.31,.43,.42],[5.87,.34,.32,.14]]);
  if(kind!==2){
   form([[5.52,.185,.21,.48],[5.7,.34,.4,.29],[5.96,.437,.46,.23],[6.26,.46,.48,.19],[6.53,.39,.42,.13],[6.68,.17,.23,.1]]);
   form([[5.84,.104,.116,.71],[5.94,.102,.136,.715],[6.17,.048,.075,.64]],5);
   for(const s of [-1,1])form([[6.065,.16,.062,.64,s*.18],[6.15,.188,.09,.62,s*.18],[6.2,.12,.038,.62,s*.16]],6);
   form([[5.723,.12,.026,.686],[5.75,.148,.046,.68],[5.783,.105,.032,.691]],8);
   for(const s of [-1,1]){
    form([[5.92,.025,.048,.13,s*.424],[6.02,.054,.081,.13,s*.428],[6.13,.032,.063,.13,s*.42]],6);
    form([[5.988,.091,.022,.638,s*.177],[6.036,.112,.049,.635,s*.177],[6.055,.087,.025,.634,s*.177]],6);
   }
   if(soldier)form([[6.15,.57,.63,.17],[6.23,.59,.65,.16],[6.43,.53,.55,.13],[6.66,.398,.43,.12],[6.77,.2,.23,.11],[6.79,.05,.06,.11]],16);
   else form([[6.21,.45,.48,.15],[6.49,.5,.5,.13],[6.72,.35,.37,.11,-.1]],12,.06);
  }
  if(soldier){
   form([[.1,.035,.038,1.09],[.56,.171,.062,1.09],[3.95,.18,.075,1.09]],4);
   form([[3.88,.61,.112,1.09],[4.03,.61,.112,1.09]],8);
   form([[4,.092,.092,1.09],[4.76,.092,.092,1.09],[4.85,.161,.161,1.09],[4.98,.067,.067,1.09]]);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
  geo.computeVertexNormals();return geo;
 }
 // Raised enamel star with a bevelled brass rim.
 const points=[];
 for(let i=0;i<10;i++){
  await bootSlice("Мемориал",.65);
  const a=i*PI/5,r=i%2?.434:1;
  points.push([Math.sin(a)*r,Math.cos(a)*r,i%2?.045:0]);
 }
 const triangles=[];
 for(let i=0;i<10;i++)triangles.push(0,0,.32,...points[(i+1)%10],...points[i]);
 const star=new T.BufferGeometry();
 star.setAttribute('position',new T.Float32BufferAttribute(triangles,3));
 star.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(60),2));star.computeVertexNormals();
 function emblem(x,y,z,r){
  put(star,plain,gold,x,y,z,r,r,r);
  put(star,plain,0xb51d13,x,y,z+.055*r,r*.898,r*.898,r);
 }
 zone(-38,151,35);origin(-38,151);
 for(let i=0;i<6;i++)block(0,i*.15+.059,2,38-i*1.04,.182,14-i*1.04,i%2?0x858681:0x93948e);
 // Recessed joints, heavy lintels and staggered piers.
 for(const s of [-1,1]){
  await bootSlice("Мемориал",.65);
  for(let j=0;j<3;j++){
   const x=s*(5.14+j*4.74),z=j*j*.46;
   local(x,z,-s*j*.117,()=>{
    solid(0,0,2.38,1.75);
    block(0,1.12,0,2.38,.44,1.75,cap);
    block(0,4.76,0,2.09,6.85,1.42,dark);
    for(let i=0;i<8;i++)block(0,1.77+i*.86,0,2.17,.846,1.49,pick(R,[stone,0xaaa799,0xc0baac]));
    for(const k of [-1,1])block(k*.98,4.85,.78,.151,7,.21,0x959387);
    block(0,8.29,0,2.47,.36,1.87,cap);
    cyl(0,7.27,.783,1.18,.117,0x5c5444,plain,Q);
    emblem(0,7.27,.852,.49);
    for(let k=0;k<3;k++){
     block(0,2.25+k*1.34,.775,1.47,1.24,.1,0x464642);
     for(let l=0;l<9;l++)box(0,1.79+k*1.34+l*.114,.834,1.06+R()*.23,.017,.017,0x958365);
    }
   });
  }
  for(let j=0;j<3;j++){
   const x=s*(2.77+j*4.74),z=j===0?0:j===1?.23:1.15;
   local(x,z,-s*[0,.097,.283][j],()=>{
    block(0,8.96,0,5.14,1.1,1.86);
    block(0,9.59+j*.015,0,5.19,.215,2.21,cap);
    block(0,8.51,.94,5.1,.134,.09,dark);
   });
  }
 }
 solid(0,0,6.3,5.1);
 block(0,1.21,0,6.32,.62,5.13,dark);
 block(0,1.82,0,5.78,.6,4.64,cap);
 block(0,7.39,0,4.83,10.58,3.98,dark);
 for(let j=0;j<12;j++){
  await bootSlice("Мемориал",.65);
  const w=5.21-j*.032;
  block(0,2.56+j*.885,0,w,.87,4.02,pick(R,[stone,0xada99c,0xb9b4a8]));
 }
 for(let s of [-1,1]){
  await bootSlice("Мемориал",.65);
  block(s*2.49,6.7,0,.47,10.36,4.17,cap);
  block(s*2.81,6.28,0,.29,9.2,3.93,stone);
 }
 block(0,12.92,0,5.04,.41,4.19,cap);
 block(0,13.34,0,4.53,.46,3.82,stone);
 block(0,13.74,0,3.97,.36,3.48,dark);
 put(casting(0),bronze,0x696e65,0,13.91,0,1.13,1.13,1.13);
 cyl(0,10.29,2.05,3.42,.16,0x49453b,plain,Q);
 cyl(0,10.29,2.145,3.23,.07,0x9c7d42,plain,Q);
 cyl(0,10.29,2.194,3.05,.05,0x373f39,plain,Q);
 emblem(0,10.31,2.24,1.48);

 const dedication=paint(768,896,(g,w,h)=>{
  rect(g,'#333733',0,0,w,h);
  g.strokeStyle='#a48e62';g.lineWidth=5;g.strokeRect(21,21,w-42,h-42);
  g.textAlign='center';g.textBaseline='middle';
  for(const [msg,y,size] of [['ВЕЧНАЯ',128,82],['СЛАВА',225,82],['ПАВШИМ ЗА РОДИНУ',330,51],['1941',543,169],['1945',738,169]]){
   g.font='bold '+size+'px Arial';
   g.fillStyle='#151815';g.fillText(msg,386,y+6);
   g.fillStyle='#d5bc83';g.fillText(msg,384,y);
  }
  rect(g,'#b09a6d',140,401,488,5);
  for(let i=0;i<330;i++)rect(g,'#12190d09',R()*w,R()*h,2+R()*12,R()*200);
  grain(g,R,39);
 },false);
 block(0,5.55,2.06,4.03,4.66,.15,0x514f47);
 face(0,5.55,2.143,3.83,4.47,whiteC,material(dedication,'DEDICATION'));
 // Laurel sprays and a few offerings left at the foot of the stele.
 for(const s of [-1,1]){
  await bootSlice("Мемориал",.65);
  for(let i=0;i<18;i++){
   const a=.23+i*.126,x=s*1.94*Math.sin(a),y=10.29-1.94*Math.cos(a);
   const turn=new T.Quaternion().setFromAxisAngle(new V(0,0,1),s*(a-Q+.32*(i%2?1:-1)));
   put(round,plain,gold,x,y,2.16,.16,.51,.144,0,0,0,1,1,1,turn);
  }
  for(let i=0;i<42;i++){
   const a=i/42*TAU,x=1.95*s+.62*Math.sin(a),y=1.73+.73*Math.cos(a),z=2.82-.24*Math.cos(a);
   ball(x,y,z,.29,.27,.25,pick(R,[0x243b2c,0x384937,0x4b5739]));
   if(i%3===0)ball(x,y,z+.12,.144,.139,.122,i%9?0xa2221a:0xdfc79c);
  }
  solid(1.95*s,2.79,1.58,.63);
  for(let i=0;i<8;i++){
   const x=s*(.12+R()*.83),z=2.77+R()*.37;
   bar(x,.94,z,x+.34*s,.94,z+.44,.022,0x444935);
   ball(x,.98,z,.131,.1,.132,0xaa2019);
  }
 }
 // Fragments on the forecourts of the House of Culture and the station.
 for(const [X,Z,a,k] of [[15,115,-Q,1],[139,-246,0,2]]){
  await bootSlice("Мемориал",.65);
  zone(X,Z,10);origin(X,Z,a);
  solid(0,0,2.85,2.56);
  block(0,.19,0,2.85,.45,2.56,cap);
  block(0,.54,0,2.38,.26,2.13,dark);
  block(0,1.47,0,1.84,1.61,1.62,stone);
  block(0,2.35,0,2.01,.16,1.8,cap);
  block(0,1.63,.829,1.07,.52,.056,0x514e40);
  for(let j=0;j<4;j++)box(-.28+j*.185,1.66,.86,.021,.027,.014,0x211e1a);
  for(const x of [-.47,.47])for(const y of [1.43,1.83])ball(x,y,.871,.054,.054,.04,gold);
  const scale=k===1?.79:.86;
  put(casting(k),k===1?bronze:masonry,k===1?0x71847c:0x9b9686,0,2.42-3.83*scale,0,scale,scale,scale);
  if(k===2){
   bar(.03,4,.09,.13,4.38,.14,.045,rust);
   bar(.17,4.01,-.2,.35,4.28,-.06,.04,rust);
  }
  for(let i=0;i<16;i++)put(round,masonry,cap,R()*2.68-1.34,.425,.99+R()*.19,.12+R()*.23,.06+R()*.15,.18,R()*PI);
 }
}
// The old burial ground, south of the railway. Keep the two central walks open.
let burialPlot,diningPlot;
async function oldCemetery(){
 const r=rng('old churchyard'),rail=0x506660,stone=0x958f83;
 zone(-325,-253,74);
 solid(0,0,130,56);burialPlot=town.boxes.at(-1);
 function fence(len){
  const n=Math.ceil(len/3.6),step=len/n;
  solid(0,0,len,.23);
  for(let i=0;i<=n;i++){
   const x=i*step-len/2;
   box(x,.83,0,.115,1.8,.115,rail);ball(x,1.76,0,.16,.19,.16,rail);
   if(i===n)break;
   const h=r()<.1?.91:1.36;
   for(const y of [.29,h])box(x+step/2,y,0,step,.055,.055,rail);
   for(let j=1;j<10;j++)bar(x+j*step/10,.16,0,x+j*step/10,h+.14+.12*Math.cos(j*.63),0,.033,rail);
  }
 }
 for(const s of [-1,1]){
  await bootSlice("Кладбище",.65);
  local(s*34,28,0,()=>fence(62));local(s*65,0,Q,()=>fence(56));
  box(s*3,1.28,28,.76,2.64,.76,stone,panels);
  box(s*3,2.63,28,.92,.16,.92,metal);box(s*3,2.75,28,.94,.09,.94,whiteC,snow);
  solid(s*3,28,.8,.8);
  bar(s*3,2.26,28,0,3.8,28,.1,rail);
  local(s*2.96,28,s*1.26,()=>local(-s*1.28,0,0,()=>fence(2.56)));
 }
 local(0,-28,0,()=>fence(130));
 box(0,2.98,28,4.23,.62,.12,rail);
 sign(0,2.98,28.076,4.09,.55,'СТАРОЕ КЛАДБИЩЕ','#344339','#e0d9b8');
 // A tall weathered Orthodox cross at the end of the avenue.
 function cross(h,c){
  box(0,h*.5,0,h*.084,h,h*.072,c,millwork);
  for(const [y,w] of [[.85,.29],[.68,.56]])box(0,y*h,0,w*h,.068*h,.077*h,c,millwork);
  bar(-h*.17,h*.42,0,h*.17,h*.3,0,.068*h,c,millwork);
 }
 local(0,-23,0,()=>{solid(0,0,2,2);box(0,.27,0,2,.56,2,stone);box(0,.71,0,1.27,.36,1.27,metal);cross(5.4,0x51392a)});
 for(const s of [-1,1]){
  await bootSlice("Кладбище",.65);
  for(let j=-3;j<=3;j++)tree(r,s*4.9,j*7.35,10+r()*6,false);
  for(let j=0;j<20;j++)tree(r,s*(9+r()*53),j%2?25:-25,8+r()*7);
  for(const z of [-14,3,17])local(s*3.9,z,-s*Q,()=>{
   solid(0,0,2.1,.64);
   for(const x of [-.79,.79]){
    bar(x,0,-.25,x,1.11,-.31,.064,rail);bar(x,0,.23,x,.53,.23,.064,rail);
   }
   for(let j=0;j<4;j++)box(0,.52,j*.15-.22,2.1,.078,.135,0x644337,millwork);
   box(0,.93,-.3,2.1,.23,.087,0x644337,millwork);
  });
 }
 const plates=material(await atlasBoot(4,128,function epitaph(g,R,i,w){
  rect(g,'#302f2b',0,0,w,w);g.textAlign='center';g.fillStyle='#cec8b6';
  g.font='bold 21px Georgia';g.fillText(['ОРЛОВ','СОКОЛОВА','ЗАЙЦЕВ','ЛЕБЕДЕВА','ПЕТРОВ','МОРОЗОВА','ВОЛКОВ','КУЗНЕЦОВА'][i%8],64,55,119);
  g.font='19px Georgia';g.fillText((1881+i*3)+' – '+(1947+i*2),64,88);grain(g,R,38);
 }),'EPITAPH',4);
 for(const s of [-1,1])for(let k=0;k<4;k++){
  await bootSlice("Кладбище",.65);
  const X=s*(14+k*14);
  zone(-325+X,-253,31);
  for(let j=-4;j<=4;j++)for(let i=-1;i<=1;i++){
   const x=i*3.6+r()*.65,z=j*5.1+r()*.8;
   if(!j||r()<.21){if(r()<.34)tree(r,x,z,7+r()*6);continue}
   local(x,z,(r()-.5)*.37,()=>{
    const c=pick(r,[stone,0x595757,0x726760,0x333632]),h=.97+r()*.67;
    solid(0,.73,1.22,2.12);
    box(0,.12,.77,1.13,.27,2.07,c,panels);
    box(0,.27,.93,.97,.105,1.64,whiteC,snow);
    box(0,.36,0,1.02,.31,.49,c);
    if(r()<.43)cross(1.93+r()*.59,pick(r,[0x513820,0x695343,0x302d28]));
    else{
     box(0,.47+h/2,0,.79,h,.25,c,panels);
     if(r()<.5)ball(0,.45+h,0,.79,.43,.25,c);
     face(0,.42+h*.6,.132,.57,.45,whiteC,plates,0,Math.floor(r()*16));
    }
    if(r()<.31){
     for(const a of [-1,1]){
      for(const b of [-.45,2])bar(a*.81,0,b,a*.81,.82,b,.047,rail);
      for(const y of [.37,.7]){
       box(a*.81,y,.775,.043,.043,2.45,rail);
       box(0,y,.775+a*1.225,1.62,.043,.043,rail);
      }
     }
    }
    if(r()<.33)for(let f=0;f<3;f++){
     bar(-.19,.342,1.26,.14+f*.08,.37,.67+.08*f,.016,0x425839);
     ball(.14+f*.08,.383,.67+.08*f,.127,.094,.115,0x90231e);
    }
   });
  }
 }
}
