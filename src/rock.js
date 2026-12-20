// Single-note arrangements in standard tuning. :n fixes the left-hand finger
// for a particular chord shape or position. Durations here count eighth notes.
const hotel=[
 // Bm – F#7 – A – E – G – D – Em – F#7
 'B2:1 F#3:3 B3@3:4 D4:2 F#4:1 D4:2/.5 C#4:1/.5 B3@3:4 F#3:3',
 'F#2:1 C#3:3 E3:1 A#3:2 C#4:1 F#4:1/.5 E4/.5 C#4:1 A#3:2',
 'A2 E3:1 A3:2 C#4:3 E4 C#4:3/.5 B3/.5 A3:2 C#4:3',
 'E2 B2:2 E3:3 G#3:1 B3 E4 B3 G#3:1',
 'G2:2 B2:1 D3 G3 B3 D4:3 G4:4 F#4:2',
 'D3 A3:1 D4:3 F#4:2 A4:4 F#4:2 E4 D4:3',
 'E2 B2:2 E3:3 G3 B3 E4 G4 F#4',
 'F#2:1 C#3:3 E3:1 A#3:2 C#4:1 F#4:1 E4 C#4:1',
 // Chorus changes, with the melody on the upper strings.
 'G2:2 D3 G3 B3 D4:3/2 B3 D4',
 'D3 A3:1 D4:3 F#4:2/2 E4 D4:3 A3:1',
 'F#2:1 C#3:3 A#3:2 C#4:1 F#4:1/2 E4 C#4:1',
 'B2:1 F#3:3 B3@3:4 D4:2 F#4:1/2 D4:2 B3@3:4',
 'G2:2 D3 B3 D4:3 G4:4/2 F#4 E4',
 'D3 A3:1 D4:3 F#4:2 A4:4/2 F#4 E4',
 'E3 G3 B3 E4 G4 F#4 E4 D4',
 'F#2:1 C#3:3 E3:1 A#3:2 C#4:1 E4 F#4:1 A#4:4',
 // Upper triads. Keep the first finger near fret 7 for the opening Bm.
 'B4:1 F#4@2:1 D4@3:1 F#4@2:1 D5:4 F#4@2:1 B4:1 F#4@2:1',
 'A#4:1 F#4@2:2 C#4@3:1 F#4@2:2 C#5:4 F#4@2:2 A#4:1 F#4@2:2',
 'A4:1 E4@2:1 C#4@3:2 E4@2:1 C#5:4 E4@2:1 A4:1 E4@2:1',
 'G#4:1 E4@2:2 B3@3:1 E4@2:2 B4:4 E4@2:2 G#4:1 E4@2:2',
 'G4:1 D4:1 B3@3:2 D4:1 B4:4 D4:1 G4:1 D4:1',
 'F#4:1 D4:2 A3:1 D4:2 A4:4 D4:2 F#4:1 D4:2',
 'E4 B3 G3 B3 G4 B3 E4 B3',
 'F#4:1 C#4:1 A#3:2 C#4:1 E4 C#4:1 A#3:2 F#3:3',
 'B2:1 F#3:3 B3@3:4 D4:2 F#4:1/4'
];

const descent=[
 // Separate each simultaneous bass and treble attack into two sixteenths.
 'A3@4:3 C4@3:1 E4@2:1 A4:1 G#3@4:2/.5 B4:4/.5 E4@2:1 C4@3:1 B4:4',
 'G3@4:1/.5 C5:4/.5 E4@2:1 C4@3:1 C5:4 F#3:4/.5 F#4:2/.5 D4:3 A3:1 F#4:2',
 'F3:3 E4 C4:1 A3:2 C4:1 E4 C4:1 A3:2'
];
const stairway=[
 ...descent,'G2 B3 A2 C4/2 A2 F3@5:4 E3@5:3',
 ...descent,'G2 B3 A2 C4/2 A3 B3 C4',
 'C3:3 E3:2 G3 E4 D3 F#4:2 D4:3 A3:1',
 'F3:3 E4 C4:1 A3:2 A2 C4 E4 C4',
 'C3 E3 G3 E4 G2 B3 D4 B3',
 'D3 A3:1 D4:3 F#4:2 G4:4/.5 F#4/.5 E4 F#4/2',
 'C3 E3 G3 E4 D3 F#4:2 D4:3 A3:1',
 'F3:3 E4 C4:1 A3:2 A2 C4 E4 C4',
 'C3 E3 G3 E4 D3 F#4:2 D4:3 A3:1',
 'F3:3 A3:2 C4:1 E4 A3/4'
];

const openEm='E2 G3 B3 E4 B3 G3';
const nothing=[
 openEm,openEm,openEm,openEm,
 'E2 G3 B3 B4:1 G3 B3',
 'B4:1/.5 E4/.5 G3 B3 G4/.5 E4/.5 G3 B3',
 'F#4/.5 E4/.5 G3 B3 E4 B3 G3',
 'E2 G3 B3 E4 B3 G3',
 'B4:1 G3 B4:1 B3 B4:1 G3',
 'A4:1 G3 A4:1 B3 G4:1 G3',
 'F#4 G3 G4 B3 F#4 G3',
 'E2 G3 B3 E4 B3 G3',
 'D3 A3:1 D4:3 F#4:2/.5 G4:4/.5 F#4:2 E4',
 'C3:3 G3 C4:1 E4 C4:1 G3',
 'E2 G3 B3 E4 B3 G3',
 'E2 G3 B3 G4/.5 F#4/.5 E4 B3',
 'D3 A3:1 D4:3 F#4:2 D4:3 A3:1',
 'C3 G3 C4 E4 C4 G3',
 'G2 D3 G3 B3 D4 G3',
 'B2 D#3:1 A3:3 B3 F#4:4 D#3:1',
 openEm,'E2 G3 B3 E4/3'
];

// The original guitar is tuned down a semitone. Keep the fret pattern in D.
const riff=bass=>bass+' D5@2:4 A4@3:3 G4@3:1 G5:4 A4@3:3 F#5:3 A4@3:3';
const cycle=['D4@4:1','E4@4:3','G4@3:1','D4@4:1'].flatMap(bass=>[riff(bass),riff(bass)]);
const sweet=[...cycle,...cycle.slice(0,6),
 'D4@4:1 D5@2:4 A4@3:3 G4@3:1 G5:4 A4@3:3 F#5:3 E5:1',
 'D5@2:4 C5@2:2 B4@2:1 A4@3:3 G4@3:1 A4@3:3 D4@4:1/2'
];

export const rock=[
 ['Hotel California','Eagles','B 小调',4,75,'高级',6,hotel.join('|'),'arp',
  {aliases:['加州旅馆','老鹰乐队','Hotel Calafornia'],focus:'加州旅馆 · 分解和弦选段',
   chords:'Bm F♯7 A E G D Em F♯7 G D F♯7 Bm G D Em F♯7 Bm F♯ A E G D Em F♯7 Bm'.split(' ')}],
 ['Stairway to Heaven','Led Zeppelin','A 小调',4,72,'高级',7,stairway.join('|'),'arp',
  {aliases:['天堂阶梯','天国的阶梯','齐柏林飞艇'],focus:'前奏选段 · 半音下行低音'}],
 ['Nothing Else Matters','Metallica','E 小调',6,144,'进阶',8,nothing.join('|'),'arp',
  {aliases:['别无所求','金属乐队'],focus:'前奏选段 · 开放弦换把',unit:8}],
 ["Sweet Child O' Mine","Guns N' Roses",'D 大调',4,125,'高级',9,sweet.join('|'),'alternate',
  {aliases:['枪花','枪炮与玫瑰'],focus:'前奏选段 · 跨弦交替拨弦'}]
];
