'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),acorn=require('acorn');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');
 const last=read('last-stand-chapter.js').replace('return {tavernPose,jailPose','return {nativeStage:()=>({tavernBeat,jailBeat,panDuration,captureDuration,breakoutDuration,rideDuration,stocks}),tavernPose,jailPose');
 const debts=read('debts-rumors-chapter.js').replace('return {install,load,goal','return {nativeStage:()=>({breach,breachDuration,door}),install,load,goal');
 vm.runInContext(last+'\nLastStand.install();\n'+debts+'\nDebtsRumors.install();\n'+read('movement-frames.js'),sandbox);
 Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 const ids=['bolgart','bolgart_wereboar','riley','gerya','ingoe'],world=[],combat=[],props=[],mounted=[];
 ids.forEach((id,row)=>{
  const m=sandbox.COMBAT_IDLES[id],n=sandbox.LORE_CAST[id]||sandbox.FUTURE_NPCS[id],src=m?.src||n?.src||n?.source,frames=m?.frames||[n?.frame];if(!src||!frames[0])throw Error('Missing chapter4 actor '+id);
  nativeArt.npcs[id]={atlas:'chapter-4-world',row,cycle:m?.cycle||[0],frames:frames.length};
  for(let col=0;col<3;col++){const f=frames[col%frames.length];world.push({src,...f,basis:m?.maxHeight||f.h,dx:col*64,dy:row*64,size:64,height:id==='bolgart_wereboar'?64:55});}
  if(id==='bolgart'){nativeArt.npcs[id].proneRow=ids.length;world.push({src,...frames[0],basis:m?.maxHeight||frames[0].h,rotate:-90,dx:0,dy:ids.length*64,size:64,height:45});}
  if(id.startsWith('bolgart')){const r=id==='bolgart'?0:1;nativeArt.enemies[id]={atlas:'chapter-4-combat',row:r};nativeArt.idleCycles[id]=m?.cycle||[0];for(let col=0;col<3;col++){const f=frames[col%frames.length];combat.push({src,...f,basis:m?.maxHeight||f.h,dx:col*128,dy:r*128,size:128,height:id.endsWith('wereboar')?120:110});}}
 });
 props.push({src:'bolgart-stocks-v1.png',x:104,y:137,w:1046,h:1100,basis:1100,dx:0,dy:0,size:128,height:74});
 const ride=sandbox.MOVEMENT_FRAMES['mounted-freya-v1.png'][0];ride.frames.forEach((f,col)=>mounted.push({src:'mounted-freya-v1.png',...f,basis:ride.maxHeight,dx:col*256,dy:0,size:256,height:88}));nativeArt.mountedFrames=ride.frames.length;
 assets.extraAtlases.push({name:'chapter-4-world',w:192,h:(ids.length+1)*64,cellHeight:64,entries:world},{name:'chapter-4-combat',w:384,h:256,cellHeight:128,entries:combat},{name:'chapter-4-props',w:128,h:128,cellHeight:128,entries:props},{name:'chapter-4-mounted',w:ride.frames.length*256,h:128,cellHeight:128,entries:mounted});
 const polish=read('presentation-polish.js');let pages;const funcs={};function walk(n){if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id?.name==='decreePages')pages=n.init;if(n.type==='FunctionDeclaration'&&['decree','hospiceLetter'].includes(n.id?.name))funcs[n.id.name]=n;for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);}walk(acorn.parse(polish,{ecmaVersion:'latest'}));if(!pages||Object.keys(funcs).length!==2)throw Error('Review parchment source');
 const documents='\nconst decreePages='+polish.slice(pages.start,pages.end)+';\n'+Object.values(funcs).map(n=>polish.slice(n.start,n.end)).join('\n')+'\nwindow.PresentationPolish={decree,hospiceLetter};\n';
 return '\n'+last+'\nLastStand.install();\n'+debts+'\nDebtsRumors.install();\n'+documents;
};
