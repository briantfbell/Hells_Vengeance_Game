'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');

test('chapters without combat support add no canvases to a frame and all three allies still draw',()=>{
 const app=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter33-v35.json'),'utf8')});
 app.evaluate("resume();quest.aregoReeseReturned=true;quest.aregoCompanyFreed=true;setScene('arego_inferno_gate',328,296);startBattle(0,false,{kind:'arego_fex_rematch',enemies:[{id:'fex',name:'Fex',hp:5,max:94}]});battle.reveal=null;Port.render()");
 app.evaluate('let contexts=0;const createCanvas=nativeCanvas;nativeCanvas=(...args)=>{contexts++;return createCanvas(...args);};Port.render()');
 const before=app.drawing(),count=app.evaluate('contexts');
 assert.ok(count>0);
 assert.equal(before.filter(d=>d.op==='blit'&&d.args[0].startsWith('chapter-34-combat-support-')).length,3);
 app.evaluate('nativeStories.push({chapter:999,api:{}});contexts=0;Port.render()');
 assert.equal(app.evaluate('contexts'),count);
 assert.deepEqual(app.drawing(),before);
});

test('solid rectangles round translated edges independently and retain color, opacity, mirror and clip semantics',()=>{
 const app=createSession();
 app.evaluate("const g=nativeCanvas();g.fillStyle='#b8aa9044';g.fillRect(.6,.2,2,1);g.fillRect(.3,.4,-1.6,1.3);g.save();g.translate(20,10);g.scale(-2,1);g.fillStyle='rgba(80,55,38,.1)';g.globalAlpha=.5;g.globalCompositeOperation='lighter';g.fillRect(2,3,4,1);g.restore();g.fillRect(3,1,1,2);g.beginPath();g.rect(4,1,2,2);g.clip();g.fillRect(3,0,4,6)");
 assert.deepEqual(app.drawing().map(d=>d.args),[
  [1,40,2,1,'#b8aa90',68,0],[ -1,40,1,2,'#b8aa90',68,0],
  [8,53,8,1,'#503726',13,1],[3,41,1,2,'#b8aa90',68,0],[4,41,2,2,'#b8aa90',68,0]
 ]);
});
