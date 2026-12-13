'use strict';
const fs=require('node:fs'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:54,module:'BellflowerBarn',source:'bellflower-barn.js',actors:[],stage:'{siege,collapseAt,escapeRoutes}',
  register:true,title:'BELLFLOWER BARN',previous:'bellflowerBargeComplete',started:'bellflowerBarnReached',complete:'bellflowerBarnComplete',
  completeRequires:['bellflowerBarnLeveled'],requires:{bellflowerBarnScouted:['bellflowerBarnReached'],bellflowerBarnLeveled:['bellflowerBarnScouted']}
 });
 const yard='egorian_bellflower_barn',ruined='bellflower-barn-ruined-v1.png',ruins='bellflower-barn-ruined';
 assets.maps[ruins]=ruined;const layer=JSON.parse(JSON.stringify(assets.mapLayers[yard]));layer.foreground=ruined;sandbox.MAP_LAYERS[ruins]=layer;assets.mapLayers[ruins]=layer;
 runtime+='\nart.'+yard+'={nativeScene:'+JSON.stringify(yard)+',width:640,height:400};art['+JSON.stringify(ruined)+']={nativeScene:'+JSON.stringify(ruins)+',width:640,height:400};\n';
 // Seventeen one-degree tilt samples in each direction of facing, about the feet.
 // The 2,720 x 320 atlas adds about 2.6 MB while the world scene is active.
 const src='bellflower-earth-elemental-v1.png',png=fs.readFileSync(path.join(root,'art-test',src)),w=png.readUInt32BE(16),h=png.readUInt32BE(20),width=112,height=h*width/w,cell=160,count=17,step=.018,min=-.144,entries=[];
 // Turning about the feet can put a lower corner below the original baseline.
 // Reserve room inside each cell and restore the pivot when drawing the frame.
 const rotateInset=Math.ceil(width/2*Math.sin(-min));
 for(const flip of [false,true])for(let i=0;i<count;i++)entries.push({src,x:0,y:0,w,h,anchorX:w/2,anchorY:h,basis:h,dx:i*cell,dy:(flip?1:0)*cell,size:cell,height,targetWidth:width,rotate:(min+i*step)*180/Math.PI,rotateBottom:true,rotateInset,flipLocal:flip});
 const atlas='chapter-54-earth-world';assets.extraAtlases.push({name:atlas,w:count*cell,h:cell*2,cellHeight:cell,entries});
 runtime+='art['+JSON.stringify(src)+']='+JSON.stringify({width:w,height:h,nativeTransformAtlas:atlas,nativeRotateInset:rotateInset,nativeCell:cell,nativeColumns:count,nativeWidth:width,nativeHeight:height,nativeAngleMin:min,nativeAngleStep:step,nativeAngleCount:count})+';\n';
 // Barn escapees are smaller than the barge's 39-pixel rescuers; retain both.
 const model=sandbox.COMBAT_IDLES.bellflower_boarder;if(!model)throw Error('Missing original Bellflower rescuer model');const agent='chapter-54-agents-world';
 assets.extraAtlases.push({name:agent,w:192,h:64,cellHeight:64,entries:model.frames.map((f,i)=>({src:model.src,...f,basis:model.maxHeight,dx:i*64,dy:0,size:64,height:34}))});
 nativeArt.bellflowerBarnAgent={atlas:agent,row:0,cell:64,cycle:model.cycle,frames:model.frames.length};
 return runtime;
};
