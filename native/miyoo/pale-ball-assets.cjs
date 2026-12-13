'use strict';
const fs=require('node:fs'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:47,module:'PaleBall',source:'pale-ball.js',actors:['abrogail','pale_white_attendant','vokadus'],worldHeights:{abrogail:58,pale_white_attendant:62,vokadus:67},worldOnly:['abrogail','pale_white_attendant'],prone:['vokadus'],stage:'{illusionEpoch,armorFlash}',register:true,title:'NIGHT OF THE PALE',previous:'nicoloRescueComplete',started:'paleBallReached',complete:'paleBallComplete',completeRequires:['paleLootSeen'],requires:{paleGuestsMet:['paleBallReached'],paleShowSeen:['paleGuestsMet'],paleQueenMet:['paleShowSeen'],paleChallenged:['paleQueenMet'],paleArmorSummoned:['paleChallenged'],paleDuelWon:['paleArmorSummoned'],paleLootSeen:['paleDuelWon']}});
 // The Night of the Pale uses one four-frame row per stage gesture.
 const stitches=[];
 sandbox.paleLootPoses().forEach((rows,i)=>sandbox.storyCell(stitches,i,rows,false));
 sandbox.paleShowPoses().forEach((rows,i)=>sandbox.storyCell(stitches,4+i,rows,false));
 // The last cell holds four 32 × 32 sleeve stamps for the two guests.
 sandbox.paleApplause().forEach((frame,i)=>{
  for(const [x,y,w,ink] of frame){
   if(x< -16||x+w>16||y< -40||y>= -8)throw Error('Guest gesture exceeds its stamp');
   stitches.push([192+(i%2)*32+16+x,64+Math.floor(i/2)*32+40+y,w,ink]);
  }
 });
 assets.extraAtlases.push({name:'pale-stage',w:256,h:128,cellHeight:64,entries:[],stitches});
 const bruce=sandbox.PARTY_FRAMES.bruce;if(!bruce?.src||bruce.frames.length!==9)throw Error('Missing original Bruce movement model');
 const walking=require('./walking-assets.cjs').add(assets,bruce,'chapter-47-bruce-walking');
 nativeArt.npcWalking={...nativeArt.npcWalking,bruce:{...walking,cycle:bruce.walkCycle}};
 const src='pale-cabin-v1.png',png=fs.readFileSync(path.join(root,'art-test',src)),width=png.readUInt32BE(16),height=png.readUInt32BE(20),targetWidth=138,targetHeight=Math.round(targetWidth*height/width),cell=Math.ceil(Math.max(targetWidth,targetHeight)/64)*64,name='chapter-47-illusory-cabin';
 if(png[25]!==6)throw Error('Original cabin must retain its transparent RGBA source');
 assets.extraAtlases.push({name,w:cell,h:cell,cellHeight:cell,entries:[{src,x:0,y:0,w:width,h:height,basis:height,dx:0,dy:0,size:cell,height:targetHeight,targetWidth,centered:true}]});
 return runtime+'\nart['+JSON.stringify(src)+']='+JSON.stringify({nativeAtlas:name,nativeCell:cell,width,height})+';\n';
};
