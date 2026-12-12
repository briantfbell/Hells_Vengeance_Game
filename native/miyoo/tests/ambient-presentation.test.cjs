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
