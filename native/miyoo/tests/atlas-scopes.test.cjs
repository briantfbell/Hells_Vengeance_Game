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

test('field crops restore all 181 logical cells including empty margins',()=>{
  const crypto=require('node:crypto');
  const dir=path.join(__dirname,'..');
  const crop=JSON.parse(fs.readFileSync(path.join(dir,'build/assets.json'),'utf8')).fieldCrops;
  const table=JSON.parse('['+header.match(/field_crops\[ATLAS_COUNT\]\[4\]=\{(.+)\};/)[1]
    .replaceAll('{','[').replaceAll('}',']')+']');
  assert.equal(table.length,names.length);
  assert.deepEqual(names.filter((name,i)=>table[i][2]),names.filter(name=>crop[name]));
  // v105 RGB24 sheets, with rows read top to bottom in BGR byte order.
  const original={
    "walking": "e7306289a0bd08916e7ec629fa6677231bc12cf9d55e80bb785da9c356b41d3d",
    "citizen-world": "24c63eab5f8dea2db12d27e47f82311c60d3275d8fab4efc4eebf403f431a7c4",
    "chapter-20-plate-walking": "83c1f6a295d723e31e1b2dde077f7fc51c35e8a47fa29ea3bd04836565095f78",
    "chapter-36-jason-world": "025f6440b1188d165b7701c2855ada6818f384cf719fc4e667738dac5327207f"
  };
  assert.deepEqual(Object.keys(crop).sort(),Object.keys(original).sort());
  const {atlasBitmap}=require('../test-node.cjs');
  for(const [name,rect] of Object.entries(crop)){
    assert.equal(scope(name).split('|')[0],'ATLAS_WORLD');
    assert.deepEqual(table[names.indexOf(name)],rect);
    const bmp=atlasBitmap(name);
    const height=bmp.readInt32LE(22),pitch=bmp.readInt32LE(18)*3,base=bmp.readUInt32LE(10);
    const hash=crypto.createHash('sha256');
    for(let y=height-1;y>=0;y--)hash.update(bmp.subarray(base+y*pitch,base+(y+1)*pitch));
    assert.equal(hash.digest('hex'),original[name],name);
  }
});
