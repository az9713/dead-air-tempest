const sharp=require('sharp'),fs=require('fs'),esbuild=require('esbuild'),crypto=require('crypto');
const art={},sources=require('./art/sources.json');
const digest=(data,algo='sha256')=>crypto.createHash(algo).update(data).digest('hex');
const keys='aged agedN agedR rock rockN worn wornN steel steelN storm asphalt asphaltN asphaltR'.split(' ');
async function copy(key) {
 const name=key+'.jpg', [url,md5,sha]=sources[name];
 let data;
 if(fs.existsSync('art/'+name)){
  data=fs.readFileSync('art/'+name);
  if(digest(data)!==sha)throw Error(name);
 }else{
  for(let i=0;i<3;i++){
   try{
    let res=await fetch(url,{signal:AbortSignal.timeout(45000)});
    if(!res.ok)throw Error(name+' HTTP '+res.status);
    data=Buffer.from(await res.arrayBuffer());
    if(digest(data,'md5')!==md5)throw Error(name+' checksum');
    break;
   }catch(e){if(i===2)throw e; await new Promise(resolve=>setTimeout(resolve,1200*(i+1)))}
  }
 }
 let b=await sharp(data).resize({width:key==='storm'?6144:2048,withoutEnlargement:true}).webp({quality:key.endsWith('N')?94:89,effort:4}).toBuffer();
 art[key]='/assets/'+key+'-'+digest(b).slice(0,14)+'.webp';
 fs.writeFileSync('dist'+art[key],b);console.log(key,b.length);
}
async function build(){
 fs.mkdirSync('dist/assets',{recursive:true});
 for(let i=0;i<keys.length;i+=4)await Promise.all(keys.slice(i,i+4).map(copy));
 const source=['game.js','yard.js','weather.js','hud.js','film.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n').replace("film=location.search.includes('film')","film=false");
 const js=esbuild.buildSync({stdin:{contents:source,resolveDir:__dirname},bundle:true,minify:true,write:false,legalComments:'inline'}).outputFiles[0].contents;
 const entry='/assets/tempest-'+digest(js).slice(0,14)+'.js';
 fs.writeFileSync('dist'+entry,js);
 fs.copyFileSync('node_modules/three/LICENSE','dist/three-license.txt');
 fs.writeFileSync('dist/index.html',`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>DEAD AIR / TEMPEST</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Hold Relay 07 against three waves of drones in a storm. A first-person WebGL game for desktop mouse and keyboard."><style>*{margin:0}body{overflow:hidden;background:#0c1013;color:white;font:16px monospace}canvas{position:absolute;inset:0;width:100%;height:100%}p{position:absolute;top:50%;width:100%;text-align:center;letter-spacing:.25em;z-index:2;color:#ffb663}</style><p id="loader">TEMPEST &nbsp; / &nbsp; LOADING</p><canvas id="gl"></canvas><canvas id="ui"></canvas><script>window.assets=${JSON.stringify(art)};window.addEventListener('error',()=>{let el=document.querySelector('p');if(el)el.textContent='Use desktop Chrome or Edge with hardware acceleration enabled.'})</script><script src="${entry}"></script></html>`)
}
build().catch(e=>{console.error(e);process.exitCode=1})
