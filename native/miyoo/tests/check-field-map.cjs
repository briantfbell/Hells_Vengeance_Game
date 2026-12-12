'use strict';
// Validate the live SELECT framebuffer against the source street, including
// color channels, scale, row order, leader and Silver Star coordinates.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
function bitmap(file,h){
 const b=fs.readFileSync(file),offset=b.readUInt32LE(10),stride=b.readUInt16LE(28)/8;
 assert.equal(b.subarray(0,2).toString(),'BM');
 assert.equal(b.readInt32LE(18),640);
 assert.equal(b.readInt32LE(22),h);
 assert.equal(b.readUInt32LE(30),0);
 assert.ok(stride===3||stride===4);
 assert.ok(b.length>=offset+640*h*stride);
 return (x,y)=>b.readUIntLE(offset+((h-1-y)*640+x)*stride,3);
}
const base=bitmap(path.join(__dirname,'../dist/App/HellsVengeance/assets/street.bmp'),400);
const screen=bitmap(process.argv[2],480);
const px=312/2,py=248/2,gx=142/2,gy=132/2;
let count=0,leader=0,goal=0;
for(let y=0;y<200;y++)for(let x=0;x<320;x++){
 const actual=screen(x+26,y+119);
 if(Math.abs(x-px)<=13&&Math.abs(y-py)<=13){
  if(actual===0x84f6ee)leader++;
  continue;
 }
 if(Math.abs(x-gx)<=11&&Math.abs(y-gy)<=11){
  if(actual===0xffdc80)goal++;
  continue;
 }
 let expected=0;
 for(const shift of [0,8,16]){
  let sum=0;
  for(const row of [2*y,2*y+1])for(const col of [2*x,2*x+1])sum+=(base(col,row)>>shift)&255;
  expected|=Math.round(sum/4)<<shift;
 }
 assert.equal(actual,expected,'street map pixel '+x+','+y);
 count++;
}
assert.equal(screen(px+26,py+119),0x9dfdf5);
assert.ok(leader>80&&goal>80,'both field markers visible');
console.log('PASS SDL field map pixels',count,'party ink',leader,'goal ink',goal);
