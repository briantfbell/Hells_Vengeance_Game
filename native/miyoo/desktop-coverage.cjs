'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),acorn=require('acorn');
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
function scripts(html){return [...html.replace(/<!--[^]*?-->/g,'').matchAll(/<script\b[^>]*?\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)].map(m=>m[1]??m[2]??m[3]);}
function exportedModules(code){
 const modules=[],tree=acorn.parse(code,{ecmaVersion:'latest'}),topLevelDeclarations=new Set(tree.body.filter(n=>n.type==='VariableDeclaration').flatMap(n=>n.declarations));
 function collect(name,callee){
  const names=[];for(const statement of callee.body.body||[])if(statement.type==='ReturnStatement'&&statement.argument?.type==='ObjectExpression')for(const property of statement.argument.properties){const key=property.key?.name??property.key?.value;if(typeof key==='string')names.push(key);}
  modules.push({name,exports:[...new Set(names)].sort()});
 }
 function walk(n){
  if(!n||typeof n!=='object')return;
  if(n.type==='AssignmentExpression'&&n.left.type==='MemberExpression'&&n.left.object.name==='window'&&n.right.type==='CallExpression'&&['ArrowFunctionExpression','FunctionExpression'].includes(n.right.callee.type)){
   collect(n.left.property.name??n.left.property.value,n.right.callee);
  }
  if(n.type==='VariableDeclarator'&&topLevelDeclarations.has(n)&&n.id.type==='Identifier'&&n.init?.type==='CallExpression'&&['ArrowFunctionExpression','FunctionExpression'].includes(n.init.callee.type))collect(n.id.name,n.init.callee);
  for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);
 }
 walk(tree);return modules.sort((a,b)=>a.name.localeCompare(b.name));
}
function create(root){
 const contractPath=path.join(__dirname,'desktop-coverage-contract.json'),bytes=fs.readFileSync(contractPath),contract=JSON.parse(bytes);
 if(contract.version!==1||!Array.isArray(contract.entries))throw Error('Unsupported desktop coverage contract');
 const current=scripts(fs.readFileSync(path.join(root,'index.html'),'utf8'));
 if(JSON.stringify(current)!==JSON.stringify(contract.entries.map(e=>e.source)))throw Error('Desktop script list/order changed; audit and update the native coverage contract');
 const entries=contract.entries.map(entry=>{
  if(!['embedded','data','adapted'].includes(entry.kind)||!entry.native?.length||!entry.note)throw Error('Unclassified desktop source '+entry.source);
  const bytes=fs.readFileSync(path.join(root,entry.source)),modules=exportedModules(bytes.toString('utf8'));
  if(JSON.stringify(modules)!==JSON.stringify(entry.modules))throw Error('Desktop module exports changed; audit native dispatch for '+entry.source);
  for(const file of entry.native)if(!fs.existsSync(path.join(__dirname,file)))throw Error('Missing native coverage implementation '+file);
  return {...entry,sha256:hash(bytes)};
 });
 return {version:1,entrypoint:'index.html',contractSHA256:hash(bytes),entries};
}
exports.scripts=scripts;exports.exportedModules=exportedModules;exports.create=create;
