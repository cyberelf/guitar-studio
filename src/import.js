import {buildSong} from './music.js';

export const maxBytes=256*1024;
export const storageKey='xianjian.imports.v1.';

function field(value,name,max){
 if(typeof value!=='string'||!value.trim()||value.trim().length>max)
  throw new Error(name+' 应为 1–'+max+' 个字符的文本');
 return value.trim();
}

export function parseImport(text){
 if(new Blob([text]).size>maxBytes)throw new Error('曲谱不能超过 256 KiB');
 let data;
 try{data=JSON.parse(text.replace(/^\uFEFF/,''))}
 catch{throw new Error('JSON 格式有误，请检查双引号、括号和逗号')}
 if(!data||typeof data!=='object'||Array.isArray(data))throw new Error('每个文件应包含一首曲目的 JSON 对象');
 const {artist='未署名',key='未标调',meter='4/4',bpm=90,level='初级',picking='auto',bars,chords}=data;
 const title=field(data.title,'曲名 title',60);
 const signature=typeof meter==='string'&&/^([1-9]|1[0-2])\/(4|8)$/.exec(meter);
 if(!signature)throw new Error('拍号 meter 应为 1–12 拍，分母为 4 或 8，例如 4/4、6/8');
 if(!Number.isInteger(bpm)||bpm<20||bpm>300)throw new Error('速度 bpm 应为 20–300 之间的整数');
 if(!['入门','初级','进阶','高级','音阶'].includes(level))throw new Error('难度 level 可选入门、初级、进阶、高级或音阶');
 if(!['auto','arp','alternate'].includes(picking))throw new Error('右手 picking 可选 auto、arp 或 alternate');
 if(!Array.isArray(bars)||!bars.length||bars.length>1000)throw new Error('bars 应为包含 1–1000 个小节的数组');
 bars.forEach((bar,i)=>{
  if(typeof bar!=='string'||!bar.trim())throw new Error('第 '+(i+1)+' 小节应为非空的音符文本');
 });
 if(chords!==undefined){
  if(!Array.isArray(chords)||chords.length!==bars.length)throw new Error('chords 应与 bars 的小节数一致');
  chords.forEach((chord,i)=>{
   if(typeof chord!=='string'||chord.length>12)throw new Error('第 '+(i+1)+' 小节的和弦名应为不超过 12 个字符的文本');
  });
 }
 const song=buildSong({title,artist:field(artist,'作者 artist',40),key:field(key,'调号 key',16),
  meter:Number(signature[1]),unit:Number(signature[2]),bpm,level,art:5,style:picking,chords},bars);
 for(const bar of song.bars){
  if(bar.duration!==song.meter)throw new Error('第 '+(bar.index+1)+' 小节共 '+bar.duration+' 拍，'+meter+' 需要 '+song.meter+' 拍');
 }
 return song;
}
