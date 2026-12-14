const fs=require('fs'),path=require('path'),esbuild=require("esbuild"),crypto=require("crypto");
const art={};
for(let [file,[url,md5,hash]] of Object.entries(JSON.parse(fs.readFileSync('art/sources.json')))){
 let b=fs.readFileSync('art/'+file);
 if(crypto.createHash('sha256').update(b).digest('hex')!==hash)throw Error(file);
 art[file.split('.')[0]]='data:image/jpeg;base64,'+b.toString('base64');
}
if(Object.keys(art).length!==13)throw Error("Missing texture");
const sourceText=['game.js','yard.js','weather.js','hud.js','film.js'].concat(process.argv[2]==='qa'?['qa.js']:[]).map(f=>fs.readFileSync(f,'utf8')).join('\n');const js=esbuild.buildSync({stdin:{contents:sourceText,resolveDir:__dirname},bundle:true,minify:true,write:false,legalComments:"inline"}).outputFiles[0].text;
fs.writeFileSync(process.argv[2]==="qa"?"instrumented.html":"Dead Air - Tempest.html",`<!doctype html><html lang=en><meta charset=utf-8><title>DEAD AIR / TEMPEST</title><style>*{margin:0}body{overflow:hidden;background:#0c1013;color:white;font:16px monospace}canvas{position:absolute;inset:0;width:100%;height:100%}p{position:absolute;top:50%;width:100%;text-align:center;letter-spacing:.35em;z-index:2;color:#ffb663;animation:pulse 1.2s ease-in-out infinite alternate}@keyframes pulse{to{opacity:.45}}</style><p id=loader>TEMPEST &nbsp; / &nbsp; LOADING</p><canvas id=gl></canvas><canvas id=ui></canvas><script>window.assets=${JSON.stringify(art)};\n${js.replace(/<\/script/gi,'<\\/script')}</script><!-- ${fs.readFileSync('node_modules/three/LICENSE')} --></html>`);



