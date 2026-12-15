'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const base=path.resolve(__dirname,'../..'),{createSession}=require(path.join(base,'test-node.cjs'));
const output=path.join(base,'build/geometry');
fs.mkdirSync(output,{recursive:true});
const inputNames=['runtime.js','build/campaign.js','render.js','dice-presentation.js','quest-marker.js','ambient-presentation.js','smoke-effects.js','spell-effects.js','combat-interface.js','player-interface.js','art-parity.js','journey-presentation.js','storage-interface.js','test-node.cjs','checks.js','tests/geometry/census.cjs','tests/geometry/census-observer.js'];
const inputs=inputNames.map(file=>({file,sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(base,file))).digest('hex')}));
const app=createSession(),starts=[],samples=[],issues=[],pictures=new Map();let actor=null,blits=[],recording=false,supportMode=false,supportBlits=[],supportRects=[],seen=new Set(),serial=0;
function image(name){
 if(pictures.has(name))return pictures.get(name);
 const b=fs.readFileSync(path.join(base,'dist/App/HellsVengeance/assets',name+'.bmp')),w=b.readInt32LE(18),signed=b.readInt32LE(22),h=Math.abs(signed),bits=b.readUInt16LE(28),offset=b.readUInt32LE(10),pitch=Math.ceil(w*bits/32)*4;
 if(![24,32].includes(bits)||b.readUInt32LE(30)!==0)throw Error('BMP format '+name);
 const result={w,h,pixel(x,y){if(x<0||x>=w||y<0||y>=h)return 0xff00ff;const p=offset+(signed>0?h-1-y:y)*pitch+x*(bits/8);return b[p]+b[p+1]*256+b[p+2]*65536;}};
 pictures.set(name,result);return result;
}
function collision(rect,call){
 const [name,dx,dy,sx,sy,w,h,alpha=255]=call.args;if(!alpha)return 0;
 const l=Math.max(rect.x,dx),r=Math.min(rect.x+rect.w,dx+w),t=Math.max(rect.y,dy),b=Math.min(rect.y+rect.h,dy+h);
 if(r<=l||b<=t)return 0;
 const pic=image(name);let count=0;
 for(let y=Math.ceil(t);y<b;y++)for(let x=Math.ceil(l);x<r;x++)if(pic.pixel(sx+(call.args[9]?w-1-(x-dx):x-dx),sy+y-dy)!==0xff00ff)count++;
 return count;
}
const originalBlit=app.context.Native.blit;
app.context.Native.blit=(...args)=>{originalBlit(...args);if(!recording)return;if(supportMode)supportBlits.push({actor:'source-support',args});else if(actor!==null)blits.push({actor,args});};
const originalText=app.context.Native.text;app.context.Native.text=(...args)=>{originalText(...args);if(recording&&supportMode&&String(args[2]).length)supportRects.push({type:'text',x:args[0],y:args[1],w:String(args[2]).length*11+5,h:20,text:String(args[2])});};
const originalCrop=app.context.Native.crop;app.context.Native.crop=(...args)=>{originalCrop(...args);if(recording&&supportMode&&(args[7]??255)&&args[5]>0&&args[6]>0)supportRects.push({type:'crop',x:args[1],y:args[2],w:args[5],h:args[6],args});};
app.context.Native.censusSupportStart=()=>{supportMode=true;};app.context.Native.censusSupportEnd=()=>{supportMode=false;actor=null;};
app.context.Native.censusActor=id=>{actor=id;};
app.context.Native.censusActorEnd=()=>{actor=null;};
app.context.Native.censusStart=raw=>{serial++;const start=JSON.parse(raw);start.serial=serial;starts.push(start);};
app.context.Native.censusShouldSample=(kind,key)=>{const full=serial+'|'+kind+'|'+key;if(seen.has(full))return false;seen.add(full);recording=true;blits=[];supportBlits=[];supportRects=[];return true;};
// Include the selection backing and the vertical ends on a low gauge.
function labelBounds(row){
 return row.side?{x:row.x-3,y:row.y-3,w:row.w+6,h:row.h+6}:{x:row.x-3,y:row.y-1,w:row.w+6,h:row.h+2};
}
const sidePositions=new Map();
app.context.Native.censusResult=raw=>{
 recording=false;const data=JSON.parse(raw),local=[];data.serial=serial;
 if(data.error)local.push({type:'layout',message:data.error});
 if(!data.pure)local.push({type:'mutation'});
 if(data.layouts&&data.positions.length<=3){
  const plan=JSON.stringify(data.layouts.map(r=>[r.name,r.x,r.y,r.w,r.h,r.bar]));
  if(!sidePositions.has(serial))sidePositions.set(serial,plan);
  if(plan!==sidePositions.get(serial))local.push({type:'side-label-moved',initial:sidePositions.get(serial),plan});
  if(data.layouts.some(row=>row.name!==row.fullName))local.push({type:'abbreviated-side-label'});
 }
 for(const [index,row]of (data.layouts||[]).entries()){
  if(row.side!==(data.positions.length<=3))local.push({type:'wrong-layout',index});
  const center=row.x+row.w/2,own=data.positions[index].x;
  for(const [other,position] of data.positions.entries()){
   if(other===index)continue;
   const margin=(Math.abs(center-position.x)-Math.abs(center-own))/2;
   if(margin<=0||data.positions.length===3&&margin<8)
    local.push({type:'association',index,other,center,own,otherX:position.x,margin,row});
  }
  if(row.x<8||row.x+row.w>632||row.y<(row.side?30:24)||row.y+row.h>172)local.push({type:'bounds',index,row});
  const rect=labelBounds(row);
  if(!row.side&&row.bar&&(row.bar.x<rect.x||row.bar.x+row.bar.w>rect.x+rect.w||row.bar.y+4>rect.y+rect.h))local.push({type:'dense-bar',index,row});
  if(!row.side&&row.fullName?.match(/\d+$/)&&!row.name.endsWith(row.fullName.match(/\d+$/)[0]))local.push({type:'opponent-number',index,row});
  for(const call of blits){const pixels=collision(rect,call);if(pixels)local.push({type:'sprite-overlap',label:index,actor:call.actor,pixels,call,rect});}
  for(const call of supportBlits){const pixels=collision(rect,call);if(pixels)local.push({type:'support-sprite-overlap',label:index,pixels,call,rect});}
  for(const support of supportRects){if(rect.x<support.x+support.w&&rect.x+rect.w>support.x&&rect.y<support.y+support.h&&rect.y+rect.h>support.y)local.push({type:'support-label-overlap',label:index,support,rect});}
  // Only one enemy is selected. Check its backing against the next readout, not a second hypothetical backing.
  for(let other=0;other<index;other++){const p=data.layouts[other];if(rect.x<p.x+p.w&&rect.x+rect.w>p.x&&rect.y<p.y+p.h&&rect.y+rect.h>p.y)local.push({type:'label-overlap',index,other});}
 }
 data.blits=blits.map(call=>({...call,args:call.args.slice()}));data.supports={blits:supportBlits.map(call=>({...call,args:call.args.slice()})),rects:supportRects.map(rect=>({...rect,...(rect.args?{args:rect.args.slice()}:{})}))};data.issues=local;samples.push(data);if(local.length)issues.push({serial,kind:data.kind,key:data.key,issues:local});
};
app.evaluate(fs.readFileSync(path.join(__dirname,'census-observer.js'),'utf8'));
(async()=>{
 let error=null;try{await app.run('runChecks()');}catch(e){error=e.stack||String(e);}
 const state=JSON.parse(app.evaluate('JSON.stringify({scene,mode,complete:!!quest.guapoBanquetComplete,errors,done:TestDone})'));
 const sparse=starts.filter(s=>s.count<=3),sampledSerials=new Set(samples.map(s=>s.serial));
 const summary={battleStarts:starts.length,sparseStarts:sparse.length,sparseKinds:new Set(sparse.map(s=>s.kind)).size,denseSamples:samples.filter(s=>s.positions.length>3).length,samples:samples.length,sampledStarts:sampledSerials.size,animationSamples:samples.filter(s=>s.animation).length,associationChecks:samples.reduce((count,sample)=>count+(sample.layouts?.length||0),0),supportSamples:samples.filter(sample=>sample.supports.blits.length||sample.supports.rects.length).length,supportSpriteCalls:samples.reduce((count,sample)=>count+sample.supports.blits.length,0),supportLabelRects:samples.reduce((count,sample)=>count+sample.supports.rects.length,0),supportSpritePairChecks:samples.reduce((count,sample)=>count+(sample.layouts?.length||0)*sample.supports.blits.length,0),supportLabelPairChecks:samples.reduce((count,sample)=>count+(sample.layouts?.length||0)*sample.supports.rects.length,0),sourceCountChanges:starts.filter(s=>samples.some(sample=>sample.serial===s.serial&&sample.positions.length!==s.count)).map(s=>({serial:s.serial,kind:s.kind,startCount:s.count,sampledCounts:[...new Set(samples.filter(sample=>sample.serial===s.serial).map(sample=>sample.layouts?.length))]})),issues:issues.length,missing:starts.filter(s=>!sampledSerials.has(s.serial)).map(s=>({serial:s.serial,kind:s.kind})),passes:app.logs.filter(s=>s.startsWith('PASS ')).length};
 const inputsUnchanged=inputs.every(row=>row.sha256===crypto.createHash('sha256').update(fs.readFileSync(path.join(base,row.file))).digest('hex'));
 const report={associationRule:'Strict nearest horizontal enemy center. Three-enemy labels must clear the midpoint by eight pixels.',scope:'Read-only whole recorded source/controller campaign; no added input, tick, quest, HP or formation writes. Geometry is sampled at naturally observed pause boundaries, including four animation phase buckets, and checked against independent actual drawCombatActor BMP pixels plus the source support draw callbacks, support blits and fixed support labels. Dice and spell effect passes are not treated as actors.',state,error,summary,inputs,inputsUnchanged,starts,issues,samples};
 fs.writeFileSync(path.join(output,'census.json'),JSON.stringify(report,null,2)+'\n');
 fs.writeFileSync(path.join(output,'census.log'),app.logs.join('\n')+'\n');
 console.log(JSON.stringify({state,error,summary,issues:issues.slice(0,6)},null,2));
 if(error||!inputsUnchanged||state.errors.length||!state.complete||issues.length||summary.missing.length)process.exitCode=1;
})();
