'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');const {createSession}=require('../test-node.cjs');const fixture=fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter16-v18.json'),'utf8');function start(){const a=createSession({primary:fixture});a.evaluate('resume()');return a;}
test('South Road source and complete input audit preserve escort, cavalry and night camp',async()=>{const source=fs.readFileSync(path.join(__dirname,'../../../art-test/south-road.js'),'utf8'),compiled=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8');assert.ok(compiled.includes(source.replace('return {install,load,mapImage','return {nativeStage:()=>({opening,openingDuration}),install,load,mapImage')));const a=start();a.evaluate('globalThis.NativeAuditStart=17');await a.run('runChecks()');assert.equal(a.evaluate('quest.southRoadComplete'),true);assert.equal(a.evaluate('errors.length'),0);});
test('Sentry watch alternative remains available and mounted sprites retain full lance width',async()=>{const a=start();a.evaluate("setScene('south_road',328,232)");await a.run("chapterInteract('southRoadScout',()=>1)");assert.equal(a.evaluate('!!quest.roadSentryMarked'),false);a.evaluate("startBattle(0,false,SouthRoad.encounter('south_road_knights'));battle.reveal=null;Port.render()");const m=a.evaluate('NATIVE_ART.enemies.south_road_freya');assert.ok(m.cell>=256);assert.ok(a.drawing().some(d=>d.op==='blit'&&d.args[0]===m.atlas&&d.args[5]===m.cell));assert.equal(a.evaluate("SouthRoad.damageDice('freya','south_road_infantry',[1,10,6]).join(',')"),'1,10,6');});

test('the four falling lights and six fires have distinct, bounded silhouettes before the charge', async()=>{
 const app=start(),seen=new Set(),snapshot=app.context.Native.snapshot;
 app.context.Native.snapshot=name=>{
  if(/^south-road-(infantry|cavalry)-opening$/.test(name)){
   const kind=app.evaluate('SouthRoad.nativeStage().opening.kind');
   seen.add(kind);
   const sample=ms=>app.evaluate(`(()=>{
    const {opening}=SouthRoad.nativeStage(),start=opening.start;
    const tiles=[],g={save(){},restore(){},fillRect(x,y,w,h){tiles.push([this.fillStyle,x,y,w,h]);}};
    try{opening.start=performance.now()-${ms};SouthRoad.effects(g);}
    finally{opening.start=start;}
    return tiles;
   })()`);
   const flight=sample(130),peak=sample(kind==='infantry'?500:360);
   if(kind==='infantry'){
    const heads=flight.filter(c=>c[0]==='#fffbc1'&&c[3]===6);
    assert.equal(heads.length,4);
    assert.ok(heads.every(([,x],i)=>Math.abs(x+3-[200,248,408,440][i])>24));
   }
   assert.equal(peak.filter(c=>c[0]==='#812c24').length,kind==='infantry'?4:6);
   assert.ok(peak.some(c=>c[0]==='#fff6a0'));
   assert.notDeepEqual(peak,sample(440));
   for(let ms=0;ms<=850;ms+=17){
    const tiles=sample(ms);
    assert.ok(tiles.length<=300);
    assert.ok(tiles.every(([,x,y,w,h])=>[x,y,w,h].every(Number.isInteger)&&w>0&&h>0&&x>=0&&x+w<=640&&y>=0&&y+h<=400));
   }
   assert.equal(sample(850).length,0);
  }
  snapshot(name);
 };
 await app.run('runChapterSeventeenChecks()');
 assert.deepEqual([...seen],['infantry','cavalry']);
});
