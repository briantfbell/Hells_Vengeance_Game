'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../art-test/chapter-engine.js'), 'utf8');
function loader() {
  const elements = {}, pending = new Map(), requests = [];
  class Image {
    set src(url) {
      requests.push(url);
      if (pending.has(url)) pending.get(url).push(this);
      else queueMicrotask(() => this.onload());
    }
  }
  const ctx = vm.createContext({
    Image, keys: new Set(), $: id => elements[id] ??= {}, ready: false, introOpen: true,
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
      for (const image of images) success ? image.onload() : image.onerror();
    };
  }
  return { ctx, elements, hold, requests, loaded: n => vm.runInContext('loadedArtStages.has(' + n + ')', ctx) };
}
const settle = () => new Promise(resolve => setImmediate(resolve));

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
