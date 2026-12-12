'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),acorn=require('acorn');
const ALIASES={movementCast:'political-cast-v1.png',authority:'longacre-authority-cast.png',later:'longacre-later-cast.png',revelations:'longacre-revelations.png'};

function visit(node,fn){if(!node||typeof node!=='object')return;fn(node);for(const value of Object.values(node))if(Array.isArray(value))value.forEach(n=>visit(n,fn));else if(value&&typeof value==='object')visit(value,fn);}
function originalBranch(source){
 let world;visit(acorn.parse(source,{ecmaVersion:'latest'}),n=>{if(n.type==='FunctionDeclaration'&&n.id.name==='world')world=n;});
 if(!world)throw Error('Missing original PresentationPolish.world');
 const branch=world.body.body.find(n=>n.type==='IfStatement'&&source.slice(n.test.start,n.test.end).includes("scene==='execution_square'"));
 if(!branch)throw Error('Missing original execution-square pikes');
 const statement=source.slice(branch.start,branch.end);
 if(!statement.includes("scene==='execution_square'&&quest.executionResolved&&!quest.bodiesMissing"))throw Error('Review changed original execution-head gates');
 let heads,image;visit(branch,n=>{
  if(n.type==='ForOfStatement'&&n.right.type==='ArrayExpression')heads=n.right.elements.map(e=>e.elements.map(v=>v.value));
  if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.object.name==='g'&&n.callee.property.name==='drawImage')image=n;
 });
 if(JSON.stringify(heads)!==JSON.stringify([['bo_gramel',252],['riley',404]])||!image||image.arguments.length!==9||image.arguments[6].value!==123||image.arguments[7].value!==15||image.arguments[8].value!==17)throw Error('Review changed original execution-head geometry');
 return {statement,heads};
}
exports.originalBranch=originalBranch;
exports.extend=function(root,sandbox,assets,nativeArt){
 if(nativeArt.executionPikes)throw Error('Execution pikes already installed');
 const source=fs.readFileSync(path.join(root,'art-test/presentation-polish.js'),'utf8'),original=originalBranch(source),models={},crops={},images={},entries=[],atlas='execution-pike-heads',cell=32;
 for(const [id]of original.heads){
  const m=sandbox.FUTURE_NPCS?.[id],f=m?.frame,src=m?.source?.endsWith('.png')?m.source:ALIASES[m?.source];
  if(!f||!src||path.basename(src)!==src)throw Error('Missing original execution-head model '+id);
  const crop=sandbox.DIALOGUE_FACE_CROPS?.[id]||{x:f.x+f.w*.25,y:f.y,w:f.w*.5,h:f.w*.5},png=fs.readFileSync(path.join(root,'art-test',src)),width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  if(png.toString('hex',0,8)!=='89504e470d0a1a0a'||!['x','y','w','h'].every(k=>Number.isFinite(crop[k]))||crop.x<0||crop.y<0||crop.w<=0||crop.h<=0||crop.x+crop.w>width||crop.y+crop.h>height)throw Error('Execution-head crop outside source '+id);
  const index=entries.length;
  models[id]=JSON.parse(JSON.stringify(m));if(sandbox.DIALOGUE_FACE_CROPS?.[id])crops[id]={...crop};
  const im=images[m.source]||(images[m.source]={nativeAtlas:atlas,nativeCell:cell,nativeColumns:2,nativeFrames:[]});
  // GDI centers the odd-height17px source at y8; the native Canvas square
  // adapter rounds the destination halfway up, so shift it back one pixel.
  im.nativeFrames.push({...crop,nativeIndex:index,nativeWidth:15,nativeHeight:17,nativeShiftY:-1});
  entries.push({src,...crop,basis:crop.h,dx:index*cell,dy:0,size:cell,height:17,targetWidth:15,centered:true});
 }
 assets.extraAtlases.push({name:atlas,w:cell*2,h:cell,cellHeight:cell,entries});
 nativeArt.executionPikes={models,crops,images,source:'art-test/presentation-polish.js',sourceSHA256:crypto.createHash('sha256').update(source).digest('hex'),atlas,cacheBytes:cell*2*cell*4};
 // Include the original conditional and draw calls unchanged. Krenshar is
 // already provided by the chapter NPC renderer and is deliberately omitted.
 return '\nfunction drawNativeExecutionPikes(g){const {models:FUTURE_NPCS,crops:DIALOGUE_FACE_CROPS,images:art}=NATIVE_ART.executionPikes;\n'+original.statement+'\n}\n';
};
