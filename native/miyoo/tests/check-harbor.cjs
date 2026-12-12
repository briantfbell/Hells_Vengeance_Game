'use strict';
// Validate the actual software framebuffer that the SDL host sends to
// present(), including integer scaling, channel order and caption bounds.
const fs=require('node:fs'),assert=require('node:assert/strict');
const art=require('../../../art-test/loading-harbor.js').LoadingHarbor;
const bmp=fs.readFileSync(process.argv[2]);
assert.equal(bmp.subarray(0,2).toString(),'BM');
const offset=bmp.readUInt32LE(10),w=bmp.readInt32LE(18),h=bmp.readInt32LE(22);
const bpp=bmp.readUInt16LE(28)/8,stride=(w*bpp+3)&~3;
assert.equal(w,640);
assert.equal(h,480);
assert.equal(bmp.readUInt32LE(30),0,'uncompressed BMP');
assert.ok(bpp===3||bpp===4);
assert.ok(bmp.length>=offset+stride*h);
const pixels=art.frame(0);
const left=w/2-art.width,top=h/2-art.height-24;
let painted=0;
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const actual=bmp.readUIntLE(offset+(h-1-y)*stride+x*bpp,3);
 const u=(x-left)>>1,v=(y-top)>>1;
 if(u>=0&&u<art.width&&v>=0&&v<art.height){
  const expected=art.colors[pixels[v*art.width+u]];
  assert.equal(actual,expected,'harbor pixel '+x+','+y);
 }else if(actual!==0x181219){
  assert.equal(actual,art.colors[9],'caption ink');
  assert.ok(x>=190&&x<450&&y>=330&&y<350,'caption placement');
  painted++;
 }
}
assert.ok(painted>250,'no caption');
console.log('PASS SDL harbor pixels',art.width*art.height*4,'and caption',painted);
