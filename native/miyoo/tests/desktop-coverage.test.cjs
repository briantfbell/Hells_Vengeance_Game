'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const base=path.resolve(__dirname,'..'),root=path.resolve(base,'../..'),coverage=require('../desktop-coverage.cjs');
const source=fs.readFileSync(path.join(base,'desktop-coverage.cjs'),'utf8'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),hash=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
function mocked(overrides={},missing=[]){const map=new Map(Object.entries(overrides).map(([file,data])=>[path.resolve(file),data])),absent=new Set(missing.map(file=>path.resolve(file))),m={exports:{}};const fake={...fs,readFileSync(file,options){const key=path.resolve(file);if(!map.has(key))return fs.readFileSync(file,options);const bytes=Buffer.isBuffer(map.get(key))?map.get(key):Buffer.from(map.get(key));return typeof options==='string'||options?.encoding?bytes.toString(typeof options==='string'?options:options.encoding):bytes;},existsSync:file=>!absent.has(path.resolve(file))&&fs.existsSync(file),writeFileSync(){throw Error('Coverage must remain read-only');}};const c={module:m,exports:m.exports,__dirname:base,require:id=>id==='node:fs'?fake:id==='acorn'?require('acorn'):require(id)};vm.runInNewContext(source,c,{filename:'isolated-desktop-coverage.cjs'});return m.exports;}
const plain=value=>JSON.parse(JSON.stringify(value));

test('the generated provenance classifies every current desktop entrypoint in order and hashes all native-used inputs',()=>{
 const contract=coverage.create(root),scripts=coverage.scripts(html),provenance=JSON.parse(fs.readFileSync(path.join(base,'build/provenance.json'),'utf8'));assert.equal(scripts.length,104);assert.equal(new Set(scripts).size,104);assert.deepEqual(contract.entries.map(e=>e.source),scripts);assert.equal(contract.contractSHA256,hash(fs.readFileSync(path.join(base,'desktop-coverage-contract.json'))));
 for(const entry of contract.entries){assert.ok(['embedded','data','adapted'].includes(entry.kind));assert.ok(entry.native.length&&entry.note);assert.equal(entry.sha256,hash(fs.readFileSync(path.join(root,entry.source))));}
 const local=contract.entries.find(e=>e.source==='art-test/local-lighting.js');
 assert.equal(local.kind,'adapted');
 assert.ok(!provenance.inputs[local.source]&&!provenance.inputs['art-test/local-lighting.png']);
 assert.equal(provenance.generator,2);assert.equal(Object.keys(provenance.inputs).length,99);
 assert.equal(provenance.inputs['art-test/field-light.js'],hash(fs.readFileSync(path.join(root,'art-test/field-light.js'))));
 assert.equal(provenance.inputs['art-test/loading-harbor.js'],hash(fs.readFileSync(path.join(root,'art-test/loading-harbor.js'))));
 assert.ok(provenance.inputs['art-test/chapter-npcs.js']&&provenance.inputs['art-test/sprite-clean-rects.js']);assert.deepEqual(provenance.desktopCoverage,contract);
});

test('the read-only coverage guard rejects newly added or reordered desktop scripts',()=>{
 const file=path.join(root,'index.html'),scripts=coverage.scripts(html);assert.throws(()=>mocked({[file]:html.replace('</body>','<script src="art-test/future-chapter.js"></script></body>')}).create(root),/script list\/order changed/);
 for(const tag of ["<SCRIPT defer SRC = 'art-test/future-chapter.js'></SCRIPT>",'<script src=art-test/future-chapter.js></script>'])assert.throws(()=>mocked({[file]:html.replace('</body>',tag+'</body>')}).create(root),/script list\/order changed/);
 assert.deepEqual(coverage.scripts('<!-- <script src="ignored.js"></script> --><script SRC = \'active.js\'></script>'),['active.js']);
 const reordered=html.replace('src="'+scripts[0]+'"','src="temporary-order-swap"').replace('src="'+scripts[1]+'"','src="'+scripts[0]+'"').replace('src="temporary-order-swap"','src="'+scripts[1]+'"');assert.throws(()=>mocked({[file]:reordered}).create(root),/script list\/order changed/);
});

test('new public exports on window or a top-level const module require an explicit coverage review',()=>{
 const inventory=path.join(root,'art-test/inventory.js'),original=fs.readFileSync(inventory,'utf8'),changed=original.replace('return {fresh,','return {futureInventoryAction,fresh,');assert.notEqual(changed,original);assert.throws(()=>mocked({[inventory]:changed}).create(root),/module exports changed.*inventory\.js/);
 const title=path.join(root,'art-test/title-screen.js'),old=fs.readFileSync(title,'utf8'),next=old.replace('return {load,show,','return {futureTitleAction,load,show,');assert.notEqual(next,old);assert.throws(()=>mocked({[title]:next}).create(root),/module exports changed.*title-screen\.js/);
 const exports=coverage.exportedModules("const Public=(()=>{const privateCache=(()=>{return {hidden};})();return {z,a,z};})();window['Other']=(()=>{return {draw};})();");assert.deepEqual(plain(exports),[{name:'Other',exports:['draw']},{name:'Public',exports:['a','z']}]);
});

test('missing native implementations or unclassified entries cannot produce a passing contract',()=>{
 assert.throws(()=>mocked({},[path.join(base,'runtime.js')]).create(root),/Missing native coverage implementation runtime\.js/);
 const file=path.join(base,'desktop-coverage-contract.json'),contract=JSON.parse(fs.readFileSync(file,'utf8'));delete contract.entries[0].note;assert.throws(()=>mocked({[file]:JSON.stringify(contract)}).create(root),/Unclassified desktop source/);
 const bad=JSON.parse(fs.readFileSync(file,'utf8'));bad.version=2;assert.throws(()=>mocked({[file]:JSON.stringify(bad)}).create(root),/Unsupported desktop coverage contract/);
});
