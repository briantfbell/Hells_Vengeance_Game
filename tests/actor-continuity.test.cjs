'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync('art-test/'+file,'utf8');
const engine=read('chapter-engine.js');
function segment(from,to){
 const i=engine.indexOf(from),j=engine.indexOf(to,i+1);
 assert(i>=0&&j>i,from);
 return engine.slice(i,j);
}
function harness(){
 const calls=[],stack=[],g={
  globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},
  translate(){},scale(){},fillRect(){},drawImage(src,...args){calls.push({src,args});}
 };
 const w={g,ctx:g,calls,art:{},quest:{},hp:{jason:30,freya:30},battle:null,
  scene:'egorian_hotel_barato',scenes:{egorian_court:{image:"court.png"},egorian_hotel_barato:{points:[]}},DIALOGUE_FACE_CROPS:{},
  FUTURE_NPCS:{},MAP_LAYERS:{},NAMES:{},JOURNEYS:{},COMBAT_IDLES:{},LORE_CAST:{},
  imageLoad:async name=>name,reduce:{matches:false},performance:{now:()=>0},
  loadFallenSheet:async()=>{},loadFallenDefenders:async()=>{}};
 w.window=w;
 for(const name of ['BarrowTrail','BarrowCovenant','Menador','TathlumHunt','DarkRain','SkadiParley','MolthuneCoffin','DinyarRecon','IlniusFountain','BarleybridgeScout']){
  w[name]={load:async()=>{}};
 }
 for(const name of ['Prologue','Voyage','Longacre','Kantaria','Arego','Cheliax'])w['load'+name+'Art']=async()=>{};
 vm.createContext(w);
 for(const name of ['inventory','egorian-trial','egorian-excruciation','egorian-discharge'])vm.runInContext(read(name+'.js'),w);
 w.EgorianDischarge.install();
 vm.runInContext(segment('const FALLEN_COMPANY=','function drawTargetBrackets(')+
  segment('async function loadLateWalkingArt(','async function prepareCampaign(')+'this.stages=ART_STAGES;',w);
 w.inventory=w.Inventory.fresh({});
 return w;
}
function appearances(w,combat){
 w.calls.length=0;
 for(const dir of ['up','left','down','right']){
  for(const anim of [0,.1,.2])assert(w.EgorianDischarge.drawActor(w.g,{id:'jason',x:280,y:240,dir,step:true,anim},55));
 }
 if(combat){
  for(const phase of [.1,.4,.8]){
   w.battle={animation:{actor:{id:'jason'},type:'attack',start:0,duration:1000}};
   w.performance.now=()=>phase*1000;
   assert(w.EgorianDischarge.drawActor(w.g,{id:'jason',x:300,y:280},110));
  }
  assert.equal(new Set(w.calls.slice(-3).map(c=>c.args[0])).size,3);
 }
 w.drawFallenPose(w.g,'jason',300,240,combat);
 const last=w.calls.at(-1);
 assert.equal(last.src,w.EgorianDischarge.disguise.src);
 assert.equal(last.args[6],combat?80:54);
 return {freya:w.EgorianTrial.movement()?.meta.src,jason:w.calls.slice()};
}
test('stages 6 through 11 restore civilian Jason and the returned Hellknight plate on direct entry',async()=>{
 const full=harness(),discharged={zaraGeitta:true,egorianJasonBack:true,egorianFreyaDischarged:true,paleArmorSummoned:true};
 await full.EgorianDischarge.load(full.imageLoad);
 await full.stages[6][0]();
 for(let stage=6;stage<=11;stage++){
  const direct=harness();
  direct.quest=full.quest={...discharged};
  await direct.stages[stage][0]();
  const loaded=appearances(direct,stage!==11);
  assert.equal(loaded.freya,'freya-zara-geitta-walk-v1.png');
  assert.deepEqual(loaded,appearances(full,stage!==11),'stage '+stage);
 }
});
test('loaded art never equips a disguise or restores confiscated plate before the story calls for it',async()=>{
 const w=harness();
 await w.stages[6][0]();
 w.quest={zaraGeitta:true};
 assert.ok(w.EgorianTrial.movement());
 assert.equal(w.EgorianDischarge.drawActor(w.g,{id:'jason'},55),false);
 assert.equal(w.EgorianDischarge.drawFallenJason(w.g,0,0,true),false);
 w.quest.egorianJasonBack=true;w.quest.egorianFreyaDischarged=true;
 w.scene='egorian_discharge_square';
 assert.equal(w.EgorianTrial.movement(),null);
 assert.equal(w.EgorianExecution.freyaCombat(),null);
 assert(w.EgorianDischarge.drawActor(w.g,{id:'freya',x:220,y:210,dir:'up'},55));
 assert.equal(w.calls.at(-1).src,'egorian-discharge-civilians-v1.png');
 w.reduce.matches=true;
 w.battle={animation:{actor:{id:'jason'},type:'attack',start:0,duration:1000}};
 for(const t of [0,900]){
  w.performance.now=()=>t;
  w.EgorianDischarge.drawActor(w.g,{id:'jason',x:300,y:250},110);
  assert.equal(w.calls.at(-1).args[0],w.EgorianDischarge.disguise.strikes[1][0]);
 }
});
test('the public walk has directional steps, a still reduced pose and the original dialogue face',async()=>{
 const w=harness(),src='egorian-freya-servant-walk-v1.png',poses=new Set();
 w.quest={egorianJasonBack:true,egorianFreyaDischarged:true};
 await w.stages[6][0]();
 assert.ok(!w.art[src]);
 await w.EgorianDischarge.load(w.imageLoad);
 w.scene='egorian_discharge_square';
 const frame=(dir,anim)=>{
  let flipped=false;
  w.g.scale=x=>{flipped=x<0;};
  assert(w.EgorianDischarge.drawActor(w.g,{id:'freya',x:328,y:200,dir,anim,step:anim!==null},55));
  const call=w.calls.at(-1),[x,y,,,dx,dy,width,height]=call.args;
  assert.equal(call.src,src);assert.equal(dy+height,0);
  assert.ok(Math.abs(dx+width/2)<=1);
  return [x,y,flipped].join('/');
 };
 for(const dir of ['up','down','left','right']){
  w.reduce.matches=false;
  const idle=frame(dir,null);
  poses.add(idle);
  for(const t of [0,.2])poses.add(frame(dir,t));
  for(const t of [.1,.3])assert.equal(frame(dir,t),idle);
  w.reduce.matches=true;
  for(const t of [0,.2])assert.equal(frame(dir,t),idle);
 }
 assert.equal(poses.size,12);
 assert.equal(w.FUTURE_NPCS.freya_servant.source,'egorian-discharge-civilians-v1.png');
 w.scene='egorian_hotel_barato';
 assert.equal(w.EgorianDischarge.drawActor(w.g,{id:'freya'},55),false);
});
function combatHarness(){
 const draws=[],lines=[],g={
  save(){},restore(){},beginPath(){},closePath(){},stroke(){},fill(){},
  moveTo(x,y){lines.push([x,y]);},lineTo(x,y){lines.push([x,y]);},
  translate(x,y){this.x=x;this.y=y;this.sign=1;},
  scale(s){this.sign=s;},rotate(){},
  drawImage(src,...args){draws.push({src,x:this.x,y:this.y,sign:this.sign,args});}
 };
 const w={ctx:g,draws,lines,quest:{},hp:{guapo:30},battle:null,units:[],CORE:['freya','jamal','jason','draymus','guapo','reese'],
  battlefieldHeight:()=>368,activeUnit:()=>w.units.at(-1),unarmedWeapon:()=>false,performance:{now:()=>0},reduce:{matches:false},
  inventory:{equipped:{guapo:'guapo'}},art:{'attack-party-v1.png':true}};
 w.window=w;
 vm.createContext(w);
 for(const name of ['combat-art-frames','jamal-frames-v3','combat-art'])vm.runInContext(read(name+'.js'),w);
 vm.runInContext(segment('function battlePosition(','function healthBadge(')+segment('function actionPose(','function renderAction(')+
  segment('function drawCombatIdle(','// Pixel rows instead')+segment('function drawTargetBrackets(','function renderBattle('),w);
 return w;
}
test('the rightmost rapier lunge turns inward without shifting the footprint or the central poses',()=>{
 const w=combatHarness();
 w.units=w.CORE.slice(0,5).map(id=>({id}));
 const actor=w.units.at(-1),target={id:'western_star_boarder',hp:12};
 w.battle={kind:'western_star_boarding',enemies:[{}, {},target],animation:{actor,target,type:'attack',start:0,duration:1000}};
 for(const outer of [true,false]){
  if(!outer)w.units.push({id:'reese'});
  const v=w.battlePosition(actor);
  for(const ms of [180,450,750]){
   w.performance.now=()=>ms;
   const pose=w.actionPose(actor);
   assert(w.drawCombatIdle(w.ctx,actor,v,ms/1000));
   const d=w.draws.at(-1);
   assert.equal(d.sign,outer?-1:1);
   assert.equal(d.x-pose.dx,v.x-(outer?10:0));
   assert.equal(d.y-pose.dy,v.y);
   assert.equal(Math.sign(pose.dx),Math.sign(w.battlePosition(target).x-v.x));
   if(ms===450){
    const reach=d.x+d.sign*(d.args[4]+d.args[6]);
    assert(reach>0&&reach<640);
    assert.equal(Math.sign(reach-d.x),Math.sign(pose.dx));
   }
  }
 }
});
test('five-enemy targeting keeps every corner and its two-pixel stroke in the field',()=>{
 const w=combatHarness();
 w.battle={kind:'armory_heist',enemies:Array.from({length:5},()=>({id:'heist_ranger',hp:8})),target:4,control:{mode:'enemy'}};
 w.drawTargetBrackets(0);
 assert(w.lines.length>=12);
 assert(w.lines.every(([x,y])=>x>=1&&x<=639&&y>=1&&y<=367));
});
test('Freya and J’Mal keep the ends of their strikes out of their recovery poses',()=>{
 const frames=combatHarness().COMBAT_ART_FRAMES;
 for(const [src,row,tip,hand]of [['attack-freya-v1.png',0,1069,1115],['attack-freya-v1.png',1,1067,1114],['jamal-lore-v3.png',4,661,695]]){
  const [,strike,recovery]=frames[src][row].frames;
  assert(strike.x+strike.w>tip);
  assert(recovery.x>tip&&recovery.x<=hand);
  assert.equal(strike.x+strike.w,recovery.x);
 }
});

test('Party and dialogue follow the current clothes, with whole figures and unchanged selection art',async()=>{
 const w=harness();
 w.scenes.egorian_manor={points:[]};
 for(const name of ['sprite-frames','jamal-frames-v3','egorian-mort'])vm.runInContext(read(name+'.js'),w);
 w.EgorianTrial.install();w.EgorianMort.install();
 for(const chapter of [w.EgorianTrial,w.EgorianMort,w.EgorianDischarge])await chapter.load(w.imageLoad);
 const canvas={width:160,height:200,getContext:()=>w.g,classList:{toggle(){}}};
 w.g.clearRect=()=>{};
 w.$=()=>canvas;
 w.QUESTGIVER_MODELS={};
 w.ROSTER=Object.keys(w.PARTY_FRAMES);
 w.sheets=Object.fromEntries(w.ROSTER.map(id=>[id,w.PARTY_FRAMES[id].src||id+'-sheet.png']));
 vm.runInContext(segment('function partyPortraitId(','function syncBattleView(')+
  segment('function drawIntroArt(','function paintIntro('),w);
 function check(id,look=id){
  const expected=look===id?w.sheets[id]:w.FUTURE_NPCS[look].source;
  w.drawPartyArt(canvas,id);
  const {src,args}=w.calls.at(-1),[x,y,width,height]=args.slice(4);
  assert.equal(src,expected,look);
  assert(x>=0&&x+width<=160&&y>=0&&y+height===190,look+' fits');
  assert(Math.abs(width-height*args[2]/args[3])<1,look+' proportions');
  w.paintPortrait(id);
  assert.equal(w.calls.at(-1).src,expected);
  if(look!==id){
   const f=w.DIALOGUE_FACE_CROPS[look];
   assert.deepEqual(w.calls.at(-1).args.slice(0,4),[f.x,f.y,f.w,f.h]);
  }
  w.drawIntroArt({...canvas,width:192,height:240},id);
  assert.equal(w.calls.at(-1).src,w.sheets[id],id+' opening art');
 }
 for(const id of w.ROSTER)check(id);
 w.quest={zaraGeitta:true,egorianDisguiseReady:true};
 check('freya','freya_geitta');check('draymus','draymus_elder');
 w.quest.egorianExcruciated=true;check('draymus');
 w.quest.egorianFreyaDischarged=true;
 w.scene='egorian_discharge_square';check('freya','freya_servant');
 w.scene='egorian_hotel_barato';check('freya');
 w.quest.egorianJasonBack=true;w.quest.paleArmorSummoned=true;
 for(let stage=6;stage<=11;stage++){
  w.art={};
  await w.stages[stage][0]();
  check('freya','freya_geitta');check('jason','jason_disguised');
 }
 assert.match(read('handheld-ui.js'),/drawPartyArt\(\$\('pause-portrait'\),id\)/);
});

test('airborne companions leave no opaque ground bars during either Molthune departure',()=>{
 const w=harness(),marks=[],actor=Object.freeze({id:'draymus',x:296,y:280,dir:'down'});
 const frame={x:0,y:0,w:20,h:55,anchorX:10};
 Object.assign(w,{scene:'molthune_remorhaz_slope',CORE:[actor.id],drawables:[actor],t:0,
  sheets:{draymus:'walking'},PARTY_FRAMES:{draymus:{frames:[frame],maxHeight:55}},
  paintScenePixel:(...args)=>marks.push(args),walkingGlints(){},
  SkadiParley:{feastPose:()=>null},CourtArc:{escapePose:()=>null}});
 vm.runInContext(segment('function walkingShadow(','function drawNPC(')+
  'function paint(){'+segment(' for(const u of drawables){',' if(foregroundY==null)window.FieldLight?.foreground(ctx,scene);')+'}',w);
 for(const route of ['flight','departure']){
  w.scene=route==='flight'?'molthune_remorhaz_slope':'molthune_waystation';
  for(const opacity of [1,.5,0,null]){
   const air=opacity===null?null:{x:0,y:-10,opacity};
   w.MolthuneCoffin.flightPose=()=>route==='flight'?air:null;
   w.DinyarRecon.departurePose=()=>route==='departure'?air:null;
   w.MolthuneCoffin.drawCarry=()=>{};
   marks.length=w.calls.length=0;
   w.paint();
   assert.equal(w.calls.length,1);
   assert.equal(marks.length,air?0:3);
   assert.equal(w.ctx.globalAlpha,1);
  }
 }
});

test('Freya and Jason still cast one grounded field shadow in their civilian clothes',async()=>{
 const w=harness(),marks=[];
 await w.EgorianDischarge.load(w.imageLoad);
 w.quest={egorianJasonBack:true,egorianFreyaDischarged:true};
 w.paintScenePixel=(...args)=>marks.push(args);
 vm.runInContext(segment('function walkingShadow(','function drawNPC('),w);
 for(const id of ['freya','jason']){
  w.scene=id==='freya'?'egorian_discharge_square':'egorian_hotel_barato';
  const u={id,x:328,y:248,dir:'down'};
  marks.length=w.calls.length=0;
  w.drawActor(w.ctx,u);
  assert.equal(w.calls.length,1);
  assert.equal(marks.length,3);
  assert.deepEqual(marks[2].slice(0,4),[320,245,16,6]);
  marks.length=0;
  w.drawActor({...w.ctx},u);
  assert.equal(marks.length,0);
 }
});

test('lamplight is confined to the right costumes and clear, grounded poses',()=>{
 const w=harness(),marks=[];
 vm.runInContext(segment('const LAMPLIGHT=','function walkingShadow('),w);
 const draw=(id,options={})=>{
  marks.length=0;
  w.walkingGlints({id,x:151.5,y:222.375,dir:'down',...options},(...args)=>marks.push(args));
  return marks.length;
 };
 w.scene='hinji_tavern';
 assert.equal(draw('freya'),0);assert.equal(draw('jason'),0);
 w.quest={zaraGeitta:true,egorianJasonBack:true};
 assert.equal(draw('jamal'),0);
 for(const id of ['freya','jason']){
  for(const dir of ['up','down','left','right'])for(const step of [-1,0,1,2,3]){
   assert.equal(draw(id,{dir,step:step>=0,anim:Math.max(step,0)/10}),8);
   assert.equal(marks.reduce((s,[x,y,a,b])=>s+a*b,0),18);
   assert.ok(marks.every(([x,y])=>Number.isInteger(x)&&Number.isInteger(y)));
  }
  for(const state of [{pose:'prone'},{lunge:.1},{flash:1},{opacity:.4}])assert.equal(draw(id,state),0);
  w.hp[id]=0;assert.equal(draw(id),0);w.hp[id]=30;
 }
 w.quest.egorianFreyaDischarged=true;
 assert.equal(draw('freya'),0);
 w.quest.paleArmorSummoned=true;assert.equal(draw('freya'),8);
 w.scene='ilnius_shrine';
 assert.equal(draw('freya'),0);assert.equal(draw('jason'),0);
});

test('enemy target diamonds clear the name and corners stay in one forecast column',()=>{
 const w=combatHarness();
 w.WhisperwoodCamp={combatHeight:id=>id==='whisper_giant'?126:undefined};
 for(const [id,count] of [['parnoneryx',1],['senara_balisse',1],['whisper_giant',1],['viggo',2],['heist_ranger',3],['heist_ranger',4],['heist_ranger',5]]){
  const enemies=Array.from({length:count},()=>({id,hp:2}));
  w.battle={kind:'audit',enemies,control:{mode:'enemy'}};
  const poses=enemies.map(w.battlePosition);
  for(let i=0;i<count;i++)for(const reduced of [false,true])for(const t of [0,Math.PI/8,3*Math.PI/8]){
   const v=poses[i],left=i?(poses[i-1].x+v.x)/2:230,right=i<count-1?(v.x+poses[i+1].x)/2:640;
   w.lines.length=0;w.reduce.matches=reduced;
   w.drawTargetBrackets(t,enemies[i]);
   assert.equal(w.lines.length,16);
   const corners=w.lines.slice(0,12),diamond=w.lines.slice(12);
   assert.ok(corners.every(([x,y])=>x-1>=left&&x+1<=right&&y>=v.y-v.height-2),id);
   assert.ok(diamond.every(([x,y])=>y>=1&&(y+3<v.y-v.height-35||x+3<v.x-54)),id);
   if(reduced)assert.equal(diamond[1][1],v.y-v.height-(v.height>=126?20:48));
  }
 }
});

test('Guapo keeps the Pezzack gloves inside the play area at windup, contact and recovery',()=>{
 const w=combatHarness(),actor={id:'guapo'},enemy={id:'western_star_boarder',hp:11};
 w.units=[actor,{id:'jamal'}];
 w.battle={kind:'western_star_pezzack_ambush',enemies:[enemy,{},{}]};
 w.unarmedWeapon=id=>id==='guapo'&&w.battle.kind==='western_star_pezzack_ambush';
 const v=w.battlePosition(actor),rows=w.pezzackPoses();
 const glove=[];w.ctx.fillRect=(...r)=>glove.push(r);
 w.battle.animation={actor,target:enemy,type:'attack',start:0,duration:600};
 for(const low of [false,true])for(const [ms,normal] of [[0,0],[180,0],[240,1],[372,1],[438,1],[480,2],[598,2]]){
  w.reduce.matches=low;w.performance.now=()=>ms;
  w.draws.length=glove.length=0;
  assert(w.drawCombatIdle(w.ctx,actor,v,ms/1000));
  const frame=rows[low?1:normal];
  assert.deepEqual(w.draws.map(d=>d.args.slice(0,4)),structuredClone(frame.pieces));
  assert.equal(glove.length,frame.glove.length);
  const {x,y}=w.draws[0];
  for(const [dx,dy,width,height] of [...glove,...w.draws.map(d=>d.args.slice(4))]){
   assert(x+dx>=0&&x+dx+width<640);
   assert(y+dy>180&&y+dy+height<=324);
  }
 }
 w.battle.animation.type='guard';assert.equal(w.pezzackFrame(actor),0);
 w.battle.animation=null;assert.equal(w.pezzackFrame(actor),2);
});

test('Cimri turns into her flank and braces for the Kuribu without a second standing figure',()=>{
 const w=combatHarness(),actor={id:'cimri'},target={id:'church_acolyte',hp:12};
 const cache=new Set();w.ctx.fillRect=()=>{};
 w.document={createElement:()=>{
  const cel={pixels:[],getContext:()=>({fillRect:(...r)=>cel.pixels.push(r)})};
  cache.add(cel);return cel;
 }};
 w.battle={kind:'church_entry',enemies:[target,{},{},{}],animation:{actor,target,type:'attack',start:0,duration:600}};
 const rows=w.cimriPoses();
 assert.equal(rows.length,4);
 const frame=(ms,expected)=>{
  w.performance.now=()=>ms;w.draws.length=0;
  const v=w.battlePosition(actor);
  assert.equal(w.cimriPose(actor,v).frame,expected);
  assert(w.drawCombatIdle(w.ctx,actor,v,ms/1000));
  assert.equal(w.draws.length,1);
  assert.equal(w.draws[0].src.pixels.length,rows[expected].length);
  assert.ok(w.draws[0].src.pixels.every(([x,y,n])=>x>=0&&x+n<=64&&y>=0&&y<64));
  const edge=Math.max(...rows[expected].map(([x,y,n])=>x+n));
  assert.ok(v.x+edge<w.battlePosition(target).x-45);
  assert.equal(Math.max(...rows[expected].map(r=>r[1])),-1);
 };
 for(const low of [false,true]){
  w.reduce.matches=low;
  for(const [ms,i] of [[40,0],[310,1],[372,1],[550,2]])frame(ms,low?1:i);
 }
 w.battle.kind='church_sanctuary';w.battle.enemies=[target,{},{}];
 w.battle.animation={actor:{id:'kuribu'},target:actor,type:'attack',start:0,duration:600};
 frame(0,3);
 w.reduce.matches=false;
 frame(0,0);frame(372,3);
 assert.equal(cache.size,4,'reuse each pose');
 assert.ok(w.ctx.x-16>194,'clear of PARALYZED');
});

test('paladin orders pose only the acting figure and keep the original contact timing',()=>{
 const w=combatHarness(),actor={id:'fastness_paladin',hp:26,intent:{move:'Sword cut'}},other={...actor};
 w.battle={kind:'barrow_guardians',enemies:[actor,other],animation:{actor,type:'attack',start:0,duration:600}};
 for(const [ms,cut,shield] of [[0,-1,-1],[60,0,-1],[168,0,2],[239,0,2],[240,1,2],[372,1,2],[485,1,2],[486,-1,-1]]){
  w.performance.now=()=>ms;
  for(const [move,expected] of [['Sword cut',cut],['Shield-led strike',shield]]){
   actor.intent.move=move;
   assert.equal(w.paladinFrame(actor),expected);
   assert.equal(w.paladinFrame(other),-1);
   w.reduce.matches=true;
   assert.equal(w.paladinFrame(actor),move==='Sword cut'?1:2);
   w.reduce.matches=false;
  }
 }
 const base={src:'paladin',maxHeight:442,frames:[{x:55,y:35,w:338,h:436,anchorX:264}]};
 w.COMBAT_IDLES={fastness_paladin:base};w.art.paladin={};
 const cels=[];
 w.document={createElement(){
  const c={drawImage(){},clearRect(){},fillRect(x,y,b,h){assert.ok(x>=0&&x+b<=128&&y>=0&&y+h<=128);}};
  cels.push(c);return {getContext:()=>c};
 }};
 for(const height of [96,104])for(const [ms,move] of [[128,'Sword cut'],[372,'Sword cut'],[372,'Shield-led strike']]){
  actor.intent.move=move;w.performance.now=()=>ms;
  for(let i=0;i<2;i++)assert.ok(w.drawCombatIdle(w.ctx,actor,{height,x:300,y:180},0));
  assert.equal(w.draws.at(-1).src,w.draws.at(-2).src,'cache each size and gesture');
 }
 assert.equal(cels.length,6);
 actor.hp=0;assert.equal(w.paladinFrame(actor),-1);
 actor.hp=26;w.battle.animation=null;assert.equal(w.paladinFrame(actor),-1);
});

test('the patrol holds three distinct stances and only the attacker follows through',()=>{
 const w=combatHarness(),guards=[0,1,2].map(()=>({id:'kantaria_guard',hp:24}));
 w.battle={kind:'kantaria_hall',enemies:[{id:'jalila',hp:55},...guards]};
 for(const t of [0,.7,1.4,2.1,5.4]){
  const poses=guards.map(u=>w.patrolPose(u,t));
  assert.deepEqual(poses.map(p=>p.frame),[0,3,1]);
  assert.ok(poses.some(p=>p.breath===0));
 }
 guards[0].hp=0;
 const actor=guards[1];
 w.battle.animation={actor,type:'attack',start:0,duration:600};
 for(const [t,frame] of [[0,1],[215,1],[216,2],[372,2],[449,2],[450,3],[600,3]]){
  w.performance.now=()=>t;
  assert.equal(w.patrolPose(actor,t/1000).frame,frame);
  assert.equal(w.patrolPose(guards[2],t/1000).frame,1);
 }
 w.reduce.matches=true;
 assert.equal(w.patrolPose(actor,0).frame,2);
 w.battle.animation=null;
 assert.equal(w.patrolPose(actor,.4).breath,0);
 const source={src:'guard',maxHeight:346,frames:[{x:45,y:106,w:293,h:334,anchorX:192}]};
 w.COMBAT_IDLES={kantaria_guard:source};w.art.guard={};
 const cels=[];
 w.document={createElement(){const c={drawImage(){},clearRect(){},fillRect(){}};cels.push(c);return {getContext:()=>c};}};
 const v={x:300,y:160,height:96};
 w.reduce.matches=false;
 for(const t of [0,.4,1.5])assert.ok(w.drawCombatIdle(w.ctx,actor,v,t));
 assert.equal(cels.length,1,'reuse the composite while breathing');
 assert.equal(w.draws.length,4);
 for(const d of [w.draws[0],w.draws[2],w.draws[3]])assert.equal(d.y+(d.args.length===2?d.args[1]+128:d.args.at(-3)+d.args.at(-1)),160);
});
