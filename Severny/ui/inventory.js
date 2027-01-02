// A single on-demand viewer for the selected item. No animation loop when idle.
const ledger={bench:false,key:null,sort:'recent',note:'',viewer:null,bulkPending:false,openSerial:0};
const materialText=a=>a.map((n,i)=>bi(...scrapKinds[i])+' '+n).join('   ·   ');
function openBag(bench,delivery=null){
 if(!active||balconyVisit||windowFall||tool||driving||lift||riding||fading||intro||inside?.seated||$('bag').open)return;
 ledger.bench=bench;ledger.note='';
 const el=$('bag');
 resetKeys();target=null;tool='bag';$('hint').textContent='';
 el.innerHTML=`<header><div><small>СЕВЕРНЫЙ   /   № 23</small><h2></h2></div><button id="bagClose">×</button></header>
 <div id="bagStock"></div><div class="ledgerBody">
 <section><select id="bagSort"></select><div id="bagRows"></div></section>
 <section id="bagDetail"><div id="inspect"></div><h3></h3><div id="bagDesc"></div><strong id="bagYield"></strong><div id="bagActions"></div></section>
 </div><footer><span id="bagNote"></span><button id="bagBulk" hidden></button></footer>
 <div id="bagLoading" role="status" aria-live="polite"><span></span></div>`;
 el.querySelector('h2').textContent=bench?bi('Разборка','Workbench'):bi('Инвентарь','Inventory');
 $('bagClose').onclick=closeBag;
 ledger.notices=false;
 const sort=$('bagSort');
 for(const [k,ru,en] of [['recent','Сначала новые','Most recent'],['name','Название','Name'],['category','Категория','Category'],['rare','Редкость','Rarity'],['star','Избранное','Favourites']])
  sort.add(new Option(bi(ru,en),k));
 sort.value=ledger.sort;
 sort.onchange=()=>{ledger.sort=sort.value;ledger.key=null;$('bagRows').scrollTop=0;renderBag()};
 const opening=++ledger.openSerial,body=el.querySelector('.ledgerBody');
 $('bagLoading').querySelector('span').textContent=bench?bi('Открываем верстак…','Opening workbench…'):bi('Открываем инвентарь…','Opening inventory…');
 el.classList.add('bag-opening');el.setAttribute('aria-busy','true');body.inert=true;
 el.showModal();
 if(document.pointerLockElement)document.exitPointerLock();
 // Let the ledger and its ghost content paint before building the item list
 // and initializing the 3D preview. Closing or reopening invalidates this task.
 requestAnimationFrame(()=>setTimeout(()=>{
  if(opening!==ledger.openSerial||!el.open)return;
  try{
   if(!bench&&selectedMode==='free'&&freeplayAdmin.notices)setupNotices(delivery);
   renderBag();
  }finally{
   el.classList.remove('bag-opening');el.removeAttribute('aria-busy');body.inert=false;$('bagLoading').hidden=true;
  }
 },0));
}
function bagKey(e){
 if(e.code==='Escape'||e.code==='KeyI'){e.preventDefault();if(!e.repeat)closeBag()}
}
$('bag').oncancel=e=>{e.preventDefault();closeBag()};
function closeBag(){
 if(!$('bag').open)return;
 ledger.openSerial++;$('bag').classList.remove('bag-opening');$('bag').removeAttribute('aria-busy');
 $('bag').close();tool='';resetKeys();target=null;
 disposePreview();$('bag').replaceChildren();
 recoverMouse();
}
function renderBag(){
 ledger.bulkPending=false;
 const all=bagEntries().reverse(),rows=$('bagRows'),groups=new Map(),scroll=rows.scrollTop;
 $('bagStock').textContent=all.length+bi(' предм.    /    ',' items    /    ')+materialText(stockHere());
 if(ledger.notices){renderNotices();return}
 for(const entry of all){
  const [,v]=entry;
  if(ledger.sort==='star'&&!v.star)continue;
  // Same generator slot on later days produces the same object. Different
  // designs, empty vessels and protected items must remain distinguishable.
  const k=[v.variant||v.source,v.cellar?.seed,!!v.empty,!!v.star].join('|');
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(entry);
 }
 const list=[...groups.values()];
 if(['name','category','rare'].includes(ledger.sort))list.sort((a,b)=>{
  const x=a[0][1],y=b[0][1],A=itemInfo(x),B=itemInfo(y);
  return (ledger.sort==='category'?A[2]-B[2]:ledger.sort==='rare'?B[5]-A[5]||B[4]-A[4]:0)||itemName(x).localeCompare(itemName(y),language);
 });
 if(!list.some(g=>g[0][0]===ledger.key))ledger.key=list[0]?.[0][0];
 rows.replaceChildren();
 for(const g of list){
  const [id,v]=g[0],button=document.createElement('button');
  button.textContent=(v.star?'★ ':'')+itemName(v)+(g.length>1?' ×'+g.length:'');
  button.classList.toggle('chosen',id===ledger.key);
  button.onclick=()=>{ledger.key=id;ledger.note='';rows.querySelector('.chosen')?.classList.remove('chosen');button.classList.add('chosen');showItem(g)};
  rows.append(button);
 }
 rows.scrollTop=scroll;
 const eligible=all.filter(([,v])=>!v.star),bulk=$('bagBulk');
 bulk.hidden=!ledger.bench||!eligible.length;
 bulk.textContent=bi('Разобрать все без ★','Dismantle all except ★')+' ('+eligible.length+')';
 bulk.onclick=()=>{
  const sum=[0,0,0];for(const [,v] of eligible)sum.forEach((n,i)=>sum[i]+=itemInfo(v)[3+i]);
  if(usingPad){
   if(ledger.bulkPending){ledger.bulkPending=false;dismantle(eligible.map(([id])=>id))}
   else{ledger.bulkPending=true;bulk.textContent=bi('Подтвердить разборку','Confirm dismantling')+' ('+eligible.length+')';$('bagNote').dataset.controlHint='';$('bagNote').textContent=materialText(sum)}
   return;
  }
  if(confirm(bi('Разобрать предметы','Dismantle items')+' ('+eligible.length+')?\n'+materialText(sum)))dismantle(eligible.map(([id])=>id));
 };
 showItem(list.find(g=>g[0][0]===ledger.key));
}
const bagPreviewHint=()=>usingPad?bi('Правый стик — вращение · L2 / R2 — масштаб','Right stick — rotate · L2 / R2 — zoom'):bi('Вращение мышью · колесо — масштаб','Drag to rotate · scroll to zoom');
const bagEmptyHint=()=>controlKey('G','X','□')+bi(' — взять предмет, ',' — pick up an object, ')+controlKey('P','RB','R1')+bi(' — упаковать.',' — pack it.');
function refreshBagControlHints(){
 const note=$('bagNote'),desc=$('bagDesc');
 if(note?.dataset.controlHint==='preview')note.textContent=bagPreviewHint();
 if(desc?.dataset.controlHint==='empty')desc.textContent=bagEmptyHint();
}
function showItem(group){
 const actions=$('bagActions'),title=$('bagDetail').querySelector('h3');
 disposePreview();actions.replaceChildren();$('bagNote').textContent=ledger.note||bagPreviewHint();$('bagNote').dataset.controlHint=ledger.note?'':'preview';$('bagDesc').dataset.controlHint='';
 if(!group){
  title.textContent=ledger.sort==='star'?bi('Нет избранного','No favourites'):bi('Сумка пуста','Your bag is empty');
  $('bagDesc').textContent=bagEmptyHint();$('bagDesc').dataset.controlHint='empty';
  $('bagYield').textContent='';return;
 }
 const [id,item]=group[0],info=itemInfo(item);
 title.textContent=itemName(item);
 $('bagDesc').textContent=bi(...itemGroups[info[2]])+'   /   '+itemDescription(item);
 $('bagYield').textContent=materialText(info.slice(3));
 function action(label,fn,disabled=false){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.disabled=disabled;actions.append(b);
 }
 action(item.star?'★':'☆',()=>{item.star=!item.star;saveWalk();renderBag()});
 if(ledger.bench){
  action(bi('Разобрать','Dismantle'),()=>dismantle([id]),!!item.star);
  if(group.length>1)action('× '+group.length,()=>dismantle(group.map(([k])=>k)),!!item.star);
 }else{
  const busy=!!(inside||town).held;
  action(bi('Взять','Equip'),()=>{closeBag();equipItem(id)},busy);
  action(bi('Выложить','Drop'),()=>{closeBag();equipItem(id,true)},busy);
  if(busy){$('bagNote').dataset.controlHint='';$('bagNote').textContent=bi('Сначала освободите руки.','Free your hands first.')}
 }
 previewItem(item);
}
function disposePreview(){
 const v=ledger.viewer;if(!v)return;
 v.root.children.forEach(m=>{if(m.userData.previewUV)m.geometry.dispose();m.material.dispose();m.dispose()});v.root.clear();
 v.renderer.domElement.remove();
}
function previewItem(item){
 const model=itemModel(item),b=model?.props[0];if(!b)return;
 if(!ledger.viewer){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),root=new T.Group();
  const lamp=new T.DirectionalLight(0xffedcd,2.1);lamp.position.set(3,5,4);
  scene.add(root,lamp,new T.HemisphereLight(0xfff9eb,0xb7bdce,1.8));
  ledger.viewer={renderer,scene,root,eye:new T.PerspectiveCamera(36,1,.01,100)};
 }
 const {renderer,scene,root,eye}=ledger.viewer,canvas=renderer.domElement,host=$('inspect');
 for(const {p,rest,start} of b.parts){
  const {geo,mat}=p.batch;if(mat===shade||mat===halo)continue;
  // Match the world shader's atlas tile instead of showing the full sheet
  // on a single tin, medicine label or framed painting.
  const grid=mat.defines?.GRID||1,shape=grid>1?geo.clone():geo;
  if(grid>1){
   const tile=p.info[start/4+2],uv=shape.attributes.uv;
   for(let j=0;j<uv.count;j++)uv.setXY(j,(tile%grid+.008+.984*uv.getX(j))/grid,
    (grid-1-Math.floor(tile/grid)+.008+.984*uv.getY(j))/grid);
  }
  const m=new T.InstancedMesh(shape,new T.MeshStandardMaterial({map:mat.uniforms?.tex?.value||null,side:T.DoubleSide,roughness:.72}),rest.length/16);
  m.userData.previewUV=grid>1;
  for(let i=0;i<m.count;i++){
   const matrix=new T.Matrix4().fromArray(rest,i*16);
   matrix.elements[12]-=b.origin.x;matrix.elements[13]-=b.origin.y;matrix.elements[14]-=b.origin.z;
   m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color().fromArray(p.colors,(start/16+i)*3).convertSRGBToLinear());
  }
  root.add(m);
 }
 root.scale.setScalar(1/b.half.length());root.rotation.set(.33,-(item.cellar?.a??publicItems.get(item.source)?.a??b.recipe?.a??0)-.46,0,'XYZ');
 host.append(canvas);eye.position.z=3.65;
 const draw=()=>renderer.render(scene,eye);ledger.viewer.draw=draw;
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);eye.aspect=w/h;eye.updateProjectionMatrix();draw();
 }
 canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){
  root.rotation.y+=e.movementX*.015;root.rotation.x=Math.max(-PI/2,Math.min(PI/2,root.rotation.x+e.movementY*.015));draw();
 }};
 canvas.onwheel=e=>{e.preventDefault();eye.position.z=Math.max(1.45,Math.min(8,eye.position.z*Math.exp(e.deltaY*.001)));draw()};
 resize();
}
function rotateBagPreview(rx,ry,zoom){
 const v=ledger.viewer;if(!v?.root.children.length||(!rx&&!ry&&!zoom))return;
 v.root.rotation.y+=rx*.055;v.root.rotation.x=Math.max(-PI/2,Math.min(PI/2,v.root.rotation.x+ry*.055));
 v.eye.position.z=Math.max(1.45,Math.min(8,v.eye.position.z*Math.exp(-zoom*.035)));v.draw?.();
}
