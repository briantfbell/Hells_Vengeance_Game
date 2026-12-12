'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 const ids=['skadi','skadi_guest_one','skadi_guest_two','skadi_guest_one_late','skadi_guest_two_late'];
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:62,module:'SkadiParley',source:'skadi-parley.js',actors:ids,worldOnly:ids,worldHeights:{skadi:88,skadi_guest_one:83,skadi_guest_two:83,skadi_guest_one_late:83,skadi_guest_two_late:83},
  register:true,title:'SKADI PARLEY',previous:'darkrainComplete',started:'skadiYardReached',complete:'skadiComplete',completeRequires:['skadiFeastReached'],
  requires:{skadiScouted:['skadiYardReached'],skadiCovered:['skadiScouted'],skadiApproached:['skadiCovered'],skadiFeastReached:['skadiCovered']},fields:{skadiArguments:{type:'integer',min:0,max:3,requires:'skadiFeastReached'}}
 });
 const npc=sandbox.FUTURE_NPCS.skadi,atlas='chapter-62-skadi-yard-world';assets.extraAtlases.push({name:atlas,w:128,h:128,cellHeight:128,entries:[{src:npc.source,...npc.frame,basis:npc.frame.h,dx:0,dy:0,size:128,height:85}]});nativeArt.npcScenes={...nativeArt.npcScenes,frost_giant_yard:{...nativeArt.npcScenes?.frost_giant_yard,skadi:{atlas,row:0,cell:128,cycle:[0],frames:1}}};
 // Original drawActor crops at 50px, including the opposite-step fourth frame.
 // Both mirror banks allow a strict, extensible source drawActor bridge.
 nativeArt.sourceActors={...nativeArt.sourceActors,50:{...nativeArt.sourceActors?.[50]}};
 function actorBank(id,m,name,variant=false){
  if(!m?.frames||m.frames.length!==9||!m.walkCycle)throw Error('Missing original party movement '+id);const recs=[],entries=[];let cell=64;
  for(let facing=0;facing<3;facing++)for(let col=0;col<4;col++){const f=col===3?m.oppositeStep?.frames[facing]:m.frames[facing*3+col];if(!f){if(m.walkCycle.includes(col))throw Error('Missing source opposite step '+id);recs.push(null);continue;}const src=col===3?sandbox.PARTY_FRAMES[id].oppositeStep.src:m.src||id+'-sheet.png',scale=50/(f.scaleBasis||m.maxHeight),w=Math.round(f.w*scale),h=Math.round(f.h*scale);cell=Math.max(cell,Math.ceil(Math.max(w,h)/64)*64);recs.push({f,src,scale,w,h});}
  for(const mirror of [false,true])for(const [i,r]of recs.entries())if(r)entries.push({src:r.src,...r.f,basis:r.f.scaleBasis||m.maxHeight,dx:i*cell,dy:(mirror?1:0)*cell,size:cell,height:50,targetWidth:r.w,centered:true,flip:mirror});
  assets.extraAtlases.push({name,w:12*cell,h:2*cell,cellHeight:cell,entries});return {cycle:m.walkCycle,variantModel:variant?JSON.stringify(m):undefined,frames:recs.map((r,i)=>r&&({f:r.f,scale:r.scale,w:r.w,h:r.h,image:{nativeAtlas:name,nativeCell:cell,nativeColumns:12,nativeFrames:[false,true].map(mirror=>({...r.f,nativeWidth:r.w,nativeHeight:r.h,nativeFlip:mirror,nativeIndex:i+(mirror?12:0)}))}}))};
 }
 for(const id of ['freya','jamal'])nativeArt.sourceActors[50][id]=actorBank(id,sandbox.PARTY_FRAMES[id],'chapter-62-'+id+'-illusion-world');
 const plate=sandbox.EgorianTrial?.armored;if(!plate?.src)throw Error('Missing original Freya plate movement');const plateBank=actorBank('freya',plate,'chapter-62-freya-plate-illusion-world',true);nativeArt.sourceActorVariants={...nativeArt.sourceActorVariants,50:{...nativeArt.sourceActorVariants?.[50],freya:{...nativeArt.sourceActorVariants?.[50]?.freya,[plate.src]:plateBank}}};
 // Source feastPose rotates only stationary J'Mal about his world position.
 const m=sandbox.PARTY_FRAMES.jamal,cell=64,inset=4,angles=Array.from({length:17},(_,i)=>(i-8)*.07/8),entries=[];
 for(let dir=0;dir<4;dir++){const facing=dir===0?2:dir===1?0:1,f=m.frames[facing*3];angles.forEach((angle,i)=>entries.push({src:m.src||'jamal-sheet.png',...f,basis:f.scaleBasis||m.maxHeight,dx:i*cell,dy:dir*cell,size:cell,height:55,rotate:angle*180/Math.PI,rotateBottom:true,rotateInset:inset,rotateLocalY:2,flipLocal:dir===2}));}
 const name='chapter-62-jamal-feast-world';assets.extraAtlases.push({name,w:angles.length*cell,h:4*cell,cellHeight:cell,entries});nativeArt.skadiFeastJamal={atlas:name,cell,inset,angles};
 return runtime;
};
