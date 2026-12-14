// Appended to an instrumented test build only.
window.verifyCombat=()=>{
 let checks=[];
 function check(label,ok){if(!ok)throw Error(label);checks.push(label)}
 mode='play';reset();
 keys.KeyW=true;
 for(let i=0;i<300;i++)tick(1/90);
 check('movement',player.z<3);
 keys.KeyW=false;
 reset();player.set(-3,1.66,8);keys.KeyW=true;
 for(let i=0;i<120;i++)tick(1/90);
 check('barrier collision',player.z>6.4&&player.z<7);keys.KeyW=false;
 down=true;tick(1/60);down=false;
 check('fire',ammo===23);triggerReload();
 for(let i=0;i<90;i++)tick(1/60);
 check('reload',ammo===24&&!reload);
 reset();zoom=true;for(let i=0;i<30;i++)tick(1/60);
 check('aim',aim>.97&&cam.fov<44);zoom=false;
 for(let i=0;i<1800&&mode==='play';i++)tick(1/60);
 check('defeat',mode==='lost'&&hp===0);
 mode='play';reset();check('retry',hp===100&&wave===1&&enemies.length===3);
 let waves=new Set(),reloads=0;
 for(let i=0;i<3600&&mode==='play';i++){
  let candidate=enemies.find(e=>{
   let a=e.g.position.clone().sub(player),d=a.length();
   return distance(player,a.normalize())>d-.01
  });
  down=!!candidate;waves.add(wave);
  if(candidate){
   let a=candidate.g.position.clone().sub(player);
   yaw=Math.atan2(-a.x,-a.z);pitch=Math.atan2(a.y,Math.hypot(a.x,a.z))
  }
  let old=reload;tick(1/60);if(reload>old)reloads++
 }
 check('all waves',waves.size===3);check('automatic recharge',reloads>=2);
 check('victory',mode==='won'&&kills===12);
 return {checks,wave,kills,hp,seconds:time}
}
