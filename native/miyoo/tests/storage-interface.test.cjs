'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs'),base=path.resolve(__dirname,'..');
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
const raw=fixture('checkpoint-chapter3-v6.json');
const val=(a,s)=>JSON.parse(a.evaluate('JSON.stringify('+s+')'));
const key=(a,b)=>a.evaluate('Port.press('+b+');Port.release('+b+');if(overlay?.kind==="pause"||overlay?.kind.endsWith("-confirm")){Port.tick(0);Port.render()}');
function start(initial={}){
 const a=createSession({primary:raw,...initial}),N=a.context.Native;
 // Keep the isolated new interface testable before root wires the real bridge.
 // Once root supplies the APIs, these tests exercise that production test host.
 if(typeof N.readSlot!=='function'){
  const slots={...initial.slots},slotBackups={...initial.slotBackups};let preferences=initial.preferences||'',preferencesBackup=initial.preferencesBackup||'';
  const validSave=s=>a.evaluate('validateSave('+JSON.stringify(s)+')');
  const validPreferences=s=>a.evaluate('validatePreferences('+JSON.stringify(s)+')');
  const ordinal=n=>{if(typeof n!=='number'||!Number.isInteger(n)||n<1||n>4)throw RangeError('Save slot');};
  N.readSlot=n=>{ordinal(n);return validSave(slots[n]||'')?slots[n]:validSave(slotBackups[n]||'')?slotBackups[n]:'';};
  N.writeSlot=(n,s)=>{ordinal(n);if(typeof s!=='string'||Buffer.byteLength(s)>65536||!validSave(s))return false;if(validSave(slots[n]||''))slotBackups[n]=slots[n];slots[n]=s;return true;};
  N.readPreferences=()=>validPreferences(preferences)?preferences:validPreferences(preferencesBackup)?preferencesBackup:'';
  N.writePreferences=s=>{if(typeof s!=='string'||Buffer.byteLength(s)>4096||!validPreferences(s))return false;if(validPreferences(preferences))preferencesBackup=preferences;preferences=s;return true;};
  const originalFiles=a.files;a.files=()=>({...originalFiles(),slots:{...slots},slotBackups:{...slotBackups},preferences,preferencesBackup});
 }
 if(typeof N.effectsVolume!=='function')N.effectsVolume=n=>{if(![0,25,50,75,100].includes(n))throw RangeError('Effects');a.audioState.effectsPercent=n;return true;};
 if(!a.evaluate("typeof NativeStorageMenu!=='undefined'"))a.evaluate(fs.readFileSync(path.join(base,'storage-interface.js'),'utf8'));
 if(!fs.readFileSync(path.join(base,'runtime.js'),'utf8').includes('NativeStorageMenu.key'))a.evaluate('const storageTestPress=Port.press;Port.press=b=>{if(overlay&&NativeStorageMenu.key(b))return;storageTestPress(b);};');
 if(!fs.readFileSync(path.join(base,'runtime.js'),'utf8').includes('NativeStorageMenu.rememberMusic'))a.evaluate('const storageTestCycleMusic=cycleMusic;cycleMusic=(...args)=>{storageTestCycleMusic(...args);NativeStorageMenu.rememberMusic(musicPercent);};');
 if(!fs.readFileSync(path.join(base,'render.js'),'utf8').includes('NativeStorageMenu.draw'))a.evaluate('const storageTestOverlay=drawOverlay;drawOverlay=()=>{if(!NativeStorageMenu.draw())storageTestOverlay();};');
 a.evaluate('NativeStorageMenu.init();resume()');return a;
}
function home(a){if(a.evaluate('!!overlay'))key(a,8);key(a,8);key(a,7);assert.equal(a.evaluate('overlay.kind'),'storage-home');}
function slots(a,index=0){home(a);for(let i=0;i<3;i++)key(a,1);key(a,4);assert.equal(a.evaluate('overlay.kind'),'save-slots');for(let i=0;i<index;i++)key(a,1);}
function walkLeft(a){if(a.evaluate('!!overlay'))key(a,8);key(a,2);a.evaluate('Port.tick(.2);Port.tick(.04)');}

test('a failed checkpoint read is neither a fresh start nor permission to boot an older backup',()=>{
 const backup=fixture('checkpoint-chapter65-v67.json');
 for (const error of [()=>null,()=>{throw Error('read failure');}]){
  const a=createSession({primary:raw,backup}),io=a.context.Native,read=io.readSave,files=a.files();
  io.readSave=n=>n?read(n):error();
  a.evaluate('Port.startBoot()');key(a,4);
  assert.equal(a.evaluate('mode'),'boot');
  assert.match(a.evaluate('bootCheckpointHint'),/read failed/);
  assert.deepEqual(a.files(),files);
  io.readSave=read;key(a,4);
  assert.equal(a.evaluate('scene'),JSON.parse(raw).scene);
  assert.equal(a.evaluate('noticeText()'),'');
  const b=createSession({primary:raw,backup});
  b.context.Native.readSave=error;
  for(const button of [4,1,4,4])key(b,button);
  assert.equal(b.evaluate('mode'),'selection');
  assert.match(b.evaluate('noticeText()'),/New Game cancelled/);
  assert.deepEqual(b.files(),files);
 }
});

test('a temporarily unreadable slot never looks empty, writes unreviewed or claims an unverified save',()=>{
 const stored=fixture('checkpoint-chapter65-v67.json'),a=start({slots:{1:stored}});
 const io=a.context.Native,read=io.readSlot,files=a.files();
 io.readSlot=n=>n===1?null:read(n);
 slots(a);key(a,6);
 assert.equal(a.evaluate('overlay.entries[0].unavailable'),true);
 assert.match(a.evaluate('noticeText()'),/read failed/);
 assert.deepEqual(a.files(),files);
 key(a,4);
 assert.match(a.evaluate('noticeText()'),/Try again/);
 io.readSlot=read;key(a,4);
 assert.equal(a.evaluate('overlay.kind'),'slot-load-confirm');
 assert.equal(a.evaluate('noticeText()'),'');
 key(a,5);
 assert.equal(a.evaluate('overlay.entries[0].raw'),stored);
 assert.equal(a.evaluate('overlay.entries[0].unavailable'),false);
 assert.deepEqual(a.files(),files);
 key(a,6);
 assert.equal(a.evaluate('overlay.kind'),'slot-confirm');
 key(a,1);
 const write=io.writeSlot;
 io.writeSlot=(n,s)=>{const ok=write(n,s);io.readSlot=()=>null;return ok;};
 key(a,4);
 assert.equal(a.files().slotBackups[1],stored);
 assert.match(a.evaluate('noticeText()'),/Could not verify Slot 1/);
 assert.doesNotMatch(a.evaluate('noticeText()'),/Saved to/);
});

test('a committed slot opens the reviewed chapter even if the next read would fail',()=>{
 const stored=fixture('checkpoint-chapter65-v67.json'),a=start({slots:{1:stored}});
 const io=a.context.Native,write=io.writeSave;
 slots(a);key(a,4);key(a,1);
 io.writeSave=raw=>{const ok=write(raw);io.readSave=()=>null;return ok;};
 key(a,4);
 assert.equal(a.files().primary,stored);
 assert.equal(a.evaluate('scene'),JSON.parse(stored).scene);
 assert.equal(a.evaluate('overlay'),null);
 assert.equal(a.evaluate('noticeText()'),'Loaded Slot 1.');
});

test('every party member and saved HP share one cell in the review, including legacy checkpoints',()=>{
 const a=start({slots:{1:raw}});slots(a);key(a,4);
 assert.equal(a.evaluate('overlay.kind'),'slot-load-confirm');
 for(const name of fs.readdirSync(path.join(base,'tests/fixtures')).filter(f=>/^checkpoint-.*\.json$/.test(f))){
  a.context.reviewRaw=fixture(name);
  a.evaluate('overlay.existing={...NativeStorageMenu.preview(reviewRaw),ordinal:1};Native.scope();Port.render()');
  const health=val(a,'overlay.existing.health');
  assert.ok(health.length>=5&&health.length<=6,name);
  const cells=a.drawing().filter(c=>c.op==='text'&&[222,242].includes(c.args[1])).map(c=>c.args);
  assert.equal(cells.length,health.length*2,name);
  for(const [i,row] of health.entries()){
   const [x,y,label]=cells[2*i],[left,top,value]=cells[2*i+1];
   assert.equal(label,a.evaluate('ascii('+JSON.stringify(row.name)+')'));
   assert.equal(value,row.hp+'/'+row.max);
   assert.equal(y,top);
   assert.ok(left>=x+label.length*11+11,name+' has a gap after '+label);
   const right=left+value.length*11;
   assert.ok(right<=616);
   if(i%3!==2&&i+1<health.length)assert.ok(cells[2*i+2][0]-right>=22);
  }
 }
});

test('a slot receipt stays on its row and never labels the next decision',()=>{
 for(const next of [0,1,2,3,4,5,6,7,8,10]){
  const a=start({slots:{1:raw}});
  slots(a,3);key(a,6);
  assert.equal(a.evaluate('noticeText()'),'Saved to Slot 4.');
  a.evaluate('Port.tick(1);Port.render()');
  assert.ok(a.drawing().some(c=>c.op==='text'&&c.args[2]==='Saved to Slot 4.'));
  const files=a.files();key(a,next);
  if(next===1){key(a,4);assert.equal(a.evaluate('overlay.kind'),'slot-load-confirm');}
  assert.deepEqual(a.files(),files);
  assert.equal(a.evaluate('noticeText()'),'',String(next));
  a.evaluate('Port.render()');
  assert.ok(!a.drawing().some(c=>c.op==='text'&&c.args[2]==='Saved to Slot 4.'));
 }
});

test('moving after a failed write keeps the error visible',()=>{
 const a=start();slots(a);
 a.context.Native.writeSlot=()=>false;
 key(a,6);key(a,1);
 assert.match(a.evaluate('noticeText()'),/Slot save failed/);
 a.evaluate('setCheckpointError()');key(a,1);
 assert.match(a.evaluate('noticeText()'),/Save failed/);
});

test('Back, Y or a change of direction in the same frame veto a pending replacement',()=>{
 const other=fixture('checkpoint-chapter42-v44.json');
 for(const b of [5,7,2]){
  const a=start({slots:{1:other}});
  slots(a);key(a,6);key(a,1);
  const files=a.files();
  a.evaluate('Port.press(4);Port.release(4);Port.press('+b+');Port.release('+b+');Port.tick(.03)');
  assert.deepEqual(a.files(),files);
  assert.equal(a.evaluate('overlay.kind'),b===2?'slot-confirm':'save-slots');
  assert.equal(a.evaluate('overlay.index'),0);
 }
});

test('queued A cannot accept a slot or New Game until its affirmative choice is drawn',()=>{
 const other=fixture('checkpoint-chapter42-v44.json');
 for(const operation of ['replace','load','new game']){
  const a=start({slots:{1:other}}),queued=(...buttons)=>{
   for(const b of buttons)a.evaluate('Port.press('+b+');Port.release('+b+')');
  };
  if(operation==='new game'){
   // Real Pause, Main menu, New Game, lead choice.
   queued(8,0,0);a.evaluate("Port.render()");key(a,4);queued(1,4,4);
  }else{
   slots(a);queued(operation==='replace'?6:4);
  }
  const expected=operation==='replace'?'slot-confirm':operation==='load'?'slot-load-confirm':'new-game-confirm';
  assert.equal(a.evaluate('overlay.kind'),expected);
  a.evaluate('Port.render()');assert.equal(a.evaluate('overlay.index'),0);
  const files=a.files(),sounds=a.soundEffects.length;
  queued(1,4);
  assert.equal(a.evaluate('overlay.index'),1);
  assert.equal(a.evaluate('overlay.kind'),expected);
  assert.deepEqual(a.files(),files);assert.equal(a.soundEffects.length,sounds);
  a.evaluate('Port.tick(.1)');queued(4);
  assert.deepEqual(a.files(),files,'a simulation tick alone does not display the selection');
  a.evaluate('Port.render()');queued(0,1,4);
  assert.deepEqual(a.files(),files,'another movement requires another draw');
  a.evaluate('Port.render()');queued(4);
  assert.deepEqual(a.files(),files,'wait for the end of the input batch');
  a.evaluate('Port.focusLost();Port.tick(.03)');
  assert.deepEqual(a.files(),files,'focus loss cancels the queued confirmation');
  a.evaluate('Port.render()');queued(4);a.evaluate('Port.tick(.03)');
  const after=a.files();
  if(operation==='replace'){
   assert.notEqual(after.slots[1],other);assert.equal(after.slotBackups[1],other);
   assert.equal(after.primary,files.primary);
  }else if(operation==='load'){
   assert.equal(after.primary,other);assert.equal(after.backup,files.primary);
  }else{
   assert.equal(after.previous,files.primary);assert.notEqual(after.primary,files.primary);
  }
 }
});
function fits(a){a.evaluate('Native.scope();NativeStorageMenu.draw()');for(const d of a.drawing().filter(d=>d.op==='text'))assert.ok(d.args[0]>=0&&d.args[1]>=0&&d.args[0]+d.args[2].length*11<=630&&d.args[1]+20<=468,JSON.stringify(d));}

test('versioned preferences validate strictly, recover a backup and fall back to defaults without changing campaign data',()=>{
 const a=start(),primary=a.files().primary;assert.deepEqual(val(a,'NativeStorageMenu.preferences()'),{version:1,music:50,effects:100,reduced:false});assert.equal(a.audioState.musicPercent,50);assert.equal(a.audioState.effectsPercent,100);assert.equal(a.files().primary,primary);
 const good=JSON.stringify({version:1,music:25,effects:75,reduced:true});
 for(const value of ['', 'bad', 'null', '[]', '{}', JSON.stringify({version:2,music:25,effects:75,reduced:true}), JSON.stringify({version:1,music:30,effects:75,reduced:true}),JSON.stringify({version:1,music:25,effects:75,reduced:1}),JSON.stringify({version:1,music:25,effects:75,reduced:true,extra:1}),good+' '.repeat(4096)]){
  assert.equal(a.evaluate('validatePreferences('+JSON.stringify(value)+')'),false);const b=start({preferences:value});assert.deepEqual(val(b,'NativeStorageMenu.preferences()'),{version:1,music:50,effects:100,reduced:false});assert.equal(b.files().primary,primary);
 }
 const backup=start({preferences:'corrupt primary',preferencesBackup:good});assert.equal(backup.audioState.musicPercent,25);assert.equal(backup.audioState.effectsPercent,75);assert.equal(backup.evaluate('reduce.matches'),true);assert.equal(backup.files().primary,primary);
});

test('actual Pause Y controls persist music/effects/reduced motion independently across restart and ordinary pause music changes',()=>{
 const a=start(),campaign=a.files().primary;home(a);assert.equal(a.evaluate('pauseRows().length'),6);assert.match(a.evaluate('pauseRows()[3]'),/^Music:/);
 key(a,3);assert.equal(a.evaluate('musicPercent'),75);key(a,1);key(a,2);assert.equal(a.audioState.effectsPercent,75);key(a,1);key(a,4);assert.equal(a.evaluate('reduce.matches'),true);fits(a);
 const saved=JSON.parse(a.files().preferences);assert.deepEqual(saved,{version:1,music:75,effects:75,reduced:true});assert.equal(a.files().primary,campaign);
 key(a,5);assert.equal(a.evaluate('overlay.kind'),'pause');for(let i=0;i<3;i++)key(a,1);key(a,4);assert.equal(a.evaluate('musicPercent'),100);assert.deepEqual(JSON.parse(a.files().preferences),{version:1,music:100,effects:75,reduced:true});
 const b=start({preferences:a.files().preferences,primary:campaign});assert.equal(b.audioState.musicPercent,100);assert.equal(b.audioState.effectsPercent,75);assert.equal(b.evaluate('reduce.matches'),true);assert.equal(b.files().primary,campaign);assert.equal(a.evaluate('errors.length'),0);assert.equal(b.evaluate('errors.length'),0);
});

test('four manual slots save separate real movement states without touching the active checkpoint; loading keeps the old primary as recovery',()=>{
 const a=start(),campaign=a.files().primary,positions=[];
 for(let index=0;index<4;index++){walkLeft(a);positions.push(val(a,'capture().position'));slots(a,index);key(a,6);assert.equal(a.evaluate('overlay.kind'),'save-slots');fits(a);assert.equal(a.files().primary,campaign);}
 assert.equal(new Set(positions.map(p=>JSON.stringify(p))).size,4,'actual D-pad movement provides four different valid states');
 const stored={};for(let n=1;n<=4;n++){stored[n]=a.context.Native.readSlot(n);assert.deepEqual(JSON.parse(stored[n]).position,positions[n-1]);}
 slots(a,0);key(a,4);assert.equal(a.evaluate('overlay.kind'),'slot-load-confirm');assert.equal(a.evaluate('overlay.index'),0);assert.equal(a.files().primary,campaign);key(a,4);assert.equal(a.evaluate('overlay.kind'),'save-slots');key(a,4);key(a,1);key(a,4);assert.equal(a.evaluate('overlay'),null);assert.equal(a.files().primary,stored[1]);assert.equal(a.files().backup,campaign);assert.deepEqual(val(a,'capture().position'),positions[0]);for(let n=1;n<=4;n++)assert.equal(a.context.Native.readSlot(n),stored[n]);assert.equal(a.evaluate('errors.length'),0);
});

test('the actual title/menu controls can recover a manual slot without a valid active campaign, while saving remains locked',()=>{
 const other=fixture('checkpoint-chapter2-v5.json'),a=start({primary:'corrupt current checkpoint',backup:'corrupt current backup',slots:{1:raw,2:other}});
 assert.equal(a.evaluate('mode'),'title');assert.equal(a.evaluate('units.length'),0);key(a,4);assert.equal(a.evaluate('mode'),'menu');slots(a);
 const before=a.files();key(a,6);assert.equal(a.evaluate('overlay.kind'),'save-slots');assert.equal(a.context.Native.readSlot(1),raw);assert.equal(a.files().primary,before.primary);assert.match(a.evaluate('notice'),/before saving/);fits(a);
 key(a,4);assert.equal(a.evaluate('overlay.kind'),'slot-load-confirm');assert.equal(a.files().primary,before.primary);key(a,1);key(a,4);assert.equal(a.evaluate('mode'),'game');assert.equal(a.evaluate('overlay'),null);assert.equal(a.files().primary,raw);assert.equal(a.files().backup,before.backup);assert.equal(a.context.Native.readSlot(1),raw);assert.equal(a.context.Native.readSlot(2),other);assert.equal(a.evaluate('scene'),JSON.parse(raw).scene);assert.equal(a.evaluate('errors.length'),0);
});

test('occupied slots require explicit replacement, default to Cancel and retain their previous valid generation as backup',()=>{
 const a=start();slots(a);key(a,6);const first=a.context.Native.readSlot(1),checkpoint=a.files().primary;walkLeft(a);slots(a);key(a,6);assert.equal(a.evaluate('overlay.kind'),'slot-confirm');assert.equal(a.evaluate('overlay.index'),0);fits(a);key(a,4);assert.equal(a.context.Native.readSlot(1),first);assert.equal(a.files().primary,checkpoint);
 key(a,6);key(a,1);key(a,4);assert.equal(a.evaluate('overlay.kind'),'save-slots');const replacement=a.context.Native.readSlot(1);assert.notEqual(replacement,first);assert.equal(a.files().slotBackups[1],first);assert.equal(a.files().primary,checkpoint);assert.equal(a.evaluate('errors.length'),0);
});

test('slot APIs reject invalid ordinals/data, recover corrupt primary from backup, and keep current checkpoint and other slots isolated',()=>{
 const previous=fixture('checkpoint-chapter2-v5.json'),a=start({slots:{1:'corrupt',2:raw},slotBackups:{1:previous}}),checkpoint=a.files().primary;
 assert.equal(a.context.Native.readSlot(1),previous);for(const n of [0,5,1.5,'1',NaN,-1,null]){assert.throws(()=>a.context.Native.readSlot(n));assert.throws(()=>a.context.Native.writeSlot(n,raw));}
 for(const invalid of ['bad','{}',raw+' '.repeat(65536)])assert.equal(a.context.Native.writeSlot(1,invalid),false);
 assert.equal(a.context.Native.readSlot(1),previous);assert.equal(a.context.Native.readSlot(2),raw);assert.equal(a.files().primary,checkpoint);
 assert.equal(a.context.Native.writeSlot(1,raw),true);assert.equal(a.files().slotBackups[1],previous,'a corrupt primary must not replace its valid recovery backup');assert.equal(a.context.Native.readSlot(1),raw);assert.equal(a.context.Native.readSlot(2),raw);assert.equal(a.files().primary,checkpoint);
});

test('real battle and narrative busy states lock manual save/load while settings remain available',async()=>{
 const a=start({primary:fixture('checkpoint-chapter6-v8.json'),slots:{1:raw}});await a.run("(async()=>{for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await chapterInteract(id);})()");assert.equal(a.evaluate('battle.kind'),'church_entry');const before=val(a,'({hp,potions,uses,epoch,turn:battle.turn})'),checkpoint=a.files().primary;
 slots(a);key(a,6);key(a,4);assert.deepEqual(val(a,'({hp,potions,uses,epoch,turn:battle.turn})'),before);assert.equal(a.files().primary,checkpoint);assert.equal(a.context.Native.readSlot(1),raw);fits(a);
 key(a,5);key(a,0);key(a,4);assert.equal(a.evaluate('reduce.matches'),true,'preferences may change while inspecting a paused battle');assert.deepEqual(val(a,'({hp,potions,uses,epoch,turn:battle.turn})'),before);
 const b=start({slots:{1:raw}});b.evaluate('run(()=>say("Chronicle","A real pending dialogue"))');await b.run("until(()=>!!dialog,'source dialogue opens')");const bPrimary=b.files().primary;slots(b);key(b,6);key(b,4);assert.equal(b.files().primary,bPrimary);assert.equal(b.context.Native.readSlot(1),raw);assert.equal(b.evaluate('!!dialog'),true);assert.equal(a.evaluate('errors.length'),0);assert.equal(b.evaluate('errors.length'),0);
});

test('retrying an unconfirmed slot load keeps the earlier campaign in recovery',()=>{
 const boat=fixture('checkpoint-chapter66-v68.json');
 const a=start({primary:boat,slots:{1:raw}});
 const io=a.context.Native,write=io.writeSave,scene=a.evaluate('scene');
 slots(a);key(a,4);key(a,1);
 io.writeSave=bytes=>{assert.ok(write(bytes));return false;};
 key(a,4);
 assert.equal(a.evaluate('scene'),scene);
 assert.equal(a.files().primary,raw);
 assert.equal(a.files().backup,boat);
 assert.match(a.evaluate('noticeText()'),/checkpoint may have changed/);
 fits(a);
 assert.match(a.drawing().filter(d=>d.op==='text').map(d=>d.args[2]).join(' '),/Cancel cannot undo a write already on the SD card/);
 io.writeSave=write;
 key(a,4);
 assert.equal(a.evaluate('scene'),JSON.parse(raw).scene);
 assert.equal(a.files().primary,raw);
 assert.equal(a.files().backup,boat);
 assert.equal(a.evaluate('checkpointError'),'');
});

test('failed slot/preference/current-checkpoint writes report failure and preserve the prior campaign and slot',()=>{
 const a=start({slots:{1:raw}}),primary=a.files().primary,before=val(a,'capture()');a.context.Native.writeSlot=()=>false;slots(a);key(a,6);key(a,1);key(a,4);assert.equal(a.context.Native.readSlot(1),raw);assert.equal(a.files().primary,primary);assert.match(a.evaluate('notice'),/failed/i);
 a.context.Native.writeSave=()=>false;key(a,4);key(a,1);key(a,4);assert.equal(a.files().primary,primary);assert.deepEqual(val(a,'capture()'),before);assert.match(a.evaluate('notice'),/Load failed/);
 a.context.Native.writePreferences=()=>false;key(a,5);key(a,5);key(a,0);key(a,0);key(a,0);key(a,3);assert.match(a.evaluate('notice'),/could not be saved/);assert.equal(a.files().primary,primary);assert.equal(a.evaluate('errors.length'),0);
});
