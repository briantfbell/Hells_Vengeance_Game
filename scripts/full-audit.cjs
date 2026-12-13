const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const html=read('index.html'),scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),errors=[];
const w={window:null,structuredClone,console,document:{createElement:()=>({getContext:()=>({drawImage:()=>{},getImageData:()=>{throw Error('No pixel reads in structural harness');}})}),getElementById:()=>({}),querySelectorAll:()=>[]},localStorage:{getItem:()=>null},JOURNEYS:{},performance:{now:()=>0},matchMedia:()=>({matches:false}),setTimeout,clearTimeout};w.window=w;vm.createContext(w);
for(const f of scripts.filter(f=>!f.endsWith('chapter-engine.js')))vm.runInContext(read(f),w,{filename:f});
const engine=read('art-test/chapter-engine.js');vm.runInContext(engine.slice(engine.indexOf('const OPENING_ROSTER='),engine.indexOf('const SAVE=')),w);
vm.runInContext('const art={},sheets={};let scene="street",quest={},hp={},lead="freya",units=[];',w);
for(const n of ['NextChapter','NextArc','LastStand','DebtsRumors','PoliticalMovement','ChurchArc','ArmoryArc','FortArc','CourtArc','KantariaArc','DisruptionArc','CovertArc','SupplyArc','FastnessArc','KantariaAftermath','SouthRoad','EgorianArrival','EgorianNight','EgorianTrial','EgorianMort','EgorianExecution','SenaraArrival','SenaraCover','SenaraDaggers','SenaraCitadel','WhisperwoodCamp','WhisperwoodGlade','SenaraWagon','SenaraGraveyard','FortArego','InfernoGate','AregoAmbush','AregoReturn','AregoExit','EgorianDischarge','EgorianFountain','RemesianaMarket','Hinji','Westcrown','EfisioArc','EgorianSting','EgorianFeud','SethicFarm','SethicLedgers','NicoloArc','PaleBall','Belde','HinjiTavern','Ballerina','Rachikan','Pezzack','BellflowerBarge','BellflowerBarn','SethicMansion','VyreWish','BarrowTrail','BarrowCovenant','Menador','TathlumHunt','DarkRain','SkadiParley','MolthuneCoffin','DinyarRecon','IlniusFountain','BarleybridgeScout','PresentationPolish'])vm.runInContext(n+'.install()',w);
vm.runInContext(engine.slice(engine.indexOf('function replaySections(){'),engine.indexOf('function replayAllowed(){')),w);
const data=vm.runInContext('({scenes,stats:STATS,core:CORE,names:NAMES,special:BASE_SPECIAL,base:BASE_STATS,sections:replaySections()})',w);
const imageSizes={};for(const f of fs.readdirSync(path.join(root,'art-test'))){if(f.endsWith('.png')){const b=fs.readFileSync(path.join(root,'art-test',f));imageSizes[f]=[b.readUInt32BE(16),b.readUInt32BE(20)];}}
const sourceAliases={movementCast:'political-cast-v1.png',ovinnik:'ovinnik-idle-v1.png'};
let frames=0,boundsChecked=0;const uncheckedFrames=[];function inspect(o,label,src){if(!o||typeof o!=='object')return;if(o.src||o.source)src=o.src||o.source;src=sourceAliases[src]||src;if(src&&['x','y','w','h'].every(k=>Number.isFinite(o[k]))){frames++;const dim=imageSizes[src];if(dim)boundsChecked++;else uncheckedFrames.push({label,src});if(dim&&(o.x<0||o.y<0||o.w<=0||o.h<=0||o.x+o.w>dim[0]||o.y+o.h>dim[1]))errors.push({type:'frameBounds',label,src,rect:[o.x,o.y,o.w,o.h],dim});}if(o.frames&&o.cycle)for(const index of o.cycle)if(!o.frames[index])errors.push({type:'idleCycle',label,index});for(const[k,v]of Object.entries(o))if(v&&typeof v==='object')inspect(v,label+'.'+k,/\.(png|webp)$/.test(k)?k:src);}
// These atlas declarations precede the loader slice used by auditLoading.
const fallenSheets=vm.runInContext(engine.slice(engine.indexOf('const FALLEN_COMPANY='),engine.indexOf('function fallenPose('))+
 '\n[FALLEN_COMPANY,FALLEN_DEFENDERS,FALLEN_WILDS,FALLEN_SANCTUARY,FALLEN_GLADE,FALLEN_ADVERSARIES,FALLEN_PATROL,FALLEN_CROSSINGS,FALLEN_SHRINE,FALLEN_ARMORY,SUBDUED,FALLEN_ROAD,FALLEN_WARDENS,FALLEN_TWINS,GRAY_MEN_RETREAT,WHISPERWOOD_WEBS,ANGEL_KNIGHT_BRACED]',w);
for(const sheet of fallenSheets)for(const [id,[x,y,w,h]] of Object.entries(sheet.frames)){
 inspect({x,y,w,h},'fallen.'+id,sheet.src);
}
const disguise=w.EgorianDischarge.disguise;
for(const [i,[x,y,w,h]] of [...disguise.walk,...disguise.strikes,disguise.down].entries()){
 inspect({x,y,w,h},'disguise.'+i,disguise.src);
}
for(const[id,m]of Object.entries(w.PARTY_FRAMES))inspect(m,'PARTY_FRAMES.'+id,m.src||id+'-sheet.png');
for(const k of ['COMBAT_IDLES','COMBAT_ART_FRAMES','MOVEMENT_FRAMES','LORE_CAST','FUTURE_NPCS','QUESTGIVER_MODELS','EXTRA_CITIZEN_FRAMES','LORE_CREATURE_IDLES','CHURCH_WEAPON_FRAMES'])inspect(w[k],k);
inspect(w.CHAPTER_NPCS,'CHAPTER_NPCS','chapter-npcs.png');inspect(w.NEXT_NPCS,'NEXT_NPCS','longacre-cast.png');inspect(w.CITIZEN_FRAMES,'CITIZEN_FRAMES','townsfolk-sheet-v1.png');
const refs=new Set();for(const file of scripts.concat(['index.html','art-test/menu-theme.css','art-test/presentation-polish.css']))for(const m of read(file).matchAll(/['"]([^'"\n]+\.(?:png|webp|jpg|jpeg|ttf|css|js))['"]/g)){const s=m[1];if(!s.includes('${')&&!s.includes('://')&&!s.startsWith('+')&&!s.includes("+")&&!s.startsWith('-'))refs.add(s);}
const missing=[...refs].filter(f=>!fs.existsSync(path.join(root,f))&&!fs.existsSync(path.join(root,'art-test',f)));
const inside=(x,y,r)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
const checks=[];for(const section of data.sections){const s=data.scenes[section.scene],p=section.position,walk=(x,y)=>x>=0&&x<640&&y>=0&&y<400&&s.walk.some(r=>inside(x,y,r))&&!s.blocks.some(r=>inside(x,y,r));const start=[Math.floor(p[0]/16)*16+8,Math.floor(p[1]/16)*16+8],seen=new Set(),queue=[];if(walk(...start)){seen.add(start.join(','));queue.push(start);}for(let i=0;i<queue.length;i++){const[x,y]=queue[i];for(const[dx,dy]of [[16,0],[-16,0],[0,16],[0,-16]]){const a=x+dx,b=y+dy,key=a+','+b;if(walk(a,b)&&!seen.has(key)){seen.add(key);queue.push([a,b]);}}}const unreachable=(s.points||[]).filter(point=>![...seen].some(k=>{const[x,y]=k.split(',').map(Number);return Math.hypot(point.x-x,point.y-y)<=56;})).map(p=>p.id);checks.push({section:section.id,scene:section.scene,spawnValid:walk(...start),reachableCells:seen.size,unreachable});}
inspect(w.EgorianTrial.armored,'EgorianTrial.armored');
inspect(w.EgorianMort.disguise,'EgorianMort.disguise');
inspect(w.EgorianMort.spellAtlas,'EgorianMort.spellAtlas');
inspect(w.EgorianExecution.armorModels,'EgorianExecution.armorModels');
inspect(w.EgorianExecution.fxAtlas,'EgorianExecution.fxAtlas');
const enemies=Object.keys(data.stats).filter(id=>!data.core.includes(id)),noFrame=enemies.filter(id=>!w.FUTURE_NPCS[id]?.frame&&!w.CHAPTER_NPCS[id]); // renderBattle reads this fallback before trying an idle atlas.
w.SaveFiles.install({core:data.core,scenes:data.scenes,names:data.names,stats:data.base,special:data.special,key:'audit'});
const base=data.sections.find(s=>s.id==='church-breach'),q=structuredClone(base.quest),checkpoint={version:2,scene:'church_sanctuary',lead:'freya',quest:q,progression:w.Progression.migrate(q),position:{x:328,y:312},hp:Object.fromEntries(data.core.map(id=>[id,30])),uses:Object.fromEntries(data.core.map(id=>[id,0])),potions:2,mendUses:2};
let prematureImport;try{const v=w.SaveFiles.validate(checkpoint);prematureImport={accepted:true,section:base.id,flags:v.quest};}catch(e){prematureImport={accepted:false,error:e.message};}
const loaded=new Set();let requested;
w.imageLoad=async name=>{loaded.add(name);requested?.add(name);if(!fs.existsSync(path.join(root,'art-test',name)))throw Error('Missing loaded asset: '+name);return {width:imageSizes[name]?.[0]||1024,height:imageSizes[name]?.[1]||1024};};w.ROSTER=[...data.core,'bruce'];w.$=()=>({});vm.runInContext('TitleScreen.show=()=>{}',w);vm.runInContext(engine.slice(engine.indexOf('const loadedArtStages='),engine.indexOf("$('load-retry').onclick=load;")),w);
const assets=fs.readdirSync(path.join(root,'art-test')).map(name=>({name,bytes:fs.statSync(path.join(root,'art-test',name)).size}));
const out={scripts:scripts.length,scenes:Object.keys(data.scenes).length,replays:checks.length,framesInspected:frames,framesChecked:boundsChecked,uncheckedFrames,frameErrors:errors,missingLiteralAssets:missing,invalidGeometry:checks.filter(c=>!c.spawnValid||c.unreachable.length),combatStats:enemies.length,enemiesWithoutKnownFrames:noFrame,prematureImport,assetBytes:assets.reduce((n,a)=>n+a.bytes,0),largestAssets:assets.sort((a,b)=>b.bytes-a.bytes).slice(0,10)};
function compressedBytes(files){
 return [...files].reduce((total,file)=>total+fs.statSync(path.join(root,'art-test',file)).size,0);
}
async function auditLoading(){
 w.readSave=()=>w.SaveFiles.latest();
 await w.load();
 out.startupComplete=w.ready===true;
 out.startupAssets=loaded.size;
 out.startupCompressedBytes=compressedBytes(loaded);
 out.startupDecodedRgbaBytes=[...loaded].reduce((total,file)=>{
  const [width,height]=imageSizes[file]||[0,0];
  return total+width*height*4;
 },0);
 out.startupAssetFiles=[...loaded].sort();
 const artByStage=[new Set(loaded)];
 const directStageAssets=[];
 await w.loadVoyageArt();
 artByStage.push(new Set(loaded));
 out.voyageAssets=loaded.size;
 out.voyageCompressedBytes=compressedBytes(loaded);
 await w.loadLongacreArt();
 artByStage.push(new Set(loaded));
 out.longacreAssets=loaded.size;
 out.longacreCompressedBytes=compressedBytes(loaded);
 out.laterArtStages={};
 const names=['kantaria','arego','cheliax','barrowood','darkRain','molthune','dinyar','ilnius','barleybridge'];
 const loaders=vm.runInContext('ART_STAGES.slice(3).map(([load])=>load)',w);
 if(loaders.length!==names.length)throw Error('Update the named art stages in the audit.');
 for(const [index,name] of names.entries()){
  const load=loaders[index];
  const before=artByStage.at(-1);
  requested=new Set();
  await load();
  directStageAssets[index+3]=requested;
  requested=null;
  artByStage.push(new Set(loaded));
  const files=[...loaded].filter(file=>!before.has(file));
  out.laterArtStages[name]={files:files.length,bytes:compressedBytes(files)};
 }
 // The closing chapter can start without downloading combat and prologue art.
 requested=new Set();
 await vm.runInContext('TitleScreen.load(imageLoad)',w);
 await w.loadFinaleParty();
 const finaleParty=requested;
 requested=null;
 out.missingReplayArt=data.sections.flatMap(section=>{
  const stage=w.artStage(section),file=data.scenes[section.scene].image;
  const base=w.canResumeFinale(section)?finaleParty:artByStage[0];
  const files=stage<6?artByStage[stage]:new Set([...base,...directStageAssets[stage]]);
  return file&&!files.has(file)?[{id:section.id,stage,file}]:[];
 });
 const stageEntries=vm.runInContext('ART_ENTRY_STAGES',w);
 out.artStageEntryErrors=[
  ['barrowDepart','barrow-stones'],['tathlumReturn','tathlum-orders'],['skadiCrossFromSkull','skadi-scout'],
  ['dinyarSplit','dinyar-nidal'],['ilniusCutaway','ilnius-bruce'],['barleybridgeCutaway','barleybridge-crossing']
 ].filter(([point,id])=>stageEntries[point]!==w.artStage(data.sections.find(section=>section.id===id)));
 out.deferredCombatArtErrors=Object.values(w.COMBAT_IDLES)
  .filter(model=>model.deferred&&(artByStage[5].has(model.src)||!loaded.has(model.src)))
  .map(model=>model.src);
 out.lateCheckpointArt=Object.fromEntries(names.slice(3).map((name,index)=>{
  const stage=index+6,files=new Set(stage===11?finaleParty:artByStage[0]);
  for(const required of w.requiredArtStages(stage))for(const file of directStageAssets[required])files.add(file);
  return [name,{files:files.size,bytes:compressedBytes(files)}];
 }));
 out.campaignAssets=loaded.size;
 out.campaignCompressedBytes=compressedBytes(loaded);
 fs.writeFileSync(path.join(root,'docs','FULL_AUDIT_MACHINE_RESULTS.json'),JSON.stringify(out,null,2)+'\n');
 const {prematureImport,startupAssetFiles,...summary}=out;
 console.log(JSON.stringify({...summary,prematureImport:{accepted:prematureImport.accepted,section:prematureImport.section}},null,2));
 if(out.frameErrors.length||out.missingLiteralAssets.length||out.invalidGeometry.length||
    out.enemiesWithoutKnownFrames.length||prematureImport.accepted||!out.startupComplete||
    out.uncheckedFrames.length||out.missingReplayArt.length||out.artStageEntryErrors.length||out.deferredCombatArtErrors.length)process.exitCode=1;
}
auditLoading().catch(error=>{console.error(error);process.exitCode=1;});
