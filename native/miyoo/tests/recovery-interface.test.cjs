'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
const finished=fixture('checkpoint-ui-v73.json'),early=fixture('checkpoint-chapter3-v6.json');
const key=(a,b)=>a.evaluate('Port.press('+b+');Port.release('+b+');if(overlay?.kind==="pause"||overlay?.kind.endsWith("-confirm")){Port.tick(0);Port.render()}');
const value=(a,s)=>JSON.parse(a.evaluate('JSON.stringify('+s+')'));
function start(initial={}){const a=createSession({primary:finished,...initial});a.evaluate('resume()');return a;}
function newGame(a){
 if(a.evaluate('mode')==='game'){if(a.evaluate('!!overlay'))key(a,8);key(a,8);for(let i=0;i<4;i++)key(a,1);key(a,4);}
 else if(a.evaluate('mode')==='title')key(a,4);
 assert.equal(a.evaluate('mode'),'menu');key(a,1);key(a,4);assert.equal(a.evaluate('mode'),'selection');key(a,4);
}
function home(a){if(a.evaluate('!!overlay'))key(a,8);key(a,8);key(a,7);assert.equal(a.evaluate('overlay.kind'),'storage-home');}
function previous(a){home(a);for(let i=0;i<4;i++)key(a,1);key(a,4);}
function fits(a){a.evaluate('Port.render()');for(const d of a.drawing().filter(d=>d.op==='text'))assert.ok(d.args[0]>=0&&d.args[1]>=0&&d.args[0]+d.args[2].length*11<=640&&d.args[1]+20<=480,JSON.stringify(d));}

test('New Game replacement requires explicit confirmation and Cancel preserves every current, prior and manual generation',()=>{
 const a=start({previous:early,slots:{1:early}});newGame(a);assert.equal(a.evaluate('overlay.kind'),'new-game-confirm');assert.equal(a.evaluate('overlay.index'),0);
 const files=a.files(),state=a.evaluate('JSON.stringify(capture())');fits(a);key(a,4);assert.equal(a.evaluate('overlay'),null);assert.equal(a.evaluate('mode'),'selection');assert.deepEqual(a.files(),files);assert.equal(a.evaluate('JSON.stringify(capture())'),state);
 key(a,4);assert.equal(a.evaluate('overlay.kind'),'new-game-confirm');key(a,5);assert.deepEqual(a.files(),files);assert.equal(a.evaluate('quest.guapoBanquetComplete'),true);assert.equal(a.evaluate('errors.length'),0);
});

test('a confirmed New Game keeps an independent prior campaign through subsequent autosaves and explicit restore keeps all manual slots',async()=>{
 const a=start({slots:{1:early,2:finished},preferences:JSON.stringify({version:1,music:75,effects:25,reduced:false})});newGame(a);const old=a.files().primary,manual=a.files().slots,preferences=a.files().preferences;
 key(a,1);key(a,4);assert.equal(a.evaluate('mode'),'game');assert.equal(a.context.Native.readPrevious(),old);assert.equal(JSON.parse(a.files().primary).quest.guapoBanquetComplete,undefined);
 await a.run('chapterDismiss()');assert.equal(a.evaluate('quest.briefed'),true);assert.equal(a.evaluate('taskBusy'),false);
 for(let i=0;i<3;i++)assert.equal(a.evaluate('save(true)'),true);
 assert.equal(a.context.Native.readPrevious(),old);assert.ok(!JSON.parse(a.files().primary).quest.guapoBanquetComplete);assert.ok(!JSON.parse(a.files().backup).quest.guapoBanquetComplete);assert.deepEqual(a.files().slots,manual);assert.equal(a.files().preferences,preferences);
 previous(a);assert.equal(a.evaluate('overlay.kind'),'previous-confirm');assert.equal(a.evaluate('overlay.index'),0);fits(a);const newCurrent=a.files().primary;key(a,4);assert.equal(a.evaluate('overlay.kind'),'storage-home');assert.equal(a.files().primary,newCurrent);
 key(a,4);key(a,1);key(a,4);assert.equal(a.evaluate('overlay'),null);assert.equal(a.evaluate('quest.guapoBanquetComplete'),true);assert.equal(a.files().primary,old);assert.equal(a.files().backup,newCurrent);assert.equal(a.context.Native.readPrevious(),old);assert.deepEqual(a.files().slots,manual);assert.equal(a.files().preferences,preferences);assert.equal(a.evaluate('errors.length'),0);
});

test('archive or initial checkpoint failure cannot begin a new narrative or discard the prior in-memory campaign',()=>{
 const a=start({previous:early});newGame(a);const before=a.files(),state=a.evaluate('JSON.stringify(capture())'),writePrevious=a.context.Native.writePrevious;
 a.context.Native.writePrevious=()=>false;key(a,1);key(a,4);assert.equal(a.evaluate('overlay.kind'),'new-game-confirm');assert.deepEqual(a.files(),before);assert.equal(a.evaluate('JSON.stringify(capture())'),state);assert.match(a.evaluate('noticeText()'),/New Game cancelled/);assert.equal(a.evaluate('taskBusy'),false);
 a.context.Native.writePrevious=writePrevious;a.context.Native.writeSave=()=>false;key(a,4);assert.equal(a.evaluate('mode'),'menu');assert.equal(a.evaluate('JSON.stringify(capture())'),state);assert.equal(a.evaluate('taskBusy||!!dialog||!!journey'),false);assert.equal(a.files().primary,before.primary);assert.equal(a.context.Native.readPrevious(),before.primary);assert.match(a.evaluate('noticeText()'),/Save failed/);assert.equal(a.evaluate('errors.length'),0);
});

test('starting without a valid current checkpoint retains an existing previous campaign and stale confirmations never overwrite it',async()=>{
 const a=start({primary:'corrupt',backup:'corrupt backup',previous:finished}),write=a.context.Native.writePrevious;let archives=0;a.context.Native.writePrevious=(...args)=>{archives++;return write(...args);};newGame(a);assert.equal(a.evaluate('mode'),'game');assert.equal(archives,0);assert.equal(a.context.Native.readPrevious(),finished);await a.run('chapterDismiss()');
 const b=start({previous:early});newGame(b);assert.equal(b.context.Native.writeSave(early),true);const prior=b.context.Native.readPrevious();key(b,1);key(b,4);assert.equal(b.evaluate('overlay'),null);assert.equal(b.files().primary,early);assert.equal(b.context.Native.readPrevious(),prior);assert.match(b.evaluate('noticeText()'),/checkpoint changed/);assert.equal(b.evaluate('quest.guapoBanquetComplete'),true);
});

test('the independent previous API rejects unsafe payloads and restores its valid backup without changing checkpoint or manual slots',()=>{
 const a=start({previous:'corrupt',previousBackup:finished,slots:{1:early}}),files=a.files();assert.equal(a.context.Native.readPrevious(),finished);assert.throws(()=>a.context.Native.readPrevious(1));
 for(const raw of ['{}','bad',finished+'\0junk',finished+' '.repeat(65536),null,{},1])assert.equal(a.context.Native.writePrevious(raw),false);
 assert.equal(a.context.Native.readPrevious(),finished);assert.equal(a.context.Native.writePrevious(early,1),false);assert.equal(a.context.Native.writePrevious(early),true);assert.equal(a.files().previousBackup,finished);assert.equal(a.files().primary,files.primary);assert.deepEqual(a.files().slots,files.slots);
 previous(a);key(a,1);key(a,4);assert.equal(a.files().primary,early);assert.equal(a.files().backup,files.primary);assert.equal(a.context.Native.readPrevious(),early);assert.equal(a.evaluate('errors.length'),0);
});

test('slot objectives match full history while late slots skip earlier chapter reconstruction',()=>{
 const a=start({slots:{1:finished,2:finished,3:finished,4:finished}}),before=a.files();
 for(const name of fs.readdirSync(path.join(__dirname,'fixtures')).filter(n=>/^checkpoint-.*\.json$/.test(n))){
  a.context.rawPreview=fixture(name);
  const result=value(a,`(()=>{
   const entry=NativeStorageMenu.preview(rawPreview),saved=JSON.parse(rawPreview);
   const p=saved.version===2?saved.progression:Progression.migrate(saved.quest);
   const all=NativePlayerMenu.historyRecords(saved.quest,p);
   const matching=all.filter(row=>row.chapter===entry.chapter);
   return [entry.objective,matching.at(-1)?.text||entry.title];
  })()`);
  assert.equal(result[0],result[1],name);
 }
 a.evaluate(`globalThis.previewCalls=0;
  const originalHistory=Progression.history;
  Progression.history=(...args)=>{previewCalls++;return originalHistory(...args);};`);
 for(const b of [8,7,1,1,1])key(a,b);
 a.evaluate('previewCalls=0');key(a,4);
 assert.equal(a.evaluate('overlay.kind'),'save-slots');
 assert.ok(a.evaluate('previewCalls')<=8,'at most two journal reads per final chapter slot');
 key(a,4);
 assert.match(a.evaluate('overlay.existing.objective'),/Barleybridge/);
 assert.deepEqual(a.files(),before);
});

test('desktop chapter numbers follow the handheld chapter starts and every legacy checkpoint',()=>{
 const source=fs.readFileSync(path.join(__dirname,'../../../art-test/save-files.js'),'utf8');
 const savedChapter=require('node:vm').runInNewContext(source+'\nsavedChapter',{window:{}});
 const a=start();
 for(const {chapter,started} of value(a,'nativeStories.map(({chapter,started})=>({chapter,started}))')){
  assert.equal(savedChapter({[started]:true}),chapter,started);
 }
 for(const name of fs.readdirSync(path.join(__dirname,'fixtures')).filter(n=>/^checkpoint-.*\.json$/.test(n))){
  a.context.savedQuest=JSON.parse(fixture(name)).quest;
  assert.equal(savedChapter(a.context.savedQuest),a.evaluate('NativeStorageMenu.chapterInfo(savedQuest).chapter'),name);
 }
});

test('source-derived slot previews distinguish equal-location campaigns and never mutate current story, stats, saves or RNG',()=>{
 const a=start(),before=a.evaluate('JSON.stringify({state:capture(),stats:STATS,epoch,notice,lastSave})'),files=a.files();a.evaluate('Math.random=()=>{throw Error("Preview consumed dice")}');const previews=[];
 for(const [chapter,version]of [[18,20],[19,21],[20,22],[21,23]]){const raw=fixture('checkpoint-chapter'+chapter+'-v'+version+'.json');a.context.slotPreviewRaw=raw;const meta=value(a,'NativeStorageMenu.preview(slotPreviewRaw)');previews.push(meta);assert.equal(meta.chapter,chapter);assert.ok(meta.title&&meta.objective&&meta.condition);assert.match(meta.objective,({18:/^EGORIAN ARRIVAL$/,19:/Jaquen/,20:/Zara Geitta/,21:/Draymus/})[chapter],'summary milestone belongs to the saved chapter');assert.doesNotMatch(meta.objective,/Corrine assigned/);for(const h of meta.health)assert.ok(Number.isInteger(h.hp)&&h.hp>=0&&h.hp<=h.max);}
 a.context.slotPreviewRaw=finished;const ending=value(a,'NativeStorageMenu.preview(slotPreviewRaw)');assert.equal(ending.chapter,66);assert.match(ending.objective,/Barleybridge/);assert.doesNotMatch(ending.objective,/Corrine assigned/);assert.equal(new Set(previews.map(p=>p.scene)).size,1);assert.equal(new Set(previews.map(p=>p.lead)).size,1);assert.equal(new Set(previews.map(p=>p.chapter+' '+p.title)).size,4);assert.equal(a.evaluate('JSON.stringify({state:capture(),stats:STATS,epoch,notice,lastSave})'),before);assert.deepEqual(a.files(),files);
});

test('persistent checkpoint errors survive transient messages and identical-save retries clear them only after a successful real write',()=>{
 const a=start({primary:early}),writer=a.context.Native.writeSave;a.context.Native.writeSave=()=>false;assert.equal(a.evaluate('save(true)'),false);const error=a.evaluate('noticeText()');assert.match(error,/Save failed/);
 key(a,6);assert.equal(a.evaluate('noticeText()'),error);key(a,5);home(a);key(a,3);assert.equal(a.evaluate('notice'),'Preferences saved.');assert.equal(a.evaluate('noticeText()'),error);key(a,8);a.evaluate('Port.tick(10)');assert.equal(a.evaluate('noticeText()'),error);
 let calls=0;a.context.Native.writeSave=s=>{calls++;return writer(s);};assert.equal(a.evaluate('save()'),true);assert.equal(calls,1,'same-state save must retry the failed real write instead of using lastSave');assert.equal(a.evaluate('checkpointError'),'');assert.doesNotMatch(a.evaluate('noticeText()'),/Save failed/);assert.equal(a.evaluate('errors.length'),0);
});

test('all existing valid profile previews remain bounded and the storage home caches prior-campaign reads while painting',()=>{
 const a=start();for(const name of fs.readdirSync(path.join(__dirname,'fixtures')).filter(name=>/^checkpoint-.*\.json$/.test(name))){a.context.previewRaw=fixture(name);const meta=value(a,'NativeStorageMenu.preview(previewRaw)');assert.ok(meta.raw&&meta.chapter>=1&&meta.chapter<=66,name);assert.ok(meta.health.every(h=>h.hp>=0&&h.hp<=h.max),name);}
 let reads=0;const read=a.context.Native.readPrevious;a.context.Native.readPrevious=()=>{reads++;return read();};home(a);const initial=reads;for(let i=0;i<30;i++)a.evaluate('Port.render()');assert.equal(reads,initial,'painting cached metadata never reads storage');fits(a);
});

test('a later explicitly confirmed New Game replaces the independent previous campaign while retaining its valid recovery generation',async()=>{
 const a=start();newGame(a);const original=a.files().primary;key(a,1);key(a,4);await a.run('chapterDismiss()');assert.equal(a.context.Native.readPrevious(),original);
 newGame(a);const current=a.files().primary;assert.notEqual(current,original);assert.equal(a.context.Native.readPrevious(),original);key(a,4);assert.equal(a.context.Native.readPrevious(),original,'default Cancel retains the existing recovery campaign');
 key(a,4);key(a,1);key(a,4);assert.equal(a.context.Native.readPrevious(),current);assert.equal(a.files().previousBackup,original);await a.run('chapterDismiss()');assert.equal(a.context.Native.readPrevious(),current);assert.equal(a.evaluate('errors.length'),0);
});

test('confirming a new campaign from a paused narrative cancels its old epoch before starting the new briefing',async()=>{
 const a=start({primary:early});a.evaluate('run(()=>say("Chronicle","An actual pending dialogue"))');await a.run("until(()=>!!dialog,'pending narrative opens')");const previousEpoch=a.evaluate('epoch');newGame(a);assert.equal(a.evaluate('overlay.kind'),'new-game-confirm');key(a,1);key(a,4);assert.ok(a.evaluate('epoch')>previousEpoch);await a.run('chapterDismiss()');assert.equal(a.evaluate('quest.briefed'),true);assert.equal(a.evaluate('quest.chapter3Complete'),undefined);assert.equal(a.evaluate('taskBusy||!!dialog||!!journey'),false);assert.equal(a.context.Native.readPrevious(),early);assert.equal(a.evaluate('errors.length'),0);
});
