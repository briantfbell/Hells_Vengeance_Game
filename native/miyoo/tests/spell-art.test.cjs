'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const {createSession} = require('../test-node.cjs');

async function church(){
 const app=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures/checkpoint-chapter6-v8.json'),'utf8')});
 app.evaluate(`resume();snapshot=()=>{};let artSeed=48278;
  Math.random=()=>((artSeed=artSeed*16807%2147483647)-1)/2147483646;`);
 await app.run(`(async()=>{
  for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await chapterInteract(id);
  if(battle.reveal)await key(4);
  for(let turn=0;turn<30;turn++){
   await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'source party command');
   if(activeUnit().id==='jason')break;
   await chooseAction('guard');
  }
 })()`);
 app.evaluate(`const memberForArt=id=>units.find(u=>u.id===id),firstFoe=battle.enemies[0];
  const paintCast=(id,type,p,hit,extra,whole)=>{
   const actor=memberForArt(id)||{id,intent:{extra:3}};
   const target=['guard','channel','potion'].includes(type)?actor:
    type==='mend'||!units.includes(actor)?units[0]:firstFoe;
   const a=battle.animation={actor,target,type,hit,duration:780,start:performance.now()-p*780,...extra};
   const g=nativeCanvas(0);
   g.fillStyle='#123456';g.globalAlpha=.5;
   Native.scope();
   if(whole)drawAction();
   else{
    spellLight(g,a,p,282);
    drawSpellArt(g,a,p,281);
    check(g.fillStyle==='#123456'&&g.globalAlpha===.5,'spell rendering restores canvas state');
   }
   return spellSchool(a);
  };`);
 return app;
}
function paint(app,actor,type,p,{hit=true,extra={},whole=false}={}){
 const args=JSON.stringify([actor,type,p,hit,extra,whole]);
 const school=app.evaluate('paintCast(...'+args+')');
 return {school,calls:structuredClone(app.drawing())};
}

test('the same magic renders on both platforms and stays clear of the native controls',async()=>{
 const app=await church();
 const desktop=fs.readFileSync(path.join(__dirname,'../../../art-test/chapter-engine.js'),'utf8').replaceAll('\r\n','\n');
 const native=fs.readFileSync(path.join(__dirname,'../build/campaign.js'),'utf8').replaceAll('\r\n','\n');
 for(const fn of ['spellSchool','spellBloom','spellPalette','spellLight','spellCrown','drawSpellArt']){
  const i=desktop.indexOf('function '+fn+'(');
  assert.ok(i>0&&native.includes(desktop.slice(i,desktop.indexOf('\n}',i)+2)),fn);
 }
 const before=app.evaluate('JSON.stringify({artSeed,quest,inventory,uses,hp})');
 const casts=[
  ['jason','special','fire'],['jason','special','dragon',{maximized:true}],
  ['draymus','special','chill'],['jamal','guard','phase',{phaseCast:true}],
  ['guapo','mend','mend'],['freya','potion','potion'],
  ['jason','dismissal','exile'],['jason','purge','purge'],
  ['fex','arego_domination','eye'],['accuser','arego_confusion','daze'],
  ['barrow_druid','arcaneBolt','thorn'],['fex','arcaneBolt','storm'],
  ['fastness_mage','arcaneBolt','storm'],['luthon_malix','arcaneBolt','inferno'],
  ['sethic','arcaneBolt','bolt'],['allamar','channel','sun'],
  ['senara_balisse','balisse_flame','radiance'],['parnoneryx','parnoneryx_breath','breath']
 ];
 const art=new Map();
 for(const [id,type,kind,extra] of casts){
  const frames=[];
  for(const phase of [.16,.29,.35,.44,.50,.51,.52,.54,.62,.69,.86,.95,1]){
   const {school,calls}=paint(app,id,type,phase,{extra});
   assert.equal(school,kind);
   assert.ok(calls.length<550,kind+' used '+calls.length+' calls');
   if(phase===1)assert.deepEqual(calls,[]);
   for(const {op,args} of calls){
    assert.ok(['box','radial','line'].includes(op),op);
    assert.ok(args.every(v=>typeof v!=='number'||Number.isFinite(v)));
    const [x,y,a,b]=op==='radial'?args.slice(8,12):args;
    const [x2,y2]=op==='line'?[a,b]:[x+a,y+b];
    assert.ok(Math.min(x,x2)>=2&&Math.max(x,x2)<=638&&Math.min(y,y2)>=46&&Math.max(y,y2)<=282,
      JSON.stringify([kind,phase,op,args]));
   }
   frames.push(calls);
  }
  const signature=JSON.stringify(frames);
  if(art.has(kind))assert.equal(signature,art.get(kind));
  else assert.ok(![...art.values()].includes(signature),kind);
  art.set(kind,signature);
 }
 assert.equal(app.evaluate('JSON.stringify({artSeed,quest,inventory,uses,hp})'),before);
 assert.deepEqual(paint(app,'freya','attack',.6).calls,[]);
 assert.deepEqual(paint(app,'jamal','guard',.6).calls,[]);
});

test('charge leads the atlas, a miss never lands, reduced motion holds one frame',async()=>{
 const app=await church();
 const atlas=p=>paint(app,'jason','special',p,{whole:true}).calls.find(c=>c.op==='blit'&&c.args[0]==='effects');
 assert.equal(atlas(.21),undefined);
 assert.ok(atlas(.33).args[7]<65);
 assert.equal(atlas(.62).args[7],255);
 const missed=paint(app,'jason','special',.68,{hit:false,extra:{maximized:true},whole:true}).calls;
 assert.ok(!missed.some(c=>c.op==='blit'||c.op==='line'));
 assert.deepEqual(paint(app,'barrow_druid','arcaneBolt',.92,{hit:false}).calls,[]);
 const crest=paint(app,'jason','special',.39,{extra:{maximized:true}}).calls;
 assert.ok(crest.filter(c=>c.op==='box'&&c.args[4]==='#fffeed').length>=4);
 app.evaluate('reduce.matches=true');
 for(const [id,type] of [['jason','special'],['draymus','special'],['fex','arego_domination'],['jamal','guard'],['guapo','mend']]){
  const options={extra:{phaseCast:type==='guard'},whole:true};
  const first=paint(app,id,type,.20,options).calls;
  assert.ok(first.length&&!first.some(c=>c.op==='radial'));
  assert.deepEqual(paint(app,id,type,.81,options).calls,first,id);
 }
});
