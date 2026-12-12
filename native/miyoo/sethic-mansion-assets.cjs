'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const noble=nativeArt.npcs.sethic;if(!noble)throw Error('Missing original noble Sethic world model');
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:55,module:'SethicMansion',source:'sethic-mansion.js',actors:['sethic'],register:true,title:'SETHIC MANSION',previous:'bellflowerBarnComplete',started:'sethicMansionReached',complete:'sethicMansionComplete',completeRequires:['sethicMansionBound'],requires:{sethicMansionGuardsDown:['sethicMansionReached'],sethicMansionCellarEntered:['sethicMansionGuardsDown'],sethicMansionBobFreed:['sethicMansionCellarEntered'],sethicMansionWaited:['sethicMansionBobFreed'],sethicMansionSethicDown:['sethicMansionWaited'],sethicMansionBound:['sethicMansionSethicDown']}});
 // Browser drawNPC uses FUTURE_NPCS in the world; the trickster sheet is combat art.
 nativeArt.npcs.sethic=noble;assets.extraAtlases=assets.extraAtlases.filter(a=>!a.name.startsWith('chapter-55-world-'));
 const name='chapter-55-mansion-world',cell=128,entries=[],models={};
 for(const [row,id,height]of [[0,'egorian_bodyguard',58],[1,'sethic',59],[2,'bob',45]]){const m=sandbox.FUTURE_NPCS[id],f=m?.frame,src=m?.source;if(!src?.endsWith('.png')||!f)throw Error('Missing original mansion world frame '+id);const entry={src,...f,anchorX:f.x+f.w/2,basis:f.h,dx:0,dy:row*cell,size:cell,height,targetWidth:Math.round(height*f.w/f.h)};entries.push(entry);models[id]={atlas:name,row,cell,cycle:[0],frames:1,sourceHeight:height};
  if(id==='bob'){
   entries.push(sandbox.fallenCell(id,0,4*cell,cell));
   Object.assign(models[id],{proneRow:4,proneShiftX:-sandbox.fallenPose(id,false).width/2});
  }else if(id==='sethic'){
   entries.push({...entry,dy:3*cell,rotate:-90,rotateBottom:true,rotateInset:cell/2-1});
   Object.assign(models[id],{proneRow:3,proneAtFeet:true,proneInset:cell/2-1});
  }
 }
 assets.extraAtlases.push({name,w:cell,h:cell*5,cellHeight:cell,entries});
 nativeArt.npcScenes={...nativeArt.npcScenes,egorian_sethic_mansion:{...nativeArt.npcScenes?.egorian_sethic_mansion,sethic:models.sethic,egorian_bodyguard:models.egorian_bodyguard},egorian_sethic_cellar:{...nativeArt.npcScenes?.egorian_sethic_cellar,bob:models.bob}};
 // Source renderBattle fades a defeated enemy idle (.22 * .25), then the world poses him prone.
 nativeArt.enemies.sethic.downIdleAlpha=Math.round(.22*.25*255);
 const fx=sandbox.COMBAT_ART_FRAMES['spell-effects-v1.png'][2],atlas='chapter-55-combat-arcane-bolt';assets.extraAtlases.push({name:atlas,w:1024,h:128,cellHeight:128,entries:fx.frames.map((f,i)=>({src:'spell-effects-v1.png',...f,basis:f.h,dx:i*128,dy:0,size:128,height:108,targetWidth:108,centered:true}))});nativeArt.arcaneBolt={atlas,cell:128,size:108};
 return runtime;
};
