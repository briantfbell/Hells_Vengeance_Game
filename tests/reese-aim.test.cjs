'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),vm=require('node:vm'),fs=require('node:fs');
function harness(){
 const read=file=>fs.readFileSync('art-test/'+file+'.js','utf8'),engine=read('chapter-engine');
 const part=(from,to)=>engine.slice(engine.indexOf('function '+from+'('),engine.indexOf(to));
 const g={save(){},restore(){},rotate(){},fillRect(){},translate(x,y){this.x=x;this.y=y;this.facing=1;},
  scale(s){this.facing=s;},drawImage(im,sx){this.frame=sx;}};
 const w={ctx:g,battle:null,units:[],hp:{reese:25},inventory:{equipped:{}},performance:{now:()=>0},reduce:{matches:false},
  CORE:['jamal','jason','reese','draymus'],art:{'reese-early-sheet-v1.png':true},activeUnit:()=>w.actor,
  unarmedWeapon:()=>false,battlefieldHeight:()=>368};
 w.window=w;vm.createContext(w);
 vm.runInContext(read('combat-art-frames')+'\n'+read('combat-art'),w);
 vm.runInContext(part('battlePosition','function healthBadge(')+part('actionPose','// Pixel rows instead')+
  part('spellSchool','// The contact flash peaks'),w);
 return w;
}
test('the draw, release and projectile use the same side of Reese for both bows',()=>{
 const w=harness(),g=w.ctx;
 for(const item of ['reese','silent_sentry'])for(const type of ['attack','special'])for(const outer of [false,true])for(const left of [true,false]){
  w.units=(outer?['jamal','guapo','reese']:w.CORE).map(id=>({id}));
  w.actor=w.units[2];w.inventory.equipped.reese=item;
  const enemies=Array.from({length:5},()=>({id:'heist_ranger',hp:12})),target=left?enemies[0]:enemies[4];
  w.battle={kind:'armory_heist',enemies,animation:{actor:w.actor,target,type,start:0,duration:1000,hit:true}};
  const v=w.battlePosition(w.actor),dest=w.battlePosition(target);
  for(const [ms,frame]of [[120,172],[300,470],[381,759],[500,759],[620,759]]){
   w.performance.now=()=>ms;
   assert(w.drawCombatIdle(g,w.actor,v,0));
   assert.equal(g.frame,frame);assert.equal(g.facing,left?-1:1);
   if(ms<=380)continue;
   const startX=g.x+g.facing*36,startY=g.y-89,p=(ms-380)/240;
   w.renderAction();
   assert(Math.abs(g.x-(startX+p*(dest.x-startX)))<1e-6,'horizontal flight');
   assert(Math.abs(g.y-(startY+p*(dest.y-dest.height*.55-startY)))<1e-6,'vertical flight');
  }
 }
 w.reduce.matches=true;
 w.drawCombatIdle(g,w.actor,w.battlePosition(w.actor),0);
 assert.equal(g.frame,759,'reduced motion avoids a second nocked arrow');
});
