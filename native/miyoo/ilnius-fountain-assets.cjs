'use strict';
const fs=require('node:fs'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:65,module:'IlniusFountain',source:'ilnius-fountain.js',actors:['ilnius_archon_statue','ilnius_sylvestra'],combatHeights:{ilnius_archon_statue:82,ilnius_sylvestra:104},combatFlip:['ilnius_sylvestra'],
  stage:'{staging,basin,blink,sentries}',register:true,title:'ST ILNIUS',previous:'westcrownDeployed',started:'ilniusForestReached',complete:'ilniusTempleComplete',completeRequires:['ilniusDefiled'],
  requires:{ilniusBruceMet:['ilniusForestReached'],ilniusShrineReached:['ilniusBruceMet'],ilniusStatuesCleared:['ilniusShrineReached'],ilniusWardChecked:['ilniusStatuesCleared'],ilniusTempleReached:['ilniusWardChecked'],ilniusPaladinSlain:['ilniusTempleReached'],ilniusDefiled:['ilniusPaladinSlain']}
 });
 assets.extraAtlases=assets.extraAtlases.filter(a=>!a.name.startsWith('chapter-65-world-'));
 // Source world NPCs use static FUTURE frames, rotated about their feet when down.
 for(const [id,height,displayHeight]of [['ilnius_archon_statue',53,82],['ilnius_sylvestra',60,104]]){
  const n=sandbox.FUTURE_NPCS[id],f=n.frame,cell=192,inset=95,name='chapter-65-'+id+'-world',entry={src:n.source,...f,anchorX:f.x+f.w/2,basis:f.h,dx:0,dy:0,size:cell,height,targetWidth:Math.round(height*f.w/f.h)};
  assets.extraAtlases.push({name,w:cell,h:cell*2,cellHeight:cell,entries:[entry,{...entry,dy:cell,rotate:-90,rotateBottom:true,rotateInset:inset}]});nativeArt.npcs[id]={atlas:name,row:0,cell,cycle:[0],frames:1,proneRow:1,proneAtFeet:true,proneInset:inset,sourceHeight:height};Object.assign(nativeArt.enemies[id],{displayHeight,downIdleAlpha:64});
 }
 const model=sandbox.PARTY_FRAMES.bruce,f=model?.frames?.[6];if(!f)throw Error('Missing original Bruce back-facing movement frame');
 const height=65,scale=height/(f.scaleBasis||model.maxHeight),w=Math.round(f.w*scale),h=Math.round(f.h*scale),cell=128,name='chapter-65-combat-bruce-blink',src=model.src||'bruce-sheet.png';
 assets.extraAtlases.push({name,w:cell,h:cell,cellHeight:cell,entries:[{src,...f,basis:f.scaleBasis||model.maxHeight,dx:0,dy:0,size:cell,height,targetWidth:w,centered:true}]});
 const rec={f,scale,w,h,image:{nativeAtlas:name,nativeCell:cell,nativeColumns:1,nativeFrames:[{...f,nativeWidth:w,nativeHeight:h,nativeIndex:0,nativeFlip:false}]}};
 const poses=Array(12).fill(null);poses[8]=rec;nativeArt.sourceActors={...nativeArt.sourceActors,65:{...nativeArt.sourceActors?.[65],bruce:{stillOnly:true,cycle:[0],frames:poses}}};
 const head='parnoneryx-head-v1.png',png=fs.readFileSync(path.join(root,'art-test',head)),width=png.readUInt32BE(16),rawHeight=png.readUInt32BE(20),atlas='chapter-65-head-world';assets.extraAtlases.push({name:atlas,w:64,h:64,cellHeight:64,entries:[{src:head,x:0,y:0,w:width,h:rawHeight,basis:rawHeight,dx:0,dy:0,size:64,height:Math.round(45*rawHeight/width),targetWidth:45,centered:true}]});
 runtime+='\nart['+JSON.stringify(head)+']='+JSON.stringify({width,height:rawHeight,nativeFlyer:{atlas,cell:64,widths:[45],angles:[0]}})+';\n';return runtime;
};
