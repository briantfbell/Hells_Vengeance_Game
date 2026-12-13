'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const source = file => fs.readFileSync(path.resolve(__dirname, '../art-test', file), 'utf8');
const engine = source('chapter-engine.js');
const rolls = engine.slice(engine.indexOf('function dieMarkup('), engine.indexOf('\n', engine.indexOf('async function storyRoll(')));
const key = 'hells-bubbies-quick-dice-v1';

function browser(files = new Map(), denied = false) {
  const events = [], elements = new Map();
  function element(id) {
    if (!elements.has(id)) elements.set(id, { dataset:{}, classList:{ add(){}, remove(){} } });
    return elements.get(id);
  }
  const page = vm.createContext({
    localStorage:{
      getItem(k){ if (denied) throw Error('blocked'); return files.get(k); },
      setItem(k,v){ if (denied) throw Error('blocked'); files.set(k,v); }
    },
    $:element, fx:[], battle:{order:[{}]}, epoch:1, reduce:{matches:false}, CANCEL:Symbol('cancel'),
    dice:sides=>{ events.push('d'+sides); return 4; },
    GameAudio:{effect:name=>events.push(name)},
    delay:async ms=>events.push(ms),
    setInterval:fn=>{fn();return 1;}, clearInterval(){}
  });
  page.window = page;
  vm.runInContext(source('handheld-ui.js'), page);
  vm.runInContext(rolls, page);
  return {page,events,element};
}

test('desktop Quick dice uses one independent opt-in key and handles unavailable storage', () => {
  const files = new Map([['hells-bubbies-audio-v1','{"version":2,"music":0,"effects":75,"muted":true}'],['save','existing']]);
  const before = new Map(files);
  for (const value of [undefined,'on','1','"true"','TRUE','true ','false']) {
    if (value !== undefined) files.set(key,value);
    assert.equal(browser(files).page.Handheld.quickDice(),false);
  }
  const menu = browser(files).page.Handheld;
  menu.toggleQuickDice();
  assert.equal(browser(files).page.Handheld.quickDice(),true);
  const blocked = browser(files,true).page.Handheld;
  blocked.toggleQuickDice();
  assert.match(blocked.quickDiceLabel(),/On.*session/);
  menu.toggleQuickDice();
  assert.equal(files.get(key),'false');
  files.delete(key);
  assert.deepEqual(files,before);
});

test('desktop only shortens the ordinary in-battle tumble and preserves the visible result and sound order', async () => {
  const {page,events,element} = browser();
  async function ordinary(tumble,hold=330,toss='dice') {
    events.length=0;
    assert.equal(await page.rollDice('Damage',6,2,3),11);
    assert.deepEqual(events,['d6','d6',toss,tumble,'dice-result',hold]);
    assert.equal(element('dice-result').textContent,'4 + 4 + 3 = 11');
    assert.equal(element('dice-tray').innerHTML.match(/rolled 4/g)?.length,2);
  }
  async function attack(tumble,hold,toss) {
    events.length=0;
    assert.equal(await page.rollDice('Attack',20),4);
    assert.deepEqual(events,['d20',toss,tumble,'dice-result',hold]);
    assert.match(element('dice-tray').innerHTML,/D20 rolled 4/);
  }
  await attack(420,330,'dice');
  await ordinary(420,330,'dice-pool');
  page.Handheld.toggleQuickDice();
  await attack(160,330,'dice-short');
  await ordinary(260,330,'dice-pool');
  events.length=0;
  assert.equal(await page.storyRoll('Fixed',17,5,'Story'),22);
  assert.deepEqual(events,['dice',420,'dice-result',330]);
  for (const battle of [null,{order:[]},{order:[{}],scripted:true},{order:[{}],reveal:true}]) {
    page.battle=battle;
    await ordinary(420);
  }
  page.battle={order:[{}]};
  page.reduce.matches=true;
  events.length=0;
  assert.equal(await page.storyRoll('Fixed',17,5,'Story'),22);
  assert.deepEqual(events,['dice',80,'dice-result',120]);
  await attack(80,120,'dice-short');
  await ordinary(80,120,'dice-short');
  page.Handheld.toggleQuickDice();
  await attack(80,120,'dice-short');
  await ordinary(80,120,'dice-short');
});

test('Quick dice shows the hostile result at impact and keeps the full animation and result hold',async()=>{
  const slice=(name,next)=>engine.slice(engine.indexOf(name),engine.indexOf(next,engine.indexOf(name)));
  async function strike({quick=true,hit=true,reduced=false,toggleAt=0,scripted=false,prelude=false}={}){
    const {page}=browser(new Map([[key,String(quick)]]));
    let time=0,number=0;
    const log=[],flash=[],sounds=[];
    Object.assign(page,{
      battle:{round:1,order:prelude?null:[{side:'enemy'}],turn:0,scripted},
      units:[{id:'freya'}],hp:{freya:38},STATS:{freya:{},cultist:{atk:3,dmg:[1,6,0]}},
      NAMES:{freya:'Freya'},combatAC:()=>17,EnemyTactics:{damage:raw=>raw},
      performance:{now:()=>time},GameAudio:{effect:s=>sounds.push(s)},
      paintParty(){},log:s=>log.push([time,s]),flash:(target,value)=>flash.push([time,value]),
      dice:n=>n===20?(hit?20:1):4,
      delay:async ms=>{
        time+=ms;
        if(++number===toggleAt)page.Handheld.toggleQuickDice();
      }
    });
    page.reduce.matches=reduced;
    vm.runInContext(slice('async function damage(','\n')+slice('async function animateAction(','function actionPose(')+slice('async function enemyStrike(','async function fail('),page);
    await page.enemyStrike({id:'cultist',name:'Zealot',intent:{target:'freya',move:'Press',extra:0}},1);
    assert.equal(page.battle.animation,null);
    assert.equal(page.hp.freya,hit?34:38);
    assert.equal(flash.length,1);assert.equal(log.length,1);
    assert.equal(log[0][1],hit?'Zealot · Press\nFreya: −4 HP':'Zealot misses Freya.');
    return {time,report:log[0][0],flash:flash[0][0],sounds};
  }
  for(const hit of [true,false]){
    const normal=await strike({hit,quick:false}),fast=await strike({hit});
    const rolls=hit?2:1;
    assert.equal(normal.time,rolls*750+600+220);
    assert.equal(normal.time-normal.report,220);
    const rollTime=490+(hit?590:0);
    assert.equal(fast.time,rollTime+600);
    assert.equal(fast.report,rollTime+372);
    assert.equal(fast.flash,fast.report);
    assert.equal(fast.time-fast.report,228);
    assert.deepEqual(fast.sounds,['dice-short',...normal.sounds.slice(1)]);
    assert.equal((await strike({hit,reduced:true})).time,rolls*200+120+220);
    const story={...normal,sounds:normal.sounds.map(k=>k==='dice-pool'?'dice':k)};
    assert.deepEqual(await strike({hit,scripted:true}),story);
    assert.deepEqual(await strike({hit,prelude:true}),story);
  }
  // Toggling while the d20 turns affects the damage roll. A change while
  // the last die turns takes effect on the following roll.
  assert.equal((await strike({toggleAt:1})).time,490+750+600+220);
  assert.equal((await strike({toggleAt:3})).time,490+590+600);
});

test('restarting during a quick tumble cancels the pending result', async () => {
  const {page,events} = browser(new Map([[key,'true']]));
  const result = page.rollDice('Attack',20);
  page.epoch++;
  await assert.rejects(result,error=>error===page.CANCEL);
  assert.deepEqual(events,['d20','dice-short',160]);
});

test('the next settled roll retires older results and leaves a fresh impact readable',async()=>{
 const {page}=browser();
 // Exercise the actual countdown with the browser's world clock.
 const tick=engine.match(/fx=fx\.filter\([^;]+;/)[0];
 const step=dt=>vm.runInContext('(()=>{const dt='+dt+';'+tick+'})()',page);
 page.fx=[{text:'MISS',life:.2},{text:'-3',life:.9}];
 await page.rollDice('Next turn',20);
 step(.02);
 assert.equal(page.fx.length,1);
 assert.equal(page.fx[0].text,'-3');
 assert.ok(Math.abs(page.fx[0].life-.88)<.0001,'rise keeps its original phase');
 step(.36);
 assert.equal(page.fx.length,1);
 step(.03);
 assert.equal(page.fx.length,0);
 page.fx.push({life:.3});
 await page.storyRoll('Story',17,2,'Success');
 step(.01);
 assert.equal(page.fx.length,1,'story rolls leave the ordinary timer alone');
});
