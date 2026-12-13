'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),acorn=require('acorn'),{createRequire}=require('node:module');
const base=path.resolve(__dirname,'..'),root=path.resolve(base,'../..'),req=createRequire(path.join(base,'generate.cjs'));
function capture(){const file=fs.readFileSync(path.join(base,'generate.cjs'),'utf8'),stop=file.indexOf('nativeArt.musicCues=');assert.ok(stop>0);const host={structuredClone,__dirname:base,console:{log(){}},require:id=>id==='node:fs'?{...fs,mkdirSync(){},writeFileSync(){}}:id==='./native-water.cjs'?{extend:()=>''}:req(id)};vm.runInNewContext(file.slice(0,stop)+'\nglobalThis.result={sandbox,assets,nativeArt};',host);const b=host.result;b.emitted=req('./native-water.cjs').extend(root,b.sandbox,b.assets,b.nativeArt);return b;}
const b=capture(),source=fs.readFileSync(path.join(root,'art-test/scene-layers.js'),'utf8');
function sourceLayers(){const c={window:{},document:{createElement(){return{width:256,height:256,getContext:()=>({fillRect(){},set fillStyle(v){},set globalAlpha(v){}})};}}};vm.createContext(c);vm.runInContext(source,c);return c.window.SceneLayers;}
function nativeHarness(){const draws=[],c={NATIVE_ART:b.nativeArt,reduce:{matches:false},clamp:(n,a,z)=>Math.max(a,Math.min(z,n)),Native:Object.fromEntries(['box','radial','line','blit','crop','ocean','mapLights'].map(op=>[op,(...args)=>draws.push({op,args})]))};vm.createContext(c);const render=fs.readFileSync(path.join(base,'render.js'),'utf8'),ast=acorn.parse(render,{ecmaVersion:'latest'});for(const n of ast.body)if(n.type==='FunctionDeclaration'&&['nativeCanvas','nativeCanvasRegions','nativeCanvasPolygonClip'].includes(n.id.name))vm.runInContext(render.slice(n.start,n.end),c);vm.runInContext(b.emitted,c);return{c,draws,paint(code){draws.length=0;vm.runInContext(code,c);return draws.slice();}};}

test('all desktop ocean scenes, inherited quays, four current maps and source lamps are registered with bounded deduplicated masks',()=>{assert.equal(Object.keys(b.nativeArt.waterScenes).length,17);assert.equal(Object.keys(b.assets.nativeWaterMasks).length,11);assert.deepEqual(Object.keys(b.nativeArt.waterChannels).sort(),['barleybridge_approach','guapo_party_boat','senara_sewers','whisperwood_unicorn_glade']);assert.equal(b.nativeArt.waterScenes.longacre_north_docks.mask,b.nativeArt.waterScenes.river_disposal.mask);assert.equal(b.nativeArt.waterScenes.remesiana.mask,b.nativeArt.waterScenes.remesiana_return.mask);assert.equal(b.nativeArt.waterScenes.senara_waterfront.mask,b.nativeArt.waterScenes.senara_locked_quay.mask);assert.equal(b.nativeArt.waterInfo.cacheBytes,518144);assert.equal(b.nativeArt.waterInfo.maxLampBytes,414208);assert.ok(Object.keys(b.nativeArt.mapLamps).length>100);for(const [id,m]of Object.entries(b.nativeArt.mapLamps)){assert.ok(m.count>0&&m.count<=64,id);assert.equal(m.count,b.assets.nativeLightMasks[m.mask].lights.length);}assert.equal(b.nativeArt.waterInfo.sha256,crypto.createHash('sha256').update(source).digest('hex'));});

test('Kintargo illuminates the street and the sources of both animated harbor reflections',()=>{
 const {mask,count}=b.nativeArt.mapLamps.street,{lights,source}=b.assets.nativeLightMasks[mask];
 assert.equal(source,'kintargo-map.png');
 assert.equal(count,18,'reuse the existing lamp budget');
 // Independently read from the glass at field scale, before the 40 px header.
 for(const [place,x,y] of [['Silver Star',180,76],['east door',420,108],['south post',236,321],
   ['quay',481,237],['ship',536,313],['arched window',486,47]]){
  assert.ok(lights.some(([cx,cy])=>Math.abs(x-cx)<=3&&Math.abs(y-cy)<=4),place);
 }
 checkLampPixels(mask,lights);
});

test('the shop, temple and armory sample the flames, and all three shelter visits share one lantern',()=>{
 for(const [id,n] of [['tavern',12],['temple',14],['longacre_armory',2],['fungus_shelter',1]]){
  const {mask,count}=b.nativeArt.mapLamps[id],{lights}=b.assets.nativeLightMasks[mask];
  assert.equal(count,n,id);
  checkLampPixels(mask,lights);
 }
 const cave=b.nativeArt.mapLamps.fungus_shelter.mask;
 for(const id of ['supply_caves','supply_report'])assert.equal(b.nativeArt.mapLamps[id].mask,cave,id);
 assert.deepEqual(Array.from(b.assets.nativeLightMasks[cave].lights[0]),[561,135]);
});

test('Longacre and Kantaria move the light on the painted flame, including return visits',()=>{
 const maps=b.nativeArt.mapLamps;
 for(const id of ['ash_house','last_stand','rohalendi_hospice','longacre_church','church_entry','church_hall',
   'church_asmodeus','accuser_home','burning_jail','uskwood_inn','hardship_hall','kantaria_north_tower',
   'kantaria_streets','kantaria_guild','kantaria_manor','kantaria_mines','lamashtu_grotto']){
  const {mask,count}=maps[id];
  assert.ok(count<=10,id);
  checkLampPixels(mask,b.assets.nativeLightMasks[mask].lights);
 }
 for(const [visit,room] of [['church_ruins','longacre_church'],['heist_church','church_asmodeus'],['fort_rest','accuser_home'],
  ['uskwood_last_night','uskwood_inn'],['kantaria_supply_wharf','kantaria_docks'],['kantaria_market','kantaria_streets']]){
  assert.equal(maps[visit].mask,maps[room].mask,visit);
 }
 // None of the 33 by 49 sampling areas may shine back through a changed backdrop.
 for(const [id,x,y,w,h] of [['lamashtu_grotto',286,54,99,70],['burning_jail',480,25,135,102],['church_asmodeus',100,202,425,60]]){
  for(const [cx,cy] of b.assets.nativeLightMasks[maps[id].mask].lights){
   assert.ok(cx+16<x||cx-16>=x+w||cy+24<y||cy-24>=y+h,id+' still lights the replaced artwork');
  }
 }
 // The wharf lanterns have just two and five gold pixels at field scale.
 const {mask}=maps.kantaria_docks,{lights}=b.assets.nativeLightMasks[mask];
 assert.deepEqual(Array.from(lights,p=>Array.from(p)),[[296,81],[342,81]]);
 checkLampPixels(mask,lights,2);
});

function checkLampPixels(mask,lights,minimum=7){
 const count=lights.length;
 // When the native artwork has been baked, check every mask against its actual source pixels.
 const file=path.join(process.env.HV_PARITY_TEST_ASSET_DIR||path.join(base,'dist/App/HellsVengeance/assets'),mask+'.bin');
 if(!fs.existsSync(file))return;
 const raw=fs.readFileSync(file),stride=4+33*49*4;
 assert.equal(raw.length,12+count*stride);
 lights.forEach(([x,y],i)=>{
  const pos=12+i*stride;
  assert.deepEqual([raw.readInt16LE(pos)+16,raw.readInt16LE(pos+2)+24],[x,y]);
  let gold=0;
  for(let row=20;row<=28;row++)for(let col=13;col<=19;col++){
   const p=pos+4+(33*row+col)*4;
   if(raw[p]>220&&raw[p+1]>130&&raw[p+3]>0)gold++;
  }
  assert.ok(gold>=minimum,'lit glass around '+x+','+y);
 });
}

test('native ocean phases match the actual desktop background tile positions for every palette and speed',()=>{const original=sourceLayers(),h=nativeHarness();for(const [id,m]of Object.entries(b.nativeArt.waterScenes))for(const t of [.5,3,31.75,128.5]){const calls=[];original.background({save(){},restore(){},fillRect(){},drawImage(...args){calls.push(args);}},{background:{type:'ocean',palette:m.palette,speed:m.speed}},t,{width:640,height:400});const x=((calls[0][1]%256)+256)%256,y=((calls[0][2]%256)+256)%256;const native=h.paint('nativeWaterBeforeActors('+JSON.stringify(id)+','+t+',40)');if(x||y){assert.equal(native.length,1);assert.equal(native[0].op,'ocean');assert.deepEqual(native[0].args,[m.mask,x,y,...m.palette,40]);}else assert.equal(native.length,0);}});

test('source channel shader is embedded unchanged and clips moving highlights to each original water polygon below the header',()=>{const ast=acorn.parse(source,{ecmaVersion:'latest'}),functions=new Map();function walk(n){if(!n||typeof n!=='object')return;if(n.type==='FunctionDeclaration')functions.set(n.id.name,source.slice(n.start,n.end));for(const v of Object.values(n))if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')walk(v);}walk(ast);for(const name of ['foreground','channelPath','drawWaterChannels'])assert.ok(b.emitted.includes(functions.get(name)),name);const h=nativeHarness();function inside(x,y,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],z=poly[j];if((a[1]>y)!==(z[1]>y)&&x<(z[0]-a[0])*(y-a[1])/(z[1]-a[1])+a[0])yes=!yes;}return yes;}for(const [id,m]of Object.entries(b.nativeArt.waterChannels)){const first=h.paint('nativeWaterChannelsBeforeActors('+JSON.stringify(id)+',3,40)'),second=h.paint('nativeWaterChannelsBeforeActors('+JSON.stringify(id)+',4,40)');assert.ok(first.length>0,id);assert.notDeepEqual(first,second,id+' has real motion');assert.ok(first.every(d=>d.op==='box'&&d.args[1]>=40&&d.args[1]+d.args[3]<=440&&m.waterChannels.some(p=>inside(d.args[0]+d.args[2]/2,d.args[1]-40+.5,p))),id+' stays in original channels');}});

test('reduced motion retains the phase-zero ocean, suppresses current movement and suppresses original lamp flicker',()=>{const h=nativeHarness();h.c.reduce.matches=true;for(const id of Object.keys(b.nativeArt.waterScenes)){const calls=h.paint('nativeWaterBeforeActors('+JSON.stringify(id)+',19,40)');if(id==='western_star'){assert.equal(calls.length,1);assert.deepEqual(calls[0].args.slice(1,3),[0,0]);}else assert.equal(calls.length,0,id);}for(const id of Object.keys(b.nativeArt.waterChannels))assert.equal(h.paint('nativeWaterChannelsBeforeActors('+JSON.stringify(id)+',19,40)').length,0,id);assert.equal(h.paint("nativeMapLightsBeforeActors('street',19,40)").length,0);h.c.reduce.matches=false;assert.ok(h.paint("nativeWaterBeforeActors('western_star',19,40)").length);assert.equal(h.paint("nativeMapLightsBeforeActors('street',19,40)")[0].op,'mapLights');});

test('Western Star prepares an unchanged phase-zero underlay cache while other static oceans retain their old behavior',()=>{const h=nativeHarness(),m=b.nativeArt.waterScenes.western_star;assert.deepEqual(h.paint("nativeWaterBeforeActors('western_star',0,40)"),[{op:'ocean',args:[m.mask,0,0,...m.palette,40]}]);assert.equal(h.paint("nativeWaterBeforeActors('ballerina_deck',0,40)").length,0);h.c.reduce.matches=true;assert.deepEqual(h.paint("nativeWaterBeforeActors('western_star',31,40)"),[{op:'ocean',args:[m.mask,0,0,...m.palette,40]}]);const header=fs.readFileSync(path.join(base,'native-water.h'),'utf8'),setPhase=header.indexOf('native_water_phase_x=px;native_water_phase_y=py;'),skipZero=header.indexOf('if(!px&&!py)return JS_UNDEFINED;');assert.ok(setPhase>0&&setPhase<skipZero,'native zero-phase call records the current underlay tile phase before returning');const underlay=header.slice(header.indexOf('static int native_water_underlay_blit'),header.indexOf('static JSValue native_ocean'));assert.ok(underlay.includes('native_water_underlay_pixel(dest[dx],ocean,ship,a,opacity)'));assert.ok(underlay.includes('if(a==255)continue'));assert.ok(underlay.includes('if(r==255&&g==0&&b==255)continue'));assert.ok(underlay.includes('top<40-to.y')&&underlay.includes('bottom>440-to.y'),'native underlay cannot touch header or lower HUD');});

test('pursuit delta obeys source ocean-ship-foreground order, opacity and opaque-deck preservation',()=>{const round=Math.round,blend=(a,z,alpha)=>a.map((v,i)=>round((v*(255-alpha)+z[i]*alpha)/255)),ocean=[32,64,96],ship=[128,48,24],deck=[208,192,64];let naiveMismatch=false;for(const foregroundAlpha of [0,64,128,192,255])for(const opacity of [0,127,255]){const old=blend(ocean,deck,foregroundAlpha),below=blend(ocean,ship,opacity),expected=blend(below,deck,foregroundAlpha),delta=old.map((v,i)=>v+round((below[i]-ocean[i])*(255-foregroundAlpha)/255));assert.ok(delta.every((v,i)=>Math.abs(v-expected[i])<=1),'delta matches source compositing within one integer rounding step');if(foregroundAlpha===255)assert.deepEqual(delta,old,'opaque deck stays byte-identical');if(opacity===0)assert.deepEqual(delta,old,'zero source opacity does nothing');if(foregroundAlpha===0)assert.deepEqual(delta,below,'fully revealed water receives the ship at its source opacity');const naive=blend(old,ship,round(opacity*(255-foregroundAlpha)/255));if(foregroundAlpha>0&&foregroundAlpha<255&&opacity===255&&naive.some((v,i)=>Math.abs(v-expected[i])>5))naiveMismatch=true;}assert.equal(naiveMismatch,true,'ordinary alpha over the already-composited deck is detectably wrong');const header=fs.readFileSync(path.join(base,'native-water.h'),'utf8');assert.ok(header.includes('native_water_composite(old,ocean,native_water_blend(ocean,ship,opacity),foreground_alpha)'),'native pixel contract applies ship opacity to ocean before foreground correction');});

test('source alpha and lamp descriptors preserve existing artwork hashes, contain geometry, land rows and light coordinates',()=>{for(const m of Object.values(b.assets.nativeWaterMasks)){assert.equal(m.width,640);assert.equal(m.height,400);const png=fs.readFileSync(path.join(root,'art-test',m.source));assert.equal(m.sourceSHA256,crypto.createHash('sha256').update(png).digest('hex'));assert.equal(m.sourceWidth,png.readUInt32BE(16));assert.equal(m.sourceHeight,png.readUInt32BE(20));}const rem=b.assets.nativeWaterMasks[b.nativeArt.waterScenes.remesiana.mask];assert.equal(rem.waterline,245);const bridge=b.assets.nativeWaterMasks[b.nativeArt.waterScenes.egorian_bridge.mask];assert.equal(bridge.waterline,126);assert.equal(b.assets.nativeWaterMasks[b.nativeArt.waterScenes.ballerina_deck.mask].contain,true);for(const [id,m]of Object.entries(b.nativeArt.mapLamps))assert.deepEqual(b.assets.nativeLightMasks[m.mask].lights,JSON.parse(JSON.stringify(b.sandbox.data.scenes[id].lights)),id);});

test('actual native pause clock freezes water and lamp inputs; resuming advances them without changing story state',async()=>{const {createSession}=require('../test-node.cjs'),a=createSession();await a.run("(async()=>{initialize('freya');await dismiss();})()");const before=a.evaluate('JSON.stringify(capture())');a.evaluate("globalThis.waterInputs=[];Native.ocean=(...args)=>waterInputs.push(args);Native.mapLights=(...args)=>waterInputs.push(args);clock=10;nativeWaterBeforeActors('western_star',clock,40);nativeMapLightsBeforeActors('street',clock,40);openOverlay('pause');Port.tick(2);nativeWaterBeforeActors('western_star',clock,40);nativeMapLightsBeforeActors('street',clock,40)");const calls=JSON.parse(a.evaluate('JSON.stringify(waterInputs)'));assert.deepEqual(calls[0],calls[2]);assert.deepEqual(calls[1],calls[3]);a.evaluate("overlay=null;Port.tick(.5);nativeWaterBeforeActors('western_star',clock,40);nativeMapLightsBeforeActors('street',clock,40)");const after=JSON.parse(a.evaluate('JSON.stringify(waterInputs)'));assert.notDeepEqual(after[4],calls[0]);assert.notDeepEqual(after[5],calls[1]);assert.equal(a.evaluate('JSON.stringify(capture())'),before);assert.equal(a.evaluate('errors.length'),0);});

test('unsupported scenes remain untouched and duplicate water registration rejects before replacing metadata',()=>{const h=nativeHarness();assert.equal(vm.runInContext("nativeWaterBeforeActors('street',8,40)",h.c),false);assert.equal(h.draws.length,0);assert.equal(vm.runInContext("nativeWaterChannelsBeforeActors('street',8,40)",h.c),false);assert.throws(()=>req('./native-water.cjs').extend(root,b.sandbox,b.assets,b.nativeArt),/already installed/);});

test('the desktop and native ocean share a bounded, seam-safe pattern independent of encounter rolls',()=>{
 const {oceanRows}=b.assets;
 assert.ok(oceanRows.length>110 && oceanRows.length<=1024);
 assert.ok(oceanRows.every(([x,y,w,c,a])=>x>=0 && x+w<=256 && y>=0 && y<256 &&
   w>0 && c>=1 && c<=3 && a>0 && a<=255));
 const rows=[],palette=['#102635','#173747','#205064','#347287'];
 const tile={fillRect(x,y,w,h){
   if(this.fillStyle!==palette[0]){
     assert.equal(h,1);
     rows.push([x,y,w,palette.indexOf(this.fillStyle),Math.round(this.globalAlpha*255)]);
   }
 }};
 const host={window:{},document:{createElement:()=>({getContext:()=>tile})},Math:Object.create(Math)};
 host.Math.random=()=>{throw Error('Ocean used the game RNG')};
 vm.runInNewContext(fs.readFileSync(path.join(root,'art-test/scene-layers.js'),'utf8'),host);
 const map={background:{type:'ocean',palette}};
 for(const time of [0, 1, 2])host.window.SceneLayers.background({save(){},restore(){},drawImage(){}},map,time);
 assert.deepEqual(rows,JSON.parse(JSON.stringify(oceanRows)),'one tile generated for all three frames');
 const header=fs.readFileSync(path.join(base,'build/asset-manifest.h'),'utf8');
 assert.ok(header.includes('ocean_rows[][5]={'+rows.map(r=>'{'+r.join(',')+'}').join(',')+'}'));
});
