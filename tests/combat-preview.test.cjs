'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {create, cases} = require('../scripts/combat-balance.cjs');
const source = fs.readFileSync('art-test/chapter-engine.js','utf8');
function fixture(scenario = cases[0]) {
  const w = create(scenario, 1001);
  vm.runInContext(source.slice(source.indexOf('const signed='), source.indexOf('function combatButtons()')), w);
  w.Math.random = () => { throw Error('preview rolled dice'); };
  return w;
}

test('battle preview follows live defense, current weapon and once-per-round bonus without spending anything',()=>{
  for (const scenario of cases) {
    const w = fixture(scenario);
    const snapshot = () => JSON.stringify([w.battle,w.hp,w.quest,w.uses,w.inventory,w.potions,w.mendUses]);
    const before = snapshot();
    for (const actor of w.units) {
      const target = w.battle.enemies[w.battle.target];
      for (const action of ['attack','special']) {
        const row = w.combatTargetInfo({mode:'enemy',action},actor);
        assert.ok(row, scenario.kind+' '+actor.id);
        assert.ok(row.stat.endsWith('AC '+w.EnemyTactics.defense(target,w.battle.enemies,w.STATS)));
        const skill = action==='special' && w.SPECIAL[actor.id];
        const bonus = w.STATS[actor.id].atk + (skill?.bonus || 0);
        assert.ok(row.effect.startsWith(skill?.auto ? 'Auto hit' : 'D20+'+bonus+' to hit'), row.effect);
        assert.ok(row.effect.length<=33,row.effect);
        assert.doesNotMatch(row.move+row.stat+row.effect,/undefined|NaN/);
      }
    }
    assert.equal(snapshot(),before);
  }
  const w = fixture();
  const target = w.enemies[0], actor = {id:'jamal'};
  const preview = () => w.combatTargetInfo({mode:'enemy',action:'special'},actor);
  assert.doesNotMatch(preview().effect,/\+1D6/);
  target.hitRound = w.battle.round;
  assert.match(preview().effect,/\+1D6/);
  target.actedRound = target.intent.round;
  assert.match(preview().note,/Done this round/);
  w.battle.round++;
  assert.doesNotMatch(preview().effect,/\+1D6/);
  w.battle.scripted=true;
  assert.equal(preview(),null);
});

test('preview warns about injuries, death and full health without preventing magical healing',()=>{
  const w = fixture(), actor = {id:'jason'};
  const preview = (action='potion') => w.combatTargetInfo({mode:'ally',action},actor);
  w.battle.kind='temple';
  w.battle.ally='jamal';w.quest.templeWound=true;w.hp.jamal=0;
  assert.equal(preview().blocked,true);
  assert.match(preview().note,/injured/);
  assert.equal(preview('mend').blocked,false);
  assert.match(preview('mend').effect,/2D8\+3/);
  w.battle.ally='freya';w.hp.freya=w.STATS.freya.hp;
  assert.equal(preview().blocked,false);
  assert.equal(preview().warn,true);
  w.hp.freya-=13;
  assert.equal(preview().note,'Missing 13 HP');
  assert.equal(preview().warn,false);
  w.battle.ally='jason';w.battle.covenantJasonKilled=true;
  assert.match(preview().note,/cannot revive Jason/);
});

test('healing suggests an eligible ally, remembers a useful choice and keeps special injuries distinct',()=>{
  const w=fixture();
  w.battle.kind='temple';w.quest.templeWound=true;
  Object.assign(w.hp,{jamal:0,freya:22,draymus:10,jason:19});
  w.battle.ally='jamal';
  w.chooseHealingAlly('potion');assert.equal(w.battle.ally,'draymus');
  w.battle.ally='freya';
  w.chooseHealingAlly('potion');assert.equal(w.battle.ally,'freya');
  w.battle.ally='jamal';
  w.chooseHealingAlly('mend');assert.equal(w.battle.ally,'jamal');
  w.battle.kind='barrow_malix';w.battle.covenantJasonKilled=true;
  w.battle.ally='jason';w.hp.jason=0;
  w.chooseHealingAlly('potion');assert.equal(w.battle.ally,'jamal');
  w.hp.jamal=30;w.hp.draymus=16;w.battle.ally='jason';
  w.chooseHealingAlly('potion');assert.equal(w.battle.ally,'freya','22/44 is lower than 16/30');
});

test('confirming full HP never rolls or spends a potion, Mending or the actor’s turn',async()=>{
  const w=fixture();
  w.battle.turn=w.battle.order.findIndex(e=>e.side==='party'&&w.units[e.index].id==='jason');
  assert.equal(w.activeUnit().id,'jason');
  w.battle.ally='freya';
  for(const action of ['potion','mend']){
    w.battle.control={mode:'ally',action};
    const state=()=>JSON.stringify([w.battle,w.hp,w.potions,w.mendUses,w.uses]);
    const before=state();
    await w.performActionImpl(action);
    assert.equal(state(),before);
  }
});

test('maximized fire, frost and resolve use current damage and target rules',()=>{
  const w = fixture();
  const info = (id,action) => w.combatTargetInfo({mode:'enemy',action},{id});
  const [count,sides,bonus] = w.SPECIAL.jason.dmg;
  assert.equal(info('jason','maximize').effect,'Auto hit · '+(count*sides+bonus)+' dmg');
  w.STATS.reese.frostDice=1;
  assert.match(info('reese','attack').effect,/\+1D6 dmg/);
  assert.match(info('reese','special').effect,/\+1D6 dmg/);
  const enemy=w.enemies[0], guard={id:'fastness_archon',hp:9};
  enemy.resolve=true;w.battle.enemies.push(guard);
  assert.ok(info('freya','attack').stat.endsWith(' R · AC '+(w.STATS[enemy.id].ac+2)));
  guard.hp=0;
  assert.ok(info('freya','attack').stat.endsWith(' R · AC '+w.STATS[enemy.id].ac));
});
