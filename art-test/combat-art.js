'use strict';
window.CombatArt=(()=>{
 const sources=['spell-effects-v1.png','attack-freya-v1.png','cast-party-v1.png','attack-party-v1.png','church-weapons-packed-v1.png'];
 async function load(loader){await Promise.all(sources.map(async src=>art[src]=await loader(src)));}
 function phase(a){return reduce.matches?.55:Math.min(1,(performance.now()-a.start)/a.duration);}
 // Three restrained ready poses reuse the approved weapon silhouette; attacks keep their own frames.
 function readyPose(u){if(reduce.matches||hp[u.id]===0||window.ChurchArc?.held(u))return {dx:0,dy:0,tilt:0};const t=Handheld.time(performance.now()/1000),offset=Math.max(0,CORE.indexOf(u.id))*.17,weight=[0,1,0,-1][Math.floor((t+offset)/.52)%4];return {dx:weight,dy:weight? -1:0,tilt:weight*.012};}
 function actor(g,u,v){const a=battle?.animation,acting=a?.actor===u&&['attack','special','mend','dismissal','purge'].includes(a.type),casting=acting&&(['mend','dismissal','purge'].includes(a.type)||a.type==='special'&&['jason','draymus'].includes(u.id));let src,row,index;
  // Jason's generic recovery shows a mace. Return to the equipped stance
  // on contact for ordinary spells as well as Dismissal and Purge.
  const recover=casting&&u.id==='jason'&&phase(a)>=.62;
  const chapterWeapon=({freya:'naginata',jason:'lucerne',jamal:'kukri'})[u.id]===inventory.equipped[u.id];
  const plate=u.id==='freya'?window.EgorianExecution?.freyaCombat():null;
  const model=plate||(chapterWeapon?CHURCH_WEAPON_FRAMES[u.id]:null);
  if(model&&(!casting||recover)){const m=model,p=acting?phase(a):1,f=m.frames[acting?(p<.25?0:p<(casting?.62:.7)?1:2):plate?0:2],im=art[m.src],scale=v.height/m.maxHeight,pose=actionPose(u),idle=acting?{dx:0,dy:0,tilt:0}:readyPose(u);g.save();g.imageSmoothingEnabled=false;
   const back=(f.anchorX-f.x)*scale,front=(f.x+f.w-f.anchorX)*scale;
   const l=pose.mirror?front:back,r=pose.mirror?back:front;
   g.translate(Math.max(4+l,Math.min(636-r,v.x+pose.dx+idle.dx)),v.y+pose.dy+idle.dy);
   if(pose.mirror)g.scale(-1,1);
   g.rotate(pose.tilt+idle.tilt);if(hp[u.id]===0)g.globalAlpha=.25;else if(u.flash>0&&!reduce.matches)g.globalAlpha=.65;(window.PresentationPolish?.draw||function(g,im,f,...d){g.drawImage(im,f.x,f.y,f.w,f.h,...d)})(g,im,f,(f.x-f.anchorX)*scale,(f.y-f.anchorY)*scale,f.w*scale,f.h*scale);g.restore();return true;}
  if(acting){index=reduce.matches?(u.id==='reese'?2:1):phase(a)<.25?0:phase(a)<(u.id==='reese'?.38:casting?.62:.7)?1:2;if(casting){src='cast-party-v1.png';row=u.id==='jason'?0:1;}else if(u.id==='reese'){src='reese-early-sheet-v1.png';row=0;}else if(u.id==='freya'){src='attack-freya-v1.png';row=inventory.equipped.freya==='scimitar'?1:0;}else{src='attack-party-v1.png';row=['jamal','guapo','jason','draymus'].indexOf(u.id);if(row<0)return false;}}
  else if(u.id==='freya'&&inventory.equipped.freya==='scimitar'){src='attack-freya-v1.png';row=1;index=2;}else return false;
  if(acting&&u.id==='jamal'){src=PARTY_FRAMES.jamal.src;row=4;}const meta=COMBAT_ART_FRAMES[src]?.[row],f=meta?.frames[index],im=art[src];if(!f||!im)return false;const scale=v.height/meta.maxHeight,pose=actionPose(u),idle=acting?{dx:0,dy:0,tilt:0}:readyPose(u);g.save();g.imageSmoothingEnabled=false;g.translate(v.x+pose.dx+idle.dx,v.y+pose.dy+idle.dy);
  // Face into the field when a melee attacker stands at the right edge.
  // Reflect around the planted foot, leaving actionPose's travel intact.
  // Draymus holds his dagger through the windup. Turn only his open-hand
  // release. Jason has both hands free for the first two frames.
  const aim=casting&&a.target&&a.target!==u&&(index===1||u.id==='jason'&&index===0);
  const left=aim?battlePosition(a.target).x<v.x:pose.mirror||v.faceLeft;
  if(left)g.scale(-1,1);
  // Skip the lean when casting outwards from the right edge so the hand
  // stays on screen. Reese also keeps a level release.
  if(u.id!=='reese'&&!(aim&&v.faceLeft&&!left))g.rotate(pose.tilt+idle.tilt);
  if(hp[u.id]===0)g.globalAlpha=.25;else if(u.flash>0&&!reduce.matches)g.globalAlpha=.65;(window.PresentationPolish?.draw||function(g,im,f,...d){g.drawImage(im,f.x,f.y,f.w,f.h,...d)})(g,im,f,(f.x-f.anchorX)*scale,(f.y-f.anchorY)*scale,f.w*scale,f.h*scale);g.restore();return true;
 }
 function effect(g,a){if(window.FortArc?.effect?.(g,a))return true; if(window.ArmoryArc?.effect(g,a)||window.ChurchArc?.effect(g,a))return true;const healing=['potion','mend'].includes(a.type),row=healing?1:a.type==='special'&&a.actor.id==='jason'?0:(a.type==='special'&&a.actor.id==='draymus'||a.type==='arcaneBolt')?2:-1;if(row<0)return false;if(!a.hit&&!healing)return true;const to=battlePosition(a.target||a.actor),p=Math.max(0,(phase(a)-.28)/.72),frame=reduce.matches?3:Math.min(7,Math.floor(p*8)),f=COMBAT_ART_FRAMES['spell-effects-v1.png'][row].frames[frame],size=healing?108:a.actor.id==='jason'?120:108;if(phase(a)<.28)return true;g.save();g.imageSmoothingEnabled=false;g.globalAlpha=reduce.matches?.65:a.type==='potion'||a.type==='arcaneBolt'?1:spellBloom(phase(a));g.drawImage(art['spell-effects-v1.png'],f.x,f.y,f.w,f.h,Math.max(4,Math.min(636-size,to.x-size/2)),to.y-to.height*.6-size/2,size,size);g.restore();return true;}
 function impact(g,a) {
  if (!a?.target || !a.hit || reduce.matches || ['potion','mend','guard','smoke','channel'].includes(a.type)) return;
  g.save();
  impactPixels(a,phase(a),battlePosition(a.actor),battlePosition(a.target),(x,y,w,h,color,alpha)=>{
   g.globalAlpha=alpha;
   g.fillStyle=color;
   g.fillRect(x,y,w,h);
  });
  g.restore();
 }
 return {load,actor,effect,impact,phase};
})();
