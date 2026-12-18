import {readFileSync as read, readdirSync, mkdirSync, writeFileSync, copyFileSync, mkdtempSync, rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createRequire} from 'node:module';
const {buildSync}=createRequire(import.meta.url)('esbuild');
const stage=mkdtempSync(join(tmpdir(),'xianjian-'));
try {
  const sound=Object.fromEntries(readdirSync('assets/notes').filter(f=>f.endsWith('.mp3')).map(f=>[f.slice(0,-4),read('assets/notes/'+f,'base64')]));
  const result=buildSync({entryPoints:['src/main.js'],bundle:true,loader:{'.bin':'binary','.png':'dataurl'},write:false,minify:true,target:'es2021',format:'iife',
    nodePaths:(process.env.NODE_PATH||'').split(':').filter(Boolean),legalComments:'inline'});
  const license=['THREE-LICENSE','LUCIDE-LICENSE','CC0'].map(f=>read('assets/'+f+'.txt','utf8')).join('\n');
  const html=read('src/index.html','utf8').replace('/*styles*/',()=>read('src/style.css','utf8'))
    .replace('/*bundle*/',()=> 'const samples='+JSON.stringify(sound)+';\n'+result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
    .replace('<!--credits-->',()=>'<!--\n'+license+'\n-->');
  writeFileSync(join(stage,'index.html'),html);
  mkdirSync('dist',{recursive:true});
  copyFileSync(join(stage,'index.html'),'dist/index.html');
  console.log('Built offline site',html.length,'characters');
} finally {rmSync(stage,{recursive:true,force:true})}
