'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:59,module:'Menador',source:'menador.js',actors:[],register:true,title:'MENADOR',previous:'covenantComplete',started:'menadorBriefed',complete:'menadorComplete',
  completeRequires:['menadorReached'],requires:{menadorReached:['menadorBriefed'],menadorKeepSeen:['menadorReached']},
  after:"art.menador_pass={nativeScene:'menador_pass',width:640,height:400};"
 });
 // The source supplies this illustration directly to journeyCard, outside JOURNEY_ART.
 const illustration='menador-twins-v1.png',journey='journey-menador-twins';assets.maps[journey]=illustration;
 const layer={foreground:illustration,contain:true,background:{type:'solid',color:'#0b1018'}};sandbox.MAP_LAYERS[journey]=layer;assets.mapLayers[journey]=layer;nativeArt.journeyMaps={...nativeArt.journeyMaps,[illustration]:journey};
 // Source drawNPC uses the front Corrine questgiver pose at 58px in this clearing.
 const model=sandbox.QUESTGIVER_MODELS.corrine,frame=model?.frames?.[0];if(!model?.src||!frame)throw Error('Missing original Corrine questgiver model');
 const atlas='chapter-59-corrine-world',cell=64;assets.extraAtlases.push({name:atlas,w:64,h:64,cellHeight:64,entries:[{src:model.src,...frame,basis:frame.h,dx:0,dy:0,size:cell,height:58}]});
 nativeArt.npcScenes={...nativeArt.npcScenes,barrow_covenant:{...nativeArt.npcScenes?.barrow_covenant,corrine:{atlas,row:0,cell,cycle:[0],frames:1}}};
 return runtime;
};
