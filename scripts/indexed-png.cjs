'use strict';
const zlib=require('node:zlib');
function u32(n){const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;}
function chunk(id,data){
 const payload=Buffer.concat([Buffer.from(id),data]);
 return Buffer.concat([u32(data.length),payload,u32(zlib.crc32(payload))]);
}
module.exports=function indexedPng(W,H,pixels,transparent=false){
const colors=[...new Set(pixels)];
if(colors.length>256)throw Error('palette overflow');
const palette=Buffer.from(colors.flatMap(v=>[v>>>16,v>>>8,v]));
const scan=Buffer.alloc(H*(W+1));
for(let i=0;i<pixels.length;i++)scan[1+i+Math.floor(i/W)]=colors.indexOf(pixels[i]);
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
 chunk('IHDR',Buffer.concat([u32(W),u32(H),Buffer.from([8,3,0,0,0])])),
 chunk('PLTE',palette),
 ...(transparent?[chunk('tRNS',Buffer.from(colors.map(c=>c===0?0:255)))]:[]),
 chunk('IDAT',zlib.deflateSync(scan,{level:9})),chunk('IEND',Buffer.alloc(0))]);
return png;
};
