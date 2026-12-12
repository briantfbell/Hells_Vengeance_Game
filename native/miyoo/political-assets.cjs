'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');
 const chapter=read('political-movement.js').replace('return {drawWatch,drawArrest','return {nativeStage:()=>({mountedStart,gateRush,deputyArrival,arrestBeat,executionArrival,gateRushDuration}),drawWatch,drawArrest');
 vm.runInContext(chapter+'\nPoliticalMovement.install();',sandbox);
 Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 const ids=['ovinnik','bo_gramel','dent_gramel','false_knight','masked_human','masked_halfling','rioter1','rioter2','loyal_deputy','acolyte1','acolyte2'],world=[],combat=[],mounted=[];
 const alias={movementCast:'political-cast-v1.png',ovinnik:'ovinnik-idle-v1.png',authority:'longacre-authority-cast.png'};
 ids.forEach((id,row)=>{
  const m=sandbox.COMBAT_IDLES[id],n=sandbox.FUTURE_NPCS[id],src=m?.src||n?.src||alias[n?.source]||n?.source,frames=m?.frames||[n?.frame];if(!src?.endsWith('.png')||!frames[0])throw Error('Missing chapter6 actor '+id);
  nativeArt.npcs[id]={atlas:'chapter-6-world',row,cycle:m?.cycle||[0],frames:frames.length};
  for(let col=0;col<3;col++){const f=frames[col%frames.length];world.push({src,...f,basis:m?.maxHeight||f.h,dx:col*64,dy:row*64,size:64,height:id==='ovinnik'?32:55});}
  if(['ovinnik','false_knight','rioter1','rioter2'].includes(id)){const r=Object.keys(nativeArt.enemies).filter(k=>['ovinnik','false_knight','rioter1','rioter2'].includes(k)).length;nativeArt.enemies[id]={atlas:'chapter-6-combat',row:r,attackFrames:!!m?.attackFrames};nativeArt.idleCycles[id]=m?.cycle||[0];for(let col=0;col<3;col++){const f=frames[col%frames.length];combat.push({src,...f,basis:m?.maxHeight||f.h,dx:col*128,dy:r*128,size:128,height:110});}}
  if(id==='ovinnik'){nativeArt.npcs[id].proneRow=ids.length;world.push({src,...frames[0],basis:m?.maxHeight||frames[0].h,rotate:-90,dx:0,dy:ids.length*64,size:64,height:32});}
 });
 const cimri=sandbox.COMBAT_IDLES.cimri;world.push({src:cimri.src,...cimri.frames[0],basis:cimri.maxHeight,rotate:-90,dx:0,dy:(ids.length+1)*64,size:64,height:45});Object.assign(nativeArt.npcs.cimri,{proneAtlas:'chapter-6-world',proneRow:ids.length+1});
 const ride=sandbox.MOVEMENT_FRAMES['mounted-freya-v1.png'][0];ride.frames.forEach((f,col)=>mounted.push({src:'mounted-freya-v1.png',...f,basis:ride.maxHeight,dx:col*256,dy:0,size:256,height:100}));
 assets.extraAtlases.push({name:'chapter-6-world',w:192,h:(ids.length+2)*64,cellHeight:64,entries:world},{name:'chapter-6-combat',w:384,h:512,cellHeight:128,entries:combat},{name:'chapter-6-mounted',w:ride.frames.length*256,h:128,cellHeight:128,entries:mounted});
 nativeArt.journeyMaps={'transition-kintargo-safehouse-v1.png':'safehouse','transition-dusk-square-v1.png':'journey-dusk-square'};assets.maps['journey-dusk-square']='transition-dusk-square-v1.png';
 return '\n'+read('movement-frames.js')+'\n'+chapter+'\nPoliticalMovement.install();\n';
};
