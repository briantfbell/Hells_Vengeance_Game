const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..','art-test',name),'utf8');

function game(){
 const values=new Map(),nodes={};
 const storage={
  getItem:key=>values.get(key)??null,
  setItem:(key,value)=>values.set(key,value),
  removeItem:key=>values.delete(key)
 };
 const w={localStorage:storage,document:{getElementById:id=>nodes[id]??={}},structuredClone};
 w.window=w;
 vm.createContext(w);
 for(const name of ['progression.js','inventory.js','save-files.js'])vm.runInContext(read(name),w);
 const engine=read('chapter-engine.js');
 const config=vm.runInContext(engine.slice(engine.indexOf('const OPENING_ROSTER='),engine.indexOf('const SAVE='))+
  '({core:CORE,scenes,stats:BASE_STATS,special:BASE_SPECIAL,names:NAMES})',w);
 const files=w.SaveFiles;
 let resumed=0;
 Object.assign(config,{key:'current',prepare:async()=>true,canImport:()=>true,safeToCapture:()=>true,
  capture:()=>files.checkpoint(data),resume:()=>resumed++});
 files.install(config);
 const data={
  version:2,scene:'street',lead:'freya',position:{x:312,y:248},quest:{briefed:true},
  progression:w.Progression.fresh(),potions:2,mendUses:2,
  hp:Object.fromEntries(config.core.map(id=>[id,config.stats[id].hp])),
  uses:Object.fromEntries(config.core.map(id=>[id,0]))
 };
 return {w,values,files,data,storage,config,nodes,resumed:()=>resumed};
}

test('a background tab keeps its journey exportable without replacing a newer checkpoint',async()=>{
 const a=game(),{files,data,values,storage,config,w,nodes}=a;
 const external=files.encode({...data,potions:0}),backup='current-before-import';
 files.checkpoint(data);
 const own=files.latest('continue');
 const saved=values.get('current');
 values.set(backup,saved);
 values.set('current',external);
 data.potions=1;
 assert.equal(files.checkpoint(data),false);
 assert.equal(files.latest().potions,1);
 assert.equal(files.latest('retry').potions,1);
 assert.equal(files.latest('new'),null);
 assert.equal(values.get('current'),external);
 assert.match(nodes['save-file-status'].textContent,/another tab/);
 const slot=files.slotInfo(3);
 files.saveSlot(3,slot);
 assert.equal(files.readSlot(3).potions,1);
 assert.equal(values.get('current'),external);
 let blob;
 Object.assign(w,{Blob,URL:{createObjectURL:b=>{blob=b;return 'blob:test';},revokeObjectURL(){}},setTimeout:fn=>fn()});
 w.document.createElement=()=>({click(){}});
 files.exportSave();
 assert.equal(files.decode(await blob.text()).potions,1);
 assert.equal(values.get('current'),external);
 const prior=new Map(values);
 await files.preview({text:async()=>files.encode(own)});
 assert.match(nodes['save-file-status'].textContent,/another tab/);
 await assert.rejects(files.activate(own,{backup}),/another tab/);
 await assert.rejects(files.loadSlot(3,files.slotInfo(3)),/another tab/);
 assert.deepEqual(values,prior);
 values.set('current',saved);
 assert.equal(files.checkpoint(data),true);
 assert.equal(files.latest('retry').potions,1);
 assert.equal(files.latest('new').potions,1);
});

test('an inaccessible primary or slot cannot authorize a blind write',()=>{
 const {files,data,values,storage}=game();
 files.saveSlot(1);
 const old=new Map(values),read=storage.getItem;
 data.potions=1;
 storage.getItem=k=>{if(k==='current')throw Error('Unavailable');return read(k);};
 assert.equal(files.checkpoint(data),false);
 assert.equal(files.latest('retry').potions,1);
 assert.deepEqual(values,old);
 storage.getItem=k=>{if(k==='current-slot-1')throw Error('Unavailable');return read(k);};
 assert.throws(()=>files.saveSlot(1),/storage unavailable/);
 assert.deepEqual(values,old);
 storage.getItem=read;
 assert.equal(files.checkpoint(data),true);
 assert.equal(files.latest().potions,1);
});

test('slot review checks both the load destination and the slot at commit time',async()=>{
 const {config,values,files,data,resumed}=game();
 files.saveSlot(1);
 const displayed=files.slotInfo(1),newer=files.encode({...data,potions:0});
 values.set('current',newer);
 await assert.rejects(files.loadSlot(1,displayed),/Checkpoint changed/);
 assert.equal(values.get('current'),newer);
 assert.equal(resumed(),0);
 await files.loadSlot(1,files.slotInfo(1));
 assert.equal(resumed(),1);
 assert.equal(files.latest().potions,2);
 const capture=config.capture;
 config.capture=()=>{const ok=capture();values.set('current-slot-1',newer);return ok;};
 assert.throws(()=>files.saveSlot(1,files.slotInfo(1)),/Slot changed/);
 assert.equal(values.get('current-slot-1'),newer);
});

test('storage denied on startup still allows a session checkpoint, retry and export',()=>{
 const {w,files,config,data,nodes}=game();
 Object.defineProperty(w,'localStorage',{get(){throw Error('Access denied');}});
 files.install(config);
 assert.equal(files.hasBackup('replay'),false);
 assert.equal(files.latest(),null);
 assert.equal(files.checkpoint(data),false);
 data.potions=0;
 assert.equal(files.decode(files.encode(files.latest())).potions,2);
 assert.match(nodes['save-file-status'].textContent,/Export/);
 assert.throws(()=>files.saveSlot(1),/storage unavailable/);
});

test('a rejected autosave never copies stale progress into a manual slot',()=>{
 const {storage,files,data}=game(),write=storage.setItem;
 files.saveSlot(1);
 data.potions=1;
 files.checkpoint(data);
 storage.setItem=(key,value)=>{if(key==='current')throw Error('Full');write(key,value);};
 data.potions=0;
 assert.throws(()=>files.saveSlot(1),/storage unavailable/);
 assert.equal(files.latest().potions,0);
 assert.equal(files.readSlot(1).potions,2);
 storage.setItem=write;
 files.saveSlot(1);
 assert.equal(files.readSlot(1).potions,0);
 assert.equal(files.latest().potions,0);
});

test('failed artwork loads preserve the checkpoint, slot and restore copy',async()=>{
 const {files,data,config,values,resumed}=game();
 files.saveSlot(1);
 data.potions=1;
 files.checkpoint(data);
 values.set('backup','previous');
 const original=new Map(values);
 config.prepare=async()=>false;
 await assert.rejects(files.loadSlot(1),/artwork/);
 await assert.rejects(files.activate(files.readSlot(1),{backup:'backup'}),/artwork/);
 assert.deepEqual(values,original);
 assert.equal(resumed(),0);
 config.prepare=async()=>true;
 await files.loadSlot(1);
 assert.equal(files.latest().potions,2);
 assert.equal(resumed(),1);
});

test('failed checkpoint replacement rolls back a backup write',async()=>{
 const {files,data,values,storage,resumed}=game(),write=storage.setItem;
 files.checkpoint(data);
 storage.setItem=(key,value)=>{if(key==='current')throw Error('Full');write(key,value);};
 for(const existing of [false,true]){
  if(existing)values.set('backup','older');
  const original=new Map(values);
  await assert.rejects(files.activate({...data,potions:1},{backup:'backup'}),/browser storage/);
  assert.deepEqual(values,original);
  assert.equal(resumed(),0);
 }
});

test('chained replays keep the initial checkpoint and restore swaps the import backup',async()=>{
 const {files,data,values}=game();
 files.checkpoint(data);
 for(const potions of [1,0])await files.activate({...data,potions},{backup:'replay',keepExisting:true});
 assert.equal(files.decode(values.get('replay')).potions,2);
 assert.equal(files.latest().potions,0);
 await files.activate({...data,potions:1},{backup:'current-before-import'});
 await files.restore();
 assert.equal(files.latest().potions,0);
 await files.restore();
 assert.equal(files.latest().potions,1);
});

test('a busy game refuses a slot without writing a checkpoint',async()=>{
 const {config,files,values,resumed}=game();
 files.saveSlot(2);
 const original=new Map(values);
 config.canImport=config.safeToCapture=()=>false;
 assert.throws(()=>files.saveSlot(1),/Finish/);
 await assert.rejects(files.loadSlot(2),/Finish/);
 assert.deepEqual(values,original);
 assert.equal(resumed(),0);
});

test('dialogue exports the active party’s safe checkpoint, even after a failed load or blocked read',async()=>{
 const {w,files,data,storage,values,nodes,config}=game();
 let blob;
 Object.assign(w,{Blob,URL:{createObjectURL:b=>{blob=b;return 'blob:test';},revokeObjectURL(){}},setTimeout:fn=>fn()});
 w.document.createElement=()=>({click(){}});
 config.safeToCapture=()=>false;
 config.inCampaign=()=>true;
 const party=JSON.stringify({...data,potions:1}),other=JSON.stringify({...data,lead:'jason',potions:0});
 values.set('current',party);
 files.latest('continue');
 values.set('current',other);
 const before=new Map(values),get=storage.getItem;
 for(const denied of [false,true]){
  storage.getItem=k=>{if(denied)throw Error('Unavailable');return get(k);};
  blob=null;
  files.exportSave();
  assert.ok(blob);
  const cp=files.decode(await blob.text());
  assert.equal(cp.lead,'freya');
  assert.equal(cp.potions,1);
  assert.match(nodes['save-file-status'].textContent,/last checkpoint in this tab.*Ch\. 1/i);
  assert.deepEqual(values,before);
 }
 storage.getItem=get;
 config.inCampaign=()=>false;
 files.exportSave();
 assert.equal(files.decode(await blob.text()).lead,'jason');
 assert.match(nodes['save-file-status'].textContent,/Continue checkpoint/);
 assert.equal(files.latest('retry'),null,'title export does not adopt a different party');
});

test('export downloads the latest session checkpoint even when persistent storage is denied',async()=>{
 const {w,files,data,storage,nodes}=game();
 files.checkpoint(data);data.potions=1;storage.setItem=()=>{throw Error('Access denied');};
 let blob,clicked=false;
 Object.assign(w,{Blob,URL:{createObjectURL:b=>{blob=b;return 'blob:test';},revokeObjectURL(){}},setTimeout:fn=>fn()});
 w.document.createElement=()=>({click(){clicked=true;}});
 files.exportSave();
 assert.equal(clicked,true);
 assert.equal(files.decode(await blob.text()).potions,1);
 assert.match(nodes['save-file-status'].textContent,/exported/);
});

test('a slot changed after preview cannot be loaded or overwritten until reviewed again',async()=>{
 const {files,data,values}=game();
 files.saveSlot(1);
 const review=files.slotInfo(1);
 data.potions=1;
 files.saveSlot(1);
 const retained=new Map(values);
 assert.throws(()=>files.saveSlot(1,review),/changed/i);
 await assert.rejects(files.loadSlot(1,review),/changed/i);
 assert.deepEqual(values,retained);
});

test('corrupt and blocked slots are distinguished from empty slots',()=>{
 const {files,values,storage}=game();
 values.set('current-slot-2','');
 assert.match(files.slotInfo(1).label,/Empty/);
 assert.match(files.slotInfo(2).label,/Unreadable/);
 storage.getItem=()=>{throw Error('Access denied');};
 assert.match(files.slotInfo(3).label,/Storage unavailable/);
 for(const n of [0,5,1.5,'1'])assert.throws(()=>files.readSlot(n),/Invalid slot/);
});

test('import confirmation never chooses a file on focus loss or held input',async()=>{
 const {w,files,data,nodes,values,resumed}=game(),doc=w.document;
 w.KEY={ArrowRight:'right',ArrowDown:'down'};
 w.$=id=>doc.getElementById(id);
 vm.runInContext(read('handheld-ui.js'),w);
 const modal=w.$('save-import-dialog'),cancel=w.$('import-cancel'),load=w.$('import-confirm');
 for(const button of [cancel,load]){
  button.focus=()=>doc.activeElement=button;
  button.click=()=>button.onclick();
 }
 modal.showModal=()=>{modal.open=true;cancel.focus();};
 modal.close=()=>modal.open=false;
 const key=(key,repeat=false)=>w.Handheld.importKey({key,repeat,preventDefault(){}});
 files.checkpoint(data);
 values.set('current-before-import','previous');
 const before=new Map(values);
 await files.preview({text:async()=>files.encode({...data,potions:0})});
 assert.match(nodes['import-summary'].textContent,/recovery copy/);
 doc.activeElement=modal;
 key('Enter');key('ArrowDown',true);key('Enter',true);
 assert.equal(doc.activeElement,cancel);
 assert.equal(modal.open,true);
 assert.deepEqual(values,before);
 key('ArrowRight');assert.equal(doc.activeElement,load);
 key('Escape');assert.equal(modal.open,false);
 await files.confirm();assert.equal(resumed(),0);
 assert.deepEqual(values,before);
 await files.preview({text:async()=>files.encode({...data,potions:0})});
 key('ArrowRight');key('Enter');
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(resumed(),1);
 assert.equal(files.latest().potions,0);
 assert.equal(values.get('current-before-import'),before.get('current'));
});

test('failed imports report in the open pause menu and preserve the current checkpoint',async()=>{
 const {w,files,data,nodes}=game();
 w.Handheld={isOpen:()=>true};
 files.checkpoint(data);
 await files.preview({text:async()=>'invalid'});
 assert.match(nodes['pause-help'].textContent,/not valid JSON/);
 assert.equal(files.latest().potions,2);
});

test('sparse rows stay reachable with D-pad when the enabled buttons lie on opposite diagonals',()=>{
 const {w}=game();
 vm.runInContext(read('handheld-ui.js'),w);
 for(let mask=1;mask<16;mask++){
  const buttons=Array.from({length:5},(_,i)=>({disabled:i!==4&&!(mask&(1<<i)),focus(){w.document.activeElement=this;}}));
  const enabled=buttons.filter(b=>!b.disabled);
  const reachable=new Set([enabled[0]]);
  for(const b of reachable)for(const dir of ['up','down','left','right']){
   b.focus();w.Handheld.navigate(buttons,dir);reachable.add(w.document.activeElement);
  }
  assert.deepEqual(reachable,new Set(enabled),'Unreachable row for mask '+mask);
 }
});

test('loading rechecks the slot, checkpoint and recovery copy after the art arrives',async()=>{
 for(const change of ['current-slot-1','current','recovery','temporary']){
  const {files,data,values,config,resumed,storage}=game();
  files.saveSlot(1);data.potions=1;files.checkpoint(data);
  values.set('recovery','original');
  let release;
  config.prepare=()=>new Promise(resolve=>{release=resolve;});
  const pending=change==='recovery'
   ? files.activate(files.readSlot(1),{backup:'recovery'})
   : files.loadSlot(1,files.slotInfo(1));
  const newer={...data,potions:0};
  if(change==='temporary'){
   const write=storage.setItem;
   storage.setItem=()=>{throw Error('Quota');};
   assert.equal(files.checkpoint(newer),false);
   storage.setItem=write;
  }else values.set(change,files.encode(newer));
  const preserved=new Map(values);
  release(true);
  await assert.rejects(pending,/changed/i);
  assert.deepEqual(values,preserved);
  if(change==='temporary')assert.equal(files.latest().potions,0);
  assert.equal(resumed(),0);
 }
});

test('a cancelled slot, import or replay leaves the checkpoint and backup byte-for-byte intact',async()=>{
 const {files,config,values,data,resumed}=game();
 files.saveSlot(1);data.potions=1;files.checkpoint(data);
 values.set('backup','prior');
 const preserved=new Map(values);
 config.prepare=async()=>null;
 await assert.rejects(files.loadSlot(1),/cancelled/);
 for(const keepExisting of [true,false]){
  await assert.rejects(files.activate(files.readSlot(1),{backup:'backup',keepExisting}),/cancelled/);
 }
 assert.equal(resumed(),0);
 assert.deepEqual(values,preserved);
 config.prepare=async()=>true;
 await files.loadSlot(1);
 assert.equal(resumed(),1);
});

test('pause sounds a manual save only after the selected slot is written',()=>{
 const {w,nodes,values,storage}=game(),sounds=[];
 function element(){
  return {dataset:{},children:[],focus(){},append(child){this.children.push(child);},
   replaceChildren(...items){this.children=items;},querySelector(){return this.children[0];}};
 }
 const $=id=>nodes[id]??=element();
 Object.assign(w,{$,ready:true,introOpen:false,dialogOpen:false,taskBusy:false,journeyOpen:false,levelOpen:false,battle:null,
  releaseWalkInput(){},performance:{now:()=>0},slotSummary:()=>[],
  GameInput:{movementLabel:()=>'',confirmLabel:()=>'',backLabel:()=>''},
  GameAudio:{effect(kind){sounds.push([kind,values.has('current-slot-1')]);}}});
 w.document.createElement=element;
 vm.runInContext(read('handheld-ui.js'),w);
 const click=prefix=>$('pause-options').children.find(b=>b.textContent.startsWith(prefix)).onclick();
 w.Handheld.show();
 click('Save game');
 click('Slot 1');
 assert.deepEqual(sounds,[['saved',true]]);
 click('Slot 1');click('Cancel');
 assert.equal(sounds.length,1);
 click('Slot 1');click('Replace save');
 assert.deepEqual(sounds,[['saved',true],['saved',true]]);
 const write=storage.setItem;
 storage.setItem=(k,v)=>{if(k==='current-slot-2')throw Error('Quota');write(k,v);};
 click('Slot 2');
 assert.match($('pause-help').textContent,/Could not write slot 2/);
 assert.equal(sounds.length,2);
});

test('an import cannot replace a checkpoint or recovery copy changed after preview',async()=>{
 for(const changed of ['current','current-before-import','cancel']){
  const {files,data,nodes,values,resumed}=game();
  const modal=nodes['save-import-dialog'];
  modal.showModal=()=>{modal.open=true;};
  modal.close=()=>{modal.open=false;};
  files.checkpoint(data);
  await files.preview({text:async()=>files.encode({...data,potions:0})});
  assert.equal(modal.open,true);
  if(changed==='cancel')modal.oncancel();
  else values.set(changed,JSON.stringify({...data,potions:1}));
  const before=new Map(values);
  await files.confirm();
  assert.equal(resumed(),0);
  assert.deepEqual(values,before);
  if(changed!=='cancel')assert.match(nodes['save-file-status'].textContent,/Save changed/);
 }
});

test('importing over an unreadable checkpoint preserves the last usable recovery copy',async()=>{
 const {files,values,data,nodes}=game(),backup='current-before-import';
 nodes['save-import-dialog'].showModal=()=>{};
 nodes['save-import-dialog'].close=()=>{};
 values.set('current','{"version":');
 const old=files.encode({...data,potions:1});
 values.set(backup,old);
 await files.preview({text:async()=>files.encode({...data,potions:0})});
 await files.confirm();
 assert.equal(files.latest().potions,0);
 assert.equal(values.get(backup),old);
 await files.restore();
 assert.equal(files.latest().potions,1);
 assert.equal(files.decode(values.get(backup)).potions,0);
});
