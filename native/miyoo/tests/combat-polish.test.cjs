'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {createSession} = require('../test-node.cjs');
const fixture = fs.readFileSync(__dirname + '/fixtures/checkpoint-chapter6-v8.json','utf8');

async function church() {
  const app = createSession({primary:fixture});
  app.evaluate('resume(); let seed77=48278; Math.random=()=>{seed77=seed77*16807%2147483647;return(seed77-1)/2147483646;}');
  await app.run(`(async()=>{
    for (const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])
      await chapterInteract(id);
    if (battle.reveal) await key(4);
    await until(()=>!battle.busy&&!taskBusy&&!!activeUnit(),'ready for a party command');
  })()`);
  return app;
}
function frame(app) {
  app.evaluate('Native.scope();Port.render()');
  return app.drawing().filter(op=>op.op==='text').map(op=>op.args);
}

test('party command, target and healing previews update without using actions or rolling dice', async()=>{
  const a=await church();
  const before=a.evaluate('JSON.stringify([capture(),battle.turn,uses])');
  a.evaluate('Math.random=()=>{throw Error("presentation must not roll")};');
  const attack=frame(a).find(r=>r[1]===430);
  assert.match(attack[2],/D20/);
  assert.ok(attack[0]+11*attack[2].length<630);
  await a.run('key(4)');
  const target=frame(a);
  assert.equal(a.evaluate('battle.control.mode'),'enemy');
  assert.ok(target.some(row=>row[2]===attack[2]));
  const stats = a.evaluate('ascii(combatTargetInfo(battle.control,activeUnit()).stat)');
  assert.match(stats,/18\/18 HP - AC 12$/);
  assert.ok(target.some(row=>row[2]===stats && row[0]+11*stats.length===620));
  const plan=a.evaluate('EnemyTactics.preview(battle.enemies[battle.target],NAMES,true)');
  assert.ok(plan && target.some(row=>row[2].startsWith('Plan') && row[2].includes(plan.split(' · ')[1].replace('→','>'))));
  await a.run('(async()=>{await key(5);await key(1);await key(3);await key(4);})()');
  assert.equal(a.evaluate('battle.control.mode'),'ally');
  assert.ok(frame(a).some(row=>row[2].includes('2D4+2 HP')));
  assert.equal(a.evaluate('JSON.stringify([capture(),battle.turn,uses])'),before);
  a.evaluate("battle.ally='freya';hp.freya=0");
  const rows=frame(a);
  assert.ok(rows.some(row=>row[2]==='DOWN'));
  assert.ok(rows.some(row=>row[2].startsWith('Missing ')));
  assert.ok(a.drawing().some(op=>op.op==='line'&&op.args[4]==='#92e3c0'));
  a.evaluate("battle.ally='jamal';battle.kind='temple';quest.templeWound=true");
  assert.match(a.evaluate('NativeCombatUI.targetHint(battle.control)'),/injured/);
  const refused=frame(a);
  assert.ok(refused.some(r=>r[2]==='Cannot use a potion'));
  assert.ok(refused.some(r=>r[2]==='Too badly injured to drink.'));
  assert.ok(!refused.some(r=>r[2].includes('A Confirm')));
  await a.run('key(5)');
  assert.equal(a.evaluate('commands()[battle.control.index][0]'),'potion');
});

test('target and Select agree on healing, lost openings and the surviving cleric',async()=>{
  const a=await church();
  await a.run('key(4)');
  a.evaluate("Math.random=()=>{throw Error('preview rolled dice')};battle.kind='church_allamar';battle.round=2;"+
   "battle.enemies=[{id:'allamar',name:'Allamar',hp:63,max:65}];battle.target=0;"+
   "battle.enemies[0].intent={target:'freya',round:2,move:'Spiritual sword'}");
  const check=(preview,detail)=>{
   const before=a.evaluate('JSON.stringify([battle,hp])');
   const line=frame(a).find(r=>r[2].startsWith('Plan'));
   assert.match(line[2],preview);
   assert.ok(line[0]+line[2].length*11<=632);
   const full=a.evaluate("NativeCombatUI.inspectionRows().map(r=>r.text).join(' ')");
   assert.match(full,detail);
   assert.equal(a.evaluate('JSON.stringify([battle,hp])'),before);
  };
  check(/Heal \+ sword > Freya/,/up to 5 HP.*then Spiritual sword/);
  a.evaluate("battle.kind='barrow_malix';battle.enemies=[1,2].map(i=>({id:'fastness_cleric',name:'Rogue Cleric '+i,hp:14,max:25,"+
   "intent:{round:2,move:'Mace strike',target:'jason',canMend:true}}))");
  check(/Mend or attack > Jason/,/Mend if an ally is wounded/);
  a.evaluate('battle.enemies[1].hp=0');
  check(/Mace strike > Jason/,/Rogue Cleric 1.*Mace strike/);
  a.evaluate('hp.jason=0');
  check(/Skip - Jason down/,/No attack while Jason is down/);
  a.evaluate('hp.jason=1');
  check(/Mace strike > Jason/,/Rogue Cleric 1.*Mace strike/);
});

test('Select describes the actual downed and full targets without changing focus or using stock',async()=>{
  const a=await church();
  a.evaluate('hp.jamal=0;hp.reese=STATS.reese.hp');
  await a.run("(async()=>{await selectCombatCommand(commands().findIndex(r=>r[0]==='potion'));await key(4);})()");
  for(const [id,expected] of [['jamal',/revives J.Mal/],['reese',/Reese is at full HP/]]){
    for(let i=0;i<6&&a.evaluate('battle.ally')!==id;i++)await a.run('key(3)');
    assert.equal(a.evaluate('battle.ally'),id);
    if(id==='jamal')assert.ok(frame(a).some(r=>r[2].includes('Can be revived')));
    const state=()=>a.evaluate('JSON.stringify([battle.turn,battle.ally,hp,potions,mendUses])'),before=state();
    await a.run('key(9)');
    assert.match(frame(a).map(r=>r[2]).join(' '),expected);
    await a.run('key(9)');
    assert.equal(state(),before);
  }
});

test('D-pad healing suggests a wounded ally and a full-HP confirm preserves the target screen and turn',async()=>{
  const a=await church();
  a.evaluate("hp.draymus=11;hp.guapo=23;battle.ally='freya';Math.random=()=>{throw Error('unexpected healing roll')};");
  const state=()=>a.evaluate('JSON.stringify([hp,potions,mendUses,battle.turn,battle.round,uses])');
  const before=state();
  await a.run("(async()=>{await selectCombatCommand(commands().findIndex(r=>r[0]==='potion'));await key(4);})()");
  assert.equal(a.evaluate('battle.ally'),'draymus');
  await a.run("(async()=>{for(let i=0;i<6&&battle.ally!=='freya';i++)await key(3);})()");
  assert.equal(a.evaluate('battle.ally'),'freya');
  const preview=frame(a);
  assert.ok(preview.some(r=>r[2].includes('Full HP')));
  assert.ok(!preview.some(r=>r[2].includes('A Confirm')));
  await a.run('key(4)');
  assert.equal(a.evaluate("battle.control.mode==='ally'&&!battle.busy"),true);
  assert.equal(state(),before);
  await a.run("(async()=>{for(let i=0;i<6&&battle.ally!=='guapo';i++)await key(3);await key(5);await key(4);})()");
  assert.equal(a.evaluate('battle.ally'),'guapo');
  assert.ok(frame(a).some(r=>r[2].includes('A Confirm')));
  assert.equal(a.evaluate('errors.length'),0);
});

test('initiative highlights the eligible actor without advancing the rolled order',async()=>{
  const a=await church();
  a.evaluate("battle.reveal=true;battle.revealStartedAt=clock-2;battle.paralyzed='jamal';");
  const before=a.evaluate('JSON.stringify([battle.order,battle.turn,hp])');
  const rows=frame(a);
  const marked=rows.find(r=>r[2]==='FIRST');
  assert.ok(rows.some(r=>r[1]===92&&r[2]==='SKIPS R1'));
  assert.ok(rows.some(r=>r[1]===92&&/PARALYZED/.test(r[2])));
  assert.ok(marked&&marked[1]>92);
  assert.equal(marked[1],92+35*a.evaluate('initiativeOpening().first'));
  assert.equal(a.evaluate('JSON.stringify([battle.order,battle.turn,hp])'),before);
  a.evaluate("battle.paralyzed=null;hp.jamal=0;");
  const down=frame(a);
  assert.ok(down.some(r=>r[1]===92&&r[2].includes('(DOWN)')));
  assert.ok(!down.some(r=>r[2]==='SKIPS R1'));
  a.evaluate("battle.enemies[0].actedRound=battle.round;");
  assert.ok(frame(a).some(r=>r[2]==='ACTED'));
  a.evaluate("battle.kind='barrow_malix';");
  assert.ok(!frame(a).some(r=>r[2]==='FIRST'));
  assert.equal(a.evaluate('errors.length'),0);
});

test('the ten church rolls fit at full size and the order stays fixed while the dice settle',async()=>{
  const a=await church();
  a.evaluate("battle.reveal=true;battle.revealStartedAt=clock;reduce.matches=false");
  const before=a.evaluate('JSON.stringify([battle.order,battle.turn,hp])');
  const order=JSON.parse(before)[0];
  assert.equal(order.length,10);
  const rolling=frame(a);
  assert.equal(rolling.filter(r=>r[2]==='Rolling...').length,10);
  assert.ok(!rolling.some(r=>r[2]==='FIRST'));
  a.evaluate('combatKey(1);reduce.matches=true');
  assert.equal(a.evaluate('battle.revealPage'),0);
  const still=frame(a);
  assert.ok(!still.some(r=>r[2].includes('D-pad: page')));
  const rolls=still.filter(r=>r[2].startsWith('D20 '));
  assert.equal(rolls.length,10);
  const dice=a.drawing().filter(r=>r.op==='blit'&&r.args[0]==='dice');
  assert.equal(dice.length,10);
  for(const [i,r] of rolls.entries()){
    const e=order[i];
    assert.equal(r[2].replace(/ +/g,' '),'D20 '+e.die+' + '+e.modifier+' = '+e.total);
    assert.deepEqual(dice[i].args.slice(-2),[32,32]);
    assert.equal(dice[i].args[2],r[1]-7);
    const label=still.find(row=>row[1]===r[1]&&row[0]===126);
    assert.ok(label[0]+label[2].length*11<r[0]);
    assert.ok(r[0]+r[2].length*11<522);
    assert.ok(r[1]+25<443);
  }
  a.evaluate('reduce.matches=false;clock+=2');
  assert.deepEqual(frame(a).filter(r=>r[2].startsWith('D20 ')),rolls);
  assert.equal(a.evaluate('JSON.stringify([battle.order,battle.turn,hp])'),before);
});

test('short initiative lineups leave the combat sprites above the panel',async()=>{
  const a=await church();
  for(const n of [3,2]){
    a.evaluate('battle.reveal=true;reduce.matches=true;battle.order=battle.order.slice(0,'+n+')');
    const rows=frame(a);
    assert.ok(rows.find(r=>r[2]==='INITIATIVE - BATTLE ORDER')[1]>282);
    assert.equal(rows.filter(r=>r[2].startsWith('D20 ')).length,n);
  }
});

test('impact facets peak on contact and never fire for a miss or reduced motion',async()=>{
  const a=await church();
  a.evaluate(`Math.random=()=>{throw Error('unexpected roll')};
    function facets(p,hit=true,reduced=false){
      reduce.matches=reduced;
      const rows=[];
      impactPixels({actor:units[0],hit,type:'attack'},p,battlePosition(units[0]),
        battlePosition(battle.enemies[0]),(...args)=>rows.push(args));
      return rows;
    }`);
  for(const args of ['.61','.94','.65,false','.65,true,true'])
    assert.equal(a.evaluate('facets('+args+').length'),0);
  const rows=JSON.parse(a.evaluate('JSON.stringify(facets(.62))'));
  assert.ok(rows.length>10 && rows.length<20);
  for(const [x,y,w,h,,alpha] of rows){
    assert.ok([x,y,w,h].every(Number.isInteger));
    assert.ok(x>=0 && x+w<=640 && y>=20 && y+h<282 && alpha>=0 && alpha<=1);
  }
});

test('damage and recovery numbers stay outlined and off the enemy and party labels',async()=>{
  const app=await church();
  app.evaluate("flash(units[1],'−12');flash(units[2],'+7');flash(battle.enemies[0],'MISS')");
  const rows=frame(app);
  for(const [value,color] of [['-12','#ffab92'],['+7','#a9ecb6'],['MISS','#c9d2ec']]){
    const row=rows.find(r=>r[2]===value);
    assert.equal(row[3],color);
    assert.equal(row[4],'#100913');
    assert.ok(row[1]>=64 && row[1]+22<283);
  }
});

test('combat text clears heads and contact and keeps a follow-up on its own line',async()=>{
  const a=await church();
  const result=(label)=>frame(a).find(r=>r[2]===label&&r[4]==='#100913');
  for(const reduced of [false,true]){
    a.evaluate("reduce.matches="+reduced+";floatingTexts=[];flash(units.find(u=>u.id==='jamal'),'−3');flash(battle.enemies[0],'MISS')");
    const allyX=a.evaluate("battlePosition(units.find(u=>u.id==='jamal')).x"),enemyX=a.evaluate('battlePosition(battle.enemies[0]).x');
    const damage=result('-3'),miss=result('MISS');
    // The 1.13x glyphs with 2px stroke span y-3 to y+14 in the native font.
    assert.ok(damage[1]-3>230 && damage[1]+14<283);
    assert.ok(miss[1]-3>108 && miss[1]+14<160);
    assert.ok(Math.abs(damage[0]+9-allyX)<=1);
    assert.ok(Math.abs(miss[0]+20-enemyX)<=1);
    a.evaluate("clock+=.30;flash(battle.enemies[0],'+5')");
    const second=result('+5'),prior=result('MISS');
    assert.ok(second[1]-3>prior[1]+14 && second[1]+14<=160);
    assert.ok(Math.abs(second[0]+9-enemyX)<=1);
    a.evaluate('clock+=.54');
    assert.equal(result('-3')[1],damage[1]-(reduced?0:18));
    assert.equal(result('MISS')[1],miss[1]-(reduced?0:18));
    assert.ok(result('+5')[1]-3>result('MISS')[1]+14);
    a.evaluate('Port.tick(.04)');
    assert.equal(result('MISS'),undefined);
    assert.ok(result('+5')[1]>miss[1],'remaining heal does not jump up when the miss expires');
  }
});

test('the command points to the proposed recipient with matching brackets, footing and instructions',async()=>{
  const a=await church();
  a.evaluate("for(const u of units)hp[u.id]=STATS[u.id].hp; battle.ally='freya';Math.random=()=>{throw Error('unexpected roll')}");
  const draw=async action=>{
    await a.run("selectCombatCommand(commands().findIndex(row=>row[0]==='"+action+"'))");
    const rows=frame(a);
    for(const [x,y,label] of rows.filter(row=>row[1]>=430))assert.ok(x+11*label.length<=620,label);
    return rows;
  };
  const color=(op,ink)=>a.drawing().some(item=>item.op===op&&item.args[4]===ink);
  assert.ok((await draw('potion')).some(r=>r[2].includes('No eligible ally')));
  assert.ok(!color('line','#92e3c0')&&!color('box','#91dbe6'));
  a.evaluate("hp.draymus=9;hp.guapo=18");
  const state=()=>a.evaluate('JSON.stringify([capture(),battle.ally,battle.turn,uses,potions,mendUses])'),before=state();
  assert.ok((await draw('attack')).some(r=>r[2].includes('A Target')));
  assert.ok(color('line','#8fd8e3')&&color('box','#91dbe6'));
  assert.ok((await draw('guard')).some(r=>r[2].includes('A Guard')));
  assert.ok(color('line','#92e3c0')&&!color('box','#91dbe6'));
  assert.ok((await draw('potion')).some(r=>r[1]===430&&r[2].endsWith('Draymus')));
  assert.ok(color('line','#92e3c0')&&color('box','#92e3c0')&&!color('box','#91dbe6'));
  assert.ok(!a.drawing().some(c=>c.op==='box'&&c.args[4]==='#633b42'&&c.args[1]<250));
  assert.equal(state(),before);
  await a.run('key(4)');
  assert.equal(a.evaluate('battle.ally'),'draymus');
  const view=frame(a);
  assert.ok(view.some(r=>r[2].includes('A Confirm')&&r[2].includes('SELECT Details')));
  await a.run('(async()=>{await key(8);await key(9);await key(5);await key(5);})()');
  assert.equal(a.evaluate("!overlay&&battle.ally==='draymus'&&battle.control.mode==='ally'"),true);
});

test('queued A cannot spend an unseen attack, target change or potion before the field returns',async()=>{
  const a=await church();
  a.evaluate("hp.draymus=8; hp.guapo=14; battle.ally='draymus'");
  const tap=(...buttons)=>{for(const b of buttons)a.evaluate('Port.press('+b+');Port.release('+b+')');};
  const show=()=>a.evaluate('Port.tick(1/30);Port.render()');
  const state=()=>a.evaluate('JSON.stringify([capture(),hp,battle.turn,battle.round,uses,potions,mendUses,seed77])');
  const before=state();
  tap(4,4);
  assert.ok(a.evaluate("!battle.busy && battle.control.mode==='enemy'"),'second A spent the attack before showing a target');
  show();
  const enemy=a.evaluate('battle.target');
  tap(3,4);
  assert.ok(a.evaluate("!battle.busy && battle.control.mode==='enemy'"));
  assert.notEqual(a.evaluate('battle.target'),enemy);
  show();
  tap(5);
  await a.run("selectCombatCommand(commands().findIndex(row=>row[0]==='potion'))");
  tap(4,4);
  assert.ok(a.evaluate("!battle.busy && battle.control.mode==='ally' && battle.ally==='draymus'"));
  show();
  tap(3,4);
  assert.ok(a.evaluate("!battle.busy && battle.ally==='guapo'"));
  tap(9);show();tap(5,4);
  assert.ok(a.evaluate("!battle.busy && battle.control.mode==='ally' && !overlay"));
  assert.equal(state(),before);
  show();tap(4);
  assert.ok(a.evaluate('battle.busy'),'a fresh A on the visible choice commits the turn');
  await a.run("until(()=>!battle.busy,'potion turn finished')");
  assert.ok(a.evaluate('hp.guapo>14 && potions===1'));
});

test('ordinary casts face the target without changing the equipped stance or moving a held dagger',async()=>{
 const app=await church();
 const bounds=app.context.Native.spriteBounds('draymus-combat-cast-left',0,128,1);
 assert(bounds.left>0&&bounds.right<128&&bounds.top>0&&bounds.bottom<128);
 function frame(id,type,target,ms,still=false){
  app.evaluate(`{
   const actor=units.find(u=>u.id==='${id}');
   reduce.matches=${still};
   battle.animation={actor,target:${target},type:'${type}',start:performance.now()-${ms},duration:1000,hit:true};
   Native.scope('combat');drawCombatActor(actor);
  }`);
  const calls=app.drawing().filter(c=>c.op==='blit');
  assert.equal(calls.length,1);
  const [atlas,,,x,y]=calls[0].args;
  return [atlas,x,y];
 }
 const left='battle.enemies[0]',right='battle.enemies[battle.enemies.length-1]';
 for(const type of ['special','mend']){
  const jason=(...args)=>frame('jason',type,...args);
  const to=type==='mend'?'units[1]':left;
  assert.deepEqual(jason(to,120),['jason-combat-cast-left',0,0]);
  assert.deepEqual(jason(to,400),['jason-combat-cast-left',128,0]);
  assert.deepEqual(jason(to,900,true),['jason-combat-cast-left',128,0]);
  assert.deepEqual(jason(type==='mend'?'actor':right,400),['actions',128,768]);
  assert.deepEqual(jason(to,620),['parity-combat-church-weapons',384,192]);
 }
 app.evaluate("inventory.equipped.jason='jason'");
 assert.deepEqual(frame('jason','special',left,700),['actions',256,768]);
 const draymus=(...args)=>frame('draymus','special',...args);
 assert.deepEqual(draymus(left,120),['actions',0,896]);
 assert.deepEqual(draymus(left,400),['draymus-combat-cast-left',0,0]);
 assert.deepEqual(draymus(left,900,true),['draymus-combat-cast-left',0,0]);
 assert.deepEqual(draymus(right,400),['actions',128,896]);
 assert.deepEqual(draymus(left,620),['actions',256,896]);
});

test('Jason aims Dismissal and Invisibility Purge left and recovers with his Lucerne',async()=>{
 for(const [save,steps,type] of [
  ['28-v30',['senaraWagonRoad','senaraWagonStop','senaraWagonFight'],'dismissal'],
  ['32-v34',['aregoFexAmbush'],'purge']
 ]){
  const app=createSession({primary:fs.readFileSync(__dirname+'/fixtures/checkpoint-chapter'+save+'.json','utf8')});
  const frames=new Set(),reduced=new Set();
  const bounds=app.context.Native.spriteBounds('jason-combat-cast-left',0,128,2);
  assert(bounds.left>0&&bounds.right<128&&bounds.top>0&&bounds.bottom<128);
  app.context.Native.observeCast=(actor,spell,still)=>{
   assert.equal(actor,'jason');assert.equal(spell,type);
   const draws=app.drawing().filter(d=>d.op==='blit');
   assert.equal(draws.length,1);
   const [atlas,,,dx,dy,w,h]=draws[0].args;
   if(atlas==='parity-combat-church-weapons'){
    assert.deepEqual([dx,dy,w,h],[384,192,192,192]);
    assert(!still);
    frames.add('ready');
   }else{
    assert.equal(atlas,'jason-combat-cast-left');
    assert.deepEqual([dy,w,h],[0,128,128]);
    (still?reduced:frames).add(dx/128);
   }
  };
  app.evaluate(`resume();
   const previousPause=pause;
   pause=async function(){
    await previousPause();
    const a=battle?.animation;
    if(!a||a.type!==${JSON.stringify(type)})return;
    const original=reduce.matches;
    for(const still of [false,true]){
     reduce.matches=still;
     Native.scope('combat');
     drawCombatActor(a.actor);
     Native.observeCast(a.actor.id,a.type,still);
    }
    reduce.matches=original;
   };`);
  await app.run(`(async()=>{for(const id of ${JSON.stringify(steps)})await chapterInteract(id)})()`);
  assert.equal(app.evaluate('activeUnit().id'),'jason');
  const uses=app.evaluate('uses.jason');
  await app.run("chooseAction('special')");
  assert.deepEqual([...frames],[0,1,'ready'],type);
  assert.deepEqual([...reduced],[1],type);
  assert.equal(app.evaluate('uses.jason'),uses);
  assert.ok(app.evaluate(type==='dismissal'
   ? "!battle.scripted&&battle.enemies.length===3&&battle.enemies.every(u=>u.id==='fastness_paladin')"
   : "activeUnit().id==='reese'&&battle.enemies.slice(0,2).every(u=>u.opacity===1)"));
 }
});

test('combat captions follow the active hit, miss and capped heal before history advances',async()=>{
 for(const action of ['hit','miss','potion']){
  const app=await church(),seen=[];
  app.context.Native.captionSample=(actor,prior,message)=>{
   const rows=app.drawing().filter(op=>op.op==='text'&&op.args[1]>=388).map(op=>op.args[2]);
   seen.push({actor,prior,message,rows});
  };
  app.evaluate("Math.random=()=>"+(action==='miss'?0:.999)+";lastLog='Prior strike';hp.freya=STATS.freya.hp-1;");
  app.evaluate(`
   const oldPause=pause,sourceActor=activeUnit();
   pause=async function(){
    await oldPause();
    const a=battle?.animation;
    if(a?.actor!==sourceActor||currentRoll())return;
    Port.render();Native.captionSample(a.actor.id,lastLog,a.message);
   };
  `);
  await app.run(action==='potion'?"chooseAction('potion','freya')":"chooseAction('attack',null,0)");
  assert.ok(seen.length>3);
  const first=seen[0],last=seen.at(-1);
  assert.ok(seen.every(p=>p.prior==='Prior strike'&&!p.rows.includes('Prior strike')),'rendering hides the stale outcome without adding a new log');
  assert.notEqual(first.message,last.message);
  assert.ok(!/miss|[−+]\d+ HP/.test(first.message),'no early result');
  assert.equal(last.rows[0],app.evaluate('ascii('+JSON.stringify(last.message.split('\n')[0])+')'));
  assert.match(last.rows.join(' '),action==='potion'?/Freya \+1 HP/:action==='miss'?/miss/:/-\d+ HP/);
 }
});
