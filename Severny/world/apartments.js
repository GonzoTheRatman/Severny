// Apartment arrangements use local metres. Furniture faces +Z. All small
// objects below take their supporting surface height, never a floor offset.
function diningSpot(){
 // Shared by the furniture, residents and the campaign's tea scene.
 if(home.gran)return {x:6.55,z:-1.42};
 return [{x:6.55,z:-1.13},{x:6.29,z:-2.34},{x:6.53,z:-1.85}][home.suite];
}

function samovar(x,y,z){
 loose('samovar',()=>{
  local(x,z,0,()=>{
   cyl(0,y+.013,0,.39,.025,steel,enamel);
   cyl(0,y+.066,0,.208,.106,brass,enamel);
   ball(0,y+.232,0,.292,.32,.292,brass,enamel);
   for(const [h,w] of [[.115,.239],[.335,.292],[.37,.246],[.427,.118]])cyl(0,y+h,0,w,.034,brass,enamel);
   for(const s of [-1,1]){
    for(const H of [.208,.28])bar(s*.12,y+H,0,s*.197,y+H,0,.019,brass);
    bar(s*.197,y+.192,0,s*.197,y+.296,0,.031,ink);
    ball(s*.08,y+.391,0,.036,.045,.036,ink);
   }
   bar(0,y+.182,.109,0,y+.182,.219,.029,brass);
   cyl(0,y+.178,.21,.03,.096,brass);
   bar(-.046,y+.23,.21,.046,y+.23,.21,.017,ink);
   cyl(0,y+.408,0,.078,.073,brass);
  });
 });
}

function rotaryPhone(x,y,z){
 loose('phone',()=>{
  local(x,z,-.19,()=>{
   const c=home.gran?0x43332a:home.deep;
   soft(0,y+.053,0,.23,.106,.219,c,enamel);
   cyl(0,y+.113,.034,.129,.014,steel);
   cyl(0,y+.122,.034,.057,.006,china);
   cyl(0,y+.126,.034,.038,.003,0xd7c393);
   for(let j=0;j<3;j++)box(0,y+.128,.026+j*.008,.024,.002,.003,ink);
   bar(.039,y+.13,.066,.065,y+.132,.079,.011,steel);
   for(let i=0;i<10;i++)cyl(.049*Math.cos(.55*i),y+.123,.034+.049*Math.sin(.55*i),.016,.005,ink);
   movingParts(phoneControl(y),()=>{
   for(const s of [-1,1]){
    cyl(.104*s,y+.13,-.061,.074,.061,c,enamel);
    cyl(.104*s,y+.102,-.061,.083,.012,ink,enamel);
    for(let j=0;j<6;j++)cyl(.104*s+.02*Math.cos(j),y+.095,-.061+.02*Math.sin(j),.006,.003,steel);
    bar(.104*s,y+.157,-.061,.056*s,y+.18,-.061,.04,c,enamel);
   }
   bar(-.06,y+.18,-.061,.06,y+.18,-.061,.039,c,enamel);
   },(m,u)=>m.makeTranslation(0,.176*u,0));
   for(let i=0;i<10;i++)ring(-.143,y+.019,-.05+i*.012,.029,.029,ink);
  });
 });
}

function valveRadio(x,y,z){
 loose('radio',()=>{
  local(x,z,0,()=>{
   soft(0,y+.153,0,.562,.302,.216,timber);
   box(0,y+.187,.109,.503,.171,.011,0xb89668,textile);
   for(let i=-9;i<=9;i++)box(i*.026,y+.187,.117,.006,.173,.006,0x56352a);
   box(0,y+.067,.114,.331,.056,.009,0x30332b);
   for(let i=-10;i<=10;i++)box(i*.015,y+.072,.121,.003,i%5?.016:.035,.004,0xf6d298);
   for(const s of [-1,1]){
    box(0,y+.187+s*.087,.12,.513,.007,.008,brass);
    cyl(s*.216,y+.066,.148,.054,.021,brass,enamel,Q);
    box(s*.194,y+.007,0,.082,.014,.145,ink);
   }
   radioControl(0,y+.153,.129);
   box(.053,y+.066,.125,.005,.041,.004,rust);
   for(const s of [-1,1])bar(s*.216,y+.066,.107,s*.216,y+.066,.153,.056,china);
  });
 });
}

function nestingDolls(x,y,z){
 for(let i=0;i<3;i++){
  const X=x+i*.11,h=.208-i*.037,c=[0x9e2619,home.accent,0x215758][i];
  loose('doll',()=>{
   ball(X,y+h*.34,z,h*.52,h*.68,h*.52,c,enamel);
   ball(X,y+h*.74,z,h*.448,h*.5,h*.448,c,enamel);
   ball(X,y+h*.75,z+h*.173,h*.29,h*.308,h*.123,0xffdb9c);
   for(let s of [-1,1])ball(X+s*h*.054,y+h*.77,z+h*.232,.007,.008,.005,ink);
   ball(X,y+h*.341,z+h*.244,h*.175,h*.167,h*.04,0xf6b535);
   ring(X,y+h*.14,z,h*.409,h*.409,brass,Q);
   for(let j=0;j<6;j++)ball(X+h*.106*Math.sin(j*PI/3),y+h*(.34+.1*Math.cos(j*PI/3)),z+h*.233,h*.074,h*.071,h*.047,china);
   ring(X,y+h*.521,z,h*.454,h*.454,brass,Q);
  });
 }
}

// A two-part sideboard with a mirrored back, china, and a sliding glass frame.
function chinaHutch(x,z,a){
 local(x,z,a,()=>{
  cabinet(home.r,0,0,1.31,1.02);
  box(0,1.54,-.205,1.31,1.05,.055,0x56605d,enamel);
  apartmentMirror(0,1.54,-.173,1.19,.97);
  for(const s of [-1,1])box(s*.63,1.538,0,.057,1.052,.45,timber,millwork);
  for(const h of [1.046,1.398,1.725,2.067])box(0,h,0,1.317,.036,.475,timber,millwork);
  for(const X of [-.577,0,.577])box(X,1.56,.226,.018,.994,.016,home.handle);
  for(let j=0;j<3;j++){
   const X=(j-1)*.36;
   loose('plate',()=>{
    bar(X,1.57,-.16,X,1.57,-.119,.267,china);
    ring(X,1.57,-.111,.222,.222,home.deep);
   });
   mug(X,1.417,.106,china);
  }
  for(let j=-2;j<=2;j++){
   const X=j*.202;
   loose('glass',()=>{
    cyl(X,1.751,0,.101,.014,steel,enamel);
    cyl(X,1.805,0,.014,.1,china);
    put(bowlForm,enamel,0xbcced3,X,1.844,0,.123,.123,.123);
    ring(X,1.965,0,.12,.12,brass,Q);
   });
  }
  teapot(-.317,1.066,0);nestingDolls(.184,1.066,.061);
 });
}

function sofaWall(x,z,a){
 local(x,z,a,()=>{
  couch(0,0);
  if(home.hanging)face(0,1.608,-.522,2.93,1.49,whiteC,home.tapestry);
  else if(home.suite===1){
   for(let j=-1;j<2;j++)framePrint(.679*j,1.72,-.522,.591,.768,(home.art+j+8)%8);
  }else framePrint(0,1.714,-.522,1.67,.837,home.art);
 });
}

function workCorner(x,z,a,theme=home.theme){
 local(x,z,a,()=>{
  table(0,0,1.75,.71,.744);
  if(theme==='gardener'){
   for(let j=-1;j<=1;j++)plant(j*.535,0,.789);
  }else{
   pastime(0,.79,0,theme);
   if(theme==='music'||theme==='radio'){
    for(let s of [-1,1]){
     loose('speaker',()=>{
      soft(s*.694,.987,-.083,.235,.391,.221,home.deep);
      bar(s*.694,.957,.027,s*.694,.957,.053,.141,ink);
      ring(s*.694,.957,.054,.157,.157,steel);
      ball(s*.694,.957,.055,.053,.053,.028,0x474440);
      for(const dx of [-.087,.087])for(const y of [.823,1.147])bar(s*.694+dx,y,.026,s*.694+dx,y,.033,.011,steel);
      bar(s*.694,1.102,.027,s*.694,1.102,.053,.072,steel);
     });
    }
   }else{
    lampStand(.673,.79,-.077,.56);
    if(theme!=='tea')chair(.063,.666,PI);
   }
  }
 });
}

// Long walls have two possible seating axes. The centre strip is circulation
// space from the entry to the window. All tables sit outside it.
function livingRoom(){
 const n=home.layout;
 floor(.65,.02,-2.03,3.04,3.53,whiteC,rug);
 if(n>=4){
  sofaWall(-.58,-4.356,0);
  tv(-.948,.552,1.046,PI);
  local(2.861,-1.778,-Q,()=>{
   cabinet(home.r,0,0,1.39,2.14,true);
   if(n===4)chinaHutch(1.412,0,0);
   else cabinet(home.r,1.446,0,1.39,2.14);
  });
  if(n===4)workCorner(2.024,-3.987,0);
  else{
   chair(2.08,-3.62,-.52);lampStand(2.806,0,-3.877);
   table(1.326,-3.977,.593,.57,.566);
   stack(1.337,.612,-4.081,2);mug(1.241,.612,-3.835);
  }
  framePrint(-1.88,1.66,-1.924,1.345,.803,home.art,Q);
  return;
 }
 const side=n%2===0?1:-1,z=n<2?-2.02:-1.478;
 const wallX=.66-side*2.013,screenX=.66+side*2.183;
 sofaWall(wallX,z,side*Q);
 local(screenX,z,-side*Q,()=>{
  tv(0,0,1.02);
  cabinet(home.r,-side*1.194,0,.976,2.047,n<2);
  if(n<2)chinaHutch(side*1.371,0,0);
  else{
   soft(0,1.776,0,1.299,.054,.428,timber);
   nestingDolls(-.434,1.805,0);
   framePrint(.282,1.991,.011,.252,.369,8);
  }
 });
 workCorner(-.68,-4.343,0);
 framePrint(-.68,1.731,-4.874,1.378,.744,(home.art+3)%8);
 if(n<2)lampStand(wallX,0,-.441);
 else{
  chair(2.065,-3.904,-.56);
  lampStand(2.771,0,-4.004);
 }
}

function studioRoom(){
 const n=home.layout;
 floor(.53,.02,-1.001,2.73,2.941,whiteC,rug);
 // Retain the player's back-left bed, and the TV opposite the sofa.
 if(n===0){
  bed(-1.031,-3.718,1.456);
  sofaWall(-1.353,-1.267,Q);
  tv(2.831,-1.326,1.05,-Q);
  workCorner(-1.421,1.342,Q);
  framePrint(-1.881,1.653,1.344,.671,.886,home.own?11:home.art,Q);
  table(.079,-3.991,.593,.537,.515);
  lampStand(.107,.561,-4.095,.57);
  journal(-.017,.562,-3.89,15,.05);
  if(home.own){
   local(2.826,-2.695,-Q,()=>cabinet(home.r,0,0,1.277,2.019,true));
   local(-1.414,1.929,Q,()=>valveRadio(0,.79,0));
  }
 }else if(n===1){
  bed(-1.036,-3.696,1.316);
  local(-1.534,-1.278,Q,()=>tv(0,0,1.072));
  local(2.76,-1.366,-Q,()=>couch(0,0));
  chinaHutch(-1.536,.366,Q);
  workCorner(-1.441,2.502,Q);
 }else{
  sofaWall(-.58,-4.356,0);
  bed(-1.131,1.827,1.212);
  tv(-1.201,-.171,.943,PI-.69);
  workCorner(-1.449,-2.085,Q);
  lampStand(.978,0,-4.049);
 }
 if(n!==2)framePrint(-.725,1.626,-4.874,1.399,.733,home.art);
}

function furnishBedroom(A,x,j){
 const layout=seed(A.signature,j,'bedroom')%4;
 const double=layout===0&&A.floorplan!=='kommunalka';
 const foot=layout===2;
 const shelf=layout===1;
 const bedZ=foot?-1.138:-3.244;
 bed(x-1.144,bedZ,double?1.493:1.074);
 local(x-1.129,foot?-4.448:.521,foot?0:PI,()=>cabinet(home.r,0,0,1.519,2.104));
 floor(x+.31,.019,-1.813,2.273,2.897,whiteC,finish('rug',12+(home.carpet+j+1)%6));
 if(home.quiet)return;
 const X=x-.027;
 table(X,bedZ-.713,.548,.526,.492);
 lampStand(X,.538,bedZ-.743,.542);
 framePrint(x-2.012,1.653,bedZ,1.036,.735,(home.art+j)%8,Q);
 if(shelf){
  local(x+1.696,-1.587,-Q,()=>cabinet(home.r,0,0,1.792,2.065,true));
  chair(x+1.241,-3.491,-.403);
  table(x+.538,-3.977,.49,.5,.544);stack(x+.537,.59,-3.977);
 }else if(layout===3){
  workCorner(x+1.552,-1.953,-Q,'study');
  framePrint(x+2.013,1.678,-1.939,.608,.826,11,-Q);
 }else{
  table(x+1.117,-3.916,1.367,.756);
  chair(x+1.106,-3.202,PI);
  pastime(x+1.137,.836,-3.902,foot?'photography':'study');
  local(x+2.015,-1.824,-Q,()=>{
   framePrint(-.296,1.657,0,.521,.688,9);
   framePrint(.296,1.657,0,.521,.688,8);
  });
 }
}

function furnishEntry(A,plan){
 if(home.quiet)return;
 // Leave the entire cross-hall clear. Large flats use the recessed back wall.
 if(plan===2||plan===3){
  local(-3.287,5.047,PI,()=>cabinet(home.r,0,0,1.929,2.131));
  if(plan===3)workCorner(-7.639,4.939,PI,'study');
 }
 if(A.era==='hoarder'){
  for(let i=0;i<6;i++){
   const x=-1.52+i%2*.505,y=.214+Math.floor(i/2)*.423;
   box(x,y,5.11,.479,.42,.487,0xab8763);
   box(x,y,4.861,.08,.421,.009,0xe3c798);
  }
  solid(-1.268,5.11,1,.49);
 }else if(home.own||home.gran||A.signature%3===0){
  local(-1.321,5.078,PI,()=>{
   table(0,0,.994,.497,.718);
   rotaryPhone(.211,.765,0);
   journal(-.182,.765,0,15,.054);
   framePrint(0,1.586,-.301,.637,.789,home.gran?8:home.art);
  });
 }else{
  framePrint(-1.321,1.62,5.375,.687,.834,home.art,PI);
 }
}
