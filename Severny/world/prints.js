// Slots 8–15 also appear on fridges, loose photographs and printed matter.
const prints=material(await atlasBoot(9,128,function artwork(g,r,i,s){
 const cream='#ede1c4',dark='#342e2b';
 function type(str,x,y,size,c=dark){
  g.fillStyle=c;g.font='bold '+size+'px Arial';g.fillText(str,x,y,180);
 }
 g.scale(s/192,s/192);s=192;
 rect(g,cream,0,0,s,s);
 if(i>=36||[27,29,30,32,34].includes(i))galleryPrint(g,r,i);
 else if(i<11||i>=16){
  drawEdition(g,r,i);
 }else if(i===11){
  rect(g,'#a23229',0,0,s,44);type('ДЕКАБРЬ',18,32,28,cream);
  for(let j=0;j<31;j++)type(String(j+1),8+j%7*26,74+Math.floor(j/7)*25,15,j%7>4?'#a23229':dark);
  g.strokeStyle='#9f352c';g.lineWidth=2;g.beginPath();g.arc(97,143,12,0,TAU);g.stroke();
 }else if(i===12||i===13){
  type(i===12?'СИБИРЬ':'ВЕСТНИК',8,30,29);
  for(let j=0;j<3;j++)for(let n=0;n<36;n++)rect(g,'#413e39',8+j*61,41+n*4,40+r()*14,1.37);
  rect(g,'#88765e',8,42,115,64);dot(g,'#d7cdb5',76,59,12);
  for(let n=0;n<15;n++)rect(g,dark,8+r()*100,87-r()*13,9,20);
 }else if(i===14){
  rect(g,'#15565c',0,0,s,s);dot(g,'#da8856',115,94,63);dot(g,'#27252b',47,151,78);
  type('МЕЛОДИЯ',12,28,21,cream);
 }else{
  for(let n=0;n<15;n++)line(g,'#6d93a7',1,0,14+n*12,s,14+n*12);
  for(let n=0;n<150;n++){const x=8+r()*150,y=10+12*Math.floor(r()*11);line(g,'#424b69',1,x,y,x+6,y-5,x+4,y,x+12,y-3)}
 }
 grain(g,r,23);
}),'PRINTS',9);
// Match the frame format and avoid a second copy or close relative in one flat.
const printPhotos=[8,9,10,76,77,78,79,80];
function frameEdition(w,h,n){
 const k=n%34;
 return k>=14?(w<h?56:36)+k-14:w<h?22+k:k<8?k:k+8;
}
function printSeries(i){
 if(i<6)return 'village';
 if([6,7,21,22,23,26,31].includes(i))return 'uniform';
 if([17,25].includes(i))return 'cosmonaut';
 if([18,24].includes(i))return 'train';
 if([20,28].includes(i))return 'peace';
 return i;
}
function selectPrint(room,w,h,original,salt){
 const photos=original>=8,used=room.printsUsed??=new Set();
 const start=seed(room.edition,salt,used.size);
 for(let j=0;j<(photos?8:34);j++){
  const n=start+j*11,i=photos?printPhotos[n%8]:frameEdition(w,h,n);
  const group=printSeries(i);
  if(!used.has(group)){used.add(group);return i}
 }
 return original;
}
function drawEdition(g,r,i){
 const family=i>=8&&i<=10,tall=i>=22;
 const W=family?192:tall?156:300,H=tall?216:192;
 g.save();g.scale(192/W,192/H);
 const paper='#f1dfb7',red='#bb3022',ink='#192e38',gold='#e7a844';
 function poly(c,...p){
  g.beginPath();g.moveTo(p[0],p[1]);
  for(let j=2;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  g.closePath();g.fillStyle=c;g.fill();
 }
 function star(x,y,a,c){
  const p=[];
  for(let j=0;j<10;j++){
   const t=j*PI/5,b=j%2?a*.42:a;
   p.push(x+b*Math.sin(t),y-b*Math.cos(t));
  }
  poly(c,...p);
 }
 function bust(x,y,k,role,coat,lit,skin){
  g.save();g.translate(x,y);g.scale(k,k);
  poly(coat,-64,108,-56,50,-20,31,11,26,47,44,66,108);
  poly(lit,-54,49,-18,33,-7,43,-35,53,-44,108,-66,108);
  poly(ink,-20,15,12,17,17,35,-1,50,-22,35);
  poly(skin,-16,11,9,13,9,32,-1,42,-16,29);
  poly(ink,-17,29,-1,45,-10,62,-29,36, -21,33);
  poly(lit,14,30,25,36,8,59,0,45);
  line(g,lit,1.3,0,48,3,102);
  for(let j=0;j<3;j++)dot(g,paper,6,63+j*15,1.6);
  // Blank planes, recognisable only by silhouette and uniform.
  poly(ink,-23,-14,-13,-27,11,-26,21,-13,17,12,7,23,-14,18,-23,6);
  poly(skin,-15,-15,9,-21,20,-11,19,10,10,22,0,21,-13,11);
  poly('#43282144',-15,-15,-4,-16,-4,9,7,21,-1,21,-15,12);
  if(role===0){
   dot(g,lit,-2,-12,23);rect(g,lit,-25,-14,48,6);
   poly(ink,-26,-10,30,-15,34,-10,-26,-5);
   line(g,paper,3,-7,-32,-4,-14);
  }else if(role===1){
   poly(red,-38,35,-26,-19,-9,-34,11,-32,23,-16,0,-18,-15,-8,-14,15,-26,21);
   poly(gold,-25,-20,-9,-34,10,-32,-11,-24,-20,-9);
   poly(red,-19,20,0,40,18,24,7,49,26,64,3,57,-8,83,-8,48);
  }else if(role===2){
   poly(coat,-23,-8,-31,-28,6,-36,25,-26,19,-13);
   poly(ink,-23,-8,19,-15,33,-10,5,-8);
   line(g,gold,2,-23,-12,20,-18);star(4,-23,5,red);
  }else if(role===3){
   dot(g,paper,0,-2,32);dot(g,ink,2,0,26);dot(g,'#335565',4,-1,21);
   poly('#9ab7ad',-13,-11,5,-20,16,-14,-3,-9,-12,2);
   rect(g,paper,-26,24,52,9);rect(g,ink,-24,31,48,4);
   rect(g,paper,-31,-9,8,20);star(24,56,8,paper);
  }else{
   poly(coat,-24,14,-27,-20,-12,-35,10,-33,23,-18,3,-21,-14,-10,-16,11);
  }
  g.restore();
 }
 function mills(y,c,windows){
  for(let x=-8;x<W;x+=42){
   const h=12+r()*24;
   poly(c,x,y,x,y-h,x+42,y-h-13,x+42,y);
   for(let j=0;j<5;j++)rect(g,windows,x+4+j*7,y-h+3,4,7);
  }
  for(let j=0;j<3;j++){
   const x=W*.7+j*15,h=54+j*12;
   poly(c,x-4,y,x-2,y-h,x+3,y-h,x+5,y);
   rect(g,windows,x-2,y-h+4,5,3);
   poly(paper,x-2,y-h-2,x+4,y-h-2,x+76,y-h-35,x+52,y-h-38);
  }
 }
 if(family){
  rect(g,'#b19b7c',6,6,180,180);dot(g,'#c7ae89',94,113,80);
  for(let j=0;j<=i-8;j++){
   const x=96+(j-(i-8)/2)*54;
   bust(x,84+j*12,1.26-(i-8)*.21,j===0?2:4,'#423935','#6e5646','#dbc097');
  }
 }else if(i<6){
  const [sky,hill,land,tree]=[
   ['#a0baca','#677b92','#ede9dc','#294253'],['#e69357','#a54831','#dea941','#3c3438'],
   ['#294664','#172838','#7395ad','#12212f'],['#e4c99c','#496e75','#759599','#233b3d'],
   ['#df9177','#855269','#ab7881','#372e4b'],['#cad1ac','#637b66','#c8ae69','#2c473d']
  ][i];
  rect(g,sky,0,0,W,H);dot(g,paper,i%2?70:207,54,24);
  for(let j=0;j<17;j++)rect(g,'#fff6dc55',r()*W,r()*85,20+r()*105,1+r()*3);
  for(let x=-20;x<W;x+=12)dot(g,hill,x,118,20+r()*33);
  rect(g,land,0,114,W,90);
  if(i===2||i===4)mills(121,tree,gold);
  else for(let j=0;j<4;j++){
   const x=86+j*38,y=98+r()*14;
   rect(g,tree,x,y,36,22);poly(i?red:paper,x-5,y+2,x+7,y-13,x+31,y-13,x+41,y+2);
   for(let k=0;k<3;k++)rect(g,gold,x+4+k*10,y+6,5,7);
  }
  if(i===3||i===4){
   poly(tree,50,145,164,145,149,156,78,156);line(g,tree,2,96,145,96,60);
   poly(paper,99,66,144,141,99,141);poly(red,93,85,93,141,60,141);
  }else poly(hill,145,122,165,122,116,146,238,192,132,192,92,148);
  for(let j=0;j<200;j++)rect(g,j%2?'#fff5':'#221d3129',r()*W,120+r()*72,1+r()*36,1+r()*2);
  for(let j=0;j<10;j++){
   const x=j<6?r()*62:244+r()*60,y=135+r()*57,h=54+r()*128;
   if(i%2){
    line(g,tree,6,x,y,x+8,y-h);line(g,paper,4,x,y,x+8,y-h);
    for(let k=0;k<10;k++)line(g,tree,2,x+k*.8-2,y-h*k/10,x+k*.8+2,y-h*k/10-1);
    for(let k=0;k<6;k++)line(g,tree,1,x+5,y-h*.51,x+(k%2?1:-1)*r()*37,y-h*r()*.6-h*.44);
   }else for(let k=0;k<7;k++){
    const b=y-h*(.67-.11*k),w=h*(.064+.014*k);
    poly(tree,x-w,b,x,b-h*.35,x+w,b);
   }
  }
 }else{
  const n=i<8?i-6:i-14;
  const slogan=['ТРУДОМ СЛАВЕН ЧЕЛОВЕК','ЗЕМЛЯ ДАЁТ УРОЖАЙ','СЕВЕР СТРОИТСЯ','К ЗВЁЗДАМ!','ДОРОГУ ПОЕЗДАМ!','ЭНЕРГИЮ ГОРОДАМ','МИР НАРОДАМ','БУДУЩЕЕ ЗА НАМИ','ТРУД','УРОЖАЙ','БАМ','КОСМОС','В ПУТЬ!','СВЕТ','МИР','ВПЕРЁД!','СТАЛЬ','ХЛЕБ','СТРОЙ!','ОРБИТА','СЕВЕР','ЗНАНИЕ'][n];
  const role=[0,1,0,3,2,0,1,2][n%8],cool=['#287477','#8c462c','#396488','#24436a','#345951','#975035','#488388','#2f494b'][n%8];
  const space=role===3,band=H-41,flip=n>=16;
  rect(g,space?ink:paper,0,0,W,H);
  g.save();g.beginPath();g.rect(0,0,W,band);g.clip();
  if(flip){g.translate(W,0);g.scale(-1,1)}
  const sx=W*.74;
  if(space){
   for(let j=0;j<55;j++)dot(g,paper,r()*W,r()*band,.3+r());
   dot(g,cool,W*.85,band+55,126);
   for(let k=0;k<3;k++){
    g.beginPath();g.ellipse(sx,70,94,23+k*11,-.81,0,TAU);g.lineWidth=1;g.strokeStyle=gold;g.stroke();
   }
   star(sx,39,14,red);
  }else{
   for(let j=0;j<8;j++)poly(j%2?cool:gold,sx,95,-10+j*53,-5,21+j*53,-5);
   dot(g,red,sx,67,44);star(sx,53,18,paper);
   if(role===1){
    for(let j=0;j<12;j++){
     const x=W-5-j*7,y=58+r()*57;
     line(g,ink,2,x,band,x-10,y);
     for(let k=0;k<5;k++)poly(gold,x-10,y+k*7,x-16,y+k*7-10,x-9,y+k*7-6,x-5,y+k*7-13);
    }
   }else if(role===2){
    poly(cool,0,band,W,74,W,band);for(let j=0;j<6;j++)line(g,paper,3,0,band,W,86+j*13);
   }else mills(band,cool,paper);
  }
  poly(red,0,38,W,band-14,W,band,0,band);
  if([2,4,5,6,10,14,19,21].includes(n)){
   g.save();g.scale(W/300,band/151);
   if(n===4||n===10){
    // Foreshortened electric locomotive and overhead wires.
    poly(ink,0,149,137,45,256,63,268,131,153,151);
    poly(red,137,45,256,63,268,131,153,151);
    poly(ink,149,57,246,70,249,94,156,92);
    line(g,paper,4,200,64,204,94);line(g,paper,5,151,108,257,105);
    for(let j=0;j<7;j++)poly(gold,11+j*19,143-j*13,23+j*19,134-j*13,26+j*19,139-j*9,13+j*19,147-j*9);
    for(const x of [174,241])dot(g,paper,x,121,7);
    line(g,ink,4,161,53,191,35,147,21,119,42,161,53);line(g,ink,2,0,55,300,0);
   }else if(n===19){
    g.translate(140,72);g.rotate(.75);g.scale(1.65,1);
    poly(gold,-8,31,0,132,9,31);poly(red,-21,45,-8,-3,9,-3,21,45);
    poly(paper,-9,32,-9,-41,0,-80,9,-41,9,32);star(0,-12,8,red);
   }else if(n===6||n===14){
    poly(paper,34,11,121,61,97,5,177,71,222,51,247,56,223,60,178,102,64,143,91,105,24,107,117,87);
    poly('#c0c6b0',34,11,144,82,117,87);
    line(g,ink,2,236,58,272,95);for(let j=0;j<4;j++)dot(g,cool,248+j*7,63+j*7,5);
   }else if(n===21){
    poly(ink,30,39,150,81,270,39,283,117,150,151,17,117);
    poly(paper,39,29,150,72,261,29,270,109,150,143,30,109);
    for(let j=0;j<6;j++)line(g,cool,2,53,52+j*9,139,83+j*9);
    star(208,83,27,red);
   }else{
    for(const x of [55,168]){
     line(g,ink,6,x-27,152,x,16,x+27,152);
     for(let j=0;j<4;j++)line(g,ink,3,x-22+j*5,145-j*26,x+17-j*5,119-j*26,x-12+j*5,93-j*26);
     if(n===2){
      line(g,ink,6,x-26,48,x+114,48);line(g,ink,2,x-26,48,x,16,x+114,48,x+114,83);
      rect(g,ink,x+86,83,57,9);
     }else for(let j=0;j<2;j++){
      line(g,ink,5,x-30,39+j*27,x+30,39+j*27);
      line(g,ink,1.6,x-30,39+j*27,x+26,60+j*27,x+83,39+j*27);
     }
    }
   }
   g.restore();
  }else{
   if(n===0||n===7||n===16){
    bust(W*.64,band-53,.86,1,cool,gold,paper);
    if(!tall)bust(W*.18,band-66,1.02,2,ink,cool,gold);
   }
   bust(W*(tall?.36:n===1?.22:.415),band-92,tall?1.54:1.41,role,space?red:ink,flip?red:gold,paper);
  }
  g.restore();
  rect(g,flip?ink:red,0,band,W,41);rect(g,gold,0,band,W,2);
  g.fillStyle=paper;g.font='900 30px Arial';g.textAlign='center';g.fillText(slogan,W/2,H-10,W-18);
 }
 for(let j=0;j<85;j++)rect(g,'#fff6cd44',r()*W,r()*H,.4+r()*2,r()*1.3);
 g.strokeStyle=paper;g.lineWidth=9;g.strokeRect(0,0,W,H);
 g.restore();
}
