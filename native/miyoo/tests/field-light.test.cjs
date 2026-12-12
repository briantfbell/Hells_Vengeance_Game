'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {FieldLight}=require('../../../art-test/field-light.js');
const {bake}=require('../bake-field-light.cjs');
const w=640,h=400;
function flat(){
 const bmp=Buffer.alloc(54+w*h*3);
 bmp.write('BM');bmp.writeUInt32LE(54,10);bmp.writeInt32LE(w,18);
 bmp.writeInt32LE(h,22);bmp.writeUInt16LE(24,28);
 bmp.fill(Buffer.from([117,120,123]),54);
 return bmp;
}
function pixel(b,x,y){
 const offset=54+((399-y)*w+x)*3;
 return Array.from(b.subarray(offset,offset+3)).reverse();
}

test('each lit field uses the same orientation, tint and light in the two renderers',()=>{
 const assets=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../build/assets.json')));
 assert.deepEqual(assets.fieldLighting,Object.keys(FieldLight.layouts));
 assert.equal(assets.fieldLighting.length,8);
 for(const id of assets.fieldLighting){
  const {shade,glow}=FieldLight.masks(id),bmp=bake(id,flat());
  for(let y=0;y<h;y+=7)for(let x=0;x<w;x+=11){
   const p=(y*w+x)*4;
   const want=[123,120,117].map((value,c)=>Math.min(255,Math.round(value*shade[p+c]/255)+glow[p+c]));
   assert.deepEqual(pixel(bmp,x,y),want);
  }
 }
 assert.throws(()=>bake('church_watch',flat()),/Expected/);
 const wrong=flat();wrong.writeUInt16LE(32,28);
 assert.throws(()=>bake('church_approach',wrong),/Expected/);
});

test('torches stay warm, the two approaches agree and passage light separates the Wight Mother',()=>{
 const night=bake('church_night',flat()),approach=bake('church_approach',flat());
 const lit=pixel(night,156,104),stone=pixel(night,103,208);
 assert.ok(lit[0]>lit[2]&&lit[0]>stone[0]*2&&stone[2]>stone[0]);
 assert.equal(Buffer.compare(approach,bake('church_flank',flat())),0);
 const west=bake('kantaria_west_tower',flat()),north=bake('kantaria_north_tower',flat());
 assert.ok(pixel(west,401,180)[2]>pixel(west,359,180)[2]+15);
 assert.ok(pixel(west,320,194)[0]+20<pixel(north,320,194)[0]);
 const mist=bake('darkrain_pass',flat());
 assert.ok(pixel(mist,328,132)[1]>pixel(mist,328,238)[1]+24);
});

test('desktop keeps only one field, repaints on a changed source and leaves the tower doorway open',()=>{
 let builds=0;
 const layers=[],regions=[],image={};
 const ctx={createImageData:()=>({data:new Uint8Array(w*h*4)}),putImageData(){},
  drawImage(){layers.push(this.globalCompositeOperation);}};
 const host={window:{},document:{createElement:()=>({getContext:()=>ctx})}};
 vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../../../art-test/field-light.js'),'utf8'),host);
 const light=host.window.FieldLight;
 const paint=(name,im=image)=>light.paint({drawImage(){}},name,im,()=>builds++);
 assert.equal(paint('longacre_square'),false);
 assert.equal(paint('church_night',null),false);
 assert.ok(paint('church_night'));assert.ok(paint('church_night'));
 assert.equal(builds,1);assert.deepEqual(layers,['multiply','lighter']);
 paint('church_night',{});paint('kantaria_west_tower');assert.equal(builds,3);
 light.foreground({drawImage:(im,...args)=>regions.push(args)},'kantaria_north_tower');
 assert.equal(regions.length,0);
 light.foreground({drawImage:(im,...args)=>regions.push(args)},'kantaria_west_tower');
 assert.ok(regions.length>0);
 for(const [x,y,a,b,dx,dy,dw,dh] of regions){
  assert.deepEqual([x,y,a,b],[dx,dy,dw,dh]);
  assert.ok(x+a<=288||x>=352);
  assert.ok(x>=0&&y>=0&&x+a<=640&&y+b<=400);
 }
});

test('the frozen pair is silhouetted inside the original cliff while the giant, trail and jaws remain unchanged',()=>{
 const original=flat(),lit=bake('darkrain_skull_slope',Buffer.from(original));
 for(const [x,y,edge]of [[578,129,589],[607,147,615]]){
  const body=pixel(lit,x,y),rim=pixel(lit,edge,y);
  assert(rim[1]>body[1]+64&&rim[2]>body[2]+64,'cold rim clears the silhouette');
 }
 assert(pixel(lit,579,117)[2]>200&&pixel(lit,606,137)[2]>200,'frost highlights survive the bake');
 for(let y=0;y<h;y++){
  const row=54+(399-y)*w*3;
  const unchanged=(a,b)=>original.subarray(row+3*a,row+3*b).equals(lit.subarray(row+3*a,row+3*b));
  if(y<93||y>=178)assert(unchanged(0,w));
  else assert(unchanged(0,556)&&unchanged(625,w));
 }
});

test('frost hall keeps the crown in relief and the hearth and approach untouched',()=>{
 const source=flat(),lit=bake('frost_giant_hall',Buffer.from(source));
 const crown=pixel(lit,328,105),throne=pixel(lit,328,143);
 assert(crown[0]+50<throne[0]&&throne[0]>throne[2]+40);
 for(const x of [200,456]){
  const light=pixel(lit,x+12,136);
  assert(light[2]>light[0]+25&&light[2]>150);
  assert(light[2]>pixel(lit,x,136)[2]+6,'narrow mullion line');
 }
 for(const [x,y]of [[106,111],[328,260],[494,256],[571,110],[320,0]]){
  assert.deepEqual(pixel(lit,x,y),pixel(source,x,y));
 }
});
