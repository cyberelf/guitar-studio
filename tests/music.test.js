import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {songs,indexAt,pitchName,tuning, left,right} from '../src/music.js';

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
