'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const {createSession} = require('../test-node.cjs');
const engine = fs.readFileSync(require.resolve('../../../art-test/chapter-engine.js'), 'utf8');
const src = engine.slice(engine.indexOf('function battleTint('),engine.indexOf('function drawCombatBackdrop('));
const colors = extra => vm.runInNewContext(src + '\n({battleTint,tintSmoke,combatPainting})',extra);

test('only selected sea, woodland and twilight battles change color in both engines', () => {
 const {battleTint} = colors(), app=createSession();
 const group = kinds => kinds.split(' ').map(kind=>{
  const value=battleTint(kind);
  assert.equal(app.evaluate('battleTint('+JSON.stringify(kind)+')'),value);
  return value;
 });
 for(const [kinds,expected] of [
  ['western_star_pezzack_ambush western_star_boarding disruption_docks rachikan_raid bellflower_boarding',0x124e9e],
  ['whisperwood_webs whisperwood_giant whisperwood_bear whisperwood_unicorn_assault whisperwood_glade_retreat barrow_scouts barrow_guardians barrow_malix',0x285d26],
  ['dinyar_watch dinyar_parnoneryx pale_vokadus_duel',0x722ecb],
  ['temple south_road_knights church_entry ilnius_archons arego_cell_devils unmapped',0]
 ]) assert.deepEqual([...new Set(group(kinds))],[expected]);
});

test('neutral shadows, warm gold and alpha survive the smoke palette',()=>{
 const {tintSmoke,battleTint}=colors();
 const pixels=new Uint8ClampedArray([12,12,12,255,160,102,40,125,135,7,7,255,255,0,240,200]);
 tintSmoke(pixels,battleTint('western_star_boarding'));
 assert.deepEqual([...pixels],[12,12,12,255,160,102,40,125,16,46,86,255,17,77,255,200]);
});

test('the browser reuses its one canvas and safely falls back on denied readback',()=>{
 let reads=0,draws=0,allocations=0,deny=false;
 const cells=[];
 const canvas={getContext:()=>({
  drawImage(){draws++;},
  getImageData(){reads++;if(deny)throw Error('readback unavailable');return {data:new Uint8ClampedArray([80,0,0,255])};},
  putImageData(image){cells.push([...image.data]);}
 })};
 const {combatPainting, battleTint}=colors({
  SCREEN:{width:640},battlefieldHeight:()=>368,
  document:{createElement(tag){assert.equal(tag,'canvas');allocations++;return canvas;}}
 });
 const source={},sea=battleTint('western_star_boarding'),wood=battleTint('barrow_scouts');
 assert.equal(combatPainting(source,0),source);
 for(let i=0;i<250;i++)assert.equal(combatPainting(source,sea),canvas);
 assert.equal(combatPainting(source,wood),canvas);
 assert.deepEqual([canvas.width,canvas.height,allocations,reads,draws],[640,368,1,2,2]);
 assert.notDeepEqual(cells[0],cells[1]);
 deny=true;
 const other={};
 for(let i=0;i<250;i++)assert.equal(combatPainting(other,i%2?sea:wood),other);
 assert.equal(reads,3);
 assert.equal(combatPainting(source,0),source);
});

test('the native Whisperwood attack passes its color only to the combat background',async()=>{
 const primary=fs.readFileSync(require.resolve('./fixtures/checkpoint-chapter26-v28.json'),'utf8');
 const app=createSession({primary});
 const backgrounds=()=>app.drawing().filter(d=>d.op==='background').map(d=>Array.from(d.args));
 app.evaluate('resume();Port.render()');
 assert.ok(backgrounds().every(args=>args[2]===undefined));
 await app.run("(async()=>{for(const id of ['whisperwoodMakeCamp','whisperwoodWatch','whisperwoodWebs'])await chapterInteract(id);})()");
 app.evaluate('Port.render()');
 assert.deepEqual(backgrounds(),[['combat',0,0x285d26]]);
});
