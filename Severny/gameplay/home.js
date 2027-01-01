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
 if(flat?.id===OWN_FLAT&&inside?.props)for(const b of inside.props){
  if(b.packed||(!b.touched&&!b.broken&&!b.controls.some(d=>d.on)))continue;
  decor.poses[b.key]={p:b.point.toArray(),q:b.orientation.toArray(),broken:b.broken,empty:b.empty,
   gate:!!b.gate,on:b.controls.map(d=>d.on),moving:inside.moving.has(b)||inside.held===b};
 }
 return decor;
}
function rememberRecipe(b){
 keepsakes.set(b.key,b.recipe);
}
// A browser reload loses the drawing functions. Regenerate missing recipes
// once per donor address without entering that apartment or firing story events.
function prepareKeepsakes(){
 const sources=new Set(Object.keys(decor.imports).filter(k=>!keepsakes.has(k)).map(k=>k.split(':')[0]));
 if(!sources.size)return;
 const room=inside,address=flat;
 try{
  for(const id of sources){
   if(!registry.has(id)||id===OWN_FLAT)continue;
   flat=registry.get(id);inside=build=world(new T.Scene());
   apartmentScene(flat);
   for(const b of inside.props)if(decor.imports[b.key])rememberRecipe(b);
   inside.contact.dispose();
  }
 }finally{flat=address;inside=build=room;U.roomMask.value=null}
}
function furnishHome(){
 const saved={home,timber,cloth,ox,oz,angle};
 for(const key of Object.keys(decor.imports)){
  const recipe=keepsakes.get(key);
  if(!recipe)continue;
  home={...recipe.home,r:mulberry32(recipe.state)};
  timber=recipe.timber;cloth=recipe.cloth;origin(recipe.x,recipe.z,recipe.a);
  loose(recipe.kind,recipe.draw);
  const b=inside.props.at(-1);b.key=key;b.imported=true;
 }
 ({home,timber,cloth}=saved);origin(saved.ox,saved.oz,saved.angle);
}
function restoreBelongings(){
 if(!flat)return;
 for(const b of inside.props){
  if(decor.imports[b.key]&&(!b.imported||decor.imports[b.key].packed)){
   b.packed=true;propPose(b);continue;
  }
  if(flat.id!==OWN_FLAT)continue;
  const s=decor.poses[b.key];
  if(!s)continue;
  b.point.fromArray(s.p);b.orientation.fromArray(s.q);b.empty=s.empty;b.broken=s.broken;b.touched=true;
  if(!s.gate)b.gate=null;
  b.controls.forEach((d,i)=>{d.on=!!s.on[i];d.t=+d.on});
  propSize(b);propPose(b);
  if(s.moving&&!b.broken){b.age=0;inside.moving.add(b)}
 }
}
function unpackNext(){
 return flat?.id===OWN_FLAT&&inside.props?.find(b=>b.packed&&b.imported);
}
function packKey(){
 if(!flat||inside.seated||tool||fading)return;
 if(inside.held&&flat.id!==OWN_FLAT){
  const b=inside.held;
  rememberRecipe(b);decor.imports[b.key]={packed:true,empty:b.empty};
  inside.held=null;b.packed=true;propPose(b);
  target=null;click();saveWalk();
  decorNotice(bi('Упаковано · P дома, чтобы достать','Packed · Press P at home to unpack'));
 }else if(!inside.held){
  const b=unpackNext();
  if(!b)return;
  b.packed=false;decor.imports[b.key].packed=false;
  b.empty=decor.imports[b.key].empty;
  b.point.copy(camera.position);grabProp(b);propPose(b);saveWalk();
 }
}
let decorUntil=0;
function decorNotice(text){
 $('homeNote').textContent=text;decorUntil=time+3;
}
function decorHUD(){
 const el=$('homeNote');
 el.hidden=!active||!!tool||!flat||fading;
 if(el.hidden||time<decorUntil)return;
 el.hidden=!!inside.held||!unpackNext();
 if(!el.hidden)el.textContent=bi('P   Достать из багажа','P   Unpack keepsake')+'  ·  '+inside.props.filter(b=>b.packed).length;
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
