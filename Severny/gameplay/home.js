// A keepsake is identified by its source flat and generator slot. Save poses,
// never renderer objects, in the current mode's own snapshot.
const decor={poses:{},imports:{},door:{paint:'#653a30',text:'',panel:0}};
const keepsakes=new Map();
function readDecor(data){
 if(!data)return;
 decor.poses=data.poses||{};decor.imports=data.imports||{};
 Object.assign(decor.door,data.door);
}
function rememberHome(){
 rememberItems(inside||town,currentPlace());
 if(inside)rememberItems(town,'outside');
 return decor;
}
function rememberRecipe(b){keepsakes.set(b.key,b.recipe)}
let decorUntil=0;
function decorNotice(text){
 $('homeNote').textContent=text;decorUntil=time+3;
}
function decorHUD(){
 const el=$('homeNote');
 el.hidden=!active||!!tool||fading||time>=decorUntil;
}

// One enamel nameplate texture, shared by both sides of the player's door.
const doorSkin=paint(512,896,()=>{},false);
function paintDoor(){
 const g=doorSkin.image.getContext('2d'),d=decor.door,r=rng('door grain');
 rect(g,d.paint,0,0,512,896);
 for(let i=0;i<380;i++)rect(g,i%2?'#ffffff09':'#1305010f',r()*512,0,1+r()*2,896);
 for(const [x,y,w,h] of (d.panel===1?[[36,37,440,378],[36,484,440,371]]:d.panel===2?[[24,26,464,844]]:[])){
  g.lineWidth=7;g.strokeStyle='#10070280';g.strokeRect(x,y,w,h);
  g.lineWidth=3;g.strokeStyle='#ffdcab80';g.strokeRect(x+5,y+5,w-10,h-10);
 }
 for(let y=55;d.panel===2&&y<870;y+=80)for(const x of [49,463])dot(g,'#d0ac68',x,y,5);
 rect(g,'#23170e',83,114,346,107);rect(g,'#d6b374',87,118,338,99);
 rect(g,'#202923',92,123,328,89);
 g.textAlign='center';g.fillStyle='#ffebae';g.font='bold 44px Georgia';g.fillText('19',256,d.text?164:182);
 if(d.text){g.font='bold 28px Arial';g.fillText(d.text,256,199,296)}
 for(const x of [103,409])dot(g,'#bd9b60',x,168,4);
 doorSkin.needsUpdate=true;
}
function ownDoorSkin(x,z,a,y=0){
 paintDoor();face(x,y+1.05,z,1.18,2.095,whiteC,material(doorSkin),a);
}
function personalDoor(d){
 return d&&(d.type==='back'&&flat?.id===OWN_FLAT||d.type==='flat'&&d.id===OWN_FLAT);
}
const doorDialog=document.createElement('dialog');
doorDialog.id='doorEditor';document.body.append(doorDialog);
function editDoor(){
 const t=bi,d=decor.door;
 doorDialog.innerHTML='<form method="dialog"><strong>№ 19 · '+t('Моя дверь','My door')+'</strong><label>'+t('Табличка','Nameplate')+
  '<input maxlength="24" id="plateName" autocomplete="off"></label><label>'+t('Краска','Paint')+'<input type="color" id="platePaint"></label><label>'+
  t('Отделка','Finish')+'<select id="plateFinish">'+[t('Гладкая','Plain'),t('Филёнки','Panelled'),t('Заклёпки','Brass studs')].map(v=>'<option>'+v+'</option>').join('')+
  '</select></label><div><button value="save">'+t('Сохранить','Save')+'</button> <button value="cancel">'+t('Отмена','Cancel')+'</button></div></form>';
 $('plateName').value=d.text;$('platePaint').value=d.paint;$('plateFinish').selectedIndex=d.panel;
 doorDialog.returnValue='cancel';resetKeys();doorDialog.showModal();
 if(document.pointerLockElement)document.exitPointerLock();
}
doorDialog.onclose=()=>{
 if(doorDialog.returnValue==='save'){
  decor.door={text:$('plateName').value.trim(),paint:$('platePaint').value,panel:$('plateFinish').selectedIndex};
  paintDoor();saveWalk();
 }
 target=null;startWalk();
};
