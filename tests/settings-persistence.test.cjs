'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const audioKey='hells-bubbies-audio-v1',diceKey='hells-bubbies-quick-dice-v1';

function menu(data=new Map(),blocked=new Set()){
 const context=vm.createContext({localStorage:{
  getItem(key){if(blocked.has('read'))throw new Error('SecurityError');return data.get(key)??null;},
  setItem(key,value){if(blocked.has(key))throw new Error('QuotaExceededError');data.set(key,value);}
 }});
 context.window=context;
 for(const name of ['game-audio','handheld-ui']){
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../art-test',name+'.js'),'utf8'),context);
 }
 const options=context.Handheld.settingsMenu;
 return {audio:context.GameAudio,change:i=>options().rows[i][1](),labels:()=>Array.from(options().rows,r=>r[0]),warning:()=>options().warning};
}

test('title and pause share session labels when storage is blocked, even without Web Audio',()=>{
 const data=new Map(),blocked=new Set(['read',audioKey,diceKey]);
 const m=menu(data,blocked);
 assert.deepEqual(m.labels(),['Music · 25%','Effects · 100%','Sound · On','Quick dice · Off']);
 assert.equal(m.warning(),'');
 m.change(2);
 assert.deepEqual(m.labels(),['Music · 25%','Effects · 100%','Sound · Muted (session)','Quick dice · Off']);
 m.change(0);m.change(1);m.change(3);
 assert.deepEqual(m.labels(),['Music · 50% (session)','Effects · 0% (session)','Sound · Muted (session)','Quick dice · On (session)']);
 assert.match(m.warning(),/site storage/);
 assert.deepEqual({...m.audio.settings()},{music:50,effects:0,muted:true});
 assert.equal(data.size,0);
 assert.equal(menu(data,blocked).labels()[2],'Sound · On');

 blocked.delete(audioKey);
 m.change(0);
 assert.deepEqual(m.labels(),['Music · 75%','Effects · 0%','Sound · Muted','Quick dice · On (session)']);
 assert.deepEqual(JSON.parse(data.get(audioKey)),{version:2,music:75,effects:0,muted:true});
 assert.match(m.warning(),/site storage/);
 blocked.clear();
 m.change(3);
 assert.equal(m.warning(),'');
 assert.deepEqual(menu(data).labels(),m.labels());
});

test('a successful Quick dice write cannot clear an unsaved volume or overwrite the old audio record',()=>{
 const data=new Map([[audioKey,JSON.stringify({version:2,music:100,effects:75,muted:false})]]);
 const blocked=new Set([audioKey]);
 const m=menu(data,blocked);
 m.change(0);m.change(3);
 assert.deepEqual(m.labels(),['Music · 0% (session)','Effects · 75%','Sound · On','Quick dice · On']);
 assert.equal(menu(data).labels()[0],'Music · 100%');
 assert.equal(data.get(diceKey),'true');
 blocked.clear();
 m.change(1);
 assert.deepEqual(menu(data).labels(),['Music · 0%','Effects · 100%','Sound · On','Quick dice · On']);
 assert.equal(m.warning(),'');
});
