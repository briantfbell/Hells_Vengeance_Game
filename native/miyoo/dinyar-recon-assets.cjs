'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const ids=['fastness_paladin','kantaria_guard'],old=Object.fromEntries(ids.map(id=>[id,{world:nativeArt.npcs[id],enemy:nativeArt.enemies[id],cycle:nativeArt.idleCycles[id]}]));
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:64,module:'DinyarRecon',source:'dinyar-recon.js',actors:['parnoneryx',...ids],combatHeights:{parnoneryx:132,fastness_paladin:104,kantaria_guard:104},stage:'{opening,departure,posternDuration,departureDuration,cellDoors,posternOutline}',
  register:true,title:'CITADEL DINYAR',previous:'molthuneComplete',started:'nidalOperationSought',complete:'westcrownDeployed',completeRequires:['freyaFieldMarshal'],
  requires:{dinyarReached:['nidalOperationSought'],dinyarSurveyed:['dinyarReached'],dinyarBeltHintSeen:['dinyarSurveyed','tathlumHuntComplete'],dinyarEntranceFound:['dinyarSurveyed'],dinyarReconComplete:['dinyarEntranceFound'],dinyarPosternOpen:['dinyarReconComplete'],dinyarLowerReached:['dinyarReconComplete'],dinyarWatchCleared:['dinyarLowerReached'],dinyarCellsChecked:['dinyarWatchCleared'],dinyarBridgeReached:['dinyarCellsChecked'],dinyarDragonSlain:['dinyarBridgeReached'],dinyarCleared:['dinyarDragonSlain'],westcrownOrdersReached:['dinyarCleared'],freyaFieldMarshal:['westcrownOrdersReached'],dinyarDispatchRead:['freyaFieldMarshal']}
 });
 // Watch art at104px is encounter-specific; earlier Fastness encounters keep their baked models.
 nativeArt.enemyKinds={...nativeArt.enemyKinds,dinyar_watch:{...nativeArt.enemyKinds?.dinyar_watch}};
 for(const id of ids){nativeArt.enemyKinds.dinyar_watch[id]={...nativeArt.enemies[id],displayHeight:104};nativeArt.npcs[id]=old[id].world;nativeArt.enemies[id]=old[id].enemy;nativeArt.idleCycles[id]=old[id].cycle;}
 assets.extraAtlases=assets.extraAtlases.filter(a=>!a.name.startsWith('chapter-64-world-'));
 nativeArt.enemies.parnoneryx.displayHeight=132;nativeArt.enemies.parnoneryx.attackFrames=true;nativeArt.enemies.parnoneryx.attackTiming=[1/3,2/3];nativeArt.enemies.parnoneryx.downIdleAlpha=Math.round(.22*.25*255);
 const models={},atlases=new Map();
 function world(id,height,cell,prone=false){const npc=sandbox.FUTURE_NPCS[id]||sandbox.QUESTGIVER_MODELS[id],f=npc?.frame||npc?.frames?.[0],src=npc?.source||npc?.src;if(!f||!src?.endsWith('.png'))throw Error('Missing Dinyar world frame '+id);const name='chapter-64-world-static-'+cell;let atlas=atlases.get(name);if(!atlas){atlas={name,w:cell,h:0,cellHeight:cell,entries:[]};atlases.set(name,atlas);}const row=atlas.h/cell,entry={src,...f,anchorX:f.x+f.w/2,basis:f.h,dx:0,dy:atlas.h,size:cell,height,targetWidth:Math.round(height*f.w/f.h)};atlas.entries.push(entry);atlas.h+=cell;const model={atlas:name,row,cell,cycle:[0],frames:1,sourceHeight:height};
  if(prone){
   // The old bottom pivot cropped the left half of both guards in 64px cells.
   model.proneRow=atlas.h/cell;
   model.proneShiftX=-sandbox.fallenPose(id,false).width/2;
   atlas.entries.push(sandbox.fallenCell(id,0,atlas.h,cell));
   atlas.h+=cell;
  }
  models[id+'-'+height]=model;return model;}
 const corrine53=world('corrine',53,64),corrine58=world('corrine',58,64),violetta=world('violetta',57,64),guards=Object.fromEntries(ids.map(id=>[id,world(id,55,64,true)])),dragon=world('parnoneryx',94,192),fallen=world('parnoneryx_fallen',72,192),recovered=world('parnoneryx_head_recovered',72,192);
 assets.extraAtlases.push(...atlases.values());nativeArt.npcScenes={...nativeArt.npcScenes,molthune_waystation:{...nativeArt.npcScenes?.molthune_waystation,corrine:corrine53,violetta},nidal_arrival_court:{corrine:corrine53,violetta},dinyar_lower_works:guards,dinyar_bridge_ward:{parnoneryx:dragon,parnoneryx_fallen:fallen,parnoneryx_head_recovered:recovered},egorian_westcrown_orders:{corrine:corrine58}};
 // Source foreground cache and postern calls retain their full-map geometry.
 assets.maps.dinyar_postern_overlay='dinyar-ridge-postern-v1.png';sandbox.MAP_LAYERS.dinyar_postern_overlay={...sandbox.MAP_LAYERS.dinyar_ridge,foreground:'dinyar-ridge-postern-v1.png'};assets.mapLayers=JSON.parse(JSON.stringify(sandbox.MAP_LAYERS));
 for(const id of ['nidal_arrival_court','dinyar_ridge','dinyar_lower_works','dinyar_bridge_ward'])runtime+='\nart['+JSON.stringify(id)+']={nativeScene:'+JSON.stringify(id)+',width:640,height:400};';
 runtime+='\nart["dinyar-ridge-postern-v1.png"]={nativeScene:"dinyar_postern_overlay",width:640,height:400};art.egorian_court={nativeScene:"egorian_court",width:640,height:400};\n';return runtime;
};
