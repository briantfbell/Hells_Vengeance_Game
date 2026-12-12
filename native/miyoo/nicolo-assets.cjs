'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:46,module:'NicoloArc',source:'nicolo-arc.js',actors:['nicolo','gray_man'],worldHeights:{nicolo:57,gray_man:53},worldOnly:['nicolo'],stage:'{ambushRevealEpoch,ready,strike}',register:true,title:'NICOLO AMBUSH',previous:'sethicFinanceComplete',started:'nicoloLaneReached',complete:'nicoloRescueComplete',completeRequires:['nicoloChecked'],requires:{nicoloAmbushed:['nicoloLaneReached'],nicoloGrayMenDriven:['nicoloAmbushed'],nicoloChecked:['nicoloGrayMenDriven']}});
 const {ready,strike}=sandbox.NicoloArc.nativeStage(),src=sandbox.FUTURE_NPCS.nicolo.source,name='chapter-46-combat-nicolo-support',scale=64/ready.h,frames=[],entries=[];
 // The three Gray Men share Nicolo's atlas. His standing and lunge
 // frames keep the same centers in the final two cells.
 const cell=96,columns=5;
 for(const [i,f]of [ready,strike].entries()){
  const width=Math.round(f.w*scale),height=Math.round(f.h*scale),index=i+3;
  // Preserve the lunge's original sampling row in the smaller cell.
  const dy=i===1?(128-cell)/2:0;
  entries.push({src,...f,basis:ready.h,dx:index*cell,dy,size:cell,height:64,targetWidth:width,centered:true});
  frames.push({...f,nativeWidth:width,nativeHeight:height,nativeShiftY:-81-dy,nativeIndex:index});
 }
 assets.extraAtlases.push({name,w:columns*cell,h:cell,cellHeight:cell,entries});
 nativeArt.supportLabels={...nativeArt.supportLabels,nicolo_gray_men:[[188,74,'NICOLO']]};
 return runtime+'\nart['+JSON.stringify(src)+']='+JSON.stringify({nativeAtlas:name,nativeCell:cell,nativeColumns:columns,nativeFrames:frames})+';\n';
};
