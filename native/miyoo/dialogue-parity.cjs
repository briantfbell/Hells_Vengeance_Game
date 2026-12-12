'use strict';
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn');
exports.extend=function(root,sandbox,assets,nativeArt){
 const source=fs.readFileSync(path.join(root,'art-test/presentation-polish.js'),'utf8');
 const functions=new Map(),values=new Map();
 function visit(n){if(!n||typeof n!=='object')return;if(n.type==='FunctionDeclaration')functions.set(n.id.name,n);if(n.type==='VariableDeclarator'&&n.id.type==='Identifier')values.set(n.id.name,n.init);for(const v of Object.values(n))if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')visit(v);}
 visit(acorn.parse(source,{ecmaVersion:'latest'}));
 const names=['captive','captivePoints','banter'];
 if(!values.has('captiveLocations')||!values.has('journeyEffects')||names.some(n=>!functions.has(n)))throw Error('Review original optional dialogue/journey metadata');
 // Data and functions are emitted verbatim in a private lexical scope, retaining
 // source gates/text without adding broad browser DOM dependencies.
 const declaration='const captiveLocations='+source.slice(values.get('captiveLocations').start,values.get('captiveLocations').end)+';';
 const original=names.map(n=>{const f=functions.get(n);return source.slice(f.start,f.end);}).join('\n');
 const effects=source.slice(values.get('journeyEffects').start,values.get('journeyEffects').end);
 nativeArt.journeyEffects=JSON.parse(require('node:vm').runInNewContext('JSON.stringify('+effects+')'));
 const engine=fs.readFileSync(path.join(root,'art-test/chapter-engine.js'),'utf8'),bell=acorn.parse(engine,{ecmaVersion:'latest'}).body.find(n=>n.type==='FunctionDeclaration'&&n.id.name==='drawBellRope');
 if(!bell)throw Error('Missing source bell detail');
 return '\nObject.assign(PresentationPolish,(()=>{'+declaration+'\n'+original+'\nreturn {captive,captivePoints,banter};})());\n'+
  'const nativeDrawBellRope=(()=>{const rect=(x,y,w,h,color)=>Native.box(Math.round(x),Math.round(y+40),w,h,color);\n'+engine.slice(bell.start,bell.end)+'\nreturn drawBellRope;})();\n';
};
