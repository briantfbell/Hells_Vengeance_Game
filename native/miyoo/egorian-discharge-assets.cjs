'use strict';
exports.extend=function(root,sandbox,assets,nativeArt){let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:36,module:'EgorianDischarge',source:'egorian-discharge.js',actors:['jason_disguised','zara_helmeted'],worldHeights:{jason_disguised:53,zara_helmeted:63},worldOnly:['jason_disguised','zara_helmeted'],stage:'{strike,throwsAt,helmetEpoch,freyaFront,freyaBack,servant}',register:true,title:'PUBLIC DISCHARGE',previous:'aregoReportsSent',started:'egorianJasonBack',complete:'egorianDischargeComplete',completeRequires:['egorianDischargeHome'],requires:{egorianDischargeRumor:['egorianJasonBack'],egorianFreyaDischarged:['egorianDischargeRumor'],egorianWalkBegan:['egorianFreyaDischarged'],egorianZaraStoppedCrowd:['egorianWalkBegan'],egorianDischargeHome:['egorianZaraStoppedCrowd']}});
 const npc=sandbox.FUTURE_NPCS.jason_disguised;
 const {servant}=sandbox.EgorianDischarge.nativeStage();
 const {disguise,disguiseSize}=sandbox.EgorianDischarge;
 function bank(src,name,cell,columns,entries,frames){
  const atlas={name,w:cell*columns,h:cell*Math.ceil(entries.length/columns),cellHeight:cell,entries:[]};
  for(const [i,{f,flip=false,source=src,output=frames}]of entries.entries()){
   const {x,y,w,h,width,height}=f;
   if(width>cell||height>cell)throw Error('Oversize civilian frame in '+name);
   atlas.entries.push({src:source,x,y,w,h,basis:h,dx:i%columns*cell,dy:Math.floor(i/columns)*cell,
    size:cell,height,targetWidth:width,centered:true,flip});
   output.push({x,y,w,h,nativeWidth:width,nativeHeight:height,nativeFlip:flip,nativeAtlas:name,
    nativeCell:cell,nativeIndex:i,nativeColumns:columns});
  }
  assets.extraAtlases.push(atlas);
 }
 function register(src,frames){
  runtime+='\nart['+JSON.stringify(src)+']='+JSON.stringify({nativeFrames:frames})+';\n';
 }
 const civilian=[],dress=[];
 for(const [i,f]of servant.frames.entries()){
  dress.push({f,flip:f.flip});
  if(i>=3&&i<6)dress.push({f,flip:true});
 }
 bank(servant.src,'chapter-36-civilian-world',64,4,dress,civilian);
 register(servant.src,civilian);
 const frames=[],walk=[];
 for(const [i,frame]of disguise.walk.entries()){
  const f=disguiseSize(frame,55);
  walk.push({f});
  if(i>=5)walk.push({f,flip:true});
 }
 walk.push({f:disguiseSize(disguise.down,55)});
 // Include Jason's original front rest pose in his late-game sheet.
 // Turning south then needs no second atlas or access to the street dress.
 const front=[],f=npc.frame;
 walk.push({source:npc.source,output:front,f:{...f,width:Math.round(55*f.w/f.h),height:55}});
 bank(disguise.src,'chapter-36-jason-world',64,walk.length,walk,frames);
 register(npc.source,front);
 const combat=disguise.strikes.map(frame=>({f:disguiseSize(frame,110)}));
 bank(disguise.src,'chapter-36-combat-civilian',128,3,combat,frames);
 // Use the spare combatant cell beside Reese for the fourth pose.
 const {x,y,w,h,width,height}=disguiseSize(disguise.down,110);
 if(assets.combat.some(e=>e.dx===128&&e.dy===1280))throw Error('Jason disguise cell occupied');
 assets.combat.push({src:disguise.src,x,y,w,h,basis:h,dx:128,dy:1280,size:128,height,targetWidth:width,centered:true});
 frames.push({x,y,w,h,nativeWidth:width,nativeHeight:height,nativeAtlas:'combatants',nativeCell:128,nativeIndex:31,nativeColumns:3});
 register(disguise.src,frames);
 const witness=sandbox.fallenCell('citizen-discharge-thrower',0,0,64);
 assets.extraAtlases.push({name:'citizen-prone-world',w:64,h:64,cellHeight:64,entries:[witness]});
 nativeArt.citizenProne='citizen-prone-world';
 const left=assets.extraAtlases.find(a=>a.name==='citizen-world').entries.filter(e=>e.dx===256).map(e=>({...e,dx:0,flip:true}));assets.extraAtlases.push({name:'citizen-left-world',w:64,h:512,cellHeight:64,entries:left});nativeArt.citizenLeft='citizen-left-world';return runtime;};
