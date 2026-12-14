const ice='#eef5ef',amber='#ffb663',cyan='#8ef5ff',shade='#0d151ddd';
function text(s,x,y,size,c=ice,font='Consolas',align='left',spacing=1){
 ctx.save();ctx.textAlign=align;ctx.fillStyle=c;ctx.font='bold '+size+'px '+font;ctx.letterSpacing=spacing+'px';ctx.textBaseline='middle';ctx.fillText(s,x,y);ctx.restore()
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function title(x,y,fontSize,align='center',spacing=2){
 ctx.save();ctx.translate(x,y);ctx.scale(1.27,1);text('DEAD AIR',0,0,fontSize,ice,'Impact',align,spacing);ctx.restore()
}
function hud(){
 let x=W/scale/2,y=H/scale/2;
 ctx.shadowColor='#08101a';ctx.shadowBlur=4;
 if(mode!=='play'){
 if(rotorGain&&rotorGain.gain.value>.0001)rotorGain.gain.setTargetAtTime(0,audio.currentTime,.08);
 let g=ctx.createLinearGradient(-x,0,x*.55,0);g.addColorStop(0,'#030b12ed');g.addColorStop(1,'#07142208');
 rect(-x,-y,2*x,2*y,g);
 let l=-x+92;
 rect(l,-252,44,4,amber);text('TEMPEST    /    RELAY  07',l+61,-250,19,amber,'Consolas','left',3);
 title(l,-132,141,'left');
 let status={title:'Hold the relay through three drone waves.',pause:'Paused    /    Wave 0'+wave+'    /    '+kills+' down',won:'Signal restored. All 12 drones destroyed.',lost:'Signal lost. You destroyed '+kills+' of 12 drones.'};
 text(status[mode],l,-14,26,ice,'Arial','left',0);
 text('Strafe to evade incoming fire. Health recovers after 4.5 s.',l,29,18,'#c5cfce','Arial','left',0);
 rect(l,103,295,61,amber);ctx.shadowBlur=0;text(mode==='title'?'DEPLOY':mode==='pause'?'RESUME':'RETRY',l+147,135,22,'#131d22','Arial','center',3);
 text('CLICK TO '+(mode==='pause'?'RESUME':'BEGIN'),l+322,135,15);
 text('WASD   Move     SHIFT   Sprint     SPACE   Jump     R   Reload',l,245,18);
 text('LMB    Fire     RMB     Aim        ESC     Pause    M   '+(muted?'Unmute':'Mute'),l,281,18);
 text('Q      Resolution  '+Math.round(quality*100)+'%       F   Fullscreen',l,317,18);
 return
 }
 let left=-x+52,b=y-59;
 rect(left,-y+43,4,50,amber);text('RELAY   07',left+19,-y+54,17,amber,'Consolas','left',3);
 text('WAVE  0'+wave+'   /   03',left+18,-y+83,23);
 text(String(enemies.length).padStart(2,'0')+'   HOSTILE'+(enemies.length===1?'':'S'),-left,-y+61,21,ice,'Consolas','right',2);
 let boss=enemies.find(e=>e.big);
 if(boss){
 text('COMMAND DRONE',0,-y+56,16,amber,'Consolas','center',3);
 rect(-144,-y+75,288,6,shade);rect(-144,-y+75,288*boss.hp/16,6,amber)
 }
 if(damage>0){
 ctx.save();ctx.globalAlpha=clamp(damage*1.7);ctx.rotate(incoming+yaw);
 ctx.beginPath();ctx.arc(0,0,96,-Math.PI/2-.45,-Math.PI/2+.45);ctx.lineWidth=5;ctx.strokeStyle='#ff5435';ctx.stroke();ctx.restore()
 }
 for(let e of enemies){
 let p=e.g.position.clone().project(cam);if(p.z>0&&p.z<1&&abs(p.x)<.94&&abs(p.y)<.88)continue;
 let a=e.g.position.clone().sub(player).applyAxisAngle(V(0,1,0),-yaw);
 ctx.save();ctx.rotate(Math.atan2(a.x,-a.z));ctx.beginPath();ctx.moveTo(0,-133);ctx.lineTo(-7,-122);ctx.lineTo(7,-122);ctx.fillStyle=amber;ctx.fill();ctx.restore()
 }
 text('+',left,b-17,34,hp<35?'#ff6832':cyan,'Arial');text(Math.ceil(hp),left+36,b-18,38,ice,'Bahnschrift');
 for(let i=0;i<10;i++){rect(left+i*22,b+13,19,5,shade);rect(left+i*22,b+13,19*clamp(hp/10-i),5,hp<35?'#ff6832':cyan)}
 text(String(ammo).padStart(2,'0'),-left-96,b-14,54,ammo<6?amber:ice,'Bahnschrift','right');
 text('/ 24',-left-13,b-8,23,ice,'Consolas','right');text('VX 09    /    PULSE',-left,b+21,15,cyan,'Consolas','right',2);
 if(reload)text('RECHARGING',0,67,16,amber,'Consolas','center',3);
 if(rest)text(wave===3?'SIGNAL RESTORED':'NEXT WAVE IN  0'+Math.ceil(2.6-rest),0,-168,29,ice,'Consolas','center',5);
 crosshair()
}
function crosshair(){
 ctx.save();ctx.shadowColor='#000';ctx.shadowBlur=3;
 if(aim<.85)for(let i=0;i<4;i++){ctx.rotate(pi/2);rect(-1,7+kick*10,2,7,ice)}
 rect(-2,-2,4,4,aim>.85?cyan:ice);
 if(mark>0){ctx.rotate(pi/4);for(let i=0;i<4;i++){ctx.rotate(pi/2);rect(-1,11,2,11,mark>.13?amber:ice)}}
 ctx.restore()
}
function finish(s){mode=s;document.exitPointerLock();down=zoom=false;sound(s==='won'?400:157,s==='won'?1200:31,.38,1.15)}
function play(){
 startSound();ui.requestPointerLock()
}
function init(){
 if(film){cinema();return}
 ui.onmousedown=e=>{if(mode!=='play'){if(!e.button)play();return}if(!e.button)down=true;if(e.button===2)zoom=true};
 oncontextmenu=e=>e.preventDefault();
 onmouseup=e=>{if(!e.button)down=false;if(e.button===2)zoom=false};
 document.onpointerlockchange=()=>{
 if(document.pointerLockElement===ui){if(mode!=='pause')reset();mode='play'}
 else{if(mode==='play')mode='pause';down=zoom=false;for(let k in keys)keys[k]=false}
 };
 onblur=()=>{if(mode==='play')document.exitPointerLock()};
 onmousemove=e=>{if(mode==='play'){let sens=.0021*(1-.43*aim);yaw-=sens*e.movementX;pitch=clamp(pitch-sens*e.movementY,-1.34,1.34)}};
 onkeydown=e=>{keys[e.code]=true;if(e.repeat)return;
 if(e.code==='KeyM'){muted=!muted;if(master)master.gain.value=muted?0:.6}
 if(e.code==='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
 if(e.code==='KeyQ'){quality=quality===1?.75:quality===.75?.55:1;resize()}
 if(mode!=='play')return;
 if(e.code==='Space'&&!height)vy=5.4;if(e.code==='KeyR')triggerReload()
 };
 onkeyup=e=>keys[e.code]=false;
 let prev=performance.now(), lastMenu=-1;
 function loop(now){
 if(mode!=='play'&&lastMenu>=0&&now-lastMenu<(mode==='title'?33:96)){requestAnimationFrame(loop);return}
 if(mode!=='play')lastMenu=now;
 let dt=clamp((now-prev)/1000,0,.069);prev=now;clock+=dt;
 if(mode==='title'){
 cam.position.set(-2.12+sin(clock*.15),2.71,12);cam.lookAt(-13,5.5,-10);
 gun.visible=false;animateWorld(clock)
 }else if(mode==='play'){
 gun.visible=true;
 while(dt>0){let s=min(dt,.016);tick(s);dt-=s;if(mode!=='play')break}
 }
 draw();hud();requestAnimationFrame(loop)
 }
 loop(prev)
}
