import * as T from 'three';
import {guitar,press,fret,stringY,stringHeight} from './guitar.js';
import {pluckX} from './hand-rig.js';
import {createHands} from './hands.js';
import {fallback} from './flat.js';
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export function createView(el){
 let renderer;
 const canvas=el.querySelector('canvas');
 try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})}
 catch{return fallback(el)}
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(14,1,5,8000);
 const hemi=new T.HemisphereLight(0xfff6ef,0xffeeeb,.83);scene.add(hemi);
 const key=new T.DirectionalLight(0xfff8f0,2.06);scene.add(key);
 const fill=new T.DirectionalLight(0xf5f6ff,.51);fill.position.set(500,-100,320);scene.add(fill);
 const rim=new T.DirectionalLight(0xffecdc,1.7);rim.position.set(290,180,-150);scene.add(rim);
 const {root,updateString,shadow}=guitar(scene);
 const hands=createHands(root,schedule);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 key.castShadow=true;
 key.target.position.set(265,0,0);scene.add(key.target);
 key.position.set(25,390,790);
 Object.assign(key.shadow.camera,{left:-500,right:500,top:262,bottom:-262,near:50,far:1700});
 key.shadow.camera.updateProjectionMatrix();
 key.shadow.mapSize.set(2048,1024);key.shadow.bias=-.00037;key.shadow.normalBias=.26;
 root.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return;
  o.castShadow=!o.material.isMeshBasicMaterial;o.receiveShadow=true;
 });
 shadow.receiveShadow=false;
 const layer=el.querySelector('.labels');
 const marker=el.querySelector('.finger'),pick=el.querySelector('.pick');
 const labels=Array.from({length:20},(_,i)=>{
   const l=document.createElement('span');l.textContent=i+1;layer.append(l);return l;
 });
 let w,h,note,showHands=false,view=0,dx=0,dy=0,zoom=1,off=0,birth=-10000,prev=0,raf=0,focus=0,move=false;
 let upcoming=null,transition=0,manual=null;
 function approach(from,ms){
  manual={from,ms};birth=performance.now()+ms;schedule();
 }
 function prepare(next,portion){
  if(!showHands||(!transition&&!portion))return;
  upcoming=next;transition=portion;schedule();
 }
 const pointers=new Map();
 function schedule(){if(!raf)raf=requestAnimationFrame(render)}
 function sizing(){
  w=el.clientWidth;h=el.clientHeight;if(!w||!h)return;
  renderer.setPixelRatio(Math.min(2,Math.max(devicePixelRatio,1.45)));
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();schedule();
 }
 new ResizeObserver(sizing).observe(el);sizing();
 function set(n,attack=true){
  transition=0;upcoming=null;manual=null;
  if(!attack)birth=-10000;
  note=n;marker.textContent=n.finger||'0';pick.textContent=n.pick;
  if(attack){
   birth=performance.now();el.querySelectorAll('.pulse').forEach(l=>l.classList.remove('pulse'));
   void marker.offsetWidth;marker.classList.add('pulse');pick.classList.add('pulse');
  }
  labels.forEach((l,i)=>l.classList.toggle('lit',note.fret===i+1));
  schedule();
 }
 function place(tag,x,y,z,visible=true){
  if(!visible){tag.hidden=true;return}
  const v=new T.Vector3(x,y,z).project(camera);
  tag.hidden=Math.abs(v.x)>.982||Math.abs(v.y)>.94||v.z>1||v.z<0;
  if(!tag.hidden)tag.style.transform='translate(-50%,-50%) translate('+Math.round((v.x+1)*w/2)+'px,'+Math.round((1-v.y)*h/2)+'px)';
 }
 function render(now){
  raf=0;if(!note||!w||!h)return;
  const dt=clamp(now-prev,1,60),time=Math.max(0,now-birth);prev=now;
  const fretting=press(note);
  let width=654,x=239,y=-3,tilt=.238,angle=0;
  if(showHands&&view===0&&w>=920){width=723;x=259;tilt=.31}
  if(view===1){width=Math.max(1110,w/h*458);x=338;y=0;tilt=.29;angle=.12}
  else if(view===2){width=clamp(w*.303,180,383);x=Math.max(width*.31,fretting-17);tilt=.61;angle=.18;y=10}
  else if(view===3){width=clamp(w*.303,193,359);x=510;tilt=-.31;angle=-.62;y=-2}
  else if(w<920){width=clamp(w*.72,215,654);x=Math.max(width*.36,fretting);tilt=.25}
  // Leave enough room for the finger target between the toolbar and hints.
  if(view===2)width=Math.max(width,w*78/Math.max(90,h-145));
  width=Math.max(width,h*.42);
  if(!focus||!move||Math.abs(focus-x)<.15)focus=x;
  else {focus+=(x-focus)*(1-Math.exp(-dt*.022));schedule()}
  move=true;
  const center=clamp(focus+off,-120,810);
  camera.fov=2*Math.atan(width*h/w/(2*1050))*180/Math.PI;
  camera.updateProjectionMatrix();
  const distance=1050/zoom,t=clamp(tilt+dy,-1.1,1.1),a=clamp(angle+dx,-1.21,1.21);
  camera.position.set(center+Math.sin(a)*Math.cos(t)*distance,y-Math.sin(t)*distance,Math.cos(a)*Math.cos(t)*distance);
  camera.lookAt(center,y,0);camera.updateMatrixWorld();
  shadow.material.opacity=clamp(1-1.5*(Math.abs(a)+Math.abs(t-.24)),0,1);
  const full=view===1;
  el.classList.toggle('pointing',showHands&&!full);
  marker.classList.toggle('open',!note.fret);
  el.classList.toggle('closeUp',view>=2||zoom>1.12);
  el.classList.toggle('notDefault',view!==0||w<920||Math.abs(a)>.15||Math.abs(t-.24)>.15||zoom!==1);
  const numbers=zoom*36*w/width<h*.5-58&&!full&&view!==3&&Math.abs(a)<.9&&Math.abs(t)<.77;
  const offset=showHands&&note.string>=5?8:0;
  labels.forEach((l,i)=>place(l,(fret(i)+fret(i+1))/2,-(view===2?36:42)-.015*fret(i)-offset,-4,numbers&&(i<12||(i<15&&note.fret>=12)||note.fret>15)));
  place(marker,fretting,stringY(note.string,fretting),stringHeight(note,fretting),view!==3);
  const px=showHands?pluckX(note):502;
  place(pick,px,stringY(note.string,px),stringHeight(note,px),view!==2);
  layer.classList.toggle('wide',full);
  const vibrating=time<390;
  updateString(note,time);
  hands.group.visible=showHands;
  if(showHands){
   if(manual&&now<birth)hands.animate(manual.from,500,note,1-(birth-now)/manual.ms);
   else hands.animate(note,time,upcoming,transition);
  }
  renderer.render(scene,camera);
  if(vibrating||showHands&&time<430)schedule();
 }
 function reset(){dx=dy=off=0;zoom=1;move=false;schedule()}
 function scale(f,clientX){
  const ratio=(clientX-canvas.getBoundingClientRect().left)/w-.5;
  const old=zoom;zoom=clamp(zoom*f,.65,view===1?5:3.5);
  const base=2*1050*Math.tan(camera.fov*Math.PI/360)*w/h;
  off=clamp(off+ratio*base*(1/old-1/zoom),-480,620);schedule();
 }
 canvas.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey)return;
  e.preventDefault();scale(Math.exp(-e.deltaY*.007),e.clientX);
 },{passive:false});
 const gap=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 };
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const d=pointers.size===2?gap():0,deltaX=e.clientX-p.x,deltaY=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  if(d)scale(gap()/d,e.clientX);
  else if(e.shiftKey||e.buttons===2)off=clamp(off-deltaX*620/w/zoom,-480,620);
  else{dx=clamp(dx-deltaX*.005,-1.1,1.1);dy=clamp(dy+deltaY*.005,-1.18,.78)}
  schedule();
 };
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>pointers.delete(e.pointerId);
 return {set,prepare,approach,reset,change(v){view=v;reset()},hands(v){showHands=v;transition=0;upcoming=null;schedule()},zoom(f){scale(f,canvas.getBoundingClientRect().left+w*.5)}};
}
