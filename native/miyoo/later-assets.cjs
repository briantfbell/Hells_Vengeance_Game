'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');
 const chapter=read('next-arc.js').replace('return {install,load,objective','return {nativeStage:()=>({sermonStage,deputyApproach,compactStage,hellstone,curtainDuration}),install,load,objective');
 if(chapter===read('next-arc.js'))throw Error('Review NextArc export adapter');
 vm.runInContext(chapter+'\nNextArc.install();',sandbox);vm.runInContext(read('extra-citizen-frames.js'),sandbox);
 Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 const ids=['rhona','allamar','twin1','twin2','deputy1','deputy2','deputy3','deputy4','fex','razelago_revealed','scarlet_servant','scarlet_sentry'];
 const world=[],combat=[],props=[];
 for(const [row,id] of ids.entries()){
  const m=sandbox.COMBAT_IDLES[id],n=sandbox.LORE_CAST[id]||sandbox.FUTURE_NPCS[id]||sandbox.QUESTGIVER_MODELS[id];
  const src=m?.src||n?.src||(n?.source?.endsWith('.png')?n.source:null),frames=m?.frames||[n?.frame];
  if(!src||!frames[0])throw Error('Missing chapter3 NPC '+id);
  nativeArt.npcs[id]={atlas:'chapter-3-world',row,cycle:m?.cycle||[0],frames:frames.length};
  for(let col=0;col<3;col++){const f=frames[col%frames.length];world.push({src,...f,basis:m?.maxHeight||f.h,dx:col*64,dy:row*64,size:64,height:id==='fex'?62:55});}
  if(id.startsWith('deputy')){
   const r=Object.keys(nativeArt.enemies).filter(k=>k.startsWith('deputy')).length;nativeArt.enemies[id]={atlas:'chapter-3-combat',row:r};nativeArt.idleCycles[id]=m?.cycle||[0];
   for(let col=0;col<3;col++){const f=frames[col%frames.length];combat.push({src,...f,basis:m?.maxHeight||f.h,dx:col*128,dy:r*128,size:128,height:110});}
  }
 }
 const citizens=[...vm.runInContext('CITIZEN_FRAMES',sandbox),...sandbox.EXTRA_CITIZEN_FRAMES],crowd=[];
 citizens.forEach((m,row)=>m.frames.forEach((f,col)=>crowd.push({src:row<4?'townsfolk-sheet-v1.png':'townsfolk-sheet-v2.png',...f,basis:m.maxHeight,dx:col*64,dy:row*64,size:64,height:43})));
 for(const [i,src] of ['longacre-angel-knight-helm-v1.png','scarlet-manor-hellstone-v1.png','scarlet-manor-curtain-v1.png'].entries()){
  const png=fs.readFileSync(path.join(root,'art-test',src));props.push({src,x:0,y:0,w:png.readUInt32BE(16),h:png.readUInt32BE(20),basis:png.readUInt32BE(20),dx:i*128,dy:0,size:128,height:i===0?25:i===1?32:79,centered:true,cellHeight:96});
 }
 assets.extraAtlases.push({name:'chapter-3-world',w:192,h:ids.length*64,cellHeight:64,entries:world},{name:'chapter-3-combat',w:384,h:512,cellHeight:128,entries:combat},{name:'chapter-3-props',w:384,h:96,cellHeight:96,entries:props},{name:'citizen-world',w:320,h:512,cellHeight:64,entries:crowd});
 // Reese joins the existing party atlas without shifting the opening's NPC rows.
 const m=sandbox.PARTY_FRAMES.reese;nativeArt.partyRows={...Object.fromEntries(sandbox.data.roster.map((id,i)=>[id,i])),reese:6};nativeArt.partyCombat={...Object.fromEntries(sandbox.data.roster.map((id,i)=>[id,i])),reese:9};nativeArt.walkCycles.reese=m.walkCycle;nativeArt.idleCycles.reese=sandbox.COMBAT_IDLES.reese.cycle;
 for(let dir=0;dir<4;dir++)for(let col=0;col<4;col++){const facing=dir===0?2:dir===1?0:1,f=col===3?m.oppositeStep.frames[facing]:m.frames[facing*3+col];assets.walking.push({src:col===3?m.oppositeStep.src:m.src||'reese-sheet.png',...f,basis:f.scaleBasis||m.maxHeight,dx:(dir*4+col)*64,dy:384,size:64,height:55,flip:dir===2});}
 const idle=sandbox.COMBAT_IDLES.reese;for(let col=0;col<3;col++)assets.combat.push({src:idle.src,...idle.frames[col],basis:idle.maxHeight,dx:col*128,dy:1152,size:128,height:110});
 assets.combat.push(sandbox.fallenCell('reese',0,1280,128,true));
 const attack=sandbox.COMBAT_ART_FRAMES['reese-early-sheet-v1.png'][0],left=[];
 for(const [col,f] of attack.frames.entries()){
  const frame={src:'reese-early-sheet-v1.png',...f,basis:attack.maxHeight,anchorBottom:true,dx:col*128,dy:1024,size:128,height:110};
  assets.actions.push(frame);
  left.push({...frame,dy:0,flip:true});
 }
 assets.extraAtlases.push({name:'reese-left-actions',w:384,h:128,cellHeight:128,entries:left});
 return '\n'+chapter+'\nNextArc.install();\n';
};
