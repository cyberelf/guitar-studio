import {rock} from './rock.js';
// Each bar lists sounding pitches in scientific pitch notation. /n = duration in beats.
// @string selects a physical string and :finger overrides the default left hand.
// Arpeggios and alternating rock riffs use eighth notes as their score unit.
export const tuning=[64,59,55,50,45,40];
export const left=['空弦','食指','中指','无名指','小指'];
export const right={p:'拇指',i:'食指',m:'中指',a:'无名指'};
const pitches=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
export function midi(pitch){return pitches.indexOf(pitch.slice(0,-1))+(1+Number(pitch.at(-1)))*12}
export function pitchName(n){return pitches[n%12].replace('#','♯')+(Math.floor(n/12)-1)}
const odeA='B3 B3 C4 D4 | D4 C4 B3 A3 | G3 G3 A3 B3 | B3/1.5 A3/.5 A3/2';
const odeB='B3 B3 C4 D4 | D4 C4 B3 A3 | G3 G3 A3 B3 | A3/1.5 G3/.5 G3/2';
const star='C4 C4 G4 G4 | A4 A4 G4/2 | F4 F4 E4 E4 | D4 D4 C4/2';
const lower='G4 G4 F4 F4 | E4 E4 D4/2';
const canonBass='D4/2 A3/2 | B3/2 F#3/2 | G3/2 D3/2 | G3/2 A3/2';
const canonTheme='F#4/2 E4/2 | D4/2 C#4/2 | B3/2 A3/2 | B3/2 C#4/2';
const wind='C3 G3 C4 E4 G4 E4 C4 G3 | A2 E3 A3 C4 E4 C4 A3 E3 | F2 C3 F3 A3 C4 A3 F3 C3 | G2 D3 G3 B3 D4 B3 G3 D3';
const catalog=[
 ['欢乐颂','贝多芬','G 大调',4,96,'入门',0,[odeA,odeB,'A3 A3 B3 G3 | A3 B3/.5 C4/.5 B3 G3 | A3 B3/.5 C4/.5 B3 A3 | G3 A3 D3/2',odeB].join(' | ').replaceAll('B3','B3@3')],
 ['小星星','法国民谣','C 大调',4,90,'入门',1,[star,lower,lower,star].join(' | ')],
 ['卡农','帕赫贝尔','D 大调',4,76,'初级',2,[canonBass,canonTheme,'D4/2 C#4/2 | B3/2 A3/2 | G3/2 F#3/2 | G3/2 E3/2',
 'F#3 A3 D4 C#4 | B3 D4 C#4 A3 | B3 G3 A3 F#3 | G3 B3 A3 G3',
 'F#3 D3 E3 C#4 | D4 F#4 A4 A3 | B3 G3 A3 F#3 | G3 D4 C#4 A3',canonTheme,'D4/4'].join(' | ')],
 ['两只老虎','法国民谣','C 大调',4,104,'入门',3,'C4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4/2 | E4 F4 G4/2 | G4/.5 A4/.5 G4/.5 F4/.5 E4 C4 | G4/.5 A4/.5 G4/.5 F4/.5 E4 C4 | C4 G3 C4/2 | C4 G3 C4/2'],
 ['生日快乐','希尔姐妹','G 大调',3,92,'初级',4,'D4/.75 D4/.25 | E4 D4 G4 | F#4/2 D4/.75 D4/.25 | E4 D4 A4 | G4/2 D4/.75 D4/.25 | D5 B4 G4 | F#4 E4 C5/.75 C5/.25 | B4 G4 A4 | G4/2','high'],
 ['晚风','弦间原创','C 大调',4,72,'进阶',5,[wind,wind,'A2 E3 A3 C4 A4 E4 C4 E3 | E2 B2 E3 G3 B3 G3 E3 B2 | F2 C3 F3 A3 C4 A3 F3 C3 | G2 D3 G3 B3 D4 B3 G3 D3',wind,'C3/8'].join(' | '),'arp'],
 ...rock,
 ['C 大调音阶','上行与下行','C 大调',4,72,'音阶',3,'C3 D3 E3 F3 | G3 A3 B3 C4 | D4 E4 F4 G4 | A4 B4 C5/2 | C5 B4 A4 G4 | F4 E4 D4 C4 | B3 A3 G3 F3 | E3 D3 C3/2'],
 ['G 大调音阶','上行与下行','G 大调',4,72,'音阶',2,'G2 A2 B2 C3 | D3 E3 F#3 G3 | A3 B3 C4 D4 | E4 F#4 G4/2 | G4 F#4 E4 D4 | C4 B3 A3 G3 | F#3 E3 D3 C3 | B2 A2 G2/2'],
 ['E 小调五声音阶','开放把位','E 小调',4,80,'音阶',1,'E2 G2 A2 B2 | D3 E3 G3 A3 | B3 D4 E4 G4 | G4 E4 D4 B3 | A3 G3 E3 D3 | B2 A2 G2 E2']
];
function parse([title,artist,key,meter,bpm,level,art,score,style,options={}]){
 const step=style==='arp'||style==='alternate'?(options.unit??4)/8:1;
 return buildSong({title,artist,key,meter,bpm,level,art,style,...options},score.split('|'),step);
}
export function buildSong({title,artist,key,meter,bpm,level,art,style,aliases=[],focus,unit=4,chords=[]},lines,step=1){
 const bars=[],notes=[];let total=0,alternate=0;
 lines.forEach((line,bar)=>{
   const start=total;
   const seq=line.trim().split(/\s+/).map((token,i)=>{
     const where='第 '+(bar+1)+' 小节第 '+(i+1)+' 音';
     const match=/^([A-G]#?\d)(?:@([1-6]))?(?::([0-4]))?(?:~([pima]))?(?:\/(\d+(?:\.\d+)?|\.\d+))?$/.exec(token);
     if(!match)throw new Error(where+'格式有误，请参考 C4 或 B3@3:4~i/0.5');
     const [,name,pin,digit,pluck,beats=1]=match,pitch=midi(name);
     if(!pitches.includes(name.slice(0,-1)))throw new Error(where+'的音名无效');
     const string=Number(pin)||tuning.findIndex(x=>pitch>=x)+1;
     const open=tuning[string-1],fret=pitch-open;
     if(!string||fret<0||fret>20)throw new Error(where+'超出指板范围，请检查音高和弦号（0–20 品）');
     // Shift to fifth position for notes above the fourth fret.
     const defaultFinger=style==='high'&&fret>=7?fret-6:fret<5?fret:Math.min(4,fret-4);
     const finger=digit?Number(digit):defaultFinger;
     if((finger===0)!==(fret===0))throw new Error(where+'指法有误，空弦用 0，按弦用 1–4');
     const defaultPick=style!=='alternate'&&string>=4?'p':style==='arp'?['a','m','i'][string-1]:['i','m'][alternate++%2];
     const pick=pluck??defaultPick;
     const duration=Number(beats)*step;
     if(duration<=0||duration>meter||!Number.isInteger(duration*4))throw new Error(where+'时值应为 0.25 拍的正整数倍，且不能超过一小节');
     const n={index:notes.length,pitch,name:pitchName(pitch),string,fret,finger,pick,sample:open+'-'+pitch,bar,beat:total-start,start:total,duration};
     total+=duration;notes.push(n);return n;
   });
   bars.push({index:bar,chord:chords[bar],start,duration:total-start,seq});
 });
 return {title,artist,key,meter,unit,bpm,level,art,aliases,focus,bars,notes,total,seconds:total*60/bpm};
}
export const songs=catalog.map(parse);
export function matchesSong(song,query){
 const normalize=text=>text.toLowerCase().replace(/[\s'’]/g,'');
 const q=normalize(query);
 return [song.title,song.artist,song.key,song.level,...song.aliases].some(text=>normalize(text).includes(q));
}
export function indexAt(song,beat){
 let low=0,high=song.notes.length;
 while(low+1<high){const mid=(low+high)>>1;if(song.notes[mid].start<=beat)low=mid;else high=mid}
 return low;
}
