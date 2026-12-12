'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:61,module:'DarkRain',source:'darkrain.js',actors:['wight_mother','darkrain_bear'],worldHeights:{wight_mother:67,darkrain_bear:63},worldOnly:['wight_mother'],combatHeights:{darkrain_bear:104},
  register:true,title:'DARK RAIN',previous:'tathlumHuntComplete',started:'darkrainReached',complete:'darkrainInsideSkull',completeRequires:['darkrainSkullSeen'],
  requires:{darkrainPact:['darkrainReached'],darkrainSlopeReached:['darkrainPact'],darkrainColdSeen:['darkrainSlopeReached'],darkrainBearWon:['darkrainColdSeen'],darkrainClothed:['darkrainBearWon'],darkrainGiantInspected:['darkrainClothed'],darkrainWightsInspected:['darkrainClothed'],darkrainSkullSeen:['darkrainClothed']},
  after:"art.darkrain_pass={nativeScene:'darkrain_pass',width:640,height:400};art.darkrain_skull_slope={nativeScene:'darkrain_skull_slope',width:640,height:400};art.darkrain_skull_passage={nativeScene:'darkrain_skull_passage',width:640,height:400};"
 });
 // World drawNPC uses the static FUTURE frame, including the full 63px carcass
 // rotated about its feet. Combat retains the three source idle/attack frames.
 const npc=sandbox.FUTURE_NPCS.darkrain_bear,frame=npc?.frame;if(!npc?.source||!frame)throw Error('Missing original dire bear world frame');
 const atlas='chapter-61-bear-world',cell=128,height=63,entry={src:npc.source,...frame,anchorX:frame.x+frame.w/2,basis:frame.h,dx:0,dy:0,size:cell,height,targetWidth:Math.round(height*frame.w/frame.h)};
 assets.extraAtlases.push({name:atlas,w:cell,h:cell*2,cellHeight:cell,entries:[entry,{...entry,dy:cell,rotate:-90,rotateBottom:true,rotateInset:cell/2-1}]});
 nativeArt.npcScenes={...nativeArt.npcScenes,darkrain_skull_slope:{...nativeArt.npcScenes?.darkrain_skull_slope,darkrain_bear:{atlas,row:0,cell,cycle:[0],frames:1,proneRow:1,proneAtFeet:true,proneInset:cell/2-1,sourceHeight:63}}};
 nativeArt.enemies.darkrain_bear.displayHeight=104;
 return runtime;
};
