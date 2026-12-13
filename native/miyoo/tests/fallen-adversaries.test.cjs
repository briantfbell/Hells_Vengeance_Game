'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createSession}=require('../test-node.cjs');
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../build/assets.json'),'utf8'));
const figures=[
 ['senara_balisse','senara_graveyard_angel',74,118],['vokadus','pale_vokadus_duel',74,112],
 ['manticore','fort_manticore',112,124],['fex','arego_fex_rematch',62,98],
 ['arego_viona','arego_viona_line',60,98],['arego_champion','arego_prison_door',62,104]
];
function draw(app,code,trim=false){
 app.evaluate('Native.scope();'+code);
 const calls=app.drawing().filter(d=>d.op==='blit');
 if(trim){
  assert.equal(calls.length,2,code);
  const [atlas,,,sx,sy,w,h,alpha]=calls.pop().args;
  const family=app.evaluate("NATIVE_ART.trims[battle.kind]");
  assert.deepEqual([atlas,w,h,sy],[family.atlas,family.w,family.h,family.sy]);
  assert.ok(sx>=0&&sx+w<=384&&sx%w===0);
  assert.equal(alpha,calls[0].args[7]);
 }
 assert.equal(calls.length,1,code);
 const [name,x,y,dx,dy,w,h,alpha]=calls[0].args;
 const atlas=manifest.extraAtlases.find(a=>a.name===name);
 const frame=atlas.entries.find(e=>e.dx===dx&&e.dy===dy);
 assert.ok(frame,name+' has a crop at '+dx+','+dy);
 assert.equal(w,h);assert.equal(w,atlas.cellHeight);
 return {name,x,y,w,frame,alpha};
}
test('six adversaries switch cleanly between a standing pose, their own fallen cell and the field',()=>{
 const app=createSession(),seen=new Set();
 for(const [id,kind,worldWidth,combatWidth]of figures){
  app.evaluate("battle={kind:'"+kind+"',enemies:[{id:'"+id+"',hp:0,max:40}]}");
  const down=draw(app,'drawCombatActor(battle.enemies[0])');
  assert.equal(down.name,'fallen-adversaries');assert.equal(down.alpha,170,id);
  assert.equal(down.w,128);assert.equal(down.frame.height,combatWidth);
  seen.add([down.frame.x,down.frame.y].join(','));
  const labels=JSON.parse(app.evaluate('JSON.stringify(enemyLabelSprites().map(({key,x,y,cell})=>({key,x,y,cell})))'));
  assert.ok(labels.some(l=>l.key===down.name+':'+down.frame.dy/down.w+':128'&&l.x===down.x&&l.y===down.y&&l.cell===128),id+' bounds');
  const standing=draw(app,'battle.enemies[0].hp=1;drawCombatActor(battle.enemies[0])');
  assert.notEqual(standing.name,down.name);assert.equal(standing.alpha,255);
  const world=draw(app,"battle=null;drawChapterNPC({id:'"+id+"',pose:'prone',x:320,y:180})");
  assert.equal(world.x+world.w/2,320);assert.equal(world.y+world.w/2,220);
  assert.equal(world.frame.height,worldWidth);assert.equal(world.alpha,255);
  assert.equal(world.frame.src,'fallen-adversaries-v1.png');
  for(const prop of ['src','x','y','w','h'])assert.equal(world.frame[prop],down.frame[prop],id);
  for(const frame of [world.frame,down.frame]){
   assert.equal(frame.rotate,undefined);assert.equal(frame.centered,true);
  }
 }
 assert.equal(seen.size,6);
});
test('Kantaria defenders fall on the combat baseline and match the field, including Dinyar',()=>{
 const app=createSession(),sheet='fallen-defenders';
 const atlas=manifest.extraAtlases.find(a=>a.name===sheet);
 assert.deepEqual([atlas.w,atlas.h,atlas.cellHeight,atlas.entries.length],[288,288,96,9]);
 const roster=['kantaria_guard','fastness_paladin','fastness_cleric','fastness_mage','fastness_warpriest','lencia'];
 for(const [i,id] of roster.entries()){
  const kind=['dinyar_watch','dinyar_watch','barrow_malix','fastness_study','fastness_landing','fastness_gallery'][i];
  app.evaluate("battle={kind:'"+kind+"',enemies:[{id:'"+id+"',hp:0}]}");
  const down=draw(app,'drawCombatActor(battle.enemies[0])');
  assert.equal(down.name,sheet);assert.equal(down.alpha,170);assert.equal(down.frame.rotate,undefined);
  const b=app.context.Native.spriteBounds(sheet,down.frame.dy/96,96,3);
  assert(b.left>0&&b.right<96&&b.top>0&&b.bottom<96);
  assert(Math.abs(down.y+b.bottom-160)<=3,id+' touches the ground');
  const stand=draw(app,'battle.enemies[0].hp=1;drawCombatActor(battle.enemies[0])');
  assert.notEqual(stand.name,sheet);
  const world=draw(app,"battle=null;scene='fastness_gate';drawChapterNPC({id:'"+id+"',pose:'prone',x:280,y:200})");
  for(const k of ['src','x','y','w','h'])assert.equal(down.frame[k],world.frame[k],id);
 }
 app.evaluate("battle={kind:'fastness_chapel',enemies:['fastness_paladin','fastness_cleric','fastness_paladin'].map(id=>({id,hp:0}))}");
 const first=draw(app,'drawCombatActor(battle.enemies[0])'),other=draw(app,'drawCombatActor(battle.enemies[2])');
 assert.equal(first.frame.flip,false);assert.equal(other.frame.flip,true);
 for(const [kind,id] of [['court_lencia','lencia'],['fastness_summit','fastness_archon'],['fastness_summit','oppian']]){
  app.evaluate("battle={kind:'"+kind+"',enemies:[{id:'"+id+"',hp:0}]}");
  assert.notEqual(draw(app,'drawCombatActor(battle.enemies[0])').name,sheet,id+' withdraws or staggers');
 }
});

test('twelve bottom-aligned cells cover the armory, Court, shrine and city without overriding withdrawals',()=>{
 const app=createSession(),sheet='fallen-ranks',seen=new Set();
 const atlas=manifest.extraAtlases.find(a=>a.name===sheet);
 assert.deepEqual([atlas.w,atlas.h,atlas.cellHeight,atlas.entries.length],[288,384,96,12]);
 function line(kind,ids){
  app.evaluate('battle={kind:'+JSON.stringify(kind)+',enemies:'+JSON.stringify(ids)+'.map(id=>({id,hp:0}))}');
  return ids.map((id,i)=>{
   const trimmed=kind==='armory_heist'&&i>=3;
   const actor='battle.enemies['+i+']',down=draw(app,'drawCombatActor('+actor+')',trimmed);
   if(down.name!==sheet)return down.name;
   assert.equal(down.frame.rotate,undefined);assert.equal(down.frame.centered,false);
   assert.equal(down.alpha,/ranger|lamashtu/.test(id)?204:170,id);
   const row=down.frame.dy/96,col=down.frame.dx/96,cell=row*3+col;
   const b=app.context.Native.spriteBounds(sheet,row,96,3);
   assert(b.left>0&&b.right<96&&b.top>0&&b.bottom<96,id+' margins');
   assert(Math.abs(down.y+b.bottom-160)<=3,id+' touches the ground');
   const up=draw(app,actor+'.hp=1;drawCombatActor('+actor+')',trimmed);
   assert.notEqual(up.name,sheet);assert.equal(up.alpha,255);
   seen.add(cell);
   return cell;
  });
 }
 assert.deepEqual(line('armory_heist',['armory_dent','armory_bo','heist_ranger','heist_ranger','heist_ranger']),[9,10,2,0,1]);
 assert.deepEqual(line('court_rhona',['court_rhona','court_ranger','court_ranger']),[11,1,2]);
 assert.deepEqual(line('supply_cult',['lamashtu_sentry','lamashtu_sentry','lamashtu_adept']),[3,4,5]);
 for(const kind of ['egorian_bodyguards','efisio_guards','sethic_mansion_guards']){
  assert.deepEqual(line(kind,['egorian_bodyguard','egorian_bodyguard']),[6,7]);
 }
 assert.deepEqual(line('efisio_duel',['efisio']),[8]);
 assert.equal(seen.size,12);
 for(const kind of ['church_entry','church_sanctuary'])assert.deepEqual(line(kind,['church_acolyte']),['fallen-defenders']);
 assert.notEqual(line('church_hall',['church_acolyte'])[0],'fallen-defenders');
 assert.equal(typeof line('court_lencia',['lencia'])[0],'string');
 app.evaluate("battle=null;scene='heist_aftermath';quest.chapter8=true;quest.prisonersQuestioned=false");
 for(const id of ['armory_bo','heist_ranger']){
  const active=draw(app,"drawChapterNPC(ArmoryArc.npcs().find(u=>u.id==='"+id+"'))");
  assert.equal(active.name,'chapter-8-world');assert.equal(active.alpha,255);
 }
});

test('four dismounted knights, two guards and the Western Star crew stay inside their measured rows',()=>{
 const app=createSession();
 function line(kind,ids,atlas,size,row){
  app.evaluate('battle={kind:'+JSON.stringify(kind)+',enemies:'+JSON.stringify(ids)+'.map(id=>({id,hp:0}))}');
  const width=manifest.extraAtlases.find(a=>a.name===atlas).w;
  const b=app.context.Native.spriteBounds(atlas,row,size,width/size);
  assert(b.left>0&&b.top>0&&b.right<size&&b.bottom<size);
  return ids.map((id,i)=>{
   const actor='battle.enemies['+i+']',trim=kind==='western_star_pezzack_ambush'&&i>0;
   const low=draw(app,'drawCombatActor('+actor+')',trim);
   assert.equal(low.name,atlas);
   assert.equal(low.w,size);
   assert.equal(low.frame.dy,row*size);
   assert.equal(low.frame.rotate,undefined);
   assert.equal(low.alpha,id.startsWith('western_star_')?204:170);
   const pos=app.evaluate('battlePosition('+actor+')');
   assert.equal(low.x+size/2,Math.round(pos.x));
   assert(Math.abs(low.y+b.bottom-pos.y)<=3);
   const bounds=app.evaluate('enemyLabelSprites().find(s=>s.e==='+actor+'&&s.key.startsWith("'+atlas+':"))');
   assert.equal(bounds.y,low.y);
   assert.equal(bounds.b.top,b.top,'include the fourth knight at full height');
   const standing=draw(app,actor+'.hp=1;drawCombatActor('+actor+')',trim);
   assert.notEqual(standing.name,atlas);assert.equal(standing.alpha,255);
   return low.frame.dx/size;
  });
 }
 assert.deepEqual(line('south_road_knights',Array(4).fill('south_road_knight'),'fallen-knights',72,0),[0,1,2,3]);
 const guard='arego_bearded_devil',pirate='western_star_boarder',crew='fallen-foes';
 for(const kind of ['arego_cell_devils','arego_fex_rematch']){
  assert.deepEqual(line(kind,[guard,guard],crew,96,1),[0,1]);
 }
 assert.deepEqual(line('western_star_pezzack_ambush',[pirate,pirate,pirate],crew,96,0),[0,1,2]);
 assert.deepEqual(line('western_star_boarding',['western_star_captain'],crew,96,1),[2]);
 const captain=draw(app,"battle=null;scene='western_star_corentyn';drawChapterNPC({id:'western_star_captain',pose:'prone',x:472,y:208})");
 const aboard=manifest.extraAtlases.find(a=>a.name===crew).entries.find(e=>e.dx===192&&e.dy===96);
 for(const key of ['src','x','y','w','h'])assert.equal(captain.frame[key],aboard[key]);
 app.evaluate("battle={kind:'arego_fex_ambush',scripted:true,enemies:[{id:'arego_bearded_devil',hp:0}]}");
 assert.notEqual(draw(app,'drawCombatActor(battle.enemies[0])').name,crew,'retain the first ambush');
});

test('Loran reaches, Lacall retreats, and only Lacall in the sanctuary lies still',()=>{
 const app=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter6-v8.json'))});
 app.evaluate('resume()');
 const sheet='chapter-7-combat-twins';
 const atlas=manifest.extraAtlases.find(a=>a.name===sheet);
 assert.deepEqual([atlas.w,atlas.h,atlas.cellHeight,atlas.entries.length],[288,96,96,3]);
 const bounds=app.context.Native.spriteBounds(sheet,0,96,3);
 assert(bounds.left>0&&bounds.right<96&&bounds.bottom<96);
 const cases=[['church_hall','twin1'],['church_hall','twin2'],['church_sanctuary','twin2']];
 for(const [i,[kind,id]]of cases.entries())for(const reduced of [false,true]){
  app.evaluate(`reduce.matches=${reduced};floatingTexts=[];
   battle={kind:'${kind}',enemies:[{id:'${id}',hp:12,max:26,name:'Twin'}]};
   battle.animation={type:'attack',actor:battle.enemies[0],target:units[0],start:performance.now()-500,duration:1000,hit:true}`);
  const active=draw(app,'drawCombatActor(battle.enemies[0])');
  assert.equal(active.name,'chapter-7-combat');assert.equal(active.alpha,255);
  const down=draw(app,'battle.enemies[0].hp=0;drawCombatActor(battle.enemies[0])');
  assert.equal(down.name,sheet);assert.equal(down.alpha,i===2?170:204);
  assert.equal(down.frame.src,'fallen-allamar-twins-v1.png');
  assert.deepEqual([down.frame.dx,down.frame.dy,down.frame.rotate],[i*96,0,undefined]);
  const v=app.evaluate('battlePosition(battle.enemies[0])');
  assert.equal(down.x+48,v.x);assert(Math.abs(down.y+bounds.bottom-v.y)<=3);
  app.evaluate("battle.animation=null;flash(battle.enemies[0],'−12');drawAction(enemyLabelLayouts())");
  const value=app.drawing().find(c=>c.op==='text'&&c.args[2]==='-12').args;
  assert(value[1]+14<down.y+bounds.top,'final hit clears both heads');
  const up=draw(app,'battle.enemies[0].hp=1;battle.enemies[0].flash=0;drawCombatActor(battle.enemies[0])');
  assert.equal(up.name,active.name);assert.equal(up.alpha,255);
 }
});

test('the two winged defenders and druid keep attacking until zero HP and settle below the final value',()=>{
 const app=createSession(),sheet='fallen-wardens';
 const atlas=manifest.extraAtlases.find(a=>a.name===sheet);
 assert.deepEqual([atlas.w,atlas.h,atlas.cellHeight,atlas.entries.length],[288,96,96,3]);
 const bounds=app.context.Native.spriteBounds(sheet,0,96,3);
 assert(bounds.left>0 && bounds.right<96 && bounds.bottom<96);
 const cases=[['angel_bro','disruption_angel','attack'],['fastness_archon','fastness_summit','attack'],
  ['barrow_druid','barrow_guardians','arcaneBolt']];
 for(const [i,[id,kind,type]]of cases.entries())for(const reduced of [false,true]){
  app.evaluate(`reduce.matches=${reduced};floatingTexts=[];
   battle={kind:'${kind}',enemies:[{id:'${id}',hp:12,max:32,name:'Warden'}]};
   battle.animation={type:'${type}',actor:battle.enemies[0],target:units[0],start:performance.now()-500,duration:1000,hit:true}`);
  const active=draw(app,'drawCombatActor(battle.enemies[0])');
  assert.notEqual(active.name,sheet);assert.equal(active.alpha,255);
  const down=draw(app,'battle.enemies[0].hp=0;drawCombatActor(battle.enemies[0])');
  assert.equal(down.name,sheet);assert.equal(down.alpha,i===2?204:170);
  assert.equal(down.frame.src,'fallen-wardens-v1.png');
  assert.equal(down.frame.dx,i*96);assert.equal(down.frame.dy,0);
  assert.equal(down.frame.rotate,undefined);
  const v=app.evaluate('battlePosition(battle.enemies[0])');
  assert.equal(down.x+48,v.x);assert(Math.abs(down.y+bounds.bottom-v.y)<=3);
  app.evaluate("battle.animation=null;flash(battle.enemies[0],'−12');drawAction(enemyLabelLayouts())");
  const value=app.drawing().find(c=>c.op==='text'&&c.args[2]==='-12').args;
  assert(value[1]+14<down.y+bounds.top,'damage clears hood and wings');
  assert(Math.abs(value[0]+15-v.x)<=1,'damage stays centered');
  const up=draw(app,'battle.enemies[0].hp=1;battle.enemies[0].flash=0;drawCombatActor(battle.enemies[0])');
  assert.notEqual(up.name,sheet);assert.equal(up.alpha,255);
 }
});

test('survivors take nine separate poses at zero HP and keep their live field appearances',()=>{
 const app=createSession(),sheet='subdued';
 const atlas=manifest.extraAtlases.find(a=>a.name===sheet);
 assert.deepEqual([atlas.w,atlas.h,atlas.cellHeight,atlas.entries.length],[288,288,96,9]);
 const cases=[
  ['deputy1','deputies'],['deputy2','deputies'],['deputy3','deputies'],['deputy4','deputies'],
  ['jonas','disruption_docks'],['jalila','kantaria_hall'],
  ['bolgart','bolgart','last_stand'],['ovinnik','ovinnik','gate_watch'],['sethic','sethic_mansion_duel','egorian_sethic_mansion']
 ];
 for(const [i,[id,kind,scene]] of cases.entries()){
  app.evaluate("battle={kind:'"+kind+"',enemies:[{id:'"+id+"',hp:0}]}");
  const low=draw(app,'drawCombatActor(battle.enemies[0])');
  assert.equal(low.name,sheet);assert.equal(low.alpha,id==='ovinnik'?204:170);
  assert.deepEqual([low.frame.dx,low.frame.dy],[i%3*96,Math.floor(i/3)*96]);
  assert.equal(low.frame.rotate,undefined);assert.equal(low.frame.centered,false);
  const b=app.context.Native.spriteBounds(sheet,low.frame.dy/96,96,3);
  assert(b.left>0&&b.top>0&&b.right<96&&b.bottom<96,id+' fits');
  assert(Math.abs(low.y+b.bottom-160)<=3,id+' touches ground');
  const up=draw(app,'battle.enemies[0].hp=1;drawCombatActor(battle.enemies[0])');
  assert.notEqual(up.name,sheet);assert.equal(up.alpha,255);
  if(!scene){
   assert.equal(low.frame.src,'subdued-v1.png');
   continue;
  }
  const rest=draw(app,"battle=null;scene='"+scene+"';drawChapterNPC({id:'"+id+"',x:320,y:180,pose:'prone'})");
  for(const key of ['src','x','y','w','h'])assert.equal(rest.frame[key],low.frame[key],id);
  assert.equal(rest.alpha,255);
 }
 app.evaluate("battle={kind:'wereboar',enemies:[{id:'bolgart_wereboar',hp:0}]}");
 assert.notEqual(draw(app,'drawCombatActor(battle.enemies[0])').name,sheet,'the scripted charge comes first');
});

test('adversary artwork fits inside the two three-column combat rows and the six reused field cells',()=>{
 const app=createSession();
 let rows=0;
 for(const atlas of manifest.extraAtlases){
  const size=atlas.cellHeight,entries=atlas.entries.filter(e=>e.src==='fallen-adversaries-v1.png');
  if(atlas.name==='fallen-adversaries'){
   assert.deepEqual([atlas.w,atlas.h,size,entries.length],[384,256,128,6]);
  }
  for(const dy of new Set(entries.map(e=>e.dy))){
   const row=entries.filter(e=>e.dy===dy);
   const b=app.context.Native.spriteBounds(atlas.name,dy/size,size,atlas.w/size);
   assert(b.left>0&&b.right<size&&b.top>0&&b.bottom<size,atlas.name+' margins');
   assert(Math.abs(b.right-b.left-Math.max(...row.map(e=>e.height)))<=3,atlas.name+' width');
   assert(Math.abs(b.bottom-b.top-Math.max(...row.map(e=>Math.round(e.h*e.height/e.w))))<=3,atlas.name+' height');
   rows++;
  }
 }
 assert.equal(rows,8);
});

test('Dusk Square keeps all active frames and uses three duplicate cells for the final gestures',()=>{
 const app=createSession({primary:JSON.stringify(require('./fixtures/checkpoint-chapter5-v7.json'))});
 app.evaluate('resume()');
 const sheet='chapter-6-combat',atlas=manifest.extraAtlases.find(a=>a.name===sheet);
 assert.deepEqual([atlas.w,atlas.h,atlas.entries.length],[384,512,12]);
 for(const reduced of [false,true])for(const phase of [0,1,2,3]){
  app.evaluate(`reduce.matches=${reduced};clock=${phase}*.52;floatingTexts=[];
   battle={kind:'execution',enemies:['false_knight','rioter1','rioter2'].map(id=>({id,hp:10,max:10,name:id,idleOffset:0}))}`);
  for(const [i,[col,row]] of [[2,3],[1,2],[1,3]].entries()){
   const actor='battle.enemies['+i+']';
   app.evaluate(`battle.animation={type:'attack',actor:${actor},target:units[0],start:performance.now()-500,duration:1000}`);
   const up=draw(app,'drawCombatActor('+actor+')');
   assert.equal(up.name,sheet);assert.equal(up.alpha,255);
   assert.equal(up.frame.src,i?'longacre-authority-cast.png':'lore-creatures-v2.png');
   assert.equal(up.frame.dx,!reduced&&i===0?[0,1,0,2][phase]*128:0);
   const low=draw(app,actor+'.hp=0;drawCombatActor('+actor+')');
   assert.equal(low.name,sheet);
   assert.equal(low.frame.src,i?'subdued-v1.png':'angel-knight-braced-v1.png');
   assert.deepEqual([low.frame.dx,low.frame.dy,low.alpha],[col*128,row*128,204]);
   const pos=app.evaluate('battlePosition('+actor+')');
   assert.deepEqual([low.x+64,low.y+128],[pos.x,pos.y]);
   app.evaluate("battle.animation=null;floatingTexts=[];flash("+actor+",'-12');drawAction(enemyLabelLayouts())");
   const text=app.drawing().find(d=>d.op==='text'&&d.args[2]==='-12');
   const height=Math.round(low.frame.h*low.frame.height/low.frame.basis);
   assert(text.args[1]+15<pos.y-1-height,'value clears the helmet and both heads');
  }
 }
});

test('only Armory fighters wear the stitched details through turns, reduced motion and falls',()=>{
 const app=createSession(),atlas=manifest.extraAtlases.find(a=>a.name==='chapter-8-combat');
 const turns=atlas.entries.filter(e=>e.flip);
 assert.deepEqual(turns.map(e=>[e.dx,e.dy]),[[256,256]]);
 assert.ok(atlas.stitches.every(([x,y,w])=>x>=0&&x+w<=atlas.w&&y>=512&&y<544));
 const ids=['armory_dent','armory_bo','heist_ranger','heist_ranger','heist_ranger'];
 app.evaluate("battle={kind:'armory_heist',enemies:"+JSON.stringify(ids)+".map(id=>({id,hp:8,idleOffset:0}))}");
 function check(frame,reduce=false){
  for(let i=2;i<5;i++){
   app.evaluate("Native.scope();reduce.matches="+reduce+";clock="+[0,.55,1.6,1.6][frame]+";battle.enemies["+i+"].hp="+(frame===3?0:8)+";drawCombatActor(battle.enemies["+i+"])");
   const calls=app.drawing().filter(d=>d.op==='blit');
   assert.equal(calls.length,i===2?1:2);
   const phase=frame===3?3:reduce?0:frame;
   if(i===2)continue;
   const [name,x,y,sx,sy,w,h,alpha]=calls[1].args;
   assert.equal(name,atlas.name);
   assert.deepEqual([sx,sy,w,h,alpha],[(i-3)*128+phase*32,512,32,32,phase===3?204:255]);
   assert.ok(x>0&&x+32<640&&y>=49&&y+32<=180);
  }
 }
 for(const frame of [0,1,2,3]){check(frame);check(frame,true);}
});
