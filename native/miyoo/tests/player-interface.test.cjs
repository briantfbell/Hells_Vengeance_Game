'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const base=path.resolve(__dirname,'..'),helper=fs.readFileSync(path.join(base,'player-interface.js'),'utf8');
const value=(a,s)=>JSON.parse(a.evaluate('JSON.stringify('+s+')'));
const key=(a,b)=>a.evaluate('Port.press('+b+');Port.release('+b+')');
function start(fixture='checkpoint-chapter3-v6.json'){
 const a=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures',fixture),'utf8')});
 if(!a.evaluate("typeof NativePlayerMenu!=='undefined'"))a.evaluate(helper);
 // The isolated module can be tested before the root agent wires the two
 // production hooks. Once wired, all tests use the actual runtime hooks.
 if(!fs.readFileSync(path.join(base,'runtime.js'),'utf8').includes('NativePlayerMenu.key'))a.evaluate('const playerTestPress=Port.press;Port.press=b=>{if(overlay&&NativePlayerMenu.key(b))return;playerTestPress(b);};');
 if(!fs.readFileSync(path.join(base,'render.js'),'utf8').includes('NativePlayerMenu.draw'))a.evaluate('const playerTestOverlay=drawOverlay;drawOverlay=()=>{if(!NativePlayerMenu.draw())playerTestOverlay();};');
 a.evaluate('resume()');return a;
}
function inspect(a,id){
 if(!a.evaluate('overlay?.kind==="inventory"')){if(a.evaluate('!!overlay'))key(a,5);key(a,6);}
 const index=a.evaluate('Inventory.items(quest,potions).findIndex(i=>i.id==='+JSON.stringify(id)+')');assert.ok(index>=0,id);
 for(let i=0;i<80&&a.evaluate('overlay.index')!==index;i++)key(a,1);
 assert.equal(a.evaluate('overlay.index'),index);key(a,4);assert.equal(a.evaluate('overlay.itemId'),id);
}
function target(a,id){
 assert.equal(a.evaluate('overlay.kind'),'potion-target');
 for(let i=0;i<20&&a.evaluate('partyRoster()[overlay.index]')!==id;i++)key(a,1);
 assert.equal(a.evaluate('partyRoster()[overlay.index]'),id);
 a.evaluate('Port.render()');
}
function drawOnly(a){a.evaluate('Native.scope();NativePlayerMenu.draw()');return a.drawing();}
function fits(a){for(const d of drawOnly(a).filter(d=>d.op==='text'))assert.ok(d.args[0]>=0&&d.args[1]>=0&&d.args[0]+d.args[2].length*11<=630&&d.args[1]+20<=468,JSON.stringify(d));}

test('a field potion waits for the recipient to be shown, even when Down skips a healthy ally',async()=>{
 const a=start('checkpoint-chapter8-v10.json'),original=a.files().primary;
 const selected=()=>a.evaluate('partyRoster()[overlay.index]');
 const confirmUnseen=()=>{
  a.soundEffects.length=0;
  key(a,4);key(a,4);a.evaluate('Port.tick(.12)');key(a,4);
  assert.equal(a.evaluate('NativePlayerMenu.busy()||taskBusy'),false);
  assert.deepEqual(a.soundEffects,[]);
  assert.equal(a.files().primary,original);
 };
 inspect(a,'potion');key(a,4);confirmUnseen();
 assert.equal(selected(),'freya');a.evaluate('Port.render()');
 key(a,1);confirmUnseen();
 assert.equal(selected(),'jason','D-pad skips the full-health JMal');
 assert.equal(a.evaluate('hp.jason+1===STATS.jason.hp'),true);
 key(a,0);confirmUnseen();
 key(a,5);key(a,4);confirmUnseen();
 a.evaluate('Port.render()');key(a,1);a.evaluate('Port.render()');key(a,4);
 assert.equal(a.evaluate('NativePlayerMenu.busy()'),true,'first A on the visible recipient works');
 await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'deliberate healing')");
 const saved=JSON.parse(a.files().primary);
 assert.equal(saved.hp.jason,37);assert.equal(saved.hp.freya,26);assert.equal(saved.potions,1);
});

test('pressing the D-pad with only one eligible companion keeps the visible potion action',async()=>{
 const a=start('checkpoint-chapter6-v8.json');
 inspect(a,'potion');key(a,4);a.evaluate('Port.render()');
 assert.equal(a.evaluate('partyRoster()[overlay.index]'),'jason');
 key(a,1);key(a,4);
 assert.equal(a.evaluate('NativePlayerMenu.busy()'),true);
 await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'only eligible companion')");
 assert.equal(JSON.parse(a.files().primary).potions,1);
});

test('real inventory potion actions roll two D4, pause correctly, cap healing, consume once and save the shared stock',async()=>{
 const a=start();assert.equal(a.evaluate('hp.jason'),32);assert.equal(a.evaluate('STATS.jason.hp'),37);
 a.evaluate('globalThis.playerRandomCalls=0;Math.random=()=>{playerRandomCalls++;return 0;}');inspect(a,'potion');key(a,4);target(a,'jason');key(a,4);
 await a.run("until(()=>!!currentRoll(),'source inventory potion roll')");assert.equal(a.evaluate('rollFx.sides'),4);assert.deepEqual(value(a,'rollFx.values'),[1,1]);
 const phase=a.evaluate('clock-rollFx.start');key(a,8);a.evaluate('Port.tick(3)');assert.equal(a.evaluate('clock-rollFx.start'),phase);assert.equal(a.evaluate('potions'),2,'pause cannot commit the still-running potion');key(a,5);
 await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'first source potion completes')");assert.equal(a.evaluate('hp.jason'),36);assert.equal(a.evaluate('potions'),1);assert.equal(a.evaluate('playerRandomCalls'),2);
 assert.equal(JSON.parse(a.files().primary).hp.jason,36);assert.equal(JSON.parse(a.files().primary).potions,1);
 assert.equal(a.evaluate('overlay.kind'),'potion-target');a.evaluate('Math.random=()=>{playerRandomCalls++;return .999;}');key(a,4);await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'second source potion completes')");
 assert.equal(a.evaluate('hp.jason'),37,'healing caps at the actual source maximum');assert.equal(a.evaluate('potions'),0);assert.equal(a.evaluate('playerRandomCalls'),4);key(a,4);a.evaluate('Port.tick(4)');assert.equal(a.evaluate('potions'),0);assert.equal(a.evaluate('playerRandomCalls'),4,'spent stock cannot roll or spend again');
 const before=a.evaluate('JSON.stringify(capture())');drawOnly(a);assert.equal(a.evaluate('JSON.stringify(capture())'),before);assert.equal(a.evaluate('playerRandomCalls'),4,'drawing uses no RNG');assert.equal(a.evaluate('errors.length'),0);
});

test('after a full potion heal the D-pad searches from the highlighted companion in the requested direction',async()=>{
 for(const [direction,expected] of [[1,'jason'],[0,'freya'],[2,'freya'],[3,'jason']]){
  const a=start();
  a.evaluate('Math.random=()=>0');
  inspect(a,'potion');key(a,4);target(a,'jamal');key(a,4);
  await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'first potion')");
  const selected=()=>a.evaluate('partyRoster()[overlay.index]');
  assert.equal(selected(),'jamal');assert.equal(a.evaluate('hp.jamal'),35);
  const hint=()=>drawOnly(a).find(c=>c.op==='text'&&c.args[1]===424).args[2];
  const healedHint=hint();
  key(a,direction);assert.equal(selected(),expected);
  assert.doesNotMatch(healedHint,/A: Use potion/);
  assert.match(hint(),/A: Use potion/);
  if(direction!==1)continue;
  key(a,4);await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'second potion')");
  const saved=JSON.parse(a.files().primary);
  assert.equal(saved.hp.freya,38);assert.equal(saved.hp.jason,36);assert.equal(saved.potions,0);
  assert.doesNotMatch(hint(),/A: Use potion/);
  key(a,1);assert.equal(selected(),'draymus','out of stock still allows inspecting all rows');
 }
});

test('full-health and away companions cannot consume a potion or change their equipment',()=>{
 const a=start(),before=value(a,'({hp,potions,inventory})');assert.equal(a.evaluate('partyRoster().includes("guapo")'),false);inspect(a,'guapo');key(a,4);assert.deepEqual(value(a,'inventory'),before.inventory);
 key(a,5);inspect(a,'potion');key(a,4);a.evaluate('overlay.index=partyRoster().indexOf("draymus");Port.render()');assert.equal(a.evaluate('hp.draymus'),a.evaluate('STATS.draymus.hp'));key(a,4);assert.equal(a.evaluate('potions'),before.potions);assert.deepEqual(value(a,'hp'),before.hp);assert.equal(a.evaluate('NativePlayerMenu.busy()'),false);
 fits(a);assert.equal(a.evaluate('errors.length'),0);
});

test('loading the checkpoint during the source potion roll cancels commitment and does not leave the inventory busy',async()=>{
 const a=start(),raw=a.files().primary;inspect(a,'potion');key(a,4);target(a,'jason');key(a,4);await a.run("until(()=>!!currentRoll(),'inventory roll begins before load')");
 key(a,8);key(a,1);key(a,1);key(a,4);
 a.evaluate('Port.tick(0)');
 assert.equal(a.evaluate("overlay?.kind==='pause'&&overlay.index===2&&NativePlayerMenu.busy()"),true);
 assert.equal(a.files().primary,raw);
 a.evaluate('Port.render()');key(a,4);a.evaluate('Port.tick(0)');
 assert.equal(a.evaluate('hp.jason'),32);assert.equal(a.evaluate('potions'),2);assert.equal(a.evaluate('NativePlayerMenu.busy()'),false);a.evaluate('Port.tick(10)');assert.equal(a.files().primary,raw);assert.equal(a.evaluate('hp.jason'),32);
 inspect(a,'potion');key(a,4);target(a,'jason');key(a,4);await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'inventory potion works after a cancelled old epoch')");assert.equal(a.evaluate('potions'),1);assert.ok(a.evaluate('hp.jason>32'));assert.equal(a.evaluate('errors.length'),0);
});

test('the real eleven-weapon Church inventory supports comparison, equip, restore and checkpoint reload',()=>{
 const a=start('checkpoint-chapter7-v9.json');assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');assert.equal(a.evaluate('Inventory.items(quest,potions).filter(i=>i.kind==="weapon").length'),11);
 inspect(a,'freya');drawOnly(a);const rows=a.drawing().filter(d=>d.op==='text').map(d=>d.args[2]);assert.ok(rows.includes('1D10+4')||rows.includes('1D10+5'));assert.ok(rows.includes('Naginata'));fits(a);
 key(a,4);assert.equal(a.evaluate('inventory.equipped.freya'),'freya');assert.equal(a.evaluate('STATS.freya.dmg[1]'),10);assert.equal(JSON.parse(a.files().primary).inventory.equipped.freya,'freya');
 key(a,5);inspect(a,'naginata');key(a,4);assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');assert.equal(a.evaluate('STATS.freya.dmg[1]'),8);a.evaluate('resume()');assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');assert.equal(a.evaluate('errors.length'),0);
});

test('real church combat locks equipment and inventory healing while still allowing item inspection',async()=>{
 const a=start('checkpoint-chapter6-v8.json');await a.run("(async()=>{for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await chapterInteract(id);})()");assert.equal(a.evaluate('battle.kind'),'church_entry');
 const before=value(a,'({hp,potions,inventory,uses,turn:battle.turn})');inspect(a,'freya');key(a,4);assert.deepEqual(value(a,'inventory'),before.inventory);key(a,5);inspect(a,'potion');key(a,4);key(a,4);
 assert.deepEqual(value(a,'({hp,potions,inventory,uses,turn:battle.turn})'),before);fits(a);assert.equal(a.evaluate('errors.length'),0);
});

test('the actual joined Reese can lead, keeps the party formation unique and survives checkpoint reload',()=>{
 const a=start();key(a,7);for(let i=0;i<5;i++)key(a,3);assert.equal(a.evaluate('overlay.index'),5);assert.equal(a.evaluate('NativePlayerMenu.leadAllowed("reese")'),true);
 const before=value(a,'units.map(u=>({id:u.id,x:u.x,y:u.y}))');key(a,4);assert.equal(a.evaluate('lead'),'reese');assert.equal(a.evaluate('units[0].id'),'reese');assert.equal(a.evaluate('new Set(units.map(u=>u.id)).size'),before.length);assert.deepEqual(value(a,'units.map(u=>({x:u.x,y:u.y}))'),before.map(({x,y})=>({x,y})));
 assert.equal(JSON.parse(a.files().primary).lead,'reese');a.evaluate('resume()');assert.equal(a.evaluate('lead'),'reese');assert.equal(a.evaluate('units[0].id'),'reese');assert.equal(a.evaluate('errors.length'),0);
 const early=start('checkpoint-chapter2-v5.json');assert.equal(early.evaluate('NativePlayerMenu.leadAllowed("reese")'),false,'an absent/unjoined Reese remains unavailable');
});

test('Reese lead preference survives the actual Armory solo route, its source locks, saving and checkpoint reload',async()=>{
 const a=start('checkpoint-chapter7-v9.json');key(a,7);for(let i=0;i<5;i++)key(a,3);key(a,4);assert.equal(a.evaluate('lead'),'reese');key(a,5);
 await a.run("(async()=>{for(const id of ['armoryArcRoad','smearReport','accuserRoad'])await chapterInteract(id);})()");assert.deepEqual(value(a,'units.map(u=>u.id)'),['jamal']);assert.equal(a.evaluate('lead'),'reese');assert.equal(a.evaluate('save(true)'),true);a.evaluate('resume()');assert.equal(a.evaluate('lead'),'reese');assert.deepEqual(value(a,'units.map(u=>u.id)'),['jamal']);const before=value(a,'({lead,ids:units.map(u=>u.id)})'),raw=a.files().primary;
 key(a,7);key(a,3);assert.equal(a.evaluate('NativePlayerMenu.leadAllowed("jamal")'),false);key(a,4);assert.deepEqual(value(a,'({lead,ids:units.map(u=>u.id)})'),before);assert.equal(a.files().primary,raw);fits(a);assert.equal(a.evaluate('errors.length'),0);
});

test('Party X opens recent history and provides oldest/latest jumps while retaining every original line and Party return',()=>{
 const a=start('checkpoint-ui-v72.json'),before=a.evaluate('JSON.stringify(capture())'),expected=value(a,'NativePlayerMenu.historyEntries(quest,progression).flatMap(s=>wrap(s,53))');assert.equal(a.evaluate('Progression.history(quest,progression).length'),140);assert.deepEqual(value(a,'NativePlayerMenu.historyEntries().slice().sort()'),value(a,'Progression.history(quest,progression).slice().sort()'),'all original history strings are retained as a multiset');assert.equal(a.evaluate('NativePlayerMenu.historyRecords().at(-1).chapter'),66);assert.ok(a.evaluate('NativePlayerMenu.historyEntries().at(-1).startsWith("Tathlum plan")'),'the last page belongs to the actual final section, not Corrine joining in section13');
 key(a,7);key(a,3);const member=a.evaluate('overlay.index');key(a,6);assert.equal(a.evaluate('overlay.kind'),'history');
 const pages=Math.max(1,Math.ceil(expected.length/13));assert.equal(pages,24);assert.equal(a.evaluate('overlay.page'),pages-1,'returning players start at the latest events');
 const visible=()=>drawOnly(a).filter(d=>d.op==='text'&&d.args[0]===24&&d.args[1]>=104&&d.args[1]<=344).map(d=>d.args[2]);
 assert.deepEqual(visible(),expected.slice((pages-1)*13));fits(a);
 key(a,0);assert.equal(a.evaluate('overlay.page'),pages-2,'Up reads the preceding page');key(a,1);assert.equal(a.evaluate('overlay.page'),pages-1,'Down reads the following page');key(a,1);assert.equal(a.evaluate('overlay.page'),pages-1,'Down at the latest page stays in history');
 key(a,2);assert.equal(a.evaluate('overlay.page'),0,'Left jumps to the oldest events');assert.deepEqual(visible(),expected.slice(0,13));key(a,0);assert.equal(a.evaluate('overlay.page'),0);
 key(a,3);assert.equal(a.evaluate('overlay.page'),pages-1,'Right jumps to the latest events');key(a,4);assert.equal(a.evaluate('overlay.kind'),'party','A at the latest page returns to Party');assert.equal(a.evaluate('overlay.index'),member,'the selected companion is retained');
 key(a,6);assert.equal(a.evaluate('overlay.page'),pages-1,'reopening starts at the current recent events');key(a,2);const actual=[];
 for(let page=0;page<100;page++){
  const calls=drawOnly(a),top=48;actual.push(...calls.filter(d=>d.op==='text'&&d.args[0]===24&&d.args[1]>=top+56&&d.args[1]<=top+56+12*20).map(d=>d.args[2]));fits(a);
  const count=a.evaluate('Math.max(1,Math.ceil(overlay.rows.length/13))');if(page===count-1)break;key(a,4);
 }
 assert.deepEqual(actual,expected);assert.equal(a.evaluate('JSON.stringify(capture())'),before);key(a,5);assert.equal(a.evaluate('overlay.kind'),'party');key(a,7);assert.equal(a.evaluate('overlay'),null);assert.equal(a.evaluate('errors.length'),0);
});

test('a new player view clears a stale refusal once, while current-view lead, equipment and healing feedback remains visible',async()=>{
 const a=start();
 const hasNotice=()=>a.drawing().some(d=>d.op==='text'&&d.args[2]===a.evaluate('ascii(notice).slice(0,54)'));
 assert.equal(a.evaluate('partyRoster().includes("guapo")'),false);
 inspect(a,'guapo');key(a,4);
 const refusal=a.evaluate('notice');
 assert.match(refusal,/companion is away/);
 a.evaluate('Port.render()');
 assert.equal(a.evaluate('notice'),refusal,'the refusal remains useful in the item view which caused it');
 assert.ok(hasNotice(),'the current item refusal is visibly rendered');
 key(a,5);key(a,5);key(a,7);
 for(let i=0;i<5;i++)key(a,3);
 assert.equal(a.evaluate('NativePlayerMenu.leadAllowed("reese")'),true);
 a.evaluate('Port.render()');
 assert.equal(a.evaluate('notice'),'','opening the new Party view clears the previous item refusal');
 assert.ok(!a.drawing().some(d=>d.op==='text'&&/companion is away/.test(d.args[2])),'no stale warning covers the valid lead action');
 key(a,4);
 assert.equal(a.evaluate('lead'),'reese');
 const leadNotice=a.evaluate('notice');
 assert.match(leadNotice,/Reese now leads/);
 a.evaluate('Port.render()');
 assert.equal(a.evaluate('notice'),leadNotice,'subsequent draws retain feedback from the current Party view');
 assert.ok(hasNotice(),'the current lead confirmation is visibly rendered');

 inspect(a,'jamal');key(a,4);
 assert.equal(a.evaluate('inventory.equipped.jamal'),'jamal');
 const equipNotice=a.evaluate('notice');
 assert.match(equipNotice,/equipped Paired daggers/);
 a.evaluate('Port.render()');
 assert.equal(a.evaluate('notice'),equipNotice,'entry clearing does not erase a new successful equip notice');
 assert.ok(hasNotice(),'the current equip confirmation is visibly rendered');

 key(a,5);inspect(a,'potion');key(a,4);target(a,'jason');
 a.evaluate('Math.random=()=>0');key(a,4);
 await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'notice regression actual source potion completes')");
 const healNotice=a.evaluate('notice');
 assert.match(healNotice,/Jason healed 4 HP/);
 assert.equal(a.evaluate('hp.jason'),36);
 assert.equal(a.evaluate('potions'),1);
 a.evaluate('Port.render()');
 assert.equal(a.evaluate('notice'),healNotice,'the already-entered target view retains its new healing feedback');
 assert.ok(hasNotice(),'the current healing result is visibly rendered');
 assert.equal(a.evaluate('errors.length'),0);
});

test('a failed checkpoint warning stays visible through player views and transient feedback until an actual write succeeds',()=>{
 const a=start(),originalWriter=a.context.Native.writeSave,primary=a.files().primary;
 assert.equal(a.evaluate('typeof noticeText'),'function','the shared status API separates persistent save errors from transient menu feedback');
 a.context.Native.writeSave=()=>false;
 assert.equal(a.evaluate('save(true)'),false);const failure=a.evaluate('noticeText()');assert.match(failure,/Save failed/);assert.equal(a.files().primary,primary);
 const painted=()=>{a.evaluate('Port.render()');return a.drawing().some(d=>d.op==='text'&&d.args[2]===a.evaluate('ascii(noticeText()).slice(0,54)'));};
 assert.ok(painted(),'the write failure is visible in the world');
 key(a,6);assert.equal(a.evaluate('overlay.kind'),'inventory');assert.equal(a.evaluate('noticeText()'),failure);assert.ok(painted(),'Inventory entry keeps the permanent warning');
 key(a,7);assert.equal(a.evaluate('overlay.kind'),'party');key(a,4);assert.match(a.evaluate('notice'),/already leading/);assert.equal(a.evaluate('noticeText()'),failure,'ordinary current-view feedback cannot replace the failure');assert.ok(painted());
 key(a,6);assert.equal(a.evaluate('overlay.kind'),'history');assert.equal(a.evaluate('noticeText()'),failure);assert.ok(painted(),'recent history retains the failure status');key(a,5);key(a,7);assert.equal(a.evaluate('overlay'),null);assert.ok(painted(),'returning to the world retains the failure status');
 key(a,8);key(a,7);assert.equal(a.evaluate('overlay.kind'),'storage-home');key(a,3);assert.equal(a.evaluate('NativeStorageMenu.preferences().music'),75);assert.equal(a.evaluate('noticeText()'),failure,'saving preferences does not mean the campaign save succeeded');assert.ok(painted());key(a,5);key(a,5);
 assert.equal(a.files().primary,primary,'failed writes and menu navigation keep the real previous checkpoint');
 a.context.Native.writeSave=originalWriter;assert.equal(a.evaluate('save(true)'),true);assert.equal(a.evaluate('checkpointError'),'');assert.ok(!/Save failed/.test(a.evaluate('noticeText()')),'only an accepted checkpoint write clears its persistent status');
 key(a,7);key(a,4);assert.match(a.evaluate('noticeText()'),/already leading/);assert.ok(painted(),'ordinary Party feedback works again after the checkpoint succeeds');assert.equal(a.evaluate('errors.length'),0);
});

test('opening player views preserves a legacy nonfinite scene error without retaining ordinary old-menu messages',()=>{
 const a=start();a.evaluate("notice='Scene error. Use pause to reload checkpoint.';noticeUntil=Infinity;");const error=a.evaluate('notice');key(a,6);drawOnly(a);assert.equal(a.evaluate('notice'),error);assert.equal(a.evaluate('noticeUntil'),Infinity);key(a,7);drawOnly(a);assert.equal(a.evaluate('notice'),error);assert.equal(a.evaluate('noticeUntil'),Infinity);
 key(a,7);a.evaluate("notice='Old ordinary menu feedback';noticeUntil=wallClock+4;");key(a,6);drawOnly(a);assert.equal(a.evaluate('notice'),'');assert.equal(a.evaluate('noticeUntil'),0);assert.equal(a.evaluate('errors.length'),0);
});

test('recent history and end jumps remain bounded and state-pure across every historical native checkpoint',()=>{
 const fixtures=fs.readdirSync(path.join(__dirname,'fixtures')).filter(name=>/^checkpoint-.*\.json$/.test(name));assert.ok(fixtures.length>=70);
 for(const fixture of fixtures){
  const a=start(fixture),before=a.evaluate('JSON.stringify(capture())'),expected=value(a,'NativePlayerMenu.historyEntries(quest,progression).flatMap(s=>wrap(s,53))'),pages=Math.max(1,Math.ceil(expected.length/13));
  assert.deepEqual(value(a,'NativePlayerMenu.historyEntries().slice().sort()'),value(a,'Progression.history(quest,progression).slice().sort()'),fixture+' every original source string is retained');
  a.evaluate('Math.random=()=>{throw Error("History consumed randomness");}');key(a,7);key(a,6);assert.equal(a.evaluate('overlay.kind'),'history',fixture);assert.equal(a.evaluate('overlay.page'),pages-1,fixture+' recent entry');
  const lines=()=>drawOnly(a).filter(d=>d.op==='text'&&d.args[0]===24&&d.args[1]>=104&&d.args[1]<=344).map(d=>d.args[2]);
  assert.deepEqual(lines(),expected.slice((pages-1)*13),fixture+' latest lines');key(a,2);assert.equal(a.evaluate('overlay.page'),0,fixture+' oldest jump');assert.deepEqual(lines(),expected.slice(0,13),fixture+' oldest lines');
  key(a,3);assert.equal(a.evaluate('overlay.page'),pages-1);key(a,1);assert.equal(a.evaluate('overlay.page'),pages-1);fits(a);key(a,5);assert.equal(a.evaluate('overlay.kind'),'party');key(a,7);assert.equal(a.evaluate('overlay'),null);
  assert.equal(a.evaluate('JSON.stringify(capture())'),before,fixture+' source state stays unchanged');assert.equal(a.evaluate('errors.length'),0,fixture);
 }
});

test('history chapter inference preserves duplicate entries and sorts source chapters without touching caller or active state',()=>{
 const a=start('checkpoint-ui-v73.json'),before=a.evaluate('JSON.stringify(capture())');
 a.evaluate('Math.random=()=>{throw Error("History inference consumed randomness");}');
 const real=value(a,'NativePlayerMenu.historyRecords()');assert.equal(real.find(row=>row.text.startsWith('Corrine assigned')).chapter,13);assert.equal(real.at(-1).chapter,66);assert.ok(real.at(-1).text.startsWith('Tathlum plan'));
 const other=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter18-v20.json'),'utf8'));a.context.suppliedHistoryProfile=other;const suppliedBefore=JSON.stringify(other);
 const preview=value(a,'NativePlayerMenu.historyRecords(suppliedHistoryProfile.quest,suppliedHistoryProfile.progression)');assert.ok(preview.length>0);assert.equal(JSON.stringify(other),suppliedBefore,'a save preview does not edit the supplied quest/progression');assert.equal(a.evaluate('JSON.stringify(capture())'),before,'a different save preview does not edit the active campaign');
 a.evaluate('globalThis.playerSourceHistory=Progression.history;Progression.history=q=>["Early","Repeated",...(q.covertBriefed?["Repeated"]:[]),...(q.supplyBriefed?["Supply"]:[])];');
 const duplicates=value(a,'NativePlayerMenu.historyRecords({covertBriefed:true,supplyBriefed:true},progression)');a.evaluate('Progression.history=playerSourceHistory');
 assert.deepEqual(duplicates.map(row=>row.text),['Early','Repeated','Repeated','Supply']);assert.deepEqual(duplicates.map(row=>row.chapter),[0,0,13,14]);assert.deepEqual(duplicates.map(row=>row.sourceIndex),[0,1,2,3]);assert.equal(a.evaluate('JSON.stringify(capture())'),before);assert.equal(a.evaluate('errors.length'),0);
});

test('equipment migration agrees across native validation, preview, resume, save and backup recovery',()=>{
 const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
 for(const name of ['checkpoint-v2.json','checkpoint-chapter2-v5.json','checkpoint-chapter7-v9.json','checkpoint-ui-v73.json']){
  const base=JSON.parse(fixture(name)),old=structuredClone(base);
  delete old.inventory.equipped.reese;
  if(old.quest.scimitarDisposed)old.inventory.equipped.freya='scimitar';
  const raw=JSON.stringify(old),a=createSession({primary:raw,slots:{1:raw}});
  a.context.raw=raw;
  assert.equal(a.evaluate('validateSave(raw)'),true,name);
  const preview=value(a,'NativeStorageMenu.preview(Native.readSlot(1))');
  assert.equal(preview.health.some(h=>h.id==='reese'),!!base.quest.reeseJoined);
  a.evaluate('resume()');
  assert.equal(a.evaluate('inventory.equipped.reese'),'reese');
  assert.equal(a.evaluate('Inventory.items(quest,potions).some(item=>item.id==="reese")'),!!base.quest.reeseJoined);
  if(base.quest.scimitarDisposed){
   assert.equal(a.evaluate('inventory.equipped.freya'),'freya');
   assert.equal(a.evaluate('STATS.freya.dmg[1]'),10);
  }
  assert.equal(a.files().primary,raw,'inspection and restore never rewrite storage');
  assert.equal(a.evaluate('save(true)'),true,name);
  const saved=JSON.parse(a.files().primary);
  assert.deepEqual(saved.hp,base.hp);
  assert.deepEqual(saved.uses,base.uses);
  assert.equal(saved.inventory.equipped.reese,'reese');
  assert.equal(a.files().backup,raw);
  assert.equal(a.files().slots[1],raw);
 }
 const good=fixture('checkpoint-chapter7-v9.json');
 for(const edit of [s=>delete s.inventory,s=>s.inventory=null,s=>delete s.inventory.equipped.draymus,
  s=>delete s.inventory.equipped.guapo,s=>s.inventory.equipped.reese=null,s=>s.inventory.equipped.jason='silent_sentry']){
  const broken=JSON.parse(good);edit(broken);
  const raw=JSON.stringify(broken),a=createSession({primary:raw,backup:good,slots:{2:raw},slotBackups:{2:good}});
  a.context.raw=raw;
  const before=a.files();
  assert.equal(a.evaluate('validateSave(raw)'),false);
  assert.equal(a.evaluate('NativeStorageMenu.preview(raw).raw'),'');
  assert.equal(a.evaluate('Native.readSlot(2)'),good);
  a.evaluate('resume()');
  assert.equal(a.evaluate('notice'),'Recovered backup checkpoint');
  assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');
  assert.deepEqual(a.files(),before);
 }
});

test('native gift details, player sheets and inspection reflect real charges, attack changes and clerical loss',()=>{
 const a=start('checkpoint-chapter17-v19.json');
 const lines=()=>drawOnly(a).filter(d=>d.op==='text').map(d=>d.args[2]).join(' ');
 a.evaluate('quest.mosswaterSpent=2;quest.dragonHelmSpent=2;uses.draymus=2;save(true);resume()');
 inspect(a,'reese');
 assert.match(lines(),/D20\+6.*Silent Sentry.*D20\+8.*1D6 frost/);
 fits(a);
 key(a,4);key(a,5);inspect(a,'silent_sentry');
 assert.match(lines(),/D20\+8.*1D6 frost.*D20\+6/);
 assert.equal(a.evaluate('STATS.reese.frostDice'),0);
 key(a,4);key(a,5);key(a,5);key(a,7);
 key(a,3);assert.match(lines(),/Mosswater Tunic.*\+3 AC.*Phase 3\/5/);fits(a);
 key(a,3);assert.match(lines(),/Dragon Helm.*Maximize 1\/3/);fits(a);
 key(a,3);assert.match(lines(),/Chill Touch \[6\/8\].*Ring of Wizardry I.*\+4 spell uses/);fits(a);
 key(a,3);key(a,3);assert.match(lines(),/Aimed Shot adds \+2/);
 a.evaluate('resume()');
 assert.equal(a.evaluate('STATS.reese.frostDice'),1);
 assert.equal(a.evaluate('STATS.reese.atk'),8);
 assert.equal(a.evaluate('quest.mosswaterSpent'),2);
 assert.equal(a.evaluate('quest.dragonHelmSpent'),2);
 assert.equal(a.evaluate('uses.draymus'),2);
 const b=start('checkpoint-ui-v73.json');
 const latest=()=>drawOnly(b).filter(d=>d.op==='text').map(d=>d.args[2]).join(' ');
 key(b,7);assert.match(latest(),/Zara Geitta.*\+2 AC.*Physical DR 3/);fits(b);
 key(b,3);key(b,3);assert.match(latest(),/Clerical powers revoked/);
 assert.doesNotMatch(latest(),/Mending|Burning Hands|Maximize/);
 key(b,5);inspect(b,'dragon_helm');assert.match(latest(),/Maximize is unavailable/);
 assert.doesNotMatch(latest(),/0\/3 charges/);
 key(b,5);inspect(b,'abbies_ring');assert.match(latest(),/no effect in combat/);
 assert.equal(b.evaluate('errors.length'),0);
});

test('a low-party hint uses spare title space and yields to notices, prompts and the timer',async()=>{
 const a=start('checkpoint-chapter14-v16.json');
 await a.run("chapterInteract('fastnessRoad')");
 a.evaluate("seedParty(328,344);potions=2;for(const id of CORE)hp[id]=id==='reese'?11:0;save(true);resume();");
 const before=a.files().primary;
 const frame=()=>{a.evaluate('Native.scope();Port.render()');return a.drawing().filter(d=>d.op==='text').map(d=>d.args);};
 const has=rows=>rows.some(r=>r[2]==='X: Potions in bag');
 a.evaluate('setCheckpointError("Check free space.")');
 const warning=frame();
 assert.ok(!has(warning)&&warning.some(r=>r[2]==='Check free space.'));
 a.evaluate('clearCheckpointError()');
 const rows=frame(),title=rows.find(r=>r[1]===9&&r[0]===14),tip=rows.find(r=>r[2]==='X: Potions in bag');
 assert.ok(has(rows)&&title[0]+title[2].length*11+10<tip[0]&&tip[0]+tip[2].length*11<=626);
 assert.ok(rows.some(r=>r[1]===443&&r[2]===a.evaluate('objective()')));
 assert.ok(rows.some(r=>r[1]===460&&r[2].includes('X Inventory')));
 key(a,6);assert.equal(a.evaluate('overlay.kind'),'inventory');assert.ok(!has(frame()));key(a,6);
 a.evaluate('clock+=5.1');
 assert.ok(!has(frame()));assert.equal(a.files().primary,before);
 a.evaluate('resume()');assert.ok(has(frame()));
 a.evaluate("const muster=point('fastnessMuster');seedParty(muster.x,muster.y+16)");
 assert.equal(a.evaluate('nearPoint().id'),'fastnessMuster');assert.ok(!has(frame()));
 assert.equal(a.evaluate('errors.length'),0);
});

test('the native slot preview and recent history agree on the last reached event within a chapter',()=>{
 const a=start('checkpoint-ui-v73.json');
 const preview=value(a,'NativeStorageMenu.preview(Native.readSave(0))');
 const rows=value(a,'NativePlayerMenu.historyEntries()');
 assert.deepEqual(rows,value(a,'NativePlayerMenu.historyRecords().map(row=>row.text)'));
 assert.match(rows.at(-2),/^Barleybridge/);
 assert.match(rows.at(-1),/^Tathlum plan/);
 assert.equal(preview.objective,rows.at(-1));
});

test('the Pale Ball inventory explains the katana and unlocks the naginata as soon as the duel ends',async()=>{
 const a=start('checkpoint-chapter46-v48.json');
 a.evaluate('let duelSeed=48318;Math.random=()=>{duelSeed=duelSeed*16807%2147483647;return(duelSeed-1)/2147483646;};');
 await a.run("(async()=>{for(const id of ['paleLeaveSalon','paleMeetGuests','paleMysterio','paleMeetQueen','paleChallenge'])await chapterInteract(id);})()");
 const text=()=>drawOnly(a).filter(d=>d.op==='text').map(d=>d.args[2]).join(' ');
 inspect(a,'naginata');assert.match(text(),/Summoning.*katana/i);key(a,4);key(a,6);
 assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');
 await a.run("chapterInteract('paleSummonArmor')");
 assert.equal(a.evaluate('save(true)'),true);a.evaluate('resume()');
 const raw=a.files().primary;
 inspect(a,'naginata');fits(a);assert.match(text(),/Vokadus.*katana/i);assert.doesNotMatch(text(),/A: Equip/);
 key(a,4);assert.match(a.evaluate('notice'),/katana/);assert.equal(a.files().primary,raw);
 assert.equal(a.evaluate('inventory.equipped.freya'),'freya');key(a,6);
 // A pre-fix save with the alternate weapon still loads, then follows the sword encounter.
 a.evaluate("inventory=Inventory.equip(inventory,quest,'freya','naginata');applyProgression();save(true);resume()");
 assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');
 await a.run("chapterInteract('paleDuel')");
 assert.equal(a.evaluate("inventory.equipped.freya==='freya'&&SPECIAL.freya.dmg[1]===10"),true);
 await a.run("chapterFight('pale_vokadus_duel')");
 inspect(a,'naginata');assert.match(text(),/A: Equip/);key(a,4);a.evaluate('resume()');
 assert.equal(a.evaluate("quest.paleDuelWon&&inventory.equipped.freya==='naginata'&&SPECIAL.freya.dmg[1]===8"),true);
 assert.equal(a.evaluate('errors.length'),0);
});

test('only the unresolved temple injury blocks an inventory potion after the fight',async()=>{
 const a=createSession();
 await a.run("(async()=>{initialize('freya');await dismiss();for(const id of ['silver','stairs']){await walkNear(id);await key(4);await dismiss();}})()");
 a.evaluate("Object.assign(quest,{victory:true,templeWound:true});hp.jamal=0;hp.freya--;save(true);resume()");
 const raw=a.files().primary;
 inspect(a,'potion');key(a,4);fits(a);
 assert.ok(drawOnly(a).some(d=>d.op==='text'&&/too badly injured/.test(d.args[2])));
 key(a,1);assert.equal(a.evaluate("partyRoster()[overlay.index]"),'freya','only Freya needs and can drink a potion');
 a.evaluate('overlay.index=partyRoster().indexOf("jamal");Port.render()');key(a,4);
 assert.match(a.evaluate('notice'),/too badly injured/);assert.equal(a.files().primary,raw);
 assert.equal(a.evaluate("!NativePlayerMenu.busy()&&hp.jamal===0&&potions===2"),true);
 a.evaluate("resume();hp.jamal=3");inspect(a,'potion');key(a,4);target(a,'jamal');
 a.evaluate("resume()");await a.run("(async()=>{for(let i=0;i<3;i++)await chapterInteract('aftermath');})()");
 assert.equal(a.evaluate("quest.done&&hp.jamal===STATS.jamal.hp&&potions===2"),true);
 a.evaluate("hp.jamal=0;save(true);resume()");inspect(a,'potion');key(a,4);target(a,'jamal');key(a,4);
 await a.run("until(()=>!taskBusy&&!NativePlayerMenu.busy(),'normal potion after the safehouse')");
 a.evaluate("resume()");assert.equal(a.evaluate('hp.jamal>0&&potions===1'),true);assert.equal(a.evaluate('errors.length'),0);
});

test('eight visible bag rows use the same icons and readable tags across the campaign',()=>{
 const tiles=new Set(),states=new Set();
 for(const file of ['checkpoint-chapter3-v6.json','checkpoint-chapter7-v9.json','checkpoint-ui-v72.json']){
  const a=start(file);
  const items=value(a,'Inventory.items(quest,potions).map(item=>({tile:Inventory.icon(item),tag:Inventory.tag(item,inventory,NAMES[item.owner])}))');
  const before=a.evaluate('JSON.stringify(capture())');
  key(a,6);
  for(let i=0;i<items.length;i++){
   assert.equal(a.evaluate('overlay.index'),i);
   const calls=drawOnly(a);
   const icons=calls.filter(d=>d.op==='blit'&&d.args[0]==='inventory-icons');
   assert.equal(icons.length,Math.min(8,items.length-(i-i%8)));
   const {tile,tag}=items[i];
   assert.ok(Number.isInteger(tile)&&tile>=0&&tile<16);
   tiles.add(tile);states.add(tag);
   const icon=icons[i%8].args;
   assert.deepEqual(Array.from(icon).slice(3),[24*tile,0,24,24]);
   const row=calls.filter(d=>d.op==='text'&&d.args[1]===icon[2]+2).map(d=>d.args);
   assert.equal(row.length,2);
   assert.ok(row[0][0]+11*row[0][2].length<row[1][0],row[0][2]);
   assert.ok(row[1][0]+11*row[1][2].length<=615);
   key(a,1);
  }
  assert.equal(a.evaluate('overlay.index'),0);
  key(a,0);assert.equal(a.evaluate('overlay.index'),items.length-1);
  key(a,6);
  assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 }
 assert.equal(tiles.size,16);
 assert.ok(['Spare','EQ','Record','Shared','Story'].every(s=>states.has(s)));
});

function assertClearMenu(frame, context) {
 const lines=frame.filter(d=>d.op==='text'&&d.args[2]).map(d=>d.args);
 for(const [i,[x,y,s]] of lines.entries()){
  assert.ok(x>=20 && x+11*s.length<=620 && y>=24 && y+20<=468, context+' bounds '+s);
  for(const [left,top,t] of lines.slice(i+1)){
   if(Math.abs(top-y)>=20)continue;
   assert.ok(left+11*t.length<=x||x+11*s.length<=left,context+' collision '+s+' / '+t);
  }
 }
 return lines.map(r=>r[2]);
}

test('every historical checkpoint shows its actual party, equipment and costume without changing the save',()=>{
 const files=fs.readdirSync(path.join(__dirname,'fixtures')).filter(n=>/^checkpoint-.*\.json$/.test(n));
 const seen=new Set();let members=0;
 for(const file of files){
  const a=start(file),before=a.evaluate('JSON.stringify(capture())');
  const all=value(a,"quest.reeseJoined ? CORE : OPENING_ROSTER");
  key(a,8);assert.equal(a.evaluate('overlay.kind'),'pause');
  a.evaluate('Native.scope();drawOverlay()');
  const menu=assertClearMenu(a.drawing(),file+' pause');
  assert.ok(menu.includes('Potions')&&menu.includes('PARTY'));
  for(const [name,health] of value(a,"units.filter(u=>CORE.includes(u.id)).map(({id})=>[ascii(NAMES[id]),hp[id]+'/'+STATS[id].hp])")){
   assert.ok(menu.includes(name)&&menu.includes(health),file+' '+name);
  }
  key(a,5);key(a,7);
  const scope=a.context.Native.scope;
  let retained;
  a.context.Native.scope=(type,face)=>{retained=face;scope(type,face);};
  for(let i=0;i<all.length;i++){
   a.evaluate('Port.render()');
   const id=all[a.evaluate('overlay.index')], tag=file+' '+id;
   const face=value(a,'dialoguePortrait('+JSON.stringify(id)+')');
   assert.equal(retained,face.atlas,tag);
   const frame=drawOnly(a);
   const lines=assertClearMenu(frame,tag);
   assert.ok(lines.some(s=>s.startsWith('PARTY - ')),tag);
   assert.ok(lines.includes(a.evaluate('ascii(Inventory.weapon(inventory,"'+id+'").name)')),tag);
   const expected=[face.atlas,28,104,face.x,face.y,80,80];
   assert.ok(frame.some(d=>d.op==='blit'&&d.args.join()===expected.join()),tag);
   assert.equal(lines.includes('AWAY'),!a.evaluate('partyRoster().includes("'+id+'")'),tag);
   assert.ok(!lines.some(s=>s.includes('Up/Down: Details')),tag+' should fit on one screen');
   seen.add(id);members++;key(a,3);
  }
  key(a,7);
  assert.equal(a.evaluate('JSON.stringify(capture())'),before,file);
 }
 assert.ok(members>400 && seen.size===6);
});

test('pause and Party spell out low and zero HP and retain controls and diagnostics',()=>{
 const a=start('checkpoint-chapter65-v67.json');
 a.evaluate('hp[units[0].id]=1;hp[units[1].id]=0;potions=1;');
 key(a,8);
 for(let i=0;i<6;i++){
  a.evaluate('Native.scope();drawOverlay()');
  const menu=assertClearMenu(a.drawing(),'hurt '+i);
  for(const s of ['LOW','DOWN','BAT','1/2'])assert.ok(menu.includes(s),s);
  assert.ok(menu.some(s=>s.includes('Settings / saves')));
  assert.ok(menu.some(s=>s.startsWith('Audio:')));
  key(a,1);
 }
 key(a,5);key(a,7);
 assert.ok(assertClearMenu(drawOnly(a),'hurt lead').includes('LOW'));
 a.evaluate('overlay.index=CORE.indexOf(units[1].id)');
 assert.ok(assertClearMenu(drawOnly(a),'fallen').includes('DOWN'));
});
