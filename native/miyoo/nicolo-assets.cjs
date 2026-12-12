'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:46,module:'NicoloArc',source:'nicolo-arc.js',actors:['nicolo','gray_man'],worldHeights:{nicolo:57,gray_man:53},worldOnly:['nicolo'],stage:'{ambushRevealEpoch,ready,strike}',register:true,title:'NICOLO AMBUSH',previous:'sethicFinanceComplete',started:'nicoloLaneReached',complete:'nicoloRescueComplete',completeRequires:['nicoloChecked'],requires:{nicoloAmbushed:['nicoloLaneReached'],nicoloGrayMenDriven:['nicoloAmbushed'],nicoloChecked:['nicoloGrayMenDriven']}});
 const {ready,strike}=sandbox.NicoloArc.nativeStage(),src=sandbox.FUTURE_NPCS.nicolo.source,name='chapter-46-combat-nicolo-support',scale=64/ready.h,frames=[],entries=[];
 for(const [i,f]of [ready,strike].entries()){
  const width=Math.round(f.w*scale),height=Math.round(f.h*scale);
  entries.push({src,...f,basis:ready.h,dx:i*128,dy:0,size:128,height:64,targetWidth:width,centered:true});
  frames.push({...f,nativeWidth:width,nativeHeight:height,nativeShiftY:-81});
 }
 assets.extraAtlases.push({name,w:256,h:128,cellHeight:128,entries});
 nativeArt.supportLabels={...nativeArt.supportLabels,nicolo_gray_men:[[188,74,'NICOLO']]};
 return runtime+'\nart['+JSON.stringify(src)+']='+JSON.stringify({nativeAtlas:name,nativeCell:128,nativeColumns:2,nativeFrames:frames})+';\n';
};
