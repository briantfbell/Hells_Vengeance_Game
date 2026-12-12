'use strict';
// Existing source artwork only. Call after all chapter asset extenders install their casts.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const CELL=80,INNER=76,PER_PAGE=8;
const PEOPLE=('freya jamal jason draymus guapo reese bruce corrine barzillai fex viggo cultist guard farmer owner spirit cimri western_star_mildred western_star_boarder scarlet_servant rhona allamar twin1 twin2 riley bolgart gerya ingoe bo_gramel dent_gramel loyal_deputy false_knight mantis_master armory_bo armory_dent heist_ranger porch_guard court_rhona lencia loredana zara jalila jonas market_trader guild_clerk oppian linton south_road_knight tria svetlana jaquen egorian_magistrate thumbtown_smith joe_kek senara_guest senara_officer senara_dagger_speaker senara_dagger_scout senara_dagger_lookout senara_watch_officer bob orn senara_hound_archon senara_balisse arego_loose_devil arego_viona arego_champion arego_bearded_devil arego_stair_devil fastness_paladin visperthul contessa jason_disguised zara_helmeted fountain_stranger florio barksdale lebeau brado efisio sethic vasvion nicolo abrogail vokadus yunero titus_vel ballerina_quartermaster manticce barrow_druid luthon_malix gorthoklekk gorthoklekk_fiend wight_mother skadi violetta pavel_unknown ilnius_sylvestra razelago_revealed').split(' ');
PEOPLE.push('freya_geitta','freya_servant','draymus_elder');
const ALIASES={Jason:'jason','Freya Kusanagi':'freya','J’Mal':'jamal',"J'Mal":'jamal','Jamal':'jamal','El Guapo':'guapo','Corrine':'corrine','Dottari Guard':'guard','Shopkeeper':'cultist','Outfitter':'farmer','The Woman in the Bath':'spirit','Brigand':'western_star_boarder','Prize Officer':'guard','Egorian escort':'south_road_knight','Instrument Buyer':'instrument_buyer','Blacksmith':'pezzack_blacksmith','Lookout':'western_star_lookout','Townsfolk':'townsfolk','Tavern patron':'tavern_patron','Razelago':'razelago','Rezalago':'razelago','rezalago':'razelago'};
const CITIZEN_NAMES=['Townsman','Townswoman','Laborer','Local Resident','Elderly Townsman','Market Woman','Young Laborer','Local Weaver'];
const NO_PORTRAIT=['Chronicle','Intimidation','Defeat','A change of viewpoint','Chapter Six complete','Cimri’s crew','Rescue J’Mal','Riley’s account','The Dock','The Hellfire Compact','The Silver Star','The crowd stirs'];
const SOURCE_ALIASES={movementCast:'political-cast-v1.png',authority:'longacre-authority-cast.png',later:'longacre-later-cast.png',revelations:'longacre-revelations.png'};

// Pure resolver is shared by emitted runtime code and coverage tests.
function resolvePortrait(data,speaker,context={}){
 if(typeof speaker!=='string'||!speaker||data.none.includes(speaker))return null;
 let id=data.aliases[speaker]||speaker;
 if(context.partyPortraitId)id=context.partyPortraitId(id);
 if(id==='razelago'){if(!context.quest?.compactSworn)return null;id='razelago_revealed';}
 if(id==='citizen-discharge-thrower')return data.citizens[2]||null;
 if(id.startsWith('citizen-')||id.startsWith('execution-citizen-')){
  let variant=context.variant??context.citizens?.find(u=>u.id===id)?.variant;
  if(variant===undefined&&id.startsWith('execution-citizen-'))variant=(Number(id.split('-').at(-1))||0)%8;
  if(!Number.isInteger(variant)){let hash=0;for(const c of id)hash=(hash*31+c.charCodeAt(0))>>>0;variant=hash%8;}
  return data.citizens[((variant%8)+8)%8]||null;
 }
 if(id==='townsfolk'&&context.citizens?.length&&context.leader){const nearest=context.citizens.filter(u=>Number.isFinite(u.x)&&Number.isFinite(u.y)&&Number.isInteger(u.variant)).sort((a,b)=>Math.hypot(a.x-context.leader.x,a.y-context.leader.y)-Math.hypot(b.x-context.leader.x,b.y-context.leader.y))[0];if(nearest)return data.citizens[((nearest.variant%8)+8)%8]||null;}
 return data.people[id]||null;
}
function resolveSpeakerName(data,speaker,context={}){
 if(typeof speaker!=='string'||speaker==='citizen-discharge-thrower'||(!speaker.startsWith('citizen-')&&!speaker.startsWith('execution-citizen-')))return null;
 const portrait=resolvePortrait(data,speaker,context),variant=data.citizens.indexOf(portrait);return data.names?.[variant]||null;
}

exports.resolvePortrait=resolvePortrait;
exports.resolveSpeakerName=resolveSpeakerName;
exports.PEOPLE=PEOPLE;
exports.NO_PORTRAIT=NO_PORTRAIT;
exports.extend=function(root,sandbox,assets,nativeArt){
 if(nativeArt.dialoguePortraits)throw Error('Dialogue portraits already installed');
 const sizes=new Map(),people={},aliases={...ALIASES},citizens=[],pages=[],byCrop=new Map(),names=vm.runInContext('NAMES',sandbox);
 const sourceNames="['Townsman','Townswoman','Laborer','Local Resident','Elderly Townsman','Market Woman','Young Laborer','Local Weaver']";if(!fs.readFileSync(path.join(root,'art-test/chapter-engine.js'),'utf8').includes(sourceNames))throw Error('Review changed source citizen speaker labels');
 function bounds(src){if(!sizes.has(src)){if(typeof src!=='string'||!src.endsWith('.png')||path.basename(src)!==src)throw Error('Portrait requires existing local PNG '+src);const png=fs.readFileSync(path.join(root,'art-test',src));if(png.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error('Invalid portrait PNG '+src);sizes.set(src,{w:png.readUInt32BE(16),h:png.readUInt32BE(20)});}return sizes.get(src);}
 function frameModel(id){let m=sandbox.FUTURE_NPCS?.[id],src=m?.source?.endsWith('.png')?m.source:m?.src||SOURCE_ALIASES[m?.source],frame=m?.frame,origin='FUTURE_NPCS.'+id;
  if(sandbox.NEXT_NPCS?.[id]){src='longacre-cast.png';frame=sandbox.NEXT_NPCS[id];origin='NEXT_NPCS.'+id;}
  const q=sandbox.QUESTGIVER_MODELS?.[id],party=sandbox.PARTY_FRAMES?.[id];if(q){src=q.src;frame=q.frames[0];origin='QUESTGIVER_MODELS.'+id;}else if(party){src=party.src||id+'-sheet.png';frame=party.frames[0];origin='PARTY_FRAMES.'+id;}else if(['viggo','cultist'].includes(id)){src='chapter-npcs.png';frame=sandbox.CHAPTER_NPCS[id];origin='CHAPTER_NPCS.'+id;}else if(id==='guard'){src='dottari.png';const s=bounds(src);frame={x:0,y:0,w:s.w,h:s.h};origin='chapter-engine.paintPortrait guard';}
  if(id==='reese'){src='reese-early-portrait.png';frame={x:385,y:48,w:290,h:290};origin='chapter-engine.paintPortrait reese';}
  if(sandbox.LORE_CAST?.[id]){m=sandbox.LORE_CAST[id];src=m.source?.endsWith('.png')?m.source:m.src;frame=m.frame;origin='LORE_CAST.'+id;}
  if(!src||!frame)throw Error('Missing source dialogue person '+id);return{src,frame,origin};
 }
 function add(id,src,crop,origin,extra={}){const s=bounds(src);if(!['x','y','w','h'].every(k=>Number.isFinite(crop[k]))||crop.x<0||crop.y<0||crop.w<=0||crop.h<=0||crop.x+crop.w>s.w+.001||crop.y+crop.h>s.h+.001)throw Error('Portrait crop outside source '+id+' '+src+' '+JSON.stringify(crop));const key=[src,crop.x,crop.y,crop.w,crop.h].join('|');let meta=byCrop.get(key);if(!meta){let page=pages.at(-1);if(!page||page.entries.length===PER_PAGE){page={name:'dialogue-faces-'+String(pages.length+1).padStart(2,'0'),w:0,h:CELL,cellHeight:CELL,entries:[]};pages.push(page);}const x=page.entries.length*CELL,scale=INNER/Math.max(crop.w,crop.h);page.entries.push({src,...crop,anchorX:crop.x+crop.w/2,basis:crop.h,dx:x,dy:0,size:CELL,height:crop.h*scale,targetWidth:Math.round(crop.w*scale),centered:true});page.w+=CELL;meta={atlas:page.name,x,y:0,cell:CELL,source:src,crop:{...crop}};byCrop.set(key,meta);}people[id]={...meta,origin,...extra};return people[id];}
 for(const id of PEOPLE){const m=frameModel(id),f=m.frame;let crop,origin=m.origin;
  if(sandbox.DIALOGUE_FACE_CROPS?.[id]){crop=sandbox.DIALOGUE_FACE_CROPS[id];origin='DIALOGUE_FACE_CROPS.'+id;}
  else if(id==='corrine'){crop={x:211,y:45,w:132,h:132};origin='chapter-engine.paintPortrait corrine';}
  else if(id==='reese'){crop=f;}
  // The mounted frame is centered on horse/lance geometry, not the rider's face.
  else if(id==='south_road_knight'){crop={x:343,y:356,w:120,h:130};origin='south-road-cavalry-v1.png rider helmet/plume and shoulders';}
  // This source image is already a bust, so a body-height heuristic would cut off his jaw.
  else if(id==='egorian_magistrate'){crop={x:330,y:0,w:650,h:780};origin='egorian-magistrate-v1.png existing head/shoulders';}
  else{const side=Math.min(f.w,f.h*.32),cx=f.x+f.w/2;crop={x:Math.max(f.x,Math.min(cx-side/2,f.x+f.w-side)),y:f.y,w:side,h:side};origin+=' / chapter-engine.paintPortrait upper-body crop';}
  add(id,m.src,crop,origin);
 }
 const citizenModels=[...vm.runInContext('CITIZEN_FRAMES',sandbox),...(sandbox.EXTRA_CITIZEN_FRAMES||[])];if(citizenModels.length!==8)throw Error('Expected eight original citizen variants');
 citizenModels.forEach((m,i)=>{const f=m.frames[0],side=Math.min(f.w,f.h*.28);citizens.push(add('citizen_'+i,i<4?'townsfolk-sheet-v1.png':'townsfolk-sheet-v2.png',{x:f.x+(f.w-side)/2,y:f.y,w:side,h:side},'PresentationPolish.citizenPortrait variant '+i));});
 // These early speaking roles have no dedicated source model. Reuse existing civilian art,
 // keeping explicit role IDs so they never masquerade as a named NPC from a later chapter.
 for(const [id,variant]of [['instrument_buyer',5],['pezzack_blacksmith',2],['western_star_lookout',6],['townsfolk',3],['tavern_patron',1]])people[id]={...citizens[variant],genericRole:true,origin:'existing citizen role art; '+id};
 const labels=new Map();for(const [id,label]of Object.entries(names)){if(!people[id]||typeof label!=='string')continue;if(!labels.has(label))labels.set(label,id);else if(labels.get(label)!==id)labels.set(label,null);}for(const [label,id]of labels)if(id&&!Object.hasOwn(aliases,label))aliases[label]=id;
 assets.extraAtlases.push(...pages);nativeArt.dialoguePortraits=people;nativeArt.dialoguePortraitAliases=aliases;nativeArt.dialogueCitizenPortraits=citizens;nativeArt.dialogueCitizenNames=CITIZEN_NAMES.slice();nativeArt.dialoguePortraitConcealed={razelago:{until:'compactSworn',revealed:'razelago_revealed'}};nativeArt.dialoguePortraitNone=NO_PORTRAIT.slice();
 nativeArt.dialoguePortraitInfo={cell:CELL,padding:2,pageCells:PER_PAGE,pages:pages.map(a=>a.name),uniqueCrops:byCrop.size,people:Object.keys(people).length,maxPageBytes:PER_PAGE*CELL*CELL*4};
 return '\nfunction nativeDialoguePortraitData(){return {people:NATIVE_ART.dialoguePortraits,aliases:NATIVE_ART.dialoguePortraitAliases,citizens:NATIVE_ART.dialogueCitizenPortraits,names:NATIVE_ART.dialogueCitizenNames,none:NATIVE_ART.dialoguePortraitNone};}\nfunction nativeDialoguePortraitContext(){return {quest,partyPortraitId:typeof partyPortraitId===\'function\'?partyPortraitId:null,citizens:typeof townsfolk===\'function\'?townsfolk():[],leader:typeof units!==\'undefined\'?units[0]:null};}\nfunction nativeDialoguePortrait(speaker){return ('+resolvePortrait.toString()+')(nativeDialoguePortraitData(),speaker,nativeDialoguePortraitContext());}\nfunction nativeDialogueSpeakerName(speaker){const resolvePortrait='+resolvePortrait.toString()+';return ('+resolveSpeakerName.toString()+')(nativeDialoguePortraitData(),speaker,nativeDialoguePortraitContext());}\n';
};
