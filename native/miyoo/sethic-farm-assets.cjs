'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:44,module:'SethicFarm',source:'sethic-farm.js',actors:['devil_hog'],worldHeights:{devil_hog:36},
  stage:'{burn,burnDuration}',register:true,title:'SETHIC FARM',previous:'egorianVasvionChosen',started:'sethicFarmReached',complete:'sethicFarmComplete',
  completeRequires:['sethicFarmDestroyed'],requires:{sethicFarmSurveyed:['sethicFarmReached'],sethicHogsDriven:['sethicFarmSurveyed'],sethicFarmDestroyed:['sethicHogsDriven']},
  after:"art.sethic_devil_hog_farm={nativeScene:'sethic_devil_hog_farm',width:640,height:400};art['sethic-farm-ruins-v1.png']={nativeScene:'sethic-farm-ruins',width:640,height:400};"
 });
 assets.maps['sethic-farm-ruins']='sethic-farm-ruins-v1.png';
 const layer=JSON.parse(JSON.stringify(assets.mapLayers.sethic_devil_hog_farm));
 layer.foreground='sethic-farm-ruins-v1.png';
 sandbox.MAP_LAYERS['sethic-farm-ruins']=layer;
 assets.mapLayers['sethic-farm-ruins']=layer;
 return runtime;
};
