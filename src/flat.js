import {press,fret,stringY} from './guitar.js';
// Preserve the lesson, audio and exact string targets on devices without WebGL 2.
export function fallback(el){
 const c=document.createElement('canvas');el.querySelector('canvas').replaceWith(c);
 el.classList.add('flat');
 const ctx=c.getContext('2d');let note;
 function draw(){
  if(!note)return;
  const w=el.clientWidth,h=el.clientHeight,dpr=devicePixelRatio;
  c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);
  const s=Math.min(w/260,2.65),origin=Math.min(w*.12,w*.65-press(note)*s);
  const x=t=>origin+t*s;
  ctx.translate(0,h/2);ctx.fillStyle='#422a22';ctx.fillRect(0,-27*s,w,54*s);
  ctx.textAlign='center';ctx.font='14px sans-serif';
  for(let j=0;j<=20;j++){
   ctx.fillStyle='#e7d9c7';ctx.fillRect(x(fret(j)),-27*s,j?3:10,54*s);
   if(j){ctx.fillStyle='#766e85';ctx.fillText(j,x((fret(j-1)+fret(j))/2),27*s+25)}
  }
  for(let i=1;i<=6;i++){ctx.fillStyle=i===note.string?'#b291ff':'#e9c59c';ctx.fillRect(0,-stringY(i,100)*s,w,i===note.string?4:1+i/4)}
  const mark=el.querySelector('.finger');mark.textContent=note.finger;
  mark.style.transform='translate(-50%,-50%) translate('+x(press(note))+'px,'+(h/2-stringY(note.string,100)*s)+'px)';
 }
 new ResizeObserver(draw).observe(el);
 return {set(n){note=n;draw()},reset:draw,change:draw,hands:draw,zoom:draw};
}
