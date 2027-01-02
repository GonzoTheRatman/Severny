// One revolved mesh per body. Rolled seams, feet and shoulders are part
// of the profile, so identical goods still share one instanced draw.
function wareShape(path,n=14){
 return new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x,y)),n);
}
const preserveForm=wareShape([[0,0],[.5,0],[.5,.04],[.473,.055],[.473,.94],[.5,.96],[.5,1],[.43,1],[.41,.978],[.31,.978],[.29,.99],[.27,.978],[0,.978]]);
const flaskForm=wareShape([[0,0],[.425,0],[.49,.035],[.5,.082],[.49,.1],[.49,.635],[.5,.65],[.48,.705],[.405,.767],[.226,.822],[.21,.87],[.21,.927],[.26,.94],[.26,.96],[0,.96]]);
const flaskCap=wareShape([[0,0],[.47,0],[.5,.08],[.5,.26],[.46,.32],[.5,.4],[.5,.87],[.43,1],[0,1]],12);
const cupStripe=new T.CylinderGeometry(.5,.5,1,24,1,true);
const paperBand=new T.CylinderGeometry(.5,.5,1,16,1,true,-1.23,2.46);
const houseLabels=material(await atlasBoot(4,72,function pantryLabel(g,r,i,s){
 const fg=['#9f3324','#274e62','#44623f','#7d4930'][i%4];
 rect(g,'#f3dfb8',0,0,s,s);
 for(const y of [4,64])rect(g,fg,0,y,s,4);
 dot(g,fg,36,23,12);dot(g,'#e7b655',36,23,8);
 for(const x of [30,36,42])line(g,fg,2,36,31,x,18);
 g.fillStyle=fg;g.textAlign='center';g.font='bold 15px Arial';
 g.fillText(['МОРС','МОЛОКО','МАСЛО','КВАС','ЧАЙ','САХАР','СОЛЬ','КОФЕ','РИС','КАША','МУКА','ПЕРЕЦ','МЕД','СОДА','СОК','КАКАО'][i],36,51,66);
 for(let j=0;j<3;j++)rect(g,fg,13+j*16,56,13,1);
 grain(g,r,24);
}),'PANTRY',4);
function pantryTin(x,y,z,d,h,c,label,index){
 put(preserveForm,enamel,c,x,y,z,d,h,d);
 put(paperBand,label,whiteC,x,y+h*.5,z,d*.965,h*.84,d*.965,0,0,index);
}
function labelledBottle(x,y,z,d,h,c,cap,label,index){
 put(flaskForm,enamel,c,x,y,z,d,h,d);
 put(flaskCap,enamel,cap,x,y+h*.922,z,d*.58,h*.078,d*.58);
 cyl(x,y+h*.906,z,d*.477,h*.025,0xd4b169,enamel);
 put(paperBand,label,whiteC,x,y+h*.398,z,d*.995,h*.406,d*.995,0,0,index);
}
function paperPacket(x,y,z,d,c,label,index){
 box(x,y+.115,z,.152,.23,d,c);
 face(x,y+.116,z+d/2+.001,.151,.225,whiteC,label,0,index);
 box(x,y+.232,z,.155,.006,d+.002,0xe2d6ae);
 box(x+.075,y+.12,z-d*.28,.004,.215,.012,0xb6a98a);
}
function chinaCup(x,y,z,c,tea,trim){
 put(tumbler,enamel,c,x,y,z,.107,.116,.107);
 ring(x+.059,y+.068,z,.081,.078,c);
 cyl(x,y+.098,z,.09,.005,tea);
 cyl(x,y+.006,z,.082,.011,trim,enamel);
 for(const h of [.082,.105]){const d=.091+h*.165;put(cupStripe,enamel,trim,x,y+h,z,d,.004,d)}
}
function hardback(x,y,z,w,h,d,c){
 const cover=Math.min(.005,h*.13);
 box(x,y+h*.5,z,w-.009,h-cover*2,d-.009,0xe5d6ae);
 for(const a of [cover/2,h-cover/2])box(x,y+a,z,w,cover,d,c);
 box(x,y+h/2,z+d*.49,w,h,d*.055,c);
 box(x-w*.22,y+h*.53,z+d*.523,w*.21,h*.34,.002,0xe3c68b);
 for(const s of [-1,1])box(x+s*w*.41,y+h/2,z+d*.523,.006,h*.93,.002,0xd4ac62);
}
function deskPen(x,y,z,c){
 bar(x,y,z-.086,x,y,z+.08,.012,c);
 bar(x,y,z-.092,x,y,z-.044,.015,0x35312d);
 bar(x+.008,y,z-.09,x+.008,y,z-.054,.004,brass);
 bar(x,y,z+.08,x,y,z+.092,.007,steel);
}
