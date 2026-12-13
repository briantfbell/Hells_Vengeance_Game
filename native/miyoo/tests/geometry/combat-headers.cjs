'use strict';
const assert=require('node:assert/strict');
// Measure the original glyphs and hand-drawn figures independently of the
// runtime. Names use a five-pixel word space. HP uses fixed digit columns.
function assertEnemyHeaders(a, expected){
 const digits=expected.length===5?8:10;
 const spans=a.drawing().filter(d=>d.op==='text'&&d.args[1]===24).sort((a,b)=>a.args[0]-b.args[0]);
 const colors=Array.from(a.evaluate('[UI.label,UI.value]'));assert.deepEqual(colors,['#f2dba9','#8fd8e3']);assert.notEqual(...colors);
 assert.equal(spans.length,expected.length*2,'one name and one fraction span per enemy');let previousRight=-Infinity;
 return expected.map((label,index)=>{
  const name=spans[index*2].args,fraction=spans[index*2+1].args,right=fraction[0]+5+(fraction[2].length-1)*digits;
  assert.equal(name[7],digits);
  assert.equal(fraction[7],digits);
  const width=[...name[2]].reduce((w,c)=>w+(c===' '?5:/[0-9]/.test(c)?digits:10),0);
  assert.equal(name[3],colors[0],'enemy name uses gold label color');assert.equal(fraction[3],colors[1],'enemy fraction uses cyan value color');
  assert.equal(fraction[0],name[0]+width,'name and fraction form one contiguous header');assert.equal(name[2]+fraction[2],label,'complete enemy label and HP');
  assert.ok(name[0]>=8&&right<=632,'full header fits the display');assert.ok(name[0]>=previousRight+6,'room for the selection and stroke');previousRight=right;
  return {x:name[0],right,text:label};
 });
}
module.exports={assertEnemyHeaders};
