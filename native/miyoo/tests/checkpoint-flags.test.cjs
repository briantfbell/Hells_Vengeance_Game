'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {createSession}=require('../test-node.cjs');
const complete=require('./fixtures/checkpoint-chapter66-v68.json');
const start=require('./fixtures/checkpoint-chapter3-v6.json');

test('known booleans bypass story field scans while counters still require their checks',()=>{
  const app=createSession();
  app.evaluate(`
    globalThis.checkedFields=[];
    const checkStoryField=nativeStoryFieldValid;
    nativeStoryFieldValid=(key,...rest)=>{
      checkedFields.push(key);
      return checkStoryField(key,...rest);
    };
  `);
  const valid=app.evaluate('validateSave');
  assert.ok(valid(JSON.stringify(complete)));
  const checked=JSON.parse(app.evaluate('JSON.stringify(checkedFields)'));
  assert.ok(checked.includes('tathlumDuels'));
  assert.ok(checked.every(key=>typeof complete.quest[key]!=='boolean'));
  for(const [key,value] of [
    ['tathlumDuels',true],['tathlumDuels',4],['tathlumDuels',1.5],
    ['guapoBanquetComplete',1],['briefed','true'],['barleybridgePlanReviewed',false],
    ['constructor',true],['toString',true],['__proto__',true],['has',true],['unknown',true]
  ]){
    const quest={...complete.quest,[key]:value};
    assert.equal(valid(JSON.stringify({...complete,quest})),false,key);
  }
  const inherited=Object.assign(Object.create({briefed:true}),complete.quest);
  delete inherited.briefed;
  assert.equal(valid(JSON.stringify({...complete,quest:inherited})),false);
  assert.ok(valid(JSON.stringify(start)));
  assert.ok(valid(JSON.stringify(complete)));
});

test('a story registered after the first check adds its flags without accepting other names',()=>{
  const app=createSession();
  const valid=app.evaluate('validateSave');
  const raw=value=>JSON.stringify({...start,quest:{...start.quest,extraStoryFlag:value}});
  assert.equal(valid(raw(true)),false);
  app.evaluate(`registerNativeStory({
    chapter:999,api:{},flags:['extraStoryFlag'],previous:'chapter3Complete',
    complete:'extraStoryDone',completeRequires:[],requires:{}
  })`);
  assert.equal(valid(raw(true)),true);
  assert.equal(valid(raw(1)),false);
  assert.equal(valid(JSON.stringify({...start,quest:{...start.quest,unrelatedFlag:true}})),false);
});
