'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:60,module:'TathlumHunt',source:'tathlum-hunt.js',actors:['tathlum_cave_giant'],combatHeights:{tathlum_cave_giant:104},stage:'{baitRun,baitDuration,patrolFrames,patrolRoute}',register:true,title:'TATHLUM HUNT',previous:'menadorComplete',started:'tathlumOrdersReached',complete:'tathlumHuntComplete',completeRequires:['tathlumBaitSet'],requires:{tathlumBriefed:['tathlumOrdersReached'],tathlumBorderReached:['tathlumBriefed'],tathlumPatrolSpotted:['tathlumBorderReached'],tathlumNidalReached:['tathlumBriefed'],tathlumThrallMade:['tathlumNidalReached'],tathlumAttackReached:['tathlumThrallMade'],tathlumAttackExamined:['tathlumAttackReached'],tathlumLairReached:['tathlumThrallMade'],tathlumBaitSet:['tathlumLairReached']},fields:{tathlumDuels:{type:'integer',min:0,max:3,requires:'tathlumBaitSet'}}});
 // World giants use the original static FUTURE frame at 75px, rotated about their feet when down.
 assets.extraAtlases=assets.extraAtlases.filter(a=>!a.name.startsWith('chapter-60-world-'));
 const giant=sandbox.FUTURE_NPCS.tathlum_cave_giant,f=giant.frame,world='chapter-60-giant-world',cell=192,base={src:giant.source,...f,anchorX:f.x+f.w/2,basis:f.h,dx:0,dy:0,size:cell,height:75,targetWidth:Math.round(75*f.w/f.h)};
 assets.extraAtlases.push({name:world,w:cell,h:cell*2,cellHeight:cell,entries:[base,{...base,dy:cell,rotate:-90,rotateBottom:true,rotateInset:cell/2-1}]});
 nativeArt.npcs.tathlum_cave_giant={atlas:world,row:0,cell,cycle:[0],frames:1,proneRow:1,proneAtFeet:true,proneInset:cell/2-1,sourceHeight:75};nativeArt.enemies.tathlum_cave_giant.displayHeight=104;
 const queen=sandbox.QUESTGIVER_MODELS.corrine,q=queen.frames[0],orders='chapter-60-corrine-world';assets.extraAtlases.push({name:orders,w:64,h:64,cellHeight:64,entries:[{src:queen.src,...q,anchorX:q.x+q.w/2,basis:q.h,dx:0,dy:0,size:64,height:58}]});
 nativeArt.npcScenes={...nativeArt.npcScenes,tathlum_orders:{...nativeArt.npcScenes?.tathlum_orders,corrine:{atlas:orders,row:0,cell:64,cycle:[0],frames:1}}};
 const state=sandbox.TathlumHunt.nativeStage(),atlas='chapter-60-nidal-patrol-world',entries=[],frames=[],size=64;
 const evenRound=n=>{const lo=Math.floor(n);return n-lo===.5?lo+lo%2:Math.round(n);};
 for(const flip of [false,true])for(const crop of state.patrolFrames){const i=frames.length,width=Math.round(49*crop.w/crop.h),height=49,padX=(size-width)/2,padY=(size-height)/2,bakedX=evenRound(padX),shiftX=Math.floor(padX)-(flip?size-bakedX-width:bakedX),shiftY=Math.floor(padY)-evenRound(padY);entries.push({src:'nidal-patrol-v1.png',...crop,basis:crop.h,dx:i*size,dy:0,size,height,targetWidth:width,centered:true,flip});frames.push({...crop,nativeWidth:width,nativeHeight:height,nativeFlip:flip,nativeShiftX:shiftX,nativeShiftY:shiftY});}
 assets.extraAtlases.push({name:atlas,w:size*6,h:size,cellHeight:size,entries});
 runtime+='\nart["nidal-patrol-v1.png"]='+JSON.stringify({nativeAtlas:atlas,nativeCell:size,nativeColumns:6,nativeFrames:frames})+';\nart.egorian_court={nativeScene:"egorian_court",width:640,height:400};\n';
 for(const id of ['gheistano_road','nidal_hunt_village','nidal_giant_attack_site','nidal_giant_lair'])runtime+='art['+JSON.stringify(id)+']={nativeScene:'+JSON.stringify(id)+',width:640,height:400};\n';
 return runtime;
};
