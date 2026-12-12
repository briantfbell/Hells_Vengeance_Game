const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const w={window:null};w.window=w;vm.createContext(w);vm.runInContext(fs.readFileSync('art-test/initiative.js','utf8'),w);const I=w.Initiative;
test('every combatant gets one D20, sorting uses totals then modifiers and stable ties; duplicate enemy IDs stay distinct',()=>{
 let calls=0;const units=[{id:'freya'},{id:'jamal'}],enemies=[{id:'cultist',name:'Zealot 1'},{id:'cultist',name:'Zealot 2'}],faces=[18,16,20,20];const order=I.roll(units,enemies,{freya:'Freya',jamal:'JMal'},()=>faces[calls++]);assert.equal(calls,4);assert.deepEqual(Array.from(order,e=>e.name),['JMal','Freya','Zealot 1','Zealot 2']);assert.deepEqual(Array.from(order,e=>e.total),[20,20,20,20]);assert.equal(I.actor(order[2],units,enemies),enemies[0]);assert.equal(I.actor(order[3],units,enemies),enemies[1]);
});
test('initiative flags only the first eligible turn, preserving downed ranks and scripted openings',()=>{
 const source=fs.readFileSync('art-test/chapter-engine.js','utf8');
 const state={Initiative:I,units:[{id:'jamal'},{id:'freya'}],hp:{jamal:15,freya:17},
  battle:{kind:'church_sanctuary',order:[{side:'party',index:0},{side:'party',index:1},{side:'enemy',index:0}],round:1,
   paralyzed:'jamal',enemies:[{hp:9}]},BarrowCovenant:{isCovenantBattle:kind=>kind==='barrow_malix'}};
 state.window=state;
 vm.runInNewContext(source.slice(source.indexOf('function initiativeOpening('),source.indexOf('function chooseHealingAlly(')),state);
 const preview=()=>JSON.parse(JSON.stringify(state.initiativeOpening()));
 const order=JSON.stringify(state.battle.order);
 assert.deepEqual(preview(),{first:1,status:['paralyzed','','']});
 state.battle.round=2;
 assert.equal(preview().first,0);
 state.hp.jamal=state.hp.freya=0;
 assert.deepEqual(preview(),{first:2,status:['down','down','']});
 state.hp.jamal=15;
 // Failed intimidation gives Viggo an opening strike before the reveal.
 state.battle.kind='temple';
 state.battle.round=1;
 state.battle.paralyzed=null;
 state.battle.enemies[0].actedRound=1;
 state.battle.order.unshift(state.battle.order.pop());
 assert.deepEqual(preview(),{first:1,status:['acted','','down']});
 const next=round=>I.next(state.battle.order,2,state.units,state.battle.enemies,state.hp,round,null);
 assert.equal(next(1).side,'enemy');
 assert.equal(I.next(state.battle.order,-1,state.units,state.battle.enemies,state.hp,1,null).side,'party');
 state.battle.order.push(state.battle.order.shift());
 for(const kind of ['barrow_malix','ilnius_archons']){
  state.battle.kind=kind;assert.equal(preview().first,-1);
 }
 state.battle.kind='ilnius_paladin';assert.equal(preview().first,0);
 assert.equal(JSON.stringify(state.battle.order),order);
});

test('Now/Next skips downed or defeated combatants and includes a paralyzed companion after the round wraps',()=>{
 const units=[{id:'freya'},{id:'jamal'}],enemies=[{name:'Enemy',hp:0}],order=[{side:'party',index:0},{side:'enemy',index:0},{side:'party',index:1}],hp={freya:10,jamal:10};assert.equal(I.next(order,0,units,enemies,hp,1,'jamal').index,0);assert.equal(I.next(order,2,units,enemies,hp,1,'jamal').index,0);hp.freya=0;assert.equal(I.next(order,2,units,enemies,hp,1,'jamal').index,1);assert.equal(I.eligible(order[2],units,enemies,hp,1,'jamal'),false);assert.equal(I.eligible(order[2],units,enemies,hp,2,'jamal'),true);
});
