'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
async function opening(){const a=createSession();await a.run("(async()=>{initialize('freya');await dismiss();})()");return a;}
const backgrounds=a=>a.drawing().filter(c=>c.op==='background').map(c=>c.args);
function trackOpening(a){a.evaluate(`globalThis.paintOrder=[];const originalSprite=sprite,originalBlit=Native.blit;
 sprite=(id,x,y,...rest)=>{paintOrder.push({id,y:y-40,party:true});return originalSprite(id,x,y,...rest);};
 Native.blit=(...args)=>{if(args[0]==='walking'&&args[4]===320)paintOrder.push({id:['guard','barkeep','viggo'][args[3]/64],y:args[2]+24,party:false});return originalBlit(...args);};`);}
function leaderAndNPC(a,id){const rows=JSON.parse(a.evaluate('JSON.stringify(paintOrder)'));return{party:rows.findIndex(r=>r.party&&r.id==='freya'),npc:rows.findIndex(r=>!r.party&&r.id===id),rows};}

test('world map and gold location header stay fixed through X inventory, dialogue and notices',async()=>{
 const a=await opening();a.evaluate('Port.render()');const stable=backgrounds(a);assert.deepEqual(stable,[['street',40]]);
 const header=()=>a.drawing().find(c=>c.op==='text'&&c.args[0]===14&&c.args[1]===9&&c.args[3]==='#f2dba9');assert.ok(header());
 a.evaluate('Port.press(6);Port.release(6);Port.render()');assert.equal(a.evaluate('overlay.kind'),'inventory');assert.deepEqual(backgrounds(a),stable);assert.ok(header());
 assert.ok(a.drawing().some(c=>c.op==='box'&&c.args[0]===10&&c.args[1]===48),'inventory starts below the persistent map header');
 a.evaluate("Port.press(5);Port.release(5);say('freya','The scene stays at the same position.');Port.render()");assert.deepEqual(backgrounds(a),stable);assert.ok(header());
 a.evaluate("Port.press(4);Port.release(4);notice='Checkpoint saved';noticeUntil=wallClock+2;Port.render()");assert.deepEqual(backgrounds(a),stable);assert.ok(header());
 assert.ok(a.drawing().some(c=>c.op==='text'&&c.args[1]===43&&c.args[2]==='Checkpoint saved'),'notice occupies the map below the title instead of obscuring it');
});

test('ordinary journey uses the gameplay map position and title bar while the approved safehouse illustration retains its original layout',async()=>{
 const a=await opening();const body=Array.from({length:70},(_,i)=>'word'+i).join(' ');
 a.evaluate('journeyCard("Kintargo - Departure",'+JSON.stringify(body)+');Port.render()');assert.deepEqual(backgrounds(a),[['street',40]]);
 assert.ok(a.drawing().some(c=>c.op==='text'&&c.args[0]===14&&c.args[1]===9&&c.args[2]==='Kintargo - Departure'));
 assert.ok(!a.drawing().some(c=>c.op==='text'&&c.args[1]>=356&&c.args[2]==='Kintargo - Departure'),'location title is not repeated inside the reading panel');
 const seen=[];while(a.evaluate('!!journey')){a.evaluate('Port.render()');seen.push(...a.drawing().filter(c=>c.op==='text'&&[370,390,410].includes(c.args[1])&&c.args[3]==='#f1ede7').map(c=>c.args[2]));a.evaluate('Port.press(4);Port.release(4)');await a.run('Promise.resolve()');}
 assert.equal(seen.join(' '),body);
 a.evaluate("journeyCard('Kintargo - The safehouse','The city burns beyond the balcony.',()=>{},'transition-kintargo-safehouse-v1.png');Port.render()");assert.deepEqual(backgrounds(a),[['safehouse',0]]);
 assert.ok(a.drawing().some(c=>c.op==='text'&&c.args[1]===362&&c.args[2]==='Kintargo - The safehouse'));
 assert.ok(!a.drawing().some(c=>c.op==='text'&&c.args[1]===9),'illustrated card retains its full image without a map header');
});

test('opening Dottari and shopkeeper respect feet depth, drawing the party in front below them and behind above them',async()=>{
 const a=await opening();trackOpening(a);
 for(const [scene,id,x,below,above]of [['street','guard',472,232,152],['tavern','barkeep',264,168,88]]){
  a.evaluate('setScene('+JSON.stringify(scene)+','+x+','+below+');paintOrder=[];Port.render()');let p=leaderAndNPC(a,id);assert.ok(p.npc>=0&&p.party>p.npc,JSON.stringify(p.rows));
  a.evaluate('setScene('+JSON.stringify(scene)+','+x+','+above+');paintOrder=[];Port.render()');p=leaderAndNPC(a,id);assert.ok(p.party>=0&&p.npc>p.party,JSON.stringify(p.rows));
 }
 assert.equal(a.evaluate('errors.length'),0);
});

test('real eight-step temple approach draws Viggo before every companion standing below his feet',async()=>{
 const a=await opening();await a.run("(async()=>{for(const id of ['silver','stairs']){await walkNear(id);await key(4);await dismiss();}for(let i=0;i<8;i++)await key(0);})()");
 assert.equal(a.evaluate("scene==='temple'&&units[0].y===184&&nearPoint().id==='altar'"),true);trackOpening(a);a.evaluate('paintOrder=[];Port.render()');
 const p=leaderAndNPC(a,'viggo');assert.ok(p.npc>=0&&p.party>p.npc);assert.ok(p.rows.filter(r=>r.party).every(r=>r.y>136));assert.equal(p.rows.find(r=>r.id==='viggo').y,136);
});

test('later quartermaster and party share foot-depth ordering on the actual Ballerina quay',async()=>{
 const raw=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter49-v51.json'),'utf8'),a=createSession({primary:raw});a.evaluate('resume()');
 await a.run("chapterInteract('ballerinaLeaveHinji')");
 a.evaluate(`globalThis.actorOrder=[];const sourceParty=chapterActor,sourceNPC=drawChapterNPC;chapterActor=(u,s)=>{actorOrder.push({id:u.id,y:u.y,party:true});return sourceParty(u,s);};drawChapterNPC=u=>{actorOrder.push({id:u.id,y:u.y,party:false});return sourceNPC(u);};Port.render();`);
 const order=JSON.parse(a.evaluate('JSON.stringify(actorOrder)'));assert.ok(order.some(u=>u.party)&&order.some(u=>!u.party));
 for(let i=1;i<order.length;i++)assert.ok(order[i].y>=order[i-1].y,'actual later actors are drawn by source feet: '+JSON.stringify(order));
 assert.equal(a.evaluate('errors.length'),0);
});
