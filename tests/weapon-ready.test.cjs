const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
test('upgraded weapon ready poses move, preserve their attack frame, and stop when downed or reduced motion is enabled',()=>{
 let time=0;const w={window:null,CORE:['freya','jamal','jason'],COMBAT_IDLES:{},LORE_CAST:{},reduce:{matches:false},hp:{freya:20,jason:20,jamal:20},inventory:{equipped:{freya:'naginata',jason:'lucerne',jamal:'kukri'}},performance:{now:()=>time*1000},Handheld:{time:t=>t},art:{'church-weapons-packed-v1.png':{}},actionPose:()=>({dx:0,dy:0,tilt:0}),battle:{}};w.window=w;vm.createContext(w);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../art-test/church-cast.js'),'utf8').match(/window\.CHURCH_WEAPON_FRAMES=.*;/)[0],w);vm.runInContext(fs.readFileSync(path.join(__dirname,'../art-test/combat-art.js'),'utf8'),w);
 const capture=id=>{const calls=[];const g={save(){},restore(){},translate(...v){calls.push(['translate',...v]);},rotate(v){calls.push(['rotate',v]);},drawImage(...v){calls.push(['frame',...v.slice(1,5)]);}};assert(w.CombatArt.actor(g,{id},{x:200,y:300,height:110}));return {calls,alpha:g.globalAlpha};};
 for(const id of ['freya','jason','jamal']){time=0;const a=capture(id);time=.65;const b=capture(id);time=1.7;const c=capture(id);assert(new Set([a,b,c].map(x=>JSON.stringify(x.calls))).size>1);assert.deepEqual(a.calls.at(-1),b.calls.at(-1));w.hp[id]=0;const down=capture(id);assert.equal(down.alpha,.25);time=2.4;assert.deepEqual(capture(id).calls,down.calls);w.hp[id]=20;}
 w.reduce.matches=true;time=0;const a=capture('freya');time=1;assert.deepEqual(capture('freya').calls,a.calls);
 const actor={id:'freya'};w.battle.animation={actor,type:'attack',start:0,duration:1000};const g={save(){},restore(){},translate(){},rotate(){},drawImage(...v){this.frame=v[1];}};w.reduce.matches=false;time=.1;w.CombatArt.actor(g,actor,{x:200,y:300,height:110});assert.equal(g.frame,w.CHURCH_WEAPON_FRAMES.freya.frames[0].x);
});
test('Jason and Draymus aim ordinary and scripted spells, keeping equipped stances',()=>{
 let time=0;
 const actor={id:'jason'},target={x:275};
 const w={window:null,CORE:['jason'],hp:{jason:20},inventory:{equipped:{jason:'lucerne'}},
  reduce:{matches:false},performance:{now:()=>time},battle:{},battlePosition:u=>u,
  actionPose:()=>({dx:0,dy:0,tilt:0}),art:{'church-weapons-packed-v1.png':'lucerne','cast-party-v1.png':'spell'}};
 w.window=w;vm.createContext(w);
 const script=name=>fs.readFileSync(path.join(__dirname,'../art-test',name+'.js'),'utf8');
 vm.runInContext(script('church-cast').match(/window\.CHURCH_WEAPON_FRAMES=.*;/)[0],w);
 vm.runInContext(script('combat-art-frames'),w);vm.runInContext(script('combat-art'),w);
 let tilt;
 function frame(at,faceLeft=false){
  time=at;tilt=0;
  const g={save(){},restore(){},translate(){},rotate(angle){tilt=angle;},scale(x){this.left=x===-1;},drawImage(src,x){this.pose=[src,x,!!this.left];}};
  assert(w.CombatArt.actor(g,actor,{x:faceLeft?580:266,y:322,height:110,faceLeft}));
  return g.pose;
 }
 for(const type of ['special','mend','dismissal','purge']){
  w.battle.animation={actor,target,type,start:0,duration:1000};
  target.x=275;w.inventory.equipped.jason='lucerne';
  assert.deepEqual(frame(120),['spell',0,false]);
  assert.deepEqual(frame(400),['spell',512,false]);
  target.x=100;
  assert.deepEqual(frame(120),['spell',0,true]);
  assert.deepEqual(frame(400),['spell',512,true]);
  assert.deepEqual(frame(620),['lucerne',w.CHURCH_WEAPON_FRAMES.jason.frames[2].x,false]);
  w.reduce.matches=true;
  assert.deepEqual(frame(900),['spell',512,true]);
  w.reduce.matches=false;w.inventory.equipped.jason='jason';
  assert.deepEqual(frame(720),['spell',1024,false]);
 }
 w.battle.animation={actor,target:actor,type:'mend',start:0,duration:1000};
 assert.deepEqual(frame(400),['spell',512,false]);
 actor.id='draymus';w.hp.draymus=20;w.inventory.equipped.draymus='draymus';
 w.battle.animation={actor,target,type:'special',start:0,duration:1000};
 assert.deepEqual(frame(120),['spell',0,false]);
 assert.deepEqual(frame(400),['spell',512,true]);
 assert.deepEqual(frame(620),['spell',1024,false]);
 w.reduce.matches=true;
 assert.deepEqual(frame(900),['spell',512,true]);
 w.reduce.matches=false;target.x=275;
 assert.deepEqual(frame(400),['spell',512,false]);
 // At the right edge Draymus already faces inwards while at rest.
 w.actionPose=()=>({dx:0,dy:-5,tilt:.08});
 assert.deepEqual(frame(400,true),['spell',512,true]);
 assert.equal(tilt,.08);
 target.x=590;
 assert.deepEqual(frame(120,true),['spell',0,true]);
 assert.deepEqual(frame(400,true),['spell',512,false]);
 assert.equal(tilt,0);
 assert.deepEqual(frame(620,true),['spell',1024,true]);
});
