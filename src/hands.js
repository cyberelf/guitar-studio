import * as T from 'three';
import handData from '../assets/hand.bin';
import {skinMaterial,sleeves} from './skin.js';
import {readRig,pose} from './hand-rig.js';

const down=new T.Vector3(0,-1,0);
const ease=t=>T.MathUtils.smoothstep(t,0,1);

function hand(group,rig,skin,left){
 const mesh=new T.SkinnedMesh(rig.geometry,skin);
 mesh.frustumCulled=false;
 const bones=rig.origins.map(()=>new T.Bone());
 mesh.add(...bones);
 const inverses=rig.origins.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z));
 mesh.bind(new T.Skeleton(bones,inverses),new T.Matrix4());
 mesh.scale.y=left?-1:1;
 group.add(mesh);
 const cloth=sleeves(mesh);
 const cache=new WeakMap();
 function grip(n){
  if(!cache.has(n)){
   const hold=pose(rig,n,left);
   // The picking finger follows through towards the palm, independently of the wrist.
   if(!left)hold.release=pose(rig,n,false,1);
   cache.set(n,hold);
  }
  return cache.get(n);
 }
 const dir=new T.Vector3();
 return function update(note,time,next,fraction){
  const from=grip(note),to=next?grip(next):from;
  const amount=ease(fraction);
  const pluck=left?0:ease(time/78)*(1-ease((time-78)/205));
  mesh.position.lerpVectors(from.root,to.root,amount);
  if(left)mesh.position.y*=-1;
  if(next&&(!left||next.fret!==note.fret||next.string!==note.string)){
   mesh.position.z+=Math.sin(amount*Math.PI)*(left?6:3);
  }
  for(let j=0;j<bones.length;j++){
   const b=bones[j];
   b.quaternion.copy(from.quats[j]);
   if(pluck)b.quaternion.slerp(from.release.quats[j],pluck);
   if(amount)b.quaternion.slerp(to.quats[j],amount);
   // Reconstruct joints along the interpolated rotations. Interpolating the
   // endpoints themselves shortens fingers during a large change of position.
   if(j<2)b.position.set(0,0,0);
   else if((j-2)%3===0)b.position.copy(rig.origins[j]).applyQuaternion(bones[1].quaternion);
   else b.position.subVectors(rig.origins[j],rig.origins[j-1])
     .applyQuaternion(bones[j-1].quaternion).add(bones[j-1].position);
  }
  dir.set(5.2,-109,-31).normalize().applyQuaternion(bones[0].quaternion);
  cloth.quaternion.setFromUnitVectors(down,dir);
 };
}
export function createHands(root,schedule){
 const rig=readRig(handData),skin=skinMaterial(schedule);
 const group=new T.Group();root.add(group);group.visible=false;
 const left=hand(group,rig,skin,true),right=hand(group,rig,skin,false);
 return {group,animate(...args){left(...args);right(...args)}};
}
