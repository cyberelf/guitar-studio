import * as T from 'three';
import {press,stringY,stringHeight} from './guitar.js';

const rad=Math.PI/180;
const v=(...xyz)=>new T.Vector3(...xyz);
const clamp=T.MathUtils.clamp;
const X=v(1,0,0),Y=v(0,1,0),Z=v(0,0,1);
const rot=(axis,deg)=>new T.Quaternion().setFromAxisAngle(axis,deg*rad);
// All angles are absolute in the palm's plane. The two hands share a right-hand
// bind pose. Reflect the fretting rig across Y only after solving its joints.
const orient=(yaw,flex,roll=0)=>rot(Z,yaw).multiply(rot(X,flex)).multiply(rot(Y,roll));
const vecAt=(buffer,i)=>v().fromArray(buffer,i*3);
const turn=(q,p)=>p.clone().applyQuaternion(q);

export function readRig(bytes){
 let offset=bytes.byteOffset;
 function take(Type,n){
  const arr=new Type(bytes.buffer,offset,n);
  offset+=arr.byteLength;return arr;
 }
 const [count,size]=take(Uint32Array,2);
 const joints=take(Float32Array,15*6);
 const origins=[v(),v()],axis=[],pads=[];
 for(let j=0;j<15;j++){
  const o=vecAt(joints,2*j),d=vecAt(joints,2*j+1).sub(o);
  origins.push(o);axis.push(d.normalize());if(j%3===2)pads.push([]);
 }
 const position=Float32Array.from(take(Int16Array,count*3),n=>n/128);
 // The concealed end of the forearm tapers inside the cuff.
 for(let i=0;i<position.length;i+=3){
  const taper=1-.38*T.MathUtils.smoothstep(-position[i+1],40,76);
  position[i]*=taper;
  position[i+2]*=taper;
 }
 const uv=take(Uint16Array,count*2),indices=take(Uint8Array,count*4),weights=take(Uint8Array,count*4);
 const normalAO=take(Int8Array,count*4),tri=take(Uint16Array,size);
 // Parameterize each nail in the coordinate system of its own distal bone.
 const nailCoords=new Float32Array(count*3);
 const digits=pads.map((_,d)=>{
  const dir=axis[3*d+2];
  const lateral=v().crossVectors(dir,d===4?v(-1,0,0):Z).normalize();
  return [lateral,v().crossVectors(lateral,dir)];
 });
 const normals=new Float32Array(count*3),color=new Float32Array(count*3);
 for(let i=0;i<count;i++){
  const k=i*4,j=indices[k],p=vecAt(position,i);
  const normal=v().fromArray(normalAO,k).normalize();
  normal.toArray(normals,i*3);
  nailCoords.set([0,-2,0],i*3);
  if(j>=4&&j%3===1){
   const digit=(j-4)/3;
   const delta=p.clone().sub(origins[j]);
   if(weights[k]>215)pads[digit].push(delta);
   const [across,back]=digits[digit];
   const mid=[15.8,17.2,18.45,13.8,18.5][digit];
   const width=[4.9,5,4.75,3.94,6.45][digit];
   const length=[6.2,6.4,5.87,4.8,6.73][digit];
   nailCoords.set([(delta.dot(across)+[.05,.92,0,0,.43][digit])/width,
    (delta.dot(axis[j-2])-mid)/length,normal.dot(back)],i*3);
  }
  const cavity=clamp(normalAO[k+3]/200,0,.55);
  const tint=j>1?Math.exp(-Math.abs(p.y-origins[j].y)*.18):0;
  const shade=1-.76*cavity;
  color.set([shade,shade*(1-.09*tint),shade*(1-.075*tint)],i*3);
 }
 const geometry=new T.BufferGeometry();
 const att=(array,n,norm=false)=>new T.BufferAttribute(array,n,norm);
 geometry.setAttribute('position',att(position,3));geometry.setAttribute('normal',att(normals,3));
 geometry.setAttribute('nailCoord',att(nailCoords,3));
 geometry.setAttribute('color',att(color,3));geometry.setAttribute('uv',att(uv,2,true));
 geometry.setAttribute('skinIndex',att(indices,4));geometry.setAttribute('skinWeight',att(weights,4,true));
 geometry.setIndex(att(tri,1));
 const inverse=axis.map(d=>new T.Quaternion().setFromUnitVectors(d,Y));
 return {origins,geometry,pads,inverse};
}

export function pluckX(note){
 return {p:474,i:490,m:511,a:532}[note.pick];
}

// Measure the contact patch on the actual distal phalanx. Using the end of
// the bone as the target would put the pad through the string at shallow angles.
function contact(vertices,q){
 const down=turn(q.clone().invert(),Z);
 let low=Infinity;
 for(const p of vertices)low=Math.min(low,p.dot(down));
 const patch=v();let sum=0;
 for(const p of vertices){
  const weight=Math.max(0,1-(p.dot(down)-low)/1.1);
  patch.addScaledVector(p,weight);sum+=weight;
 }
 patch.multiplyScalar(1/sum).applyQuaternion(q);patch.z=low;
 return patch;
}
// The distal joint bends along with the middle joint. Find the amount of curl
// that matches the reach, then rotate that arc onto the target in the flexion plane.
function curl(lengths,along,height,coupling){
 const [a,b,c]=lengths;
 let lo=3*rad,hi=92*rad;
 for(let i=0;i<12;i++){
  const t=(lo+hi)/2;
  const y=a+b*Math.cos(t)+c*Math.cos((1+coupling)*t);
  const z=b*Math.sin(t)+c*Math.sin((1+coupling)*t);
  if(y*y+z*z>along*along+height*height)lo=t;
  else hi=t;
 }
 const t=(lo+hi)*.5;
 const base=Math.atan2(height,along)+Math.atan2(b*Math.sin(t)+c*Math.sin((1+coupling)*t),
   a+b*Math.cos(t)+c*Math.cos((1+coupling)*t));
 return [base/rad,(base-t)/rad,(base-(1+coupling)*t)/rad];
}

export function pose(rig,n,left,release=0){
 const {origins:base,inverse,pads}=rig;
 const active=left?n.finger-1:({i:0,m:1,a:2,p:4})[n.pick];
 const target=active<0?1:active;
 const x=left?(n.fret?press(n):65):pluckX(n);
 const y=(left?-1:1)*stringY(n.string,x);
 const z=active<0?15:stringHeight(n,x);
 const s=n.string-3;
 const palm=left?orient(-6,54-2.3*s,2):orient(24,5,-1);
 const wrist=left?orient(11,29):orient(52,-4);
 const quats=[wrist.multiply(orient(-3,16).invert()),palm];
 const tips=[];
 const wristY=left?[-107,-110,-105,-98][target]+s*4:
  target===4?y-62:-108+y*.65;
 const wristZ=left?-54+1.6*s:target===4?42:52;
 for(let j=0;j<5;j++){
  const thumb=j===4,on=target===j;
  const start=2+j*3;
  let p=turn(palm,base[start]);
  let directions;
  if(thumb){
   const lift=on?release:0;
   directions=left?[orient(26,-2,-51),orient(-6,10,-68),orient(-14,22,-67)]:
    [orient(69,-7+lift*6,-22),orient(49-10*lift,-18+lift*11,-28),orient(38-17*lift,-26+lift*16,-34)];
  }else{
   const yaw=left?[12,3,-7,-14][j]:[23,19,14,8][j];
   const lengths=[base[start].distanceTo(base[start+1]),base[start+1].distanceTo(base[start+2]),
    [23.6,24.7,25,20.2][j]];
   const ty=on?y-(left?0:release*10):left?Math.min(0,y*.55)-[4,11,12,16][j]:
    [4,15,21,19][j]+(active===4?8:0);
   const tz=on?z+release*12:left?[13,17,12,14][j]:[15,15,17,25][j];
   const distance=Math.max(12,(ty-wristY-p.y)/Math.cos(yaw*rad));
   const angles=curl(lengths,distance,tz-wristZ-p.z,left?.72:.62);
   directions=angles.map(a=>orient(yaw,a,(j-1.5)*-2));
  }
  for(let k=0;k<3;k++){
   const idx=start+k;
   const q=directions[k].multiply(inverse[idx-2]);
   quats.push(q);
   if(k!==2)p=p.clone().add(turn(q,base[idx+1].clone().sub(base[idx])));
   else tips.push(p.clone().add(contact(pads[j],q)));
  }
 }
 const root=v(x,y,z).sub(tips[target]);
 return {quats,root,tips};
}
