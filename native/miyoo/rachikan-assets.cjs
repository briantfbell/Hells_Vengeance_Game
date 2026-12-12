'use strict';
const fs=require('node:fs'),path=require('node:path');
exports.extend=function(root,sandbox,assets,nativeArt){
 const runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{
  chapter:51,module:'Rachikan',source:'rachikan.js',actors:['rachikan_pirate'],worldHeights:{rachikan_pirate:54},prone:['rachikan_pirate'],
  register:true,title:'RACHIKAN RAID',previous:'ballerinaWatchTaken',started:'rachikanReached',complete:'rachikanComplete',completeRequires:['rachikanRaidWon'],
  requires:{rachikanSurveyed:['rachikanReached'],rachikanRaidWon:['rachikanSurveyed']}
 });
 // chapter-assets already emits this exact definition for the early boarder model.
 // Install it here once, after Ballerina has installed its deck scene.
 const original=fs.readFileSync(path.join(root,'art-test/rachikan.js'),'utf8'),prefix='\n\n'+original;
 if(!runtime.startsWith(prefix+'\nRachikan.install();\n'))throw Error('Review Rachikan source reuse adapter');
 return runtime.slice(prefix.length);
};
