'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');vm.runInContext(read('fort-cast.js'),sandbox);
 const chapter=read('fort-estazano.js').replace('return {install,load,mapImage','return {nativeStage:()=>({scoutMotion,hammerThrow,tower,foot,lookout,airborne}),install,load,mapImage');vm.runInContext(chapter+'\nFortArc.install();',sandbox);Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 const world=[],large=[],combat=[];const archer=sandbox.COMBAT_IDLES.fort_archer;nativeArt.npcs.fort_archer={atlas:'chapter-9-world',row:0,cycle:archer.cycle,frames:3};archer.frames.forEach((f,col)=>world.push({src:archer.src,...f,basis:archer.maxHeight,dx:col*64,dy:0,size:64,height:44}));
 const ranger=sandbox.COMBAT_IDLES.heist_ranger;world.push({src:ranger.src,...ranger.frames[0],basis:ranger.maxHeight,rotate:-90,dx:0,dy:64,size:64,height:45});Object.assign(nativeArt.npcs.heist_ranger,{proneAtlas:'chapter-9-world',proneRow:1,proneCell:64});
 const m=sandbox.COMBAT_IDLES.manticore,ratio=Math.max(...m.frames.map(f=>f.w))/m.maxHeight,worldCell=Math.max(128,Math.ceil(92*ratio/64)*64),combatCell=Math.max(192,Math.ceil(110*ratio/64)*64);
 nativeArt.npcs.manticore={atlas:'chapter-9-large-world',row:0,cell:worldCell,proneRow:1,cycle:m.cycle,frames:3};nativeArt.enemies.manticore={atlas:'chapter-9-combat',row:0,cell:combatCell,attackFrames:!!m.attackFrames};nativeArt.idleCycles.manticore=m.cycle;
 m.frames.forEach((f,col)=>{large.push({src:m.src,...f,basis:m.maxHeight,dx:col*worldCell,dy:0,size:worldCell,height:92});combat.push({src:m.src,...f,basis:m.maxHeight,dx:col*combatCell,dy:0,size:combatCell,height:110});});
 large.push(sandbox.fallenCell('manticore',0,worldCell,worldCell));
 sandbox.fallenAdversary('manticore',nativeArt.enemies.manticore);
 assets.extraAtlases.push({name:'chapter-9-world',w:192,h:128,cellHeight:64,entries:world},{name:'chapter-9-large-world',w:worldCell*3,h:worldCell*2,cellHeight:worldCell,entries:large},{name:'chapter-9-combat',w:combatCell*3,h:combatCell,cellHeight:combatCell,entries:combat});
 return '\n'+read('fort-cast.js')+'\n'+chapter+'\nFortArc.install();\n';
};
