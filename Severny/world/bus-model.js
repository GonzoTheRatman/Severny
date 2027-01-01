// Short single-deck municipal bus. Local +Z points forward. Use the same
// instanced streams as traffic, including snow lighting, fog and mirrors.
function drawBus(v,base,box,part,person){
 const cream=0xebdcb1,red=0x9c3928,black=0x222522,steel=0x727978,seat=0x71412c;
 const insideBus=riding===v,close=insideBus||Math.hypot(v.x-player.x,v.z-player.z)<45;
 base(v.x,.023,v.z,v.a);
 part(6,black,0,.026,0,3.8,9.3,1,-Q);
 box(black,0,.59,0,2.14,.36,7.53);
 box(0x756b54,0,.8,0,2.18,.083,7.58);
 box(cream,0,2.89,0,2.29,.21,7.72);
 box(0xd0cdc1,0,3.011,0,2.17,.064,7.43);
 for(const side of [-1,1]){
  const x=side*1.1,z=side*3.79;
  box(cream,0,1.023,z,2.24,1.17,.095);
  box(red,0,1.34,z+side*.056,2.25,.24,.055);
  box(steel,0,.5,z,2.34,.17,.22);
  box(cream,0,2.67,z,2.24,.27,.112);
  box(black,0,2.694,z+side*.062,1.28,.236,.026);
  box(0xffda88,0,2.69,z+side*.084,.054,.167,.022);
  box(black,0,2.04,z,.052,1.05,.08);
  for(const t of [-1,1]){
   box(cream,x,2.06,3.74*t,.102,1.14,.127);
   for(const h of [1.5,2.54])box(black,0,h,z+t*.013,2.19,.04,.074);
  }
  for(const [a,b] of side===1?[[-3.79,3.79]]:[[-3.79,-2.91],[-1.85,1.85],[2.91,3.79]]){
   const Z=(a+b)/2;
   box(cream,x,1.014,Z,.087,1.1,b-a);
   box(red,x*1.044,1.34,Z,.032,.24,b-a);
   box(black,x,1.59,Z,.109,.047,b-a);
  }
  box(cream,x,2.694,0,.086,.26,7.62);
  for(const Z of [-2.91,-1.85,-.62,.62,1.85,2.91]){
   box(cream,x,2.064,Z,.083,1.11,.1);
   if(close)box(black,x*1.012,2.41,Z,.081,.036,1.2);
  }
  for(const Z of [-2.4,2.4]){
   part(7,black,side*1.043,.455,Z,.909,.269,.909,0,0,Q);
   part(7,steel,side*1.185,.455,Z,.534,.03,.534,0,0,Q);
   if(close)for(let k=0;k<4;k++){
    const a=Q*k+v.dist/.45;
    box(black,side*1.205,.455+.16*Math.cos(a),Z+.16*Math.sin(a),.02,.066,.066);
   }
  }
  part(9,0xffdda2,side*.841,.89,3.87,.324,.22,.034);
  part(v.open?9:1,0xb32014,side*.89,.88,-3.86,.19,.3,.04);
  box(black,x*1.14,2.13,3.45,.175,.332,.095);
  box(steel,x*1.08,2.27,3.45,.266,.035,.043);
 }
 box(black,0,.886,3.86,1.09,.432,.06);
 for(let j=0;j<5;j++)box(steel,0,.735+.074*j,3.904,1.039,.023,.04);
 const slide=v.open?smooth(0,.35,transit.elapsed)*smooth(0,.35,busDwell-transit.elapsed):0;
 for(const z of [-2.38,2.38])for(const side of [-1,1]){
  const Z=z+side*(.258+.48*slide);
  box(red,-1.129,1.09,Z,.065,.95,.508);
  for(const edge of [-1,1])box(black,-1.13,2.02,Z+.229*edge,.071,1.08,.044);
 }
 if(!close)return;
 for(const side of [-1,1]){
  for(const z of [-2.98,-1.53,-.42,.8,1.87]){
   if(side<0&&(z< -2||z>1.5))continue;
   box(seat,side*.719,1.225,z,.625,.135,.54);
   box(seat,side*.719,1.504,z-.25,.625,.607,.123);
   box(steel,side*.719,1.032,z,.112,.42,.15);
   box(steel,side*.719,1.855,z-.25,.565,.046,.048);
  }
  box(0xe4ae48,side*.383,2.51,0,.042,.044,6.52);
  for(const z of [-1.77,1.63])box(0xe4ae48,side*.383,1.677,z,.044,1.69,.044);
 }
 for(const z of [-2,0,2])part(9,0xffe6ba,0,2.767,z,.25,.04,1.14);
 box(black,0,1.446,3.54,2.11,.215,.44);
 box(black,.56,1.61,3.237,.417,.05,.19);
 box(seat,.56,1.265,2.847,.57,.13,.55);
 box(seat,.56,1.533,2.59,.57,.591,.11);
 for(let i=0;i<2;i++){
  const z=i?-1.53:-2.98;
  const id=v.open?v.stop.people[i]:v.people[i];
  if(!v.open||transit.elapsed>=3.85+i*.82)
   person(id,v.x+.72*v.c+z*v.s,1.28,v.z-.72*v.s+z*v.c,v.a,'coat','sit');
 }
 person(29600+v.id*2,v.x+.56*v.c+2.86*v.s,1.31,v.z-.56*v.s+2.86*v.c,v.a,'driver','sit');
}

// The only passenger paths are between the two doors and this stop's kerb.
// Reuse the town's walkers. No agents or pathfinding survive outside the scene.
function drawStopPassengers(eye,person){
 for(const stop of transit.stops){
  if(Math.hypot(stop.x-eye.x,stop.z-eye.z)>54)continue;
  const {dx,dz,x,z}=stop,v=transit.fleet.find(b=>b.stop===stop&&b.open);
  const inward=Math.atan2(dz,-dx);
  for(let i=0;i<2;i++){
   const front=1.6+i*1.12,rear=-3.44+i*1.12;
   function show(id,along,across,y,a,walk,dist){
    person(id,x+dx*along+dz*across,y,z+dz*along-dx*across,a,'coat',walk?'walk':'wait',dist,1,i?'bag':'');
   }
   if(!v){
    const u=sat((stop.since-.45)/4.3);
    show(stop.people[i],mix(rear,front,u),-.48,.133,u===1?inward:Math.atan2(dx,dz),u<1,u*(front-rear));
    continue;
   }
   const reach=Math.hypot(v.x-x,v.z-z)-.85;
   const enter=sat((transit.elapsed-.4-i*.82)/3.45);
   const exit=sat((transit.elapsed-.36-i*.82)/3.45);
   const step=u=>mix(.133,.82,smooth(.74,1,u));
   if(enter<1)show(stop.people[i],mix(front,2.38,enter),mix(-.48,reach,enter),step(enter),inward,enter>0,enter*reach);
   if(exit>0)show(v.people[i],mix(-2.38,rear,exit),mix(reach,-.48,exit),step(1-exit),inward+PI,exit<1,exit*reach);
  }
 }
}
