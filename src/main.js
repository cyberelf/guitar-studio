import {createElement,CircleQuestionMark,Settings,ChevronDown,Music2,CirclePlay,StepForward,Box,Hand,Minus,Plus,RotateCcw,Maximize,Minimize,Rotate3d,Gauge,Repeat,SkipBack,SkipForward,Play,Pause,Volume2,VolumeX,ListMusic,ChevronLeft,ChevronRight,X,Search,Check,AudioLines,Upload,Trash2} from 'lucide';
import {songs,indexAt,left,right,matchesSong} from './music.js';
import {parseImport,maxBytes,storageKey} from './import.js';
import example from '../examples/song.json';
import {createView} from './view.js';
import {cover} from './cover.js';
import * as sound from './audio.js';
const $=id=>document.getElementById(id);
const all=s=>[...document.querySelectorAll(s)];
const icons={upload:Upload,trash:Trash2,library:ListMusic,help:CircleQuestionMark,settings:Settings,down:ChevronDown,music:Music2,playCircle:CirclePlay,stepMode:StepForward,box:Box,hand:Hand,minus:Minus,plus:Plus,reset:RotateCcw,expand:Maximize,collapse:Minimize,rotate:Rotate3d,speed:Gauge,loop:Repeat,prev:SkipBack,next:SkipForward,play:Play,pause:Pause,sound:Volume2,mute:VolumeX,score:AudioLines,left:ChevronLeft,right:ChevronRight,close:X,search:Search,check:Check};
const icon=key=>createElement(icons[key],{class:'lucide-'+key,'aria-hidden':true});
all('[data-icon]').forEach(e=>e.replaceWith(icon(e.dataset.icon)));
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
const desc=(id,name,tip=name)=>{$(id).title=tip;$(id).setAttribute('aria-label',name)};
const fmt=s=>[Math.floor(s/60),Math.floor(s%60)].map(v=>String(v).padStart(2,'0')).join(':');
const paint=e=>e.style.setProperty('--progress',e.value/e.max*100+'%');
let noticeTimer;
function say(text){$('notice').textContent=text;$('notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,1700)}
let song,idx=0,beat=0,rate=1,playing=false,mode=false,loop=false,metro=false,anchor=0,queue=0,nextTick=0,epoch=0,frame=0,scheduler;
let page=0,count=4,globalHands=false,volume=75;
const view=createView($('stage'));
const current=()=>song.notes[idx];
const seconds=()=>60/song.bpm/rate;
function track(){
 $('seek').value=beat;paint($('seek'));
 $('now').textContent=fmt(beat*60/song.bpm+.0001);
 $('seek').setAttribute('aria-valuetext',$('now').textContent);
}
function updateButton(){
 const text=mode?'重听当前音':playing?'暂停':'播放';
 desc('play',text,text+'（空格）');$('play').replaceChildren(icon(mode?'sound':playing?'pause':'play'));
 $('prev').disabled=idx===0&&beat===0;
 $('next').disabled=idx===song.notes.length-1;
}
function sheet(){
 const visible=song.bars.slice(page,page+count);
 $('staff').innerHTML=visible.map(bar=>'<div class="measure" data-bar="'+bar.index+'"><span class="barId"></span>'+bar.seq.map(n=>{
   const width=100/bar.seq.length;
   return '<button class="tabNote" title="'+n.name+' · '+n.string+' 弦 '+(n.fret?n.fret+' 品':'空弦')+' · '+n.duration+' 拍" aria-label="第 '+(n.index+1)+' 音，'+n.name+'，'+n.string+' 弦 '+n.fret+' 品" data-n="'+n.index+'" style="left:'+width*(n.index-bar.seq[0].index)+'%;width:'+width+'%;--row:'+(n.string-1)+'"><b>'+n.fret+'</b><small>'+n.name+'</small></button>';
  }).join('')+'</div>').join('');
 all('.measure').forEach((el,i)=>{
  const bar=visible[i];
  el.querySelector('.barId').textContent=(bar.index+1)+(bar.chord?' · '+bar.chord:'');
  el.style.minWidth=bar.seq.length*29+'px';
 });
 $('staff').parentElement.scrollLeft=0;
 $('backPage').disabled=page===0;$('forwardPage').disabled=page+count>=song.bars.length;highlight();
}
function highlight(){
 const bar=current().bar;
 if($('follow').checked&&(bar<page||bar>=page+count)){
  page=Math.floor(bar/count)*count;sheet();return;
 }
 all('.measure').forEach(m=>m.classList.toggle('current',Number(m.dataset.bar)===bar));
 all('.tabNote').forEach(n=>{const here=Number(n.dataset.n)===idx;n.classList.toggle('active',here);n.setAttribute('aria-current',String(here))});
 const paper=$('staff').parentElement;
 if($('follow').checked&&paper.scrollWidth>paper.clientWidth){
  const active=paper.querySelector('.tabNote.active');
  if(active){
   const bounds=paper.getBoundingClientRect(),note=active.getBoundingClientRect();
   if(note.left<bounds.left||note.right>bounds.right)paper.scrollLeft+=note.left-bounds.left-40;
  }
 }
 $('position').textContent='第 '+(bar+1)+' / '+song.bars.length+' 小节';
}
function paginate(){
 const w=$('staff').clientWidth,max=Math.max(...song.bars.map(b=>b.seq.length));
 count=Math.max(1,Math.min(4,Math.floor(w/Math.max(152,max*33))));
 page=Math.floor(current().bar/count)*count;sheet();
}
function show(i,attack=true){
 idx=i;
 const n=current();view.set(n,attack);
 $('pitch').textContent=n.name;
 $('address').textContent=n.string+' 弦 '+(n.fret?n.fret+' 品':'空弦');
 $('lf').textContent=n.finger;$('rf').textContent=n.pick;
 $('leftName').textContent=left[n.finger];$('rightName').textContent=right[n.pick];
 $('stepText').textContent='第 '+(idx+1)+' / '+song.notes.length+' 音 · '+n.duration+' 拍';
 const upcoming=song.notes[idx+1];
 $('upcoming').textContent=upcoming?'下一音  '+upcoming.name+'  ·  '+upcoming.string+' 弦 '+(upcoming.fret?upcoming.fret+' 品':'空弦'):'已到最后一音';
 updateButton();highlight();
}
function load(next){
 stop();idx=beat=page=0;song=next;$('follow').checked=true;
 $('cover').innerHTML=cover(song.art,'coverMain');$('title').textContent=song.title;$('artist').textContent=song.artist;
 $('meter').textContent=song.meter+'/'+song.unit+' 拍';$('songKey').textContent=song.key;
 $('bpm').textContent=Math.round(song.bpm*rate)+' BPM';$('seek').max=song.total;$('duration').textContent=fmt(song.seconds);
 paginate();show(0,false);track();view.reset();document.title=song.title+' · 弦间 3D 吉他练习室';
}
function stop(){
 ++epoch;
 if(playing){
  beat=Math.min(song.total,Math.max(beat,(sound.now()-anchor)/seconds()));
  const i=indexAt(song,beat);if(i!==idx)show(i,false);
 }
 playing=false;view.prepare?.(null,0);clearInterval(scheduler);cancelAnimationFrame(frame);sound.hush();if(song){track();updateButton()}
}
async function ready(token){
 try{await sound.unlock();await sound.preload(song);return epoch===token}
 catch{say('请允许浏览器播放音频');return false}
}
function schedule(){
 const t=sound.now()+.115,sec=seconds();
 while(queue<song.notes.length){
  const n=song.notes[queue],when=anchor+n.start*sec;
  if(when>t)break;
  if(when>=sound.now()-.08)sound.pluck(n,Math.max(sound.now(),when),n.duration*sec);
  queue++;
 }
 while(nextTick<song.total&&anchor+nextTick*sec<=t){
  const time=anchor+nextTick*sec;
  if(metro&&time>=sound.now()-.05){
   const bar=song.bars[song.notes[indexAt(song,nextTick)].bar];
   sound.click(Math.max(time,sound.now()),bar.start===nextTick,$('tickVol').value/100);
  }
  nextTick++;
 }
}
function animate(){
 if(!playing)return;
 beat=Math.min(song.total,Math.max(0,(sound.now()-anchor)/seconds()));
 const i=indexAt(song,beat);if(idx!==i)show(i);
 const next=song.notes[i+1];
 if(next){
  const lead=Math.min(.14,current().duration*seconds()*.36);
  view.prepare?.(next,Math.max(0,1-(next.start-beat)*seconds()/lead));
 }
 if(beat>=song.total){
  clearInterval(scheduler);playing=false;track();updateButton();
  if(loop){beat=0;play()}else say('已完成整曲');
  return;
 }
 track();frame=requestAnimationFrame(animate);
}
async function play(){
 if(beat>=song.total-.00001)beat=0;
 const token=++epoch;
 if(!await ready(token))return;
 sound.hush();playing=true;
 anchor=sound.now()+.018-beat*seconds();
 const n=song.notes[indexAt(song,beat)];
 queue=n.index;nextTick=Math.ceil(beat-.0001);
 if(beat>n.start+.0001){
  sound.pluck(n,sound.now()+.018,(n.start+n.duration-beat)*seconds());queue++;
 }
 show(n.index);schedule();scheduler=setInterval(schedule,28);
 frame=requestAnimationFrame(animate);
}
async function preview(from){
 const token=++epoch;
 if(!await ready(token))return;
 const n=current();show(idx);
 const lead=from&&from!==n&&globalHands&&view.approach?100:0;
 if(lead)view.approach(from,lead);
 sound.pluck(n,sound.now()+lead/1000,Math.max(.85,n.duration*seconds()));
}
function seek(pos,resume=false,hear=false){
 stop();const from=current();beat=pos;show(indexAt(song,beat),false);track();
 if(resume&&!mode)play();else if(hear)preview(from);
}
function step(d){
 const i=Math.max(0,Math.min(song.notes.length-1,idx+d));
 seek(song.notes[i].start,false,true);
}
function toggle(){
 if(playing){stop();return}
 if(mode){seek(current().start,false,true);return}
 if(beat===0)$('follow').checked=true;
 play();
}
function setMode(single){
 if(mode===single)return;
 stop();mode=single;pressed('stepMode',mode);pressed('autoMode',!mode);
 document.querySelector('.stepTip').hidden=!mode;
 $('metronome').disabled=$('loop').disabled=mode;
 $('player').classList.toggle('single',mode);
 if(mode)seek(current().start);else updateButton();
}
$('autoMode').onclick=()=>setMode(false);$('stepMode').onclick=()=>setMode(true);
$('play').onclick=toggle;$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('staff').onclick=e=>{
 const target=e.target.closest('.tabNote');if(!target)return;
 const n=song.notes[Number(target.dataset.n)];
 seek(n.start,playing,true);
};
function turn(d){$('follow').checked=false;page=Math.max(0,page+count*d);sheet()}
$('forwardPage').onclick=()=>turn(1);$('backPage').onclick=()=>turn(-1);
$('follow').onchange=highlight;
new ResizeObserver(paginate).observe($('staff'));
let wasPlaying=false;
$('seek').oninput=()=>{wasPlaying=wasPlaying||playing;seek(Number($('seek').value))};
$('seek').onchange=()=>{if(wasPlaying&&!mode)play();else if(beat<song.total)preview();wasPlaying=false};
let cached={};
function save(){
 cached={volume,showPitch:$('showPitch').checked,numbers:$('numbers').checked,plucking:$('plucking').checked,tickVol:$('tickVol').value};
 try{localStorage.setItem('xianjian.lesson.v1',JSON.stringify(cached))}catch{}
}
function prefs(p){
 volume=p.volume??75;
 $('volume').value=volume;paint($('volume'));sound.setVolume(volume/100);
 $('sound').replaceChildren(icon(volume?'sound':'mute'));desc('sound',volume?'静音':'取消静音');
 for(const id of ['numbers','showPitch','plucking'])$(id).checked=p[id]??true;
 $('tickVol').value=p.tickVol??45;paint($('tickVol'));
 document.body.classList.toggle('showPitch',$('showPitch').checked);
 $('stage').classList.toggle('noNumbers',!$('numbers').checked);
 $('stage').classList.toggle('noPick',!$('plucking').checked);
}
function read(){try{return JSON.parse(localStorage.getItem('xianjian.lesson.v1'))||cached}catch{return cached}}
prefs(read());
let lastVolume=volume||75;
$('volume').oninput=()=>{volume=Number($('volume').value);if(volume)lastVolume=volume;save();prefs({...read(),volume})};
$('sound').onclick=()=>{$('volume').value=volume?0:lastVolume;$('volume').oninput()};
$('settings').oninput=()=>{save();prefs(read())};
$('restore').onclick=()=>{prefs({});save();$('settings').close();say('已恢复默认设置')};
$('loop').onclick=()=>{pressed('loop',loop=!loop);say(loop?'已开启整曲循环':'已关闭循环')};
$('metronome').onclick=()=>{pressed('metronome',metro=!metro);say(metro?'节拍器已开启 · '+Math.round(song.bpm*rate)+' BPM':'节拍器已关闭')};
function closeMenus(){
 for(const id of ['views','rates'])$(id).hidden=true;
 for(const id of ['viewBtn','speed'])$(id).setAttribute('aria-expanded','false');
}
function menu(btn,id,options,initial,callback){
 const box=$(id);
 function select(i){
  [...box.children].forEach((child,j)=>{child.classList.toggle('selected',j===i);child.querySelector('svg').style.visibility=i===j?'visible':'hidden'});
 }
 options.forEach((text,i)=>{
  const b=document.createElement('button');b.textContent=text;b.append(icon('check'));
  b.onclick=()=>{callback(i,text);select(i);closeMenus()};box.append(b);
 });
 select(initial);
 $(btn).onclick=()=>{const open=box.hidden;closeMenus();box.hidden=!open;$(btn).setAttribute('aria-expanded',String(open))};
}
const rates=[.25,.5,.75,1,1.25,1.5,2];
menu('speed','rates',rates.map(r=>(Number.isInteger(r)?r.toFixed(1):r)+'×'),3,(i,text)=>{
 const resume=playing;stop();rate=rates[i];$('speedText').textContent=text;
 $('bpm').textContent=Math.round(rate*song.bpm)+' BPM';if(resume)play();
});
menu('viewBtn','views',['指板视角','整琴视角','左手近景','右手近景'],0,(i,text)=>{
 view.change(i);$('viewName').textContent=text;
 if(i>=2)hands(true);
});
function hands(on){globalHands=on;pressed('hands',on);view.hands(on)}
$('hands').onclick=()=>hands(!globalHands);
$('reset').onclick=()=>view.reset();
$('zoomIn').onclick=()=>view.zoom(1.22);$('zoomOut').onclick=()=>view.zoom(1/1.22);
$('expand').onclick=()=>{
 const big=document.body.classList.toggle('expanded');
 $('expand').replaceChildren(icon(big?'collapse':'expand'));desc('expand',big?'退出放大':'放大练习区');
};
document.addEventListener('click',e=>{if(!e.target.closest('.anchor'))closeMenus()});
const imports=new Map();
const keyFor=s=>storageKey+JSON.stringify([s.title,s.artist]);
function remember(s){
 s.importKey=keyFor(s);
 imports.set(s.importKey,s);
}
try{
 for(const key of Object.keys(localStorage)){
  if(!key.startsWith(storageKey))continue;
  try{
   const saved=parseImport(localStorage.getItem(key));
   if(key===keyFor(saved))remember(saved);
  }catch{ /* Skip an unreadable entry without losing the rest of the library. */ }
 }
}catch{ /* Local files may have no browser storage. */ }

function removeSong(s){
 if(!confirm('从曲谱库移除《'+s.title+'》？原文件会保留。'))return;
 try{localStorage.removeItem(s.importKey)}
 catch{if(!s.temporary){alert('浏览器无法移除已保存的曲目');return}}
 imports.delete(s.importKey);
 if(song===s)load(songs[0]);
 library();
}
const exampleText=JSON.stringify(example,null,2);
$('downloadExample').href='data:application/json;charset=utf-8,'+encodeURIComponent(exampleText);
let candidate=null,readId=0;
function feedback(message,error=false){
 $('importFeedback').textContent=message;
 $('importFeedback').classList.toggle('error',error);
 $('addSong').disabled=!candidate;
 $('addSong').textContent=candidate&&imports.has(keyFor(candidate))?'替换同名曲目并练习':'导入并练习';
}
function validateImport(){
 ++readId;candidate=null;
 const text=$('songText').value;
 if(!text.trim()){feedback('');return}
 try{
  candidate=parseImport(text);
  const s=candidate;
  feedback('《'+s.title+'》 · '+s.bars.length+' 小节 · '+s.notes.length+' 音 · '+fmt(s.seconds));
 }catch(e){feedback(e.message,true)}
}
$('songText').oninput=validateImport;
$('useExample').onclick=()=>{$('songText').value=exampleText;validateImport()};
$('chooseFile').onclick=()=>$('songFile').click();
$('songFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';
 const id=++readId;
 candidate=null;$('songText').value='';
 if(!/\.json$/i.test(file.name)){feedback('请选择 .json 曲谱文件',true);return}
 if(file.size>maxBytes){feedback('曲谱不能超过 256 KiB',true);return}
 feedback('正在读取曲谱…');
 try{
  const text=await file.text();
  if(id!==readId)return;
  $('songText').value=text;validateImport();
  if(!text.trim())feedback('文件是空的，请选择包含曲谱的 JSON 文件',true);
 }catch{if(id===readId)feedback('无法读取文件，请重新选择或粘贴曲谱',true)}
};
$('addSong').onclick=()=>{
 if(!candidate)return;
 const s=candidate;
 try{localStorage.setItem(keyFor(s),$('songText').value)}
 catch{
  if(!confirm('浏览器无法保存曲谱。仅在本次打开期间练习？'))return;
  s.temporary=true;
 }
 remember(s);load(s);
 $('importSong').close();$('library').close();
 $('songText').value='';validateImport();
 say(s.temporary?'仅本次打开有效':'已加入曲谱库');
};
const categories=[
 ()=>true,
 s=>s.level!=='音阶',
 s=>s.level==='进阶'||s.level==='高级',
 s=>s.level==='音阶',
 s=>!!s.importKey
];
let filter=0;
function library(){
 const q=$('search').value;
 $('list').replaceChildren();
 [...imports.values(),...songs].forEach((s,i)=>{
  if(!categories[filter](s)||!matchesSong(s,q))return;
  const row=document.createElement('div'),b=document.createElement('button');
  b.className='songItem';
  b.innerHTML=cover(s.art,'art'+i)+'<span><strong></strong><small></small></span><em></em>';
  b.querySelector('strong').textContent=s.title;
  b.querySelector('small').textContent=s.artist+' · '+s.bpm+' BPM · '+fmt(s.seconds);
  if(s.focus){
   const focus=document.createElement('small');focus.textContent=s.focus;b.querySelector('span').append(focus);
  }
  b.querySelector('em').textContent=s===song?'当前曲目':s.level;
  b.classList.toggle('chosen',s===song);b.onclick=()=>{load(s);$('library').close()};
  row.append(b);
  if(s.importKey){
   const remove=document.createElement('button');
   remove.className='icon';remove.append(icon('trash'));
   remove.title='移除《'+s.title+'》';remove.setAttribute('aria-label',remove.title);
   remove.onclick=()=>removeSong(s);row.append(remove);
  }
  $('list').append(row);
 });
 if(!$('list').children.length)$('list').textContent=filter===4&&!imports.size?'还没有导入曲目，点击上方「导入曲目」开始':'没有找到曲目，试试其他关键词';
}
$('search').oninput=library;
const filters=all('#filters button');
filters.forEach((b,i)=>b.onclick=()=>{filter=i;filters.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));library()});
all('[data-open]').forEach(b=>b.onclick=()=>{
 const d=$(b.dataset.open);if(playing)stop();
 if(d.id==='importSong')validateImport();
 if(d.id==='library'){$('search').value='';filters[0].click();$('list').scrollTop=0}
 d.showModal();
});
all('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
all('dialog').forEach(d=>d.onclick=e=>{
 const r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close()
});
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='Escape'){if(!($('rates').hidden&&$('views').hidden))closeMenus();else if(document.body.classList.contains('expanded'))$('expand').click();return}
 if(e.target.matches('input[type=range]')&&e.key!==' ')return;
 if(e.target.matches('input[type=checkbox]')&&e.key===' ')return;
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
load(songs[0]);
hands(true);
