await loading('Интерьеры',.418);
// 08 · Interior gen. Geometry belongs to the current address. Finishes are shared.
const finishCache=new Map();
const finishSets={plaster:1,decay:1,skim:1,tile:1,wood:1,parquet:1,lino:1,paper:5,runner:3,rug:18};
const finishPixels=navigator.deviceMemory<=4?512:768;
function finish(kind,s=0){
 const key=kind+':'+s,cached=finishCache.get(key);
 if(cached)return cached;
 const r=rng(kind,s);
 const tex=paint(finishPixels,finishPixels,g=>{
  const w=384,h=384;
  g.scale(finishPixels/w,finishPixels/h);
  rect(g,'#f1eada',0,0,w,h);
  if(kind==='tile'||kind==='lino'){
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const x=i*64,y=j*64;
    rect(g,'#887e70',x,y,64,64);
    rect(g,(i+j)%2&&kind==='lino'?'#ad8760':'#deddd3',x+1,y+1,62,62);
    line(g,'#fff9',.95,x+1,y+62,x+1,y+1,x+62,y+1);
    if(kind==='lino')dot(g,'#663d3055',i*64+32,j*64+32,15);
   }
  }else if(kind==='parquet'){
   rect(g,'#62391e',0,0,w,h);
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    g.save();g.translate(32+i*64,32+j*64);
    if((i+j)%2)g.rotate(Q);
    for(let k=-32;k<32;k+=16){
     rect(g,pick(r,['#b88050','#ce9e6d','#ce975e','#c38e5d']),k+.4,-31.6,15.2,63.2);
     for(let l=0;l<11;l++){
      const x=k+1+r()*13;
      line(g,l%2?'#643a282b':'#f9d29b4d',.7,x,-31,x+r()*1.8,0,x,31);
     }
    }
    g.restore();
   }
  }else if(kind==='wood'){
   for(let i=0;i<12;i++){
    rect(g,i%2?'#cba780':'#bd946a',i*32,0,31,h);
    rect(g,'#66452b',i*32,r()*h,32,1);
   }
   for(let j=0;j<1440;j++){
    const X=r()*w,Y=r()*h,L=10+r()*88;
    line(g,j%2?'#70471c32':'#edc79b42',.55,X,Y,X+.82,Y+L*.49,X,Y+L);
   }
  }else if(kind==='paper'){
   for(let x=24;x<w;x+=48)for(let y=32;y<h;y+=64){
    const c='#7b4c3a3b';
    if(s%5===0){
     rect(g,c,x-15,y-32,19,64);rect(g,c,x+11,y-32,1,64);
    }else if(s%5===1){
     line(g,c,1.8,x-24,y,x,y-32,x+24,y,x,y+32,x-24,y);dot(g,c,x,y,3);
    }else if(s%5===3){
     for(const i of [-1,1]){
      line(g,'#71544157',1.3,x+i*4,y-32,x+i*4,y-12,x+i*15,y,x+i*4,y+12,x+i*4,y+32);
      dot(g,'#906d4559',x+i*15,y,2.4);
     }
     rect(g,'#87623a4c',x-4,y-4,8,8);
    }else if(s%5===4){
     for(let k=0;k<4;k++){
      g.save();g.translate(x,y);g.rotate(k*Q);
      g.fillStyle=k%2?'#864d4040':'#52644344';
      g.beginPath();g.ellipse(6,7,5,11,-.74,0,TAU);g.fill();g.restore();
     }
     dot(g,'#87542b80',x,y,3);
    }else{
     const X=x+(y%128===32?-6:6);
     line(g,'#4e674354',1,x,y-32,X,y,x,y+32);
     for(let k=0;k<5;k++){
      g.save();g.translate(X,y);g.rotate(k*TAU/5);
      g.fillStyle=s%5===2?'#925e533e':'#8c715742';g.beginPath();g.ellipse(0,6,3,6,0,0,TAU);g.fill();g.restore();
     }
     for(const i of [-1,1]){g.fillStyle='#66784c4a';g.beginPath();g.ellipse(X+6*i,y+16*i,3,8,.78,0,TAU);g.fill()}
     dot(g,'#9b682a99',X,y,2);
    }
   }
  }else if(kind==='runner'){
   const stripe=['#773733','#39575b','#82633d'][s];
   rect(g,stripe,0,0,w,h);
   for(let x=0;x<w;x+=32){
    rect(g,'#e1b578',x+2,0,3,h);rect(g,'#331e29',x+11,0,7,h);
    rect(g,'#f1cb88',x+22,0,1.3,h);
   }
   for(let y=0;y<h;y+=4)rect(g,'#fff3',0,y,w,1);
  }else if(kind==='rug'){
   // Woven border, vine band and a repeated eight-point rosette.
   const [field,edge,leaf,thread]=[
    ['#883631','#372934','#c39860','#f1dcaf'],['#355459','#203542','#b76c45','#ead6a4'],
    ['#784635','#442730','#ce9872','#fff0c1'],['#837054','#525744','#b8a985','#eadfc2'],
    ['#a04c23','#39292d','#db9d55','#efe1be'],['#622d42','#302737','#a67b60','#ebc999']
   ][s%6];
   const band=(n,k,col)=>{g.strokeStyle=col;g.lineWidth=k;g.strokeRect(n,n,w-n*2,h-n*2)};
   rect(g,field,0,0,w,h);
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    const x=48+j*96,y=48+k*96;
    for(let b=0;b<8;b++){
     const a=b*PI/4;
     line(g,edge,5,x,y,x+51*Math.cos(a),y+51*Math.sin(a));
     line(g,leaf,1.3,x,y,x+51*Math.cos(a),y+51*Math.sin(a));
    }
   }
   function rosette(x,y,d){
    for(let i=0;i<8;i++){
     g.save();g.translate(x,y);g.rotate(i*PI/4);
     g.fillStyle=i%2?edge:leaf;g.strokeStyle=thread;g.lineWidth=.85;
     g.beginPath();g.moveTo(0,0);g.lineTo(d*.21,d*.52);g.lineTo(0,d);g.lineTo(-d*.21,d*.52);g.closePath();g.fill();g.stroke();
     dot(g,field,0,d*.64,d*.068);g.restore();
    }
    dot(g,thread,x,y,d*.222);dot(g,edge,x,y,d*.166);dot(g,leaf,x,y,d*.095);
   }
   if(s>=18){
    rect(g,'#d3c7b1',0,0,w,h);
    for(let j=-4;j<5;j++)for(let k of [-1,1])line(g,j%2?edge:leaf,2,j*91,0,j*91+k*384,384);
    band(12,5,edge);band(18,2,leaf);
   }else if(s>=6){
    // Stepped diamonds or a finer all-over motif for the floor.
    rect(g,field,0,0,w,h);
    const count=s>=12?5:3,step=310/count;
    for(let i=0;i<count;i++)for(let j=0;j<count;j++){
     const x=37+(i+.5)*step,y=37+(j+.5)*step;
     for(let t=0;t<3;t++){
      const d=step*(.49-.066*t);
      line(g,[edge,leaf,thread][t],t?1.7:5,x,y-d,x+d,y,x,y+d,x-d,y,x,y-d);
     }
     rosette(x,y,step*.23);
     if(i&&j)rosette(x-step/2,y-step/2,step*.177);
    }
    band(16,31,edge);band(5,2,leaf);band(28,2,thread);band(34,3,edge);
    for(let k=17;k<380;k+=14)for(let t of [16,368]){rosette(k,t,7);rosette(t,k,7)}
   }else{
    for(let x=72;x<=312;x+=48)for(let y=72;y<=312;y+=48)rosette(x,y,21);
    dot(g,edge,192,192,78);dot(g,field,192,192,71);rosette(192,192,69);
    band(19,38,edge);band(8,3,leaf);band(33,2,thread);band(40,5,edge);band(42,1,thread);
    for(let j=20;j<378;j+=19)for(let t of [20,364]){rosette(j,t,9);rosette(t,j,9)}
   }
   for(let n=0;n<384;n++)rect(g,n%2?'#ffffff1d':'#4223101e',0,n,w,.65);
  }else if(kind==='skim'){
   rect(g,'#f0efe9',0,0,w,h);
   for(let j=0;j<320;j++)dot(g,'#6d635b04',r()*w,r()*h,r()*17);
  }else stains(g,r,w,h,kind==='decay'?225:42);
  grain(g,r,30);
 });
 const type=['wood','parquet','lino','tile'].includes(kind)?'FLOORING':'WALL';
 const m=material(tex,type);
 finishCache.set(key,m);
 return m;
}
function wall(x,z,w,d,h,c,m,y=0){
 box(x,y+h/2,z,w,h,d,c,m);solid(x,z,w,d,y,h);
}
function stairwell(b,e){
 const r=rng('stair',b.id,e),H=b.level,F=b.floors,top=H*F;
 const p=entryStyle(b),paint=p.lower,plaster=landingMaterial(b.decay>.68?'worn':'lime');
 const steps=landingMaterial('stone'),paving=p.tiles?landingMaterial('ceramic'):steps;
 zone(0,0,top+15);
 inside.treads=[];
 function flight(f,y){
   box(0,y+H/2-.095,-3.85,4,.17,3.3,0xd4cdbc,plaster);
   floor(0,y+H/2,-3.85,4,3.3,0xbdb6a9,paving,1.56,1.287);
   face(0,y+H/2+.675,-5.41,4,1.35,paint,plaster);
   if(p.stripe)for(const s of [-1,1])box(s*1.57,y+H/2+1.35,-5.384,.82,.044,.032,p.trim);
   inside.treads.push({l:-2,r:2,b:-5.5,f:-2.2,y:y+H/2-.18,top:y+H/2});
   if(f<0){
    sign(0,y+H/2+1.48,-5.36,1.72,.35,f===-1?'−1   КЛАДОВЫЕ':'−2   ТЕПЛОУЗЕЛ','#294442','#fff3ce');
    cellarLamp(0,y+H/2+2.34,-3.95);
   }else{
   face(0,y+H*.5+1.45,-5.39,2.3,1.46,whiteC,glass,0,2,2);
   light(0,y+H*.5+1,-4.88,-4);
   }
   for(let k=0;k<2;k++){
    const s=k?1:-1,x=s*1.045;
    for(let i=0;i<10;i++){
     let z=1.5-(i+.5)*.37,Y=y+H*(k?1-(i+.5)/20:(i+.5)/20);
     inside.treads.push({l:x-.935,r:x+.935,b:z-.188,f:z+.188,y:Y-.23,top:Y+.025});
     box(x,Y-.103,z,1.87,.25,.375,0xb8b3a9,steps);
     box(x,Y+.024,z-s*.146,1.865,.011,.061,0x847d71,steps);
     cyl(s*.13,Y+.45,z,.033,.95,p.trim);
    }
    bar(s*.13,y+(k?H:0)+.94,1.5,s*.13,y+H/2+.94,-2.2,.086,p.rail);
   }
   bar(-.13,y+H/2+.94,-2.2,.13,y+H/2+.94,-2.2,.086,p.rail);
   if(f>-2)bar(-.13,y+.94,1.5,.13,y+.94,1.5,.086,p.rail);
  }
 for(let f=-2;f<0;f++)flight(f,f*H);
 for(let f=0;f<F;f++){
  let y=f*H;
  for(let j=0;j<4;j++)local(0,0,j*Q,()=>{
   let w=j%2?11:8,z=j%2?4:5.5;
   if(j===2){
    wall(0,z,w,.16,H,p.upper,plaster,y);
    return;
   }
   wall(0,z,w,.16,1.35,paint,plaster,y);
   wall(0,z,w,.16,H-1.35,p.upper,plaster,y+1.35);
   if(p.stripe)box(0,y+1.36,z-.1,w,.046,.04,p.trim);
   box(0,y+.083,z-.107,w,.165,.062,p.trim);
  });
  box(0,y-.095,3.5,8,.19,4,0xc0b7a9,paving);
  box(0,y+H-.11,3.503,7.99,.2,3.994,0xe3ded1,plaster);
  cyl(0,y+H-.243,3.1,.377,.075,p.trim);
  ball(0,y+H-.31,3.1,.348,.183,.348,p.lamp,bulb);
  light(0,y+H-.49,3.1,5.7,.98,true);
  sign(2.99,y+1.89,5.37,.68,.49,f+1,'#e1d7bc','#2b3833',PI);
  for(let k=0;k<2;k++){
   let s=k?1:-1,A=apartment(b,e,f+1,k);
   local(s*3.86,3.56,-s*Q,()=>{
    box(0,y+1.09,0,1.39,2.18,.12,0x34251e);
    box(0,y+1.05,.076,1.18,2.1,.08,pick(r,[0x57362b,0x382629,0x434d52,0x936b46]),plaster);
    const matCol=pick(r,[0x723631,0x4b5143,0x85623e,0x343431]);
    box(0,y+.012,.51,1.04,.024,.645,matCol);
    for(const s of [-1,1])box(s*.418,y+.026,.51,.041,.005,.63,0xc8ab80);
    box(.796,y+1.44,.001,.114,.166,.064,0x362e28);
    ball(.796,y+1.44,.044,.068,.068,.054,0xe0d5aa);
    ball(0,y+1.425,.128,.052,.052,.03,0x191616);
    if(A.id===OWN_FLAT){
     ownDoorSkin(0,.133,0,y);
    }else sign(0,y+1.67,.126,.31,.16,A.num,'#302c22','#ffe9b2');
    ball(.44,y+1,.18,.13,.13,.18,0xc0a276);
    if(r()<.6)for(let j=0;j<5;j++)for(let i=0;i<4;i++)ball((i-1.5)*.28,y+.3+j*.29,.124,.036,.036,.02,0xc2a075);
    door(0,y,.27,0,'flat',A.id);
   });
   // Solid side shafts constrain movement to two half-flights.
   solid(2.93*s,-1.98,1.92,6.94,y,H);
   box(2.95*s,y+H/2,-1.975,1.96,H,6.95,p.upper,plaster);
   face(2.95*s,y+.675,1.504,1.992,1.35,paint,plaster);
   if(f<F-1)stairPaint(s,y,H,p,plaster);
   if(p.stripe)box(2.95*s,y+1.36,1.51,1.96,.046,.025,p.trim);
   box(2.95*s,y+.08,1.515,1.96,.16,.035,p.trim);
  }
  if(f<F-1)flight(f,y);
  if(f===0){
   box(0,1.13,5.32,1.68,2.26,.14,p.door);sign(0,1.8,5.23,.72,.24,'ВЫХОД','#225447',undefined,PI);
   door(0,0,5.07,PI,'exit',b.id);
  }else if(f===F-1){
   bar(-1.98,y+.95,1.56,.13,y+.95,1.56,.075,metal);
   bar(.13,y+.95,1.56,.13,y+.94,1.5,.075,metal);
   for(let j=0;j<7;j++)cyl(-.2-j*.27,y+.48,1.56,.045,.95,metal);
   solid(-1,1.53,1.94,.08,y,1);
  }
  if(f===1&&r()<.52){
   box(-2.87,y+.65,2.03,1.2,.46,.63,0x70383a);ball(-3.2,y+.91,2.03,.64,.65,.68,0x653038);
   for(let s of [-1,1])bar(-2.88+s*.4,y+.2,1.68,-2.88+s*.4,y+.2,2.38,.42,metal);
   solid(-2.87,2.03,1.29,.72,y,1.4);
  }
  if(b.floors>=9)liftLanding(b,y,f+1,p);
  landingDetails(b,e,f,y,p);
  if(r()<b.decay*.092)sign(-2.77,y+1.72,1.503,1.38,.46,'ЦОЙ ЖИВ','#577776','#272632');
 }
 // Close the dead ends only. Intermediate landings must permit both directions.
 const closure=H-H/40-.22;
 box(1.04,-2*H+closure/2,1.415,1.9,closure,.15,paint,plaster);
 box(0,-2*H-.13,-1.975,4,.26,6.95,0x868379,steps);
 solid(1.02,1.42,1.86,.14,-2*H,2.45);
 solid(0,-.35,.17,3.7,-2*H,top+2*H);
 box(0,top,0,8,.18,11,0xdfd7bf);
 cellarLevels(b,e,steps,plaster);
 if(hasLift(b))liftCabin(p);
}
function stairHeight(x,z,prev){
 const H=currentBlock.level,last=currentBlock.floors-1;
 if(prev<-1.5*H&&inside.tunnels?.some(t=>x>=t.bounds.l&&x<=t.bounds.r&&z>=t.bounds.b&&z<=t.bounds.f))return -2*H;
 if(z>=1.5)return Math.min(last,Math.max(-2,Math.round(prev/H)))*H;
 const t=sat((1.5-z)/3.7),offset=x<0?t*.5:1-t*.5;
 const f=Math.min(last-1,Math.max(-2,Math.round(prev/H-offset)));
 const y=(f+offset)*H;
 return Math.abs(y-prev)<.29?y:NaN;
}
// Occupant-specific arrangements occupy actual surfaces. Coordinates are local
// to the table, desk or sideboard, and the same home repeats on every visit.
function pastime(x,y,z,theme=home.theme){
 local(x,z,0,()=>{
  if(theme==='music'){
   loose('turntable',()=>{
    soft(0,y+.045,0,.443,.09,.347,home.deep);
    cyl(-.048,y+.099,0,.295,.021,ink);
    for(let j=0;j<4;j++)ring(-.048,y+.113,0,.198-j*.029,.198-j*.029,0x444243,Q);
    cyl(-.048,y+.115,0,.077,.009,0xb04625);
    cyl(-.048,y+.126,0,.011,.021,steel);
    cyl(.164,y+.118,-.121,.055,.04,steel);
    for(let j=0;j<3;j++)box(.123+j*.027,y+.096,.142,.019,.016,.027,j===0?rust:china);
    bar(.164,y+.14,-.121,.074,y+.133,.058,.013,steel);
    box(.077,y+.123,.06,.021,.027,.039,china);
   });
   journal(-.368,y,0,14,.118);
  }else if(theme==='photography'){
   loose('camera',()=>{
    soft(0,y+.087,0,.216,.144,.123,ink,enamel);
    box(0,y+.152,0,.216,.029,.125,steel);
    box(.038,y+.153,.065,.044,.02,.008,ink);
    box(.038,y+.155,.071,.034,.014,.005,0x67939a);
    for(const s of [-1,1]){
     cyl(s*.074,y+.174,0,.046,.017,steel,enamel);
     cyl(s*.074,y+.184,0,.032,.006,ink);
     ring(s*.102,y+.122,0,.025,.025,steel,0,Q);
    }
    cyl(.031,y+.174,.03,.021,.015,rust);
    for(const z of [.077,.107,.116])bar(0,y+.083,z,0,y+.083,z+.005,.12,steel);
    bar(0,y+.083,.066,0,y+.083,.131,.116,ink);
    bar(0,y+.083,.121,0,y+.083,.145,.081,steel);
    bar(0,y+.083,.141,0,y+.083,.15,.062,0x223340);
    ball(.012,y+.097,.149,.014,.009,.006,0xaabdc6);
   });
   for(let k=0;k<4;k++)local(-.245+k*.134,.061,(home.r()-.5)*.49,()=>put(quad,prints,whiteC,0,y+.002+k*.001,0,.155,.095,1,0,-Q,8+k%3));
  }else if(theme==='needlework'){
   loose('basket',()=>{
    put(bowlForm,millwork,0xab773d,0,y,0,.308,.162,.291);
    for(let j=0;j<4;j++)ball(.067*Math.cos(j*Q),y+.156,.067*Math.sin(j*Q),.121,.122,.127,j%2?home.sofa:home.accent,textile);
    for(let s of [-1,1])bar(0,y+.09,0,s*.175,y+.39,0,.008,steel);
   });
   loose('linen',()=>{
    pad(-.306,y+.028,0,.269,.061,.282,home.pale,plaid);
   });
  }else if(theme==='gardener'){
   vase(-.087,y,0,.239,home.deep);bottle(.21,y,-.021,.18,0x3e6047);
  }else if(theme==='radio'){
   valveRadio(0,y,-.07);
   journal(-.418,y,.012,13,-.11);
  }else if(theme==='chess'){
   loose('chess',()=>{
    box(0,y+.016,0,.49,.032,.49,timber);
    for(let j=0;j<8;j++)for(let i=0;i<8;i++){
     const X=(i-3.5)*.058,Z=(j-3.5)*.058;
     box(X,y+.034,Z,.058,.005,.058,(i+j)%2?0x60412b:0xe9cea0);
     if((j===0||j===7||j===1&&i%2||j===6&&i%2===0)){
      const col=j<2?ink:china,h=j===1||j===6?.045:.073;
      cyl(X,y+.041,Z,.038,.009,col);
      cyl(X,y+.04+h/2,Z,.017,h,col);
      ball(X,y+.04+h,Z,.032,.032,.032,col);
     }
    }
   });
  }else if(theme==='study'){
   journal(-.058,y,.01,15,-.085);
   loose('pen',()=>{
    local(.024,-.017,.89,()=>deskPen(0,y+.026,0,0x183145));
   });
   stack(.258,y,-.008,2,.07);
  }else{
   teapot(.102,y,-.04);mug(-.139,y,.061,home.deep);
   mug(.31,y,.053,china);journal(-.354,y,-.043,12,-.15);
  }
 });
}
function hall(A,plan){
 const r=home.r;
 // Entry mat, umbrella stand, coat rail and paired boots.
 floor(0,.026,4.876,1.237,.659,home.deep,textile,3,2);
 for(let j=0;j<6;j++)box(0,.028,4.621+j*.098,1.099,.003,.008,0xb09070);
 for(let s of [-1,1])box(s*.686,1.1,5.29,.087,2.231,.123,timber,millwork);
 box(0,2.23,5.29,1.461,.089,.129,timber,millwork);
 box(.49,1.028,5.245,.074,.214,.024,brass);
 bar(.487,1.041,5.207,.342,1.041,5.207,.027,brass);
 bar(0,1.592,5.301,0,1.592,5.269,.051,brass);
 if(!home.quiet){
  table(2.139,5.078,1.751,.541,.415);
  for(let j=0;j<3;j++)for(let s of [-1,1]){
   const X=1.583+j*.52+s*.093,Z=4.988+r()*.061,C=j===1?0x815e3e:0x363232;
   loose('boot',()=>{
    soft(X,.067,Z,.154,.118,.313,C,enamel,0,0,pillow);
    soft(X,.031,Z,.146,.039,.327,ink,enamel);
    cyl(X,.151,Z+.076,.139,j===0?.261:.146,C);
    for(let k=0;k<4;k++)bar(X-.038,.128,Z-.091+k*.019,X+.038,.128,Z-.091+k*.019,.006,home.pale);
    for(let k=0;k<5;k++)box(X,.013,Z-.116+k*.059,.137,.013,.019,ink);
   });
  }
  box(2.098,1.943,5.329,1.97,.183,.081,timber,millwork);
  soft(2.098,2.095,5.2,2.043,.061,.412,timber);
  for(let i=0;i<4;i++){
   let x=1.411+i*.452;
   bar(x,1.951,5.312,x,1.915,5.128,.021,brass);
   if(i===2||i===0&&home.full===1)continue;
   const C=[home.deep,0x3d474e,timber,home.sofa][i],len=.823+r()*.354;
   pad(x,1.835-len/2,5.158,.376,len,.156,C);
   pad(x,1.8,5.169,.303,.18,.219,C,textile,0,.21,pillow);
   for(let s of [-1,1])bar(x+s*.15,1.703,5.107,x+s*.204,1.058,5.028,.105,C,textile);
   for(let j=0;j<4;j++)ball(x,1.595-j*.152,5.06,.023,.023,.023,home.handle);
  }
  loose('hat',()=>{
   pad(1.69,2.224,5.212,.351,.198,.277,home.deep);
  });
  put(drape,hangingPlaid,home.accent,2.32,1.646,5.041,.168,.663,.41);
  if(home.own){
   // The shift pass hangs on the coat at the existing story target.
   for(const s of [-1,1])bar(1.863+s*.078,1.845,5.04,1.922,1.566,4.981,.008,0x743730);
   box(1.922,1.507,4.977,.151,.117,.012,0xf1dfbb);
   face(1.956,1.504,4.969,.052,.072,whiteC,prints,PI,8);
   for(let j=0;j<3;j++)box(1.892,1.533-j*.021,4.969,.054,.007,.004,j?ink:rust);
  }
 }
 if(plan!==0){
  // Visible from the front door. Key tray, family photographs and the mail.
  local(2.228,1.411,0,()=>{
   if(!home.quiet){
    table(0,0,1.498,.519,.769);
    hallDrawers();
    put(bowlForm,enamel,home.accent,.243,.814,.049,.223,.071,.18);
    journal(-.112,.815,.027,home.art%2?13:15,.141);
    vase(-.525,.816,0,.241,home.deep);
    framePrint(.542,1.001,-.07,.227,.332,8+home.art%3);
   }
   framePrint(.037,1.613,-.302,1.152,.757,home.art);
  });
  if(!home.quiet){
   framePrint(-1.302,1.714,1.108,.412,.527,8+home.art%3);
   framePrint(-.803,1.712,1.108,.381,.46,9);
   box(-.351,1.143,1.11,.107,.116,.031,china);
   soft(-.351,1.148,1.134,.063,.071,.024,0xcac1ab,enamel);
  }
 }else{
  // Keep the frame between the bathroom casing and the corner furnishings.
  framePrint(5.65,1.546,3.286,1.041,.78,home.art,PI);
 }
 if(!home.quiet)floor(.232,.02,2.887,1.186,2.871,whiteC,finish('runner',home.carpet%3));
}
// Fixed tableaux use the same local room, from (-2,-5) to (3.3,1).
function tableau(id,r){
 if(searching()){
  const packet=remainingDrops().find(p=>p.id===flat.id);
  if(packet){
   const {x,y,z}=packet;
   box(x,y+.016,z,.39,.031,.24,0xfde5ac);
   box(x-.094,y+.035,z,.055,.009,.24,0xb72816);
   box(x+.084,y+.034,z-.02,.105,.008,.035,0x443a2d);
  }
 }
 function crates(n,c){for(let i=0;i<n;i++){
  const x=-1.52+(i%6)*.71,z=-4.5+Math.floor(i/18)*.77,y=.34+Math.floor(i%18/6)*.68;
  box(x,y,z,.675,.66,.68,c);box(x,y,z+.35,.14,.666,.025,0xd1bb93);
  if(i%18<6)solid(x,z,.68,.68);
 }}
 function clock(x,y){timepiece(x,y,-4.863,.347)}
 switch(id){
 case 'widow':
  sofaWall(-1.353,-2.353,Q);tv(2.799,-2.36,.91,-Q);
  floor(.346,.02,-2.41,3.555,3.511,0xc99375,rug);
  lampStand(-1.411,0,-.655);
  table(-.762,-4.341,1.841,.633,.75);
  pastime(-.991,.797,-4.305,'needlework');vase(-.111,.797,-4.331,.264,home.pale);
  // The spare coat hangs beside the clock.
  box(.235,1.927,-4.85,.244,.079,.057,timber);
  bar(.235,1.933,-4.84,.235,1.961,-4.699,.023,brass);
  pad(.235,1.286,-4.725,.389,1.196,.158,0x3e403a);
  for(let s of [-1,1])bar(.235+s*.11,1.813,-4.715,.235+s*.213,1.112,-4.64,.119,0x45473c,textile);
  for(let j=0;j<4;j++)ball(.235,1.573-j*.158,-4.639,.027,.027,.023,brass);
  framePrint(-1.431,1.67,-4.871,.651,.835,8);
  framePrint(-.798,1.722,-4.871,.445,.522,9);
  timepiece(-.274,1.91,-4.863,.366);
  chinaHutch(2.832,-.858,-Q);
  break;
 case 'repair':
  for(let i=0;i<6;i++){
   const X=-.769+(i%3)*.466,Z=-3.48+Math.floor(i/3)*.488;
   cyl(X,.192,Z,.363,.38,i%2?china:0x437a94);ring(X,.38,Z,.387,.387,steel,Q);
   cyl(X,.383,Z,.316,.012,i%2?0xa4ad85:china);face(X,.193,Z+.185,.185,.126,whiteC,prints,0,7);
   ao(X,Z,.61,.61);
  }
  for(let j=0;j<4;j++)journal(.366+j*.23,.003,-2.64,12+j%2,j*.221);
  bar(1.501,0,-4.208,1.306,1.423,-4.775,.034,wood);
  bar(1.103,1.449,-4.772,1.566,1.449,-4.772,.108,0xa4ad85,textile);
  for(let i=0;i<6;i++)box(2.33,.0175+i*.035,-2,.98,.035,3.8,0xc0ad8e);
  for(let s of [-1,1])bar(-1.6,0,-3+s*.66,-1.6,2.24,-3,.072);
  for(let j=0;j<6;j++)bar(-1.6,j*.32+.19,-2.36-j*.09,-1.6,j*.32+.19,-3.64+j*.09,.046);break;
 case 'portraits':
  for(let i=0;i<20;i++){
   let x=-1.5+(i%5)*.51,y=.62+Math.floor(i/5)*.52;
   framePrint(x,y,-4.871,.463,.486,8+i%3);
  }chair(.5,-1,PI);tv(.5,-3.62);break;
 case 'paper':case 'archive':
  workCorner(-.68,-4.302,0,'study');
  local(-1.533,-2.062,Q,()=>cabinet(r,0,0,2.351,2.12,true));
  local(2.817,-1.687,-Q,()=>{
   table(0,0,2.331,.649,.76);
   for(let i=0;i<5;i++){
    for(let j=0;j<4+(i*7)%13;j++){
     box((i-2)*.416,.821+j*.032,0,.373,.031,.286,j%2?china:0xbbaa89,plain,r()*.098);
    }
    journal((i-2)*.416,.805+(4+(i*7)%13)*.032,0,12+i%2);
   }
  });
  if(id==='paper')for(let j=0;j<5;j++)journal(.408+j*.153,.035+j*.019,4.996,12+j%2,.16*j);
  break;
 case 'hoard':crates(53,0x87674e);break;
 case 'moving':crates(9,0xc09a64);break;
 case 'studio':
  for(let i=0;i<3;i++){let x=i*1.41-1;table(x,-3,.99,.43);framePrint(x,1.41,-3,1.11,1.147,i*2);mug(x+.271,.837,-2.881,home.deep)}break;
 case 'radio':
  workCorner(-.788,-4.281,0,'radio');
  chair(-.744,-3.546,PI);chinaHutch(2.842,-1.265,-Q);
  local(-1.512,-1.53,Q,()=>cabinet(r,0,0,1.91,2.07,true));
  for(let i=0;i<2;i++)bar(-.762,1.075,-4.37,-.773+(i?1:-1)*.52,1.989,-4.37,.012,steel);
  break;
 case 'screens':
  for(let j=0;j<4;j++)tv(-1.3+j*1.15,-3.7,.83);
  chair(.59,-2.657,PI);
  workCorner(-1.46,-.447,Q,'study');
  break;
 case 'plants':case 'candles':case 'jam':
  for(const [X,Z,a] of [[-1.517,-1.787,Q],[2.841,-1.787,-Q],[.468,-4.011,0]]){
   local(X,Z,a,()=>{
    table(0,0,3.131,.65);
    for(let j=0;j<7;j++){
     const x=-1.263+j*.421;
     if(id==='plants')plant(x,0,.836);
     else if(id==='jam'){
      cyl(x,1,0,.23,.32,j%2?rust:0x687a39);cyl(x,1.18,0,.24,.05,0xd3ac68);
      box(x,1,.114,.139,.078,.008,china);
     }else{
      cyl(x,.97,0,.06,.26,china);ball(x,1.15,0,.05,.106,.05,0xff9832,bulb);
     }
    }
   });
  }
  if(id==='candles')light(.5,1.45,-3.77,3,1.5);
  break;
 case 'feast':case 'chess':
  table(.4,-2.65,3,.94);
  for(let i=-1;i<=1;i++)for(let s of [-1,1]){
   if(id==='feast'||!i)chair(.4+i,-2.65+s,s>0?PI:0);
   if(id==='feast')cyl(.4+i,.85,-2.65+s*.27,.33,.02,china);
  }
  if(id==='chess')for(let i=0;i<64;i++)box(.1+i%8*.09,.85,-3+Math.floor(i/8)*.09,.09,.02,.09,(i+Math.floor(i/8))%2?metal:china);
  break;
 case 'books':for(let i=0;i<3;i++)cabinet(r,-1.1+i*1.56,-4.56,1.53,2.3,true,-.05);chair(0,-2);break;
 case 'music':
  floor(.51,.019,-1.883,3.16,2.829,whiteC,rug);
  local(2.852,-1.552,-Q,()=>cabinet(r,0,0,2.13,2.014,true));
  framePrint(-1.878,1.647,-2.487,.788,1.03,8,Q);
  box(0,.71,-4,2.28,1.42,.66,0x37231f);solid(0,-4,2.3,1);
  for(let j=0;j<36;j++)box(-1+j*.056,.85,-3.49,.053,.08,.41,j%3?china:metal);chair(0,-2.7,PI);break;
 case 'bunks':case 'twins':
  for(let s of [-1,1]){
   const x=.4+s*1.45;bed(x,-3.7,1);
   if(id==='bunks')box(x,1.73,-3.7,1,.22,2.09,cloth);
   for(let t of [-1,1])for(let i=0;i<9;i++)cyl(x+t*.49,id==='bunks'?.94:.75,-4.69+i*.24,.046,id==='bunks'?1.88:.77,timber);
  }break;
 case 'flags':case 'cloth':
  for(let i=0;i<14;i++){
   const h=id==='flags'?.44:1.55;
   box(-1.6+i*.34,2.21-h/2,-3.3,.32,h,.03,pick(r,[rust,0x668596,china,0x855276]));
  }
  bar(-1.94,2.21,-3.3,3.23,2.21,-3.3,.03);table(.44,-2);break;
 case 'mirrors':for(let i=0;i<3;i++){box(-1+i*1.42,1.55,-4.84,1,1.57,.08,0x91a9b5);apartmentMirror(-1+i*1.42,1.55,-4.795,.948,1.518);chair(-1+i*1.42,-3.5,PI)}break;
 case 'gym':bar(0,2.68,-2,0,1.85,-2,.04);cyl(0,1.44,-2,.58,1.3,0x782822);solid(0,-2,.58,.58);break;
 case 'snow':for(let i=0;i<6;i++)box(1.86,.8+i*.27,-4.78,2.6,.24,.08,wood);drift(r,1,-4,3);break;
 case 'red':face(.6,1.4,-4.76,4.89,2.5,whiteC,finish('rug',0));floor(.6,.02,-2,4.81,5.6,whiteC,finish('rug',6));couch(.5,-4);break;
 case 'rail':
  framePrint(-.642,1.664,-4.878,1.591,.817,2);
  local(2.863,-.42,-Q,()=>cabinet(r,0,0,1.299,2.12,true));
  table(.46,-2.7,3.86,1.91);for(let i=0;i<36;i++)box(.46+1.53*Math.cos(i*.175),.86,-2.7+.7*Math.sin(i*.175),.18,.065,.27,metal,plain,-i*.175);
  for(let i=0;i<8;i++)box(-.47+r()*1.8,1,-3+r()*.6,.24,.31,.29,rust);break;
 case 'clocks':for(let i=0;i<12;i++)clock(-1.5+i%4*.73,.73+Math.floor(i/4)*.69);table(0,-4);break;
 case 'camp':ball(.6,.11,-2.5,.92,.29,2.4,0x384931);break;
 case 'cinema':tv(.6,-4.33,2.95);for(let i=0;i<4;i++)chair(-.7+i*.82,-1,PI);break;
 case 'tree':
  cyl(0,.101,-3,.288,.202,wood);
  for(let j=0;j<7;j++)cyl(0,.42+j*.31,-3,1.91-j*.26,.48,0x325439);
  for(let j=0;j<26;j++){let y=r()*2;ball(Math.sin(j)*(.99-y*.4),y+.37,-3+Math.cos(j)*(.99-y*.4),.15,.15,.15,j%2?rust:0xffbb33,bulb)}
  solid(0,-3,1.7,1.7);break;
 }
}

function contactMap(w){
 const map=paint(768,384,(g,W,H)=>{
  rect(g,'white',0,0,W,H);
  for(const a of w.boxes){
   const x=(a.l+16)*32,y=(a.b+6)*32,d=(a.f-a.b)*32,b=(a.r-a.l)*32;
   for(let j=10;j>=0;j--){
    const t=j*.76;
    rect(g,'#130d1c24',x-t,y-t,b+t*2,d+t*2);
   }
  }
 },false);
 U.roomMask.value=map;w.contact=map;
}
function apartmentScene(A){
 inside.actions=[];inside.caches=[];inside.walls=[];inside.props=[];
 const r=mulberry32(A.clutterSeed),p=rng('palette',A.palette);
 const era=eras.indexOf(A.era),plan=plans.indexOf(A.floorplan);
 // Keep legacy registry IDs. Some families have newer finishes but inherited furniture.
 const modern=(era===3||era===4)&&A.id!==OWN_FLAT;
 home=household(A,modern);
 const extra=[0,0,1,2,3][plan],left=-2-extra*4.28,H=modern?2.54:2.72;
 const plaster=finish(era===5?'decay':modern?'skim':'plaster'),paper=era===5||modern&&A.signature%2===0?plaster:finish('paper',A.palette%5),tile=finish('tile');
 home.tile=tile;
 home.tapestry=finish('rug',home.carpet);
 const pattern=modern?3:home.own?2:home.gran?1:seed(A.id,'rug')%3;
 rug=finish('rug',pattern*6+(home.carpet+2)%6);
 const boards=modern||home.own||era===0||A.furnitureSet%3===0;
 const linoleum=!boards||(!modern&&plan!==0)?finish('lino'):null;
 const c=home.paper;
 timber=home.woodTone;
 cloth=home.sofa;
 zone(0,0,30);
 const W=7.5-left,M=left+W/2;
 const woodFloor=home.own||A.furnitureSet%2?'parquet':'wood';
 floor(M,0,.25,W,10.5,boards?0xe2ccb2:0xe2d6c9,boards?finish(woodFloor):linoleum,W/2,5);
 if(plan!==0)floor(5.415,.007,-2,3.994,5.83,modern?0xc2bbb0:0xe6d6c8,modern?tile:linoleum,2,3);
 box(M,H+.065,.25,W,.13,10.5,0xe1ddce,plaster);
 function cornice(x,z,w,d){
  box(x,H-.041,z,w+.069,.082,d+.069,china);
  box(x,H-.014,z,w+.114,.028,d+.114,china);
 }
 function wallPiece(x,z,w,y,h,m){
  put(cube,m,c,x,y+h/2,z,w,h,.14,0,0,1,1,.5,1.3/H);
 }
 function partition(x,z,w,d,m=paper,color=c){
  solid(x,z,w,d);inside.walls.push(build.boxes.at(-1));
  // Repeat wallpaper by metres instead of stretching it across the wall.
  put(cube,m,color,x,H/2,z,w,H,d,0,0,0,1,Math.max(1,Math.max(w,d)/2),1.3);
  box(x,.056,z,w+.039,.112,d+.039,timber,millwork);
  cornice(x,z,w,d);
 }
 function gap(x1,x2,z,X,m=paper){
  const head=2.163;
  for(const [a,b] of [[x1,X-.59],[X+.59,x2]]){
   const x=(a+b)/2,w=b-a;
   solid(x,z,w,.14);inside.walls.push(build.boxes.at(-1));
   wallPiece(x,z,w,0,H,m);
   box(x,.056,z,w+.039,.112,.179,timber,millwork);
  }
  wallPiece(X,z,1.18,head,H-head,m);
  cornice((x1+x2)/2,z,x2-x1,.14);
  for(let s of [-1,1]){
   box(X+s*.59,1.08,z,.079,2.16,.219,timber,millwork);
   box(X+s*.635,1.091,z,.038,2.182,.198,timber,millwork);
  }
  box(X,head,z,1.317,.086,.222,timber,millwork);
  box(X,.012,z,1.188,.024,.188,timber,millwork);
 }
 partition(left,.25,.16,10.5);partition(7.5,.25,.16,10.5);
 // Keep the original collision wall, but leave real glazed openings in its mesh.
 const bays=[];
 for(let j=extra-1;j>=0;j--)bays.push(-3.31-j*4.28);
 bays.push(1.86);
 build.bays=bays.map(x=>new T.Box3(new V(x-1,.78,-5.1),new V(x+1,2.38,-4.76)));
 solid(M,-5,W,.16);
 const northMountWall=build.boxes.at(-1);
 function masonry(l,r,y,h){
  if(r<=l)return;
  put(cube,paper,c,(l+r)/2,y+h/2,-5,r-l,h,.16,0,0,1,1,.5,.5);
 }
 let edge=left;
 for(const x of bays){
  masonry(edge,x-1,0,H);masonry(x-1,x+1,0,.78);masonry(x-1,x+1,2.36,H-2.36);
  edge=x+1;
 }
 masonry(edge,7.5,0,H);box(M,.069,-5,W,.136,.2,timber);
 partition(M,5.5,W,.16);
 partition(3.32,4.45,.14,2.1,tile,china);gap(3.32,7.5,3.4,4.18,tile);
 face(5.42,1.32,5.39,4,2.55,china,tile,PI,0,1,2,1);
 if(plan!==0){
  partition(3.32,-2,.14,6);
  const entry=A.storyId||home.layout>=4?.65:home.layout%2?.46:.87;
  gap(-2,3.32,1,entry);gap(3.32,7.5,1,4.54);
 }
 box(0,1.1,5.36,1.34,2.2,.11,0x51362b);ball(.47,1.02,5.26,.1,.1,.14,0xcbb076);door(0,0,5.07,PI,'back',A.id);
 if(A.id===OWN_FLAT)ownDoorSkin(0,5.295,PI);
 hall(A,plan);
 function fixture(x,z,power=5.1){lampControl(x,H-.34,z,()=>ceilingFixture(x,z,H,power,z>1||x>4))}
 function windowAt(x){
  if(selectedMode==='free'&&workshop.met&&(!A.storyId||x<0))(inside.sills??=[]).push(x);
  const shelved=A.storyId==='books'&&x===1.86,rod=shelved?-4.72:-4.44;
  const frame=modern?0xf9f8ee:0xa17f59;
  for(const s of [-1,1]){
   box(x+s*.988,1.57,-4.96,.102,1.71,.23,frame);
   box(x,1.57+s*.793,-4.96,2.08,.099,.23,frame);
  }
  box(x+.25,1.57,-4.938,.073,1.58,.219,frame);
  box(x+.595,1.98,-4.94,.691,.061,.215,frame);
  const hasDeck=x===1.86&&decks.has(A.id);
  box(x,.8,-5.13,2.1,.07,.39,0xd5dee4,snow);
  box(x-(hasDeck?.413:0),.74,shelved?-4.77:-4.72,hasDeck?1.39:2.23,.088,shelved?.27:.45,china);light(x,1.65,-4.49,-5.7);
  for(let j=0;j<(hasDeck?7:12);j++){
   const X=x-.75+j*.136;
   box(X,.397,-4.737,.113,.51,.168,china);
   cyl(X,.397,-4.648,.073,.504,0xd3cabe);
  }
  for(const h of [.188,.595])bar(x-.88,h,-4.73,x+(hasDeck?.18:.91),h,-4.73,.072,0xb7b09d);
  cyl(x+(hasDeck?.15:.887),.307,-4.73,.057,.614,0xaaa799);
  bar(x-1.28,H-.102,rod,x+1.28,H-.102,rod,.037,timber);
  const curtains=era!==5&&houseControl(x,1.52,rod,.76,['Задёрнуть шторы','Close curtains'],['Раздвинуть шторы','Open curtains']);
  const daylightLamp=build.lights.at(-1);
  if(curtains)curtains.update=u=>daylightLamp.s=-5.7+4.4*u;
  windowSash(A,x,frame,curtains);
  for(const s of [-1,1]){
   bar(x+s*1.2,H-.102,-4.98,x+s*1.2,H-.102,rod,.046,metal);
   if(era===5)continue;
   const X=x+s*1.116;
   for(let j=-2;j<=2;j++)cyl(X+j*.073,H-.149,rod,.024,.113,metal);
   const hang=()=>put(drape,linen,home.curtain,X,H*.5+.058,rod,.43,H-.476,1);
   if(curtains)movingParts(curtains,hang,(m,u)=>m.makeScale(1+2*u,1,1).setPosition(-s*.47*u-X*2*u,0,0));
   else hang();
  }
 }
 fixture(.6,3);
 if(plan!==0&&!home.quiet){
  const hallLight=inside.actions.at(-1);
  hallLight.switchPoint=new V(-.351,1.148,1.134);
 }
 fixture(5.72,4.42,3.3);fixture(5.69,-1.34);
 if(A.storyId!=='candles')fixture(.39,-1.96,4.6+r()*1.3);
 windowAt(1.86);kitchen(r);bath(tile);
 if(era!==5&&A.storyId!=='repair'){
  plant(A.storyId==='books'?-3.31:decks.has(A.id)?1.97:2.38,-4.705,.784);
  if(home.full>1||home.theme==='needlework'){
   for(let s of [-1,1])for(let x of [6.417,7.23])bar(x,0,2+s*.3,x,1.015,2-s*.3,.022,steel);
   for(let s of [-1,1])bar(6.39,1.015,2+s*.3,7.245,1.015,2+s*.3,.028,steel);
   for(let j=0;j<6;j++)bar(6.43+j*.154,1.015,1.7,6.43+j*.154,1.015,2.3,.014,steel);
   for(let j=0;j<2;j++)put(drape,j?hangingPlaid:linen,j?home.pale:whiteC,6.434+j*.746,.756,2,.506,.543,.26,Q);
   solid(6.83,2,.86,.61);
  }else{
   local(7.094,2.164,-Q,()=>cabinet(r,0,0,1.634,1.826,true));
   plant(6.501,2.874);
  }
 }
 for(let j=0;j<extra;j++){
  const x=-4.14-j*4.28;
  partition(x+2.14,-2,.14,6);gap(x-2.14,x+2.14,1,x+.63);
  windowAt(x+.83);fixture(x,-2);
  furnishBedroom(A,x,j);
  if(plan===4){fixture(x,3);sign(x-.36,2,1.09,.34,.19,String(j+1))}
 }
 // Communal flats share a dining nook, linen storage and one reading corner.
 // The strip between z=1.1 and z=2.7 stays open along every bedroom.
 if(plan===4){
  const center=left+2.35;
  table(center,4.14,1.59,1.02);pastime(center,.836,4.14,'tea');
  for(const s of [-1,1])chair(center+s*1.23,4.14,-s*Q);
  for(const s of [-1,1])chair(center+s*.42,3.21,0);
  local(-8.14,5.02,PI,()=>cabinet(r,0,0,2.14,1.83));
  local(-5.84,5.02,PI,()=>cabinet(r,0,0,1.86,2.13,true));
  chair(-4.06,3.53,-.85);table(-5.22,4.02,.62,.62,.49);plant(-3.16,4.96);
 }
 if(A.storyId)tableau(A.storyId,r);
 else if(era!==5){
  if(plan===0)studioRoom();else livingRoom();
 }
 furnishEntry(A,plan);
 if(home.own)local(2.98,3.98,-Q,()=>dismantlingBench(0));
 // Append seeded clutter after the original furniture so older save slots stay valid.
 const toolsR=rng('household tools',A.id,A.signature);
 if(!home.quiet&&toolsR()<.52)kitchenKnife(5.96,.944,-4.24,(toolsR()-.5)*.8);
 if(!home.quiet)for(const b of build.beds||[]){
  if(toolsR()<.34)local(b.x,b.z,b.a,()=>bedroomHockeyStick(b.w/2+.16,.59,PI));
 }
 U.warmth.value.set(1,.747+p()*.173,.546+p()*.278);
 setupProps(build,H);
 inside.mountWalls=inside.walls.concat(northMountWall);
 contactMap(build);
}
