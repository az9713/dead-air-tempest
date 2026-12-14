function cinema(){
 let prev=-1,last=-1;
 window.frame=t=>{
 let cut=[0,5,8,11,14,18,20,24,27,32].findIndex(n=>n>t)-1;
 let start=[0,5,8,11,14,18,20,24,27][cut],s=t-start,u=s/[5,3,3,3,4,2,4,3,5][cut];
 let dt=clamp(t-prev,0,.055);prev=t;
 for(let e of pool)world.remove(e.g);
 if(last!==cut){
 clearFX();last=cut;damage=kick=run=aim=mark=reload=0
 }
 let view=(xyz,look,fov,roll=0)=>{
 let shake=cut>=3&&cut<=7?.013+.048*kick:.002;
 cam.position.set(...xyz);cam.lookAt(...look);cam.rotateZ(roll+shake*.21*cos(t*19));cam.rotateX(shake*.21*sin(t*16.6));cam.rotateY(shake*.135*cos(t*14.1));
 uFocus.value=cam.position.distanceTo(V(...look));cam.fov=fov;cam.updateProjectionMatrix()};
 let bot=(i,x,y,z,a=cam.position,roll=0)=>{
 let e=pool[i];world.add(e.g);e.g.position.set(x,y,z);e.g.lookAt(a);e.g.rotateZ(roll);e.eye.scale.setScalar(1+.13*sin(10*t));return e.g.position
 };
 gun.visible=false;flash.intensity=0;animateWorld(t);rotors.forEach(o=>o.rotation.y=t*41);
 updateFX(dt*(cut===5?.45:1));kick*=Math.exp(-dt*13);mark-=dt;
 function blast(at,p,kill=false){
 let age=s-at;if(Math.abs(age)>.001)return;
 kick=1;mark=.088;gunPose(t);let a=gun.visible?flare.getWorldPosition(V()):V(.2,1.73,7.11);
 let trace=rod(world,white,a,p,.017,6);effect(trace,V(),.068);burst(p,kill);
 if(kill){spriteBang(p)}
 }
 function spriteBang(p){
 for(let j=0;j<27;j++){
 let v=V(rr(-8,8),rr(-6,9),rr(-8,8)),o=box(world,j%3?black:red,...p.toArray(),.14,.12,rr(.1,.5));o.rotation.set(rand()*6,rand()*6,rand()*6);effect(o,v,1,14)
 }
 }
 function streak(at,p,a){
 let q=(s-at)*2.2;if(q<0||q>1.1)return;
 let b=p.clone().lerp(a,q);effect(sprite(world,...b.toArray(),0xff380c,1.3),V(),.066);
 let o=rod(world,glow,b,b.clone().lerp(p,.18),.027);effect(o,V(),.052)
 }
 if(cut===0){
 if(s<3.125){
 let k=s/3.125;
 view([.31+1.32*k,.146+.47*k*k,11.8-k*5.37],[-2-.96*k,.61+3.61*k*k,-3],61-5*k,-.031+.049*k);
 uFocus.value=3.2+13*k*k
 }else{
 let k=(s-3.125)/1.875;view([7-5.1*k,10.4-.72*k,11.4-1.8*k],[-7,5.78,-11],58,-.066+.072*k)
 }
 }else if(cut===1){
 view([-2.4-4*u,9.33+2.05*u,-4-u],[-12.47,13.99,-16],46,-.071+u*.08)
 }else if(cut===2){
 let p=V(2.1-2.8*u,2.6+.45*u,8.52);
 let a=V(-1.8+2.72*u,3.2+.33*sin(t*2.1),-4+9.18*u);
 view(p.toArray(),a.toArray(),42-9*u,.026-.11*u);uFocus.value-=.88;
 bot(1,-3.7-u,3.72+.25*cos(t*3),-8+11*u);bot(2,3+u,4+sin(t*2)*.34,-7+9*u);
 bot(6,...a.toArray(),V(1.64,1.74,10.28),.19*sin(t*3))
 }else if(cut===3){
 view([1.13+.4*sin(s*1.7),1.43+.062*sin(t*14),15.1-u*11.36],[-1.53,1+u*2.66,-9],68,-.027*cos(t*7));
 gun.visible=true;run=.79*(1-u);bob=t*7;gunPose(t,1);bot(0,-4+2*u,4,-10+5*u);bot(1,6-3*u,4.2+.5*sin(t*3),-12+5*u)
 }else if(cut===4){
 let a=V(-2+.65*sin(t*3),3+.3*cos(t*4),-5+1.9*s),b=V(3+1.3*cos(t*2),4+.62*sin(t*3),-8+s*2.23);
 let f=clamp((s-1.32)*1.55);f=f*f*(3-2*f);
 let q=a.clone().lerp(b,f);q.y+=kick*.13;
 view([.36+.65*sin(s),1.68,4+.26*s],q.toArray(),59-14*f,-.03*sin(s*4));
 if(s<31/24)bot(0,...a.toArray());if(s<76/24)bot(1,...b.toArray());
 gun.visible=true;aim=f;gunPose(t);
 streak(.08,a,V(-.5,1.51,5));streak(1.58,b,V(1.36,1.76,5.7));
 for(let n of [14,17,20,25,28,31,56,59,62,70,73,76])blast(n/24,n<40?a:b,n===31||n===76)
 }else if(cut===5){
 let a=V(-3+4*u,3.25-.57*u,1+4*u);
 view([2-u,1.19+.7*u,7.61],a.toArray(),45+12*u,.19-.34*u);uFocus.value-=.65;
 bot(6,...a.toArray(),V(0,1,8),.35-.4*u);streak(.87,a,V(1.3,2.23,7.34));streak(1.25,a,V(.33,1.93,7.34))
 }else if(cut===6){
 let p=V(-6.27+4.83*u,1.35+.18*cos(4*t),10.42-2.31*u),a=V(-2-1.6*u,3.8+.43*cos(t*4),1+u),b=V(5-3*u,3.6+.51*sin(t*3),-4+u*7);
 let f=clamp((s-1.29)*1.46);f=f*f*(3-2*f);
 let q=a.clone().lerp(b,f);q.y+=kick*.17;
 view(p.toArray(),q.toArray(),62,.05*cos(s*3));gun.visible=true;bob=t*5;gunPose(t,.78);
 if(s<1.25)bot(2,...a.toArray());if(s<3.125)bot(3,...b.toArray());
 for(let n of [9,12,15,21,24,27,30,51,54,57,60,69,72,75])blast(n/24,n<40?a:b,n===30||n===75);
 streak(.16,a,p.clone().add(V(.6,.08,.9)));streak(1.72,b,p.clone().add(V(-.12,.5,.5)))
 }else if(cut===7){
 let p=V(.37+.64*cos(t*2),1.71,8.5-.57*s),a=V(.15+.59*sin(t*4),3.28+.39*sin(t*5),-3.72+s*4);
 if(s<1.875){
 view(p.toArray(),[a.x,a.y+.12*kick,a.z],56+u*13,.043*cos(t*5));gun.visible=true;gunPose(t)
 }else{
 let k=s-1.875;
 view([3.66+k,.99+k*1.17,9.91+k*1.96],[0,3.41,3.78],51+k*11,.077-.13*k)
 }
 if(s<1.875)bot(6,...a.toArray(),p,.16*sin(t*4));
 for(let n of [2,5,8,11,14,17,27,30,33,36,39,42,45])blast(n/24,a,n===45);
 streak(.42,a,p.clone().add(V(-.94,.11,.44)));streak(.98,a,p.clone().add(V(.88,.15,.44)))
 }else{
 view([.93+.73*u,1.43-.57*u,9.6],[-3,3,-10],54-8*u);uFocus.value=1.2;
 }
 draw();ctx.shadowColor='#151014';ctx.shadowBlur=7;
 if(gun.visible&&cut!==3)crosshair();
 if(!cut&&s<3.125){
 ctx.globalAlpha=clamp((s-.41)*2)*clamp((3.12-s)*3);
 rect(-674,159,43,3,amber);text('RELAY  07',-679,204,45,ice,'Bahnschrift','left',6);
 text('KALAHARI    /    19:17 LOCAL',-676,248,16,ice,'Consolas','left',3);ctx.globalAlpha=1}
 if(cut===1){
 ctx.globalAlpha=clamp((s-.34)*3)*clamp((3-s)*3);
 text('SIGNAL  LOST',423,202,33,ice,'Bahnschrift','center',5);
 text('99.7  MHz    /    NO RESPONSE',423,240,15,amber,'Consolas','center',2);ctx.globalAlpha=1}
 if(cut===8){
 rect(-800,-450,1600,900,'#02060caf');ctx.globalAlpha=clamp(s*4);title(0,-51,148,'center',7+u*6);
 ctx.globalAlpha=clamp((s-.48)*2);
 text('TEMPEST',0,99,36,amber,'Bahnschrift','center',22);rect(-303,97,106,2,amber);rect(187,97,106,2,amber);
 ctx.globalAlpha=clamp((s-1.35)*2);
 text('HOLD THE RELAY',0,207,19,ice,'Consolas','center',6);
 ctx.globalAlpha=1}
 ctx.shadowBlur=0;
 let fade=max(clamp(1-t/.72),clamp((t-31)*1.1),cut===7?clamp((s-2.55)*2.25):0);
 rect(-800,-450,1600,900,'rgba(0,0,0,'+fade+')');
 rect(-800,-450,1600,107,'black');rect(-800,343,1600,108,'black');
 return snap()
 }
}
