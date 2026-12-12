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
