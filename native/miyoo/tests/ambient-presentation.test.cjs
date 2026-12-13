'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createSession}=require('../test-node.cjs');
function probe(){const rows=[],g={fillStyle:'',fillRect(...args){rows.push([...args,this.fillStyle]);}},c={scene:'street',quest:{},reduce:{matches:false},Native:{box:(...a)=>rows.push(a)},nativeCanvas:()=>g,Math:Object.create(Math)};c.Math.random=()=>{throw Error('Ambient effects must not use gameplay randomness');};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../ambient-presentation.js'),'utf8'),c);return{rows,c,run:s=>vm.runInContext(s,c)};}

test('original street dust moves within source limits without consuming randomness and obeys reduced motion',()=>{
 const p=probe();p.run('drawNativeWorldAmbientBeforeActors(0)');const first=structuredClone(p.rows);assert.equal(first.length,30);assert.ok(first.every(r=>r[0]>=0&&r[0]<640&&r[1]>=30&&r[1]<120&&r[2]===2&&r[3]===1&&r[4]==='#b8aa9044'));
 p.rows.length=0;p.run('drawNativeWorldAmbientBeforeActors(3)');assert.notDeepEqual(p.rows,first);p.rows.length=0;p.c.reduce.matches=true;p.run('drawNativeWorldAmbientBeforeActors(3)');assert.equal(p.rows.length,0);
 p.c.reduce.matches=false;p.c.scene='temple';p.run('drawNativeWorldAmbientBeforeActors(3)');assert.equal(p.rows.length,0);
});

test('burning tavern retains source tint and moving embers while reduced motion keeps only the tint',()=>{
 const p=probe();p.c.scene='tavern';p.run('drawNativeWorldAmbientAfterActors(0)');assert.equal(p.rows.length,0);p.c.quest.burned=true;p.run('drawNativeWorldAmbientAfterActors(0)');assert.equal(p.rows.length,13);assert.deepEqual(p.rows[0],[0,0,640,400,'rgba(80,55,38,.1)']);const first=structuredClone(p.rows);
 p.rows.length=0;p.run('drawNativeWorldAmbientAfterActors(3)');assert.notDeepEqual(p.rows.slice(1),first.slice(1));assert.ok(p.rows.slice(1).every(r=>r[0]>=430&&r[0]<=550&&r[1]>=30&&r[1]<=350&&r[4]==='#ffb97377'));
 p.rows.length=0;p.c.reduce.matches=true;p.run('drawNativeWorldAmbientAfterActors(3)');assert.deepEqual(p.rows,[[0,0,640,400,'rgba(80,55,38,.1)']]);
});

test('briefing warm glow follows the source low alpha and native map origin without affecting the title',()=>{
 const p=probe();p.run('drawNativeBriefingGlow(0)');assert.deepEqual(p.rows[0],[0,120,640,220,'#db9c58',5]);p.run('drawNativeBriefingGlow(.5)');assert.ok(p.rows[1][5]>5&&p.rows[1][5]<=9);p.rows.length=0;p.c.reduce.matches=true;p.run('drawNativeBriefingGlow(2)');assert.equal(p.rows.length,0);
});

test('opening ambient animation pauses with the actual game clock while inventory keeps the map fixed',async()=>{
 const a=createSession();await a.run("(async()=>{initialize('freya');await dismiss();})()");a.evaluate('Port.render()');const dust=()=>a.drawing().filter(c=>c.op==='box'&&c.args[4]==='#b8aa90');const first=dust();assert.equal(first.length,30);a.evaluate('Port.tick(.5);Port.render()');assert.notDeepEqual(dust(),first);
 a.evaluate("openOverlay('inventory');Port.render()");const frozen=dust();a.evaluate('Port.tick(2);Port.render()');assert.deepEqual(dust(),frozen);assert.deepEqual(a.drawing().find(c=>c.op==='background').args,['street',40]);assert.equal(a.evaluate('errors.length'),0);
});

test('Kintargo reflections follow the painted waterline and freeze with the game clock',async()=>{
 const a=createSession();
 await a.run("(async()=>{initialize('freya');await dismiss();})()");
 const engine=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
 const src=engine.slice(engine.indexOf('function harborReflections('),engine.indexOf('function drawMapLights('));
 const ctx={scene:'street',reduce:{matches:false},Math:Object.create(Math)};
 ctx.Math.random=()=>{throw Error('Reflections must not consume game randomness');};
 vm.runInNewContext(src,ctx);
 const strokes=t=>{
  const rows=[];
  ctx.harborReflections((x,y,w,h,c,alpha)=>rows.push([x,y+40,w,h,c,Math.round(255*alpha)]),t);
  return rows;
 };
 for(let i=0;i<256;i++){
  const rows=strokes(i/8);
  assert.ok(rows.length&&rows.length<=42);
  assert.deepEqual(rows,strokes(i/8+.12));
  for(const [x,y,w,h,,a]of rows){
   assert.ok([x,y,w].every(Number.isInteger)&&h===1&&w>0&&a>=0&&a<=155);
   assert.ok(x>=471&&x+w<=497&&y>=340&&y<=397||x>=524&&x+w<=547&&y>=374&&y<=424);
  }
 }
 const drawn=()=>a.drawing().filter(c=>c.op==='box'&&['#052346','#ffb958','#ffe8ac'].includes(c.args[4])).map(c=>c.args);
 for(const t of [0,.5,1.375,5.25]){
  a.evaluate('clock='+t+';Port.render()');
  assert.deepEqual(drawn(),strokes(t));
 }
 assert.notDeepEqual(strokes(0),strokes(.5));
 a.evaluate("openOverlay('inventory');Port.render()");
 const frozen=drawn();
 assert.ok(frozen.length);
 a.evaluate('Port.tick(2);Port.render()');
 assert.deepEqual(drawn(),frozen);
 a.evaluate('reduce.matches=true;Port.render()');
 assert.deepEqual(drawn(),[]);
 ctx.reduce.matches=true;
 assert.deepEqual(strokes(0),[]);
 ctx.reduce.matches=false;ctx.scene='tavern';
 assert.deepEqual(strokes(0),[]);
});

test('the six Uskwood visits share one small hearth until the rafters catch',()=>{
 const a=createSession();
 const scenes=JSON.parse(a.evaluate('JSON.stringify(scenes)'));
 const rooms=Object.keys(scenes).filter(id=>scenes[id].image==='uskwood-inn-v1.png');
 assert.deepEqual(rooms.sort(),['covert_briefing','disruption_briefing','disruption_report','uskwood_hideout','uskwood_inn','uskwood_last_night']);
 const engine=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
 const ctx={scene:rooms[0],scenes,quest:{},reduce:{matches:false}};
 vm.runInNewContext(engine.slice(engine.indexOf('function fieldHearth('),engine.indexOf('function harborReflections(')),ctx);
 const strokes=t=>{
  const rows=[];
  ctx.fieldHearth((x,y,w,h,c,alpha)=>rows.push([x,y+40,w,h,c,Math.round(255*alpha)]),t);
  return rows;
 };
 // One combined cycle of center, left and right flames.
 for(let i=0;i<16*13*11;i++){
  const rows=strokes(i/8);
  assert.ok(rows.length>0&&rows.length<=24);
  for(const [x,y,w,h,,alpha]of rows){
   assert.ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0&&alpha>=0&&alpha<=255);
   assert.ok(x>=166&&x+w<=184&&y>=136&&y+h<=181);
   if(y>=163)assert.equal(h,1,'only reflected light below the grate');
  }
 }
 assert.notDeepEqual(strokes(0),strokes(.5));
 const backdrop=(id,reduced=false,burned=false)=>{
  a.evaluate(`scene='${id}';clock=.5;reduce.matches=${reduced};quest.uskwoodBurned=${burned};Native.scope('world');drawWorldBackdrop()`);
  return a.drawing().filter(c=>c.op==='box').map(c=>c.args);
 };
 for(const room of rooms){
  assert.deepEqual(backdrop(room),strokes(.5));
  assert.deepEqual(backdrop(room,true),[]);
 }
 assert.deepEqual(backdrop('uskwood_last_night',false,true),[]);
 assert.deepEqual(backdrop('hardship_hall'),[]);
});

test('the Longacre fires stay inside their own grates with the same timing in both editions',()=>{
 const a=createSession();
 const engine=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
 const ctx={scenes:JSON.parse(a.evaluate('JSON.stringify(scenes)')),quest:{},reduce:{matches:false}};
 vm.runInNewContext(engine.slice(engine.indexOf('function fieldHearth('),engine.indexOf('function harborReflections(')),ctx);
 function strokes(scene,t){
  const rows=[];
  ctx.scene=scene;
  ctx.fieldHearth((x,y,w,h,c,alpha)=>rows.push([x,y+40,w,h,c,Math.round(255*alpha)]),t);
  return rows;
 }
 for(const [id,fps,xmin,xmax,ymin,ymax] of [
  ['last_stand',8,552,571,164,195],['accuser_home',6,186,204,85,112],['fort_rest',6,186,204,85,112]
 ]){
  const baseline=strokes(id,0);
  assert.deepEqual(strokes(id,.98/fps),baseline);
  assert.notDeepEqual(strokes(id,1/fps),baseline);
  for(let i=0;i<16*13*11;i++){
   const cells=strokes(id,i/fps);
   assert.ok(cells.length>=22&&cells.length<=24);
   for(const [x,y,w,h,,alpha] of cells){
    assert.ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0&&alpha>=0&&alpha<=255);
    assert.ok(x>=xmin&&x+w<=xmax&&y>=40+ymin&&y+h<=40+ymax);
    if(y>=40+(id==='last_stand'?183:98))assert.equal(h,1);
   }
  }
  for(const t of [0,.375,1.5,2.05]){
   a.evaluate(`scene='${id}';clock=${t};reduce.matches=false;Native.scope('world');drawWorldBackdrop()`);
   assert.deepEqual(a.drawing().filter(c=>c.op==='box').map(c=>c.args),strokes(id,t));
  }
  a.evaluate("reduce.matches=true;Native.scope('world');drawWorldBackdrop()");
  assert.equal(a.drawing().filter(c=>c.op==='box').length,0);
 }
 assert.deepEqual(strokes('fort_rest',.62),strokes('accuser_home',.62));
});

test('the market tide follows the same stone steps and piles on both visits',()=>{
 const a=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter37-v39.json'),'utf8')});
 a.evaluate('resume()');
 const src=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
 const ctx={scene:'remesiana',reduce:{matches:false}};
 vm.runInNewContext(src.slice(src.indexOf('function remesianaTide('),src.indexOf('function drawMapLights(')),ctx);
 const waves=t=>{
  const calls=[];
  ctx.remesianaTide((x,y,w,h,c,alpha)=>calls.push([x,y+40,w,h,c,Math.round(255*alpha)]),t);
  return calls;
 };
 const tones=new Set(waves(0).concat(waves(2.5)).map(c=>c[4]));
 const actual=()=>a.drawing().filter(c=>c.op==='box'&&tones.has(c.args[4])&&c.args[1]>329&&c.args[1]<440).map(c=>c.args);
 for(let i=0;i<40;i++){
  const t=i/8,calls=waves(t);
  assert.ok(calls.length>30&&calls.length<=72);
  assert.deepEqual(calls,waves(t+.12));
  for(const [x,y,w,h,,alpha] of calls){
   assert.ok(x>=46&&x+w<=640&&y>=331&&y+h<=424&&w>0&&h<=2);
   assert.ok(alpha>=0&&alpha<=180);
   if(x>=614)assert.ok(y>=412,'east pile stays above its reflection');
  }
  a.evaluate('clock='+t+';Port.render()');
  assert.deepEqual(actual(),calls);
 }
 assert.notDeepEqual(waves(0),waves(2.5));
 a.evaluate('reduce.matches=true;Port.render()');
 assert.deepEqual(actual(),[]);
 ctx.reduce.matches=true;
 assert.deepEqual(waves(0),[]);
 ctx.reduce.matches=false;ctx.scene='western_star';
 assert.deepEqual(waves(0),[]);
});

test('the title spells and braziers stay inside the painted highlights and leave the logo still',()=>{
 const a=createSession(),ctx={Math:Object.create(Math)};
 ctx.Math.random=()=>{throw Error('Title animation must not advance the dice');};
 const s=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8');
 vm.runInNewContext(s.slice(s.indexOf('const TITLE_SPARKS='),s.indexOf('function fieldHearth(')),ctx);
 const strokes=t=>{
  const result=[];
  ctx.titleFire((x,y,w,h,color,alpha)=>result.push([x,y,w,h,color,Math.round(alpha*255)]),t);
  return result;
 };
 for(let n=0;n<46*43;n++){
  const cells=strokes(n/16);
  assert.ok(cells.length>=14&&cells.length<=36);
  for(const [x,y,w,h,,alpha] of cells){
   assert.ok([x,y,w,h].every(Number.isInteger)&&w>0&&h>0&&alpha>0&&alpha<=255);
   assert.ok((x>=18&&x+w<=88&&y>=122||x>=447&&x+w<=628&&y>=138)&&y+h<=262);
  }
 }
 assert.deepEqual(strokes(0),strokes(.061));
 assert.notDeepEqual(strokes(0),strokes(1/16));
 const marks=()=>a.drawing().filter(c=>c.op==='box'&&c.args.length===6&&c.args[1]>=122&&c.args[1]<262).map(c=>c.args);
 a.evaluate('Port.startBoot()');
 const before=a.files();
 for(const mode of ['boot','title','menu']){
  for(const t of [0,1.25,2.125,8.25]){
   a.evaluate(`mode='${mode}';wallClock=${t};reduce.matches=false;Port.render()`);
   assert.deepEqual(marks(),strokes(t));
  }
  a.evaluate('reduce.matches=true;Port.render()');
  assert.deepEqual(marks(),[]);
 }
 assert.deepEqual(a.files(),before);
});
