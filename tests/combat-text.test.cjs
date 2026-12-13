const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {create,cases}=require('../scripts/combat-balance.cjs'),source=fs.readFileSync('art-test/chapter-engine.js','utf8');
function fixture(){const w=create(cases[0],1001);vm.runInContext(source.slice(source.indexOf('const signed='),source.indexOf('function combatButtons()')),w);return w;}
test('every command subtitle fits two explicit lines in a narrow card with the real monospace advance',()=>{const w=fixture();for(const id of w.CORE){for(const ally of w.CORE){w.battle.ally=ally;for(const action of ['attack','special','guard','potion','mend','smoke']){const lines=w.commandCardSummary(action,id).split('\n');assert.equal(lines.length,2);for(const line of lines)assert(line.length*7.5<=104,`${id} ${action}: ${line}`);}}}for(const [id,weapon]of [['freya','naginata'],['freya','scimitar'],['jason','lucerne'],['jamal','mantis_blades']]){w.inventory.equipped[id]=weapon;for(const line of w.commandCardSummary('attack',id).split('\n'))assert(line.length*7.5<=104,line);}});
test('die captions show the die type once and preserve the spoken result',()=>{
 const w=fixture();
 vm.runInContext(source.slice(source.indexOf('function dieMarkup('),source.indexOf('async function rollDice(')),w);
 for(const [sides,result] of [[20,19],[10,8],[6,6]]){
  const html=w.dieMarkup(sides,result);
  assert(html.includes('aria-label="D'+sides+' rolled '+result+'"'));
  assert(html.includes('<small aria-hidden="true">D'+sides+'</small>'));
  assert(html.includes('class="die-number">'+result+'</span>'));
 }
});

test('spell outcomes retain caster, target, damage, remaining uses and Spectral Hand in compact rows',()=>{const w=fixture();w.battle.kind='armory_heist';const skill={name:'Shocking Grasp',uses:4};w.uses.draymus=1;const text=w.combatOutcome({id:'draymus'},{name:'Dent Gramel'},skill,6,14,4);assert(text.includes('Draymus casts Shocking Grasp'));assert(text.includes('Dent Gramel: −6 HP'));assert(text.includes('Spectral Hand · [3/4] uses'));assert.equal(text.split('\n').length,3);for(const line of text.split('\n'))assert(line.length*8.25<=264);const miss=w.combatOutcome({id:'draymus'},{name:'Dent Gramel'},skill,null,1,4);assert(miss.includes('miss'));assert(miss.includes('D20 1 +4'));});

test('health numbers sit above the gauge and scripted conditions never reveal HP',()=>{
 const text=[],bars=[];
 const ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
  measureText:t=>({width:t.length*9}),fillText:(...args)=>text.push(args)};
 const w=vm.createContext({ctx,rect:(...args)=>bars.push(args)});
 vm.runInContext(source.slice(source.indexOf('function healthBadge('),source.indexOf('async function animateAction(')),w);
 for(const [hp,max,label] of [[44,44,'44/44'],[1,96,'! 1/96'],[0,44,'DOWN']]){
  text.length=bars.length=0;
  w.healthBadge(50,329,88,'Freya',hp,max,true);
  assert.equal(text[1][0],label);
  if(hp){
   assert.equal(bars.length,2);
   assert.ok(bars.every(([x,y,width])=>y>text[1][2]&&width>0&&x+width<94));
  }else assert.equal(bars.length,0);
 }
 for(const status of ['IN THE CLOUD','DOMINATED','HIDDEN','ON WATCH','BLINDED']){
  text.length=bars.length=0;
  w.healthBadge(595,63,76,'Ranger 3',12,35,false,true,status);
  assert.deepEqual(text.map(row=>row[0]),['Ranger 3',status]);
  assert.equal(bars.length,0);
 }
});

test('the Fastness forecast fits every target and preserves support and attack alternatives',()=>{
 const w=fixture();
 vm.runInContext(source.slice(source.indexOf('function compactForecast('),source.indexOf('function paintEnemyIntent(')),w);
 for(const [id,name,shortName,action] of [['fastness_cleric','Chapel Cleric','Cleric','Mend'],['fastness_warpriest','Tower Warpriest','Warpriest','Pray']]){
  for(const target of w.CORE){
   const enemy={id,name,shortName,hp:20};
   w.EnemyTactics.plan([enemy],[{id:target}],{[target]:20},w.STATS,2);
   const line=w.compactForecast(enemy),victim=w.NAMES[target].replace('El Guapo','Guapo');
   assert.ok(line.length<=28&&line.includes(shortName)&&line.includes(action)&&/hit|attack/.test(line)&&line.endsWith(victim),line);
   enemy.actedRound=2;
   assert.equal(w.compactForecast(enemy),shortName+' · Done this round');
  }
 }
});

test('Draymus command details distinguish his usual spell from the Armory spell',()=>{
 const w=fixture();
 assert.match(w.commandSummary('special','draymus'),/Chill Touch.*necromantic touch, no self-healing/);
 w.SPECIAL.draymus.name='Shocking Grasp';
 const detail=w.commandSummary('special','draymus');
 assert.match(detail,/Shocking Grasp.*electricity through Spectral Hand/);
 assert.doesNotMatch(detail,/necromantic/);
});

test('the longest targeted spell retains its victim in the intent column',()=>{
 const w=fixture();
 vm.runInContext(source.slice(source.indexOf('function compactForecast('),source.indexOf('function paintEnemyIntent(')),w);
 const foe={name:'Archbaron Fex',intent:{move:'Ritual lightning',target:'guapo',round:2}};
 const line=w.compactForecast(foe);
 assert.ok(line.length<=28&&line.includes('Fex')&&line.includes('Ritual lightning')&&line.endsWith('Guapo'));
});
test('defense marks leave room for low HP, the gauge, DOWN and hidden conditions',()=>{
 const w=vm.createContext({hp:{jamal:1},battle:{},ctx:null});
 const part=(a,b)=>source.slice(source.indexOf('function '+a+'('),source.indexOf(b,source.indexOf('function '+a+'(')));
 vm.runInContext(part('stitch','\n}')+'\n}'+part('defenseMark','async function animateAction('),w);
 const actor={id:'jamal',guard:true};
 assert.equal(w.defenseMark(actor),'guard');
 actor.ethereal=true;
 assert.equal(w.defenseMark(actor),'phase');
 assert.equal(w.defenseMark(actor,'HIDDEN'),'');
 w.battle.scripted=true;assert.equal(w.defenseMark(actor),'');
 w.battle.scripted=false;w.hp.jamal=0;assert.equal(w.defenseMark(actor),'');
 const ink=[],text=[];
 w.rect=()=>{};
 w.ctx={save(){},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},
  measureText:t=>({width:t.length*9}),fillText:(...args)=>text.push(args),fillRect:(...args)=>ink.push(args)};
 for(const mark of ['guard','phase'])for(const [value,status] of [[1,''],[24,''],[96,''],[0,''],[90,'HIDDEN']]){
  ink.length=text.length=0;
  w.healthBadge(50,329,88,'Jamal',value,96,true,false,status,mark);
  if(!value||status){
   assert.equal(ink.length,0);assert.equal(text[1][0],status||'DOWN');continue;
  }
  assert.equal(text[1][0],(value<=24?'! ':'')+value+'/96');
  const [_,x,y,width]=text[1];assert.ok(ink.length);
  for(const [l,t,w,h] of ink)assert.ok(l>x+width/2&&l+w<94&&t>340&&t+h<=353);
 }
});
