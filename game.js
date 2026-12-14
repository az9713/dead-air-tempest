import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const $=s=>document.getElementById(s), gl=$('gl'),ui=$('ui'),ctx=ui.getContext('2d'), film=location.search.includes('film'),
V=(...a)=>new T.Vector3(...a),pi=Math.PI,tau=pi*2,{sin,cos,abs,max,min,sqrt}=Math, clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,t)=>a+(b-a)*t;
let seed=815,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>mix(a,b,rand());
let W,H,scale,clock=0,quality=film||innerWidth<=1440?1:.75;
const r=new T.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:film}),world=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.012,460);
cam.rotation.order='YXZ';world.add(cam);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
function resize(){
 W=ui.width=innerWidth;H=ui.height=innerHeight;scale=min(W/1600,H/900);
 r.setSize(Math.round(W*quality),Math.round(H*quality),false);cam.aspect=W/H;cam.updateProjectionMatrix();
}
resize();onresize=resize;
const loader=new T.TextureLoader(),maps={};
async function load(){
 let loaded=0,total=Object.keys(window.assets).length;await Promise.all(Object.entries(window.assets).map(async ([k,url])=>{
 let t=maps[k]=await loader.loadAsync(url);
 if(!k.endsWith('N')&&!k.endsWith('R'))t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
 $('loader').textContent='TEMPEST    /    '+(++loaded===total?'STARTING RENDERER':Math.round(100*loaded/total)+'%')
 }));
 delete window.assets;
}
function place(p,o,x=0,y=0,z=0){o.position.set(x,y,z);p.add(o);return o}
function group(p,...a){return place(p,new T.Group(),...a)}
function mesh(p,g,m,...a){let o=place(p,new T.Mesh(g,m),...a);o.castShadow=o.receiveShadow=!m.isMeshBasicMaterial;return o}
const basic=(color,opt={})=>new T.MeshBasicMaterial({color,...opt}),mat=(color,metalness=.1,roughness=.65,opt={})=>new T.MeshStandardMaterial({color,roughness,metalness,...opt});
let steel,wall,rock,sand,paint,black,iron,edge,bone,red,yellow,rubber,glow,blue,white,orange,haze,trail;
function canvasMap(w,h,draw){
 let e=document.createElement('canvas');e.width=w;e.height=h;draw(e.getContext('2d'),w,h);
 let t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function materials(){
 function tex(k,c,s,m=0){return mat(c,m,.68,{map:maps[k],normalMap:maps[k+'N'],normalScale:new T.Vector2(s,s)})}
 wall=tex('aged',0xabb8bc,1.26);wall.roughnessMap=maps.agedR;wall.roughness=.7;steel=tex('steel',0xbbc1c8,.6,.46);rock=tex('rock',0xbcafa6,1.25);
 let grime=canvasMap(512,512,c=>{
 let b=c.createImageData(512,512);for(let i=0;i<b.data.length;i+=4){let u=rr(164,255);b.data.set([u,u,u,255],i)}c.putImageData(b,0,0);
 for(let i=0;i<1800;i++){let x=rr(0,512),y=rr(0,512);c.strokeStyle=i%2?'#00000044':'#ffffff99';c.lineWidth=rr(.4,2);c.beginPath();c.moveTo(x,y);c.lineTo(x+rr(-2,4),y+rr(0,32));c.stroke()}
 });grime.wrapS=grime.wrapT=T.RepeatWrapping;
 paint=(color,m=.45,rough=.52)=>mat(color,m,rough,{map:grime,bumpMap:grime,bumpScale:.0012});
 black=paint(0x2b3034);iron=paint(0x565e63,.7);edge=paint(0x999fa2,.78,.34);bone=paint(0xe5ddc6,.36);red=paint(0xdb5025,.38);yellow=paint(0xffaf25);rubber=mat(0x151719,0,.91,{map:grime});glow=basic(0xff2f0c);blue=basic(0x69faff);white=basic(0xfff5cf);orange=basic(0xffaa42);
 glow.color.multiplyScalar(3.8);blue.color.multiplyScalar(2.5);white.color.multiplyScalar(5);orange.color.multiplyScalar(3);haze=canvasMap(256,256,c=>{let g=c.createRadialGradient(128,128,0,128,128,128);[1,.51,.21,.08,.025,0].forEach((a,i)=>g.addColorStop(i/5,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,256,256)});
}
function box(p,m,x,y,z,w,h,d,b=0,uv=0){
 let g=b?new RoundedBoxGeometry(w,h,d,1,b):new T.BoxGeometry(w,h,d);
 if(uv){let a=g.attributes.uv;for(let i=0;i<24;i++){let j=i>>3;a.setXY(i,a.getX(i)*(j?w:d)/uv,a.getY(i)*(j==1?d:h)/uv)}}
 return mesh(p,g,m,x,y,z)
}
function cyl(p,m,x,y,z,w,h,n=16,wt=w){return mesh(p,new T.CylinderGeometry(wt,w,h,n),m,x,y,z)}
function rod(p,m,a,b,w,n=7){let v=b.clone().sub(a),o=cyl(p,m,...a.clone().lerp(b,.5).toArray(),w,v.length(),n);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function ring(p,m,x,y,z,r,d,n=36){return mesh(p,new T.TorusGeometry(r,d,6,n),m,x,y,z)}
function sprite(p,x,y,z,color,w,h=w,a=1,add=true,map=haze){
 let o=place(p,new T.Sprite(new T.SpriteMaterial({map,color,transparent:true,opacity:a,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending})),x,y,z);o.scale.set(w,h,1);return o}
function lamp(p,x,y,z,w,color=0xff3510){sprite(p,x,y,z,color,w);sprite(p,x,y,z,color,w*2,w*.058,.75);sprite(p,x,y,z,0xfff5bb,w*.19)}
function batch(p){
 p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert(),sets=new Map();
 p.traverse(o=>{if(!o.isMesh||o.isSprite||o.isInstancedMesh)return;
 let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
 if(!sets.has(o.material))sets.set(o.material,[]);sets.get(o.material).push(g);o.visible=false});
 for(let [m,gs] of sets){let geo=mergeGeometries(gs),material=m;
 if(p===structures&&!m.isMeshBasicMaterial){
 material=m.clone();material.vertexColors=true;let pos=geo.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),ao=(.49+.51*clamp(y*.89))*(.94+.06*sin(18*x+z*4.72+y*16));
 colors.push(ao,ao,ao)}
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))}
 let o=mesh(p,geo,material);if(m.transparent)o.castShadow=false}
 let del=[];p.traverse(o=>{if(!o.visible&&o.isMesh)del.push(o)});for(let o of del){o.removeFromParent();o.geometry.dispose()}
 return p
}
function sign(p,x,y,z,w,h,text,color='#ffecd4',bg='',angle=0){
 let t=canvasMap(768,256,c=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,768,256)}c.fillStyle=color;c.font='bold 225px Impact, sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(text,384,138,740);c.globalCompositeOperation='destination-out';for(let i=0;i<6500;i++)c.fillRect(rand()*768,rand()*256,rr(.5,4),rr(.5,3))});
 let o=mesh(p,new T.PlaneGeometry(w,h),mat(0xffffff,0,.88,{map:t,alphaTest:.44}),x,y,z);o.rotation.y=angle;o.castShadow=false;return o
}
const blockers=[],structures=group(world),beacons=[],turbines=[],sunDir=V(.34,.155,-1).normalize();
function obstacle(x,z,w,d,h){blockers.push({x,z,w:w/2,d:d/2,h,bb:new T.Box3(V(x-w/2,-1,z-d/2),V(x+w/2,h,z+d/2))})}
function cable(a,b,s=.3,r=.02){
 let v=a.clone().lerp(b,.5);v.y-=s;mesh(structures,new T.TubeGeometry(new T.QuadraticBezierCurve3(a,v,b),20,r,5),rubber)
}
function tower(x,z,h){
 let p=group(structures,x,0,z),pts=[];
 for(let i=0;i<3;i++){
 let a=i*tau/3,b=(i+1)*tau/3;
 const pt=(a,y)=>V(cos(a)*(.95-y/h*.6),y,sin(a)*(.95-y/h*.6));
 rod(p,iron,pt(a,0),pt(a,h),.085);
 for(let j=0;j<h;j+=2){
 let m=j%8<4?red:bone;
 rod(p,m,pt(a,j),pt(b,j+2),.045);rod(p,m,pt(b,j),pt(a,j+2),.035);rod(p,m,pt(b,j),pt(a,j),.045)
 }
 if(i<2){rod(p,iron,pt(a,h-3),pt(a,h+2),.045);box(p,bone,...pt(a,h-.5).toArray(),.38,2,.23)}
 }
 cyl(p,iron,0,h,0,.09,5);cyl(p,glow,0,h+2.6,0,.12,.24);beacons.push(sprite(p,0,h+2.8,0,0xff2d09,3))
}
function dish(x,z,yaw,size){
 let p=group(structures,x,0,z);p.scale.setScalar(size);p.rotation.y=yaw;
 cyl(p,wall,0,3,0,1.9,6,16,1.25);
 for(let h of [1,5,6,6.5])cyl(p,h===5?red:iron,0,h,0,1.9-h*.065,.4,24);
 for(let j of [-1,1]){box(p,iron,j*1.3,7,-.15,.55,3.8,1.4);rod(p,red,V(j*1.8,8,0),V(0,8,0),.57,20)}
 let g=group(p,0,9.48,.78);g.rotation.x=pi/2-.62;
 let profile=[];for(let i=0;i<=20;i++)profile.push(new T.Vector2(i*.32,i*i*.0041));
 let panel=paint(0xede9db,.25);panel.side=T.DoubleSide;
 mesh(g,new T.LatheGeometry(profile,64),panel);
 for(let i=0;i<32;i++){
 let a=i*tau/32,v=(d,h)=>V(cos(a)*d,h,sin(a)*d);
 for(let j=0;j<4;j++)rod(g,edge,v(j*1.6,j*j*.1025+.02),v((j+1)*1.6,(j+1)**2*.1025+.02),.023);
 rod(g,iron,v(.64,-1.12),v(3.2,.28),.068);rod(g,iron,v(3.2,.28),v(6.4,1.59),.064);
 if(i%8===0){rod(g,black,v(5,1.04),V(0,4.6,0),.061);rod(g,iron,v(4, .69),V(0,4.6,0),.036)}
 }
 for(let j of [1,2,3,4])ring(g,j===4?iron:edge,0,j*j*.1025+.025,0,j*1.6,j===4?.08:.024,64).rotation.x=pi/2;
 cyl(g,black,0,4.4,0,.41,1);cyl(g,red,0,4.96,0,.45,.25);
}
function building(x,z,w,d,h,id){
 let p=group(structures,x,0,z),f=d/2;
 obstacle(x,z,w,d,h);
 box(p,wall,0,h/2,0,w,h,d,0,3);
 for(let i=-w/2;i<=w/2;i+=2.2){
 box(p,iron,i,h*.47,f+.03,.035,h*.94,.05);
 for(let j=.9;j<h-.86;j+=.9)box(p,black,i,j,f+.08,.072,.068,.038);
 }
 for(let j=0;j<7;j++)box(p,iron,.1,1.12+j*.35,f+.06,.51,.027,.11);
 box(p,black,-w*.24,2.42,f+.028,w*.342,2.25,.065);
 for(let j of [-1,1])box(p,edge,-w*.24+j*w*.165,2.42,f+.1,.07,2.32,.12);
 
 box(p,iron,0,h,0,w+.35,.25,d+.35);
 box(p,red,0,h-.74,0,w+.1,.65,d+.1);
 box(p,black,0,.28,0,w+.08,.56,d+.08);
 for(let j of [-1,1]){
 for(let i=-f;i<=f;i+=2)box(p,iron,j*w/2,h*.5,i,.22,h,.15);
 for(let i=0;i<3;i++)rod(p,i==1?red:edge,V(j*(w/2+.25),2+i*.29,-f),V(j*(w/2+.25),2+i*.29,f),.1)
 }
 for(let i=0;i<w;i+=2.5){box(p,iron,i-w/2,h+.6,f,.05,1.2,.05)}
 for(let i of [.6,1.16])box(p,iron,0,h+i,f,w,.045,.05);
 for(let i=0;i<5;i++){
 box(p,black,-w*.24,1.55+i*.39,f+.04,w*.31,.35,.07);
 box(p,iron,-w*.24,1.62+i*.39,f+.11,w*.31,.06,.13).rotation.x=.45
 }
 sign(p,w*.24,h*.47,f+.108,w*.55,h*.68,id);
 box(p,black,0,3.9,f+.16,1.5,.18,.35);box(p,white,0,3.87,f+.36,1.36,.08,.02);
 sprite(p,0,3.86,f+.42,0xffd497,4,1,.56);
 for(let i=0;i<3;i++)cyl(p,iron,i*.62-w*.25,h+.75,0,.22,rr(1.7,3));
}
function container(x,z,side,c,height=0){
 let p=group(structures,x,height,z);if(side)p.rotation.y=pi/2;
 obstacle(x,z,side?2.65:6.4,side?6.4:2.65,height+2.68);
 box(p,c,0,1.32,0,6.32,2.58,2.54);
 for(let j of [-1,1]){
 for(let i=-3;i<3;i+=.245)box(p,c,i,1.32,j*1.28,.133,2.44,.115,.026);
 for(let i of [.1,2.59])box(p,iron,0,i,j*1.28,6.45,.16,.16);
 for(let s of [-1,1]){
 box(p,iron,j*3.16,1.33,1.262*s,.13,2.68,.16);box(p,c,j*3.19,1.33,s*.606,.09,2.38,1.17);
 for(let t of [.23,.92]){cyl(p,edge,j*3.26,1.32,s*t,.035,2.36,8);for(let y of [.3,1.05,2.28])box(p,black,j*3.27,y,s*t,.1,.084,.17)}
 }
 }
 sign(p,-1.48,1.6,1.35,2.66,.84,'// V E K T A');sign(p,2.43,2,1.35,.77,.35,'CAUTION','#121212','#efb645')
}
function barrier(x,z,w=4){
 obstacle(x,z,w,.86,1.25);let p=group(structures,x,0,z);
 box(p,wall,0,.25,0,w,.5,.86,.05);box(p,wall,0,.76,0,w,.96,.52,.056);
 for(let j of [-1,1]){
 box(p,rubber,0,.91,j*.27,w-.12,.38,.02);
 for(let k=-w/2+.35;k<w/2-.16;k+=.55)box(p,yellow,k,.91,j*.29,.25,.4,.027).rotation.z=-.47
 }
}
function crate(x,z){
 obstacle(x,z,1.36,1.32,1.34);let p=group(structures,x,0,z);box(p,black,0,.66,0,1.35,1.28,1.31,.075);
 for(let j of [-1,1]){
 box(p,iron,0,.66,j*.66,1,.86,.05,.03);box(p,iron,j*.67,.66,0,.05,.86,1,.025);
 for(let s of [-1,1])box(p,edge,j*.54,.66,s*.58,.095,1.33,.17);
 box(p,yellow,.28,1.04,j*.69,.25,.08,.02);
 }
 sign(p,0,.65,.69,.8,.33,'PWR  18')
}

let sun,flash,dust,clouds=[],engine,rotors=[],gun,scope,flare,bolt,clip,arm,reticle;
function setup(){
 materials();
 const sky=mesh(world,new T.SphereGeometry(355,64,40),basic(0xffffff,{map:maps.storm,side:T.BackSide,fog:false}));
 sky.rotation.y=1.971;
 sky.material.onBeforeCompile=s=>{s.uniforms.uStorm=uStorm;s.fragmentShader="uniform float uStorm;\n"+s.fragmentShader;
 s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', `
 #include <map_fragment>
 float h=smoothstep(.502,.543,vMapUv.y);
 float l=dot(diffuseColor.rgb,vec3(.21,.72,.07));
 diffuseColor.rgb=mix(vec3(.062,.114,.157),vec3(.29,.54,.76)*pow(l,2.)*.76,h)*(1.+uStorm*3.2);
 `)};
 
 let env=maps.storm.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;world.environment=env;world.environmentIntensity=.32;
 world.fog=new T.FogExp2(0x425f75,.025);
 world.add(new T.HemisphereLight(0x92c3e3,0x4c5962,.41));
 sun=place(world,new T.DirectionalLight(0x9ddfff,1.92),32,32,-86);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-33,right:33,top:26,bottom:-26,near:1,far:160});
 sun.shadow.mapSize.set(film?4096:2048,film?4096:2048);sun.shadow.bias=-.00016;sun.shadow.normalBias=.024;
 flash=place(cam,new T.PointLight(0xff7b29,0,10),.15,-.1,-.7);
 building(-13,-16,12,8,6.8,'07');dish(-13,-16,.85,1.23);
 building(14,-13,10,9,5.1,'B');building(-16,11,9,9,5.6,'C');
 building(11,19,15,6,6.2,'04');dish(11,19,-2,.85);
 tower(-5,-20,21);tower(19,-19,15);tower(-18,4,12);tower(2,21,17);
 for(let i=0;i<3;i++){cable(V(-5,13+i,-20),V(19,10+i,-19),5+i*.7,.029);cable(V(-5,14+i,-20),V(-18,9+i,4),4.5+i,.033);cable(V(2,11+i,21),V(-18,8+i,4),5+i)}
 let teal=paint(0x336371),ochre=paint(0xba602e);
 container(-8,3,true,ochre);container(10,6,false,teal);container(10,6,false,ochre,2.7);
 container(-14,-5,false,teal);container(4,-8,true,ochre);container(-5,16,false,teal);container(17,1,true,ochre);
 barrier(-3,6);barrier(5,11);barrier(0,-11);barrier(11,-3);barrier(-11,-9);barrier(2,-.8,3);
 for(let a of [[-5,4],[-5,2.5],[4,-3],[5.5,-3],[-8,7],[11,9],[9.5,9],[-6,-7],[-4.5,-7],[-12,1],[1,15],[10,14]])crate(...a);
 for(let j=0;j<4;j++){
 let p=group(structures);p.rotation.y=j*pi/2;
 for(let i=-20;i<=20;i+=4){box(p,wall,i,.65,-22,3.96,1.3,.76,0,3);cyl(p,iron,i-2,2,-22,.058,4,7);for(let k=0;k<4;k++)box(p,black,i,2.6+.4*k,-22,4,.021,.021)}
 }
 for(let i=0;i<7;i++){
 let a=i*tau/7,x=52*sin(a),z=56*cos(a),h=rr(12,23);
 cyl(structures,bone,x,h/2,z,.65,h,16,.34);let p=group(world,x,h,z);p.rotation.y=rr(-1,1);
 cyl(p,bone,0,0,0,.62,2).rotation.x=pi/2;let g=group(p,0,0,1.1);turbines.push(g);
 for(let j=0;j<3;j++){let b=group(g);b.rotation.z=tau*j/3;let o=cyl(b,bone,0,5,0,.5,10,6,.086);o.scale.z=.28}
 }
 for(let i=0;i<100;i++){
 let a=rr(0,tau),d=rr(38,66),h=rr(3,7);
 let g=new T.DodecahedronGeometry(1,3),v=g.attributes.position;
 for(let j=0;j<v.count;j++){let x=v.getX(j),y=v.getY(j),z=v.getZ(j),s=1+.1*sin(9*x+4*z)*cos(y*12)+.05*cos(16*z+11*y);v.setXYZ(j,x*s,y*s,z*s)}
 g.computeVertexNormals();let o=mesh(structures,g,rock,d*sin(a),-2,-d*cos(a));o.scale.set(rr(4,10),h,rr(5,11));o.rotation.y=a;
 }
 let pebbles=new T.InstancedMesh(new T.DodecahedronGeometry(.8),rock,6200),obj=new T.Object3D();
 for(let i=0;i<pebbles.count;i++){
 let x=rr(-24,24),z=rr(-24,24),s=.012+.057*rand()**5*(1+.75*cos(x*.63+z));
 obj.position.set(x,-.023,z);obj.rotation.set(rand(),rand()*6,rand());obj.scale.set(s*1.3,s*.6,s);obj.updateMatrix();pebbles.setMatrixAt(i,obj.matrix);pebbles.setColorAt(i,new T.Color().setScalar(rr(.55,1.6)))}
 pebbles.receiveShadow=true;pebbles.castShadow=true;world.add(pebbles);
 for(let b of blockers){let w=b.w,d=b.d;
 let o=mesh(world,new T.PlaneGeometry(w*3.85,d*3.85),basic(0x02060b,{map:haze,transparent:true,opacity:.56,depthWrite:false}),b.x,.002,b.z);o.rotation.x=-pi/2}
 upgradeStation();batch(structures);
 let pts=[];for(let i=0;i<1300;i++)pts.push(rr(-29,29),rr(0,14),rr(-26,26));
 dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({color:0xffdb9b,size:.078,map:haze,transparent:true,opacity:.47,depthWrite:false,blending:T.AdditiveBlending}));world.add(dust);
 for(let i=0;i<51;i++)clouds.push(sprite(world,rr(-30,30),rr(0,2),rr(-24,24),0x56748d,rr(8,25),rr(2,6),rr(.035,.105),false));
 dust.visible=false;makeGun();
 structures.traverse(o=>{if(o.isMesh)weathered(o.material)});
 gun.traverse(o=>{if(o.isMesh)weathered(o.material,true)});
 startWeather();
}
function animateWorld(t){storm(t);
 beacons.forEach((o,i)=>o.material.opacity=.25+max(0,sin(t*3+i))**6);
 turbines.forEach((o,i)=>o.rotation.z=t*.52+i*1.77);dust.position.set(4*sin(.15*t),.35*sin(t),cos(t*.19)*2);
 clouds.forEach((o,i)=>o.position.x=32*sin(i*39+t*.039));
}
function makeGun(){
 gun=group(cam);let p=group(gun),tan=paint(0x887e71,.51),dark=paint(0x343c44,.65,.34);
 // All dimensions in local view space
 let casing=(m,y,z,w,h,d,b=.012)=>box(p,m,0,y,z,w,h,d,b);
 casing(black,0,0,.138,.144,.55,.023);casing(tan,.038,.01,.142,.093,.44,.019);
 casing(iron,.012,.225,.12,.111,.09);casing(rubber,-.012,.33,.104,.124,.2,.038);
 casing(dark,.002,-.355,.118,.119,.29,.022);casing(iron,.014,-.53,.081,.081,.11);
 casing(black,.014,-.62,.09,.092,.127,.019);
 for(let i=0;i<7;i++)casing(i===5?orange:iron,.014,-.574-i*.016,.095,.096,.009);
 casing(black,.094,-.114,.081,.026,.61,.004);
 for(let i=0;i<30;i++)casing(iron,.113,.165-i*.019,.081,.012,.012,.002);
 for(let j of [-1,1]){
 box(p,dark,j*.071,.016,.016,.013,.065,.34,.005);
 for(let k=0;k<6;k++){
 box(p,k===1?blue:rubber,j*.06,.014,-.254-k*.036,.012,.048,.021,.004).rotation.x=-.29;
 box(p,black,j*.08,.017,-.127+k*.05,.005,.034,.039,.003);
 let q=cyl(p,edge,j*.084,.017,-.127+k*.05,.009,.005,6);q.rotation.z=pi/2
 }
 box(p,red,j*.073,.048,.115,.005,.009,.1);
 }
 casing(black,.132,.03,.105,.039,.19,.006);
 // optical frame
 for(let z of [-.006,.075]){
 ring(p,black,0,.196,z,.061,.012,8);ring(p,edge,0,.196,z+.006,.063,.007,8)}
 let rim=mesh(p,new T.CylinderGeometry(.066,.066,.081,8,1,true),dark,0,.196,.035);rim.rotation.x=pi/2;rim.material.side=T.DoubleSide;
 for(let x of [-.066,.066]){box(p,black,x,.18,.035,.021,.072,.092,.006);for(let i=0;i<6;i++)box(p,iron,x,.18,.003+i*.012,.022,.048,.005)}
 for(let i=0;i<4;i++)box(p,blue,-.028+i*.018,.137,.128,.012,.005,.003);
 box(p,rubber,0,.041,.267,.122,.078,.023,.009);
 sign(p,0,.043,.279,.102,.039,'VX  //  09','#b9c1b7','#212729');
 sign(p,-.084,-.022,.036,.17,.032,'V E K T A   •   09','#ffe2b0','',-pi/2);
 let glass=mesh(p,new T.CircleGeometry(.053,24),basic(0x30769e,{transparent:true,opacity:.064,depthWrite:false}),0,.196,.026);
 for(let j of [-1,1]){
 box(p,black,j*.072,.176,.073,.023,.049,.02,.004);
 for(let h of [.162,.188])cyl(p,edge,j*.071,h,.088,.006,.011,6).rotation.x=pi/2;
 ring(p,black,0,.196,.088,.054,.003,8);
 }
 sign(p,0,.111,.135,.07,.013,'T  3.0  /  06','#fff1da','#121516');
 for(let z of [.105,.123]){
 for(let j of [-1,1])cyl(p,iron,j*.041,.149,z,.005,.012,8)
 }
 clip=group(gun,0,-.116,-.06);box(clip,black,0,0,0,.105,.19,.13,.009);
 for(let i=0;i<5;i++)box(clip,iron,0,-.08+i*.031,0,.111,.01,.135,.003);
 arm=group(gun,-.084,-.078,-.32);
 let cloth=paint(0x4c4a40,.03,.93);
 rod(arm,cloth,V(-.32,-.23,.52),V(-.084,-.045,.06),.093,18);
 for(let i=0;i<9;i++){let a=V(-.083-i*.018,-.045-i*.014,.06+i*.034);rod(arm,i<3?rubber:cloth,a,a.clone().add(V(-.015,-.014,.031)),.091+rand()*.014,18)}
 box(arm,rubber,-.01,-.005,.018,.119,.102,.178,.036);
 for(let i=0;i<4;i++){box(arm,black,.032,.045,-.067+i*.042,.061,.099,.039,.014).rotation.z=-.39;
 box(arm,cloth,.005,.052,-.067+i*.042,.023,.044,.034,.01)}
 box(arm,rubber,-.018,.051,.047,.046,.052,.14,.021).rotation.x=-.22;
 batch(p);batch(arm);batch(clip);gun.traverse(o=>{o.castShadow=false;o.receiveShadow=false});
 flare=group(gun,0,.013,-.73);lamp(flare,0,0,0,.62,0xffaf3c);sprite(flare,0,0,0,0xffffff,.24);
 gun.scale.setScalar(.31);
}
function drone(big=false){
 let g=new T.Group(),p=group(g),body=big?paint(0x973820):paint(0x9b9e96);detailBot(p,big);
 box(p,black,0,0,0,1.02,.55,.86,.15);box(p,body,0,.19,-.06,1.08,.33,.82,.11);
 box(p,iron,0,-.25,-.02,.72,.21,.59,.062);
 for(let j of [-1,1]){
 box(p,body,j*.42,-.057,.245,.21,.39,.47,.067).rotation.z=-j*.23;
 box(p,red,j*.43,.057,.478,.135,.049,.021);
 for(let i=0;i<4;i++){
 box(p,iron,j*.412,-.034-i*.04,.485,.14,.018,.026,.005);
 box(p,black,j*(.24+i*.044),.244,.346,.025,.099,.031,.005);
 }
 for(let y of [.13,-.18])cyl(p,edge,j*.439,y,.49,.023,.031,6).rotation.x=pi/2;
 box(p,iron,j*.722,.094,0,.29,.199,.256,.025);
 for(let i=0;i<3;i++)box(p,black,j*(.658+.049*i),.094,0,.017,.212,.27);
 
 for(let k=0;k<4;k++)box(p,black,j*.46,.26,.17-k*.12,.19,.086,.055,.012);
 rod(p,iron,V(j*.4,.03,0),V(j*.9,.13,0),.112);
 rod(p,black,V(j*.33,-.22,0),V(j*.52,-.53,.14),.034);
 rod(p,edge,V(j*.38,.22,-.21),V(j*.48,.69,-.3),.018);
 let b=group(p,j*.994,.122,0);b.rotation.z=j*.18;
 ring(b,black,0,0,0,.459,.084).rotation.x=pi/2;ring(b,edge,0,.057,0,.478,.03).rotation.x=pi/2;
 ring(b,orange,0,-.066,0,.44,.011).rotation.x=pi/2;
 cyl(b,iron,0,0,0,.106,.24);
 for(let i=0;i<3;i++){let a=i*tau/3;rod(b,iron,V(0,.06,0),V(.46*cos(a),.05,.46*sin(a)),.023)}
 let fan=group(g,j*.994,.122,0);fan.rotation.z=j*.18;let rotor=group(fan);
 for(let i=0;i<4;i++)box(rotor,black,0,0,0,.081,.018,.813).rotation.y=i*pi/4;
 rotors.push(rotor);lamp(g,j*1.48,.24,0,.39,j>0?0x66eaff:0xff2e09)
 }
 for(let i=0;i<4;i++)ring(p,[black,edge,black,rubber][i],0,0,.423+i*.041,.259-.034*i,.037,52);
 cyl(p,rubber,0,0,.54,.136,.056).rotation.x=pi/2;
 batch(p);p.traverse(o=>{if(o.isMesh)weathered(o.material,true)});let eye=group(g,0,0,.652);
 let laser=basic(0xff2506);laser.color.multiplyScalar(12);
 let glass=mat(0x05111d,.47,.085,{envMapIntensity:1.24});
 let lens=mesh(g,new T.SphereGeometry(.122,40,20),glass,0,0,.581);lens.scale.z=.47;
 let diode=mesh(eye,new T.SphereGeometry(.029,24,15),laser,0,0,0);diode.scale.z=.54;
 sprite(eye,0,0,.029,0xff1c02,.48,.48,1.42);
 sprite(eye,0,0,.035,0xff330a,1.41,.036,.88);
 sprite(eye,0,0,.038,0xffefa8,.093,.085,1.72);
 for(let i=0;i<6;i++){
 let a=i*tau/6;
 let b=group(g,.158*cos(a),.158*sin(a),.585);b.rotation.z=a;
 box(b,glow,0,0,.001,.009,.042,.012);
 }
 for(let j of [-1,1]){
 let b=group(g,j*.309,.148,.457);
 cyl(b,rubber,0,0,0,.066,.076,24).rotation.x=pi/2;
 ring(b,edge,0,0,.036,.055,.008);
 cyl(b,glass,0,0,.034,.042,.016,24).rotation.x=pi/2;
 cyl(b,j===1?glow:blue,0,0,.046,.011,.011,12).rotation.x=pi/2
 }
 if(big)g.scale.setScalar(1.55);g.traverse(o=>{o.castShadow=false});
 let shadow=mesh(world,new T.PlaneGeometry(4.9,3.3),basic(0x130c08,{transparent:true,map:haze,depthWrite:false,opacity:.67}));shadow.rotation.x=-pi/2;shadow.visible=false;
 return {g,eye,big,shadow}
}
let mode='title',time=0,yaw=0,pitch=0,kick=0,reload=0,cd=0,aim=0,run=0,bob=0,damage=0,mark=0,hp=100,ammo=24,wave=0,kills=0,rest=0,vy=0,height=0,lastHit=-10;
const keys={},player=V(0,1.66,12),velocity=V(),ray=new T.Ray(),enemies=[],shots=[],fx=[],pool=[];
let incoming=0,rotorGain,rotorTone;
let down=false,zoom=false,audio,noise,master,muted=false,streak=0;
function startSound(){
 if(audio){audio.resume();return}
 audio=new AudioContext();master=audio.createGain();master.gain.value=muted?0:.6;master.connect(audio.destination);
 noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=rand()*2-1;
 sound(0,240,.22,5,true);sound(0,5500,.023,4,true);
 rotorGain=audio.createGain();rotorGain.gain.value=0;rotorGain.connect(master);
 rotorTone=audio.createOscillator();rotorTone.type='triangle';rotorTone.frequency.value=103;rotorTone.connect(rotorGain);rotorTone.start();
 let lfo=audio.createOscillator(),depth=audio.createGain();lfo.frequency.value=24;depth.gain.value=13;lfo.connect(depth);depth.connect(rotorTone.frequency);lfo.start();
 
}
function sound(f,end,amp,d,loop=false,kind='sine'){
 if(!audio||film)return;
 let t=audio.currentTime,g=audio.createGain(),s;
 if(f){s=audio.createOscillator();s.type=kind;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(end,t+d);s.connect(g)}
 else{s=audio.createBufferSource();s.buffer=noise;s.loop=loop;let filter=audio.createBiquadFilter();filter.frequency.value=end;s.connect(filter);filter.connect(g)}
 g.connect(master);g.gain.setValueAtTime(amp,t);if(!loop)g.gain.exponentialRampToValueAtTime(.0001,t+d);s.start();if(!loop)s.stop(t+d)
}
function distance(a,dir){
 ray.set(a,dir);let limit=dir.y<0?-a.y/dir.y:160,q=V();
 for(let b of blockers)if(ray.intersectBox(b.bb,q))limit=min(limit,q.distanceTo(a));return limit
}
function effect(o,v,life,gravity=0,expand=0){
 fx.push({o,v,life,ttl:life,gravity,expand,scale:o.scale.clone(),a:o.material.opacity})
}
function clearFX(){
 for(let a of fx)dispose(a.o);fx.length=0;for(let a of shots){world.remove(a.o);a.o.traverse(o=>{if(o.isSprite)o.material.dispose()})}shots.length=0
}
function dispose(o){world.remove(o);if(o.isSprite)o.material.dispose();else o.geometry.dispose()}
function burst(pos,big=false){
 let k=big?1:.27;
 for(let i=0;i<(big?48:9);i++){
 let v=V(rr(-1,1),rr(-.6,1),rr(-1,1)).normalize().multiplyScalar(rr(2,14)*sqrt(k));
 let o=rod(world,rand()<.6?orange:white,pos,pos.clone().addScaledVector(v,.029),rr(.005,.021),4);
 effect(o,v,rr(.13,.81)*sqrt(k),13)
 }
 for(let i=0;i<(big?14:3);i++){
 let v=V(rr(-4,4),rr(0,5),rr(-4,4)).multiplyScalar(k);
 let o=sprite(world,...pos.toArray(),i%2?0x302d2b:0x978073,1.5*k,1.5*k,.88,false);
 effect(o,v,rr(.64,1.6),0,3)
 }
 for(let i=0;i<(big?11:2);i++){
 let v=V(rr(-4,4),rr(-3,4),rr(-4,4)).multiplyScalar(k),o=sprite(world,...pos.toArray(),i%3?0xff6c0b:0xffdf82,rr(1,4)*k,rr(1,4)*k,1.4);
 effect(o,v,rr(.12,.5),0,1.5)
 }
 if(big){let o=sprite(world,...pos.toArray(),0xff9413,13, .55,1);effect(o,V(),.32);sound(0,720,.97,1.5);sound(106,24,.77,.75)}
}
function updateFX(dt){
 for(let i=fx.length-1;i>=0;i--){
 let f=fx[i];f.life-=dt;if(f.life<=0){dispose(f.o);fx.splice(i,1);continue}
 f.o.position.addScaledVector(f.v,dt);f.v.y-=dt*f.gravity;
 let u=f.life/f.ttl;if(f.o.isSprite)f.o.material.opacity=f.a*min(1,u*1.6);
 f.o.scale.copy(f.scale).multiplyScalar(f.expand?1+f.expand*(1-u):u)
 }
}
function triggerReload(){if(reload>0||ammo===24)return;reload=1.32;sound(0,3200,.28,.26);sound(280,54,.17,.21)}
function gunPose(t,move=0){
 let u=sin(pi*reload/1.32),b=sin(t*1.7)*.003+sin(bob*2)*.009*move;
 gun.position.set(mix(.19,0,aim)+(.014*sin(bob)*move+.002*cos(t*2))*(1-aim)-.075*u,-.298+.102*aim+b*(1-aim)-.075*run-.09*u,-.504+.056*kick+.058*u+.122*aim).multiplyScalar(.31);
 gun.rotation.set(.144*(1-aim)+.084*kick-.21*run+.24*u,.174*(1-aim)+.16*run+.32*u,-.075*(1-aim)-.47*u+.065*run);
 clip.position.y=-.116-.32*u;arm.position.y=-.078-.17*u;arm.position.z=-.32+.27*u;
 flare.visible=kick>.52;flash.intensity=kick>.48?9*kick:0
}
function fire(){
 if(reload>0||cd>0)return;
 if(!ammo){triggerReload();return}
 cd=.103;ammo--;kick=1;run=0;
 sound(0,4200,.48,.18);sound(0,790,.48,.54);sound(178,35,.48,.21);sound(1250,110,.105,.083);
 let dir=cam.getWorldDirection(V()),a=cam.position,dist=distance(a,dir),victim=null;
 for(let e of enemies){
 let to=e.g.position.clone().sub(a),d=to.dot(dir),rad=e.big?1.51:1;
 if(d>0&&d<dist&&to.addScaledVector(dir,-d).multiply(V(1,1.68,1)).length()<rad){dist=d;victim=e}
 }
 let pos=a.clone().addScaledVector(dir,dist-.12),start=flare.getWorldPosition(V());
 let o=rod(world,white,start,pos,.009,5);o.castShadow=false;effect(o,V(),.046);
 if(victim){
 mark=.135;victim.hit=.14;victim.hp--;sound(670,970,.1,.1);
 if(victim.hp<=0){mark=.28;kills++;world.remove(victim.g);enemies.splice(enemies.indexOf(victim),1);burst(pos,true);sound(1260,512,.13,.25)}
 else burst(pos)
 }else if(dist<100)burst(pos)
 pitch=clamp(pitch+.008*(1-.54*aim),-1.34,1.34);
}
function launch(e,target){
 let a=e.g.position.clone(),dir=target.clone().sub(a).normalize(),o=group(world,...a.toArray());lamp(o,0,0,0,1.1,0xff3211);
 shots.push({o,dir,left:distance(a,dir),speed:e.big?17:12+wave});
 sound(440,54,.15,.48,false,'triangle')
}
function spawn(){
 wave++;rest=0;
 let spots=[[-4,-5],[7,-9],[0,-15],[-10,0],[13,4],[-4,17],[14,10]];
 for(let i=0;i<wave+2;i++){
 let [x,z]=spots[i],big=wave===3&&i===2,e=pool[big?6:i];
 Object.assign(e,{x,z,id:i,hp:big?16:wave+2,attack:2.1+i*.8,hit:0,vy:0});
 e.g.position.set(x,6+i,z);world.add(e.g);enemies.push(e)
 }
 sound(170,610,.21,.51)
}
function reset(){
 for(let e of enemies)world.remove(e.g);enemies.length=0;clearFX();player.set(0,1.66,12);velocity.set(0,0,0);
 yaw=pitch=kick=reload=cd=aim=run=bob=damage=mark=wave=kills=rest=time=height=vy=0;lastHit=-10;hp=100;ammo=24;spawn()
}
function fly(e,t,target,dt){
 let q=e.g.position,d=target.clone().sub(q),len=d.length(),id=e.id;
 let y=3.12+sin(t*1.6+id*3)*.72+(e.big?1.8:0);
 if(distance(q,d.normalize())<len-.2)y=7.7;
 let b=V(e.x+3.6*sin(t*.65+id*3),y,e.z+2.9*cos(t*.74+id));if(len>13)b.lerp(target,.36);
 for(let h of blockers)if(abs(h.x-b.x)<h.w+1&&abs(h.z-b.z)<h.d+1)b.y=max(b.y,h.h+1.45);
 let prev=q.clone();q.lerp(b,1-Math.exp(-dt*1.5));
 for(let h of blockers)if(abs(h.x-q.x)<h.w+.75&&abs(h.z-q.z)<h.d+.75&&q.y<h.h+.7){q.x=prev.x;q.z=prev.z;q.y+=dt*4}
 e.g.lookAt(target);e.g.rotateZ(.14*sin(t*2+id));e.hit-=dt;e.attack-=dt;e.eye.scale.setScalar(e.hit>0?1.44:e.attack<.6?1.21:1);
 if(e.attack<0){
 if(distance(q,target.clone().sub(q).normalize())>target.distanceTo(q)){launch(e,target);e.attack=(e.big?1.45:rr(2.6,4.1))}
 else e.attack=.32}
}
function tick(dt){
 time+=dt;animateWorld(time);
 if(audio){
 let near=clamp(1-min(24,...enemies.map(e=>e.g.position.distanceTo(player)))/24);
 rotorGain.gain.setTargetAtTime(.092*near*near,audio.currentTime,.055);
 rotorTone.frequency.setTargetAtTime(77+56*near+7*sin(time*4),audio.currentTime,.04)
 }rotors.forEach(o=>o.rotation.y=time*36);
 let move=V((keys.KeyD?1:0)-(keys.KeyA?1:0),0,(keys.KeyS?1:0)-(keys.KeyW?1:0)).normalize().applyAxisAngle(V(0,1,0),yaw);
 run=mix(run,keys.ShiftLeft&&!zoom&&!down&&move.length()?1:0,1-Math.exp(-dt*9));
 aim=mix(aim,zoom&&!reload?1:0,1-Math.exp(-dt*16));
 velocity.lerp(move.multiplyScalar(5.1+run*3.3-2*aim),1-Math.exp(-dt*14));
 player.addScaledVector(velocity,dt);
 for(let h of blockers){
 let dx=player.x-h.x,dz=player.z-h.z,x=h.w+.38-abs(dx),z=h.d+.38-abs(dz);
 if(x>0&&z>0){if(x<z)player.x+=Math.sign(dx)*x;else player.z+=Math.sign(dz)*z}
 }
 player.x=clamp(player.x,-21,21);player.z=clamp(player.z,-21,21);
 vy-=dt*17;height=max(0,height+dt*vy);if(height===0)vy=0;
 let speed=velocity.length()/5;bob+=speed*dt*9.7;if(bob>pi){bob-=pi;if(!height)sound(0,380,.24,.17)}
 player.y=1.66+height+.024*speed*sin(bob*2);
 kick*=Math.exp(-dt*15);cd-=dt;mark-=dt;damage=max(0,damage-dt*1.36);
 if(time-lastHit>4.5)hp=min(100,hp+dt*8);
 if(reload>0){let old=reload;reload=max(0,reload-dt);if(!reload)ammo=24;if(old>.44&&reload<=.44)sound(0,2700,.45,.18)}
 cam.position.copy(player);cam.rotation.set(pitch+.013*kick,yaw,.005*velocity.x*cos(yaw),'YXZ');cam.fov=65-22*aim+4*run;cam.updateProjectionMatrix();
 gunPose(time,speed);if(down)fire();if(!ammo&&cd<0)triggerReload();
 for(let e of enemies)fly(e,time,player,dt);
 for(let i=shots.length-1;i>=0;i--){
 let a=shots[i],step=dt*a.speed;a.o.position.addScaledVector(a.dir,step);a.left-=step;
 let delta=player.clone().sub(a.o.position);delta.y-=.36;delta.y*=.62;
 if(delta.length()<.59&&a.left>0){hp=max(0,hp-14);lastHit=time;damage=.9;incoming=Math.atan2(-a.dir.x,a.dir.z);sound(0,630,.87,.37);a.left=0;if(!hp)finish('lost')}
 if(a.left<=0){burst(a.o.position);world.remove(a.o);a.o.traverse(o=>{if(o.isSprite)o.material.dispose()});shots.splice(i,1)}
 }
 updateFX(dt);
 if(!enemies.length&&hp>0){rest+=dt;if(rest>2.6){if(wave===3)finish('won');else spawn()}}
}

const output=document.createElement('canvas'),oc=output.getContext('2d');
function draw(){
 if(!film)uFocus.value=9;
 for(let e of pool){e.shadow.visible=!!e.g.parent;let v=e.g.position;e.shadow.position.set(v.x,.011,v.z)}
 renderHDR();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);
 let g=ctx.createRadialGradient(W/2,H*.48,H*.17,W/2,H*.48,W*.63);
 g.addColorStop(0,'#00000000');g.addColorStop(1,damage?'rgba(217,32,8,'+damage+')':'#03070c9e');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 ctx.translate(W/2,H/2);ctx.scale(scale,scale);
}
function snap(){oc.drawImage(gl,0,0);oc.drawImage(ui,0,0);return output.toDataURL('image/jpeg',.96)}
load().then(()=>{
 setup();for(let i=0;i<7;i++){let e=drone(i===6);world.remove(e.g);pool.push(e)};
 $('loader').remove();output.width=W;output.height=H;
 let c=r.getContext(),ex=c.getExtension('WEBGL_debug_renderer_info');console.log(ex&&c.getParameter(ex.UNMASKED_RENDERER_WEBGL));
 init();
 window.done=true
}).catch(e=>{console.error(e.stack);if($('loader'))$('loader').textContent='Unable to start. Enable hardware acceleration in Chrome or Edge.'})

