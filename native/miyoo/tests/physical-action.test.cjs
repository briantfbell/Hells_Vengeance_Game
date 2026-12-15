'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
function session(){
 const app=createSession();
 app.evaluate("mode='game';quest={};inventory=Inventory.fresh();progression=Progression.fresh();"+
  "units=CORE.map(id=>({id}));for(const u of units)hp[u.id]=STATS[u.id].hp;"+
  "battle={kind:'temple',enemies:[{id:'viggo',hp:32}],turn:0};"+
  "Math.random=()=>{throw Error('Animation consumed a die roll');}");
 return app;
}
test('only active poses turn and the strike stays fully extended across the contact frame',()=>{
 const app=session();
 function paint(actor,phase,target='battle.enemies[0]'){
  app.evaluate("battle.animation={actor:"+actor+",target:"+target+",hit:true,type:'attack',duration:1000,start:performance.now()-"+phase*1000+"};Native.scope();drawCombatActor("+actor+")");
  return app.drawing().find(call=>call.op==='blit').args;
 }
 app.evaluate('units.pop()');
 const guapo=paint('units[4]',.65);
 assert.equal(guapo[0],'actions');
 assert.equal(guapo[3],128,'extended rapier');
 assert.equal(guapo[8],false,'no water underlay');
 assert.equal(guapo[9],true,'face into the field');
 assert.equal(paint('units[4]',.74)[3],256,'recover');
 assert.equal(paint('units[0]',.65)[9],false,'Freya faces right');
 app.evaluate("battle.enemies=[{id:'viggo',hp:12},{id:'cultist',hp:10}];inventory.equipped.jason='lucerne'");
 const hammer=paint('units[2]',.5);
 assert.equal(hammer[0],'parity-combat-church-weapons');
 assert.equal(hammer[9],true,'equipped stance follows target');
 app.evaluate("battle.enemies=[{id:'darkrain_bear',hp:25,intent:{move:'Raking claws'}}]");
 assert.equal(paint('battle.enemies[0]',.48,'units[4]')[9],true);
 assert.equal(paint('battle.enemies[0]',.48,'units[0]')[9],false);
 app.evaluate('battle.animation=null;Native.scope();drawCombatActor(units[4])');
 assert(!app.drawing().some(call=>call.op==='blit'&&call.args[9]));
});
test('configured enemy intents share deterministic, bounded physical and reaction poses',()=>{
 const app=session(),styles=new Set();
 app.context.Native.checkAttack=(id,style)=>{
  assert(style,id);
  styles.add(style);
  const marks=app.drawing();
  assert(marks.length<=80,id+' exceeded the physical effect drawing budget');
  for(const {op,args} of marks){
   assert(['box','line'].includes(op));
   assert(args.slice(0,4).every(Number.isFinite));
  }
 };
 const result=app.evaluate(`(()=>{
  const paths=[],target=units[0];
  for(const id of Object.keys(STATS).filter(id=>!CORE.includes(id))){
   const actor={id,hp:STATS[id].hp};
   battle.enemies=[actor];
   for(const round of [1,2,3]){
    EnemyTactics.plan(battle.enemies,units,hp,STATS,round);
    const a=battle.animation={actor,target,type:actor.intent.effect||'attack',duration:600,hit:true};
    const style=physicalStyle(a);
    if(!actor.intent.physical){
     if(style)throw Error(id+' would hide a spell');
     continue;
    }
    const from=battlePosition(actor),to=battlePosition(target);
    for(const phase of [.18,.45,.62,.68,.85,1]){
     a.start=performance.now()-phase*a.duration;
     for(const u of [actor,target]){
      const {dx,dy,tilt}=actionPose(u);
      if(![dx,dy,tilt].every(Number.isFinite)||Math.abs(dx)>19||Math.abs(dy)>20)throw Error(id+' outside the reserved step');
     }
     Native.scope();
     physicalAction(nativeCanvas(0),a,phase,from,to,true);
     Native.checkAttack(id,style);
    }
    paths.push(id);
   }
  }
  return new Set(paths).size;
 })()`);
 assert(result>=60);
 for(const key of ['cut','thrust','crush','claw','fang','brawl','arrow','crossbow','volley','lance'])assert(styles.has(key),key);
});
