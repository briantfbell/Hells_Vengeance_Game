'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:61,module:'DarkRain',source:'darkrain.js',actors:['wight_mother','darkrain_bear'],worldHeights:{wight_mother:67,darkrain_bear:63},worldOnly:['wight_mother'],combatHeights:{darkrain_bear:104},
  register:true,title:'DARK RAIN',previous:'tathlumHuntComplete',started:'darkrainReached',complete:'darkrainInsideSkull',completeRequires:['darkrainSkullSeen'],
  requires:{darkrainPact:['darkrainReached'],darkrainSlopeReached:['darkrainPact'],darkrainColdSeen:['darkrainSlopeReached'],darkrainBearWon:['darkrainColdSeen'],darkrainClothed:['darkrainBearWon'],darkrainGiantInspected:['darkrainClothed'],darkrainWightsInspected:['darkrainClothed'],darkrainSkullSeen:['darkrainClothed']},
  after:"art.darkrain_pass={nativeScene:'darkrain_pass',width:640,height:400};art.darkrain_skull_slope={nativeScene:'darkrain_skull_slope',width:640,height:400};art.darkrain_skull_passage={nativeScene:'darkrain_skull_passage',width:640,height:400};"
 });
 const bear=sandbox.fallenNpc('darkrain_bear','chapter-61-bear-world',63);
 nativeArt.npcScenes={...nativeArt.npcScenes,darkrain_skull_slope:{...nativeArt.npcScenes?.darkrain_skull_slope,darkrain_bear:bear}};
 nativeArt.enemies.darkrain_bear.displayHeight=104;
 return runtime;
};
