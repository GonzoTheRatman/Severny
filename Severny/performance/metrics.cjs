'use strict';

const percentile=(values,p)=>{
  const sorted=values.filter(Number.isFinite).sort((a,b)=>a-b);
  if(!sorted.length)return null;
  return sorted[Math.max(0,Math.ceil(p*sorted.length)-1)];
};
function describe(values){
  const valid=values.filter(n=>Number.isFinite(n)&&n>=0);
  if(!valid.length)return {count:0,mean:null,p50:null,p95:null,p99:null,max:null};
  return {count:valid.length,mean:valid.reduce((a,b)=>a+b,0)/valid.length,
    p50:percentile(valid,.5),p95:percentile(valid,.95),p99:percentile(valid,.99),max:valid.reduce((a,b)=>Math.max(a,b),0)};
}
function frameGaps(frames){
  return frames.slice(1).map((frame,i)=>frame.timestamp-frames[i].timestamp);
}
function pacing(intervals,budget){
  intervals=intervals.filter(n=>Number.isFinite(n)&&n>0);
  const stats=describe(intervals),missed=intervals.filter(n=>n>budget*1.5).length;
  return {...stats,fps:stats.mean>0?1000/stats.mean:null,
    missed,missedPercent:stats.count?100*missed/stats.count:null,
    stutters:intervals.filter(n=>n>Math.max(25,budget*2.5)).length,
    severeStutters:intervals.filter(n=>n>=50).length};
}
function summarize(phase,targetHz=165,displayBudget=1000/60){
  const targetBudget=1000/targetHz,displayCanMeasure=displayBudget<=targetBudget*1.08;
  const cadenceBudget=Math.max(targetBudget,displayBudget);
  const raf=pacing(phase.raf,cadenceBudget),frames=pacing(frameGaps(phase.frames),cadenceBudget);
  const work=describe(phase.frames.map(f=>f.work));
  const stageWork=Object.fromEntries([...new Set(phase.frames.flatMap(f=>Object.keys(f.trace||{})))].map(key=>[key,describe(phase.frames.map(f=>f.trace?.[key]))]));
  const delays=describe(phase.timerDelays);
  const longTasks=describe(phase.longTasks.map(t=>t.duration));
  const clickInput=describe(phase.clicks.map(c=>c.inputDelay)),clickPaint=describe(phase.clicks.map(c=>c.paintMs));
  const clickResponse=describe(phase.clicks.map(c=>c.responseMs));
  const slowStages=new Map();
  for(const task of phase.longTasks){
    const label=(phase.stages||[]).findLast(stage=>stage.start<=task.start)?.label||'Before first loading stage';
    const row=slowStages.get(label)||{label,count:0,maxMs:0,totalMs:0};
    row.count++;row.maxMs=Math.max(row.maxMs,task.duration);row.totalMs+=task.duration;slowStages.set(label,row);
  }
  const failures=[];
  const isGameplay=phase.kind==='gameplay'&&phase.frames.length>1;
  if(phase.name==='mirror'&&!stageWork.apartmentMirror?.count)failures.push('No apartment reflection was rendered');
  const kickOnsets=[];
  if(phase.name==='kick'){
    let kick=null;
    for(let i=0;i<phase.frames.length;i++){
      const current=phase.frames[i],next=phase.frames[i+1];
      if(!Number.isFinite(current.trace?.kickDraw)){kick=null;continue}
      const gap=next?next.timestamp-current.timestamp:null;
      if(!kick){
        kick={drawMs:current.trace.kickDraw,workMs:current.work,nextFrameMs:gap,maxDrawMs:0,maxFrameMs:0};
        kickOnsets.push(kick);
      }
      kick.maxDrawMs=Math.max(kick.maxDrawMs,current.trace.kickDraw);
      kick.maxFrameMs=Math.max(kick.maxFrameMs,gap??0);
    }
    if(!kickOnsets.length)failures.push('No kick animation was rendered');
    if(kickOnsets.some(k=>k.nextFrameMs>cadenceBudget*1.5))failures.push('Kick onset missed display cadence');
    else if(kickOnsets.some(k=>k.maxFrameMs>cadenceBudget*1.5))failures.push('Kick animation missed display cadence');
    if(kickOnsets.some(k=>k.drawMs>targetBudget))failures.push('Kick onset draw exceeded '+targetBudget.toFixed(2)+' ms');
    else if(kickOnsets.some(k=>k.maxDrawMs>targetBudget))failures.push('Kick animation draw exceeded '+targetBudget.toFixed(2)+' ms');
  }
  const stutterLimit=Math.max(25,cadenceBudget*2.5).toFixed(1);
  if(phase.kind!=='baseline'){
    if(raf.stutters)failures.push('Browser frame gaps > '+stutterLimit+' ms: '+raf.stutters+' ('+raf.severeStutters+' ≥ 50 ms)');
    if(longTasks.count)failures.push('Main-thread long tasks: '+longTasks.count);
    if(delays.max>100)failures.push('Timer delayed more than 100 ms');
    if(clickInput.max>50)failures.push('Button input delay exceeded 50 ms');
    if(clickPaint.max>100)failures.push('Button next-paint upper bound exceeded 100 ms');
    if(clickResponse.max>100)failures.push('Button state response exceeded 100 ms');
    if(phase.clicks.some(c=>c.paintMs===null))failures.push('A clicked button did not reach a paint callback');
    if(phase.clicks.some(c=>c.expected&&c.responseMs===null))failures.push('A clicked button did not reach its expected UI state');
  }
  if(phase.kind==='gameplay'&&!isGameplay)failures.push('No rendered gameplay frames captured');
  if(isGameplay){
    if(work.p95>targetBudget)failures.push('95th-percentile render CPU time exceeded '+targetBudget.toFixed(2)+' ms');
    if(frames.missedPercent>5)failures.push('More than 5% of game frame intervals missed display cadence');
    if(frames.stutters)failures.push('Game frame gaps > '+stutterLimit+' ms: '+frames.stutters+' ('+frames.severeStutters+' ≥ 50 ms)');
    if(displayCanMeasure&&frames.fps<targetHz*.95)failures.push('Gameplay average FPS below 95% of '+targetHz+' Hz');
  }
  return {name:phase.name,kind:phase.kind,elapsedMs:phase.end-phase.start,targetHz,targetBudget,displayBudget,displayCanMeasure,
    gameplay:isGameplay,raf,frames,work,stageWork,kickOnsets,timerDelays:delays,longTasks,longTaskSupported:phase.longTaskSupported,
    clickInput,clickPaint,clickResponse,clicks:phase.clicks,tiers:[...new Set(phase.frames.map(f=>f.tier))],
    slowStages:phase.kind==='loading'?[...slowStages.values()].sort((a,b)=>b.maxMs-a.maxMs):[],failures};
}
module.exports={percentile,describe,frameGaps,pacing,summarize};
