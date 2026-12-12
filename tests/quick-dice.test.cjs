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
    $:element, battle:{order:[{}]}, epoch:1, reduce:{matches:false}, CANCEL:Symbol('cancel'),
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
  async function ordinary(tumble,hold=330) {
    events.length=0;
    assert.equal(await page.rollDice('Damage',6,2,3),11);
    assert.deepEqual(events,['d6','d6','dice',tumble,'dice-result',hold]);
    assert.equal(element('dice-result').textContent,'4 + 4 + 3 = 11');
  }
  await ordinary(420);
  page.Handheld.toggleQuickDice();
  await ordinary(300);
  events.length=0;
  assert.equal(await page.storyRoll('Fixed',17,5,'Story'),22);
  assert.deepEqual(events,['dice',420,'dice-result',330]);
  for (const battle of [null,{order:[]},{order:[{}],scripted:true},{order:[{}],reveal:true}]) {
    page.battle=battle;
    await ordinary(420);
  }
  page.battle={order:[{}]};
  page.reduce.matches=true;
  await ordinary(80,120);
  page.Handheld.toggleQuickDice();
  await ordinary(80,120);
});

test('restarting during a quick tumble cancels the pending result', async () => {
  const {page,events} = browser(new Map([[key,'true']]));
  const result = page.rollDice('Attack',20);
  page.epoch++;
  await assert.rejects(result,error=>error===page.CANCEL);
  assert.deepEqual(events,['d20','dice',300]);
});
