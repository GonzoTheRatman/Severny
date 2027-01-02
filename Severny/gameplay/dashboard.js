// The first-person panel shares one printed dial. Its needles, lamps and
// the two-spoke wheel are independent so the texture stays static in use.
function* fitDashboard(root,part,piece,dark,trim,vinyl,paintwork){
 const warm=new T.MeshBasicMaterial({color:0xffb565});
 const chrome=new T.MeshStandardMaterial({color:0xb9b8a9,metalness:.18,roughness:.36});
 const black=new T.MeshStandardMaterial({color:0x151818,roughness:.6});
 const ember=new T.MeshBasicMaterial({color:0xf0522e});
 const dialX=-.34,Y=-.171,Z=-.536;
 function graduations(g){
  rect(g,'#141a18',0,0,1024,248);
  rect(g,'#242a25',8,8,1008,232);
  rect(g,'#111614',12,12,1000,224);
  g.textAlign='center';g.textBaseline='middle';
  function arc(x,y,r,span,n,major,label){
   for(let i=0;i<=n;i++){
    const a=span*(2*i/n-1),s=Math.sin(a),c=-Math.cos(a),big=i%major===0;
    const len=r-(big?18:8),ink=i>n*.92?'#e37445':'#f3d9a2';
    line(g,ink,big?4:2,x+s*r,y+c*r,x+s*len,y+c*len);
    if(big){
     g.fillStyle=ink;g.font='bold '+(n>20?26:21)+'px Arial';
     g.fillText(label(i),x+s*(r-37),y+c*(r-37));
    }
   }
  }
  arc(512,206,182,1.3,40,5,i=>i*2);
  arc(150,182,124,.95,12,6,i=>['0','½','1'][i/6]);
  arc(874,182,124,.95,12,6,i=>40+i*5);
  for(const x of [295,729])line(g,'#746c51',3,x,42,x,210);
  g.fillStyle='#ffdc9d';g.font='bold 21px Arial';
  g.fillText(tr('км/ч'),512,103);
  g.fillText(bi('БАК','FUEL'),150,211);g.fillText('°C',874,211);
  for(let i=0;i<6;i++){
   const x=445+22*i;
   rect(g,'#333733',x,125,21,30);g.font='bold 22px monospace';
   g.fillStyle='#eddfc2';g.fillText('017342'[i],x+10,141);
  }
  for(const x of [351,673])dot(g,'#403d32',x,204,13);
 }
 const gauges=paint(1024,248,graduations,false);gauges.colorSpace=T.SRGBColorSpace;
 redrawGauges=()=>{graduations(gauges.image.getContext('2d'));gauges.needsUpdate=true};
 yield;
 const face=new T.MeshBasicMaterial({map:gauges});
 const timber=paint(512,64,(g,w,h)=>{
  const R=rng('dash veneer');
  rect(g,'#884e2c',0,0,w,h);
  for(let j=0;j<90;j++){
   const y=R()*h;
   g.strokeStyle=j%2?'#4b271c62':'#de9d5842';g.lineWidth=.25+R();
   g.beginPath();g.moveTo(0,y);
   g.bezierCurveTo(180,y+8*R(),328,y-8*R(),w,y);g.stroke();
  }
  grain(g,R,12);
 },false);
 timber.colorSpace=T.SRGBColorSpace;
 yield;
 const veneer=new T.MeshStandardMaterial({map:timber,roughness:.52});
 piece(dark,0,-.418,-.714,1.835,.302,.553);
 piece(vinyl,0,-.412,-.447,1.814,.169,.069);
 piece(veneer,0,-.345,-.42,1.773,.125,.043);
 for(const y of [-.282,-.41])piece(trim,0,y,-.398,1.772,.006,.009,cube);
 piece(black,dialX,-.199,-.631,.574,.203,.158);
 piece(dark,dialX,-.099,-.602,.587,.027,.206);
 piece(chrome,dialX,Y,Z-.015,.543,.151,.025);
 piece(black,dialX,Y,Z-.003,.533,.142,.009);
 piece(face,dialX,Y,Z+.003,.512,.124,1,quad);
 function needle(x,y,length,mat){
  const pivot=new T.Group();root.add(pivot);
  pivot.position.set(dialX+(x-512)*.0005,Y+(124-y)*.0005,Z+.006);
  part(pivot,cube,mat,length*.45,0,0,length,.0026,.002);
  piece(trim,pivot.position.x,pivot.position.y,Z+.008,.011,.011,.005,round);
  return pivot;
 }
 const pointer=needle(512,206,.087,ember),fuel=needle(150,182,.057,warm);
 needle(874,182,.056,warm).rotation.z=1.47;
 const beam=piece(new T.MeshBasicMaterial({color:0x75b4cc}),dialX-.0805,Y-.04,Z+.006,.009,.009,.003,round);
 const reserve=piece(ember,dialX+.0805,Y-.04,Z+.006,.009,.009,.003,round);
 // Twin circular vents, fine horizontal slats, push-button radio.
 for(const x of [.028,.197]){
  piece(dark,x,-.269,-.471,.127,.164,.127,pole).rotation.x=Q;
  piece(chrome,x,-.269,-.389,.118,.012,.118,pole).rotation.x=Q;
  piece(black,x,-.269,-.38,.103,.012,.103,pole).rotation.x=Q;
  for(let j=-2;j<=2;j++)piece(trim,x,-.269+j*.016,-.373,.096-j*j*.006,.004,.005,cube);
 }
 const scale=paint(512,76,(g,w,h)=>{
  rect(g,'#171c1c',0,0,w,h);
  g.textAlign='center';g.fillStyle='#f4ce90';g.font='bold 21px Arial';
  for(let i=0;i<45;i++){
   rect(g,'#dfc99d',14+i*11,8,2,i%5?11:21);
   if(i%5===0)g.fillText(64+i/5,14+i*11,56);
  }
  rect(g,'#e26438',306,0,4,h);
 },false);
 scale.colorSpace=T.SRGBColorSpace;
 yield;
 piece(trim,.117,-.407,-.383,.362,.114,.081);
 piece(black,.117,-.407,-.34,.353,.105,.015);
 piece(new T.MeshBasicMaterial({map:scale}),.117,-.387,-.331,.232,.034,1,quad);
 for(let i=0;i<6;i++)piece(chrome,.019+i*.039,-.43,-.327,.033,.02,.024);
 for(const x of [-.026,.26]){
  piece(chrome,x,-.401,-.327,.053,.019,.053,pole).rotation.x=Q;
  piece(dark,x,-.401,-.312,.044,.024,.044,pole).rotation.x=Q;
 }
 piece(black,.571,-.35,-.397,.505,.108,.008);
 piece(veneer,.571,-.35,-.392,.496,.101,.006);
 piece(chrome,.571,-.328,-.384,.104,.016,.018);
 piece(dark,.571,-.351,-.388,.023,.018,.023,pole).rotation.x=Q;
 const steering=new T.Group();root.add(steering);steering.position.set(dialX,-.374,-.328);
 const wheel=new T.Group();steering.add(wheel);steering.rotation.x=-.26;
 part(wheel,new T.TorusGeometry(.193,.011,10,64),black,0,0,0,1,1,1);
 for(const s of [-1,1]){
  part(wheel,bevel,black,s*.113,-.013,0,.159,.033,.023).rotation.z=-s*.12;
  part(wheel,bevel,chrome,s*.116,-.011,.012,.14,.008,.006).rotation.z=-s*.12;
 }
 part(wheel,new T.TorusGeometry(.118,.0035,6,42,PI),chrome,0,0,.021,1,1,1).rotation.z=PI;
 part(wheel,bevel,black,0,0,.013,.157,.078,.043);
 part(wheel,bevel,chrome,0,0,.036,.047,.034,.005);
 part(wheel,bevel,black,0,0,.04,.04,.028,.004);
 part(wheel,bevel,chrome,0,0,.043,.005,.022,.003).rotation.z=-.38;
 piece(trim,-.505,-.333,-.429,.213,.012,.012,cube).rotation.z=-.18;
 piece(black,-.622,-.31,-.429,.062,.025,.026);
 const hood=piece(paintwork,0,-.267,-1.521,1,1,1,new T.PlaneGeometry(1.727,1.016,28,12).rotateX(-Q));
 return {wheel,pointer,fuel,beam,reserve,hood};
}
function dashReadings(c,tune){
 const dial=Math.min(1,3.6*Math.abs(speed)/80);
 c.pointer.rotation.z=Q+1.3-2.6*dial;
 const amount=tune?workshop.fuel:100;
 c.fuel.rotation.z=Q+.95-1.9*amount/100;
 c.reserve.visible=amount<10;c.beam.visible=headlights;
 // A creased bonnet is visible from the driver's seat. Update only on
 // vehicle change, impact or repair, without changing any driving inputs.
 const left=dentLevel(driving,8),right=dentLevel(driving,4),mask=left*4+right;
 if(mask===c.bonnetMask)return;
 c.bonnetMask=mask;
 const g=c.hood.geometry,p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),u=Math.abs(x);
  const strength=[0,.44,.73,1][x<0?left:right];
  const crush=strength*smooth(.06,.68,u)*smooth(.36,-.46,z);
  p.setY(i,z*.045+.008*Math.exp(-((u-.61)**2)*1300)+crush*(.157+.084*Math.cos(22*z+u*5)+.028*Math.sin(37*z-u*11)));
 }
 p.needsUpdate=true;g.computeVertexNormals();
}
