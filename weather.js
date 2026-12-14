// Tempest / HDR pipeline and rain
const U=value=>({value}),uTime=U(0),uStorm=U(0),uWetMatrix=U(new T.Matrix4()),uRes=U(new T.Vector2()),uFocus=U(18);
let terrain,mirror,wet,beauty,rain,scatter,grade,glints,blurRT,blurRT2,blur,fsCam,volLights=[],keyLight;
const noiseGL=`
float hash(vec2 p){
 vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float valueNoise(vec2 x){
 vec2 p=floor(x),f=fract(x); f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),f.x),f.y);
}
`;
function weathered(m,isSmall=false){
 if(!m.isMeshStandardMaterial||m.alphaTest||m.transparent||m===rock||m===wall)return;
 m.onBeforeCompile=s=>{
 s.uniforms.uRust=U(maps.worn);s.uniforms.uGrain=U(maps.agedR);s.uniforms.uOxide=U(maps.wornN);
 s.vertexShader='varying vec3 vLocal; varying vec3 vFace;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=position; vFace=normal;');
 s.fragmentShader='varying vec3 vLocal; varying vec3 vFace; uniform sampler2D uRust, uGrain, uOxide;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 side=abs(normalize(vFace));
 vec2 proj=side.y>max(side.x,side.z)?vLocal.xz:(side.x>side.z?vLocal.zy:vLocal.xy);
 vec2 texP=proj*${isSmall?'3.4':'.31'};
 vec3 oxide=texture2D(uRust,texP).rgb;
 float grime=texture2D(uGrain,texP*1.7).r;
 float msk=clamp((oxide.r-oxide.g)*10.,0.,1.);
 float seam=smoothstep(.04,.29,1.-max(max(side.x,side.y),side.z));
 float wear=clamp(msk*${isSmall?'.55':'.85'}+.06*grime+seam*.34,0.,.87);
 diffuseColor.rgb=mix(diffuseColor.rgb*(.37+grime*.97),oxide*.76+.012,wear);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor*.54+grime*.13+msk*.15-seam*.074,.14,.82);
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 bump=texture2D(uOxide,texP).xyz*2.-1.;
 normal=normalize(normal+bump.xzy*vec3(.13,0.,.13));
 `)
 };
 m.customProgramCacheKey=()=>isSmall?'small':'warehouse';
}
function makePavement(){
 let ao=canvasMap(1024,1024,c=>{
 c.fillStyle='#fff';c.fillRect(0,0,1024,1024);c.translate(512,512);c.scale(16,-16);
 for(let b of blockers)for(let i=20;i>=0;i--){let k=.004*i*i;c.fillStyle='rgba(0,0,0,.154)';c.fillRect(b.x-b.w-k,b.z-b.d-k,2*(b.w+k),2*(b.d+k))}
 });ao.colorSpace=T.NoColorSpace;
 let uniforms={uColor:U(maps.asphalt),uN:U(maps.asphaltN),uR:U(maps.asphaltR),uG:U(maps.aged),uAO:U(ao),uWater:U(wet.texture),uWetMatrix,uTime,uStorm};
 let m=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec3 vp;void main(){vp=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 vp; uniform sampler2D uColor,uN,uR,uG,uAO,uWater;
 uniform mat4 uWetMatrix;uniform float uTime,uStorm;
 ${noiseGL}
 vec2 drip(vec2 p){
 vec2 id=floor(p);float n=hash(id),t=fract(uTime*1.62+n*319.);
 vec2 d=fract(p)-.24-.52*vec2(n,fract(179.*n));float l=length(d);
 return d*(1.-t)*sin(105.*(l-.38*t))*smoothstep(.084,0.,abs(l-.34*t))*.15;
 }
 void main(){
 vec2 q=vp.xz;float range=distance(cameraPosition,vp);
 vec2 uv=q*.207;
 vec3 raw=texture2D(uColor,uv).rgb;
 float rust=texture2D(uG,q*.066).r;
 float grain=texture2D(uR,uv).r;
 float perlin=.62*valueNoise(q*.37)+.22*valueNoise(q*1.26)+.16*valueNoise(q*5.);
 float water=smoothstep(.453,.685,perlin+.18*rust+.098*(grain-.48));
 vec2 normalTex=texture2D(uN,uv).xy-.5;
 vec2 rough=(normalTex+vec2(dFdx(raw.g),dFdy(raw.g)))*mix(.5,.062,water);
 rough+=drip(q*1.6)*water*(1.-smoothstep(6.,19.,range));
 vec3 v=normalize(cameraPosition-vp),n=normalize(vec3(rough.x,1.,rough.y));
 vec4 pr=uWetMatrix*vec4(vp,1.);
 vec2 screen=pr.xy/pr.w*.5+.5;
 float ripple=sin(uTime*1.7+q.x*4.+q.y*12.+perlin*15.)*.00046;
 vec2 distortion=rough*vec2(.24,.55)+vec2(ripple);
 vec2 refUV=clamp(screen+distortion,.002,.998);
 vec3 reflection=texture2D(uWater,refUV).rgb;
 vec2 offset=vec2(.0015,.006)*mix(2.5,.3,water);
 reflection=(2.*reflection+texture2D(uWater,refUV+offset).rgb+texture2D(uWater,refUV-offset).rgb)*.25;
 float ao=texture2D(uAO,q/64.+.5).r;
 float fres=pow(1.-max(dot(n,v),0.),4.);
 float paint=step(abs(abs(q.x-.58)-2.24),.066)*step(.55,fract(q.y/2.9))+
 step(abs(abs(q.x-.58)-2.49),.046)+step(abs(abs(q.y-3.)-6.2),.056)*step(.3,fract(q.x*.16));
 paint=min(1.,paint)*smoothstep(.18,.65,grain+.21*perlin)*step(abs(q.y),17.);
 vec3 asphalt=mix((pow(raw,vec3(.74))*.54+.013)*vec3(.65,.99,1.4),vec3(.47,.308,.082),paint*.79);
 vec3 L=vec3(.085,.136,.194)+uStorm*vec3(.48,.6,.74);
 ${volLights.map(([p,c])=>`{
 vec3 d=vec3(${p.toArray()})-vp;
 L+=vec3(${c.toArray()})*max(0.,dot(n,normalize(d)))/max(1.,dot(d,d));}`).join('\n')}
 vec3 col=asphalt*L*mix(1.,.51,water);
 float grit=texture2D(uG,q*.61).r;
 col*=.55+1.31*grit;
 float tread=step(abs(abs(q.x+.14+.74*cos(q.y*.29))-1.1),.138)*step(.41,fract(q.y*5.+2.*q.x));
 col*=1.-.24*tread;
 col+=min(reflection,vec3(3.7))*(.042+.61*fres+.19*water)*mix(.39,1.,water)*(.34+grain);
 col*=mix(.17,1.,ao);col=mix(col,vec3(.075,.129,.17),1.-exp(-.00039*range*range));
 gl_FragColor=vec4(col,1.);
 }`});
 terrain=mesh(world,new T.PlaneGeometry(190,190).rotateX(-pi/2),m);terrain.castShadow=false;terrain.receiveShadow=false
}
function makeRain(){
 let g=new T.BufferGeometry(),pts=[],alpha=[];
 for(let i=0;i<(film?35500:15000);i++){
 let x=rr(-23,23),y=rr(0,25),z=rr(-23,23),h=rr(.08,.35);
 pts.push(x,y,z,x,y,z);alpha.push(h,-h)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('streak',new T.Float32BufferAttribute(alpha,1));
 rain=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:{uTime,uStorm},vertexShader:`
 attribute float streak;uniform float uTime,uStorm;varying float brightness;
 void main(){vec3 q=position;
 q.y=mod(position.y-uTime*(10.+abs(streak)*17.),25.);
 q.x=mod(q.x-q.y*.197+uTime*.64+23.,46.)-23.;
 q+=cameraPosition*vec3(1.,0.,1.);
 vec4 clip=viewMatrix*vec4(q,1.);
 brightness=(.013+.045*abs(streak)+.055*uStorm)*smoothstep(.4,3.,-clip.z)*(1.-smoothstep(5.,22.,-clip.z));
 if(streak>0.){q.y+=streak;q.x-=streak*.2;brightness*=.05;}
 ${volLights.map(([p,c])=>`brightness+=.21*exp(-.29*dot(q-vec3(${p.toArray()}),q-vec3(${p.toArray()})));`).join('\n')}
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,fragmentShader:`varying float brightness;void main(){gl_FragColor=vec4(.74,.83,1.,brightness);}`}));
 rain.frustumCulled=false;rain.renderOrder=10;world.add(rain)
}
function postScene(uniforms,fragmentShader){
 let g=new T.Scene(),o=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'varying vec2 v;\n'+fragmentShader}));o.frustumCulled=false;g.add(o);g.pass=o.material.uniforms;return g
}
function startWeather(){
 fsCam=new T.OrthographicCamera(-1,1,1,-1,0,1);mirror=new T.PerspectiveCamera();
 let target=(depth=true)=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:depth});
 wet=target();beauty=target();beauty.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType);beauty.samples=film?4:0;
 blurRT=target(false);blurRT2=target(false);
 makePavement();makeRain();
 blur=postScene({source:U(null),dir:U(new T.Vector2()),first:U(1)},`
 uniform vec2 dir;uniform sampler2D source;uniform float first;
 vec3 tap(float k){vec3 a=texture2D(source,v+dir*k).rgb;return mix(a,min(max(a-.39,vec3(0.)),vec3(7.)),first);}
 void main(){vec3 a=tap(0.)*.2;for(int i=1;i<=5;i++){float k=float(i);a+=(tap(k)+tap(-k))*(.15-.023*k);}
 gl_FragColor=vec4(a,1.);}`);
 grade=postScene({src:U(beauty.texture),zMap:U(beauty.depthTexture),bloom:U(blurRT2.texture),uTime,uRes,uFocus,uStorm,inv:U(new T.Matrix4()),eye:U(cam.position),filmMode:U(film?1:0)},`
 uniform sampler2D src,zMap,bloom;uniform vec2 uRes;uniform float uTime,uFocus,uStorm,filmMode;
 uniform mat4 inv;uniform vec3 eye;
 ${noiseGL}
 float linZ(vec2 uv){return .012/(1.-texture2D(zMap,uv).r*(1.-.012/460.));}
 vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){
 vec2 uv=v,px=1./uRes,screen=v-.5;
 float Z=linZ(uv);
 vec4 wp=inv*vec4(v*2.-1.,texture2D(zMap,v).x*2.-1.,1.);
 vec3 path=wp.xyz/wp.w-eye;
 float reach=length(path);vec3 ray=path/reach;
 vec3 base=texture2D(src,uv).rgb;
 float coc=clamp(abs(1.-uFocus/Z)*mix(5.,1.12,smoothstep(2.,15.,uFocus)),0.,5.)*filmMode;
 if(Z<.5)coc=filmMode*.68;
 float occ=0.;vec3 soft=vec3(0.);
 for(int i=0;i<12;i++){
 float k=float(i);vec2 d=vec2(cos(k*2.4),sin(k*2.4));
 float z=linZ(uv+d*px*min(29.,245./Z)*(.18+k*.07));
 float dz=(Z-z)/max(.08,Z*.038);
 occ+=smoothstep(.06,.7,dz)*(1.-smoothstep(.91,2.1,dz));
 if(coc>.4)soft+=texture2D(src,uv+d*px*coc*sqrt((k+1.)/12.)).rgb/12.;
 }
 if(coc>.4)base=mix(base,soft,.86);
 base*=1.-min(.62,occ*.099);
 vec3 bloomCol=texture2D(bloom,uv).rgb,veiling=vec3(0.);
 for(int i=0;i<12;i++){
 float k=float(i);vec2 d=vec2(cos(k*2.4),sin(k*2.4));
 veiling+=texture2D(bloom,uv+d*px*(9.+k*3.2)).rgb;
 }
 base+=bloomCol*.34+veiling*.014;
 vec3 halo=vec3(0.);
 ${volLights.map(([p,c])=>`{
 vec3 a=vec3(${p.toArray()})-eye;
 float z=clamp(dot(a,ray),0.,reach);
 vec3 sep=a-ray*z;
 float dist=dot(sep,sep);
 halo+=vec3(${c.toArray()})*(.0017/(.73+dist)+.0011*exp(-dist*.106))*smoothstep(.5,2.,reach);
 }`).join('\n')}
 base+=halo*.81;
 // scattered water droplets at the edge of the camera glass
 vec2 dp=screen*vec2(29.,16.);
 vec2 id=floor(dp);
 float rn=hash(id),slide=.58*uTime*rn;
 vec2 offset=fract(dp)-vec2(.31+.33*rn,.52+.12*sin(rn*50.+slide));
 float l=length(offset*vec2(1.,.82));
 float r=(.035+.064*fract(rn*158.))*smoothstep(.03,.28,fract(slide*.19+rn*14.))*(1.-smoothstep(.67,.97,fract(slide*.19+rn*14.)));r=max(.001,r);
 float drop=(1.-smoothstep(r-.012,r,l))*smoothstep(.18,.51,length(screen))*step(.69,rn);
 if(drop>0.){
 vec3 dropColor=texture2D(src,uv+offset*.28).rgb;
 base=mix(base,dropColor,.45*drop);
 base+=drop*smoothstep(.54,.94,l/r)*(.035+.12*max(0.,-offset.y/r));
 }
 
 vec3 lit=aces(max(vec3(.0001),base*1.39-.005));
 lit=mix(lit,vec3(dot(lit,vec3(.2126,.7152,.0722))),.083);
 lit*=1.-.67*dot(screen,screen);
 lit=pow(max(lit,vec3(.0)),vec3(.468));
 lit+=.019*(hash(gl_FragCoord.xy+fract(uTime)*372.)-.5);
 gl_FragColor=vec4(lit,1.);
 }`)
}
function renderHDR(){
 let width=gl.width,height=gl.height;uRes.value.set(width,height);
 beauty.setSize(width,height);wet.setSize(max(32,width>>1),max(32,height>>1));
 blurRT.setSize(width>>2,height>>2);blurRT2.setSize(width>>2,height>>2);
 cam.updateMatrixWorld();grade.pass.inv.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);
 let d=cam.getWorldDirection(V());d.y*=-1;
 mirror.position.copy(cam.position);mirror.position.y*=-1;mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up.y*=-1;
 mirror.lookAt(mirror.position.clone().add(d));mirror.projectionMatrix.copy(cam.projectionMatrix);mirror.updateMatrixWorld();
 uWetMatrix.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
 let hold=gun.visible;gun.visible=rain.visible=terrain.visible=false;
 r.setRenderTarget(wet);r.render(world,mirror);
 r.shadowMap.autoUpdate=false;
 gun.visible=hold;rain.visible=terrain.visible=true;
 r.setRenderTarget(beauty);r.render(world,cam);
 blur.pass.source.value=beauty.texture;blur.pass.dir.value.set(4/width,0);blur.pass.first.value=1;
 r.setRenderTarget(blurRT);r.render(blur,fsCam);
 blur.pass.source.value=blurRT.texture;blur.pass.dir.value.set(0,4/height);blur.pass.first.value=0;
 r.setRenderTarget(blurRT2);r.render(blur,fsCam);
 r.setRenderTarget(null);r.render(grade,fsCam)
}
