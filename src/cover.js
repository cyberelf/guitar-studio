// Layered landscape artwork for the song covers.
const palettes=[
 ['#5542b3','#ec91b3','#ffd395','#fff6c0','#ae63a3','#654399','#312361','#171441'],
 ['#111954','#5753b0','#ebacdc','#fffbdc','#8461b2','#5243a0','#242264','#0b123f'],
 ['#257b99','#8fd7db','#ffeeae','#fffcd1','#52adaf','#207185','#185064','#0c324e'],
 ['#fa8855','#ffbc65','#fee3a8','#fffcdc','#dd7950','#a64446','#742e4b','#461a41'],
 ['#e65c9b','#ff95af','#ffcf9d','#fff9c2','#e76186','#a33380','#702668','#441c50'],
 ['#156785','#6daeb4','#c4e4bc','#fffbba','#54a18f','#39788c','#1e4562','#10243d'],
 ['#622d69','#e96654','#ffc363','#fff4a9','#cd5851','#93395a','#502448','#240f35'],
 ['#1a3759','#6b94ba','#f3dfbd','#fffdec','#7593ab','#44597e','#293754','#111931'],
 ['#10122d','#394585','#95bebd','#fffed0','#4b769d','#254369','#182446','#080f26'],
 ['#732347','#d44965','#ffb87a','#fff7c1','#d25253','#842548','#4f163e','#220e24']
];
export function cover(id,uid){
 const [a,b,c,d,e,f,g,k]=palettes[id];
 let dots='',trees='',ripples='';
 const r=i=>Math.abs(Math.sin(i*789.3+id*65));
 for(let i=0;i<52;i++)dots+='<circle cx="'+r(i+12)*100+'" cy="'+r(i+4)*40+'" r="'+r(i*7)*.77+'"/>';
 for(let i=0;i<45;i++){
  const x=100*i/44,y=98-22*Math.pow(Math.abs(x-53)/55,1.6);
  trees+='<path transform="translate('+x+' '+y+') scale('+(r(i)*.9+.13)+')" d="M0 3v-21l-2.7 11h1.2l-2.8 7h8.6L1.5-7h1.1L0-18Z"/>';
 }
 for(let i=0;i<18;i++)ripples+='<path d="M'+(58-r(i)*7)+' '+(66+i*1.5)+'h'+(r(i*4)*16)+'"/>';
 return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="'+uid+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".39" stop-color="'+b+'"/><stop offset=".59" stop-color="'+c+'"/><stop offset="1" stop-color="'+e+'"/></linearGradient></defs><rect width="100" height="100" fill="url(#'+uid+')"/><g fill="'+d+'">'+dots+'<circle cx="58" cy="39" r="15"/></g><path fill="'+e+'" d="M0 37 16 42 34 33 47 45 58 50 68 47 82 39 100 35V64H0Z"/><path fill="'+f+'" d="M0 33 20 46 30 43 45 52 67 61H0ZM100 41 83 51 75 50 65 57 42 64H100Z"/><path fill="'+g+'" d="M0 46 15 53 21 51 48 65 40 69 0 73ZM100 49 90 56 84 54 65 65 61 68 100 76Z"/><g stroke="'+d+'" stroke-width="1" opacity=".6">'+ripples+'</g><g fill="'+k+'">'+trees+'<path d="M0 73 19 81 32 87 57 94 100 78V100H0Z"/></g></svg>';
}
