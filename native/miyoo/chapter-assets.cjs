'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');
 for(const f of ['next-npcs.js','future-npcs.js','lore-cast.js','map-layers.js','rachikan.js']) vm.runInContext(read(f),sandbox,{filename:f});
 const chapter=read('next-chapter.js').replace('return {install,load:loadImages', 'return {nativeStage:()=>({approach,tanneryBeat,bathAmbush,scoutTiming,vat,scoutYard}),install,load:loadImages');
 if(chapter===read('next-chapter.js'))throw Error('Review NextChapter export adapter');
 vm.runInContext(chapter+'\nNextChapter.install();',sandbox);
 Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));
 assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 const npcIds=['western_star_mildred','western_star_captain','western_star_boarder','cimri','owner','farmer','dog','krenshar','spirit'];
 nativeArt.npcs={};nativeArt.enemies={};assets.extraAtlases=[];
 const world=[],combat=[];
 for(const [row,id] of npcIds.entries()){
  const m=sandbox.COMBAT_IDLES[id],n=sandbox.LORE_CAST[id]||sandbox.FUTURE_NPCS[id];
  const src=m?.src||n?.src||(n?.source?.endsWith('.png')?n.source:null)||'longacre-cast.png';
  const frames=m?.frames||[n?.frame||sandbox.NEXT_NPCS[id]];
  if(!frames[0])throw Error('Missing native NPC '+id);
  nativeArt.npcs[id]={atlas:'chapter-2-world',row,cycle:m?.cycle||[0],frames:frames.length};
  for(let col=0;col<3;col++){
   let f=frames[col%frames.length];
   // The captain's extended arm crosses the left edge of a centered stance.
   if(id==='western_star_captain'&&col===1)f={...f,anchorX:f.x+f.w/2};
   world.push({src,...f,basis:m?.maxHeight||f.h,dx:col*64,dy:row*64,size:64,height:['dog','krenshar'].includes(id)?35:55});
  }
  if(['western_star_captain','western_star_boarder'].includes(id)){
   const r=Object.keys(nativeArt.enemies).length;
   nativeArt.enemies[id]={atlas:'chapter-2-combat',row:r,attackFrames:!!m.attackFrames};
   nativeArt.idleCycles[id]=m.cycle||[0,1,0,2];
   for(let col=0;col<3;col++){
    const f=m.frames[col],anchorX=id==='western_star_captain'&&col===1?f.x+f.w/2:f.anchorX;
    combat.push({src,...f,anchorX,basis:m.maxHeight,dx:col*128,dy:r*128,size:128,height:110});
   }
  }
 }
 const shipFrames=[];
 for(let i=0;i<12;i++){const p=i/11;shipFrames.push({src:'western-star-pursuing-sloop-v1.png',x:105,y:48,w:1347,h:914,basis:914,dx:(i%4)*208,dy:Math.floor(i/4)*160,size:208,height:(68+128*p)*914/1347,cellHeight:160});}
 assets.extraAtlases.push({name:'chapter-2-scene',w:832,h:480,cellHeight:160,entries:shipFrames});
 nativeArt.pursuer={atlas:'chapter-2-scene',frames:12};
 const barrow=fs.readFileSync(path.join(root,'art-test/tannery-wheelbarrow-v1.png'));
 world.push({src:'tannery-wheelbarrow-v1.png',x:0,y:0,w:barrow.readUInt32BE(16),h:barrow.readUInt32BE(20),basis:barrow.readUInt32BE(20),dx:192,dy:192,size:64,height:24,centered:true});
 const captainPose=sandbox.COMBAT_IDLES.western_star_captain;world.push({src:captainPose.src,...captainPose.frames[0],basis:captainPose.maxHeight,dx:0,dy:npcIds.length*64,size:64,height:45,rotate:-90});nativeArt.npcs.western_star_captain.proneRow=npcIds.length;
 assets.extraAtlases.push({name:'chapter-2-world',w:448,h:(npcIds.length+1)*64,cellHeight:64,entries:world},{name:'chapter-2-combat',w:384,h:256,cellHeight:128,entries:combat});
 return '\nconst COMBAT_IDLES='+JSON.stringify(sandbox.COMBAT_IDLES)+',FUTURE_NPCS='+JSON.stringify(sandbox.FUTURE_NPCS)+',DIALOGUE_FACE_CROPS={},MAP_LAYERS={western_star:{}},art={};\n'+read('rachikan.js')+'\n'+chapter+'\nObject.assign(window,{COMBAT_IDLES,FUTURE_NPCS,DIALOGUE_FACE_CROPS,MAP_LAYERS});NextChapter.install();\n';
};
