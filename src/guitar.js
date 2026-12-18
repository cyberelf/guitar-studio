import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {materials,texture} from './materials.js';
export const fret=n=>648*(1-2**(-n/12));
export const stringY=(s,x)=>(3.5-s)*(8.25+x*.0065);
export const press=n=>n.fret?fret(n.fret)*.71+fret(n.fret-1)*.29:-10;
// Rest height over the fingerboard in millimetres. A fretted string meets
// the fret crown and rises from there to the saddle.
export function stringHeight(note,x){
 const stop=fret(note.fret);
 const z=stop?1.78:3.25;
 if(x<stop)return 3.25+(z-3.25)*Math.max(0,x)/stop;
 return z+(5.2-z)*(x-stop)/(648-stop);
}
const pt=(...v)=>new T.Vector3(...v);
export function guitar(scene){
 const m=materials(scene),root=new T.Group();scene.add(root);
 function add(g,mat,x=0,y=0,z=0,parent=root){
  const mesh=new T.Mesh(g,mat);parent.add(mesh);mesh.position.set(x,y,z);return mesh
 }
 function box(w,h,d,r,mat,x,y,z,parent){return add(new RoundedBoxGeometry(w,h,d,3,r),mat,x,y,z,parent)}
 function rod(p1,p2,r,mat,parent=root,r2=r,sides=18){
  const a=pt(...p1),b=pt(...p2),c=a.clone().lerp(b,.5);
  const o=add(new T.CylinderGeometry(r2,r,a.distanceTo(b),sides),mat,...c.toArray(),parent);
  o.quaternion.setFromUnitVectors(pt(0,1,0),b.sub(a).normalize());return o;
 }
 function disc(x,y,z,r,h,mat,parent=root,s=48){return rod([x,y,z],[x,y,z+h],r,mat,parent,r,s)}
 function outline(points){
  const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();return shape;
 }
 function slab(shape,depth,bevel,mat,z,parent=root){
  return add(new T.ExtrudeGeometry(shape,{depth,curveSegments:64,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,steps:1}),mat,0,0,z,parent);
 }
 function ring(x,y,r,t,mat,z=-6.25){
  return add(new T.RingGeometry(r,r+t,192),mat,x,y,z);
 }
 // A spruce soundboard with a real aperture, recessed interior and layered binding.
 function body(hole=false){
  const s=new T.Shape();s.moveTo(355,0);
  s.bezierCurveTo(355,101,406,149,468,149);
  s.bezierCurveTo(517,149,532,122,573,122);
  s.bezierCurveTo(626,122,637,196,728,196);
  s.bezierCurveTo(818,196,855,115,855,0);
  s.bezierCurveTo(855,-115,818,-196,728,-196);
  s.bezierCurveTo(637,-196,626,-122,573,-122);
  s.bezierCurveTo(532,-122,517,-149,468,-149);
  s.bezierCurveTo(406,-149,355,-101,355,0);
  if(hole){let p=new T.Path();p.absarc(505,0,49,0,2*Math.PI,true);s.holes.push(p)}
  return s;
 }
 slab(body(),93,2,m.side,-112);
 slab(body(),4,1.75,m.cream,-116);
 slab(body(true),2,.9,m.cream,-20);
 slab(body(true),1,.5,m.black,-17.5);
 slab(body(true),3,1.9,m.cream,-16);
 slab(body(true),1.5,.8,m.black,-13);
 slab(body(true),3.6,.7,[m.spruce,m.cream],-11);
 const inside=add(new T.CylinderGeometry(49,50,84,96,1,true),new T.MeshBasicMaterial({color:0x120807,side:T.DoubleSide}),505,0,-52);inside.rotation.x=Math.PI/2;
 const darkness=texture(256,256,c=>{const g=c.createRadialGradient(124,195,0,128,128,140);g.addColorStop(0,'#36221b');g.addColorStop(.6,'#150e0b');g.addColorStop(1,'#080605');c.fillStyle=g;c.fillRect(0,0,256,256)});
 add(new T.CircleGeometry(50,96),new T.MeshBasicMaterial({map:darkness}),505,0,-16);
 const binding=body().getPoints(92);
 for(const [inset,thick,mat] of [[.4,1.32,m.cream],[2,.65,m.black],[3,.55,m.cream],[4,.65,m.dark]]){
  const path=new T.CatmullRomCurve3(binding.slice(0,-1).map(v=>pt(605+(v.x-605)*(1-inset/214),v.y*(1-inset/168),-6.58)),true);
  add(new T.TubeGeometry(path,450,thick,6,true),mat);
 }
 for(const [r,v,mat] of [[49,.7,m.black],[51.3,.7,m.dark],[52,.6,m.cream],[52.6,.75,m.dark],[55,6,m.black],[55.75,.66,m.cream],[56.9,2.3,m.rose],[59.8,.54,m.cream],[62.8,.65,m.black],[63.45,.7,m.cream],[64.15,.7,m.black]])ring(505,0,r,v,mat,-6.29+(v<3?.04:0));
 // Inlaid herringbone strip.
 const triangles=[];
 for(let i=0;i<220;i++){
  const a=i*Math.PI/110;
  for(const [angle,r] of [[a-.012,57],[a+.017,57],[a+.019,59.1],[a+.019,59.1],[a+.004,59.1],[a-.012,57]]) triangles.push(505+r*Math.cos(angle),r*Math.sin(angle),-6.19);
 }
 const mosaic=new T.BufferGeometry();mosaic.setAttribute('position',new T.Float32BufferAttribute(triangles,3));add(mosaic,new T.MeshBasicMaterial({color:0xe6bd84,side:T.DoubleSide}));
 const guard=new T.Shape();guard.moveTo(451,46);guard.bezierCurveTo(473,72,537,85,566,33);guard.bezierCurveTo(599,29,644,85,613,113);guard.bezierCurveTo(571,135,486,91,451,46);
 slab(guard,1,.55,m.tortoise,-6.18);
 // Curved neck and heel.
 const points=[],idx=[];
 for(let i=0;i<=24;i++){
  const t=i/24,x=t*366,w=25+t*5.4,d=17+4*t+Math.pow(t,20)*62;
  for(let j=0;j<=32;j++){
   const a=j/32*Math.PI;points.push(x,w*Math.cos(a),-6.5-Math.sin(a)*d);
   if(j<32&&i<24){const k=i*33+j;idx.push(k,k+33,k+1,k+1,k+33,k+34)}
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(idx);geo.computeVertexNormals();
 const back=m.plain(0x783216,.4);back.side=T.DoubleSide;add(geo,back);
 box(49,51,91,16,m.side,349,0,-57);
 const width=x=>25+.015*x;
 const fingerboard=outline([[0,-25],[450,-width(450)],[450,width(450)],[0,25]]);
 slab(fingerboard,5.5,.65,m.ebony,-6.2);
 for(const sign of [-1,1]){
  rod([0,25.25*sign,-4.9],[450,width(450)*sign,-4.9],1.02,m.cream);
  rod([0,25.25*sign,-2.1],[450,width(450)*sign,-2.1],.66,m.dark);
 }
 for(let j=1;j<=20;j++){
  const x=fret(j),w=width(x);
  rod([x,-w,.06],[x,w,.06],1.22,m.steel);
  rod([x-.48,-w,1.18],[x-.48,w,1.18],.19,m.pearl);
  if([3,5,7,9,12,15,17,19].includes(j)){
   for(const y of j===12?[-10,10]:[0]){
    const cx=(x+fret(j-1))/2;
    disc(cx,y,.01,3.42,.09,m.black);disc(cx,y,.1,3.05,.15,m.pearl);
    rod([cx,-w+.3,-3],[cx,-w-.8,-3],.77,m.pearl);
   }
  }
 }
 box(5,51,10,1,m.bone,-2.4,0,-1.7);
 // Tilted headstock, machine heads, winding posts and string trees.
 const head=new T.Group();head.rotation.y=-.215;head.position.set(-5,0,-1);root.add(head);
 const headShape=new T.Shape();headShape.moveTo(0,25);headShape.bezierCurveTo(-36,25,-27,42,-61,42);
 headShape.lineTo(-165,37);headShape.quadraticCurveTo(-185,36,-179,24);headShape.quadraticCurveTo(-174,0,-179,-24);
 headShape.quadraticCurveTo(-185,-36,-165,-37);headShape.lineTo(-61,-42);headShape.bezierCurveTo(-27,-42,-36,-25,0,-25);headShape.closePath();
 slab(headShape,14,2,m.side,-16,head);slab(headShape,1,.7,m.cream,-1.1,head);slab(headShape,1,.35,m.rose,0,head);
 for(let i=0;i<6;i++){
  const s=i<3?1:-1,k=Math.min(i,5-i),x=-53-k*42,y=(29-k*1.9)*s;
  disc(x,y,-27,9,11,m.chrome,head);disc(x,y,1,8,1,m.chrome,head);disc(x,y,2,6.2,4,m.steel,head,6);
  disc(x,y,6,3.45,8,m.chrome,head);disc(x,y,13.9,2.45,.3,m.dark,head);
  rod([x,y,-20],[x,s*52,-20],3.1,m.chrome,head);
  box(20,13,11,5.4,m.chrome,x,s*57,-20,head);
  const mat=i>=3?m.bronze:m.steel;
  for(const z of [8,9,10]){const roll=add(new T.TorusGeometry(3.7,.47,8,24),mat,x,y,z,head)}
  rod([x,y-s*3.6,10],[0,stringY(i+1,0),4.2],.45+i*.07,mat,head);
 }
 const logo=texture(256,192,c=>{
  c.fillStyle='#fbebbd';c.font='italic bold 66px Georgia';c.textAlign='center';c.fillText('Xian',128,107);
  c.fillRect(58,121,140,3);c.font='18px sans-serif';c.fillText('G U I T A R S',128,151);
 });
 const mark=add(new T.PlaneGeometry(44,33),new T.MeshBasicMaterial({map:logo,transparent:true,depthWrite:false}),-155,0,1.42,head);mark.rotation.z=Math.PI*.5;
 box(41,157,8,3.7,m.ebony,653,0,-2);
 box(5,81,10,2,m.bone,648,0,.1);
 const strings=[];
 for(let s=1;s<=6;s++){
  disc(662,stringY(s,648),2,3.7,2,m.bone);disc(662,stringY(s,648),4,1.7,.3,m.black);
  const r=[0,.38,.42,.49,.56,.68,.77][s];
  const mat=s<3?m.steel:m.bronze;
  const start=[-5,stringY(s,0),3.25],end=[648,stringY(s,648),5.2];
  rod(end,[662,end[1],2.6],r,mat);
  const base=rod(start,end,r,mat);
  const shine=rod([-5,start[1]+r*.4,start[2]+r*.79],[648,end[1]+r*.4,end[2]+r*.79],.14,new T.MeshBasicMaterial({color:s>2?0xffe2a9:0xffffff}));
  const shade=rod([0,start[1]-.95,.08],[448,stringY(s,448)-1.24,.08],r+.18,new T.MeshBasicMaterial({color:0x100606,transparent:true,opacity:.66}));
  strings.push({base,shine});
 }
 // Keep the nut, pressed fret and bridge still while the speaking length vibrates.
 const segments=60,rings=10;
 function highlighted(radius,material){
  const geo=new T.CylinderGeometry(radius,radius,1,rings,segments,true);
  geo.rotateZ(-Math.PI/2);
  const mesh=add(geo,material);
  mesh.frustumCulled=false;
  return mesh;
 }
 const core=highlighted(.96,new T.MeshBasicMaterial({color:0xb094ff}));
 const halo=highlighted(2,new T.MeshBasicMaterial({color:0x8b55ff,transparent:true,opacity:.38,depthWrite:false}));
 function updateString(note,time){
  strings.forEach(({base,shine},i)=>{base.visible=shine.visible=i+1!==note.string});
  const stop=fret(note.fret);
  const amp=time<380?1.6*Math.sin(time*.087)*Math.exp(-time/120):0;
  halo.material.opacity=time<380?.36+.35*(1-time/380):.36;
  for(const mesh of [core,halo]){
   const attr=mesh.geometry.attributes.position;
   for(let row=0;row<=segments;row++){
    const u=1-row/(segments-1);
    const x=row===segments?-5:stop+(648-stop)*u;
    const y=stringY(note.string,x)+(u>0?amp*Math.sin(Math.PI*u):0);
    const z=stringHeight(note,x);
    const radius=mesh.geometry.parameters.radiusTop;
    for(let i=0;i<=rings;i++){
     const angle=i*Math.PI*2/rings;
     attr.setXYZ(row*(rings+1)+i,x,y-radius*Math.sin(angle),z+radius*Math.cos(angle));
    }
   }
   attr.needsUpdate=true;
  }
 }
 // Soft projected shadow under the guitar.
 const shadowMap=texture(1536,640,(c,w,h)=>{
  c.translate(340,320);c.scale(1.12,1.12);
  for(const [blur,a] of [[42,.32],[16,.16]]){
   c.filter='blur('+blur+'px)';c.fillStyle='rgba(37,21,51,'+a+')';
   c.beginPath();body().getPoints().forEach(({x,y})=>c.lineTo(x,y));c.fill();
   c.fillRect(-12,-27,403,54);c.fillRect(-179,-44,180,88);
  }
 });
 const shadow=add(new T.PlaneGeometry(1536/1.12,640/1.12),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),382,1,-126);
 return {root,updateString,shadow};
}
