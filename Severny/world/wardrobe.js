// Reuse the resident instance streams. Each hat is in head-local metres,
// facing +Z. Small fittings only appear at conversational distances.
function createWardrobe({part,box,limb,dye,cream,black}){
 const brass=0xd5ae5d,red=0xb32c22,navy=0x25394f;
 const felt=[0x4c3a36,0x44464a,0x584e45,0x293d48,0x744d37];
 const cloth=[0x93382d,0x234f5b,0x794659,0x435842,0xb47339,0x374269];
 const wool=(c,x,y,z,w,h,d,f=6,tilt=0,roll=0)=>part(0,c,x,y,z,w,h,d,tilt,0,roll,f);
 const band=(c,y,w,h,d,f=6,tilt=0)=>part(7,c,0,y,0,w,h,d,tilt,0,0,f);
 function coat(job,id,seed,base){
  switch(job){
   case 'escort':return id===27402?0x333d32:0x50553e;
   case 'driver':return 0x30475b;
   case 'mechanic':return 0x375667;
   case 'shift':case 'worker':return [0x345268,0x3e5a69,0x4e6361,0x485273][seed%4];
   case 'chef':case 'chemist':return 0xe9e5d6;
   case 'postal':return 0x384f6a;
   case 'clerk':return 0x497374;
   case 'teacher':return [0x74443f,0x3d4744,0x51465c][seed%3];
   case 'pupil':return 0xe1dac6;
   case 'sport':return 0xb64633;
   default:return id===28001?0x5d6682:base;
  }
 }

 // Use different bits of the existing resident seed for cloth, cut and hat.
 const cotton=[0x86b6bd,0xd58464,0xdac997,0x679885,0xc799ae,0x5683a6,0xe7dcb9,0xac5448,0x91a26c,0x60999b,0xd4a551,0xb3bfcc];
 const canvas=[0x365568,0x455b70,0x47726b,0x3e5360];
 const linens=[0x504b43,0x5c6e7c,0x947d5b,0x46534a,0x65525a,0x31475b];
 function summerShirt(job,id,seed){
  switch(job){
   case 'escort':return id===27402?0x85865a:0x9d9a69;
   case 'driver':case 'postal':return job==='driver'?0x9bbcca:0x82a8c3;
   case 'worker':case 'shift':return [0x9aa9a2,0xc1b48c,0x879aab,0xcac1a4][(seed>>>12)%4];
   case 'mechanic':return 0xb25b40;
   case 'clerk':return 0x7cad9d;
   case 'teacher':return seed&8?0xb7c9b6:0xd9bfaf;
   case 'chemist':case 'chef':case 'pupil':case 'sport':return coat(job,id,seed,cream);
   default:return id===28001?0x879aba:cotton[(seed>>>17)%cotton.length];
  }
 }
 function summerPants(seed,military,worker){
  return military?0x626342:worker?canvas[(seed>>>6)%4]:linens[(seed>>>9)%linens.length];
 }
 function overalls(x,y,top,c,near){
  part(3,c,x,y+.086,.006,.455,.337,.326,0,0,0,9);
  part(1,c,x,y+.268,.15,.289,.268,.032,0,0,0,9);
  for(const s of [-1,1]){
   const a=x+s*.15,b=x+s*.103;
   limb(c,a,top+.036,0,b,y+.376,.16,.053,.035,2,9);
   limb(c,a,top+.036,0,x+s*.06,y+.204,-.154,.053,.035,2,9);
   if(near)box(brass,b,y+.38,.183,.042,.034,.012);
  }
  if(near){
   box(dye(c,1.22),x,y+.273,.173,.16,.104,.016);
   box(red,x-.047,y+.33,.185,.014,.061,.009);
  }
 }
 function jacket(job,id,x,y,top,width,c,near,summer,pants){
  if(summer&&(job==='worker'||job==='shift'||job==='mechanic')){
   overalls(x,y,top,pants,near);return;
  }
  if(summer&&(job==='driver'||job==='postal')){
   for(const s of [-1,1]){
    box(navy,x+s*.177,top+.026,0,.137,.025,.085,0,0,-s*.17);
    if(near)box(brass,x+s*.134,top+.046,0,.021,.012,.024);
   }
  }
  if(job==='escort'){
   const officer=id===27402;
   // Cross-belt, red collar tabs, double row of buttons and shoulder boards.
   part(7,0x392920,x,y+.122,.002,width,.065,.354,0,0,0,7);
   box(brass,x,y+.122,.184,.094,.069,.018);
   limb(0x51392a,x-.191,top-.012,.134,x-.055,y+.35,.175,.049,.025,2,7);
   limb(0x51392a,x-.055,y+.35,.175,x+.131,y+.146,.169,.049,.025,2,7);
   if(near)box(brass,x+.059,y+.223,.184,.054,.03,.008,0,0,.739);
   for(const s of [-1,1]){
    part(2,0x302f2a,x+s*.126,top-.039,.115,.119,.237,.097,.276,0,-s*.59,15);
    box(0x8c2922,x+s*.143,top-.021,.157,.046,.09,.014,.15,0,-s*.57);
    box(officer?brass:0x6a6d4c,x+s*.219,top+.033,-.006,.152,.036,.088,0,0,-s*.14);
    if(near){
     for(let j=0;j<3;j++)wool(brass,x+s*.066,y+.216+j*.08,.16,.024,.024,.017,7);
     box(red,x+s*.267,top+.046,-.006,.017,.024,.087);
    }
   }
  }else if(job==='worker'||job==='shift'||job==='mechanic'){
   const front=job==='shift'?.191:.154;
   for(const s of [-1,1]){
    part(1,dye(c,.62),x+s*.117,y+.328,front,.146,.15,.025,0,s*.32,0,10);
    box(dye(c,1.21),x+s*.117,y+.378,front+.014,.15,.037,.021,0,s*.32);
    if(near)box(0xd8b45d,x+s*.117,y+.369,front+.026,.018,.014,.011);
   }
   box(cream,x-.121,y+.307,front+.022,.093,.051,.01,0,-.32);
   box(0x9d3423,x-.126,y+.312,front+.03,.062,.012,.007,0,-.32);
  }else if(job==='teacher'||job==='sport'){
   for(const s of [-1,1]){
    if(job==='sport')box(cream,x+s*.112,top-.048,.134,.184,.031,.023,0,s*.22,-s*.32);
    else part(2,dye(c,.69),x+s*.073,top-.074,.132,.096,.233,.051,.164,0,-s*.491,5);
   }
   if(job==='teacher')wool(brass,x+.137,top-.097,.163,.043,.043,.018,7);
  }else if(job==='clerk'){
   part(1,0xc9d2be,x,y+.149,.148,.326,.514,.037,0,0,0,10);
   for(const s of [-1,1])box(0xc9d2be,x+s*.128,top-.037,.123,.039,.183,.034,.43);
  }
 }

 function cockade(y,z,near){
  wool(brass,0,y,z,.063,.065,.017,7);
  wool(red,0,y,z+.008,.051,.052,.014,7);
  if(near)for(let j=0;j<5;j++){
   const a=j*TAU/5;
   limb(brass,0,y,z+.016,.021*Math.sin(a),y+.021*Math.cos(a),z+.016,.009,.006);
  }
 }
 function peaked(c,trim,officer,near){
  band(black,.104,.34,.092,.361,7);
  wool(black,0,.068,.15,.326,.038,.251,7,.136);
  // The high crown flares out over a patent visor.
  part(3,c,0,.181,-.012,.427,.129,.428,-.119,0,0,5);
  band(trim,.138,.37,.017,.402,6,-.106);
  for(const s of [-1,1]){
   limb(officer?brass:0x946546,s*.135,.103,.119,0,.083,.192,.013);
   if(near)wool(brass,s*.14,.108,.122,.025,.025,.021,7);
  }
  if(officer)cockade(.162,.207,near);
  else box(brass,0,.157,.207,.071,.032,.012);
 }
 function ushanka(c,fur,down,military,near){
  part(13,c,0,.151,-.012,.354,.215,.36,0,0,0,5);
  wool(fur,0,.119,.114,.379,.163,.149,15);
  wool(fur,0,.035,-.137,.342,.18,.142,15);
  for(const s of [-1,1]){
   part(2,fur,s*.16,down?-.001:.134,-.026,.091,down?.251:.176,.224,down?-.1:.09,0,s*.113,15);
   if(near){
    if(down)limb(c,s*.165,-.108,-.011,s*.154,-.194,.058,.012);
    else limb(fur,s*.165,.185,-.053,0,.258,-.041,.018);
   }
  }
  if(military)cockade(.132,.189,near);
 }
 function helmet(id,near){
  const c=[0xec9924,0xecc152,0xd66a25,0xe2dac0][id%4];
  band(0x343b3c,.077,.372,.036,.392,7);
  part(13,c,0,.164,-.012,.367,.223,.384,0,0,0,7);
  band(c,.104,.405,.029,.419,7);
  wool(c,0,.098,.152,.381,.033,.223,7,.075);
  if(near){
   for(const s of [-1,0,1]){
    const h=.269-.018*Math.abs(s);
    limb(c,.074*s,h,-.073,.074*s,h+.004,.061,.024,.032);
    limb(c,.074*s,h+.004,.061,.074*s,h-.063,.139,.023,.032);
   }
   for(const s of [-1,1]){
    box(black,.176*s,.059,.009,.024,.046,.051);
    limb(0x473a2d,.171*s,.05,.024,.094*s,-.144,.032,.014);
   }
  }
  if(id%2){
   box(0x383b3c,0,.158,.183,.107,.087,.057);
   wool(0xd3c79c,0,.158,.218,.073,.073,.021,7);
  }else box(0xa03721,0,.159,.178,.076,.036,.012);
 }
 function kerchief(c,near){
  wool(c,0,.041,-.086,.373,.404,.37,11);
  wool(c,0,.16,.002,.344,.133,.326,11);
  for(const s of [-1,1]){
   part(2,c,s*.146,.009,-.023,.085,.293,.224,.19,0,s*.044,11);
   limb(c,s*.153,-.031,.036,0,-.189,.109,.067,.091,2,11);
   if(near)part(2,c,s*.054,-.236,.151,.069,.129,.049,.084,0,s*.573,11);
  }
  wool(c,0,-.174,.125,.089,.073,.083,11);
 }
 function knit(c,accent,pom,near){
  part(13,c,0,.153,-.019,.348,.233,.362,-.162,0,.037,5);
  band(c,.107,.375,.104,.38,12,-.078);
  if(near)for(const y of [.066,.144])band(accent,y,.378,.009,.383,5,-.078);
  if(pom)wool(accent,-.022,.272,-.062,.111,.106,.112,15);
 }
 function summerHat(job,seed,old,girl,kid,near){
  const style=(seed>>>22)%6,tint=cloth[(seed>>>10)%cloth.length];
  if(job==='mechanic'||style===0||old&&!girl){
   // Low cotton caps with a sewn peak.
   const cap=job==='mechanic'?navy:old?0x988369:tint;
   band(dye(cap,.77),.097,.329,.059,.342,9);
   wool(cap,0,.154,.014,.363,.156,.393,8,.135);
   wool(cap,0,.08,.173,.293,.029,.174,9,.135);
   if(near)wool(cap,0,.229,-.018,.034,.018,.034);
  }else if(old||girl&&style===1)kerchief(tint,near);
  else if(style===2||kid&&style===3){
   const top=kid?cream:0xc9a66c;
   band(top,.102,kid?.462:.515,.028,kid?.46:.501,5,.06);
   wool(top,0,.162,0,.34,.199,.358,5);
   band(tint,.131,.349,.041,.358,10);
  }else return false;
  return true;
 }
 function head(job,id,seed,old,girl,kid,asleep,locks,c,scarf,near,mid,summer){
  // The back of the hair stays behind the blank forehead and cheeks.
  wool(locks,0,.037,-.068,.314,.322,.232,2);
  if(!asleep){
   if(job==='escort'){
    if(id===27402)peaked(0x50583d,red,true,near);
    else if(summer){
     // Folded pilotka with a red badge.
     for(const s of [-1,1])wool(0x787952,s*.064,.154,0,.188,.19,.388,10,-.08,-s*.32);
     band(0x676945,.108,.323,.078,.37,10);
     cockade(.137,.186,near);
    }else ushanka(0x555840,0x514d43,id===27004,true,near);
    return;
   }
   if(job==='worker'||job==='shift'){helmet(id,near);return}
   if(job==='driver'){peaked(navy,0x96663b,false,near);return}
   if(job==='mechanic'){
    if(summer)summerHat(job,seed,old,girl,kid,near);
    else knit(0x743c2e,0xd39855,false,near);
    return;
   }
   if(job==='postal'){peaked(navy,0x6994aa,false,near);return}
   if(job==='chef'){
    band(cream,.109,.334,.123,.354,10);
    wool(0xf6f2e7,0,.218,-.023,.391,.188,.384,6);
    if(mid)for(let j=0;j<8;j++)wool(cream,.145*Math.cos(j*PI/4),.214,.14*Math.sin(j*PI/4)-.012,.125,.16,.123);
    return;
   }
   if(job==='chemist'){
    band(cream,.151,.346,.163,.36,10);
    band(0x327978,.087,.354,.021,.366);
    for(let i=0;i<2;i++)box(0x327978,0,.158,.176,i?.066:.022,i?.022:.066,.015);
    return;
   }
   if(id===28001||job==='clerk'){kerchief(id===28001?0x703448:0xa2baa4,near);return}
   if(summer){
    if((job==='coat'||job==='child')&&summerHat(job,seed,old,girl,kid,near))return;
   }else if(job==='coat'||job==='child'){
    const style=kid?0:old?(girl?3:2):(seed>>>14)%6;
    const tint=cloth[(seed>>>8)%cloth.length],base=felt[seed%felt.length];
    if(style===0)knit(kid?scarf:tint,kid?cream:dye(tint,1.55),kid||girl,near);
    if(style===1){
     band(dye(base,.72),.102,.326,.065,.34);
     wool(base,0,.157,.015,.384,.162,.425,8,.164,-.046);
     wool(base,0,.081,.146,.282,.031,.165,7,.099);
     if(near)wool(base,0,.231,-.028,.036,.017,.034,7);
    }
    if(style===2)ushanka(base,dye(base,1.31),!!(seed&2),false,near);
    if(style===3)kerchief(tint,near);
    if(style===4){
     band(black,.099,.321,.054,.339,7);
     wool(tint,.042,.165,-.018,.423,.172,.39,5,-.117,-.247);
     wool(tint,.06,.244,-.022,.037,.056,.037);
     if(mid)wool(brass,-.106,.151,.138,.044,.044,.015,7);
    }
    if(style===5){
     band(base,.142,.369,.135,.385,15);
     wool(base,0,.21,-.019,.375,.152,.377,15);
     band(dye(base,.73),.095,.378,.025,.39,7);
    }
    return;
   }
  }
  wool(locks,0,.145,-.028,.322,.14,.302,2,.08,.089);
  if(girl&&!asleep){
   if(kid)for(const s of [-1,1]){
    wool(locks,s*.133,-.029,-.117,.089,.225,.087,2,.086,s*.136);
    wool(cream,s*.133,-.106,-.113,.113,.036,.078);
   }
   else wool(locks,0,.079,-.181,.194,.193,.151,2);
  }
  if(job==='sport')band(c,.082,.326,.047,.34,12);
 }
 return {coat,jacket,head,summerShirt,summerPants};
}
