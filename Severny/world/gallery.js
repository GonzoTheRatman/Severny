// Original travel prints, domestic paintings and photo studies. Coordinates
// are in a 240 × 160 landscape, 160 × 216 poster or 180 × 196 portrait.
function galleryPrint(g,r,i){
 const photo=i>=76,tall=i<36||i>=56,W=photo?180:tall?160:240,H=photo?196:tall?216:160;
 const paper='#f8e6be',ink='#192337',red='#bc3129',ochre='#eeae36',sea='#237f86',blue='#34579b',coal='#33262f',snow='#f4f4e3';
 g.save();g.scale(192/W,192/H);
 const bg=c=>rect(g,c,0,0,W,H);
 function poly(c,...p){
  g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);
  g.closePath();g.fillStyle=c;g.fill();
 }
 function oval(c,x,y,w,h,a=0){
  g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=c;g.fill();
 }
 function text(s,y,size,c,x=W/2,width=W-14){
  g.fillStyle=c;g.textAlign='center';g.font='900 '+size+'px Arial';g.fillText(s,x,y,width);
 }
 function pine(x,y,h,c){
  rect(g,c,x-1,y-h,2,h);
  for(let k=0;k<4;k++){
   const a=h*(.1+k*.026),v=y-h+k*h*.174;
   poly(c,x,v,x-a,v+h*.38,x+a,v+h*.38);
  }
 }
 function waves(y,c){
  for(let k=0;k<85;k++)rect(g,c,r()*W,y+r()*(H-y),5+r()*39,.5+r()*2);
 }
 function ridge(y,c,amplitude){
  g.beginPath();g.moveTo(0,H);
  for(let x=0;x<=W+10;x+=10)g.lineTo(x,y+amplitude*(r()-.5+Math.sin(x*.04)*.55));
  g.lineTo(W,H);g.fillStyle=c;g.fill();
 }
 function city(y,c,lit){
  for(let x=-4;x<W;){
   const w=12+Math.floor(r()*5)*7,h=12+Math.floor(r()*7)*8;
   rect(g,c,x,y-h,w,h+1);
   for(let v=6;v<h;v+=8)for(let u=4;u<w-3;u+=7)if(r()>.36)rect(g,lit,x+u,y-v,4,4);
   x+=w+2;
  }
 }
 function petals(x,y,b,c,heart){
  for(let j=0;j<9;j++){
   const a=j*TAU/9;
   oval(c,x+Math.cos(a)*b*.63,y+Math.sin(a)*b*.63,b*.52,b*.24,a);
  }
  dot(g,heart,x,y,b*.43);
 }
 function bird(x,y,s,c){
  poly(c,x-s,y-s*.45,x-s*.3,y-s*.3,x,y,x+s*.38,y-s*.42,x+s,y-s*.5,x+s*.3,y-s*.18,x,y+s*.17,x-s*.4,y-s*.15);
 }
 function orbit(x,y,w,h,a,c){
  g.strokeStyle=c;g.lineWidth=2;g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.stroke();
 }
 function figure(x,y,s,coat,cap,scarf){
  g.save();g.translate(x,y);g.scale(s,s);
  poly(coat,-19,94,-12,1,13,1,21,94);
  line(g,coat,9,-10,8,-25,54);line(g,coat,9,10,8,24,51);
  oval('#deb183',0,-11,11,15);oval(cap,-2,-21,14,9);
  rect(g,cap,-16,-21,33,5);rect(g,scarf,-13,-1,26,8);
  poly(scarf,-6,2,2,2,37,17,48,30,18,24);
  for(let k=0;k<4;k++)dot(g,paper,0,14+k*11,1.3);
  g.restore();
 }
 function tracks(x,y){
  for(const s of [-1,1])line(g,coal,3,x,y,x+87*s,H);
  for(let j=1;j<11;j++){const v=j*j*.01;line(g,coal,1+v*5,x-98*v,y+v*(H-y),x+98*v,y+v*(H-y))}
 }
 switch(i){
 case 27:
  bg(ink);for(let j=0;j<20;j++)line(g,'#4e5471',2,80,74,80+160*Math.cos(j*.314),74+160*Math.sin(j*.314));
  city(174,'#0e1520',ochre);dot(g,ochre,80,74,42);dot(g,paper,80,74,35);
  poly(ochre,45,95,115,95,96,132,64,132);
  for(let j=0;j<4;j++)rect(g,paper,64,132+j*6,32,3);
  line(g,red,4,74,124,62,69,79,83,97,69,86,124);
  rect(g,red,0,175,W,42);text('СВЕТ',207,32,paper);break;
 case 29:
  bg('#f4dba3');dot(g,red,83,102,71);
  for(let j=0;j<3;j++){
   const y=30+j*42;
   poly(j===1?paper:ink,12,y+42,75,y+42,148,y,135,y+42,75,y+68);
  }
  text('ВПЕРЁД!',207,31,ink);break;
 case 30:
  bg('#2a232c');for(let j=0;j<80;j++)line(g,j%2?ochre:red,1+r()*2,68,124,160*r(),r()*165);
  poly(red,0,37,96,62,72,109,0,85);line(g,ochre,7,0,36,96,62,68,136);
  poly(ink,15,126,145,126,108,175,53,175);rect(g,ochre,15,125,130,8);
  text('СТАЛЬ',205,31,paper);break;
 case 32:
  bg('#7bafc1');dot(g,paper,109,45,31);
  for(let j=0;j<3;j++){
   const x=j*59,y=[80,28,96][j];
   rect(g,ink,x,y,53,173);poly(j%2?red:paper,x,y,x+39,y+15,x+39,174,x,174);
   for(let b=y+21;b<166;b+=17)for(let a=3;a<36;a+=12)rect(g,ink,x+a,b+a*.32,7,10);
  }
  rect(g,red,0,173,W,43);text('СТРОЙ!',207,32,snow);break;
 case 34:
  bg('#35688a');dot(g,'#96c7c1',91,79,73);
  for(let j=0;j<6;j++)pine(j*35,149,54+r()*55,ink);
  ridge(148,paper,14);oval(snow,73,125,44,25);
  for(const x of [44,66,79,97])rect(g,snow,x,126,13,35);
  oval(snow,109,108,17,22,.55);oval(snow,124,110,15,10);dot(g,ink,137,109,4);
  text('СЕВЕР',202,33,ink);break;
 case 36: // The breakwater
  bg('#f39665');dot(g,paper,62,69,34);rect(g,sea,0,83,W,90);waves(84,'#ffc98088');
  poly(ink,0,160,119,124,193,96,240,96,240,160);
  poly(snow,159,110,171,31,188,31,199,110);rect(g,red,169,50,21,21);
  rect(g,ink,164,18,30,16);rect(g,ochre,169,21,20,9);poly(red,157,18,179,6,201,18);
  for(let k=0;k<4;k++)bird(75+k*16,24+r()*30,10,ink);break;
 case 37:
  bg('#e2d6ad');ridge(67,'#8e9779',38);ridge(104,'#495f56',24);
  for(let j=0;j<32;j++){const x=r()*W;pine(x,136,35+r()*74,ink)}
  ridge(133,snow,12);figure(96,107,.38,red,ink,ochre);figure(118,111,.29,blue,red,paper);break;
 case 38:
  bg('#292859');dot(g,'#d8cbde',185,32,21);city(94,'#423663','#eb8b82');city(108,ink,ochre);
  rect(g,'#514779',0,108,W,60);waves(108,'#e0809799');
  for(let j=0;j<6;j++){rect(g,ink,j*44,90,6,47);dot(g,ochre,j*44+3,88,4)}
  rect(g,ink,0,104,W,9);break;
 case 39:
  bg(ochre);dot(g,red,112,81,73);poly(ink,0,112,240,42,240,160,0,160);
  for(let j=0;j<3;j++){
   const x=52+j*71,y=84-j*19;oval(snow,x,y,40,9,-.33);
   poly(snow,x-9,y,x+13,y-43,x+21,y-44,x+9,y,x+16,y+25,x+7,y+28);
   poly(red,x-35,y+11,x-42,y-1,x-35,y-3,x-22,y+6);
  }text('АЭРОФЛОТ',148,32,paper);break;
 case 40:
  bg('#6c4938');rect(g,'#8a2734',0,101,W,65);rect(g,'#b38959',0,105,240,11);
  for(let j=0;j<7;j++)oval(j%2?red:ochre,55+r()*130,122+r()*19,17,12,r());
  oval('#ac8860',94,78,43,44);rect(g,coal,60,35,67,8);dot(g,coal,94,30,8);
  for(const s of [-1,1])orbit(94+s*43,71,18,15,0,ochre);
  oval(paper,81,70,6,26,.17);rect(g,ochre,90,96,8,26);rect(g,coal,65,123,60,8);
  rect(g,paper,163,75,31,39);oval(coal,178,75,16,5);break;
 case 41:
  bg('#b8d7ce');ridge(59,'#5e83a4',58);ridge(82,'#425887',38);ridge(99,'#394257',18);
  rect(g,'#528d9c',0,101,W,64);waves(102,'#fff6');poly(snow,0,104,47,83,115,107,48,115);
  text('БАЙКАЛ',38,35,ink);bird(194,47,16,ink);break;
 case 42:
  bg('#f4ba7e');ridge(80,'#934332',25);ridge(110,ochre,19);
  for(let j=0;j<23;j++)line(g,'#af6020',3,139,92,j*18-50,160);
  rect(g,red,65,75,84,29);rect(g,coal,65,45,43,37);rect(g,paper,70,50,31,23);
  rect(g,coal,133,48,5,32);for(const [x,b] of [[81,25],[141,15]]){dot(g,coal,x,105,b);dot(g,paper,x,105,b*.51)}
  text('ВСЁ ДЛЯ СЕЛА',31,28,coal);break;
 case 43:
  bg('#0e383d');for(let j=0;j<24;j++)oval('#659765',r()*W,r()*H,31,7,r()*6);
  for(let j=0;j<13;j++)petals(r()*W,r()*H,12+r()*24,j%3?paper:red,ochre);break;
 case 44:
  bg('#c5d3cf');rect(g,snow,0,84,W,80);city(87,'#65757b',paper);tracks(137,84);
  for(let j=0;j<6;j++){const x=120-j*j*5;line(g,ink,2,x,89+j*6,x,63-j*11,x+28,63-j*11)}
  rect(g,red,123,48,52,64);rect(g,ink,128,53,42,25);dot(g,paper,149,96,7);line(g,ink,2,147,48,131,32,151,17,168,32,147,48);break;
 case 45:
  bg('#dc9585');dot(g,'#fbedbd',58,62,42);ridge(122,'#704e58',18);
  for(let j=0;j<3;j++){
   const x=94+j*51;rect(g,ink,x,67,16,62);poly(ink,x-12,70,x-4,38,x+20,38,x+28,70);
   line(g,ink,3,x+7,39,x+7,13);rect(g,ink,x-14,84,44,3);
  }line(g,ink,4,0,95,238,49);text('ПОРТ',150,25,paper);break;
 case 46:
  bg('#c5422c');dot(g,paper,119,77,64);
  for(let j=0;j<5;j++){const y=30+j*18;line(g,ink,4,12,y,204,y+34)}
  poly(ink,20,137,103,34,136,60,234,7,143,81,107,71);
  dot(g,ink,105,39,12);text('СПОРТ',146,28,paper,183,95);break;
 case 47:
  bg('#153d65');for(let j=0;j<160;j++)dot(g,paper,r()*W,r()*H,r()*1.7);
  for(let j=0;j<23;j++)line(g,'#61dcbc44',6,10+j*10,33+26*Math.sin(j*.29),8+j*10,98+22*Math.sin(j*.29));
  ridge(119,ink,28);for(let j=0;j<16;j++)pine(r()*W,158,20+r()*48,ink);break;
 case 48:
  bg('#c9b986');rect(g,'#748559',0,93,W,70);
  for(let j=0;j<64;j++){const x=r()*W,y=52+r()*99;line(g,'#526046',2,x,y,x+13,162);dot(g,j%4?red:paper,x,y,4+r()*8);dot(g,coal,x,y,2)}
  for(let j=0;j<4;j++)bird(79+j*29,13+r()*25,10,coal);break;
 case 49:
  bg('#ebe7cd');rect(g,red,8,8,68,143);dot(g,ink,136,63,53);
  for(let j=0;j<3;j++)orbit(136,63,78,18,j*PI/3,blue);
  dot(g,ochre,136,63,14);text('АТОМ',146,28,ink,149,118);
  for(let j=0;j<3;j++)line(g,paper,5,18,31+j*19,61,31+j*19);break;
 case 50:
  bg('#f3bc75');dot(g,red,176,77,51);ridge(118,'#763c44',17);
  for(let j=0;j<5;j++){const x=19+j*46,y=44+r()*49;rect(g,coal,x,y,9,98);oval(ink,x+4,y,23,14);poly(ink,x-19,y,x+4,y-42,x+27,y)}
  for(let j=0;j<5;j++)bird(23+j*20,13+r()*23,8,coal);break;
 case 51:
  bg('#aacecc');rect(g,sea,0,98,W,62);waves(100,'#fff6');
  poly(ink,27,85,219,85,190,115,50,115);rect(g,snow,70,48,97,37);rect(g,red,90,26,20,29);
  for(let j=0;j<7;j++)dot(g,ink,79+j*13,66,4);
  poly(paper,4,140,51,121,112,139,207,125,240,153,240,160,0,160);text('АРКТИКА',25,24,ink,173,116);break;
 case 52:
  bg('#d5ac71');rect(g,coal,0,119,W,44);rect(g,red,0,127,W,10);
  for(let j=0;j<5;j++){const x=24+j*46,y=52+Math.abs(j-2)*12;figure(x,y,.76,[ink,sea,red,blue,coal][j],coal,paper)}
  text('ДРУЖБА',151,24,paper);break;
 case 53:
  bg('#424348');for(let j=0;j<25;j++)line(g,'#e59236',1+r()*3,118,107,r()*W,r()*85);
  poly(ink,0,118,69,50,121,104,199,48,240,75,240,160,0,160);
  poly(red,0,63,69,97,240,98,240,117,43,115);dot(g,ochre,46,87,27);
  for(let j=0;j<6;j++){dot(g,coal,31+j*34,117,13);dot(g,paper,31+j*34,117,4)}
  text('МЕТАЛЛ',151,23,snow);break;
 case 54:
  bg('#efe0b3');for(let j=0;j<6;j++){const x=j*44;poly(j%2?ink:red,x,0,x+40,0,214-x,160,181-x,160)}
  dot(g,ochre,120,80,54);dot(g,ink,120,80,35);dot(g,red,120,80,11);break;
 case 55:
  bg('#7997a5');rect(g,snow,0,86,W,90);ridge(99,'#c7d8d6',12);
  for(let j=0;j<4;j++){const x=20+j*58;rect(g,j%2?'#9c503a':'#416061',x,73,53,44);
   poly(paper,x-6,75,x+24,46,x+59,75);rect(g,ochre,x+9,86,16,19);rect(g,coal,x+34,80,13,37)}
  for(let j=0;j<330;j++)dot(g,snow,r()*W,r()*H,r()*2);break;
 case 56:
  bg('#193b57');dot(g,ochre,80,87,68);poly(ink,0,180,67,62,81,39,99,70,160,171,160,216,0,216);
  poly(snow,47,94,81,39,126,116,88,87,78,101,64,80);
  figure(50,148,.59,red,coal,paper);text('КАВКАЗ',204,30,paper);break;
 case 57:
  bg(paper);for(let j=0;j<12;j++)line(g,red,6,80,110,j*18-20,0);
  dot(g,red,80,109,66);poly(ink,4,187,78,47,157,187);
  text('1',155,116,paper);text('МАЯ',209,30,red);break;
 case 58:
  bg('#e6c9a6');rect(g,'#884c44',0,175,W,50);for(let j=0;j<23;j++){
   const x=17+r()*126,y=27+r()*74;
   line(g,'#496053',2,x,y,80,145);petals(x,y,r()*11+6,j%2?'#a56295':snow,ochre);
  }oval(blue,80,151,35,43);rect(g,blue,60,99,40,37);rect(g,paper,47,151,66,9);break;
 case 59:
  bg(ink);for(let j=0;j<9;j++)orbit(81,93,26+j*10,8+j*4,-.92,j%3?blue:paper);
  dot(g,'#b1cecc',80,91,36);oval(snow,69,76,15,7,-.53);
  for(let j=0;j<4;j++)line(g,ochre,3,64+j*9,108,7+j*14,183);
  text('СПУТНИК',207,27,paper);break;
 case 60:
  bg('#e1af55');for(let j=0;j<10;j++)line(g,coal,3,17+j*14,138,3+j*16,215);
  oval(ink,62,96,24,61,-.37);oval(paper,80,86,24,34,-.33);dot(g,red,79,79,14);
  line(g,coal,8,66,36,117,185);line(g,coal,8,44,47,95,196);
  text('ЛЫЖИ',32,33,ink);break;
 case 61:
  bg('#f1d5bc');dot(g,'#cf6562',80,87,65);for(let j=0;j<6;j++)pine(j*32,193,85+r()*58,ink);
  ridge(171,snow,24);poly(red,33,143,72,37,110,143);figure(72,113,.61,red,paper,coal);
  text('ЗИМА',207,25,ink);break;
 case 62:
  bg('#2b6964');for(let j=0;j<20;j++)rect(g,'#16433e',j*10,0,3,H);
  for(let j=0;j<10;j++){const x=18+r()*122,y=35+r()*137;oval('#81ad75',x,y,21,5,r()*4);dot(g,red,x,y+11,8)}
  bird(80,65,57,paper);text('БЕРЕГИ ЛЕС',204,25,paper);break;
 case 63:
  bg('#c5a18e');rect(g,'#efcf98',20,8,119,178);rect(g,red,27,17,105,159);
  for(let j=0;j<5;j++)for(let k=0;k<8;k++){const x=39+j*20,y=28+k*20;
   poly((j+k)%2?ink:ochre,x,y-10,x+10,y,x,y+10,x-10,y);dot(g,paper,x,y,3)}
  for(let j=0;j<24;j++)line(g,coal,2,21+j*5,186,20+j*5,201);break;
 case 64:
  bg('#1f2c51');dot(g,'#e6adb2',80,96,73);
  for(let j=0;j<5;j++)line(g,ink,2,0,141+j*9,160,102+j*9);
  line(g,ink,7,67,107,80,47,124,39,110,106);oval(ink,55,108,17,11,-.4);oval(ink,98,107,17,11,-.4);
  text('МУЗЫКА',203,27,snow);break;
 case 65:
  bg(red);poly(ink,0,80,160,12,160,216,0,216);dot(g,paper,60,103,54);
  for(let j=0;j<6;j++)line(g,red,6,10+j*19,171,37+j*18,64);
  poly(paper,52,136,135,49,148,65,78,142);poly(ink,99,90,132,51,142,64);
  text('ВЫШЕ!',202,39,ochre);break;
 case 66:
  bg('#e4c197');dot(g,red,78,81,69);city(181,ink,paper);
  for(let j=0;j<4;j++){const x=j*44;line(g,paper,3,x,123,x+21,51);bird(x+16,64,23,ink)}
  text('НОВЫЙ ДОМ',207,25,ink);break;
 case 67:
  bg('#b8dbcb');rect(g,'#366679',0,75,W,148);waves(76,'#ffffea55');
  poly(ink,8,174,79,110,81,78,96,108,156,149,109,143,72,129);
  dot(g,snow,89,93,22);dot(g,red,89,93,13);bird(92,35,37,ink);
  text('ЧЁРНОЕ МОРЕ',206,24,snow);break;
 case 68:
  bg('#272330');for(let j=0;j<7;j++)oval('#77542f',79,110,70-j*4,99-j*5);
  oval(ink,79,110,56,86);for(let j=0;j<6;j++)petals(54+j%2*47,60+Math.floor(j/2)*45,19,j%2?red:paper,ochre);break;
 case 69:
  bg('#f4ba4e');dot(g,red,81,103,74);figure(51,85,1.22,ink,paper,red);
  line(g,paper,4,91,126,133,99,135,151,95,173,66,157);
  poly(snow,68,109,98,124,99,168,62,151);text('УЧИСЬ!',35,33,ink);break;
 case 70:
  bg('#244454');for(let j=0;j<7;j++)orbit(80,113,36+j*10,36+j*10,0,'#42767a');
  rect(g,coal,19,83,122,85);rect(g,'#af5a32',24,88,112,74);line(g,paper,3,124,83,146,17);
  for(let j=0;j<12;j++)rect(g,coal,31+j*4,94,2,60);
  rect(g,paper,85,103,41,12);dot(g,coal,106,141,12);text('РАДИО',204,30,paper);break;
 case 71:
  bg(paper);for(let j=0;j<6;j++)poly(j%2?red:blue,0,j*32,160,75,0,32+j*32);
  rect(g,ink,55,36,57,51);dot(g,ink,54,30,26);dot(g,ink,105,30,23);
  dot(g,paper,54,30,9);dot(g,paper,105,30,8);poly(ink,111,59,142,41,142,84,111,69);
  line(g,ink,6,37,182,85,85,138,182);text('КИНО',208,32,ink);break;
 case 72:
  bg('#a4b7c8');dot(g,snow,97,46,32);ridge(112,'#53677b',48);ridge(143,ink,34);
  line(g,ink,3,0,20,160,93);line(g,ink,4,72,53,72,74);
  rect(g,red,42,69,62,49);rect(g,paper,49,74,48,21);text('ЭЛЬБРУС',204,29,paper);break;
 case 73:
  bg('#faf0cc');dot(g,'#dd8047',81,99,69);for(let j=0;j<8;j++){
   const x=36+r()*89,y=75+r()*87;line(g,ink,2,82,196,x,y);oval(sea,x,y,8,28,r()*2-1);
  }petals(76,68,36,red,ink);petals(114,106,20,paper,red);break;
 case 74:
  bg('#101f3e');for(let j=0;j<27;j++)line(g,'#52668d',1,20+r()*172,0,-r()*90,H);
  city(152,'#344368',ochre);rect(g,ink,0,152,W,70);waves(152,'#e88d6955');
  figure(81,108,.79,coal,coal,ochre);line(g,paper,2,84,121,84,49);
  poly(red,17,85,32,61,72,48,112,51,148,79,94,71,65,72);break;
 case 75:
  bg('#d4cda9');dot(g,ochre,87,73,55);poly(red,0,172,160,48,160,216,0,216);
  poly(ink,51,142,31,34,64,26,95,137);poly(paper,63,131,48,47,60,42,85,128);
  line(g,ink,13,16,67,98,43);line(g,ink,7,91,141,131,77);
  text('МАСТЕР',203,31,paper);break;
 default:{
  const n=i-76;
  bg(['#99816f','#b7ac94','#79808a','#94725c','#cdb89d'][n]);
  if(n%2)city(126,'#605754','#caba95');else for(let j=0;j<7;j++)pine(r()*W,166,35+r()*97,'#494744');
  rect(g,'#ddd3bd',0,136,180,63);
  const family=[[1.27],[.97,.78],[.7,1.1,.84],[1.1],[1,.55,1]][n];
  family.forEach((s,j)=>figure(90+58*(j-(family.length-1)/2),179-s*87,s,j%2?'#746250':'#343239',n%2?'#efe0c4':coal,'#af947a'));
  break;
 }
 }
 g.strokeStyle=photo?snow:paper;g.lineWidth=photo?16:8;g.strokeRect(0,0,W,H);g.restore();
}
