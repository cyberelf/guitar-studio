import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {songs,indexAt,matchesSong,pitchName,tuning, left,right} from '../src/music.js';

for (const s of songs) {
 test(s.title+' · meter, string, fingering, timing and audio',()=>{
  assert.equal(s.bars.reduce((n,bar)=>n+bar.duration,0),s.total);
  assert.equal(s.total%s.meter,0);
  assert.ok(s.seconds>0);
  for (const b of s.bars.slice(1,-1)) assert.equal(b.duration,s.meter);
  for(const [i,n] of s.notes.entries()){
   assert.equal(n.index,i);
   assert.equal(n.pitch,tuning[n.string-1]+n.fret);
   assert.equal(pitchName(n.pitch),n.name);
   assert.ok(n.fret>=0&&n.fret<=20);
   assert.ok(left[n.finger]&&right[n.pick]);
   assert.equal(n.finger===0,n.fret===0);
   assert.equal(n.start,s.bars[n.bar].start+n.beat);
   assert.equal(indexAt(s,n.start),i);
   assert.equal(indexAt(s,n.start+n.duration-.00001),i);
   assert.equal(n.start+n.duration,s.notes[i+1]?.start??s.total);
   assert.ok(statSync('assets/notes/'+n.sample+'.mp3').size>1024);
  }
 });
}
test('scale exercises return to their root and reverse direction once',()=>{
 for(const s of songs.filter(s=>s.level==='音阶')){
  const pitches=s.notes.map(n=>n.pitch),m=pitches.length/2;
  assert.deepEqual(pitches.slice(0,m),pitches.slice(m).reverse());
  assert.ok(pitches.slice(1,m).every((pitch,i)=>pitch>pitches[i]));
 }
});

test('rock lessons can be found by title, alternate spelling or artist',()=>{
 for(const [query,title] of [
  ['加州旅馆','Hotel California'],['hotel calafornia','Hotel California'],
  ['EAGLES','Hotel California'],['天堂阶梯','Stairway to Heaven'],
  ['Metallica','Nothing Else Matters'],['Sweet Child O’ Mine',"Sweet Child O' Mine"]
 ]){
  const matches=songs.filter(s=>matchesSong(s,query));
  assert.deepEqual(matches.map(s=>s.title),[title]);
  assert.ok(['进阶','高级'].includes(matches[0].level));
 }
});
test('rock arrangements keep their chord changes, positions and beat units',()=>{
 const find=title=>songs.find(s=>s.title===title);
 const hotel=find('Hotel California');
 assert.ok(hotel.bars.every(b=>b.chord));
 assert.deepEqual(hotel.bars.slice(0,8).map(b=>b.chord),['Bm','F♯7','A','E','G','D','Em','F♯7']);
 const stairway=find('Stairway to Heaven');
 assert.deepEqual(stairway.notes.filter(n=>n.start<9&&n.string===4).map(n=>n.fret),[7,6,5,4,3]);
 const metallica=find('Nothing Else Matters');
 assert.deepEqual([metallica.meter,metallica.unit],[6,8]);
 assert.deepEqual(metallica.bars[0].seq.map(n=>n.duration),[1,1,1,1,1,1]);
 const sweet=find("Sweet Child O' Mine");
 assert.ok(sweet.notes.every((n,i)=>n.pick==='im'[i%2]&&n.finger===n.fret-11));
});
