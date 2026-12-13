'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const helper=fs.readFileSync(path.join(__dirname,'../combat-interface.js'),'utf8');
const fixture=name=>fs.readFileSync(path.join(__dirname,'fixtures',name),'utf8');
const value=(a,s)=>JSON.parse(a.evaluate('JSON.stringify('+s+')'));
function session(name='checkpoint-chapter6-v8.json',seed=48278){const a=createSession({primary:fixture(name)});if(!a.evaluate("typeof NativeCombatUI!=='undefined'"))a.evaluate(helper);a.evaluate(`resume();let combatUiSeed=${seed};Math.random=()=>{combatUiSeed=combatUiSeed*16807%2147483647;return(combatUiSeed-1)/2147483646;};`);return a;}
async function church(){const a=session();await a.run("(async()=>{for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await chapterInteract(id);if(battle.reveal)await key(4);await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'actual source party turn');})()");return a;}
function trace(a,action,phase,hit=true,reduced=false){a.context.arrowCalls=[];a.evaluate(`Native.scope();globalThis.arrowSavedRandom=Math.random;Math.random=()=>{throw Error('Arrow consumed randomness');};reduce.matches=${reduced};globalThis.arrowHandled=NativeCombatUI.arrow({save(){arrowCalls.push(['save']);},restore(){arrowCalls.push(['restore']);},translate(...args){arrowCalls.push(['translate',...args]);},rotate(...args){arrowCalls.push(['rotate',...args]);},fillRect(...args){arrowCalls.push(['rect',this.fillStyle,...args]);}},${JSON.stringify({...action,hit})},${phase},{x:100,y:282,height:110},{x:320,y:160,height:110});Math.random=arrowSavedRandom;`);return value(a,'arrowCalls');}

test('Fort Arego shows which target enables Sneak Attack before a charge is spent',async()=>{
 const a=session('checkpoint-chapter30-v32.json');
 await a.run("(async()=>{for(const id of ['aregoDepart','aregoDevils','aregoDecision','aregoCross'])await chapterInteract(id);combatUiSeed=37;await chapterInteract('aregoFirstLine');await key(4);await until(()=>!battle.busy&&!!activeUnit(),'first turn');await chooseAction('attack');})()");
 assert.equal(a.evaluate("activeUnit().id==='jamal'&&battle.enemies[0].hitRound===battle.round"),true);
 const before=a.evaluate("JSON.stringify(capture())");
 const shown=()=>{a.evaluate('Port.render()');return a.drawing().filter(r=>r.op==='text').map(r=>r.args[2]).join('\n');};
 const tap=async b=>{await a.run('key('+b+')');return shown();};
 const command=await tap(3);
 assert.match(command,/Sneak Attack \+1D6\s+\[3\]/);
 assert.match(command,/Target hit this round/);
 const first=await tap(4);
 assert.match(first,/\+1D6 dmg/);assert.match(first,/Shield-led cut/);
 const second=await tap(3);
 assert.match(second,/No bonus/);assert.match(second,/Sword cut/);
 const other=await tap(5);
 assert.match(other,/Sneak Attack BASE\s+\[3\]/);
 assert.match(other,/Target not hit this round/);
 assert.equal(a.evaluate("NativeCombatUI.available('special')"),true);
 await tap(4);assert.match(await tap(2),/\+1D6 dmg/);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 await a.run("(async()=>{await key(4);await until(()=>!battle.busy,'Sneak Attack resolved');})()");
 assert.equal(a.evaluate('uses.jamal'),1);
 assert.equal(a.evaluate('battle.enemies[0].hp'),30);
});

test('a queued D-pad and A cannot spend Phase before its preview at St Ilnius',async()=>{
 const a=session('checkpoint-chapter64-v66.json');
 await a.run("(async()=>{for(const id of ['ilniusCutaway','ilniusMeetBruce','ilniusCross','ilniusWake'])await chapterInteract(id);globalThis.NativeIlniusOpeningHP=JSON.stringify(hp);await key(4);await chapterDismiss();await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'statues first turn');})()");
 assert.equal(a.evaluate("activeUnit().id==='jamal'&&commands()[battle.control.index][0]==='attack'"),true);
 const before=a.evaluate('JSON.stringify(capture())'),turn=a.evaluate('battle.turn'),sounds=a.soundEffects.length;
 a.evaluate('Port.press(2);Port.release(2);Port.press(4);Port.release(4);Port.press(4);Port.release(4)');
 assert.equal(a.evaluate('commands()[battle.control.index][0]'),'phase','skips exhausted skill, potion and smoke');
 assert.equal(a.evaluate('battle.busy'),false);
 assert.equal(a.soundEffects.length,sounds);
 a.evaluate('Port.tick(1/30);Port.render()');
 assert.ok(a.drawing().some(d=>d.op==='text'&&d.args[2].includes('A Phase')));
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 assert.equal(a.evaluate('battle.turn'),turn);
 await a.run("key(4)");
 assert.equal(a.evaluate('battle.busy'),true,'first visible confirmation acts without a second menu');
 await a.run("until(()=>!battle.busy,'complete Phase')");
 assert.equal(a.evaluate("Inventory.giftCharges(quest,'jamal')"),4);
 assert.equal(a.evaluate('quest.mosswaterSpent'),1);
});

test('immediate commands wait one visible frame while targeting stays responsive',async()=>{
 const a=await church();
 const poll=buttons=>a.evaluate('for(const b of '+JSON.stringify(buttons)+'){Port.press(b);Port.release(b);}');
 poll([3,4]);
 assert.equal(a.evaluate('battle.control.mode'),'enemy','Right and A can preview a skill in one poll');
 poll([5,2,1,4]);
 assert.equal(a.evaluate('commands()[battle.control.index][0]'),'guard');
 assert.equal(a.evaluate('battle.busy'),false);
 poll([8]);a.evaluate('Port.tick(1/30)');poll([8,4]);
 assert.equal(a.evaluate('battle.busy'),false,'a Pause tick does not expose the command');
 a.evaluate('Port.tick(1/30);Port.render()');poll([4]);
 assert.equal(a.evaluate('battle.animation.type'),'guard','one visible A still guards immediately');
});

test('Fastness target selection and inspection include the possible attack victim before a support turn',async()=>{
 const a=session('checkpoint-chapter14-v16.json');
 await a.run("(async()=>{setScene('fastness_landing',328,216);startBattle(0,false,FastnessArc.encounter('fastness_landing'));beginInitiative();await key(4);await until(()=>!battle.busy&&!!activeUnit(),'landing party turn');for(let i=0;i<6&&battle.round===1;i++)await chooseAction('guard');check(battle.round===2,'warpriest second round');})()");
 const target=a.evaluate('ascii(NAMES[battle.enemies[0].intent.target])'),before=a.evaluate('JSON.stringify(capture())');
 await a.run('key(4)');
 assert.equal(a.evaluate('battle.control.mode'),'enemy');
 const hint=a.evaluate('NativeCombatUI.targetHint(battle.control)');
 assert.ok(hint.includes('Pray or attack')&&hint.endsWith(target),hint);
 await a.run('key(9)');
 const plans=value(a,'NativeCombatUI.inspectionRows().map(row=>row.text)').join(' ');
 assert.ok(plans.includes('Battle prayer at half HP or below, else Heavy hammer > '+target),plans);
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
});

test('actual combat D-pad follows two-column geometry and skips unavailable/missing cells without spending a turn',async()=>{
 const a=await church();assert.equal(a.evaluate('activeUnit().id'),'jamal');assert.equal(a.evaluate('battle.control.index'),0);const before=a.evaluate('JSON.stringify(capture())'),turn=a.evaluate('battle.turn');
 await a.run('key(1)');assert.equal(a.evaluate('battle.control.index'),2,'Down from Attack reaches Guard');await a.run('key(3)');assert.equal(a.evaluate('battle.control.index'),3,'Right stays on the same row');await a.run('key(0)');assert.equal(a.evaluate('battle.control.index'),1,'Up from Potion reaches Skill');await a.run('key(2)');assert.equal(a.evaluate('battle.control.index'),0,'Left reaches Attack');
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);assert.equal(a.evaluate('battle.turn'),turn);
 a.evaluate('uses.jamal=SPECIAL.jamal.uses;potions=0;quest.smokeUsed=true;battle.control.index=0;paintBattle()');const blocked=a.evaluate('JSON.stringify(capture())');await a.run('key(3)');assert.equal(a.evaluate('battle.control.index'),2,'spent Skill is skipped using the enabled fallback');await a.run('key(0)');assert.equal(a.evaluate('battle.control.index'),0);await a.run('key(1)');assert.equal(a.evaluate('battle.control.index'),2);await a.run('key(1)');assert.equal(a.evaluate('battle.control.index'),0,'spent Smoke on short final row is skipped');assert.equal(a.evaluate('JSON.stringify(capture())'),blocked);assert.equal(a.evaluate('battle.turn'),turn);
 a.evaluate("battle.control.mode='enemy';battle.target=0");await a.run('key(3)');assert.equal(a.evaluate('battle.target'),1,'ordinary target navigation remains available');await a.run('key(5)');assert.equal(a.evaluate('battle.control.mode'),'commands');assert.equal(a.evaluate('errors.length'),0);
});

test('earned Phase remains reachable and usable when its entire row and column have spent commands',async()=>{
 const a=session('checkpoint-chapter47-v49.json',48319);await a.run("(async()=>{for(const id of ['beldeLeaveEgorian','beldeSurveyWatch','beldeFightWatch'])await chapterInteract(id);if(battle.reveal)await key(4);for(let turn=0;turn<30;turn++){await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'real gift-holder turn');if(activeUnit().id==='jamal')break;await chooseAction('guard');}check(activeUnit().id==='jamal','actual JMal turn');})()");assert.equal(a.evaluate('quest.kantariaGiftsReceived'),true);
 a.evaluate('uses.jamal=SPECIAL.jamal.uses;potions=0;quest.smokeUsed=true;battle.control.index=0;paintBattle()');const phase=a.evaluate("commands().findIndex(r=>r[0]==='phase')"),before=a.evaluate('JSON.stringify(capture())'),charges=a.evaluate("Inventory.giftCharges(quest,'jamal')");assert.equal(phase,5);assert.ok(charges>0);
 assert.equal(a.evaluate('NativeCombatUI.navigate(2,3)'),5,'pure navigation finds the diagonally isolated gift');assert.equal(a.evaluate('battle.control.index'),0,'navigation utility does not move focus');await a.run('key(3)');assert.equal(a.evaluate('battle.control.index'),2);await a.run('key(3)');assert.equal(a.evaluate('battle.control.index'),phase);assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 await a.run("(async()=>{await key(4);await until(()=>!battle.busy,'Phase resolved');})()");assert.equal(a.evaluate("Inventory.giftCharges(quest,'jamal')"),charges-1);assert.equal(a.evaluate('uses.jamal'),a.evaluate('SPECIAL.jamal.uses'));assert.equal(a.evaluate('potions'),0);assert.equal(a.evaluate('errors.length'),0);
});

test('SELECT explains the current real command using original weapon/stats/rules and preserves tactical details',async()=>{
 const a=await church();await a.run('key(1)');assert.equal(a.evaluate('commands()[battle.control.index][0]'),'guard');
 const before=a.evaluate('JSON.stringify(capture())'),turn=a.evaluate('battle.turn');a.evaluate('globalThis.savedCombatUiRandom=Math.random;Math.random=()=>{throw Error("Inspection used dice");}');
 const guard=value(a,'NativeCombatUI.detailsRows()').join(' ');assert.ok(guard.includes('Guard'));assert.ok(guard.includes('halve damage from hits'));const ac=a.evaluate('combatAC(activeUnit().id)');assert.ok(guard.includes('AC '+ac));assert.ok(guard.includes(String(ac+4)));for(const row of value(a,'NativeCombatUI.detailsRows()'))assert.ok(row.length<=53,row);
 a.evaluate('Port.press(9);Port.release(9);Port.render()');assert.equal(a.evaluate('overlay.kind'),'details');const text=a.drawing().filter(c=>c.op==='text').map(c=>c.args[2]).join(' ');assert.ok(text.includes('SELECTED COMMAND'));assert.ok(text.includes('halve damage'));a.evaluate('Port.press(9);Port.release(9);Math.random=savedCombatUiRandom');
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);assert.equal(a.evaluate('battle.turn'),turn);assert.equal(a.evaluate('errors.length'),0);
 await a.run("(async()=>{for(let turn=0;turn<30&&activeUnit()?.id!=='freya';turn++)await chooseAction('guard');check(activeUnit().id==='freya','actual equipped Freya command');})()");a.evaluate('battle.control.index=0');const attack=value(a,'NativeCombatUI.detailsRows()').join(' '),dice=value(a,'STATS.freya.dmg');assert.ok(attack.includes(dice[0]+'D'+dice[1]));assert.ok(attack.includes('Hit D20'));assert.ok(attack.includes('vs AC'));assert.equal(a.evaluate('inventory.equipped.freya'),'naginata');
});

test('all three source archers retain .38-.72 flight, source origins, misses, reduced pose and caller state',async()=>{
 const a=session();
 for(const id of ['reese','kuribu','ilnius_sylvestra']){
  const action={actor:{id},type:'attack'},normal=trace(a,action,.5),rects=normal.filter(c=>c[0]==='rect');assert.equal(a.evaluate('arrowHandled'),true);assert.equal(rects.length,3);assert.deepEqual(rects.map(c=>c[1]),['#dccba2','#a5b4c0','#745949']);assert.deepEqual(rects.map(c=>c.slice(2)),[[-13,-1,20,2],[6,-2,4,4],[-14,-3,4,6]]);
  const point=normal.find(c=>c[0]==='translate'),sx=id==='reese'?134:100+(id==='ilnius_sylvestra'?-22:17),sy=id==='reese'?196:216;assert.equal(point[1],(sx+320)/2);assert.equal(point[2],(sy+99.5)/2);assert.equal(trace(a,action,.38).length,0);assert.equal(trace(a,action,.72).length,0);assert.equal(trace(a,action,.1,false).length,0);
  const miss=trace(a,action,.5,false).find(c=>c[0]==='translate');assert.equal(miss[2]-point[2],12,'source miss passes below the target');assert.deepEqual(trace(a,action,.1,true,true),trace(a,action,.9,true,true),'reduced mode holds one visible arrow pose');
 }
 assert.equal(trace(a,{actor:{id:'jamal'},type:'attack'},.5).length,0);assert.equal(a.evaluate('arrowHandled'),false);a.evaluate("reduce.matches=false;Native.scope();const combatArrowCanvas=nativeCanvas(0);combatArrowCanvas.fillStyle='#123456';combatArrowCanvas.globalAlpha=.5;NativeCombatUI.arrow(combatArrowCanvas,{actor:{id:'reese'},type:'attack',hit:true},.5,{x:100,y:282,height:110},{x:320,y:160,height:110});combatArrowCanvas.fillRect(2,3,4,5)");assert.deepEqual(a.drawing().at(-1).args.slice(0,6),[2,3,4,5,'#123456',128]);
 a.evaluate("globalThis.reeseUiAction={actor:{id:'reese'},duration:1000,start:performance.now()-450};reduce.matches=false");assert.equal(a.evaluate('NativeCombatUI.actorFrame(reeseUiAction)'),2);a.evaluate('reduce.matches=true');assert.equal(a.evaluate('NativeCombatUI.actorFrame(reeseUiAction)'),2,'reduced motion holds the released bow with a single flying arrow');
});

test('actual Reese and Kuribu attacks use flying arrows, correct Reese release and no generic melee burst through Church completion',async()=>{
 const a=session(),frames={};a.context.recordCombatUiFrame=(name)=>{frames[name]=structuredClone(a.drawing());};a.evaluate(`const combatUiOriginalPause=pause;const combatUiFrames=new Set();pause=async()=>{await combatUiOriginalPause();const a=battle?.animation,p=actionPhase(a);if(!a||!['reese','kuribu'].includes(a.actor.id)||a.type!=='attack')return;const name=a.actor.id+(p>.64&&p<.72?'-impact':p>.45&&p<.6?'-flight':'');if(name.endsWith('-impact')||name.endsWith('-flight'))if(!combatUiFrames.has(name)){Native.scope();drawAction();recordCombatUiFrame(name);combatUiFrames.add(name);if(a.actor.id==='reese'&&name.endsWith('-flight')){Native.scope();drawCombatActor(a.actor);recordCombatUiFrame('reese-release');}};};`);
 await a.run('runChapterSevenChecks()');
 for(const id of ['reese','kuribu'])for(const phase of ['flight','impact']){const f=frames[id+'-'+phase];assert.ok(f,id+' '+phase);for(const color of ['#dccba2','#a5b4c0','#745949'])assert.ok(f.some(c=>['box','line'].includes(c.op)&&c.args[4]===color),id+' '+color);for(const row of f.filter(c=>c.op==='line'))assert.ok(['#dccba2','#a5b4c0','#745949'].includes(row.args[4])&&row.args[1]===row.args[3]&&row.args[5]===1,'native rotated rectangles rasterize into horizontal one-pixel arrow scanlines, without a melee slash');assert.ok(!f.some(c=>c.op==='box'&&c.args[4]==='#f2d7a7'),'arrow branch does not add a generic melee burst');}
 assert.ok(frames['reese-release'].some(c=>c.op==='blit'&&c.args[0]==='reese-left-actions'&&c.args[3]===256),'real Reese release is frame two by the flight phase');assert.equal(a.evaluate('quest.chapter7Complete&&errors.length===0'),true);
});

test('revoked Jason spell rows disappear on a real later turn while original rejection leaves resources and turn unchanged',async()=>{
 const a=session('checkpoint-chapter47-v49.json',48319);a.context.commandAudit=null;a.evaluate(`const combatUiOriginalChoose=chooseAction;chooseAction=async(...args)=>{if(!commandAudit&&activeUnit()?.id==='jason'){const before=JSON.stringify({turn:battle.turn,uses:uses.jason,hp:hp.jason});commandAudit={rows:commands(),available:NativeCombatUI.available('special'),flag:quest.egorianJasonBack,before};await performActionImpl('special');commandAudit.after=JSON.stringify({turn:battle.turn,uses:uses.jason,hp:hp.jason});}return combatUiOriginalChoose(...args);};`);await a.run('runChapterFortyEightChecks()');const observed=value(a,'commandAudit');assert.ok(observed&&observed.flag);assert.equal(observed.available,false);assert.ok(!observed.rows.some(r=>['special','mend','maximize'].includes(r[0])));assert.equal(observed.after,observed.before);assert.equal(a.evaluate('quest.beldeComplete&&errors.length===0'),true);
});

test('combat history is bounded and source messages/cues do not consume dice or change campaign fields',async()=>{
 const a=await church();await a.run("chooseAction('attack')");const sourceRows=value(a,'NativeCombatUI.historyRows()').join(' ');assert.ok(sourceRows.includes('RECENT COMBAT'));assert.ok(sourceRows.length>40);const before=a.evaluate('JSON.stringify(capture())');
 a.evaluate('for(let i=0;i<16;i++)NativeCombatUI.record("Bounded message "+i);NativeCombatUI.record("Bounded message 15")');const rows=value(a,'NativeCombatUI.historyRows()').join(' ');assert.ok(!rows.includes('Bounded message 3 '));assert.ok(rows.includes('Bounded message 4'));assert.ok(rows.includes('Bounded message 15'));assert.equal((rows.match(/Bounded message/g)||[]).length,12);
 a.evaluate('globalThis.combatCueRandom=Math.random;Math.random=()=>{throw Error("Cue consumed dice");};Native.scope();NativeCombatUI.drawCues();Math.random=combatCueRandom');const calls=a.drawing();assert.ok(calls.some(c=>c.op==='text'&&c.args[2]==='NEXT'));for(const call of calls.filter(c=>c.op==='line')){assert.ok(call.args[0]>=8&&call.args[0]<=632);assert.ok(call.args[1]>=64&&call.args[1]<=274);}assert.equal(a.evaluate('JSON.stringify(capture())'),before);a.evaluate('NativeCombatUI.reset()');assert.deepEqual(value(a,'NativeCombatUI.historyRows()'),[]);
});

test('actual Church heading, Cimri support label and round counter have separate glyph bounds',async()=>{
 const a=await church(),before=a.evaluate('JSON.stringify(capture())'),turn=a.evaluate('battle.turn');a.evaluate('Port.render()');
 const calls=a.drawing().filter(call=>call.op==='text'&&call.args[1]===3).map(call=>call.args),heading=calls.find(args=>args[0]===12),flank=calls.find(args=>args[2]==='CIMRI FLANK'),round=calls.find(args=>/^ROUND /.test(args[2]));
 assert.ok(heading&&flank&&round,'all three labels come from the actual church battle');
 const right=args=>args[0]+Math.max(0,args[2].length-1)*11+16;
 assert.ok(right(heading)<flank[0]&&right(flank)<round[0]&&right(round)<=640,'conservative glyph cells do not collide');
 assert.equal(flank[3],a.evaluate('UI.label'),'support text uses the existing label style');assert.equal(a.evaluate('JSON.stringify(capture())'),before);assert.equal(a.evaluate('battle.turn'),turn);assert.equal(a.evaluate('errors.length'),0);
});

test('the Church support and channel headers follow the actor through contact',async()=>{
 const a=session(),seen=new Set();
 a.context.checkChurchMessage=(title,who,message,y)=>{
  const lines=a.drawing().filter(c=>c.op==='text').map(c=>c.args);
  const top=lines.filter(t=>t[1]===y);
  assert.equal(top.length,2,JSON.stringify(top));
  assert.equal(top[0][2],title);
  assert.ok(top[1][2].endsWith(' '+who));
  assert.ok(top[0][0]+title.length*11+6<top[1][0]);
  const panel=lines.filter(t=>t[1]>=386).map(t=>t[2]).join(' ');
  assert.equal(panel,message);
  if(title==='Pinning shot'){
   const sprite=a.drawing().find(c=>c.op==='blit'&&c.args[0]==='chapter-7-combat-support'&&c.args[4]===0&&[0,192].includes(c.args[3]));
   assert.ok(sprite,'the arrow has a visible target');
   assert.ok(sprite.args[2]+64-54>=189,'Cimri clears the paralysis label');
  }
  seen.add(title);
 };
 a.evaluate(`const pauseBeforeSupport=pause;
  pause=async()=>{
   await pauseBeforeSupport();
   const a=battle?.animation;
   if(!a||!(['cimri','kuribu'].includes(a.actor.id)||a.type==='channel'))return;
   if(!a.message||!a.title)throw Error('Missing support text');
   const who=a.actor.id==='kuribu'?(battle.kind==='church_hall'?'Winged archer':'Kuribu'):a.actor.id==='cimri'?'Cimri':'Allamar';
   Native.scope();Port.render();
   checkChurchMessage(a.title,who,ascii(a.message).replace(/\\s+/g,' '),battleHeadingY());
  };`);
 await a.run('runChapterSevenChecks()');
 assert.deepEqual([...seen].sort(),['Channel energy','Flank strike','Pinning shot','Shot from cover']);
 assert.equal(a.evaluate('quest.chapter7Complete&&errors.length===0'),true);
});
test('Guard and Phase follow actual Fort Arego turns, even while targeting and inspecting',async()=>{
 const a=session('checkpoint-chapter30-v32.json');
 await a.run("(async()=>{for(const id of ['aregoDepart','aregoDevils','aregoDecision','aregoCross'])await chapterInteract(id);combatUiSeed=37;await chapterInteract('aregoFirstLine');await key(4);await until(()=>!battle.busy&&!!activeUnit(),'first turn');})()");
 const icons=()=>{
  a.evaluate('Port.render()');
  return a.drawing().filter(d=>d.op==='blit'&&d.args[0]==='defense-combat-marks').map(d=>d.args.slice(1));
 };
 const conditions=()=>value(a,"NativeCombatUI.inspectionRows().map(r=>r.text).filter(t=>/ - (Guard|Phase),/.test(t))");
 assert.equal(a.evaluate('activeUnit().id'),'freya');
 assert.deepEqual(icons(),[]);
 await a.run("chooseAction('guard')");
 assert.equal(a.evaluate('activeUnit().id'),'jamal');
 const held=icons();
 assert.deepEqual(held,[[86,306,0,0,22,20]]);
 assert.match(conditions()[0],/Freya.*Guard.*half damage/);
 await a.run("chooseAction('phase')");
 const before=a.evaluate('JSON.stringify(capture())');
 assert.deepEqual(icons(),[...held,[188,306,22,0,22,20]]);
 assert.match(conditions().join(' '),/Phase.*avoids attacks/);
 await a.run('key(4)');assert.equal(icons().length,2);await a.run('key(5)');
 assert.equal(a.evaluate('JSON.stringify(capture())'),before);
 await a.run("(async()=>{for(let i=0;i<8&&activeUnit().id!=='freya';i++)await chooseAction('guard');})()");
 assert.equal(a.evaluate('activeUnit().id'),'freya');
 assert.ok(icons().every(([x])=>x!==86));
 assert.ok(icons().some(([x])=>x===188));
 await a.run("chooseAction('guard')");
 assert.equal(a.evaluate('activeUnit().id'),'jamal');
 assert.ok(icons().every(([x])=>x!==188));
 assert.ok(conditions().every(t=>t.length<=52));
 a.evaluate('hp.freya=0');
 assert.ok(icons().every(([x])=>x!==86));
 assert.equal(a.evaluate('errors.length'),0);
});
