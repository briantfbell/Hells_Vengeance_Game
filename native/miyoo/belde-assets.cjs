'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:48,module:'Belde',source:'belde.js',actors:['yunero'],worldHeights:{yunero:69},worldOnly:['yunero'],
  register:true,title:'BELDE',previous:'paleBallComplete',started:'beldeReached',complete:'beldeComplete',
  flags:['beldeTriviaFirst','beldeTriviaSecond','beldeTriviaWon'],completeRequires:['beldeTriviaWon'],
  requires:{beldeWatchSeen:['beldeReached'],beldeLiberated:['beldeWatchSeen'],beldeTriviaStarted:['beldeLiberated'],beldeTriviaFirst:['beldeTriviaStarted'],beldeTriviaSecond:['beldeTriviaFirst'],beldeTriviaWon:['beldeTriviaSecond']},
  after:"art.belde_square={nativeScene:'belde_square',width:640,height:400};art['belde-square-liberated-v1.png']={nativeScene:'belde-square-liberated',width:640,height:400};"
 });
 assets.maps['belde-square-liberated']='belde-square-liberated-v1.png';
 const layer=JSON.parse(JSON.stringify(assets.mapLayers.belde_square));layer.foreground='belde-square-liberated-v1.png';
 sandbox.MAP_LAYERS['belde-square-liberated']=layer;assets.mapLayers['belde-square-liberated']=layer;
 return runtime;
};
