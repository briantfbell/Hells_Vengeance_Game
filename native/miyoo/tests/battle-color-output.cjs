// Verify actual SDL frame pixels against the desktop palette. Only compare
// distinctive smoke pixels. Actors, effects and labels cover some of them.
'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const engine = fs.readFileSync(path.join(root,'../../art-test/chapter-engine.js'),'utf8');
const {battleTint,tintSmoke} = vm.runInNewContext(
 engine.slice(engine.indexOf('function battleTint('),engine.indexOf('const battlePaint='))+'({battleTint,tintSmoke})'
);
function readPainting(file,height){
 const data=fs.readFileSync(file), start=data.readUInt32LE(10), stride=data.readUInt16LE(28)/8;
 assert.equal(data.toString('ascii',0,2),'BM');
 assert.equal(data.readInt32LE(18),640);
 assert.equal(data.readInt32LE(22),height);
 assert.ok(stride===3||stride===4);
 const rgb=new Uint8ClampedArray(640*368*4);
 for(let y=0;y<368;y++)for(let x=0;x<640;x++){
  const i=4*(y*640+x),p=start+((height-y-1)*640+x)*stride;
  rgb[i]=data[p+2];rgb[i+1]=data[p+1];rgb[i+2]=data[p];
 }
 return rgb;
}
const folder=path.resolve(process.argv[2]||path.join(root,'build/route-checks'));
const files=fs.readdirSync(folder,{recursive:true});
const original=readPainting(path.join(root,'dist/App/HellsVengeance/assets/combat.bmp'),368);
for(const [kind,name] of [
 ['western_star_boarding','western-star-boarding'],
 ['whisperwood_webs','whisperwood-webs'],
 ['dinyar_parnoneryx','dinyar-parnoneryx'],
 ['south_road_knights','south-road-knights']
]){
 const frame=files.find(file=>path.basename(file)===name+'-combat.bmp');
 assert.ok(frame,'Missing combat capture for '+kind);
 const image=readPainting(path.join(folder,frame),480), expected=original.slice();
 const tint=battleTint(kind);
 if(tint)tintSmoke(expected,tint);
 let compared=0,matched=0;
 for(let i=0;i<original.length;i+=4){
  if(original[i]-original[i+1]<12 || original[i+1]>original[i+2]+6)continue;
  compared++;
  if(image[i]===expected[i]&&image[i+1]===expected[i+1]&&image[i+2]===expected[i+2])matched++;
 }
 assert.ok(matched>compared*.25 && matched>2000,kind+' incorrect smoke colors '+matched+'/'+compared);
 console.log('PASS SDL battle color',kind,matched,'matching pixels of',compared);
}
