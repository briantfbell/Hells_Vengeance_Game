'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{createRequire}=require('node:module'),acorn=require('acorn');
const base=path.resolve(__dirname,'..'),root=path.resolve(base,'../..'),requireHere=createRequire(path.join(base,'generate.cjs')),pikes=require('../execution-pikes-assets.cjs'),{createSession}=require('../test-node.cjs');

// Read all installed source models in memory; never generate campaign/assets/saves.
function capture(){const source=fs.readFileSync(path.join(base,'generate.cjs'),'utf8'),stop=source.indexOf('nativeArt.musicCues=');assert.ok(stop>0);const host={structuredClone,__dirname:base,console:{log(){}},require:id=>id==='node:fs'?{...fs,mkdirSync(){},writeFileSync(){}}:id==='./execution-pikes-assets.cjs'?{extend:()=>''}:requireHere(id)};vm.runInNewContext(source.slice(0,stop)+'\nglobalThis.result={sandbox,assets,nativeArt};',host,{filename:'readonly-execution-pikes-capture'});return host.result;}
const bundle=capture(),before=bundle.assets.extraAtlases.length,emitted=pikes.extend(root,bundle.sandbox,bundle.assets,bundle.nativeArt),atlas=bundle.assets.extraAtlases[before],metadata=bundle.nativeArt.executionPikes;
function install(a){a.context.executionPikeRevision=metadata;a.evaluate('NATIVE_ART.executionPikes=executionPikeRevision');a.evaluate(emitted);}
function headBlits(frame){return frame.filter(d=>d.op==='blit'&&d.args[0]===atlas.name);}
function actualDraw(a){a.evaluate('Port.render()');return a.drawing().map(d=>({op:d.op,args:[...d.args]}));}
function branchCalls(quest,scene='execution_square'){const calls=[],c={NATIVE_ART:{executionPikes:metadata},quest,scene};vm.createContext(c);vm.runInContext(emitted,c);const g={fillRect(...a){calls.push({op:'rect',args:a,color:this.fillStyle});},drawImage(...a){calls.push({op:'image',args:a});}};c.drawNativeExecutionPikes(g);return calls;}

test('execution heads reuse the exact original world branch, crops and existing art in one8KiB atlas',()=>{
 const source=fs.readFileSync(path.join(root,'art-test/presentation-polish.js'),'utf8'),original=pikes.originalBranch(source);
 assert.ok(emitted.includes(original.statement),'original source gate, poles and image draw calls remain unchanged');assert.ok(!emitted.includes("scene==='ash_house'"),'the existing animated Krenshar is not duplicated');
 assert.equal(metadata.sourceSHA256,crypto.createHash('sha256').update(source).digest('hex'));assert.equal(metadata.cacheBytes,8192);assert.equal(atlas.w,64);assert.equal(atlas.h,32);assert.equal(atlas.entries.length,2);
 for(const [i,id]of ['bo_gramel','riley'].entries()){
  const m=bundle.sandbox.FUTURE_NPCS[id],f=m.frame,expected=bundle.sandbox.DIALOGUE_FACE_CROPS[id]||{x:f.x+f.w*.25,y:f.y,w:f.w*.5,h:f.w*.5},entry=atlas.entries[i];
  assert.deepEqual({x:entry.x,y:entry.y,w:entry.w,h:entry.h},JSON.parse(JSON.stringify(expected)));assert.equal(entry.height,17);assert.equal(entry.targetWidth,15);assert.equal(entry.size,32);assert.equal(entry.centered,true);
  const png=fs.readFileSync(path.join(root,'art-test',entry.src));assert.ok(entry.x>=0&&entry.y>=0&&entry.x+entry.w<=png.readUInt32BE(16)&&entry.y+entry.h<=png.readUInt32BE(20));
 }
 assert.equal(atlas.entries[0].src,'political-cast-v1.png');assert.equal(atlas.entries[1].src,'lore-longacre-v2.png');assert.deepEqual(metadata.crops.riley,{x:180,y:508,w:90,h:90});
 assert.deepEqual({x:atlas.entries[0].x,y:atlas.entries[0].y,w:atlas.entries[0].w,h:atlas.entries[0].h},{x:159.25,y:6,w:88.5,h:88.5},'Bo uses the world hook fallback, not the larger dialogue bust');
 assert.equal(branchCalls({executionResolved:true,bodiesMissing:false}).filter(c=>c.op==='image').length,2);
 for(const q of [{},{executionResolved:false},{executionResolved:true,bodiesMissing:true}])assert.equal(branchCalls(q).length,0);
 assert.equal(branchCalls({executionResolved:true},'church_night').length,0);
});

test('original church effects precede actors once, assassin strike stays above actors and Molthune movies retain their existing route',()=>{
 const render=fs.readFileSync(path.join(base,'render.js'),'utf8'),ast=acorn.parse(render,{ecmaVersion:'latest'}),f=name=>ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name),world=render.slice(f('drawChapterWorld').start,f('drawChapterWorld').end),ground=render.slice(f('drawChurchEffectsBeforeActors').start,f('drawChurchEffectsBeforeActors').end),above=render.slice(f('drawChurchProps').start,f('drawChurchProps').end);
 assert.ok(world.indexOf('drawNativeExecutionPikes(nativeCanvas())')<world.indexOf('const actors='));assert.ok(world.indexOf('drawChurchEffectsBeforeActors()')<world.indexOf('const actors='));assert.ok(world.indexOf('drawChurchProps()')>world.indexOf('for(let u of sortWorldActors(actors))'));
 assert.match(ground,/if\(!quest\.chapter7\)return;if\(!NativeSpellEffects\.churchBreach\(nativeCanvas\(\),clock\)\)ChurchArc\.effects\(nativeCanvas\(\),clock\)/);assert.ok(!ground.includes('drawAssassinStrike'));assert.ok(above.includes('ChurchArc.drawAssassinStrike'));assert.ok(!above.includes('ChurchArc.effects'));
 assert.equal((render.match(/ChurchArc\.effects\(/g)||[]).length,1,'coffins, tracks and ritual effects are not double-painted');assert.ok(world.indexOf('nativeStoryEffects(nativeCanvas(),clock)')>world.indexOf('for(let u of sortWorldActors(actors))'));assert.ok(world.includes('MolthuneCoffin?.scoutPose(u)')&&world.includes('MolthuneCoffin?.flightPose('));
 const desktop=fs.readFileSync(path.join(root,'art-test/chapter-engine.js'),'utf8');assert.ok(desktop.indexOf('ChurchArc.effects?.(ctx,t)')<desktop.indexOf('const drawables='),'pre-actor church effects match the desktop layer order');
 const source=fs.readFileSync(path.join(root,'art-test/molthune-coffin.js'),'utf8'),compiled=fs.readFileSync(path.join(base,'build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({scout,chase,breach,flight,scoutDuration,breachDuration,flightDuration,portals,scoutCover,droppedCoffin,hutCover}),install,load,mapImage')),'the original carried and dropped travel-coffin movie is preserved');
});

test('actual Angel Knight victory displays both source heads; the real missing-remains report removes them and party walks above both decorative coffins',async()=>{
 const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter5-v7.json'),'utf8'),a=createSession({primary:fixture}),frames={};install(a);a.evaluate('resume();let stageSeed=48277;Math.random=()=>{stageSeed=stageSeed*16807%2147483647;return(stageSeed-1)/2147483646;};');
 a.context.Native.snapshot=name=>{if(['dusk-square','chapter-six-complete'].includes(name))frames[name]=a.drawing().map(d=>({op:d.op,args:[...d.args]}));};
 await a.run('runChapterSixChecks()');assert.equal(a.evaluate('quest.executionResolved&&quest.boExecuted&&quest.chapter6Complete'),true);assert.equal(headBlits(frames['dusk-square']).length,0,'no heads appear before the original execution battle');
 const resolvedQuest=JSON.parse(a.evaluate('JSON.stringify(quest)')),frame=actualDraw(a),heads=headBlits(frame);assert.equal(heads.length,2);assert.deepEqual(heads.map(d=>d.args.slice(1,7)),[[237,155,0,0,32,32],[389,155,32,0,32,32]]);
 for(const x of [252,404]){assert.ok(frame.some(d=>d.op==='box'&&d.args[0]===x-1&&d.args[1]===162&&d.args[2]===3&&d.args[3]===91&&d.args[4]==='#5a4231'));assert.ok(frame.some(d=>d.op==='box'&&d.args[0]===x&&d.args[1]===157&&d.args[2]===1&&d.args[3]===10));}
 const firstParty=frame.findIndex(d=>d.op==='blit'&&d.args[0]==='walking');assert.ok(firstParty>frame.lastIndexOf(heads.at(-1)),'source pikes render below party actors');assert.equal(branchCalls(resolvedQuest).filter(c=>c.op==='image').length,2);

 await a.run("chapterInteract('churchArcRoad')");assert.equal(a.evaluate('scene'), 'church_night');const blocks=a.evaluate('JSON.stringify(scenes.church_night.blocks)');
 for(let i=0;i<5;i++)await a.run('key(0)');assert.equal(a.evaluate('units[0].y'),232,'actual movement crosses the left coffin display without a new collider');
 function checkCoffinLayer(){const before=a.evaluate('JSON.stringify(capture())'),f=actualDraw(a),props=f.map((d,i)=>({d,i})).filter(v=>v.d.op==='blit'&&v.d.args[0]==='chapter-7-props');assert.equal(props.length,2,'the two original empty coffins are painted once');assert.deepEqual(props.map(v=>v.d.args.slice(1,3)),[[280,235],[332,235]]);const party=f.map((d,i)=>({d,i})).filter(v=>v.d.op==='blit'&&v.d.args[0]==='walking');assert.ok(party.length>0&&party.every(v=>v.i>props.at(-1).i),'every party sprite is above both decorative coffins');assert.equal(a.evaluate('JSON.stringify(capture())'),before,'rendering props changes no story/resource fields');}
 checkCoffinLayer();await a.run('key(3)');await a.run('key(3)');assert.equal(a.evaluate('units[0].x'),360,'actual movement reaches the right coffin display');checkCoffinLayer();assert.equal(a.evaluate('JSON.stringify(scenes.church_night.blocks)'),blocks,'prop rendering never adds collision geometry');
 await a.run("chapterInteract('missingRemains')");assert.equal(a.evaluate('quest.bodiesMissing'),true);assert.equal(branchCalls(JSON.parse(a.evaluate('JSON.stringify(quest)'))).length,0,'source report hides both heads at its exact bodiesMissing gate');checkCoffinLayer();assert.equal(a.evaluate('errors.length'),0);
});

test('duplicate installation and invalid head crops fail before mutating asset metadata',()=>{
 assert.throws(()=>pikes.extend(root,bundle.sandbox,bundle.assets,bundle.nativeArt),/already installed/);const b=capture(),count=b.assets.extraAtlases.length;b.sandbox.DIALOGUE_FACE_CROPS.riley={x:999999,y:0,w:90,h:90};assert.throws(()=>pikes.extend(root,b.sandbox,b.assets,b.nativeArt),/crop outside source/);assert.equal(b.assets.extraAtlases.length,count);assert.equal(b.nativeArt.executionPikes,undefined);
});

test('opened doors, marked stones and the travel coffin stay behind field sprites',async()=>{
 for(const [checkpoint,chapter,shot,asset,op,count] of [
  ['28-v30','TwentyNine','senara-open-prison-wagon','senara-prison-road-open','crop',1],
  ['30-v32','ThirtyOne','chapter-thirty-one-complete','arego-outer-yard-open','crop',1],
  ['37-v39','ThirtyEight','remesiana-market-captives','remesiana-market-ruined','crop',1],
  ['56-v58','FiftySeven','barrow-old-grove','chapter-57-stones-world','blit',7],
  ['62-v64','SixtyThree','molthune-woman-at-hut','chapter-63-coffin-world','blit',1]
 ]){
  const primary=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter'+checkpoint+'.json'),'utf8');
  const a=createSession({primary});
  a.evaluate('resume()');
  let frame;
  a.context.Native.snapshot=name=>{if(name===shot)frame=a.drawing();};
  await a.run('runChapter'+chapter+'Checks()');
  assert.ok(frame,shot);
  const props=frame.filter(d=>d.op===op&&d.args[0]===asset);
  assert.equal(props.length,count,shot);
  const firstActor=frame.findIndex(d=>d.op==='blit'&&d.args[0]!==asset);
  assert.ok(frame.indexOf(props.at(-1))<firstActor,shot+' scenery must not erase a head or body');
 }
});
