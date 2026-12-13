'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{createRequire}=require('node:module'),crypto=require('node:crypto'),zlib=require('node:zlib');
const base=path.resolve(__dirname,'..'),root=path.resolve(base,'../..'),requireHere=createRequire(path.join(base,'generate.cjs')),parity=require('../parity-assets.cjs'),{createSession}=require('../test-node.cjs');
function capture(){const source=fs.readFileSync(path.join(base,'generate.cjs'),'utf8'),stop=source.indexOf('nativeArt.musicCues=');assert.ok(stop>0);const host={structuredClone,__dirname:base,console:{log(){}},require:id=>id==='node:fs'?{...fs,mkdirSync(){},writeFileSync(){}}:id==='./parity-assets.cjs'?{extend:()=>''}:requireHere(id)};vm.runInNewContext(source.slice(0,stop)+'\nglobalThis.result={sandbox,assets,nativeArt};',host,{filename:'read-only-parity-asset-capture'});return host.result;}
const bundle=capture();parity.extend(root,bundle.sandbox,bundle.assets,bundle.nativeArt);const meta=bundle.nativeArt.parityArt;
function session(file='checkpoint-chapter6-v8.json'){const a=createSession({primary:fs.readFileSync(path.join(__dirname,'fixtures',file),'utf8')});a.context.parityRevision=meta;a.evaluate('NATIVE_ART.parityArt=parityRevision');a.evaluate(fs.readFileSync(path.join(base,'art-parity.js'),'utf8'));a.evaluate('resume();let artParitySeed=48278;Math.random=()=>{artParitySeed=artParitySeed*16807%2147483647;return(artParitySeed-1)/2147483646;};');return a;}
function draw(a,expression){const before=a.evaluate('JSON.stringify(capture())');a.evaluate('Native.scope();globalThis.parityHandled='+expression);assert.equal(a.evaluate('JSON.stringify(capture())'),before,'painting never changes checkpoint state');return structuredClone(a.drawing());}
function bmp(file){const b=fs.readFileSync(file),width=b.readInt32LE(18),signedHeight=b.readInt32LE(22),height=Math.abs(signedHeight),bits=b.readUInt16LE(28),stride=Math.ceil(width*bits/32)*4,start=b.readUInt32LE(10);assert.ok(bits===24||bits===32);return{width,height,pixel(x,y){const i=start+(signedHeight>0?height-1-y:y)*stride+x*bits/8;return b[i+2]<<16|b[i+1]<<8|b[i];}};}


function pngAlpha(file){
 const b=fs.readFileSync(file),w=b.readUInt32BE(16),h=b.readUInt32BE(20);assert.equal(b[24],8);assert.equal(b[25],6);assert.equal(b[28],0);const chunks=[];for(let p=8;p<b.length;){const n=b.readUInt32BE(p),type=b.subarray(p+4,p+8).toString();if(type==='IDAT')chunks.push(b.subarray(p+8,p+8+n));p+=n+12;if(type==='IEND')break;}
 const data=zlib.inflateSync(Buffer.concat(chunks)),out=new Uint8Array(w*h),paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;};
 for(let y=0;y<h;y++){const row=y*(w*4+1),filter=data[row];for(let x=0;x<w;x++){const left=x?out[y*w+x-1]:0,up=y?out[(y-1)*w+x]:0,corner=x&&y?out[(y-1)*w+x-1]:0,value=data[row+1+x*4+3];assert.ok(filter<=4);out[y*w+x]=(value+(filter===1?left:filter===2?up:filter===3?Math.floor((left+up)/2):filter===4?paeth(left,up,corner):0))&255;}}
 return{w,h,opaque(x,y){const sx=Math.floor((x+.5)*w/640),sy=Math.floor((y+.5)*h/400);for(let yy=sy-2;yy<=sy+2;yy++)for(let xx=sx-2;xx<=sx+2;xx++)if(xx<0||yy<0||xx>=w||yy>=h||out[yy*w+xx]<250)return false;return true;}};
}

test('the Ash House guardian faces the arriving company in all three world frames',()=>{
 const guardian=bundle.nativeArt.npcs.krenshar,atlas=bundle.assets.extraAtlases.find(a=>a.name===guardian.atlas);
 const frames=atlas.entries.filter(e=>e.dy===guardian.row*64&&e.dx<192);
 assert.equal(frames.length,3);
 for(const [i,e]of frames.entries()){
  assert.equal(e.flip,true);assert.equal(e.height,35);assert.equal(e.size,64);
  assert.equal(e.anchorX,bundle.sandbox.COMBAT_IDLES.krenshar.frames[i].anchorX);
 }
 const model=bundle.sandbox.COMBAT_IDLES.krenshar;
 const web={window:{},scene:'ash_house',LORE_CREATURE_IDLES:{krenshar:model},reduce:{},art:{[model.src]:{}}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'art-test/presentation-polish.js'),'utf8'),web);
 const a=session('checkpoint-chapter2-v5.json');
 for(const reduced of [false,true]){
  const transforms=[];
  web.reduce.matches=reduced;
  web.window.PresentationPolish.world({save(){},restore(){},drawImage(){},translate(x,y){transforms.push([x,y]);},scale(x,y){transforms.push([x,y]);}},.8);
  assert.deepEqual(transforms,[[230,280],[-1,1]]);
  a.evaluate('reduce.matches='+reduced+";Native.scope();drawChapterNPC(campaignNPCs().find(u=>u.id==='krenshar'))");
  const call=a.drawing().find(c=>c.op==='blit'&&c.args[0]===guardian.atlas);
  assert.equal(call.args[1]+32,230);assert.equal(call.args[2]+64,320);
  assert.equal(a.evaluate("campaignNPCs().find(u=>u.id==='krenshar').x"),240);
 }
});

test('parity metadata reuses bounded source church weapon crops, unarmed movement and a dedicated fallen Viggo frame',()=>{
 const source=fs.readFileSync(path.join(root,'art-test/church-cast.js'),'utf8');assert.equal(meta.sources['church-cast.js'],crypto.createHash('sha256').update(source).digest('hex'));
 for(const id of ['freya','jason','jamal'])for(const [height,bank]of Object.entries(meta.churchWeapons[id])){
  assert.ok(['110','145'].includes(height));assert.equal(bank.cell,192);const atlas=bundle.assets.extraAtlases.find(a=>a.name===bank.atlas),model=bundle.sandbox.CHURCH_WEAPON_FRAMES[id];
  for(let i=0;i<3;i++){const e=atlas.entries[bank.row*3+i],f=model.frames[i];for(const key of ['x','y','w','h','anchorX','anchorY'])assert.equal(e[key],f[key]);assert.equal(e.src,model.src);assert.equal(e.height,+height);assert.equal(e.basis,model.maxHeight);assert.equal(e.anchorBottom,true);assert.ok(bank.bounds[i].left<96&&bank.bounds[i].right<96);}
 }
 assert.equal(meta.maxAdditionalCombatBytes,1894272);assert.equal(meta.maxAdditionalWorldBytes,16384);
 const m=meta.unarmed,unarmed=bundle.assets.extraAtlases.find(a=>a.name===m.atlas);
 assert.deepEqual([unarmed.w,unarmed.h],[3*m.w,m.h]);
 assert.equal(unarmed.entries.length,5);
 for(const [i,frame] of bundle.sandbox.pezzackPoses().entries()){
  const pieces=unarmed.entries.filter(e=>e.dx===i*m.w);
  assert.deepEqual(pieces.map(f=>[f.x,f.y,f.w,f.h]),structuredClone(frame.pieces));
  assert(pieces.every(f=>f.src==='attack-party-v1.png'&&f.anchorBottom&&f.height===110));
  const glove=unarmed.stitches.filter(([x])=>Math.floor(x/m.w)===i);
  assert.equal(glove.length,frame.glove.length);
  assert(glove.every(([x,y,n])=>x>i*m.w&&x+n<(i+1)*m.w&&y>0&&y<m.h));
 }
 const corpse=bundle.assets.extraAtlases.find(a=>a.name===meta.viggoWorld.atlas).entries[0];assert.equal(corpse.src,'fallen-company-v1.png');assert.equal(corpse.height,54);assert.equal(corpse.rotate,undefined);assert.equal(corpse.centered,true);
 const down=bundle.assets.combat.find(e=>e.dx===256&&e.dy===1024);assert.equal(down.src,corpse.src);assert.equal(down.x,corpse.x);assert.equal(down.y,corpse.y);assert.equal(down.height,80);assert.equal(down.rotate,undefined);
 const gate=bundle.assets.nativeGatePatch;assert.equal(gate.sourceWidth,1586);assert.equal(gate.sourceHeight,992);assert.deepEqual(gate.polygon,[[415,235],[430,211],[456,190],[488,176],[519,182],[544,197],[567,221],[584,245],[584,365],[415,393]]);assert.equal(gate.base,bundle.assets.maps.longacre_jail);
 assert.deepEqual(bundle.assets.spriteCleanRects['attack-party-v1.png']['0,724,362,362'],[{x:147,y:360,w:7,h:2}]);assert.throws(()=>parity.extend(root,bundle.sandbox,bundle.assets,bundle.nativeArt),/already installed/);
});

test('actual church loadout uses the original three weapon banks for attacks and retains casting/source priorities',async()=>{
 const a=session();for(const id of ['churchArcRoad','missingRemains','followChurchTracks','breachChurch','entryFight'])await a.run('chapterInteract('+JSON.stringify(id)+')');
 assert.equal(a.evaluate('battle.kind'),'church_entry');const actions={};a.context.recordParity=(id,calls)=>{actions[id]=structuredClone(a.drawing());};
 a.evaluate(`const parityPause=pause;pause=async()=>{await parityPause();const a=battle?.animation;if(a?.type==='attack'&&['freya','jason','jamal'].includes(a.actor.id)&&actionPhase(a)>.4&&!globalThis.paritySeen.has(a.actor.id)){const before=JSON.stringify(capture());Native.scope();if(!NativeArtParity.actor(a.actor))throw Error('Unrendered source weapon');if(JSON.stringify(capture())!==before)throw Error('Render state changed');globalThis.recordParity(a.actor.id);globalThis.paritySeen.add(a.actor.id);}};globalThis.paritySeen=new Set();`);
 await a.run(`(async()=>{if(battle.reveal)await key(4);for(let i=0;i<45&&battle&&paritySeen.size<3;i++){const actor=activeUnit();await chooseAction(actor&&['freya','jason','jamal'].includes(actor.id)&&!paritySeen.has(actor.id)?'attack':'guard');}})()`);
 assert.deepEqual(Object.keys(actions).sort(),['freya','jamal','jason']);for(const [id,calls]of Object.entries(actions)){const b=calls.find(c=>c.op==='blit');assert.equal(b.args[0],meta.churchWeapons[id][110].atlas);assert.equal(b.args[4],meta.churchWeapons[id][110].row*192);assert.equal(b.args[3],192);}
 a.evaluate("const caster=units.find(u=>u.id==='jason');battle.animation={actor:caster,type:'special',hit:true,start:performance.now()-390,duration:780};");assert.deepEqual(draw(a,"NativeArtParity.actor(units.find(u=>u.id==='jason'))"),[]);assert.equal(a.evaluate('parityHandled'),false,'original casting path remains available');
 a.evaluate('battle.animation=null;reduce.matches=true');const still=draw(a,"NativeArtParity.actor(units.find(u=>u.id==='freya'))");a.evaluate('Port.tick(.7)');assert.deepEqual(draw(a,"NativeArtParity.actor(units.find(u=>u.id==='freya'))"),still,'reduced weapon idle has one stable pose');assert.equal(a.evaluate('errors.length'),0);
});

test('all three actual enlarged encounters select the enlarged naginata without overriding later armor or source casts',async()=>{
 const a=session(),captured={};a.context.Native.snapshot=name=>{if(['church-hall-combat','church-sanctuary-combat','church-allamar-combat'].includes(name)){a.evaluate('Native.scope();NativeArtParity.actor(units.find(u=>u.id==="freya"))');captured[name]=structuredClone(a.drawing());}};await a.run('runChapterSevenChecks()');
 assert.equal(Object.keys(captured).length,3);for(const calls of Object.values(captured))assert.equal(calls.find(d=>d.op==='blit').args[0],meta.churchWeapons.freya[145].atlas);assert.equal(a.evaluate('quest.chapter7Complete'),true);
 a.evaluate("battle={kind:'church_hall',enemies:[],animation:null};const parityOriginalPlate=EgorianExecution.freyaCombat;EgorianExecution.freyaCombat=()=>({src:'source-plate'});");assert.deepEqual(draw(a,"NativeArtParity.actor(units.find(u=>u.id==='freya'))"),[]);a.evaluate('EgorianExecution.freyaCombat=parityOriginalPlate');
});

test('unarmed Guapo and fallen fallback retain their source appearance without modifying damage, HP or bespoke prone models',async()=>{
 const a=session('checkpoint-v2.json');await a.run(`(async()=>{await chapterInteract('nextChapter');for(const id of ['voyage','voyageSellInstruments','voyageDisguiseBlade','voyageRest'])await chapterInteract(id);await chapterInteract('voyagePezzackAmbush');})()`);
 assert.equal(a.evaluate('battle.kind'),'western_star_pezzack_ambush');assert.equal(a.evaluate("unarmedWeapon('guapo').dmg.join(',')"),'1,3,2');
 const guapo=draw(a,"NativeArtParity.actor(units.find(u=>u.id==='guapo'))");assert.equal(guapo.find(d=>d.op==='blit').args[0],meta.unarmed.atlas);assert.ok(!guapo.some(d=>d.op==='blit'&&['combatants','actions'].includes(d.args[0])));
 a.evaluate("const fallen={id:'church_acolyte',hp:0};battle.enemies=[fallen];");const dead=draw(a,"NativeArtParity.fallen(battle.enemies[0],NATIVE_ART.enemies.church_acolyte)");assert.equal(dead.length,1);assert.equal(dead[0].op,'blit');assert.equal(dead[0].args[7],64);assert.equal(a.evaluate('parityHandled'),true);
 assert.deepEqual(draw(a,"NativeArtParity.fallen(battle.enemies[0],{...NATIVE_ART.enemies.church_acolyte,proneRow:4})"),[]);assert.equal(a.evaluate('parityHandled'),false);
 a.evaluate("battle.enemies=[{id:'viggo',hp:0}]");const baseDead=draw(a,"NativeArtParity.fallen(battle.enemies[0],undefined)");assert.equal(baseDead[0].args[0],'combatants');assert.deepEqual(baseDead[0].args.slice(3,5),[256,1024]);assert.equal(baseDead[0].args[7],64);
 const viggo=draw(a,"NativeArtParity.world({id:'viggo',x:312,y:136,hp:0})");assert.deepEqual(viggo[0].args,[meta.viggoWorld.atlas,253,144,0,0,64,64,166]);assert.deepEqual(draw(a,"NativeArtParity.world({id:'viggo',x:312,y:136,hp:10})"),[]);
});

test('prepared open-gate maps preserve the original courtyard and source sprite cleanup clears the nine observed stray pixels',t=>{
 const assetRoot=process.env.HV_PARITY_TEST_ASSET_DIR||path.join(base,'dist/App/HellsVengeance/assets'),manifestPath=process.env.HV_PARITY_TEST_ASSET_DIR?path.join(path.dirname(assetRoot),'assets.json'):path.join(base,'build/assets.json');
 const manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));if(!manifest.nativeGatePatch||!manifest.spriteCleanup){t.skip('Parity assets have not been generated/prepared yet');return;}
 const closed=bmp(path.join(assetRoot,'longacre_jail.bmp')),alpha=pngAlpha(path.join(root,'art-test',manifest.nativeGatePatch.base));
 // The gate scene deliberately uses a bluer clear color than longacre_jail.
 // Compare near-opaque source-floor/building pixels, excluding alpha edges,
 // so that the original background tint is preserved rather than misdiagnosed.
 for(const name of ['gate_watch','escape_jail','gramel_gate']){const open=bmp(path.join(assetRoot,name+'.bmp'));let inside=0,outside=0;for(let y=0;y<400;y++)for(let x=0;x<640;x++){if(x>=160&&x<=240&&y>=65&&y<=165){if(open.pixel(x,y)!==closed.pixel(x,y))inside++;}else if(alpha.opaque(x,y)){const actual=open.pixel(x,y),expected=closed.pixel(x,y);for(const shift of [0,8,16])assert.ok(Math.abs((actual>>shift&255)-(expected>>shift&255))<=1,'near-opaque courtyard retained outside original gateway '+name+' '+x+','+y);outside++;}}assert.ok(inside>500&&outside>80000,name+' inside='+inside+' opaque outside='+outside);} 
 for(const [atlas,x,y]of [['actions',55,510],['chapter-4-world',98,62],['chapter-4-world',149,62],['chapter-4-combat',196,125],['chapter-4-combat',197,126],['chapter-4-combat',299,126],['chapter-4-combat',300,126],['chapter-7-combat',312,894],['chapter-7-combat',313,894]])assert.equal(bmp(path.join(assetRoot,atlas+'.bmp')).pixel(x,y),0xff00ff,'authored cleanup removes observed stray pixel '+atlas+' '+x+','+y);
});

test('Guapo raises his glove and follows through at Pezzack, with one steady contact when motion is reduced',async()=>{
 const a=session('checkpoint-v2.json');
 await a.run("(async()=>{for(const id of ['nextChapter','voyage','voyageSellInstruments','voyageDisguiseBlade','voyageRest','voyagePezzackAmbush'])await chapterInteract(id);})()");
 const m=meta.unarmed;
 a.evaluate("const pugilist=units.find(u=>u.id==='guapo');battle.animation={actor:pugilist,target:battle.enemies[0],type:'attack',duration:600}");
 for(const reduced of [false,true]){
  const positions=new Set();
  for(const [fraction,expected] of [[0,0],[.3,0],[.5,1],[.62,1],[.7,1],[.84,2],[1,2]]){
   a.evaluate("reduce.matches="+reduced+";battle.animation.start=performance.now()-600*"+fraction);
   const calls=draw(a,'NativeArtParity.actor(pugilist)');
   assert.equal(calls.length,1);
   const [atlas,x,y,sx,sy,w,h]=calls[0].args;
   assert.deepEqual([atlas,sx,sy,w,h],[m.atlas,(reduced?1:expected)*m.w,0,m.w,m.h]);
   assert(x>=0&&x+w<=640&&y>140&&y+h<=283);
   positions.add([x,y].join('/'));
  }
  if(reduced)assert.equal(positions.size,1);
  else assert(positions.size>1);
 }
 a.evaluate("battle.animation=null;battle.kind='western_star_boarding'");
 assert.deepEqual(draw(a,'NativeArtParity.actor(pugilist)'),[]);
});

test('Cimri keeps her face and silhouette in the two Chapter 8 rescue scenes',()=>{
 const source=bundle.nativeArt.npcs.cimri,scenes=bundle.nativeArt.npcScenes;
 const sheets=id=>bmp(path.join(base,'dist/App/HellsVengeance/assets',id+'.bmp'));
 const old=sheets(source.proneAtlas),rescue=scenes.burning_jail.cimri,trim=sheets(rescue.proneTrim);
 assert.equal(source.proneAtlas,'chapter-6-world');
 assert.deepEqual([trim.width,trim.height,rescue.proneRow,rescue.proneShiftX],[64,64,source.proneRow,source.proneShiftX]);
 assert.deepEqual(Object.keys(scenes).filter(s=>scenes[s].cimri?.proneTrim===rescue.proneTrim).sort(),['burning_jail','heist_aftermath']);
 const pixels=new Map();
 for(const [x,y,w,ink] of bundle.sandbox.cimriRescueTrim()){
  for(let i=0;i<w;i++)pixels.set((23+y)*64+5+x+i,parseInt(ink.slice(1),16));
 }
 assert.equal(pixels.size,119);
 for(let y=0;y<64;y++)for(let x=0;x<64;x++){
  const original=old.pixel(x,y+source.proneRow*64),colour=trim.pixel(x,y);
  assert.equal(colour,pixels.get(64*y+x)??0xff00ff);
  if(colour!==0xff00ff){
   assert.notEqual(original,0xff00ff,'no change to the outline');
   assert.ok(x>=24,'head and shoulders stay untouched');
  }
 }
 const a=session('checkpoint-chapter7-v9.json');
 for(const id of ['burning_jail','heist_aftermath','escape_jail'])for(const prone of [false,true]){
  a.evaluate("scene='"+id+"';Native.scope('world');drawChapterNPC({id:'cimri',x:408,y:216,pose:"+(prone?"'prone'":"null")+"})");
  const bodies=a.drawing().filter(d=>d.op==='blit').map(d=>d.args);
  const covered=prone&&id!=='escape_jail';
  assert.equal(bodies[0][0],prone?source.proneAtlas:source.atlas);
  assert.equal(bodies.length,covered?2:1);
  if(covered)assert.deepEqual(bodies[1],[rescue.proneTrim,...bodies[0].slice(1,3),0,0,64,64,255]);
 }
});

test('Reclamation gestures match every desktop run and use each chapter’s original silhouette',()=>{
 const {paladinLayer,paladinStamps}=bundle.sandbox;
 const atlas='reclamation-combat-poses',sheet=bmp(path.join(base,'dist/App/HellsVengeance/assets',atlas+'.bmp'));
 assert.deepEqual([sheet.width,sheet.height],[100,136]);
 const poses=paladinStamps();
 assert.equal(poses.length,3);
 const a=session('checkpoint-chapter56-v58.json');
 a.evaluate("battle={enemies:[{id:'fastness_paladin',hp:26}]};reduce.matches=false;");
 const actor=()=>draw(a,'drawCombatActor(battle.enemies[0])').filter(d=>d.op==='blit').map(d=>d.args);
 for(const [kind,height,source,sy] of [['barrow_guardians',110,'chapter-15-combat-128',0],['dinyar_watch',104,'chapter-64-combat-128',68]]){
  const px=n=>Math.round(n*height/110);
  a.evaluate("battle.kind='"+kind+"'");
  for(const [i,rows] of poses.entries()){
   const layer=paladinLayer(i),expected=new Map();
   for(const [x,y,w,colour] of rows){
    if(px(y)===px(y+1))continue;
    for(let u=px(x);u<px(x+w);u++){
     const col=u-px(layer.x),line=px(y)-px(layer.y);
     assert.ok(col>=0&&col<layer.w&&line>=0&&line<68);
     expected.set(layer.w*line+col,parseInt(colour.slice(1),16));
    }
   }
   for(let y=0;y<68;y++)for(let x=0;x<layer.w;x++)
    assert.equal(sheet.pixel(layer.sx+x,sy+y),expected.get(layer.w*y+x)??0xff00ff);
   a.evaluate("battle.enemies[0].intent={move:'"+(i===2?'Shield-led strike':'Sword cut')+"'};battle.animation={actor:battle.enemies[0],target:units[0],type:'attack',duration:600,start:performance.now()-"+(i===0?130:372)+"}");
   const body=actor(),stamp=body.pop();
   assert.equal(stamp[0],atlas);
   assert.deepEqual(stamp.slice(3,7),[layer.sx,sy,layer.w,68]);
   let top=0;
   for(const [src,x,y,sx,v,w,h] of body){
    assert.equal(src,source);assert.ok(sx>=0&&sx+w<=128);
    assert.equal(v,top);top+=h;
    assert.equal(stamp[1]-px(layer.x),x+64-sx);
    assert.equal(stamp[2]-px(layer.y),y+127-v);
   }
   assert.equal(top,128,'no gap to the original boots');
  }
  a.evaluate("battle.enemies[0].hp=0");
  assert.equal(actor()[0][0],'fallen-defenders');
  a.evaluate("battle.enemies[0].hp=26;battle.animation=null");
  assert.deepEqual(actor().map(v=>v[0]),[source]);
 }
 // The nearest edge of the right-hand readout is tightest at the
 // last instant of the windup against the opposite end of the party.
 a.evaluate("scene='barrow_grove';battle={kind:'barrow_guardians',enemies:[{id:'barrow_druid',name:'Druid',max:32,hp:32},...[1,2].map(n=>({id:'fastness_paladin',name:'Paladin '+n,max:26,hp:26,intent:{move:'Sword cut'}}))]};battle.animation={actor:battle.enemies[2],target:units[0],type:'attack',duration:600,start:performance.now()-239}");
 const labels=a.evaluate('enemyLabelLayouts()');
 const stamp=draw(a,'drawCombatActor(battle.enemies[2])').find(d=>d.op==='blit'&&d.args[0]===atlas).args;
 const [,x,y,sx,sy,w,h]=stamp;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  if(sheet.pixel(sx+i,sy+j)===0xff00ff)continue;
  for(const row of labels)assert.ok(x+i<row.x-3||x+i>=row.x+row.w+3||y+j<row.y-3||y+j>=row.y+row.h+3);
 }
});

test('patrol rests, planted feet, sleeve pixels and strike stay independent of the church row',()=>{
 const {nativeArt,sandbox}=bundle,id='kantaria_guard',m=nativeArt.enemies[id];
 assert.deepEqual(Array.from(nativeArt.idleCycles.church_acolyte),[0,1,0,2]);
 assert.deepEqual(Array.from(nativeArt.npcs[id].cycle),[0]);
 for(const model of [m,...Object.values(nativeArt.enemyKinds).map(k=>k[id]).filter(Boolean)])assert.equal(model.cell,128);
 const sleeve=bmp(path.join(base,'dist/App/HellsVengeance/assets/patrol-sleeve.bmp'));
 assert.deepEqual([sleeve.width,sleeve.height],[40,44]);
 const expected=new Map();
 for(const [x,y,w,ink] of sandbox.patrolSleeve()){
  for(let i=0;i<w;i++)expected.set((63+y)*40+52+x+i,parseInt(ink.slice(1),16));
 }
 for(let y=0;y<44;y++)for(let x=0;x<40;x++)assert.equal(sleeve.pixel(x,y),expected.get(40*y+x)??0xff00ff);
 const a=session('checkpoint-chapter10-v12.json');
 a.evaluate("battle={kind:'kantaria_patrol',enemies:[0,1,2].map(()=>({id:'kantaria_guard',hp:24}))};reduce.matches=false;");
 const guard=i=>draw(a,'drawCombatActor(battle.enemies['+i+'])').filter(d=>d.op==='blit').map(d=>d.args);
 a.evaluate('clock=0');
 const rest=guard(1);
 assert.equal(rest.filter(d=>d[0]==='patrol-sleeve').length,1);
 a.evaluate('clock=.4');
 const raised=guard(1);
 assert.deepEqual(raised.at(-1),rest.at(-1),'boots stay grounded');
 assert.equal(raised[0][2],rest[0][2]-1);
 assert.equal(guard(0)[0][3],0);
 assert.equal(guard(2)[0][3],128);
 a.evaluate("battle.enemies[0].hp=0;reduce.matches=true;battle.animation={actor:battle.enemies[1],type:'attack',target:units[0],start:0,duration:600}");
 assert.equal(guard(0)[0][0],m.proneAtlas);
 assert.equal(guard(1)[0][3],256);
 assert.equal(guard(2)[0][3],128);
 a.evaluate('battle.animation=null');
 assert.deepEqual(guard(1),rest);
});

test('shopkeeper gestures follow the choice without changing the alarm, the rope or the next conversation',async()=>{
 const sheet=bmp(path.join(base,'dist/App/HellsVengeance/assets/silver-star-shopkeeper.bmp'));
 assert.deepEqual([sheet.width,sheet.height],[144,56]);
 const poses=bundle.sandbox.shopkeeperPoses();assert.equal(poses.length,4);
 poses.forEach((runs,i)=>{
  const pixels=new Map();
  for(const [x,y,w,c] of runs){
   assert.ok(x>=-12&&x+w<=24&&y>=-56&&y<0);
   for(let j=0;j<w;j++)pixels.set((y+56)*36+x+12+j,parseInt(c.slice(1),16));
  }
  for(let y=0;y<56;y++)for(let x=0;x<36;x++)
   assert.equal(sheet.pixel(i*36+x,y),pixels.get(y*36+x)??0xff00ff);
 });
 for(const [choice,roll,expected] of [[0,0,'000'],[1,0,'00001'],[2,.99,'00121'],[2,0,'0023']]){
  const a=createSession();
  await a.run("(async()=>{initialize('freya');await dismiss();await chapterInteract('silver')})()");
  a.evaluate(`
   reduce.matches=true;Math.random=()=>${roll};
   const replies=[],oldShopSay=say;
   say=function(...args){
    const r=oldShopSay(...args);
    if(shopkeeperCel.cue)replies.push(openingWorldActors().find(u=>u.id==='barkeep').shopCel);
    return r;
   };
  `);
  await a.run("chapterInteract('barkeep',()=>"+choice+")");
  assert.equal(a.evaluate("replies.join('')"),expected);
  assert.equal(a.evaluate('!!quest.stairsKnown'),choice===1);
  assert.equal(a.evaluate('quest.ropeCut'),choice===2&&roll>0);
  assert.equal(a.evaluate('quest.bell'),choice===2&&roll===0);
  assert.equal(a.evaluate('shopkeeperCel()'),undefined);
  if(choice===2){
   a.evaluate('replies.length=0');await a.run("chapterInteract('barkeep',()=>2)");
   assert.equal(a.evaluate("replies.join('')"),'000');
   assert.equal(a.evaluate('shopkeeperCel()'),undefined);
  }
 }
});

test('the four altar poses match the desktop drawing and stay anchored when J’Mal leads after a reload',async()=>{
 const sheet=bmp(path.join(base,'dist/App/HellsVengeance/assets/temple-reply.bmp'));
 assert.deepEqual([sheet.width,sheet.height],[256,32]);
 const frames=bundle.sandbox.templeWoundPoses();assert.equal(frames.length,4);
 frames.forEach((runs,i)=>{
  const pixels=new Map();
  for(const [x,y,w,c] of runs){
   assert.ok(x>=-32&&x+w<=32&&y>=-32&&y<0);
   for(let j=0;j<w;j++)pixels.set((y+32)*64+x+32+j,parseInt(c.slice(1),16));
  }
  for(let y=0;y<32;y++)for(let x=0;x<64;x++)
   assert.equal(sheet.pixel(i*64+x,y),pixels.get(y*64+x)??0xff00ff);
 });
 const first=createSession();
 await first.run("(async()=>{initialize('jamal');await dismiss()})()");
 first.evaluate("Object.assign(quest,{briefed:true,victory:true,templeWound:true,ropeCut:true});hp.jamal=0;setScene('temple',296,152,'up');save(true)");
 let primary=first.files().primary;
 for(const prompt of ['scimitar','planted','burned']){
  const a=createSession({primary});a.evaluate('resume()');
  assert.equal(a.evaluate('units[0].id'),'jamal');
  assert.equal(a.evaluate('hp.jamal'),0);
  const calls=draw(a,'drawWorld()').filter(c=>c.op==='blit'&&c.args[0]==='temple-reply');
  assert.equal(calls.length,1);assert.deepEqual(calls[0].args.slice(1,7),[264,160,0,0,64,32]);
  await a.run('chapterInteract("aftermath",()=>1)');
  assert.equal(a.evaluate('quest.'+prompt),true);
  if(prompt==='burned')assert.equal(a.evaluate('quest.done&&hp.jamal===STATS.jamal.hp'),true);
  primary=a.files().primary;
 }
});

test('every Pale performance pose and guest cuff matches its desktop pixel runs',()=>{
 const {paleLootPoses,paleShowPoses,paleApplause}=bundle.sandbox;
 const sheet=bmp(path.join(base,'dist/App/HellsVengeance/assets/pale-stage.bmp'));
 assert.deepEqual([sheet.width,sheet.height],[256,128]);
 const verify=(rows,x0,y0,size,origin)=>{
  const pixels=new Map();
  for(const [x,y,w,c] of rows){
   assert.ok(x>=-size/2&&x+w<=size/2&&y>=-origin&&y< -origin+size);
   for(let i=0;i<w;i++)pixels.set((y+origin)*size+x+size/2+i,parseInt(c.slice(1),16));
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)
   assert.equal(sheet.pixel(x0+x,y0+y),pixels.get(y*size+x)??0xff00ff);
 };
 const poses=[...paleLootPoses(),...paleShowPoses()];
 assert.equal(poses.length,7);
 poses.forEach((p,i)=>verify(p,i%4*64,Math.floor(i/4)*64,64,64));
 const claps=paleApplause();assert.equal(claps.length,4);
 claps.forEach((p,i)=>verify(p,192+i%2*32,64+Math.floor(i/2)*32,32,40));
});
