'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:57,module:'BarrowTrail',source:'barrow-trail.js',actors:['barrow_druid'],worldHeights:{barrow_druid:58},
  register:true,title:'BARROWOOD TRAIL',previous:'vyreWishComplete',started:'barrowRoadReached',complete:'barrowTrailComplete',
  completeRequires:['barrowGuardiansDefeated'],requires:{barrowScoutsDefeated:['barrowRoadReached'],barrowGroveReached:['barrowRoadReached'],barrowGuardiansDefeated:['barrowGroveReached']},
  fields:{barrowStones:{type:'integer',min:0,max:14,requires:'barrowRoadReached'}}
 });
 const crop={x:211,y:61,w:560,h:1390},name='chapter-57-stones-world',frames=[],entries=[];
 for(const [i,height]of [40,45,50].entries()){const width=Math.round(height*.43);entries.push({src:'barrow-standing-stone-v1.png',...crop,basis:crop.h,dx:i*64,dy:0,size:64,height,targetWidth:width,centered:true});frames.push({...crop,nativeWidth:width,nativeHeight:height});}
 assets.extraAtlases.push({name,w:192,h:64,cellHeight:64,entries});runtime+='\nart["barrow-standing-stone-v1.png"]='+JSON.stringify({nativeAtlas:name,nativeCell:64,nativeColumns:3,nativeFrames:frames})+';\n';
 // Preserve the heights in this source without changing earlier guard/paladin art.
 for(const [id,height,scene]of [['kantaria_guard',52,'barrow_road'],['fastness_paladin',58,'barrow_grove']]){
  const m=sandbox.COMBAT_IDLES[id];if(!m?.frames?.length)throw Error('Missing original trail model '+id);const ratio=Math.max(...m.frames.map(f=>2*Math.max(f.anchorX-f.x,f.x+f.w-f.anchorX)))/m.maxHeight,cell=Math.max(64,Math.ceil(Math.max(height,height*ratio)/64)*64),atlas='chapter-57-'+id+'-world';
  assets.extraAtlases.push({name:atlas,w:cell*3,h:cell,cellHeight:cell,entries:m.frames.map((f,i)=>({src:m.src,...f,basis:m.maxHeight,dx:i*cell,dy:0,size:cell,height}))});
  nativeArt.npcScenes={...nativeArt.npcScenes,[scene]:{...nativeArt.npcScenes?.[scene],[id]:{atlas,row:0,cell,cycle:m.cycle||[0],frames:m.frames.length}}};
 }
 return runtime;
};
