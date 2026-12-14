// Industrial set dressing, utility lighting and storm animation
function upgradeStation(){
 let p=structures;
 // faceted drain pipes, service cabinets and cable spools
 for(let [x,z,h] of [[-9.48,-11.67,4.95],[11.33,-8.18,3.93],[-16,15.83,3.62]]){
 let b=group(p,x,0,z);obstacle(x,z,1.37,.45,2.42);
 for(let i of [-1,1]){
 cyl(b,iron,i*.34,h*.5,0,.053,h,10);
 for(let k=0;k<9;k++)cyl(b,black,i*.34,.5*k+.18,0,.069,.09,12);
 }
 box(b,iron,0,1.26,0,1.37,2.34,.45,.063);
 for(let j of [-1,1]){
 box(b,black,j*.318,1.23,.24,.61,2.16,.04,.012);
 box(b,iron,j*.318,1.23,.271,.58,2.11,.027);
 for(let i=0;i<7;i++)box(b,rubber,j*.315,1.93-.048*i,.292,.431,.022,.03)
 box(b,black,j*.09,1.16,.295,.054,.27,.071)
 }
 sign(b,0,1.26,.34,.43,.216,'DANGER','#13151a','#f9b931');
 sign(b,-.351,.47,.328,.38,.153,'440 V');
 }
 for(let [x,z] of [[-6,3.4],[-5.6,-7.96],[6.52,7.52],[-11,-11.08],[13.3,-6.86]]){
 let b=group(p,x,0,z);obstacle(x,z,1.04,.72,1.02);
 for(let j of [-1,1])cyl(b,iron,0,.524,.3*j,.52,.056,32).rotation.x=pi/2;
 for(let i=0;i<12;i++)ring(b,i%4===0?iron:rubber,0,.524,-.26+i*.047,.393,.03,32);
 cyl(b,black,0,.524,0,.107,.67,24).rotation.x=pi/2;
 }
 
 let hot=basic(0xffba70),arc=basic(0xc6ebff),warning=basic(0xff2604);
 hot.color.multiplyScalar(6);arc.color.multiplyScalar(7);warning.color.multiplyScalar(5);
 let lit=(x,y,z,color,intensity=36,reach=14)=>{
  let l=place(world,new T.PointLight(color,intensity,reach,2),x,y,z);
  volLights.push([l.position,l.color.clone().multiplyScalar(intensity)]);
  let fl=sprite(p,x,y,z,color,4.8,4.8,.36);fl.material.color.multiplyScalar(1.25);
  sprite(p,x,y,z,color,5.5,.086,.81);
  return l
 };
 function mast(x,z,h,sign=1,warm=false){
  obstacle(x,z,.27,.27,h);let m=warm?hot:arc;
  cyl(p,iron,x,h*.5,z,.093,h,14,.061);
  for(let i=0;i<4;i++)cyl(p,i%2?yellow:black,x,.21+i*.28,z,.15,.28);
  box(p,iron,x,h,z,2.31,.1,.13);
  for(let i=-1;i<2;i++){
   let a=group(p,x+i*.72,h+.31,z);a.rotation.x=sign*.53;
   box(a,black,0,0,0,.64,.46,.25,.034);box(a,edge,0,0,sign*.141,.585,.415,.04);
   for(let j=0;j<3;j++)box(a,m,0,j*.115-.115,sign*.165,.54,.095,.02);
  }
  lit(x,h-.28,z+sign*.85,warm?0xff8738:0x83c5ff,warm?89:107,19);
  box(p,iron,x,.65,z+.19,.35,.51,.2);cyl(p,warning,x,h+.665,z,.055,.14);
 }
 mast(-6.4,-11.6,7.26,1,true);mast(7.15,-7.9,6.15,1);mast(-10.35,8.37,6.2,-1);mast(6,14,6.4,-1,true);
 for(let [x,z,w,h] of [[-13,-12,12,6.8],[14,-8.5,10,5.1],[-16,15.5,9,5.6],[11,22,15,6.2]]){
 let b=group(p,x,0,z);
 for(let j of [-1,1]){
 let a=j*(w*.5-.49);
 for(let y of [1.14,3.08,h-.45])box(b,iron,a,y,.19,.32,.14,.41);
 cyl(b,edge,a,h*.5,.24,.091,h);
 box(b,black,a,.81,.3,.48,1.03,.33);box(b,iron,a,.83,.49,.42,.91,.07);
 for(let n=0;n<4;n++)box(b,rubber,a,1.1-n*.053,.532,.27,.026,.02);
 box(b,warning,a,.67,.542,.07,.047,.011)
 }
 for(let j=0;j<5;j++){
 let a=-w*.24;
 box(b,j===2?hot:black,a,1.595+j*.39,.181,w*.29,.075,.033);
 }
 box(b,black,0,3.99,.32,2.2,.17,.55);
 box(b,hot,0,3.891,.51,2.03,.084,.19);
 for(let i=0;i<6;i++)box(b,rubber,i*.345-.865,3.891,.52,.03,.12,.21);
 if(x>0&&z>16)continue;
 lit(x,3.45,z+.91,0xff732b,21,9);
 for(let j=0;j<3;j++){
 let a=-w*.33+j*1.6;
 box(b,iron,a,h+.63,-2.1,1.48,1.24,1.2,.04);
 box(b,black,a,h+.62,-1.49,1.33,.91,.05);
 for(let n=0;n<11;n++)box(b,edge,a,h+.2+n*.08,-1.445,1.27,.024,.092).rotation.x=.42
 }
 }
 // Cargo lights and reflective serial plates
 for(let [x,z] of [[-8,6.24],[10,7.38],[4,-4.75],[17,4.3],[-5,17.37],[-14,-3.65]]){
 let a=group(p,x,0,z);
 box(a,iron,0,2.72,0,1.07,.081,.22);
 box(a,hot,0,2.705,.105,.96,.04,.028);
 lamp(a,0,2.696,.157,.91,0xff6e24);
 if(z===6.24||z===7.38||z===-4.75)lit(x,2.57,z+.47,0xff8030,10.4,7);
 sign(a,.61,.9,.054,.42,.2,'LIFT','#191f24','#ffca52');
 for(let j=0;j<4;j++)box(a,j%2?bone:red,-.98+j*.11,.29,.13,.106,.057,.012);
 }
 // insulated utility lines and tie-downs
 for(let i=0;i<3;i++){
 let h=7.02+i*.24;
 cable(V(-6.4,h,-11.6),V(-10.35,h-.92,8.37),3.3+i*.4,.025);
 cable(V(7.15,h-.97,-7.9),V(6,h-.65,14),2.7+i*.34,.028)
 }
 for(let i=0;i<4;i++){
 let a=group(p);a.rotation.y=i*pi/2;
 for(let j=-5;j<=5;j++){
 let x=j*4;rod(a,iron,V(x,3.8,-22),V(x,4.42,-21.62),.041);
 for(let y of [4.12,4.39])box(a,black,x,y,-21.74,4,.017,.019);
 if(j%2===0){box(a,warning,x,3.91,-21.93,.121,.084,.136);sprite(a,x,3.94,-21.77,0xff4313,.95)}
 }
 }
 // Wet electrical leads and drain grates
 for(let [x,z,s] of [[-5.8,5,1],[3,-5,-1],[8,9,-1],[-9,-10,1],[2,15,-1]]){
 for(let j=0;j<3;j++){
 let pts=[];for(let i=0;i<22;i++){let a=i*.29;pts.push(V(x+(1+j*.12)*s*sin(a)+a*.45*s,.024+j*.006,z+cos(a)*.46+a*.29))}
 mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),52,.019,6),j===1?red:rubber)
 }
 }
 for(let z of [-10,-4,3,8.5,14]){
 for(let x of [-2.65,3.84]){
 box(p,black,x,.004,z,.38,.008,1.32);
 for(let i=0;i<19;i++)box(p,iron,x,.013,z-.6+i*.067,.37,.012,.031)
 }}
 // transmitter vanes and structural fasteners
 for(let [x,z,h] of [[-5,-20,21],[19,-19,15],[-18,4,12],[2,21,17]]){
 for(let y=3;y<h;y+=3){
 ring(p,iron,x,y,z,.85,.042,24).rotation.x=pi/2;
 for(let j of [-1,1]){box(p,j===1?bone:iron,x+j*.56,y+.28,z+.29,.24,.55,.28);box(p,warning,x+j*.56,y+.29,z+.442,.119,.058,.012)}
 }
 for(let i=0;i<32;i++)box(p,iron,x,i*.395,z+.62,.59,.045,.038);
 for(let j of [-.26,.26])cyl(p,iron,x+j,6.29,z+.62,.025,12.7);
 }
}
function detailBot(p,big){
 let rim=paint(0x898979,.75,.22),carb=paint(0x1a2024,.48,.29),skin=paint(big?0x914938:0x8c938d,.61,.53);
 for(let j of [-1,1]){
 let a=group(p,j*.996,.122,0);a.rotation.z=j*.18;
 for(let k=0;k<24;k++){
 let t=k*tau/24,b=group(a,.46*cos(t),0,.46*sin(t));b.rotation.y=-t;
 box(b,carb,.056,0,0,.081,.145,.059,.009);
 if(k%2===0){cyl(b,rim,.055,.083,0,.022,.03,6);cyl(b,rim,.055,-.083,0,.022,.03,6)}
 }
 for(let h of [-.078,.078])ring(a,rim,0,h,0,.494,.014,48).rotation.x=pi/2;
 for(let y of [-.139,.157])rod(p,carb,V(j*.39,y,.16),V(j*.82,.11,.29),.027);
 for(let k=0;k<3;k++){
 let pts=[V(j*.34,.21,.281),V(j*.54,.14+k*.03,.34),V(j*.68,.13+k*.029,.191),V(j*.97,.1,.11)];
 mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.011,6),k===0?red:rubber)
 }
 box(p,carb,j*.382,-.265,.217,.21,.18,.45,.033);
 cyl(p,edge,j*.39,-.35,.195,.05,.17,10);
 box(p,skin,j*.437,-.493,.235,.13,.087,.34,.025);
 for(let i=0;i<8;i++)box(p,rim,j*.37,.235,-.235+i*.057,.36,.048,.025);
 }
 for(let k=0;k<20;k++){
 let t=k*tau/20,x=.232*cos(t),y=.232*sin(t);
 cyl(p,k%2?carb:rim,x,y,.515,.016,.041,6).rotation.x=pi*.5
 }
 for(let i=0;i<6;i++)ring(p,i%2?carb:rim,0,0,.552+i*.009,.151-i*.006,.009,48);
 box(p,carb,0,.348,-.071,.55,.11,.52,.047);
 for(let i=-3;i<=3;i++)box(p,rim,i*.066,.409,-.071,.024,.03,.41);
 sign(p,.011,.303,.36,.39,.063,big?'TX - 01':'UAS  /  6A','#ffffff','#212125');
}
function storm(t){
 uTime.value=t;
 let lightning=0;
 for(let start of [3.41,7.31,10.44,17.43,24.06,25.84]){
 let u=(t+32)%32-start;if(u>=0&&u<1.1)lightning+=Math.exp(-u*12)+.67*Math.exp(-Math.abs(u-.19)*29)
 }
 uStorm.value=lightning;sun.intensity=1.92+lightning*5.6;
 world.fog.color.setRGB(.054+.21*lightning,.101+.28*lightning,.153+.34*lightning);
}
