// 12 · Web Audio. Filtered noise, resonators and a short room reflection.
let ac,noiseBuffer,bus,echo,windSound,hum,hiss,tvSound,nextDog=11,nextTrain=23;
let stageShowing=()=>false; // set by the residents module once the town's duties exist
const soundR=rng('sound');
// Automated browsers can capture this stream without sending sound to speakers.
// Normal player sessions retain the usual hardware output.
function testAudioRequested(){
 return typeof window!=='undefined'&&(
  (typeof navigator!=='undefined'&&navigator.webdriver===true)||
  new URLSearchParams(window.location.search).get('severnyTestAudio')==='1'
 );
}
function soundDestination(context){
 if(!testAudioRequested())return context.destination;
 // Fail silent if the browser cannot provide a capture destination.
 if(!context.createMediaStreamDestination)return null;
 let output;
 try{output=context.createMediaStreamDestination()}catch{return null}
 let recorder=null,chunks=[];
 window.__severnyTestAudio={
  stream:output.stream,
  start(){
   if(recorder?.state==='recording')return false;
   chunks=[];recorder=new MediaRecorder(output.stream);
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   recorder.start();return true;
  },
  stop(){
   if(!recorder||recorder.state==='inactive')return Promise.resolve(null);
   return new Promise((resolve,reject)=>{
    recorder.onerror=()=>reject(Error('Audio capture failed'));
    recorder.onstop=()=>{
     const reader=new FileReader();
     reader.onload=()=>resolve(reader.result);
     reader.onerror=()=>reject(reader.error);
     reader.readAsDataURL(new Blob(chunks,{type:recorder.mimeType}));
    };
    recorder.stop();
   });
  }
 };
 return output;
}
function voice(freq,volume,kind,cut){
 const gain=ac.createGain(),filter=ac.createBiquadFilter();filter.frequency.value=cut;
 const n=kind==='noise'?ac.createBufferSource():ac.createOscillator();
 if(kind==='noise'){n.buffer=noiseBuffer;n.loop=true}else{n.type=kind;n.frequency.value=freq}
 gain.gain.value=volume;n.connect(filter).connect(gain).connect(bus);return {n,gain:gain.gain,filter:filter.frequency};
}
function continuous(freq,kind,cut){let v=voice(freq,.0001,kind,cut);v.n.start();return v}
function soundInit(){
 if(ac){ac.resume();return}
 ac=new AudioContext();const output=soundDestination(ac);
 bus=ac.createGain();bus.gain.value=.62;if(output)bus.connect(output);
 const delay=ac.createDelay();delay.delayTime.value=.083;echo=ac.createGain();bus.connect(delay).connect(echo);if(output)echo.connect(output);
 noiseBuffer=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);let data=noiseBuffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=soundR()*2-1;
 windSound=continuous(0,'noise',390);hum=continuous(100,'triangle',240);
 hiss=continuous(0,'noise',2300);tvSound=continuous(143,'sawtooth',420);updateSoundSpace();
 setInterval(musicTick,40);
}
// Public buildings share the town scene, so `inside` stays null in them. This is
// the "you are indoors" test for sound. Scene and collision code still use `inside`.
function indoorNow(){
 const x=player.x,z=player.z;
 return !!inside||inStation(x,z)||inSchool(x,z)||inCanteen(x,z)||inPost(x,z)||inPharmacy(x,z)||inShop(x,z)||inHall(x,z);
}
function updateSoundSpace(){
 if(!ac)return;
 const room=indoorNow();
 if(fxEnabled())echo.gain.setTargetAtTime(room?(flat?.091:.205):driving?.061:.027,ac.currentTime,.065);
 else{echo.gain.cancelScheduledValues(ac.currentTime);echo.gain.value=room?(flat?.13:.31):.038}
}
function pulse(kind,f,to,cut,volume,duration,wait=0){
 if(!ac)return;
 const t=ac.currentTime+wait,v=voice(f,.0001,kind,cut);
 v.gain.exponentialRampToValueAtTime(volume,t+Math.min(.035,duration*.18));
 v.gain.exponentialRampToValueAtTime(.0001,t+duration);
 if(f)v.n.frequency.exponentialRampToValueAtTime(to,t+duration);
 if(fxEnabled()&&kind==='noise')v.n.start(t,fxRandom()*3);else v.n.start(t);
 v.n.stop(t+duration+.01);
}
// Short in-world sounds share the existing effects bus, filter and room echo.
function fieldSound(id){
 if(!ac)return;
 const tap=(f,v,d,t=0)=>pulse('sine',f,f*.96,f*1.6,v,d,t);
 const rustle=(f,v,d,t=0)=>pulse('noise',0,0,f,v,d,t);
 const latch=(t=0)=>{rustle(2100,.11,.056,t);pulse('triangle',225,82,580,.09,.092,t+.024)};
 const porcelain=t=>{tap(2117,.037,.39,t);tap(3185,.013,.23,t);rustle(2900,.06,.025,t)};
 const ring=t=>{
  for(let i=0;i<8;i++){tap(i%2?1270:1064,.029,.105,t+i*.046);tap(2154,.012,.09,t+i*.046)}
 };
 if(id==='phone'){ring(0);ring(.63);latch(1.19)}
 if(id==='grocer'){latch();tap(1730,.044,.53,.14);tap(2089,.026,.39,.2)}
 if(id==='bread'){
  rustle(1850,.12,.32);rustle(4400,.067,.21,.17);rustle(2700,.11,.26,.29);
  latch(.43);tap(2610,.03,.35,.48);tap(3220,.02,.21,.54);
 }
 if(id==='gran'){porcelain(.13);rustle(1640,.064,.75,.51);porcelain(1.29)}
 if(id==='tea'){porcelain(.06);porcelain(.45)}
 if(id==='rest'){for(const t of [0,.16,.32]){tap(953,.04,.092,t);tap(1920,.013,.073,t)}}
 if(id==='coat'){
  rustle(710,.16,.39);rustle(1080,.12,.27,.25);
  for(let i=0;i<13;i++)rustle(1400+i*133,.08,.046,.44+i*.017);
  latch(.7);
 }
 if(id==='station'){latch();pulse('triangle',86,47,190,.11,.57,.07);rustle(505,.15,.4,.12);latch(.49)}
 if(id==='fileA'||id==='fileB'||id==='paper'){
  rustle(1200,.08,.22);rustle(3700,.09,.14,.077);rustle(2060,.063,.21,.16);
 }
 if(['pressure','interior','exterior','kit'].includes(id)){
  latch();tap(1320,.04,.11,.112);
  if(id==='exterior')for(let j=1;j<=2;j++)tap(1320,.044,.1,.112+j*.134);
  if(id==='kit')rustle(890,.086,.36,.19);
 }
 if(id==='sample'){rustle(4100,.12,.026);tap(2870,.014,.025)}
 if(id==='max'){latch();tap(1640,.047,.18,.09);tap(1640,.032,.11,.31)}
 if(id==='stop'){pulse('triangle',260,105,660,.055,.15)}
}
function click(){
 if(fxPlay('switch',.68))return;
 pulse('noise',0,0,5400,.16,.061);pulse('triangle',1100,430,2100,.075,.05,.024);
}
function step(s){
 if(fxEnabled()){fxStep(s);return}
 const cut=s==='snow'?4700:s==='concrete'?1660:s==='asphalt'?2710:s==='wood'?760:1100;
 pulse('noise',0,0,cut,s==='snow'?.24:.12,s==='snow'?.31:.156);
 pulse('sine',s==='wood'?164:105,51,360,.16,.23);
 if(s==='snow')for(let j=0;j<4;j++)pulse('noise',0,0,2600+soundR()*4000,.12,.064,.03+j*.038);
}
function audio(){
 if(!ac)return;
 motorAudio();
 let near=40;
 for(let i=0;i<town.hums.length;i++)if(!town.hums[i].site?.down)near=Math.min(near,town.hums[i].distanceTo(player));
 const t=ac.currentTime;
 const indoorHere=indoorNow();updateSoundSpace();
 const v2=fxEnabled();
 if(v2||fxMix.output)fxTick(indoorHere);
 const plantRoom=!inside&&inStation(player.x,player.z);
 const motor=plantRoom?.36+.64*sat(1-Math.hypot(player.x+98,player.z+266)/44):0;
 const windLevel=v2?(summerActive()?.34:.63):1;
 windSound.gain.setTargetAtTime(windLevel*(plantRoom?.016:indoorHere?.034:driving?.087:.26)*(.51+wx.wind+.23*Math.sin(time*.58)),t,.15);
 windSound.filter.setTargetAtTime(190+wx.wind*710+Math.sin(time*.3)*70,t,.15);
 hum.gain.setTargetAtTime(plantRoom?.126*motor*(1+.07*Math.sin(time*2.7)):indoorHere?0:.083*sat(1-near/18),t,.13);
 hiss.gain.setTargetAtTime(plantRoom?.056*motor:flat?(v2?.008:.025):0,t,.13);
 tvSound.gain.setTargetAtTime(inside&&!flat&&!buildingServices().power?.026*sat((Math.abs(player.x)-.84)*.5)*(.6+.4*Math.sin(time*8)):0,t,.12);
 tvSound.n.frequency.setTargetAtTime(138+Math.sin(time*14)*18,t,.04);
 if(time>nextDog){
  nextDog=time+25+soundR()*41;
  if(!indoorHere&&!plantRoom)for(let i=0;i<3;i++)pulse('triangle',362,119,630,.035,.29,i*.43);
 }
 if(time>nextTrain){
  nextTrain=time+70+soundR()*55;
  if(!indoorHere)for(let f of [172,214,258])pulse('sine',f,f*.934,450,.024,5);
 }
}
// 12b · Stage music. While the evening show is on and the player is in the hall, the
// four singers are heard as a slow, original hymn-like choral pad (sawtooth voices,
// slight detune and vibrato, through the room's echo). Silent otherwise.
const BPM=96,BEAT=60/BPM,CYCLE=32; // one cycle of the song = 8 bars of 4 beats
const SONG=[
 {chord:[48,52,55],mel:[[64,1],[67,1],[72,1],[67,1]]},
 {chord:[53,57,60],mel:[[65,1],[69,1],[72,1],[69,1]]},
 {chord:[55,59,62],mel:[[67,1],[71,1],[74,1],[71,1]]},
 {chord:[48,52,55],mel:[[76,2],[72,1],[67,1]]},
 {chord:[45,48,52],mel:[[69,1],[72,1],[76,1],[72,1]]},
 {chord:[53,57,60],mel:[[77,1],[76,1],[74,1],[72,1]]},
 {chord:[55,59,62],mel:[[71,1],[74,1],[79,1],[74,1]]},
 {chord:[48,52,55],mel:[[64,1],[67,1],[72,2]]},
];
const MELODY=[],CHORDS=[];
SONG.forEach((bar,i)=>{
 let b=i*4;
 for(const [midi,beats] of bar.mel){MELODY.push([b,midi,beats]);b+=beats}
 CHORDS.push([i*4,bar.chord]);
});
const music={gain:null,vib:null,origin:null,m:0,c:0};
function musicInit(){
 music.gain=ac.createGain();music.gain.gain.value=0;music.gain.connect(bus);
 const lfo=ac.createOscillator(),depth=ac.createGain();
 lfo.frequency.value=5.3;depth.gain.value=9; // vibrato, in cents
 lfo.connect(depth);lfo.start();music.vib=depth;
}
function singVoice(midi,start,dur,level){
 const freq=440*2**((midi-69)/12),env=ac.createGain(),lowpass=ac.createBiquadFilter();
 lowpass.type='lowpass';lowpass.frequency.value=1700;lowpass.Q.value=.8;
 env.gain.setValueAtTime(.0001,start);
 env.gain.exponentialRampToValueAtTime(level,start+.22);
 env.gain.setValueAtTime(level,start+dur);
 env.gain.exponentialRampToValueAtTime(.0001,start+dur+.5);
 env.connect(lowpass).connect(music.gain);
 for(const detune of [-7,0,7]){
  const o=ac.createOscillator();
  o.type='sawtooth';o.frequency.value=freq;o.detune.value=detune;
  music.vib.connect(o.detune);
  o.connect(env);o.start(start);o.stop(start+dur+.6);
 }
}
// Called every 40 ms. Schedules notes about 0.3 s ahead, so a slow frame cannot starve it.
function musicTick(){
 if(!ac)return;
 if(!music.gain)musicInit();
 const t=ac.currentTime;
 const on=!chapterSix()&&!detained()&&!inside&&inHall(player.x,player.z)&&stageShowing();
 music.gain.gain.setTargetAtTime(on?1:0,t,on?.6:.8);
 if(!on){music.origin=null;return}
 if(music.origin===null){music.origin=t+.15;music.m=0;music.c=0} // a new show starts from the top
 const until=t+.3;
 for(;;){
  const cycle=Math.floor(music.m/MELODY.length),[beat,midi,beats]=MELODY[music.m%MELODY.length];
  const at=music.origin+(cycle*CYCLE+beat)*BEAT;
  if(at>=until)break;
  singVoice(midi,at,beats*BEAT*.92,.03);
  music.m++;
 }
 for(;;){
  const cycle=Math.floor(music.c/CHORDS.length),[beat,notes]=CHORDS[music.c%CHORDS.length];
  const at=music.origin+(cycle*CYCLE+beat)*BEAT;
  if(at>=until)break;
  for(const midi of notes)singVoice(midi,at,4*BEAT*.95,.011);
  music.c++;
 }
}
