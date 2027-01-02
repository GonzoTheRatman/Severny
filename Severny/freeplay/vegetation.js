// Reuse the winter trees' placement, orientation, scale and visibility list.
// The main view and mirror each pack their own instances into shared shapes.
const summerShapes=new Map();
function summerBatch(parent,kind,capacity){
 let shape=summerShapes.get(kind);
 const grass=kind==='grass';
 if(!shape){
  const r=rng('summer vegetation',kind),xyz=[],normals=[],uv=[];
  if(grass){
   for(let i=0;i<16;i++){
    const a=r()*TAU,x=r()*.54-.27,z=r()*.54-.27,h=.06+r()*.19;
    const dx=Math.cos(a)*.024,dz=Math.sin(a)*.024;
    xyz.push(x-dx,0,z-dz,x+dx,0,z+dz,x+dz*3,h,z-dx*3);
    for(let j=0;j<3;j++)normals.push(Math.sin(a),.5,-Math.cos(a));
    uv.push(0,0,1,0,.5,1);
   }
  }else{
   // Offset overlapping leaf clusters around the branching part of the trunk.
   const narrow=kind==='poplar',unit=new T.IcosahedronGeometry(1,0);
   const pos=unit.attributes.position;
   for(let i=0;i<15;i++){
    const f=i/14,a=i*2.4+r()*.4,y=.39+f*.55;
    const spread=(narrow?.071:.161)*(1-f*f)*(.62+.52*r());
    const radius=(narrow?.109:.155)*(1-.45*f*f)*(.84+.3*r());
    for(let j=0;j<pos.count;j++){
     const x=pos.getX(j),v=pos.getY(j),z=pos.getZ(j);
     const scale=radius*(1+.14*Math.sin(x*11+z*13+v*7+i));
     xyz.push(spread*Math.cos(a)+x*scale,y+v*scale*(narrow?1.54:1),spread*Math.sin(a)+z*scale);
     normals.push(x,v,z);uv.push(x,z);
    }
   }
   unit.dispose();
  }
  shape=new T.BufferGeometry();
  for(const [name,data,size] of [['position',xyz,3],['normal',normals,3],['uv',uv,2]])
   shape.setAttribute(name,new T.Float32BufferAttribute(data,size));
  summerShapes.set(kind,shape);
 }
 const geo=new T.BufferGeometry();
 for(const name in shape.attributes)geo.setAttribute(name,shape.attributes[name]);
 geo.setAttribute('info',new T.InstancedBufferAttribute(new Float32Array(capacity*4).fill(1),4));
 const mat=material(white,grass?'GRASS':'LEAVES');
 if(grass)mat.side=T.DoubleSide;
 const mesh=new T.InstancedMesh(geo,mat,capacity);
 mesh.frustumCulled=false;mesh.count=0;
 if(!grass){mesh.layers.enable(1);mesh.layers.enable(2)}
 parent.add(mesh);return mesh;
}

function summerVegetation(cam,batches){
 const parent=batches[0].parent;
 const leaves=batches.leaves??=['birch','poplar'].map(k=>summerBatch(parent,k,trees.length));
 for(const mesh of leaves){mesh.count=0;mesh.visible=false}
 if(batches.grass)batches.grass.visible=false;
 if(!U.summer.value)return;
 for(const t of nearTrees){
  if(!cam.layers.test(t.batch.layers)||!treeFrustum.intersectsSphere(t.bounds))continue;
  const narrow=t.kind>=8,m=leaves[+narrow],i=m.count++;
  if(!t.leafColor){
   const hue=(t.kind%8)/7;
   t.leafColor=new T.Color().setRGB(.24+.19*hue,.42+.14*hue,narrow?.18:.125);
  }
  m.setMatrixAt(i,t.pose);m.setColorAt(i,t.leafColor);
 }
 for(const m of leaves)if(m.count){
  m.visible=true;uploadInstances(m.instanceMatrix,m.count);uploadInstances(m.instanceColor,m.count);
 }
 // Only the main colour pass needs blades of grass. Replant on a fixed grid
 // as the camera moves, skipping pavement and flattened building footprints.
 if(batches!==treeBatches||!cam.layers.isEnabled(0))return;
 const grass=batches.grass??=summerBatch(parent,'grass',51*51);
 grass.visible=true;
 const x=Math.round(cam.position.x/6)*6,z=Math.round(cam.position.z/6)*6;
 if(grass.cx===x&&grass.cz===z)return;
 grass.cx=x;grass.cz=z;grass.count=0;
 const pose=new T.Matrix4(),color=new T.Color();
 for(let X=x-25;X<=x+25;X++)for(let Z=z-25;Z<=z+25;Z++){
  const k=landIndex(X,Z);
  if(!heights[k]||!heights[k+1]||!heights[k+1024]||!heights[k+1025])continue;
  const seed=Math.imul(X,73856093)^Math.imul(Z,19349663);
  const size=.47+(seed>>>24)/245;
  pose.makeScale(size,size,size).setPosition(X+.15+(seed&255)/365,0,Z+.15+((seed>>>8)&255)/365);
  grass.setMatrixAt(grass.count,pose);
  grass.setColorAt(grass.count++,color.setRGB(.29+.1*size,.44+.06*size,.16));
 }
 if(grass.count){uploadInstances(grass.instanceMatrix,grass.count);uploadInstances(grass.instanceColor,grass.count)}
}
