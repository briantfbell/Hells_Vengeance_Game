'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
exports.extend=function(root,sandbox,assets,nativeArt,c){
 const read=f=>fs.readFileSync(path.join(root,'art-test',f),'utf8'),casts=(c.casts||[]).map(read);for(const s of casts)vm.runInContext(s,sandbox);let source=read(c.source);if(c.stage){const from='return {install,load,mapImage';if(!source.includes(from))throw Error('Missing story API '+c.source);source=source.replace(from,'return {nativeStage:()=>('+c.stage+'),install,load,mapImage');}vm.runInContext(source+'\n'+c.module+'.install();',sandbox);Object.assign(assets.maps,Object.fromEntries(Object.entries(sandbox.data.scenes).map(([id,s])=>[id,s.image])));assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));const groups=new Map();
 function group(kind,cell){const key=kind+'-'+cell;if(!groups.has(key))groups.set(key,{name:'chapter-'+c.chapter+'-'+key,w:cell*3,h:0,cellHeight:cell,entries:[]});return groups.get(key);}
 function add(g,src,frames,basis,height,extra={}){const row=g.h/g.cellHeight;for(let col=0;col<3;col++){const f=frames[col%frames.length];g.entries.push({src,...f,basis,dx:col*g.cellHeight,dy:row*g.cellHeight,size:g.cellHeight,height,...extra});}g.h+=g.cellHeight;return row;}
 for(const id of c.actors){const q=sandbox.QUESTGIVER_MODELS?.[id],m=sandbox.COMBAT_IDLES[id]||(q&&{...q,frames:[q.frames[0]],cycle:[0]}),n=sandbox.FUTURE_NPCS[id],src=m?.src||n?.src||n?.source,frames=m?.frames||[n?.frame];if(!src?.endsWith('.png')||!frames[0])throw Error('Missing story model '+id);const basis=m?.maxHeight||frames[0].h,ratio=Math.max(...frames.map(f=>2*Math.max((f.anchorX??(f.x+f.w/2))-f.x,f.x+f.w-(f.anchorX??(f.x+f.w/2)))))/basis,combatHeight=c.combatHeights?.[id]||110,height=c.worldHeights?.[id]||55,wc=Math.max(64,Math.ceil(Math.max(height,height*ratio)/64)*64),cc=Math.max(128,Math.ceil(combatHeight*ratio/64)*64),wg=group('world',wc);nativeArt.npcs[id]={atlas:wg.name,row:add(wg,src,frames,basis,Math.min(height,wc-2)),cell:wc,cycle:m?.cycle||[0],frames:frames.length};
  if(c.prone?.includes(id)&&!sandbox.fallenRows(id,nativeArt.npcs[id],wg)){
   const model=nativeArt.npcs[id],pose=sandbox.fallenPose(id,false);
   if(pose){
    model.proneRow=wg.h/wc;
    model.proneShiftX=-pose.width/2;
    wg.entries.push(sandbox.fallenCell(id,0,wg.h,wc));
    if(id==='kantaria_guard'||id==='fastness_paladin'){
     model.proneMirror=true;
     wg.entries.push({...sandbox.fallenCell(id,wc,wg.h,wc),flip:true});
    }
    wg.h+=wc;
   }else model.proneRow=add(wg,src,[frames[0]],basis,Math.min(46,height),{rotate:-90});
  }
  if(c.worldOnly?.includes(id))continue;
  function combatMeta(maxWidth,scripted=false){
   const ch=Math.min(combatHeight,maxWidth?maxWidth/ratio:combatHeight),cell=Math.max(128,Math.ceil(Math.max(ch,ch*ratio)/64)*64),cg=group('combat',cell),meta={atlas:cg.name,row:add(cg,src,frames,basis,ch,c.combatFlip?.includes(id)?{flip:true}:{}),cell};if(Array.isArray(m?.attackFrames)&&m.attackFrames.length){meta.attackRow=add(cg,src,m.attackFrames,m.attackMaxHeight||basis,ch);meta.attackFrames=true;}else if(m?.attackFrames){meta.attackFrames=true;meta.attackTiming=[1/3,2/3];}
   if(!sandbox.fallenRows(id,meta,cg,true,scripted)&&c.combatProne?.[id]!==undefined){
    meta.proneRow=add(cg,src,[frames[0]],basis,ch,{rotate:c.combatProne[id]});
   }
   return meta;
  }
  const meta=combatMeta(c.combatWidths?.[id]);if(c.scriptedCombatWidths?.[id])meta.scripted=combatMeta(c.scriptedCombatWidths[id],true);nativeArt.enemies[id]=meta;nativeArt.idleCycles[id]=m?.cycle||[0];}
 assets.extraAtlases.push(...groups.values());let registration='';if(c.register){const original=read(c.source),flags=[...new Set([...original.matchAll(/quest\.(\w+)\s*=\s*(?:true|false)/g)].map(m=>m[1]).concat(c.flags||[]))],metadata={chapter:c.chapter,title:c.title||('CHAPTER '+c.chapter),flags,previous:c.previous||('chapter'+(c.chapter-1)+'Complete'),started:c.started||('chapter'+c.chapter),complete:c.complete||('chapter'+c.chapter+'Complete'),fields:c.fields||{},completeRequires:c.completeRequires||[],requires:c.requires||{}};registration='\nregisterNativeStory({...'+JSON.stringify(metadata)+',api:'+c.module+'});\n';}return '\n'+casts.join('\n')+'\n'+source+'\n'+c.module+'.install();\n'+(c.after||'')+registration;
};
