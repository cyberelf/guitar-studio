// One clock for the transport and Web Audio. Queue attacks slightly ahead, and
// release just the old voices when the transport is relocated or stopped.
let ctx, master, reverb, volume=.75;
const buffers=new Map(),voices=new Set();
function decode(key){
 const bytes=Uint8Array.from(atob(samples[key]),c=>c.charCodeAt(0));
 return ctx.decodeAudioData(bytes.buffer).then(b=>buffers.set(key,b)).catch(()=>{});
}
export function unlock(){
 if(!ctx){
  ctx=new AudioContext();
  master=ctx.createGain();master.gain.value=volume;master.connect(ctx.destination);
  reverb=ctx.createConvolver();
  const impulse=ctx.createBuffer(2,Math.floor(ctx.sampleRate*.77),ctx.sampleRate);
  for(let i=0;i<2;i++){
   const a=impulse.getChannelData(i);
   for(let j=0;j<a.length;j++)a[j]=(Math.random()*2-1)*(1-j/a.length)**4;
  }
  reverb.buffer=impulse;const send=ctx.createGain();send.gain.value=.16;
  reverb.connect(send);send.connect(master);
 }
 if(ctx.state!=='running')return ctx.resume();
 return Promise.resolve();
}
export function preload(song){
 return Promise.all([...new Set(song.notes.map(n=>n.sample))].filter(k=>samples[k]&&!buffers.has(k)).map(decode));
}
export function now(){return ctx?.currentTime||0}
export function setVolume(v){
 volume=v;if(master)master.gain.setTargetAtTime(v,now(),.008);
}
export function hush(){
 if(!ctx)return;
 const t=now();
 for(const v of voices){
  v.gain.gain.cancelScheduledValues(t);
  if(v.start>=t)v.gain.gain.setValueAtTime(0,t);
  else v.gain.gain.setTargetAtTime(0,t,.009);
  v.source.stop(t+.045);
 }
 voices.clear();
}
function connect(source,gain,start){
 const v={source,gain,start};voices.add(v);
 source.connect(gain);gain.connect(master);
 source.onended=()=>{voices.delete(v);source.disconnect();gain.disconnect()};
 source.start(start);
}
export function pluck(n,start,duration){
 const gain=ctx.createGain(),buf=buffers.get(n.sample);
 const v=(n.beat===0?.84:.75)*(n.pick==='m'?.96:1);
 gain.gain.setValueAtTime(v,start);
 gain.gain.setTargetAtTime(.00001,start+Math.max(.1,duration-.04),.063);
 gain.connect(reverb);
 let source;
 if(buf){source=ctx.createBufferSource();source.buffer=buf}
 else{
  // A short plucked-string fallback for unsampled frets or missing MP3 decoding.
  const freq=440*2**((n.pitch-69)/12), sr=ctx.sampleRate;
  const data=ctx.createBuffer(1,sr*3,sr),a=data.getChannelData(0);
  for(let i=0;i<a.length;i++){
   const t=i/sr;for(let k=1;k<8;k++)a[i]+=.42/k*Math.sin(2*Math.PI*k*freq*t)*Math.exp(-t*(2+k*.6))*Math.min(1,t*300);
  }
  buffers.set(n.sample,data);
  source=ctx.createBufferSource();source.buffer=data;
 }
 connect(source,gain,start);source.stop(start+duration+.48);
}
export function click(t,accent,level){
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=accent?1350:965;
 g.gain.setValueAtTime(level*.34,t);g.gain.exponentialRampToValueAtTime(.0001,t+.068);
 connect(o,g,t);o.stop(t+.077);
}
