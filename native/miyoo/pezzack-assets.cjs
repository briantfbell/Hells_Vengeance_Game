'use strict';
const fs=require('node:fs'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:52,module:'Pezzack',source:'pezzack.js',actors:[],stage:'{attack,evacuation,evacuationDuration,prisonerStarts}',register:true,title:'PEZZACK DRAGON ATTACK',previous:'rachikanComplete',started:'pezzackReached',complete:'pezzackComplete',completeRequires:['pezzackStrixSeen'],requires:{pezzackManseBurned:['pezzackReached'],pezzackPrisonersFreed:['pezzackManseBurned'],pezzackStrixSeen:['pezzackPrisonersFreed']}});
 const ruined='pezzack-manse-ruined',burned='pezzack-manse-ruined-v1.png';
 assets.maps[ruined]=burned;sandbox.MAP_LAYERS[ruined]={...JSON.parse(JSON.stringify(sandbox.MAP_LAYERS.pezzack_manse)),foreground:burned};assets.mapLayers[ruined]=sandbox.MAP_LAYERS[ruined];
 runtime+='\nart.pezzack_manse={nativeScene:"pezzack_manse",width:640,height:400};art.egorian_hotel_barato={nativeScene:"egorian_hotel_barato",width:640,height:400};art['+JSON.stringify(burned)+']={nativeScene:'+JSON.stringify(ruined)+',width:640,height:400};\n';
 const illustration='transition-pezzack-manse-v1.png',journey='journey-pezzack-manse';assets.maps[journey]=illustration;sandbox.MAP_LAYERS[journey]={foreground:illustration,background:{type:'solid',color:'#14141b'}};assets.mapLayers[journey]=sandbox.MAP_LAYERS[journey];nativeArt.journeyMaps={...nativeArt.journeyMaps,[illustration]:journey};
 // At the 60px display width, the seventeen angle samples stay within a quarter pixel.
 for(const [src,name,widths,angles,cell]of [['pezzack-blue-dragon-v1.png','chapter-52-blue-dragon',[167],[0],192],['pezzack-strix-flight-v1.png','chapter-52-strix-flight',[60,56,52],Array.from({length:17},(_,i)=>(i-8)*.09/8),64]]){
  const png=fs.readFileSync(path.join(root,'art-test',src)),width=png.readUInt32BE(16),height=png.readUInt32BE(20),entries=[];if(png[25]!==6)throw Error('Original flyer must retain transparent RGBA source: '+src);
  widths.forEach((w,row)=>angles.forEach((angle,col)=>entries.push({src,x:0,y:0,w:width,h:height,basis:height,dx:col*cell,dy:row*cell,size:cell,height:Math.round(w*height/width),targetWidth:w,centered:true,rotate:angle*180/Math.PI})));
  assets.extraAtlases.push({name,w:cell*angles.length,h:cell*widths.length,cellHeight:cell,entries});
  runtime+='\nart['+JSON.stringify(src)+']='+JSON.stringify({width,height,nativeFlyer:{atlas:name,cell,widths,angles}})+';\n';
 }
 return runtime;
};
