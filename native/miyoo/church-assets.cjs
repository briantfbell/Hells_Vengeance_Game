'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
exports.extend=function(root,sandbox,assets,nativeArt){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8');vm.runInContext(read('church-cast.js'),sandbox);
 const chapter=read('church-assault.js').replace('return {ritualPose,soloFlank','return {nativeStage:()=>({breachBeat,ritualBeat,collapseStart,assassinStrike,dedicationEpoch,trackMarks,breachDuration,collapseDuration,strikeDuration}),ritualPose,soloFlank');
 vm.runInContext(chapter+'\nChurchArc.install();',sandbox);
 Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));assets.maps['church-broken']='church-ruins-v1.png';
 const ids=['church_acolyte','kuribu','ghast_riley','mantis_master','celestial_wolf','allamar','twin1','twin2','cimri'],world=[],combat=[],props=[],giant=[];
 ids.forEach((id,row)=>{
  const m=sandbox.COMBAT_IDLES[id],n=sandbox.FUTURE_NPCS[id],src=m?.src||n?.src||n?.source,frames=m?.frames||[n?.frame];if(!src||!frames[0])throw Error('Missing church model '+id);
  nativeArt.npcs[id]={...nativeArt.npcs[id],atlas:'chapter-7-world',row,cycle:m?.cycle||[0],frames:frames.length};nativeArt.enemies[id]={atlas:'chapter-7-combat',row,attackFrames:!!m?.attackFrames};nativeArt.idleCycles[id]=m?.cycle||[0];
  for(let col=0;col<3;col++){const f=frames[col%frames.length];world.push({src,...f,basis:m?.maxHeight||f.h,dx:col*64,dy:row*64,size:64,height:id==='celestial_wolf'?45:55});combat.push({src,...f,basis:m?.maxHeight||f.h,dx:col*128,dy:row*128,size:128,height:id==="cimri"?56:110});}
 });
 // The altar holds human Riley. The ghast only appears upright after the ritual.
 const altarHeight=sandbox.fallenPose('riley',false).width;
 Object.assign(nativeArt.npcs.riley,{proneAtlas:'chapter-7-world',proneRow:ids.length,proneShiftX:-altarHeight/2});
 world.push({...sandbox.fallenCell('riley',0,ids.length*64,64),flip:true});
 const coffin=fs.readFileSync(path.join(root,'art-test/longacre-empty-coffin-v1.png'));props.push({src:'longacre-empty-coffin-v1.png',x:0,y:0,w:coffin.readUInt32BE(16),h:coffin.readUInt32BE(20),basis:coffin.readUInt32BE(20),dx:0,dy:0,size:64,height:30,targetWidth:43,centered:true,cellHeight:64});
 const idle=sandbox.COMBAT_IDLES.freya;for(let col=0;col<3;col++)giant.push({src:idle.src,...idle.frames[col],basis:idle.maxHeight,dx:col*192,dy:0,size:192,height:145});
 const attack=sandbox.COMBAT_ART_FRAMES['attack-freya-v1.png'][0];attack.frames.forEach((f,col)=>giant.push({src:'attack-freya-v1.png',...f,basis:attack.maxHeight,anchorBottom:true,dx:col*192,dy:192,size:192,height:145}));
 assets.extraAtlases.push({name:'chapter-7-world',w:192,h:(ids.length+1)*64,cellHeight:64,entries:world},{name:'chapter-7-combat',w:384,h:ids.length*128,cellHeight:128,entries:combat},{name:'chapter-7-props',w:128,h:128,cellHeight:128,entries:props},{name:'chapter-7-combat-giant',w:576,h:384,cellHeight:192,entries:giant});
 // The existing support sheet holds seven small poses and the archer.
 // Each row starts with the three flank beats, facing right then left.
 const m=sandbox.COMBAT_IDLES.kuribu;
 const support=[{src:m.src,...m.frames[0],basis:m.maxHeight,dx:192,dy:64,size:64,height:38}];
 const stitches=[];
 for(const [frame,rows] of sandbox.cimriPoses().entries()){
  for(let side=0;side<(frame===3?1:2);side++){
   for(const [x,y,w,colour] of rows){
    const px=32+(side?-x-w:x),py=64+y;
    if(px<0||px+w>64||py<0||py>=64)throw Error('Cimri outside support cell');
    stitches.push([frame*64+px,side*64+py,w,colour]);
   }
  }
 }
 assets.extraAtlases.push({name:'chapter-7-combat-support',w:256,h:128,cellHeight:64,entries:support,stitches});
 return '\nwindow.LORE_CAST='+JSON.stringify(sandbox.LORE_CAST)+';\n'+read('church-cast.js')+'\n'+chapter+'\nChurchArc.install();art["longacre-empty-coffin-v1.png"]={nativeAtlas:"chapter-7-props",nativeCell:64};\n';
};
