// The town is batched before the title screen. Cull only the two alternative
// facades by mode, including their sun shadows and mirror copies.
const GARAGE_BLOCK=23;
let ivanDoor,garageShell;
const bayHalf=4.49;
function garageParked(){
 if(selectedMode!=='free'||driving)return false;
 const b=ownCar.bounds;
 return b.l>=garageShell.r&&b.r<=garageShell.r+2*bayHalf&&b.b>=garageShell.b&&b.f<=garageShell.f-1.4;
}
function garageRow(b){
 const w=b.width,green=0x30514e,cream=0xe6d6ad,red=0x973528;
 zone(b.x,b.z,w*.6,2);origin(b.x,b.z,b.a);group.mode='free';
 // The middle pair of shutters opens onto one drive-in repair bay.
 const side=w/2-bayHalf;
 box(0,1.98,-5.3,2*bayHalf,3.96,1.4,cream,panels);
 box(0,.82,-4.58,2*bayHalf,1.64,.04,green);
 sign(0,2.1,-4.54,2,.61,'СТОП','#90291f','#fff1c5');
 box(0,.08,.7,2*bayHalf,.16,10.6,0x706f65);
 box(0,.07,8.7,2*bayHalf,.14,5.4,0x888780,panels);
 box(0,.17,-3.95,6.6,.02,.15,0xf4bc53);
 for(const s of [-1,1]){
  box(s*(bayHalf+side/2),1.98,-1.52,side,3.96,8.96,0x966750,panels);
  box(s*(bayHalf+.23),1.53,4.47,.46,3.06,3.06,0xa46e53,panels);
  box(s*bayHalf,.82,.7,.04,1.64,10.6,green);
  for(let j=0;j<9;j++)box(s*(bayHalf+.23),.3+j*.31,6.03,.46,.31,.05,j%2?0x292b27:0xf4bc53);
  box(s*3.25,.17,.94,.1,.02,9.86,0xf4bc53);
  box(s*2.7,3.83,.7,.24,.1,6.8,0xffedc4,bulb);
  for(let j=0;j<4;j++)cyl(s*3.99,.29+j*.24,-3.95,.83,.238,0x252326);
 }
 sign(0,3.56,6.04,5,.72,'↓   РЕМЗОНА   ↓','#30514e','#fff1c5');
 box(0,4.06,0,w+.54,.22,12.58,metal);
 box(0,4.24,0,w+.61,.19,12.66,0xe5e5e3,snow);
 box(0,3.51,5.9,w,.92,.21,cream,panels);
 box(0,3.11,6.04,w,.14,.12,red);
 ao(0,0,w*1.35,22);
 for(let i=0;i<8;i++){
  if(i===3||i===4)continue;
  const x=(i-3.5)*w/8;
  local(x,0,0,()=>{
   for(const s of [-1,1])box(s*(w/16-.23),1.53,4.47,.46,3.06,3.06,0xa46e53,panels);
   if(i===1){
    // Recessed service window. The counter ends at the original wall collider.
    box(0,.085,4.46,4.1,.17,3.08,0x7f7a6e);
    box(0,1.58,3.01,4.12,2.88,.12,green,panels);
    box(0,2.92,4.37,2.6,.068,.19,0xffe6ad,bulb);
    box(0,.58,5.66,4.07,.91,.64,green,panels);
    box(0,1.065,5.66,4.16,.093,.72,wood);
    sign(0,.69,6.002,1.45,.37,'ИВАН   •   23','#e4d7ae','#302d29');
    box(0,3.57,7.44,5.08,.87,.15,green);
    sign(0,3.57,7.526,4.92,.74,'АВТОСЕРВИС','#90291f','#fff1c5');
    box(0,3.06,6.73,5.12,.13,1.6,green);
    box(0,3.145,6.73,5.16,.07,1.63,0xecebef,snow);
    box(0,2.958,6.83,2.2,.06,.15,0xffe6ad,bulb);
    for(const s of [-1,1]){
     box(1.54*s,1.46,3.24,.82,2.57,.42,metal);
     for(let j=0;j<4;j++){
      box(1.54*s,.62+j*.51,3.52,.88,.045,.58,wood);
      for(let k=-1;k<=1;k++){
       const X=1.54*s+k*.25,Y=.8+j*.51;
       cyl(X,Y,3.57,.18,.31,[red,green,cream][1+k]);cyl(X,Y+.17,3.57,.11,.04,metal);
      }
     }
    }
    for(let i=-5;i<=5;i++){
     const X=i*.18,h=1.66+.055*Math.abs(i);
     bar(X,h,3.158,X,2.32,3.158,.048,0xcacac2);
     ring(X,2.32,3.16,.125,.125,0xcacac2);
    }
    for(let j=0;j<4;j++)cyl(-1.48,.29+j*.24,4.94,.83,.238,0x252326);
    box(1.38,1.29,5.64,.74,.36,.38,red);
    box(1.38,1.37,5.64,.762,.048,.397,metal);
    box(1.38,1.495,5.64,.32,.067,.067,metal);
    for(let j=0;j<3;j++)cyl(-1.32+j*.18,1.207,5.63,.118,.185,0xb9975a);
    return;
   }
   const col=[green,red,0x536874,0x763e36,0x526455][i%5];
   for(const s of [-1,1]){
    box(s,1.54,5.82,1.98,3,.19,col,panels);
    for(const y of [.35,2.66])box(s, y,5.94,1.96,.073,.043,metal);
    bar(s*.07,.39,5.94,s*1.93,2.63,5.94,.068,metal);
    box(.17*s,1.38,6,.06,.26,.08,metal);
   }
   sign(0,2.31,5.98,.63,.36,'0'+(i+1),'#293331','#f0e2bc');
   if(i===5)sign(0,3.55,6.03,4.35,.67,'←  ГАРАЖ  23','#90291f','#fff1c5');
   if(i===5)ball(-.83,2.83,6.68,.37,.22,.35,0xffdb9c,bulb);
  });
 }
 for(const s of [-1,1]){
  sign(s*(w*.5+.02),2.71,0,6.6,1.15,'ГАРАЖ   № 23','#90291f','#fff1c5',s*Q);
 }
 sign(0,2.86,-6.02,6.6,1.15,'ГАРАЖ   № 23','#90291f','#fff1c5',PI);
}
function openGarageLot(){
 // Split only the Free Roam footprint. Block 23 faces north.
 const shell={...garageShell},x=(shell.l+shell.r)/2;
 garageShell.r=x-bayHalf;
 town.boxes.push({...shell,l:x+bayHalf},{...shell,l:x-bayHalf,r:x+bayHalf,b:shell.f-1.4});
 // Clear the snow bank across the driveway and shop floor.
 for(let z=shell.b-6;z<=shell.f;z++)heights.fill(0,landIndex(x-5,z),landIndex(x+6,z));
 U.snowField.value.needsUpdate=true;
 approaches.push(rectangle(x-bayHalf,shell.b-5.4,x+bayHalf,shell.b));
 town.lights.push({site:sitesById.get(GARAGE_BLOCK),x,z:shell.b+5,y:3.3,s:8});
 // Leave door IDs intact for the town's precomputed pedestrian routes.
 ivanDoor=town.doors.find(d=>d.id===GARAGE_BLOCK+':1');
 ivanDoor.x+=.825; // Centre of the second bay, just east of the old entrance.
 ivanDoor.type='ivan';
 town.doors.find(d=>d.id===GARAGE_BLOCK+':2').type='shutter';
 town.lights.push({site:sitesById.get(GARAGE_BLOCK),x:ivanDoor.x,z:ivanDoor.z+2.2,y:2.55,s:6});
}
