'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:56,module:'VyreWish',source:'vyre-wish.js',actors:['manticce'],worldHeights:{manticce:59},worldOnly:['manticce'],
  stage:'{cast,castDuration,cot,bobStanding}',register:true,title:'VYRE WISH',previous:'sethicMansionComplete',started:'vyreWishReached',complete:'vyreWishComplete',
  completeRequires:['vyreBobHealed'],requires:{vyreWishGranted:['vyreWishReached'],vyreBobHealed:['vyreWishGranted']},
  after:"art.vyre_wish_room={nativeScene:'vyre_wish_room',width:640,height:400};"
 });
 // Bob's source rise changes height in whole pixels from 30 to 46. Keep these
 // scene-specific poses separate from every earlier Bob model and prone pose.
 const model=sandbox.COMBAT_IDLES.bob,npc=sandbox.FUTURE_NPCS.bob,src=model?.src||npc?.src||npc?.source,frames=model?.frames||[npc?.frame],basis=model?.maxHeight||frames[0]?.h;
 if(!src||!frames[0]||!basis)throw Error('Missing original Bob model for Vyre');
 const name='chapter-56-bob-rise',cell=64,entries=[],heightRows={};
 for(let height=30;height<=46;height++){const row=height-30;heightRows[height]=row;frames.forEach((frame,index)=>entries.push({src,...frame,basis,dx:index*cell,dy:row*cell,size:cell,height}));}
 const proneRow=17,proneHeight=46;entries.push({src,...frames[0],basis,dx:0,dy:proneRow*cell,size:cell,height:proneHeight,rotate:-90});
 assets.extraAtlases.push({name,w:frames.length*cell,h:18*cell,cellHeight:cell,entries});
 const bob={atlas:name,cell,row:heightRows[46],cycle:model?.cycle||[0],frames:frames.length,heightRows,defaultHeight:46,proneRow,proneShiftX:-proneHeight/2};
 nativeArt.npcScenes={...nativeArt.npcScenes,vyre_wish_room:{...nativeArt.npcScenes?.vyre_wish_room,bob}};
 return runtime;
};
