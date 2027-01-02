async function localThree(){
 const raw=document.getElementById('offline').textContent.trim();
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(raw):Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return import(URL.createObjectURL(new Blob([await new Response(stream).arrayBuffer()],{type:'text/javascript'})));
}

function $(id){return document.getElementById(id)}
const start=performance.now(), canvas=$('view');
const T=await localThree().catch(()=>import('three'));
let selectedMode='';
// Boot progress. Each stage yields so the bar can paint between the heavy blocks.
const loading=(text,share)=>{
 progressLabel=text;progressShare=Math.max(progressShare,Math.min(.99,share));
 window.__severnyPerf?.stage(text,progressShare);
 if(loadingVisible())showProgress();
 return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
};
// Chunk large deterministic boot loops without changing their random streams.
let bootSliceEnd=0;
async function bootSlice(text,share){
 if(performance.now()<bootSliceEnd)return;
 await loading(text,share);bootSliceEnd=performance.now()+4;
}
await loading('Инициализация',0);
// Measure the display cadence while the title is already interactive.
let refreshBudget=1000/60;
{
 const intervals=[];let previous=await new Promise(requestAnimationFrame);
 for(let i=0;i<16;i++){
  const next=await new Promise(requestAnimationFrame);intervals.push(next-previous);previous=next;
 }
 intervals.sort((a,b)=>a-b);
 refreshBudget=Math.max(1000/240,Math.min(1000/30,intervals[4]||refreshBudget));
}
const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.AgXToneMapping??T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
let resizePipeline=null;
const camera=new T.PerspectiveCamera(66,1,.19,620);
camera.rotation.order='YXZ';
function resize(){
 camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(2450000/(innerWidth*innerHeight))));
 renderer.setSize(innerWidth,innerHeight);resizePipeline?.();
}
resize();window.addEventListener('resize',resize);

// 01 · RNG. Independent streams keep edits to one address local.
const schoolX=41;
const PI=Math.PI, Q=PI/2, TAU=2*PI;
function seed(...parts){
 let h=WORLD;
 for(const p of parts.join('/'))h=Math.imul(h^p.charCodeAt(0),16777619);
 return h>>>0;
}
function mulberry32(a){
 const next=function(){
  let t=a=(a+0x6D2B79F5)>>>0;
  t=Math.imul(t^t>>>15,t|1);
  t^=t+Math.imul(t^t>>>7,t|61);
  return ((t^t>>>14)>>>0)/4294967296;
 };
 next.state=()=>a>>>0;next.restore=value=>{a=value>>>0};return next;
}
const rng=(...p)=>mulberry32(seed(...p)), pick=(r,a)=>a[Math.floor(r()*a.length)];
const mix=(a,b,t)=>a+(b-a)*t, sat=x=>Math.max(0,Math.min(1,x));
function smooth(a,b,x){const t=sat((x-a)/(b-a));return t*t*(3-2*t)}
const V=T.Vector3, rgb=n=>new V((n>>16)/255,(n>>8&255)/255,(n&255)/255);
const scene=new T.Scene(), player=new V(-104,0,-29);
let inside=null, currentBlock=null, entrance=0, flat=null, active=false, fading=false;
let yaw=.075,pitch=.108, flash=false, time=0, hour=14.5,civilDay=0;
for(const h of ['onEnterBuilding','onEnterApartment','onVisitApartment','onWeatherChange'])window[h]??=()=>{};
const interactables=window.interactables=[];
