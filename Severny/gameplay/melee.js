// The hit capsules use the same joint positions that drew the last frame.
// Track nearby poses only while a weapon is in hand or recently thrown.
const melee={tracking:false,trackUntil:0,ray:new T.Ray(),onRay:new V(),onBody:new V(),hit:new V(),cut:0,
 random:rng('impact drops')};
const meleeWeapons={knife:{reach:1.75,duration:.42,contact:.43,force:5},axe:{reach:2.1,duration:.72,contact:.48,force:8},
 hockeyStick:{reach:2.52,duration:.61,contact:.46,force:7}};
function heldWeapon(){
 const b=(inside||town)?.held;
 return b&&meleeWeapons[b.kind]?b:null;
}
// Joint endpoints, radius, and the first movable node of the corresponding limb.
const bodyTargets=[
 [4,4,.159,0],[1,4,.105,0],[0,1,.215,0],[2,3,.122,0],[13,14,.126,0],
 [2,7,.094,7],[7,8,.089,7],[3,11,.094,11],[11,12,.089,11],
 [13,5,.101,5],[5,6,.092,5],[14,9,.101,9],[9,10,.092,9]
];
function traceWeapon(b,p,dir,reach,radius=0){
 const {ray,onRay,onBody}=melee;
 ray.set(p,dir);
 let best=Infinity;
 for(const [i,j,width,limb] of bodyTargets){
  const a=b.joints[i],end=b.joints[j],r=width*b.size+radius;
  if(i===j){onBody.copy(a);ray.closestPointToPoint(a,onRay)}
  else ray.distanceSqToSegment(a,end,onRay,onBody);
  const d2=onRay.distanceToSquared(onBody);
  if(d2>r*r)continue;
  const depth=Math.max(0,onRay.distanceTo(p)-Math.sqrt(r*r-d2));
  if(depth>reach||depth>=best)continue;
  best=depth;melee.cut=limb;
  melee.hit.copy(onBody).lerp(onRay,.66).addScaledVector(dir,-Math.sqrt(r*r-d2)*.7);
 }
 return best;
}
function weaponProjectile(b,p,r,v,kind){
 const dir=melee.ray.direction.copy(v).normalize();
 if(traceWeapon(b,p,dir,.04,Math.min(.22,r))===Infinity)return false;
 return weaponImpact(b,kind,melee.hit,v.x,v.z,melee.cut);
}
function weaponImpact(b,kind,point,dx,dz,limb){
 const cut=kind==='axe'?limb:0;
 if(!knockDown(b,dx,dz,meleeWeapons[kind].force,point.y<b.floor+.8,true,true,cut))return false;
 const pool=(inside||town).drops,random=melee.random,len=Math.hypot(dx,dz)||1;
 if(pool)for(let i=0;i<(cut?23:14);i++){
  const e=pool.items[pool.cursor++%pool.items.length],s=.012+.028*random();
  e.pos.copy(point);
  const speed=random()*3-.6;
  e.v.set(dx/len*speed+random()*3.8-1.9,random()*3.2-.45,dz/len*speed+random()*3.8-1.9);
  e.a=random()*PI;e.live=true;e.blood=true;e.scale=i<2?.13+random()*.09:.027+random()*.068;
  e.size.set(s,s*1.35,s);
  const n=e.i/16*3;
  e.p.colors[n]=.35+random()*.31;e.p.colors[n+1]=.016;e.p.colors[n+2]=.024;
  fragmentPose(e);
 }
 return true;
}
// Detach the two existing limb joints from the torso, adding just one
// free end. The same solver and clothing meshes now animate both pieces.
function detachLimb(f,b,dx,dz){
 const j=f.cut,arm=j===7||j===11,side=j<9?-1:1,base=arm?(side<0?2:3):(side<0?13:14);
 const a=f.nodes[j],end=f.nodes[j+1];
 f.links=f.links.filter(l=>l.a!==a.pos&&l.b!==a.pos&&l.a!==end.pos&&l.b!==end.pos);
 const pos=b.joints[base].clone(),tip={pos,prev:pos.clone(),local:new V(),r:.087*b.size};
 f.nodes.push(tip);
 a.pos.copy(b.joints[j]);end.pos.copy(b.joints[j+1]);
 for(const n of [tip,a,end]){
  const impulse=n===tip?2.1:n===a?3.2:4.5;
  n.prev.set(n.pos.x-(dx*impulse+side*Math.cos(b.a)*3)*fallStep,n.pos.y-impulse*.65*fallStep,
   n.pos.z-(dz*impulse-side*Math.sin(b.a)*3)*fallStep);
 }
 f.links.push({a:pos,b:a.pos,d:pos.distanceTo(a.pos)},{a:a.pos,b:end.pos,d:a.pos.distanceTo(end.pos)},
  {a:pos,b:end.pos,d:(arm?.24:.42)*b.size,limit:true});
}

// In the glove's local millimetres, +X runs through the curled fingers.
function weaponGrips(hand,block){
 const models={},wood=new T.MeshStandardMaterial({color:0xb18050,roughness:.78}),
  iron=new T.MeshStandardMaterial({color:0x55595a,roughness:.55}),
  steel=new T.MeshStandardMaterial({color:0xbfc6c9,roughness:.32,metalness:.24}),
  dark=new T.MeshStandardMaterial({color:0x362a23}),tape=new T.MeshStandardMaterial({color:0xd9d3b8});
 for(const kind of Object.keys(meleeWeapons)){
  const g=models[kind]=new T.Group();hand.add(g);g.rotation.x=-2.69;
  function piece(mat,x,y,z,w,h,d){
   const m=new T.Mesh(block,mat);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;
  }
  if(kind==='knife'){
   piece(dark,0,0,0,134,32,23);
   for(const x of [-53,53])piece(steel,x,0,0,6,6,25);
   piece(iron,66,0,0,9,42,27);
   piece(steel,159,0,0,186,42,6);
   piece(steel,264,-8,0,33,25,5).rotation.z=-.42;
   piece(iron,160,-20,0,180,4,8);
  }else if(kind==='axe'){
   piece(wood,227,0,0,678,38,32);
   piece(dark,-105,0,0,17,42,33);
   piece(iron,531,14,0,102,107,63);
   piece(iron,528,94,0,128,74,40);
   piece(steel,524,144,0,166,35,19);
   piece(steel,524,166,0,173,10,7);
   piece(dark,583,9,0,6,32,27);
  }else{
   piece(wood,472,0,0,1310,30,26);
   piece(dark,-36,0,0,305,34,30);
   for(let i=0;i<8;i++)piece(tape,i*33-147,0,0,14,35,31);
   piece(wood,1129,87,0,75,232,34).rotation.z=-.14;
   piece(dark,1136,155,0,76,151,36).rotation.z=-.14;
  }
 }
 return models;
}
