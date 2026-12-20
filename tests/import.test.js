import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseImport} from '../src/import.js';
import {indexAt,matchesSong} from '../src/music.js';

const parse=fields=>parseImport(JSON.stringify({title:'练习',bars:['E4/4'],...fields}));

test('the downloadable template maps pitches, chord labels and fingerings into playable notes',()=>{
 const s=parseImport('\uFEFF'+readFileSync('examples/song.json','utf8'));
 assert.equal(s.total,16);
 assert.equal(s.seconds,16*60/88);
 assert.ok(matchesSong(s,'山间'));
 assert.equal(s.bars[2].chord,'G7');
 const n=s.bars[2].seq[2];
 assert.deepEqual([n.pitch,n.string,n.fret,n.finger,n.pick,n.duration],[59,3,4,4,'i',.5]);
 for(const [i,n] of s.notes.entries()){
  assert.equal(indexAt(s,n.start),i);
  assert.equal(n.start+n.duration,s.notes[i+1]?.start??s.total);
 }
});
test('minimal files use automatic string and finger selection',()=>{
 const s=parse({bars:['E2 B3 C4 F#4']});
 assert.deepEqual([s.bpm,s.meter,s.unit,s.level],[90,4,4,'初级']);
 assert.deepEqual(s.notes.map(n=>[n.string,n.fret,n.finger]),[[6,0,0],[2,0,0],[2,1,1],[1,2,2]]);
});
test('beat duration is independent of picking style and accepts unsampled frets',()=>{
 for(const picking of ['auto','arp','alternate']){
  const s=parse({picking,bpm:120,meter:'6/8',bars:['C6@1:4~a/2 E2:0~p/4']});
  assert.equal(s.seconds,3);
  assert.deepEqual(s.notes.map(n=>[n.fret,n.pick,n.duration]),[[20,'a',2],[0,'p',4]]);
 }
});
test('invalid files and metadata produce actionable errors',()=>{
 assert.throws(()=>parseImport('山'.repeat(90000)),/256 KiB/);
 for(const input of ['','{','null','[]','true'])assert.throws(()=>parseImport(input),/JSON/);
 for(const [field,value] of [['title','  '],['artist',{}],['key',0],['meter','4/3'],['meter',4],
  ['bpm',0],['bpm','120'],['level','未知'],['picking',1],['bars',[]],['bars','C4/4'],
  ['bars',Array(1001).fill('C4/4')],['chords',[]],['chords',null]]){
  assert.throws(()=>parse({[field]:value}),new RegExp(field));
 }
});
test('the reported location identifies invalid notes or incorrect measure lengths',()=>{
 for(const bad of ['H3','B#3','E4@7','D4@1','D2','C#6','E4:2','F4:0','G4~q','G4/0','G4/0.3','G4/-1','G4/5','G4/2/3']){
  assert.throws(()=>parse({bars:['E4/4','D4 '+bad]}),/第 2 小节第 2 音/);
 }
 for(const bar of ['','E4/3','E4/4 F4',3])assert.throws(()=>parse({bars:['E4/4',bar]}),/第 2 小节/);
});
