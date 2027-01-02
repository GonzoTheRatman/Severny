// Water is batched with the fixture. The leading edge falls from the spout,
// then the tail drains to the basin when the handle is turned back.
function waterControl(x,y,z,end,shower=false){
 const d=houseControl(x,shower?1.84:y,z,shower?.39:.226,
  shower?['Включить душ','Start shower']:['Открыть кран','Turn tap on'],
  shower?['Выключить душ','Stop shower']:['Закрыть кран','Turn tap off']);
 d.needsWater=true;
 d.rate=shower?2.45:4;d.continuous=true;
 d.fx=shower?'shower':'tap';
 d.play=()=>{if(!fxPlay(d.on?'switch':'tapOff',.76,d.point))pulse('noise',0,0,1100,.065,.16)};
 d.loop=v=>pulse('noise',0,0,shower?4100:2300,v*(shower?.14:.093),.52);
 const h=y-end,drift=shower?-.29:0,spread=shower?.205:.013;
 const hide=m=>m.makeTranslation(0,-50,0);
 const r=rng('spray',x,z);
 if(shower){
  d.switchPoint=new V(x,1.08,5.23);
  d.available=()=>player.x>6.56||inside.showerScreen.t<.38;
  bar(x-.19,1.06,5.29,x+.19,1.06,5.29,.073,steel);
  for(const s of [-1,1]){
   bar(x+s*.146,1.06,5.29,x+s*.146,1.06,5.21,.06,steel);
   movingParts(d,()=>{
    box(x+s*.146,1.06,5.2,.121,.026,.035,china);
    ball(x+s*.146,1.06,5.175,.031,.031,.015,s<0?0xab4636:0x426a91);
   },pivotMotion(new V(x+s*.146,1.06,5.2),new V(0,0,1),-1.28));
  }
 }
 // The central stream narrows with pressure. Thin highlights fall at
 // staggered phases so the shower reads as separate jets even up close.
 movingParts(d,()=>{
  const n=shower?16:1;
  for(let i=0;i<n;i++){
   const a=i*2.4,radius=shower?.062*Math.sqrt((i+.5)/n):0;
   const X=Math.cos(a)*radius,Z=Math.sin(a)*radius;
   bar(x+X,y,z+Z,x+X*3.1,end,z+Z*3.1+drift,shower?.0038:.021,i%2?0xa9d2dc:0x82b9c9,enamel);
  }
 },(m,u)=>{
  if(u<=0)return hide(m);
  const length=d.on?u*u:u*(2-u),w=shower?1:Math.sqrt(u)*(.95+.05*Math.sin(d.flow*37));
  return m.makeScale(w,length,w).setPosition(x*(1-w),(d.on?y:end)*(1-length),z*(1-w)+drift*(1-length)*(d.on?0:1));
 });
 const count=shower?16:5;
 for(let j=0;j<count;j++){
  const a=j*2.4,radius=spread*(.32+.66*r()),phase=r(),speed=shower?1.89+r()*.46:5+r();
  const dx=Math.cos(a)*radius,dz=Math.sin(a)*radius;
  movingParts(d,()=>{
   const w=shower?.009:.013;
   ball(0,0,0,w,shower?.086:.036,w,0xe3fbff,enamel);
  },(m,u)=>{
   const t=(phase+d.flow*speed)%1,f=t*(.34+.66*t);
   if(!u||t>u)return hide(m);
   return m.makeScale(1,.34+t,1).setPosition(x+dx*(.3+.7*t),y-h*f,z+dz*(.3+.7*t)+drift*f);
  });
 }
 for(let i=0;i<6;i++){
  const a=i*2.4,speed=3+r()*1.7,phase=r();
  movingParts(d,()=>{
   for(let j=0;j<(shower?4:2);j++){
    const angle=a+j*1.72;
    const radius=shower?spread:.059;
    ball(Math.cos(angle)*radius,0,Math.sin(angle)*radius,.011,.018,.011,0xc3ebee,enamel);
   }
  },(m,u)=>{
   if((u<.88&&d.on)||!u)return hide(m);
   const p=(phase+d.flow*speed)%1,scale=.52+.73*p;
   return m.makeScale(scale,1,scale).setPosition(x,end+.012+(shower?.32:.126)*p*(1-p),z+drift);
  });
 }
 for(let i=0;i<2;i++)movingParts(d,()=>ring(0,0,0,1,1,0x93bac1,Q),(m,u)=>{
  if(!u||d.on&&u<.91)return hide(m);
  const t=(i*.5+d.flow*1.53)%1,w=.031+t*(shower?.48:.189);
  return m.makeScale(w,.053,w).setPosition(x,end+.004,z+drift);
 });
 return d;
}
