'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../art-test/chapter-engine.js'), 'utf8');
function loader(saved=null) {
  const elements = {}, pending = new Map(), requests = [];
  class Image {
    removeAttribute() {}
    set src(url) {
      requests.push(url);
      if (pending.has(url)) pending.get(url).push(this);
      else queueMicrotask(() => this.onload());
    }
  }
  const ctx = vm.createContext({
    readSave:()=>saved, Image, setTimeout, clearTimeout, document:{}, keys: new Set(), $: id => elements[id] ??= {focus(){}}, ready: false, introOpen: true,
    TitleScreen: { load: load => load('title.png'), show: () => {} },
    OPENING_ROSTER: ['freya'], ROSTER: ['freya'], art: {}, sheets: {},
    FALLEN_COMPANY: { src: 'fallen.png' }, LORE_CAST: {}, COMBAT_IDLES: {}, QUESTGIVER_MODELS: {},
    PARTY_FRAMES: { freya: { oppositeStep: { src: 'opposite.png' } } },
    CombatArt: { load: load => load('battle.png') }, PresentationPolish: { load: async () => {} },
    BarleybridgeScout: { load: load => load('boat.png') },
    EgorianDischarge: { loadDisguise: load => load('egorian-jason-disguise-v1.png') },
    console: { warn() {}, error() {} },
  });
  vm.runInContext(source.slice(source.indexOf('const imageRequests='), source.indexOf("$('load-retry').onclick=load;")), ctx);
  function hold(asset) {
    const url = 'art-test/' + asset;
    pending.set(url, []);
    return (success = true) => {
      const images = pending.get(url);
      assert.equal(images.length, 1, 'one pending request for ' + asset);
      pending.delete(url);
      for (const image of images) success ? image.onload?.() : image.onerror?.();
    };
  }
  return { ctx, elements, hold, requests, loaded: n => vm.runInContext('loadedArtStages.has(' + n + ')', ctx) };
}
const settle = () => new Promise(resolve => setImmediate(resolve));

test('a failed startup script offers a full reload, independently of the title loader',async()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const head=html.match(/<script>([\s\S]*?)<\/script>/)[1];
  for(const protocol of ['file:','https:']){
    const {ctx,elements,requests}=loader();
    let reloads=0,report,finish;
    const location={protocol,search:'',reload(){reloads++;}};
    const document={location,getElementById:ctx.$,addEventListener:(name,fn)=>{if(name==='DOMContentLoaded')finish=fn;}};
    const window={
      addEventListener(name,fn,capture){if(name==='error'&&capture)report=fn;},
      removeEventListener(name,fn,capture){if(name==='error'&&capture&&report===fn)report=null;}
    };
    ctx.document=document;
    Object.assign(ctx.$('loading'),{dataset:{}});
    Object.assign(ctx.$('harbor'),{style:{}});
    ctx.$('load-retry').hidden=true;
    const start=()=>vm.runInNewContext(head,{window,document,location,URLSearchParams});
    start();
    for(const target of [window,{tagName:'LINK'},{tagName:'IMG',src:'art-test/title-card.png'},{tagName:'SCRIPT',src:''}])report({target});
    assert.equal(elements['load-retry'].hidden,true);
    finish();
    assert.equal(report,null,'successful boot removes the temporary error listener');
    start();
    report({target:{tagName:'SCRIPT',src:'art-test/chapter-engine.js'}});
    assert.equal(report,null);
    assert.equal(elements.loadingCount.textContent,'chapter-engine.js');
    assert.match(elements.loadingText.textContent,protocol==='file:'?/full ZIP.*art-test.*index.html/:/connection.*reload/);
    assert.equal(elements['load-retry'].hidden,false);
    assert.equal(reloads,0,'never reload automatically');
    elements['load-retry'].onclick();
    assert.equal(reloads,1,'button works if the engine itself was unavailable');
    await ctx.load();
    assert.equal(reloads,2,'a keyboard retry also reloads the missing script');
    assert.deepEqual(requests,[]);
  }
});

test('the title and roster can open during a slow map download while gameplay and imports wait', async () => {
  const { ctx, elements, hold, requests, loaded } = loader();
  const map = hold('kintargo-map.png');
  const boot = ctx.load();
  await settle();
  assert.equal(ctx.ready, true);
  assert.equal(elements.loading.hidden, true);
  assert.equal(loaded(0), false);
  assert.equal(await ctx.prepareCampaign(0, true), true);
  assert.ok(ctx.sheets.freya);
  const late = ctx.prepareCampaign(11);
  await settle();
  assert.equal(elements.loading.hidden, false);
  assert.equal(loaded(11), false);
  assert.equal(await ctx.prepareCampaign(0), false, 'parallel entry blocked');
  map();
  await boot;
  assert.equal(await late, true);
  assert.ok(loaded(0) && loaded(11));
  assert.ok(requests.includes('art-test/freya-zara-geitta-walk-v1.png'));
  assert.ok(requests.includes('art-test/egorian-jason-disguise-v1.png'));
  assert.equal(new Set(requests).size, requests.length, 'shared requests are deduplicated');
});

test('retrying the title and an unattended warmup releases stalled siblings',async()=>{
 const {ctx,hold,requests,elements}=loader();
 ctx.TitleScreen.load=load=>Promise.all([load('title.png'),load('poster.png')]);
 const title=hold('title.png'),poster=hold('poster.png');
 const attempt=ctx.load();
 title(false);
 await attempt;
 assert.equal(elements['load-retry'].hidden,false);
 assert.equal(vm.runInContext('pendingImages.size',ctx),0);
 poster();
 const street=hold('kintargo-map.png'),temple=hold('chapter-temple.png');
 const boot=ctx.load();
 await settle();
 street(false);
 await boot;
 assert.ok(ctx.ready);
 assert.equal(vm.runInContext('pendingImages.size',ctx),0);
 temple();
 assert.ok(await ctx.prepareCampaign(0));
 for(const name of ['title.png','poster.png','kintargo-map.png','chapter-temple.png'])
  assert.equal(requests.filter(s=>s==='art-test/'+name).length,2);
});

test('a failed warmup leaves an active roster selection usable',async()=>{
 const {ctx,hold,loaded}=loader();
 const street=hold('kintargo-map.png'),temple=hold('chapter-temple.png'),portrait=hold('freya-sheet.png');
 const boot=ctx.load();
 await settle();
 const select=ctx.prepareCampaign(0,true);
 street(false);
 await boot;
 portrait();
 assert.equal(await select,true);
 assert.ok(ctx.sheets.freya&&!loaded(0));
 assert.equal(vm.runInContext('pendingImages.size',ctx),0);
 temple();
 assert.ok(await ctx.prepareCampaign(0));
});

test('a failed preload can be retried without losing the loaded title or roster', async () => {
  const { ctx, hold, requests, loaded } = loader();
  const failed = hold('battle.png');
  const boot = ctx.load();
  await settle();
  failed(false);
  await boot;
  assert.ok(ctx.ready && !loaded(0));
  assert.equal(await ctx.prepareCampaign(0), true);
  assert.ok(loaded(0));
  assert.equal(requests.filter(url => url.endsWith('/battle.png')).length, 2);
  assert.equal(requests.filter(url => url.endsWith('/title.png')).length, 1);
  assert.equal(requests.filter(url => url.endsWith('/freya-sheet.png')).length, 1);
});

test('cancelling a slot releases its downloads and a late response cannot activate the stage', async () => {
  const { ctx, elements, hold, requests, loaded } = loader();
  await ctx.load();
  const release = hold('boat.png');
  const pending = ctx.prepareCampaign(11, false, true);
  await settle();
  const button = elements['load-cancel'];
  assert.equal(button.hidden, false);
  button.onclick();
  assert.equal(await pending, null);
  assert.equal(button.hidden, true);
  assert.equal(elements.loading.hidden, true);
  release();
  await settle();
  assert.equal(loaded(11), false);
  assert.ok(await ctx.prepareCampaign(11, false, true));
  assert.equal(requests.filter(url => url.endsWith('/boat.png')).length, 2);
  assert.equal(requests.filter(url => url.endsWith('/title.png')).length, 1);
});

test('cancel is immediate even when the shared prologue is still warming', async () => {
  const { ctx, elements, hold, loaded } = loader();
  const release = hold('kintargo-map.png');
  const boot = ctx.load();
  await settle();
  const pending = ctx.prepareCampaign(11, false, true);
  elements['load-cancel'].onclick();
  assert.equal(await pending, null);
  release();
  await boot;
  assert.ok(loaded(0));
  assert.equal(loaded(11), false);
  assert.ok(await ctx.prepareCampaign(11, false, true));
});

test('each image extends a slow batch and a stalled request can be retried', async () => {
  const { ctx, hold, requests } = loader();
  const timers = new Set();
  ctx.setTimeout = (fn, ms) => { assert.equal(ms, 30000); timers.add(fn); return fn; };
  ctx.clearTimeout = fn => timers.delete(fn);
  const first = hold('first.png');
  const last = hold('last.png');
  const progress = ctx.imageLoad('first.png');
  const pending = ctx.imageLoad('last.png');
  const initialTimer = [...timers][0];
  first();
  await progress;
  assert.equal(timers.has(initialTimer), false);
  assert.equal(timers.size, 1);
  const stalled = assert.rejects(pending, /last\.png/);
  [...timers][0]();
  await stalled;
  last();
  assert.equal(timers.size, 0);
  await ctx.imageLoad('last.png');
  assert.equal(requests.filter(url => url.endsWith('/last.png')).length, 2);
  assert.equal(timers.size, 0);
});

test('a failed title can receive focus and retry with a fresh status and counter', async () => {
  const { ctx, hold, elements, requests } = loader();
  let focused=0;
  ctx.$('load-retry').focus=()=>focused++;
  ctx.window={};
  ctx.reduce={matches:true};
  const release=hold('title.png');
  const attempt=ctx.load();
  release(false);
  await attempt;
  ctx.paintLoading(1000);
  assert.equal(ctx.ready,false);
  assert.equal(focused,1);
  assert.equal(elements['load-retry'].hidden,false);
  assert.match(elements.loadingText.textContent,/connection/);
  assert.equal(elements.loadingCount.textContent,'');
  const resume=hold('title.png');
  const retry=ctx.load();
  assert.equal(elements['load-retry'].hidden,true);
  assert.equal(elements.loadingText.textContent,'Gathering the party…');
  const [a,b]=[ctx.imageLoad('banner.png'),ctx.imageLoad('banner.png')];
  await Promise.all([a,b]);
  ctx.paintLoading(1200);
  assert.equal(elements.loadingCount.textContent,'1 image loaded');
  resume();
  await retry;
  assert.equal(requests.filter(v=>v.endsWith('/title.png')).length,2);
  assert.equal(elements.loading.hidden,true);
  assert.equal(ctx.ready,true);
  const stop=hold('boat.png');
  const before=requests.length;
  const slot=ctx.prepareCampaign(11,false,true);
  ctx.paintLoading(4800);
  assert.equal(elements.loadingCount.textContent,'');
  await settle();
  ctx.paintLoading(5000);
  const drawn=elements.loadingCount.textContent;
  stop();
  // All new requests except the held boat have finished.
  assert.equal(drawn,(requests.length-before-1)+' images loaded');
  assert.equal(await slot,true);
});

test('opening a local file gives the directory hint after a missing title',async()=>{
  const {ctx,hold,elements}=loader();
  ctx.document.location={protocol:'file:'};
  const release=hold('title.png');
  const attempt=ctx.load();
  release(false);
  await attempt;
  assert.match(elements.loadingText.textContent,/art-test folder/);
  assert.doesNotMatch(elements.loadingText.textContent,/connection/);
});

test('a Barleybridge or boat checkpoint warms the party and waits for the complete finale',async()=>{
  for(const scene of ['barleybridge_approach','guapo_party_boat']){
    const {ctx,hold,requests,loaded,elements}=loader({scene,quest:{barleybridgeReached:true,briefed:true,done:true}});
    await ctx.load();
    assert.equal(ctx.ready,true);
    assert.equal(loaded(0),false);
    assert.equal(loaded(11),false);
    for(const file of ['freya-sheet.png','opposite.png','dice-atlas-v1.png'])
      assert.ok(requests.includes('art-test/'+file));
    const ready=hold('boat.png');
    const resume=ctx.prepareCampaign(11,false,true,ctx.readSave());
    await settle();
    assert.equal(loaded(11),false);
    assert.equal(elements.loading.hidden,false);
    ready();
    assert.equal(await resume,true);
    assert.ok(loaded(11)&&!loaded(0));
    for(const file of ['egorian-jason-disguise-v1.png','freya-zara-geitta-walk-v1.png','reese-early-portrait.png'])
      assert.ok(requests.includes('art-test/'+file));
    assert.ok(ctx.art['reese-portrait']&&ctx.art['dice-atlas-v1.png']);
    for(const file of ['kintargo-map.png','battle.png','fallen.png'])
      assert.ok(!requests.includes('art-test/'+file));
    assert.equal(await ctx.prepareCampaign(0,true),true);
    assert.equal(loaded(0),false,'selecting a new party does not mark the opening ready');
    const map=hold('kintargo-map.png');
    const opening=ctx.prepareCampaign(0);
    await settle();
    assert.equal(loaded(0),false);
    map();
    assert.equal(await opening,true);
    assert.ok(loaded(0)&&loaded(11));
    assert.equal(new Set(requests).size,requests.length,'shared images remain reusable');
  }
});

test('a direct finale retry handles failed party art, cancellation and a broken costume',async()=>{
  const {ctx,hold,requests,loaded,elements}=loader({scene:'guapo_party_boat',quest:{barleybridgeReached:true,briefed:true,done:true}});
  const dice=hold('dice-atlas-v1.png');
  const boot=ctx.load();
  await settle();
  dice(false);
  await boot;
  assert.ok(ctx.ready&&!loaded(0)&&!loaded(11));
  const release=hold('boat.png');
  const cancelled=ctx.prepareCampaign(11,false,true,ctx.readSave());
  await settle();
  elements['load-cancel'].onclick();
  assert.equal(await cancelled,null);
  release();
  await settle();
  assert.equal(loaded(11),false);
  assert.equal(requests.filter(r=>r.endsWith('/dice-atlas-v1.png')).length,2);
  assert.equal(await ctx.prepareCampaign(11,false,true,ctx.readSave()),true);
  assert.ok(loaded(11)&&!loaded(0));
  const other=loader({scene:'barleybridge_approach',quest:{barleybridgeReached:true,briefed:true,done:true}});
  await other.ctx.load();
  const costume=other.hold('egorian-jason-disguise-v1.png');
  const pending=other.ctx.prepareCampaign(11,false,true,other.ctx.readSave());
  await settle();
  costume(false);
  assert.equal(await pending,false);
  assert.equal(other.loaded(11),false);
  assert.equal(await other.ctx.prepareCampaign(11,false,true,other.ctx.readSave()),true);
  assert.ok(!other.loaded(0)&&other.loaded(11));
});

test('earlier checkpoints still load the full opening on a direct jump from a late title',async()=>{
  const {ctx,hold,loaded}=loader({scene:'guapo_party_boat',quest:{barleybridgeReached:true,briefed:true,done:true}});
  ctx.IlniusFountain={load:load=>load('temple.png')};
  ctx.FALLEN_SANCTUARY={src:'sanctuary.png'};
  ctx.FALLEN_GLADE={src:'glade.png'};
  ctx.FUTURE_NPCS={};
  await ctx.load();
  const map=hold('kintargo-map.png');
  const jump=ctx.prepareCampaign(10,false,true);
  await settle();
  assert.ok(!loaded(0)&&!loaded(10));
  map();
  assert.equal(await jump,true);
  assert.ok(loaded(0)&&loaded(10)&&!loaded(11));
});

test('a cached boat does not skip prologue art needed by a different checkpoint',async()=>{
  const saved={scene:'guapo_party_boat',quest:{barleybridgeReached:true,briefed:true,done:true,burned:true}};
  for(const flag of ['briefed','done']){
    const {ctx,hold,loaded}=loader(saved);
    await ctx.load();
    assert.equal(await ctx.prepareCampaign(11,false,true,saved),true);
    assert.ok(!loaded(0)&&loaded(11));
    const prior={...saved,quest:{...saved.quest,[flag]:false}};
    const map=hold('kintargo-map.png');
    const jump=ctx.prepareCampaign(11,false,true,prior);
    await settle();
    assert.ok(!loaded(0));
    map();
    assert.equal(await jump,true);
    assert.ok(loaded(0)&&loaded(11));
  }
});
