import * as T from 'three';
let seed=8466;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
export function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 paint(canvas.getContext('2d'),w,h);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 map.wrapS=map.wrapT=T.RepeatWrapping;return map;
}
function grain(rgb,type){
 const spruce=type==='spruce';
 const map=texture(1536,spruce?1536:768,(ctx,w,h)=>{
   const d=ctx.createImageData(w,h),a=d.data;
   const grain=Array.from({length:h},()=>random()-.5);
   const mix=v=>{v=(v+h)%h;const i=v|0;return grain[i]+(grain[(i+1)%h]-grain[i])*(v-i)};
   for(let y=0;y<h;y++){
    for(let x=0;x<w;x++){
     const row=y+(spruce?1.6:7)*Math.sin(x*.003+y*.013)+1.8*Math.sin(x*.008+y*.051);
     const color=spruce?
       6*Math.cos(row*.25)+13*mix(row*.22)+16*mix(row)+6*Math.sin(row*.042)+4*Math.sin(x*.008+.014*y)+8*(random()-.5):
       30*mix(row*.16)+19*mix(row*.53)+20*mix(row)+10*Math.cos(row*.054)+11*(random()-.5);
     const j=(y*w+x)*4;
     a[j]=rgb[0]+color*(spruce?.55:1);a[j+1]=rgb[1]+color*(spruce?.94:.74);a[j+2]=rgb[2]+color*.6;a[j+3]=255;
    }
   }
   ctx.putImageData(d,0,0);
   for(let i=0;i<(spruce?7000:18000);i++){
    const x=random()*w,y=random()*h,l=4+Math.pow(random(),2)*(spruce?640:125);
    ctx.fillStyle=random()>.32?'rgba(28,6,1,.18)':'rgba(255,211,167,.11)';
    ctx.fillRect(x,y,l,random()*(spruce?.66:1.15));
   }
 });
 return map;
}
export function materials(scene){
 const sky=texture(512,256,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h);
  for(const [k,c] of [[0,'#dddce6'],[.28,'#a8a7b3'],[.48,'#4b4140'],[.52,'#191627'],[.81,'#b6a79c'],[1,'#fcf9ee']])g.addColorStop(k,c);
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';
  ctx.fillRect(36,34,88,74);ctx.fillRect(180,20,229,22);ctx.fillRect(340,57,85,48);ctx.fillRect(460,70,30,120);ctx.fillRect(95,160,210,9);
 });
 sky.mapping=T.EquirectangularReflectionMapping;scene.environment=sky;scene.environmentIntensity=.65;
 const plain=(color,roughness=.48,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const wood=(rgb,type,scale,roughness,bumpScale)=>{
  const map=grain(rgb,type);map.repeat.set(...scale);
  return new T.MeshStandardMaterial({map,roughness,bumpMap:map,bumpScale});
 };
 const guardMap=texture(512,512,(ctx,w,h)=>{
  ctx.fillStyle='#240d07';ctx.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
    const x=random()*w,y=random()*h,r=Math.pow(random(),3)*24+3;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,random()<.65?'#110608bd':'#b0371270');g.addColorStop(1,'#36090000');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
 });
 guardMap.repeat.set(.008,.008);
 const tortoise=plain(0xffffff,.26);tortoise.map=guardMap;
 const spruce=wood([232,165,91],'spruce',[1/503,1/410],.42,.1);spruce.map.offset.set(-.71,.5);
 const ebony=wood([59,36,30],'rose',[1/456,1/120],.53,.14);ebony.map.offset.y=.5;
 const rose=wood([84,39,20],'rose',[.003,.005],.38,.14);
 const side=plain(0x63270e,.31);side.map=rose.map.clone();side.map.repeat.set(1/600,1/148);
 return {plain,rose,side,ebony,spruce,tortoise,black:plain(0x1a100e),cream:plain(0xffe7ba,.32),
   pearl:plain(0xf9eddd,.18,.22),steel:plain(0xf1eeee,.21,.88),chrome:plain(0xfffaf5,.16,.95),
   bronze:plain(0xe3b578,.26,.77),bone:plain(0xfff4d8,.32),dark:plain(0x34231a,.42),hole:plain(0x130908,.98)};
}
