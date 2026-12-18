import * as T from 'three';
import skinAtlas from '../assets/hand.png';

// All micro-detail is evaluated in bind coordinates so it follows the skin during flexion.
export function skinMaterial(schedule){
 const map=new T.TextureLoader().load(skinAtlas,schedule);
 map.colorSpace=T.SRGBColorSpace;map.flipY=false;map.anisotropy=8;
 const mat=new T.MeshStandardMaterial({map,roughness:.59,color:0xf9e4dd,vertexColors:true});
 mat.onBeforeCompile=shader=>{
  const varying='varying vec3 vRest; varying vec3 vNail;\n';
  shader.vertexShader='attribute vec3 nailCoord;'+varying+shader.vertexShader.replace(
    '#include <begin_vertex>', '#include <begin_vertex>\nvRest=position; vNail=nailCoord;');
  shader.fragmentShader=varying+`
    float freckles(vec3 p) {
      p=fract(p*.1031);
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float pores(vec3 p) {
      vec3 f=fract(p),c=floor(p); f=f*f*(3.-2.*f);
      vec2 a=mix(vec2(freckles(c),freckles(c+vec3(0,0,1))),
          vec2(freckles(c+vec3(1,0,0)),freckles(c+vec3(1,0,1))),f.x);
      vec2 b=mix(vec2(freckles(c+vec3(0,1,0)),freckles(c+vec3(0,1,1))),
          vec2(freckles(c+vec3(1,1,0)),freckles(c+1.)),f.x);
      vec2 d=mix(a,b,f.y);return mix(d.x,d.y,f.z)-.5;
    }
  `+shader.fragmentShader
  .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 coord=vNail.xy;
    float cuticle=pow(abs(coord.x),2.9)+pow(abs(coord.y),3.2);
    float nail=(1.-smoothstep(.84,1.1,cuticle))*smoothstep(.28,.64,vNail.z);
    float rim=smoothstep(.65,.9,coord.y+.15*coord.x*coord.x);
    float base=1.-smoothstep(-.88,-.49,coord.y-.17*coord.x*coord.x);
    vec3 rose=mix(vec3(.71,.36,.30),vec3(.91,.69,.57),rim+.29*base);
    float grain=pores(vRest*2.57);
    float cloud=pores(vRest*.72);
    diffuseColor.rgb*=1.+.088*cloud+.093*grain;
    diffuseColor.rgb=mix(diffuseColor.rgb,rose*(.93-.14*min(cuticle,1.)),nail);
  `)
  .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor+grain*.13,.335,nail);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);
    vec3 ax=cross(dy,normal),ay=cross(normal,dx);
    float det=dot(dx,ax);
    float micro=(grain*.028+cloud*.038)*(1.-.94*nail)+.08*nail;
    vec3 perturb=sign(det)*(dFdx(micro)*ax+dFdy(micro)*ay);
    normal=normalize(normal+perturb/max(abs(det),.001));`)
  .replace('#include <opaque_fragment>',`
    float glow=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
    outgoingLight+=diffuseColor.rgb*vec3(.15,.066,.043)*glow;
    #include <opaque_fragment>`);
 };
 return mat;
}

const dark=new T.MeshStandardMaterial({color:0x26283c,roughness:.94});
const knit=new T.MeshStandardMaterial({color:0x343549,roughness:.94});
export function sleeves(mesh){
 // A ribbed cuff wraps the oval wrist. Soft folds widen towards the elbow.
 const cloth=new T.Group();mesh.add(cloth);
 function weave(profile,ribs,mat){
  const verts=[],faces=[],colors=[];
  const count=ribs?256:96;
  profile.forEach(([height,r],row)=>{
   for(let i=0;i<count;i++){
    const a=i*2*Math.PI/count;
    const thread=Math.cos(a*64);
    const crease=Math.sin(5*a+.025*height)+.72*Math.sin(8*a-.035*height);
    const rad=r+(ribs?.38*thread+.43*crease:1.23*crease+.75*Math.sin(height*.14+3*a));
    const z=height+1.5*Math.sin(3*a)+.8*Math.sin(a*7)+(ribs?0:3*Math.sin(2*a+height*.066));
    verts.push(rad*Math.cos(a),-z,.81*rad*Math.sin(a));
    const tone=ribs?.78+.19*thread:.9+.08*crease;
    colors.push(tone,tone,tone);
    if(!row)continue;
    const j=row*count+i,k=row*count+(i+1)%count;
    faces.push(j-count,k-count,j,j,k-count,k);
   }
  });
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals();
  mat.vertexColors=true;mat.side=T.DoubleSide;
  cloth.add(new T.Mesh(geo,mat));
 }
 weave([[34,21],[33,27],[34,32],[37,34],[39,34],[41,33],[57,33.5],[62,35],[66,34],[70,32]],true,knit);
 weave([[57,29],[61,36],[66,39],[70,40],[76,39],[84,36],[87,38],[99,42],[110,41],[130,39],[158,44],
  [172,43],[190,47],[226,45],[248,49],[267,47],[295,50],[336,52],[413,51],[560,52]],false,dark);
 return cloth;
}
