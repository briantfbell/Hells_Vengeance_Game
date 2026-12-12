'use strict';
// Apply the field renderer's multiply and additive passes to a newly
// rasterized, packed BGR floor before the asset cache records its digest.
const fs=require('node:fs'),path=require('node:path');
const {FieldLight}=require('../../art-test/field-light.js');
function bake(id,buffer){
 const w=640,h=400,offset=buffer.readUInt32LE(10);
 if(!Object.hasOwn(FieldLight.layouts,id)||buffer.toString('ascii',0,2)!=='BM'||
    buffer.readInt32LE(18)!==w||buffer.readInt32LE(22)!==h||
    buffer.readUInt16LE(28)!==24||buffer.readUInt32LE(30)!==0||
    offset<54||buffer.length<offset+w*h*3)throw Error('Expected 640x400 BGR floor for '+id);
 const {shade,glow}=FieldLight.masks(id);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const b=offset+((h-1-y)*w+x)*3,p=(y*w+x)*4;
  for(let c=0;c<3;c++){
   const k=b+2-c;
   buffer[k]=Math.min(255,Math.round(buffer[k]*shade[p+c]/255)+glow[p+c]);
  }
 }
 return buffer;
}
module.exports={bake};
if(require.main===module){
 const id=process.argv[2];
 if(!Object.hasOwn(FieldLight.layouts,id))throw Error('Unknown field light scene');
 const file=path.join(__dirname,'dist/App/HellsVengeance/assets',id+'.bmp');
 const result=bake(id,fs.readFileSync(file));
 fs.writeFileSync(file,result);
}
