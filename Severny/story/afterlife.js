// The last shot fades to black before the player wakes on Gagarina Street.
const afterlifeKey=campaignKey+'.explore';
let awakened=false;
function driftGhost(dt){
 padLook(dt);
 const dx=Number(!!keys.KeyD)-Number(!!keys.KeyA)+padIn.lx;
 const dz=Number(!!keys.KeyS)-Number(!!keys.KeyW)+padIn.ly;
 const speed=dt*(keys.ShiftLeft||keys.ShiftRight?24:9)/Math.max(1,Math.hypot(dx,dz));
 const c=Math.cos(yaw),q=Math.sin(yaw),x=player.x+(dx*c+dz*q)*speed,z=player.z+(dz*c-dx*q)*speed;
 function clear(x,z){
  if(Math.abs(x)>441||Math.abs(z)>341)return false;
  for(const s of sitesById.values())if(siteRange(s,x,z)<.35)return false;
  return true;
 }
 if(clear(x,player.z))player.x=x;
 if(clear(player.x,z))player.z=z;
 player.y=1.3+.14*Math.sin(time*1.6);
}
function ghostFrame(dt){
 if(!awakened){
  awakened=true;
  if(debrisScene)debrisScene.effects.visible=false;
  U.upheaval.value=-100;$('black').style.opacity=0;
  story.restored??=[];renewWorks();
  for(const s of sitesById.values())if(!story.restored.includes(s.id))collapse(s);
  if([...sitesById.values()].some(s=>siteRange(s)<.35))spawn(-104,0,-29,0);
  for(const bus of [tvSound,hum,hiss,windSound])bus?.gain.setTargetAtTime(.0001,ac.currentTime,.25);
 }
 const note=$('renewNote');note.hidden=!active;
 if(active){
  driftGhost(dt);
  const {site:s,range}=nearestRuin();
  const near=range<rebuildRange;
  rebuild(near?s:null,keys.KeyE,dt);
  const n=sitesById.size-ruins.size,total=sitesById.size;
  if(ruins.size){
   const angle=Math.atan2(s.x-player.x,player.z-s.z)+yaw;
   const arrow='↑↗→↘↓↙←↖'[(Math.round(angle*4/PI)+8)%8];
   const line=n===0?bi('Я остался тенью. Но я помню каждый дом.','I am a ghost. I still remember every building.'):
    n<total/3?bi('Сначала стены. Потом голоса.','First the walls. Then the voices.'):
    n<total*.75?bi('За окнами уже слышны шаги.','I hear footsteps behind the windows.'):
    bi('Ещё немного, и все вернутся домой.','Soon everyone can come home.');
   note.textContent=line+'\n'+n+' / '+total+'    ·    '+(near?arrow+'  '+rebuildHint():arrow+'  '+Math.ceil(range)+bi(' м до руин',' m to rubble')+'    ·    '+bi('Shift — лететь быстрее','Shift to glide faster'));
  }else{
   note.textContent=bi('В окнах горит свет. Северный снова жив.','Lights in every window. Severny lives again.')+'\n'+
    (usingPad?'X':'F')+'  ·  '+bi('Исследовать город в свободном режиме','Explore in Freeplay');
   if(keys.KeyF){
    saveWalk();
    try{sessionStorage.setItem(afterlifeKey,'1')}catch{}
    location.reload();return;
   }
  }
  if((saveAge+=dt)>1)saveWalk();
 }
 pose();hour=6+7*(1-ruins.size/sitesById.size);daylight(0);
 U.density.value=.005+.009*ruins.size/sitesById.size;
 for(const o of scene.children)if(o.userData.blastHide)o.visible=!ruins.size;
 if(!ruins.size){life();if(active)audio()}
 else U.ambient.value.lerp(new V(.16,.29,.39),.72);
 illumination(town);cull(town);renderView(town);
}
