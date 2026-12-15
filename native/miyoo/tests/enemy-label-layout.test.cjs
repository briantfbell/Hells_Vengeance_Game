'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
const value=(app,expression)=>JSON.parse(app.evaluate('JSON.stringify('+expression+')'));
function session(name='checkpoint-chapter14-v16.json'){
 const app=createSession({primary:fixture(name)});
 app.evaluate('resume();let enemyLabelSeed=48296;Math.random=()=>{enemyLabelSeed=enemyLabelSeed*16807%2147483647;return(enemyLabelSeed-1)/2147483646;}');
 return app;
}
function fastness(kind){
 const app=session();
 app.evaluate('setScene('+JSON.stringify(kind)+',328,216);startBattle(0,false,FastnessArc.encounter('+JSON.stringify(kind)+'));battle.reveal=null;');
 return app;
}
const bitmapCache=new Map();
function bitmap(name){
 if(bitmapCache.has(name))return bitmapCache.get(name);
 const bytes=fs.readFileSync(path.join(__dirname,'../dist/App/HellsVengeance/assets',name+'.bmp'));
 assert.equal(bytes.subarray(0,2).toString(),'BM');
 const width=bytes.readInt32LE(18),signedHeight=bytes.readInt32LE(22),height=Math.abs(signedHeight),bits=bytes.readUInt16LE(28),offset=bytes.readUInt32LE(10),stride=Math.ceil(width*bits/32)*4;
 assert.ok(bits===24||bits===32,'native atlas is a readable24/32-bit BMP');
 const result={width,height,pixel(x,y){
  const at=offset+(signedHeight>0?height-1-y:y)*stride+x*(bits/8);
  return bytes[at]|bytes[at+1]<<8|bytes[at+2]<<16;
 }};
 bitmapCache.set(name,result);return result;
}
function spritePixels(app){
 const enemyCount=app.evaluate('battle.enemies.length'),count=enemyCount+app.evaluate('units.length'),groups=[];
 for(let i=0;i<count;i++){
  app.evaluate('Native.scope();drawCombatActor('+(i<enemyCount?'battle.enemies['+i+']':'units['+(i-enemyCount)+']')+');');
  const pixels=[];
  for(const call of app.drawing().filter(call=>call.op==='blit')){
   const [name,x,y,sx,sy,w,h,alpha=255]=call.args;if(alpha===0)continue;
   const atlas=bitmap(name);
   for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){
    const color=atlas.pixel(sx+(call.args[9]?w-1-dx:dx),sy+dy);
    if(color!==0xff00ff)pixels.push([x+dx,y+dy]);
   }
  }
  assert.ok(pixels.length>100,'authored actor has visible atlas pixels for overlap checks');
  groups.push(pixels);
 }
 return groups;
}
function contains(rect,x,y){return x>=rect.x&&x<rect.x+rect.w&&y>=rect.y&&y<rect.y+rect.h;}
function overlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function frame(app){
 const saved=app.evaluate('JSON.stringify({checkpoint:capture(),battle:{kind:battle.kind,round:battle.round,order:battle.order,turn:battle.turn,enemies:battle.enemies.map(e=>({id:e.id,hp:e.hp,max:e.max,resolve:e.resolve})),control:battle.control},units:units.map(u=>({id:u.id,x:u.x,y:u.y,dir:u.dir,step:u.step}))})');
 app.evaluate('globalThis.enemyLabelSavedRandom=Math.random;Math.random=()=>{throw Error("Enemy labels consumed randomness");};Port.render();Math.random=enemyLabelSavedRandom;');
 assert.equal(app.evaluate('JSON.stringify({checkpoint:capture(),battle:{kind:battle.kind,round:battle.round,order:battle.order,turn:battle.turn,enemies:battle.enemies.map(e=>({id:e.id,hp:e.hp,max:e.max,resolve:e.resolve})),control:battle.control},units:units.map(u=>({id:u.id,x:u.x,y:u.y,dir:u.dir,step:u.step}))})'),saved,'rendering labels leaves combat, resources, campaign and world state unchanged');
 return app.drawing();
}
function sideReadouts(app,expectedNames,allowAbbreviation=false){
 const pixels=spritePixels(app),calls=frame(app),rows=value(app,'enemyLabelLayouts()'),colors=value(app,'[UI.label,UI.value]'),enemyCenters=value(app,'battle.enemies.map(enemy=>battlePosition(enemy).x)');
 assert.equal(rows.length,expectedNames.length);
 for(const [index,row]of rows.entries()){
  assert.equal(row.side,true,'sparse encounter places each readout beside its actor');
  const center=row.x+row.w/2,ownerDistance=Math.abs(center-enemyCenters[index]);
  for(const [otherIndex,other]of enemyCenters.entries())if(otherIndex!==index)assert.ok(ownerDistance<Math.abs(center-other),'side readout for '+expectedNames[index]+' is closest to its own enemy, rather than another actor');
  if(allowAbbreviation){assert.equal(row.fullName,expectedNames[index],'original name remains available with adaptive abbreviations');assert.ok(row.name.length<=expectedNames[index].length&&row.name.length>=3,'adaptive label remains readable');if(row.name!==expectedNames[index]){assert.ok(row.name.includes('.'),'abbreviated label remains visibly abbreviated');const digits=expectedNames[index].match(/\d+$/)?.[0];if(digits)assert.ok(row.name.endsWith(digits),'abbreviation retains the unique enemy number');}}else assert.equal(row.name,expectedNames[index],'fitting authored short name is retained');
  assert.ok(row.x>=8&&row.y>=28&&row.x+row.w<=632&&row.y+row.h<=270,'sparse readout remains inside the enemy region');
  for(const actor of pixels)assert.ok(!actor.some(([x,y])=>contains(row,x,y)),'enemy name/health region leaves all opaque enemy and party sprite pixels unobscured');
  for(const prior of rows.slice(0,index))assert.ok(!overlaps(row,prior),'neighboring names and health do not overlap');
  const texts=calls.filter(call=>call.op==='text'&&contains(row,call.args[0],call.args[1]));
  const name=texts.find(call=>call.args[2]===row.name);
  assert.ok(name,'computed enemy name is actually rendered at its reserved position');
  assert.equal(name.args[3],colors[0],'enemy names keep the gold label style');
  for(const rendered of texts){
   const [x,,content,,,,,digits]=rendered.args;
   // Measure the actual native painter selected for this call.
   let width=0;
   for(const [i,ch] of [...content].entries()){
    if(!digits)width+=11;
    else if(ch===' ')width+=content[i-1]===' '?digits:5;
    else width+=/[0-9/]/.test(ch)?digits:10;
   }
   assert.ok(x+width<=row.x+row.w+1,'every rendered label/value fits its reserved width');
   assert.ok(rendered.args[1]+16<=row.y+row.h,'every rendered label/value fits its reserved height');
  }
  for(const text of row.values){
   const rendered=texts.find(call=>call.args[2]===text);
   assert.ok(rendered,'computed enemy status/HP is actually rendered');
   assert.equal(rendered.args[3],colors[1],'changing health/status keeps the cyan value style');
  }
  if(row.bar){
   assert.ok(row.bar.x>=row.x&&row.bar.x+row.bar.w<=row.x+row.w&&row.bar.y>=row.y&&row.bar.y+3<=row.y+row.h,'HP gauge fits the reserved readout');
   assert.ok(calls.some(call=>call.op==='box'&&call.args[0]===row.bar.x&&call.args[1]===row.bar.y&&call.args[2]===row.bar.w&&call.args[3]===3&&call.args[4]==='#453643'),'reserved HP gauge is drawn');
  }
 }
 const selections=calls.filter(call=>call.op==='box'&&call.args[4]==='#633b42'&&call.args[1]<250);
 for(const call of selections){const [x,y,w,h]=call.args,rect={x,y,w,h};for(const actor of pixels)assert.ok(!actor.some(([px,py])=>contains(rect,px,py)),'enemy target backing also leaves opaque enemy and party art visible');}
 assert.ok(!calls.some(call=>call.op==='text'&&call.args[1]===24),'sparse labels leave the old overlapping top band clear');
 return {rows,calls};
}

test('Oppian and the Archon keep side names, resolve/health and selection clear of both authored sprites',()=>{
 const app=fastness('fastness_summit'),result=sideReadouts(app,['Oppian','Archon']);
 assert.ok(result.rows[0].values.join(' ').includes('58/66')&&result.rows[0].values.join(' ').includes('RES'));
 assert.ok(result.rows[1].values.join(' ').includes('37/37'));
 assert.ok(result.rows.every(row=>row.bar));
 app.evaluate("battle.control={mode:'enemy',index:0};battle.target=1;");
 sideReadouts(app,['Oppian','Archon']);
});

test('three Fastness defenders have distinct fitting side labels and retain layout after a defender falls',()=>{
 const app=fastness('fastness_hall'),before=sideReadouts(app,['Guard 1','Paladin','Guard 2']).rows;
 app.evaluate('battle.enemies[0].hp=0;');
 const after=sideReadouts(app,['Guard 1','Paladin','Guard 2']).rows;
 assert.deepEqual(after.map(({x,y,w,h,side})=>({x,y,w,h,side})),before.map(({x,y,w,h,side})=>({x,y,w,h,side})),'readouts do not jump when the living enemy count changes');
 assert.ok(after[0].values.join(' ').includes('0/24'));
});

test('a real solo giant duel puts its complete health readout beside the104-pixel enemy and preserves the source solo roster',async()=>{
 const app=session('checkpoint-chapter59-v61.json');
 await app.run("(async()=>{for(const id of ['tathlumReturn','tathlumReceiveOrders','tathlumDepartNidal','tathlumSpotPatrol','tathlumSkirtPatrol','tathlumThrall','tathlumFollowThrall','tathlumExamineAttack','tathlumTrack','tathlumBait','tathlumDuel'])await chapterInteract(id);if(battle.reveal)await key(4);await until(()=>!!battle&&!battle.busy,'actual giant duel');})()");
 assert.equal(app.evaluate('battlePosition(battle.enemies[0]).height'),104);
 const result=sideReadouts(app,['Giant']);
 assert.ok(result.rows[0].values.join(' ').includes('13/13'));
 assert.equal(app.evaluate("units.length===1&&units[0].id==='freya'"),true);
});

test('the crowded row keeps readable names and reserves the same HP columns through zero',()=>{
 const app=fastness('fastness_gate');
 for(const [names,expected] of [
   [['Unicorn','Stone Giant','Unicorn','Owlbear','Swan Maiden'],['Unicorn','Giant','Unicorn','Owlbear','Swan']],
   [['Hound Archon','Paladin 1','Paladin 2','Paladin 3'],['Hound','Paladin 1','Paladin 2','Paladin 3']],
   [['Acolyte 1','Acolyte 2','Acolyte 3','Acolyte 4'],['Acolyte 1','Acolyte 2','Acolyte 3','Acolyte 4']]
 ]){
  const positions=hp=>value(app,JSON.stringify(names)+'.map(name=>({name,max:45,hp:'+hp+'})).map(denseEnemyLabel)');
  const full=positions(45);
  assert.deepEqual(full.map(row=>row.name),expected);
  for(const hp of [10,9,1,0]){
   const rows=positions(hp);
   for(const [i,row] of rows.entries()){
    assert.deepEqual({...row,values:full[i].values},full[i]);
    assert.equal(row.values[0],' '+String(hp).padStart(2,' ')+'/45');
    assert.ok(row.x>=8&&row.x+row.w<=632);
    if(i)assert.ok(row.x>=rows[i-1].x+rows[i-1].w+6);
   }
  }
 }
 const extra=value(app,"denseEnemyLabel({name:'Longer opponent 3',max:33,hp:5},4,Array(5))");
 assert.ok(extra.name.endsWith(' 3')&&extra.x+extra.w<=632);
});

function denseReadouts(app,expectedNames){
 const pixels=spritePixels(app),calls=frame(app),rows=value(app,'enemyLabelLayouts()');
 assert.deepEqual(rows.map(row=>row.name),expectedNames);
 for(const [i,row] of rows.entries()){
  assert.equal(row.side,false);
  assert.ok(row.y>=23&&row.bar.y+4<=45,'readout clears the heading and recoiling sprites');
  assert.ok(row.x<=row.start&&row.valueX+5+5*row.digits<=row.x+row.w);
  assert.ok(calls.some(c=>c.op==='text'&&c.args[0]===row.start&&c.args[1]===row.y&&c.args[2]===row.name));
  assert.ok(calls.some(c=>c.op==='text'&&c.args[0]===row.valueX&&c.args[1]===row.y&&c.args[2]===row.values[0]));
  assert.ok(calls.some(c=>c.op==='box'&&c.args[0]===row.bar.x&&c.args[1]===row.bar.y&&c.args[2]===row.bar.w&&c.args[4]==='#453643'));
  const reserved={x:row.x-3,y:row.y-1,w:row.w+6,h:row.bar.y+5-row.y};
  assert.ok(pixels.every(actor=>!actor.some(([x,y])=>contains(reserved,x,y))),'labels clear actual atlas pixels');
  if(i)assert.ok(rows[i-1].x+rows[i-1].w+6<=row.x,'each selection backing fits');
 }
 return rows.map(({x,y,name,bar,start,valueX})=>({x,y,name,bar,start,valueX}));
}
test('four defenders keep their numbered top row after two fall',()=>{
 const app=fastness('fastness_gate'),names=['Guard 1','Guard 2','Guard 3','Guard 4'];
 const positions=value(app,'battle.enemies.map(e=>battlePosition(e))'),before=denseReadouts(app,names);
 app.evaluate('battle.enemies[0].hp=0;battle.enemies[1].hp=0;');
 assert.deepEqual(denseReadouts(app,names),before);
 assert.deepEqual(value(app,'battle.enemies.map(e=>battlePosition(e))'),positions,'presentation preserves the formation');
});
test('the Armory keeps Dent, Bo and the three Rangers legible at full and critical HP',async()=>{
 const app=session('checkpoint-chapter7-v9.json');
 await app.run("(async()=>{for(const id of ['armoryArcRoad','smearReport','accuserRoad','visitAccuser','riverRoad','disposeBody','heistChurchRoad','heistWarning','armoryRoad','prepareAmbush','takeCover','hearIntruders','armoryFight'])await chapterInteract(id);})()");
 app.evaluate('battle.reveal=null');
 const names=['Dent','Bo','Ranger 1','Ranger 2','Ranger 3'],before=denseReadouts(app,names);
 app.evaluate('battle.target=4;battle.enemies[4].hp=1');
 assert.deepEqual(denseReadouts(app,names),before);
 assert.ok(app.drawing().some(c=>c.op==='box'&&c.args[0]===before[4].bar.x&&c.args[1]===before[4].bar.y-1&&c.args[3]===5));
});

test('the actual three-member scripted Daggers fight preserves numeric-free side statuses and hides all enemy HP gauges',async()=>{
 const app=session('checkpoint-chapter24-v26.json');
 await app.run("(async()=>{for(const id of ['senaraSewers','sewerRendezvous','sewerGuild','daggersScout','daggersStrike'])await chapterInteract(id);})()");
 assert.equal(app.evaluate('battle.enemies.length'),3);
 const calls=frame(app),rows=value(app,'enemyLabelLayouts()');
 assert.ok(rows.every(row=>row.side&&row.bar===null));
 assert.ok(rows.every(row=>row.values.join(' ').includes('ON WATCH')&&!/[0-9]/.test(row.values.join(' '))),'source-scripted statuses never reveal hidden health');
 assert.equal(calls.filter(call=>call.op==='text'&&call.args[2].trim()==='ON WATCH').length,3);
 assert.ok(!calls.some(call=>call.op==='box'&&call.args[4]==='#453643'&&call.args[1]<250),'actual enemy gauges are absent');
 await app.run("chooseAction('special')");
 const next=frame(app);
 assert.equal(next.filter(call=>call.op==='text'&&call.args[2].trim()==='BLINDED').length,3);
 assert.ok(value(app,'enemyLabelLayouts()').every(row=>row.bar===null));
 const boxes=labels=>labels.map(({x,y,w})=>[x,y,w]);
 for(const status of ['ON WATCH','BLINDED','BOUND']){
  app.evaluate('battle.daggerStatus='+JSON.stringify(status));
  const labels=value(app,'enemyLabelLayouts()');
  assert.deepEqual(boxes(labels),boxes(rows));
  assert.deepEqual(labels.map(row=>row.values[0]),[status,status,status]);
 }
});

test('initiative masks sparse names, status values, health gauges and target backings before combat begins',async()=>{
 const app=session();
 await app.run("(async()=>{setScene('fastness_summit',328,216);run(()=>startBattle(0,false,FastnessArc.encounter('fastness_summit')));await until(()=>!!battle?.reveal&&battle.order?.length>0,'actual source initiative');})()");
 const rows=value(app,'enemyLabelLayouts()');
 app.evaluate('battle.reveal=true;globalThis.enemyLabelGaugeCalls=[];globalThis.enemyLabelGaugeOriginal=drawCombatHPBar;drawCombatHPBar=(...args)=>{enemyLabelGaugeCalls.push(args);return enemyLabelGaugeOriginal(...args);};');
 const calls=frame(app);
 assert.ok(!value(app,'enemyLabelGaugeCalls').some(args=>!args[5]),'initiative renders no enemy HP gauge behind its overlay');
 assert.ok(!calls.some(call=>call.op==='text'&&rows.some(row=>call.args[0]===row.x&&call.args[1]===row.y&&call.args[2]===row.name)),'initiative renders no sparse badge names');
 assert.ok(!calls.some(call=>call.op==='text'&&['58/66 RES','37/37'].includes(call.args[2].trim())),'initiative renders no sparse health/status values');
 assert.ok(!calls.some(call=>call.op==='box'&&call.args[4]==='#633b42'&&call.args[1]<250),'initiative renders no enemy target backing');
});

test('the original wide three-unicorn assault keeps readable distinct names, health gauges and targets clear of all actors',async()=>{
 const app=session('checkpoint-chapter27-v29.json');
 await app.run("(async()=>{await chapterInteract('gladeTrail');await chapterInteract('gladeAssault');})()");
 assert.equal(app.evaluate('battle.kind'),'whisperwood_unicorn_assault');
 app.evaluate('battle.reveal=null;');
 const result=sideReadouts(app,['Unicorn 1','Unicorn 2','Unicorn 3']);
 assert.equal(new Set(result.rows.map(row=>row.name)).size,3,'numbered foes remain distinguishable');
 const details=value(app,'NativeCombatUI.inspectionRows()').map(row=>row.text).join(' ');for(const name of ['Unicorn 1','Unicorn 2','Unicorn 3'])assert.ok(details.includes(name),'full source names remain readable in combat details');
 assert.ok(result.rows.every(row=>row.bar&&row.values.join(' ').includes('23/23')));
});

test('the herd keeps three names and steady fractions through hits, lunges and a fall',async()=>{
 const app=session('checkpoint-chapter43-v45.json');
 await app.run("(async()=>{for(const id of ['farmLeaveSalon','farmSurveyPens','farmHogsFight'])await chapterInteract(id);})()");
 app.evaluate('battle.reveal=null');
 const names=['Hog 1','Hog 2','Hog 3'];
 const geometry=rows=>rows.map(({x,y,w,name,bar})=>({x,y,w,name,bar}));
 const initial=geometry(sideReadouts(app,names).rows);
 for(const hp of [15,10,9,1,0]){
  app.evaluate('battle.enemies[1].hp='+hp);
  for(const phase of [0,.5,.76]){
   app.evaluate('battle.animation={type:"attack",actor:battle.enemies[0],target:units[5],hit:true,start:performance.now()-'+phase*600+',duration:600}');
   const {rows,calls}=sideReadouts(app,names);
   assert.deepEqual(geometry(rows),initial);
   const row=rows[1],display=String(hp).padStart(2,' ')+'/15';
   const fraction=calls.find(c=>c.op==='text'&&c.args[1]===row.y+20&&c.args[2]===display&&contains(row,c.args[0],c.args[1]));
   assert.equal(fraction.args[7],10);
   assert.equal(fraction.args[0]+(hp<10?15:20),row.x+20,'slash aligns at single-digit health');
  }
 }
});

test('sprite row bounds preserve the authored three-frame silhouette and reject fractional, wrapping and out-of-atlas requests',()=>{
 const app=fastness('fastness_summit');
 const bounds=value(app,"Native.spriteBounds('chapter-15-combat-128',4,128,3)");
 assert.deepEqual([bounds.left,bounds.right,bounds.top,bounds.bottom],[26,99,17,127],'source Oppian opaque union excludes the transparent128-cell margins');
 assert.equal(bounds.rows.length,256);
 assert.deepEqual(bounds.rows.slice(34,46),[52,57,50,66,50,68,50,68,49,69,49,70],'first visible row bands retain authored head pixels');
 for(const request of [
  "Native.spriteBounds('chapter-15-combat-128',4.5,128,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,128.5,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,128,1.5)",
  "Native.spriteBounds('chapter-15-combat-128',-1,128,3)",
  "Native.spriteBounds('chapter-15-combat-128',999,128,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,0,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,513,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,128,0)",
  "Native.spriteBounds('chapter-15-combat-128',4,128,17)",
  "Native.spriteBounds('chapter-15-combat-128',4,128,4)",
  "Native.spriteBounds('chapter-15-combat-128',4294967296,128,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,4294967424,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,128,4294967299)",
  "Native.spriteBounds('chapter-15-combat-128',NaN,128,3)",
  "Native.spriteBounds('chapter-15-combat-128',4,Infinity,3)",
 ])assert.throws(()=>app.evaluate(request),/Sprite bounds/i,request);
});

test('wide unicorn side labels stay closest to their own enemy through idle, windup and impact without covering any actor',async()=>{
 const app=session('checkpoint-chapter27-v29.json');
 await app.run("(async()=>{await chapterInteract('gladeTrail');await chapterInteract('gladeAssault');})()");
 app.evaluate('battle.reveal=null;');
 const names=['Unicorn 1','Unicorn 2','Unicorn 3'];
 sideReadouts(app,names,true);
 for(const phase of [.18,.56]){
  app.evaluate('battle.animation={type:"attack",actor:battle.enemies[1],target:units.find(unit=>hp[unit.id]>0),hit:true,start:performance.now()-600*'+phase+',duration:600};');
  sideReadouts(app,names,true);
 }
 app.evaluate('battle.animation=null;');
 sideReadouts(app,names,true);
 assert.equal(app.evaluate('errors.length'),0);
});

test('actual Nicolo support art and its original label stay clear of Gray Men badges while measuring emits no paint or gameplay changes',async()=>{
 const app=session('checkpoint-chapter45-v47.json');
 await app.run("(async()=>{for(const id of ['nicoloLeaveSalon','nicoloMeet','nicoloFight'])await chapterInteract(id);})()");
 assert.equal(app.evaluate('battle.kind'),'nicolo_gray_men');
 app.evaluate('battle.reveal=null;Native.scope();NicoloArc.drawSupport(nativeCanvas(0),clock);');
 const sourceSupport=app.drawing().map(call=>({op:call.op,args:[...call.args]}));
 assert.ok(sourceSupport.some(call=>call.op==='blit'),'original Nicolo drawSupport actually emits authored ally artwork');
 const supportLabels=value(app,'NATIVE_ART.supportLabels[battle.kind]');
 assert.ok(supportLabels.some(([x,y,label])=>label==='NICOLO'),'original support metadata includes Nicolo identity');
 app.evaluate('Native.scope();');
 const before=value(app,'{checkpoint:capture(),battle,units,trail,errors}'),beforePaint=app.drawing().map(call=>({op:call.op,args:[...call.args]}));
 const names=['blit','crop','text','box','line','radial'],saved={},probes={},paint=[];
 for(const name of names){
  saved[name]=app.context.Native[name];
  probes[name]=(...args)=>{paint.push({op:name,args});return saved[name](...args);};
  app.context.Native[name]=probes[name];
 }
 try{
  app.evaluate('(()=>{const random=Math.random;Math.random=()=>{throw Error("Support measurement consumed randomness");};try{enemyLabelLayouts();}finally{Math.random=random;}})();');
  assert.deepEqual(paint,[],'measuring source support never calls any actual Native painting function');
  assert.deepEqual(app.drawing(),beforePaint,'measuring does not append or clear existing draw output');
  assert.deepEqual(value(app,'{checkpoint:capture(),battle,units,trail,errors}'),before,'measuring source support preserves exact campaign, resources, combat, formation and errors');
  for(const name of names)assert.equal(app.context.Native[name],probes[name],'measurement restores the original '+name+' binding');
 }finally{for(const name of names)app.context.Native[name]=saved[name];}
 const {rows,calls}=sideReadouts(app,['Gray Man 1','Gray Man 2','Gray Man 3'],true),opaque=[];
 for(const call of calls.filter(call=>call.op==='blit')){
  const [name,x,y,sx,sy,w,h,alpha=255]=call.args;if(alpha===0)continue;
  const atlas=bitmap(name);
  for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)if(atlas.pixel(sx+dx,sy+dy)!==0xff00ff)opaque.push([x+dx,y+dy]);
 }
 const selected=calls.filter(call=>call.op==='box'&&call.args[4]==='#633b42'&&call.args[1]<250).map(call=>({x:call.args[0],y:call.args[1],w:call.args[2],h:call.args[3]}));
 for(const rect of [...rows,...selected]){
  assert.ok(!opaque.some(([x,y])=>contains(rect,x,y)),'side badge and target backing avoid every opaque full-frame sprite, including source support');
  for(const [x,y,label]of supportLabels)assert.ok(!overlaps(rect,{x,y,w:label.length*11+5,h:20}),'side badge and target backing leave the complete authored support label unobscured');
 }
 for(const source of sourceSupport){
  const signature=JSON.stringify(source);
  assert.equal(calls.filter(call=>JSON.stringify(call)===signature).length,1,'the final frame paints each original support operation once, without leaked measurement replay');
 }
 for(const [x,y,label]of supportLabels)assert.equal(calls.filter(call=>call.op==='text'&&call.args[0]===x&&call.args[1]===y&&call.args[2]===label).length,1,'the final frame paints each original support label once');
 assert.equal(app.evaluate('errors.length'),0);
});

test('returning to the idle layout reuses only geometry, with live HP and a bounded battle lifetime',()=>{
 const app=fastness('fastness_hall');
 const first=value(app,'enemyLabelLayouts()');
 app.evaluate('const initialPlan=enemyLabelPlans.values().next().value;'+
  'battle.animation={type:"attack",actor:battle.enemies[1],target:units[0],hit:true,start:performance.now()-336,duration:600};enemyLabelLayouts()');
 assert.equal(app.evaluate('enemyLabelPlans.size'),1,'striding uses the cached formation');
 assert.deepEqual(value(app,'enemyLabelLayouts()'),first);
 app.evaluate('battle.animation=null;battle.enemies[0].hp=2');
 const idle=value(app,'enemyLabelLayouts()');
 assert.equal(app.evaluate('enemyLabelPlans.values().next().value===initialPlan'),true);
 assert.deepEqual(idle.map(({x,y})=>[x,y]),first.map(({x,y})=>[x,y]));
 assert.equal(idle[0].values[0].trim(),'2/24');
 // Exercise more distinct, equal-width labels than the cap.
 app.evaluate('for(let i=10;i<70;i++){battle.enemies[0].shortName="Unit "+i;enemyLabelLayouts();}');
 assert.equal(app.evaluate('enemyLabelPlans.size'),48);
 assert.equal(app.evaluate('enemyLabelLayouts()[0].name'),'Unit 69');
 app.evaluate('battle=null;Port.render()');
 assert.equal(app.evaluate('enemyLabelPlans.size+enemyLabelBounds.size'),0);
});
