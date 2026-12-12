'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),acorn=require('acorn');
exports.extend=function(root,sandbox,assets,nativeArt){
 let runtime=require('./story-assets.cjs').extend(root,sandbox,assets,nativeArt,{chapter:66,module:'BarleybridgeScout',source:'barleybridge-scout.js',actors:[],register:true,title:'BARLEYBRIDGE AND EPILOGUE',previous:'ilniusTempleComplete',started:'barleybridgeReached',complete:'guapoBanquetComplete',completeRequires:['barleybridgePlanReviewed'],requires:{barleybridgeCrossingSeen:['barleybridgeReached'],barleybridgeGateSeen:['barleybridgeCrossingSeen'],barleybridgeScoutComplete:['barleybridgeGateSeen'],barleybridgePlanReviewed:['barleybridgeScoutComplete']}});
 for(const [src,key]of [['guapo-banquet-outro-v1.png','journey-guapo-outro'],['transition-tathlum-plans-v1.png','journey-tathlum-final-plans']]){
  assets.maps[key]=src;const layer={foreground:src,contain:true,background:{type:'solid',color:'#0b1018'}};sandbox.MAP_LAYERS[key]=layer;assets.mapLayers[key]=layer;nativeArt.journeyMaps={...nativeArt.journeyMaps,[src]:key};
 }
 const preview=fs.readFileSync(path.join(root,'art-test/chapter-map-preview.js'),'utf8'),ui=fs.readFileSync(path.join(root,'art-test/handheld-ui.js'),'utf8');
 vm.runInContext(preview,sandbox);const ast=acorn.parse(ui,{ecmaVersion:'latest'});let node;
 function visit(n){if(!n||typeof n!=='object')return;if(n.type==='VariableDeclarator'&&n.id.name==='planningMaps')node=n.init;for(const value of Object.values(n))if(Array.isArray(value))value.forEach(visit);else if(value&&typeof value==='object')visit(value);}
 visit(ast);if(!node)throw Error('Missing source planning map catalogue');const maps=vm.runInNewContext('('+ui.slice(node.start,node.end)+')');
 nativeArt.planningMaps=Object.entries(maps).map(([id,label])=>({id,label,scene:'plan-'+id}));
 for(const item of nativeArt.planningMaps){const layer={foreground:item.id+'.png',contain:true,background:{type:'solid',color:'#0b1018'}};if(!sandbox.ChapterMapPreview.layouts[item.id])throw Error('Missing planning layout '+item.id);assets.maps[item.scene]=item.id+'.png';sandbox.MAP_LAYERS[item.scene]=layer;assets.mapLayers[item.scene]=layer;}
 const atlas='chapter-66-planning-cast',cell=128,entries=[],images={};
 for(const layout of Object.values(sandbox.ChapterMapPreview.layouts))for(const figure of layout.figures||[]){
  const model=sandbox.ChapterMapPreview.cast[figure.id],f=model.frames[0],height=figure.height,width=Math.round(f.w*height/f.h),image=images[model.src]||(images[model.src]={nativeAtlas:atlas,nativeCell:cell,nativeColumns:4,nativeFrames:[]});
  if(image.nativeFrames.some(frame=>frame.nativeHeight===height))continue;
  const i=entries.length;entries.push({src:model.src,...f,basis:f.h,dx:i%4*cell,dy:Math.floor(i/4)*cell,size:cell,height,targetWidth:width,centered:true});image.nativeFrames.push({...f,nativeWidth:width,nativeHeight:height,nativeIndex:i});
 }
 if(entries.length)assets.extraAtlases.push({name:atlas,w:cell*4,h:Math.ceil(entries.length/4)*cell,cellHeight:cell,entries});nativeArt.planningCast=images;
 runtime+='\n'+preview+'\n'+fs.readFileSync(path.join(__dirname,'planning-ui.js'),'utf8');
 return runtime;
};
