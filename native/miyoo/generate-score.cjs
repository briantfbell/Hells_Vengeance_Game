'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),acorn=require('acorn');
const {pcm}=require('./generate-audio.cjs');
exports.generate=function(root,dest,out){
 const source=fs.readFileSync(path.join(root,'art-test/game-audio.js'),'utf8');let tick,cues;
 function walk(n){if(!n||typeof n!=='object')return;if(n.type==='FunctionDeclaration'&&n.id?.name==='tick')tick=n;if(n.type==='VariableDeclarator'&&n.id?.name==='cues')cues=n.init;for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);}
 walk(acorn.parse(source,{ecmaVersion:'latest'}));if(!tick||!cues)throw Error('Source score scheduler changed');
 const sequences=vm.runInNewContext('('+source.slice(cues.start,cues.end)+')'),plans={};
 const names=[...Object.keys(sequences).filter(k=>k!=='title'&&k!=='street'&&k!=='combat'),'combat-1','combat-2','combat-3','ambient'];
 for(const name of names){
  const notes=[],fighting=name.startsWith('combat-'),step=fighting?.32:.78;
  const sandbox={context:{state:'running',currentTime:0},document:{hidden:false},currentCue:()=>fighting?'combat':name,mode:fighting?'combat':name,battle:null,lastBattle:null,variant:fighting?+name.slice(-1)-1:0,beat:0,nextNote:0,failedCue:'',file:null,fileCue:'',window:{},settings:{muted:false},volume:()=>25,gains(){},musicGain:{},cues:sequences,tone:(midi,duration,gain,type,bus,when)=>notes.push({midi,duration,gain,type,when})};
  vm.createContext(sandbox);vm.runInContext(source.slice(tick.start,tick.end),sandbox);
  for(let i=0;i<24;i++){sandbox.context.currentTime=i*step;sandbox.tick();}
  const rendered=pcm(notes),length=Math.round(8*step*22050)*2,start=Math.round(8*step*22050)*2;
  const wav=Buffer.concat([rendered.subarray(0,44),rendered.subarray(44+start,44+start+length)]);wav.writeUInt32LE(wav.length-8,4);wav.writeUInt32LE(wav.length-44,40);
  fs.writeFileSync(path.join(dest,name+'.wav'),wav);plans[name]={step,periodSamples:length/2,notes:notes.filter(n=>n.when<step*8)};
 }
 fs.writeFileSync(path.join(out,'score-plans.json'),JSON.stringify(plans,null,2));
 fs.writeFileSync(path.join(out,'music-manifest.h'),'enum { MUSIC_COUNT='+ (7+names.length) +' };\nstatic const char *music_names[]={'+['title','selection','briefing','street','tavern','temple','silver-star-battle',...names].map(JSON.stringify).join(',')+'};\n');
 return names;
};
