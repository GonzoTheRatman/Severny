'use strict';

const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const {installProbe}=require('./probe.cjs');
const {summarize,percentile}=require('./metrics.cjs');
const root=path.resolve(__dirname,'..');
const game=path.join(root,'THIS ONE','Северный (Play the game! Executable).html');
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

function options(args){
  const result={headed:false,hz:165,width:1920,height:1080,sample:3000,bootTimeout:300000,reportOnly:false,newGame:false,preloadCheck:false};
  for(let i=0;i<args.length;i++){
    const arg=args[i];
    if(arg==='--headed')result.headed=true;
    else if(arg==='--report-only')result.reportOnly=true;
    else if(arg==='--new')result.newGame=true;
    else if(arg==='--preload-check')result.preloadCheck=true;
    else if(arg==='--browser')result.browser=args[++i];
    else if(arg==='--json')result.json=args[++i];
    else if(arg==='--hz')result.hz=Number(args[++i]);
    else if(arg==='--seconds')result.sample=Number(args[++i])*1000;
    else if(arg==='--boot-timeout')result.bootTimeout=Number(args[++i])*1000;
    else if(arg==='--size'){
      [result.width,result.height]=String(args[++i]).split('x').map(Number);
    }else throw Error('Unknown option: '+arg);
  }
  if(![result.hz,result.width,result.height,result.sample,result.bootTimeout].every(n=>Number.isFinite(n)&&n>0))throw Error('Numeric options must be positive');
  if(result.sample<1000)throw Error('Use at least one second per gameplay scenario');
  return result;
}

function chromePath(explicit){
  if(explicit&&!fs.existsSync(explicit))throw Error('Browser executable does not exist: '+explicit);
  const candidates=[explicit,process.env.CHROME_PATH,
    process.env['ProgramFiles(x86)']&&path.join(process.env['ProgramFiles(x86)'],'Microsoft','Edge','Application','msedge.exe'),
    process.env.ProgramFiles&&path.join(process.env.ProgramFiles,'Google','Chrome','Application','chrome.exe'),
    process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Google','Chrome','Application','chrome.exe')
  ];
  const found=candidates.find(p=>p&&fs.existsSync(p));
  if(!found)throw Error('Chrome or Edge not found. Use --browser with its executable path.');
  return found;
}

function connect(url){
  return new Promise((resolve,reject)=>{
    const ws=new WebSocket(url),pending=new Map(),events=[];
    let id=0;
    ws.addEventListener('open',()=>resolve({
      events,
      call(method,params={},timeout=30000){
        const n=++id;
        return new Promise((ok,fail)=>{
          const timer=setTimeout(()=>{pending.delete(n);fail(Error(method+' timed out'))},timeout);
          pending.set(n,{ok,fail,timer});
          ws.send(JSON.stringify({id:n,method,params}));
        });
      },
      close(){ws.close()}
    }),{once:true});
    ws.addEventListener('error',()=>reject(Error('DevTools WebSocket connection failed')),{once:true});
    ws.addEventListener('close',()=>{
      for(const p of pending.values()){clearTimeout(p.timer);p.fail(Error('Browser connection closed'))}
      pending.clear();
    });
    ws.addEventListener('message',e=>{
      const msg=JSON.parse(e.data);
      if(!msg.id){
        if(msg.method==='Runtime.exceptionThrown'||msg.method==='Inspector.targetCrashed')events.push(msg);
        return;
      }
      const p=pending.get(msg.id);
      if(!p)return;
      pending.delete(msg.id);clearTimeout(p.timer);
      if(msg.error)p.fail(Error(msg.error.message));else p.ok(msg.result);
    });
  });
}

async function waitFor(fn,timeout,label){
  const deadline=Date.now()+timeout;
  do{
    const result=await fn();
    if(result)return result;
    await sleep(100);
  }while(Date.now()<deadline);
  throw Error('Timed out waiting for '+label);
}

function fixture(){
  // A valid isolated save ensures the cold Continue Freeplay button is exercised.
  return {renewed:false,launcher:false,ruins:[],gloves:'wool',decor:{poses:{},imports:{}},
    inventory:{next:0,cycle:1,utilities:{},removed:{},temporary:{},materials:[0,0,0],sprintUpgrades:0,residentHits:{}},
    met:false,stock:[0,0,0],level:{speed:0,engine:0,terrain:0,brakes:0,handling:0,fuel:0,lamps:0,paint:0,horn:0},
    paint:[0],horn:[0],fuel:100,seed:817033,taken:[],dents:[],
    car:[-104,-37,0],driving:false,recentId:null,drivenId:null,vehicleStates:[],npcCars:[],moved:[],
    position:[.63,0,2.2],door:'2:2',flat:'2/19',yaw:-.18,pitch:-.08,hour:12.75,civilDay:1,time:40,
    flash:false,headlights:false,wx:{from:2,to:2,age:40,duration:162,snow:.225,wind:.21},forecast:817033};
}

function number(value,digits=1){return value==null?'—':value.toFixed(digits)}
function printPhase(p){
  const timing=p.gameplay
    ? 'FPS '+number(p.frames.fps)+' | frame p95 '+number(p.frames.p95,2)+' ms | worst '+number(p.frames.max,2)+' ms | CPU p95 '+number(p.work.p95,2)+' ms'
    : 'rAF p95 '+number(p.raf.p95,2)+' ms | worst '+number(p.raf.max,2)+' ms';
  console.log(p.name.padEnd(19)+' '+timing+' | long tasks '+p.longTasks.count+
    (p.clicks.length?' | click paint max '+number(p.clickPaint.max,1)+' ms | state max '+number(p.clickResponse.max,1)+' ms':''));
  if(p.kind==='loading')console.log('  Loading duration: '+number(p.elapsedMs/1000,2)+' s');
  if(p.kickOnsets.length)console.log('  Kicks: '+p.kickOnsets.length+' | peak kick draw '+number(Math.max(...p.kickOnsets.map(k=>k.maxDrawMs)),2)+' ms | largest kick frame gap '+number(Math.max(...p.kickOnsets.map(k=>k.maxFrameMs)),2)+' ms');
  for(const failure of p.failures)console.log('  FAIL '+failure);
  if(p.gameplay&&p.failures.length)console.log('  CPU p95: '+Object.entries(p.stageWork).sort((a,b)=>b[1].p95-a[1].p95).slice(0,3).map(([k,v])=>k+' '+number(v.p95,2)+' ms').join(', '));
  for(const stage of p.slowStages.slice(0,3))console.log('  Loading stage '+stage.label+': '+stage.count+' long tasks, worst '+number(stage.maxMs)+' ms');
}

async function main(){
  const o=options(process.argv.slice(2));
  if(!fs.existsSync(game))throw Error('Build the playable HTML first with node build.js');
  const browser=chromePath(o.browser);
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'severny-performance-'));
  let stderr='',child=null,cdp=null,report=null;
  try{
    const args=['--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--no-default-browser-check',
      '--disable-background-networking','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
      '--window-size='+o.width+','+o.height];
    if(process.env.SEVERNY_BUILD_SILENT==='1')args.push('--mute-audio');
    if(!o.headed)args.push('--headless=new');
    args.push('about:blank');
    child=spawn(browser,args,{windowsHide:!o.headed,stdio:['ignore','ignore','pipe']});
    child.stderr.on('data',data=>{stderr=(stderr+data.toString()).slice(-4000)});
    let launchError=null;child.on('error',e=>{launchError=e});
    const endpoint=await waitFor(()=>{
      if(launchError)throw launchError;
      if(child.exitCode!==null)throw Error('Browser exited before DevTools started: '+stderr);
      const f=path.join(profile,'DevToolsActivePort');
      return fs.existsSync(f)?fs.readFileSync(f,'utf8').trim().split(/\r?\n/)[0]:false;
    },30000,'Chromium DevTools');
    const pages=await (await fetch('http://127.0.0.1:'+endpoint+'/json/list')).json();
    const page=pages.find(p=>p.type==='page');
    if(!page)throw Error('No browser page available');
    cdp=await connect(page.webSocketDebuggerUrl);
    const evaluate=async(expression,timeout=o.bootTimeout)=>{
      const r=await cdp.call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},timeout);
      if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);
      return r.result.value;
    };
    const clickPoint=async({x,y})=>{
      await cdp.call('Input.dispatchMouseEvent',{type:'mouseMoved',x,y},o.bootTimeout);
      await cdp.call('Input.dispatchMouseEvent',{type:'mousePressed',x,y,button:'left',clickCount:1},o.bootTimeout);
      await cdp.call('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1},o.bootTimeout);
    };
    const coordinates=selector=>evaluate('(()=>{const e=document.querySelector('+JSON.stringify(selector)+');if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
    const click=async selector=>{
      const p=await coordinates(selector);
      if(!p)throw Error('Button is not visible: '+selector);
      await clickPoint(p);
    };
    const begin=(name,kind)=>evaluate('window.__severnyPerf.begin('+JSON.stringify(name)+','+JSON.stringify(kind)+')');
    const finish=()=>evaluate('window.__severnyPerf.finish()');
    const source='('+installProbe.toString()+')();window.__severnyPerf.begin("title-startup","menu");'+(o.newGame?'':';if(location.protocol==="file:"){localStorage.setItem("severny.free.817033.v1",'+JSON.stringify(JSON.stringify(fixture()))+')}');
    await cdp.call('Page.enable');await cdp.call('Runtime.enable');
    await cdp.call('Emulation.setDeviceMetricsOverride',{width:o.width,height:o.height,deviceScaleFactor:1,mobile:false});
    await cdp.call('Page.addScriptToEvaluateOnNewDocument',{source});
    const gameUrl=pathToFileURL(game);
    gameUrl.searchParams.set('severnyTestAudio','1');
    await cdp.call('Page.navigate',{url:gameUrl.href});
    await waitFor(()=>evaluate('!!document.querySelector("#cover.title.ready")'),30000,'title screen');
    if(o.preloadCheck){
      const start=Date.now();
      await waitFor(()=>evaluate('!!window.__severnyPerf.api?.state().booted'),o.bootTimeout,'idle preload');
      const idle=await evaluate('window.__severnyPerf.api.state()');
      if(!idle.atTitle||idle.mode)throw Error('Preload started a game before selection');
      console.log('Preload completed on the title screen without a click in '+((Date.now()-start)/1000).toFixed(2)+' s.');
      await click('#wander');
      await waitFor(()=>evaluate('window.__severnyPerf.api.state().mode==="free"'),o.bootTimeout,'Free Roam resume');
      console.log('Continue Free Roam entered successfully.');
      return;
    }
    const startup=await finish();
    console.log('Title ready; measuring idle display cadence and menu input.');
    await begin('title-idle','baseline');await sleep(1200);
    const idle=await finish();
    const displayBudget=percentile(idle.raf,.5)||1000/60;
    const raw=[startup,idle];
    await begin('title-buttons','menu');
    await click('#controlsBtn');
    await waitFor(()=>evaluate('document.getElementById("controlsDialog").open'),5000,'controls dialog');
    await sleep(150);
    await click('#closeControls');
    await click('#languages button[lang="ru"]');
    await waitFor(()=>evaluate('document.getElementById("languages").querySelector("[lang=ru]").getAttribute("aria-pressed")==="true"'),5000,'Russian language selection');
    await sleep(150);
    await click('#languages button[lang="en"]');
    await waitFor(()=>evaluate('document.getElementById("languages").querySelector("[lang=en]").getAttribute("aria-pressed")==="true"'),5000,'English language selection');
    await sleep(150);
    raw.push(await finish());
    const ru=await coordinates('#languages button[lang="ru"]'),en=await coordinates('#languages button[lang="en"]');
    await begin('cold-loading','loading');
    await click(o.newGame?'#newFree':'#wander');
    console.log('Loading game; monitoring UI and testing language buttons during startup.');
    // Pointer capture is unnecessary while benchmarking the visible loading screen.
    await evaluate('if(document.pointerLockElement)document.exitPointerLock()');
    await sleep(550);
    if(ru)await clickPoint(ru);
    await sleep(450);
    if(en)await clickPoint(en);
    let loadingClicks=1+Number(!!ru)+Number(!!en),nextLanguage=ru,nextLanguageCheck=Date.now()+1000;
    await waitFor(async()=>{
      if(await evaluate('!!window.__severnyPerf.api?.state().booted'))return true;
      // Sample inputs across the entire boot, including later GPU warmup.
      if(nextLanguage&&Date.now()>=nextLanguageCheck&&await evaluate('!!document.querySelector("#cover.title.busy")')){
        await clickPoint(nextLanguage);loadingClicks++;
        nextLanguage=nextLanguage===ru?en:ru;nextLanguageCheck=Date.now()+1000;
      }
      return false;
    },o.bootTimeout,'game initialization');
    await sleep(200);
    raw.push(await finish());
    await evaluate('window.__severnyPerf.api.resume()');
    const state=await evaluate('window.__severnyPerf.api.state()');
    console.log('Game ready: '+state.renderer+'; '+state.width+'×'+state.height+'; observed idle '+number(1000/displayBudget,1)+' Hz.');
    for(const name of ['home','mirror','street','kick','apartment-entry','apartment-exit','map','watch','driving','damaged-car']){
      console.log('Measuring '+name+' for '+o.sample/1000+' seconds.');
      await begin(name,'gameplay');
      await evaluate('window.__severnyPerf.api.scenario('+JSON.stringify(name)+')');
      if(name==='kick'){
        const deadline=Date.now()+o.sample;
        while(deadline-Date.now()>900){
          await sleep(800);
          await evaluate('window.__severnyPerf.api.scenario("kick")');
        }
        await sleep(Math.max(0,deadline-Date.now()));
      }else await sleep(o.sample);
      const phase=await finish();
      if(phase.frames.length<2)throw Error('No rendered gameplay frames captured in '+name+(phase.errors.length?' — '+phase.errors.join('; '):''));
      raw.push(phase);
    }
    await evaluate('window.__severnyPerf.api.stop()');
    await begin('live-menu','menu');
    await cdp.call('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await cdp.call('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
    await waitFor(()=>evaluate('!document.getElementById("cover").classList.contains("off")'),5000,'live menu');
    await sleep(250);
    await click('#controlsBtn');
    await waitFor(()=>evaluate('document.getElementById("controlsDialog").open'),5000,'in-game controls');
    await sleep(150);
    await click('#closeControls');
    await sleep(150);
    await click('#start');
    const resumeDeadline=Date.now()+3200;
    let resumed=false;
    do{
      resumed=await evaluate('document.getElementById("cover").classList.contains("off")');
      if(resumed)break;
      await sleep(100);
    }while(Date.now()<resumeDeadline);
    await sleep(150);
    const menu=await finish();
    raw.push(menu);
    const phases=raw.map(p=>summarize(p,o.hz,displayBudget));
    if(!resumed)phases.at(-1).failures.push('Resume did not return to gameplay within 3.2 s');
    const loadingPhase=phases.find(p=>p.name==='cold-loading');
    if(loadingPhase.clicks.length<Math.max(3,loadingClicks))loadingPhase.failures.push('One or more startup clicks never reached a visible button');
    report={targetHz:o.hz,displayHz:1000/displayBudget,displayCanMeasure:displayBudget<=1000/o.hz*1.08,
      headed:o.headed,state,phases,errors:[...new Set(raw.flatMap(p=>p.errors))],browserExceptions:cdp.events.map(e=>e.params?.exceptionDetails?.text??e.method)};
    console.log('\nPerformance summary (target '+o.hz+' Hz, '+number(1000/o.hz,2)+' ms/frame)');
    if(!report.displayCanMeasure)console.log('Refresh-rate result UNVERIFIED: browser idle cadence is '+number(report.displayHz,1)+' Hz.');
    for(const p of phases)printPhase(p);
    const failures=phases.reduce((count,p)=>count+p.failures.length,0)+report.errors.length+report.browserExceptions.length;
    console.log('Budget violations: '+failures);
    if(report.errors.length||report.browserExceptions.length)console.log('Browser errors:',report.errors,report.browserExceptions);
    if(o.json){fs.writeFileSync(path.resolve(o.json),JSON.stringify(report,null,2));console.log('Report: '+path.resolve(o.json))}
    if(failures&&!o.reportOnly)process.exitCode=1;
  }finally{
    if(cdp){try{await cdp.call('Browser.close',{},1500)}catch{}cdp.close()}
    if(child&&child.exitCode===null){
      await Promise.race([new Promise(resolve=>child.once('exit',resolve)),sleep(1800)]);
      if(child.exitCode===null)child.kill();
    }
    // Only delete the isolated profile created by this command.
    const resolved=path.resolve(profile),temp=path.resolve(os.tmpdir());
    if(path.dirname(resolved)===temp&&path.basename(resolved).startsWith('severny-performance-')){
      try{fs.rmSync(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:200})}catch{}
    }
  }
}

main().catch(error=>{console.error(error.message);process.exitCode=1});
