'use strict';
exports.extend=(...args)=>require('./story-assets.cjs').extend(...args,{
 chapter:49,module:'HinjiTavern',source:'hinji-tavern.js',actors:['titus_vel'],worldHeights:{titus_vel:62},worldOnly:['titus_vel'],
 stage:'{escort,escortDuration,barGuest,watchman}',register:true,title:'HINJI TAVERN',previous:'beldeComplete',started:'hinjiTavernReached',complete:'hinjiTavernArrested',
 completeRequires:['hinjiTavernToast'],requires:{hinjiTavernToast:['hinjiTavernReached']}
});
