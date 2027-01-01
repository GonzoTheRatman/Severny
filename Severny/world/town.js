await loading('Районы и дома',.403);
// 04 · Survey. Each row is a microdistrict, coordinates in metres, north = -Z.
// Blocks are [x,z,quarter turns,height,entrances]. Long gaps are service yards.
const districts=[
 ['Гагарина',.62,[-125,-55,1,9],[-83,-52,-1,9],[-131,-116,1,9],[-81,-113,-1,9],[-126,-174,1,9],[-75,-174,-1,9]],
 ['Берёзовый переулок',.97,[-360,-47,0,5,3],[-296,-62,1,5],[-230,-48,2,5],[-362,-144,1,5],[-289,-165,0,5],[-223,-131,-1,5]],
 ['Высокий берег',.37,[54,-52,1,12],[117,-38,0,12],[165,-89,-1,12],[52,-150,1,12],[118,-177,2,12],[222,-105,1,12]],
 ['Речной посёлок',.55,[291,-162,0,9],[331,-110,-1,9],[268,-49,2,9],[248,50,1,9],[321,42,2,9],[316,121,-1,9]],
 ['Школьный переулок',.83,[-359,55,1,5],[-295,37,0,5],[-233,61,-1,5],[-337,148,0,5,3],[-270,141,1,5],[-213,164,2,5]],
 ['Проспект',.46,[-139,48,1,9],[-72,54,-1,9],[-117,130,0,9],[74,50,1,9],[142,40,0,9],[156,139,-1,9]],
 ['Котельный посёлок',.94,[-365,256,1,5],[-291,260,-1,5],[-209,264,0,5],[-145,272,1,5],[-86,242,2,5],[-69,307,0,5]],
 ['Сосновый край',.75,[57,246,1,5],[119,251,-1,5],[186,297,0,5],[231,247,2,5],[302,245,-1,5],[316,314,0,5]],
 ['Северная АЭС',1],['Железная дорога',.85]
];
const blocks=[],registry=window.apartments=new Map(),signatures=new Set();
for(let district=0;district<districts.length;district++){
 const [name,decay,...lots]=districts[district];
 for(const [x,z,q,floors,entries=2] of lots){
  const id=blocks.length+1,unit=floors===5?3:3.3;
  blocks.push({id,district,name,decay,x,z,a:q*Q,floors,entries,unit,width:entries*6*unit,level:floors===5?2.75:2.94});
 }
}
window.blocks=blocks;
// 05 · Apartment registry. Key = building/posted number. Story furnishings are
// placed in the front room unless their concept explicitly calls for the hall.
const stories={
 '1/1':['widow',2,0,'His coat still hangs by the clock stopped at five.'],
 '1/2':['repair',1,3,'A father is repainting the nursery between shifts.'],
 '1/7':['portraits',3,1,'Three generations of photographs watch one chair and a television.'],
 '2/1':['paper',1,5,'No one has picked up the mail since the last thaw.'],
 '2/2':['hoard',2,6,'Every box is too important to throw away.'],
 '3/12':['studio',0,4,'The painter only paints the frozen fields.'],
 '4/3':['radio',1,1,'An amateur operator listens for the polar station.'],
 '5/8':['plants',2,2,'A winter garden grows around a single window.'],
 '6/13':['feast',3,0,'Dinner is set for a family stuck on the last train.'],
 '7/1':['books',2,1,'The retired librarian brought the reading room home.'],
 '8/6':['music',1,0,'A piano teacher waits for the afternoon lesson.'],
 '9/3':['bunks',4,2,'Shift workers share the rent and the same two clocks.'],
 '10/11':['moving',2,3,'The last furniture has gone south ahead of the owners.'],
 '11/5':['flags',3,1,'A faded bunting of pennants marks the old ski trails.'],
 '12/7':['mirrors',1,2,'The hairdresser still takes clients at home.'],
 '13/1':['screens',0,4,'A night dispatcher keeps four feeds running.'],
 '14/32':['gym',2,4,'A boxer trains here when the gym freezes.'],
 '15/17':['snow',3,5,'Snow blows in through a boarded window.'],
 '16/4':['red',1,2,'Red carpets cover everything that can hold a nail.'],
 '17/21':['rail',2,1,'A tiny train circles an unfinished model village.'],
 '18/8':['cloth',4,3,'A seamstress has hung fabric throughout the common room.'],
 '19/1':['candles',0,0,'The power is out on the longest night.'],
 '20/10':['jam',2,1,'The whole summer harvest is bottled here.'],
 '21/4':['chess',1,0,'Two chairs wait on opposite sides of the chess board.'],
 '23/8':['clocks',2,2,'The watchmaker keeps a dozen different times.'],
 '26/1':['camp',3,5,'One sleeping bag in an empty apartment.'],
 '30/6':['cinema',2,4,'A homemade cinema fills the sitting room.'],
 '33/1':['twins',3,3,'Two matching cots face the first light.'],
 '38/8':['archive',1,6,'Years of newspapers are sorted into columns.'],
 '46/10':['tree',2,1,'The New Year tree is still up in March.']
};
const plans=['studio','one','two','three','kommunalka'],eras=['1960s','1980s','1990s','2000s','2010s','abandoned','hoarder'];
for(const b of blocks){
 for(let e=1;e<=b.entries;e++)for(let f=1;f<=b.floors;f++)for(let k=0;k<2;k++){
  const num=((e-1)*b.floors+f-1)*2+k+1,id=b.id+'/'+num,r=rng('flat',id),st=stories[id];
  const floorplan=plans[st?st[1]:pick(r,[0,1,1,1,2,2,2,2,3,3,4,2,1,3,2,0])];
  const era=eras[st?st[2]:pick(r,[0,0,1,1,1,1,2,2,2,3,3,3,4,4,4,1,2,3,5,6])];
  let palette,furnitureSet,signature,tries=0;
  do{
   palette=Math.floor(r()*60);furnitureSet=Math.floor(r()*128);
   signature=seed(floorplan,era,palette,furnitureSet);
  }while(signatures.has(signature)&&++tries<100);
  if(signatures.has(signature))console.warn('Duplicate interior',id);
  signatures.add(signature);
  registry.set(id,{id,num,blockId:b.id,entrance:e,floor:f,doorIndex:k,floorplan,era,palette,furnitureSet,
   signature,clutterSeed:seed(id,'clutter'),storyId:st?.[0]||null,concept:st?.[3]||null});
 }
}
function apartment(b,e,f,k){return registry.get(b.id+'/'+(((e-1)*b.floors+f-1)*2+k+1))}
// The player's own flat: block 2, apartment 19 (entrance 2, ground floor). No resident is ever given it.
const OWN_FLAT='2/19',OWN_DOOR='2:2',GRAN='1/17';
 // Keep both households intact while exchanging their physical addresses.
 const priorGran='1/1';
 const movedFlat=id=>id===priorGran?GRAN:id===GRAN?priorGran:id;
 {
  const lower=registry.get(priorGran),upper=registry.get(GRAN);
  for(const [address,contents] of [[upper,lower],[lower,upper]]){
   const {id,num,entrance,floor,doorIndex}=address;
   registry.set(id,{...contents,id,num,entrance,floor,doorIndex});
  }
 }


// 06 · Street furniture and terrain
// Four growth levels. A small family of seeded trees shares geometry. Height,
// azimuth, crown spread and bark colour are sampled separately at each address.
const trees=[],treeBatches=[];
// Reserve the transformer sheds before the first block plants its trees.
const transformerSites=[];
function tree(r,x,z,h=9+r()*9,pop=r()<.32){
 const w=.018*h;
 r();r();r();
 const X=ox+x*cs+z*sn,Z=oz+z*cs-x*sn,R=rng('winter tree',X,Z);
 // Keep the main approach to the memorial open.
 if(Math.abs(Z-trackZ(X))<4.2||Math.hypot(X+154,Z+266)<17||(Math.abs(X+73)<11&&Math.abs(Z+238)<15))return;
 if(Math.abs(X-121)<9&&Math.abs(Z+251)<7)return;
 if(X>10&&X<61&&Z>256&&Z<305&&(X<50||Z>283))return;
 if(Math.abs(X-35)<12.6&&Math.abs(Z+91)<8.6)return;
 if(X>19&&X<51&&Math.abs(Z-119)<18)return;
 if(Math.abs(X+29)<10.3&&Math.abs(Z-75)<11.2)return;
 if(Math.abs(X+38)<8&&Z>159&&Z<185)return;
 if(roadAt(X,Z,walkWidth+.55)||transformerSites.some(p=>contains(p,X,Z,.18+w/2)))return;
 solid(x,z,w,w);ao(x,z,3.8,3.8);
 const color=new T.Color().setRGB(.82+R()*.17,.79+R()*.2,.75+R()*.21);
 if(pop)color.multiplyScalar(.47);
 const pose=new T.Matrix4().makeRotationY(R()*TAU);
 pose.scale(new V(h*(.8+R()*.37),h,h*(.78+R()*.36))).setPosition(X,ridgeHeight(X,Z)-.045,Z);
 const kind=(pop?8:0)+Math.floor(R()*8);
 trees.push({x:X,z:Z,h,pose,color,kind});
 if(X<-377)mirrorTree(w,h,X,Z,pose,color,kind);
}
// The western margin is repeated on the east, so both sides of the town and map match.
function mirrorTree(w,h,X,Z,pose,color,kind){
 const g0=group,d0=detail,x0=ox,z0=oz,a0=angle;
 zone(-X,Z,8);solid(0,0,w,w);ao(0,0,3.8,3.8);
 group=g0;detail=d0;origin(x0,z0,a0);
 const p=pose.clone();p.elements[12]=-X;p.elements[14]=Z;
 trees.push({x:-X,z:Z,h,pose:p,color,kind,mirror:true});
}
function grow(kind){
 const r=rng('branches',kind),pop=kind>=8,xyz=[],norm=[],uv=[],axes=[],levels=[[],[],[],[]];
 const delta=new V(),east=new V(),north=new V(),side=new V(),yAxis=new V(0,1,0);
 // One shared ring at each bend. Transport the radial basis along the
 // limb so even near-vertical segments keep the same vertex order.
 function limb(path,r0,r1,steps,depth=0){
  const indices=levels[depth],range=[250,190,115,67][depth],last=path.length-1;
  for(let i=0;i<=last;i++){
   const p=path[i],radius=mix(r0,r1,i/last),first=xyz.length/3;
   delta.subVectors(path[Math.min(i+1,last)],path[Math.max(0,i-1)]).normalize();
   if(!i){
    east.crossVectors(delta,yAxis);
    if(east.lengthSq()<1e-10)east.set(1,0,0);
   }else east.addScaledVector(delta,-east.dot(delta));
   east.normalize();north.crossVectors(delta,east);
   for(let j=0;j<=steps;j++){
    const a=j===steps?0:j/steps*TAU;
    side.copy(east).multiplyScalar(Math.cos(a)).addScaledVector(north,Math.sin(a));
    xyz.push(p.x+side.x*radius,p.y+side.y*radius,p.z+side.z*radius);
    axes.push(p.x,p.y,p.z,range);
    norm.push(side.x,side.y,side.z);
    uv.push(j/steps,p.y*5);
    if(i&&j<steps){
     const k=first+j,prev=k-steps-1;
     indices.push(prev,prev+1,k,k,prev+1,k+1);
    }
   }
   // Seal the ends even when the next level of branches fades away.
   if(!i||i===last)for(let j=1;j<steps-1;j++){
    if(i)indices.push(first,first+j,first+j+1);
    else indices.push(first,first+j+1,first+j);
   }
  }
 }
 function fork(p,a,len,radius,tilt,depth){
  const path=[p],n=depth<2?3:2;
  let q=p;
  for(let k=0;k<n;k++){
   let l=len/n;
   const tip=new V(q.x+Math.cos(a)*l*Math.cos(tilt),q.y+l*Math.sin(tilt),q.z+Math.sin(a)*l*Math.cos(tilt));
   path.push(tip);q=tip;
   if(depth<3&&k>0){
    fork(q,a+(r()>.5?-1:1)*(.46+r()*.96),len*(.38+r()*.28),radius*.49,tilt+r()*.98-.5,depth+1);
    if(k===n-1)fork(q,a+r()*1.7-.85,len*.52,radius*.37,tilt+(pop?.22:-.62)*r(),depth+1);
   }
   tilt+=r()*.56-(pop?.16:.35);a+=r()*.57-.28;
  }
  limb(path,radius,radius*.18,depth<2?5:3,depth);
 }
 let p=new V();
 const trunk=[p];
 for(let j=0;j<20;j++){
  const t=(j+1)/20,q=new V(p.x+(r()-.47)*.012,t*.955,p.z+(r()-.5)*.014);
  trunk.push(q);
  if(j>3){
   const tilt=(pop?.99:.31)+r()*.4+t*.24;
   fork(q,j*2.399+r()*.68,(.175+r()*.104)*Math.min(1,(1.02-t)*2.8),.0032*(1-t*.72),tilt,0);
  }
  p=q;
 }
 limb(trunk,.0102*1.04,.0102*.04,8);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('branch',new T.Float32BufferAttribute(axes,4));
 g.setIndex(levels.flat());
 const counts=levels.map(l=>l.length);
 return {g,counts};
}
function plantForest(){
 for(let kind=0;kind<16;kind++){
  const {g,counts}=grow(kind),family=trees.filter(t=>t.kind===kind),capacity=family.length;
  // Include wind sway and the shader's maximum distance-dependent widening.
  g.computeBoundingSphere();g.computeBoundingBox();
  const maxY=Math.max(Math.abs(g.boundingBox.min.y),Math.abs(g.boundingBox.max.y));
  for(const t of family){
   t.bounds=g.boundingSphere.clone().applyMatrix4(t.pose);
   t.bounds.radius+=.033+.57*maxY*maxY;
  }
  // LODs reference the same vertices and transforms. Stop drawing a level
  // only once its branches have smoothly tapered to zero thickness.
  for(let tier=0;tier<4;tier++){
   const geo=new T.BufferGeometry();
   for(const name in g.attributes)geo.setAttribute(name,g.attributes[name]);
   geo.setIndex(g.index);geo.setDrawRange(0,counts.slice(0,4-tier).reduce((a,b)=>a+b,0));
   geo.setAttribute('info',new T.InstancedBufferAttribute(new Float32Array(capacity*4).fill(1),4));
   const mesh=new T.InstancedMesh(geo,bark,capacity);
   mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3);
   mesh.frustumCulled=false;mesh.count=0;mesh.treeOrder=[];
   if(!tier){mesh.layers.enable(1);mesh.layers.enable(2)}
   scene.add(mesh);treeBatches.push(mesh);
  }
 }
}
const forestAnchor=new V(1e4,0,0),nearTrees=[],treeFrustum=new T.Frustum(),treeVP=new T.Matrix4();
function treeLOD(eye=player){
 if(forestAnchor.distanceToSquared(eye)<4)return;
 forestAnchor.copy(eye);
 nearTrees.length=0;
 for(let i=0;i<trees.length;i++){
  const t=trees[i],d=(t.x-eye.x)**2+(t.z-eye.z)**2;
  if(d>253*253)continue;
  const tier=d<70*70?0:d<118*118?1:d<193*193?2:3;
  t.batch=treeBatches[t.kind*4+tier];nearTrees.push(t);
 }
}
// Pack separately for each view. A tree behind the player can still cast a
// shadow, appear in a mirror, or be visible through an apartment window.
function treesFor(cam,batches=treeBatches){
 treeFrustum.setFromProjectionMatrix(treeVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
 for(const m of batches)m.count=0;
 for(let i=0;i<nearTrees.length;i++){
  const t=nearTrees[i];
  let m=t.batch;
  if(batches!==treeBatches){
   const d=(t.x-cam.position.x)**2+(t.z-cam.position.z)**2;
   if(d>156*156)continue;
   m=batches[t.kind*3+(d<40*40?0:d<89*89?1:2)];
  }
  if(!cam.layers.test(m.layers)||!treeFrustum.intersectsSphere(t.bounds))continue;
  const n=m.count++;
  if(m.treeOrder[n]===t)continue;
  m.treeOrder[n]=t;m.setMatrixAt(n,t.pose);m.setColorAt(n,t.color);m.changed=true;
 }
 for(const m of batches){
  m.visible=m.count>0;
  if(m.changed){uploadInstances(m.instanceMatrix,m.count);uploadInstances(m.instanceColor,m.count);m.changed=false}
 }
}
function drift(r,x,z,size){
 for(let j=0;j<5;j++)put(mound,snow,j%2?0xc7c5c6:0xe5e4e6,x+(r()-.5)*size,.02,z+r()*.6,size*(.45+r()*.5),.24+r()*.65,1.3+r(),r());
}
const townBenches=[];
function bench(x,z,a=0){
 local(x,z,a,()=>{
  if(build===town)townBenches.push({x:ox,z:oz,a:angle});
  solid(0,0,2,.52,0,.92);ao(0,0,3.8,1.6);
  for(const s of [-1,1]){
   box(.78*s,.24,0,.1,.48,.46,metal);box(.78*s,.65,-.22,.065,.66,.07,metal);
  }
  for(let i=0;i<3;i++)box(0,.47,i*.16-.16,2,.07,.145,wood);

  for(let i=0;i<2;i++)box(0,.76+i*.17,-.18,2,.14,.06,0x724537);

 });
}
// Taper the glass into the roof while closing the triangular side openings.
const windscreen=cube.clone();
{
 const p=windscreen.attributes.position;
 for(let i=0;i<p.count;i++)if(p.getY(i)>0&&p.getZ(i)>0)p.setZ(i,-.4);
 windscreen.computeVertexNormals();
}
function car(r,x,z,a,model){
 let color;
 local(x,z,a,()=>{
  const col=pick(r,[0x872d25,0xdbd3b9,0x2c4b5a,0x526555,0x8b948e,0x323640,0x9a6337]),van=model===2;
  const h=van?2.04:model?1.64:1.42,w=van?1.93:1.73,l=van?4.6:model?3.9:4.32;
  color=col;solid(0,0,w,l,0,h);ao(0,0,w*1.9,l*1.46,.04,1.4);
  box(0,.62,0,w,.63,l,col);
  box(0,(h+.9)/2,van?0:-.18,w-.12,h-.9,van?l-.12:model?2.76:2.26,0x233440);
  box(0,h,van?0:-.18,w-.08,.09,van?l-.08:model?2.87:2.34,col);
  r(); // Preserve the original placement stream. Accumulation is now in the shader.
  for(let s of [-1,1]){
   detail=0;
   if(!van){
    const depth=model?1.38:1.13;
    put(windscreen,plain,0x354854,0,(h+.9)/2,-.18+s*(depth+.115),w-.13,h-.9,.27,s>0?0:PI);
   }
   detail=1;
   box(0,.41,s*l/2,w+.07,.11,.14,0xb4b3ad);
   box(0,.71,s*(l/2+.011),w*.56,.23,.04,0x242323);
   sign(0,.48,s*(l/2+.08),.5,.115,'С 482 МР','#d3d4c9','#151822',s<0?PI:0);
   box(s*w/2,.67,0,.026,.046,l-.05,0x292a2a);
   for(let j=-1;j<2;j++)box(s*(w/2-.055),(h+.9)/2,(van?0:-.18)+j*(van?2.18:model?1.34:1.07),.08,h-.9,.078,col);
   if(van)box(s*(w/2-.053),1.45,-.5,.066,1,1.08,col);
   box(s*(w/2+.05),1.07,.83,.21,.115,.11,metal);
   for(const e of [-1,1]){
    box(s*w*.36,.73,e*(l/2+.023),.32,.19,.05,e>0?0xffefc6:0xa32215);
    const Z=e*l*.315;

    detail=0;bar(s*(w*.5-.26),.34,Z,s*(w*.5+.04),.34,Z,.68,0x181a1d);detail=1;
    bar(s*w*.5,.34,Z,s*(w*.5+.05),.34,Z,.39,0x878683);
    bar(s*w*.5,.34,Z,s*(w*.5+.065),.34,Z,.18,0x39383a);
   }
  }
  detail=0;
 });
 return color;
}
function lamp(x,z,a){
 local(x,z,a,()=>{
  cyl(0,3.55,0,.16,7.1,0x656261);cyl(0,.7,0,.28,1.4,0x515256);
  bar(0,6.65,0,0,7.55,1.85,.093);bar(0,6.15,0,0,7.28,1.31,.052);
  box(0,7.56,2,.46,.22,1.02,metal);box(0,7.43,2,.42,.09,.93,0xffac55,bulb);
  light(0,7.32,2,19,6.8);solid(0,0,.18,.18);ao(0,0,1.7,1.7);
 });
}
function wire(x,y,z,X,Y,Z,sag=1.6){
 let xx=x,yy=y,zz=z;
 for(let i=1;i<=12;i++){
  const t=i/12,u=mix(x,X,t),v=mix(y,Y,t)-4*t*(1-t)*sag,w=mix(z,Z,t);
  bar(xx,yy,zz,u,v,w,.032,0x2a292c);xx=u;yy=v;zz=w;
 }
}
// Plan playgrounds after roads, buildings and service lines. The entire play
// area, including its access margin, must fit in an unoccupied patch of land.
const yards=[],approaches=[];
function placeYards(){
 const reserved=approaches.slice();
 for(const b of blocks){
  if(b.id===37||b.id%2===0)continue;
  const co=Math.cos(b.a),si=Math.sin(b.a);
  let best=null,score=Infinity;
  for(let dz=26;dz<=58;dz+=4)for(let dx=-32;dx<=32;dx+=4){
   const x=b.x+dx*co+dz*si,z=b.z+dz*co-dx*si;
   if(x>363||x< -432||Math.abs(z)>330||Math.abs(z+290)<14)continue;
   if(streets.some(s=>Math.abs(x-s.x)<s.w*.5+9&&Math.abs(z-s.z)<s.d*.5+9))continue;
   if(reserved.some(o=>x>o.l-9&&x<o.r+9&&z>o.b-9&&z<o.f+9))continue;
   if(town.boxes.some(o=>x>o.l-8&&x<o.r+8&&z>o.b-8&&z<o.f+8))continue;
   const cost=dx*dx+dz*dz;
   if(cost<score){score=cost;best={x,z}}
  }
  if(!best)continue;
  const {x,z}=best;
  zone(x,z,22);origin(x,z,b.a);
  floor(0,.009,0,13,15,0xcac8c2,snow,2,2);
  playyard(0,0);
  const area={l:x-7,r:x+7,b:z-8,f:z+8};
  yards.push(area);reserved.push(area);
 }
}
function playyard(x,z){
 local(x,z,0,()=>{
  for(let k=0;k<2;k++){
   let Z=k*5,X=k*1.4;
   for(let s of [-1,1]){
    bar(X+s*1.55,0,Z,X+s*1.55,2.55,Z,.092,rust);
    if(!k)bar(X+s*1.55,0,Z+1,X+s*1.55,2.55,Z,.076,rust);
    solid(X+s*1.55,Z,.12,.12);
   }
   bar(X-1.6,2.55,Z,X+1.6,2.55,Z,.1,0x407176);
  }
  for(let j of [-1,1]){
   for(let s of [-1,1])bar(.72*j+s*.26,2.55,0,.72*j+s*.26,.48,0,.024);
   box(.72*j,.48,0,.64,.06,.36,wood);
  }
  cyl(0,.28,-5,2.7,.21,0x447880);
  cyl(0,.55,-5,.13,1.1,rust);solid(0,-5,2.4,2.4,0,1.2);
  for(let i=0;i<6;i++)local(0,-5,i*PI/3,()=>{
   cyl(0,.75,1.1,.056,.76,rust);bar(0,1,0,0,1,1.1,.069,rust);
  });
  bench(4,0,-Q);
 });
}
function shed(x,z,a,w,d,h,c){
 local(x,z,a,()=>{
  solid(0,0,w,d);box(0,h/2,0,w,h,d,c,panels);
  box(0,h,0,w+.36,.18,d+.36,metal);ao(0,0,w*1.6,d*1.6);
 });
}
function garages(r,x,z,n,a=0){
 local(x,z,a,()=>{
  for(let i=0;i<n;i++){
   let X=i*3.65;shed(X,0,0,3.6,6,2.6,0xa59c8e);
   for(let s of [-1,1])box(X+s*.74,1.15,3.03,1.46,2.3,.09,pick(r,[rust,0x743c2e,0x506660,0x504139]),panels);
   box(X,1,3.11,.26,.12,.08,metal);
  }
 });
}
function steam(x,y,z){build.steam.push(new V(ox+x*cs+z*sn,y,oz+z*cs-x*sn))}
function pipes(x,z,len){
 // Insulated mains drop into concrete valve chambers at both ends.
 for(let k=0;k<2;k++){
  const X=x+k*.76,c=k?0x927969:0xb4b0a7;
  bar(X,3.6,z+.78,X,3.6,z+len-.78,.63,c,panels);
  for(const s of [-1,1]){
   const end=s<0?z:z+len;
   let y=3.6,Z=end-s*.78;
   for(let j=1;j<=6;j++){
    const a=Q*j/6,Y=2.82+.78*Math.cos(a),next=end-s*.78*(1-Math.sin(a));
    bar(X,y,Z,X,Y,next,.63,c,panels);ball(X,Y,next,.63,.63,.63,c,panels);
    y=Y;Z=next;
   }
   cyl(X,1.42,end,.63,2.84,c,panels);
   for(const h of [.48,2.41])cyl(X,h,end,.74,.15,rust);
  }
 }
 for(const end of [z,z+len]){
  box(x+.38,.19,end,2.04,.38,1.4,0x948f86,panels);
  solid(x+.38,end,2.04,1.4);ao(x+.38,end,3.8,2.7);
 }
 for(let j=4;j<=len-3;j+=8){
  box(x+.38,.2,z+j,.84,.4,.76,0x908475,panels);
  box(x+.38,1.6,z+j,.38,3.2,.35,metal);box(x+.38,3.19,z+j,1.86,.24,.42,rust);solid(x+.38,z+j,.84,.76);
  for(let k=0;k<2;k++)bar(x+k*.76,3.6,z+j-.11,x+k*.76,3.6,z+j+.11,.7,rust);
 }
 steam(x,3.92,z+4);
}
// Coordinate on the fixed axis, then the two intersecting street centres.
// Arterials form continuous loops. Service streets follow the inhabited facades.
const northSouth=[
 [-410,-317,332,12],[-181,-317,332,10],[0,-317,332,14],[195,-211,229,10],[360,-317,332,10],
 [-104,-211,102,10],
 // Shared access lanes between facing rows of blocks.
 [-344,-211,-100],[-260,-147,0],
 [72,-211,0],[147,-211,0],[240,-144,0],[313,-144,-67],
 [-341,0,102],[-251,0,166],[-72,102,201],
 [111,0,201],[284,24,332],
 [-347,201,332],[-309,201,332],[-260,201,332],[-127,201,332],[88,201,332],
 [-245,-317,-211],[76,-317,-211]
];
const eastWest=[
 [-317,-410,360,10],[-211,-410,360,12],[0,-410,360,12],[201,-410,360,12],[332,-410,360,8],
 [-29,-410,-260],[-66,-260,-181],[-147,-344,-260],[-100,-410,-260],
 [-144,195,360],[-67,195,360],
 [102,-410,0],[55,-341,-251],[148,-251,-72],[166,-410,-251],
 [58,111,195],[24,284,360],
 [282,-260,-181],[229,195,284],
 [-235,76,360]
];
const streets=[],curbs=[],walks=[],posts=[],zebras=[];
const railBed=rectangle(-1152,-292.1,1152,-287.9);
const walkWidth=2.65;
function rectangle(l,b,r,f){return {l,b,r,f,x:(l+r)/2,z:(b+f)/2,w:r-l,d:f-b}}
function contains(a,x,z,p=0){return x>=a.l-p&&x<=a.r+p&&z>=a.b-p&&z<=a.f+p}
function roadAt(x,z,p=0){
 for(let j=0;j<streets.length;j++)if(contains(streets[j],x,z,p))return streets[j];
 return null;
}
function routePlan(){
 for(const rows of [northSouth,eastWest])for(const [axis,start,end,width=8] of rows){
  const half=width*.5,horizontal=rows===eastWest;
  const s=horizontal?rectangle(start-half,axis-half,end+half,axis+half):rectangle(axis-half,start-half,axis+half,end+half);
  Object.assign(s,{axis,start,end,width,horizontal});streets.push(s);
 }
 streets.sort((a,b)=>b.width-a.width);
 // Reject any disconnected section at authoring time.
 const reached=new Set([streets[0]]);
 for(const a of reached)for(const b of streets){
  if(a.l<b.r&&a.r>b.l&&a.b<b.f&&a.f>b.b)reached.add(b);
 }
 if(reached.size!==streets.length)console.warn('Unconnected street sections',streets.length-reached.size);
}
// Cut a rectangular strip against all higher-priority surfaces. No coplanar
// crossings, pavement blocking an intersection or curbs across through streets.
function cutStrip(base,cuts,draw){
 let pieces=[base];
 for(const c of cuts){
  const next=[];
  for(const p of pieces){
   if(p.r<=c.l||p.l>=c.r||p.f<=c.b||p.b>=c.f){next.push(p);continue}
   const l=Math.max(p.l,c.l),r=Math.min(p.r,c.r);
   if(p.l<l)next.push(rectangle(p.l,p.b,l,p.f));
   if(p.r>r)next.push(rectangle(r,p.b,p.r,p.f));
   if(p.b<c.b)next.push(rectangle(l,p.b,r,c.b));
   if(p.f>c.f)next.push(rectangle(l,c.f,r,p.f));
  }
  pieces=next;if(!pieces.length)return;
 }
 for(const p of pieces)if(p.w>.009&&p.d>.009)draw(p);
}
function pavement(p){
 walks.push(p);
 put(cube,footway,0xc0beba,p.x,.051,p.z,p.w,.164,p.d);
}
function approach(){
 let len=0;
 while(len<36&&!roadAt(ox+sn*len,oz+cs*len))len+=.25;
 if(len>=36)len=12;
 const x=ox+sn*len*.5,z=oz+cs*len*.5;
 const dx=Math.abs(sn)*len*.5+Math.abs(cs)*1.23,dz=Math.abs(cs)*len*.5+Math.abs(sn)*1.23;
 const p=rectangle(x-dx,z-dz,x+dx,z+dz);
 approaches.push(rectangle(p.l-.5,p.b-.5,p.r+.5,p.f+.5));
 // The clipping rectangles are in town coordinates, even inside local().
 const X=ox,Z=oz,A=angle;
 origin();cutStrip(p,streets.concat(curbs,walks,railBed),pavement);origin(X,Z,A);
}
// Run continuous paving from the edge of each entrance apron to the
// existing street pavement. Reserve the paths before placing lamps and trees.
const publicWalks=[
 rectangle(schoolX-2.06,306.02,schoolX+2.06,325.35), // School
 rectangle(-19.465,73.64,-9.65,76.36), // grocery
 rectangle(9.65,116.8,20,121.2),       // House of Culture
 rectangle(115.8,-249.625,126.2,-241.65), // three post office doors
 rectangle(-214.75,-239.51,-211.25,-219.65), // canteen
 rectangle(33.5,-83.318,36.5,-78.5),  // pharmacy landing
 rectangle(9.65,-81.5,33.5,-78.5),
 rectangle(-326.6,-225,-323.4,-219.65) // cemetery gate
];
function publicPaving(){
 for(const p of publicWalks){
  zone(p.x,p.z,Math.hypot(p.w,p.d)/2+4,0);origin();
  cutStrip(p,streets.concat(curbs,walks,railBed),pavement);
  approaches.push(p);
 }
}
// Station forecourt. The apron and driveway share the road elevation.
const stationLot=rectangle(-136,-244,-80,-222),stationDrive=rectangle(-112,-222,-104,-217);
const stationWalk=[rectangle(-75,-245.25,-71,-219.65),rectangle(-80,-234.6,-75,-231.4)];
function onLot(x,z){return contains(stationLot,x,z)||contains(stationDrive,x,z)}
function forecourt(){
 zone(-105,-233,42);origin();
 approaches.push(stationLot,stationDrive,...stationWalk);
 for(const p of stationWalk)pavement(p);
 put(new T.PlaneGeometry(1,1,72,30),road,whiteC,-108,.023,-233,56,22,1,0,-Q,-108,-56,1,1);
 put(pavingMesh(5),road,whiteC,-108,.023,-219.5,8,5,1,0,-Q,-108,8,1,1);
 for(const s of [-1,1]){
  const z=-233+s*7.7;
  for(let i=0;i<=16;i++){
   if(s>0&&i>6&&i<10)continue;
   floor(-132+i*3,.047,z,.113,5.55,0xe1dcbb,stripe);
   if(i<16&&(s<0||i<6||i>=10))floor(-130.5+i*3,.047,-233+s*10.43,2.89,.12,0xe1dcbb,stripe);
  }
  for(const x of [-135.7,-80.3])box(x,.09,z,.34,.19,6.6,0xb8afa2,curbstone);
  lamp(-135.42,z,Q);lamp(-80.58,z,-Q);
  for(const z1 of [-242,-225])box(-73+s*2.08,.085,z1,.16,.17,6,0xb6b2a1,curbstone);
 }
 for(let i=0;i<8;i++)floor(-83.1,.048,-236.5+i,2.16,.49,0xece3be,stripe);
 for(let i=0;i<7;i++)floor(-111+i,.047,-218.36,.52,1.98,0xece3be,stripe);
 cyl(-102.8,1.46,-221,.081,2.96,metal);solid(-102.8,-221,.12,.12);
 box(-102.8,2.49,-221,1.12,1.12,.096,whiteC);
 const parkingSign=material(paint(128,128,g=>{
  rect(g,'#1c4782',0,0,128,128);g.fillStyle='#fffee9';g.font='bold 111px Arial';g.textAlign='center';g.fillText('P',64,104);
 },false));
 face(-102.8,2.49,-220.944,1.035,1.035,whiteC,parkingSign);
}
function layRoads(){
 const done=[];
 for(const s of streets){
  zone(s.x,s.z,Math.max(s.w,s.d)*.5+16);origin();
  cutStrip(s,done,p=>{
   put(pavingMesh(Math.max(p.w,p.d)),road,whiteC,p.x,.023,p.z,
    s.horizontal?p.d:p.w,s.horizontal?p.w:p.d,1,s.horizontal?Q:0,-Q,s.axis,s.width,s.horizontal?2:1,1);
  });
  done.push(s);
 }
 // Give the kerb exclusive ownership of the street-facing vertical face.
 for(const s of streets){
  zone(s.x,s.z,Math.max(s.w,s.d)*.5+16);origin();
  for(const side of [-1,1]){
   const X=side===1?s.r:s.l,Z=side===1?s.f:s.b;
   const lip=s.horizontal?rectangle(s.l,Z+(side<0?-.2:0),s.r,Z+(side>0?.2:0)):
    rectangle(X+(side<0?-.2:0),s.b,X+(side>0?.2:0),s.f);
   cutStrip(lip,streets.concat(curbs,railBed,stationDrive),p=>{
    curbs.push(p);box(p.x,.079,p.z,p.w,.15,p.d,0xa7a392,curbstone);
   });
  }
 }
 const paved=streets.concat(curbs,railBed,stationDrive);
 for(const s of streets){
  zone(s.x,s.z,Math.max(s.w,s.d)*.5+16);origin();
  const c=walkWidth,edge=rectangle(s.l-c,s.b-c,s.r+c,s.f+c);
  cutStrip(edge,paved,pavement);paved.push(edge);
 }
 // Faded paint on the wider routes, interrupted at junctions.
 for(const s of streets){
  if(s.width<10)continue;
  zone(s.x,s.z,Math.max(s.w,s.d)*.5+15);origin();
  const cross=streets.filter(a=>a.horizontal!==s.horizontal&&contains(a,s.horizontal?a.axis:s.axis,s.horizontal?s.axis:a.axis));
  const open=(t,margin)=>!cross.some(a=>Math.abs(a.axis-t)<a.width/2+margin);
  local(s.horizontal?0:s.axis,s.horizontal?s.axis:0,s.horizontal?Q:0,()=>{
   for(let t=s.start+4;t<s.end-3;t+=8){
    if(open(t,5.6))floor(0,.036,t,.12,3.8,0xe3dbc1,stripe);
   }
   for(const a of cross){
    for(const k of [-1,1]){
     const t=a.axis+k*(a.width*.5+3.1);
     if(t<s.start+1||t>s.end-1||!open(t,1.8))continue;
     for(let j=-s.width*.5+.66;j<s.width*.5-.4;j+=.91)floor(j,.037,t,.46,2.85,0xf5ebcf,stripe);
     zebras.push({x:s.horizontal?t:s.axis,z:s.horizontal?s.axis:t});
    }
   }
  });
 }
}
function freeSpace(x,z,gap){
 for(const a of town.boxes)if(contains(a,x,z,gap))return false;
 for(const a of approaches)if(contains(a,x,z,gap))return false;
 return true;
}
function streetFurniture(){
 for(const s of streets){
  const r=rng('kerbs',s.axis,s.start,s.horizontal);
  let prev=null,side=s.axis===-104?1:r()<.5?1:-1;
  for(let t=s.start+(s.axis===-104?21:15);t<s.end-5;t+=s.width>=10?38:44){
   for(const shift of [0,4,-4,8,-8]){
    const p=t+shift,ax=s.axis+side*(s.width*.5+.62);
    const x=s.horizontal?p:ax,z=s.horizontal?ax:p;
    if(roadAt(x,z,.44)||!freeSpace(x,z,.9)||posts.some(a=>Math.hypot(a.x-x,a.z-z)<12))continue;
    if(zebras.some(a=>Math.hypot(a.x-x,a.z-z)<s.width/2+2.6))continue;
    zone(x,z,54);lamp(0,0,s.horizontal?(side===1?PI:0):-side*Q);
    if(prev&&Math.hypot(prev.x-x,prev.z-z)<59){
     wire(0,6.91,0,prev.x-x,6.91,prev.z-z,1.26);
     if(s.width>=10)wire(0,6.61,0,prev.x-x,6.61,prev.z-z,1.45);
    }
    prev={x,z};posts.push(prev);break;
   }
  }
 }
}
// A single continuous, metre-sampled height field. Flatten ploughed areas,
// feather the cut into banks and break up the surface with seeded wind ridges.
const terrainSize=1024,heights=new Uint8Array(terrainSize**2),winterGround=new T.PlaneGeometry(1,1,32,32);
function landIndex(x,z){return (z+512)*1024+x+512}
function sculptSnow(){
 const bank=new Uint8Array(1024**2),mask=new Uint8Array(bank.length);
 mask.fill(255);
 function stamp(a,p,v,add=false){
  const x0=Math.max(-510,Math.floor(a.l-p)),x1=Math.min(510,Math.ceil(a.r+p));
  for(let z=Math.max(-510,Math.floor(a.b-p));z<=Math.min(510,Math.ceil(a.f+p));z++){
   (add?bank:mask).fill(v,landIndex(x0,z),landIndex(x1+1,z));
  }
 }
 stamp(rectangle(-216,-242,-210,-220),.6,0);
 stamp(rectangle(-327,-226,-323,-219),.6,0);
 stamp(rectangle(-57,146,-19,160),1,0);
 for(const s of streets)stamp(s,walkWidth+2.6,1,true);
 for(const s of streets)stamp(s,walkWidth+.15,0);
 for(const a of approaches)stamp(a,.15,0);
 for(const a of yards)stamp(a,0,0);
 for(const o of town.boxes)if(o.r-o.l>.5||o.f-o.b>.5)stamp(o,.35,0);
 const r=rng('snow drift survey'),v=new Float32Array(512*512);
 for(let i=0;i<v.length;i++)v[i]=r();
 function noise2(x,z){
  const a=Math.floor(x),b=Math.floor(z),t=x-a,u=z-b;
  const i=a&511,j=(a+1)&511,k=(b&511)*512,l=((b+1)&511)*512;
  return mix(mix(v[k+i],v[k+j],t),mix(v[l+i],v[l+j],t),u);
 }
 for(let z=-510;z<511;z++)for(let x=-510;x<377;x++){
  const i=landIndex(x,z);
  if(!mask[i]||Math.abs(z-trackZ(x))<3.6)continue;
  const drift=noise2(x*.061+z*.015,z*.046),ridges=noise2(x*.26-z*.1,z*.119+x*.039);
  const cut=(mask[i-1]+mask[i+1]+mask[i-1024]+mask[i+1024])/1020;
  let m=.086+.39*drift*drift+.098*ridges+.049*noise2(x*.58,z*.54);
  if(bank[i]){
   const broken=noise2(x*.49+31,z*.46-18);
   m+=.061+.33*ridges+.25*broken+.14*noise2(x*.095,z*.118);
  }
  const rim=sat(Math.min(480-Math.abs(x),384-Math.abs(z))*.125);
  heights[i]=Math.round(255*sat(m*cut)*rim);
 }
 // The eastern margin repeats the western one: same ground, snow and trees.
 for(let z=-510;z<511;z++)for(let x=377;x<511;x++)heights[landIndex(x,z)]=heights[landIndex(-x,z)];
 const t=new T.DataTexture(heights,1024,1024,T.RedFormat);
 t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;U.snowField.value=t;
 for(let z=-384;z<384;z+=32)for(let x=-480;x<480;x+=32){
  zone(x+16,z+16,26,0);
  put(winterGround,powder,whiteC,0,-.021,0,32,32,1,0,-Q);
 }
}
function inRuin(x,z){return Math.abs(x+365)<6&&z>238&&z<270}
function groundLevel(x,z){
 if(selectedMode==='free'&&x>=garageShell.r&&x<=garageShell.r+2*bayHalf&&z>=garageShell.b&&z<=garageShell.f)return .16;
 if(inStation(x,z)||(Math.abs(x+73)<6.21&&z>=-250&&z< -245.25))return .253;
 if(inPost(x,z)||(Math.abs(x-121)<7.23&&z>=-254.5&&z< -250.23))return .304;
 if(Math.abs(x-121)<7.405&&z>=-254.5&&z< -249.62)return .185;
 if(inSchool(x,z))return schoolHeight(x,z,player.y);
 if(Math.abs(x-schoolX)<4.06&&z>=303&&z<306.02)return .24;
 if(inCanteen(x,z)||(Math.abs(x+213)<2.9&&z>=-242&&z< -239.51))return .182;
 if(inPharmacy(x,z)||(Math.abs(x-35)<2.64&&z>=-85.5&&z< -83.3))return .182;
 const hall=hallLevel(x,z);if(hall)return hall;
 if(inShop(x,z)||(x>=-22&&x< -19.45&&Math.abs(z-75)<2.83))return .136;
 const riser=squareLevel(x,z);if(riser)return riser;
 if(inRuin(x,z))return .12;
 if(onLot(x,z)||roadAt(x,z))return .023;
 if(stationWalk.some(p=>contains(p,x,z)))return .133;
 if(Math.abs(z-trackZ(x))<2.1)return .083;
 if(roadAt(x,z,walkWidth))return .133;
 for(let i=0;i<approaches.length;i++)if(contains(approaches[i],x,z))return .133;
 const a=Math.floor(x),b=Math.floor(z),i=landIndex(a,b),u=x-a,v=z-b;
 return Math.max(.004,mix(mix(heights[i],heights[i+1],u),mix(heights[i+1024],heights[i+1025],u),v)/255-.021);
}
function townscape(){
 build=town;
 routePlan();layRoads();
 for(const b of blocks){
  if(b.id%3!==1)continue;
  const c=Math.cos(b.a),s=Math.sin(b.a),x=b.x+8*c-13*s,z=b.z-8*s-13*c;
  const w=Math.abs(c)*3.5+Math.abs(s)*2.5,d=Math.abs(c)*2.5+Math.abs(s)*3.5;
  transformerSites.push(rectangle(x-w,z-d,x+w,z+d));
 }
 for(const b of blocks){
  const sideways=Math.abs(Math.sin(b.a))>.5;
  townSite(b.id,b.x,b.z,sideways?6:b.width/2,sideways?b.width/2:6,b.level*b.floors+.6,()=>building(b));
 }
 courtyard();
 const r=rng('industry');
 townSite('station',-73,-266,60,16,34,powerStation);
 zone(-97,-269,99);
 pipes(46,21,25);forecourt();
 for(let i=0;i<26;i++)r(); // Preserve the paint sequence of the remaining garage rows.
 oldCemetery();
 townSite('canteen',-213,-250,12,8,5,canteen);
 townSite('school',35.5,280.5,23.5,22.5,12,school);
 townSite('post',121,-263,22.5,8.5,7,postOffice);
 townSite('water',183,-255,5,5,22.5,()=>{
 zone(121,-263,110);
 cyl(62,9,8,6,18,0x986859,panels);cyl(62,19,8,10,7,0x686b66,panels);
 solid(62,8,6,6);
 });
 railway();
 zone(0,-290);
 for(let s of [-1,1]){
  cyl(s*8,1.65,s*4,.14,3.3,metal);solid(s*8,s*4,.15,.15);
  for(let j=0;j<9;j++)box(s*8,1.04+j*.66,s*4,.16,.66,.12,j%2?whiteC:rust);
  for(let a of [-1,1])ball(s*8+.25*a,2.77,s*4,.45,.45,.45,0xa12a20,bulb);
 }
 townSite('hall',38,119,11,17,12,cultureHall);
 townSite('shop',-29,75,7,10.5,6,grocery);
 remembrance();
 townSite('pharmacy',35,-91,11.5,5.5,5,pharmacy);
 for(const b of blocks){
  if(b.id%3!==1)continue;
  const lot=transformerSites[Math.floor((b.id-1)/3)];
  townSite('hut'+b.id,lot.x,lot.z,lot.w/2,lot.d/2,3.4,()=>{
  zone(b.x,b.z,48);origin(b.x,b.z,b.a);
  shed(8,-13,0,7,5,3.4,0x867f70);sign(8,2,-10.45,1.22,.55,'⚡ 380 В','#fbd050','#242321');
  build.hums.push(new V(ox+8*cs-13*sn,1,oz-13*cs-8*sn));
  });
 }
 zone(-153,-78,91);pipes(0,-58,120);
 townSite('garages',234.25,151,20.1,3,2.6,()=>{zone(261,136,68);garages(r,-45,15,11)});
 zone(261,136,68);pipes(-50,-32,56);
 // Groves grow in unused lots. Keep the road network and door approaches open.
 publicPaving();streetFurniture();placeYards();
 const obstacles=town.boxes.concat(yards,approaches,rectangle(-216,-242,-210,-220),rectangle(-57,146,-19,160));
 for(let i=-5;i<5;i++)for(let j=-4;j<4;j++){
  zone(i*90+45,j*87+43,76);
  const R=rng('grove',i,j);
  for(let k=0;k<22;k++){
   let x=ox+R()*90-45,z=oz+R()*87-43;
   if(x>376||Math.abs(z+290)<4||streets.some(s=>Math.abs(x-s.x)<s.w/2+2&&Math.abs(z-s.z)<s.d/2+2))continue;
   if(obstacles.some(o=>x>o.l-4&&x<o.r+4&&z>o.b-4&&z<o.f+4))continue;
   tree(R,x-ox,z-oz);
  }
 }
 outskirts();
 sculptSnow();for(const parcel of [burialPlot,diningPlot,schoolPlot,sportsPlot])town.boxes.splice(town.boxes.indexOf(parcel),1);town.boxes.splice(town.boxes.indexOf(stationPlot),1);town.boxes.splice(town.boxes.findIndex(o=>o.postPlot),1);town.boxes.splice(town.boxes.indexOf(pharmacyReserve),1);town.boxes.splice(town.boxes.indexOf(hallReserve.porch),1);town.boxes.splice(town.boxes.indexOf(hallReserve),1);town.boxes.splice(town.boxes.indexOf(shopReserve),1);town.boxes.splice(town.boxes.indexOf(worksReserve),1);parkCars();buildLine();seal(town);
}
