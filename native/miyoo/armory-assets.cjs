'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');vm.runInContext(read('armory-cast.js'),sandbox);
 const chapter=read('armory-jail-chapter.js').replace('return {install,load,mapImage','return {nativeStage:()=>({release,joiningFight,jailBeat,riverEdge,releaseDuration}),install,load,mapImage');
 vm.runInContext(chapter+'\nArmoryArc.install();',sandbox);Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 const ids=['armory_bo','armory_dent','heist_ranger','porch_guard','accuser'],world=[],combat=[];
 ids.forEach((id,row)=>{const m=sandbox.COMBAT_IDLES[id],n=sandbox.FUTURE_NPCS[id],src=m?.src||n?.src||(n?.source==='movementCast'?'political-cast-v1.png':n?.source),frames=m?.frames||[n?.frame];if(!src?.endsWith('.png')||!frames[0])throw Error('Missing armory actor '+id);nativeArt.npcs[id]={atlas:'chapter-8-world',row,cycle:m?.cycle||[0],frames:frames.length};for(let col=0;col<3;col++){const f=frames[col%frames.length];world.push({src,...f,basis:m?.maxHeight||f.h,dx:col*64,dy:row*64,size:64,height:55});}if(id!=='accuser'){nativeArt.enemies[id]={atlas:'chapter-8-combat',row,attackFrames:!!m?.attackFrames};nativeArt.idleCycles[id]=m?.cycle||[0];for(let col=0;col<3;col++){const f=frames[col%frames.length];combat.push({src,...f,basis:m?.maxHeight||f.h,dx:col*128,dy:row*128,size:128,height:110});}}else{nativeArt.npcs[id].proneRow=ids.length;world.push(sandbox.fallenCell(id,0,ids.length*64,64));}});
 assets.extraAtlases.push({name:'chapter-8-world',w:192,h:(ids.length+1)*64,cellHeight:64,entries:world},{name:'chapter-8-combat',w:384,h:512,cellHeight:128,entries:combat});
 // Jail-only cels. Rhona turns toward her niece after the exchange.
 const rhona=sandbox.rhonaPoses(),stitches=[];
 [...rhona,rhona[2],...sandbox.cimriPoses()].forEach((rows,slot)=>sandbox.storyCell(stitches,slot,rows,slot>=3));
 assets.extraAtlases.push({name:'longacre-duel',w:256,h:128,cellHeight:64,entries:[],stitches});
 // Only the burning jail and the recovery at Ash House use this outfit.
 // Stamp the trim at build time. Keep the earlier jailbreak cel intact.
 const {width,height}=sandbox.fallenPose('cimri',false);
 if(width!==54||height!==18)throw Error('Check Cimri’s rescue trim against the new pose');
 const trim=sandbox.cimriRescueTrim().map(([x,y,w,c])=>[32-width/2+x,32-height/2+y,w,c]);
 const rescue={...nativeArt.npcs.cimri,proneTrim:'cimri-rescue'};
 assets.extraAtlases.push({name:rescue.proneTrim,w:64,h:64,cellHeight:64,entries:[],stitches:trim});
 nativeArt.npcScenes??={};
 for(const scene of ['burning_jail','heist_aftermath']){
  (nativeArt.npcScenes[scene]??={}).cimri=rescue;
 }
 return '\n'+read('armory-cast.js')+'\n'+chapter+'\nArmoryArc.install();\n';
};
