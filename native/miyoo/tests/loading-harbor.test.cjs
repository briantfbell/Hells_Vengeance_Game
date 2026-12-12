'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const harbor=require('../../../art-test/loading-harbor.js').LoadingHarbor;
const {width,height,colors,frame}=harbor;

test('embedded harbor matches the first browser frame at an integer scale',()=>{
 const header=fs.readFileSync(path.join(__dirname,'../build/asset-manifest.h'),'utf8');
 const values=k=>header.split(k+'[]={')[1].split('};')[0].split(',').map(Number);
 assert.deepEqual(values('harbor_colors'),colors);
 assert.deepEqual(values('harbor_pixels'),Array.from(frame(0)));
 assert.ok(width*2<=640&&height*2+100<=480);
 assert.ok(colors.length<=256);
});

test('the tide loops, holds the skyline and never reads a missing palette entry',()=>{
 const phases=new Set();
 const first=frame(0);
 for(let i=0;i<16;i++){
  const f=frame(i);
  assert.equal(f.length,width*height);
  assert.deepEqual(f,frame(i+16));
  assert.deepEqual(f.slice(0,8*width),first.slice(0,8*width));
  assert.ok(f.every(n=>n<colors.length));
  phases.add(Buffer.from(f).toString('base64'));
 }
 assert.ok(phases.size>=8);
 const ctx={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){this.count++;},count:0};
 const canvas={getContext:()=>ctx};
 for(let i=0;i<120;i++)harbor.paint(canvas,0);
 assert.equal(ctx.count,1);
 harbor.paint(canvas,1);
 assert.equal(ctx.count,2);
});
