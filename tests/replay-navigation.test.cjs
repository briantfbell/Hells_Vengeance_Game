'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');

// Load the real campaign modules in order. Do not run the browser's animation
// loop, load any textures or access the player's storage.
function campaign(){
 const nodes={};
 const node=()=>({
  classList:{add(){},remove(){},toggle(){},contains(){return false;}},dataset:{},style:{},
  getContext:()=>({}),addEventListener(){},replaceChildren(){},setAttribute(){},
  focus(){},append(){},querySelector:node,querySelectorAll:()=>[]
 });
 const world={structuredClone,console,document:{documentElement:node(),body:node(),addEventListener(){},
  createElement:node,getElementById:id=>nodes[id]??=node(),querySelectorAll:()=>[],querySelector:node},
  addEventListener(){},localStorage:{getItem:()=>null},performance:{now:()=>0},
  matchMedia:()=>({matches:false}),setTimeout,clearTimeout};
 world.window=world;
 vm.createContext(world);
 for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
  const source=read(file);
  if(file==='art-test/chapter-engine.js'){
   const end=source.indexOf('installSectionReplay();');
   assert.ok(end>0);
   vm.runInContext(source.slice(0,end),world,{filename:file});
   break;
  }
  vm.runInContext(source,world,{filename:file});
 }
 return world;
}

function inspect(section){
 const checkpoint=replayCheckpoint(section);
 ({scene,quest,lead,hp,uses,potions,mendUses,progression,inventory}=SaveFiles.decode(SaveFiles.encode(checkpoint)));
 applyProgression();
 seedParty(checkpoint.position.x,checkpoint.position.y);
 updateObjective();
 const guide=QuestGuide.current(),targets=guide.targets??(guide.target?[guide.target]:[]);
 const errors=[];
 if(!guide.text||!targets.length)errors.push('Missing objective or marker');
 const occupied=new Set();
 for(const u of units){
  const tile=cell(u.x,u.y);
  if(!passable(...tile)||occupied.has(tile.join()))errors.push('Blocked spawn '+u.id+' at '+tile);
  occupied.add(tile.join());
 }
 // Walk the connected component and check the actual winner of nearest-point
 // selection. A reachable marker can still be masked by another prompt.
 const points=visiblePoints(),pending=new Set([...targets,...points].map(p=>p.id));
 const start=cell(units[0].x,units[0].y),queue=[start],seen=new Set([start.join()]);
 for(let i=0;i<queue.length&&pending.size;i++){
  const [gx,gy]=queue[i],x=gx*T+8,y=gy*T+8;
  if(points.some(p=>pending.has(p.id)&&interactionDistance(x,y,p)<INTERACTION_RADIUS)){
   pending.delete(nearPoint(x,y)?.id);
  }
  for(const [dx,dy] of Object.values(DIR)){
   const next=[gx+dx,gy+dy],key=next.join();
   if(seen.has(key))continue;
   seen.add(key);
   if(passable(...next))queue.push(next);
  }
 }
 if(pending.size)errors.push('Unreachable prompts '+[...pending].join(', '));
 return errors;
}

test('every recorded replay round-trips with a clear party formation, quest marker and selectable prompts',()=>{
 const world=campaign(),check=vm.runInContext('('+inspect+')',world),sections=world.replaySections();
 assert.ok(sections.length>=496);
 const errors=sections.flatMap(section=>{
  try{return check(section).map(e=>section.id+' · '+e);}
  catch(e){return [section.id+' · '+e.message];}
 });
 assert.deepEqual([...errors],[]);
});

test('Pezzack keeps El Guapo in front for the authored ambush even with J’Mal as the preferred leader',()=>{
 const world=campaign();
 const actual=vm.runInContext("lead='jamal';scene='western_star_pezzack';quest={chapter2:true,voyagePezzackDawn:true};seedParty(328,216);[lead,...units.map(u=>u.id)]",world);
 assert.deepEqual([...actual],['jamal','guapo','jamal']);
});
