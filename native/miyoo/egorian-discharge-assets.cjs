'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:36,module:'EgorianDischarge',source:'egorian-discharge.js',actors:['jason_disguised','zara_helmeted'],worldHeights:{jason_disguised:53,zara_helmeted:63},worldOnly:['jason_disguised','zara_helmeted'],stage:'{strike,throwsAt,helmetEpoch,freyaFront,freyaBack}',register:true,title:'PUBLIC DISCHARGE',previous:'aregoReportsSent',started:'egorianJasonBack',complete:'egorianDischargeComplete',completeRequires:['egorianDischargeHome'],requires:{egorianDischargeRumor:['egorianJasonBack'],egorianFreyaDischarged:['egorianDischargeRumor'],egorianWalkBegan:['egorianFreyaDischarged'],egorianZaraStoppedCrowd:['egorianWalkBegan'],egorianDischargeHome:['egorianZaraStoppedCrowd']}});
 const state=sandbox.EgorianDischarge.nativeStage(),npc=sandbox.FUTURE_NPCS.jason_disguised;
 const {disguise,disguiseSize}=sandbox.EgorianDischarge;
 function bank(src,name,cell,columns,entries,frames){
  const atlas={name,w:cell*columns,h:cell*Math.ceil(entries.length/columns),cellHeight:cell,entries:[]};
  for(const [i,{f,flip=false}]of entries.entries()){
   const {x,y,w,h,width,height}=f;
   if(width>cell||height>cell)throw Error('Oversize civilian frame in '+name);
   atlas.entries.push({src,x,y,w,h,basis:h,dx:i%columns*cell,dy:Math.floor(i/columns)*cell,
    size:cell,height,targetWidth:width,centered:true,flip});
   frames.push({x,y,w,h,nativeWidth:width,nativeHeight:height,nativeFlip:flip,nativeAtlas:name,
    nativeCell:cell,nativeIndex:i,nativeColumns:columns});
  }
  assets.extraAtlases.push(atlas);
 }
 function register(src,frames){
  runtime+='\nart['+JSON.stringify(src)+']='+JSON.stringify({nativeFrames:frames})+';\n';
 }
 const civilian=[],standing=[];
 for(const f of [state.freyaFront,state.freyaBack,npc.frame])for(const flip of [false,true]){
  standing.push({f:{...f,width:Math.round(55*f.w/f.h),height:55},flip});
 }
 bank(npc.source,'chapter-36-civilian-world',128,6,standing,civilian);
 register(npc.source,civilian);
 const frames=[],walk=[];
 for(const [i,frame]of disguise.walk.entries()){
  const f=disguiseSize(frame,55);
  walk.push({f});
  if(i>=5)walk.push({f,flip:true});
 }
 walk.push({f:disguiseSize(disguise.down,55)});
 bank(disguise.src,'chapter-36-jason-world',64,4,walk,frames);
 const combat=disguise.strikes.map(frame=>({f:disguiseSize(frame,110)}));
 bank(disguise.src,'chapter-36-combat-civilian',128,3,combat,frames);
 // Use the spare combatant cell beside Reese for the fourth pose.
 const {x,y,w,h,width,height}=disguiseSize(disguise.down,110);
 if(assets.combat.some(e=>e.dx===128&&e.dy===1280))throw Error('Jason disguise cell occupied');
 assets.combat.push({src:disguise.src,x,y,w,h,basis:h,dx:128,dy:1280,size:128,height,targetWidth:width,centered:true});
 frames.push({x,y,w,h,nativeWidth:width,nativeHeight:height,nativeAtlas:'combatants',nativeCell:128,nativeIndex:31,nativeColumns:3});
 register(disguise.src,frames);
 const citizens=assets.extraAtlases.find(a=>a.name==='citizen-world').entries.filter(e=>e.dx===0).map((e,i)=>({...e,dx:i*64,dy:0,rotate:-90}));assets.extraAtlases.push({name:'citizen-prone-world',w:512,h:64,cellHeight:64,entries:citizens});nativeArt.citizenProne='citizen-prone-world';const left=assets.extraAtlases.find(a=>a.name==='citizen-world').entries.filter(e=>e.dx===256).map(e=>({...e,dx:0,flip:true}));assets.extraAtlases.push({name:'citizen-left-world',w:64,h:512,cellHeight:64,entries:left});nativeArt.citizenLeft='citizen-left-world';return runtime;};
