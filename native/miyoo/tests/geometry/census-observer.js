const censusSourceBattle=startBattle;startBattle=function(...args){const result=censusSourceBattle(...args);Native.censusStart(JSON.stringify({kind:battle.kind,scene,count:battle.enemies.length,enemies:battle.enemies.map(e=>({id:e.id,name:e.name,shortName:e.shortName,max:e.max})),party:units.map(u=>u.id)}));return result;};
const censusSourceActor=drawCombatActor;drawCombatActor=function(u){if(battle?.enemies.includes(u))Native.censusActor(u.id);try{return censusSourceActor(u);}finally{Native.censusActorEnd();}};
function censusGameState(){return JSON.stringify({save:capture(),units:units.map(u=>({id:u.id,x:u.x,y:u.y,dir:u.dir,anim:u.anim,step:u.step})),enemies:battle.enemies.map(e=>({id:e.id,hp:e.hp,max:e.max,opacity:e.opacity})),round:battle.round,order:battle.order,animation:battle.animation&&{type:battle.animation.type,start:battle.animation.start,duration:battle.animation.duration,actor:battle.animation.actor?.id,target:battle.animation.target?.id}});}
function censusLabelSample(){
 if(!battle||battle.reveal||battle.enemies.length>3)return;
 const a=battle.animation,phase=a?Math.min(3,Math.max(0,Math.floor(actionPhase(a)*4))):0,key=a?[a.type,a.actor?.id,a.target?.id,phase].join(':'):'idle:'+battle.enemies.map(e=>e.hp>0?'up':'down').join(','),kind=battle.kind;
 if(!Native.censusShouldSample(kind,key))return;
 const before=censusGameState();let layouts=null,error=null;
 try{layouts=enemyLabelLayouts();}catch(e){error=e.stack||String(e);}
 battle.enemies.forEach(drawCombatActor);
 Native.censusSupportStart();
 try{
  for(const s of nativeStories){const g=nativeCanvas(0);if(s.api===window.IlniusFountain&&battle.blink){const enemy=battle.blink.attacker,v=battlePosition(enemy),index=battle.enemies.indexOf(enemy);g.translate(v.x-(275+index*80),v.y-180);}s.api.drawSupport?.(g,clock);}
  for(const [x,y,label]of NATIVE_ART.supportLabels?.[battle.kind]||[])text(x,y,label);
  drawChurchSupport();
 }finally{Native.censusSupportEnd();}
 Native.censusResult(JSON.stringify({kind,scene,key,animation:a&&{type:a.type,actor:a.actor?.id,target:a.target?.id,phase:actionPhase(a)},layouts,positions:battle.enemies.map(e=>battlePosition(e)),error,pure:before===censusGameState()}));
}
const censusSourcePause=pause;pause=async function(){await censusSourcePause();censusLabelSample();};
