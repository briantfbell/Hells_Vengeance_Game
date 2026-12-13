'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const key=(a,b)=>a.evaluate('Port.press('+b+');Port.release('+b+');if(overlay?.kind==="pause"||overlay?.kind.endsWith("-confirm")){Port.tick(0);Port.render()}');
async function opening(){const a=createSession();await a.run("(async()=>{initialize('freya');await dismiss();})()");return a;}
const textRows=a=>a.drawing().filter(c=>c.op==='text');

test('boot always presents Play and Exit to Root Menu while retaining new-game and checkpoint actions',async()=>{
 const a=createSession();a.evaluate('Port.startBoot();Port.render()');let rows=textRows(a).map(r=>r.args[2]);assert.ok(rows.includes("A: Play Hell's Vengeance"));assert.ok(rows.includes('B: Exit to Root Menu'));key(a,4);assert.equal(a.evaluate('mode'),'selection');key(a,5);key(a,5);assert.equal(a.quitRequests(),1);assert.equal(a.files().primary,'');
 const saved=await opening(),b=createSession({primary:saved.files().primary});b.evaluate('Port.startBoot();Port.render()');rows=textRows(b).map(r=>r.args[2]);assert.ok(rows.includes("A: Play Hell's Vengeance"));key(b,4);assert.equal(b.evaluate('mode'),'game');assert.equal(b.files().primary,saved.files().primary);
});

const bootFixture=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,'fixtures',name),'utf8');
function bootRows(a){
 a.evaluate('Port.render()');
 return textRows(a).map(r=>r.args[2]);
}

test('boot displays only the eligible checkpoint and defers recovery until A',()=>{
 const saved=bootFixture('checkpoint-chapter42-v44.json'),other=bootFixture('checkpoint-chapter66-v68.json');
 for(const [primary,backup,hint,count] of [
  [saved,other,"Resume Ch 42  Egorian - The Crown's Debrief",1],
  ['broken',saved,"Backup Ch 42  Egorian - The Crown's Debrief",2],
  ['broken','invalid','No valid checkpoint - Choose your lead',2],
  ['','','New Game - Choose your lead',2],
 ]){
  const a=createSession({primary,backup,slots:{1:other,2:'invalid'},previous:other}),files=a.files();
  a.evaluate('let probes=0;const read=Native.readSave;Native.readSave=n=>{probes++;return read(n)};Native.readSlot=Native.readPrevious=()=>{probes+=1000};Port.startBoot()');
  for(let i=0;i<5;i++)assert.deepEqual(bootRows(a),["A: Play Hell's Vengeance",'B: Exit to Root Menu',hint]);
  assert.equal(a.evaluate('probes'),count);
  for(const row of textRows(a))assert.ok(row.args[0]>=14&&row.args[0]+row.args[2].length*11<=626);
  key(a,4);
  assert.equal(a.evaluate('probes'),2*count,'single fresh eligibility check on Play');
  assert.equal(a.evaluate('mode'),primary===saved||backup===saved?'game':'selection');
  assert.equal(a.evaluate('noticeText()'),backup===saved?'Recovered backup checkpoint':'');
  assert.deepEqual(a.files(),files);
 }
});

test('boot rechecks changed files on Play and reflects a later slot load on return',()=>{
 const original=bootFixture('checkpoint-chapter42-v44.json'),next=bootFixture('checkpoint-chapter15-v17.json');
 const a=createSession({primary:original,slots:{1:next}});
 a.evaluate('Port.startBoot()');a.setFiles('invalid','');key(a,4);assert.equal(a.evaluate('mode'),'selection');
 key(a,5);assert.ok(bootRows(a).includes('No valid checkpoint - Choose your lead'));
 a.setFiles(original,'');key(a,4);assert.equal(a.evaluate('scene'),'egorian_sting_hall');
 for(const b of [8,7,1,1,1,4,4,1,4])key(a,b);
 assert.equal(a.evaluate('scene'),'fastness_tower_base');
 for(const b of [8,0,0,4,1,4,5])key(a,b);
 assert.equal(a.evaluate('mode'),'boot');
 assert.ok(bootRows(a).includes("Resume Ch 15  Valor's Fastness - Tower Base"));
 const files=a.files();key(a,5);assert.equal(a.quitRequests(),1);assert.deepEqual(a.files(),files);
});

test('main menu is a short wide two-column grid with spatial D-pad navigation and all four working actions',async()=>{
 const saved=await opening(),a=createSession({primary:saved.files().primary});key(a,4);a.evaluate('Port.render()');
 const positions=Object.fromEntries(textRows(a).filter(r=>['Continue Checkpoint','New Game','Controls','Exit to Root Menu'].includes(r.args[2])).map(r=>[r.args[2],r.args.slice(0,2)]));
 assert.deepEqual(positions,{'Continue Checkpoint':[36,375],'New Game':[36,414],'Controls':[342,375],'Exit to Root Menu':[342,414]});
 assert.ok(a.drawing().some(c=>c.op==='box'&&c.args[0]===14&&c.args[1]===326&&c.args[2]===612&&c.args[3]===138));
 for(const row of textRows(a))assert.ok(row.args[0]+row.args[2].length*11<=626,'main-menu text fits the screen');
 key(a,3);assert.equal(a.evaluate('selection'),2);key(a,4);assert.equal(a.evaluate('overlay.kind'),'details');key(a,5);
 key(a,1);assert.equal(a.evaluate('selection'),3);key(a,2);assert.equal(a.evaluate('selection'),1);key(a,4);assert.equal(a.evaluate('mode'),'selection');key(a,5);assert.equal(a.evaluate('selection'),1);key(a,0);key(a,4);assert.equal(a.evaluate('mode'),'game');assert.equal(a.evaluate('quest.briefed'),true);
 a.evaluate('TitleScreen.show(true)');key(a,3);key(a,1);key(a,4);assert.equal(a.quitRequests(),1);assert.equal(a.files().primary,saved.files().primary);
});

test('SELECT opens the same controls from Pause without losing the row, sound notice or save',async()=>{
 const a=await opening(), before=a.files(), state=a.evaluate('JSON.stringify(capture())');
 key(a,8);
 for(let i=0;i<3;i++)key(a,1);
 key(a,6); // Test chime leaves a five-second notice at y=400.
 key(a,9);
 assert.equal(a.evaluate('overlay.kind'),'controls');
 const controls=app=>{
   app.evaluate('Port.render()');
   const rows=textRows(app),start=rows.findLastIndex(r=>r.args[2]==='CONTROLS');
   assert.ok(start>=0);
   const card=rows.slice(start).filter(r=>r.args[2]!=='Playing test chime');
   for(const {args:[x,y,label]} of card){
     assert.ok(x>=20&&x+11*label.length<=620,label);
     assert.ok(y+20<=400||y>=422,label+' clear of notice');
   }
   return card.map(r=>r.args[2]);
 };
 const labels=controls(a);
 for(const label of ['D-pad','A','B','X','Y','START','SELECT','B or SELECT: Back'])assert.ok(labels.includes(label),label);
 assert.ok(textRows(a).some(r=>r.args[2]==='Playing test chime'));
 for(const b of [0,1,2,3,4,6,7])key(a,b);
 assert.equal(a.evaluate('overlay.kind'),'controls');
 key(a,9);
 assert.ok(a.evaluate("overlay.kind==='pause' && overlay.index===3 && musicPercent===50"));
 key(a,9);key(a,5);
 assert.ok(a.evaluate("overlay.kind==='pause' && overlay.index===3"));
 key(a,5);
 assert.equal(a.evaluate('JSON.stringify(capture())'),state);
 assert.deepEqual(a.files(),before);
 const menu=createSession({primary:before.primary});
 key(menu,4);key(menu,3);key(menu,4);
 assert.deepEqual(controls(menu),labels);
 key(menu,9);
 assert.ok(menu.evaluate("!overlay && mode==='menu' && selection===2"));
});

test('music starts at50 and actual pause controls cycle every permitted level without affecting effects or saved campaign data',async()=>{
 const a=await opening(),saved=a.files().primary;assert.equal(a.evaluate('musicPercent'),50);assert.equal(a.audioState.musicPercent,50);
 key(a,8);for(let i=0;i<3;i++)key(a,1);assert.equal(a.evaluate('overlay.index'),3);a.evaluate('Port.render()');assert.ok(textRows(a).some(r=>r.args[2]==='50%'&&r.args[3]==='#8fd8e3'));
 const levels=[];for(let i=0;i<5;i++){key(a,4);levels.push(a.audioState.musicPercent);assert.equal(a.audioState.musicMuted,a.audioState.musicPercent===0);}assert.deepEqual(levels,[75,100,0,25,50]);
 key(a,2);assert.equal(a.audioState.musicPercent,25);key(a,2);assert.equal(a.audioState.musicPercent,0);const before=a.soundEffects.length;key(a,6);assert.equal(a.soundEffects.length,before+1);assert.equal(a.soundEffects.at(-1),'confirm');assert.equal(a.audioState.musicPercent,0);
 key(a,3);assert.equal(a.audioState.musicPercent,25);key(a,5);a.evaluate('resume()');assert.equal(a.evaluate('musicPercent'),25);assert.equal(a.files().primary,saved);assert.equal(a.evaluate('errors.length'),0);
});

test('pause shows real available battery values and charging while unknown stays visibly unknown',async()=>{
 const a=await opening();key(a,8);a.evaluate('Port.render()');assert.ok(textRows(a).some(r=>r.args[2]==='BAT'));assert.ok(textRows(a).some(r=>r.args[2]==='--'&&r.args[3]==='#a79eac'));
 for(const percent of [0,14,84,100]){Object.assign(a.batteryState,{available:true,percent,charging:false});a.evaluate('Port.render()');const value=textRows(a).find(r=>r.args[0]===527&&r.args[2]===percent+'%');assert.ok(value);assert.equal(value.args[3],'#8fd8e3');assert.ok(value.args[1]<100);}
 a.batteryState.charging=true;a.evaluate('Port.render()');assert.ok(textRows(a).some(r=>r.args[0]===585&&r.args[2]==='+'));
 key(a,6);a.evaluate('Port.render()');assert.ok(a.drawing().some(c=>c.op==='box'&&c.args[0]===18&&c.args[1]===400&&c.args[4]==='#633b42'),'test-chime notice stays below the pause title and battery');
 Object.assign(a.batteryState,{available:false,percent:null,charging:null});a.evaluate('Port.render()');assert.ok(!textRows(a).some(r=>r.args[0]===527&&/%/.test(r.args[2])));assert.equal(a.evaluate('errors.length'),0);
});

test('pause Exit to Root Menu exits the app and Main menu returns to the native menu',async()=>{
 const a=await opening();key(a,8);assert.equal(a.evaluate('pauseRows()[5]'),'Exit to Root Menu');for(let i=0;i<4;i++)key(a,1);key(a,4);assert.equal(a.evaluate('mode'),'menu');assert.equal(a.quitRequests(),0);
 key(a,0);key(a,4);assert.equal(a.evaluate('mode'),'selection');key(a,5);key(a,0);key(a,4);assert.equal(a.evaluate('mode'),'game');key(a,8);for(let i=0;i<5;i++)key(a,1);key(a,4);assert.equal(a.quitRequests(),1);
});

test('the fresh title defaults to New Game only if both checkpoints are absent',()=>{
 const saved=bootFixture('checkpoint-chapter3-v6.json');
 for(const [primary,backup,pick,reads] of [
  ['','',1,2],[saved,'',0,1],['',saved,0,2],['damaged',saved,0,2],['damaged','',0,2]
 ]){
  const a=createSession({primary,backup,slots:{1:saved}}),files=a.files();
  a.evaluate('let titleReads=0;const read=Native.readSave;Native.readSave=n=>{titleReads++;return read(n)};Port.render()');
  const prompt=textRows(a).find(r=>r.args[2]==='Press A to Start').args;
  assert.equal(prompt[0]+prompt[2].length*5.5,320);
  assert.equal(a.evaluate('titleReads'),0);
  key(a,4);
  assert.equal(a.evaluate('selection'),pick);
  for(let i=0;i<6;i++)a.evaluate('Port.render()');
  assert.equal(a.evaluate('titleReads'),reads);
  assert.equal(a.evaluate('noticeText()'),'');
  assert.deepEqual(a.files(),files);
  key(a,4);
  if(pick)assert.equal(a.evaluate('mode'),'selection');
  else if(primary===saved||backup===saved){
   assert.equal(a.evaluate('mode'),'game');
   assert.equal(a.evaluate('noticeText()'),backup===saved?'Recovered backup checkpoint':'');
  }else assert.equal(a.evaluate('noticeText()'),'No valid checkpoint');
  assert.deepEqual(a.files(),files);
 }
});

test('unavailable storage keeps Continue and a second A retries the actual file',()=>{
 const saved=bootFixture('checkpoint-chapter3-v6.json');
 for(const unavailable of ['return null','throw Error("missing reader")']){
  const a=createSession({primary:saved}),files=a.files();
  a.evaluate(`const read=Native.readSave;Native.readSave=()=>{${unavailable}}`);
  key(a,4);
  assert.equal(a.evaluate('selection'),0);
  key(a,4);
  assert.equal(a.evaluate('noticeText()'),'Checkpoint read failed. Try again.');
  a.evaluate('Native.readSave=read');
  key(a,4);
  assert.equal(a.evaluate('mode'),'game');
  assert.deepEqual(a.files(),files);
 }
});

test('the title menu labels the settings path and frames exactly one action',()=>{
 const a=createSession(),before=a.files();
 key(a,4);
 for(const [index,move] of [[1,0],[0,3],[2,1],[3,2]]){
  a.evaluate('Port.render()');
  assert.equal(a.evaluate('selection'),index);
  assert.ok(textRows(a).some(r=>r.args[2]==='START then Y: Settings / saves'));
  const active=a.drawing().filter(r=>r.op==='box'&&r.args[4]==='#ffda84');
  assert.deepEqual(active.map(r=>r.args.slice(0,4)),[[index<2?28:334,367+39*(index%2),278,31]]);
  key(a,move);
 }
 key(a,8);key(a,7);a.evaluate('Port.render()');
 assert.ok(textRows(a).some(r=>r.args[2]==='SETTINGS & SAVES'));
 key(a,5);key(a,5);
 assert.equal(a.evaluate('mode'),'menu');
 assert.equal(a.evaluate('selection'),1);
 assert.deepEqual(a.files(),before);
});
