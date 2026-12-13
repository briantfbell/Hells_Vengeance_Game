'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {createSession} = require('../test-node.cjs');

const header = fs.readFileSync(path.join(__dirname,'../build/asset-manifest.h'),'utf8');
const names = JSON.parse('['+header.match(/atlas_names\[\]\s*=\s*\{([^}]+)\}/)[1]+']');
const flags = header.match(/atlas_scopes\[\]\s*=\s*\{([^}]+)\}/)[1].split(',');
const art = JSON.parse(createSession().evaluate('JSON.stringify(NATIVE_ART)'));
const scope = name => flags[names.indexOf(name)];

test('every generated combat model keeps its standing and fallen rows resident',()=>{
  assert.equal(flags.length,names.length);
  assert.equal(new Set(names).size,names.length);
  const overrides = Object.values(art.enemyKinds).flatMap(Object.values);
  for(const model of [...Object.values(art.enemies),...overrides,art.plateCombat,art.arcaneBolt]){
    for(const name of [model.atlas,model.proneAtlas].filter(Boolean))
      assert.equal(scope(name),'ATLAS_COMBAT',name);
  }
  for(const name of ['patrol-sleeve','reese-left-actions','jason-combat-cast-left','draymus-combat-cast-left','fallen-adversaries','actions','effects','combatants',
                      'parity-combat-church-weapons','parity-combat-unarmed','chapter-65-combat-bruce-blink'])
    assert.equal(scope(name),'ATLAS_COMBAT',name);
});

test('selection, world art, dialogue and shared dice retain distinct lifetimes',()=>{
  for(const name of ['lead-hall','portraits'])assert.equal(scope(name),'ATLAS_SELECTION',name);
  for(const name of art.dialoguePortraitInfo.pages)
    if(name!==art.dialoguePortraits.freya.atlas)assert.equal(scope(name),'ATLAS_DIALOGUE',name);
  assert.equal(scope('briefing-cast'),'ATLAS_BRIEFING');
  assert.deepEqual(scope('dice').split('|').sort(),['ATLAS_BRIEFING','ATLAS_COMBAT','ATLAS_WORLD']);
  // Dinyar removes its generic world sheet and supplies a larger bridge dragon.
  const world={...art.npcs,parnoneryx:art.npcScenes.dinyar_bridge_ward.parnoneryx};
  for(const area of [world,...Object.values(art.npcScenes)])
    for(const model of Object.values(area)){
      for(const name of [model.atlas,model.proneAtlas,model.tiltAtlas].filter(Boolean))
        assert.equal(scope(name),'ATLAS_WORLD',name);
    }
  for(const name of ['chapter-21-chair-walking',
                      'chapter-21-spells','chapter-22-spells','party-prone-world','citizen-prone-world'])
    assert.equal(scope(name),'ATLAS_WORLD',name);
});

test('only recurring party sheets span travel and none stay pinned in combat',()=>{
  const portraits=art.dialoguePortraits,faces=portraits.freya.atlas;
  for(const id of ['jamal','jason','draymus','guapo','reese','bruce','corrine'])
    assert.equal(portraits[id].atlas,faces,id);
  const walking=['walking','chapter-20-plate-walking','chapter-36-jason-world'];
  assert.deepEqual(names.filter(name=>scope(name).includes('ATLAS_SHARED')).sort(),[...walking,faces].sort());
  for(const name of walking)
    assert.deepEqual(scope(name).split('|').sort(),['ATLAS_CARD','ATLAS_SHARED','ATLAS_WORLD']);
  assert.deepEqual(scope(faces).split('|').sort(),['ATLAS_BRIEFING','ATLAS_CARD','ATLAS_DIALOGUE','ATLAS_SHARED','ATLAS_WORLD']);
});

test('each staged atlas fits the 3 MiB reserve for loading sheets over field music',()=>{
  const assets=path.join(__dirname,'../dist/App/HellsVengeance/assets');
  for(const name of names){
    const bmp=fs.readFileSync(path.join(assets,name+'.bmp'));
    // The SDL RGB24 surface uses four-byte row alignment.
    const width=bmp.readInt32LE(18),height=Math.abs(bmp.readInt32LE(22));
    assert.equal(bmp.readUInt16LE(28),24,name);
    assert.ok(Math.ceil(width*3/4)*4*height<3*1024*1024,name);
  }
});

test('a twice-loaded sheet during one battle is caught in the SDL log',()=>{
  const {checkBattleLoads}=require('./campaign-ranges.cjs');
  const trace=(...names)=>names.map(name=>'Loaded assets/'+name+'.bmp (40x44)').join('\r\n');
  const sleeve='patrol-sleeve';
  assert.throws(()=>checkBattleLoads(trace('combat',sleeve,'actions',sleeve),header),/patrol-sleeve loaded twice/);
  assert.equal(checkBattleLoads(trace('combat',sleeve,'combat',sleeve,'street','walking','walking'),header),2);
  assert.equal(checkBattleLoads(trace('combat','dialogue-faces-02','dialogue-faces-02'),header),1);
  assert.throws(()=>checkBattleLoads('no loader output',header),/missing SDL/);
});
