'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');

// Read the shipped TTF, including the original one-segment-per-glyph cmap.
// A missing glyph can silently bring a system font into the pixel menus.
function loadFont(){
 const bytes=fs.readFileSync(path.join(__dirname,'../art-test/folken-pixel.ttf'));
 const tables={};
 for(let i=0;i<bytes.readUInt16BE(4);i++){
  const entry=12+16*i;
  tables[bytes.toString('ascii',entry,entry+4)]=bytes.readUInt32BE(entry+8);
 }
 const cmap=tables.cmap+bytes.readUInt32BE(tables.cmap+8);
 assert.equal(bytes.readUInt16BE(cmap),4);
 const count=bytes.readUInt16BE(cmap+6)/2;
 const glyphs=new Map();
 for(let i=0;i<count-1;i++){
  const code=bytes.readUInt16BE(cmap+14+i*2);
  assert.equal(bytes.readUInt16BE(cmap+16+(count+i)*2),code);
  const index=(bytes.readInt16BE(cmap+16+(2*count+i)*2)+code)&65535;
  const offset=tables.loca+4*index;
  const shape=bytes.subarray(tables.glyf+bytes.readUInt32BE(offset),tables.glyf+bytes.readUInt32BE(offset+4));
  assert.equal(bytes.readUInt16BE(tables.hmtx+4*index),750,'fixed advance for '+String.fromCodePoint(code));
  glyphs.set(String.fromCodePoint(code),shape.toString('hex'));
 }
 return glyphs;
}

test('the pixel font covers all printable ASCII, story accents and distinct navigation symbols',()=>{
 const glyphs=loadFont();
 assert.equal(glyphs.get(' '),'');
 for(let i=33;i<=126;i++)assert.ok(glyphs.get(String.fromCodePoint(i)),'ASCII '+i);
 for(const group of ['←→↑↓↵<>^v','·.…','×*◆','ée','‘’“”']){
  const shapes=[...group].map(c=>glyphs.get(c));
  assert.ok(shapes.every(Boolean),'no missing cells '+group);
  assert.equal(new Set(shapes).size,group.length,'distinct shapes '+group);
 }
});
