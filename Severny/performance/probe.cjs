'use strict';

function installProbe(){
  let current=null,lastRaf=null,nextTimer=performance.now()+50,api=null;
  const longTasks=[],errors=[],stages=[],clickChecks=new Set();
  const now=()=>performance.now();
  const recordLongTasks=entries=>{
    for(const entry of entries)longTasks.push({start:entry.startTime,duration:entry.duration});
  };
  let observer=null;
  try{
    observer=new PerformanceObserver(list=>recordLongTasks(list.getEntries()));
    observer.observe({type:'longtask',buffered:true});
  }catch{}
  window.addEventListener('error',e=>errors.push(String(e.message||e.error||'Browser error')));
  window.addEventListener('unhandledrejection',e=>errors.push(String(e.reason)));
  function beat(t){
    if(current&&lastRaf!==null)current.raf.push(t-lastRaf);
    lastRaf=t;
    requestAnimationFrame(beat);
  }
  requestAnimationFrame(beat);
  setInterval(()=>{
    const t=now();
    if(current)current.timerDelays.push(Math.max(0,t-nextTimer));
    nextTimer=t+50;
  },50);
  document.addEventListener('click',e=>{
    const button=e.target.closest?.('button');
    if(!current||!button)return;
    const phase=current,start=now();
    const cover=document.getElementById('cover'),dialog=document.getElementById('controlsDialog');
    let expected=null;
    if(button.id==='controlsBtn')expected=()=>dialog.open;
    else if(button.id==='closeControls')expected=()=>!dialog.open;
    else if(button.matches('#languages button'))expected=()=>button.getAttribute('aria-pressed')==='true';
    else if(['newFree','newStory','wander','start'].includes(button.id)){
      expected=cover.classList.contains('title')?()=>cover.classList.contains('busy')||cover.classList.contains('off'):()=>cover.classList.contains('off');
    }
    const click={button:button.id||button.textContent.trim().slice(0,80),
      inputDelay:Math.max(0,start-e.timeStamp),paintMs:null,expected:!!expected,responseMs:null};
    phase.clicks.push(click);
    if(expected){
      const observed=new MutationObserver(check);
      function check(){
        if(!expected())return;
        click.responseMs=now()-e.timeStamp;
        observed.disconnect();clickChecks.delete(observed);
      }
      clickChecks.add(observed);
      observed.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class','open','aria-pressed']});
      check();
    }
    // The second animation callback is an upper bound on the next painted UI.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      click.paintMs=now()-e.timeStamp;
    }));
  },true);
  window.__severnyPerf={
    get api(){return api},
    connect(hooks){api=hooks},
    stage(label,progress){stages.push({label,progress,start:now()})},
    begin(name,kind='menu'){
      current={name,kind,start:now(),raf:[],timerDelays:[],frames:[],clicks:[]};
      return current.start;
    },
    rendered(timestamp,work,tier,trace){
      if(current)current.frames.push({timestamp,work,tier,trace});
    },
    finish(){
      if(!current)throw Error('No performance phase is active');
      if(observer)recordLongTasks(observer.takeRecords());
      const phase=current,end=now();current=null;
      for(const check of clickChecks)check.disconnect();clickChecks.clear();
      return {...phase,end,longTasks:longTasks.filter(t=>t.start<end&&t.start+t.duration>phase.start),
        stages:stages.filter(s=>s.start>=phase.start&&s.start<end),longTaskSupported:!!observer,errors:[...errors]};
    }
  };
}
module.exports={installProbe};
