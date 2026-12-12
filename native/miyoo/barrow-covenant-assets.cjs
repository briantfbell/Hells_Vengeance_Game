'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:58,module:'BarrowCovenant',source:'barrow-covenant.js',actors:['luthon_malix','gorthoklekk','gorthoklekk_fiend'],worldHeights:{luthon_malix:61,gorthoklekk:64,gorthoklekk_fiend:111},worldOnly:['gorthoklekk','gorthoklekk_fiend'],
  stage:'{royalArrival,ritualEffect,jasonRisingEpoch,jasonAtStone,rituals}',register:true,title:'HELL COVENANT',previous:'barrowTrailComplete',started:'covenantReached',complete:'covenantComplete',
  completeRequires:['covenantJasonRaised'],requires:{covenantLoyal:['covenantReached'],covenantBattleWon:['covenantLoyal'],covenantSacrificeMade:['covenantBattleWon'],covenantTrueForm:['covenantSacrificeMade'],covenantClaimed:['covenantTrueForm'],covenantQueenArrived:['covenantClaimed'],covenantJasonRaised:['covenantQueenArrived']},
  after:"art.barrow_covenant={nativeScene:'barrow_covenant',width:640,height:400};"
 });
 // World drawNPC selects FUTURE_NPCS first, including noble Sethic rather than
 // the mansion's trickster combat sheet. Reused global records stay unchanged.
 const atlas='chapter-58-covenant-world',cell=128,entries=[],models={};
 for(const [row,id,height]of [[0,'luthon_malix',61],[1,'fastness_cleric',54],[2,'sethic',54],[3,'bob',46],[4,'abrogail',58],[5,'contessa',58]]){
  const npc=sandbox.FUTURE_NPCS[id]||sandbox.QUESTGIVER_MODELS?.[id],frame=npc?.frame||npc?.frames?.[0],src=npc?.source||npc?.src;if(!src?.endsWith('.png')||!frame)throw Error('Missing original covenant world model '+id);
  const entry={src,...frame,anchorX:frame.x+frame.w/2,basis:frame.h,dx:0,dy:row*cell,size:cell,height,targetWidth:Math.round(height*frame.w/frame.h)};entries.push(entry);models[id]={atlas,row,cell,cycle:[0],frames:1,sourceHeight:height};
  if(id==='sethic'){const proneRow=6;entries.push({...entry,dy:proneRow*cell,rotate:-90,rotateBottom:true,rotateInset:cell/2-1});Object.assign(models[id],{proneRow,proneAtFeet:true,proneInset:cell/2-1});}
 }
 assets.extraAtlases.push({name:atlas,w:cell,h:cell*7,cellHeight:cell,entries});nativeArt.npcScenes={...nativeArt.npcScenes,barrow_covenant:{...nativeArt.npcScenes?.barrow_covenant,...models}};
 nativeArt.enemies.luthon_malix.downIdleAlpha=Math.round(.22*.25*255);
 return runtime;
};
