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

test('Sneak Attack cues follow the selected living foe and expire each round',()=>{
  const w=fixture(cases.find(c=>c.kind==='church_entry')), actor={id:'jamal'};
  const {battle,uses}=w, [one,two]=battle.enemies;
  const cue=()=>w.sneakCue('special','jamal');
  const preview=()=>w.combatTargetInfo({mode:'enemy',action:'special'},actor);
  const detail=()=>w.commandSummary('special','jamal');
  const check=ready=>{
    const before=JSON.stringify([battle,w.hp,uses,w.inventory]);
    const {label,reason}=cue();
    assert.equal(label,ready?' +1D6':' BASE');
    assert.ok(('> SKILL'+label).length*8.25<=104);
    assert.equal(reason,ready?'Target hit this round':'Target not hit this round');
    assert.ok(detail().includes(reason));
    assert.match(detail(),/\+1D6 if target already hit this round/);
    assert.match(preview().effect,ready?/\+1D6 dmg$/:/No bonus$/);
    assert.equal(preview().warn,false);
    assert.equal(JSON.stringify([battle,w.hp,uses,w.inventory]),before);
  };
  one.hitRound=battle.round;
  battle.target=0;check(true);
  battle.target=1;two.hp--;check(false);
  battle.target=0;check(true);
  assert.equal(w.sneakCue('attack','jamal'),null);
  assert.equal(w.sneakCue('special','freya'),null);
  assert.doesNotMatch(w.combatTargetInfo({mode:'enemy',action:'attack'},actor).effect,/No bonus|\+1D6/);
  battle.round++;check(false);
  for(const flag of ['busy','scripted']){
    battle[flag]=true;assert.equal(cue(),null);battle[flag]=false;
  }
  uses.jamal=w.SPECIAL.jamal.uses;assert.equal(cue(),null);
  uses.jamal=0;one.hp=0;assert.equal(cue(),null);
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

test('healing details distinguish a revival from a full or forbidden target',()=>{
 const w=fixture(),actor={id:'jason'};
 w.battle.kind='temple';w.quest.templeWound=true;
 w.hp.jamal=0;w.hp.reese=w.STATS.reese.hp;
 w.battle.ally='jamal';
 const inspect=action=>{
  const c=w.battle.control={mode:'ally',action};
  const before=JSON.stringify([w.hp,w.potions,w.mendUses,w.battle]);
  const info=w.combatTargetInfo(c,actor),detail=w.commandSummary(action,actor.id);
  assert.equal(JSON.stringify([w.hp,w.potions,w.mendUses,w.battle]),before);
  return {info,detail};
 };
 const blocked=inspect('potion');
 assert.match(blocked.detail,/too badly injured/);
 assert.doesNotMatch(blocked.detail,/heals|revives/);
 const spell=inspect('mend');
 assert.match(spell.detail,/revives J.Mal.*2D8 \+3/);
 assert.match(spell.info.note,/Can be revived/);
 w.battle.ally='reese';
 for(const action of ['potion','mend'])assert.match(inspect(action).detail,/Reese is at full HP/);
 w.battle.kind='barrow_malix';w.battle.covenantJasonKilled=true;
 w.hp.jason=0;w.battle.ally='jason';actor.id='reese';
 assert.match(inspect('potion').detail,/cannot bring him back/);
 w.potions=0;
 assert.match(inspect('potion').detail,/No uses remaining/);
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

test('the command cursor and card agree with A before any healing is committed',()=>{
  const w=fixture(),actor=w.units.find(u=>u.id==='freya');
  for(const u of w.units)w.hp[u.id]=w.STATS[u.id].hp;
  Object.assign(w.battle,{kind:'temple',busy:false,reveal:false,ally:'freya',target:0,control:{mode:'commands'}});
  const focus=action=>w.combatFocus(actor,action);
  assert.equal(focus('potion'),null);
  assert.equal(focus('guard'),actor);
  assert.equal(focus('phase'),actor);
  assert.equal(focus('attack'),w.battle.enemies[0]);
  assert.equal(focus('smoke'),null);
  w.hp.draymus=9;w.hp.jamal=0;w.quest.templeWound=true;
  const before=JSON.stringify([w.battle,w.hp,w.potions,w.mendUses,w.uses]);
  assert.equal(focus('potion').id,'draymus');
  assert.equal(focus('mend').id,'jamal');
  assert.match(w.commandCardSummary('potion',actor.id),/^Draymus /);
  assert.match(w.commandSummary('potion',actor.id),/heals Draymus/);
  assert.equal(JSON.stringify([w.battle,w.hp,w.potions,w.mendUses,w.uses]),before);
  w.battle.control={mode:'ally',action:'potion'};
  w.chooseHealingAlly('potion');
  assert.equal(w.battle.ally,'draymus');
  w.battle.ally='jamal';
  assert.equal(focus('potion').id,'jamal','the warning must follow a manual selection');
  assert.equal(w.combatTargetInfo(w.battle.control,actor).blocked,true);
  for(const flag of ['reveal','busy','scripted']){
    w.battle[flag]=true;
    assert.equal(focus('potion'),null);
    w.battle[flag]=false;
  }
});
