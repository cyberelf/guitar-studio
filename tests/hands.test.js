import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readRig,pose,pluckX} from '../src/hand-rig.js';
import {stringHeight,stringY,press} from '../src/guitar.js';
import {songs} from '../src/music.js';

const rig=readRig(readFileSync('assets/hand.bin'));
const all=songs.flatMap(s=>s.notes);
const unique=[...new Map(all.map(n=>[[n.string,n.fret,n.finger,n.pick].join('/'),n])).values()];
test('the hand mesh has valid weights, indices and five usable contact patches',()=>{
 const {skinWeight,skinIndex,position}=rig.geometry.attributes;
 assert.equal(rig.pads.length,5);
 assert.ok(rig.pads.every(p=>p.length>20));
 assert.ok(rig.geometry.index.array.every(i=>i<position.count));
 assert.ok(skinIndex.array.every(i=>i<rig.origins.length));
 for(let i=0;i<position.count;i++){
  const sum=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i);
  assert.ok(Math.abs(sum-1)<1e-5);
 }
});
test('all fingerings place the playing finger on its own string, with clearance for idle fingers',()=>{
 for(const note of unique){
  for(const left of [true,false]){
   const grip=pose(rig,note,left);
   assert.equal(grip.quats.length,17);
   assert.ok(grip.quats.every(q=>Math.abs(q.length()-1)<1e-6));
   const active=left?note.finger-1:({p:4,i:0,m:1,a:2})[note.pick];
   const x=left?press(note):pluckX(note);
   for(const [digit,patch] of grip.tips.entries()){
    const p=patch.clone().add(grip.root);
    if(left)p.y*=-1;
    if(digit===active){
     assert.ok(Math.abs(p.x-x)<.01);
     assert.ok(Math.abs(p.y-stringY(note.string,x))<.01);
     assert.ok(Math.abs(p.z-stringHeight(note,x))<.01);
    }else if(left&&digit===4)assert.ok(p.z<-23);
    else assert.ok(p.z>6);
   }
  }
 }
});
test('right hand follows through after contact, without moving the fretting hand',()=>{
 for(const n of unique){
  const g=pose(rig,n,false),stroke=pose(rig,n,false,1);
  const active=({p:4,i:0,m:1,a:2})[n.pick];
  const delta=stroke.tips[active].clone().sub(g.tips[active]);
  assert.ok(delta.z>4,'finger should lift after playing '+n.name+' with '+n.pick);
  assert.ok(n.pick==='p'?delta.y>0:delta.y<0);
  assert.deepEqual(g.quats.slice(0,2),stroke.quats.slice(0,2));
 }
});
