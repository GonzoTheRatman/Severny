// Shared gameplay effects. Each short sound is baked once, then played as
// one voice even when it contains many little impacts. No external samples.
const fxEnabled=()=>selectedMode==='free'||selectedMode==='story';
const fxRandom=rng('effects');
const fxMix={output:null,samples:new Map(),loops:new Map(),voices:new Set(),last:new Map(),
 foot:1,gear:0,ambientAt:0,bus:null,doors:false};
function fxOutput(){
 if(!fxMix.output){
  const c=ac.createDynamicsCompressor();
  c.threshold.value=-14;c.knee.value=9;c.ratio.value=5;c.attack.value=.004;c.release.value=.17;
  c.connect(bus);fxMix.output=c;
 }
 return fxMix.output;
}
function fxSample(name,variant=0){
 const key=variant?name+variant:name;
 if(fxMix.samples.has(key))return fxMix.samples.get(key);
 const rate=24000,r=rng('effect',key),data=new Float32Array(rate*3);
 let end=0;
 // Damped resonances and filtered friction. Times are seconds, pitches in Hz.
 function layer(at,length,hz,to,level,attack,noise=false){
  const start=Math.round(at*rate),n=Math.round(length*rate);
  let phase=0,low=0,dc=0;
  end=Math.min(data.length,Math.max(end,start+n));
  for(let i=0;i<n&&start+i<end;i++){
   const u=i/n,f=hz+(to-hz)*u*(2-u);
   const env=Math.min(1,i/(attack*rate))*Math.exp(-5*u)*(1-u*u);
   if(noise){
    low+=(r()*2-1-low)*Math.min(.95,5*f/rate);
    dc+=(low-dc)*.026;
    data[start+i]+=(low-dc)*level*env;
   }else{
    phase+=TAU*f/rate;
    data[start+i]+=Math.sin(phase)*level*env;
   }
  }
 }
 const tone=(at,hz,to,v,d)=>layer(at,d,hz,to,v,.0018);
 const rub=(at,hz,to,v,d,attack=.003)=>layer(at,d,hz,to,v,attack,true);
 const thump=(at,f,v)=>{tone(at,f,f*.35,v,.19);rub(at,870,190,v*1.6,.19)};
 const ticks=(n,at,span,f,v)=>{for(let i=0;i<n;i++)rub(at+r()*span,f,720,v*(.4+r()*.6),.013+r()*.038)};
 switch(name){
  case 'snow':case 'grass':case 'asphalt':case 'concrete':case 'wood':case 'lino':{
   // Rounded heel pressure followed by a softer roll across the sole.
   const [body,grain,level]=({snow:[88,1450,.24],grass:[82,1120,.2],asphalt:[110,1580,.19],
    concrete:[120,940,.18],wood:[139,670,.17],lino:[102,800,.15]})[name];
   const roll=.052+r()*.025;
   layer(0,.176,body,body*.62,.082,.014);
   rub(0,510,190,.27,.198,.011);
   rub(roll,grain,360,level,.216,.024);
   if(name==='snow'){
    rub(.009,1250,560,.28,.31,.033);
    for(let i=0;i<12;i++)rub(.018+r()*.128,1850+r()*940,720,.064,.073,.009);
   }else if(name==='grass')rub(.083,1940,890,.14,.27,.039);
   else if(name==='asphalt')for(let i=0;i<7;i++)rub(r()*.09,2100,630,.071,.061,.006);
   else if(name==='wood')layer(.008,.225,213,201,.031,.011);
   else if(name==='lino')rub(roll+.022,1140,510,.107,.116,.017);
   else layer(.012,.148,172,137,.022,.009);
   break;
  }
  case 'switch':rub(0,4900,1100,.29,.042);tone(.002,970,430,.068,.054);thump(.021,279,.082);break;
  case 'door':{
   // A quiet latch release and a short, soft wooden movement.
   rub(0,1800,620,.075,.045,.009);
   tone(.006,310,218,.032,.055);
   rub(.031,680,320,.085,.24,.055);
   tone(.05,148,123,.019,.19);
   break;
  }
  case 'cupboard':case 'shut':case 'carDoor':{
   const car=name==='carDoor',close=name==='shut',at=car?.081:close?.145:.245;
   rub(0,3500,960,.25,.08);tone(.017,475,282,.083,.086);
   rub(.025,700,390,.29,.35,.04);
   if(!car)tone(.048,close?543:427,close?296:529,.028,.21);
   else{tone(.1,97,76,.112,.38);ticks(7,.12,.079,3200,.058)}
   thump(at,car?113:178,car?.32:close?.21:.145);
   tone(at+.012,car?371:284,car?309:242,.055,.23);
   rub(at+.035,2250,700,.2,.11);break;
  }
  case 'cloth':rub(0,1480,430,.31,.32,.022);rub(.084,2600,800,.15,.23,.035);break;
  case 'paper':rub(0,3550,730,.23,.21,.019);ticks(10,.02,.14,4100,.061);
   rub(.106,1530,4010,.31,.32,.036);rub(.22,3700,1020,.17,.21);break;
  case 'ratchet':{
   for(const at of [0,.218,.441]){
    thump(at,227,.113);
    for(let i=0;i<6;i++){
     const t=at+.023+i*.016;
     rub(t,4690,1360,.204,.023);tone(t,1870,1660,.061,.036);
    }
   }
   tone(.596,1280,1263,.074,.32);thump(.59,381,.156);break;
  }
  case 'scrap':case 'bench':{
   const bench=name==='bench',start=bench?.238:0;
   if(bench){thump(0,173,.224);rub(.046,1800,410,.31,.37);thump(.154,264,.187)}
   for(let i=0;i<7;i++){
    const at=start+i*.041+r()*.025,f=584+r()*1240;
    tone(at,f,f*.985,.064,.186);tone(at,f*2.39,f*2.33,.024,.122);
    rub(at,4350,1300,.16,.069);
   }
   break;
  }
  case 'swing':rub(0,450,3200,.46,.32,.049);rub(.068,1300,290,.21,.23,.02);break;
  case 'glass':case 'ceramic':case 'metal':case 'solid':case 'break':case 'smash':{
   const glass=name==='glass'||name==='break',metal=name==='metal',broken=name==='break'||name==='smash';
   thump(0,metal?246:glass?317:152,broken?.22:.135);
   rub(0,3700,510,broken?.44:.24,.116);
   if(name==='solid'){tone(.008,282,160,.087,.15);break}
   const root=glass?1931:metal?683:1184;
   for(const a of [1,1.56,2.38])tone(.002,root*a,root*a*.995,.074/a,metal?.59:.32);
   if(broken){
    rub(.018,6600,1800,.39,.33);ticks(22,.025,.28,5950,.16);
    for(let i=0;i<15;i++){
     const at=.034+r()**2*.57,f=(glass?2150:1090)*(1+r()*1.4);
     tone(at,f,f*.99,.044*(1-at),.09+r()*.21);
     rub(at,4700,1470,.107,.04);
    }
   }
   break;
  }
  case 'spill':case 'tapOff':case 'flush':{
   const flush=name==='flush',drip=name==='tapOff';
   rub(0,flush?1800:3300,490,drip?.11:.36,flush?2.45:.53,flush?.09:.012);
   for(let i=0;i<(flush?30:drip?3:12);i++){
    const at=.045+r()*(flush?2.25:.48),f=flush?86+r()*132:510+r()*920;
    tone(at,f,f*1.76,flush?.073:.034,.05+r()*.116);
   }
   if(flush)rub(1.63,625,150,.49,1.24,.15);
   break;
  }
  case 'starter':for(let j=0;j<4;j++)thump(j*.085,96+j*6,.15);
   layer(0,.64,337,542,.078,.056);tone(.27,46,108,.18,.61);rub(.28,921,167,.34,.52);
   tone(.46,107,39,.134,.69);break;
  case 'shift':thump(0,162,.15);rub(.04,1370,360,.16,.13);break;
  case 'skid':rub(0,2850,680,.36,.48,.034);tone(.026,676,420,.042,.39);tone(.04,911,784,.027,.29);break;
  case 'scrape':rub(0,3400,570,.54,.67);ticks(22,0,.31,5100,.144);tone(.02,459,218,.08,.54);break;
  case 'bump':thump(0,126,.25);rub(.009,810,270,.22,.14);tone(.032,196,98,.051,.23);break;
  case 'crumple':
   thump(0,104,.45);rub(.008,2100,230,.58,.34);
   for(let i=0;i<5;i++){
    const at=.016+i*.019+r()*.012;
    tone(at,211+r()*188,106+r()*66,.079,.18);rub(at,2400,480,.26,.084);
   }
   thump(.086,78,.21);ticks(12,.11,.25,3100,.095);break;
  case 'crash':thump(0,101,.44);rub(0,3200,210,.62,.48);thump(.058,179,.26);
   tone(.033,573,147,.126,.42);ticks(25,.06,.37,5700,.21);
   for(let j=0;j<6;j++)thump(.13+r()*.55,160+r()*400,.045);break;
  case 'bus':rub(0,3400,460,.32,1.05,.043);rub(.129,1480,770,.33,.6,.077);
   layer(.08,.53,891,394,.034,.045);thump(.38,137,.18);thump(.435,190,.11);break;
  case 'lift':tone(0,818,817,.086,1.02);tone(0,1583,1582,.031,.51);rub(.12,890,380,.33,.7);thump(.48,140,.18);break;
  case 'bird':for(let i=0;i<3;i++){const f=2070+r()*1060;layer(i*.14,.16,f,f+820,.084,.013)}break;
  case 'impact':thump(0,121,.32);rub(.016,1750,280,.26,.17);rub(.054,770,290,.24,.22);break;
  case 'blast':thump(0,121,.43);rub(0,4150,140,.55,.69);tone(.024,82,27,.38,1.65);
   rub(.07,480,100,1.2,2.8,.07);rub(.37,1100,250,.43,2.35,.15);ticks(48,.17,1.28,3900,.14);break;
  default:thump(0,134,.22);rub(.014,1720,330,.18,.15);
 }
 // Leave room for simultaneous sounds before the compressor.
 let peak=0;
 for(let i=0;i<end;i++)peak=Math.max(peak,Math.abs(data[i]));
 if(peak>.68)for(let i=0;i<end;i++)data[i]*=.68/peak;
 const sample=ac?ac.createBuffer(1,end,rate):new AudioBuffer({numberOfChannels:1,length:end,sampleRate:rate});
 sample.getChannelData(0).set(data.subarray(0,end));
 fxMix.samples.set(key,sample);return sample;
}
async function prepareTravelSounds(){
 // AudioBuffer needs no live audio context or permission to play sound.
 if(typeof AudioBuffer==='undefined')return;
 for(const name of ['starter','carDoor','shift','skid','scrape','crash','bump','crumple','break','impact','bus','door','lift']){
  await bootSlice('Звуки',.94);
  fxSample(name);
 }
 for(const surface of ['snow','grass','asphalt','concrete','wood','lino'])for(let i=0;i<4;i++){
  await bootSlice('Звуки',.94);
  fxSample(surface,i);
 }
}
// Pan in the listener's current frame, including the third-person camera.
function fxPan(p){
 const m=camera.matrixWorld.elements,dx=p.x-player.x,dz=p.z-player.z;
 return Math.max(-1,Math.min(1,(dx*m[0]+dz*m[8])/Math.max(1,Math.hypot(dx,dz))));
}
function fxPlay(name,volume=1,p=null,pitch=1,pan=0,variant=0){
 if(!ac||!fxEnabled())return false;
 const now=ac.currentTime;
 if(fxMix.voices.size>=24||now-(fxMix.last.get(name)??-1)<.036)return true;
 if(p){
  volume/=1+.038*((p.x-player.x)**2+(p.z-player.z)**2);
  if(volume<.012)return true;
  pan=fxPan(p);
 }
 const n=ac.createBufferSource(),g=ac.createGain(),stereo=ac.createStereoPanner();
 n.buffer=fxSample(name,variant);n.playbackRate.value=pitch*(.943+.114*fxRandom());
 g.gain.value=volume;stereo.pan.value=pan;
 n.connect(g).connect(stereo).connect(fxOutput());
 fxMix.voices.add(n);fxMix.last.set(name,now);
 n.onended=()=>{fxMix.voices.delete(n);stereo.disconnect()};
 n.start();return true;
}
function step(surface){
 if(!ac)return;
 fxMix.foot*=-1;
 const variant=(fxMix.variant??0)+1+Math.floor(fxRandom()*3);
 fxMix.variant=variant%4;
 const strength=(sprintToggled?.96:.78)*(.93+.14*fxRandom());
 fxPlay(surface,strength,null,sprintToggled?1.035:1,.045*fxMix.foot,fxMix.variant);
}
const fxMetal=new Set(['teapot','knife','spoon','pot','tray','tin','samovar','axe','lamp','pan','iron','bucket','kettle']);
function fxProp(b,speed,broken){
 const glass=b.kind==='glass'||b.kind==='bottle'||b.kind==='vase'||b.kind==='frame'||b.kind==='clock'||b.kind==='lamp';
 const name=broken?(glass?'break':'smash'):b.soft?'cloth':glass?'glass':b.fragile?'ceramic':fxMetal.has(b.kind)?'metal':'solid';
 fxPlay(name,Math.min(.94,.15+speed*.103),b.point,1.13-.113*b.mass);
}
// Updated on the existing audio tick, not on every rendered frame. Each
// active source owns one filtered loop and is retired when no longer heard.
function fxLoop(key,kind,f,cut,volume,pan=0){
 if(volume<.0007)return;
 const t=ac.currentTime;
 let v=fxMix.loops.get(key);
 if(!v){
  if(fxMix.loops.size>=20)return;
  const noise=kind==='noise',n=noise?ac.createBufferSource():ac.createOscillator();
  const filter=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner();
  if(noise){n.buffer=noiseBuffer;n.loop=true;n.playbackRate.value=.88+.24*fxRandom()}
  else{n.type=kind;n.frequency.value=f}
  filter.frequency.value=cut;g.gain.value=0;p.pan.value=pan;
  n.connect(filter).connect(g).connect(p).connect(fxOutput());
  if(noise)n.start(t,fxRandom()*3);else n.start(t);
  v={n,g:g.gain,p,filter:filter.frequency};fxMix.loops.set(key,v);
 }
 v.live=true;
 if(kind!=='noise')v.n.frequency.setTargetAtTime(f,t,.062);
 v.filter.setTargetAtTime(cut,t,.08);v.p.pan.setTargetAtTime(pan,t,.055);
 v.g.setTargetAtTime(volume,t,.065);
}
function fxCar(){
 const rate=Math.abs(speed),load=!!(keys.KeyW||keys.KeyS)&&!keys.Space;
 // Gear changes affect sound alone. Separate up/down thresholds avoid chatter.
 const gears=[0,5.6,10.8,17.4,25.2];
 let gear=fxMix.gear;
 if(speed<0)gear=0;
 else if(rate>gears[gear+1])gear++;
 else if(gear&&rate<gears[gear]-.9)gear--;
 if(gear!==fxMix.gear){if(time-crashSoundAt>.38)fxPlay('shift',.44);fxMix.gear=gear}
 if(time-bumper.scrape<.15&&rate>2){
  fxLoop('grind','noise',0,740+bumper.grind*1540,.16*bumper.grind,bumper.pan);
  fxLoop('panel','triangle',118+rate*4+Math.sin(time*47)*8,410,.037*bumper.grind,bumper.pan);
 }
 const rev=35+rate*16/(1+gear*.79)+(load?8:0)+Math.sin(time*16)*.66;
 const outside=chase.enabled?1.18:.91;
 fxLoop('motor','triangle',rev,350,(load?.133:.092)*outside);
 fxLoop('exhaust','sawtooth',rev*1.998,rev*(load?4.7:2.8),(load?.044:.025)*outside,-.12);
 const road=onLot(player.x,player.z)||roadAt(player.x,player.z);
 fxLoop('rolling','noise',0,road?745+rate*34:392+rate*15,Math.min(.164,rate*(road?.006:.014)));
 fxLoop('rush','noise',0,390+rate*25,Math.min(.18,.00023*rate*rate),.2);
 if(keys.Space&&rate>5||carDrifting(rate,steer,keys.Space)){
  fxLoop('slide','noise',0,road?2450:1100,.11,-steer*.46);
  if(road&&!fxMix.skidding&&time-crashSoundAt>.28)fxPlay('skid',.33);
  fxMix.skidding=true;
 }else{
  fxMix.skidding=false;
 }
 if(keys.KeyE&&atPump()&&pumpStopped()&&workshop.fuel<100){
  fxLoop('pump','triangle',91+Math.sin(time*19)*6,288,.066,.5);
  fxLoop('fuel','noise',0,1270,.117,.52);
 }
}
function fxTransit(){
 let best=riding,d=best?0:32;
 if(!best)for(const v of transit.fleet){
  const dist=Math.hypot(v.x-player.x,v.z-player.z);
  if(dist<d){best=v;d=dist}
 }
 if(best){
  const gain=(riding?.86:1)/(1+.024*d*d),pan=riding?0:fxPan(best);
  const moving=best.open?0:Math.min(1,(best.elapsed-busDwell)*.45,(best.stop.leg-best.elapsed)*.47);
  fxLoop('diesel','sawtooth',42+moving*33+Math.sin(time*23),204+moving*96,gain*.092,pan);
  fxLoop('busWheels','noise',0,682,moving*.15*gain,pan);
  if(fxMix.bus===best&&fxMix.doors!==best.open)fxPlay('bus',gain,null,best.open?.93:1.13,pan);
  fxMix.doors=best.open;
 }
 fxMix.bus=best;
}
function fxRoom(){
 if(!inside?.actions)return;
 const grid=buildingServices();
 for(const d of inside.actions){
  if(!d.fx||!d.on||d.owner?.packed||d.needsPower&&grid.power||d.needsWater&&grid.supply&&grid.return)continue;
  const gain=1/(1+.24*d.point.distanceToSquared(camera.position)),pan=fxPan(d.point);
  const wobble=Math.sin(time*4.3+d.point.z);
  switch(d.fx){
   case 'tap':case 'shower':{
    const spray=d.fx==='shower';
    fxLoop(d,'noise',0,(spray?3400:2130)+wobble*210,gain*(spray?.118:.084),pan);
    fxLoop(d.point,'noise',0,610+wobble*120,gain*.115,pan);
    if(!spray&&fxRandom()<.085)fxPlay('tapOff',gain*.42,d.point,1.32);
    break;
   }
   case 'washer':fxLoop(d,'triangle',58+31*d.t+4*wobble,216,gain*.052,pan);break;
   case 'hood':fxLoop(d,'noise',0,543,gain*.144,pan);break;
   case 'stove':fxLoop(d,'noise',0,3100,gain*.024,pan);break;
   case 'phone':fxLoop(d,'sine',425,680,gain*.024,pan);break;
   case 'radio':fxLoop(d,'noise',0,1260+wobble*643,gain*.071,pan);break;
  }
 }
}
function fxTick(indoor){
 for(const v of fxMix.loops.values())v.live=false;
 if(fxEnabled()){
  if(driving)fxCar();else fxMix.gear=0;
  if(indoor){fxRoom();fxMix.bus=null}
  else{
   fxTransit();linesideSound();
   if(summerActive()){
    const breeze=.7+.3*Math.sin(time*.67);
    fxLoop('leaves','noise',0,2510,.049*breeze*wx.wind,-.52);
    if(time>fxMix.ambientAt&&U.night.value<.35&&!driving&&!riding){
     fxMix.ambientAt=time+9+fxRandom()*21;
     fxPlay('bird',.42,null,.88+.33*fxRandom(),fxRandom()*1.7-.85);
    }
   }else fxLoop('flurry','noise',0,2140,wx.snow*.043,.51);
  }
 }else{
  fxMix.bus=null;fxMix.gear=0;
  for(const n of fxMix.voices)n.stop();
  fxMix.voices.clear();fxMix.last.clear();
  fxMix.output?.disconnect();fxMix.output=null;
 }
 retireFxLoops();
}
function retireFxLoops(all=false){
 for(const [key,v] of fxMix.loops)if(all||!v.live){
  v.g.setTargetAtTime(0,ac.currentTime,.028);v.n.stop(ac.currentTime+.15);
  v.n.onended=()=>v.p.disconnect();fxMix.loops.delete(key);
 }
}
