/* Source equipment/context presentation only. Combat rules own all state. */
window.NativeArtParity=(()=>{
 const enlarged=kind=>['church_hall','church_sanctuary','church_allamar'].includes(kind);
 const storyCast=(u,a)=>a?.actor===u&&u.id==='jason'&&(a.type==='dismissal'||a.type==='purge');
 function actor(u){
  if(!battle||!inventory||!CORE.includes(u.id)||hp[u.id]===0)return false;
  const data=NATIVE_ART.parityArt;if(!data)return false;
  const v=battlePosition(u),pose=actionPose(u);
  if(unarmedWeapon(u.id)&&u.id==='guapo'){
   const m=data.unarmed,frame=pezzackFrame(u);
   const alpha=Math.round((u.opacity??1)*(!reduce.matches&&u.flash>0?166:255));
   Native.blit(m.atlas,Math.round(v.x+pose.dx-m.w/2),Math.round(v.y+pose.dy-m.h+1),frame*m.w,0,m.w,m.h,alpha,false,!!pose.mirror);
   return true;
  }
  if(window.SouthRoad?.lance(u.id,battle.kind)||u.id==='freya'&&window.EgorianExecution?.freyaCombat())return false;
  const expected={freya:'naginata',jason:'lucerne',jamal:'kukri'}[u.id];if(!expected||inventory.equipped[u.id]!==expected)return false;
  const a=battle.animation,acting=a?.actor===u&&['attack','special','mend','dismissal','purge'].includes(a.type),casting=acting&&(['mend','dismissal','purge'].includes(a.type)||a.type==='special'&&['jason','draymus'].includes(u.id));
  // Jason returns to his equipped stance on contact for every spell.
  const phase=reduce.matches?.55:actionPhase(a);
  if(casting&&phase<.62)return false;
  const height=u.id==='freya'&&enlarged(battle.kind)?145:110,m=data.churchWeapons[u.id]?.[height];if(!m)return false;
  const frame=acting?(phase<.25?0:phase<(casting?.62:.7)?1:2):2;
  const weight=acting||reduce.matches||ChurchArc.held(u)?0:[0,1,0,-1][Math.floor((clock+Math.max(0,CORE.indexOf(u.id))*.17)/.52)%4],b=m.bounds[frame];
  const l=pose.mirror?b.right:b.left,r=pose.mirror?b.left:b.right;
  const x=Math.max(4+l,Math.min(636-r,v.x+pose.dx+weight)),y=v.y+pose.dy+(weight?-1:0);
  Native.blit(m.atlas,Math.round(x-m.cell/2),Math.round(y-(m.cell-1)),frame*m.cell,m.row*m.cell,m.cell,m.cell,u.flash>0&&!reduce.matches?166:255,false,!!pose.mirror);return true;
 }
 function fallen(u,extra,v=battlePosition(u)){
  if(!battle||CORE.includes(u.id)||u.hp!==0||extra?.proneRow!==undefined||extra?.downIdleAlpha!==undefined)return false;
  if(u.id==='viggo'){
   Native.blit('combatants',Math.round(v.x-64),Math.round(v.y-128),256,1024,128,128,64);return true;
  }
  const model=extra||(u.id==='cultist'?{atlas:'combatants',row:6,cell:128}:null);if(!model)return false;
  const cell=model.cell||128;
  Native.blit(model.atlas,Math.round(v.x-cell/2),Math.round(v.y-cell),0,model.row*cell,cell,cell,64);return true;
 }
 function world(u){
  if(u.id!=='viggo'||!(u.hp===0||u.pose==='prone'))return false;
  const m=NATIVE_ART.parityArt?.viggoWorld;if(!m)return false;
  Native.blit(m.atlas,Math.round(u.x-(m.width+m.cell)/2),Math.round(u.y+40-m.cell/2),0,0,m.cell,m.cell,Math.round((u.opacity??(u.pose==='prone'?1:.65))*255));return true;
 }
 return Object.freeze({actor,fallen,world,enlarged,storyCast});
})();
