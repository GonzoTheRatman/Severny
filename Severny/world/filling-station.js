// Forecourt between the plant and the post office. West has two entrances,
// east meets the road to the post office. Pump 3 is outside the traffic loop.
const pumpZ=-252,pumpLanes=[28,40,52];
const petrolEntrance={x:pumpLanes[2],z:pumpZ};
const petrolLot=rectangle(14,-275,62,-228);
const petrolDrives=[rectangle(7,-241,14,-229),rectangle(7,-274,14,-262),rectangle(62,-241,72,-229)];
function petrolPaving(){
 zone(39,pumpZ,45);origin();
 approaches.push(petrolLot,...petrolDrives);
 for(const p of [petrolLot,...petrolDrives]){
  put(new T.PlaneGeometry(1,1,Math.ceil(p.w),Math.ceil(p.d)),road,whiteC,p.x,.023,p.z,p.w,p.d,1,0,-Q,p.x,-p.w);
 }
 for(const x of pumpLanes){
  const paint=x===pumpLanes[2]?0xffca4d:0xf0ebcc;
  for(const s of [-1,1]){
   floor(x+s*4.5,.047,pumpZ,.29,16,paint,stripe);
   for(const e of [-1,1])floor(x+s*3.2,.048,pumpZ+e*7.93,2.6,.18,paint,stripe);
   // Paired approach chevrons point into the marked stopping area.
   for(const e of [-1,1])for(const offset of [10,11.4])
    put(quad,stripe,paint,x+s*.73,.049,pumpZ+e*offset,1.94,.28,1,-s*e*.61,-Q);
  }
 }
}
function fillingStation(){
 const red=0xad352a,cream=0xe5dcc3,blue=0x28676b,yellow=0xf2bc42;
 const name=material(lettering('А З С','#a02d24','#fff2c8'));
 const grade=material(lettering('АИ–93','#f4e9cb','#262c2b'));
 const gauge=material(lettering('0 0 0 0','#202429','#f7eed2'));
 zone(38,pumpZ,31,3);
 box(0,5.24,0,38,.44,16,cream);
 box(0,5.56,0,38.18,.52,16.18,red);
 box(0,5.91,0,38.36,.18,16.36,cream);
 for(const side of [-1,1]){
  face(0,5.51,side*8.15,5.9,.92,whiteC,name,side<0?PI:0);
  const dz=side*5.9;
  box(0,4.91,dz,37,.23,.26,blue);
  for(let i=0;i<3;i++)box(i*12-10,4.77,dz,4.8,.065,.19,0xffedb5,bulb);
  face(side*19.12,5.5,0,5.7,1,whiteC,name,side*Q);
 }
 for(const x of [22,34,46,58])for(const z of [-5.8,5.8]){
  const X=x-38;
  box(X,2.51,z,.37,5.02,.37,blue);box(X,.56,z,.69,1.12,.69,cream);
  box(X,.93,z,.71,.18,.71,red);solid(X,z,.7,.7,0,5);
 }
 for(const [i,x] of pumpLanes.entries())local(x-38,0,0,()=>{
  const accent=i===2?yellow:cream;
  light(0,4.6,0,10);
  for(const s of [-1,1])bar(s*.8,4.4,0,s*.8,5.05,0,.041);
  box(0,4.36,0,2.1,.12,.88,metal);
  box(0,4.26,0,1.96,.11,.73,0xfff0cc,bulb);
  const number=material(lettering('№ '+(i+1),i===2?'#eabb47':'#ece2c5','#222f30'));
  for(const s of [-1,1]){
   bar(0,4.6,s*6.02,0,5.06,s*6.02,.067);
   box(0,4.04,s*6.02,2.86,1.15,.12,blue);
   face(0,4.04,s*6.09,2.69,1.01,whiteC,number,s<0?PI:0);
  }
  local(-5.73,0,0,()=>{
   box(0,.14,0,1.45,.24,6.6,0xb7b29f,curbstone);solid(0,0,1.51,6.6,0,2.4);
   box(0,.75,0,.81,.99,1.07,red);
   box(0,1.71,0,.89,1.02,1.21,cream);box(0,2.23,0,.95,.1,1.27,red);
   face(.45,1.86,0,.93,.31,whiteC,gauge,Q);face(.45,1.45,0,.87,.27,whiteC,grade,Q);
   for(const s of [-1,1]){
    cyl(0,.74,s*2.85,.18,1.05,yellow);cyl(0,.86,s*2.85,.19,.23,metal);
    box(.73,.18,s*1.41,.03,.17,3.15,accent);
    bar(.21,1.88,s*.59,.54,1.4,s*1.07,.064,0x262727);
    bar(.54,1.4,s*1.07,.51,.5,s*.9,.064,0x262727);
    bar(.51,.5,s*.9,.49,1.32,s*.45,.064,0x262727);
    bar(.49,1.32,s*.45,.52,1.57,s*.43,.115,blue);
   }
  });
 });
 // Cashier's kiosk and double-sided enamel marker at the main approach.
 zone(16,pumpZ,11,3);
 box(0,1.73,0,5.4,3.4,8.4,cream,panels);solid(0,0,5.4,8.4,0,3.7);
 box(0,3.6,0,6.5,.29,9.3,blue);box(0,.41,0,5.49,.77,8.5,blue);
 for(let i=-2;i<=2;i++){
  box(2.71,2.06,1.45*i,.09,1.47,1.34,0x38494a);
  box(2.77,2.06,1.45*i,.05,1.33,1.22,0xc0ad83,bulb);
 }
 box(2.93,1.27,0,.55,.13,7.36,blue);
 sign(0,2.47,4.22,4.3,.81,'КАССА','#23565b','#fff5cd');
 zone(13,-225,12,4);
 for(const s of [-1,1]){cyl(0,3.65,s*1.39,.23,7.3,blue);solid(0,s*1.39,.28,.28)}
 box(0,6.7,0,.43,2.8,5.73,cream);
 for(const s of [-1,1])face(s*.23,6.7,0,5.47,2.55,whiteC,name,s*Q);
 box(0,4.61,0,.35,.83,4.3,red);
}
